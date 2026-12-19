// NS-PRD13-001..020: 13-Tier Commission Eligibility, Schedule, Calculation, Reversal, Appeals & Reconciliation Service
import { and, desc, eq, gte, inArray, lte, or, sql } from 'drizzle-orm';
import {
  assertAdminRole,
  AuthorizationError,
} from '@/lib/auth/rbac';
import { loadDbAuthContext } from '@/lib/auth/session';
import { type NairaScoutDb } from '@/lib/db';
import {
  auditLogs,
  capabilityRestrictions,
  scoutProfiles,
  users,
} from '@/lib/db/schema';
import {
  commissionLedgerEntries,
  marketplaceOrders,
  notifications,
} from '@/lib/db/commerce-schema';
import {
  commissionPayoutOffsets,
  purchaseAttributions,
  referralCommissionAllocations,
  referralCommissionAppeals,
  referralCommissionAssessments,
  referralCommissionCalculations,
  referralCommissionDisqualifications,
  referralCommissionHolds,
  referralCommissionReconciliations,
  referralCommissionReversals,
  referralCommissionSchedules,
  referralCommissionScheduleTiers,
  referralFraudAlerts,
  attributionCorrections,
} from '@/lib/db/attribution-commission-schema';
import {
  addBusinessDays,
  computeProportionateReversalKobo,
  DEFAULT_APPEAL_SLA_BUSINESS_DAYS,
  ELIGIBILITY_RULE_VERSION,
  getCommissionDisputeWindowDays,
  MARKETPLACE_POLICY_VERSION,
  type AncestorEligibilityOutcome,
  type OrderedChainNode,
} from '@/lib/attribution-governance';
import {
  COMMISSION_RULE_VERSION,
  selectCommissionSchedule,
  type AncestorNode,
  type CommissionBreakdown,
  type ScheduleEntry,
} from '@/lib/commission-engine';

type DbLike = Pick<NairaScoutDb, 'select' | 'insert' | 'update' | 'delete' | 'execute'>;

