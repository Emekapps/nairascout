'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ImagePlus,
  Loader2,
  Lock,
  Plus,
  Send,
  ShieldAlert,
  Trash2,
  Upload,
  Video,
  X,
} from '@/components/icons';
import type {
  ActiveScoutDTO,
  ListingCategoryDTO,
  NairaScoutSnapshot,
} from '@/lib/nairascout-store';
import { DEFAULT_LISTING_CATEGORIES_SEED } from '@/lib/constants/nigeria-and-categories';
import { SELLER_PLAN_ENTITLEMENTS } from '@/lib/auth/rbac';
import { SELLER_PLANS, planIdToEnum } from '@/lib/seller-plans';
import {
  MAX_LISTING_IMAGES,
  isUploadedListingVideoUrl,
  parseAndNormalizeVideoLink,
} from '@/lib/media/video-links';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { SiteFooter } from '@/components/layout/SiteFooter';

export const PENDING_LISTING_DRAFT_KEY = 'nairascout_pending_listing_draft_v1';

export interface CreateListingDraftPrefill {
  title?: string;
  category?: string;
  stock?: string;
  priceNaira?: string;
  deliveryFeeNaira?: string;
  description?: string;
  imageUrls?: string[];
  pendingImageDataUrls?: string[];
  videoLinks?: string[];
}

interface StoredPendingDraft extends CreateListingDraftPrefill {
  updatedAt?: string;
}

export function savePendingListingDraft(draft: CreateListingDraftPrefill): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: StoredPendingDraft = {
      ...draft,
      updatedAt: new Date().toISOString(),
    };
    window.sessionStorage.setItem(PENDING_LISTING_DRAFT_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export function readPendingListingDraft(): CreateListingDraftPrefill | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(PENDING_LISTING_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as CreateListingDraftPrefill) : null;
  } catch {
    return null;
  }
}

export function clearPendingListingDraft(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(PENDING_LISTING_DRAFT_KEY);
  } catch {
    // Ignore
  }
}

interface CreateListingWizardProps {
  initialSnapshot?: NairaScoutSnapshot;
  authenticated?: boolean;
  activeScout?: ActiveScoutDTO | null;
  categories?: ListingCategoryDTO[];
  mode?: 'page' | 'modal';
  initialDraft?: CreateListingDraftPrefill;
  onClose?: () => void;
  onComplete?: (
    snapshot: NairaScoutSnapshot | null,
    listingId: string,
    action: 'draft' | 'publish'
  ) => void;
}

