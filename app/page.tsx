import { cookies } from 'next/headers';
import { extractSessionIdentityFromRequest } from '@/lib/auth/session';
import { formatPostgresError, isPostgresConfigured } from '@/lib/db';
import { ensureUserProvisionedInDb, getNairaScoutSnapshot } from '@/lib/nairascout-store';
import NairaScoutApp from '@/components/NairaScoutApp';

export const dynamic = 'force-dynamic';

// NS-UI-310, NS-UI-343, NS-PRD9-015: Forward q, category, location, sort, forYou, and Search Filter params into NairaScoutApp
interface HomePageProps {
  searchParams: Promise<{
    refEvent?: string;
    refScout?: string;
    tab?: string;
    q?: string;
    category?: string;
    subcategory?: string;
    minPrice?: string;
    maxPrice?: string;
    brand?: string;
    condition?: string;
    availability?: string;
    specs?: string;
    sort?: string;
    forYou?: string;
    location?: string;
    commission?: string;
    sold?: string;
    forwarded?: string;
    period?: string;
    from?: string;
    to?: string;
  }>;
}

const VALID_TABS = new Set(['marketplace', 'referrals', 'network', 'wallet', 'seller']);
const VALID_SORTS = new Set(['relevance', 'newest', 'price_asc', 'price_desc', 'most_popular']);

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const cookieStore = await cookies();
  const explicitRefEvent = params.refEvent || null;
  const onboardingRefEvent = explicitRefEvent || cookieStore.get('ns_ref_event')?.value || null;
  const onboardingRefScout = params.refScout || cookieStore.get('ns_ref_scout')?.value || null;
  const identity = await extractSessionIdentityFromRequest();

  if (identity && isPostgresConfigured()) {
    try {
      await ensureUserProvisionedInDb(identity, {
        referralEventId: onboardingRefEvent,
        referralScoutUsername: onboardingRefScout,
      });
    } catch (err) {
      console.error('[HomePage] PostgreSQL provisioning failed:', formatPostgresError(err), err);
    }
  }

  const initialSnapshot = await getNairaScoutSnapshot(identity?.userId ?? null, explicitRefEvent);
  const requestedTab = params.tab && VALID_TABS.has(params.tab) ? params.tab : undefined;
  const requestedSort =
    params.sort && VALID_SORTS.has(params.sort) ? (params.sort as never) : 'relevance';

  let parsedSpecs: Record<string, string> = {};
  if (params.specs) {
    try {
      const candidate = JSON.parse(params.specs);
      if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {
        for (const [k, v] of Object.entries(candidate)) {
          if (typeof v === 'string' && v.trim()) {
            parsedSpecs[k.trim().slice(0, 60)] = v.trim().slice(0, 80);
          }
        }
      }
    } catch {
      parsedSpecs = {};
    }
  }

  return (
    <NairaScoutApp
      initialSnapshot={initialSnapshot}
      initialRefEvent={params.refEvent ?? null}
      initialTab={
        requestedTab as 'marketplace' | 'referrals' | 'network' | 'wallet' | 'seller' | undefined
      }
      initialSearchQuery={params.q ?? ''}
      initialCategory={params.category ?? 'All'}
      initialLocation={params.location ?? 'All'}
      initialSort={requestedSort}
      initialForYou={params.forYou === '1' || params.forYou === 'true'}
      initialFilters={{
        commissionRange: (params.commission as never) || 'all',
        soldRange: (params.sold as never) || 'all',
        forwardedRange: (params.forwarded as never) || 'all',
        period: (params.period as never) || 'all',
        customFrom: params.from ?? '',
        customTo: params.to ?? '',
        subcategory: params.subcategory ?? '',
        minPriceNaira: params.minPrice ?? '',
        maxPriceNaira: params.maxPrice ?? '',
        brand: params.brand ?? '',
        condition: (params.condition as never) || 'all',
        availability: (params.availability as never) || 'all',
        specFilters: parsedSpecs,
      }}
    />
  );
}
