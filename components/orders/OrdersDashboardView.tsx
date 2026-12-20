'use client';

// NS-PRD10-011..015: Buyer Order Dashboard (20-order cursor pagination, filters, strict Buyer redaction)
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  LifeBuoy,
  Package,
  ReceiptText,
  Search,
  ShoppingCart,
  SlidersHorizontal,
} from '@/components/icons';
import {
  getBuyerOrderStatusDisplay,
} from '@/lib/buyer-commerce';
import { formatKoboToNaira } from '@/lib/commission-engine';
import type {
  MarketplaceOrder,
  NairaScoutSnapshot,
  PaginatedBuyerOrdersResult,
} from '@/lib/nairascout-store';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { AppShell } from '@/components/layout/AppShell';

interface OrdersDashboardViewProps {
  initialSnapshot: NairaScoutSnapshot;
  initialOrdersResult: PaginatedBuyerOrdersResult;
}

const STATUS_BADGE_STYLES: Record<string, string> = {
  info: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30',
  warning: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
  success: 'bg-[#F2F6F2] text-[#2E5339] dark:bg-[#1F2E24] dark:text-[#6E9470] border-[#5C7C5D]/40',
  danger: 'bg-destructive/10 text-destructive border-destructive/30',
  neutral: 'bg-muted text-muted-foreground border-border',
};

function formatRemainingWindow(dueIso: string | null | undefined, nowMs: number): string | null {
  if (!dueIso || nowMs <= 0) return null;
  const diffMs = new Date(dueIso).getTime() - nowMs;
  if (Number.isNaN(diffMs)) return null;
  if (diffMs <= 0) return '72h window due (pending auto-completion)';
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const mins = Math.max(1, Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60)));
  return hours >= 1 ? `${hours}h ${mins}m left to confirm` : `${mins}m left to confirm`;
}

