'use client';

// NS-UI-310, NS-UI-318 & NS-PRD12: Dedicated Inbox & Sent Referrals Views with Module 12 Lifecycle, Analytics & Moderation
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  Archive,
  ArchiveRestore,
  BarChart3,
  Check,
  Copy,
  Flag,
  Inbox,
  Loader2,
  RefreshCw,
  Search,
  Send,
  ShoppingBag,
  X,
  XCircle,
} from '@/components/icons';
import type {
  NairaScoutSnapshot,
  ProductListing,
  ProductReferralEvent,
} from '@/lib/nairascout-store';
import { formatWholeNaira } from '@/lib/commission-engine';
import type {
  ReferralAnalyticsPeriod,
  ReferralAnalyticsSummaryDTO,
} from '@/lib/referral-governance';
import ProductImage from './ProductImage';
import { DismissibleNoticePanel } from './shared/DismissibleNoticePanel';

type InboxFilter = 'all' | 'active_unviewed' | 'viewed' | 'archived' | 'expired';

interface PaginatedInboxResponse {
  ok: boolean;
  items: ProductReferralEvent[];
  totalCount: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

interface ReferralsViewProps {
  snapshot: NairaScoutSnapshot;
  viewMode?: 'all' | 'inbox' | 'sent';
  onStartReferralCheckout: (product: ProductListing, referralEvent: ProductReferralEvent) => void;
  onOpenReferModal: (product: ProductListing) => void;
  onSnapshotUpdated?: (next: NairaScoutSnapshot) => void;
}

const INBOX_FILTER_TABS: Array<{ id: InboxFilter; label: string }> = [
  { id: 'all', label: 'All Active' },
  { id: 'active_unviewed', label: 'Unviewed' },
  { id: 'viewed', label: 'Viewed' },
  { id: 'archived', label: 'Archived' },
  { id: 'expired', label: 'Expired / Unavailable' },
];

const ANALYTICS_PERIOD_PILLS: Array<{ id: ReferralAnalyticsPeriod; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: '7D' },
  { id: '30d', label: '30D' },
  { id: 'this_month', label: 'This Month' },
  { id: 'prev_month', label: 'Prev Month' },
  { id: 'custom', label: 'Custom' },
];

