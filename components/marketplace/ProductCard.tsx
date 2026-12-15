'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  CopyPlus,
  CreditCard,
  ExternalLink,
  Play,
  Store,
  X,
} from 'lucide-react';
import { ShareArrow } from '@/components/icons';
import type {
  NairaScoutSnapshot,
  ProductListing,
  ProductReferralEvent,
} from '@/lib/nairascout-store';
import { formatWholeNaira } from '@/lib/commission-engine';
import { getVideoEmbedInfo, getVideoThumbnailUrl } from '@/lib/media/video-links';
import { getUnavailableLabel, isListingUnavailable } from '@/lib/search-filters';
import ProductImage from '@/components/ProductImage';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { InlineProductReferralPanel } from './InlineProductReferralPanel';

function trackListingFunnelEvent(
  eventType: 'BUY_CLICK' | 'SHARE_CLICK',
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
      sourceSurface: 'feed_card',
    }),
  }).catch(() => undefined);
}

// NS-UI-337, NS-UI-339, NS-UI-344, NS-UI-345: Refined ProductCard typography, 40px circle logo -> Seller Profile,
// Verified badge top-right on carousel, smooth horizontal swipe track, price+delivery on title row, icon action cluster
interface ProductCardProps {
  product: ProductListing;
  snapshot?: NairaScoutSnapshot;
  onInspect?: (product: ProductListing) => void;
  onBuyDirect: (product: ProductListing) => void;
  onRefer?: (product: ProductListing) => void;
  onShareBatch?: (
    product: ProductListing,
    recipientScoutIds: string[]
  ) => Promise<ProductReferralEvent[] | null>;
  onOpenShareModal?: (product: ProductListing, initialRecipientId?: string) => void;
  onDuplicate?: (product: ProductListing) => void;
}

function formatListingTimestamp(isoDate: string | null | undefined): string {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Lagos',
  }).format(date);
}

