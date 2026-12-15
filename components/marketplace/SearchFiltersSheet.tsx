'use client';

// NS-UI-343 & NS-PRD9-005: Additional Search Filters Sheet (Scout metrics + Module 9 Category, Subcategory, Price Range, Brand, Condition, Availability & Spec Filters)
import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react';
import { Calendar, Check, RotateCcw, SlidersHorizontal, X } from '@/components/icons';
import type { ListingCategoryDTO, ProductListing } from '@/lib/nairascout-store';
import {
  AVAILABILITY_OPTIONS,
  COMMISSION_RANGE_OPTIONS,
  CONDITION_OPTIONS,
  DEFAULT_MARKETPLACE_FILTERS,
  FORWARDED_RANGE_OPTIONS,
  PERIOD_OPTIONS,
  SOLD_RANGE_OPTIONS,
  extractDynamicSpecFacets,
  filterAndSortProducts,
  type MarketplaceFilterState,
} from '@/lib/search-filters';

interface SearchFiltersSheetProps {
  open: boolean;
  filters: MarketplaceFilterState;
  selectedCategory?: string;
  categories?: ListingCategoryDTO[];
  products?: ProductListing[];
  onApplyFilters: (next: MarketplaceFilterState, nextCategory?: string) => void;
  onClose: () => void;
}

