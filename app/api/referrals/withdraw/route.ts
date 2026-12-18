import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import { getNairaScoutSnapshot, withdrawReferralForActor } from '@/lib/nairascout-store';

// NS-PRD12-016 (12.21.6): Sender withdraws product referral (halts future attribution while preserving active protection & confirmed orders)
export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json(
      { error: 'Authentication required.', code: 'UNAUTHENTICATED' },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const referralEventId = String(body?.referralEventId || '').trim();
    const result = await withdrawReferralForActor(identity.userId, referralEventId);
    return NextResponse.json({
      ...result,
      snapshot: await getNairaScoutSnapshot(identity.userId),
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to withdraw product referral.' }, { status: 400 });
  }
}
