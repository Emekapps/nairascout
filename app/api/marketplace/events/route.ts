import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import { extractSessionIdentityFromRequest, verifyMutationOrigin } from '@/lib/auth/session';
import { recordMarketplaceAnalyticsEvent } from '@/lib/nairascout-store';

export const dynamic = 'force-dynamic';

// NS-PRD9-013: Append-only Marketplace Funnel Event Tracking (Impressions, PDP visits, BUY/SHARE clicks, Checkout initiations)
export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const identity = await extractSessionIdentityFromRequest(req);
    const eventType = typeof body?.eventType === 'string' ? body.eventType.trim() : '';
    const productListingId =
      typeof body?.productListingId === 'string' ? body.productListingId : null;
    const productListingIds = Array.isArray(body?.productListingIds)
      ? body.productListingIds.filter((id: unknown): id is string => typeof id === 'string')
      : undefined;
    const sourceSurface =
      typeof body?.sourceSurface === 'string' ? body.sourceSurface : 'marketplace';
    const metadata =
      body?.metadata && typeof body.metadata === 'object' && !Array.isArray(body.metadata)
        ? (body.metadata as Record<string, unknown>)
        : {};

    const res = await recordMarketplaceAnalyticsEvent({
      eventType,
      productListingId,
      productListingIds,
      actorUserId: identity?.userId ?? null,
      sourceSurface,
      metadata,
    });

    return NextResponse.json({ ok: true, recorded: res.recorded });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not record marketplace event.' }, { status: 400 });
  }
}