export interface AssessedAncestorNode extends AncestorNode {
  outcome: AncestorEligibilityOutcome;
  accountStatusAtAssessment: string;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function isUuid(v: string | null | undefined): v is string {
  return Boolean(v && UUID_RE.test(v.trim()));
}

// NS-PRD13-004 (1.8 & 1.9): Load DB-backed active commission schedule (falls back safely to code constants)
export async function loadActiveScheduleForDepth(
  db: DbLike,
  actualDepth: number
): Promise<{
  version: string;
  marketplaceBps: number;
  referralPoolBps: number;
  maxDepth: number;
  scheduleName: string;
  entries: ScheduleEntry[];
}> {
  const fallback = selectCommissionSchedule(actualDepth);
  try {
    const [sched] = await db
      .select()
      .from(referralCommissionSchedules)
      .where(eq(referralCommissionSchedules.isActive, true))
      .orderBy(desc(referralCommissionSchedules.effectiveFrom))
      .limit(1);
    if (!sched) {
      return {
        version: COMMISSION_RULE_VERSION,
        marketplaceBps: 1000,
        referralPoolBps: 2000,
        maxDepth: 13,
        scheduleName: fallback.scheduleName,
        entries: fallback.entries,
      };
    }
    const cappedDepth = Math.min(Math.max(0, actualDepth), sched.maxCommissionDepth);
    if (cappedDepth === 0) {
      return {
        version: sched.version,
        marketplaceBps: sched.marketplaceCommissionBps,
        referralPoolBps: sched.referralPoolBps,
        maxDepth: sched.maxCommissionDepth,
        scheduleName: 'No referral ancestry (Depth 0)',
        entries: [],
      };
    }

    const tiers = await db
      .select()
      .from(referralCommissionScheduleTiers)
      .where(
        and(
          eq(referralCommissionScheduleTiers.scheduleId, sched.id),
          lte(referralCommissionScheduleTiers.minDepth, cappedDepth),
          gte(referralCommissionScheduleTiers.maxDepth, cappedDepth)
        )
      );
    const matching = tiers
      .filter((t) => t.generation <= cappedDepth)
      .sort((a, b) => a.generation - b.generation)
      .map((t) => ({
        generation: t.generation,
        numerator: t.numerator,
        denominator: t.denominator,
        label: t.fractionLabel,
      }));
    if (matching.length === 0) {
      return {
        version: sched.version,
        marketplaceBps: sched.marketplaceCommissionBps,
        referralPoolBps: sched.referralPoolBps,
        maxDepth: sched.maxCommissionDepth,
        scheduleName: fallback.scheduleName,
        entries: fallback.entries,
      };
    }
    return {
      version: sched.version,
      marketplaceBps: sched.marketplaceCommissionBps,
      referralPoolBps: sched.referralPoolBps,
      maxDepth: sched.maxCommissionDepth,
      scheduleName:
        cappedDepth <= 3
          ? `${cappedDepth}-Generation Schedule`
          : `Extended 4–${sched.maxCommissionDepth} Generation Schedule`,
      entries: matching,
    };
  } catch {
    return {
      version: COMMISSION_RULE_VERSION,
      marketplaceBps: 1000,
      referralPoolBps: 2000,
      maxDepth: 13,
      scheduleName: fallback.scheduleName,
      entries: fallback.entries,
    };
  }
}

// Approved Conflict A3 (PRD Module 13 Sections 3.7-3.8):
// - ACTIVE / inactive / no recent sales / no recent recruitment -> ELIGIBLE
// - RESTRICTED without active referral-programme/commission restriction -> ELIGIBLE
// - RESTRICTED with referral restriction or active disqualification -> INELIGIBLE (₦0, slot retained)
// - SUSPENDED or active fraud alert/hold -> ON_HOLD (commission posted On Hold pending review)
// - CLOSED / CLOSURE_PENDING -> INELIGIBLE for new commissions (₦0, slot retained; past accrued kept)
export async function assessProductReferralChainEligibilityTx(
  tx: DbLike,
  chainNodes: OrderedChainNode[],
  flaggedScoutIds: Set<string> = new Set(),
  maxDepth = 13
): Promise<AssessedAncestorNode[]> {
  const capped = chainNodes.slice(0, maxDepth);
  if (capped.length === 0) return [];

  const scoutIds = capped.map((n) => n.scoutId);
  const nowMs = Date.now();

  const [userRows, scoutRows, disqualRows, restrictionRows] = await Promise.all([
    tx
      .select({ id: users.id, accountStatus: users.accountStatus })
      .from(users)
      .where(inArray(users.id, scoutIds)),
    tx
      .select({
        userId: scoutProfiles.userId,
        username: scoutProfiles.username,
        displayName: scoutProfiles.displayName,
      })
      .from(scoutProfiles)
      .where(inArray(scoutProfiles.userId, scoutIds)),
    tx
      .select()
      .from(referralCommissionDisqualifications)
      .where(
        and(
          inArray(referralCommissionDisqualifications.scoutUserId, scoutIds),
          eq(referralCommissionDisqualifications.status, 'ACTIVE')
        )
      ),
    tx
      .select()
      .from(capabilityRestrictions)
      .where(
        and(
          inArray(capabilityRestrictions.userId, scoutIds),
          eq(capabilityRestrictions.status, 'ACTIVE')
        )
      ),
  ]);

  const userMap = new Map(userRows.map((u) => [u.id, u]));
  const scoutMap = new Map(scoutRows.map((s) => [s.userId, s]));

  const disqualifiedSet = new Set(
    disqualRows
      .filter((d) => !d.expiresAt || d.expiresAt.getTime() > nowMs)
      .map((d) => d.scoutUserId)
  );
  const referralRestrictedSet = new Set(
    restrictionRows
      .filter((r) => {
        if (r.expiresAt && r.expiresAt.getTime() <= nowMs) return false;
        return (
          r.scope === 'ACCOUNT' ||
          r.capabilityCode === 'CREATE_REFERRAL' ||
          r.capabilityCode === 'REFERRAL_COMMISSION'
        );
      })
      .map((r) => r.userId)
  );

  return capped.map((node, idx) => {
    const u = userMap.get(node.scoutId);
    const s = scoutMap.get(node.scoutId);
    const accountStatus = u?.accountStatus ?? 'MISSING';
    const generation = idx + 1;

    let outcome: AncestorEligibilityOutcome = 'ELIGIBLE';
    let reason: string | undefined;

    if (!u || !s) {
      outcome = 'INELIGIBLE';
      reason = 'Account record not found (slot retained at ₦0.00)';
    } else if (disqualifiedSet.has(node.scoutId)) {
      outcome = 'INELIGIBLE';
      reason = 'Active referral commission disqualification (slot retained at ₦0.00)';
    } else if (accountStatus === 'CLOSED' || accountStatus === 'CLOSURE_PENDING') {
      outcome = 'INELIGIBLE';
      reason = `Account ${accountStatus} — ineligible for new commissions (prior accrued preserved)`;
    } else if (referralRestrictedSet.has(node.scoutId)) {
      outcome = 'INELIGIBLE';
      reason = 'Active referral-programme restriction (slot retained at ₦0.00)';
    } else if (flaggedScoutIds.has(node.scoutId)) {
      outcome = 'ON_HOLD';
      reason = 'Flagged by fraud/integrity signal — held On Hold pending Trust & Safety review';
    } else if (accountStatus === 'SUSPENDED') {
      outcome = 'ON_HOLD';
      reason = 'Account suspended — commission held On Hold pending case-specific review';
    } else if (accountStatus === 'RESTRICTED') {
      // Approved A3: RESTRICTED without a referral-commission restriction remains Eligible
      outcome = 'ELIGIBLE';
      reason = 'Restricted for unrelated capability — remains eligible for referral commissions';
    } else {
      outcome = 'ELIGIBLE';
      reason = 'Active and eligible for referral commissions';
    }

    return {
      generation,
      scoutId: node.scoutId,
      handle: s?.username || node.handle || 'scout',
      displayName: s?.displayName || node.handle || 'Scout',
      eligible: outcome === 'ELIGIBLE' || outcome === 'ON_HOLD',
      ineligibilityReason: outcome === 'ELIGIBLE' ? undefined : reason,
      outcome,
      accountStatusAtAssessment: accountStatus,
    };
  });
}

// NS-PRD13-004 (4.14 & 4.19): Idempotent persistence of calculations, allocations, assessments & ledger holds
export async function persistCommissionCalculationAndAssessmentsTx(
  tx: DbLike,
  input: {
    orderId: string;
    attributionId: string | null;
    ancestrySnapshotId: string | null;
    anchorScoutId: string | null;
    breakdown: CommissionBreakdown;
    assessedNodes: AssessedAncestorNode[];
    ledgerRefByGeneration: Map<number, string>;
  }
): Promise<{ calculationId: string | null }> {
  const idempotencyKey = `CALC:${input.orderId}`;
  const totalHeldKobo = input.breakdown.allocations.reduce((sum, alloc) => {
    const assessed = input.assessedNodes.find((n) => n.generation === alloc.generation);
    return assessed?.outcome === 'ON_HOLD' ? sum + alloc.amountKobo : sum;
  }, 0);

  const [createdCalc] = await tx
    .insert(referralCommissionCalculations)
    .values({
      orderId: input.orderId,
      attributionId: input.attributionId,
      ancestrySnapshotId: input.ancestrySnapshotId,
      anchorScoutId: input.anchorScoutId,
      idempotencyKey,
      eligibleMerchandiseKobo: input.breakdown.eligibleMerchandiseKobo,
      marketplaceCommissionKobo: input.breakdown.marketplaceCommissionKobo,
      referralPoolKobo: input.breakdown.referralPoolKobo,
      totalAllocatedKobo: input.breakdown.totalAllocatedKobo,
      totalHeldKobo,
      undistributedBalanceKobo: input.breakdown.undistributedRetainedKobo,
      actualAncestryDepth: input.breakdown.actualAncestryDepth,
      scheduleName: input.breakdown.scheduleName,
      scheduleVersion: input.breakdown.ruleVersion,
      eligibilityRuleVersion: ELIGIBILITY_RULE_VERSION,
      marketplacePolicyVersion: MARKETPLACE_POLICY_VERSION,
      engineVersion: COMMISSION_RULE_VERSION,
      processingStatus: 'POSTED',
    })
    .onConflictDoNothing()
    .returning();

  let calc = createdCalc;
  if (!calc) {
    const [existing] = await tx
      .select()
      .from(referralCommissionCalculations)
      .where(eq(referralCommissionCalculations.idempotencyKey, idempotencyKey))
      .limit(1);
    calc = existing;
    return { calculationId: calc?.id ?? null };
  }

  for (const alloc of input.breakdown.allocations) {
    const assessed = input.assessedNodes.find((n) => n.generation === alloc.generation);
    const outcome: AncestorEligibilityOutcome = assessed?.outcome ?? (alloc.eligible ? 'ELIGIBLE' : 'INELIGIBLE');
    const grossKobo =
      alloc.denominator > 0
        ? Math.round((input.breakdown.referralPoolKobo * alloc.numerator) / alloc.denominator)
        : 0;
    const ledgerRef = input.ledgerRefByGeneration.get(alloc.generation) ?? null;

    if (alloc.scoutId !== 'missing') {
      await tx
        .insert(referralCommissionAllocations)
        .values({
          calculationId: calc.id,
          orderId: input.orderId,
          beneficiaryScoutId: alloc.scoutId,
          generation: alloc.generation,
          fractionLabel: alloc.fractionLabel,
          numerator: alloc.numerator,
          denominator: alloc.denominator,
          grossCalculatedKobo: grossKobo,
          payableAmountKobo: alloc.amountKobo,
          ledgerReference: ledgerRef,
          eligibilityOutcome: outcome,
        })
        .onConflictDoNothing();

      await tx.insert(referralCommissionAssessments).values({
        calculationId: calc.id,
        orderId: input.orderId,
        beneficiaryScoutId: alloc.scoutId,
        generation: alloc.generation,
        eligibilityResult: outcome,
        accountStatusAtAssessment: assessed?.accountStatusAtAssessment ?? 'UNKNOWN',
        decisionReason:
          assessed?.ineligibilityReason ||
          (outcome === 'ELIGIBLE' ? 'Eligible under active Module 13 rules' : 'Ineligible'),
        ruleVersion: ELIGIBILITY_RULE_VERSION,
      });

      if (outcome === 'ON_HOLD' && alloc.amountKobo > 0) {
        await tx.insert(referralCommissionHolds).values({
          orderId: input.orderId,
          ledgerReference: ledgerRef,
          beneficiaryScoutId: alloc.scoutId,
          reason:
            assessed?.ineligibilityReason ||
            'Automatic hold placed during eligibility/fraud assessment',
          holdType:
            assessed?.accountStatusAtAssessment === 'SUSPENDED'
              ? 'ACCOUNT_SUSPENSION_REVIEW'
              : 'FRAUD_REVIEW',
          status: 'ACTIVE',
        });
      }
    }
  }

  return { calculationId: calc.id };
}

// NS-PRD13-004 (4.16) & Approved Decision B10: Proportionate Partial Refund Reversal + Post-Payout Offset Recovery
export async function processPartialRefundReversal(
  db: NairaScoutDb,
  actorUserId: string,
  input: {
    orderId: string;
    refundedMerchandiseKobo: number;
    refundReference: string;
    reason: string;
  }
) {
  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['FINANCE_OFFICER', 'PLATFORM_ADMIN', 'SUPER_ADMIN']);

