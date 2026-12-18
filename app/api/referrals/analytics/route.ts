import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import { extractSessionIdentityFromRequest } from '@/lib/auth/session';
import { getReferralAnalyticsForActor } from '@/lib/nairascout-store';
import type { ReferralAnalyticsPeriod } from '@/lib/referral-governance';

const ALLOWED_PERIODS = new Set<ReferralAnalyticsPeriod>([
  'today',
  '7d',
  '30d',
  'this_month',
  'prev_month',
  'custom',
]);

// NS-PRD12-015 (12.20): Scout Referral Analytics powered by Africa/Lagos boundaries & authoritative ledger
export async function GET(req: NextRequest) {
  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json(
      { error: 'Authentication required.', code: 'UNAUTHENTICATED' },
      { status: 401 }
    );
  }

  try {
    const rawPeriod = (req.nextUrl.searchParams.get('period')?.trim() || '30d') as ReferralAnalyticsPeriod;
    const period: ReferralAnalyticsPeriod = ALLOWED_PERIODS.has(rawPeriod) ? rawPeriod : '30d';
    const startDate = req.nextUrl.searchParams.get('startDate')?.trim() || null;
    const endDate = req.nextUrl.searchParams.get('endDate')?.trim() || null;

    const analytics = await getReferralAnalyticsForActor(identity.userId, {
      period,
      startDate,
      endDate,
    });
    return NextResponse.json({ ok: true, analytics });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to load referral analytics.' }, { status: 500 });
  }
}
