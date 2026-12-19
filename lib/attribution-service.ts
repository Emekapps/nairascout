// NS-G1..G18: Separate Referral Attribution Domain Service (Blueprint Part G)
import { and, desc, eq, gte, inArray, isNull, lte, or, sql } from 'drizzle-orm';
import {
  assertAdminRole,
  assertMakerCheckerDistinct,
  AuthorizationError,
} from '@/lib/auth/rbac';
import { loadDbAuthContext } from '@/lib/auth/session';
import { type NairaScoutDb } from '@/lib/db';
import {
  auditLogs,
  scoutProfiles,
  users,
  verificationRecords,
} from '@/lib/db/schema';
import {
  checkoutSessions,
  commissionLedgerEntries,
  marketplaceOrders,
  notifications,
  productListings,
  productReferralEvents,
} from '@/lib/db/commerce-schema';
import {
  attributionCorrections,
  purchaseAttributionEvents,
  purchaseAttributions,
  referralAncestrySnapshots,
  referralFraudAlerts,
  scoutReferralCodes,
} from '@/lib/db/attribution-commission-schema';
import {
  ATTRIBUTION_RULE_VERSION,
  buildProductReferralChainNodes,
  generateScoutReferralCode,
  getAbandonedCheckoutProtectionDays,
  getCheckoutSessionTtlMinutes,
  getProductReferralAttributionDays,
  type OrderedChainNode,
} from '@/lib/attribution-governance';
import { COMMISSION_RULE_VERSION } from '@/lib/commission-engine';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidUuid(value: string | null | undefined): value is string {
  return Boolean(value && UUID_RE.test(value.trim()));
}

type DbLike = Pick<NairaScoutDb, 'select' | 'insert' | 'update' | 'delete' | 'execute'>;

export interface AttributionCandidateDTO {
  id: string;
  referralEventId: string | null;
  productId: string;
  productListingId: string;
  purchaseOriginType: string;
  attributionStatus: string;
  expiresAt: string | null;
  protectionExpiresAt: string | null;
  checkoutSessionId: string | null;
  orderId: string | null;
  createdAt: string;
}

export interface AbandonedCheckoutConflictDTO {
  sessionId: string;
  status: string;
  expiresAt: string;
  protectionExpiresAt: string | null;
  productListingIds: string[];
  merchandiseSubtotalKobo: number;
  source: string;
}

// NS-PRD13-002 (2.4.B): Idempotent unique Scout referral code generator (NS-XXXXXX)
export async function ensureScoutReferralCode(
  db: DbLike,
  userId: string
): Promise<string> {
  const existing = await db
    .select({ code: scoutReferralCodes.code })
    .from(scoutReferralCodes)
    .where(eq(scoutReferralCodes.userId, userId))
    .limit(1);
  if (existing[0]?.code) return existing[0].code;

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const candidate = generateScoutReferralCode();
    try {
      await db
        .insert(scoutReferralCodes)
        .values({ userId, code: candidate, isActive: true })
        .onConflictDoNothing();
      const [row] = await db
        .select({ code: scoutReferralCodes.code })
        .from(scoutReferralCodes)
        .where(eq(scoutReferralCodes.userId, userId))
        .limit(1);
      if (row?.code) return row.code;
    } catch {
      // retry on unique code collision
    }
  }
  const fallback = `NS-${userId.replace(/-/g, '').slice(0, 8).toUpperCase()}`;
  await db
    .insert(scoutReferralCodes)
    .values({ userId, code: fallback, isActive: true })
    .onConflictDoNothing();
  const [finalRow] = await db
    .select({ code: scoutReferralCodes.code })
    .from(scoutReferralCodes)
    .where(eq(scoutReferralCodes.userId, userId))
    .limit(1);
  return finalRow?.code ?? fallback;
}

export async function resolveScoutByReferralCode(
  db: DbLike,
  rawCode: string | null | undefined
): Promise<{ userId: string; code: string } | null> {
  const normalized = (rawCode || '').trim().toUpperCase();
  if (!normalized || normalized.length < 4 || normalized.length > 24) return null;
  const rows = await db
    .select({
      userId: scoutReferralCodes.userId,
      code: scoutReferralCodes.code,
      isActive: scoutReferralCodes.isActive,
    })
    .from(scoutReferralCodes)
    .where(eq(scoutReferralCodes.code, normalized))
    .limit(1);
  if (!rows[0] || !rows[0].isActive) return null;
  return { userId: rows[0].userId, code: rows[0].code };
}