  const refundRef = (input.refundReference || '').trim();
  const reason = (input.reason || '').trim();
  if (!refundRef || !reason) {
    throw new AuthorizationError(
      'Refund reference and reason are required.',
      400,
      'REFUND_DETAILS_REQUIRED'
    );
  }
  const refundedKobo = Math.max(0, Math.round(input.refundedMerchandiseKobo));
  if (refundedKobo <= 0) {
    throw new AuthorizationError(
      'Refunded merchandise amount must be greater than ₦0.',
      400,
      'INVALID_REFUND_AMOUNT'
    );
  }

  return db.transaction(async (tx) => {
    const [order] = await tx
      .select()
      .from(marketplaceOrders)
      .where(eq(marketplaceOrders.id, input.orderId))
      .limit(1);
    if (!order) {
      throw new AuthorizationError('Order not found.', 404, 'ORDER_NOT_FOUND');
    }

    const [calc] = await tx
      .select()
      .from(referralCommissionCalculations)
      .where(eq(referralCommissionCalculations.orderId, order.id))
      .limit(1);
    if (!calc) {
      throw new AuthorizationError(
        'No Module 13 calculation record exists for this order.',
        404,
        'CALCULATION_NOT_FOUND'
      );
    }

    const origMerchKobo = Number(order.eligibleMerchandiseKobo);
    if (refundedKobo > origMerchKobo) {
      throw new AuthorizationError(
        'Refund amount cannot exceed original eligible merchandise value.',
        400,
        'REFUND_EXCEEDS_ORDER'
      );
    }

    const entries = await tx
      .select()
      .from(commissionLedgerEntries)
      .where(eq(commissionLedgerEntries.orderId, order.id))
      .orderBy(desc(commissionLedgerEntries.createdAt));
    const rootEntries = entries.filter((e) => !e.linkedToReference);
    const latestStatusByRoot = new Map<string, string>();
    for (const e of [...entries].reverse()) {
      latestStatusByRoot.set(e.linkedToReference || e.reference, e.status);
    }

    const reversals = [];
    for (const root of rootEntries) {
      const origCommKobo = Number(root.amountKobo);
      const { revisedCommissionKobo, amountReversedKobo } = computeProportionateReversalKobo({
        originalEligibleMerchandiseKobo: origMerchKobo,
        refundedMerchandiseKobo: refundedKobo,
        originalCommissionKobo: origCommKobo,
      });
      if (amountReversedKobo <= 0) continue;

      const latestStatus = latestStatusByRoot.get(root.reference) || root.status;
      const alreadyPaid = latestStatus === 'Paid';
      const recoveryMode = alreadyPaid ? 'PAYOUT_OFFSET' : 'LEDGER_REVERSAL';
      const reversalLedgerRef = `${root.reference}-PRE-${refundRef.replace(/[^A-Za-z0-9]/g, '').slice(0, 8).toUpperCase()}`;

      const [existingRev] = await tx
        .select()
        .from(referralCommissionReversals)
        .where(eq(referralCommissionReversals.reversalLedgerReference, reversalLedgerRef))
        .limit(1);
      if (existingRev) continue;

      const [rev] = await tx
        .insert(referralCommissionReversals)
        .values({
          calculationId: calc.id,
          orderId: order.id,
          beneficiaryScoutId: root.beneficiaryScoutId,
          generation: root.generation,
          originalLedgerReference: root.reference,
          reversalLedgerReference: reversalLedgerRef,
          refundReference: refundRef,
          originalCommissionKobo: origCommKobo,
          revisedCommissionKobo,
          amountReversedKobo,
          recoveryMode,
          reason,
          actorUserId,
        })
        .returning();
      reversals.push(rev);

      if (alreadyPaid) {
        // Approved B10: Recovery obligation deducted from future payouts instead of negative wallet balance
        await tx.insert(commissionPayoutOffsets).values({
          beneficiaryScoutId: root.beneficiaryScoutId,
          reversalId: rev.id,
          orderId: order.id,
          originalAmountKobo: amountReversedKobo,
          remainingAmountKobo: amountReversedKobo,
          status: 'PAYOUT_OFFSET_PENDING',
          reason: `Post-payout recovery for partial refund ${refundRef} on ${order.id}: ${reason}`,
        });
      } else {
        // Append Reversed delta entry AND keep revised commission active as linked adjustment
        await tx.insert(commissionLedgerEntries).values({
          reference: reversalLedgerRef,
          orderId: order.id,
          referralEventId: root.referralEventId,
          beneficiaryScoutId: root.beneficiaryScoutId,
          generation: root.generation,
          fractionLabel: root.fractionLabel,
          amountKobo: amountReversedKobo,
          status: 'Reversed',
          ruleVersion: COMMISSION_RULE_VERSION,
          description: `Proportionate refund reversal (${refundRef}): ${reason} (${root.reference})`,
          linkedToReference: null,
        });
      }

      await tx.insert(notifications).values({
        userId: root.beneficiaryScoutId,
        category: 'WALLET',
        title: alreadyPaid
          ? 'Payout Offset Recovery Created'
          : 'Partial Refund Commission Reversal',
        body: alreadyPaid
          ? `Order ${order.id} had a partial refund (${refundRef}). An offset of ₦${(amountReversedKobo / 100).toFixed(2)} will be deducted from future Available payouts.`
          : `Order ${order.id} had a partial refund (${refundRef}). ₦${(amountReversedKobo / 100).toFixed(2)} was reversed proportionately.`,
        actionUrl: '/wallet',
        isRead: false,
      });
    }

    await tx
      .update(referralCommissionCalculations)
      .set({
        processingStatus: refundedKobo >= origMerchKobo ? 'REVERSED' : 'PARTIALLY_REVERSED',
      })
      .where(eq(referralCommissionCalculations.id, calc.id));

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: order.buyerScoutId,
      action: 'PARTIAL_REFUND_COMMISSION_REVERSAL',
      entityType: 'referral_commission_calculations',
      entityId: calc.id,
      newValue: { orderId: order.id, refundReference: refundRef, refundedKobo, reversalCount: reversals.length },
      reason,
    });

