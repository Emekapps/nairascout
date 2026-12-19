'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  CheckCircle2,
  Mail,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  X,
} from '@/components/icons';
import type {
  BuyerAddressDTO,
  MarketplaceOrder,
  NairaScoutSnapshot,
  NigerianLgaDTO,
  NigerianStateDTO,
  ProductListing,
  ProductReferralEvent,
} from '@/lib/nairascout-store';
import {
  isStateCoveredBySeller,
  normalizeNigerianPhone,
  type DeliveryAddressInput,
  type DeliveryMethod,
} from '@/lib/buyer-commerce';
import { NIGERIAN_STATES_SEED } from '@/lib/constants/nigeria-and-categories';
import { formatKoboToNaira } from '@/lib/commission-engine';
import {
  createSupabaseBrowserClient,
  isSupabaseBrowserConfigured,
} from '@/lib/supabase/client';
import ProductImage from './ProductImage';

interface LiveListingAvailability {
  available: boolean;
  reason?: string | null;
  priceKobo: number;
  deliveryFeeKobo: number;
  stock: number;
  availabilityStatus: string;
  isStorePaused: boolean;
}

export interface CheckoutConfirmPayload {
  productListingId: string;
  quantity: number;
  referralEventId: string | null;
  allowDirectFallback?: boolean;
  deliveryMethod?: DeliveryMethod;
  addressId?: string | null;
  inlineAddress?: DeliveryAddressInput | null;
}

interface CheckoutDrawerProps {
  authenticated: boolean;
  session: {
    product: ProductListing;
    referralEvent: ProductReferralEvent | null;
    initialQuantity?: number;
    selectedVariantLabel?: string | null;
  } | null;
  buyerAddresses?: BuyerAddressDTO[];
  states?: NigerianStateDTO[];
  lgas?: NigerianLgaDTO[];
  onClose: () => void;
  onOtpAuthenticated: (snapshot: NairaScoutSnapshot) => void;
  onCartUpdated?: (snapshot: NairaScoutSnapshot) => void;
  onConfirmOrder: (payload: CheckoutConfirmPayload) => Promise<MarketplaceOrder | null>;
}