// NS-G6.2..G6.5 & Decision B1/B4: Cross-device account-linked CANDIDATE attribution
export async function recordCandidateAttributionForUser(
  db: DbLike,
  buyerUserId: string,
  referralEventKey: string | null | undefined
): Promise<AttributionCandidateDTO | null> {
  const key = (referralEventKey || '').trim();
  if (!key) return null;

  const evRows = isValidUuid(key)
    ? await db
        .select()
        .from(productReferralEvents)
        .where(eq(productReferralEvents.id, key))
        .limit(1)
    : await db
        .select()
        .from(productReferralEvents)
        .where(eq(productReferralEvents.referralToken, key))
        .limit(1);
  const ev = evRows[0];
  if (!ev || ev.senderScoutId === buyerUserId) return null;
  if (ev.lifecycleStatus === 'WITHDRAWN' || ev.lifecycleStatus === 'RESTRICTED') return null;

  const attrDays = getProductReferralAttributionDays();
  const attributionExpiresAt = new Date(
    ev.createdAt.getTime() + attrDays * 24 * 60 * 60 * 1000
  );
  if (attributionExpiresAt.getTime() <= Date.now()) return null;

  const [listing] = await db
    .select({ id: productListings.id, productId: productListings.productId })
    .from(productListings)
    .where(eq(productListings.id, ev.productListingId))
    .limit(1);
  if (!listing) return null;

  const [senderScout] = await db
    .select({ username: scoutProfiles.username })
    .from(scoutProfiles)
    .where(eq(scoutProfiles.userId, ev.senderScoutId))
    .limit(1);

  const upstreamChain = Array.isArray(ev.ancestryChain)
    ? ev.ancestryChain.filter((c) => Boolean(c && c.scoutId))
    : [];
  const chainNodes = buildProductReferralChainNodes({
    senderScoutId: ev.senderScoutId,
    senderHandle: senderScout?.username || 'scout',
    senderEventId: ev.id,
    upstreamChain,
  });

  const idempotencyKey = `CAND:${buyerUserId}:${ev.id}`;
  const existing = await db
    .select()
    .from(purchaseAttributions)
    .where(eq(purchaseAttributions.idempotencyKey, idempotencyKey))
    .limit(1);
  if (existing[0]) {
    return mapAttributionRow(existing[0]);
  }

  const [created] = await db
    .insert(purchaseAttributions)
    .values({
      referralEventId: ev.id,
      productId: listing.productId,
      productListingId: listing.id,
      buyerId: buyerUserId,
      directReferrerId: ev.senderScoutId,
      purchaseOriginType: 'REFERRAL_GENERATED',
      ruleVersion: ATTRIBUTION_RULE_VERSION,
      attributionStatus: 'CANDIDATE',
      referralAncestrySnapshot: chainNodes,
      fullAncestryDepth: chainNodes.length,
      idempotencyKey,
      expiresAt: attributionExpiresAt,
      metadata: { source: 'CROSS_DEVICE_CANDIDATE', channel: ev.channel },
    })
    .onConflictDoNothing()
    .returning();

  if (!created) {
    const [refetch] = await db
      .select()
      .from(purchaseAttributions)
      .where(eq(purchaseAttributions.idempotencyKey, idempotencyKey))
      .limit(1);
    return refetch ? mapAttributionRow(refetch) : null;
  }

  await db.insert(purchaseAttributionEvents).values({
    attributionId: created.id,
    actorUserId: buyerUserId,
    eventType: 'ESTABLISHED',
    previousStatus: null,
    newStatus: 'CANDIDATE',
    reason: 'Account-linked candidate attribution preserved from referral event',
    metadata: { referralEventId: ev.id, fullAncestryDepth: chainNodes.length },
  });

  return mapAttributionRow(created);
}

export async function listUserAttributionsAndAbandonedCheckouts(
  db: NairaScoutDb,
  userId: string
): Promise<{
  candidates: AttributionCandidateDTO[];
  abandonedCheckouts: AbandonedCheckoutConflictDTO[];
}> {
  const now = new Date();
  const protectionCutoff = new Date(
    now.getTime() - getAbandonedCheckoutProtectionDays() * 24 * 60 * 60 * 1000
  );

  const [attrRows, sessionRows] = await Promise.all([
    db
      .select()
      .from(purchaseAttributions)
      .where(
        and(
          eq(purchaseAttributions.buyerId, userId),
          inArray(purchaseAttributions.attributionStatus, ['CANDIDATE', 'PROTECTED'])
        )
      )
      .orderBy(desc(purchaseAttributions.createdAt))
      .limit(30),
    db
      .select()
      .from(checkoutSessions)
      .where(
        and(
          eq(checkoutSessions.userId, userId),
          inArray(checkoutSessions.status, ['ACTIVE', 'EXPIRED']),
          gte(checkoutSessions.createdAt, protectionCutoff)
        )
      )
      .orderBy(desc(checkoutSessions.updatedAt))
      .limit(20),
  ]);

  const abandonedCheckouts: AbandonedCheckoutConflictDTO[] = sessionRows
    .filter((s) => {
      if (s.status === 'ACTIVE' && s.expiresAt.getTime() > now.getTime()) return true;
      const protectionEnd = new Date(
        s.createdAt.getTime() + getAbandonedCheckoutProtectionDays() * 24 * 60 * 60 * 1000
      );
      return protectionEnd.getTime() > now.getTime();
    })
    .map((s) => {
      const items = Array.isArray(s.itemsSnapshot) ? s.itemsSnapshot : [];
      const protectionEnd = new Date(
        s.createdAt.getTime() + getAbandonedCheckoutProtectionDays() * 24 * 60 * 60 * 1000
      );
      return {
        sessionId: s.id,
        status:
          s.status === 'ACTIVE' && s.expiresAt.getTime() <= now.getTime()
            ? 'ABANDONED_PROTECTED'
            : s.status === 'EXPIRED'
              ? 'ABANDONED_PROTECTED'
              : 'ACTIVE',
        expiresAt: s.expiresAt.toISOString(),
        protectionExpiresAt: protectionEnd.toISOString(),
        productListingIds: items.map((i) => i.productListingId),
        merchandiseSubtotalKobo: Number(s.merchandiseSubtotalKobo),
        source: s.source,
      };
    });

  return {
    candidates: attrRows.map(mapAttributionRow),
    abandonedCheckouts,
  };
}

