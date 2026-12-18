import { randomUUID } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import { formatPostgresError, isPostgresConfigured } from '@/lib/db';
import {
  advanceOrderStatus,
  AppealTargetType,
  archiveReferralForActor,
  closeSellerCapabilityVoluntarily,
  createOrderFromCheckout,
  createReferralBatchForActor,
  ensureUserProvisionedInDb,
  getNairaScoutSnapshot,
  inviteToScoutsListForActor,
  manageRelationshipForActor,
  manageSellerSubscriptionForActor,
  markReferralEventOpenedForActor,
  muteScoutForActor,
  OrderFulfilmentStatus,
  reportAbuseForActor,
  requestWithdrawalForActor,
  respondToInvitationForActor,
  SellerPlanId,
  submitGovernanceAppealForActor,
  submitSupportCaseForActor,
  SupportAttachmentDTO,
  SupportCase,
  toggleSellerStorePause,
  upgradeSellerPlanForActor,
  withdrawReferralForActor,
} from '@/lib/nairascout-store';
import type { DeliveryAddressInput, DeliveryMethod } from '@/lib/buyer-commerce';
import {
  AncestorNode,
  calculateThirteenGenerationCommissions,
} from '@/lib/commission-engine';

// NS-ACC-001 & NS-PRI-001: Session snapshot hydration & sanitized Scout directory feed
export async function GET(req: NextRequest) {
  const identity = await extractSessionIdentityFromRequest(req);
  const explicitRefEvent = req.nextUrl.searchParams.get('refEvent') || null;
  const onboardingRefEvent = explicitRefEvent || req.cookies.get('ns_ref_event')?.value || null;
  const refScout = req.cookies.get('ns_ref_scout')?.value || null;

  if (identity && isPostgresConfigured()) {
    try {
      await ensureUserProvisionedInDb(identity, {
        referralEventId: onboardingRefEvent,
        referralScoutUsername: refScout,
      });
    } catch (err) {
      console.error('[GET /api/nairascout] PostgreSQL provisioning failed:', formatPostgresError(err), err);
    }
  }

  return NextResponse.json(await getNairaScoutSnapshot(identity?.userId ?? null, explicitRefEvent));
}

