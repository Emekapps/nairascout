'use client';

// NS-PRD10-006..010: Multi-Seller Shopping Cart & Consolidated DB-Backed Checkout Session View
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Store,
  Trash2,
  Truck,
} from '@/components/icons';
import type {
  BuyerAddressDTO,
  CartItemDTO,
  CartSummaryDTO,
  CheckoutSessionDTO,
  MarketplaceOrder,
  NairaScoutSnapshot,
} from '@/lib/nairascout-store';
import {
  isStateCoveredBySeller,
  normalizeNigerianPhone,
  type DeliveryAddressInput,
  type DeliveryMethod,
} from '@/lib/buyer-commerce';
import { NIGERIAN_STATES_SEED } from '@/lib/constants/nigeria-and-categories';
import { formatKoboToNaira } from '@/lib/commission-engine';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import ProductImage from '@/components/ProductImage';

interface CartViewProps {
  initialSnapshot: NairaScoutSnapshot;
  initialCart: CartSummaryDTO;
  initialAddresses: BuyerAddressDTO[];
  initialCheckoutSession: CheckoutSessionDTO | null;
}

export default function CartView({
  initialSnapshot,
  initialCart,
  initialAddresses,
  initialCheckoutSession,
}: CartViewProps) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<NairaScoutSnapshot>(initialSnapshot);
  const [cart, setCart] = useState<CartSummaryDTO>(initialCart);
  const [addresses, setAddresses] = useState<BuyerAddressDTO[]>(initialAddresses);
  const [checkoutSession, setCheckoutSession] = useState<CheckoutSessionDTO | null>(
    initialCheckoutSession
  );
  const [confirmedResult, setConfirmedResult] = useState<{
    orderGroupId: string;
    orders: MarketplaceOrder[];
  } | null>(null);
  const [conflictingCheckout, setConflictingCheckout] = useState<{
    sessionId: string;
    status: string;
    protectionExpiresAt: string;
  } | null>(null);

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>(() =>
    initialCheckoutSession?.deliveryMethod === 'PICKUP' ? 'PICKUP' : 'DELIVERY'
  );
  const [selectedAddressId, setSelectedAddressId] = useState<string>(() => {
    if (initialCheckoutSession?.addressId) return initialCheckoutSession.addressId;
    const def = initialAddresses.find((a) => a.isDefault);
    return def?.id || initialAddresses[0]?.id || '';
  });
  const [useInlineAddress, setUseInlineAddress] = useState<boolean>(
    () => initialAddresses.length === 0
  );
  const [inlineRecipient, setInlineRecipient] = useState('');
  const [inlinePhone, setInlinePhone] = useState('');
  const [inlineLine1, setInlineLine1] = useState('');
  const [inlineLine2, setInlineLine2] = useState('');
  const [inlineCity, setInlineCity] = useState('');
  const [inlineState, setInlineState] = useState('Lagos');
  const [inlineLga, setInlineLga] = useState('');
  const [inlineLandmark, setInlineLandmark] = useState('');
  const [saveInlineAddress, setSaveInlineAddress] = useState(true);

  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<1 | 2>(() =>
    initialCheckoutSession?.status === 'ACTIVE' ? 2 : 1
  );

  const [searchQuery, setSearchQuery] = useState('');

  const isSuspended = snapshot.activeScout?.accountStatus === 'SUSPENDED';

  const statesList = useMemo(
    () =>
      snapshot.states && snapshot.states.length > 0 ? snapshot.states : NIGERIAN_STATES_SEED,
    [snapshot.states]
  );

  const lgaOptions = useMemo(() => {
    const selected = statesList.find((s) => s.name.toLowerCase() === inlineState.toLowerCase());
    if (!selected) return [];
    return (snapshot.lgas ?? []).filter(
      (l) =>
        l.stateCode === selected.code ||
        l.stateName.toLowerCase() === selected.name.toLowerCase()
    );
  }, [statesList, snapshot.lgas, inlineState]);

  const allItemsSupportPickup = useMemo(
    () => cart.items.length > 0 && cart.items.every((item) => item.pickupAvailable),
    [cart.items]
  );

  const effectiveDeliveryMethod: DeliveryMethod =
    deliveryMethod === 'PICKUP' && allItemsSupportPickup ? 'PICKUP' : 'DELIVERY';

  const selectedSavedAddress = useMemo(
    () => addresses.find((a) => a.id === selectedAddressId) ?? addresses[0] ?? null,
    [addresses, selectedAddressId]
  );

  const activeStateForDelivery = useInlineAddress
    ? inlineState
    : selectedSavedAddress?.state || '';

  const uncoveredSellerItems = useMemo(() => {
    if (effectiveDeliveryMethod !== 'DELIVERY' || !activeStateForDelivery) return [];
    return cart.items.filter(
      (item) => !isStateCoveredBySeller(item.deliveryCoverageStates, activeStateForDelivery)
    );
  }, [cart.items, effectiveDeliveryMethod, activeStateForDelivery]);

  const groupedBySeller = useMemo(() => {
    const groups = new Map<
      string,
      { sellerProfileId: string; sellerName: string; sellerCity: string; items: CartItemDTO[] }
    >();
    for (const item of cart.items) {
      const existing = groups.get(item.sellerProfileId);
      if (existing) {
        existing.items.push(item);
      } else {
        groups.set(item.sellerProfileId, {
          sellerProfileId: item.sellerProfileId,
          sellerName: item.sellerName,
          sellerCity: item.sellerCity,
          items: [item],
        });
      }
    }
    return Array.from(groups.values());
  }, [cart.items]);

  const refreshCartAndAddresses = useCallback(async () => {
    const [cartRes, addrRes] = await Promise.all([
      fetch('/api/cart', { cache: 'no-store' }),
      fetch('/api/addresses', { cache: 'no-store' }),
    ]);
    if (cartRes.ok) {
      const d = await cartRes.json();
      if (d.cart) setCart(d.cart);
    }
    if (addrRes.ok) {
      const d = await addrRes.json();
      if (Array.isArray(d.addresses)) {
        setAddresses(d.addresses);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.all([
      fetch('/api/cart', { cache: 'no-store' }),
      fetch('/api/addresses', { cache: 'no-store' }),
    ])
      .then(async ([cartRes, addrRes]) => {
        if (!active) return;
        if (cartRes.ok) {
          const d = await cartRes.json();
          if (active && d.cart) setCart(d.cart);
        }
        if (addrRes.ok) {
          const d = await addrRes.json();
          if (active && Array.isArray(d.addresses)) {
            setAddresses(d.addresses);
          }
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut();
    await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NairaScout' },
      body: JSON.stringify({ action: 'logout' }),
    });
    router.push('/');
    router.refresh();
  };

  const handleUpdateQty = async (item: CartItemDTO, nextQty: number) => {
    if (nextQty < 1) return;
    setBusyKey(`qty-${item.id}`);
    setFeedback(null);
    try {
      const res = await fetch('/api/cart', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NairaScout' },
        body: JSON.stringify({
          productListingId: item.productListingId,
          quantity: Math.min(Math.max(1, item.currentStock), nextQty),
          mode: 'set',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Could not update quantity.' });
      } else {
        if (data.cart) setCart(data.cart);
        if (data.snapshot) setSnapshot(data.snapshot);
        setCheckoutSession(null);
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleSwitchItemToDirect = async (item: CartItemDTO) => {
    setBusyKey(`direct-${item.id}`);
    setFeedback(null);
    try {
      const res = await fetch('/api/cart', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NairaScout' },
        body: JSON.stringify({
          productListingId: item.productListingId,
          quantity: item.quantity,
          switchToDirect: true,
          mode: 'set',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Could not switch item to Direct Marketplace.' });
      } else {
        if (data.cart) setCart(data.cart);
        if (data.snapshot) setSnapshot(data.snapshot);
        setCheckoutSession(null);
        setFeedback({
          type: 'ok',
          text: `${item.productTitle} switched to Direct Marketplace purchase.`,
        });
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    setBusyKey(`del-${itemId}`);
    setFeedback(null);
    try {
      const res = await fetch(`/api/cart?id=${encodeURIComponent(itemId)}`, {
        method: 'DELETE',
        headers: { 'X-Requested-With': 'NairaScout' },
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Could not remove item.' });
      } else {
        if (data.cart) setCart(data.cart);
        if (data.snapshot) setSnapshot(data.snapshot);
        setCheckoutSession(null);
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleClearCart = async () => {
    setBusyKey('clear-cart');
    setFeedback(null);
    try {
      const res = await fetch('/api/cart', {
        method: 'DELETE',
        headers: { 'X-Requested-With': 'NairaScout' },
      });
      const data = await res.json();
      if (res.ok) {
        if (data.cart) setCart(data.cart);
        if (data.snapshot) setSnapshot(data.snapshot);
        setCheckoutSession(null);
      }
    } finally {
      setBusyKey(null);
    }
  };

  const resolveDeliveryPayload = async (): Promise<{
    ok: boolean;
    addressId: string | null;
    inlineAddress: DeliveryAddressInput | null;
  }> => {
    if (effectiveDeliveryMethod === 'PICKUP') {
      return { ok: true, addressId: null, inlineAddress: null };
    }

    if (!useInlineAddress && selectedSavedAddress) {
      return { ok: true, addressId: selectedSavedAddress.id, inlineAddress: null };
    }

    const phoneCheck = normalizeNigerianPhone(inlinePhone);
    if (inlineRecipient.trim().length < 2) {
      setFeedback({ type: 'err', text: 'Recipient full name is required.' });
      return { ok: false, addressId: null, inlineAddress: null };
    }
    if (!phoneCheck.valid) {
      setFeedback({ type: 'err', text: phoneCheck.error || 'Invalid Nigerian phone number.' });
      return { ok: false, addressId: null, inlineAddress: null };
    }
    if (inlineLine1.trim().length < 5 || !inlineCity.trim() || !inlineState.trim() || !inlineLga.trim()) {
      setFeedback({
        type: 'err',
        text: 'Please complete street address, city, State, and LGA for delivery.',
      });
      return { ok: false, addressId: null, inlineAddress: null };
    }

    const payload: DeliveryAddressInput = {
      label: 'Checkout Address',
      recipientName: inlineRecipient.trim(),
      phone: phoneCheck.normalized,
      addressLine1: inlineLine1.trim(),
      addressLine2: inlineLine2.trim() || null,
      city: inlineCity.trim(),
      state: inlineState.trim(),
      lga: inlineLga.trim(),
      landmark: inlineLandmark.trim() || null,
      isDefault: addresses.length === 0,
    };

    if (saveInlineAddress && addresses.length < 5) {
      const saveRes = await fetch('/api/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NairaScout' },
        body: JSON.stringify(payload),
      });
      if (saveRes.ok) {
        const saved = await saveRes.json();
        if (Array.isArray(saved.addresses)) setAddresses(saved.addresses);
        if (saved.snapshot) setSnapshot(saved.snapshot);
        if (saved.address?.id) {
          setSelectedAddressId(saved.address.id);
          setUseInlineAddress(false);
          return { ok: true, addressId: saved.address.id, inlineAddress: null };
        }
      }
    }

    return { ok: true, addressId: null, inlineAddress: payload };
  };

  const handleStartCheckoutSession = async () => {
    setFeedback(null);
    if (uncoveredSellerItems.length > 0) {
      setFeedback({
        type: 'err',
        text: `Delivery to ${activeStateForDelivery} is not supported by ${uncoveredSellerItems
          .map((i) => i.sellerName)
          .join(', ')}.`,
      });
      return;
    }

    setBusyKey('start-session');
    try {
      const resolved = await resolveDeliveryPayload();
      if (!resolved.ok) return;

      const res = await fetch('/api/checkout/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NairaScout' },
        body: JSON.stringify({
          action: 'create',
          source: 'cart',
          deliveryMethod: effectiveDeliveryMethod,
          addressId: resolved.addressId,
          inlineAddress: resolved.inlineAddress,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === 'ABANDONED_CHECKOUT_EXISTS' && data.conflictingSession?.sessionId) {
          setConflictingCheckout({
            sessionId: String(data.conflictingSession.sessionId),
            status: String(data.conflictingSession.status || 'ABANDONED'),
            protectionExpiresAt: String(data.conflictingSession.protectionExpiresAt || ''),
          });
        }
        setFeedback({ type: 'err', text: data.error || 'Could not initiate checkout session.' });
      } else if (data.session) {
        setConflictingCheckout(null);
        setCheckoutSession(data.session);
        setFeedback({
          type: 'ok',
          text: 'Checkout summary locked for 30 minutes with 7-day referral attribution protection.',
        });
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleResolveConflictingCheckout = async (action: 'resume' | 'cancel') => {
    if (!conflictingCheckout) return;
    setBusyKey(`conflict-${action}`);
    setFeedback(null);
    try {
      const res = await fetch('/api/checkout/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NairaScout' },
        body: JSON.stringify({
          action,
          sessionId: conflictingCheckout.sessionId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || `Could not ${action} existing checkout.` });
      } else if (action === 'resume' && data.session) {
        setConflictingCheckout(null);
        setCheckoutSession(data.session);
        setFeedback({ type: 'ok', text: 'Existing protected checkout resumed.' });
      } else {
        setConflictingCheckout(null);
        setFeedback({
          type: 'ok',
          text: 'Previous checkout cancelled and attribution lock released. You can start a new checkout now.',
        });
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleConfirmOrders = async () => {
    if (!checkoutSession) return;
    setBusyKey('confirm-orders');
    setFeedback(null);
    try {
      const resolved = await resolveDeliveryPayload();
      if (!resolved.ok) return;

      const res = await fetch('/api/checkout/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NairaScout' },
        body: JSON.stringify({
          action: 'confirm',
          sessionId: checkoutSession.id,
          deliveryMethod: effectiveDeliveryMethod,
          addressId: resolved.addressId,
          inlineAddress: resolved.inlineAddress,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Could not confirm orders.' });
        if (data.code === 'CHECKOUT_SESSION_EXPIRED') {
          setCheckoutSession(null);
          await refreshCartAndAddresses();
        }
      } else {
        setConfirmedResult({
          orderGroupId: data.orderGroupId,
          orders: Array.isArray(data.orders) ? data.orders : [],
        });
        if (data.cart) setCart(data.cart);
        if (data.snapshot) setSnapshot(data.snapshot);
        setCheckoutSession(null);
      }
    } finally {
      setBusyKey(null);
    }
  };

  const displayedDeliveryKobo =
    effectiveDeliveryMethod === 'PICKUP' ? 0 : cart.estimatedDeliveryKobo;
  const displayedTotalKobo = cart.merchandiseSubtotalKobo + displayedDeliveryKobo;

  return (
    <AppShell
      inboxCount={snapshot.referralsInbox.filter((r) => r.status === 'active').length}
      cartCount={snapshot.cartCount ?? cart.itemCount}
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
      searchQuery={searchQuery}
      selectedLocation="All"
      onSearchChange={setSearchQuery}
      onSearchSubmit={() => {
        if (searchQuery.trim()) {
          router.push(`/?q=${encodeURIComponent(searchQuery.trim())}`);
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
              Continue Shopping
            </Link>
            <h1 className="font-sans text-xl md:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />
              Shopping Cart ({cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'})
            </h1>
          </div>
          {cart.items.length > 0 && !isSuspended && (
            <button
              type="button"
              disabled={busyKey === 'clear-cart'}
              onClick={handleClearCart}
              className="text-xs font-semibold text-destructive hover:underline cursor-pointer"
            >
              Clear Cart
            </button>
          )}
        </div>

        {isSuspended && (
          <div className="p-4 rounded-2xl border border-destructive/40 bg-destructive/10 text-xs text-destructive space-y-1">
            <p className="font-bold">Account Suspended — New Purchases Paused</p>
            <p>
              Cart modifications and new checkouts are disabled while your account is suspended. You
              can still track existing purchases in{' '}
              <Link href="/orders" className="underline font-semibold">
                My Orders
              </Link>{' '}
              or contact{' '}
              <Link href="/support" className="underline font-semibold">
                Support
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

        {conflictingCheckout && (
          <div className="p-4 rounded-xl border border-amber-500/35 bg-amber-500/10 space-y-2.5 text-xs">
            <p className="font-bold text-foreground">
              Unexpired Checkout Found for This Product
            </p>
            <p className="text-muted-foreground">
              You have a protected checkout session ({conflictingCheckout.status})
              {conflictingCheckout.protectionExpiresAt
                ? ` protected until ${new Date(conflictingCheckout.protectionExpiresAt).toLocaleString()}`
                : ''}
              . Choose to resume it or cancel it before starting a new checkout.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busyKey === 'conflict-resume'}
                onClick={() => handleResolveConflictingCheckout('resume')}
                className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#2E5339] text-[#FFFFFF] dark:bg-[#3A6B49] hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {busyKey === 'conflict-resume' ? 'Resuming...' : 'Resume Existing Checkout'}
              </button>
              <button
                type="button"
                disabled={busyKey === 'conflict-cancel'}
                onClick={() => handleResolveConflictingCheckout('cancel')}
                className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-border bg-card text-foreground hover:bg-muted disabled:opacity-50 cursor-pointer"
              >
                {busyKey === 'conflict-cancel' ? 'Cancelling...' : 'Cancel Previous Checkout'}
              </button>
            </div>
          </div>
        )}

        {confirmedResult ? (
          <section className="bg-card border border-border rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 text-success">
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              <span className="text-xs font-bold uppercase tracking-wider">
                Checkout Complete · Group {confirmedResult.orderGroupId}
              </span>
            </div>
            <div>
              <h2 className="font-sans text-xl font-bold text-foreground">
                {confirmedResult.orders.length}{' '}
                {confirmedResult.orders.length === 1 ? 'Order Confirmed' : 'Orders Confirmed'}
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                Each Seller has a 10-calendar-day fulfilment window. Commissions stay Pending until
                delivery confirmation or the 72-hour confirmation window closes.
              </p>
            </div>
            <div className="divide-y divide-border border border-border rounded-xl">
              {confirmedResult.orders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <p className="font-numeric font-bold text-foreground">
                      {ord.id} · {ord.productTitle} (×{ord.quantity})
                    </p>
                    <p className="text-muted-foreground">
                      Seller: {ord.sellerName} ·{' '}
                      {ord.attributionType === 'referral_card'
                        ? 'Purchase via Referral'
                        : 'Direct Marketplace'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-numeric font-bold text-foreground tabular-nums">
                      {formatKoboToNaira(ord.totalChargedKobo)}
                    </span>
                    <Link
                      href={`/orders/${encodeURIComponent(ord.id)}`}
                      className="px-3 py-1.5 rounded-lg bg-[#2E5339] dark:bg-[#3A6B49] text-white font-semibold"
                    >
                      Track Order
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/orders"
                className="px-4 py-2.5 rounded-xl bg-[#6B4214] dark:bg-[#8A5820] text-white text-xs font-bold uppercase tracking-wider"
              >
                View All My Orders
              </Link>
              <Link
                href="/"
                className="px-4 py-2.5 rounded-xl border border-border bg-card text-foreground text-xs font-semibold"
              >
                Return to Marketplace
              </Link>
            </div>
          </section>
        ) : cart.items.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-10 text-center space-y-3">
            <ShoppingCart className="w-8 h-8 text-muted-foreground mx-auto" aria-hidden="true" />
            <p className="font-sans text-base font-bold text-foreground">Your Shopping Cart is Empty</p>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Add items from any product page or referral card. Direct marketplace items and valid
              referral-attributed items can be checked out together cleanly.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-2.5">
              <Link
                href="/"
                className="px-4 py-2.5 rounded-xl bg-[#2E5339] dark:bg-[#3A6B49] text-white text-xs font-semibold"
              >
                Explore Marketplace
              </Link>
              <Link
                href="/orders"
                className="px-4 py-2.5 rounded-xl border border-border bg-card text-foreground text-xs font-semibold"
              >
                View My Orders
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Focused 2-Step Indicator */}
            <div className="flex items-center gap-2 p-1.5 bg-[#F7F5F0] dark:bg-[#222925] border border-border rounded-2xl w-fit text-xs">
              <button
                type="button"
                onClick={() => setCheckoutStep(1)}
                className={`px-3.5 py-2 rounded-xl font-semibold transition-colors cursor-pointer ${
                  checkoutStep === 1
                    ? 'bg-[#2E5339] dark:bg-[#3A6B49] text-white shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                1. Review Cart ({cart.totalUnits})
              </button>
              <button
                type="button"
                onClick={() => setCheckoutStep(2)}
                className={`px-3.5 py-2 rounded-xl font-semibold transition-colors cursor-pointer ${
                  checkoutStep === 2
                    ? 'bg-[#2E5339] dark:bg-[#3A6B49] text-white shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                2. Delivery &amp; Confirm
              </button>
            </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Step 1: Seller-Grouped Cart Items */}
            <div className={checkoutStep === 1 ? 'lg:col-span-8 space-y-4' : 'hidden'}>
              {(cart.hasPriceChanges || cart.hasAvailabilityIssues || cart.hasExpiredReferrals) && (
                <div className="p-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="font-bold">Pre-Checkout Disclosures</p>
                    {cart.hasPriceChanges && (
                      <p>One or more items have updated prices or delivery fees since added.</p>
                    )}
                    {cart.hasAvailabilityIssues && (
                      <p>
                        One or more items are unavailable, paused by the Seller, or exceed current
                        stock.
                      </p>
                    )}
                    {cart.hasExpiredReferrals && (
                      <p>
                        One or more referral links expired. Switch affected items to Direct
                        Marketplace below to continue.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {groupedBySeller.map((group) => (
                <section
                  key={group.sellerProfileId}
                  className="bg-card border border-border rounded-2xl overflow-hidden"
                >
                  <div className="px-4 py-3 bg-[#F7F5F0] dark:bg-[#222925] border-b border-border flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 font-bold text-foreground">
                      <Store className="w-3.5 h-3.5 text-[#2E5339] dark:text-[#6E9470]" />
                      <span>{group.sellerName}</span>
                    </div>
                    <span className="text-muted-foreground">{group.sellerCity}</span>
                  </div>

                  <div className="divide-y divide-border">
                    {group.items.map((item) => (
                      <div key={item.id} className="p-4 space-y-3">
                        <div className="flex gap-3.5">
                          <Link
                            href={`/products/${encodeURIComponent(item.productListingId)}`}
                            className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#EDE4D7] dark:bg-[#262E2A]"
                          >
                            <ProductImage
                              src={item.productImageUrl}
                              alt={item.productTitle}
                              category={item.category}
                              className="w-full h-full"
                            />
                          </Link>

                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                href={`/products/${encodeURIComponent(item.productListingId)}`}
                                className="font-sans text-sm font-bold text-foreground hover:underline line-clamp-2"
                              >
                                {item.productTitle}
                              </Link>
                              <button
                                type="button"
                                disabled={busyKey === `del-${item.id}`}
                                onClick={() => handleRemoveItem(item.id)}
                                aria-label={`Remove ${item.productTitle}`}
                                className="p-1 text-muted-foreground hover:text-destructive cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                              <span
                                className={`px-2 py-0.5 rounded-full font-semibold ${
                                  item.attributionType === 'referral_card'
                                    ? 'bg-[#F2F6F2] dark:bg-[#1F2E24] text-[#2E5339] dark:text-[#6E9470] border border-[#5C7C5D]/30'
                                    : 'bg-muted text-muted-foreground'
                                }`}
                              >
                                {item.attributionType === 'referral_card'
                                  ? `Purchase via Referral${item.referralSenderHandle ? ` (@${item.referralSenderHandle})` : ''}`
                                  : 'Direct Marketplace'}
                              </span>
                              {item.selectedVariantLabel && (
                                <span className="px-2 py-0.5 rounded-full bg-muted text-foreground">
                                  {item.selectedVariantLabel}
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              <div>
                                <span className="font-numeric text-sm font-bold text-foreground tabular-nums">
                                  {formatKoboToNaira(item.currentUnitPriceKobo)}
                                </span>
                                <span className="text-[11px] text-muted-foreground ml-1.5">
                                  · Delivery{' '}
                                  {item.currentDeliveryFeeKobo === 0
                                    ? 'Free'
                                    : formatKoboToNaira(item.currentDeliveryFeeKobo)}
                                </span>
                              </div>

                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={
                                    isSuspended ||
                                    item.quantity <= 1 ||
                                    busyKey === `qty-${item.id}`
                                  }
                                  onClick={() => handleUpdateQty(item, item.quantity - 1)}
                                  aria-label="Decrease quantity"
                                  className="w-7 h-7 flex items-center justify-center rounded-lg border border-border hover:bg-muted disabled:opacity-45 cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="font-numeric text-xs font-bold w-5 text-center tabular-nums">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  disabled={
                                    isSuspended ||
                                    item.quantity >= item.currentStock ||
                                    busyKey === `qty-${item.id}`
                                  }
                                  onClick={() => handleUpdateQty(item, item.quantity + 1)}
                                  aria-label="Increase quantity"
                                  className="w-7 h-7 flex items-center justify-center rounded-lg border border-border hover:bg-muted disabled:opacity-45 cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>

                        {item.priceChanged && (
                          <p className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-500/10 rounded-lg px-2.5 py-1.5">
                            Price or delivery updated from{' '}
                            {formatKoboToNaira(item.unitPriceKoboAtAdd)} to{' '}
                            {formatKoboToNaira(item.currentUnitPriceKobo)}.
                          </p>
                        )}

                        {(item.isUnavailable || item.stockInsufficient) && (
                          <p className="text-[11px] font-semibold text-destructive bg-destructive/10 rounded-lg px-2.5 py-1.5">
                            {item.unavailableReason ||
                              `Only ${item.currentStock} unit(s) currently left in stock.`}
                          </p>
                        )}

                        {!item.referralValid && item.attributionType === 'referral_card' && (
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200">
                            <span>{item.referralInvalidReason}</span>
                            <button
                              type="button"
                              disabled={busyKey === `direct-${item.id}`}
                              onClick={() => handleSwitchItemToDirect(item)}
                              className="px-2.5 py-1 rounded-lg bg-[#6B4214] dark:bg-[#8A5820] text-white font-semibold cursor-pointer shrink-0"
                            >
                              Switch to Direct
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            {/* Step 1 Compact Subtotal & Next CTA */}
            {checkoutStep === 1 && (
              <aside className="lg:col-span-4 space-y-4">
                <section className="bg-card border border-border rounded-2xl p-5 space-y-4">
                  <h2 className="font-sans text-base font-bold text-foreground">Order Subtotal</h2>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Items ({cart.totalUnits} units)</span>
                      <span className="font-numeric font-semibold text-foreground tabular-nums">
                        {formatKoboToNaira(cart.merchandiseSubtotalKobo)}
                      </span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Estimated Delivery</span>
                      <span className="font-numeric font-semibold text-foreground tabular-nums">
                        {formatKoboToNaira(displayedDeliveryKobo)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-border text-sm font-bold text-foreground">
                      <span>Estimated Total</span>
                      <span className="font-numeric tabular-nums">
                        {formatKoboToNaira(displayedTotalKobo)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isSuspended || cart.hasAvailabilityIssues || cart.hasExpiredReferrals}
                    onClick={() => setCheckoutStep(2)}
                    className="w-full h-11 px-4 rounded-xl bg-[#2E5339] dark:bg-[#3A6B49] text-white text-xs font-bold uppercase tracking-wider hover:opacity-95 disabled:opacity-45 cursor-pointer"
                  >
                    Proceed to Delivery →
                  </button>
                </section>
              </aside>
            )}

            {/* Step 2: Delivery Address & Consolidated Checkout Session */}
            <aside className={checkoutStep === 2 ? 'lg:col-span-8 lg:col-start-3 space-y-4' : 'hidden'}>
              <button
                type="button"
                onClick={() => setCheckoutStep(1)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Back to Cart Items ({cart.totalUnits})
              </button>
              <section className="bg-card border border-border rounded-2xl p-5 space-y-4">
                <h2 className="font-sans text-base font-bold text-foreground">
                  Delivery &amp; Checkout Summary
                </h2>

                {allItemsSupportPickup && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('DELIVERY')}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                        effectiveDeliveryMethod === 'DELIVERY'
                          ? 'bg-[#2E5339] dark:bg-[#3A6B49] text-white border-[#2E5339]'
                          : 'bg-background text-foreground border-border'
                      }`}
                    >
                      <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                      Delivery
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('PICKUP')}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                        effectiveDeliveryMethod === 'PICKUP'
                          ? 'bg-[#2E5339] dark:bg-[#3A6B49] text-white border-[#2E5339]'
                          : 'bg-background text-foreground border-border'
                      }`}
                    >
                      <Store className="w-3.5 h-3.5" aria-hidden="true" />
                      Pickup (₦0)
                    </button>
                  </div>
                )}

                {effectiveDeliveryMethod === 'PICKUP' ? (
                  <div className="p-3 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border text-xs space-y-1">
                    <p className="font-semibold text-foreground flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#2E5339] dark:text-[#6E9470]" />
                      Store Pickup Selected
                    </p>
                    <p className="text-muted-foreground">
                      Delivery fee waived (₦0.00). Coordinate collection using the Seller&apos;s
                      pickup area listed on your order details.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {addresses.length > 0 && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-foreground">Delivery Address</span>
                        <button
                          type="button"
                          onClick={() => setUseInlineAddress((p) => !p)}
                          className="font-semibold text-[#2E5339] dark:text-[#6E9470] underline cursor-pointer"
                        >
                          {useInlineAddress ? 'Choose Saved Address' : '+ Use Another Address'}
                        </button>
                      </div>
                    )}

                    {!useInlineAddress && addresses.length > 0 ? (
                      <div className="space-y-2">
                        {addresses.map((addr) => (
                          <label
                            key={addr.id}
                            className={`block p-3 rounded-xl border text-xs cursor-pointer ${
                              selectedAddressId === addr.id
                                ? 'border-2 border-[#5C7C5D] bg-[#F2F6F2] dark:bg-[#1F2E24]'
                                : 'border-border bg-background'
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              <input
                                type="radio"
                                name="cart-delivery-address"
                                checked={selectedAddressId === addr.id}
                                onChange={() => setSelectedAddressId(addr.id)}
                                className="mt-0.5"
                              />
                              <div className="min-w-0 space-y-0.5">
                                <p className="font-bold text-foreground">
                                  {addr.label} · {addr.recipientName}
                                </p>
                                <p className="text-muted-foreground">
                                  {addr.addressLine1}, {addr.city}, {addr.lga}, {addr.state}
                                </p>
                                <p className="text-muted-foreground font-numeric">{addr.phone}</p>
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <input
                          type="text"
                          value={inlineRecipient}
                          onChange={(e) => setInlineRecipient(e.target.value)}
                          placeholder="Recipient full name *"
                          className="px-3 py-2 bg-background border border-input rounded-xl text-foreground"
                        />
                        <input
                          type="tel"
                          value={inlinePhone}
                          onChange={(e) => setInlinePhone(e.target.value)}
                          placeholder="Nigerian phone *"
                          className="px-3 py-2 bg-background border border-input rounded-xl text-foreground"
                        />
                        <input
                          type="text"
                          value={inlineLine1}
                          onChange={(e) => setInlineLine1(e.target.value)}
                          placeholder="Street address *"
                          className="sm:col-span-2 px-3 py-2 bg-background border border-input rounded-xl text-foreground"
                        />
                        <input
                          type="text"
                          value={inlineLine2}
                          onChange={(e) => setInlineLine2(e.target.value)}
                          placeholder="Apartment / Suite (optional)"
                          className="sm:col-span-2 px-3 py-2 bg-background border border-input rounded-xl text-foreground"
                        />
                        <select
                          value={inlineState}
                          onChange={(e) => {
                            setInlineState(e.target.value);
                            setInlineLga('');
                          }}
                          aria-label="State"
                          className="px-3.5 py-2 bg-background border border-input rounded-xl text-foreground"
                        >
                          {statesList.map((s) => (
                            <option key={s.code} value={s.name}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                        {lgaOptions.length > 0 ? (
                          <select
                            value={inlineLga}
                            onChange={(e) => setInlineLga(e.target.value)}
                            aria-label="LGA"
                            className="px-3.5 py-2 bg-background border border-input rounded-xl text-foreground"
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
                            value={inlineLga}
                            onChange={(e) => setInlineLga(e.target.value)}
                            placeholder="LGA *"
                            className="px-3 py-2 bg-background border border-input rounded-xl text-foreground"
                          />
                        )}
                        <input
                          type="text"
                          value={inlineCity}
                          onChange={(e) => setInlineCity(e.target.value)}
                          placeholder="City *"
                          className="px-3 py-2 bg-background border border-input rounded-xl text-foreground"
                        />
                        <input
                          type="text"
                          value={inlineLandmark}
                          onChange={(e) => setInlineLandmark(e.target.value)}
                          placeholder="Landmark (optional)"
                          className="px-3 py-2 bg-background border border-input rounded-xl text-foreground"
                        />
                        {addresses.length < 5 && (
                          <label className="sm:col-span-2 flex items-center gap-2 text-[11px] text-muted-foreground cursor-pointer">
                            <input
                              type="checkbox"
                              checked={saveInlineAddress}
                              onChange={(e) => setSaveInlineAddress(e.target.checked)}
                            />
                            Save to my Nigerian Delivery Address Book ({addresses.length}/5 used)
                          </label>
                        )}
                      </div>
                    )}

                    {uncoveredSellerItems.length > 0 && (
                      <p className="text-[11px] font-semibold text-destructive">
                        Selected state ({activeStateForDelivery}) is outside delivery coverage for:{' '}
                        {uncoveredSellerItems.map((i) => i.sellerName).join(', ')}.
                      </p>
                    )}
                  </div>
                )}

                <div className="pt-3 border-t border-border space-y-2 text-xs">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Merchandise Subtotal ({cart.totalUnits} units)</span>
                    <span className="font-numeric font-semibold text-foreground tabular-nums">
                      {formatKoboToNaira(cart.merchandiseSubtotalKobo)}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Estimated Delivery</span>
                    <span className="font-numeric font-semibold text-foreground tabular-nums">
                      {formatKoboToNaira(displayedDeliveryKobo)}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Tax</span>
                    <span className="font-numeric tabular-nums">₦0.00</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-border text-sm font-bold text-foreground">
                    <span>Consolidated Total</span>
                    <span className="font-numeric tabular-nums">
                      {formatKoboToNaira(displayedTotalKobo)}
                    </span>
                  </div>
                </div>

                {checkoutSession && checkoutSession.status === 'ACTIVE' ? (
                  <div className="space-y-3 pt-2">
                    <div className="p-3 rounded-xl bg-[#F2F6F2] dark:bg-[#1F2E24] border border-[#5C7C5D]/40 text-[11px] space-y-1">
                      <p className="font-bold text-foreground flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#2E5339] dark:text-[#6E9470]" />
                        Checkout Session Active ({checkoutSession.id})
                      </p>
                      <p className="text-muted-foreground">
                        Session expires {new Date(checkoutSession.expiresAt).toLocaleTimeString()}.
                        Active referral links in this session carry 7-day abandoned-checkout
                        attribution protection.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={
                        isSuspended ||
                        busyKey === 'confirm-orders' ||
                        cart.hasAvailabilityIssues ||
                        cart.hasExpiredReferrals ||
                        uncoveredSellerItems.length > 0
                      }
                      onClick={handleConfirmOrders}
                      className="w-full h-11 px-4 rounded-xl bg-[#6B4214] dark:bg-[#8A5820] text-white text-xs font-bold uppercase tracking-wider hover:opacity-95 disabled:opacity-45 cursor-pointer"
                    >
                      {busyKey === 'confirm-orders'
                        ? 'Placing Orders...'
                        : `Confirm & Place Orders · ${formatKoboToNaira(displayedTotalKobo)}`}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={
                      isSuspended ||
                      busyKey === 'start-session' ||
                      cart.hasAvailabilityIssues ||
                      cart.hasExpiredReferrals ||
                      uncoveredSellerItems.length > 0
                    }
                    onClick={handleStartCheckoutSession}
                    className="w-full h-11 px-4 rounded-xl bg-[#2E5339] dark:bg-[#3A6B49] text-white text-xs font-bold uppercase tracking-wider hover:opacity-95 disabled:opacity-45 cursor-pointer"
                  >
                    {busyKey === 'start-session'
                      ? 'Preparing Checkout Session...'
                      : 'Review & Lock Checkout Session'}
                  </button>
                )}

                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <ShieldCheck className="w-4 h-4 text-[#5C7C5D] shrink-0" aria-hidden="true" />
                  <span>
                    10-day Seller fulfilment SLA · Server-verified pricing &amp; stock on every
                    order
                  </span>
                </div>
              </section>
            </aside>
          </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
