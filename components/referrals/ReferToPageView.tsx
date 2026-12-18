'use client';

// NS-UI-346 / NS-PRD9-013: Dedicated "Refer To" page replacing right-edge ScoutSelectionPanel on PDP & Seller Profile
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Loader2,
  Search,
  ShareArrow,
  ShieldAlert,
  Users,
} from '@/components/icons';
import type {
  GlobalSearchCategoryHit,
  GlobalSearchPersonHit,
  GlobalSearchProductHit,
  NairaScoutSnapshot,
  ProductListing,
  ProductReferralEvent,
} from '@/lib/nairascout-store';
import { formatWholeNaira } from '@/lib/commission-engine';
import { NIGERIAN_STATES_SEED } from '@/lib/constants/nigeria-and-categories';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { playShareNotificationChime } from '@/lib/media/sound';
import { getUnavailableLabel, isListingUnavailable } from '@/lib/search-filters';
import {
  PRODUCT_REFERRAL_MESSAGE_MAX_LENGTH,
  unicodeLength,
} from '@/lib/referral-governance';
import { AppShell } from '@/components/layout/AppShell';
import ProductImage from '@/components/ProductImage';
import { UserAvatar } from '@/components/shared/UserAvatar';
import ReferProductModal from '@/components/ReferProductModal';
import { LocationPickerSheet } from '@/components/location/LocationPickerSheet';

const MAX_SHARE_RECIPIENTS = 20;

interface ReferToPageViewProps {
  initialSnapshot: NairaScoutSnapshot;
  product: ProductListing;
  upstreamReferralEventId?: string | null;
}