// NS-G8.9 & Approved Decision A4: Check for unexpired ACTIVE or 7-day protected abandoned checkout for the same product
export async function findConflictingCheckoutForProducts(
  db: DbLike,
  userId: string,
  productListingIds: string[]
): Promise<AbandonedCheckoutConflictDTO | null> {
  if (productListingIds.length === 0) return null;
  const now = new Date();
  const protectionCutoff = new Date(
    now.getTime() - getAbandonedCheckoutProtectionDays() * 24 * 60 * 60 * 1000
  );

  const sessions = await db
    .select()
    .from(checkoutSessions)
    .where(
      and(
        eq(checkoutSessions.userId, userId),
        inArray(checkoutSessions.status, ['ACTIVE', 'EXPIRED']),
        gte(checkoutSessions.createdAt, protectionCutoff)
      )
    )
    .orderBy(desc(checkoutSessions.updatedAt));

  const targetSet = new Set(productListingIds);
  for (const s of sessions) {
    const items = Array.isArray(s.itemsSnapshot) ? s.itemsSnapshot : [];
    const matching = items.some((i) => targetSet.has(i.productListingId));
    if (!matching) continue;

    const isActivelyOpen = s.status === 'ACTIVE' && s.expiresAt.getTime() > now.getTime();
    const protectionEnd = new Date(
      s.createdAt.getTime() + getAbandonedCheckoutProtectionDays() * 24 * 60 * 60 * 1000
    );
    const hasProtectedAttr = items.some((i) => Boolean(i.referralEventId));
    if (!isActivelyOpen && (!hasProtectedAttr || protectionEnd.getTime() <= now.getTime())) {
      continue;
    }

    return {
      sessionId: s.id,
      status: isActivelyOpen ? 'ACTIVE' : 'ABANDONED_PROTECTED',
      expiresAt: s.expiresAt.toISOString(),
      protectionExpiresAt: protectionEnd.toISOString(),
      productListingIds: items.map((i) => i.productListingId),
      merchandiseSubtotalKobo: Number(s.merchandiseSubtotalKobo),
      source: s.source,
    };
  }

  return null;
}

// NS-G8.6: Resume an unexpired ACTIVE or 7-day protected abandoned checkout session preserving original attribution
export async function resumeCheckoutSessionWithAttribution(
  db: NairaScoutDb,
  actorUserId: string,
  sessionId: string
) {
  const now = new Date();
  const [session] = await db
    .select()
    .from(checkoutSessions)
    .where(and(eq(checkoutSessions.id, sessionId), eq(checkoutSessions.userId, actorUserId)))
    .limit(1);
  if (!session) {
    throw new AuthorizationError('Checkout session not found.', 404, 'CHECKOUT_SESSION_NOT_FOUND');
  }
  if (session.status === 'COMPLETED' || session.status === 'CANCELLED') {
    throw new AuthorizationError(
      'This checkout session can no longer be resumed.',
      409,
      'CHECKOUT_SESSION_CLOSED'
    );
  }
  const protectionEnd = new Date(
    session.createdAt.getTime() + getAbandonedCheckoutProtectionDays() * 24 * 60 * 60 * 1000
  );
  if (protectionEnd.getTime() <= now.getTime()) {
    throw new AuthorizationError(
      'This abandoned checkout has exceeded the 7-day attribution protection window.',
      409,
      'CHECKOUT_PROTECTION_EXPIRED'
    );
  }

  const nextExpiry = new Date(now.getTime() + getCheckoutSessionTtlMinutes() * 60 * 1000);
  const [updated] = await db
    .update(checkoutSessions)
    .set({ status: 'ACTIVE', expiresAt: nextExpiry, updatedAt: now })
    .where(eq(checkoutSessions.id, session.id))
    .returning();

  const attrs = await db
    .select()
    .from(purchaseAttributions)
    .where(
      and(
        eq(purchaseAttributions.checkoutSessionId, session.id),
        inArray(purchaseAttributions.attributionStatus, ['CANDIDATE', 'PROTECTED'])
      )
    );
  for (const attr of attrs) {
    await db.insert(purchaseAttributionEvents).values({
      attributionId: attr.id,
      actorUserId,
      eventType: 'VALIDATED',
      previousStatus: attr.attributionStatus,
      newStatus: 'PROTECTED',
      reason: 'Buyer resumed unexpired checkout session; protected attribution restored',
    });
  }

  return updated;
}