    return { ok: true, reversalCount: reversals.length, reversals };
  });
}

// NS-PRD13-003 (3.13 & 3.17): Holds, Disqualifications & Independent-Reviewer Appeals
export async function createOrResolveCommissionHold(
  db: NairaScoutDb,
  actorUserId: string,
  input:
    | {
        mode: 'CREATE';
        beneficiaryScoutId: string;
        orderId?: string | null;
        ledgerReference?: string | null;
        holdType: 'FRAUD_REVIEW' | 'ACCOUNT_SUSPENSION_REVIEW' | 'DISPUTE' | 'CHARGEBACK';
        reason: string;
      }
    | {
        mode: 'RELEASE' | 'FORFEIT';
        holdId: string;
        resolutionNotes: string;
      }
) {
  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['TRUST_AND_SAFETY', 'FINANCE_OFFICER', 'PLATFORM_ADMIN', 'SUPER_ADMIN']);

  if (input.mode === 'CREATE') {
    if (!isUuid(input.beneficiaryScoutId) || !input.reason.trim()) {
      throw new AuthorizationError('Valid Scout ID and hold reason required.', 400, 'INVALID_INPUT');
    }
    const [hold] = await db
      .insert(referralCommissionHolds)
      .values({
        beneficiaryScoutId: input.beneficiaryScoutId,
        orderId: input.orderId ?? null,
        ledgerReference: input.ledgerReference ?? null,
        holdType: input.holdType,
        reason: input.reason.trim(),
        status: 'ACTIVE',
        placedBy: actorUserId,
      })
      .returning();

    if (input.ledgerReference) {
      const [root] = await db
        .select()
        .from(commissionLedgerEntries)
        .where(eq(commissionLedgerEntries.reference, input.ledgerReference))
        .limit(1);
      if (root) {
        await db.insert(commissionLedgerEntries).values({
          reference: `${root.reference}-HLD-${hold.id.slice(0, 6).toUpperCase()}`,
          orderId: root.orderId,
          referralEventId: root.referralEventId,
          beneficiaryScoutId: root.beneficiaryScoutId,
          generation: root.generation,
          fractionLabel: root.fractionLabel,
          amountKobo: Number(root.amountKobo),
          status: 'On Hold',
          ruleVersion: COMMISSION_RULE_VERSION,
          description: `Commission placed On Hold: ${input.reason.trim()}`,
          linkedToReference: root.reference,
        });
      }
    }

    return hold;
  }

  if (!isUuid(input.holdId) || !input.resolutionNotes.trim()) {
    throw new AuthorizationError('Hold ID and resolution notes required.', 400, 'INVALID_INPUT');
  }
  const [hold] = await db
    .select()
    .from(referralCommissionHolds)
    .where(eq(referralCommissionHolds.id, input.holdId))
    .limit(1);
  if (!hold || hold.status !== 'ACTIVE') {
    throw new AuthorizationError('Active commission hold not found.', 404, 'HOLD_NOT_FOUND');
  }
  const nextStatus = input.mode === 'RELEASE' ? 'RELEASED' : 'FORFEITED';
  const [updated] = await db
    .update(referralCommissionHolds)
    .set({
      status: nextStatus,
      resolvedBy: actorUserId,
      resolutionNotes: input.resolutionNotes.trim(),
      resolvedAt: new Date(),
    })
    .where(eq(referralCommissionHolds.id, hold.id))
    .returning();

  if (hold.ledgerReference) {
    const [root] = await db
      .select()
      .from(commissionLedgerEntries)
      .where(eq(commissionLedgerEntries.reference, hold.ledgerReference))
      .limit(1);
    if (root) {
      await db.insert(commissionLedgerEntries).values({
        reference: `${root.reference}-${input.mode === 'RELEASE' ? 'REL' : 'FRF'}-${hold.id.slice(0, 6).toUpperCase()}`,
        orderId: root.orderId,
        referralEventId: root.referralEventId,
        beneficiaryScoutId: root.beneficiaryScoutId,
        generation: root.generation,
        fractionLabel: root.fractionLabel,
        amountKobo: Number(root.amountKobo),
        status: input.mode === 'RELEASE' ? 'Available' : 'Reversed',
        ruleVersion: COMMISSION_RULE_VERSION,
        description:
          input.mode === 'RELEASE'
            ? `Hold released to Available: ${input.resolutionNotes.trim()}`
            : `Held commission forfeited: ${input.resolutionNotes.trim()}`,
        linkedToReference: root.reference,
      });
    }
  }

  return updated;
}

