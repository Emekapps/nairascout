// NS-UI-343 & NS-PRD9-001..010: Shared Search Filters, Multi-Word Matching, Relevance Ranking & Discovery Helpers

export type CommissionRangeFilter =
  | 'all'
  | '100-500'
  | '501-1000'
  | '1001-5000'
  | '5001-10000'
  | '10001-50000'
  | '50001-100000'
  | 'above-100000';

export type VolumeTierFilter =
  | 'all'
  | 'under-1000'
  | '1001-10000'
  | '10001-100000'
  | 'above-100000';

export type PeriodFilter =
  | 'all'
  | 'today'
  | '7d'
  | '30d'
  | '90d'
  | '12m'
  | 'custom';

export type ProductConditionFilter = 'all' | 'NEW' | 'USED' | 'REFURBISHED';

export type ProductAvailabilityFilter = 'all' | 'in_stock' | 'out_of_stock';

export type MarketplaceSortOption =
  | 'relevance'
  | 'newest'
  | 'price_asc'
  | 'price_desc'
  | 'most_popular';

export interface MarketplaceFilterState {
  commissionRange: CommissionRangeFilter;
  soldRange: VolumeTierFilter;
  forwardedRange: VolumeTierFilter;
  period: PeriodFilter;
  customFrom: string; // YYYY-MM-DD
  customTo: string; // YYYY-MM-DD
  // NS-PRD9-005: Core Module 9 Search Filters
  subcategory: string;
  minPriceNaira: string;
  maxPriceNaira: string;
  brand: string;
  condition: ProductConditionFilter;
  availability: ProductAvailabilityFilter;
  specFilters: Record<string, string>;
}

export const DEFAULT_MARKETPLACE_FILTERS: MarketplaceFilterState = {
  commissionRange: 'all',
  soldRange: 'all',
  forwardedRange: 'all',
  period: 'all',
  customFrom: '',
  customTo: '',
  subcategory: '',
  minPriceNaira: '',
  maxPriceNaira: '',
  brand: '',
  condition: 'all',
  availability: 'all',
  specFilters: {},
};

export const MARKETPLACE_SORT_OPTIONS: Array<{ value: MarketplaceSortOption; label: string }> = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'most_popular', label: 'Most Popular' },
];

export const COMMISSION_RANGE_OPTIONS: Array<{ value: CommissionRangeFilter; label: string }> = [
  { value: '100-500', label: '₦100 – ₦500' },
  { value: '501-1000', label: '₦501 – ₦1,000' },
  { value: '1001-5000', label: '₦1,001 – ₦5,000' },
  { value: '5001-10000', label: '₦5,001 – ₦10,000' },
  { value: '10001-50000', label: '₦10,001 – ₦50,000' },
  { value: '50001-100000', label: '₦50,001 – ₦100,000' },
  { value: 'above-100000', label: 'Above ₦100,000' },
];

export const SOLD_RANGE_OPTIONS: Array<{ value: VolumeTierFilter; label: string }> = [
  { value: 'under-1000', label: 'Under 1,000 units' },
  { value: '1001-10000', label: '1,001 – 10,000 units' },
  { value: '10001-100000', label: '10,001 – 100,000 units' },
  { value: 'above-100000', label: 'Above 100,000 units' },
];

export const FORWARDED_RANGE_OPTIONS: Array<{ value: VolumeTierFilter; label: string }> = [
  { value: 'under-1000', label: 'Under 1,000 times' },
  { value: '1001-10000', label: '1,001 – 10,000 times' },
  { value: '10001-100000', label: '10,001 – 100,000 times' },
  { value: 'above-100000', label: 'Above 100,000 times' },
];

export const PERIOD_OPTIONS: Array<{ value: PeriodFilter; label: string }> = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: '12m', label: 'Last 12 months' },
  { value: 'all', label: 'All Time' },
  { value: 'custom', label: 'Custom Date Range' },
];

export const CONDITION_OPTIONS: Array<{ value: ProductConditionFilter; label: string }> = [
  { value: 'all', label: 'All Conditions' },
  { value: 'NEW', label: 'New' },
  { value: 'USED', label: 'Used' },
  { value: 'REFURBISHED', label: 'Refurbished' },
];

