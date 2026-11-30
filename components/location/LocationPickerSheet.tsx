'use client';

// NS-UI-341: Draggable Bottom Sheet for Browsing & Filtering Nigerian States AND Local Government Areas (LGAs)
import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import type { NigerianLgaDTO } from '@/lib/nairascout-store';
import { NIGERIAN_LGAS_SEED, NIGERIAN_STATES_SEED } from '@/lib/constants/nigeria-and-categories';

export const RECENT_STATES_STORAGE_KEY = 'nairascout_recent_states_v1';
const MAX_RECENT_STATES = 4;

function readRecentLocations(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_STATES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .slice(0, MAX_RECENT_STATES);
  } catch {
    return [];
  }
}

function writeRecentLocations(locations: string[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      RECENT_STATES_STORAGE_KEY,
      JSON.stringify(locations.slice(0, MAX_RECENT_STATES))
    );
  } catch {
    // Ignore storage quota errors
  }
}

interface LocationPickerSheetProps {
  open: boolean;
  selectedLocation: string;
  states?: string[];
  lgas?: NigerianLgaDTO[];
  onSelectLocation: (location: string) => void;
  onClose: () => void;
}

export function LocationPickerSheet({
  open,
  selectedLocation,
  states,
  lgas,
  onSelectLocation,
  onClose,
}: LocationPickerSheetProps) {
  const dragControls = useDragControls();
  const [query, setQuery] = useState('');
  const [expandedState, setExpandedState] = useState<string | null>(null);
  const [recentLocations, setRecentLocations] = useState<string[]>(() => readRecentLocations());

  const allStates = useMemo(() => {
    const fallback = NIGERIAN_STATES_SEED.map((s) => s.name);
    const merged = Array.from(new Set([...(states && states.length > 0 ? states : fallback)]));
    return merged.sort((a, b) => a.localeCompare(b));
  }, [states]);

  const lgasByState = useMemo(() => {
    const source =
      lgas && lgas.length > 0
        ? lgas.map((l) => ({ stateName: l.stateName, lgaName: l.lgaName }))
        : NIGERIAN_LGAS_SEED.map((l) => ({ stateName: l.stateName, lgaName: l.lgaName }));
    const map = new Map<string, string[]>();
    for (const item of source) {
      const existing = map.get(item.stateName) ?? [];
      if (!existing.includes(item.lgaName)) {
        existing.push(item.lgaName);
        map.set(item.stateName, existing);
      }
    }
    return map;
  }, [lgas]);

  const allLgaLabels = useMemo(() => {
    const out: Array<{ label: string; lgaName: string; stateName: string }> = [];
    for (const [stateName, lgaList] of lgasByState.entries()) {
      for (const lgaName of lgaList) {
        out.push({
          label: `${lgaName}, ${stateName}`,
          lgaName,
          stateName,
        });
      }
    }
    return out.sort((a, b) => a.label.localeCompare(b.label));
  }, [lgasByState]);

  const trimmed = query.trim().toLowerCase();

  const filteredRecent = useMemo(() => {
    if (!trimmed) return recentLocations;
    return recentLocations.filter((loc) => loc.toLowerCase().includes(trimmed));
  }, [recentLocations, trimmed]);

  const filteredLgas = useMemo(() => {
    if (!trimmed) return [];
    return allLgaLabels.filter(
      (item) =>
        item.lgaName.toLowerCase().includes(trimmed) ||
        item.stateName.toLowerCase().includes(trimmed) ||
        item.label.toLowerCase().includes(trimmed)
    );
  }, [allLgaLabels, trimmed]);

  const filteredStates = useMemo(() => {
    if (!trimmed) return allStates;
    return allStates.filter((s) => s.toLowerCase().includes(trimmed));
  }, [allStates, trimmed]);

  const showAllLocationsOption = !trimmed || 'all locations'.includes(trimmed);

  const handleChoose = (nextLoc: string) => {
    if (nextLoc !== 'All') {
      const updated = [nextLoc, ...recentLocations.filter((s) => s !== nextLoc)].slice(
        0,
        MAX_RECENT_STATES
      );
      setRecentLocations(updated);
      writeRecentLocations(updated);
    }
    setQuery('');
    onSelectLocation(nextLoc);
    onClose();
  };

  const handleClose = () => {
    setQuery('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="location-picker-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Select Location"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-end md:items-center justify-center md:p-4"
          onClick={handleClose}
        >
          <motion.div
            key="location-picker-panel"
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
                handleClose();
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-t-3xl md:rounded-2xl bg-card text-card-foreground border-t md:border border-border p-5 pb-7 flex flex-col max-h-[85vh] shadow-xl"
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
                <MaterialIcon name="location_on" size="sm" className="text-foreground" />
                <h2 className="font-sans text-base font-bold text-foreground">
                  Select State or LGA
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close location picker"
                className="p-2 -mr-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              >
                <MaterialIcon name="close" size="sm" />
              </button>
            </div>

            {/* Smart State + LGA Search Input */}
            <div className="relative mt-3.5 shrink-0">
              <MaterialIcon
                name="search"
                size="xs"
                className="text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="text"
                inputMode="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search States or LGAs (e.g., Port Harcourt, Ikeja, Rivers)..."
                aria-label="Search Nigerian states and LGAs"
                className="w-full h-10 pl-10 pr-8 text-sm bg-background border border-input rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-ring"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear location search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <MaterialIcon name="close" size="xs" />
                </button>
              )}
            </div>

            {/* Scrollable Body: Recent Locations + Matching LGAs + All States (expandable LGAs) */}
            <div className="mt-4 overflow-y-auto flex-1 space-y-5 pr-0.5">
              {filteredRecent.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-sans font-semibold uppercase tracking-wider text-muted-foreground px-1">
                    <MaterialIcon name="schedule" size="xs" />
                    <span>Recent Locations</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {filteredRecent.map((locName) => {
                      const active = selectedLocation === locName;
                      return (
                        <button
                          key={`recent-${locName}`}
                          type="button"
                          onClick={() => handleChoose(locName)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49]'
                              : 'bg-secondary text-secondary-foreground border-border hover:bg-muted'
                          }`}
                        >
                          <MaterialIcon name="location_on" size="xs" className="shrink-0" />
                          <span>{locName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {filteredLgas.length > 0 && (
                <div className="space-y-1">
                  <p className="text-[11px] font-sans font-semibold uppercase tracking-wider text-muted-foreground px-1 pb-1">
                    Matching Local Government Areas (LGAs)
                  </p>
                  {filteredLgas.map((item) => {
                    const active = selectedLocation === item.label;
                    return (
                      <button
                        key={`lga-match-${item.label}`}
                        type="button"
                        onClick={() => handleChoose(item.label)}
                        className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-left text-sm transition-colors cursor-pointer ${
                          active
                            ? 'bg-accent text-accent-foreground font-semibold'
                            : 'text-foreground hover:bg-muted/70'
                        }`}
                      >
                        <span>
                          <strong>{item.lgaName}</strong>, {item.stateName}
                        </span>
                        {active && (
                          <MaterialIcon name="check" size="xs" className="text-success shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="space-y-1">
                <p className="text-[11px] font-sans font-semibold uppercase tracking-wider text-muted-foreground px-1 pb-1">
                  All Nigerian States &amp; FCT
                </p>

                {showAllLocationsOption && (
                  <button
                    type="button"
                    onClick={() => handleChoose('All')}
                    className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-left text-sm transition-colors cursor-pointer ${
                      selectedLocation === 'All'
                        ? 'bg-accent text-accent-foreground font-semibold'
                        : 'text-foreground hover:bg-muted/70'
                    }`}
                  >
                    <span>All Locations</span>
                    {selectedLocation === 'All' && (
                      <MaterialIcon name="check" size="xs" className="text-success shrink-0" />
                    )}
                  </button>
                )}

                {filteredStates.length === 0 && filteredLgas.length === 0 && !showAllLocationsOption ? (
                  <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                    No Nigerian state or LGA matching &ldquo;{query.trim()}&rdquo;.
                  </p>
                ) : (
                  filteredStates.map((stateName) => {
                    const active = selectedLocation === stateName;
                    const stateLgas = lgasByState.get(stateName) ?? [];
                    const isExpanded = expandedState === stateName;
                    return (
                      <div key={stateName} className="space-y-1">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleChoose(stateName)}
                            className={`flex-1 px-3 py-2.5 rounded-xl flex items-center justify-between text-left text-sm transition-colors cursor-pointer ${
                              active
                                ? 'bg-accent text-accent-foreground font-semibold'
                                : 'text-foreground hover:bg-muted/70'
                            }`}
                          >
                            <span>{stateName}</span>
                            {active && (
                              <MaterialIcon name="check" size="xs" className="text-success shrink-0" />
                            )}
                          </button>

                          {stateLgas.length > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedState((prev) => (prev === stateName ? null : stateName))
                              }
                              aria-expanded={isExpanded}
                              aria-label={`Browse LGAs in ${stateName}`}
                              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-border bg-background hover:bg-muted text-[11px] font-semibold text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
                            >
                              <span>{stateLgas.length} LGAs</span>
                              <MaterialIcon
                                name="keyboard_arrow_down"
                                size="xs"
                                className={`transition-transform ${
                                  isExpanded ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                          )}
                        </div>

                        {isExpanded && stateLgas.length > 0 && (
                          <div className="pl-3 pb-2 flex flex-wrap gap-1.5">
                            {stateLgas.map((lgaName) => {
                              const label = `${lgaName}, ${stateName}`;
                              const lgaActive = selectedLocation === label;
                              return (
                                <button
                                  key={label}
                                  type="button"
                                  onClick={() => handleChoose(label)}
                                  className={`px-2.5 py-1 rounded-lg text-xs border transition-colors cursor-pointer ${
                                    lgaActive
                                      ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] font-semibold'
                                      : 'bg-background text-foreground border-border hover:bg-muted'
                                  }`}
                                >
                                  {lgaName}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