export default function ReferToPageView({
  initialSnapshot,
  product,
  upstreamReferralEventId = null,
}: ReferToPageViewProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [snapshot, setSnapshot] = useState<NairaScoutSnapshot>(initialSnapshot);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState<string>('All');
  const [locationSheetOpen, setLocationSheetOpen] = useState(false);

  const [contactSearch, setContactSearch] = useState('');
  const [scope, setScope] = useState<'matched' | 'all'>('matched');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sharedIds, setSharedIds] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [submittingBatch, setSubmittingBatch] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; message: string } | null>(null);

  const liveProduct =
    snapshot.products.find((p) => p.id === product.id) ??
    snapshot.sellerListings.find((p) => p.id === product.id) ??
    product;

  const availableStates = useMemo(() => {
    const dbStates =
      snapshot.states && snapshot.states.length > 0
        ? snapshot.states.map((s) => s.name)
        : NIGERIAN_STATES_SEED.map((s) => s.name);
    const productCities = snapshot.products.map((p) => p.sellerCity).filter(Boolean);
    return Array.from(new Set([...dbStates, ...productCities]));
  }, [snapshot.states, snapshot.products]);

  const showFeedback = (type: 'ok' | 'err', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => {
      setFeedback((prev) => (prev?.message === message ? null : prev));
    }, 5000);
  };

  const handleLogout = async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    const res = await fetch('/api/auth/session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'NairaScout',
      },
      body: JSON.stringify({ action: 'logout' }),
    });
    const data = await res.json().catch(() => null);
    if (data?.snapshot) setSnapshot(data.snapshot);
    router.push('/');
    router.refresh();
  };

  const handleSelectSearchProduct = (hit: GlobalSearchProductHit) => {
    setGlobalSearchQuery('');
    router.push(`/products/${encodeURIComponent(hit.id)}`);
  };

  const handleSelectSearchCategory = (cat: GlobalSearchCategoryHit) => {
    setGlobalSearchQuery('');
    router.push(`/?category=${encodeURIComponent(cat.name)}`);
  };

  const handleSelectSearchPerson = (person: GlobalSearchPersonHit) => {
    setGlobalSearchQuery('');
    if (!snapshot.authenticated && person.isSeller && person.sellerName) {
      router.push(`/?q=${encodeURIComponent(person.sellerName)}`);
    } else {
      router.push('/network/scouts');
    }
  };

  const eligibleContacts = useMemo(
    () => snapshot.scoutsList.filter((c) => !c.blocked && !c.muteReferrals),
    [snapshot.scoutsList]
  );

  const matchedContacts = useMemo(() => {
    const targetCat = liveProduct.category.toLowerCase();
    return eligibleContacts.filter((c) => {
      const interests = c.interestCategories ?? [];
      const preferred = c.preferredCategories ?? [];
      return (
        interests.some((cat) => cat.toLowerCase() === targetCat) ||
        preferred.some((cat) => cat.toLowerCase() === targetCat)
      );
    });
  }, [eligibleContacts, liveProduct.category]);

  const visibleContacts = useMemo(() => {
    const base =
      scope === 'matched' && matchedContacts.length > 0 ? matchedContacts : eligibleContacts;
    const q = contactSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (c) =>
        c.displayName.toLowerCase().includes(q) ||
        c.handle.toLowerCase().includes(q)
    );
  }, [scope, matchedContacts, eligibleContacts, contactSearch]);

  const referralRestriction = snapshot.activeScout?.activeRestrictions?.find(
    (r) => r.status === 'ACTIVE' && r.capabilityCode === 'CREATE_REFERRAL'
  );
  const pendingActivation = snapshot.activeScout?.accountStatus === 'PENDING_ACTIVATION';
  const remainingQuota = Math.max(0, MAX_SHARE_RECIPIENTS - sharedIds.length);
  const unavailable = isListingUnavailable(liveProduct);

  const noteCharCount = unicodeLength(note.trim());
  const noteOverLimit = noteCharCount > PRODUCT_REFERRAL_MESSAGE_MAX_LENGTH;
  const noteHasMarkupOrUrl =
    /<\/?[a-z][\s\S]*>/i.test(note) || /(?:https?:\/\/|www\.)\S+/i.test(note);
  const noteInvalid = noteOverLimit || noteHasMarkupOrUrl;

  const dispatchReferrals = async (
    recipientScoutIds: string[],
    customNote: string,
    overrideUpstreamId?: string | null
  ): Promise<ProductReferralEvent[] | null> => {
    const trimmedNote = customNote.trim();
    if (unicodeLength(trimmedNote) > PRODUCT_REFERRAL_MESSAGE_MAX_LENGTH) {
      showFeedback(
        'err',
        `Personal referral note cannot exceed ${PRODUCT_REFERRAL_MESSAGE_MAX_LENGTH} Unicode characters.`
      );
      return null;
    }
    const res = await fetch('/api/nairascout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'NairaScout',
      },
      body: JSON.stringify({
        action: 'refer_product',
        productListingId: liveProduct.id,
        recipientScoutIds,
        note: trimmedNote,
        upstreamReferralEventId:
          overrideUpstreamId !== undefined ? overrideUpstreamId : upstreamReferralEventId,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showFeedback('err', data.error || 'Could not dispatch referral card.');
      return null;
    }
    if (data.snapshot) {
      setSnapshot(data.snapshot);
    }
    const events: ProductReferralEvent[] = Array.isArray(data?.events)
      ? data.events
      : data?.event
        ? [data.event]
        : [];
    if (events.length > 0) {
      playShareNotificationChime();
      void queryClient.invalidateQueries({ queryKey: ['scout-stats'] });
      void queryClient.invalidateQueries({ queryKey: ['scout-activity'] });
      void queryClient.invalidateQueries({ queryKey: ['scout-category-sales'] });
      const newIds = events.map((ev) => ev.recipientScoutId);
      setSharedIds((prev) => Array.from(new Set([...prev, ...newIds])));
      setSelectedIds((prev) => prev.filter((id) => !newIds.includes(id)));
      showFeedback(
        'ok',
        events.length === 1
          ? `Referral card ${events[0].id} sent to @${events[0].recipientHandle}.`
          : `${events.length} referral cards dispatched across your Scouts List.`
      );
    }
    return events;
  };

  const handleToggleSelect = (scoutId: string) => {
    if (sharedIds.includes(scoutId)) return;
    setSelectedIds((prev) => {
      if (prev.includes(scoutId)) return prev.filter((id) => id !== scoutId);
      if (prev.length >= remainingQuota) {
        showFeedback('err', `Maximum ${MAX_SHARE_RECIPIENTS} recipients per Share operation.`);
        return prev;
      }
      return [...prev, scoutId];
    });
  };

  const handleInstantShare = async (scoutId: string) => {
    if (
      busyId ||
      submittingBatch ||
      sharedIds.includes(scoutId) ||
      remainingQuota <= 0 ||
      Boolean(referralRestriction) ||
      pendingActivation ||
      noteInvalid
    ) {
      return;
    }
    setBusyId(scoutId);
    await dispatchReferrals([scoutId], note.trim());
    setBusyId(null);
  };

  const handleSendSelectedBatch = async () => {
    if (
      selectedIds.length === 0 ||
      submittingBatch ||
      Boolean(referralRestriction) ||
      pendingActivation ||
      noteInvalid
    ) {
      return;
    }
    setSubmittingBatch(true);
    await dispatchReferrals(selectedIds.slice(0, MAX_SHARE_RECIPIENTS), note.trim());
    setSubmittingBatch(false);
  };

  const activeInboxCount = snapshot.referralsInbox.filter((r) => r.status === 'active').length;

  const banners = feedback ? (
    <div
      role="status"
      aria-live="polite"
      className={`border-b px-4 py-2.5 text-xs font-medium text-center ${
        feedback.type === 'ok'
          ? 'bg-[#F2F6F2] border-[#5C7C5D]/40 text-[#2E5339] dark:bg-[#1F2E24] dark:border-[#6E9470]/40 dark:text-[#F4F2ED]'
          : 'bg-destructive/10 border-destructive/30 text-destructive'
      }`}
    >
      {feedback.message}
    </div>
  ) : null;

  return (
    <>
      <AppShell
        inboxCount={activeInboxCount}
        totalEarningsKobo={
          (snapshot.wallet.availableKobo ?? 0) +
          (snapshot.wallet.pendingKobo ?? 0) +
          (snapshot.wallet.paidKobo ?? 0)
        }
        notifications={snapshot.notifications}
        authenticated={snapshot.authenticated}
        activeScout={snapshot.activeScout}
        categories={snapshot.categories}
        onSnapshotUpdate={setSnapshot}
        onLogout={handleLogout}
        searchQuery={globalSearchQuery}
        selectedLocation={locationFilter}
        onSearchChange={setGlobalSearchQuery}
        onSearchSubmit={() => {
          const q = globalSearchQuery.trim();
          router.push(q ? `/?q=${encodeURIComponent(q)}` : '/');
        }}
        onOpenLocationPicker={() => setLocationSheetOpen(true)}
        onSelectSearchProduct={handleSelectSearchProduct}
        onSelectSearchCategory={handleSelectSearchCategory}
        onSelectSearchPerson={handleSelectSearchPerson}
        banners={banners}
      >
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex items-center justify-between gap-3">
            <Link
              href={`/products/${encodeURIComponent(liveProduct.id)}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to Product
            </Link>

            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
            >
              <ShareArrow className="w-3.5 h-3.5" aria-hidden="true" />
              Share External Link / QR
            </button>
          </div>

          <div className="space-y-1">
            <h1 className="font-sans text-2xl sm:text-3xl font-black tracking-tight text-foreground">
              Refer To
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Select contacts from your accepted Scouts List (up to {MAX_SHARE_RECIPIENTS} per
              referral dispatch) to send a traceable Referral Card.
            </p>
          </div>

          {/* Product Summary Card */}
          <div className="rounded-2xl border border-border bg-card p-4 flex items-center gap-4">
            <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#EDE4D7] dark:bg-[#262E2A] shrink-0 border border-border">
              <ProductImage
                src={liveProduct.imageUrl}
                alt={liveProduct.title}
                category={liveProduct.category}
                className="w-full h-full"
              />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#2E5339] dark:text-[#6E9470] truncate">
                {liveProduct.category}
                {liveProduct.subcategory ? ` · ${liveProduct.subcategory}` : ''}
              </p>
              <Link
                href={`/products/${encodeURIComponent(liveProduct.id)}`}
                className="block font-sans text-base font-bold text-foreground hover:underline truncate"
              >
                {liveProduct.title}
              </Link>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="font-numeric font-bold text-foreground tabular-nums">
                  {formatWholeNaira(liveProduct.priceKobo)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{liveProduct.sellerName}</span>
                {unavailable && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-destructive/15 text-destructive text-[10px] font-bold">
                    {getUnavailableLabel(liveProduct)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {!snapshot.authenticated ? (
            <div className="rounded-2xl border border-border bg-card p-6 text-center space-y-4">
              <Users className="w-8 h-8 mx-auto text-muted-foreground" aria-hidden="true" />
              <div className="space-y-1">
                <h2 className="font-sans text-lg font-bold text-foreground">
                  Sign in to Refer to Your Scouts List
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
                  Sign in or create your free NairaScout account to dispatch traceable Referral Cards
                  to your trusted contacts and earn commission shares on verified purchases.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={`/auth/login?next=${encodeURIComponent(`/refer-to/${liveProduct.id}`)}`}
                  className="px-5 py-2.5 rounded-xl bg-[#2E5339] hover:bg-[#23412C] dark:bg-[#3A6B49] text-white text-xs font-bold uppercase tracking-wider"
                >
                  Sign In to Continue
                </Link>
                <button
                  type="button"
                  onClick={() => setShareModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
                >
                  Share External Link
                </button>
              </div>
            </div>
          ) : referralRestriction ? (
            <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-5 flex items-start gap-3 text-xs text-destructive">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-bold">Referral Creation Temporarily Restricted</p>
                <p className="mt-0.5">
                  Reason: {referralRestriction.reason}. Please review details in Account Settings.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingActivation && (
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
                  Please{' '}
                  <Link
                    href={`/auth/verify-email?email=${encodeURIComponent(snapshot.activeScout?.email ?? '')}`}
                    className="font-bold underline"
                  >
                    verify your email address
                  </Link>{' '}
                  before sending Referral Cards.
                </div>
              )}

              {/* Optional Referral Note + Controls */}
              <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setScope('matched')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        scope === 'matched' || matchedContacts.length === 0
                          ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49]'
                          : 'bg-background text-foreground border-border hover:bg-muted'
                      }`}
                    >
                      Matched Interests ({matchedContacts.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setScope('all')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        scope === 'all' && matchedContacts.length > 0
                          ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49]'
                          : 'bg-background text-foreground border-border hover:bg-muted'
                      }`}
                    >
                      All Accepted Scouts ({eligibleContacts.length})
                    </button>
                  </div>

                  <span className="font-numeric text-xs font-semibold text-muted-foreground tabular-nums">
                    Dispatched this session: {sharedIds.length}/{MAX_SHARE_RECIPIENTS}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <div className="relative">
                    <Search
                      className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={contactSearch}
                      onChange={(e) => setContactSearch(e.target.value)}
                      placeholder="Filter contacts by name or @handle"
                      aria-label="Filter Scouts List contacts"
                      className="w-full h-10 pl-9 pr-3 text-xs bg-background border border-input rounded-xl text-foreground"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="refer-to-note"
                        className="text-[11px] font-semibold text-muted-foreground"
                      >
                        Optional Personal Note (Plain text only, max {PRODUCT_REFERRAL_MESSAGE_MAX_LENGTH} Unicode chars)
                      </label>
                      <span
                        className={`font-numeric text-[11px] tabular-nums ${
                          noteInvalid ? 'text-destructive font-bold' : 'text-muted-foreground'
                        }`}
                      >
                        {noteCharCount} / {PRODUCT_REFERRAL_MESSAGE_MAX_LENGTH}
                      </span>
                    </div>
                    <textarea
                      id="refer-to-note"
                      rows={2}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Optional personal note for recipients (no URLs or HTML)..."
                      aria-label="Personal referral note"
                      className={`w-full px-3 py-2 text-xs bg-background border rounded-xl text-foreground focus:outline-none ${
                        noteInvalid
                          ? 'border-destructive focus:border-destructive'
                          : 'border-input focus:border-ring'
                      }`}
                    />
                    {noteOverLimit && (
                      <p className="text-[11px] text-destructive">
                        Note exceeds the {PRODUCT_REFERRAL_MESSAGE_MAX_LENGTH}-character limit.
                      </p>
                    )}
                    {noteHasMarkupOrUrl && (
                      <p className="text-[11px] text-destructive">
                        Plain text only — links and HTML markup are not permitted in personal notes.
                      </p>
                    )}
                  </div>
                </div>
                {upstreamReferralEventId && (
                  <p className="text-[11px] font-medium text-[#2E5339] dark:text-[#6E9470]">
                    Continuing verified referral chain from upstream event ({upstreamReferralEventId}).
                  </p>
                )}
              </div>

              {/* Contacts List */}
              {eligibleContacts.length === 0 ? (
                <div className="rounded-2xl border border-border bg-card p-8 text-center space-y-3">
                  <Users className="w-7 h-7 mx-auto text-muted-foreground" aria-hidden="true" />
                  <p className="font-sans text-base font-bold text-foreground">
                    Your Scouts List has no active contacts yet
                  </p>
                  <p className="text-xs text-muted-foreground max-w-md mx-auto">
                    Invite trusted contacts to your Scouts List to send direct product referral cards,
                    or share an external referral link right now.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <Link
                      href="/network/scouts"
                      className="px-4 py-2 rounded-xl bg-[#2E5339] dark:bg-[#3A6B49] text-white text-xs font-bold"
                    >
                      Manage Scouts List
                    </Link>
                    <button
                      type="button"
                      onClick={() => setShareModalOpen(true)}
                      className="px-4 py-2 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
                    >
                      Share External Link
                    </button>
                  </div>
                </div>
              ) : visibleContacts.length === 0 ? (
                <div className="rounded-2xl border border-border bg-card p-6 text-center space-y-2">
                  <p className="text-sm font-semibold text-foreground">
                    No contacts matched your filter
                  </p>
                  {scope === 'matched' && eligibleContacts.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setScope('all');
                        setContactSearch('');
                      }}
                      className="px-4 py-2 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
                    >
                      Show All {eligibleContacts.length} Accepted Scouts
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {visibleContacts.map((contact) => {
                    const isShared = sharedIds.includes(contact.scoutId);
                    const isSelected = selectedIds.includes(contact.scoutId);
                    const isBusy = busyId === contact.scoutId;
                    const tags = Array.from(
                      new Set([
                        ...(contact.interestCategories ?? []),
                        ...(contact.preferredCategories ?? []),
                      ])
                    ).slice(0, 3);

                    return (
                      <div
                        key={contact.contactId}
                        className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 transition-colors ${
                          isShared
                            ? 'border-[#5C7C5D] bg-[#F2F6F2] dark:border-[#6E9470] dark:bg-[#1F2E24]'
                            : isSelected
                              ? 'border-[#2E5339] bg-[#F2F6F2]/60 dark:border-[#6E9470] dark:bg-[#1F2E24]/70'
                              : 'border-border bg-card'
                        }`}
                      >
                        <button
                          type="button"
                          disabled={isShared || pendingActivation}
                          onClick={() => handleToggleSelect(contact.scoutId)}
                          className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer disabled:cursor-default"
                        >
                          <span
                            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                              isShared || isSelected
                                ? 'bg-[#2E5339] border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] text-white'
                                : 'border-input bg-background'
                            }`}
                          >
                            {(isShared || isSelected) && (
                              <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                            )}
                          </span>

                          <UserAvatar
                            avatarUrl={contact.avatarUrl}
                            displayName={contact.displayName}
                            username={contact.handle}
                            size="sm"
                          />

                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-foreground truncate">
                              {contact.displayName}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              @{contact.handle}
                            </p>
                            {tags.length > 0 && (
                              <div className="mt-1 flex flex-wrap gap-1">
                                {tags.map((tag) => {
                                  const exact =
                                    tag.toLowerCase() === liveProduct.category.toLowerCase();
                                  return (
                                    <span
                                      key={tag}
                                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold ${
                                        exact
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
                        </button>

                        <div className="shrink-0">
                          {isShared ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#5C7C5D]/15 text-[#2E5339] dark:text-[#6E9470] text-xs font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Shared
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={
                                isBusy ||
                                submittingBatch ||
                                remainingQuota <= 0 ||
                                pendingActivation ||
                                noteInvalid
                              }
                              onClick={() => handleInstantShare(contact.scoutId)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2E5339] hover:bg-[#23412C] dark:bg-[#3A6B49] dark:hover:bg-[#305A3D] text-white text-xs font-bold disabled:opacity-45 cursor-pointer"
                            >
                              {isBusy ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                              ) : (
                                <ShareArrow className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                              <span>Share</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* NS-PRD12-004 (12.4.5): Pre-Submit Review Summary & Sticky Batch Dispatch Bar */}
              {selectedIds.length > 0 && (
                <div className="sticky bottom-20 md:bottom-4 z-20 rounded-2xl border border-[#2E5339]/40 bg-card/95 backdrop-blur-md shadow-xl p-4 space-y-3">
                  <div className="rounded-xl bg-muted/50 border border-border px-3 py-2 text-[11px] space-y-1">
                    <p className="font-bold text-foreground uppercase tracking-wider text-[10px]">
                      Pre-Submit Referral Summary
                    </p>
                    <p className="text-muted-foreground">
                      <span className="font-semibold text-foreground">{selectedIds.length}</span>{' '}
                      recipient{selectedIds.length > 1 ? 's' : ''} ·{' '}
                      <span className="font-semibold text-foreground">30-calendar-day</span>{' '}
                      referral attribution window · In-App Referral Cards
                    </p>
                    <p className="text-muted-foreground truncate">
                      Note:{' '}
                      <span className="text-foreground italic">
                        {note.trim() ? `"${note.trim()}"` : 'None (standard referral card)'}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="text-xs">
                      <p className="font-bold text-foreground">
                        {selectedIds.length} of {MAX_SHARE_RECIPIENTS} max recipients
                      </p>
                      <p className="text-muted-foreground">
                        Ready for atomic dispatch
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedIds([])}
                        className="px-3 py-2 rounded-xl border border-border bg-background text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
                      >
                        Clear
                      </button>
                      <button
                        type="button"
                        disabled={submittingBatch || pendingActivation || noteInvalid}
                        onClick={handleSendSelectedBatch}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2E5339] hover:bg-[#23412C] dark:bg-[#3A6B49] text-white text-xs font-bold uppercase tracking-wider disabled:opacity-50 cursor-pointer"
                      >
                        {submittingBatch ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <ShareArrow className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        Confirm &amp; Send ({selectedIds.length})
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </AppShell>

      <ReferProductModal
        key={shareModalOpen ? `refer-to-modal-${liveProduct.id}` : 'refer-to-modal-closed'}
        product={shareModalOpen ? liveProduct : null}
        snapshot={snapshot}
        upstreamReferralEventId={upstreamReferralEventId}
        onClose={() => setShareModalOpen(false)}
        onSendReferral={({
          recipientScoutIds,
          note: modalNote,
          upstreamReferralEventId: modalUpstreamId,
        }) => dispatchReferrals(recipientScoutIds, modalNote, modalUpstreamId)}
      />

      <LocationPickerSheet
        open={locationSheetOpen}
        selectedLocation={locationFilter}
        states={availableStates}
        lgas={snapshot.lgas}
        onSelectLocation={(loc) => {
          setLocationFilter(loc);
          router.push(loc === 'All' ? '/' : `/?location=${encodeURIComponent(loc)}`);
        }}
        onClose={() => setLocationSheetOpen(false)}
      />
    </>
  );
}