export const AVAILABILITY_OPTIONS: Array<{ value: ProductAvailabilityFilter; label: string }> = [
  { value: 'all', label: 'All Listings' },
  { value: 'in_stock', label: 'In Stock Only' },
  { value: 'out_of_stock', label: 'Out of Stock / Unavailable' },
];

export function countActiveMarketplaceFilters(filters: MarketplaceFilterState): number {
  let count = 0;
  if (filters.commissionRange !== 'all') count += 1;
  if (filters.soldRange !== 'all') count += 1;
  if (filters.forwardedRange !== 'all') count += 1;
  if (filters.period !== 'all') count += 1;
  if (filters.subcategory.trim()) count += 1;
  if (filters.minPriceNaira.trim() || filters.maxPriceNaira.trim()) count += 1;
  if (filters.brand.trim()) count += 1;
  if (filters.condition !== 'all') count += 1;
  if (filters.availability !== 'all') count += 1;
  const specCount = Object.values(filters.specFilters ?? {}).filter((v) => v.trim().length > 0).length;
  count += specCount;
  return count;
}

export function matchesCommissionRange(
  priceKobo: number,
  range: CommissionRangeFilter
): boolean {
  if (range === 'all') return true;
  // Referral commission pool = 2% of eligible merchandise price (20% of NairaScout's 10% commission)
  const commissionPoolNaira = Math.round(priceKobo * 0.02) / 100;
  switch (range) {
    case '100-500':
      return commissionPoolNaira >= 100 && commissionPoolNaira <= 500;
    case '501-1000':
      return commissionPoolNaira >= 501 && commissionPoolNaira <= 1000;
    case '1001-5000':
      return commissionPoolNaira >= 1001 && commissionPoolNaira <= 5000;
    case '5001-10000':
      return commissionPoolNaira >= 5001 && commissionPoolNaira <= 10000;
    case '10001-50000':
      return commissionPoolNaira >= 10001 && commissionPoolNaira <= 50000;
    case '50001-100000':
      return commissionPoolNaira >= 50001 && commissionPoolNaira <= 100000;
    case 'above-100000':
      return commissionPoolNaira > 100000;
    default:
      return true;
  }
}

export function matchesVolumeTier(count: number, tier: VolumeTierFilter): boolean {
  if (tier === 'all') return true;
  switch (tier) {
    case 'under-1000':
      return count < 1000;
    case '1001-10000':
      return count >= 1001 && count <= 10000;
    case '10001-100000':
      return count >= 10001 && count <= 100000;
    case 'above-100000':
      return count > 100000;
    default:
      return true;
  }
}

export function matchesPeriodFilter(
  isoDate: string | null | undefined,
  filters: MarketplaceFilterState,
  nowMs: number = Date.now()
): boolean {
  if (filters.period === 'all') return true;
  if (!isoDate) return false;
  const itemTime = new Date(isoDate).getTime();
  if (Number.isNaN(itemTime)) return false;

  if (filters.period === 'today') {
    const startOfToday = new Date(nowMs);
    startOfToday.setHours(0, 0, 0, 0);
    return itemTime >= startOfToday.getTime();
  }
  const dayMs = 24 * 60 * 60 * 1000;
  if (filters.period === '7d') return itemTime >= nowMs - 7 * dayMs;
  if (filters.period === '30d') return itemTime >= nowMs - 30 * dayMs;
  if (filters.period === '90d') return itemTime >= nowMs - 90 * dayMs;
  if (filters.period === '12m') return itemTime >= nowMs - 365 * dayMs;
  if (filters.period === 'custom') {
    if (filters.customFrom) {
      const fromMs = new Date(`${filters.customFrom}T00:00:00`).getTime();
      if (!Number.isNaN(fromMs) && itemTime < fromMs) return false;
    }
    if (filters.customTo) {
      const toMs = new Date(`${filters.customTo}T23:59:59.999`).getTime();
      if (!Number.isNaN(toMs) && itemTime > toMs) return false;
    }
    return true;
  }
  return true;
}