export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const action = body?.action as string;

    // NS-COM-001: Public stateless 13-generation commission schedule simulator
    if (action === 'simulate_commission') {
      const merchNaira = Number(body.merchandiseNaira || 100000);
      const depth = Math.max(0, Math.min(13, Number(body.depth || 13)));
      const ineligibleGens: number[] = Array.isArray(body.ineligibleGens)
        ? body.ineligibleGens
        : [];
      const isReferral = body.isReferral !== false;

      const syntheticAncestry: AncestorNode[] = Array.from({ length: depth }, (_, i) => {
        const gen = i + 1;
        const isIneligible = ineligibleGens.includes(gen);
        return {
          generation: gen,
          scoutId: `sim_gen_${gen}`,
          handle: `ancestor_g${gen}`,
          displayName: `Generation ${gen} Scout`,
          eligible: !isIneligible,
          ineligibilityReason: isIneligible ? 'Simulated ineligible ancestor (no promotion)' : undefined,
        };
      });

      const breakdown = calculateThirteenGenerationCommissions(
        Math.round(merchNaira * 100),
        syntheticAncestry,
        isReferral
      );
      return NextResponse.json({ breakdown });
    }

    // NS-SCT-056 & NS-PRD12-012 (12.21.7): Bot-filtered, 30-min session-deduplicated referral view tracking
    if (action === 'mark_referral_opened') {
      const identityMaybe = await extractSessionIdentityFromRequest(req);
      const userAgent = req.headers.get('user-agent');
      const existingSid = req.cookies.get('ns_view_sid')?.value || null;
      const sessionKey = identityMaybe?.userId
        ? `user:${identityMaybe.userId}`
        : existingSid
          ? `guest:${existingSid}`
          : `guest:${randomUUID()}`;
      const res = await markReferralEventOpenedForActor(
        identityMaybe?.userId ?? null,
        String(body.referralEventId || ''),
        {
          userAgent,
          sessionKey,
          claimSource: body.claimSource ? String(body.claimSource) : 'LINK_VISIT',
        }
      );
      const jsonRes = NextResponse.json(res);
      if (!identityMaybe?.userId && !existingSid && sessionKey.startsWith('guest:')) {
        jsonRes.cookies.set('ns_view_sid', sessionKey.slice(6), {
          path: '/',
          maxAge: 60 * 60 * 24 * 30,
          sameSite: 'lax',
          httpOnly: true,
        });
      }
      return jsonRes;
    }

    const identity = await extractSessionIdentityFromRequest(req);
    if (!identity) {
      return NextResponse.json(
        { error: 'Authentication required. Please sign in or verify via Email OTP.', code: 'UNAUTHENTICATED' },
        { status: 401 }
      );
    }

    const actorUserId = identity.userId;

    // NS-ORD-001, NS-COM-001 & NS-PRD10-003..010: Authenticated checkout with delivery/pickup snapshot, explicit fallback & 13-gen ledger
    if (action === 'checkout') {
      const deliveryMethod: DeliveryMethod | undefined =
        body.deliveryMethod === 'PICKUP'
          ? 'PICKUP'
          : body.deliveryMethod === 'DELIVERY'
            ? 'DELIVERY'
            : undefined;
      const order = await createOrderFromCheckout(actorUserId, {
        productListingId: String(body.productListingId || ''),
        quantity: Number(body.quantity || 1),
        referralEventId: body.referralEventId ? String(body.referralEventId) : null,
        allowDirectFallback: Boolean(body.allowDirectFallback),
        deliveryMethod,
        addressId: body.addressId ? String(body.addressId) : null,
        inlineAddress:
          body.inlineAddress && typeof body.inlineAddress === 'object'
            ? (body.inlineAddress as DeliveryAddressInput)
            : null,
        checkoutSessionId: body.checkoutSessionId ? String(body.checkoutSessionId) : null,
        orderGroupId: body.orderGroupId ? String(body.orderGroupId) : null,
      });
      return NextResponse.json({ order, snapshot: await getNairaScoutSnapshot(actorUserId) });
    }

    if (action === 'advance_order') {
      const order = await advanceOrderStatus(actorUserId, {
        orderId: String(body.orderId || ''),
        nextStatus: body.nextStatus as OrderFulfilmentStatus,
      });
      return NextResponse.json({ order, snapshot: await getNairaScoutSnapshot(actorUserId) });
    }

    // NS-REF-002 & NS-PRD12: Batch product referral creation (1..20 recipients)
    if (action === 'refer_product') {
      const recipientIds: string[] = Array.isArray(body.recipientScoutIds)
        ? body.recipientScoutIds.map(String)
        : body.recipientScoutId
          ? [String(body.recipientScoutId)]
          : [];
      const events = await createReferralBatchForActor(actorUserId, {
        productListingId: String(body.productListingId || ''),
        recipientScoutIds: recipientIds,
        note: String(body.note || ''),
        upstreamReferralEventId: body.upstreamReferralEventId
          ? String(body.upstreamReferralEventId)
          : null,
        idempotencyKey: body.idempotencyKey ? String(body.idempotencyKey) : null,
      });
      return NextResponse.json({
        events,
        event: events[0],
        count: events.length,
        snapshot: await getNairaScoutSnapshot(actorUserId),
      });
    }

    if (action === 'withdraw_referral') {
      const result = await withdrawReferralForActor(
        actorUserId,
        String(body.referralEventId || '')
      );
      return NextResponse.json({
        ...result,
        snapshot: await getNairaScoutSnapshot(actorUserId),
      });
    }

    if (action === 'archive_referral') {
      const result = await archiveReferralForActor(
        actorUserId,
        String(body.referralEventId || ''),
        body.archived !== false
      );
      return NextResponse.json({
        ...result,
        snapshot: await getNairaScoutSnapshot(actorUserId),
      });
    }

    // NS-NET-001 & NS-UI-336: Scouts List invitations, relationship blocks, per-Scout mutes & abuse reporting
    if (action === 'invite_scout') {
      const invitation = await inviteToScoutsListForActor(
        actorUserId,
        String(body.targetScoutId || ''),
        {
          interestCategories: Array.isArray(body.interestCategories)
            ? body.interestCategories.map(String)
            : undefined,
          personalMessage:
            typeof body.personalMessage === 'string' ? body.personalMessage : null,
        }
      );
      return NextResponse.json({ invitation, snapshot: await getNairaScoutSnapshot(actorUserId) });
    }

    if (action === 'respond_invite') {
      await respondToInvitationForActor(actorUserId, {
        invitationId: String(body.invitationId || ''),
        decision: body.decision as 'accept' | 'reject' | 'withdraw',
      });
      return NextResponse.json({ snapshot: await getNairaScoutSnapshot(actorUserId) });
    }

    if (action === 'manage_contact') {
      await manageRelationshipForActor(actorUserId, {
        contactId: body.contactId ? String(body.contactId) : undefined,
        targetUserId: body.targetUserId ? String(body.targetUserId) : undefined,
        operation: body.operation as 'remove' | 'block' | 'unblock',
      });
      return NextResponse.json({ snapshot: await getNairaScoutSnapshot(actorUserId) });
    }

    if (action === 'mute_scout') {
      const res = await muteScoutForActor(
        actorUserId,
        String(body.targetUserId || ''),
        body.muted !== false
      );
      return NextResponse.json({
        ok: true,
        muted: res.muted,
        snapshot: await getNairaScoutSnapshot(actorUserId),
      });
    }

    if (action === 'report_abuse') {
      const report = await reportAbuseForActor(actorUserId, {
        reportedUserId: String(body.reportedUserId || ''),
        referralEventId: body.referralEventId ? String(body.referralEventId) : null,
        invitationId: body.invitationId ? String(body.invitationId) : null,
        category: body.category ? String(body.category) : undefined,
        reason: String(body.reason || ''),
        description: String(body.description || ''),
        evidencePaths: Array.isArray(body.evidencePaths)
          ? body.evidencePaths.map(String)
          : undefined,
      });
      return NextResponse.json({ report, snapshot: await getNairaScoutSnapshot(actorUserId) });
    }

    if (action === 'update_seller_plan') {
      const result = await upgradeSellerPlanForActor(actorUserId, body.planId as SellerPlanId);
      return NextResponse.json({
        subscription: result,
        snapshot: await getNairaScoutSnapshot(actorUserId),
      });
    }

    // NS-SEL-090..125: Prorated upgrades, renewals, grace recovery, scheduled downgrades & cancellation
    if (action === 'manage_subscription') {
      const op = String(body.operation || '');
      if (
        op !== 'purchase' &&
        op !== 'renew' &&
        op !== 'upgrade' &&
        op !== 'schedule_downgrade' &&
        op !== 'cancel' &&
        op !== 'reactivate'
      ) {
        return NextResponse.json({ error: 'Invalid subscription operation.' }, { status: 400 });
      }
      const subscription = await manageSellerSubscriptionForActor(actorUserId, {
        operation: op,
        planId: body.planId ? (String(body.planId) as SellerPlanId) : undefined,
        retainedListingIds: Array.isArray(body.retainedListingIds)
          ? body.retainedListingIds.map(String)
          : undefined,
        paymentReference: body.paymentReference ? String(body.paymentReference) : undefined,
        idempotencyKey: body.idempotencyKey ? String(body.idempotencyKey) : undefined,
      });
      return NextResponse.json({
        ok: true,
        subscription,
        snapshot: await getNairaScoutSnapshot(actorUserId),
      });
    }

    // NS-SEL-155 & NS-BIZ-090 (7.11.5.10): Store pause & resume toggle with optional reason & reopening date
    if (action === 'toggle_store_pause') {
      const paused = Boolean(body.paused);
      const res = await toggleSellerStorePause(actorUserId, paused, {
        reason: typeof body.reason === 'string' ? body.reason : null,
        reopenAt: typeof body.reopenAt === 'string' ? body.reopenAt : null,
      });
      return NextResponse.json({
        ok: true,
        isStorePaused: res.isStorePaused,
        storePauseReason: res.storePauseReason,
        storeReopenAt: res.storeReopenAt,
        snapshot: await getNairaScoutSnapshot(actorUserId),
      });
    }

    if (action === 'submit_support') {
      const supportCase = await submitSupportCaseForActor(actorUserId, {
        topic: (body.topic || 'commission') as SupportCase['topic'],
        subject: String(body.subject || ''),
        details: String(body.details || ''),
        orderId: body.orderId ? String(body.orderId) : null,
        orderItemId: body.orderItemId ? String(body.orderItemId) : null,
        productListingId: body.productListingId ? String(body.productListingId) : null,
        attachments: Array.isArray(body.attachments)
          ? (body.attachments as SupportAttachmentDTO[])
          : [],
      });
      return NextResponse.json({ supportCase, snapshot: await getNairaScoutSnapshot(actorUserId) });
    }

    if (action === 'submit_appeal') {
      const appeal = await submitGovernanceAppealForActor(actorUserId, {
        targetType: (body.targetType || 'RESTRICTION') as AppealTargetType,
        targetRecordId: String(body.targetRecordId || ''),
        appealReason: String(body.appealReason || ''),
        evidencePaths: Array.isArray(body.evidencePaths) ? body.evidencePaths.map(String) : [],
      });
      return NextResponse.json({ appeal, snapshot: await getNairaScoutSnapshot(actorUserId) });
    }

    if (action === 'request_withdrawal') {
      const withdrawal = await requestWithdrawalForActor(actorUserId, {
        amountKobo: body.amountKobo !== undefined ? Number(body.amountKobo) : undefined,
      });
      return NextResponse.json({
        ok: true,
        withdrawal,
        snapshot: await getNairaScoutSnapshot(actorUserId),
      });
    }

    if (action === 'close_seller') {
      await closeSellerCapabilityVoluntarily(
        actorUserId,
        body.reason ? String(body.reason) : undefined
      );
      return NextResponse.json({
        ok: true,
        sellerClosed: true,
        snapshot: await getNairaScoutSnapshot(actorUserId),
      });
    }

    return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
