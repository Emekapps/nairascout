import { timingSafeEqual } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { assertAdminRole, AuthorizationError } from '@/lib/auth/rbac';
import {
  assertAdminAal2Session,
  extractSessionIdentityFromRequest,
  loadDbAuthContext,
} from '@/lib/auth/session';
import { runProductReferralsCronSweep } from '@/lib/nairascout-store';

function matchesCronSecret(req: NextRequest): boolean {
  const configured = (process.env.CRON_SECRET || '').trim();
  if (!configured) return false;

  const authHeader = req.headers.get('authorization') || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const headerSecret = req.headers.get('x-cron-secret')?.trim() || '';
  const candidate = bearer || headerSecret;
  if (!candidate) return false;

  const a = Buffer.from(configured);
  const b = Buffer.from(candidate);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

async function handleCronSweep(req: NextRequest) {
  try {
    if (!matchesCronSecret(req)) {
      const identity = await extractSessionIdentityFromRequest(req);
      if (!identity) {
        return NextResponse.json({ error: 'Unauthorized cron execution.' }, { status: 401 });
      }
      await assertAdminAal2Session(req);
      const ctx = await loadDbAuthContext(identity.userId);
      assertAdminRole(ctx, ['PLATFORM_ADMIN', 'OPERATIONS_MANAGER', 'TRUST_AND_SAFETY']);
    }

    const summary = await runProductReferralsCronSweep();
    return NextResponse.json({ ok: true, ...summary });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Product referrals cron sweep failed.' }, { status: 500 });
  }
}

// NS-PRD12-010 & NS-PRD12-016 (B3, B7): Scheduled 30d product referral expiry, 72h reminder & delivery retry sweeper
export async function GET(req: NextRequest) {
  return handleCronSweep(req);
}

export async function POST(req: NextRequest) {
  return handleCronSweep(req);
}