// NS-G8.7 & Approved Decision B2: Explicit cancellation preserves audit trail and releases product lock
export async function cancelCheckoutSessionWithAttribution(
  db: NairaScoutDb,
  actorUserId: string,
  sessionId: string,
  reason = 'Buyer explicitly cancelled checkout session'
): Promise<{ cancelled: boolean; releasedAttributionCount: number }> {
  const now = new Date();
  return db.transaction(async (tx) => {
    const [session] = await tx
      .select()
      .from(checkoutSessions)
      .where(and(eq(checkoutSessions.id, sessionId), eq(checkoutSessions.userId, actorUserId)))
      .limit(1);
    if (!session) {
      throw new AuthorizationError('Checkout session not found.', 404, 'CHECKOUT_SESSION_NOT_FOUND');
    }
    if (session.status === 'COMPLETED') {
      throw new AuthorizationError(
        'Completed checkout sessions cannot be cancelled.',
        409,
        'CHECKOUT_SESSION_COMPLETED'
      );
    }

    await tx
      .update(checkoutSessions)
      .set({ status: 'CANCELLED', updatedAt: now })
      .where(eq(checkoutSessions.id, session.id));

    const attrs = await tx
      .select()
      .from(purchaseAttributions)
      .where(
        and(
          eq(purchaseAttributions.checkoutSessionId, session.id),
          inArray(purchaseAttributions.attributionStatus, ['CANDIDATE', 'PROTECTED'])
        )
      );
    for (const attr of attrs) {
      await tx
        .update(purchaseAttributions)
        .set({ attributionStatus: 'CANCELLED', updatedAt: now })
        .where(eq(purchaseAttributions.id, attr.id));
      await tx.insert(purchaseAttributionEvents).values({
        attributionId: attr.id,
        actorUserId,
        eventType: 'CANCELLED',
        previousStatus: attr.attributionStatus,
        newStatus: 'CANCELLED',
        reason,
        metadata: { checkoutSessionId: session.id },
      });
    }

    return { cancelled: true, releasedAttributionCount: attrs.length };
  });
}

// NS-G8.3 & G4.4: Attach locked PROTECTED attribution records to a newly created checkout session
export async function attachProtectedAttributionsToCheckout(
  db: DbLike,
  input: {
    buyerUserId: string;
    checkoutSessionId: string;
    protectionExpiresAt: Date;
    items: Array<{
      productListingId: string;
      referralEventId: string | null;
      attributionType: 'direct' | 'referral_card';
    }>;
  }
): Promise<void> {
  const now = new Date();
  for (const item of input.items) {
    const [listing] = await db
      .select({ id: productListings.id, productId: productListings.productId })
      .from(productListings)
      .where(eq(productListings.id, item.productListingId))
      .limit(1);
    if (!listing) continue;

    let directReferrerId: string | null = null;
    let chainNodes: OrderedChainNode[] = [];
    let refExpiresAt: Date | null = null;

    if (item.attributionType === 'referral_card' && item.referralEventId) {
      const [ev] = await db
        .select()
        .from(productReferralEvents)
        .where(eq(productReferralEvents.id, item.referralEventId))
        .limit(1);
      if (ev) {
        directReferrerId = ev.senderScoutId;
        refExpiresAt = new Date(
          ev.createdAt.getTime() + getProductReferralAttributionDays() * 24 * 60 * 60 * 1000
        );
        const [senderScout] = await db
          .select({ username: scoutProfiles.username })
          .from(scoutProfiles)
          .where(eq(scoutProfiles.userId, ev.senderScoutId))
          .limit(1);
        chainNodes = buildProductReferralChainNodes({
          senderScoutId: ev.senderScoutId,
          senderHandle: senderScout?.username || 'scout',
          senderEventId: ev.id,
          upstreamChain: Array.isArray(ev.ancestryChain) ? ev.ancestryChain : [],
        });
      }
    }

    const idempotencyKey = `CHK:${input.checkoutSessionId}:${item.productListingId}`;
    const [inserted] = await db
      .insert(purchaseAttributions)
      .values({
        checkoutSessionId: input.checkoutSessionId,
        referralEventId: item.attributionType === 'referral_card' ? item.referralEventId : null,
        productId: listing.productId,
        productListingId: listing.id,
        buyerId: input.buyerUserId,
        directReferrerId,
        purchaseOriginType:
          item.attributionType === 'referral_card' && item.referralEventId
            ? 'REFERRAL_GENERATED'
            : 'DIRECT',
        ruleVersion: ATTRIBUTION_RULE_VERSION,
        attributionStatus: 'PROTECTED',
        referralAncestrySnapshot: chainNodes,
        fullAncestryDepth: chainNodes.length,
        idempotencyKey,
        attributionTimestamp: now,
        expiresAt: refExpiresAt,
        protectionExpiresAt: input.protectionExpiresAt,
        metadata: { lockedToCheckout: true },
      })
      .onConflictDoNothing()
      .returning();

    if (inserted) {
      await db.insert(purchaseAttributionEvents).values({
        attributionId: inserted.id,
        actorUserId: input.buyerUserId,
        eventType: 'PROTECTED',
        previousStatus: 'CANDIDATE',
        newStatus: 'PROTECTED',
        reason: 'Attribution locked to checkout session with 7-day abandoned checkout protection',
        metadata: { checkoutSessionId: input.checkoutSessionId },
      });
    }
  }
}

