import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import {
  createExternalReferralLinkForActor,
  getNairaScoutSnapshot,
} from '@/lib/nairascout-store';

// NS-PRD12-009 (A4, A8, B2): Generate persistent shareable external product referral link (/r/[token])
export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json(
      { error: 'Authentication required to generate a shareable referral link.', code: 'UNAUTHENTICATED' },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const productListingId = String(body?.productListingId || '').trim();
    if (!productListingId) {
      return NextResponse.json({ error: 'Product listing ID is required.' }, { status: 400 });
    }

    const result = await createExternalReferralLinkForActor(identity.userId, {
      productListingId,
      note: typeof body?.note === 'string' ? body.note : '',
      upstreamReferralEventId: body?.upstreamReferralEventId
        ? String(body.upstreamReferralEventId)
        : null,
      idempotencyKey: body?.idempotencyKey ? String(body.idempotencyKey) : null,
    });

    return NextResponse.json({
      ok: true,
      event: result.event,
      sharePath: result.sharePath,
      snapshot: await getNairaScoutSnapshot(identity.userId),
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to generate external referral link.' }, { status: 400 });
  }
}
