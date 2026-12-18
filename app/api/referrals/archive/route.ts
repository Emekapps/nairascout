import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import { archiveReferralForActor, getNairaScoutSnapshot } from '@/lib/nairascout-store';

// NS-PRD12-011: Recipient archive / restore toggle (preserves checkout & attribution)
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
    const archived = body?.archived !== false;
    const result = await archiveReferralForActor(identity.userId, referralEventId, archived);
    return NextResponse.json({
      ...result,
      snapshot: await getNairaScoutSnapshot(identity.userId),
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to update referral archive state.' }, { status: 400 });
  }
}
