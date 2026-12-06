'use client';

// NS-UI-350: Inline Sliding Referral Panel + Smart Search + One-Tap "Refer to all" + Sales Schedule Panel
import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  BadgePercent,
  Check,
  ChevronLeft,
  ChevronRight,
  Link2,
  Loader2,
  Search,
  ShareArrow,
  Users,
  X,
} from '@/components/icons';
import type {
  NairaScoutSnapshot,
  ProductListing,
  ProductReferralEvent,
  ScoutCategorySaleItem,
  ScoutsListContact,
} from '@/lib/nairascout-store';
import { playShareNotificationChime } from '@/lib/media/sound';
import { UserAvatar } from '@/components/shared/UserAvatar';
import ProductImage from '@/components/ProductImage';

const MAX_SHARE_BATCH = 20;

interface InlineProductReferralPanelProps {
  product: ProductListing;
  snapshot: NairaScoutSnapshot;
  onShareBatch: (
    product: ProductListing,
    recipientScoutIds: string[]
  ) => Promise<ProductReferralEvent[] | null>;
  onOpenShareModal?: (product: ProductListing, initialRecipientId?: string) => void;
  onClose: () => void;
}

function scoutMatchesCategory(contact: ScoutsListContact, targetCategory: string): boolean {
  const normalizedTarget = targetCategory.trim().toLowerCase();
  if (!normalizedTarget) return false;
  const categories = [
    ...(contact.interestCategories ?? []),
    ...(contact.preferredCategories ?? []),
  ];
  return categories.some((cat) => cat.trim().toLowerCase() === normalizedTarget);
}

function scoutMatchesSearchQuery(contact: ScoutsListContact, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return false;
  if (
    contact.displayName.toLowerCase().includes(q) ||
    contact.handle.toLowerCase().includes(q) ||
    contact.city.toLowerCase().includes(q)
  ) {
    return true;
  }
  const categories = [
    ...(contact.interestCategories ?? []),
    ...(contact.preferredCategories ?? []),
  ];
  return categories.some((cat) => cat.toLowerCase().includes(q));
}

