import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import { recordReferralForwardingForActor } from '@/lib/nairascout-store';

// NS-PRD12-014 (12.14.6): Record forwarding of an existing referral separately without altering origin/ancestry
export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  try {
    const identity = await extractSessionIdentityFromRequest(req);
    const body = await req.json();
    const referralEventId = String(body?.referralEventId || '').trim();
    const shareChannel = String(body?.shareChannel || 'copy_link').trim();
    const result = await recordReferralForwardingForActor(
      identity?.userId ?? null,
      referralEventId,
      shareChannel
    );
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to record referral forwarding.' }, { status: 400 });
  }
}