export default function ReferralsView({
  snapshot,
  viewMode = 'all',
  onStartReferralCheckout,
  onOpenReferModal,
  onSnapshotUpdated,
}: ReferralsViewProps) {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [inboxFilter, setInboxFilter] = useState<InboxFilter>('all');
  const [inboxPage, setInboxPage] = useState(1);
  const [sentSubTab, setSentSubTab] = useState<'history' | 'analytics'>('history');

  const [analyticsPeriod, setAnalyticsPeriod] = useState<ReferralAnalyticsPeriod>('30d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [copiedSentId, setCopiedSentId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; message: string } | null>(null);

  const [withdrawTarget, setWithdrawTarget] = useState<ProductReferralEvent | null>(null);
  const [reportTarget, setReportTarget] = useState<ProductReferralEvent | null>(null);
  const [reportCategory, setReportCategory] = useState('SPAM_REFERRAL');
  const [reportDescription, setReportDescription] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const showInbox = viewMode === 'all' || viewMode === 'inbox';
  const showSent = viewMode === 'all' || viewMode === 'sent';
  const pageTitle =
    viewMode === 'inbox' ? 'Inbox' : viewMode === 'sent' ? 'Sent' : 'Referrals';

  const showToast = (type: 'ok' | 'err', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => {
      setFeedback((prev) => (prev?.message === message ? null : prev));
    }, 5000);
  };

  // NS-PRD12-011: 20-record paginated Inbox query
  const inboxQuery = useQuery<PaginatedInboxResponse>({
    queryKey: ['referrals-inbox', inboxFilter, inboxPage],
    enabled: showInbox && snapshot.authenticated,
    staleTime: 60 * 1000,
    queryFn: async () => {
      const res = await fetch(
        `/api/referrals/inbox?filter=${encodeURIComponent(inboxFilter)}&page=${inboxPage}&pageSize=20`,
        { cache: 'no-store' }
      );
      if (!res.ok) {
        throw new Error('Failed to load referral inbox.');
      }
      return res.json();
    },
  });

  // NS-PRD12-015 (12.20): 5-min TanStack Query cached Referral Analytics (Africa/Lagos boundaries)
  const analyticsQuery = useQuery<ReferralAnalyticsSummaryDTO>({
    queryKey: ['referral-analytics', analyticsPeriod, customStart, customEnd],
    enabled:
      showSent &&
      snapshot.authenticated &&
      (analyticsPeriod !== 'custom' || Boolean(customStart)),
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const params = new URLSearchParams({ period: analyticsPeriod });
      if (analyticsPeriod === 'custom' && customStart) {
        params.set('startDate', customStart);
        if (customEnd) params.set('endDate', customEnd);
      }
      const res = await fetch(`/api/referrals/analytics?${params.toString()}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok || !data?.analytics) {
        throw new Error(data?.error || 'Failed to load referral analytics.');
      }
      return data.analytics as ReferralAnalyticsSummaryDTO;
    },
  });

  const activeInboxItems = useMemo(() => {
    if (snapshot.authenticated && inboxQuery.data?.items) {
      return inboxQuery.data.items;
    }
    if (inboxFilter === 'all' && inboxPage === 1) {
      return snapshot.referralsInbox.filter((item) => !item.archivedAt);
    }
    return snapshot.referralsInbox;
  }, [snapshot.authenticated, snapshot.referralsInbox, inboxQuery.data, inboxFilter, inboxPage]);

  const filteredInbox = useMemo(() => {
    if (!normalizedQuery) return activeInboxItems;
    return activeInboxItems.filter((ev) => {
      const product =
        snapshot.products.find((p) => p.id === ev.productListingId) ??
        snapshot.sellerListings.find((p) => p.id === ev.productListingId);
      return (
        ev.id.toLowerCase().includes(normalizedQuery) ||
        ev.senderDisplayName.toLowerCase().includes(normalizedQuery) ||
        ev.senderHandle.toLowerCase().includes(normalizedQuery) ||
        ev.note.toLowerCase().includes(normalizedQuery) ||
        (product?.title.toLowerCase().includes(normalizedQuery) ?? false) ||
        (product?.sellerName.toLowerCase().includes(normalizedQuery) ?? false)
      );
    });
  }, [activeInboxItems, snapshot.products, snapshot.sellerListings, normalizedQuery]);

  const filteredSent = useMemo(() => {
    if (!normalizedQuery) return snapshot.sentReferrals;
    return snapshot.sentReferrals.filter((ev) => {
      const product =
        snapshot.products.find((p) => p.id === ev.productListingId) ??
        snapshot.sellerListings.find((p) => p.id === ev.productListingId);
      return (
        ev.id.toLowerCase().includes(normalizedQuery) ||
        ev.recipientDisplayName.toLowerCase().includes(normalizedQuery) ||
        ev.recipientHandle.toLowerCase().includes(normalizedQuery) ||
        ev.ancestryPathSignature.toLowerCase().includes(normalizedQuery) ||
        (product?.title.toLowerCase().includes(normalizedQuery) ?? false)
      );
    });
  }, [snapshot.sentReferrals, snapshot.products, snapshot.sellerListings, normalizedQuery]);

  const handleToggleArchive = async (ev: ProductReferralEvent) => {
    const nextArchived = !ev.archivedAt;
    setActionBusyId(ev.id);
    try {
      const res = await fetch('/api/referrals/archive', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({
          referralEventId: ev.id,
          archived: nextArchived,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('err', data?.error || 'Could not update archive status.');
        return;
      }
      if (data?.snapshot && onSnapshotUpdated) {
        onSnapshotUpdated(data.snapshot);
      }
      await queryClient.invalidateQueries({ queryKey: ['referrals-inbox'] });
      showToast('ok', nextArchived ? 'Referral card archived.' : 'Referral card restored to inbox.');
    } catch {
      showToast('err', 'Network error while updating archive state.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleConfirmWithdraw = async () => {
    if (!withdrawTarget) return;
    setActionBusyId(withdrawTarget.id);
    try {
      const res = await fetch('/api/referrals/withdraw', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({
          referralEventId: withdrawTarget.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('err', data?.error || 'Unable to withdraw product referral.');
        return;
      }
      if (data?.snapshot && onSnapshotUpdated) {
        onSnapshotUpdated(data.snapshot);
      }
      await queryClient.invalidateQueries({ queryKey: ['referral-analytics'] });
      showToast(
        'ok',
        'Referral withdrawn. Future attribution is halted while existing protected checkouts remain preserved.'
      );
      setWithdrawTarget(null);
    } catch {
      showToast('err', 'Network error while withdrawing referral.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleSubmitAbuseReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget) return;
    if (reportDescription.trim().length < 5) {
      showToast('err', 'Please describe the issue (at least 5 characters).');
      return;
    }
    setActionBusyId(reportTarget.id);
    try {
      const res = await fetch('/api/nairascout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({
          action: 'report_abuse',
          reportedUserId: reportTarget.senderScoutId,
          referralEventId: reportTarget.id,
          category: reportCategory,
          reason: reportCategory,
          description: reportDescription.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('err', data?.error || 'Unable to submit referral report.');
        return;
      }
      if (data?.snapshot && onSnapshotUpdated) {
        onSnapshotUpdated(data.snapshot);
      }
      showToast('ok', 'Report submitted to Trust & Safety for review.');
      setReportTarget(null);
      setReportDescription('');
    } catch {
      showToast('err', 'Network error while submitting abuse report.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleCopySentLink = (ev: ProductReferralEvent) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://nairascout.ng';
    const url = `${origin}/r/${encodeURIComponent(ev.referralToken || ev.id)}`;
    navigator.clipboard?.writeText(url);
    void fetch('/api/referrals/forward', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'NairaScout',
      },
      body: JSON.stringify({ referralEventId: ev.id, shareChannel: 'copy_link' }),
    }).catch(() => undefined);
    setCopiedSentId(ev.id);
    setTimeout(() => setCopiedSentId((prev) => (prev === ev.id ? null : prev)), 1800);
  };

  const totalInboxCount = inboxQuery.data?.totalCount ?? filteredInbox.length;
  const totalInboxPages = Math.max(1, Math.ceil(totalInboxCount / 20));
  const analytics = analyticsQuery.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-5">
        <div className="space-y-1">
          <h1 className="font-sans text-xl md:text-2xl font-bold tracking-tight text-foreground">
            {pageTitle}
          </h1>
          {viewMode === 'inbox' && (
            <p className="text-xs text-muted-foreground">
              Referral cards received from Scouts. Selecting Buy here records Referral-Card Attribution.
            </p>
          )}
          {viewMode === 'sent' && (
            <p className="text-xs text-muted-foreground">
              Performance analytics (Africa/Lagos) and audit trail of product referrals you have shared.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          {viewMode === 'inbox' && (
            <Link
              href="/referrals/sent"
              className="text-xs font-semibold text-[#2E5339] dark:text-[#6E9470] hover:underline"
            >
              View Sent Referrals →
            </Link>
          )}
          {viewMode === 'sent' && (
            <Link
              href="/referrals/inbox"
              className="text-xs font-semibold text-[#2E5339] dark:text-[#6E9470] hover:underline"
            >
              View Inbox →
            </Link>
          )}
          {snapshot.authenticated && (
            <Link
              href="/settings/privacy"
              className="text-xs font-semibold text-foreground hover:underline"
            >
              Manage Privacy Settings →
            </Link>
          )}
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-xl border px-4 py-2.5 text-xs font-semibold ${
            feedback.type === 'ok'
              ? 'bg-[#F2F6F2] border-[#5C7C5D]/40 text-[#2E5339] dark:bg-[#1F2E24] dark:border-[#6E9470]/40 dark:text-[#F4F2ED]'
              : 'bg-destructive/10 border-destructive/30 text-destructive'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Dismissible Notice Panel + Search Bar */}
      <div className="space-y-4">
        <DismissibleNoticePanel
          storageKey={
            viewMode === 'sent'
              ? 'nairascout_referrals_sent_notice_v1'
              : 'nairascout_referrals_inbox_notice_v1'
          }
          title={viewMode === 'sent' ? 'Sent Referral Cards' : 'Product Referrals Inbox'}
          description="Every product referral carries a unique referral-event identifier preserved across a 30-day window, Email OTP verification, and checkout."
          ariaLabel="Product Referrals Notice"
        />

        <div className="relative">
          <Search
            className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            inputMode="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search referral cards by product, scout, or event ID..."
            aria-label="Search referral cards"
            className="w-full h-10 pl-10 pr-9 text-sm bg-card border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear referral search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Inbox */}
      {showInbox && (
        <section className="space-y-4">
          {viewMode === 'all' && (
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-sans text-lg md:text-xl font-bold text-foreground">
                Inbox
              </h2>
              <span className="text-xs text-muted-foreground">
                Selecting Buy here records Referral-Card Attribution
              </span>
            </div>
          )}

          {snapshot.authenticated && (
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="overflow-x-auto scrollbar-none pb-0.5 max-w-full">
                <div className="flex items-center gap-2 w-max">
                  {INBOX_FILTER_TABS.map((tab) => {
                    const active = inboxFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setInboxFilter(tab.id);
                          setInboxPage(1);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#2E5339] text-white dark:bg-[#3A6B49]'
                            : 'bg-card text-foreground border border-border hover:bg-muted'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              {inboxQuery.isFetching && (
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  Updating...
                </span>
              )}
            </div>
          )}

          {filteredInbox.length === 0 ? (
            <div className="bg-card border border-border rounded-2xl p-10 text-center space-y-2">
              <Inbox className="w-7 h-7 text-muted-foreground mx-auto" aria-hidden="true" />
              <p className="font-sans text-base font-semibold text-foreground">
                {normalizedQuery
                  ? 'No matching referrals found'
                  : snapshot.authenticated
                    ? inboxFilter === 'archived'
                      ? 'No archived referral cards'
                      : inboxFilter === 'expired'
                        ? 'No expired or unavailable referrals'
                        : 'No referrals in this inbox view'
                    : 'Sign in to view personal referral cards sent to your Scout account'}
              </p>
              <p className="text-sm text-muted-foreground">
                {normalizedQuery
                  ? 'Try clearing your search query to view all referral cards.'
                  : 'When Scouts in your network refer a product to you or you open a referral link, it appears here with its event ID.'}
              </p>
              {normalizedQuery ? (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="px-4 py-2 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 cursor-pointer"
                  >
                    Clear Search
                  </button>
                </div>
              ) : (
                !snapshot.authenticated && (
                  <div className="pt-2">
                    <Link
                      href="/auth/login"
                      className="inline-block px-4 py-2 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90"
                    >
                      Sign In
                    </Link>
                  </div>
                )
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredInbox.map((refEvent) => {
                  const product =
                    snapshot.products.find((p) => p.id === refEvent.productListingId) ??
                    snapshot.sellerListings.find((p) => p.id === refEvent.productListingId);
                  if (!product) return null;

                  const lifecycle = refEvent.lifecycleStatus ?? 'ACTIVE';
                  const isConverted = refEvent.status === 'converted';
                  const isWithdrawn = lifecycle === 'WITHDRAWN';
                  const isRestricted = lifecycle === 'RESTRICTED';
                  const isExpired =
                    refEvent.status === 'expired' ||
                    lifecycle === 'EXPIRED' ||
                    isWithdrawn ||
                    isRestricted;
                  const isStorePaused = Boolean(product.isStorePaused);
                  const isOutOfStock =
                    product.stock <= 0 || product.availabilityStatus === 'OUT_OF_STOCK';
                  const isListingBlocked =
                    product.availabilityStatus === 'TEMPORARILY_UNAVAILABLE' ||
                    product.availabilityStatus === 'DISCONTINUED' ||
                    product.status !== 'PUBLISHED';
                  const buyDisabled =
                    isExpired || isConverted || isStorePaused || isOutOfStock || isListingBlocked;
                  const shareOnDisabled = isExpired || isListingBlocked;

                  const disclosureText = isWithdrawn
                    ? 'Sender withdrew this referral. Direct marketplace purchase remains available on the product page.'
                    : isRestricted
                      ? 'This referral is no longer active for attribution. Visit product page for direct purchase.'
                      : isExpired
                        ? 'Referral window expired. Visit listing to purchase via Direct Marketplace.'
                        : isStorePaused
                          ? product.storePauseReason
                            ? `Store temporarily paused: ${product.storePauseReason}`
                            : 'Seller store is temporarily paused — check back later.'
                          : product.availabilityStatus === 'TEMPORARILY_UNAVAILABLE'
                            ? 'Seller marked this item temporarily unavailable.'
                            : product.availabilityStatus === 'DISCONTINUED'
                              ? 'Seller discontinued this listing.'
                              : isOutOfStock
                                ? 'Currently out of stock (can still be shared onward while active).'
                                : product.stock <= 5
                                  ? `Low stock: only ${product.stock} left.`
                                  : null;

                  const productRefHref = `/products/${encodeURIComponent(product.id)}?ref=${encodeURIComponent(refEvent.referralToken || refEvent.id)}`;
                  const isExternal = refEvent.channel === 'EXTERNAL_LINK';
                  const isBusy = actionBusyId === refEvent.id;

                  return (
                    <article
                      key={refEvent.id}
                      className="bg-card border border-border rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12"
                    >
                      <Link href={productRefHref} className="sm:col-span-5 min-h-[200px] block">
                        <ProductImage
                          src={product.imageUrl}
                          alt={product.title}
                          category={product.category}
                          className="w-full h-full"
                        />
                      </Link>

                      <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="font-numeric font-semibold text-foreground truncate max-w-[140px]">
                                {refEvent.id.slice(0, 8)}…
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-muted text-[10px] font-semibold">
                                {isExternal ? 'External Link' : 'In-App'}
                              </span>
                              {refEvent.viewingStatus === 'NOT_VIEWED' && !isExpired && (
                                <span className="px-1.5 py-0.5 rounded bg-[#5C7C5D]/15 text-[#2E5339] dark:text-[#6E9470] text-[10px] font-bold">
                                  New
                                </span>
                              )}
                            </div>
                            <span className="font-semibold text-foreground">
                              {isConverted
                                ? 'Order Completed'
                                : isWithdrawn
                                  ? 'Withdrawn'
                                  : isRestricted
                                    ? 'Restricted'
                                    : isExpired
                                      ? 'Expired'
                                      : 'Active Attribution'}
                            </span>
                          </div>

                          <Link href={productRefHref} className="block mt-2">
                            <h3 className="font-sans text-base font-semibold text-foreground hover:underline">
                              {product.title}
                            </h3>
                          </Link>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Referred by{' '}
                            <span className="font-semibold text-foreground">
                              {refEvent.senderDisplayName}
                            </span>{' '}
                            (<span className="font-sans">@{refEvent.senderHandle}</span>)
                          </p>

                          {refEvent.messageModerationStatus === 'REDACTED' ? (
                            <p className="mt-3 text-xs italic text-muted-foreground bg-muted/50 p-2.5 rounded-xl border border-border">
                              [Referral message removed by Trust &amp; Safety]
                            </p>
                          ) : refEvent.note?.trim() ? (
                            <p className="mt-3 text-sm text-foreground/90 bg-muted/60 p-3 rounded-xl border border-border">
                              &ldquo;{refEvent.note}&rdquo;
                            </p>
                          ) : null}

                          {disclosureText && (
                            <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                              <span>{disclosureText}</span>
                            </div>
                          )}
                        </div>

                        <div className="pt-3 border-t border-border space-y-3">
                          <Link href={productRefHref} className="flex items-baseline justify-between">
                            <span className="font-numeric text-lg font-bold text-foreground tabular-nums">
                              {formatWholeNaira(product.priceKobo)}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              Seller: {product.sellerName}
                            </span>
                          </Link>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={buyDisabled}
                              onClick={() => {
                                void fetch('/api/nairascout', {
                                  method: 'POST',
                                  headers: {
                                    'Content-Type': 'application/json',
                                    'X-Requested-With': 'NairaScout',
                                  },
                                  body: JSON.stringify({
                                    action: 'mark_referral_opened',
                                    referralEventId: refEvent.id,
                                  }),
                                }).catch(() => undefined);
                                onStartReferralCheckout(product, refEvent);
                              }}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-bold uppercase tracking-wider bg-[#000000] text-[#FFFFFF] rounded-lg hover:bg-[#1A1A1A] dark:bg-[#FFFFFF] dark:text-[#000000] dark:hover:bg-[#E5E5E5] disabled:opacity-45 transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                              {isStorePaused
                                ? 'Store Paused'
                                : isOutOfStock || isListingBlocked
                                  ? 'Unavailable'
                                  : 'Buy via Card'}
                            </button>

                            {shareOnDisabled ? (
                              <button
                                type="button"
                                onClick={() => onOpenReferModal(product)}
                                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-[#FFFFFF] bg-[#2E5339] border border-transparent rounded-lg hover:bg-[#23412C] dark:bg-[#3A6B49] dark:hover:bg-[#305A3D] transition-colors whitespace-nowrap cursor-pointer"
                              >
                                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                                Share New
                              </button>
                            ) : (
                              <Link
                                href={`/refer-to/${encodeURIComponent(product.id)}?upstreamRef=${encodeURIComponent(refEvent.id)}`}
                                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-[#FFFFFF] bg-[#2E5339] border border-transparent rounded-lg hover:bg-[#23412C] dark:bg-[#3A6B49] dark:hover:bg-[#305A3D] transition-colors whitespace-nowrap"
                              >
                                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                                Share On
                              </Link>
                            )}
                          </div>

                          {snapshot.authenticated && (
                            <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleToggleArchive(refEvent)}
                                className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground font-medium cursor-pointer disabled:opacity-50"
                              >
                                {refEvent.archivedAt ? (
                                  <ArchiveRestore className="w-3.5 h-3.5" aria-hidden="true" />
                                ) : (
                                  <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                                )}
                                {refEvent.archivedAt ? 'Restore to Inbox' : 'Archive'}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setReportTarget(refEvent);
                                  setReportCategory('SPAM_REFERRAL');
                                  setReportDescription('');
                                }}
                                className="inline-flex items-center gap-1 text-muted-foreground hover:text-destructive font-medium cursor-pointer"
                              >
                                <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                                Report
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {snapshot.authenticated && totalInboxCount > 20 && (
                <div className="flex items-center justify-between gap-3 pt-2 text-xs">
                  <span className="font-numeric text-muted-foreground tabular-nums">
                    Page {inboxPage} of {totalInboxPages} ({totalInboxCount} referrals)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={inboxPage <= 1}
                      onClick={() => setInboxPage((p) => Math.max(1, p - 1))}
                      className="px-3 py-1.5 rounded-lg border border-border bg-card text-foreground font-semibold disabled:opacity-45 cursor-pointer"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={!inboxQuery.data?.hasMore}
                      onClick={() => setInboxPage((p) => p + 1)}
                      className="px-3 py-1.5 rounded-lg border border-border bg-card text-foreground font-semibold disabled:opacity-45 cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Sent & Analytics */}
      {showSent && (
        <section className="space-y-5">
          {viewMode === 'all' && (
            <h2 className="font-sans text-lg md:text-xl font-bold text-foreground">
              Sent
            </h2>
          )}

          {!snapshot.authenticated ? (
            <div className="bg-card border border-border rounded-2xl p-10 text-center space-y-3">
              <Send className="w-7 h-7 text-muted-foreground mx-auto" aria-hidden="true" />
              <p className="font-sans text-base font-semibold text-foreground">
                Sign in to view your sent referral cards &amp; performance analytics
              </p>
              <Link
                href="/auth/login"
                className="inline-block px-4 py-2 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90"
              >
                Sign In
              </Link>
            </div>
          ) : (
            <>
              {viewMode === 'sent' && (
                <div className="flex items-center gap-1.5 p-1 bg-[#F7F5F0] dark:bg-[#222925] border border-border rounded-xl w-max text-xs">
                  <button
                    type="button"
                    onClick={() => setSentSubTab('history')}
                    className={`px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer border ${
                      sentSubTab === 'history'
                        ? 'bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] font-semibold shadow-sm'
                        : 'bg-card text-foreground border-border font-medium hover:opacity-90'
                    }`}
                  >
                    Sent History ({snapshot.sentReferrals.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSentSubTab('analytics')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer border ${
                      sentSubTab === 'analytics'
                        ? 'bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] font-semibold shadow-sm'
                        : 'bg-card text-foreground border-border font-medium hover:opacity-90'
                    }`}
                  >
                    <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                    Performance Analytics
                  </button>
                </div>
              )}

              {/* NS-PRD12-015 (12.20): Africa/Lagos Referral Analytics Dashboard */}
              {(viewMode !== 'sent' || sentSubTab === 'analytics') && (
              <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <BarChart3
                      className="w-4 h-4 text-[#2E5339] dark:text-[#6E9470]"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="font-sans text-sm font-bold text-foreground">
                        Referral Performance Analytics
                      </h3>
                      <p className="text-[11px] text-muted-foreground">
                        {analytics
                          ? `${analytics.startDateLagos} to ${analytics.endDateLagos} (${analytics.timezone}) · Updated ${analytics.lastUpdatedAt.slice(11, 16)} UTC`
                          : 'Africa/Lagos boundaries · 5-minute cached summary'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => analyticsQuery.refetch()}
                    disabled={analyticsQuery.isFetching}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground self-start sm:self-auto cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${analyticsQuery.isFetching ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    Refresh
                  </button>
                </div>

                <div className="overflow-x-auto scrollbar-none pb-0.5">
                  <div className="flex items-center gap-2 w-max">
                    {ANALYTICS_PERIOD_PILLS.map((pill) => {
                      const active = analyticsPeriod === pill.id;
                      return (
                        <button
                          key={pill.id}
                          type="button"
                          onClick={() => setAnalyticsPeriod(pill.id)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-[#2E5339] text-white dark:bg-[#3A6B49]'
                              : 'bg-background text-foreground border border-border hover:bg-muted'
                          }`}
                        >
                          {pill.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {analyticsPeriod === 'custom' && (
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <label className="flex items-center gap-2">
                      <span className="text-muted-foreground font-medium">From</span>
                      <input
                        type="date"
                        value={customStart}
                        onChange={(e) => setCustomStart(e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg border border-input bg-background text-foreground font-numeric"
                      />
                    </label>
                    <label className="flex items-center gap-2">
                      <span className="text-muted-foreground font-medium">To</span>
                      <input
                        type="date"
                        value={customEnd}
                        onChange={(e) => setCustomEnd(e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg border border-input bg-background text-foreground font-numeric"
                      />
                    </label>
                  </div>
                )}

                {analytics && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    <div className="rounded-xl border border-border bg-muted/40 p-3 space-y-1">
                      <p className="text-[11px] text-muted-foreground font-medium">Total Shares</p>
                      <p className="font-numeric text-lg font-bold text-foreground tabular-nums">
                        {analytics.totalEventsCreated}
                      </p>
                      <p className="font-numeric text-[10px] text-muted-foreground tabular-nums">
                        {analytics.inAppEventsCreated} In-App · {analytics.externalLinksCreated} Ext
                      </p>
                    </div>

                    <div className="rounded-xl border border-border bg-muted/40 p-3 space-y-1">
                      <p className="text-[11px] text-muted-foreground font-medium">Views &amp; Open</p>
                      <p className="font-numeric text-lg font-bold text-foreground tabular-nums">
                        {analytics.viewedEvents} ({analytics.referralOpenRatePct}%)
                      </p>
                      <p className="font-numeric text-[10px] text-muted-foreground tabular-nums">
                        {analytics.distinctRecipientsReached} recipients reached
                      </p>
                    </div>

                    <div className="rounded-xl border border-border bg-muted/40 p-3 space-y-1">
                      <p className="text-[11px] text-muted-foreground font-medium">Deliveries</p>
                      <p className="font-numeric text-lg font-bold text-foreground tabular-nums">
                        {analytics.successfulDeliveries}
                      </p>
                      <p className="font-numeric text-[10px] text-muted-foreground tabular-nums">
                        {analytics.failedDeliveries} failed · {analytics.workingWithCount} products
                      </p>
                    </div>

                    <div className="rounded-xl border border-border bg-muted/40 p-3 space-y-1">
                      <p className="text-[11px] text-muted-foreground font-medium">Conversions</p>
                      <p className="font-numeric text-lg font-bold text-foreground tabular-nums">
                        {analytics.referralGeneratedPurchases} ({analytics.referralConversionRatePct}%)
                      </p>
                      <p className="font-numeric text-[10px] text-muted-foreground tabular-nums">
                        {analytics.totalSoldUnits} units sold
                      </p>
                    </div>

                    <div className="rounded-xl border border-border bg-muted/40 p-3 space-y-1">
                      <p className="text-[11px] text-muted-foreground font-medium">Attributed Sales</p>
                      <p className="font-numeric text-base font-bold text-foreground tabular-nums">
                        {formatWholeNaira(analytics.netEligibleMerchandiseSalesKobo)}
                      </p>
                      <p className="font-numeric text-[10px] text-muted-foreground tabular-nums">
                        {analytics.refundedPurchasesCount} refunded order(s)
                      </p>
                    </div>

                    <div className="rounded-xl border border-border bg-muted/40 p-3 space-y-1">
                      <p className="text-[11px] text-muted-foreground font-medium">Commissions</p>
                      <p className="font-numeric text-base font-bold text-[#2E5339] dark:text-[#6E9470] tabular-nums">
                        {formatWholeNaira(analytics.confirmedCommissionKobo)}
                      </p>
                      <p className="font-numeric text-[10px] text-muted-foreground tabular-nums">
                        Pending: {formatWholeNaira(analytics.pendingCommissionKobo)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
              )}

              {(viewMode !== 'sent' || sentSubTab === 'history') && (
              <div className="bg-card border border-border rounded-2xl overflow-x-auto">
                {filteredSent.length === 0 ? (
                  <div className="p-8 text-center text-sm text-muted-foreground">
                    {snapshot.sentReferrals.length > 0 && normalizedQuery
                      ? 'No matching sent referrals found.'
                      : 'You have not sent any product referral cards yet.'}
                  </div>
                ) : (
                  <table className="w-full min-w-[820px] text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-border text-xs text-muted-foreground">
                        <th className="py-3 px-4 font-medium">Event ID</th>
                        <th className="py-3 px-4 font-medium">Product</th>
                        <th className="py-3 px-4 font-medium">Channel</th>
                        <th className="py-3 px-4 font-medium">Recipient</th>
                        <th className="py-3 px-4 font-medium">Delivery / Views</th>
                        <th className="py-3 px-4 font-medium">Sent / Expires</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                        <th className="py-3 px-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredSent.map((ev) => {
                        const prod =
                          snapshot.products.find((p) => p.id === ev.productListingId) ??
                          snapshot.sellerListings.find((p) => p.id === ev.productListingId);
                        const isExternal = ev.channel === 'EXTERNAL_LINK';
                        const lifecycle = ev.lifecycleStatus ?? 'ACTIVE';
                        const canWithdraw =
                          lifecycle === 'ACTIVE' && ev.status !== 'expired';
                        return (
                          <tr key={ev.id} className="hover:bg-muted/40">
                            <td className="py-3 px-4 font-numeric text-xs font-semibold text-foreground">
                              {ev.id.slice(0, 8)}…
                            </td>
                            <td className="py-3 px-4 font-medium text-foreground max-w-[180px] truncate">
                              <Link
                                href={`/products/${encodeURIComponent(ev.productListingId)}`}
                                className="hover:underline"
                              >
                                {prod?.title || ev.productListingId}
                              </Link>
                            </td>
                            <td className="py-3 px-4 text-xs text-foreground">
                              {isExternal ? 'External Link' : 'In-App'}
                            </td>
                            <td className="py-3 px-4 text-xs text-muted-foreground">
                              {isExternal ? (
                                <span className="font-numeric">
                                  {ev.recipientClaimCount ?? 0} claimed
                                </span>
                              ) : (
                                <>
                                  {ev.recipientDisplayName} (
                                  <span className="font-sans">@{ev.recipientHandle}</span>)
                                </>
                              )}
                            </td>
                            <td className="py-3 px-4 font-numeric text-xs text-muted-foreground tabular-nums">
                              {ev.deliveryStatus || 'DELIVERED'} · {ev.viewCount ?? 0} views
                            </td>
                            <td className="py-3 px-4 font-numeric text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                              {ev.createdAt.slice(0, 10)} → {ev.expiresAt.slice(0, 10)}
                            </td>
                            <td className="py-3 px-4 text-xs">
                              <span className="font-semibold text-foreground block">
                                {lifecycle}
                              </span>
                              <span className="text-[10px] text-muted-foreground">
                                {ev.attributionStatus || ev.status}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                              <button
                                type="button"
                                onClick={() => handleCopySentLink(ev)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-background hover:bg-muted text-xs font-medium text-foreground cursor-pointer"
                              >
                                {copiedSentId === ev.id ? (
                                  <Check className="w-3 h-3" aria-hidden="true" />
                                ) : (
                                  <Copy className="w-3 h-3" aria-hidden="true" />
                                )}
                                {copiedSentId === ev.id ? 'Copied' : 'Copy'}
                              </button>
                              {canWithdraw && (
                                <button
                                  type="button"
                                  disabled={actionBusyId === ev.id}
                                  onClick={() => setWithdrawTarget(ev)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-destructive/40 text-destructive hover:bg-destructive/10 text-xs font-semibold cursor-pointer disabled:opacity-50"
                                >
                                  <XCircle className="w-3 h-3" aria-hidden="true" />
                                  Withdraw
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
              )}
            </>
          )}
        </section>
      )}

      {/* Withdraw Confirmation Modal (12.16 & 12.21.6) */}
      {withdrawTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Referral Withdrawal"
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setWithdrawTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-card text-card-foreground border border-border p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-sans text-base font-bold text-foreground">
              Withdraw Product Referral?
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Withdrawing referral <span className="font-numeric font-semibold">{withdrawTarget.id.slice(0, 8)}…</span>{' '}
              immediately stops future referral attribution and link conversions. Existing
              7-day protected checkouts and confirmed commission entries remain unaffected.
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setWithdrawTarget(null)}
                className="px-4 py-2 rounded-xl border border-border bg-background text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
              >
                Keep Active
              </button>
              <button
                type="button"
                disabled={actionBusyId === withdrawTarget.id}
                onClick={handleConfirmWithdraw}
                className="px-4 py-2 rounded-xl bg-destructive text-destructive-foreground text-xs font-bold hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {actionBusyId === withdrawTarget.id ? 'Withdrawing...' : 'Confirm Withdraw'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Referral Abuse Modal */}
      {reportTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Report Referral"
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setReportTarget(null)}
        >
          <form
            onSubmit={handleSubmitAbuseReport}
            className="w-full max-w-md rounded-2xl bg-card text-card-foreground border border-border p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-sans text-base font-bold text-foreground">
                Report Product Referral
              </h3>
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                aria-label="Close report dialog"
                className="p-1 rounded-lg text-muted-foreground hover:bg-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              Reporting referral from @{reportTarget.senderHandle} for Trust &amp; Safety review.
            </p>
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-foreground">
                Category
              </label>
              <select
                value={reportCategory}
                onChange={(e) => setReportCategory(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-input bg-background text-foreground"
              >
                <option value="SPAM_REFERRAL">Unsolicited / Spam Referral</option>
                <option value="MISLEADING_CLAIMS">Misleading Product Claims</option>
                <option value="HARASSMENT">Harassment or Offensive Note</option>
                <option value="PROHIBITED_CONTENT">Prohibited Links or Scam Pattern</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-foreground">
                Details
              </label>
              <textarea
                rows={3}
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                placeholder="Explain what happened..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="px-4 py-2 rounded-xl border border-border bg-background text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionBusyId === reportTarget.id}
                className="px-4 py-2 rounded-xl bg-destructive text-destructive-foreground text-xs font-bold hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {actionBusyId === reportTarget.id ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
