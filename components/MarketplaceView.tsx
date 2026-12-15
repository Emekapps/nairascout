'use client';

import { Fragment, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  ChevronDown,
  ChevronRight,
  Clock,
  Flame,
  History,
  SlidersHorizontal,
  Tag,
  TrendingUp,
  X,
} from '@/components/icons';
import type {
  NairaScoutSnapshot,
  ProductListing,
  ProductReferralEvent,
} from '@/lib/nairascout-store';
import { formatWholeNaira } from '@/lib/commission-engine';
import { DEFAULT_LISTING_CATEGORIES_SEED } from '@/lib/constants/nigeria-and-categories';
import {
  countActiveMarketplaceFilters,
  DEFAULT_MARKETPLACE_FILTERS,
  filterAndSortProducts,
  isListingPurchasable,
  MARKETPLACE_SORT_OPTIONS,
  type MarketplaceFilterState,
  type MarketplaceSortOption,
} from '@/lib/search-filters';
import {
  clearDismissedRecommendations,
  clearRecentlyViewedProducts,
  dismissRecommendationId,
  getDismissedRecommendationIds,
  getRecentlyViewedIds,
  getServerEmptyIds,
  subscribeDiscoveryPrefs,
} from '@/lib/discovery-preferences';
import ProductImage from './ProductImage';
import { ProductCard } from './marketplace/ProductCard';
import { InFeedPromoCarousel } from './marketplace/InFeedPromoCarousel';
import { DismissibleNoticePanel } from './shared/DismissibleNoticePanel';

const PAGE_SIZE = 20;

interface MarketplaceViewProps {
  snapshot: NairaScoutSnapshot;
  onSnapshotUpdate?: (snapshot: NairaScoutSnapshot) => void;
  externalSearchQuery?: string;
  onExternalSearchChange?: (q: string) => void;
  externalLocationFilter?: string;
  onExternalLocationChange?: (loc: string) => void;
  externalCategoryFilter?: string;
  onExternalCategoryChange?: (cat: string) => void;
  externalFilters?: MarketplaceFilterState;
  onExternalFiltersChange?: (filters: MarketplaceFilterState) => void;
  externalSort?: MarketplaceSortOption;
  onExternalSortChange?: (sort: MarketplaceSortOption) => void;
  externalForYouOnly?: boolean;
  onExternalForYouChange?: (forYou: boolean) => void;
  onStartDirectCheckout: (product: ProductListing) => void;
  onOpenReferModal: (product: ProductListing) => void;
  onShareBatch?: (
    product: ProductListing,
    recipientScoutIds: string[]
  ) => Promise<ProductReferralEvent[] | null>;
  onOpenShareModal?: (product: ProductListing, initialRecipientId?: string) => void;
  onDuplicateListing?: (product: ProductListing) => void;
  onGoToReferrals: () => void;
}

