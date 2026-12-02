import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import { extractSessionIdentityFromRequest } from '@/lib/auth/session';
import { formatPostgresError } from '@/lib/db';
import {
  generateSellerDashboardCsv,
  getSellerDashboardForActor,
} from '@/lib/seller-dashboard';

// NS-BIZ-001..110: Central Seller Dashboard & Reporting API (5-minute server cache + Growth Plus CSV export)
export async function GET(req: NextRequest) {
  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json(
      { error: 'Authentication required.', code: 'UNAUTHENTICATED' },
      { status: 401 }
    );
  }

  try {
    const sp = req.nextUrl.searchParams;
    const period = sp.get('period');
    const from = sp.get('from');
    const to = sp.get('to');
    const forceRefresh = sp.get('refresh') === '1' || sp.get('refresh') === 'true';
    const format = sp.get('format');

    const dashboard = await getSellerDashboardForActor(identity.userId, {
      period,
      from,
      to,
      forceRefresh,
    });

    if (format === 'csv') {
      if (dashboard.businessOverview.subscriptionPlan !== 'SPRAWL') {
        return NextResponse.json(
          {
            error: 'Summary CSV export requires the Growth Plus plan.',
            code: 'PLAN_UPGRADE_REQUIRED',
          },
          { status: 403 }
        );
      }
      if (!dashboard.permissions.canViewAnalytics && !dashboard.permissions.canViewFinancials) {
        return NextResponse.json(
          {
            error: 'Analytics or financial permission is required to export Seller summaries.',
            code: 'FORBIDDEN',
          },
          { status: 403 }
        );
      }

      const csv = generateSellerDashboardCsv(dashboard);
      const filename = `nairascout-seller-summary-${dashboard.period.fromDateLagos}-to-${dashboard.period.toDateLagos}.csv`;
      return new NextResponse(csv, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${filename}"`,
          'Cache-Control': 'no-store',
        },
      });
    }

    return NextResponse.json({ ok: true, dashboard });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.statusCode }
      );
    }
    console.error('[GET /api/seller/dashboard] Failed:', formatPostgresError(err), err);
    return NextResponse.json(
      { error: 'Could not load Seller dashboard data.' },
      { status: 500 }
    );
  }
}