// NS-G13.2..G13.4 & Decision B8: Evaluate fraud signals at order confirmation without mutating history
export async function evaluateReferralFraudSignalsTx(
  tx: DbLike,
  input: {
    orderId: string;
    attributionId: string | null;
    referralEventId: string | null;
    buyerUserId: string;
    sellerUserId: string;
    chainNodes: OrderedChainNode[];
  }
): Promise<{ flaggedScoutIds: Set<string>; alertsCreated: number }> {
  const flaggedScoutIds = new Set<string>();
  let alertsCreated = 0;

  if (input.chainNodes.length === 0) {
    return { flaggedScoutIds, alertsCreated };
  }

  // Signal 1: Self-referral in chain
  if (input.chainNodes.some((n) => n.scoutId === input.buyerUserId)) {
    flaggedScoutIds.add(input.buyerUserId);
    await tx.insert(referralFraudAlerts).values({
      signalType: 'SELF_REFERRAL',
      riskScore: 100,
      severity: 'HIGH',
      orderId: input.orderId,
      attributionId: input.attributionId,
      referralEventId: input.referralEventId,
      subjectUserId: input.buyerUserId,
      details: { reason: 'Buyer appears inside the product referral chain' },
      status: 'OPEN',
    });
    alertsCreated += 1;
  }

  // Signal 2: Related account check (buyer shares verified phone or payout bank summary with direct referrer)
  const directReferrerId = input.chainNodes[0]?.scoutId;
  if (directReferrerId) {
    const [buyerUser, refUser] = await Promise.all([
      tx.select({ id: users.id, phone: users.phone }).from(users).where(eq(users.id, input.buyerUserId)).limit(1),
      tx.select({ id: users.id, phone: users.phone }).from(users).where(eq(users.id, directReferrerId)).limit(1),
    ]);
    if (buyerUser[0]?.phone && refUser[0]?.phone && buyerUser[0].phone === refUser[0].phone) {
      flaggedScoutIds.add(directReferrerId);
      await tx.insert(referralFraudAlerts).values({
        signalType: 'RELATED_ACCOUNT',
        riskScore: 80,
        severity: 'HIGH',
        orderId: input.orderId,
        attributionId: input.attributionId,
        referralEventId: input.referralEventId,
        subjectUserId: directReferrerId,
        details: { matchedAttribute: 'phone', buyerUserId: input.buyerUserId },
        status: 'OPEN',
      });
      alertsCreated += 1;
    }

    const bankRows = await tx
      .select({
        userId: verificationRecords.userId,
        notes: verificationRecords.reviewerNotes,
      })
      .from(verificationRecords)
      .where(
        and(
          inArray(verificationRecords.userId, [input.buyerUserId, directReferrerId]),
          eq(verificationRecords.category, 'PAYOUT_BANK'),
          eq(verificationRecords.status, 'VERIFIED')
        )
      );
    const buyerBank = bankRows.find((b) => b.userId === input.buyerUserId)?.notes?.trim();
    const refBank = bankRows.find((b) => b.userId === directReferrerId)?.notes?.trim();
    if (buyerBank && refBank && buyerBank.toLowerCase() === refBank.toLowerCase()) {
      flaggedScoutIds.add(directReferrerId);
      await tx.insert(referralFraudAlerts).values({
        signalType: 'RELATED_ACCOUNT',
        riskScore: 90,
        severity: 'HIGH',
        orderId: input.orderId,
        attributionId: input.attributionId,
        referralEventId: input.referralEventId,
        subjectUserId: directReferrerId,
        details: { matchedAttribute: 'payout_bank', buyerUserId: input.buyerUserId },
        status: 'OPEN',
      });
      alertsCreated += 1;
    }

    // Signal 3: High-velocity refund/cancel loop in last 24h for direct referrer
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentRefOrders = await tx
      .select({ status: marketplaceOrders.fulfilmentStatus })
      .from(marketplaceOrders)
      .where(
        and(
          eq(marketplaceOrders.sellerScoutId, input.sellerUserId),
          gte(marketplaceOrders.createdAt, dayAgo)
        )
      );
    const refundedRecent = recentRefOrders.filter((o) => o.status === 'Refunded').length;
    if (refundedRecent >= 3) {
      flaggedScoutIds.add(directReferrerId);
      await tx.insert(referralFraudAlerts).values({
        signalType: 'HIGH_VELOCITY_REFUND',
        riskScore: 70,
        severity: 'MEDIUM',
        orderId: input.orderId,
        attributionId: input.attributionId,
        referralEventId: input.referralEventId,
        subjectUserId: directReferrerId,
        details: { refundedInLast24h: refundedRecent, sellerUserId: input.sellerUserId },
        status: 'OPEN',
      });
      alertsCreated += 1;
    }
  }

  return { flaggedScoutIds, alertsCreated };
}