export async function manageCommissionDisqualification(
  db: NairaScoutDb,
  actorUserId: string,
  input:
    | { mode: 'IMPOSE'; scoutUserId: string; reason: string; scope?: 'PROGRAMME' | 'TEMPORARY' }
    | { mode: 'LIFT'; disqualificationId: string }
) {
  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['TRUST_AND_SAFETY', 'PLATFORM_ADMIN', 'SUPER_ADMIN']);

  if (input.mode === 'IMPOSE') {
    if (!isUuid(input.scoutUserId) || !input.reason.trim()) {
      throw new AuthorizationError('Valid Scout UUID and reason required.', 400, 'INVALID_INPUT');
    }
    const [created] = await db
      .insert(referralCommissionDisqualifications)
      .values({
        scoutUserId: input.scoutUserId,
        reason: input.reason.trim(),
        scope: input.scope ?? 'PROGRAMME',
        status: 'ACTIVE',
        imposedBy: actorUserId,
      })
      .returning();
    return created;
  }

  if (!isUuid(input.disqualificationId)) {
    throw new AuthorizationError('Valid disqualification UUID required.', 400, 'INVALID_INPUT');
  }
  const [updated] = await db
    .update(referralCommissionDisqualifications)
    .set({ status: 'LIFTED', liftedBy: actorUserId, liftedAt: new Date() })
    .where(eq(referralCommissionDisqualifications.id, input.disqualificationId))
    .returning();
  if (!updated) {
    throw new AuthorizationError('Disqualification record not found.', 404, 'NOT_FOUND');
  }
  return updated;
}