export interface SearchableListingLike {
  id: string;
  title: string;
  shortDescription?: string | null;
  description: string;
  category: string;
  subcategory?: string | null;
  brand?: string | null;
  modelNumber?: string | null;
  condition?: string | null;
  structuredSpecs?: Array<{ key: string; value: string }>;
  specifications?: string[];
  priceKobo: number;
  stock: number;
  availabilityStatus?: string | null;
  moderationStatus?: string | null;
  status?: string | null;
  daysRemaining?: number;
  isStorePaused?: boolean;
  sellerProfileId: string;
  sellerName: string;
  sellerCity: string;
  sellerLga?: string | null;
  imageUrls?: string[];
  unitsSold?: number;
  referralShares?: number;
  impressions?: number;
  createdAt: string;
  publishedAt?: string | null;
}

export function isListingPurchasable(p: SearchableListingLike): boolean {
  if (p.stock <= 0) return false;
  if (p.isStorePaused) return false;
  if (
    p.availabilityStatus === 'OUT_OF_STOCK' ||
    p.availabilityStatus === 'TEMPORARILY_UNAVAILABLE' ||
    p.availabilityStatus === 'DISCONTINUED'
  ) {
    return false;
  }
  if (p.moderationStatus && p.moderationStatus !== 'APPROVED') return false;
  if (p.status === 'PUBLISHED' && typeof p.daysRemaining === 'number' && p.daysRemaining <= 0) {
    return false;
  }
  return true;
}

export function isListingUnavailable(p: SearchableListingLike): boolean {
  return (
    p.stock <= 0 ||
    p.availabilityStatus === 'OUT_OF_STOCK' ||
    p.availabilityStatus === 'TEMPORARILY_UNAVAILABLE' ||
    p.availabilityStatus === 'DISCONTINUED'
  );
}

export function getUnavailableLabel(p: SearchableListingLike): string {
  if (p.availabilityStatus === 'DISCONTINUED') return 'Discontinued';
  if (p.availabilityStatus === 'TEMPORARILY_UNAVAILABLE') return 'Temporarily Unavailable';
  if (p.stock <= 0 || p.availabilityStatus === 'OUT_OF_STOCK') return 'Out of Stock';
  if (p.isStorePaused) return 'Store Paused';
  return 'Unavailable';
}

export function tokenizeSearchQuery(rawQuery: string): string[] {
  const normalized = rawQuery
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .trim();
  if (!normalized) return [];
  return Array.from(
    new Set(
      normalized
        .split(/\s+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 2)
    )
  );
}

function editDistanceOneOrLess(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
      continue;
    }
    edits += 1;
    if (edits > 1) return false;
    if (a.length > b.length) i += 1;
    else if (b.length > a.length) j += 1;
    else {
      i += 1;
      j += 1;
    }
  }
  if (i < a.length || j < b.length) edits += 1;
  return edits <= 1;
}

function textMatchesTokenFuzzy(haystack: string, token: string): boolean {
  if (!haystack) return false;
  if (haystack.includes(token)) return true;
  if (token.length < 4) return false;
  const words = haystack.split(/[\s,./()\-_:]+/);
  for (const word of words) {
    if (word.length >= 4 && Math.abs(word.length - token.length) <= 1) {
      if (editDistanceOneOrLess(word, token)) return true;
    }
  }
  return false;
}

/**
 * Scores a product listing against a search query across all Module 9 searchable attributes.
 * Returns 0 when the query does not match.
 */