export function SearchFiltersSheet({
  open,
  filters,
  selectedCategory = 'All',
  categories = [],
  products = [],
  onApplyFilters,
  onClose,
}: SearchFiltersSheetProps) {
  const dragControls = useDragControls();
  const [draft, setDraft] = useState<MarketplaceFilterState>(filters);
  const [draftCategory, setDraftCategory] = useState<string>(selectedCategory);

  const mainCategories = useMemo(() => {
    const fromSchema = categories.filter((c) => c.isActive && !c.parentId).map((c) => c.name);
    const fromProducts = products.map((p) => p.category).filter(Boolean);
    return ['All', ...Array.from(new Set([...fromSchema, ...fromProducts]))];
  }, [categories, products]);

  const subcategoriesForCategory = useMemo(() => {
    if (draftCategory === 'All') return [] as string[];
    const parentCat = categories.find(
      (c) => !c.parentId && c.name.toLowerCase() === draftCategory.toLowerCase()
    );
    const childSchemaNames = parentCat
      ? categories
          .filter((c) => c.isActive && c.parentId === parentCat.id)
          .map((c) => c.name)
      : [];
    const fromProducts = products
      .filter((p) => p.category.toLowerCase() === draftCategory.toLowerCase())
      .map((p) => p.subcategory)
      .filter((s): s is string => Boolean(s && s.trim()));
    return Array.from(new Set([...childSchemaNames, ...fromProducts])).sort((a, b) =>
      a.localeCompare(b)
    );
  }, [categories, products, draftCategory]);

  const availableBrands = useMemo(() => {
    const pool =
      draftCategory === 'All'
        ? products
        : products.filter((p) => p.category.toLowerCase() === draftCategory.toLowerCase());
    return Array.from(
      new Set(pool.map((p) => p.brand?.trim()).filter((b): b is string => Boolean(b)))
    )
      .sort((a, b) => a.localeCompare(b))
      .slice(0, 16);
  }, [products, draftCategory]);

  const dynamicSpecFacets = useMemo(
    () => extractDynamicSpecFacets(products, draftCategory),
    [products, draftCategory]
  );

  const minNum = draft.minPriceNaira.trim() ? Number(draft.minPriceNaira) : null;
  const maxNum = draft.maxPriceNaira.trim() ? Number(draft.maxPriceNaira) : null;
  const priceRangeError =
    (minNum !== null && (!Number.isFinite(minNum) || minNum < 0)) ||
    (maxNum !== null && (!Number.isFinite(maxNum) || maxNum < 0))
      ? 'Enter valid non-negative Naira amounts.'
      : minNum !== null && maxNum !== null && minNum > maxNum
        ? 'Minimum price cannot exceed maximum price.'
        : null;

  const previewMatchCount = useMemo(() => {
    if (products.length === 0) return null;
    return filterAndSortProducts(products, {
      category: draftCategory,
      filters: draft,
    }).length;
  }, [products, draftCategory, draft]);

  const handleApply = () => {
    if (priceRangeError) return;
    onApplyFilters(draft, draftCategory);
    onClose();
  };

  const handleReset = () => {
    setDraft(DEFAULT_MARKETPLACE_FILTERS);
    setDraftCategory('All');
    onApplyFilters(DEFAULT_MARKETPLACE_FILTERS, 'All');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="search-filters-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Additional Search Filters"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-end md:items-center justify-center md:p-4"
          onClick={onClose}
        >
          <motion.div
            key="search-filters-panel"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info: PanInfo) => {
              if (info.offset.y > 90 || info.velocity.y > 450) {
                onClose();
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-t-3xl md:rounded-2xl bg-card text-card-foreground border-t md:border border-border p-5 pb-7 flex flex-col max-h-[88vh] shadow-xl"
          >
            {/* Top Drag Handle */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="touch-none pt-1 pb-3 -mt-2 flex justify-center cursor-grab active:cursor-grabbing shrink-0"
            >
              <div className="w-12 h-1.5 rounded-full bg-muted-foreground/30" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-border shrink-0">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-foreground" aria-hidden="true" />
                <h2 className="font-sans text-base font-bold text-foreground">
                  Search Filters
                </h2>
                {previewMatchCount !== null && (
                  <span className="text-[11px] font-numeric tabular-nums px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-semibold">
                    {previewMatchCount} matching
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search filters"
                className="p-2 -mr-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Filter Sections */}
            <div className="mt-4 overflow-y-auto flex-1 space-y-5 pr-0.5">
              {/* Module 9 Filter 1: Category & Subcategory */}
              {mainCategories.length > 1 && (
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground">
                      Category &amp; Subcategory
                    </p>
                    {(draftCategory !== 'All' || draft.subcategory) && (
                      <button
                        type="button"
                        onClick={() => {
                          setDraftCategory('All');
                          setDraft((prev) => ({ ...prev, subcategory: '', specFilters: {} }));
                        }}
                        className="text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <select
                    aria-label="Filter by category"
                    value={draftCategory}
                    onChange={(e) => {
                      const nextCat = e.target.value;
                      setDraftCategory(nextCat);
                      setDraft((prev) => ({ ...prev, subcategory: '', specFilters: {} }));
                    }}
                    className="w-full h-11 px-[14px] text-xs font-medium bg-background border border-input rounded-xl text-foreground"
                  >
                    {mainCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat === 'All' ? 'All Categories' : cat}
                      </option>
                    ))}
                  </select>

                  {subcategoriesForCategory.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {subcategoriesForCategory.map((sub) => {
                        const active = draft.subcategory.toLowerCase() === sub.toLowerCase();
                        return (
                          <button
                            key={sub}
                            type="button"
                            onClick={() =>
                              setDraft((prev) => ({
                                ...prev,
                                subcategory: active ? '' : sub,
                              }))
                            }
                            aria-pressed={active}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] font-semibold'
                                : 'bg-background text-foreground border-border hover:bg-muted font-medium'
                            }`}
                          >
                            {active && <Check className="w-3 h-3 shrink-0" aria-hidden="true" />}
                            <span>{sub}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* Module 9 Filter 2: Price Range (Min / Max ₦) */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground">
                    Price Range (₦)
                  </p>
                  {(draft.minPriceNaira || draft.maxPriceNaira) && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, minPriceNaira: '', maxPriceNaira: '' }))
                      }
                      className="text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="filter-min-price"
                      className="text-[11px] font-semibold text-muted-foreground"
                    >
                      Min Price (₦)
                    </label>
                    <input
                      id="filter-min-price"
                      type="number"
                      min={0}
                      inputMode="numeric"
                      placeholder="e.g. 5000"
                      value={draft.minPriceNaira}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, minPriceNaira: e.target.value }))
                      }
                      className="w-full h-10 px-3 text-xs font-numeric tabular-nums bg-background border border-input rounded-xl text-foreground"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="filter-max-price"
                      className="text-[11px] font-semibold text-muted-foreground"
                    >
                      Max Price (₦)
                    </label>
                    <input
                      id="filter-max-price"
                      type="number"
                      min={0}
                      inputMode="numeric"
                      placeholder="e.g. 150000"
                      value={draft.maxPriceNaira}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, maxPriceNaira: e.target.value }))
                      }
                      className="w-full h-10 px-3 text-xs font-numeric tabular-nums bg-background border border-input rounded-xl text-foreground"
                    />
                  </div>
                </div>
                {priceRangeError && (
                  <p className="text-[11px] font-medium text-destructive">{priceRangeError}</p>
                )}
              </section>

              {/* Module 9 Filter 3: Brand */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground">
                    Brand / Manufacturer
                  </p>
                  {draft.brand && (
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, brand: '' }))}
                      className="text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  aria-label="Filter by brand"
                  placeholder="Type a brand name..."
                  value={draft.brand}
                  onChange={(e) => setDraft((prev) => ({ ...prev, brand: e.target.value }))}
                  className="w-full h-10 px-3 text-xs bg-background border border-input rounded-xl text-foreground placeholder:text-muted-foreground"
                />
                {availableBrands.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {availableBrands.map((brandName) => {
                      const active = draft.brand.toLowerCase() === brandName.toLowerCase();
                      return (
                        <button
                          key={brandName}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              brand: active ? '' : brandName,
                            }))
                          }
                          aria-pressed={active}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] font-semibold'
                              : 'bg-background text-foreground border-border hover:bg-muted font-medium'
                          }`}
                        >
                          {active && <Check className="w-3 h-3 shrink-0" aria-hidden="true" />}
                          <span>{brandName}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Module 9 Filter 4: Product Condition */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground">
                    Product Condition
                  </p>
                  {draft.condition !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, condition: 'all' }))}
                      className="text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {CONDITION_OPTIONS.map((opt) => {
                    const active = draft.condition === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            condition: opt.value,
                          }))
                        }
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] font-semibold'
                            : 'bg-background text-foreground border-border hover:bg-muted font-medium'
                        }`}
                      >
                        {active && <Check className="w-3 h-3 shrink-0" aria-hidden="true" />}
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Module 9 Filter 5: Availability */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground">
                    Availability
                  </p>
                  {draft.availability !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, availability: 'all' }))}
                      className="text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {AVAILABILITY_OPTIONS.map((opt) => {
                    const active = draft.availability === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            availability: opt.value,
                          }))
                        }
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] font-semibold'
                            : 'bg-background text-foreground border-border hover:bg-muted font-medium'
                        }`}
                      >
                        {active && <Check className="w-3 h-3 shrink-0" aria-hidden="true" />}
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Module 9 Filter 6: Dynamic Category-Specific Spec Filters */}
              {dynamicSpecFacets.length > 0 && (
                <section className="space-y-3 p-3.5 rounded-xl bg-muted/40 border border-border">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground">
                      {draftCategory} Specifications
                    </p>
                    {Object.values(draft.specFilters ?? {}).some((v) => v.trim()) && (
                      <button
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, specFilters: {} }))}
                        className="text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        Clear specs
                      </button>
                    )}
                  </div>
                  {dynamicSpecFacets.map((facet) => {
                    const selectedVal = draft.specFilters?.[facet.key] || '';
                    return (
                      <div key={facet.key} className="space-y-1.5">
                        <p className="text-[11px] font-semibold text-foreground">{facet.key}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {facet.options.map((opt) => {
                            const active = selectedVal.toLowerCase() === opt.toLowerCase();
                            return (
                              <button
                                key={`${facet.key}-${opt}`}
                                type="button"
                                onClick={() =>
                                  setDraft((prev) => ({
                                    ...prev,
                                    specFilters: {
                                      ...(prev.specFilters ?? {}),
                                      [facet.key]: active ? '' : opt,
                                    },
                                  }))
                                }
                                aria-pressed={active}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] border transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] font-semibold'
                                    : 'bg-background text-foreground border-border hover:bg-muted font-medium'
                                }`}
                              >
                                {active && <Check className="w-3 h-3 shrink-0" aria-hidden="true" />}
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </section>
              )}

              {/* Existing Scout Filter 1: Commission Range */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground">
                    Commission Range
                  </p>
                  {draft.commissionRange !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, commissionRange: 'all' }))}
                      className="text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {COMMISSION_RANGE_OPTIONS.map((opt) => {
                    const active = draft.commissionRange === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            commissionRange: active ? 'all' : opt.value,
                          }))
                        }
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] font-semibold'
                            : 'bg-background text-foreground border-border hover:bg-muted font-medium'
                        }`}
                      >
                        {active && <Check className="w-3 h-3 shrink-0" aria-hidden="true" />}
                        <span className="font-numeric tabular-nums">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Existing Scout Filter 2: Sold */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground">
                    Sold
                  </p>
                  {draft.soldRange !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, soldRange: 'all' }))}
                      className="text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {SOLD_RANGE_OPTIONS.map((opt) => {
                    const active = draft.soldRange === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            soldRange: active ? 'all' : opt.value,
                          }))
                        }
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] font-semibold'
                            : 'bg-background text-foreground border-border hover:bg-muted font-medium'
                        }`}
                      >
                        {active && <Check className="w-3 h-3 shrink-0" aria-hidden="true" />}
                        <span className="font-numeric tabular-nums">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Existing Scout Filter 3: Forwarded */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground">
                    Forwarded
                  </p>
                  {draft.forwardedRange !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, forwardedRange: 'all' }))}
                      className="text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {FORWARDED_RANGE_OPTIONS.map((opt) => {
                    const active = draft.forwardedRange === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            forwardedRange: active ? 'all' : opt.value,
                          }))
                        }
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] font-semibold'
                            : 'bg-background text-foreground border-border hover:bg-muted font-medium'
                        }`}
                      >
                        {active && <Check className="w-3 h-3 shrink-0" aria-hidden="true" />}
                        <span className="font-numeric tabular-nums">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Existing Scout Filter 4: Period */}
              <section className="space-y-2.5">
                <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground">
                  Period
                </p>
                <div className="flex flex-wrap gap-2">
                  {PERIOD_OPTIONS.map((opt) => {
                    const active = draft.period === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            period: opt.value,
                          }))
                        }
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] font-semibold'
                            : 'bg-background text-foreground border-border hover:bg-muted font-medium'
                        }`}
                      >
                        {active && <Check className="w-3 h-3 shrink-0" aria-hidden="true" />}
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>

                {draft.period === 'custom' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 p-3 rounded-xl bg-muted/40 border border-border">
                    <div className="space-y-1">
                      <label
                        htmlFor="filter-date-from"
                        className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground"
                      >
                        <Calendar className="w-3 h-3" aria-hidden="true" />
                        From
                      </label>
                      <input
                        id="filter-date-from"
                        type="date"
                        value={draft.customFrom}
                        max={draft.customTo || undefined}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, customFrom: e.target.value }))
                        }
                        className="w-full h-10 px-3 text-xs bg-background border border-input rounded-xl text-foreground"
                      />
                    </div>
                    <div className="space-y-1">
                      <label
                        htmlFor="filter-date-to"
                        className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground"
                      >
                        <Calendar className="w-3 h-3" aria-hidden="true" />
                        To
                      </label>
                      <input
                        id="filter-date-to"
                        type="date"
                        value={draft.customTo}
                        min={draft.customFrom || undefined}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, customTo: e.target.value }))
                        }
                        className="w-full h-10 px-3 text-xs bg-background border border-input rounded-xl text-foreground"
                      />
                    </div>
                  </div>
                )}
              </section>
            </div>

            {/* Footer Action Buttons */}
            <div className="pt-4 mt-4 border-t border-border flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-1.5 px-4 h-11 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset
              </button>
              <button
                type="button"
                disabled={Boolean(priceRangeError)}
                onClick={handleApply}
                className="flex-1 h-11 px-5 rounded-xl bg-[#2E5339] hover:bg-[#23412C] dark:bg-[#3A6B49] dark:hover:bg-[#305A3D] disabled:opacity-45 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Apply Filters{previewMatchCount !== null ? ` (${previewMatchCount})` : ''}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