export async function submitCommissionOrAttributionAppeal(
  db: NairaScoutDb,
  appellantUserId: string,
  input: {
    appealType: 'COMMISSION_ELIGIBILITY' | 'ATTRIBUTION_DISPUTE';
    orderId?: string | null;
    attributionId?: string | null;
    ledgerReference?: string | null;
    reason: string;
    evidencePaths?: string[];
  }
) {
  const reason = (input.reason || '').trim();
  if (reason.length < 15) {
    throw new AuthorizationError(
      'Please provide at least 15 characters explaining your dispute or appeal.',
      400,
      'REASON_REQUIRED'
    );
  }

  const windowDays = getCommissionDisputeWindowDays();
  if (input.orderId) {
    const [ord] = await db
      .select({ id: marketplaceOrders.id, completedAt: marketplaceOrders.completedAt, createdAt: marketplaceOrders.createdAt })
      .from(marketplaceOrders)
      .where(eq(marketplaceOrders.id, input.orderId))
      .limit(1);
    if (!ord) {
      throw new AuthorizationError('Referenced order not found.', 404, 'ORDER_NOT_FOUND');
    }
    const anchorDate = ord.completedAt ?? ord.createdAt;
    if (Date.now() - anchorDate.getTime() > windowDays * 24 * 60 * 60 * 1000) {
      throw new AuthorizationError(
        `The ${windowDays}-calendar-day dispute window for this order has closed.`,
        409,
        'DISPUTE_WINDOW_EXPIRED'
      );
    }
  }

  const slaDueAt = addBusinessDays(new Date(), DEFAULT_APPEAL_SLA_BUSINESS_DAYS);
  const [appeal] = await db
    .insert(referralCommissionAppeals)
    .values({
      appellantUserId,
      appealType: input.appealType,
      orderId: input.orderId?.trim() || null,
      attributionId: isUuid(input.attributionId) ? input.attributionId : null,
      ledgerReference: input.ledgerReference?.trim() || null,
      reason,
      evidencePaths: Array.isArray(input.evidencePaths) ? input.evidencePaths.slice(0, 5) : [],
      status: 'OPEN',
      slaDueAt,
    })
    .returning();

  await db.insert(notifications).values({
    userId: appellantUserId,
    category: 'WALLET',
    title:
      input.appealType === 'ATTRIBUTION_DISPUTE'
        ? 'Attribution Dispute Submitted'
        : 'Commission Eligibility Appeal Submitted',
    body: `Your case is queued for independent review (target SLA: ${DEFAULT_APPEAL_SLA_BUSINESS_DAYS} business days, due ${slaDueAt.toISOString().slice(0, 10)}).`,
    actionUrl: '/wallet',
    isRead: false,
  });

  return appeal;
}

