import { NextRequest, NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import { submitCommissionOrAttributionAppeal } from '@/lib/commission-governance';
import { requireDb } from '@/lib/db';
import {
  commissionPayoutOffsets,
  referralCommissionAppeals,
  referralCommissionHolds,
} from '@/lib/db/attribution-commission-schema';
import { ensureCommerceTables } from '@/lib/db/commerce-schema';

// NS-M13-005 (B5, B10): Read authenticated Scout's commission holds, payout offsets, and eligibility/attribution appeals
export async function GET(req: NextRequest) {
  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const db = requireDb();
    await ensureCommerceTables((q) => db.execute(q));

    const [appeals, holds, offsets] = await Promise.all([
      db
        .select()
        .from(referralCommissionAppeals)
        .where(eq(referralCommissionAppeals.appellantUserId, identity.userId))
        .orderBy(desc(referralCommissionAppeals.createdAt))
        .limit(50),
      db
        .select()
        .from(referralCommissionHolds)
        .where(eq(referralCommissionHolds.beneficiaryScoutId, identity.userId))
        .orderBy(desc(referralCommissionHolds.createdAt))
        .limit(50),
      db
        .select()
        .from(commissionPayoutOffsets)
        .where(eq(commissionPayoutOffsets.beneficiaryScoutId, identity.userId))
        .orderBy(desc(commissionPayoutOffsets.createdAt))
        .limit(50),
    ]);

    return NextResponse.json({
      appeals: appeals.map((a) => ({
        ...a,
        slaDueAt: a.slaDueAt.toISOString(),
        decidedAt: a.decidedAt ? a.decidedAt.toISOString() : null,
        createdAt: a.createdAt.toISOString(),
      })),
      holds: holds.map((h) => ({
        ...h,
        resolvedAt: h.resolvedAt ? h.resolvedAt.toISOString() : null,
        createdAt: h.createdAt.toISOString(),
      })),
      offsets: offsets.map((o) => ({
        ...o,
        amountKobo: Number(o.amountKobo),
        recoveredKobo: Number(o.recoveredKobo),
        createdAt: o.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: 'Could not load commission appeals and holds.' },
      { status: 500 }
    );
  }
}

// NS-M13-005 (B5): Submit commission eligibility appeal or attribution dispute (14-day window, 5-business-day SLA)
export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const appealType =
      body?.appealType === 'ATTRIBUTION_DISPUTE'
        ? 'ATTRIBUTION_DISPUTE'
        : 'COMMISSION_ELIGIBILITY';

    const db = requireDb();
    await ensureCommerceTables((q) => db.execute(q));
    const created = await submitCommissionOrAttributionAppeal(db, identity.userId, {
      appealType,
      orderId: body?.orderId ? String(body.orderId).trim() : null,
      attributionId: body?.attributionId ? String(body.attributionId).trim() : null,
      ledgerReference: body?.ledgerReference ? String(body.ledgerReference).trim() : null,
      reason: String(body?.reason || ''),
      evidencePaths: Array.isArray(body?.evidencePaths)
        ? body.evidencePaths.map((p: unknown) => String(p)).slice(0, 5)
        : undefined,
    });

    return NextResponse.json({ ok: true, appeal: created });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not submit appeal.' }, { status: 400 });
  }
}