export function ProductCard({
  product,
  snapshot,
  onInspect,
  onBuyDirect,
  onRefer,
  onShareBatch,
  onOpenShareModal,
  onDuplicate,
}: ProductCardProps) {
  const router = useRouter();
  const detailHref = `/products/${encodeURIComponent(product.id)}`;
  const sellerProfileHref = `/sellers/${encodeURIComponent(product.sellerProfileId)}`;

  const images =
    product.imageUrls && product.imageUrls.length > 0
      ? product.imageUrls
      : product.imageUrl
        ? [product.imageUrl]
        : [];
  const videos = product.videoLinks ?? [];
  const primaryVideo = videos[0] ?? null;

  const [activeSlide, setActiveSlide] = useState(0);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [videoMode, setVideoMode] = useState(false);
  const [inlineReferralOpen, setInlineReferralOpen] = useState(false);
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const [fetchedVideoThumb, setFetchedVideoThumb] = useState<{
    sourceUrl: string;
    thumbnailUrl: string;
  } | null>(null);
  const [thumbFailedUrl, setThumbFailedUrl] = useState<string | null>(null);

  const staticVideoThumb = primaryVideo ? getVideoThumbnailUrl(primaryVideo) : null;
  const primaryVideoUrl = primaryVideo?.url ?? null;
  const primaryVideoPlatform = primaryVideo?.platform ?? null;

  useEffect(() => {
    if (!primaryVideoUrl || primaryVideoPlatform !== 'TikTok') return;
    const controller = new AbortController();
    fetch(`/api/media/video-thumbnail?url=${encodeURIComponent(primaryVideoUrl)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { thumbnailUrl?: string | null } | null) => {
        if (data?.thumbnailUrl) {
          setFetchedVideoThumb({
            sourceUrl: primaryVideoUrl,
            thumbnailUrl: data.thumbnailUrl,
          });
        }
      })
      .catch(() => {
        // Fallback thumbnail handles unavailable TikTok oEmbed cleanly
      });
    return () => controller.abort();
  }, [primaryVideoUrl, primaryVideoPlatform]);

  const resolvedVideoThumb =
    staticVideoThumb ||
    (fetchedVideoThumb && fetchedVideoThumb.sourceUrl === primaryVideoUrl
      ? fetchedVideoThumb.thumbnailUrl
      : null);
  const showResolvedThumb = Boolean(resolvedVideoThumb && thumbFailedUrl !== resolvedVideoThumb);

  const supportsInlineReferral = Boolean(snapshot && onShareBatch);
  const unavailable = isListingUnavailable(product);
  const unavailableLabel = getUnavailableLabel(product);

  const handleShareActionClick = () => {
    trackListingFunnelEvent('SHARE_CLICK', product.id);
    if (supportsInlineReferral) {
      setInlineReferralOpen((prev) => !prev);
      return;
    }
    onRefer?.(product);
  };

  const handleBuyActionClick = () => {
    trackListingFunnelEvent('BUY_CLICK', product.id);
    onBuyDirect(product);
  };

  const touchStateRef = useRef<{
    startX: number;
    startY: number;
    lockedAxis: 'x' | 'y' | null;
  } | null>(null);
  const suppressClickRef = useRef(false);

  const safeSlideIndex = images.length > 0 ? Math.min(activeSlide, images.length - 1) : 0;

  const navigateToDetail = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    if (onInspect) {
      onInspect(product);
      return;
    }
    router.push(detailHref);
  };

  const goPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (images.length <= 1) return;
    setActiveSlide((prev) => (prev <= 0 ? images.length - 1 : prev - 1));
  };

  const goNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (images.length <= 1) return;
    setActiveSlide((prev) => (prev >= images.length - 1 ? 0 : prev + 1));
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
    suppressClickRef.current = false;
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
      if (Math.abs(dx) > 8) {
        suppressClickRef.current = true;
      }
      // Apply gentle edge resistance at first/last slide
      const atStart = safeSlideIndex === 0 && dx > 0;
      const atEnd = safeSlideIndex === images.length - 1 && dx < 0;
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

    const threshold = 42;
    if (dragOffsetPx < -threshold && safeSlideIndex < images.length - 1) {
      setActiveSlide(safeSlideIndex + 1);
    } else if (dragOffsetPx > threshold && safeSlideIndex > 0) {
      setActiveSlide(safeSlideIndex - 1);
    } else if (dragOffsetPx < -threshold && safeSlideIndex === images.length - 1) {
      setActiveSlide(0);
    } else if (dragOffsetPx > threshold && safeSlideIndex === 0) {
      setActiveSlide(images.length - 1);
    }

    setDragOffsetPx(0);
    if (suppressClickRef.current) {
      setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    }
  };

  const embedInfo = primaryVideo ? getVideoEmbedInfo(primaryVideo, { autoplay: true }) : null;
  const sellerLocationLabel = [product.sellerLga, product.sellerCity].filter(Boolean).join(', ');
  const timestampLabel = formatListingTimestamp(product.publishedAt || product.createdAt);

  return (
    <article className="group border-b border-border/70 pb-6 flex flex-col">
      {/* Product Media: Smooth Horizontal Sliding Image Carousel OR Inline Video Player */}
      {videoMode && primaryVideo && embedInfo ? (
        <div className="space-y-2">
          <div className="relative w-full h-[33.33vh] min-h-[220px] rounded-xl bg-black overflow-hidden">
            {embedInfo.platform === 'Upload' && embedInfo.embedUrl ? (
              <video
                src={embedInfo.embedUrl}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
            ) : embedInfo.embedUrl ? (
              <iframe
                src={embedInfo.embedUrl}
                title={`${product.title} video`}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="w-full h-full border-0"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center text-white gap-3">
                <p className="text-xs font-medium text-white/80">
                  Short {embedInfo.platform} link detected. Open on {embedInfo.platform} to watch:
                </p>
                <a
                  href={embedInfo.safeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-black text-xs font-semibold hover:opacity-90"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  Watch on {embedInfo.platform}
                </a>
              </div>
            )}

            <button
              type="button"
              onClick={() => setVideoMode(false)}
              aria-label="Close inline video player"
              className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/75 text-white hover:bg-black flex items-center justify-center shadow-md cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {images.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scrollbar-none pb-0.5">
              {images.map((imgUrl, idx) => (
                <button
                  key={`${product.id}-thumb-${idx}`}
                  type="button"
                  onClick={() => {
                    setActiveSlide(idx);
                    navigateToDetail();
                  }}
                  aria-label={`View image ${idx + 1} of ${images.length}`}
                  className={`relative h-14 w-14 rounded-lg overflow-hidden shrink-0 border transition-all cursor-pointer ${
                    safeSlideIndex === idx
                      ? 'border-foreground ring-1 ring-foreground'
                      : 'border-border opacity-85 hover:opacity-100'
                  }`}
                >
                  <ProductImage
                    src={imgUrl}
                    alt={`${product.title} thumbnail ${idx + 1}`}
                    category={product.category}
                    className="w-full h-full"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <span>{embedInfo.caption}</span>
            <a
              href={embedInfo.safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-foreground hover:underline"
            >
              Open
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      ) : (
        <div
          className="text-left"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
        >
          <div
            role="link"
            tabIndex={0}
            onClick={navigateToDetail}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                navigateToDetail();
              }
            }}
            aria-label={`View ${product.title}`}
            className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#EDE4D7] dark:bg-[#262E2A] cursor-pointer focus-visible:outline-2 focus-visible:outline-ring touch-pan-y select-none"
          >
            {/* Horizontal Sliding Image Track (~500ms ease-in-out) */}
            <div
              className="flex h-full w-full will-change-transform"
              style={{
                transform: `translate3d(calc(${-safeSlideIndex * 100}% + ${dragOffsetPx}px), 0, 0)`,
                transition: isDragging ? 'none' : 'transform 500ms ease-in-out',
              }}
            >
              {images.length > 0 ? (
                images.map((imgSrc, idx) => (
                  <div
                    key={`${product.id}-slide-${idx}`}
                    className="w-full h-full shrink-0"
                  >
                    <ProductImage
                      src={imgSrc}
                      alt={`${product.title}${images.length > 1 ? ` (${idx + 1}/${images.length})` : ''}`}
                      category={product.category}
                      className="w-full h-full"
                    />
                  </div>
                ))
              ) : (
                <div className="w-full h-full shrink-0">
                  <ProductImage
                    src={product.imageUrl}
                    alt={product.title}
                    category={product.category}
                    className="w-full h-full"
                  />
                </div>
              )}
            </div>

            {/* Top-Left Video Thumbnail Overlay with Centered Play Button */}
            {primaryVideo && (
              <button
                type="button"
                onTouchStart={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  setVideoMode(true);
                }}
                aria-label={`Play ${primaryVideo.platform} video inline`}
                title={`Watch ${primaryVideo.platform} video`}
                className="group/vidthumb absolute top-2.5 left-2.5 z-10 w-[100px] h-[70px] rounded-xl overflow-hidden bg-[#1E241E] border-2 border-white/90 shadow-lg cursor-pointer focus-visible:outline-2 focus-visible:outline-ring"
              >
                {primaryVideo.platform === 'Upload' && embedInfo?.embedUrl ? (
                  <video
                    src={embedInfo.embedUrl}
                    preload="metadata"
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : showResolvedThumb && resolvedVideoThumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={resolvedVideoThumb}
                    alt={`${product.title} ${primaryVideo.platform} video thumbnail`}
                    referrerPolicy="no-referrer"
                    onError={() => setThumbFailedUrl(resolvedVideoThumb)}
                    className="w-full h-full object-cover"
                  />
                ) : images[0] || product.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={images[0] || product.imageUrl}
                    alt={`${product.title} video preview`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-80"
                  />
                ) : null}
                <span className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover/vidthumb:bg-black/40 transition-colors">
                  <span className="w-7 h-7 rounded-full bg-black/75 text-white flex items-center justify-center shadow-sm ring-1 ring-white/60">
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" aria-hidden="true" />
                  </span>
                </span>
              </button>
            )}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous product image"
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/55 text-white hover:bg-black/75 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next product image"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/55 text-white hover:bg-black/75 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <div
                  className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/45 backdrop-blur-xs"
                  onClick={(e) => e.stopPropagation()}
                >
                  {images.map((_, idx) => (
                    <button
                      key={`${product.id}-dot-${idx}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveSlide(idx);
                      }}
                      aria-label={`Go to image ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        safeSlideIndex === idx ? 'w-4 bg-white' : 'w-1.5 bg-white/55'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}

          </div>
        </div>
      )}

      {/* Details & Action Buttons directly on Page Canvas */}
      <div className="pt-3 flex-1 flex flex-col gap-1.5">
        <div className="space-y-1.5">
          {/* 1. Business Logo to the left of Product Name + Price */}
          <div className="flex items-start gap-2.5">
            <Link
              href={sellerProfileHref}
              aria-label={`View ${product.sellerName} Seller Profile${
                product.isSellerVerified ? ' (Verified Business)' : ''
              }`}
              title={product.isSellerVerified ? 'Verified Business' : product.sellerName}
              className="relative inline-flex shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-ring mt-0.5"
            >
              <UserAvatar
                avatarUrl={product.sellerLogoUrl}
                displayName={product.sellerName}
                size="md"
                shape="circle"
                className={`!w-10 !h-10 bg-secondary text-secondary-foreground ${
                  product.isSellerVerified
                    ? 'border-transparent ring-[2.5px] ring-[#2E5339] dark:ring-[#3A6B49] ring-offset-2 ring-offset-background'
                    : 'border-border'
                }`}
              />
            </Link>

            <Link
              href={detailHref}
              className="flex-1 min-w-0 flex items-start justify-between gap-3 group/title"
            >
              <h3 className="font-sans text-[18px] font-normal leading-[24px] line-clamp-2 text-foreground group-hover/title:underline transition-colors min-w-0 flex-1">
                {product.title}
              </h3>
              <div className="shrink-0 text-right">
                <p className="font-numeric text-[18px] font-bold leading-[24px] tabular-nums text-foreground whitespace-nowrap">
                  {formatWholeNaira(product.priceKobo)}
                </p>
              </div>
            </Link>
          </div>

          {/* 2 & 3. Business Display Name + Location, Date, Active Status underneath */}
          <div className="min-w-0 space-y-0.5">
            <Link
              href={sellerProfileHref}
              className="block font-sans text-[14px] font-medium leading-[20px] text-foreground hover:underline truncate"
            >
              {product.sellerName}
            </Link>
            <p className="font-sans text-[12px] font-normal leading-[16px] text-muted-foreground flex items-center gap-1.5 truncate">
              {sellerLocationLabel && <span className="truncate">{sellerLocationLabel}</span>}
              {sellerLocationLabel && timestampLabel && <span aria-hidden="true">·</span>}
              {timestampLabel && <span className="shrink-0">{timestampLabel}</span>}
              {product.hasActiveSellerBadge && (
                <>
                  {(sellerLocationLabel || timestampLabel) && <span aria-hidden="true">·</span>}
                  <span className="inline-flex items-center gap-1 text-[12px] font-normal leading-[16px] text-foreground shrink-0">
                    <Store className="w-3 h-3 text-muted-foreground" aria-hidden="true" />
                    ACTIVE
                  </span>
                </>
              )}
              {product.isStorePaused && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[10px] font-bold shrink-0">
                    Store Paused — Purchases Disabled
                  </span>
                </>
              )}
            </p>
          </div>

          {/* 4. Expandable Description Preview Area */}
          <div>
            <button
              type="button"
              onClick={() => setDescriptionExpanded((prev) => !prev)}
              aria-expanded={descriptionExpanded}
              className="w-full text-left cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-ring"
            >
              <AnimatePresence initial={false} mode="wait">
                {descriptionExpanded ? (
                  <motion.div
                    key="desc-expanded"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="rounded-xl border border-border bg-secondary/45 dark:bg-card p-3 space-y-2">
                      <p className="font-sans text-[14px] font-normal leading-[20px] text-foreground whitespace-pre-line">
                        {product.description}
                      </p>
                      <span className="inline-block text-[11px] font-semibold text-[#2E5339] dark:text-[#6E9470]">
                        Tap to collapse
                      </span>
                    </div>
                  </motion.div>
                ) : (
                  <p
                    key="desc-collapsed"
                    className="font-sans text-[14px] font-normal leading-[20px] text-muted-foreground line-clamp-2 hover:text-foreground/90 transition-colors"
                  >
                    {product.description}
                  </p>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Bottom Row: Left = CreditCard (Buy) + ShareArrow (Share) + CopyPlus (Duplicate); Right = Stock left • Days or Unavailable badge */}
        <div className="pt-0 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              disabled={
                product.stock <= 0 ||
                Boolean(product.isStorePaused) ||
                product.availabilityStatus === 'TEMPORARILY_UNAVAILABLE' ||
                product.availabilityStatus === 'DISCONTINUED' ||
                product.availabilityStatus === 'OUT_OF_STOCK' ||
                (Boolean(product.moderationStatus) && product.moderationStatus !== 'APPROVED') ||
                (product.status === 'PUBLISHED' && product.daysRemaining <= 0)
              }
              onClick={handleBuyActionClick}
              aria-label={`Buy ${product.title}`}
              title={
                product.isStorePaused
                  ? 'Store Paused — Purchases Disabled'
                  : product.availabilityStatus === 'TEMPORARILY_UNAVAILABLE'
                    ? 'Temporarily Unavailable'
                    : product.availabilityStatus === 'DISCONTINUED'
                      ? 'Discontinued'
                      : product.stock <= 0
                        ? 'Out of stock'
                        : 'Buy product'
              }
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-transparent text-foreground hover:opacity-75 disabled:opacity-35 disabled:cursor-not-allowed transition-opacity cursor-pointer"
            >
              <CreditCard
                size={20}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                className="w-[20px] h-[20px] shrink-0"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={handleShareActionClick}
              aria-expanded={supportsInlineReferral ? inlineReferralOpen : undefined}
              aria-label={`Share ${product.title}`}
              title="Share product referral"
              className={`inline-flex items-center justify-center w-10 h-10 rounded-xl transition-colors cursor-pointer ${
                inlineReferralOpen
                  ? 'bg-[#2E5339]/12 text-[#2E5339] dark:bg-[#3A6B49]/25 dark:text-[#6E9470]'
                  : 'bg-transparent text-foreground hover:opacity-75'
              }`}
            >
              <ShareArrow size={20} className="w-[20px] h-[20px] shrink-0" aria-hidden="true" />
            </button>

            {onDuplicate && (
              <button
                type="button"
                onClick={() => onDuplicate(product)}
                aria-label={`Duplicate ${product.title}`}
                title="Duplicate listing"
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-transparent text-foreground hover:opacity-75 transition-opacity cursor-pointer"
              >
                <CopyPlus
                  size={20}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  className="w-[20px] h-[20px] shrink-0"
                  aria-hidden="true"
                />
              </button>
            )}
          </div>

          <Link
            href={detailHref}
            className="font-numeric text-xs font-normal tabular-nums text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap truncate"
          >
            {unavailable ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-destructive/15 text-destructive font-sans text-[11px] font-bold">
                {unavailableLabel}
              </span>
            ) : (
              `${product.stock} left • ${product.daysRemaining} days`
            )}
          </Link>
        </div>

        {/* Inline Sliding Referral Panel + Sales Schedule Panel */}
        <AnimatePresence initial={false}>
          {supportsInlineReferral && inlineReferralOpen && snapshot && onShareBatch && (
            <InlineProductReferralPanel
              product={product}
              snapshot={snapshot}
              onShareBatch={onShareBatch}
              onOpenShareModal={onOpenShareModal}
              onClose={() => setInlineReferralOpen(false)}
            />
          )}
        </AnimatePresence>
      </div>
    </article>
  );
}