export default function CheckoutDrawer({
  authenticated,
  session,
  buyerAddresses = [],
  states,
  lgas = [],
  onClose,
  onOtpAuthenticated,
  onCartUpdated,
  onConfirmOrder,
}: CheckoutDrawerProps) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(() =>
    Math.max(1, Math.min(session?.product.stock ?? 1, session?.initialQuantity ?? 1))
  );
  const [submitting, setSubmitting] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addedToCartMsg, setAddedToCartMsg] = useState<string | null>(null);
  const [cartErrorMsg, setCartErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<MarketplaceOrder | null>(null);
  const [liveAvailabilityState, setLiveAvailabilityState] = useState<{
    productId: string;
    data: LiveListingAvailability;
  } | null>(null);
  const [availabilityErrorState, setAvailabilityErrorState] = useState<{
    productId: string;
    message: string;
  } | null>(null);

  const [allowDirectFallback, setAllowDirectFallback] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('DELIVERY');
  const [selectedAddressId, setSelectedAddressId] = useState<string>(() => {
    const def = buyerAddresses.find((a) => a.isDefault);
    return def?.id || buyerAddresses[0]?.id || '';
  });
  const [useInlineAddressChoice, setUseInlineAddressChoice] = useState<boolean | null>(null);
  const useInlineAddress = useInlineAddressChoice ?? buyerAddresses.length === 0;
  const [inlineRecipient, setInlineRecipient] = useState('');
  const [inlinePhone, setInlinePhone] = useState('');
  const [inlineLine1, setInlineLine1] = useState('');
  const [inlineLine2, setInlineLine2] = useState('');
  const [inlineCity, setInlineCity] = useState('');
  const [inlineState, setInlineState] = useState('Lagos');
  const [inlineLga, setInlineLga] = useState('');
  const [inlineLandmark, setInlineLandmark] = useState('');
  const [formValidationError, setFormValidationError] = useState<string | null>(null);

  const [otpEmail, setOtpEmail] = useState('');
  const [otpDisplayName, setOtpDisplayName] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpStep, setOtpStep] = useState<'email' | 'code'>('email');
  const [otpInfo, setOtpInfo] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpBusy, setOtpBusy] = useState(false);

  const [conflictingCheckout, setConflictingCheckout] = useState<{
    sessionId: string;
    status: string;
    protectionExpiresAt: string;
    productListingId: string;
  } | null>(null);
  const [conflictBusy, setConflictBusy] = useState<'resume' | 'cancel' | null>(null);
  const [conflictFeedback, setConflictFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const sessionProductId = session?.product.id ?? null;

  const stateList = useMemo(
    () => (states && states.length > 0 ? states : NIGERIAN_STATES_SEED),
    [states]
  );

  const lgaOptions = useMemo(() => {
    const selectedStateObj = stateList.find(
      (s) => s.name.toLowerCase() === inlineState.toLowerCase()
    );
    if (!selectedStateObj) return [];
    return lgas.filter(
      (l) =>
        l.stateCode === selectedStateObj.code ||
        l.stateName.toLowerCase() === selectedStateObj.name.toLowerCase()
    );
  }, [stateList, lgas, inlineState]);

  // NS-PRD9-011 & NS-PRD9-013: Live availability/price revalidation + CHECKOUT_INITIATED event
  useEffect(() => {
    if (!sessionProductId) return;
    let cancelled = false;

    void fetch(`/api/marketplace/availability?listingId=${encodeURIComponent(sessionProductId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: LiveListingAvailability | null) => {
        if (cancelled || !data) return;
        setLiveAvailabilityState({ productId: sessionProductId, data });
        if (!data.available) {
          setAvailabilityErrorState({
            productId: sessionProductId,
            message: data.reason || 'This listing is currently unavailable for purchase.',
          });
        } else if (data.stock > 0) {
          setQuantity((q) => Math.max(1, Math.min(data.stock, q)));
        }
      })
      .catch(() => undefined);

    void fetch('/api/marketplace/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'NairaScout',
      },
      keepalive: true,
      body: JSON.stringify({
        eventType: 'CHECKOUT_INITIATED',
        productListingId: sessionProductId,
        sourceSurface: 'checkout_drawer',
      }),
    }).catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [sessionProductId]);

  // NS-G8.9 & Approved Decision A4: Check for unexpired active or 7-day protected abandoned checkout for this product
  useEffect(() => {
    if (!authenticated || !sessionProductId) return;
    let cancelled = false;

    void fetch('/api/attribution', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: {
        abandonedCheckouts?: Array<{
          sessionId: string;
          status: string;
          protectionExpiresAt: string;
          productListingIds: string[];
        }>;
      } | null) => {
        if (cancelled || !data) return;
        const match = (data.abandonedCheckouts || []).find((c) =>
          Array.isArray(c.productListingIds) && c.productListingIds.includes(sessionProductId)
        );
        setConflictingCheckout(
          match
            ? {
                sessionId: String(match.sessionId),
                status: String(match.status || 'ABANDONED_PROTECTED'),
                protectionExpiresAt: String(match.protectionExpiresAt || ''),
                productListingId: sessionProductId,
              }
            : null
        );
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [authenticated, sessionProductId]);

  if (!session) return null;

  const { product, referralEvent } = session;
  const pickupSupported = Boolean(product.deliveryCoverage?.pickupAvailable);
  const effectiveDeliveryMethod: DeliveryMethod =
    deliveryMethod === 'PICKUP' && pickupSupported ? 'PICKUP' : 'DELIVERY';

  const liveAvailability =
    liveAvailabilityState?.productId === product.id ? liveAvailabilityState.data : null;
  const availabilityError =
    availabilityErrorState?.productId === product.id ? availabilityErrorState.message : null;
  const effectiveUnitPriceKobo = liveAvailability?.priceKobo ?? product.priceKobo;
  const rawDeliveryFeeKobo = liveAvailability?.deliveryFeeKobo ?? product.deliveryFeeKobo;
  const effectiveDeliveryFeeKobo = effectiveDeliveryMethod === 'PICKUP' ? 0 : rawDeliveryFeeKobo;
  const effectiveMaxStock = Math.max(0, liveAvailability?.stock ?? product.stock);
  const checkoutBlockedByAvailability =
    liveAvailability !== null && (!liveAvailability.available || effectiveMaxStock < quantity);
  const priceChanged =
    liveAvailability !== null &&
    (liveAvailability.priceKobo !== product.priceKobo ||
      liveAvailability.deliveryFeeKobo !== product.deliveryFeeKobo);

  const referralIsExpiredOrInactive =
    Boolean(referralEvent) && referralEvent?.status !== 'active';
  const effectiveReferralEvent =
    allowDirectFallback || referralIsExpiredOrInactive ? null : referralEvent;
  const isReferral = Boolean(effectiveReferralEvent);

  const selectedSavedAddress =
    buyerAddresses.find((a) => a.id === selectedAddressId) ??
    buyerAddresses.find((a) => a.isDefault) ??
    buyerAddresses[0] ??
    null;
  const activeSavedAddressId = selectedSavedAddress?.id ?? '';
  const activeDeliveryState = useInlineAddress
    ? inlineState
    : selectedSavedAddress?.state || '';
  const coverageStates = product.deliveryCoverage?.states;
  const stateOutsideCoverage =
    effectiveDeliveryMethod === 'DELIVERY' &&
    Boolean(activeDeliveryState) &&
    !isStateCoveredBySeller(coverageStates, activeDeliveryState);

  const merchTotalKobo = effectiveUnitPriceKobo * quantity;
  const totalChargedKobo = merchTotalKobo + effectiveDeliveryFeeKobo;
  const supabaseConfigured = isSupabaseBrowserConfigured();

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(null);
    setOtpInfo(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setOtpError('Supabase Auth is not configured.');
      return;
    }

    setOtpBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: otpEmail.trim(),
        options: {
          shouldCreateUser: true,
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: otpDisplayName.trim() ? { display_name: otpDisplayName.trim() } : undefined,
        },
      });
      if (error) {
        setOtpError(error.message);
      } else {
        setOtpInfo(`6-digit OTP code sent to ${otpEmail.trim()}.`);
        setOtpStep('code');
      }
    } finally {
      setOtpBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(null);
    setOtpInfo(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setOtpError('Supabase Auth is not configured.');
      return;
    }

    setOtpBusy(true);
    try {
      const { data: verifyData, error } = await supabase.auth.verifyOtp({
        email: otpEmail.trim(),
        token: otpCode.trim(),
        type: 'email',
      });
      if (error) {
        setOtpError(error.message);
        return;
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'NairaScout',
      };
      if (verifyData.session?.access_token) {
        headers.Authorization = `Bearer ${verifyData.session.access_token}`;
      }

      const res = await fetch('/api/auth/provision', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          displayName: otpDisplayName.trim() || undefined,
          referralEventId: referralEvent?.id ?? null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOtpError(data.error || 'Could not provision account in PostgreSQL.');
      } else if (data.snapshot) {
        onOtpAuthenticated(data.snapshot);
      }
    } finally {
      setOtpBusy(false);
    }
  };

  const handleAddToCart = async () => {
    setCartErrorMsg(null);
    setAddedToCartMsg(null);

    if (!authenticated) {
      const currentPath =
        typeof window !== 'undefined'
          ? `${window.location.pathname}${window.location.search}`
          : `/products/${encodeURIComponent(product.id)}`;
      window.location.href = `/auth/login?next=${encodeURIComponent(currentPath)}`;
      return;
    }

    setAddingToCart(true);
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({
          productListingId: product.id,
          quantity,
          selectedVariantLabel: session.selectedVariantLabel ?? null,
          referralEventId: effectiveReferralEvent?.id ?? null,
          switchToDirect: allowDirectFallback || referralIsExpiredOrInactive,
          mode: 'add',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCartErrorMsg(data.error || 'Could not add item to cart.');
      } else {
        if (data.snapshot) {
          onCartUpdated?.(data.snapshot);
          onOtpAuthenticated(data.snapshot);
        }
        setAddedToCartMsg(`Added ${quantity} × ${product.title} to your Shopping Cart.`);
      }
    } catch {
      setCartErrorMsg('Network error while adding item to cart.');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleCheckout = async () => {
    setFormValidationError(null);
    setAvailabilityErrorState(null);

    if (effectiveDeliveryMethod === 'DELIVERY') {
      if (!useInlineAddress && selectedSavedAddress) {
        if (!isStateCoveredBySeller(coverageStates, selectedSavedAddress.state)) {
          setFormValidationError(
            `This Seller delivers to ${(coverageStates ?? ['Nationwide']).join(', ')}. Choose another address or switch to Store Pickup.`
          );
          return;
        }
      } else {
        const phoneCheck = normalizeNigerianPhone(inlinePhone);
        if (inlineRecipient.trim().length < 2) {
          setFormValidationError('Recipient full name is required for delivery.');
          return;
        }
        if (!phoneCheck.valid) {
          setFormValidationError(phoneCheck.error || 'Valid Nigerian phone number is required.');
          return;
        }
        if (inlineLine1.trim().length < 5) {
          setFormValidationError('Street delivery address must be at least 5 characters.');
          return;
        }
        if (!inlineCity.trim() || !inlineState.trim() || !inlineLga.trim()) {
          setFormValidationError('City, State, and LGA are required for delivery.');
          return;
        }
        if (!isStateCoveredBySeller(coverageStates, inlineState)) {
          setFormValidationError(
            `Seller does not deliver to ${inlineState}. Covered states: ${(coverageStates ?? ['Nationwide']).join(', ')}.`
          );
          return;
        }
      }
    }

    setSubmitting(true);
    try {
      const checkRes = await fetch(
        `/api/marketplace/availability?listingId=${encodeURIComponent(product.id)}`
      );
      if (checkRes.ok) {
        const fresh = (await checkRes.json()) as LiveListingAvailability;
        setLiveAvailabilityState({ productId: product.id, data: fresh });
        if (!fresh.available) {
          setAvailabilityErrorState({
            productId: product.id,
            message: fresh.reason || 'Listing is no longer available.',
          });
          setSubmitting(false);
          return;
        }
        if (quantity > fresh.stock) {
          setAvailabilityErrorState({
            productId: product.id,
            message: `Only ${fresh.stock} unit(s) remaining in stock.`,
          });
          setQuantity(Math.max(1, fresh.stock));
          setSubmitting(false);
          return;
        }
      }
    } catch {
      // Server checkout endpoint still executes authoritative transactional stock check
    }

    // Re-check for unexpired active/abandoned checkout conflict right before placing order (Decision A4 / G8.9)
    try {
      const attrRes = await fetch('/api/attribution', { cache: 'no-store' });
      if (attrRes.ok) {
        const attrData = (await attrRes.json()) as {
          abandonedCheckouts?: Array<{
            sessionId: string;
            status: string;
            protectionExpiresAt: string;
            productListingIds: string[];
          }>;
        };
        const match = (attrData.abandonedCheckouts || []).find(
          (c) => Array.isArray(c.productListingIds) && c.productListingIds.includes(product.id)
        );
        if (match) {
          setConflictingCheckout({
            sessionId: String(match.sessionId),
            status: String(match.status || 'ABANDONED_PROTECTED'),
            protectionExpiresAt: String(match.protectionExpiresAt || ''),
            productListingId: product.id,
          });
          setConflictFeedback({
            type: 'err',
            text: `You have an unexpired checkout session (${match.sessionId}) for this product. Resume or cancel it before placing a new order.`,
          });
          setSubmitting(false);
          return;
        }
      }
    } catch {
      // Proceed to server check if attribution read fails
    }

    const order = await onConfirmOrder({
      productListingId: product.id,
      quantity,
      referralEventId: effectiveReferralEvent?.id ?? null,
      allowDirectFallback: allowDirectFallback || referralIsExpiredOrInactive,
      deliveryMethod: effectiveDeliveryMethod,
      addressId:
        effectiveDeliveryMethod === 'DELIVERY' && !useInlineAddress && selectedSavedAddress
          ? selectedSavedAddress.id
          : null,
      inlineAddress:
        effectiveDeliveryMethod === 'DELIVERY' && (useInlineAddress || !selectedSavedAddress)
          ? {
              recipientName: inlineRecipient.trim(),
              phone: inlinePhone.trim(),
              addressLine1: inlineLine1.trim(),
              addressLine2: inlineLine2.trim() || null,
              city: inlineCity.trim(),
              state: inlineState.trim(),
              lga: inlineLga.trim(),
              landmark: inlineLandmark.trim() || null,
            }
          : null,
    });
    if (order) {
      setConfirmedOrder(order);
    }
    setSubmitting(false);
  };

  const handleResetAndClose = () => {
    setConfirmedOrder(null);
    setQuantity(1);
    setOtpStep('email');
    setOtpCode('');
    setOtpError(null);
    setOtpInfo(null);
    setAddedToCartMsg(null);
    setCartErrorMsg(null);
    setFormValidationError(null);
    setConflictFeedback(null);
    onClose();
  };

  const activeConflict =
    conflictingCheckout && conflictingCheckout.productListingId === product.id
      ? conflictingCheckout
      : null;

  const handleResolveConflictingCheckout = async (action: 'resume' | 'cancel') => {
    if (!activeConflict) return;
    setConflictBusy(action);
    setConflictFeedback(null);
    try {
      const res = await fetch('/api/checkout/session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({
          action,
          sessionId: activeConflict.sessionId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setConflictFeedback({
          type: 'err',
          text: data.error || `Could not ${action} existing checkout.`,
        });
        return;
      }
      setConflictingCheckout(null);
      if (action === 'resume') {
        handleResetAndClose();
        router.push('/cart');
      } else {
        setConflictFeedback({
          type: 'ok',
          text: 'Previous checkout cancelled and attribution lock released. You can place a new order now.',
        });
      }
    } catch {
      setConflictFeedback({
        type: 'err',
        text: `Network error while trying to ${action} the existing checkout.`,
      });
    } finally {
      setConflictBusy(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Checkout Session"
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex justify-end"
    >
      <div className="bg-card text-card-foreground w-full max-w-lg h-full overflow-y-auto border-l border-border p-6 flex flex-col justify-between gap-6">
        {confirmedOrder ? (
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 text-success">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                <span className="font-sans text-xs font-semibold uppercase tracking-wider">
                  Order Confirmed
                </span>
              </div>
              <button
                type="button"
                onClick={handleResetAndClose}
                aria-label="Close receipt"
                className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h2 className="font-sans text-xl font-bold text-foreground">
                {confirmedOrder.id} — Order Recorded
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Seller fulfilment SLA: 10 calendar days. Commissions remain Pending until Buyer
                delivery confirmation (or 72-hour completion window) and dispute checks pass.
              </p>
            </div>

            <div className="bg-muted/50 border border-border rounded-2xl p-5 space-y-3 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Origin Classification</span>
                <span className="font-numeric font-semibold text-foreground text-right">
                  {confirmedOrder.attributionType === 'referral_card'
                    ? `Purchase via Referral (${confirmedOrder.referralEventId})`
                    : 'Direct Marketplace'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Fulfilment Method</span>
                <span className="font-semibold text-foreground text-right">
                  {confirmedOrder.deliveryMethod === 'PICKUP'
                    ? `Store Pickup${confirmedOrder.pickupArea ? ` (${confirmedOrder.pickupArea})` : ''}`
                    : 'Delivery'}
                </span>
              </div>
              {confirmedOrder.deliveryAddressSnapshot && (
                <div className="pt-2 border-t border-border/70 text-xs text-muted-foreground space-y-0.5">
                  <p className="font-semibold text-foreground">
                    {confirmedOrder.deliveryAddressSnapshot.recipientName} ·{' '}
                    {confirmedOrder.deliveryAddressSnapshot.phone}
                  </p>
                  <p>
                    {confirmedOrder.deliveryAddressSnapshot.addressLine1}
                    {confirmedOrder.deliveryAddressSnapshot.addressLine2
                      ? `, ${confirmedOrder.deliveryAddressSnapshot.addressLine2}`
                      : ''}
                  </p>
                  <p>
                    {confirmedOrder.deliveryAddressSnapshot.city},{' '}
                    {confirmedOrder.deliveryAddressSnapshot.lga},{' '}
                    {confirmedOrder.deliveryAddressSnapshot.state}
                  </p>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Eligible Merchandise</span>
                <span className="font-numeric font-medium tabular-nums">
                  {formatKoboToNaira(confirmedOrder.eligibleMerchandiseKobo)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery (Excluded from pool)</span>
                <span className="font-numeric font-medium tabular-nums">
                  {formatKoboToNaira(confirmedOrder.deliveryFeeKobo)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-border font-bold">
                <span>Total Charged</span>
                <span className="font-numeric tabular-nums">
                  {formatKoboToNaira(confirmedOrder.totalChargedKobo)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Link
                href={`/orders/${encodeURIComponent(confirmedOrder.id)}`}
                onClick={handleResetAndClose}
                className="py-3 px-4 text-center text-xs font-bold uppercase tracking-wider text-white bg-[#2E5339] dark:bg-[#3A6B49] rounded-xl hover:opacity-95"
              >
                Track Order Details
              </Link>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-foreground bg-muted border border-border rounded-xl hover:bg-muted/80 cursor-pointer"
              >
                Done &amp; Return
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div>
                  <h2 className="font-sans text-xl font-bold text-foreground">Checkout Session</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {isReferral
                      ? `Attributed to Referral Card ${effectiveReferralEvent?.id}`
                      : 'Direct Marketplace Listing Purchase'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  aria-label="Close checkout"
                  className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Attribution Banner & Explicit Expired Fallback */}
              <div
                className={`p-4 rounded-2xl border text-xs space-y-2 ${
                  isReferral
                    ? 'bg-accent border-primary-border/40 text-accent-foreground'
                    : 'bg-muted/60 border-border text-muted-foreground'
                }`}
              >
                <p className="font-sans font-semibold">
                  {isReferral
                    ? `Referral-Card Attribution Active (${effectiveReferralEvent?.id})`
                    : 'Direct Marketplace Purchase (₦0 Referral Pool)'}
                </p>
                <p>
                  {isReferral
                    ? `Referred by @${effectiveReferralEvent?.senderHandle}. Attribution is preserved across Email OTP verification and checkout.`
                    : referralIsExpiredOrInactive
                      ? 'This referral card has expired or been converted. Your checkout will proceed as a Direct Marketplace purchase.'
                      : 'Checkout was initiated from the general marketplace feed, so no referral commission will be generated.'}
                </p>
                {referralEvent && referralEvent.status === 'active' && !allowDirectFallback && (
                  <button
                    type="button"
                    onClick={() => setAllowDirectFallback(true)}
                    className="text-[11px] font-semibold underline text-foreground cursor-pointer"
                  >
                    Prefer Direct Marketplace Purchase instead?
                  </button>
                )}
                {referralEvent && referralEvent.status === 'active' && allowDirectFallback && (
                  <button
                    type="button"
                    onClick={() => setAllowDirectFallback(false)}
                    className="text-[11px] font-semibold underline text-foreground cursor-pointer"
                  >
                    Restore Referral Attribution ({referralEvent.id})
                  </button>
                )}
              </div>

              {/* NS-G8.9 & Decision A4: Unexpired Active / Abandoned Checkout Conflict Prompt */}
              {activeConflict && (
                <div
                  role="alert"
                  className="p-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 text-xs text-amber-900 dark:text-amber-200 space-y-3"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="space-y-1">
                      <p className="font-semibold">
                        Unexpired Checkout Session Found ({activeConflict.sessionId})
                      </p>
                      <p className="leading-relaxed">
                        You already have an active or 7-day protected abandoned checkout for this
                        product
                        {activeConflict.protectionExpiresAt
                          ? ` (protected until ${new Date(
                              activeConflict.protectionExpiresAt
                            ).toLocaleDateString('en-NG')})`
                          : ''}
                        . Resume it or cancel it before starting a new checkout.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={conflictBusy !== null}
                      onClick={() => handleResolveConflictingCheckout('resume')}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#2E5339] text-[#FFFFFF] dark:bg-[#3A6B49] hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    >
                      {conflictBusy === 'resume' ? 'Resuming...' : 'Resume Existing Checkout'}
                    </button>
                    <button
                      type="button"
                      disabled={conflictBusy !== null}
                      onClick={() => handleResolveConflictingCheckout('cancel')}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-card text-foreground border border-border hover:bg-muted disabled:opacity-50 cursor-pointer"
                    >
                      {conflictBusy === 'cancel' ? 'Cancelling...' : 'Cancel Previous Checkout'}
                    </button>
                  </div>
                </div>
              )}

              {conflictFeedback && (
                <div
                  role="status"
                  className={`p-3 rounded-2xl border text-xs font-medium ${
                    conflictFeedback.type === 'ok'
                      ? 'bg-[#F2F6F2] dark:bg-[#1F2E24] border-[#5C7C5D]/40 text-[#2E5339] dark:text-[#6E9470]'
                      : 'bg-destructive/10 border-destructive/30 text-destructive'
                  }`}
                >
                  {conflictFeedback.text}
                </div>
              )}

              {/* Live Availability / Price Revalidation Warning */}
              {(availabilityError ||
                checkoutBlockedByAvailability ||
                priceChanged ||
                formValidationError) && (
                <div className="p-3.5 rounded-2xl border border-amber-500/40 bg-amber-500/10 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-0.5">
                    {formValidationError && <p className="font-semibold">{formValidationError}</p>}
                    {availabilityError ? (
                      <p className="font-semibold">{availabilityError}</p>
                    ) : checkoutBlockedByAvailability ? (
                      <p className="font-semibold">
                        {liveAvailability?.reason || 'Insufficient stock or listing paused.'}
                      </p>
                    ) : null}
                    {priceChanged && (
                      <p>
                        Seller updated pricing while you were viewing. Latest total:{' '}
                        <strong className="font-numeric tabular-nums">
                          {formatKoboToNaira(totalChargedKobo)}
                        </strong>
                        .
                      </p>
                    )}
                  </div>
                </div>
              )}

              {addedToCartMsg && (
                <div className="p-3.5 rounded-2xl border border-[#5C7C5D]/40 bg-[#F2F6F2] dark:bg-[#1F2E24] text-xs text-foreground flex items-center justify-between gap-2">
                  <span>{addedToCartMsg}</span>
                  <Link
                    href="/cart"
                    onClick={handleResetAndClose}
                    className="font-bold text-[#2E5339] dark:text-[#6E9470] underline shrink-0"
                  >
                    View Cart →
                  </Link>
                </div>
              )}
              {cartErrorMsg && (
                <div className="p-3 rounded-xl border border-destructive/30 bg-destructive/10 text-xs text-destructive">
                  {cartErrorMsg}
                </div>
              )}

              {/* Product Item */}
              <div className="flex gap-4 items-center">
                <div className="w-24 h-20 rounded-xl overflow-hidden shrink-0">
                  <ProductImage
                    src={product.imageUrl}
                    alt={product.title}
                    category={product.category}
                    className="w-full h-full"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-sans text-base font-semibold text-foreground truncate">
                    {product.title}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Seller: {product.sellerName}
                    {session.selectedVariantLabel ? ` · Option: ${session.selectedVariantLabel}` : ''}
                  </p>
                  <p className="mt-1 font-numeric text-sm font-bold text-foreground tabular-nums">
                    {formatKoboToNaira(effectiveUnitPriceKobo)} each
                  </p>
                </div>
              </div>

              {/* Quantity Stepper */}
              <div className="flex items-center justify-between py-3 border-y border-border">
                <span className="text-sm font-medium text-foreground">Quantity</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-9 h-9 flex items-center justify-center border border-border rounded-lg hover:bg-muted cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-numeric text-sm font-semibold w-6 text-center tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(Math.max(1, effectiveMaxStock), q + 1))}
                    aria-label="Increase quantity"
                    className="w-9 h-9 flex items-center justify-center border border-border rounded-lg hover:bg-muted cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Delivery vs Pickup Selection & Nigerian Delivery Address */}
              {authenticated && (
                <div className="space-y-3 bg-[#F7F5F0] dark:bg-[#222925] border border-border rounded-2xl p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-foreground uppercase tracking-wider">
                      Fulfilment &amp; Delivery Address
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      Covers: {(coverageStates ?? ['Nationwide']).join(', ')}
                    </span>
                  </div>

                  {pickupSupported && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setDeliveryMethod('DELIVERY')}
                        className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                          effectiveDeliveryMethod === 'DELIVERY'
                            ? 'bg-[#2E5339] dark:bg-[#3A6B49] text-white border-[#2E5339]'
                            : 'bg-card text-foreground border-border'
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
                            : 'bg-card text-foreground border-border'
                        }`}
                      >
                        <Store className="w-3.5 h-3.5" aria-hidden="true" />
                        Pickup (₦0)
                      </button>
                    </div>
                  )}

                  {effectiveDeliveryMethod === 'PICKUP' ? (
                    <div className="p-3 rounded-xl bg-card border border-border text-xs space-y-1">
                      <p className="font-semibold text-foreground flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#2E5339] dark:text-[#6E9470]" />
                        Seller Store Pickup
                      </p>
                      <p className="text-muted-foreground">
                        Pickup Area:{' '}
                        {product.deliveryCoverage?.pickupArea || product.sellerCity}
                        . Delivery fee waived (₦0.00).
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {buyerAddresses.length > 0 && (
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-foreground">
                            {useInlineAddress ? 'Enter delivery address' : 'Saved delivery address'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setUseInlineAddressChoice(!useInlineAddress)}
                            className="text-xs font-semibold text-[#2E5339] dark:text-[#6E9470] underline cursor-pointer"
                          >
                            {useInlineAddress ? 'Use saved address' : '+ Enter different address'}
                          </button>
                        </div>
                      )}

                      {!useInlineAddress && buyerAddresses.length > 0 ? (
                        <div className="space-y-2">
                          {buyerAddresses.map((addr) => (
                            <label
                              key={addr.id}
                              className={`block p-3 rounded-xl border text-xs cursor-pointer transition-colors ${
                                activeSavedAddressId === addr.id
                                  ? 'border-2 border-[#5C7C5D] bg-[#F2F6F2] dark:bg-[#1F2E24]'
                                  : 'border-border bg-card'
                              }`}
                            >
                              <div className="flex items-start gap-2">
                                <input
                                  type="radio"
                                  name="checkout-saved-address"
                                  checked={activeSavedAddressId === addr.id}
                                  onChange={() => setSelectedAddressId(addr.id)}
                                  className="mt-0.5"
                                />
                                <div className="min-w-0 flex-1 space-y-0.5">
                                  <p className="font-bold text-foreground">
                                    {addr.label} · {addr.recipientName} ({addr.phone})
                                  </p>
                                  <p className="text-muted-foreground">
                                    {addr.addressLine1}, {addr.city}, {addr.lga}, {addr.state}
                                  </p>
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
                            className="px-3 py-2 bg-card border border-input rounded-xl text-foreground"
                          />
                          <input
                            type="tel"
                            value={inlinePhone}
                            onChange={(e) => setInlinePhone(e.target.value)}
                            placeholder="Nigerian phone (e.g. 08012345678) *"
                            className="px-3 py-2 bg-card border border-input rounded-xl text-foreground"
                          />
                          <input
                            type="text"
                            value={inlineLine1}
                            onChange={(e) => setInlineLine1(e.target.value)}
                            placeholder="Street address / House No. *"
                            className="sm:col-span-2 px-3 py-2 bg-card border border-input rounded-xl text-foreground"
                          />
                          <input
                            type="text"
                            value={inlineLine2}
                            onChange={(e) => setInlineLine2(e.target.value)}
                            placeholder="Apartment / Estate / Landmark (optional)"
                            className="sm:col-span-2 px-3 py-2 bg-card border border-input rounded-xl text-foreground"
                          />
                          <select
                            value={inlineState}
                            onChange={(e) => {
                              setInlineState(e.target.value);
                              setInlineLga('');
                            }}
                            aria-label="Delivery State"
                            className="px-3.5 py-2 bg-card border border-input rounded-xl text-foreground"
                          >
                            {stateList.map((s) => (
                              <option key={s.code} value={s.name}>
                                {s.name}
                              </option>
                            ))}
                          </select>
                          {lgaOptions.length > 0 ? (
                            <select
                              value={inlineLga}
                              onChange={(e) => setInlineLga(e.target.value)}
                              aria-label="Delivery LGA"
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
                              value={inlineLga}
                              onChange={(e) => setInlineLga(e.target.value)}
                              placeholder="LGA *"
                              className="px-3 py-2 bg-card border border-input rounded-xl text-foreground"
                            />
                          )}
                          <input
                            type="text"
                            value={inlineCity}
                            onChange={(e) => setInlineCity(e.target.value)}
                            placeholder="City / Town *"
                            className="px-3 py-2 bg-card border border-input rounded-xl text-foreground"
                          />
                          <input
                            type="text"
                            value={inlineLandmark}
                            onChange={(e) => setInlineLandmark(e.target.value)}
                            placeholder="Nearest bus stop / Landmark"
                            className="px-3 py-2 bg-card border border-input rounded-xl text-foreground"
                          />
                        </div>
                      )}

                      {stateOutsideCoverage && (
                        <p className="text-[11px] font-semibold text-destructive">
                          {activeDeliveryState} is outside this Seller&apos;s covered delivery states (
                          {(coverageStates ?? ['Nationwide']).join(', ')}).
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Inline Email OTP Gate via @supabase/ssr */}
              {!authenticated && (
                <div className="bg-muted/50 border border-border rounded-2xl p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-foreground" aria-hidden="true" />
                    <p className="text-xs font-semibold text-foreground">
                      Quick Email OTP Verification to Complete Order
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Verify your email via Supabase Auth to provision your free Scout identity while
                    preserving{' '}
                    {isReferral ? `referral card ${effectiveReferralEvent?.id}` : 'this checkout session'}.
                  </p>

                  {!supabaseConfigured && (
                    <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 p-2 rounded-lg">
                      Supabase Auth is not configured in environment variables yet.
                    </p>
                  )}

                  {otpError && (
                    <p className="text-xs text-destructive font-medium">{otpError}</p>
                  )}

                  {otpInfo && (
                    <p className="text-xs text-success font-medium">{otpInfo}</p>
                  )}

                  {otpStep === 'email' ? (
                    <form onSubmit={handleRequestOtp} className="space-y-2.5">
                      <input
                        type="email"
                        required
                        value={otpEmail}
                        onChange={(e) => setOtpEmail(e.target.value)}
                        placeholder="you@example.com"
                        aria-label="Email address for OTP"
                        className="w-full px-3 py-2 text-sm bg-background border border-input rounded-xl text-foreground"
                      />
                      <input
                        type="text"
                        value={otpDisplayName}
                        onChange={(e) => setOtpDisplayName(e.target.value)}
                        placeholder="Your full name (for new accounts)"
                        aria-label="Full name"
                        className="w-full px-3 py-2 text-sm bg-background border border-input rounded-xl text-foreground"
                      />
                      <button
                        type="submit"
                        disabled={otpBusy || !supabaseConfigured}
                        className="w-full py-2.5 px-3 text-xs font-semibold text-commerce-foreground bg-commerce rounded-xl disabled:opacity-50 cursor-pointer"
                      >
                        {otpBusy ? 'Sending OTP...' : 'Send Email Verification Code'}
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleVerifyOtp} className="space-y-2.5">
                      <input
                        type="text"
                        required
                        maxLength={8}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="Enter 6-digit code"
                        aria-label="OTP code"
                        className="w-full px-3 py-2 font-numeric text-sm bg-background border border-input rounded-xl text-foreground tabular-nums"
                      />
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          disabled={otpBusy}
                          className="flex-1 py-2.5 px-3 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl cursor-pointer"
                        >
                          {otpBusy ? 'Verifying...' : 'Verify & Continue'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOtpStep('email');
                            setOtpInfo(null);
                          }}
                          className="px-3 py-2 text-xs text-muted-foreground border border-border rounded-xl cursor-pointer"
                        >
                          Change Email
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* Totals */}
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Eligible Merchandise Subtotal</span>
                  <span className="font-numeric tabular-nums">
                    {formatKoboToNaira(merchTotalKobo)}
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>
                    {effectiveDeliveryMethod === 'PICKUP'
                      ? 'Store Pickup Fee'
                      : 'Delivery Charge (Excluded from commission)'}
                  </span>
                  <span className="font-numeric tabular-nums">
                    {formatKoboToNaira(effectiveDeliveryFeeKobo)}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-border text-base font-bold text-foreground">
                  <span>Total Due</span>
                  <span className="font-numeric tabular-nums">
                    {formatKoboToNaira(totalChargedKobo)}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-border">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                <span>
                  10-day Seller fulfilment window · Commission calculations executed strictly
                  server-side
                </span>
              </div>
              <button
                type="button"
                disabled={
                  submitting ||
                  !authenticated ||
                  checkoutBlockedByAvailability ||
                  stateOutsideCoverage ||
                  Boolean(activeConflict)
                }
                onClick={handleCheckout}
                className="w-full h-11 px-4 text-xs sm:text-sm font-bold uppercase tracking-wider text-commerce-foreground bg-commerce rounded-xl hover:bg-commerce/90 disabled:opacity-45 cursor-pointer"
              >
                {!authenticated
                  ? 'Verify Email OTP Above to Place Order'
                  : activeConflict
                    ? 'Resume or Cancel Existing Checkout Above'
                    : checkoutBlockedByAvailability
                      ? 'Listing Currently Unavailable'
                      : stateOutsideCoverage
                        ? 'Address Outside Delivery Coverage'
                        : submitting
                          ? 'Processing Order...'
                          : `Complete Order · ${formatKoboToNaira(totalChargedKobo)}`}
              </button>
              <button
                type="button"
                disabled={addingToCart || checkoutBlockedByAvailability}
                onClick={handleAddToCart}
                className="w-full h-10 px-4 text-xs font-bold uppercase tracking-wider text-foreground bg-card border border-border rounded-xl hover:bg-muted disabled:opacity-45 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                {addingToCart
                  ? 'Saving to Cart...'
                  : authenticated
                    ? 'Add to Cart'
                    : 'Sign In to Add to Cart'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
