import { NextRequest, NextResponse } from 'next/server';
import { extractSessionIdentityFromRequest } from '@/lib/auth/session';
import { recordMarketplaceAnalyticsEvent, searchGlobalDirectory } from '@/lib/nairascout-store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') || '').trim();
  if (q.length < 3) {
    return NextResponse.json({
      query: q,
      products: [],
      categories: [],
      brands: [],
      people: [],
      responseTimeMs: 0,
    });
  }

  try {
    const identity = await extractSessionIdentityFromRequest(req);
    const result = await searchGlobalDirectory(q, identity?.userId ?? null);

    // NS-PRD9-014 (9.14.9): Aggregate-only search telemetry (never logs raw query PII or exposes privately)
    void recordMarketplaceAnalyticsEvent({
      eventType: 'SEARCH_QUERY',
      actorUserId: identity?.userId ?? null,
      sourceSurface: 'autocomplete',
      metadata: {
        termLength: q.length,
        wordCount: q.split(/\s+/).filter(Boolean).length,
        productHits: result.products.length,
        categoryHits: result.categories.length,
        brandHits: result.brands.length,
        zeroResults: result.products.length === 0 && result.categories.length === 0 && result.brands.length === 0,
        responseTimeMs: result.responseTimeMs ?? 0,
      },
    }).catch(() => undefined);

    return NextResponse.json(result);
  } catch (err) {
    console.error('[GET /api/search] Failed:', err);
    return NextResponse.json(
      { error: 'Could not perform search.' },
      { status: 500 }
    );
  }
}