// NS-G14.1, G14.2 & PRD 13 (2.12): Establish authoritative immutable purchase_attributions & referral_ancestry_snapshots at order creation
export async function establishOrderItemAttributionTx(
  tx: DbLike,
  input: {
    orderId: string;
    checkoutSessionId: string | null;
    productId: string;
    productListingId: string;
    buyerUserId: string;
    referralEventId: string | null;
    directReferrerId: string | null;
    chainNodes: OrderedChainNode[];
    scheduleVersion: string;
    attributionExpiresAt: Date | null;
  }
): Promise<{ attributionId: string; ancestrySnapshotId: string }> {
  const now = new Date();
  const isReferral = Boolean(input.referralEventId && input.directReferrerId);
  const idempotencyKey = `ORD:${input.orderId}`;

  const [createdAttr] = await tx
    .insert(purchaseAttributions)
    .values({
      orderId: input.orderId,
      orderItemId: input.orderId,
      checkoutSessionId: input.checkoutSessionId,
      referralEventId: isReferral ? input.referralEventId : null,
      productId: input.productId,
      productListingId: input.productListingId,
      buyerId: input.buyerUserId,
      directReferrerId: isReferral ? input.directReferrerId : null,
      purchaseOriginType: isReferral ? 'REFERRAL_GENERATED' : 'DIRECT',
      ruleVersion: ATTRIBUTION_RULE_VERSION,
      attributionStatus: 'CONFIRMED',
      referralAncestrySnapshot: isReferral ? input.chainNodes : [],
      fullAncestryDepth: isReferral ? input.chainNodes.length : 0,
      idempotencyKey,
      attributionTimestamp: now,
      expiresAt: input.attributionExpiresAt,
      metadata: { source: input.checkoutSessionId ? 'CHECKOUT_SESSION' : 'DIRECT_CHECKOUT' },
    })
    .onConflictDoNothing()
    .returning();

  let attribution = createdAttr;
  if (!attribution) {
    const [existing] = await tx
      .select()
      .from(purchaseAttributions)
      .where(eq(purchaseAttributions.idempotencyKey, idempotencyKey))
      .limit(1);
    attribution = existing;
  }

  if (createdAttr) {
    await tx.insert(purchaseAttributionEvents).values({
      attributionId: createdAttr.id,
      actorUserId: input.buyerUserId,
      eventType: 'ORDER_LINKED',
      previousStatus: 'PROTECTED',
      newStatus: 'CONFIRMED',
      reason: isReferral
        ? 'Order confirmed with immutable product-referral chain attribution'
        : 'Order confirmed as Direct Marketplace purchase (0% Scout commission)',
      metadata: { orderId: input.orderId, fullAncestryDepth: input.chainNodes.length },
    });
  }

  const [createdSnap] = await tx
    .insert(referralAncestrySnapshots)
    .values({
      orderId: input.orderId,
      attributionId: attribution.id,
      referralEventId: isReferral ? input.referralEventId : null,
      anchorType: 'PRODUCT_REFERRAL_CHAIN',
      anchorScoutId: isReferral ? input.directReferrerId : null,
      buyerScoutId: input.buyerUserId,
      ancestryNodes: isReferral ? input.chainNodes : [],
      fullDepth: isReferral ? input.chainNodes.length : 0,
      commissionableDepthCap: 13,
      ancestryVersion: 'v1.0-product-chain',
      scheduleVersion: input.scheduleVersion || COMMISSION_RULE_VERSION,
    })
    .onConflictDoNothing()
    .returning();

  let snap = createdSnap;
  if (!snap) {
    const [existingSnap] = await tx
      .select()
      .from(referralAncestrySnapshots)
      .where(eq(referralAncestrySnapshots.orderId, input.orderId))
      .limit(1);
    snap = existingSnap;
  }

  return { attributionId: attribution.id, ancestrySnapshotId: snap.id };
}

export async function markOrderAttributionReleasedTx(
  tx: DbLike,
  orderId: string,
  actorUserId?: string | null
): Promise<void> {
  const [attr] = await tx
    .select()
    .from(purchaseAttributions)
    .where(eq(purchaseAttributions.orderId, orderId))
    .limit(1);
  if (!attr || attr.attributionStatus === 'RELEASED') return;

  await tx
    .update(purchaseAttributions)
    .set({ attributionStatus: 'RELEASED', updatedAt: new Date() })
    .where(eq(purchaseAttributions.id, attr.id));

  await tx.insert(purchaseAttributionEvents).values({
    attributionId: attr.id,
    actorUserId: actorUserId ?? null,
    eventType: 'RELEASED',
    previousStatus: attr.attributionStatus,
    newStatus: 'RELEASED',
    reason: 'Order completed; attribution finalized and eligible commissions released',
    metadata: { orderId },
  });
}