export async function decideCommissionOrAttributionAppeal(
  db: NairaScoutDb,
  actorUserId: string,
  input: {
    appealId: string;
    decision: 'UPHELD' | 'OVERTURNED' | 'DISMISSED';
    decisionNotes: string;
  }
) {
  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['APPEALS_OFFICER', 'TRUST_AND_SAFETY', 'PLATFORM_ADMIN', 'SUPER_ADMIN']);
  if (!isUuid(input.appealId) || !input.decisionNotes.trim()) {
    throw new AuthorizationError('Appeal ID and decision notes required.', 400, 'INVALID_INPUT');
  }

  const [appeal] = await db
    .select()
    .from(referralCommissionAppeals)
    .where(eq(referralCommissionAppeals.id, input.appealId))
    .limit(1);
  if (!appeal || !['OPEN', 'UNDER_REVIEW'].includes(appeal.status)) {
    throw new AuthorizationError('Open appeal not found.', 404, 'APPEAL_NOT_FOUND');
  }
  if (appeal.originalAssessorId && appeal.originalAssessorId === actorUserId) {
    throw new AuthorizationError(
      'An appeal must be decided by an independent reviewer.',
      403,
      'INDEPENDENT_REVIEWER_REQUIRED'
    );
  }

  const [updated] = await db
    .update(referralCommissionAppeals)
    .set({
      status: input.decision,
      reviewerId: actorUserId,
      decisionNotes: input.decisionNotes.trim(),
      resolvedAt: new Date(),
    })
    .where(eq(referralCommissionAppeals.id, appeal.id))
    .returning();

  await db.insert(notifications).values({
    userId: appeal.appellantUserId,
    category: 'WALLET',
    title: `Appeal Decision: ${input.decision}`,
    body: `Your ${appeal.appealType === 'ATTRIBUTION_DISPUTE' ? 'attribution dispute' : 'commission appeal'} has been marked ${input.decision}. Notes: ${input.decisionNotes.trim()}`,
    actionUrl: '/wallet',
    isRead: false,
  });

  return updated;
}

// NS-PRD13-004 (4.21): Automated Daily / Monthly Reconciliation Report
export async function runCommissionReconciliation(
  db: NairaScoutDb,
  actorUserId: string | null,
  reportType: 'DAILY' | 'MONTHLY' = 'DAILY'
) {
  const now = new Date();
  const periodStart =
    reportType === 'MONTHLY'
      ? new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      : new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const [calcs, ledger] = await Promise.all([
    db
      .select()
      .from(referralCommissionCalculations)
      .where(gte(referralCommissionCalculations.calculatedAt, periodStart)),
    db
      .select()
      .from(commissionLedgerEntries)
      .where(gte(commissionLedgerEntries.createdAt, periodStart)),
  ]);

  let eligibleMarketplaceCommissionKobo = 0;
  let referralPoolGeneratedKobo = 0;
  let allocatedKobo = 0;
  let undistributedPoolKobo = 0;
  for (const c of calcs) {
    eligibleMarketplaceCommissionKobo += Number(c.marketplaceCommissionKobo);
    referralPoolGeneratedKobo += Number(c.referralPoolKobo);
    allocatedKobo += Number(c.totalAllocatedKobo);
    undistributedPoolKobo += Number(c.undistributedBalanceKobo);
  }

  let pendingKobo = 0;
  let availableKobo = 0;
  let onHoldKobo = 0;
  let paidKobo = 0;
  let reversedKobo = 0;
  for (const e of ledger) {
    const amt = Number(e.amountKobo);
    if (e.status === 'Pending') pendingKobo += amt;
    else if (e.status === 'Available') availableKobo += amt;
    else if (e.status === 'On Hold') onHoldKobo += amt;
    else if (e.status === 'Paid') paidKobo += amt;
    else if (e.status === 'Reversed') reversedKobo += amt;
  }

  const discrepancyKobo =
    referralPoolGeneratedKobo - (allocatedKobo + undistributedPoolKobo);
  const [report] = await db
    .insert(referralCommissionReconciliations)
    .values({
      reportType,
      periodStart,
      periodEnd: now,
      eligibleMarketplaceCommissionKobo,
      referralPoolGeneratedKobo,
      allocatedKobo,
      pendingKobo,
      availableKobo,
      onHoldKobo,
      paidKobo,
      reversedKobo,
      undistributedPoolKobo,
      discrepancyKobo,
      status: discrepancyKobo === 0 ? 'BALANCED' : 'EXCEPTION',
      notes:
        discrepancyKobo === 0
          ? `Balanced across ${calcs.length} calculations (${reportType})`
          : `Discrepancy of ${discrepancyKobo} kobo detected across ${calcs.length} calculations`,
      runBy: actorUserId,
    })
    .returning();

  return report;
}