export function scoreProductSearchMatch(
  p: SearchableListingLike,
  rawQuery: string
): number {
  const trimmed = rawQuery.trim().toLowerCase();
  if (!trimmed) return 1;

  const title = (p.title || '').toLowerCase();
  const brand = (p.brand || '').toLowerCase();
  const model = (p.modelNumber || '').toLowerCase();
  const category = (p.category || '').toLowerCase();
  const subcategory = (p.subcategory || '').toLowerCase();
  const shortDesc = (p.shortDescription || '').toLowerCase();
  const desc = (p.description || '').toLowerCase();
  const seller = (p.sellerName || '').toLowerCase();
  const specsText = [
    ...(p.structuredSpecs ?? []).map((s) => `${s.key} ${s.value}`),
    ...(p.specifications ?? []),
  ]
    .join(' ')
    .toLowerCase();

  const tokens = tokenizeSearchQuery(trimmed);
  if (tokens.length === 0) {
    const combined = `${title} ${brand} ${model} ${category} ${subcategory} ${shortDesc} ${desc} ${specsText} ${seller}`;
    return combined.includes(trimmed) ? 10 : 0;
  }

  let totalScore = 0;

  // Full phrase boosts (title & brand prioritized per 9.16.4)
  if (title === trimmed) totalScore += 120;
  else if (title.startsWith(trimmed)) totalScore += 80;
  else if (title.includes(trimmed)) totalScore += 55;

  if (brand && (brand === trimmed || brand.includes(trimmed))) totalScore += 45;
  if (model && model.includes(trimmed)) totalScore += 35;

  let matchedTokenCount = 0;
  for (const token of tokens) {
    let tokenScore = 0;
    if (title.includes(token)) tokenScore = Math.max(tokenScore, 24);
    else if (textMatchesTokenFuzzy(title, token)) tokenScore = Math.max(tokenScore, 14);

    if (brand && (brand.includes(token) || textMatchesTokenFuzzy(brand, token))) {
      tokenScore = Math.max(tokenScore, 20);
    }
    if (model && model.includes(token)) tokenScore = Math.max(tokenScore, 16);
    if (category.includes(token) || subcategory.includes(token)) {
      tokenScore = Math.max(tokenScore, 14);
    }
    if (shortDesc.includes(token) || specsText.includes(token)) {
      tokenScore = Math.max(tokenScore, 10);
    }
    if (desc.includes(token) || textMatchesTokenFuzzy(desc, token)) {
      tokenScore = Math.max(tokenScore, 6);
    }
    if (seller.includes(token)) {
      tokenScore = Math.max(tokenScore, 5);
    }

    if (tokenScore > 0) {
      matchedTokenCount += 1;
      totalScore += tokenScore;
    }
  }

  // Require all tokens to match when <= 3 words, or at least ceil(len * 0.65) for longer queries
  const requiredTokens =
    tokens.length <= 3 ? tokens.length : Math.ceil(tokens.length * 0.65);
  if (matchedTokenCount < requiredTokens) {
    return 0;
  }

  return totalScore;
}

/**
 * NS-PRD9-006 (9.16.3): Rule-based organic relevance ranking.
 * Prioritises in-stock availability, search term relevance, listing completeness, recency, and genuine engagement.
 * Paid promotions & Seller subscription tier NEVER boost organic rank.
 */
export function computeProductRelevanceScore(
  p: SearchableListingLike,
  searchQuery: string,
  nowMs: number = Date.now()
): number {
  const availableBoost = isListingPurchasable(p) ? 100000 : 0;
  const searchScore = searchQuery.trim()
    ? scoreProductSearchMatch(p, searchQuery) * 100
    : 0;

  let completenessScore = 0;
  if (p.shortDescription?.trim()) completenessScore += 8;
  if (p.brand?.trim()) completenessScore += 8;
  if ((p.imageUrls?.length ?? 0) >= 2) completenessScore += 10;
  if ((p.structuredSpecs?.length ?? 0) > 0 || (p.specifications?.length ?? 0) > 0) {
    completenessScore += 8;
  }

  const ts = new Date(p.publishedAt || p.createdAt).getTime();
  const ageDays = Number.isNaN(ts) ? 30 : Math.max(0, (nowMs - ts) / (24 * 60 * 60 * 1000));
  const recencyScore = Math.max(0, Math.round((30 - Math.min(30, ageDays)) * 2));

  const engagementScore = Math.min(
    40,
    (p.unitsSold ?? 0) * 3 + Math.min(12, p.referralShares ?? 0)
  );

  return availableBoost + searchScore + completenessScore + recencyScore + engagementScore;
}

export function matchesLocationFilter(
  p: Pick<SearchableListingLike, 'sellerCity' | 'sellerLga'>,
  locationFilter: string
): boolean {
  if (!locationFilter || locationFilter === 'All') return true;
  if (locationFilter.includes(',')) {
    const [lgaPart, ...stateParts] = locationFilter
      .split(',')
      .map((s) => s.trim().toLowerCase());
    const statePart = stateParts.join(', ');
    if (p.sellerCity.toLowerCase() !== statePart) return false;
    if (p.sellerLga) return p.sellerLga.toLowerCase() === lgaPart;
    return true;
  }
  return p.sellerCity.toLowerCase() === locationFilter.toLowerCase();
}