// NS-G7.6, G10.3 & Approved Decision #5: Expire abandoned checkout protections past 7 calendar days
export async function sweepExpiredAttributionsAndCheckouts(
  db: NairaScoutDb
): Promise<{
  expiredCheckouts: number;
  expiredAttributions: number;
  releasedReferralProtections: number;
}> {
  const now = new Date();
  let expiredCheckouts = 0;
  let expiredAttributions = 0;
  let releasedReferralProtections = 0;

  // 1. Mark stale ACTIVE checkout sessions (past 30-min inactivity TTL) as EXPIRED
  const staleSessions = await db
    .update(checkoutSessions)
    .set({ status: 'EXPIRED', updatedAt: now })
    .where(and(eq(checkoutSessions.status, 'ACTIVE'), lte(checkoutSessions.expiresAt, now)))
    .returning({ id: checkoutSessions.id });
  expiredCheckouts = staleSessions.length;

  // 2. Release PROTECTED attributions past 7-day abandoned checkout protection
  const expiredProtected = await db
    .select()
    .from(purchaseAttributions)
    .where(
      and(
        eq(purchaseAttributions.attributionStatus, 'PROTECTED'),
        lte(purchaseAttributions.protectionExpiresAt, now)
      )
    );
  for (const attr of expiredProtected) {
    await db
      .update(purchaseAttributions)
      .set({ attributionStatus: 'EXPIRED', updatedAt: now })
      .where(eq(purchaseAttributions.id, attr.id));
    await db.insert(purchaseAttributionEvents).values({
      attributionId: attr.id,
      actorUserId: null,
      eventType: 'EXPIRED',
      previousStatus: 'PROTECTED',
      newStatus: 'EXPIRED',
      reason: '7-day abandoned checkout protection expired without purchase; attribution released',
    });
    expiredAttributions += 1;
  }

  // 3. Expire un-protected CANDIDATE attributions past their independent attribution window
  const expiredCandidates = await db
    .select()
    .from(purchaseAttributions)
    .where(
      and(
        eq(purchaseAttributions.attributionStatus, 'CANDIDATE'),
        lte(purchaseAttributions.expiresAt, now)
      )
    );
  for (const attr of expiredCandidates) {
    await db
      .update(purchaseAttributions)
      .set({ attributionStatus: 'EXPIRED', updatedAt: now })
      .where(eq(purchaseAttributions.id, attr.id));
    await db.insert(purchaseAttributionEvents).values({
      attributionId: attr.id,
      actorUserId: null,
      eventType: 'EXPIRED',
      previousStatus: 'CANDIDATE',
      newStatus: 'EXPIRED',
      reason: 'Product referral attribution validity window elapsed before checkout initiation',
    });
    expiredAttributions += 1;
  }

  // 4. Clear expired protection_expires_at on product_referral_events so stale protection cannot resurrect
  const clearedRefs = await db
    .update(productReferralEvents)
    .set({
      protectionExpiresAt: null,
      attributionStatus: 'INVALIDATED',
    })
    .where(
      and(
        eq(productReferralEvents.attributionStatus, 'PROTECTED'),
        lte(productReferralEvents.protectionExpiresAt, now)
      )
    )
    .returning({ id: productReferralEvents.id });
  releasedReferralProtections = clearedRefs.length;

  return { expiredCheckouts, expiredAttributions, releasedReferralProtections };
}

// NS-G9.7 & Decision B4: Dual-control Maker-Checker Attribution Correction (preserves original record)
export async function requestAttributionCorrection(
  db: NairaScoutDb,
  actorUserId: string,
  input: {
    attributionId: string;
    correctedOriginType: 'DIRECT' | 'REFERRAL_GENERATED';
    correctedReferralEventId?: string | null;
    reason: string;
    evidencePaths?: string[];
  }
) {
  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['TRUST_AND_SAFETY', 'FINANCE_OFFICER', 'PLATFORM_ADMIN', 'SUPER_ADMIN']);
  if (!isValidUuid(input.attributionId)) {
    throw new AuthorizationError('Valid attribution UUID is required.', 400, 'INVALID_ATTRIBUTION');
  }
  const reason = (input.reason || '').trim();
  if (reason.length < 10) {
    throw new AuthorizationError(
      'Provide a detailed reason (at least 10 characters) for an attribution correction.',
      400,
      'REASON_REQUIRED'
    );
  }

  const [attr] = await db
    .select()
    .from(purchaseAttributions)
    .where(eq(purchaseAttributions.id, input.attributionId))
    .limit(1);
  if (!attr) {
    throw new AuthorizationError('Attribution record not found.', 404, 'ATTRIBUTION_NOT_FOUND');
  }

  const [created] = await db
    .insert(attributionCorrections)
    .values({
      attributionId: attr.id,
      orderId: attr.orderId,
      originalReferralEventId: attr.referralEventId,
      correctedReferralEventId:
        input.correctedOriginType === 'REFERRAL_GENERATED' && isValidUuid(input.correctedReferralEventId)
          ? input.correctedReferralEventId
          : null,
      originalOriginType: attr.purchaseOriginType,
      correctedOriginType: input.correctedOriginType,
      originalSnapshot: {
        purchaseOriginType: attr.purchaseOriginType,
        referralEventId: attr.referralEventId,
        directReferrerId: attr.directReferrerId,
        attributionStatus: attr.attributionStatus,
        referralAncestrySnapshot: attr.referralAncestrySnapshot,
      },
      correctedSnapshot: {
        purchaseOriginType: input.correctedOriginType,
        referralEventId: input.correctedReferralEventId ?? null,
      },
      reason,
      evidencePaths: Array.isArray(input.evidencePaths) ? input.evidencePaths.slice(0, 5) : [],
      status: 'PENDING',
      makerId: actorUserId,
    })
    .returning();

  await db.insert(auditLogs).values({
    actorId: actorUserId,
    affectedUserId: attr.buyerId,
    action: 'ATTRIBUTION_CORRECTION_REQUESTED',
    entityType: 'attribution_corrections',
    entityId: created.id,
    newValue: { attributionId: attr.id, correctedOriginType: input.correctedOriginType },
    reason,
  });

  return created;
}