export default function MarketplaceView({
  snapshot,
  onSnapshotUpdate,
  externalSearchQuery,
  onExternalSearchChange,
  externalLocationFilter,
  onExternalLocationChange,
  externalCategoryFilter,
  onExternalCategoryChange,
  externalFilters,
  onExternalFiltersChange,
  externalSort,
  onExternalSortChange,
  externalForYouOnly,
  onExternalForYouChange,
  onStartDirectCheckout,
  onOpenReferModal,
  onShareBatch,
  onOpenShareModal,
  onDuplicateListing,
  onGoToReferrals,
}: MarketplaceViewProps) {
  const [localSelectedCategory, setLocalSelectedCategory] = useState<string>('All');
  const [localSearchQuery, setLocalSearchQuery] = useState('');
  const [localCityFilter, setLocalCityFilter] = useState<string>('All');
  const [localFilters, setLocalFilters] = useState<MarketplaceFilterState>(
    DEFAULT_MARKETPLACE_FILTERS
  );
  const [localSort, setLocalSort] = useState<MarketplaceSortOption>('relevance');
  const [localForYouOnly, setLocalForYouOnly] = useState(false);
  const [referenceNowMs] = useState<number>(() => Date.now());

  // NS-PRD9-009 & NS-PRD9-014: Client-local shelves state (SSR-safe via useSyncExternalStore)
  const [shelvesExpanded, setShelvesExpanded] = useState(true);
  const recentlyViewedIds = useSyncExternalStore(
    subscribeDiscoveryPrefs,
    getRecentlyViewedIds,
    getServerEmptyIds
  );
  const dismissedIds = useSyncExternalStore(
    subscribeDiscoveryPrefs,
    getDismissedRecommendationIds,
    getServerEmptyIds
  );
  const [resettingPrefs, setResettingPrefs] = useState(false);

  // NS-PRD9-017: 20-item progressive loading / cursor pagination
  const [paginationState, setPaginationState] = useState<{
    key: string;
    limit: number;
    exhausted: boolean;
  }>({ key: '', limit: PAGE_SIZE, exhausted: false });
  const [cursorFetchedProducts, setCursorFetchedProducts] = useState<ProductListing[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);

  const sentImpressionsRef = useRef<Set<string>>(new Set());

  const searchQuery = externalSearchQuery !== undefined ? externalSearchQuery : localSearchQuery;
  const setSearchQuery = onExternalSearchChange ?? setLocalSearchQuery;
  const cityFilter = externalLocationFilter !== undefined ? externalLocationFilter : localCityFilter;
  const setCityFilter = onExternalLocationChange ?? setLocalCityFilter;
  const selectedCategory =
    externalCategoryFilter !== undefined ? externalCategoryFilter : localSelectedCategory;
  const setSelectedCategory = onExternalCategoryChange ?? setLocalSelectedCategory;
  const activeFilters = externalFilters ?? localFilters;
  const setFilters = onExternalFiltersChange ?? setLocalFilters;
  const activeSort = externalSort ?? localSort;
  const setActiveSort = onExternalSortChange ?? setLocalSort;
  const forYouOnly = externalForYouOnly ?? localForYouOnly;
  const setForYouOnly = onExternalForYouChange ?? setLocalForYouOnly;

  const activeFilterCount = countActiveMarketplaceFilters(activeFilters);

  const preferredCategories = useMemo(
    () =>
      snapshot.authenticated && snapshot.activeScout
        ? snapshot.activeScout.preferredCategories.filter(Boolean)
        : [],
    [snapshot.authenticated, snapshot.activeScout]
  );
  const hasPreferredCategories = preferredCategories.length > 0;

  const activePlatformCategories = useMemo(() => {
    return snapshot.categories && snapshot.categories.length > 0
      ? snapshot.categories
          .filter((c) => c.isActive && !c.parentId)
          .map((c) => c.name)
      : DEFAULT_LISTING_CATEGORIES_SEED.map((c) => c.name);
  }, [snapshot.categories]);

  const allMergedProducts = useMemo(() => {
    if (cursorFetchedProducts.length === 0) return snapshot.products;
    const seen = new Set(snapshot.products.map((p) => p.id));
    const merged = [...snapshot.products];
    for (const item of cursorFetchedProducts) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        merged.push(item);
      }
    }
    return merged;
  }, [snapshot.products, cursorFetchedProducts]);

  // NS-PRD9-002: Show all categories on feed without locking "All" to preferredCategories
  const categories = useMemo(() => {
    const productCats = allMergedProducts.map((p) => p.category).filter(Boolean);
    const orderedPreferred = hasPreferredCategories
      ? preferredCategories.filter((c) => activePlatformCategories.includes(c) || productCats.includes(c))
      : [];
    const base = Array.from(
      new Set([...orderedPreferred, ...activePlatformCategories, ...productCats])
    );
    if (
      externalCategoryFilter &&
      externalCategoryFilter !== 'All' &&
      !base.includes(externalCategoryFilter)
    ) {
      return ['All', ...base, externalCategoryFilter];
    }
    return ['All', ...base];
  }, [
    allMergedProducts,
    hasPreferredCategories,
    preferredCategories,
    activePlatformCategories,
    externalCategoryFilter,
  ]);

  const effectiveCategory =
    selectedCategory === 'All' || categories.includes(selectedCategory) ? selectedCategory : 'All';

  // NS-PRD9-001: Subcategories dynamically derived for selected category
  const availableSubcategories = useMemo(() => {
    if (effectiveCategory === 'All') return [];
    const selectedCatRow = (snapshot.categories ?? []).find(
      (c) => c.name.toLowerCase() === effectiveCategory.toLowerCase() && !c.parentId
    );
    const dbSubcats = selectedCatRow
      ? (snapshot.categories ?? [])
          .filter((c) => c.isActive && c.parentId === selectedCatRow.id)
          .map((c) => c.name)
      : [];
    const listingSubcats = allMergedProducts
      .filter((p) => p.category.toLowerCase() === effectiveCategory.toLowerCase())
      .map((p) => (p.subcategory || '').trim())
      .filter(Boolean);
    return Array.from(new Set([...dbSubcats, ...listingSubcats]));
  }, [effectiveCategory, snapshot.categories, allMergedProducts]);

  const paginationKey = useMemo(
    () =>
      JSON.stringify([
        effectiveCategory,
        cityFilter,
        searchQuery,
        activeFilters,
        activeSort,
        forYouOnly,
      ]),
    [effectiveCategory, cityFilter, searchQuery, activeFilters, activeSort, forYouOnly]
  );
  const visibleLimit =
    paginationState.key === paginationKey ? paginationState.limit : PAGE_SIZE;
  const serverCursorExhausted =
    paginationState.key === paginationKey ? paginationState.exhausted : false;

  const filteredProducts = useMemo(() => {
    return filterAndSortProducts(allMergedProducts, {
      category: effectiveCategory,
      forYouOnly,
      preferredCategories,
      location: cityFilter,
      searchQuery,
      filters: activeFilters,
      sort: activeSort,
      nowMs: referenceNowMs,
    });
  }, [
    allMergedProducts,
    effectiveCategory,
    forYouOnly,
    preferredCategories,
    cityFilter,
    searchQuery,
    activeFilters,
    activeSort,
    referenceNowMs,
  ]);

  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleLimit),
    [filteredProducts, visibleLimit]
  );

  // NS-PRD9-013: Fire batch IMPRESSION events once per product per session
  useEffect(() => {
    if (typeof window === 'undefined' || displayedProducts.length === 0) return;
    const unrecorded = displayedProducts
      .map((p) => p.id)
      .filter((id) => !sentImpressionsRef.current.has(id))
      .slice(0, 20);
    if (unrecorded.length === 0) return;
    for (const id of unrecorded) {
      sentImpressionsRef.current.add(id);
    }
    void fetch('/api/marketplace/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'NairaScout',
      },
      keepalive: true,
      body: JSON.stringify({
        eventType: 'IMPRESSION',
        productListingIds: unrecorded,
        sourceSurface: searchQuery.trim() ? 'search_results' : 'marketplace_feed',
      }),
    }).catch(() => undefined);
  }, [displayedProducts, searchQuery]);

  // NS-PRD9-008: Compact discovery shelves (Newly Added, Popular Products, Recently Viewed)
  const showShelves =
    snapshot.products.length > 0 &&
    !searchQuery.trim() &&
    activeFilterCount === 0 &&
    effectiveCategory === 'All' &&
    !forYouOnly &&
    cityFilter === 'All';

  const discoveryShelves = useMemo(() => {
    const dismissedSet = new Set(dismissedIds);
    const purchasable = allMergedProducts.filter(
      (p) => isListingPurchasable(p) && !dismissedSet.has(p.id)
    );
    const newlyAdded = [...purchasable]
      .sort((a, b) => {
        const tb = new Date(b.publishedAt || b.createdAt).getTime();
        const ta = new Date(a.publishedAt || a.createdAt).getTime();
        return tb - ta;
      })
      .slice(0, 8);

    const popularProducts = [...purchasable]
      .filter((p) => (p.unitsSold ?? 0) > 0 || (p.referralShares ?? 0) > 0)
      .sort(
        (a, b) =>
          (b.unitsSold ?? 0) * 10 +
          (b.referralShares ?? 0) * 2 -
          ((a.unitsSold ?? 0) * 10 + (a.referralShares ?? 0) * 2)
      )
      .slice(0, 8);

    const byId = new Map(allMergedProducts.map((p) => [p.id, p]));
    const recentlyViewed = recentlyViewedIds
      .map((id) => byId.get(id))
      .filter((p): p is ProductListing => Boolean(p && !dismissedSet.has(p.id)))
      .slice(0, 8);

    return { newlyAdded, popularProducts, recentlyViewed };
  }, [allMergedProducts, dismissedIds, recentlyViewedIds]);

  const handleDismissShelfItem = (productId: string) => {
    dismissRecommendationId(productId);
  };

  const handleRestoreDismissed = () => {
    clearDismissedRecommendations();
  };

  const handleClearRecentlyViewed = () => {
    clearRecentlyViewedProducts();
  };

  const handleResetAllPreferences = async () => {
    setForYouOnly(false);
    clearDismissedRecommendations();
    if (snapshot.authenticated && hasPreferredCategories) {
      setResettingPrefs(true);
      try {
        const res = await fetch('/api/settings', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'NairaScout',
          },
          body: JSON.stringify({
            section: 'profile',
            preferredCategories: [],
          }),
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data?.snapshot && onSnapshotUpdate) {
          onSnapshotUpdate(data.snapshot);
        }
      } finally {
        setResettingPrefs(false);
      }
    }
  };

  const handleClearAllFilters = () => {
    setSelectedCategory('All');
    setCityFilter('All');
    setSearchQuery('');
    setForYouOnly(false);
    setActiveSort('relevance');
    setFilters(DEFAULT_MARKETPLACE_FILTERS);
  };

  const handleLoadMore = async () => {
    const nextLimit = visibleLimit + PAGE_SIZE;
    if (filteredProducts.length >= nextLimit || serverCursorExhausted) {
      setPaginationState({
        key: paginationKey,
        limit: nextLimit,
        exhausted: serverCursorExhausted,
      });
      return;
    }

    const lastDisplayed = displayedProducts[displayedProducts.length - 1];
    if (!lastDisplayed) {
      setPaginationState({
        key: paginationKey,
        limit: nextLimit,
        exhausted: serverCursorExhausted,
      });
      return;
    }

    setLoadingMore(true);
    let nextExhausted: boolean = serverCursorExhausted;
    try {
      const params = new URLSearchParams();
      params.set('limit', String(PAGE_SIZE));
      params.set('sort', activeSort);
      if (effectiveCategory !== 'All') params.set('category', effectiveCategory);
      if (forYouOnly) params.set('forYou', '1');
      if (cityFilter !== 'All') params.set('location', cityFilter);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (activeFilters.subcategory) params.set('subcategory', activeFilters.subcategory);
      if (activeFilters.minPriceNaira) params.set('minPrice', activeFilters.minPriceNaira);
      if (activeFilters.maxPriceNaira) params.set('maxPrice', activeFilters.maxPriceNaira);
      if (activeFilters.brand) params.set('brand', activeFilters.brand);
      if (activeFilters.condition !== 'all') params.set('condition', activeFilters.condition);
      if (activeFilters.availability !== 'all') {
        params.set('availability', activeFilters.availability);
      }
      if (activeFilters.commissionRange !== 'all') {
        params.set('commission', activeFilters.commissionRange);
      }
      if (activeFilters.soldRange !== 'all') params.set('sold', activeFilters.soldRange);
      if (activeFilters.forwardedRange !== 'all') {
        params.set('forwarded', activeFilters.forwardedRange);
      }
      if (activeFilters.period !== 'all') params.set('period', activeFilters.period);
      if (activeFilters.customFrom) params.set('from', activeFilters.customFrom);
      if (activeFilters.customTo) params.set('to', activeFilters.customTo);
      if (Object.keys(activeFilters.specFilters ?? {}).length > 0) {
        params.set('specs', JSON.stringify(activeFilters.specFilters));
      }
      params.set('cursor', lastDisplayed.id);

      const res = await fetch(`/api/marketplace/listings?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as {
          items?: ProductListing[];
          hasMore?: boolean;
        };
        if (Array.isArray(data.items) && data.items.length > 0) {
          setCursorFetchedProducts((prev) => {
            const seen = new Set(prev.map((x) => x.id));
            const next = [...prev];
            for (const item of data.items!) {
              if (!seen.has(item.id)) {
                seen.add(item.id);
                next.push(item);
              }
            }
            return next;
          });
        }
        if (!data.hasMore) {
          nextExhausted = true;
        }
      }
    } catch {
      // Fall back cleanly to local slice increment
    } finally {
      setPaginationState({
        key: paginationKey,
        limit: nextLimit,
        exhausted: nextExhausted,
      });
      setLoadingMore(false);
    }
  };

  const hasMoreItems = displayedProducts.length < filteredProducts.length;
  const activeInboxCount = snapshot.referralsInbox.filter((r) => r.status === 'active').length;

  const hasAnyActiveFilterPill =
    activeFilterCount > 0 ||
    cityFilter !== 'All' ||
    forYouOnly ||
    effectiveCategory !== 'All' ||
    Boolean(searchQuery.trim());

  return (
    <div className="space-y-6">
      {/* Product Discovery Feed — Top of Marketplace */}
      <section id="discovery-catalogue" className="space-y-4">
        <DismissibleNoticePanel
          storageKey="nairascout_feed_discovery_notice_v1"
          title="General Product Discovery"
          description="Buy initiates a direct marketplace order • Forward shares a traceable Referral Card"
          ariaLabel="General Product Discovery Notice"
        />

        {/* Category Filter Pills + Optional "For You" Toggle */}
        <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar scrollbar-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] pb-1">
          <div className="flex items-center gap-2 w-max">
            {categories.map((cat) => {
              const active = effectiveCategory === cat && !(cat === 'All' && forYouOnly);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    if (cat !== effectiveCategory) {
                      setFilters({ ...activeFilters, subcategory: '', specFilters: {} });
                    }
                    setSelectedCategory(cat);
                    if (cat === 'All') {
                      setForYouOnly(false);
                    }
                  }}
                  className={`px-3.5 py-2 text-xs rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? 'bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:text-[#FFFFFF] dark:border-[#3A6B49] font-semibold'
                      : 'bg-card text-foreground border-border hover:bg-muted font-medium'
                  }`}
                >
                  {cat}
                </button>
              );
            })}

            {snapshot.authenticated && hasPreferredCategories && (
              <button
                type="button"
                onClick={() => {
                  const next = !forYouOnly;
                  setForYouOnly(next);
                  if (next) setSelectedCategory('All');
                }}
                aria-pressed={forYouOnly}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  forYouOnly
                    ? 'bg-[#5C7C5D] text-white border-[#5C7C5D] dark:bg-[#6E9470] dark:border-[#6E9470] font-semibold'
                    : 'bg-[#F2F6F2] text-[#2E5339] border-[#5C7C5D]/40 dark:bg-[#1F2E24] dark:text-[#6E9470] font-semibold hover:opacity-90'
                }`}
              >
                <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                For You ({preferredCategories.length})
              </button>
            )}
          </div>
        </div>

        {/* Subcategory Pills when a parent category has subcategories */}
        {effectiveCategory !== 'All' && availableSubcategories.length > 0 && (
          <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar scrollbar-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] pb-1">
            <div className="flex items-center gap-1.5 w-max">
              <button
                type="button"
                onClick={() => setFilters({ ...activeFilters, subcategory: '' })}
                className={`px-3 py-1.5 text-[11px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  !activeFilters.subcategory
                    ? 'bg-secondary text-foreground border-foreground/30 font-semibold'
                    : 'bg-background text-muted-foreground border-border hover:text-foreground'
                }`}
              >
                All {effectiveCategory}
              </button>
              {availableSubcategories.map((sub) => {
                const active = activeFilters.subcategory.toLowerCase() === sub.toLowerCase();
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() =>
                      setFilters({ ...activeFilters, subcategory: active ? '' : sub })
                    }
                    className={`px-3 py-1.5 text-[11px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      active
                        ? 'bg-[#5C7C5D] text-white border-[#5C7C5D] dark:bg-[#6E9470] dark:border-[#6E9470] font-semibold'
                        : 'bg-background text-muted-foreground border-border hover:text-foreground'
                    }`}
                  >
                    {sub}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* NS-PRD9-008: Compact Collapsible Discovery Shelves (Newly Added, Popular Products, Recently Viewed) */}
        {showShelves &&
          (discoveryShelves.newlyAdded.length > 0 ||
            discoveryShelves.popularProducts.length > 0 ||
            discoveryShelves.recentlyViewed.length > 0) && (
            <div className="rounded-2xl border border-border bg-card/70 p-3.5 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShelvesExpanded((prev) => !prev)}
                  aria-expanded={shelvesExpanded}
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-foreground cursor-pointer"
                >
                  {shelvesExpanded ? (
                    <ChevronDown className="w-4 h-4 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />
                  )}
                  <span>Discovery Shelves</span>
                </button>

                <div className="flex flex-wrap items-center gap-3 text-[11px]">
                  {dismissedIds.length > 0 && (
                    <button
                      type="button"
                      onClick={handleRestoreDismissed}
                      className="font-semibold text-[#2E5339] dark:text-[#6E9470] hover:underline cursor-pointer"
                    >
                      Restore dismissed ({dismissedIds.length})
                    </button>
                  )}
                  {snapshot.authenticated && hasPreferredCategories && (
                    <button
                      type="button"
                      disabled={resettingPrefs}
                      onClick={handleResetAllPreferences}
                      className="font-semibold text-muted-foreground hover:text-foreground cursor-pointer disabled:opacity-50"
                    >
                      {resettingPrefs ? 'Resetting...' : 'Reset preferences'}
                    </button>
                  )}
                </div>
              </div>

              {shelvesExpanded && (
                <div className="space-y-4 pt-1">
                  {discoveryShelves.recentlyViewed.length > 0 && (
                    <CompactShelfRow
                      title="Recently Viewed"
                      icon={<History className="w-3.5 h-3.5 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />}
                      items={discoveryShelves.recentlyViewed}
                      onDismiss={handleDismissShelfItem}
                      action={
                        <button
                          type="button"
                          onClick={handleClearRecentlyViewed}
                          className="text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          Clear history
                        </button>
                      }
                    />
                  )}

                  {discoveryShelves.newlyAdded.length > 0 && (
                    <CompactShelfRow
                      title="Newly Added"
                      icon={<Clock className="w-3.5 h-3.5 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />}
                      items={discoveryShelves.newlyAdded}
                      onDismiss={handleDismissShelfItem}
                    />
                  )}

                  {discoveryShelves.popularProducts.length > 0 && (
                    <CompactShelfRow
                      title="Popular Products"
                      icon={<Flame className="w-3.5 h-3.5 text-[#C88A2B] dark:text-[#E0A13B]" aria-hidden="true" />}
                      items={discoveryShelves.popularProducts}
                      onDismiss={handleDismissShelfItem}
                    />
                  )}
                </div>
              )}
            </div>
          )}

        {/* Active Filter Summary Chips */}
        {hasAnyActiveFilterPill && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#F2F6F2] dark:bg-[#1F2E24] border border-[#5C7C5D]/40 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-card border border-border text-[11px] font-semibold text-foreground cursor-pointer"
                >
                  Search: &ldquo;{searchQuery.trim()}&rdquo;
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
              {effectiveCategory !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-card border border-border text-[11px] font-semibold text-foreground cursor-pointer"
                >
                  {effectiveCategory}
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
              {activeFilters.subcategory && (
                <button
                  type="button"
                  onClick={() => setFilters({ ...activeFilters, subcategory: '' })}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-card border border-border text-[11px] font-semibold text-foreground cursor-pointer"
                >
                  Sub: {activeFilters.subcategory}
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
              {forYouOnly && (
                <button
                  type="button"
                  onClick={() => setForYouOnly(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-card border border-border text-[11px] font-semibold text-foreground cursor-pointer"
                >
                  For You Only
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
              {cityFilter !== 'All' && (
                <button
                  type="button"
                  onClick={() => setCityFilter('All')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-card border border-border text-[11px] font-semibold text-foreground cursor-pointer"
                >
                  Location: {cityFilter}
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
              {activeFilters.brand && (
                <button
                  type="button"
                  onClick={() => setFilters({ ...activeFilters, brand: '' })}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-card border border-border text-[11px] font-semibold text-foreground cursor-pointer"
                >
                  Brand: {activeFilters.brand}
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
              {(activeFilters.minPriceNaira || activeFilters.maxPriceNaira) && (
                <button
                  type="button"
                  onClick={() =>
                    setFilters({ ...activeFilters, minPriceNaira: '', maxPriceNaira: '' })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-card border border-border text-[11px] font-semibold text-foreground cursor-pointer"
                >
                  ₦{activeFilters.minPriceNaira || '0'} – ₦{activeFilters.maxPriceNaira || 'Any'}
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
              {activeFilters.condition !== 'all' && (
                <button
                  type="button"
                  onClick={() => setFilters({ ...activeFilters, condition: 'all' })}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-card border border-border text-[11px] font-semibold text-foreground cursor-pointer"
                >
                  Condition: {activeFilters.condition}
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
              {activeFilters.availability !== 'all' && (
                <button
                  type="button"
                  onClick={() => setFilters({ ...activeFilters, availability: 'all' })}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-card border border-border text-[11px] font-semibold text-foreground cursor-pointer"
                >
                  {activeFilters.availability === 'in_stock' ? 'In Stock Only' : 'Unavailable'}
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleClearAllFilters}
              className="inline-flex items-center gap-1 font-semibold text-[#2E5339] dark:text-[#6E9470] hover:underline cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Clear all
            </button>
          </div>
        )}

        {/* Sort & Result Count Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="font-numeric font-semibold text-foreground tabular-nums">
              {filteredProducts.length === 0
                ? '0 matching listings'
                : `Showing ${displayedProducts.length} of ${filteredProducts.length} listing${
                    filteredProducts.length === 1 ? '' : 's'
                  }`}
            </span>
            {snapshot.authenticated && hasPreferredCategories && (
              <Link
                href="/settings"
                className="text-[11px] font-semibold text-[#2E5339] dark:text-[#6E9470] hover:underline"
              >
                Edit interests
              </Link>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="marketplace-sort-select"
              className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              Sort:
            </label>
            <select
              id="marketplace-sort-select"
              value={activeSort}
              onChange={(e) => setActiveSort(e.target.value as MarketplaceSortOption)}
              className="px-[14px] py-1.5 text-xs font-semibold bg-card border border-border rounded-xl text-foreground cursor-pointer"
            >
              {MARKETPLACE_SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-2xl p-8 sm:p-12 text-center space-y-4">
              <p className="font-sans text-lg font-semibold text-foreground">
                {snapshot.products.length === 0
                  ? 'No published listings yet'
                  : forYouOnly
                    ? 'No listings in your Preferred Categories match right now'
                    : 'No matching products found'}
              </p>
              <p className="text-sm text-muted-foreground max-w-lg mx-auto">
                {snapshot.products.length === 0
                  ? 'Verified Sellers can create product listings, save them as draft, and publish them to the live marketplace from the Seller Hub'
                  : 'Check your spelling, try shorter or fewer keywords, widen your price range, or explore another active category below.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {snapshot.products.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAllFilters}
                    className="px-4 py-2 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl cursor-pointer"
                  >
                    Clear All Filters
                  </button>
                )}
                {hasPreferredCategories && snapshot.authenticated && (
                  <Link
                    href="/settings"
                    className="px-4 py-2 text-xs font-semibold text-foreground border border-border bg-background hover:bg-muted rounded-xl"
                  >
                    Edit Preferred Categories
                  </Link>
                )}
              </div>

              {snapshot.products.length > 0 && activePlatformCategories.length > 0 && (
                <div className="pt-4 border-t border-border/70 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Browse Active Categories
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {activePlatformCategories.slice(0, 6).map((cat) => (
                      <button
                        key={`empty-cat-${cat}`}
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setForYouOnly(false);
                          setFilters(DEFAULT_MARKETPLACE_FILTERS);
                          setSelectedCategory(cat);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-secondary hover:bg-muted border border-border text-xs font-semibold text-foreground cursor-pointer"
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
              {displayedProducts.map((product, index) => (
                <Fragment key={product.id}>
                  <ProductCard
                    product={product}
                    snapshot={snapshot}
                    onBuyDirect={onStartDirectCheckout}
                    onRefer={onOpenReferModal}
                    onShareBatch={onShareBatch}
                    onOpenShareModal={onOpenShareModal}
                    onDuplicate={onDuplicateListing}
                  />
                  {(index + 1) % 25 === 0 && (
                    <div className="col-span-full">
                      <InFeedPromoCarousel
                        onGoToReferrals={onGoToReferrals}
                        activeInboxCount={activeInboxCount}
                      />
                    </div>
                  )}
                </Fragment>
              ))}
            </div>

            {hasMoreItems && (
              <div className="flex flex-col items-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={handleLoadMore}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-card border border-border hover:bg-muted text-xs font-bold uppercase tracking-wider text-foreground disabled:opacity-50 cursor-pointer"
                >
                  <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {loadingMore
                      ? 'Loading more...'
                      : `Load More (${filteredProducts.length - displayedProducts.length} remaining)`}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

interface CompactShelfRowProps {
  title: string;
  icon: React.ReactNode;
  items: ProductListing[];
  onDismiss: (productId: string) => void;
  action?: React.ReactNode;
}

function CompactShelfRow({
  title,
  icon,
  items,
  onDismiss,
  action,
}: CompactShelfRowProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5">
          {icon}
          <h2 className="font-sans text-xs font-bold text-foreground">{title}</h2>
        </div>
        {action}
      </div>

      <div className="flex gap-2.5 overflow-x-auto no-scrollbar scrollbar-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] pb-1">
        {items.map((item) => (
          <div
            key={`${title}-${item.id}`}
            className="relative w-40 sm:w-44 shrink-0 rounded-xl border border-border bg-card overflow-hidden group"
          >
            <button
              type="button"
              onClick={() => onDismiss(item.id)}
              aria-label={`Dismiss ${item.title} from ${title}`}
              title="Dismiss suggestion"
              className="absolute top-1.5 right-1.5 z-10 w-6 h-6 rounded-full bg-black/60 text-white hover:bg-black/80 flex items-center justify-center opacity-85 hover:opacity-100 cursor-pointer"
            >
              <X className="w-3 h-3" aria-hidden="true" />
            </button>

            <Link
              href={`/products/${encodeURIComponent(item.id)}`}
              className="block focus-visible:outline-2 focus-visible:outline-ring"
            >
              <div className="aspect-[4/3] w-full bg-[#EDE4D7] dark:bg-[#262E2A] overflow-hidden">
                <ProductImage
                  src={item.imageUrl}
                  alt={item.title}
                  category={item.category}
                  className="w-full h-full"
                />
              </div>
              <div className="p-2.5 space-y-0.5">
                <p className="text-[11px] font-semibold text-foreground truncate group-hover:underline">
                  {item.title}
                </p>
                <p className="font-numeric text-xs font-bold text-[#2E5339] dark:text-[#6E9470] tabular-nums">
                  {formatWholeNaira(item.priceKobo)}
                </p>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
