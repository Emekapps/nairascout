'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Bell,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  ExternalLink,
  Flame,
  Info,
  Minus,
  Play,
  Plus,
  RotateCcw,
  ShareArrow,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  Truck,
  X,
} from '@/components/icons';
import type {
  MarketplaceOrder,
  NairaScoutSnapshot,
  ProductListing,
  ProductReferralEvent,
} from '@/lib/nairascout-store';
import { formatWholeNaira } from '@/lib/commission-engine';
import { getVideoEmbedInfo } from '@/lib/media/video-links';
import { getPdpDiscoveryCollections } from '@/lib/search-filters';
import {
  dismissRecommendationId,
  getDismissedRecommendationIds,
  getServerEmptyIds,
  recordRecentlyViewedProduct,
  subscribeDiscoveryPrefs,
} from '@/lib/discovery-preferences';
import ProductImage from '@/components/ProductImage';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { SiteFooter } from '@/components/layout/SiteFooter';
import CheckoutDrawer, { type CheckoutConfirmPayload } from '@/components/CheckoutDrawer';

function trackPdpEvent(
  eventType: 'PDP_VISIT' | 'BUY_CLICK' | 'SHARE_CLICK',
  productListingId: string
) {
  if (typeof window === 'undefined') return;
  void fetch('/api/marketplace/events', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'NairaScout',
    },
    keepalive: true,
    body: JSON.stringify({
      eventType,
      productListingId,
      sourceSurface: 'pdp',
    }),
  }).catch(() => undefined);
}

// NS-PDP-002 - NS-PDP-008: Dedicated Product Detail Page with Warm Botanical Earth & Forest Olive Design
interface ProductDetailViewProps {
  initialSnapshot: NairaScoutSnapshot;
  product: ProductListing;
  initialReferralEvent: ProductReferralEvent | null;
}

type AccordionKey = 'specs' | 'delivery' | 'returns' | 'seller';

