import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import { extractSessionIdentityFromRequest } from '@/lib/auth/session';
import { getScoutCategorySalesSchedule } from '@/lib/nairascout-store';

// NS-UI-350: Authenticated endpoint returning a Scout's category referral sales schedule ordered by decreasing unit sales
export async function GET(req: NextRequest) {
  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json(
      { error: 'Authentication required.', code: 'UNAUTHENTICATED' },
      { status: 401 }
    );
  }

  const scoutId = req.nextUrl.searchParams.get('scoutId')?.trim() || '';
  const category = req.nextUrl.searchParams.get('category')?.trim() || '';

  if (!scoutId || !category) {
    return NextResponse.json(
      { error: 'Both scoutId and category query parameters are required.' },
      { status: 400 }
    );
  }

  try {
    const items = await getScoutCategorySalesSchedule(identity.userId, scoutId, category);
    return NextResponse.json({
      ok: true,
      scoutId,
      category,
      items,
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    console.error('[GET /api/referrals/scout-sales] Failed:', err);
    return NextResponse.json(
      { error: 'Unable to load scout category sales schedule.' },
      { status: 500 }
    );
  }
}
