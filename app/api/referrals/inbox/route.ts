import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import { extractSessionIdentityFromRequest } from '@/lib/auth/session';
import { getPaginatedReferralInboxForActor } from '@/lib/nairascout-store';
import { REFERRAL_INBOX_PAGE_SIZE } from '@/lib/referral-governance';

const ALLOWED_FILTERS = new Set(['all', 'active_unviewed', 'viewed', 'archived', 'expired']);

// NS-PRD12-011: 20-record paginated Inbox endpoint with lifecycle/archive filter tabs
export async function GET(req: NextRequest) {
  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json(
      { error: 'Authentication required.', code: 'UNAUTHENTICATED' },
      { status: 401 }
    );
  }

  try {
    const rawFilter = req.nextUrl.searchParams.get('filter')?.trim() || 'all';
    const filter = (ALLOWED_FILTERS.has(rawFilter) ? rawFilter : 'all') as
      | 'all'
      | 'active_unviewed'
      | 'viewed'
      | 'archived'
      | 'expired';
    const page = Number(req.nextUrl.searchParams.get('page') || '1');
    const pageSize = Number(
      req.nextUrl.searchParams.get('pageSize') || String(REFERRAL_INBOX_PAGE_SIZE)
    );

    const data = await getPaginatedReferralInboxForActor(identity.userId, {
      filter,
      page: Number.isFinite(page) ? page : 1,
      pageSize: Number.isFinite(pageSize) ? pageSize : REFERRAL_INBOX_PAGE_SIZE,
    });

    return NextResponse.json({ ok: true, ...data });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to load referral inbox.' }, { status: 500 });
  }
}
