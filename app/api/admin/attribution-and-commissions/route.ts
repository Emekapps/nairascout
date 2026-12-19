import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { assertAdminRole, AuthorizationError } from '@/lib/auth/rbac';
import {
  assertAdminAal2Session,
  extractSessionIdentityFromRequest,
  loadDbAuthContext,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import {
  decideAttributionCorrection,
  requestAttributionCorrection,
} from '@/lib/attribution-service';
import {
  createOrResolveCommissionHold,
  decideCommissionOrAttributionAppeal,
  getAdminAttributionAndCommissionOverview,
  manageCommissionDisqualification,
  processPartialRefundReversal,
  runCommissionReconciliation,
} from '@/lib/commission-governance';
import { requireDb } from '@/lib/db';
import { referralFraudAlerts } from '@/lib/db/attribution-commission-schema';
import { ensureCommerceTables } from '@/lib/db/commerce-schema';

// NS-BPG-010 & NS-M13-010: Admin Attribution & 13-Tier Commission Governance Console (aal2 gated)
export async function GET(req: NextRequest) {
  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    await assertAdminAal2Session(req);
    const ctx = await loadDbAuthContext(identity.userId);
    assertAdminRole(ctx, [
      'PLATFORM_ADMIN',
      'SUPER_ADMIN',
      'FINANCE_OFFICER',
      'TRUST_AND_SAFETY',
      'APPEALS_OFFICER',
      'OPERATIONS_MANAGER',
      'ANALYST_VIEWER',
    ]);

    const db = requireDb();
    await ensureCommerceTables((q) => db.execute(q));
    const overview = await getAdminAttributionAndCommissionOverview(db);
    return NextResponse.json(overview);
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: 'Could not load attribution and commission governance overview.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    await assertAdminAal2Session(req);
    const ctx = await loadDbAuthContext(identity.userId);
    const body = await req.json();
    const action = String(body?.action || '');

    const db = requireDb();
    await ensureCommerceTables((q) => db.execute(q));

    switch (action) {
      case 'hold_create': {
        const holdType =
          body?.holdType === 'ACCOUNT_SUSPENSION_REVIEW' ||
          body?.holdType === 'DISPUTE' ||
          body?.holdType === 'CHARGEBACK'
            ? body.holdType
            : 'FRAUD_REVIEW';
        const res = await createOrResolveCommissionHold(db, identity.userId, {
          mode: 'CREATE',
          beneficiaryScoutId: String(body?.beneficiaryScoutId || ''),
          orderId: body?.orderId ? String(body.orderId) : null,
          ledgerReference: body?.ledgerReference ? String(body.ledgerReference) : null,
          holdType,
          reason: String(body?.reason || ''),
        });
        return NextResponse.json({ ok: true, result: res });
      }
      case 'hold_release':
      case 'hold_forfeit': {
        const res = await createOrResolveCommissionHold(db, identity.userId, {
          mode: action === 'hold_release' ? 'RELEASE' : 'FORFEIT',
          holdId: String(body?.holdId || ''),
          resolutionNotes: String(body?.resolutionNotes || ''),
        });
        return NextResponse.json({ ok: true, result: res });
      }
      case 'disqualify': {
        const res = await manageCommissionDisqualification(db, identity.userId, {
          mode: 'IMPOSE',
          scoutUserId: String(body?.scoutUserId || ''),
          reason: String(body?.reason || ''),
          scope: body?.scope === 'TEMPORARY' ? 'TEMPORARY' : 'PROGRAMME',
        });
        return NextResponse.json({ ok: true, result: res });
      }
      case 'lift_disqualification': {
        const res = await manageCommissionDisqualification(db, identity.userId, {
          mode: 'LIFT',
          disqualificationId: String(body?.disqualificationId || ''),
        });
        return NextResponse.json({ ok: true, result: res });
      }
      case 'decide_appeal': {
        const decision =
          body?.decision === 'OVERTURNED'
            ? 'OVERTURNED'
            : body?.decision === 'DISMISSED'
              ? 'DISMISSED'
              : 'UPHELD';
        const res = await decideCommissionOrAttributionAppeal(db, identity.userId, {
          appealId: String(body?.appealId || ''),
          decision,
          decisionNotes: String(body?.decisionNotes || ''),
        });
        return NextResponse.json({ ok: true, result: res });
      }
      case 'request_correction': {
        const res = await requestAttributionCorrection(db, identity.userId, {
          attributionId: String(body?.attributionId || ''),
          correctedOriginType:
            body?.correctedOriginType === 'DIRECT' ? 'DIRECT' : 'REFERRAL_GENERATED',
          correctedReferralEventId: body?.correctedReferralEventId
            ? String(body.correctedReferralEventId)
            : null,
          reason: String(body?.reason || ''),
        });
        return NextResponse.json({ ok: true, result: res });
      }
      case 'decide_correction': {
        const res = await decideAttributionCorrection(db, identity.userId, {
          correctionId: String(body?.correctionId || ''),
          decision: body?.decision === 'APPROVED' ? 'APPROVED' : 'REJECTED',
          checkerNotes: String(body?.checkerNotes || ''),
        });
        return NextResponse.json({ ok: true, result: res });
      }
      case 'partial_refund_reversal': {
        const res = await processPartialRefundReversal(db, identity.userId, {
          orderId: String(body?.orderId || ''),
          refundedMerchandiseKobo: Math.floor(Number(body?.refundedMerchandiseKobo || 0)),
          refundReference: String(body?.refundReference || ''),
          reason: String(body?.reason || ''),
        });
        return NextResponse.json({ ok: true, result: res });
      }
      case 'resolve_fraud_alert': {
        assertAdminRole(ctx, ['TRUST_AND_SAFETY', 'PLATFORM_ADMIN', 'SUPER_ADMIN']);
        const alertId = String(body?.alertId || '');
        const status =
          body?.status === 'CONFIRMED_FRAUD' ? 'CONFIRMED_FRAUD' : 'DISMISSED';
        const notes = String(body?.notes || '').trim();
        if (!alertId || !notes) {
          throw new AuthorizationError('Alert ID and resolution notes are required.', 400, 'INVALID_INPUT');
        }
        const [updated] = await db
          .update(referralFraudAlerts)
          .set({
            status,
            reviewedBy: identity.userId,
            reviewedAt: new Date(),
            resolutionNotes: notes,
          })
          .where(eq(referralFraudAlerts.id, alertId))
          .returning();
        if (!updated) {
          throw new AuthorizationError('Fraud alert not found.', 404, 'ALERT_NOT_FOUND');
        }
        return NextResponse.json({ ok: true, result: updated });
      }
      case 'run_reconciliation': {
        assertAdminRole(ctx, ['FINANCE_OFFICER', 'PLATFORM_ADMIN', 'SUPER_ADMIN']);
        const reportType = body?.reportType === 'MONTHLY' ? 'MONTHLY' : 'DAILY';
        const res = await runCommissionReconciliation(db, identity.userId, reportType);
        return NextResponse.json({ ok: true, result: res });
      }
      default:
        return NextResponse.json({ error: 'Unsupported admin governance action.' }, { status: 400 });
    }
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Governance action failed.' }, { status: 400 });
  }
}