export default function OrdersDashboardView({
  initialSnapshot,
  initialOrdersResult,
}: OrdersDashboardViewProps) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<NairaScoutSnapshot>(initialSnapshot);
  const [orders, setOrders] = useState<MarketplaceOrder[]>(initialOrdersResult.orders);
  const [summary, setSummary] = useState(initialOrdersResult.summary);
  const [nextCursor, setNextCursor] = useState<string | null>(initialOrdersResult.nextCursor);
  const [hasMore, setHasMore] = useState<boolean>(initialOrdersResult.hasMore);

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [attributionFilter, setAttributionFilter] = useState<string>('ALL');
  const [queryText, setQueryText] = useState<string>('');
  const [sellerFilter, setSellerFilter] = useState<string>('');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');

  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [headerSearch, setHeaderSearch] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [nowMs, setNowMs] = useState<number>(0);

  const activeAdvancedFilterCount = [
    queryText.trim(),
    sellerFilter.trim(),
    fromDate,
    toDate,
    attributionFilter !== 'ALL' ? attributionFilter : '',
  ].filter(Boolean).length;

  useEffect(() => {
    const timer = setTimeout(() => setNowMs(Date.now()), 0);
    return () => clearTimeout(timer);
  }, []);

  const isSuspended = snapshot.activeScout?.accountStatus === 'SUSPENDED';

  const handleLogout = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase?.auth.signOut();
    router.push('/');
    router.refresh();
  };

  const fetchOrders = async (options?: { cursor?: string | null; append?: boolean; statusOverride?: string; attributionOverride?: string }) => {
    const isAppend = Boolean(options?.append && options?.cursor);
    if (isAppend) setLoadingMore(true);
    else setLoading(true);
    setFeedback(null);

    try {
      const params = new URLSearchParams();
      params.set('limit', '20');
      const st = options?.statusOverride ?? statusFilter;
      const attr = options?.attributionOverride ?? attributionFilter;
      if (st && st !== 'ALL') params.set('status', st);
      if (attr && attr !== 'ALL') params.set('attribution', attr);
      if (queryText.trim()) params.set('search', queryText.trim());
      if (sellerFilter.trim()) params.set('seller', sellerFilter.trim());
      if (fromDate) params.set('from', fromDate);
      if (toDate) params.set('to', toDate);
      if (isAppend && options?.cursor) params.set('cursor', options.cursor);

      const res = await fetch(`/api/orders?${params.toString()}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Could not load orders.' });
        return;
      }

      const incoming: MarketplaceOrder[] = Array.isArray(data.orders) ? data.orders : [];
      setOrders((prev) => (isAppend ? [...prev, ...incoming] : incoming));
      if (data.summary) setSummary(data.summary);
      setNextCursor(data.nextCursor ?? null);
      setHasMore(Boolean(data.hasMore));
    } catch {
      setFeedback({ type: 'err', text: 'Network error while loading your orders.' });
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleConfirmReceipt = async (orderId: string) => {
    setBusyOrderId(orderId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({ action: 'confirm_receipt' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Could not confirm receipt.' });
        return;
      }
      if (data.snapshot) setSnapshot(data.snapshot);
      setFeedback({
        type: 'ok',
        text: `Receipt confirmed for order ${orderId}. Order marked Completed.`,
      });
      await fetchOrders();
    } catch {
      setFeedback({ type: 'err', text: 'Network error while confirming receipt.' });
    } finally {
      setBusyOrderId(null);
    }
  };

  return (
    <AppShell
      inboxCount={snapshot.referralsInbox.filter((r) => r.status === 'active').length}
      cartCount={snapshot.cartCount ?? 0}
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
      searchQuery={headerSearch}
      selectedLocation="All"
      onSearchChange={setHeaderSearch}
      onSearchSubmit={() => {
        if (headerSearch.trim()) {
          router.push(`/?q=${encodeURIComponent(headerSearch.trim())}`);
        }
      }}
      onOpenLocationPicker={() => router.push('/')}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="space-y-1">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Back to Marketplace
            </Link>
            <h1 className="font-sans text-xl md:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <ReceiptText className="w-5 h-5 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />
              My Orders ({summary.allCount})
            </h1>
            <p className="text-xs text-muted-foreground">
              Track purchases, delivery addresses, 72-hour receipt confirmation, and order support.
            </p>
          </div>
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted transition-colors"
          >
            <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
            Shopping Cart ({snapshot.cartCount ?? 0})
          </Link>
        </div>

        {isSuspended && (
          <div className="p-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 text-xs text-amber-900 dark:text-amber-200 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              Account Suspended — Existing Order Tracking Active
            </p>
            <p>
              New purchases and cart modifications are paused, but you retain full access to track
              orders, confirm delivery receipt, open disputes, and raise order-linked{' '}
              <Link href="/support" className="underline font-semibold">
                Support cases
              </Link>
              .
            </p>
          </div>
        )}

        {feedback && (
          <div
            role="status"
            className={`p-3.5 rounded-xl border text-xs font-medium ${
              feedback.type === 'ok'
                ? 'bg-[#F2F6F2] dark:bg-[#1F2E24] border-[#5C7C5D]/40 text-foreground'
                : 'bg-destructive/10 border-destructive/30 text-destructive'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Status Filter Pills + Collapsible Search & Filters Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="-mx-1 px-1 overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <div className="flex items-center gap-2 w-max text-xs">
              {[
                { id: 'ALL', label: `All (${summary.allCount})` },
                { id: 'IN_PROGRESS', label: `In Progress (${summary.inProgressCount})` },
                { id: 'Delivered', label: `Confirm Receipt (${summary.awaitingConfirmationCount})` },
                { id: 'Completed', label: `Completed (${summary.completedCount})` },
                { id: 'ISSUES', label: `Disputes & Refunds (${summary.disputedOrRefundedCount})` },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => {
                    setStatusFilter(pill.id);
                    void fetchOrders({ statusOverride: pill.id });
                  }}
                  className={`px-3.5 py-2 rounded-full border whitespace-nowrap cursor-pointer transition-colors ${
                    statusFilter === pill.id
                      ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] font-semibold'
                      : 'bg-card text-foreground border-border font-medium hover:bg-muted'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold shrink-0 cursor-pointer transition-colors self-start sm:self-auto ${
              filtersOpen || activeAdvancedFilterCount > 0
                ? 'bg-[#F2F6F2] dark:bg-[#1F2E24] border-[#5C7C5D]/50 text-[#2E5339] dark:text-[#6E9470]'
                : 'bg-card border-border text-foreground hover:bg-muted'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Search &amp; Filters</span>
            {activeAdvancedFilterCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#2E5339] dark:bg-[#3A6B49] text-white font-numeric text-[10px] tabular-nums">
                {activeAdvancedFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Collapsible Search & Filters Bar */}
        {filtersOpen && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void fetchOrders();
          }}
          className="bg-card border border-border rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs"
        >
          <div className="relative lg:col-span-2">
            <Search
              className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Search order ID, group ID, product, or seller..."
              className="w-full pl-9 pr-3 py-2 bg-background border border-input rounded-xl text-foreground"
            />
          </div>

          <select
            aria-label="Order Attribution Filter"
            value={attributionFilter}
            onChange={(e) => {
              setAttributionFilter(e.target.value);
              void fetchOrders({ attributionOverride: e.target.value });
            }}
            className="px-3.5 py-2 bg-background border border-input rounded-xl text-foreground"
          >
            <option value="ALL">All Purchase Origins</option>
            <option value="referral_card">Purchase via Referral</option>
            <option value="direct">Direct Marketplace</option>
          </select>

          <input
            type="text"
            value={sellerFilter}
            onChange={(e) => setSellerFilter(e.target.value)}
            placeholder="Filter by Seller..."
            aria-label="Filter by Seller"
            className="px-3 py-2 bg-background border border-input rounded-xl text-foreground"
          />

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] font-semibold cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Filtering...' : 'Apply Filters'}
            </button>
            {(queryText || sellerFilter || fromDate || toDate || statusFilter !== 'ALL' || attributionFilter !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setQueryText('');
                  setSellerFilter('');
                  setFromDate('');
                  setToDate('');
                  setStatusFilter('ALL');
                  setAttributionFilter('ALL');
                  void fetchOrders({ statusOverride: 'ALL', attributionOverride: 'ALL' });
                }}
                className="px-3 py-2 rounded-xl border border-border bg-background text-foreground font-medium cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          <div className="sm:col-span-2 lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-border/60">
            <label className="flex items-center gap-2 text-[11px] text-muted-foreground">
              <span className="shrink-0 font-medium">From Date:</span>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="orders-date-input flex-1 min-h-[34px] py-1.5 bg-background border border-input rounded-xl text-foreground"
              />
            </label>
            <label className="flex items-center gap-2 text-[11px] text-muted-foreground">
              <span className="shrink-0 font-medium">To Date:</span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="orders-date-input flex-1 min-h-[34px] py-1.5 bg-background border border-input rounded-xl text-foreground"
              />
            </label>
          </div>
        </form>
        )}

        {/* Order Cards */}
        {orders.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-10 text-center space-y-3">
            <Package className="w-8 h-8 text-muted-foreground mx-auto" aria-hidden="true" />
            <h2 className="font-sans text-base font-bold text-foreground">No Matching Orders</h2>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              You do not have any orders matching the selected filters yet. Browse the marketplace
              to shop directly or from referral cards in your Inbox.
            </p>
            <Link
              href="/"
              className="inline-flex px-4 py-2 rounded-xl text-xs font-semibold bg-[#2E5339] text-white dark:bg-[#3A6B49]"
            >
              Browse Marketplace
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const statusMeta = getBuyerOrderStatusDisplay(
                order.fulfilmentStatus,
                order.buyerConfirmedAt
              );
              const badgeStyle =
                STATUS_BADGE_STYLES[statusMeta.tone] ?? STATUS_BADGE_STYLES.neutral;
              const windowText =
                order.fulfilmentStatus === 'Delivered' && !order.buyerConfirmedAt
                  ? formatRemainingWindow(order.buyerConfirmationDueAt, nowMs)
                  : null;
              const canConfirmReceipt =
                order.fulfilmentStatus === 'Dispatched' ||
                (order.fulfilmentStatus === 'Delivered' && !order.buyerConfirmedAt);

              return (
                <article
                  key={order.id}
                  className="bg-card border border-border rounded-2xl p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="font-numeric font-bold text-foreground">
                          {order.id}
                        </span>
                        {order.orderGroupId && (
                          <span className="px-2 py-0.5 rounded-md bg-[#F7F5F0] dark:bg-[#222925] border border-border font-numeric text-muted-foreground">
                            Group: {order.orderGroupId}
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-md font-semibold border ${
                            order.attributionType === 'referral_card'
                              ? 'bg-[#F2F6F2] text-[#2E5339] border-[#5C7C5D]/40 dark:bg-[#1F2E24] dark:text-[#6E9470]'
                              : 'bg-muted text-muted-foreground border-border'
                          }`}
                        >
                          {order.attributionType === 'referral_card'
                            ? 'Purchase via Referral'
                            : 'Direct Marketplace'}
                        </span>
                      </div>

                      <h2 className="font-sans text-base font-bold text-foreground">
                        <Link
                          href={`/orders/${encodeURIComponent(order.id)}`}
                          className="hover:underline"
                        >
                          {order.productTitle} (×{order.quantity})
                        </Link>
                      </h2>

                      <p className="text-xs text-muted-foreground">
                        Seller: <span className="font-medium text-foreground">{order.sellerName}</span> ·{' '}
                        {order.deliveryMethod === 'PICKUP' ? 'Store Pickup' : 'Delivery'} · Placed{' '}
                        <span className="tabular-nums">{order.createdAt.slice(0, 10)}</span>
                      </p>
                    </div>

                    <div className="flex flex-col sm:items-end gap-1.5">
                      <span
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${badgeStyle}`}
                      >
                        {statusMeta.label}
                      </span>
                      <p className="font-numeric text-sm font-bold text-foreground tabular-nums">
                        {formatKoboToNaira(order.totalChargedKobo)}
                      </p>
                    </div>
                  </div>

                  {windowText && (
                    <div className="flex items-center gap-1.5 text-xs text-amber-800 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2">
                      <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="tabular-nums">{windowText}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <Link
                        href={`/orders/${encodeURIComponent(order.id)}`}
                        className="px-3.5 py-1.5 rounded-xl border border-border bg-background hover:bg-muted font-semibold text-foreground"
                      >
                        View Details
                      </Link>
                      <Link
                        href={`/support?orderId=${encodeURIComponent(order.id)}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-muted font-medium text-muted-foreground hover:text-foreground"
                      >
                        <LifeBuoy className="w-3.5 h-3.5" aria-hidden="true" />
                        Need Help
                      </Link>
                    </div>

                    {canConfirmReceipt && (
                      <button
                        type="button"
                        disabled={busyOrderId === order.id}
                        onClick={() => handleConfirmReceipt(order.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold bg-[#2E5339] text-white dark:bg-[#3A6B49] hover:opacity-90 cursor-pointer disabled:opacity-60"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        {busyOrderId === order.id ? 'Confirming...' : 'Confirm Receipt'}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {hasMore && nextCursor && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              disabled={loadingMore}
              onClick={() => void fetchOrders({ cursor: nextCursor, append: true })}
              className="px-5 py-2.5 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground cursor-pointer disabled:opacity-60"
            >
              {loadingMore ? 'Loading more orders...' : 'Load More Orders'}
            </button>
          </div>
        )}
      </div>
    </AppShell>
  );
}
