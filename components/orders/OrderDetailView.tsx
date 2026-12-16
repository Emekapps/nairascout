'use client';

// NS-PRD10-012..017: Buyer Order Detail View, Receipt Confirmation, Disputes & Address Change Requests
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  LifeBuoy,
  MapPin,
  Package,
  ShieldCheck,
  Store,
  Truck,
} from '@/components/icons';
import {
  getBuyerOrderStatusDisplay,
  isStateCoveredBySeller,
  normalizeNigerianPhone,
  type DeliveryAddressInput,
} from '@/lib/buyer-commerce';
import { formatKoboToNaira } from '@/lib/commission-engine';
import { NIGERIAN_STATES_SEED } from '@/lib/constants/nigeria-and-categories';
import {
  RETURN_POLICY_TEMPLATES,
  WARRANTY_TEMPLATES,
} from '@/lib/listing-governance';
import type {
  BuyerAddressDTO,
  BuyerOrderDetailDTO,
  NairaScoutSnapshot,
} from '@/lib/nairascout-store';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import ProductImage from '@/components/ProductImage';

interface OrderDetailViewProps {
  initialSnapshot: NairaScoutSnapshot;
  initialDetail: BuyerOrderDetailDTO;
  initialAddresses: BuyerAddressDTO[];
}

const TONE_CLASSES: Record<string, string> = {
  info: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30',
  warning: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
  success: 'bg-[#F2F6F2] text-[#2E5339] dark:bg-[#1F2E24] dark:text-[#6E9470] border-[#5C7C5D]/40',
  danger: 'bg-destructive/10 text-destructive border-destructive/30',
  neutral: 'bg-muted text-muted-foreground border-border',
};