export async function decideAttributionCorrection(
  db: NairaScoutDb,
  actorUserId: string,
  input: { correctionId: string; decision: 'APPROVED' | 'REJECTED'; checkerNotes: string }
) {
  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['PLATFORM_ADMIN', 'SUPER_ADMIN']);
  if (!isValidUuid(input.correctionId)) {
    throw new AuthorizationError('Valid correction UUID is required.', 400, 'INVALID_CORRECTION');
  }
  const notes = (input.checkerNotes || '').trim();
  if (!notes) {
    throw new AuthorizationError('Checker decision notes are required.', 400, 'NOTES_REQUIRED');
  }

  return db.transaction(async (tx) => {
    const [corr] = await tx
      .select()
      .from(attributionCorrections)
      .where(eq(attributionCorrections.id, input.correctionId))
      .limit(1);
    if (!corr || corr.status !== 'PENDING') {
      throw new AuthorizationError('Pending attribution correction not found.', 404, 'NOT_FOUND');
    }
    assertMakerCheckerDistinct(corr.makerId, actorUserId);

    const now = new Date();
    const [updatedCorr] = await tx
      .update(attributionCorrections)
      .set({
        status: input.decision,
        checkerId: actorUserId,
        checkerNotes: notes,
        decidedAt: now,
      })
      .where(eq(attributionCorrections.id, corr.id))
      .returning();

    const [attr] = await tx
      .select()
      .from(purchaseAttributions)
      .where(eq(purchaseAttributions.id, corr.attributionId))
      .limit(1);

    if (attr && input.decision === 'APPROVED') {
      await tx
        .update(purchaseAttributions)
        .set({
          attributionStatus: 'CORRECTED',
          metadata: {
            ...(attr.metadata || {}),
            lastCorrectionId: corr.id,
            correctedOriginType: corr.correctedOriginType,
            correctedReferralEventId: corr.correctedReferralEventId,
          },
          updatedAt: now,
        })
        .where(eq(purchaseAttributions.id, attr.id));

      await tx.insert(purchaseAttributionEvents).values({
        attributionId: attr.id,
        actorUserId,
        eventType: 'CORRECTED',
        previousStatus: attr.attributionStatus,
        newStatus: 'CORRECTED',
        reason: `${corr.reason} (Approved: ${notes})`,
        metadata: { correctionId: corr.id, makerId: corr.makerId, checkerId: actorUserId },
      });

      if (attr.directReferrerId) {
        await tx.insert(notifications).values({
          userId: attr.directReferrerId,
          category: 'WALLET',
          title: 'Attribution Record Corrected',
          body: `An authorized review updated attribution status on order ${attr.orderId ?? attr.id}. Original history remains preserved.`,
          actionUrl: '/wallet',
          isRead: false,
        });
      }
    }

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: attr?.buyerId ?? actorUserId,
      action: `ATTRIBUTION_CORRECTION_${input.decision}`,
      entityType: 'attribution_corrections',
      entityId: corr.id,
      previousValue: { status: 'PENDING' },
      newValue: { status: input.decision, notes },
      reason: notes,
    });

    return updatedCorr;
  });
}

function mapAttributionRow(
  row: typeof purchaseAttributions.$inferSelect
): AttributionCandidateDTO {
  return {
    id: row.id,
    referralEventId: row.referralEventId ?? null,
    productId: row.productId,
    productListingId: row.productListingId,
    purchaseOriginType: row.purchaseOriginType,
    attributionStatus: row.attributionStatus,
    expiresAt: row.expiresAt?.toISOString() ?? null,
    protectionExpiresAt: row.protectionExpiresAt?.toISOString() ?? null,
    checkoutSessionId: row.checkoutSessionId ?? null,
    orderId: row.orderId ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}
