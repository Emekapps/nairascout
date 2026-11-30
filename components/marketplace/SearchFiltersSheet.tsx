'use client';

// NS-UI-343: Bottom Drawer Sheet for Additional Search Filters (Commission range, Sold, Forwarded, Period)
import { useState } from 'react';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react';
import { Calendar, Check, RotateCcw, SlidersHorizontal, X } from '@/components/icons';
import {
  COMMISSION_RANGE_OPTIONS,
  DEFAULT_MARKETPLACE_FILTERS,
  FORWARDED_RANGE_OPTIONS,
  PERIOD_OPTIONS,
  SOLD_RANGE_OPTIONS,
  type MarketplaceFilterState,
} from '@/lib/search-filters';

interface SearchFiltersSheetProps {
  open: boolean;
  filters: MarketplaceFilterState;
  onApplyFilters: (next: MarketplaceFilterState) => void;
  onClose: () => void;
}

export function SearchFiltersSheet({
  open,
  filters,
  onApplyFilters,
  onClose,
}: SearchFiltersSheetProps) {
  const dragControls = useDragControls();
  const [draft, setDraft] = useState<MarketplaceFilterState>(filters);

  const handleApply = () => {
    onApplyFilters(draft);
    onClose();
  };

  const handleReset = () => {
    setDraft(DEFAULT_MARKETPLACE_FILTERS);
    onApplyFilters(DEFAULT_MARKETPLACE_FILTERS);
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
              {/* 1. Commission Range */}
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

              {/* 2. Sold */}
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

              {/* 3. Forwarded */}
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

              {/* 4. Period */}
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
                onClick={handleApply}
                className="flex-1 h-11 px-5 rounded-xl bg-[#2E5339] hover:bg-[#23412C] dark:bg-[#3A6B49] dark:hover:bg-[#305A3D] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Apply Filters
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