export default function OrderDetailView({
  initialSnapshot,
  initialDetail,
  initialAddresses,
}: OrderDetailViewProps) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<NairaScoutSnapshot>(initialSnapshot);
  const [detail, setDetail] = useState<BuyerOrderDetailDTO>(initialDetail);
  const [addresses] = useState<BuyerAddressDTO[]>(initialAddresses);
  const [headerSearch, setHeaderSearch] = useState('');

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [nowMs, setNowMs] = useState<number>(0);

  // Post-order address change request state
  const [addrFormOpen, setAddrFormOpen] = useState(false);
  const [useSavedAddr, setUseSavedAddr] = useState(addresses.length > 0);
  const [selectedAddressId, setSelectedAddressId] = useState(
    addresses.find((a) => a.isDefault)?.id || addresses[0]?.id || ''
  );
  const [inlineRecipient, setInlineRecipient] = useState('');
  const [inlinePhone, setInlinePhone] = useState('');
  const [inlineLine1, setInlineLine1] = useState('');
  const [inlineLine2, setInlineLine2] = useState('');
  const [inlineCity, setInlineCity] = useState('');
  const [inlineState, setInlineState] = useState('Lagos');
  const [inlineLga, setInlineLga] = useState('');
  const [inlineLandmark, setInlineLandmark] = useState('');
  const [changeReason, setChangeReason] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setNowMs(Date.now()), 0);
    return () => clearTimeout(timer);
  }, []);

  const order = detail.order;
  const statesList = useMemo(
    () =>
      snapshot.states && snapshot.states.length > 0 ? snapshot.states : NIGERIAN_STATES_SEED,
    [snapshot.states]
  );

  const lgaOptions = useMemo(() => {
    const selected = statesList.find(
      (s) => s.name.toLowerCase() === inlineState.toLowerCase()
    );
    if (!selected) return [];
    return (snapshot.lgas ?? []).filter(
      (l) =>
        l.stateCode === selected.code ||
        l.stateName.toLowerCase() === selected.name.toLowerCase()
    );
  }, [statesList, snapshot.lgas, inlineState]);

  const statusMeta = getBuyerOrderStatusDisplay(order.fulfilmentStatus, order.buyerConfirmedAt);
  const statusClass = TONE_CLASSES[statusMeta.tone] ?? TONE_CLASSES.neutral;

  const canConfirmReceipt =
    order.fulfilmentStatus === 'Dispatched' ||
    (order.fulfilmentStatus === 'Delivered' && !order.buyerConfirmedAt);
  const canOpenDispute =
    order.fulfilmentStatus === 'Paid' ||
    order.fulfilmentStatus === 'Processing' ||
    order.fulfilmentStatus === 'Dispatched' ||
    (order.fulfilmentStatus === 'Delivered' && !order.buyerConfirmedAt);
  const canRequestAddressChange =
    order.deliveryMethod !== 'PICKUP' &&
    (order.fulfilmentStatus === 'Paid' || order.fulfilmentStatus === 'Processing') &&
    !order.pendingAddressChangeRequest;

  const countdownLabel = useMemo(() => {
    if (
      order.fulfilmentStatus !== 'Delivered' ||
      order.buyerConfirmedAt ||
      !order.buyerConfirmationDueAt ||
      nowMs <= 0
    ) {
      return null;
    }
    const diffMs = new Date(order.buyerConfirmationDueAt).getTime() - nowMs;
    if (Number.isNaN(diffMs)) return null;
    if (diffMs <= 0) {
      return '72-hour confirmation window has elapsed and is pending automatic completion.';
    }
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const mins = Math.max(1, Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60)));
    return `${hours}h ${mins}m remaining in your 72-hour receipt confirmation window.`;
  }, [order.fulfilmentStatus, order.buyerConfirmedAt, order.buyerConfirmationDueAt, nowMs]);

  const handleLogout = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase?.auth.signOut();
    router.push('/');
    router.refresh();
  };

  const handleOrderAction = async (action: 'confirm_receipt' | 'open_dispute') => {
    setBusyAction(action);
    setFeedback(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(order.id)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Could not update order.' });
        return;
      }
      if (data.detail) setDetail(data.detail);
      if (data.snapshot) setSnapshot(data.snapshot);
      setFeedback({
        type: 'ok',
        text:
          action === 'confirm_receipt'
            ? 'Receipt confirmed. Order is now Completed.'
            : 'Dispute opened. Pending release balances are held pending review.',
      });
    } catch {
      setFeedback({ type: 'err', text: 'Network error while updating order.' });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSubmitAddressChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (changeReason.trim().length < 5) {
      setFeedback({
        type: 'err',
        text: 'Please provide a brief reason for the delivery address change (at least 5 characters).',
      });
      return;
    }

    let addressId: string | null = null;
    let inlineAddress: DeliveryAddressInput | null = null;
    let targetState = '';

    if (useSavedAddr && selectedAddressId) {
      const chosen = addresses.find((a) => a.id === selectedAddressId);
      if (!chosen) {
        setFeedback({ type: 'err', text: 'Select a saved delivery address.' });
        return;
      }
      addressId = chosen.id;
      targetState = chosen.state;
    } else {
      const phoneCheck = normalizeNigerianPhone(inlinePhone);
      if (inlineRecipient.trim().length < 2) {
        setFeedback({ type: 'err', text: 'Recipient full name is required.' });
        return;
      }
      if (!phoneCheck.valid) {
        setFeedback({ type: 'err', text: phoneCheck.error || 'Invalid Nigerian phone number.' });
        return;
      }
      if (
        inlineLine1.trim().length < 5 ||
        !inlineCity.trim() ||
        !inlineState.trim() ||
        !inlineLga.trim()
      ) {
        setFeedback({
          type: 'err',
          text: 'Complete street address, city, State, and LGA.',
        });
        return;
      }
      inlineAddress = {
        label: 'Updated Order Address',
        recipientName: inlineRecipient.trim(),
        phone: phoneCheck.normalized,
        addressLine1: inlineLine1.trim(),
        addressLine2: inlineLine2.trim() || null,
        city: inlineCity.trim(),
        state: inlineState.trim(),
        lga: inlineLga.trim(),
        landmark: inlineLandmark.trim() || null,
      };
      targetState = inlineState.trim();
    }

    if (
      detail.listingDeliveryStates.length > 0 &&
      !isStateCoveredBySeller(detail.listingDeliveryStates, targetState)
    ) {
      setFeedback({
        type: 'err',
        text: `${order.sellerName} does not deliver this product to ${targetState}.`,
      });
      return;
    }

    setBusyAction('address_change');
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(order.id)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({
          action: 'request_address_change',
          addressId,
          inlineAddress,
          reason: changeReason.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: 'err',
          text: data.error || 'Could not submit address change request.',
        });
        return;
      }
      if (data.detail) setDetail(data.detail);
      if (data.snapshot) setSnapshot(data.snapshot);
      setAddrFormOpen(false);
      setChangeReason('');
      setFeedback({
        type: 'ok',
        text: 'Address change request sent to the Seller for review before dispatch.',
      });
    } catch {
      setFeedback({ type: 'err', text: 'Network error while requesting address change.' });
    } finally {
      setBusyAction(null);
    }
  };

  const terms = order.termsSnapshot;
  const returnMeta =
    terms?.returnPolicyTemplate && terms.returnPolicyTemplate in RETURN_POLICY_TEMPLATES
      ? RETURN_POLICY_TEMPLATES[terms.returnPolicyTemplate as keyof typeof RETURN_POLICY_TEMPLATES]
      : null;
  const warrantyMeta =
    terms?.warrantyTemplate && terms.warrantyTemplate in WARRANTY_TEMPLATES
      ? WARRANTY_TEMPLATES[terms.warrantyTemplate as keyof typeof WARRANTY_TEMPLATES]
      : null;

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
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
          <div className="space-y-1">
            <Link
              href="/orders"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Back to My Orders
            </Link>
            <h1 className="font-sans text-xl md:text-2xl font-bold tracking-tight text-foreground">
              Order {order.id}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>Placed {order.createdAt.slice(0, 10)}</span>
              {order.orderGroupId && (
                <span>· Group {order.orderGroupId}</span>
              )}
              <span>
                ·{' '}
                {order.attributionType === 'referral_card'
                  ? 'Purchase via Referral'
                  : 'Direct Marketplace'}
              </span>
            </div>
          </div>

          <span className={`px-3 py-1.5 rounded-xl border text-xs font-semibold ${statusClass}`}>
            {statusMeta.label}
          </span>
        </div>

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

        {countdownLabel && (
          <div className="p-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
            <Clock className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-bold">Action Needed: Confirm Order Receipt</p>
              <p className="tabular-nums">{countdownLabel}</p>
            </div>
          </div>
        )}

        {/* Item & Action Bar */}
        <section className="bg-card border border-border rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap gap-4 items-start justify-between">
            <div className="flex items-start gap-3.5 min-w-0">
              {detail.listingImageUrl ? (
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-muted shrink-0 border border-border">
                  <ProductImage
                    src={detail.listingImageUrl}
                    alt={order.productTitle}
                    category={detail.listingCategory || 'Marketplace'}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center shrink-0 border border-border">
                  <Package className="w-6 h-6 text-muted-foreground" aria-hidden="true" />
                </div>
              )}
              <div className="space-y-1 min-w-0">
                <Link
                  href={`/products/${encodeURIComponent(order.productListingId)}`}
                  className="font-sans text-base font-bold text-foreground hover:underline block"
                >
                  {order.productTitle}
                </Link>
                <p className="text-xs text-muted-foreground">
                  Quantity: <span className="font-semibold text-foreground">{order.quantity}</span> ·
                  Seller:{' '}
                  <span className="font-semibold text-foreground">{order.sellerName}</span>
                </p>
                <p className="text-[11px] text-muted-foreground tabular-nums">
                  10-Day Seller Fulfilment SLA Deadline: {order.fulfilmentDeadline.slice(0, 10)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {canConfirmReceipt && (
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => handleOrderAction('confirm_receipt')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#2E5339] text-white dark:bg-[#3A6B49] hover:opacity-90 cursor-pointer disabled:opacity-60"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  {busyAction === 'confirm_receipt' ? 'Confirming...' : 'Confirm Receipt'}
                </button>
              )}
              {canOpenDispute && (
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => handleOrderAction('open_dispute')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-destructive/40 text-destructive hover:bg-destructive/10 cursor-pointer disabled:opacity-60"
                >
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  {busyAction === 'open_dispute' ? 'Submitting...' : 'Open Dispute'}
                </button>
              )}
            </div>
          </div>

          {canConfirmReceipt && (
            <p className="text-[11px] text-muted-foreground border-t border-border pt-3">
              Confirming receipt marks this order as Completed and moves pending transaction
              balances to Available. If something is wrong with your item, open a dispute or
              contact Support instead.
            </p>
          )}
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Payment & Totals Breakdown */}
          <section className="bg-card border border-border rounded-2xl p-5 space-y-3 text-xs">
            <h2 className="font-sans text-sm font-bold text-foreground">
              Order Amount Breakdown
            </h2>
            <div className="space-y-2 tabular-nums">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Eligible Merchandise (×{order.quantity})</span>
                <span className="font-numeric text-foreground font-semibold">
                  {formatKoboToNaira(order.eligibleMerchandiseKobo)}
                </span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>
                  {order.deliveryMethod === 'PICKUP' ? 'Store Pickup Fee' : 'Delivery Fee'}
                </span>
                <span className="font-numeric text-foreground font-semibold">
                  {formatKoboToNaira(order.deliveryFeeKobo)}
                </span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Estimated Tax</span>
                <span className="font-numeric text-foreground font-semibold">
                  {formatKoboToNaira(order.taxKobo ?? 0)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-border text-sm font-bold text-foreground">
                <span>Total Charged</span>
                <span className="font-numeric">{formatKoboToNaira(order.totalChargedKobo)}</span>
              </div>
            </div>
          </section>

          {/* Delivery / Pickup & Address Change Requests */}
          <section className="bg-card border border-border rounded-2xl p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-sans text-sm font-bold text-foreground flex items-center gap-1.5">
                {order.deliveryMethod === 'PICKUP' ? (
                  <Store className="w-4 h-4 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />
                ) : (
                  <Truck className="w-4 h-4 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />
                )}
                {order.deliveryMethod === 'PICKUP' ? 'Store Pickup Details' : 'Delivery Destination'}
              </h2>
              {canRequestAddressChange && !addrFormOpen && (
                <button
                  type="button"
                  onClick={() => setAddrFormOpen(true)}
                  className="text-[11px] font-semibold text-[#2E5339] dark:text-[#6E9470] hover:underline cursor-pointer"
                >
                  Request Address Change
                </button>
              )}
            </div>

            {order.deliveryMethod === 'PICKUP' ? (
              <div className="p-3 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border space-y-1">
                <p className="font-semibold text-foreground">Self Pickup Selected</p>
                <p className="text-muted-foreground">
                  Pickup Area: {order.pickupArea || detail.listingPickupArea || 'Seller Storefront'}
                </p>
              </div>
            ) : order.deliveryAddressSnapshot ? (
              <div className="p-3 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border space-y-1">
                <p className="font-semibold text-foreground">
                  {order.deliveryAddressSnapshot.recipientName} ·{' '}
                  {order.deliveryAddressSnapshot.phone}
                </p>
                <p className="text-muted-foreground">
                  {order.deliveryAddressSnapshot.addressLine1}
                  {order.deliveryAddressSnapshot.addressLine2
                    ? `, ${order.deliveryAddressSnapshot.addressLine2}`
                    : ''}
                </p>
                <p className="text-muted-foreground">
                  {order.deliveryAddressSnapshot.city}, {order.deliveryAddressSnapshot.lga} LGA,{' '}
                  {order.deliveryAddressSnapshot.state}
                </p>
                {order.deliveryAddressSnapshot.landmark && (
                  <p className="text-[11px] text-muted-foreground">
                    Landmark: {order.deliveryAddressSnapshot.landmark}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-muted-foreground">Delivery destination recorded with Seller.</p>
            )}

            {addrFormOpen && canRequestAddressChange && (
              <form
                onSubmit={handleSubmitAddressChange}
                className="p-3.5 rounded-xl border border-border bg-background space-y-3"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-foreground">Request Delivery Address Change</p>
                  <button
                    type="button"
                    onClick={() => setAddrFormOpen(false)}
                    className="text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                {addresses.length > 0 && (
                  <div className="flex items-center gap-3 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setUseSavedAddr(true)}
                      className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                        useSavedAddr
                          ? 'bg-[#2E5339] text-white border-[#2E5339]'
                          : 'bg-card border-border text-foreground'
                      }`}
                    >
                      Use Saved Address
                    </button>
                    <button
                      type="button"
                      onClick={() => setUseSavedAddr(false)}
                      className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                        !useSavedAddr
                          ? 'bg-[#2E5339] text-white border-[#2E5339]'
                          : 'bg-card border-border text-foreground'
                      }`}
                    >
                      Enter New Address
                    </button>
                  </div>
                )}

                {useSavedAddr && addresses.length > 0 ? (
                  <select
                    value={selectedAddressId}
                    onChange={(e) => setSelectedAddressId(e.target.value)}
                    className="w-full px-3.5 py-2 bg-card border border-input rounded-xl text-foreground"
                  >
                    {addresses.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label} — {a.addressLine1}, {a.lga}, {a.state}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={inlineRecipient}
                        onChange={(e) => setInlineRecipient(e.target.value)}
                        placeholder="Recipient Full Name *"
                        className="px-3 py-2 bg-card border border-input rounded-xl text-foreground"
                      />
                      <input
                        type="tel"
                        required
                        value={inlinePhone}
                        onChange={(e) => setInlinePhone(e.target.value)}
                        placeholder="Nigerian Phone *"
                        className="px-3 py-2 bg-card border border-input rounded-xl text-foreground"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      value={inlineLine1}
                      onChange={(e) => setInlineLine1(e.target.value)}
                      placeholder="Street Address Line 1 *"
                      className="w-full px-3 py-2 bg-card border border-input rounded-xl text-foreground"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={inlineLine2}
                        onChange={(e) => setInlineLine2(e.target.value)}
                        placeholder="Apt / Suite (Optional)"
                        className="px-3 py-2 bg-card border border-input rounded-xl text-foreground"
                      />
                      <input
                        type="text"
                        required
                        value={inlineCity}
                        onChange={(e) => setInlineCity(e.target.value)}
                        placeholder="City *"
                        className="px-3 py-2 bg-card border border-input rounded-xl text-foreground"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <select
                        value={inlineState}
                        onChange={(e) => {
                          setInlineState(e.target.value);
                          setInlineLga('');
                        }}
                        className="px-3.5 py-2 bg-card border border-input rounded-xl text-foreground"
                      >
                        {statesList.map((s) => (
                          <option key={s.code} value={s.name}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                      {lgaOptions.length > 0 ? (
                        <select
                          required
                          value={inlineLga}
                          onChange={(e) => setInlineLga(e.target.value)}
                          className="px-3.5 py-2 bg-card border border-input rounded-xl text-foreground"
                        >
                          <option value="">Select LGA *</option>
                          {lgaOptions.map((l) => (
                            <option key={l.id} value={l.lgaName}>
                              {l.lgaName}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          required
                          value={inlineLga}
                          onChange={(e) => setInlineLga(e.target.value)}
                          placeholder="LGA *"
                          className="px-3 py-2 bg-card border border-input rounded-xl text-foreground"
                        />
                      )}
                    </div>
                    <input
                      type="text"
                      value={inlineLandmark}
                      onChange={(e) => setInlineLandmark(e.target.value)}
                      placeholder="Landmark (Optional)"
                      className="w-full px-3 py-2 bg-card border border-input rounded-xl text-foreground"
                    />
                  </div>
                )}

                <input
                  type="text"
                  required
                  value={changeReason}
                  onChange={(e) => setChangeReason(e.target.value)}
                  placeholder="Reason for change (e.g., travelling, updated office street) *"
                  className="w-full px-3 py-2 bg-card border border-input rounded-xl text-foreground"
                />

                <button
                  type="submit"
                  disabled={busyAction === 'address_change'}
                  className="px-4 py-2 rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] font-semibold cursor-pointer disabled:opacity-60"
                >
                  {busyAction === 'address_change' ? 'Submitting Request...' : 'Send Change Request'}
                </button>
              </form>
            )}

            {order.addressChangeRequests && order.addressChangeRequests.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-border">
                <p className="font-semibold text-foreground flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  Address Change History
                </p>
                {order.addressChangeRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-2.5 rounded-xl border border-border bg-background space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-foreground">
                        {req.requestedAddressSnapshot.addressLine1},{' '}
                        {req.requestedAddressSnapshot.lga}, {req.requestedAddressSnapshot.state}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          req.status === 'APPROVED'
                            ? 'bg-[#F2F6F2] text-[#2E5339] dark:bg-[#1F2E24] dark:text-[#6E9470]'
                            : req.status === 'REJECTED'
                              ? 'bg-destructive/10 text-destructive'
                              : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>
                    <p className="text-muted-foreground">Reason: {req.reason}</p>
                    {req.reviewerNote && (
                      <p className="text-muted-foreground">Seller note: {req.reviewerNote}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Frozen Listing Terms Snapshot */}
        {terms && (
          <section className="bg-card border border-border rounded-2xl p-5 space-y-3 text-xs">
            <h2 className="font-sans text-sm font-bold text-foreground flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#5C7C5D] dark:text-[#6E9470]" aria-hidden="true" />
              Purchase Terms Snapshot (Locked at Checkout)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border">
                <p className="text-[11px] text-muted-foreground">Captured Unit Price</p>
                <p className="font-numeric font-bold text-foreground mt-0.5 tabular-nums">
                  {formatKoboToNaira(terms.priceKobo)}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border">
                <p className="text-[11px] text-muted-foreground">Condition</p>
                <p className="font-semibold text-foreground mt-0.5">
                  {terms.condition || 'Standard'}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border">
                <p className="text-[11px] text-muted-foreground">Return Policy</p>
                <p className="font-semibold text-foreground mt-0.5">
                  {returnMeta?.label || terms.returnPolicyTemplate}
                </p>
                {terms.returnPolicy && (
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {terms.returnPolicy}
                  </p>
                )}
              </div>
              <div className="p-3 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border">
                <p className="text-[11px] text-muted-foreground">Warranty</p>
                <p className="font-semibold text-foreground mt-0.5">
                  {warrantyMeta?.label || terms.warrantyTemplate}
                  {terms.warrantyDuration ? ` (${terms.warrantyDuration})` : ''}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Order-Linked Support Cases */}
        <section className="bg-card border border-border rounded-2xl p-5 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-sans text-sm font-bold text-foreground flex items-center gap-2">
              <LifeBuoy className="w-4 h-4 text-[#5C7C5D] dark:text-[#6E9470]" aria-hidden="true" />
              Support Cases for This Order ({detail.supportCases.length})
            </h2>
            <Link
              href={`/support?orderId=${encodeURIComponent(order.id)}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] font-semibold"
            >
              Need Help / Report Order Issue
            </Link>
          </div>

          {detail.supportCases.length === 0 ? (
            <p className="text-muted-foreground">
              No support cases opened for this order yet.
            </p>
          ) : (
            <div className="space-y-2">
              {detail.supportCases.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-semibold text-foreground">
                      {c.id} · {c.subject}
                    </p>
                    <p className="text-muted-foreground line-clamp-1">{c.details}</p>
                  </div>
                  <Link
                    href={`/support?orderId=${encodeURIComponent(order.id)}`}
                    className="px-3 py-1.5 rounded-lg border border-border bg-card font-semibold text-foreground shrink-0"
                  >
                    {c.status} →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
