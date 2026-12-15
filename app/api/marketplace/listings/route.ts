import { NextRequest, NextResponse } from 'next/server';
import { extractSessionIdentityFromRequest } from '@/lib/auth/session';
import { searchMarketplaceListings } from '@/lib/nairascout-store';
import type {
  CommissionRangeFilter,
  MarketplaceSortOption,
  PeriodFilter,
  ProductAvailabilityFilter,
  ProductConditionFilter,
  VolumeTierFilter,
} from '@/lib/search-filters';

export const dynamic = 'force-dynamic';

const VALID_SORTS = new Set<MarketplaceSortOption>([
  'relevance',
  'newest',
  'price_asc',
  'price_desc',
  'most_popular',
]);

// NS-PRD9-017: Server-side cursor-paginated marketplace listing discovery (20 items per page)
export async function GET(req: NextRequest) {
  try {
    const identity = await extractSessionIdentityFromRequest(req);
    const sp = req.nextUrl.searchParams;

    const rawSort = (sp.get('sort') || 'relevance') as MarketplaceSortOption;
    const sort: MarketplaceSortOption = VALID_SORTS.has(rawSort) ? rawSort : 'relevance';

    let specFilters: Record<string, string> = {};
    const specsRaw = sp.get('specs');
    if (specsRaw) {
      try {
        const parsed = JSON.parse(specsRaw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          for (const [k, v] of Object.entries(parsed)) {
            if (typeof v === 'string' && v.trim()) {
              specFilters[k.trim().slice(0, 60)] = v.trim().slice(0, 80);
            }
          }
        }
      } catch {
        specFilters = {};
      }
    }

    const limitParam = Number(sp.get('limit') || 20);
    const limit = Number.isFinite(limitParam) ? Math.max(1, Math.min(50, limitParam)) : 20;

    const result = await searchMarketplaceListings({
      viewerUserId: identity?.userId ?? null,
      q: sp.get('q') || '',
      category: sp.get('category') || 'All',
      forYouOnly: sp.get('forYou') === '1' || sp.get('forYou') === 'true',
      location: sp.get('location') || 'All',
      sort,
      cursor: sp.get('cursor'),
      limit,
      filters: {
        subcategory: sp.get('subcategory') || '',
        minPriceNaira: sp.get('minPrice') || '',
        maxPriceNaira: sp.get('maxPrice') || '',
        brand: sp.get('brand') || '',
        condition: (sp.get('condition') || 'all') as ProductConditionFilter,
        availability: (sp.get('availability') || 'all') as ProductAvailabilityFilter,
        commissionRange: (sp.get('commission') || 'all') as CommissionRangeFilter,
        soldRange: (sp.get('sold') || 'all') as VolumeTierFilter,
        forwardedRange: (sp.get('forwarded') || 'all') as VolumeTierFilter,
        period: (sp.get('period') || 'all') as PeriodFilter,
        customFrom: sp.get('from') || '',
        customTo: sp.get('to') || '',
        specFilters,
      },
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error('[GET /api/marketplace/listings] Failed:', err);
    return NextResponse.json(
      { error: 'Could not load marketplace listings.' },
      { status: 500 }
    );
  }
}