// Decision B7: Bounded, cycle-safe recursive CTE helper for live ancestry lookup
export async function queryScoutAncestryRecursive(
  db: NairaScoutDb,
  scoutUserId: string,
  maxDepth = 13
): Promise<Array<{ generation: number; scoutUserId: string }>> {
  const safeMax = Math.min(Math.max(1, Math.floor(maxDepth)), 50);
  const rows = (await db.execute(sql`
    WITH RECURSIVE chain AS (
      SELECT
        ra.scout_user_id,
        ra.direct_referrer_id,
        1 AS depth,
        ARRAY[ra.scout_user_id] AS visited
      FROM public.referral_ancestry ra
      WHERE ra.scout_user_id = ${scoutUserId}::uuid
        AND ra.direct_referrer_id IS NOT NULL
      UNION ALL
      SELECT
        ra2.scout_user_id,
        ra2.direct_referrer_id,
        c.depth + 1,
        c.visited || ra2.scout_user_id
      FROM chain c
      JOIN public.referral_ancestry ra2 ON ra2.scout_user_id = c.direct_referrer_id
      WHERE c.depth < ${safeMax}
        AND ra2.direct_referrer_id IS NOT NULL
        AND NOT (ra2.scout_user_id = ANY(c.visited))
    )
    SELECT depth AS generation, direct_referrer_id AS scout_user_id
    FROM chain
    ORDER BY depth ASC
    LIMIT ${safeMax};
  `)) as unknown as Array<{ generation: number; scout_user_id: string }>;

  return rows.map((r) => ({
    generation: Number(r.generation),
    scoutUserId: String(r.scout_user_id),
  }));
}

export async function getAdminAttributionAndCommissionOverview(db: NairaScoutDb) {
  const [
    attributions,
    calculations,
    assessments,
    holds,
    disqualifications,
    appeals,
    fraudAlerts,
    corrections,
    reconciliations,
    reversals,
    offsets,
  ] = await Promise.all([
    db.select().from(purchaseAttributions).orderBy(desc(purchaseAttributions.createdAt)).limit(50),
    db
      .select()
      .from(referralCommissionCalculations)
      .orderBy(desc(referralCommissionCalculations.calculatedAt))
      .limit(50),
    db
      .select()
      .from(referralCommissionAssessments)
      .orderBy(desc(referralCommissionAssessments.assessedAt))
      .limit(60),
    db.select().from(referralCommissionHolds).orderBy(desc(referralCommissionHolds.createdAt)).limit(50),
    db
      .select()
      .from(referralCommissionDisqualifications)
      .orderBy(desc(referralCommissionDisqualifications.createdAt))
      .limit(50),
    db
      .select()
      .from(referralCommissionAppeals)
      .orderBy(desc(referralCommissionAppeals.createdAt))
      .limit(50),
    db.select().from(referralFraudAlerts).orderBy(desc(referralFraudAlerts.createdAt)).limit(50),
    db
      .select()
      .from(attributionCorrections)
      .orderBy(desc(attributionCorrections.createdAt))
      .limit(30),
    db
      .select()
      .from(referralCommissionReconciliations)
      .orderBy(desc(referralCommissionReconciliations.createdAt))
      .limit(20),
    db
      .select()
      .from(referralCommissionReversals)
      .orderBy(desc(referralCommissionReversals.createdAt))
      .limit(30),
    db
      .select()
      .from(commissionPayoutOffsets)
      .orderBy(desc(commissionPayoutOffsets.createdAt))
      .limit(30),
  ]);

  return {
    attributions,
    calculations,
    assessments,
    holds,
    disqualifications,
    appeals,
    fraudAlerts,
    corrections,
    reconciliations,
    reversals,
    offsets,
  };
}
