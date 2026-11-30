'use client';

// NS-UI-310, NS-UI-312, NS-UI-320, NS-UI-341: Top Header Brand Wordmark, Expanding Mobile Inline Search + MapPin, Sub-Page Back Header & Enlarged Touch Targets
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import { ThemeToggle } from './ThemeToggle';
import type {
  GlobalSearchCategoryHit,
  GlobalSearchPersonHit,
  GlobalSearchProductHit,
  GlobalSearchResponse,
  PlatformNotification,
} from '@/lib/nairascout-store';
import { formatWholeNaira } from '@/lib/commission-engine';
import { UserAvatar } from '@/components/shared/UserAvatar';

interface TopUtilityBarProps {
  searchQuery: string;
  selectedLocation: string;
  activeFilterCount?: number;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  onOpenLocationPicker: () => void;
  onOpenFilters?: () => void;
  onOpenMobileSearch?: () => void;
  onSelectSearchProduct?: (product: GlobalSearchProductHit) => void;
  onSelectSearchCategory?: (category: GlobalSearchCategoryHit) => void;
  onSelectSearchPerson?: (person: GlobalSearchPersonHit) => void;
  onSelectHome: () => void;
  notifications: PlatformNotification[];
  authenticated: boolean;
  headerMode?: 'default' | 'seller-subpage';
}

type FlatSearchItem =
  | { kind: 'product'; key: string; item: GlobalSearchProductHit }
  | { kind: 'category'; key: string; item: GlobalSearchCategoryHit }
  | { kind: 'person'; key: string; item: GlobalSearchPersonHit };