export default function ProductDetailView({
  initialSnapshot,
  product,
  initialReferralEvent,
}: ProductDetailViewProps) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<NairaScoutSnapshot>(initialSnapshot);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [activeVideoIdx, setActiveVideoIdx] = useState<number | null>(null);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const touchStateRef = useRef<{
    startX: number;
    startY: number;
    lockedAxis: 'x' | 'y' | null;
  } | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    () => product.variants?.[0]?.id ?? null
  );
  const [selectedQuantity, setSelectedQuantity] = useState<number>(1);
  const [openAccordions, setOpenAccordions] = useState<Record<AccordionKey, boolean>>({
    specs: true,
    delivery: false,
    returns: false,
    seller: false,
  });
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartAddedNotice, setCartAddedNotice] = useState(false);
  const dismissedIds = useSyncExternalStore(
    subscribeDiscoveryPrefs,
    getDismissedRecommendationIds,
    getServerEmptyIds
  );
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; message: string } | null>(null);

  const liveProduct =
    snapshot.products.find((p) => p.id === product.id) ??
    snapshot.sellerListings.find((p) => p.id === product.id) ??
    product;

  const activeReferralEvent =
    initialReferralEvent && initialReferralEvent.productListingId === liveProduct.id
      ? (snapshot.referralsInbox.find((r) => r.id === initialReferralEvent.id) ??
        initialReferralEvent)
      : null;

  const images =
    liveProduct.imageUrls && liveProduct.imageUrls.length > 0
      ? liveProduct.imageUrls.slice(0, 10)
      : liveProduct.imageUrl
        ? [liveProduct.imageUrl]
        : [];
  const safeImageIdx = images.length > 0 ? Math.min(activeImageIdx, images.length - 1) : 0;
  const videos = liveProduct.videoLinks ?? [];
  const primaryVideo = videos[0] ?? null;
  const activeVideo =
    activeVideoIdx !== null && videos[activeVideoIdx]
      ? getVideoEmbedInfo(videos[activeVideoIdx], { autoplay: true })
      : null;

  const variants = liveProduct.variants ?? [];
  const hasConditionalVariants = variants.length > 1;
  const activeVariant = hasConditionalVariants
    ? (variants.find((v) => v.id === selectedVariantId) ?? variants[0])
    : null;

  const unreadNotificationsCount = (snapshot.notifications ?? []).filter(
    (n) => !(n.isRead ?? n.read)
  ).length;

  useEffect(() => {
    recordRecentlyViewedProduct(liveProduct.id);
    trackPdpEvent('PDP_VISIT', liveProduct.id);
  }, [liveProduct.id]);

  const discoveryCollections = useMemo(
    () => getPdpDiscoveryCollections(liveProduct, snapshot.products, dismissedIds),
    [liveProduct, snapshot.products, dismissedIds]
  );

  const handleOpenCheckout = () => {
    trackPdpEvent('BUY_CLICK', liveProduct.id);
    setCheckoutOpen(true);
  };

  const handleOpenReferTo = () => {
    trackPdpEvent('SHARE_CLICK', liveProduct.id);
    const target =
      hasActiveReferral && activeReferralEvent
        ? `/refer-to/${encodeURIComponent(liveProduct.id)}?upstreamRef=${encodeURIComponent(activeReferralEvent.id)}`
        : `/refer-to/${encodeURIComponent(liveProduct.id)}`;
    router.push(target);
  };

  useEffect(() => {
    if (!activeReferralEvent?.id) return;
    if (!snapshot.authenticated && typeof document !== 'undefined') {
      document.cookie = `ns_ref_event=${encodeURIComponent(activeReferralEvent.id)}; path=/; max-age=2592000; SameSite=Lax`;
      if (activeReferralEvent.senderHandle) {
        document.cookie = `ns_ref_scout=${encodeURIComponent(activeReferralEvent.senderHandle)}; path=/; max-age=2592000; SameSite=Lax`;
      }
    }
    void fetch('/api/nairascout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'NairaScout',
      },
      body: JSON.stringify({
        action: 'mark_referral_opened',
        referralEventId: activeReferralEvent.id,
        claimSource: 'LINK_VISIT',
      }),
    }).catch(() => undefined);
  }, [activeReferralEvent?.id, activeReferralEvent?.senderHandle, snapshot.authenticated]);

  const showFeedback = (type: 'ok' | 'err', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => {
      setFeedback((prev) => (prev?.message === message ? null : prev));
    }, 5000);
  };

  const callApi = async (body: Record<string, unknown>) => {
    const res = await fetch('/api/nairascout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'NairaScout',
      },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      showFeedback('err', data.error || 'Action could not be completed.');
      return null;
    }
    if (data.snapshot) {
      setSnapshot(data.snapshot);
    }
    return data;
  };

  const handleAddToCartFromPdp = async () => {
    if (!snapshot.authenticated) {
      const nextUrl =
        typeof window !== 'undefined'
          ? `${window.location.pathname}${window.location.search}`
          : `/products/${encodeURIComponent(liveProduct.id)}`;
      router.push(`/auth/login?next=${encodeURIComponent(nextUrl)}`);
      return;
    }

    setAddingToCart(true);
    setCartAddedNotice(false);
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({
          productListingId: liveProduct.id,
          quantity: effectiveQuantity,
          selectedVariantLabel: activeVariant?.label ?? null,
          referralEventId:
            hasActiveReferral && activeReferralEvent ? activeReferralEvent.id : null,
          mode: 'add',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showFeedback('err', data.error || 'Could not add item to cart.');
      } else {
        if (data.snapshot) setSnapshot(data.snapshot);
        setCartAddedNotice(true);
        showFeedback('ok', `Added ${effectiveQuantity} × ${liveProduct.title} to your cart.`);
      }
    } catch {
      showFeedback('err', 'Network error while saving to your cart.');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleConfirmOrder = async (
    payload: CheckoutConfirmPayload
  ): Promise<MarketplaceOrder | null> => {
    const data = await callApi({ action: 'checkout', ...payload });
    if (!data?.order) return null;
    showFeedback(
      'ok',
      `Order ${data.order.id} placed (${
        data.order.attributionType === 'referral_card' ? 'Referral-Attributed' : 'Direct'
      }).`
    );
    return data.order;
  };

  const handleSendReferral = async (payload: {
    productListingId: string;
    recipientScoutIds: string[];
    note: string;
  }): Promise<ProductReferralEvent[] | null> => {
    const data = await callApi({ action: 'refer_product', ...payload });
    const events: ProductReferralEvent[] = Array.isArray(data?.events)
      ? data.events
      : data?.event
        ? [data.event]
        : [];
    if (events.length === 0) return null;
    showFeedback(
      'ok',
      events.length === 1
        ? `Referral card ${events[0].id} sent to @${events[0].recipientHandle}.`
        : `${events.length} referral cards dispatched across your Scouts List.`
    );
    return events;
  };

  const goPrevImage = () => {
    if (images.length <= 1) return;
    setActiveVideoIdx(null);
    setActiveImageIdx((prev) => (prev <= 0 ? images.length - 1 : prev - 1));
  };

  const goNextImage = () => {
    if (images.length <= 1) return;
    setActiveVideoIdx(null);
    setActiveImageIdx((prev) => (prev >= images.length - 1 ? 0 : prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (images.length <= 1) return;
    const touch = e.touches[0];
    if (!touch) return;
    touchStateRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      lockedAxis: null,
    };
    setIsDragging(true);
    setDragOffsetPx(0);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const state = touchStateRef.current;
    if (!state || images.length <= 1) return;
    const touch = e.touches[0];
    if (!touch) return;

    const dx = touch.clientX - state.startX;
    const dy = touch.clientY - state.startY;

    if (!state.lockedAxis) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      state.lockedAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }

    if (state.lockedAxis === 'x') {
      const atStart = safeImageIdx === 0 && dx > 0;
      const atEnd = safeImageIdx === images.length - 1 && dx < 0;
      setDragOffsetPx(atStart || atEnd ? dx * 0.35 : dx);
    }
  };

  const handleTouchEnd = () => {
    const state = touchStateRef.current;
    touchStateRef.current = null;
    setIsDragging(false);

    if (!state || state.lockedAxis !== 'x' || images.length <= 1) {
      setDragOffsetPx(0);
      return;
    }

    const threshold = 40;
    if (dragOffsetPx < -threshold && safeImageIdx < images.length - 1) {
      setActiveVideoIdx(null);
      setActiveImageIdx(safeImageIdx + 1);
    } else if (dragOffsetPx > threshold && safeImageIdx > 0) {
      setActiveVideoIdx(null);
      setActiveImageIdx(safeImageIdx - 1);
    }

    setDragOffsetPx(0);
  };

  const toggleAccordion = (key: AccordionKey) => {
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const refLifecycle = activeReferralEvent?.lifecycleStatus ?? 'ACTIVE';
  const isWithdrawnReferral = refLifecycle === 'WITHDRAWN';
  const isRestrictedReferral = refLifecycle === 'RESTRICTED';
  const isExpiredReferral =
    Boolean(activeReferralEvent) &&
    (activeReferralEvent?.status === 'expired' ||
      refLifecycle === 'EXPIRED' ||
      isWithdrawnReferral ||
      isRestrictedReferral);
  const hasActiveReferral = Boolean(activeReferralEvent && !isExpiredReferral);
  const outOfStock =
    liveProduct.stock <= 0 ||
    liveProduct.availabilityStatus === 'OUT_OF_STOCK' ||
    liveProduct.availabilityStatus === 'TEMPORARILY_UNAVAILABLE' ||
    liveProduct.availabilityStatus === 'DISCONTINUED';
  const unavailableLabel =
    liveProduct.availabilityStatus === 'TEMPORARILY_UNAVAILABLE'
      ? 'Temporarily Unavailable'
      : liveProduct.availabilityStatus === 'DISCONTINUED'
        ? 'Discontinued'
        : 'Out of Stock';
  const isModerationBlocked =
    Boolean(liveProduct.moderationStatus) && liveProduct.moderationStatus !== 'APPROVED';
  const isListingExpired =
    liveProduct.status !== 'PUBLISHED' ||
    (Boolean(liveProduct.expiresAt) && liveProduct.daysRemaining <= 0);
  const storePaused = Boolean(liveProduct.isStorePaused);
  const purchaseDisabled = outOfStock || storePaused || isModerationBlocked || isListingExpired;
  const effectiveQuantity = outOfStock
    ? 1
    : Math.max(1, Math.min(liveProduct.stock, selectedQuantity));
  const merchTotalKobo = liveProduct.priceKobo * effectiveQuantity;
  const totalWithDeliveryKobo = merchTotalKobo + liveProduct.deliveryFeeKobo;
  const unitsSold = liveProduct.unitsSold ?? 0;

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 h-14 sm:h-16 border-b border-border bg-card/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground hover:text-muted-foreground transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Feed
          </Link>

          <Link
            href="/"
            className="hidden sm:inline-block font-brand font-extrabold text-lg tracking-tight text-foreground whitespace-nowrap shrink-0"
          >
            Nairascout
          </Link>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/notifications"
              aria-label={
                unreadNotificationsCount > 0
                  ? `Notifications (${unreadNotificationsCount} unread)`
                  : 'Notifications'
              }
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-border bg-card text-foreground hover:bg-muted transition-colors"
            >
              <Bell className="w-4 h-4" aria-hidden="true" />
              {unreadNotificationsCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#5C7C5D] dark:bg-[#6E9470] text-white font-numeric text-[10px] font-bold tabular-nums flex items-center justify-center shadow-xs"
                >
                  {unreadNotificationsCount > 99 ? '99+' : unreadNotificationsCount}
                </span>
              )}
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`border-b px-4 py-2.5 text-xs font-bold text-center ${
            feedback.type === 'ok'
              ? 'bg-[#F2F6F2] border-[#5C7C5D]/40 text-[#2E5339] dark:bg-[#1F2E24] dark:border-[#6E9470]/40 dark:text-[#F4F2ED]'
              : 'bg-destructive/10 border-destructive/30 text-destructive'
          }`}
        >
          {feedback.message}
        </div>
      )}

      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-5">
        {/* Referral Attribution Banner when arriving via /r/[referralEventId] or ?ref= */}
        {activeReferralEvent && (
          <div className="rounded-2xl border border-[#5C7C5D]/40 bg-[#F2F6F2] dark:border-[#6E9470]/40 dark:bg-[#1F2E24] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 font-bold text-[#2E5339] dark:text-[#F4F2ED]">
                <CheckCircle2
                  className="w-4 h-4 text-[#5C7C5D] dark:text-[#6E9470] shrink-0"
                  aria-hidden="true"
                />
                <span>
                  {isWithdrawnReferral
                    ? `Referral Withdrawn (${activeReferralEvent.id})`
                    : isRestrictedReferral
                      ? `Referral Unavailable (${activeReferralEvent.id})`
                      : isExpiredReferral
                        ? `Referral Card Expired (${activeReferralEvent.id})`
                        : `Referral-Card Attribution Active (${activeReferralEvent.id})`}
                </span>
              </div>
              <p className="text-foreground/90">
                {isRestrictedReferral ? (
                  <>
                    This referral card is no longer active for referral attribution; direct
                    purchase remains available below.
                  </>
                ) : isWithdrawnReferral ? (
                  <>
                    Shared by <span className="font-bold">{activeReferralEvent.senderDisplayName}</span>{' '}
                    (@{activeReferralEvent.senderHandle}). This referral was withdrawn; direct
                    purchase remains available.
                  </>
                ) : (
                  <>
                    Referred by{' '}
                    <span className="font-bold">{activeReferralEvent.senderDisplayName}</span> (@
                    {activeReferralEvent.senderHandle}).{' '}
                    {isExpiredReferral
                      ? 'This referral window has expired; direct purchase remains available.'
                      : 'Purchasing now preserves referral attribution across Email OTP verification and checkout.'}
                  </>
                )}
              </p>
              {activeReferralEvent.note && !isRestrictedReferral && (
                <p className="text-muted-foreground italic">
                  &ldquo;{activeReferralEvent.note}&rdquo;
                </p>
              )}
            </div>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#2E5339] dark:bg-[#3A6B49] text-white font-numeric text-[11px] font-bold shrink-0 self-start sm:self-center">
              {isWithdrawnReferral
                ? 'Withdrawn'
                : isRestrictedReferral
                  ? 'Restricted'
                  : isExpiredReferral
                    ? 'Expired'
                    : '30-Day Window'}
            </span>
          </div>
        )}

        {/* NS-PDP-002, NS-UI-345: Unwrapped Product Detail Grid directly on Warm Ivory / Deep Charcoal canvas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* LEFT COLUMN: Desktop Vertical Strip + Main Showcase; Mobile Main Showcase + Carousel Directly Underneath */}
            <div className="lg:col-span-6 space-y-3 lg:sticky lg:top-24">
              <div className="flex flex-col lg:flex-row gap-3">
                {/* Desktop Vertical Thumbnail Strip (64px x 64px squares on left edge) */}
                {(images.length > 1 || (images.length === 1 && videos.length > 0)) && (
                  <div className="hidden lg:flex lg:flex-col gap-2.5 w-16 shrink-0 max-h-[520px] overflow-y-auto scrollbar-none">
                    {images.map((imgUrl, idx) => {
                      const active = activeVideoIdx === null && safeImageIdx === idx;
                      return (
                        <button
                          key={`desktop-thumb-${idx}`}
                          type="button"
                          onClick={() => {
                            setActiveVideoIdx(null);
                            setActiveImageIdx(idx);
                          }}
                          aria-label={`Select photo ${idx + 1}`}
                          className={`relative w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-[#EDE4D7] dark:bg-[#262E2A] transition-all cursor-pointer ${
                            active
                              ? 'border-2 border-[#5C7C5D] dark:border-[#6E9470] ring-1 ring-[#5C7C5D]/40'
                              : 'border border-border opacity-80 hover:opacity-100'
                          }`}
                        >
                          <ProductImage
                            src={imgUrl}
                            alt={`${liveProduct.title} thumbnail ${idx + 1}`}
                            category={liveProduct.category}
                            className="w-full h-full bg-[#EDE4D7] dark:bg-[#262E2A]"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Main Product Showcase Frame */}
                <div className="flex-1 min-w-0">
                  {activeVideo ? (
                    <div className="relative aspect-square lg:aspect-[4/5] w-full rounded-xl overflow-hidden bg-black">
                      {activeVideo.platform === 'Upload' && activeVideo.embedUrl ? (
                        <video
                          src={activeVideo.embedUrl}
                          controls
                          autoPlay
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : activeVideo.embedUrl ? (
                        <iframe
                          src={activeVideo.embedUrl}
                          title={`${liveProduct.title} video`}
                          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                          allowFullScreen
                          referrerPolicy="strict-origin-when-cross-origin"
                          className="w-full h-full border-0"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white gap-3">
                          <p className="text-xs font-medium text-white/85">
                            Short {activeVideo.platform} link detected. Watch on{' '}
                            {activeVideo.platform}:
                          </p>
                          <a
                            href={activeVideo.safeHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-[#1E241E] text-xs font-bold hover:opacity-90"
                          >
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            Watch on {activeVideo.platform}
                          </a>
                        </div>
                      )}

                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/75 text-white text-[11px] font-bold">
                        {activeVideo.platform}
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveVideoIdx(null)}
                        className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-black/80 text-white text-xs font-bold hover:bg-black cursor-pointer"
                      >
                        Back to Photos
                      </button>
                    </div>
                  ) : (
                    <div
                      className="relative aspect-square lg:aspect-[4/5] w-full rounded-xl overflow-hidden bg-[#EDE4D7] dark:bg-[#262E2A] border border-border touch-pan-y select-none"
                      onTouchStart={handleTouchStart}
                      onTouchMove={handleTouchMove}
                      onTouchEnd={handleTouchEnd}
                      onTouchCancel={handleTouchEnd}
                    >
                      <div
                        className="flex h-full w-full will-change-transform"
                        style={{
                          transform: `translate3d(calc(${-safeImageIdx * 100}% + ${dragOffsetPx}px), 0, 0)`,
                          transition: isDragging ? 'none' : 'transform 500ms ease-in-out',
                        }}
                      >
                        {images.length > 0 ? (
                          images.map((imgSrc, idx) => (
                            <div key={`pdp-slide-${idx}`} className="w-full h-full shrink-0">
                              <ProductImage
                                src={imgSrc}
                                alt={`${liveProduct.title}${images.length > 1 ? ` (${idx + 1}/${images.length})` : ''}`}
                                category={liveProduct.category}
                                className="w-full h-full bg-[#EDE4D7] dark:bg-[#262E2A]"
                              />
                            </div>
                          ))
                        ) : (
                          <div className="w-full h-full shrink-0">
                            <ProductImage
                              src={liveProduct.imageUrl}
                              alt={liveProduct.title}
                              category={liveProduct.category}
                              className="w-full h-full bg-[#EDE4D7] dark:bg-[#262E2A]"
                            />
                          </div>
                        )}
                      </div>

                      {images.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={goPrevImage}
                            aria-label="Previous product image"
                            className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/55 text-white hover:bg-black/80 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={goNextImage}
                            aria-label="Next product image"
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/55 text-white hover:bg-black/80 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <ChevronRight className="w-5 h-5" aria-hidden="true" />
                          </button>
                          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/50 backdrop-blur-xs">
                            {images.map((_, idx) => (
                              <button
                                key={`pdp-dot-${idx}`}
                                type="button"
                                onClick={() => setActiveImageIdx(idx)}
                                aria-label={`View image ${idx + 1}`}
                                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                  safeImageIdx === idx ? 'w-5 bg-white' : 'w-1.5 bg-white/55'
                                }`}
                              />
                            ))}
                          </div>
                        </>
                      )}

                      {/* NS-PDP-003: Bottom-right Deep Link Video Button */}
                      {primaryVideo && (
                        <button
                          type="button"
                          onClick={() => setActiveVideoIdx(0)}
                          aria-label={`Play ${primaryVideo.platform} video inline`}
                          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1E241E]/90 text-white border border-white/20 hover:bg-[#1E241E] text-xs font-bold shadow-md backdrop-blur-xs cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                          <span>{primaryVideo.platform} Video</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* NS-PDP-002 Mobile Layout: Multi-Item Thumbnail Carousel DIRECTLY UNDERNEATH main product image frame */}
              {(images.length > 1 || (images.length === 1 && videos.length > 0)) && (
                <div className="lg:hidden overflow-x-auto scrollbar-none pb-0.5">
                  <div className="flex items-center gap-2.5 w-max">
                    {images.map((imgUrl, idx) => {
                      const active = activeVideoIdx === null && safeImageIdx === idx;
                      return (
                        <button
                          key={`mobile-thumb-${idx}`}
                          type="button"
                          onClick={() => {
                            setActiveVideoIdx(null);
                            setActiveImageIdx(idx);
                          }}
                          aria-label={`Select photo ${idx + 1}`}
                          className={`relative h-16 w-16 rounded-lg overflow-hidden shrink-0 bg-[#EDE4D7] dark:bg-[#262E2A] transition-all cursor-pointer ${
                            active
                              ? 'border-2 border-[#5C7C5D] dark:border-[#6E9470]'
                              : 'border border-border opacity-80 hover:opacity-100'
                          }`}
                        >
                          <ProductImage
                            src={imgUrl}
                            alt={`${liveProduct.title} photo ${idx + 1}`}
                            category={liveProduct.category}
                            className="w-full h-full bg-[#EDE4D7] dark:bg-[#262E2A]"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Additional Seller Video Links (if multiple videos attached or host attribution when playing) */}
              {videos.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {videos.map((vid, idx) => {
                      const info = getVideoEmbedInfo(vid);
                      const isPlaying = activeVideoIdx === idx;
                      return info.embedUrl ? (
                        <button
                          key={`pdp-vid-${idx}`}
                          type="button"
                          onClick={() => setActiveVideoIdx(isPlaying ? null : idx)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                            isPlaying
                              ? 'bg-[#2E5339] dark:bg-[#3A6B49] text-white border-transparent'
                              : 'bg-card text-foreground border-border hover:bg-muted'
                          }`}
                        >
                          <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                          {vid.platform} #{idx + 1}
                        </button>
                      ) : (
                        <a
                          key={`pdp-vid-${idx}`}
                          href={info.safeHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-card text-foreground border border-border hover:bg-muted"
                        >
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          {vid.platform} #{idx + 1}
                        </a>
                      );
                    })}
                  </div>
                  {activeVideo && (
                    <a
                      href={activeVideo.safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
                    >
                      Open on {activeVideo.platform}
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: Header, Social Proof, Variants, Option A Purchase Box, Benefits, CTAs, Trust Strip & Accordions */}
            <div className="lg:col-span-6 space-y-5">
              {/* NS-PDP-004: Eyebrow Tag + Title + Real Social Proof + Summary */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                  <span className="inline-flex items-center gap-1 text-[#1E241E] dark:text-[#F4F2ED]">
                    <Star
                      className="w-3.5 h-3.5 fill-[#C88A2B] text-[#C88A2B] dark:fill-[#E0A13B] dark:text-[#E0A13B]"
                      aria-hidden="true"
                    />
                    {liveProduct.category}
                  </span>
                  {liveProduct.isSellerVerified && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F2F6F2] dark:bg-[#1F2E24] border border-[#5C7C5D]/40 text-[#2E5339] dark:text-[#6E9470] font-bold">
                      <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                      VERIFIED SELLER
                    </span>
                  )}
                </div>

                <h1 className="font-sans text-2xl sm:text-3xl font-black tracking-tight text-[#1E241E] dark:text-[#F4F2ED] text-balance leading-tight">
                  {liveProduct.title}
                </h1>

                {/* Real NairaScout Social Proof Row */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-[#1E241E] dark:text-[#F4F2ED]">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Flame
                      className="w-3.5 h-3.5 text-[#C88A2B] dark:text-[#E0A13B]"
                      aria-hidden="true"
                    />
                    {unitsSold} sold on Nairascout
                  </span>
                </div>

                <p className="text-sm text-[#596059] dark:text-[#B2B8B2] leading-relaxed line-clamp-2">
                  {liveProduct.description}
                </p>
              </div>

              {/* NS-PDP-004b: Conditional Variant / Option Swatch Row (ONLY when Seller configured options) */}
              {hasConditionalVariants && (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#596059] dark:text-[#B2B8B2]">
                    CHOOSE OPTION
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {variants.map((variant) => {
                      const isSelected = activeVariant?.id === variant.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => setSelectedVariantId(variant.id)}
                          className={`inline-flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-2 border-[#5C7C5D] bg-[#F2F6F2] dark:border-[#6E9470] dark:bg-[#1F2E24]'
                              : 'border border-border bg-card hover:bg-muted'
                          }`}
                        >
                          {variant.imageUrl ? (
                            <span className="w-6 h-6 rounded-full overflow-hidden bg-[#EDE4D7] dark:bg-[#262E2A] shrink-0 border border-border">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={variant.imageUrl}
                                alt={variant.label}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </span>
                          ) : (
                            <span className="w-5 h-5 rounded-full bg-[#EDE4D7] dark:bg-[#262E2A] border border-border shrink-0" />
                          )}
                          <span className="text-xs font-bold text-[#1E241E] dark:text-[#F4F2ED] whitespace-nowrap">
                            {variant.label}
                          </span>
                          {isSelected && (
                            <span className="w-4 h-4 rounded-full bg-[#5C7C5D] dark:bg-[#6E9470] text-white inline-flex items-center justify-center shrink-0">
                              <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* NS-PDP-005: Option A Purchase Box (#F7F5F0 / #222925) */}
              <div className="rounded-2xl bg-[#F7F5F0] dark:bg-[#222925] border border-border p-4 space-y-3.5">
                {/* Top Section: Unit Price & Delivery Breakdown Card */}
                <div className="bg-card border border-border rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#596059] dark:text-[#B2B8B2]">
                      UNIT PRICE
                    </p>
                    <p className="font-numeric text-2xl sm:text-3xl font-black text-[#1E241E] dark:text-[#F4F2ED] tabular-nums leading-none">
                      {formatWholeNaira(liveProduct.priceKobo)}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <span className="text-[11px] text-[#596059] dark:text-[#B2B8B2]">
                        Per unit
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide font-numeric tabular-nums ${
                          outOfStock
                            ? 'bg-destructive text-destructive-foreground'
                            : 'bg-[#5C7C5D] dark:bg-[#6E9470] text-white'
                        }`}
                      >
                        {outOfStock ? 'OUT OF STOCK' : `${liveProduct.stock} IN STOCK`}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 sm:border-l sm:border-border sm:pl-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#596059] dark:text-[#B2B8B2]">
                      DELIVERY FEE
                    </p>
                    <p className="font-numeric text-xl sm:text-2xl font-black text-[#1E241E] dark:text-[#F4F2ED] tabular-nums leading-none">
                      {liveProduct.deliveryFeeKobo === 0
                        ? 'FREE DELIVERY'
                        : formatWholeNaira(liveProduct.deliveryFeeKobo)}
                    </p>
                    <p className="text-[11px] text-[#596059] dark:text-[#B2B8B2]">
                      Ships from {liveProduct.sellerCity} · 10-Calendar-Day Fulfilment SLA
                    </p>
                  </div>
                </div>

                {/* Bottom Section: 3-Column Quantity Selector (1 Unit, 2 Units, 3 Units) */}
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { qty: 1, label: '1 Unit', badge: 'STANDARD' },
                    { qty: 2, label: '2 Units', badge: '2× QTY' },
                    { qty: 3, label: '3 Units', badge: '3× QTY' },
                  ].map((tier) => {
                    const unavailable = tier.qty > liveProduct.stock;
                    const selected = !outOfStock && effectiveQuantity === tier.qty;
                    return (
                      <button
                        key={tier.qty}
                        type="button"
                        disabled={unavailable}
                        onClick={() => setSelectedQuantity(tier.qty)}
                        className={`rounded-xl p-2.5 sm:p-3 text-left transition-all flex flex-col justify-between gap-1.5 ${
                          unavailable
                            ? 'opacity-45 cursor-not-allowed border border-[#E2DDD5] dark:border-[#2E3631] bg-card'
                            : selected
                              ? 'border-2 border-[#5C7C5D] bg-[#F2F6F2] dark:border-[#6E9470] dark:bg-[#1F2E24] cursor-pointer shadow-xs'
                              : 'border border-[#E2DDD5] dark:border-[#2E3631] bg-card hover:border-[#5C7C5D]/60 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-[#1E241E] dark:text-[#F4F2ED]">
                            {tier.label}
                          </span>
                          {selected && (
                            <span className="w-4 h-4 rounded-full bg-[#5C7C5D] dark:bg-[#6E9470] text-white inline-flex items-center justify-center shrink-0">
                              <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
                            </span>
                          )}
                        </div>
                        <p className="font-numeric text-xs sm:text-sm font-black text-[#1E241E] dark:text-[#F4F2ED] tabular-nums">
                          {formatWholeNaira(liveProduct.priceKobo * tier.qty)}
                        </p>
                        <span className="inline-block self-start px-1.5 py-0.5 rounded-md bg-[#F7F5F0] dark:bg-[#222925] border border-border text-[9px] font-bold uppercase tracking-wider text-[#596059] dark:text-[#B2B8B2]">
                          {tier.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Quantity Stepper when Stock > 3 */}
                {liveProduct.stock > 3 && (
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className="font-bold text-[#596059] dark:text-[#B2B8B2]">
                      Need more than 3 units?
                    </span>
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="w-7 h-7 rounded-lg border border-border bg-card text-foreground flex items-center justify-center hover:bg-muted cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-numeric font-bold text-foreground w-6 text-center tabular-nums">
                        {effectiveQuantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedQuantity((q) => Math.min(liveProduct.stock, q + 1))
                        }
                        aria-label="Increase quantity"
                        className="w-7 h-7 rounded-lg border border-border bg-card text-foreground flex items-center justify-center hover:bg-muted cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* NS-PDP-006: 3-Line Benefits Checklist */}
              <ul className="space-y-2.5 text-xs sm:text-sm text-[#1E241E] dark:text-[#F4F2ED]">
                {[
                  'Seller fulfils within 10 calendar days of verified payment',
                  'Direct marketplace purchase or traceable referral attribution',
                  'Transparent delivery & return policy backed by Nairascout support',
                ].map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#5C7C5D] dark:bg-[#6E9470] text-white inline-flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                    </span>
                    <span className="leading-snug">{benefit}</span>
                  </li>
                ))}
              </ul>

              {storePaused && (
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                  <p className="font-bold">Store Paused — Purchases Disabled</p>
                  <p>
                    {liveProduct.storePauseReason ||
                      'This storefront is temporarily paused by the Seller. Purchases are disabled until the store reopens, while product details and Share links remain available.'}
                  </p>
                  {liveProduct.storeReopenAt && (
                    <p className="font-semibold">
                      Expected reopening: {liveProduct.storeReopenAt.slice(0, 10)}
                    </p>
                  )}
                </div>
              )}

              {/* NS-PDP-006: Action Buttons (Desktop/Tablet only; mobile uses fixed bottom bar) */}
              <div className="hidden md:block space-y-2.5 pt-1">
                <button
                  type="button"
                  disabled={purchaseDisabled}
                  onClick={handleOpenCheckout}
                  className="w-full h-12 px-5 rounded-xl bg-[#000000] hover:bg-[#1A1A1A] text-[#FFFFFF] dark:bg-[#FFFFFF] dark:hover:bg-[#E5E5E5] dark:text-[#000000] disabled:opacity-45 disabled:cursor-not-allowed font-sans text-xs sm:text-sm font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <CreditCard
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                    className="w-[18px] h-[18px] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-numeric tabular-nums">
                    {storePaused
                      ? 'Store Paused — Purchases Disabled'
                      : isModerationBlocked || isListingExpired
                        ? 'Listing Unavailable'
                        : outOfStock
                          ? unavailableLabel
                          : `${hasActiveReferral ? 'BUY VIA REFERRAL' : 'BUY DIRECT'} — ${formatWholeNaira(totalWithDeliveryKobo)}`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenReferTo}
                  className="w-full h-12 px-5 rounded-xl bg-[#2E5339] hover:bg-[#23412C] dark:bg-[#3A6B49] dark:hover:bg-[#305A3D] text-[#FFFFFF] font-sans text-xs sm:text-sm font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShareArrow className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                  <span>SHARE</span>
                </button>
              </div>

              {/* NS-PDP-007: Three-Column Trust Strip */}
              <div className="grid grid-cols-3 gap-3 py-4 border-y border-border text-center">
                <div className="space-y-1">
                  <ShieldCheck
                    className="w-5 h-5 mx-auto text-[#6B4214] dark:text-[#E0A13B]"
                    aria-hidden="true"
                  />
                  <p className="text-xs font-bold text-[#1E241E] dark:text-[#F4F2ED]">
                    Verified Seller
                  </p>
                  <p className="text-[11px] text-[#596059] dark:text-[#B2B8B2] leading-tight">
                    KYC &amp; business checked
                  </p>
                </div>

                <div className="space-y-1">
                  <Truck
                    className="w-5 h-5 mx-auto text-[#6B4214] dark:text-[#E0A13B]"
                    aria-hidden="true"
                  />
                  <p className="text-xs font-bold text-[#1E241E] dark:text-[#F4F2ED]">
                    10-Day SLA
                  </p>
                  <p className="text-[11px] text-[#596059] dark:text-[#B2B8B2] leading-tight">
                    Tracked Seller fulfilment
                  </p>
                </div>

                <div className="space-y-1">
                  <RotateCcw
                    className="w-5 h-5 mx-auto text-[#6B4214] dark:text-[#E0A13B]"
                    aria-hidden="true"
                  />
                  <p className="text-xs font-bold text-[#1E241E] dark:text-[#F4F2ED]">
                    Buyer Protection
                  </p>
                  <p className="text-[11px] text-[#596059] dark:text-[#B2B8B2] leading-tight">
                    Structured return &amp; dispute review
                  </p>
                </div>
              </div>

              {/* NS-PRD10-006: Lower PDP Add to Cart Control (keeps upper BUY/SHARE hero layout untouched) */}
              <div className="flex flex-wrap items-center justify-between gap-3 py-1">
                <button
                  type="button"
                  disabled={purchaseDisabled || addingToCart}
                  onClick={handleAddToCartFromPdp}
                  className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl border border-border bg-card hover:bg-muted text-foreground disabled:opacity-45 disabled:cursor-not-allowed font-sans text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {addingToCart
                      ? 'Saving to Cart...'
                      : snapshot.authenticated
                        ? 'Add to Cart'
                        : 'Sign In to Add to Cart'}
                  </span>
                </button>
                {(cartAddedNotice || (snapshot.cartCount ?? 0) > 0) && (
                  <Link
                    href="/cart"
                    className="text-xs font-bold text-[#2E5339] dark:text-[#6E9470] hover:underline"
                  >
                    {cartAddedNotice
                      ? 'Added! View Shopping Cart →'
                      : `View Shopping Cart (${snapshot.cartCount}) →`}
                  </Link>
                )}
              </div>

              {/* NS-PDP-007: Expandable Accordion Rows (+ / - toggle) */}
              <div className="divide-y divide-border border-b border-border">
                {/* 1. Product Specifications */}
                <div>
                  <button
                    type="button"
                    aria-expanded={openAccordions.specs}
                    onClick={() => toggleAccordion('specs')}
                    className="w-full py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <span className="font-sans text-sm font-bold text-[#1E241E] dark:text-[#F4F2ED]">
                      Product Specifications
                    </span>
                    {openAccordions.specs ? (
                      <Minus className="w-4 h-4 text-muted-foreground shrink-0" />
                    ) : (
                      <Plus className="w-4 h-4 text-muted-foreground shrink-0" />
                    )}
                  </button>
                  {openAccordions.specs && (
                    <div className="pb-4 space-y-2.5 text-xs text-[#596059] dark:text-[#B2B8B2] leading-relaxed">
                      {liveProduct.shortDescription && (
                        <p className="font-semibold text-[#1E241E] dark:text-[#F4F2ED]">
                          {liveProduct.shortDescription}
                        </p>
                      )}
                      {(liveProduct.brand ||
                        liveProduct.modelNumber ||
                        liveProduct.condition ||
                        liveProduct.subcategory) && (
                        <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-muted/40 border border-border/70 text-[11px]">
                          {liveProduct.condition && (
                            <p>
                              <strong className="text-[#1E241E] dark:text-[#F4F2ED]">Condition:</strong>{' '}
                              {liveProduct.condition}
                            </p>
                          )}
                          {liveProduct.brand && (
                            <p>
                              <strong className="text-[#1E241E] dark:text-[#F4F2ED]">Brand:</strong>{' '}
                              {liveProduct.brand}
                            </p>
                          )}
                          {liveProduct.modelNumber && (
                            <p>
                              <strong className="text-[#1E241E] dark:text-[#F4F2ED]">Model:</strong>{' '}
                              {liveProduct.modelNumber}
                            </p>
                          )}
                          {liveProduct.subcategory && (
                            <p>
                              <strong className="text-[#1E241E] dark:text-[#F4F2ED]">Subcategory:</strong>{' '}
                              {liveProduct.subcategory}
                            </p>
                          )}
                        </div>
                      )}
                      <p className="whitespace-pre-line">{liveProduct.description}</p>
                      {liveProduct.structuredSpecs && liveProduct.structuredSpecs.length > 0 && (
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 pt-1 border-t border-border/60">
                          {liveProduct.structuredSpecs.map((entry, idx) => (
                            <div key={`${entry.key}-${idx}`} className="flex justify-between gap-2 text-[11px]">
                              <dt className="font-semibold text-[#1E241E] dark:text-[#F4F2ED]">
                                {entry.key}:
                              </dt>
                              <dd className="text-right">{entry.value}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                      {liveProduct.specifications && liveProduct.specifications.length > 0 && (
                        <ul className="space-y-1 list-disc list-inside text-[#1E241E] dark:text-[#F4F2ED]">
                          {liveProduct.specifications.map((spec) => (
                            <li key={spec}>{spec}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>

                {/* 2. Delivery & Fulfilment Details */}
                <div>
                  <button
                    type="button"
                    aria-expanded={openAccordions.delivery}
                    onClick={() => toggleAccordion('delivery')}
                    className="w-full py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <span className="font-sans text-sm font-bold text-[#1E241E] dark:text-[#F4F2ED]">
                      Delivery &amp; Fulfilment Details
                    </span>
                    {openAccordions.delivery ? (
                      <Minus className="w-4 h-4 text-muted-foreground shrink-0" />
                    ) : (
                      <Plus className="w-4 h-4 text-muted-foreground shrink-0" />
                    )}
                  </button>
                  {openAccordions.delivery && (
                    <div className="pb-4 space-y-1.5 text-xs text-[#596059] dark:text-[#B2B8B2] leading-relaxed">
                      <p>
                        <strong className="text-[#1E241E] dark:text-[#F4F2ED]">
                          Dispatch Location:
                        </strong>{' '}
                        {liveProduct.sellerCity}
                      </p>
                      <p>
                        <strong className="text-[#1E241E] dark:text-[#F4F2ED]">
                          Delivery Charge:
                        </strong>{' '}
                        <span className="font-numeric tabular-nums">
                          {liveProduct.deliveryFeeKobo === 0
                            ? 'FREE DELIVERY'
                            : formatWholeNaira(liveProduct.deliveryFeeKobo)}
                        </span>{' '}
                        (excluded from referral commission pool)
                      </p>
                      {liveProduct.deliveryCoverage && (
                        <>
                          <p>
                            <strong className="text-[#1E241E] dark:text-[#F4F2ED]">
                              Delivery Coverage:
                            </strong>{' '}
                            {liveProduct.deliveryCoverage.states?.join(', ') || 'Nationwide'}
                            {liveProduct.deliveryCoverage.estimatedDeliveryDays
                              ? ` · Est. ${liveProduct.deliveryCoverage.estimatedDeliveryDays}`
                              : ''}
                          </p>
                          {liveProduct.deliveryCoverage.pickupAvailable && (
                            <p>
                              <strong className="text-[#1E241E] dark:text-[#F4F2ED]">
                                Local Pickup:
                              </strong>{' '}
                              Available
                              {liveProduct.deliveryCoverage.pickupArea
                                ? ` (${liveProduct.deliveryCoverage.pickupArea})`
                                : ''}
                            </p>
                          )}
                        </>
                      )}
                      <p>
                        Seller fulfils within 10 calendar days of verified payment. Commissions
                        stay Pending until delivery confirmation and dispute checks pass.
                      </p>
                    </div>
                  )}
                </div>

                {/* 3. Return Policy & Warranty */}
                <div>
                  <button
                    type="button"
                    aria-expanded={openAccordions.returns}
                    onClick={() => toggleAccordion('returns')}
                    className="w-full py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <span className="font-sans text-sm font-bold text-[#1E241E] dark:text-[#F4F2ED]">
                      Return Policy &amp; Warranty
                    </span>
                    {openAccordions.returns ? (
                      <Minus className="w-4 h-4 text-muted-foreground shrink-0" />
                    ) : (
                      <Plus className="w-4 h-4 text-muted-foreground shrink-0" />
                    )}
                  </button>
                  {openAccordions.returns && (
                    <div className="pb-4 space-y-1.5 text-xs text-[#596059] dark:text-[#B2B8B2] leading-relaxed">
                      <p>
                        <strong className="text-[#1E241E] dark:text-[#F4F2ED]">
                          Return Policy:
                        </strong>{' '}
                        {liveProduct.returnPolicy}
                      </p>
                      <p>
                        <strong className="text-[#1E241E] dark:text-[#F4F2ED]">Warranty:</strong>{' '}
                        {liveProduct.warranty}
                      </p>
                      <p>
                        Statutory Nigerian consumer rights apply alongside Nairascout dispute
                        support.
                      </p>
                    </div>
                  )}
                </div>

                {/* 4. Seller Information */}
                <div>
                  <button
                    type="button"
                    aria-expanded={openAccordions.seller}
                    onClick={() => toggleAccordion('seller')}
                    className="w-full py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <span className="font-sans text-sm font-bold text-[#1E241E] dark:text-[#F4F2ED]">
                      Seller Information
                    </span>
                    {openAccordions.seller ? (
                      <Minus className="w-4 h-4 text-muted-foreground shrink-0" />
                    ) : (
                      <Plus className="w-4 h-4 text-muted-foreground shrink-0" />
                    )}
                  </button>
                  {openAccordions.seller && (
                    <div className="pb-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <Link
                          href={`/sellers/${encodeURIComponent(liveProduct.sellerProfileId)}`}
                          className="flex items-center gap-3 min-w-0 group"
                        >
                          <div className="relative shrink-0">
                            <UserAvatar
                              avatarUrl={liveProduct.sellerLogoUrl}
                              displayName={liveProduct.sellerName}
                              size="md"
                              shape="circle"
                              className="bg-[#EDE4D7] dark:bg-[#262E2A] text-foreground border-border"
                            />
                            {liveProduct.hasActiveSellerBadge && (
                              <span
                                aria-label="Active Seller"
                                className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#10B981] ring-2 ring-card"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-sans text-sm font-bold text-[#1E241E] dark:text-[#F4F2ED] truncate group-hover:underline">
                              {liveProduct.sellerName}
                            </p>
                            <p className="text-xs text-[#596059] dark:text-[#B2B8B2] flex items-center gap-1.5 flex-wrap">
                              <span>{liveProduct.sellerCity}</span>
                              <span>·</span>
                              <span>{liveProduct.category}</span>
                              {liveProduct.hasActiveSellerBadge && (
                                <>
                                  <span>·</span>
                                  <span className="inline-flex items-center gap-1 font-bold text-[#1E241E] dark:text-[#F4F2ED]">
                                    <Store className="w-3 h-3" aria-hidden="true" />
                                    ACTIVE
                                  </span>
                                </>
                              )}
                            </p>
                          </div>
                        </Link>

                        {liveProduct.isSellerVerified && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F2F6F2] dark:bg-[#1F2E24] border border-[#5C7C5D]/40 text-[#2E5339] dark:text-[#6E9470] text-[11px] font-bold shrink-0">
                            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            KYC Verified
                          </span>
                        )}
                      </div>

                      <div className="flex items-start gap-2 rounded-xl bg-muted/40 border border-border/70 p-2.5 text-[11px] text-[#596059] dark:text-[#B2B8B2] leading-snug">
                        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />
                        <span>
                          Verification confirms NairaScout KYC and business registration checks
                          only; it does not endorse or guarantee product quality, authenticity, or
                          delivery.
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* NS-PRD9-008: Below-the-Fold Discovery Sections (Similar Products, More from this Seller, Related Products) */}
          {(discoveryCollections.similarProducts.length > 0 ||
            discoveryCollections.moreFromSeller.length > 0 ||
            discoveryCollections.relatedProducts.length > 0) && (
            <div className="pt-6 border-t border-border space-y-8">
              {discoveryCollections.similarProducts.length > 0 && (
                <PdpDiscoveryRow
                  title="Similar Products"
                  items={discoveryCollections.similarProducts}
                  onDismiss={(id) => dismissRecommendationId(id)}
                />
              )}

              {discoveryCollections.moreFromSeller.length > 0 && (
                <PdpDiscoveryRow
                  title={`More from ${liveProduct.sellerName}`}
                  viewAllHref={`/sellers/${encodeURIComponent(liveProduct.sellerProfileId)}`}
                  items={discoveryCollections.moreFromSeller}
                  onDismiss={(id) => dismissRecommendationId(id)}
                />
              )}

              {discoveryCollections.relatedProducts.length > 0 && (
                <PdpDiscoveryRow
                  title="Related Products"
                  items={discoveryCollections.relatedProducts}
                  onDismiss={(id) => dismissRecommendationId(id)}
                />
              )}
            </div>
          )}
      </main>

      <SiteFooter className="pb-20 md:pb-0" />

      {/* Sticky Mobile Action Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-border bg-card/95 backdrop-blur-md px-4 py-2.5 pb-safe">
        <div className="max-w-lg mx-auto grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={purchaseDisabled}
            onClick={handleOpenCheckout}
            className="inline-flex items-center justify-center gap-1.5 h-11 px-3 rounded-xl bg-[#000000] hover:bg-[#1A1A1A] text-[#FFFFFF] dark:bg-[#FFFFFF] dark:hover:bg-[#E5E5E5] dark:text-[#000000] disabled:opacity-45 disabled:cursor-not-allowed font-sans text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <CreditCard
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              className="w-[18px] h-[18px] shrink-0"
              aria-hidden="true"
            />
            <span className="truncate">
              {storePaused
                ? 'Store Paused'
                : isModerationBlocked || isListingExpired
                  ? 'Unavailable'
                  : outOfStock
                    ? unavailableLabel
                    : hasActiveReferral
                      ? 'BUY REFERRAL'
                      : 'BUY DIRECT'}
            </span>
          </button>
          <button
            type="button"
            onClick={handleOpenReferTo}
            className="inline-flex items-center justify-center gap-1.5 h-11 px-3 rounded-xl bg-[#2E5339] hover:bg-[#23412C] dark:bg-[#3A6B49] dark:hover:bg-[#305A3D] text-[#FFFFFF] font-sans text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <ShareArrow className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            <span>SHARE</span>
          </button>
        </div>
      </div>

      <CheckoutDrawer
        key={checkoutOpen ? `${liveProduct.id}-${effectiveQuantity}` : 'closed'}
        authenticated={snapshot.authenticated}
        session={
          checkoutOpen
            ? {
                product: liveProduct,
                referralEvent: isExpiredReferral ? null : activeReferralEvent,
                initialQuantity: effectiveQuantity,
                selectedVariantLabel: activeVariant?.label ?? null,
              }
            : null
        }
        buyerAddresses={snapshot.buyerAddresses}
        states={snapshot.states}
        lgas={snapshot.lgas}
        onClose={() => setCheckoutOpen(false)}
        onOtpAuthenticated={(nextSnapshot) => {
          setSnapshot(nextSnapshot);
          showFeedback('ok', 'Email verified. Complete your order below.');
        }}
        onCartUpdated={(nextSnapshot) => setSnapshot(nextSnapshot)}
        onConfirmOrder={handleConfirmOrder}
      />
    </div>
  );
}

function PdpDiscoveryRow({
  title,
  viewAllHref,
  items,
  onDismiss,
}: {
  title: string;
  viewAllHref?: string;
  items: ProductListing[];
  onDismiss: (id: string) => void;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-sans text-base sm:text-lg font-bold text-foreground">{title}</h2>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="text-xs font-semibold text-[#2E5339] dark:text-[#6E9470] hover:underline"
          >
            View Storefront
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {items.map((item) => (
          <div
            key={`${title}-${item.id}`}
            className="relative rounded-xl border border-border bg-card overflow-hidden flex flex-col group"
          >
            <button
              type="button"
              onClick={() => onDismiss(item.id)}
              aria-label={`Dismiss ${item.title}`}
              title="Dismiss suggestion"
              className="absolute top-1.5 right-1.5 z-10 w-6 h-6 rounded-full bg-black/60 text-white hover:bg-black/80 flex items-center justify-center opacity-85 hover:opacity-100 cursor-pointer"
            >
              <X className="w-3 h-3" aria-hidden="true" />
            </button>

            <Link
              href={`/products/${encodeURIComponent(item.id)}`}
              className="flex-1 flex flex-col"
            >
              <div className="aspect-[4/3] w-full bg-[#EDE4D7] dark:bg-[#262E2A] overflow-hidden">
                <ProductImage
                  src={item.imageUrl}
                  alt={item.title}
                  category={item.category}
                  className="w-full h-full"
                />
              </div>
              <div className="p-2.5 flex-1 flex flex-col justify-between gap-1">
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-foreground line-clamp-2 group-hover:underline">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate">{item.sellerName}</p>
                </div>
                <p className="font-numeric text-xs font-bold text-[#2E5339] dark:text-[#6E9470] tabular-nums">
                  {formatWholeNaira(item.priceKobo)}
                </p>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