export interface FilterAndSortOptions {
  category?: string;
  forYouOnly?: boolean;
  preferredCategories?: string[];
  location?: string;
  searchQuery?: string;
  filters?: MarketplaceFilterState;
  sort?: MarketplaceSortOption;
  nowMs?: number;
}

export function filterAndSortProducts<T extends SearchableListingLike>(
  products: T[],
  options: FilterAndSortOptions
): T[] {
  const {
    category = 'All',
    forYouOnly = false,
    preferredCategories = [],
    location = 'All',
    searchQuery = '',
    filters = DEFAULT_MARKETPLACE_FILTERS,
    sort = 'relevance',
    nowMs = Date.now(),
  } = options;

  const preferredSet =
    forYouOnly && preferredCategories.length > 0
      ? new Set(preferredCategories.map((c) => c.toLowerCase()))
      : null;

  const minPriceKobo =
    filters.minPriceNaira.trim() !== '' && Number.isFinite(Number(filters.minPriceNaira))
      ? Math.max(0, Math.round(Number(filters.minPriceNaira) * 100))
      : null;
  const maxPriceKobo =
    filters.maxPriceNaira.trim() !== '' && Number.isFinite(Number(filters.maxPriceNaira))
      ? Math.max(0, Math.round(Number(filters.maxPriceNaira) * 100))
      : null;
  const normalizedSubcat = filters.subcategory.trim().toLowerCase();
  const normalizedBrand = filters.brand.trim().toLowerCase();
  const activeSpecEntries = Object.entries(filters.specFilters ?? {}).filter(
    ([, val]) => val.trim().length > 0
  );

  const filtered = products.filter((p) => {
    if (category !== 'All' && p.category.toLowerCase() !== category.toLowerCase()) {
      return false;
    }
    if (preferredSet && !preferredSet.has(p.category.toLowerCase())) {
      return false;
    }
    if (!matchesLocationFilter(p, location)) return false;

    if (searchQuery.trim() && scoreProductSearchMatch(p, searchQuery) <= 0) {
      return false;
    }

    if (normalizedSubcat && (p.subcategory || '').toLowerCase() !== normalizedSubcat) {
      return false;
    }

    if (minPriceKobo !== null && p.priceKobo < minPriceKobo) return false;
    if (maxPriceKobo !== null && p.priceKobo > maxPriceKobo) return false;

    if (normalizedBrand && !(p.brand || '').toLowerCase().includes(normalizedBrand)) {
      return false;
    }

    if (
      filters.condition !== 'all' &&
      (p.condition || 'NEW').toUpperCase() !== filters.condition
    ) {
      return false;
    }

    if (filters.availability === 'in_stock' && !isListingPurchasable(p)) {
      return false;
    }
    if (filters.availability === 'out_of_stock' && !isListingUnavailable(p)) {
      return false;
    }

    if (activeSpecEntries.length > 0) {
      const specMap = new Map(
        (p.structuredSpecs ?? []).map((s) => [s.key.trim().toLowerCase(), s.value.trim().toLowerCase()])
      );
      for (const [specKey, specVal] of activeSpecEntries) {
        const candidate = specMap.get(specKey.trim().toLowerCase());
        if (!candidate || !candidate.includes(specVal.trim().toLowerCase())) {
          return false;
        }
      }
    }

    if (!matchesCommissionRange(p.priceKobo, filters.commissionRange)) return false;
    if (!matchesVolumeTier(p.unitsSold ?? 0, filters.soldRange)) return false;
    if (!matchesVolumeTier(p.referralShares ?? 0, filters.forwardedRange)) return false;
    if (!matchesPeriodFilter(p.publishedAt || p.createdAt, filters, nowMs)) return false;

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (sort === 'newest') {
      const tb = new Date(b.publishedAt || b.createdAt).getTime();
      const ta = new Date(a.publishedAt || a.createdAt).getTime();
      return tb - ta;
    }
    if (sort === 'price_asc') {
      if (a.priceKobo !== b.priceKobo) return a.priceKobo - b.priceKobo;
      return Number(isListingPurchasable(b)) - Number(isListingPurchasable(a));
    }
    if (sort === 'price_desc') {
      if (a.priceKobo !== b.priceKobo) return b.priceKobo - a.priceKobo;
      return Number(isListingPurchasable(b)) - Number(isListingPurchasable(a));
    }
    if (sort === 'most_popular') {
      const popA = (a.unitsSold ?? 0) * 10 + (a.referralShares ?? 0) * 2 + (isListingPurchasable(a) ? 1000 : 0);
      const popB = (b.unitsSold ?? 0) * 10 + (b.referralShares ?? 0) * 2 + (isListingPurchasable(b) ? 1000 : 0);
      if (popB !== popA) return popB - popA;
      return new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime();
    }
    // Default: 'relevance'
    const scoreB = computeProductRelevanceScore(b, searchQuery, nowMs);
    const scoreA = computeProductRelevanceScore(a, searchQuery, nowMs);
    if (scoreB !== scoreA) return scoreB - scoreA;
    return new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime();
  });

  return sorted;
}