export function InlineProductReferralPanel({
  product,
  snapshot,
  onShareBatch,
  onOpenShareModal,
  onClose,
}: InlineProductReferralPanelProps) {
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sessionSharedIds, setSessionSharedIds] = useState<string[]>([]);
  const [busyScoutId, setBusyScoutId] = useState<string | null>(null);
  const [batchBusy, setBatchBusy] = useState(false);
  const [selectedSalesScout, setSelectedSalesScout] = useState<ScoutsListContact | null>(null);

  const referralRestriction = snapshot.activeScout?.activeRestrictions?.find(
    (r) => r.status === 'ACTIVE' && r.capabilityCode === 'CREATE_REFERRAL'
  );

  const alreadyActiveRecipientIds = useMemo(() => {
    const ids = new Set<string>(sessionSharedIds);
    for (const ev of snapshot.sentReferrals) {
      if (ev.productListingId === product.id && ev.status === 'active') {
        ids.add(ev.recipientScoutId);
      }
    }
    return ids;
  }, [snapshot.sentReferrals, product.id, sessionSharedIds]);

  const eligibleContacts = useMemo(() => {
    return snapshot.scoutsList.filter((c) => !c.blocked && !c.muteReferrals);
  }, [snapshot.scoutsList]);

  const categoryMatchedContacts = useMemo(() => {
    return eligibleContacts.filter((c) => scoutMatchesCategory(c, product.category));
  }, [eligibleContacts, product.category]);

  const displayedContacts = useMemo(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      return categoryMatchedContacts;
    }
    return eligibleContacts.filter((c) => scoutMatchesSearchQuery(c, trimmed));
  }, [searchQuery, categoryMatchedContacts, eligibleContacts]);

  const unsharedDisplayedIds = useMemo(() => {
    return displayedContacts
      .filter((c) => !alreadyActiveRecipientIds.has(c.scoutId))
      .map((c) => c.scoutId);
  }, [displayedContacts, alreadyActiveRecipientIds]);

  const salesScheduleQuery = useQuery<ScoutCategorySaleItem[], Error>({
    queryKey: ['scout-category-sales', selectedSalesScout?.scoutId ?? '', product.category],
    enabled: Boolean(snapshot.authenticated && selectedSalesScout),
    staleTime: 60 * 1000,
    queryFn: async () => {
      if (!selectedSalesScout) return [];
      const params = new URLSearchParams({
        scoutId: selectedSalesScout.scoutId,
        category: product.category,
      });
      const res = await fetch(`/api/referrals/scout-sales?${params.toString()}`, {
        cache: 'no-store',
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Unable to load sales schedule.');
      }
      const items = Array.isArray(json?.items) ? (json.items as ScoutCategorySaleItem[]) : [];
      return [...items].sort((a, b) => b.unitsSold - a.unitsSold);
    },
  });

  const handleShareSingle = async (contact: ScoutsListContact) => {
    if (
      busyScoutId ||
      batchBusy ||
      alreadyActiveRecipientIds.has(contact.scoutId) ||
      Boolean(referralRestriction)
    ) {
      return;
    }
    setBusyScoutId(contact.scoutId);
    try {
      const events = await onShareBatch(product, [contact.scoutId]);
      if (events && events.length > 0) {
        playShareNotificationChime();
        setSessionSharedIds((prev) =>
          prev.includes(contact.scoutId) ? prev : [...prev, contact.scoutId]
        );
      }
    } finally {
      setBusyScoutId(null);
    }
  };

  const handleReferToAll = async () => {
    if (
      batchBusy ||
      busyScoutId ||
      unsharedDisplayedIds.length === 0 ||
      Boolean(referralRestriction)
    ) {
      return;
    }
    setBatchBusy(true);
    try {
      const allCreated: ProductReferralEvent[] = [];
      for (let i = 0; i < unsharedDisplayedIds.length; i += MAX_SHARE_BATCH) {
        const chunk = unsharedDisplayedIds.slice(i, i + MAX_SHARE_BATCH);
        const events = await onShareBatch(product, chunk);
        if (events && events.length > 0) {
          allCreated.push(...events);
        }
      }
      if (allCreated.length > 0) {
        playShareNotificationChime();
        const newlyShared = allCreated.map((ev) => ev.recipientScoutId);
        setSessionSharedIds((prev) => Array.from(new Set([...prev, ...newlyShared])));
      }
    } finally {
      setBatchBusy(false);
    }
  };

  const scrollSlider = (direction: 'left' | 'right') => {
    const el = sliderRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === 'left' ? -230 : 230,
      behavior: 'smooth',
    });
  };

  const toggleSalesSchedule = (contact: ScoutsListContact) => {
    setSelectedSalesScout((prev) => (prev?.scoutId === contact.scoutId ? null : contact));
  };

  return (
    <motion.div
      initial={{ opacity: 0, height: 0, y: -6 }}
      animate={{ opacity: 1, height: 'auto', y: 0 }}
      exit={{ opacity: 0, height: 0, y: -6 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden"
    >
      <div
        role="region"
        aria-label={`Refer ${product.title} to Scouts`}
        className="mt-3 pt-3 border-t border-border/80 space-y-3"
      >
        {!snapshot.authenticated ? (
          <div className="rounded-2xl border border-border bg-card p-3.5 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-bold text-foreground">
                  Sign in to refer across your Scouts List
                </p>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  View category-matched Scouts, inspect their sales schedules in {product.category},
                  and send traceable referral cards.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close referral panel"
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/auth/login"
                className="px-3.5 py-2 rounded-xl bg-[#2E5339] dark:bg-[#3A6B49] text-white text-xs font-bold"
              >
                Sign In
              </Link>
              {onOpenShareModal && (
                <button
                  type="button"
                  onClick={() => onOpenShareModal(product)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
                >
                  <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Share Link / Social
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {referralRestriction && (
              <div className="rounded-xl border border-destructive/35 bg-destructive/10 px-3 py-2 text-[11px] text-destructive flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Sharing restricted ({referralRestriction.reason}). You can still view Scout sales
                  schedules below.
                </span>
              </div>
            )}

            {/* Smart Search + One-Tap "Refer to all" Above Referral Panel */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C7C5D] dark:text-[#6E9470] truncate">
                  {searchQuery.trim()
                    ? `Matching Scouts (${displayedContacts.length})`
                    : `${product.category} Scouts (${displayedContacts.length})`}
                </p>
                <div className="flex items-center gap-1.5 shrink-0">
                  {displayedContacts.length > 1 && (
                    <div className="hidden sm:flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => scrollSlider('left')}
                        aria-label="Scroll referral cards left"
                        className="w-6 h-6 rounded-full border border-border bg-card text-foreground hover:bg-muted flex items-center justify-center cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollSlider('right')}
                        aria-label="Scroll referral cards right"
                        className="w-6 h-6 rounded-full border border-border bg-card text-foreground hover:bg-muted flex items-center justify-center cursor-pointer"
                      >
                        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close referral panel"
                    className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1 min-w-0">
                  <Search
                    className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    inputMode="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={`Search scouts or category (${product.category})...`}
                    aria-label={`Smart search Scouts for ${product.title}`}
                    className="w-full h-9 pl-8 pr-7 text-xs bg-card border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#2E5339] dark:focus:border-[#6E9470]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear Scout search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <X className="w-3 h-3" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  disabled={
                    batchBusy ||
                    Boolean(busyScoutId) ||
                    unsharedDisplayedIds.length === 0 ||
                    Boolean(referralRestriction)
                  }
                  onClick={handleReferToAll}
                  className="h-9 px-3 rounded-xl bg-[#2E5339] hover:bg-[#23412C] dark:bg-[#3A6B49] dark:hover:bg-[#305A3D] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {batchBusy ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <ShareArrow className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>
                    Refer to all
                    {unsharedDisplayedIds.length > 0 ? ` (${unsharedDisplayedIds.length})` : ''}
                  </span>
                </button>
              </div>
            </div>

            {/* Horizontally Slidable Scout Referral Cards Row */}
            {displayedContacts.length === 0 ? (
              <div className="rounded-2xl border border-border bg-card p-3.5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <Users className="w-4 h-4 text-muted-foreground shrink-0" aria-hidden="true" />
                  <span>
                    {eligibleContacts.length === 0
                      ? 'No active Scouts in your Scouts List yet'
                      : searchQuery.trim()
                        ? `No Scouts matching "${searchQuery.trim()}"`
                        : `No Scouts tagged for ${product.category} yet`}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {!searchQuery.trim() && eligibleContacts.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery(product.category.split(' ')[0] || '')}
                      className="px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-muted text-[11px] font-semibold text-foreground cursor-pointer"
                    >
                      Search Other Categories
                    </button>
                  )}
                  <Link
                    href="/network/scouts"
                    className="px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-muted text-[11px] font-semibold text-foreground"
                  >
                    Manage Scouts List
                  </Link>
                  {onOpenShareModal && (
                    <button
                      type="button"
                      onClick={() => onOpenShareModal(product)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2E5339] dark:bg-[#3A6B49] text-white text-[11px] font-semibold cursor-pointer"
                    >
                      <Link2 className="w-3 h-3" aria-hidden="true" />
                      Share Link / Social
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div
                ref={sliderRef}
                className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar scrollbar-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] snap-x snap-mandatory pb-1"
              >
                {displayedContacts.map((contact) => {
                  const isShared = alreadyActiveRecipientIds.has(contact.scoutId);
                  const isBusy = busyScoutId === contact.scoutId;
                  const isSalesOpen = selectedSalesScout?.scoutId === contact.scoutId;
                  const tags = Array.from(
                    new Set([
                      ...(contact.interestCategories ?? []),
                      ...(contact.preferredCategories ?? []),
                    ])
                  ).slice(0, 2);

                  return (
                    <div
                      key={contact.contactId}
                      className={`shrink-0 w-[212px] sm:w-[224px] snap-start rounded-2xl border p-3 flex flex-col justify-between gap-2.5 transition-colors ${
                        isShared
                          ? 'border-[#5C7C5D] bg-[#F2F6F2] dark:border-[#6E9470] dark:bg-[#1F2E24]'
                          : isSalesOpen
                            ? 'border-[#2E5339] bg-card dark:border-[#6E9470]'
                            : 'border-border bg-card'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <UserAvatar
                            avatarUrl={contact.avatarUrl}
                            displayName={contact.displayName}
                            username={contact.handle}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-foreground truncate">
                              {contact.displayName}
                            </p>
                            <p className="text-[11px] text-muted-foreground truncate">
                              @{contact.handle}
                            </p>
                          </div>
                          {isShared && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#2E5339] dark:text-[#6E9470] shrink-0">
                              <Check className="w-3 h-3" aria-hidden="true" />
                              Shared
                            </span>
                          )}
                        </div>

                        {tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {tags.map((tag) => {
                              const isExact =
                                tag.trim().toLowerCase() === product.category.trim().toLowerCase();
                              return (
                                <span
                                  key={tag}
                                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold truncate max-w-[170px] ${
                                    isExact
                                      ? 'bg-[#2E5339] text-white dark:bg-[#3A6B49]'
                                      : 'bg-secondary text-secondary-foreground border border-border'
                                  }`}
                                >
                                  {tag}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Bottom Row: 3 Action Buttons Left-to-Right (Share, Sales %, Link) */}
                      <div className="pt-2 border-t border-border/70 grid grid-cols-3 gap-1.5">
                        {/* 1. Share Button (refer only to this scout) */}
                        <button
                          type="button"
                          disabled={
                            isBusy || batchBusy || isShared || Boolean(referralRestriction)
                          }
                          onClick={() => handleShareSingle(contact)}
                          aria-label={`Share ${product.title} only to ${contact.displayName}`}
                          title={isShared ? 'Already referred' : `Refer only to ${contact.displayName}`}
                          className={`h-8 rounded-xl inline-flex items-center justify-center transition-colors cursor-pointer disabled:cursor-default ${
                            isShared
                              ? 'bg-[#5C7C5D] text-white dark:bg-[#6E9470]'
                              : 'bg-[#2E5339] hover:bg-[#23412C] dark:bg-[#3A6B49] dark:hover:bg-[#305A3D] text-white disabled:opacity-45'
                          }`}
                        >
                          {isBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          ) : isShared ? (
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <ShareArrow className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>

                        {/* 2. Sales Button (sales tag with '%' sign -> opens Sales schedule panel below) */}
                        <button
                          type="button"
                          onClick={() => toggleSalesSchedule(contact)}
                          aria-expanded={isSalesOpen}
                          aria-label={`View ${contact.displayName}'s ${product.category} sales schedule`}
                          title="View Scout sales schedule"
                          className={`h-8 rounded-xl border inline-flex items-center justify-center transition-colors cursor-pointer ${
                            isSalesOpen
                              ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49]'
                              : 'bg-background hover:bg-muted text-foreground border-border'
                          }`}
                        >
                          <BadgePercent className="w-4 h-4" aria-hidden="true" />
                        </button>

                        {/* 3. Link / External Social Share Button */}
                        <button
                          type="button"
                          onClick={() => onOpenShareModal?.(product, contact.scoutId)}
                          aria-label={`Open share link options for ${contact.displayName}`}
                          title="Share link / social"
                          className="h-8 rounded-xl border border-border bg-background hover:bg-muted text-foreground inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Link2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Sales Schedule Panel (expands directly under the referral panel row) */}
            <AnimatePresence initial={false}>
              {selectedSalesScout && (
                <motion.div
                  key={`sales-${selectedSalesScout.scoutId}`}
                  initial={{ opacity: 0, height: 0, y: -4 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div
                    role="region"
                    aria-label={`${selectedSalesScout.displayName} ${product.category} Sales Schedule`}
                    className="rounded-2xl border border-border bg-secondary/45 dark:bg-card p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <UserAvatar
                          avatarUrl={selectedSalesScout.avatarUrl}
                          displayName={selectedSalesScout.displayName}
                          username={selectedSalesScout.handle}
                          size="xs"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-foreground truncate">
                            {selectedSalesScout.displayName} · Sales Schedule
                          </p>
                          <p className="text-[10px] text-muted-foreground truncate">
                            {product.category} campaigns sorted by commission-shared units sold
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedSalesScout(null)}
                        aria-label="Close sales schedule panel"
                        className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    {salesScheduleQuery.isLoading ? (
                      <div className="py-5 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Loading sales schedule...</span>
                      </div>
                    ) : salesScheduleQuery.isError ? (
                      <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 flex items-center justify-between gap-2 text-xs text-destructive">
                        <span>{salesScheduleQuery.error?.message || 'Could not load sales schedule.'}</span>
                        <button
                          type="button"
                          onClick={() => salesScheduleQuery.refetch()}
                          className="font-bold underline cursor-pointer shrink-0"
                        >
                          Retry
                        </button>
                      </div>
                    ) : (salesScheduleQuery.data?.length ?? 0) === 0 ? (
                      <div className="rounded-xl border border-border bg-card p-3 text-xs text-muted-foreground">
                        @{selectedSalesScout.handle} has no {product.category} referral campaigns
                        recorded yet.
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-64 overflow-y-auto pr-0.5">
                        {salesScheduleQuery.data!.map((saleItem) => (
                          <Link
                            key={saleItem.listingId}
                            href={`/products/${encodeURIComponent(saleItem.listingId)}`}
                            className="flex items-center gap-3 rounded-xl border border-border bg-card hover:border-[#2E5339] dark:hover:border-[#6E9470] p-2 transition-colors"
                          >
                            <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#EDE4D7] dark:bg-[#262E2A] shrink-0">
                              <ProductImage
                                src={saleItem.imageUrl}
                                alt={saleItem.title}
                                category={saleItem.category}
                                className="w-full h-full"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-sans text-xs font-semibold text-foreground line-clamp-2">
                                {saleItem.title}
                              </p>
                              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                                <span className="font-numeric font-bold tabular-nums text-foreground">
                                  {saleItem.unitsSold} {saleItem.unitsSold === 1 ? 'unit' : 'units'} sold
                                </span>
                                {saleItem.isCurrentlyParticipating && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-[#F2F6F2] dark:bg-[#1F2E24] text-[#2E5339] dark:text-[#6E9470] text-[10px] font-semibold">
                                    Active
                                  </span>
                                )}
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </motion.div>
  );
}