export function TopUtilityBar({
  searchQuery,
  selectedLocation,
  activeFilterCount = 0,
  onSearchChange,
  onSearchSubmit,
  onOpenLocationPicker,
  onOpenFilters,
  onSelectSearchProduct,
  onSelectSearchCategory,
  onSelectSearchPerson,
  onSelectHome,
  notifications,
  authenticated,
  headerMode = 'default',
}: TopUtilityBarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileSearchExpanded, setMobileSearchExpanded] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<GlobalSearchResponse | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);

  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const mobileSearchContainerRef = useRef<HTMLDivElement | null>(null);
  const mobileInputRef = useRef<HTMLInputElement | null>(null);

  const trimmedQuery = searchQuery.trim();
  const unreadCount = useMemo(
    () => notifications.filter((n) => !(n.isRead ?? n.read)).length,
    [notifications]
  );

  // Auto-focus mobile expanding search input
  useEffect(() => {
    if (!mobileSearchExpanded) return;
    const timer = window.setTimeout(() => {
      mobileInputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [mobileSearchExpanded]);

  // Click-outside dismissal for search dropdown
  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      const inDesktop = searchContainerRef.current?.contains(target) ?? false;
      const inMobile = mobileSearchContainerRef.current?.contains(target) ?? false;
      if (!inDesktop && !inMobile) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  // Debounced server search when >= 3 characters are typed
  useEffect(() => {
    if (trimmedQuery.length < 3) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmedQuery)}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          setSearching(false);
          return;
        }
        const data: GlobalSearchResponse = await res.json();
        setSearchResults(data);
        setSearching(false);
      } catch (err) {
        if ((err as { name?: string })?.name !== 'AbortError') {
          setSearching(false);
        }
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [trimmedQuery]);

  const { flatItems, flatIndexByKey } = useMemo(() => {
    if (!searchResults || trimmedQuery.length < 3) {
      return { flatItems: [] as FlatSearchItem[], flatIndexByKey: new Map<string, number>() };
    }
    const list: FlatSearchItem[] = [];
    for (const p of searchResults.products) {
      list.push({ kind: 'product', key: `product-${p.id}`, item: p });
    }
    for (const c of searchResults.categories) {
      list.push({ kind: 'category', key: `category-${c.id}`, item: c });
    }
    for (const person of searchResults.people) {
      list.push({ kind: 'person', key: `person-${person.userId}`, item: person });
    }
    const indexMap = new Map<string, number>();
    list.forEach((entry, idx) => indexMap.set(entry.key, idx));
    return { flatItems: list, flatIndexByKey: indexMap };
  }, [searchResults, trimmedQuery.length]);

  const selectFlatItem = (entry: FlatSearchItem) => {
    setDropdownOpen(false);
    setMobileSearchExpanded(false);
    setActiveIndex(-1);
    if (entry.kind === 'product') {
      onSelectSearchProduct?.(entry.item);
    } else if (entry.kind === 'category') {
      onSelectSearchCategory?.(entry.item);
    } else {
      onSelectSearchPerson?.(entry.item);
    }
  };

  const handleInputChange = (val: string) => {
    onSearchChange(val);
    setDropdownOpen(true);
    setActiveIndex(-1);
    if (val.trim().length < 3) {
      setSearching(false);
      setSearchResults(null);
    } else {
      setSearching(true);
    }
  };

  const handleClearSearch = () => {
    onSearchChange('');
    setSearching(false);
    setSearchResults(null);
    setActiveIndex(-1);
    setDropdownOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setDropdownOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (!dropdownOpen || trimmedQuery.length < 3) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (flatItems.length > 0) {
        setActiveIndex((prev) => (prev + 1) % flatItems.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (flatItems.length > 0) {
        setActiveIndex((prev) => (prev <= 0 ? flatItems.length - 1 : prev - 1));
      }
    } else if (e.key === 'Enter' && activeIndex >= 0 && flatItems[activeIndex]) {
      e.preventDefault();
      selectFlatItem(flatItems[activeIndex]);
    }
  };

  const showDropdown = dropdownOpen && trimmedQuery.length > 0;
  const hasAnyResults =
    Boolean(searchResults) &&
    (searchResults!.products.length > 0 ||
      searchResults!.categories.length > 0 ||
      searchResults!.people.length > 0);

  const isSellerSubPage = headerMode === 'seller-subpage';

  const renderSuggestionsDropdown = (listboxId: string) => (
    <div
      id={listboxId}
      role="listbox"
      aria-label="Smart search suggestions"
      className="absolute left-0 right-0 mt-2 z-50 bg-popover text-popover-foreground border border-border rounded-2xl shadow-xl overflow-hidden max-h-[65vh] overflow-y-auto"
    >
      {trimmedQuery.length < 3 ? (
        <p className="px-4 py-3 text-xs text-muted-foreground">
          Type at least 3 characters to search...
        </p>
      ) : searching && !searchResults ? (
        <div className="px-4 py-4 flex items-center gap-2 text-xs text-muted-foreground">
          <MaterialIcon name="progress_activity" size="xs" className="animate-spin" />
          Searching NairaScout...
        </div>
      ) : !hasAnyResults ? (
        <div className="px-4 py-4 space-y-1">
          <p className="text-xs font-medium text-foreground">
            No matches for &ldquo;{trimmedQuery}&rdquo;
          </p>
          <p className="text-[11px] text-muted-foreground">
            Press Enter to filter the Marketplace Feed directly.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {searchResults!.products.length > 0 && (
            <div className="p-2">
              <div className="px-2 py-1 flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Products
                </span>
                {searching && (
                  <MaterialIcon
                    name="progress_activity"
                    size={14}
                    className="animate-spin text-muted-foreground"
                  />
                )}
              </div>
              <div className="space-y-0.5">
                {searchResults!.products.map((p) => {
                  const idx = flatIndexByKey.get(`product-${p.id}`) ?? -1;
                  const isSelected = activeIndex === idx;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() =>
                        selectFlatItem({ kind: 'product', key: `product-${p.id}`, item: p })
                      }
                      className={`w-full px-2.5 py-2 rounded-xl flex items-center gap-3 text-left transition-colors cursor-pointer ${
                        isSelected ? 'bg-muted' : 'hover:bg-muted/60'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-lg bg-muted border border-border overflow-hidden shrink-0 flex items-center justify-center">
                        {p.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.imageUrl}
                            alt={p.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <MaterialIcon
                            name="inventory_2"
                            size="xs"
                            className="text-muted-foreground"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-sans text-xs font-semibold text-foreground truncate">
                          {p.title}
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {p.sellerName} · {p.category}
                        </p>
                      </div>
                      <span className="font-numeric text-xs font-bold text-foreground tabular-nums shrink-0">
                        {formatWholeNaira(p.priceKobo)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {searchResults!.categories.length > 0 && (
            <div className="p-2">
              <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Categories
              </p>
              <div className="space-y-0.5">
                {searchResults!.categories.map((cat) => {
                  const idx = flatIndexByKey.get(`category-${cat.id}`) ?? -1;
                  const isSelected = activeIndex === idx;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() =>
                        selectFlatItem({
                          kind: 'category',
                          key: `category-${cat.id}`,
                          item: cat,
                        })
                      }
                      className={`w-full px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                        isSelected ? 'bg-muted' : 'hover:bg-muted/60'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                          <MaterialIcon
                            name="sell"
                            size="xs"
                            className="text-secondary-foreground"
                          />
                        </span>
                        <span className="font-sans text-xs font-semibold text-foreground truncate">
                          {cat.name}
                        </span>
                      </div>
                      <span className="text-[11px] text-muted-foreground shrink-0">
                        Filter feed
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {searchResults!.people.length > 0 && (
            <div className="p-2">
              <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Scouts &amp; Sellers
              </p>
              <div className="space-y-0.5">
                {searchResults!.people.map((person) => {
                  const idx = flatIndexByKey.get(`person-${person.userId}`) ?? -1;
                  const isSelected = activeIndex === idx;
                  return (
                    <button
                      key={person.userId}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() =>
                        selectFlatItem({
                          kind: 'person',
                          key: `person-${person.userId}`,
                          item: person,
                        })
                      }
                      className={`w-full px-2.5 py-2 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        isSelected ? 'bg-muted' : 'hover:bg-muted/60'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserAvatar
                          avatarUrl={person.avatarUrl || person.sellerLogoUrl}
                          displayName={person.displayName}
                          username={person.username}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-sans text-xs font-semibold text-foreground truncate">
                              {person.displayName}
                            </span>
                            {person.isSeller && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-accent text-accent-foreground text-[10px] font-semibold shrink-0">
                                <MaterialIcon name="storefront" size={12} />
                                Seller
                              </span>
                            )}
                          </div>
                          <p className="font-sans text-[11px] text-muted-foreground truncate">
                            @{person.username}
                            {person.locationState ? ` · ${person.locationState}` : ''}
                          </p>
                        </div>
                      </div>
                      <MaterialIcon
                        name="person"
                        size="xs"
                        className="text-muted-foreground shrink-0"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <header className="sticky top-0 z-30 min-h-[76px] md:min-h-16 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="h-[76px] md:h-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-5">
        {isSellerSubPage ? (
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground hover:text-muted-foreground whitespace-nowrap shrink-0"
          >
            <MaterialIcon name="arrow_back" size="xs" />
            Back to Home
          </Link>
        ) : (
          /* Mobile Brand Wordmark (Lexend Extrabold 27px, Deep Forest Olive Light / White Dark) */
          <button
            type="button"
            onClick={onSelectHome}
            className="md:hidden shrink-0 cursor-pointer"
          >
            <span className="font-brand font-extrabold text-[27px] leading-none tracking-tight text-[#2E5339] dark:text-[#FFFFFF]">
              NairaScout
            </span>
          </button>
        )}

        {/* Global Smart Search + Location Trigger (Desktop) */}
        {!isSellerSubPage && (
          <div className="hidden md:flex flex-1 max-w-xl items-center gap-2">
            <div ref={searchContainerRef} className="flex-1 min-w-0 relative">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (activeIndex >= 0 && flatItems[activeIndex]) {
                    selectFlatItem(flatItems[activeIndex]);
                  } else {
                    setDropdownOpen(false);
                    onSearchSubmit();
                  }
                }}
                className="relative"
              >
                <MaterialIcon
                  name="search"
                  size="sm"
                  className="text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  type="text"
                  inputMode="search"
                  enterKeyHint="search"
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={showDropdown}
                  aria-controls="global-smart-search-listbox"
                  value={searchQuery}
                  onFocus={() => setDropdownOpen(true)}
                  onChange={(e) => handleInputChange(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search products, categories, or scouts..."
                  aria-label="Search products, categories, or scouts"
                  className="w-full h-10 pl-10 pr-8 text-sm bg-card border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-ring"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer inline-flex items-center justify-center"
                  >
                    <MaterialIcon name="close" size="xs" />
                  </button>
                )}
              </form>

              {showDropdown && renderSuggestionsDropdown('global-smart-search-listbox')}
            </div>

            <button
              type="button"
              onClick={onOpenLocationPicker}
              aria-label={`Select location (${
                selectedLocation === 'All' ? 'All Locations' : selectedLocation
              })`}
              className={`inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                selectedLocation !== 'All'
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-foreground hover:bg-muted'
              }`}
            >
              <MaterialIcon name="location_on" size="sm" />
              <span className="hidden lg:inline max-w-[140px] truncate">
                {selectedLocation === 'All' ? 'All Locations' : selectedLocation}
              </span>
            </button>

            {onOpenFilters && (
              <button
                type="button"
                onClick={onOpenFilters}
                aria-label={
                  activeFilterCount > 0
                    ? `Additional search filters (${activeFilterCount} active)`
                    : 'Additional search filters'
                }
                title="Search Filters"
                className={`relative inline-flex items-center justify-center h-10 w-10 rounded-xl border text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                  activeFilterCount > 0
                    ? 'border-[#2E5339] bg-[#2E5339] text-white dark:bg-[#3A6B49] dark:border-[#3A6B49]'
                    : 'border-border bg-card text-foreground hover:bg-muted'
                }`}
              >
                <MaterialIcon name="tune" size="sm" />
                {activeFilterCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#5C7C5D] dark:bg-[#6E9470] text-white font-numeric text-[10px] font-bold tabular-nums flex items-center justify-center border border-card"
                  >
                    {activeFilterCount}
                  </span>
                )}
              </button>
            )}
          </div>
        )}

        {/* Right Utility Cluster: Mobile Inline Search Toggle + Notifications Bell + ThemeToggle (on seller sub-pages) */}
        <div className="flex items-center gap-1 md:gap-2 shrink-0 ml-auto">
          {!isSellerSubPage && (
            <button
              type="button"
              onClick={() => setMobileSearchExpanded((prev) => !prev)}
              aria-label={mobileSearchExpanded ? 'Close search bar' : 'Open search'}
              aria-expanded={mobileSearchExpanded}
              className="md:hidden inline-flex items-center justify-center h-[74px] w-[58px] rounded-xl text-foreground hover:bg-muted/70 transition-colors cursor-pointer"
            >
              <span className="w-[44px] h-[44px] inline-flex items-center justify-center">
                <MaterialIcon
                  name={mobileSearchExpanded ? 'close' : 'search'}
                  size="lg"
                />
              </span>
            </button>
          )}

          <Link
            href="/notifications"
            aria-label={
              unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'
            }
            className="relative inline-flex items-center justify-center h-[74px] w-[58px] md:w-10 md:h-10 rounded-xl md:rounded-lg md:border md:border-border md:bg-card text-foreground hover:bg-muted/70 transition-colors"
          >
            <span className="w-[44px] h-[44px] md:w-auto md:h-auto inline-flex items-center justify-center">
              <MaterialIcon name="notifications" size="lg" className="md:hidden" />
              <MaterialIcon name="notifications" size="sm" className="hidden md:inline-flex" />
            </span>
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-3.5 right-1.5 md:-top-1 md:-right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#5C7C5D] dark:bg-[#6E9470] text-white font-numeric text-[10px] font-bold tabular-nums flex items-center justify-center shadow-xs"
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </Link>

          {isSellerSubPage && <ThemeToggle />}

          {!authenticated && (
            <Link
              href="/auth/login"
              className="hidden md:inline-flex items-center gap-1.5 h-10 px-3.5 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-lg hover:bg-primary/90 transition-colors whitespace-nowrap"
            >
              <MaterialIcon name="login" size="xs" />
              Sign In
            </Link>
          )}
        </div>
      </div>

      {/* NS-UI-341: Mobile Expanding Inline Smart Search Row Directly Beneath NairaScout Wordmark */}
      <AnimatePresence>
        {!isSellerSubPage && mobileSearchExpanded && (
          <motion.div
            key="mobile-inline-search-row"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-t border-border/70 bg-background/95 overflow-visible"
          >
            <div ref={mobileSearchContainerRef} className="px-4 py-2.5 flex items-center gap-2 relative">
              <div className="flex-1 min-w-0 relative">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (activeIndex >= 0 && flatItems[activeIndex]) {
                      selectFlatItem(flatItems[activeIndex]);
                    } else {
                      setDropdownOpen(false);
                      setMobileSearchExpanded(false);
                      onSearchSubmit();
                    }
                  }}
                  className="relative"
                >
                  <MaterialIcon
                    name="search"
                    size="sm"
                    className="text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <input
                    ref={mobileInputRef}
                    type="text"
                    inputMode="search"
                    enterKeyHint="search"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={showDropdown}
                    aria-controls="mobile-inline-smart-search-listbox"
                    value={searchQuery}
                    onFocus={() => setDropdownOpen(true)}
                    onChange={(e) => handleInputChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Search products, categories, or scouts..."
                    aria-label="Search products, categories, or scouts"
                    className="w-full h-10 pl-9 pr-8 text-sm bg-card border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-ring"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer inline-flex items-center justify-center"
                    >
                      <MaterialIcon name="close" size="xs" />
                    </button>
                  )}
                </form>

                {showDropdown && renderSuggestionsDropdown('mobile-inline-smart-search-listbox')}
              </div>

              <button
                type="button"
                onClick={onOpenLocationPicker}
                aria-label={`Select location (${
                  selectedLocation === 'All' ? 'All Locations' : selectedLocation
                })`}
                className={`inline-flex items-center justify-center gap-1 h-10 px-2.5 rounded-xl border text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                  selectedLocation !== 'All'
                    ? 'border-[#2E5339] bg-[#2E5339] text-white dark:bg-[#3A6B49] dark:border-[#3A6B49]'
                    : 'border-border bg-card text-foreground hover:bg-muted'
                }`}
              >
                <MaterialIcon name="location_on" size="sm" />
                {selectedLocation !== 'All' && (
                  <span className="max-w-[72px] truncate text-[11px]">{selectedLocation}</span>
                )}
              </button>

              {onOpenFilters && (
                <button
                  type="button"
                  onClick={onOpenFilters}
                  aria-label={
                    activeFilterCount > 0
                      ? `Additional search filters (${activeFilterCount} active)`
                      : 'Additional search filters'
                  }
                  className={`relative inline-flex items-center justify-center w-10 h-10 rounded-xl border text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                    activeFilterCount > 0
                      ? 'border-[#2E5339] bg-[#2E5339] text-white dark:bg-[#3A6B49] dark:border-[#3A6B49]'
                      : 'border-border bg-card text-foreground hover:bg-muted'
                  }`}
                >
                  <MaterialIcon name="tune" size="sm" />
                  {activeFilterCount > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#5C7C5D] dark:bg-[#6E9470] text-white font-numeric text-[10px] font-bold tabular-nums flex items-center justify-center border border-card"
                    >
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  setMobileSearchExpanded(false);
                }}
                aria-label="Collapse search bar"
                className="inline-flex items-center justify-center w-9 h-10 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
              >
                <MaterialIcon name="close" size="sm" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