/**
 * Extracts dynamic category-specific specification facets from currently eligible listings.
 */
export function extractDynamicSpecFacets<T extends SearchableListingLike>(
  products: T[],
  selectedCategory: string
): Array<{ key: string; options: string[] }> {
  const targetProducts =
    selectedCategory && selectedCategory !== 'All'
      ? products.filter((p) => p.category.toLowerCase() === selectedCategory.toLowerCase())
      : [];

  if (targetProducts.length === 0) return [];

  const facetValues = new Map<string, Set<string>>();
  for (const p of targetProducts) {
    for (const entry of p.structuredSpecs ?? []) {
      const k = entry.key?.trim();
      const v = entry.value?.trim();
      if (!k || !v) continue;
      if (!facetValues.has(k)) facetValues.set(k, new Set());
      facetValues.get(k)!.add(v);
    }
  }

  return Array.from(facetValues.entries())
    .filter(([, values]) => values.size >= 1)
    .slice(0, 6)
    .map(([key, values]) => ({
      key,
      options: Array.from(values).sort((a, b) => a.localeCompare(b)).slice(0, 12),
    }));
}

/**
 * Rules-based PDP recommendations (9.16.8): excludes out-of-stock / unavailable items & dismissed IDs.
 */
export function getPdpDiscoveryCollections<T extends SearchableListingLike>(
  target: T,
  allProducts: T[],
  dismissedIds: string[] = []
): {
  similarProducts: T[];
  moreFromSeller: T[];
  relatedProducts: T[];
} {
  const dismissedSet = new Set(dismissedIds);
  const eligible = allProducts.filter(
    (p) => p.id !== target.id && !dismissedSet.has(p.id) && isListingPurchasable(p)
  );

  const similarScored = eligible
    .map((p) => {
      let score = 0;
      if (p.category.toLowerCase() === target.category.toLowerCase()) score += 40;
      if (
        target.subcategory &&
        p.subcategory &&
        p.subcategory.toLowerCase() === target.subcategory.toLowerCase()
      ) {
        score += 30;
      }
      if (target.brand && p.brand && p.brand.toLowerCase() === target.brand.toLowerCase()) {
        score += 25;
      }
      const priceRatio =
        target.priceKobo > 0 ? Math.abs(p.priceKobo - target.priceKobo) / target.priceKobo : 1;
      if (priceRatio <= 0.4) score += 10;
      return { p, score };
    })
    .filter((x) => x.score >= 40)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);

  const similarProducts = similarScored.slice(0, 6);
  const similarIds = new Set(similarProducts.map((p) => p.id));

  const moreFromSeller = eligible
    .filter((p) => p.sellerProfileId === target.sellerProfileId)
    .slice(0, 6);
  const sellerItemIds = new Set(moreFromSeller.map((p) => p.id));

  const relatedProducts = eligible
    .filter((p) => !similarIds.has(p.id) && !sellerItemIds.has(p.id))
    .sort((a, b) => {
      const sameCityA = a.sellerCity.toLowerCase() === target.sellerCity.toLowerCase() ? 1 : 0;
      const sameCityB = b.sellerCity.toLowerCase() === target.sellerCity.toLowerCase() ? 1 : 0;
      if (sameCityB !== sameCityA) return sameCityB - sameCityA;
      return (b.unitsSold ?? 0) - (a.unitsSold ?? 0);
    })
    .slice(0, 6);

  return { similarProducts, moreFromSeller, relatedProducts };
}