export default function CreateListingWizard({
  initialSnapshot,
  authenticated: propAuthenticated,
  activeScout: propActiveScout,
  categories: propCategories,
  mode = 'page',
  initialDraft,
  onClose,
  onComplete,
}: CreateListingWizardProps) {
  const router = useRouter();
  const authenticated = propAuthenticated ?? initialSnapshot?.authenticated ?? false;
  const scout = propActiveScout !== undefined ? propActiveScout : (initialSnapshot?.activeScout ?? null);
  const categories = propCategories ?? initialSnapshot?.categories;

  const activeCategoryNames =
    categories && categories.length > 0
      ? categories.filter((c) => c.isActive).map((c) => c.name)
      : DEFAULT_LISTING_CATEGORIES_SEED.map((c) => c.name);

  const restoredDraft = !initialDraft ? readPendingListingDraft() : null;
  const seed = initialDraft ?? restoredDraft ?? {};

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [direction, setDirection] = useState<1 | -1>(1);

  // Screen 1
  const [title, setTitle] = useState(seed.title ?? '');
  const [category, setCategory] = useState(
    seed.category && activeCategoryNames.includes(seed.category)
      ? seed.category
      : (seed.category || activeCategoryNames[0] || 'Fashion & Apparel')
  );

  // Screen 2
  const [stock, setStock] = useState(seed.stock !== undefined ? seed.stock : '10');
  const [priceNaira, setPriceNaira] = useState(
    seed.priceNaira !== undefined ? seed.priceNaira : '18500'
  );

  // Screen 3
  const [deliveryFeeNaira, setDeliveryFeeNaira] = useState(
    seed.deliveryFeeNaira !== undefined ? seed.deliveryFeeNaira : '2500'
  );
  const [description, setDescription] = useState(seed.description ?? '');

  // Screen 4: Images (up to 10) + Plan-Capped Video Links/Uploads
  const [imageUrls, setImageUrls] = useState<string[]>(seed.imageUrls ?? []);
  const [pendingDataUrls, setPendingDataUrls] = useState<string[]>(
    seed.pendingImageDataUrls ?? []
  );
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoFileInputRef = useRef<HTMLInputElement | null>(null);

  const [videoInputs, setVideoInputs] = useState<string[]>(seed.videoLinks ?? []);
  const [submittingAction, setSubmittingAction] = useState<'draft' | 'publish' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isActiveSellerProfile = Boolean(
    authenticated && scout?.sellerProfile && scout.sellerProfile.sellerStatus !== 'CLOSED'
  );
  const isVerifiedActiveSeller = Boolean(
    isActiveSellerProfile &&
      scout?.sellerProfile?.sellerStatus === 'ACTIVE' &&
      scout?.sellerVerificationStatus === 'VERIFIED'
  );

  const planId = scout?.sellerPlan ?? 'starter';
  const planSpec = SELLER_PLANS[planId];
  const planEnum = planIdToEnum(planId);
  const planEntitlements = SELLER_PLAN_ENTITLEMENTS[planEnum];
  const maxVideosAllowed = planEntitlements.maxVideosPerListing;
  const monthlyPubsUsed = initialSnapshot?.sellerStats?.monthlyPublicationsUsed ?? null;
  const monthlyPubsRemaining =
    monthlyPubsUsed !== null
      ? Math.max(0, planSpec.monthlyPublications - monthlyPubsUsed)
      : null;

  // Automatically upload any locally buffered Data URL photos once authenticated as an active Seller
  useEffect(() => {
    if (!isActiveSellerProfile || pendingDataUrls.length === 0) return;
    let cancelled = false;

    const uploadBufferedImages = async () => {
      setUploadingImages(true);
      const uploaded: string[] = [];
      for (let i = 0; i < pendingDataUrls.length; i += 1) {
        const dataUrl = pendingDataUrls[i];
        try {
          const blobRes = await fetch(dataUrl);
          const blob = await blobRes.blob();
          const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
          const file = new File([blob], `captured-product-${Date.now()}-${i}.${ext}`, {
            type: blob.type || 'image/jpeg',
          });
          const formData = new FormData();
          formData.append('file', file);
          const res = await fetch('/api/seller/listings/media', {
            method: 'POST',
            headers: { 'X-Requested-With': 'NairaScout' },
            body: formData,
          });
          const data = await res.json();
          if (res.ok && typeof data.url === 'string') {
            uploaded.push(data.url);
          }
        } catch {
          // Ignore single buffered upload error
        }
      }
      if (!cancelled) {
        if (uploaded.length > 0) {
          setImageUrls((prev) => Array.from(new Set([...prev, ...uploaded])).slice(0, MAX_LISTING_IMAGES));
        }
        setPendingDataUrls([]);
        setUploadingImages(false);
      }
    };

    void uploadBufferedImages();
    return () => {
      cancelled = true;
    };
  }, [isActiveSellerProfile, pendingDataUrls]);

  // Persist local draft state for Guests or Scouts before login/setup
  useEffect(() => {
    if (isActiveSellerProfile) return;
    if (
      title.trim() ||
      description.trim() ||
      imageUrls.length > 0 ||
      pendingDataUrls.length > 0 ||
      videoInputs.length > 0
    ) {
      savePendingListingDraft({
        title,
        category,
        stock,
        priceNaira,
        deliveryFeeNaira,
        description,
        imageUrls,
        pendingImageDataUrls: pendingDataUrls,
        videoLinks: videoInputs,
      });
    }
  }, [
    isActiveSellerProfile,
    title,
    category,
    stock,
    priceNaira,
    deliveryFeeNaira,
    description,
    imageUrls,
    pendingDataUrls,
    videoInputs,
  ]);

  if (mode === 'page' && (!authenticated || !scout) && !restoredDraft) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
        <div className="bg-card border border-border rounded-2xl max-w-md w-full p-8 text-center space-y-4">
          <Lock className="w-8 h-8 text-foreground mx-auto" aria-hidden="true" />
          <h1 className="font-sans text-2xl font-bold text-foreground">
            Sign In to Create a Product Listing
          </h1>
          <p className="text-sm text-muted-foreground">
            Authenticate your Scout &amp; Seller account to upload product images, save drafts, or
            publish.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              href="/auth/login?next=/seller/listings/new"
              className="px-4 py-2 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl"
            >
              Sign In
            </Link>
            <Link
              href="/"
              className="px-4 py-2 text-xs font-semibold text-foreground border border-border rounded-xl"
            >
              Back to Feed
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (
    mode === 'page' &&
    authenticated &&
    (!scout?.sellerProfile || scout.sellerProfile.sellerStatus === 'CLOSED') &&
    !restoredDraft
  ) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
        <div className="bg-card border border-border rounded-2xl max-w-md w-full p-8 text-center space-y-4">
          <Lock className="w-8 h-8 text-foreground mx-auto" aria-hidden="true" />
          <h1 className="font-sans text-2xl font-bold text-foreground">
            Seller Capabilities Required
          </h1>
          <p className="text-sm text-muted-foreground">
            Activate your Seller profile in Seller Setup before creating product listings.
          </p>
          <Link
            href="/seller/setup"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Open Seller Setup
          </Link>
        </div>
      </div>
    );
  }

  const goToStep = (next: 1 | 2 | 3 | 4) => {
    setErrorMsg(null);
    if (next > step) {
      if (step === 1 && (!title.trim() || !category.trim())) {
        setErrorMsg('Please enter a Product Name and choose a Category.');
        return;
      }
      if (step === 2) {
        const qty = Number(stock);
        const unit = Number(priceNaira);
        if (!stock.trim() || !Number.isFinite(qty) || qty < 1) {
          setErrorMsg('Quantity must be at least 1.');
          return;
        }
        if (!priceNaira.trim() || !Number.isFinite(unit) || unit < 500) {
          setErrorMsg('Unit Price must be at least ₦500.');
          return;
        }
      }
      if (step === 3) {
        const fee = Number(deliveryFeeNaira);
        if (deliveryFeeNaira.trim() === '' || !Number.isFinite(fee) || fee < 0) {
          setErrorMsg('Delivery Fee must be ₦0 or more.');
          return;
        }
        if (!description.trim()) {
          setErrorMsg('Please provide a Product Description.');
          return;
        }
      }
    }
    setDirection(next > step ? 1 : -1);
    setStep(next);
  };

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    const currentCount = imageUrls.length + pendingDataUrls.length;
    const remainingSlots = MAX_LISTING_IMAGES - currentCount;
    if (remainingSlots <= 0) {
      setErrorMsg(`Maximum of ${MAX_LISTING_IMAGES} images reached.`);
      return;
    }

    const queue = files.slice(0, remainingSlots);
    setUploadingImages(true);
    setErrorMsg(null);

    try {
      if (!isActiveSellerProfile) {
        const localPreviews: string[] = [];
        for (const file of queue) {
          if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            setErrorMsg(`"${file.name}" skipped — use JPG, PNG, or WebP only.`);
            continue;
          }
          if (file.size > 5 * 1024 * 1024) {
            setErrorMsg(`"${file.name}" exceeds the 5 MB image limit.`);
            continue;
          }
          localPreviews.push(await readFileAsDataUrl(file));
        }
        if (localPreviews.length > 0) {
          setPendingDataUrls((prev) => [...prev, ...localPreviews].slice(0, MAX_LISTING_IMAGES));
        }
        return;
      }

      const uploadedUrls: string[] = [];
      for (const file of queue) {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
          setErrorMsg(`"${file.name}" skipped — use JPG, PNG, or WebP only.`);
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          setErrorMsg(`"${file.name}" exceeds the 5 MB image limit.`);
          continue;
        }
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch('/api/seller/listings/media', {
          method: 'POST',
          headers: { 'X-Requested-With': 'NairaScout' },
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          setErrorMsg(data.error || `Failed to upload ${file.name}.`);
          continue;
        }
        if (typeof data.url === 'string') {
          uploadedUrls.push(data.url);
        }
      }
      if (uploadedUrls.length > 0) {
        setImageUrls((prev) => [...prev, ...uploadedUrls].slice(0, MAX_LISTING_IMAGES));
      }
    } catch {
      setErrorMsg('Network error uploading product images.');
    } finally {
      setUploadingImages(false);
    }
  };

  const handleUploadVideoClip = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (videoInputs.length >= maxVideosAllowed) {
      setErrorMsg(`Maximum of ${maxVideosAllowed} video(s) reached for your plan.`);
      return;
    }

    if (!isActiveSellerProfile) {
      setErrorMsg('Sign in as a Seller to upload video clips from your device.');
      return;
    }

    if (!['video/mp4', 'video/webm', 'video/quicktime'].includes(file.type)) {
      setErrorMsg('Use MP4, WebM, or MOV video files only.');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setErrorMsg('Uploaded video clips cannot exceed 25 MB.');
      return;
    }

    setUploadingVideo(true);
    setErrorMsg(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/seller/listings/media', {
        method: 'POST',
        headers: { 'X-Requested-With': 'NairaScout' },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not upload video clip.');
      } else if (typeof data.url === 'string') {
        setVideoInputs((prev) => [...prev, data.url].slice(0, maxVideosAllowed));
      }
    } catch {
      setErrorMsg('Network error uploading video clip.');
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleRemoveImage = async (idx: number, isPendingLocal = false) => {
    if (isPendingLocal) {
      setPendingDataUrls((prev) => prev.filter((_, i) => i !== idx));
      return;
    }
    const targetUrl = imageUrls[idx];
    setImageUrls((prev) => prev.filter((_, i) => i !== idx));
    // NS-UI-337: Never delete another Seller's prefilled storage object when duplicating
    if (targetUrl && scout && targetUrl.includes(`/${scout.id}/`)) {
      await fetch('/api/seller/listings/media', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({ url: targetUrl }),
      }).catch(() => undefined);
    }
  };

  const handleMakePrimaryCover = (idx: number) => {
    if (idx === 0) return;
    setImageUrls((prev) => {
      const copy = [...prev];
      const [picked] = copy.splice(idx, 1);
      return [picked, ...copy];
    });
  };

  const handleAddVideoField = () => {
    if (videoInputs.length >= maxVideosAllowed) return;
    setVideoInputs((prev) => [...prev, '']);
  };

  const handleVideoChange = (idx: number, value: string) => {
    setVideoInputs((prev) => prev.map((v, i) => (i === idx ? value : v)));
  };

  const handleRemoveVideo = (idx: number) => {
    setVideoInputs((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmitListing = async (publishNow: boolean) => {
    setErrorMsg(null);
    if (!isActiveSellerProfile) {
      savePendingListingDraft({
        title,
        category,
        stock,
        priceNaira,
        deliveryFeeNaira,
        description,
        imageUrls,
        pendingImageDataUrls: pendingDataUrls,
        videoLinks: videoInputs,
      });
      if (!authenticated) {
        router.push('/auth/login?next=/seller/listings/new');
      } else {
        router.push('/seller/setup');
      }
      onClose?.();
      return;
    }

    if (publishNow && !isVerifiedActiveSeller) {
      setErrorMsg('Seller identity verification (VERIFIED) is required before publishing listings.');
      return;
    }

    const cleanedVideos = videoInputs.map((v) => v.trim()).filter(Boolean);
    for (const rawUrl of cleanedVideos) {
      if (!parseAndNormalizeVideoLink(rawUrl)) {
        setErrorMsg(
          `Invalid video link "${rawUrl}". Enter a valid YouTube, TikTok, or uploaded clip URL.`
        );
        return;
      }
    }

    setSubmittingAction(publishNow ? 'publish' : 'draft');
    try {
      const res = await fetch('/api/seller/listings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({
          title: title.trim(),
          category,
          stock: Number(stock),
          priceNaira: Number(priceNaira),
          deliveryFeeNaira: Number(deliveryFeeNaira),
          description: description.trim(),
          imageUrls,
          videoLinks: cleanedVideos,
          publishNow,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not save listing.');
        setSubmittingAction(null);
        return;
      }

      clearPendingListingDraft();
      setSubmittingAction(null);

      if (onComplete) {
        onComplete(
          data.snapshot ?? null,
          String(data.listing?.id || ''),
          publishNow ? 'publish' : 'draft'
        );
      } else {
        router.push(publishNow ? '/' : '/seller/listings');
        router.refresh();
      }
    } catch {
      setErrorMsg('Network error saving listing.');
      setSubmittingAction(null);
    }
  };

  const totalImageCount = imageUrls.length + pendingDataUrls.length;

  const wizardBody = (
    <div className="space-y-6">
      {!authenticated ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3">
          <span>
            You are drafting as a guest. Your product info &amp; media are preserved locally until you
            sign in.
          </span>
          <Link
            href="/auth/login?next=/seller/listings/new"
            onClick={() => onClose?.()}
            className="px-3 py-1.5 rounded-lg bg-[#2E5339] text-white font-semibold shrink-0"
          >
            Sign In
          </Link>
        </div>
      ) : !isActiveSellerProfile ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3">
          <span>
            Activate your Seller profile to save drafts or publish. Your progress is saved locally.
          </span>
          <Link
            href="/seller/setup"
            onClick={() => onClose?.()}
            className="px-3 py-1.5 rounded-lg bg-[#2E5339] text-white font-semibold shrink-0"
          >
            Seller Setup
          </Link>
        </div>
      ) : null}

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h1 className="font-sans text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            {initialDraft?.title ? 'Create / Duplicate Listing' : 'Create Listing'}
          </h1>
          <span className="text-xs font-medium text-muted-foreground font-numeric tabular-nums">
            Plan: {planSpec.name}
            {monthlyPubsRemaining !== null
              ? ` · ${monthlyPubsRemaining}/${planSpec.monthlyPublications} pubs left`
              : ` · ${planSpec.monthlyPublications} pubs/mo`}{' '}
            · Step {step} of 4
          </span>
        </div>

        {/* 4-Step Progress Bar */}
        <div className="grid grid-cols-4 gap-2" aria-label={`Step ${step} of 4`}>
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-colors ${
                idx <= step ? 'bg-[#2E5339] dark:bg-[#3A6B49]' : 'bg-border'
              }`}
            />
          ))}
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive"
        >
          {errorMsg}
        </div>
      )}

      <div className="bg-card border border-border rounded-2xl p-5 sm:p-7 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ x: direction * 36, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: direction * -36, opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5"
            >
              <div>
                <h2 className="font-sans text-lg font-bold text-foreground">Product Basics</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Give your product a clear title and assign an approved category.
                </p>
              </div>

              <div>
                <label
                  htmlFor="wiz-title"
                  className="block text-xs font-medium text-muted-foreground mb-1.5"
                >
                  Product Name
                </label>
                <input
                  id="wiz-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Abeokuta Adire Cotton Cushion Set"
                  className="w-full px-3.5 py-2.5 text-sm bg-background text-foreground border border-input rounded-xl focus:outline-none focus:border-ring"
                />
              </div>

              <div>
                <label
                  htmlFor="wiz-category"
                  className="block text-xs font-medium text-muted-foreground mb-1.5"
                >
                  Category
                </label>
                <div className="relative">
                  <select
                    id="wiz-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full appearance-none px-[14px] pr-10 py-2.5 text-sm border border-input rounded-xl bg-background text-foreground focus:outline-none focus:border-ring"
                  >
                    {activeCategoryNames.map((catName) => (
                      <option key={catName} value={catName}>
                        {catName}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="w-4 h-4 text-muted-foreground pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  {planSpec.name} plan allows {planSpec.maxCategories} active product{' '}
                  {planSpec.maxCategories === 1 ? 'category' : 'categories'} and up to{' '}
                  {planSpec.maxActiveListings} active listings
                  {monthlyPubsRemaining !== null
                    ? ` (${monthlyPubsRemaining} of ${planSpec.monthlyPublications} monthly publications remaining).`
                    : ` (${planSpec.monthlyPublications} monthly publications).`}
                </p>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ x: direction * 36, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: direction * -36, opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5"
            >
              <div>
                <h2 className="font-sans text-lg font-bold text-foreground">
                  Inventory &amp; Unit Pricing
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Unit price determines the eligible merchandise base for Seller proceeds (90%) and
                  referral commissions.
                </p>
              </div>

              <div>
                <label
                  htmlFor="wiz-stock"
                  className="block text-xs font-medium text-muted-foreground mb-1.5"
                >
                  Quantity
                </label>
                <input
                  id="wiz-stock"
                  type="number"
                  min={1}
                  required
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="Enter available units (e.g., 10)"
                  className="w-full px-3.5 py-2.5 text-sm font-numeric tabular-nums bg-background text-foreground border border-input rounded-xl focus:outline-none focus:border-ring"
                />
              </div>

              <div>
                <label
                  htmlFor="wiz-price"
                  className="block text-xs font-medium text-muted-foreground mb-1.5"
                >
                  Unit Price (₦)
                </label>
                <input
                  id="wiz-price"
                  type="number"
                  min={500}
                  required
                  value={priceNaira}
                  onChange={(e) => setPriceNaira(e.target.value)}
                  placeholder="e.g., 18500"
                  className="w-full px-3.5 py-2.5 text-sm font-numeric tabular-nums bg-background text-foreground border border-input rounded-xl focus:outline-none focus:border-ring"
                />
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ x: direction * 36, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: direction * -36, opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5"
            >
              <div>
                <h2 className="font-sans text-lg font-bold text-foreground">
                  Delivery &amp; Description
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Delivery fees are collected alongside checkout and excluded from the commission
                  base.
                </p>
              </div>

              <div>
                <label
                  htmlFor="wiz-deliv"
                  className="block text-xs font-medium text-muted-foreground mb-1.5"
                >
                  Delivery Fee (₦)
                </label>
                <input
                  id="wiz-deliv"
                  type="number"
                  min={0}
                  required
                  value={deliveryFeeNaira}
                  onChange={(e) => setDeliveryFeeNaira(e.target.value)}
                  placeholder="Enter delivery fee in Naira (e.g., 2500)"
                  className="w-full px-3.5 py-2.5 text-sm font-numeric tabular-nums bg-background text-foreground border border-input rounded-xl focus:outline-none focus:border-ring"
                />
              </div>

              <div>
                <label
                  htmlFor="wiz-desc"
                  className="block text-xs font-medium text-muted-foreground mb-1.5"
                >
                  Description
                </label>
                <textarea
                  id="wiz-desc"
                  rows={5}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Material details, sizing, authenticity, and fulfilment notes..."
                  className="w-full px-3.5 py-2.5 text-sm bg-background text-foreground border border-input rounded-xl focus:outline-none focus:border-ring"
                />
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step-4"
              initial={{ x: direction * 36, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: direction * -36, opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              {/* Field 1: Multi-Image Uploader (up to MAX_LISTING_IMAGES = 6 images) */}
              <div className="space-y-3">
                <div>
                  <h2 className="font-sans text-base font-bold text-foreground">
                    Product Images ({totalImageCount} / {MAX_LISTING_IMAGES})
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Upload up to {MAX_LISTING_IMAGES} JPG, PNG, or WebP photos (max 5 MB each). First
                    image is the Primary Cover.
                  </p>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleUploadFiles}
                  className="sr-only"
                  aria-label="Upload product images"
                />

                <button
                  type="button"
                  disabled={uploadingImages || totalImageCount >= MAX_LISTING_IMAGES}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-5 px-4 border-2 border-dashed border-border rounded-2xl bg-muted/30 hover:bg-muted/60 transition-colors flex flex-col items-center justify-center gap-2 text-center disabled:opacity-50 cursor-pointer"
                >
                  {uploadingImages ? (
                    <Loader2 className="w-6 h-6 animate-spin text-foreground" aria-hidden="true" />
                  ) : (
                    <ImagePlus className="w-6 h-6 text-foreground" aria-hidden="true" />
                  )}
                  <span className="text-xs font-semibold text-foreground">
                    {uploadingImages
                      ? 'Uploading product images...'
                      : totalImageCount >= MAX_LISTING_IMAGES
                        ? `Maximum ${MAX_LISTING_IMAGES} images attached`
                        : 'Tap to add product photos (JPG, PNG, WebP)'}
                  </span>
                </button>

                {totalImageCount > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                    {imageUrls.map((url, idx) => (
                      <div
                        key={`img-${url}-${idx}`}
                        className={`relative rounded-xl overflow-hidden border bg-muted aspect-square group ${
                          idx === 0 ? 'border-foreground ring-1 ring-foreground' : 'border-border'
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={`Product photo ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        {idx === 0 ? (
                          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-[#1E241E]/85 text-white text-[10px] font-semibold">
                            Cover
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleMakePrimaryCover(idx)}
                            className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-black/75 text-white text-[10px] font-medium hover:bg-black cursor-pointer"
                          >
                            Set Cover
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx, false)}
                          aria-label={`Remove image ${idx + 1}`}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/75 text-white hover:bg-destructive flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                    {pendingDataUrls.map((dataUrl, idx) => (
                      <div
                        key={`pending-img-${idx}`}
                        className="relative rounded-xl overflow-hidden border border-dashed border-border bg-muted aspect-square"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={dataUrl}
                          alt={`Pending photo ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-black/75 text-white text-[10px]">
                          Queued
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx, true)}
                          aria-label={`Remove queued image ${idx + 1}`}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/75 text-white hover:bg-destructive flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Field 2: Plan-Capped Video Links & Uploaded Clips */}
              <div className="pt-5 border-t border-border space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-foreground" aria-hidden="true" />
                    <h2 className="font-sans text-base font-bold text-foreground">
                      Product Videos (Links or Clip Upload)
                    </h2>
                  </div>
                  <span className="font-numeric text-xs text-muted-foreground tabular-nums">
                    {videoInputs.length} / {maxVideosAllowed} allowed ({planSpec.name})
                  </span>
                </div>

                {maxVideosAllowed === 0 ? (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-2">
                    <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                      Video links and clips are not included on the Starter plan (0 videos).
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Upgrade to Traction (1 video), Growth (3 videos), or Growth Plus (5 videos) to
                      attach YouTube/TikTok links or upload MP4/WebM product clips.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-muted-foreground">
                      Paste YouTube or TikTok URLs, or upload a short MP4/WebM/MOV clip (max 25 MB).
                    </p>

                    <input
                      ref={videoFileInputRef}
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      onChange={handleUploadVideoClip}
                      className="sr-only"
                      aria-label="Upload product video clip"
                    />

                    {videoInputs.map((val, idx) => {
                      const parsed = val.trim() ? parseAndNormalizeVideoLink(val) : null;
                      let isUploadUrl = false;
                      try {
                        if (val.trim()) isUploadUrl = isUploadedListingVideoUrl(new URL(val.trim()));
                      } catch {
                        isUploadUrl = false;
                      }
                      return (
                        <div key={`vid-row-${idx}`} className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <input
                              type="url"
                              value={val}
                              onChange={(e) => handleVideoChange(idx, e.target.value)}
                              placeholder="https://www.youtube.com/watch?v=... or https://www.tiktok.com/@user/video/..."
                              aria-label={`Video link ${idx + 1}`}
                              className="flex-1 px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl focus:outline-none focus:border-ring"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveVideo(idx)}
                              aria-label={`Remove video ${idx + 1}`}
                              className="p-2 text-muted-foreground hover:text-destructive border border-border rounded-xl cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                          {val.trim() && (
                            <p
                              className={`text-[11px] flex items-center gap-1 ${
                                parsed ? 'text-success' : 'text-destructive'
                              }`}
                            >
                              {parsed ? (
                                <>
                                  <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                                  {isUploadUrl
                                    ? 'Uploaded product video clip ready'
                                    : `Valid ${parsed.platform} video link`}
                                </>
                              ) : (
                                'Enter a valid YouTube, TikTok, or uploaded video URL.'
                              )}
                            </p>
                          )}
                        </div>
                      );
                    })}

                    {videoInputs.length < maxVideosAllowed && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleAddVideoField}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-border bg-background hover:bg-muted rounded-xl text-foreground cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          Add Video Link ({videoInputs.length}/{maxVideosAllowed})
                        </button>
                        {isActiveSellerProfile && (
                          <button
                            type="button"
                            disabled={uploadingVideo}
                            onClick={() => videoFileInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-border bg-background hover:bg-muted rounded-xl text-foreground cursor-pointer disabled:opacity-50"
                          >
                            {uploadingVideo ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            Upload Clip
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {isActiveSellerProfile && !isVerifiedActiveSeller && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong>Verification Required to Publish:</strong> You can save drafts now, and{' '}
                    <strong>Publish</strong> activates as soon as Seller KYC verification is{' '}
                    <strong>VERIFIED</strong>.
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Navigation Controls */}
        <div className="mt-8 pt-5 border-t border-border flex flex-wrap items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              disabled={submittingAction !== null}
              onClick={() => goToStep((step - 1) as 1 | 2 | 3 | 4)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border border-border bg-background hover:bg-muted text-foreground rounded-xl cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Back
            </button>
          ) : mode === 'modal' && onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border border-border bg-background hover:bg-muted text-foreground rounded-xl cursor-pointer"
            >
              Cancel
            </button>
          ) : (
            <Link
              href="/seller/hub"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border border-border bg-background hover:bg-muted text-foreground rounded-xl"
            >
              Cancel
            </Link>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => goToStep((step + 1) as 1 | 2 | 3 | 4)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#2E5339] hover:bg-[#23412C] dark:bg-[#3A6B49] dark:hover:bg-[#305A3D] rounded-xl cursor-pointer"
            >
              Next
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : !isActiveSellerProfile ? (
            <button
              type="button"
              onClick={() => handleSubmitListing(false)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#2E5339] hover:bg-[#23412C] dark:bg-[#3A6B49] dark:hover:bg-[#305A3D] rounded-xl cursor-pointer"
            >
              {authenticated ? 'Continue to Seller Setup' : 'Sign In to Save & Publish'}
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={submittingAction !== null || uploadingImages || uploadingVideo}
                onClick={() => handleSubmitListing(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border border-border bg-background hover:bg-muted text-foreground disabled:opacity-45 rounded-xl cursor-pointer"
              >
                {submittingAction === 'draft' ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    Saving Draft...
                  </>
                ) : (
                  'Save Draft'
                )}
              </button>

              <button
                type="button"
                disabled={
                  !isVerifiedActiveSeller ||
                  submittingAction !== null ||
                  uploadingImages ||
                  uploadingVideo
                }
                title={
                  isVerifiedActiveSeller
                    ? 'Publish listing immediately to Marketplace Feed'
                    : 'Seller Verification Required to Publish'
                }
                onClick={() => handleSubmitListing(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-[#2E5339] hover:bg-[#23412C] dark:bg-[#3A6B49] dark:hover:bg-[#305A3D] disabled:opacity-45 rounded-xl cursor-pointer"
              >
                {submittingAction === 'publish' ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    Publish
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (mode === 'modal') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Create or Duplicate Listing"
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end justify-center"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 320 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-3xl h-[92dvh] sm:h-auto sm:max-h-[90vh] rounded-t-3xl bg-background text-foreground border-t sm:border border-border shadow-2xl flex flex-col overflow-hidden"
        >
          <div className="px-5 py-3.5 border-b border-border bg-card flex items-center justify-between gap-3 shrink-0">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5C7C5D] dark:text-[#6E9470]">
              Listing Studio
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close listing modal"
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">{wizardBody}</div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="border-b border-border bg-card/85 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/seller/hub"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to Seller Hub
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-numeric text-xs font-semibold text-muted-foreground tabular-nums">
              Step {step} of 4
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 py-8">{wizardBody}</main>

      <SiteFooter className="pb-6 md:pb-0" />
    </div>
  );
}
