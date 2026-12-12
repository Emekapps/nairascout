'use client';

// NS-UI-338: Universal Circular FAB + Lasting Camera / Image / Video Selection Card & Slide-Up Create Modal
import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  Check,
  ImagePlus,
  Loader2,
  Plus,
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
import { MAX_LISTING_IMAGES, parseAndNormalizeVideoLink } from '@/lib/media/video-links';
import CreateListingWizard, {
  type CreateListingDraftPrefill,
  savePendingListingDraft,
} from './CreateListingWizard';

interface VerifiedSellerFabProps {
  authenticated: boolean;
  activeScout: ActiveScoutDTO | null;
  categories?: ListingCategoryDTO[];
  onSnapshotUpdate?: (snapshot: NairaScoutSnapshot) => void;
  hasBottomNav?: boolean;
  cardOpen?: boolean;
  onCardOpenChange?: (open: boolean) => void;
  onWizardOpenChange?: (open: boolean) => void;
}

type CardSubView = 'menu' | 'camera-preview' | 'images-preview' | 'video-sheet';

interface CapturedPreview {
  kind: 'image' | 'video';
  file: File;
  previewUrl: string;
}

export function VerifiedSellerFab({
  authenticated,
  activeScout,
  categories,
  onSnapshotUpdate,
  hasBottomNav = false,
  cardOpen: controlledCardOpen,
  onCardOpenChange,
  onWizardOpenChange,
}: VerifiedSellerFabProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [internalCardOpen, setInternalCardOpen] = useState(false);
  const cardOpen = controlledCardOpen !== undefined ? controlledCardOpen : internalCardOpen;
  const setCardOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    const resolved = typeof next === 'function' ? next(cardOpen) : next;
    if (controlledCardOpen === undefined) {
      setInternalCardOpen(resolved);
    }
    onCardOpenChange?.(resolved);
  };

  const [subView, setSubView] = useState<CardSubView>('menu');
  const [wizardModalDraft, setWizardModalDraft] = useState<CreateListingDraftPrefill | null>(null);
  const [wizardOpen, setWizardOpenState] = useState(false);
  const setWizardOpen = (open: boolean) => {
    setWizardOpenState(open);
    onWizardOpenChange?.(open);
  };

  const [cameraCapture, setCameraCapture] = useState<CapturedPreview | null>(null);
  const [selectedImages, setSelectedImages] = useState<CapturedPreview[]>([]);
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [attachedVideos, setAttachedVideos] = useState<string[]>([]);
  const [busyUpload, setBusyUpload] = useState(false);
  const [cardError, setCardError] = useState<string | null>(null);

  const cardContainerRef = useRef<HTMLDivElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  const isActiveSellerProfile = Boolean(
    authenticated && activeScout?.sellerProfile && activeScout.sellerProfile.sellerStatus !== 'CLOSED'
  );

  // Close lasting card on Escape or outside click when in menu/subview
  useEffect(() => {
    if (!cardOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (controlledCardOpen === undefined) {
          setInternalCardOpen(false);
        }
        onCardOpenChange?.(false);
      }
    };
    const handlePointer = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-add-tab-trigger="true"]')) return;
      if (cardContainerRef.current && !cardContainerRef.current.contains(target as Node)) {
        if (controlledCardOpen === undefined) {
          setInternalCardOpen(false);
        }
        onCardOpenChange?.(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handlePointer);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handlePointer);
    };
  }, [cardOpen, controlledCardOpen, onCardOpenChange]);

  if (
    pathname === '/seller/listings/new' ||
    pathname === '/settings' ||
    pathname === '/guide' ||
    pathname === '/programme-rules' ||
    pathname === '/help' ||
    pathname === '/support' ||
    pathname?.startsWith('/products/')
  ) {
    return null;
  }

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.readAsDataURL(file);
    });

  const uploadSellerMediaFile = async (file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/seller/listings/media', {
      method: 'POST',
      headers: { 'X-Requested-With': 'NairaScout' },
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) {
      setCardError(data.error || `Upload failed for ${file.name}.`);
      return null;
    }
    return typeof data.url === 'string' ? data.url : null;
  };

  const resetCardState = () => {
    if (cameraCapture) URL.revokeObjectURL(cameraCapture.previewUrl);
    selectedImages.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    setCameraCapture(null);
    setSelectedImages([]);
    setVideoUrlInput('');
    setAttachedVideos([]);
    setCardError(null);
    setSubView('menu');
  };

  const openWizardWithDraft = (draft: CreateListingDraftPrefill) => {
    savePendingListingDraft(draft);
    setWizardModalDraft(draft);
    setCardOpen(false);
    resetCardState();
    setWizardOpen(true);
  };

  const handleCameraPicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCardError(null);
    const kind: 'image' | 'video' = file.type.startsWith('video/') ? 'video' : 'image';
    if (cameraCapture) URL.revokeObjectURL(cameraCapture.previewUrl);
    setCameraCapture({
      kind,
      file,
      previewUrl: URL.createObjectURL(file),
    });
    setSubView('camera-preview');
  };

  const handleSaveCameraCapture = async () => {
    if (!cameraCapture) return;
    setCardError(null);
    setBusyUpload(true);

    try {
      if (cameraCapture.kind === 'image') {
        if (isActiveSellerProfile) {
          const url = await uploadSellerMediaFile(cameraCapture.file);
          if (!url) {
            setBusyUpload(false);
            return;
          }
          openWizardWithDraft({ imageUrls: [url] });
        } else {
          const dataUrl = await readFileAsDataUrl(cameraCapture.file);
          openWizardWithDraft({ pendingImageDataUrls: [dataUrl] });
        }
      } else {
        if (isActiveSellerProfile) {
          const url = await uploadSellerMediaFile(cameraCapture.file);
          if (!url) {
            setBusyUpload(false);
            return;
          }
          openWizardWithDraft({ videoLinks: [url] });
        } else {
          setCardError('Sign in as a Seller to upload video files, or capture a product photo.');
        }
      }
    } finally {
      setBusyUpload(false);
    }
  };

  const handleImagesPicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;
    setCardError(null);
    const valid: CapturedPreview[] = [];
    for (const file of files.slice(0, MAX_LISTING_IMAGES - selectedImages.length)) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setCardError(`"${file.name}" skipped — JPG, PNG, or WebP only.`);
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        setCardError(`"${file.name}" exceeds the 10 MB image limit.`);
        continue;
      }
      valid.push({ kind: 'image', file, previewUrl: URL.createObjectURL(file) });
    }
    if (valid.length > 0) {
      setSelectedImages((prev) => [...prev, ...valid].slice(0, MAX_LISTING_IMAGES));
      setSubView('images-preview');
    }
  };

  const handleDoneImages = async () => {
    if (selectedImages.length === 0) return;
    setCardError(null);
    setBusyUpload(true);

    try {
      if (isActiveSellerProfile) {
        const urls: string[] = [];
        for (const item of selectedImages) {
          const url = await uploadSellerMediaFile(item.file);
          if (url) urls.push(url);
        }
        if (urls.length === 0) {
          setBusyUpload(false);
          return;
        }
        openWizardWithDraft({ imageUrls: urls });
      } else {
        const dataUrls: string[] = [];
        for (const item of selectedImages) {
          dataUrls.push(await readFileAsDataUrl(item.file));
        }
        openWizardWithDraft({ pendingImageDataUrls: dataUrls });
      }
    } finally {
      setBusyUpload(false);
    }
  };

  const handleAddVideoUrl = () => {
    setCardError(null);
    const parsed = parseAndNormalizeVideoLink(videoUrlInput);
    if (!parsed) {
      setCardError('Enter a valid YouTube or TikTok URL.');
      return;
    }
    setAttachedVideos((prev) => Array.from(new Set([...prev, parsed.url])));
    setVideoUrlInput('');
  };

  const handleUploadDeviceVideo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCardError(null);
    if (!isActiveSellerProfile) {
      setCardError('Sign in as a Seller to upload video files from device storage.');
      return;
    }
    if (!['video/mp4', 'video/webm', 'video/quicktime'].includes(file.type)) {
      setCardError('Use MP4, WebM, or MOV video files only.');
      return;
    }
    if (file.size > 1024 * 1024 * 1024) {
      setCardError('Video file cannot exceed 1 GB.');
      return;
    }
    setBusyUpload(true);
    try {
      const url = await uploadSellerMediaFile(file);
      if (url) {
        setAttachedVideos((prev) => Array.from(new Set([...prev, url])));
      }
    } finally {
      setBusyUpload(false);
    }
  };

  const handleDoneVideos = () => {
    const pendingTrimmed = videoUrlInput.trim();
    const list = [...attachedVideos];
    if (pendingTrimmed) {
      const parsed = parseAndNormalizeVideoLink(pendingTrimmed);
      if (!parsed) {
        setCardError('Enter a valid YouTube or TikTok URL.');
        return;
      }
      if (!list.includes(parsed.url)) list.push(parsed.url);
    }
    openWizardWithDraft({ videoLinks: list });
  };

  return (
    <>
      <div ref={cardContainerRef}>
        {/* Hidden device media pickers */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*,video/*"
          capture="environment"
          onChange={handleCameraPicked}
          className="sr-only"
          aria-label="Capture product photo or video"
        />
        <input
          ref={imageInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleImagesPicked}
          className="sr-only"
          aria-label="Choose product images"
        />
        <input
          ref={videoInputRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
          onChange={handleUploadDeviceVideo}
          className="sr-only"
          aria-label="Choose product video clip"
        />

        {/* Lasting Creation Selection Card above Circular FAB */}
        <AnimatePresence
          onExitComplete={() => {
            setCardError(null);
            setSubView('menu');
          }}
        >
          {cardOpen && (
            <motion.div
              key="fab-creation-card"
              initial={{ opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.94 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className={`fixed ${
                hasBottomNav
                  ? 'left-1/2 -translate-x-1/2 bottom-[76px] md:left-auto md:translate-x-0 md:right-6 md:bottom-[88px]'
                  : 'right-3 bottom-[84px] md:right-6 md:bottom-[88px]'
              } z-45 w-[calc(100vw-24px)] max-w-[324px] rounded-2xl border border-border bg-card text-card-foreground shadow-2xl p-4 space-y-3`}
              role="dialog"
              aria-label="Create Listing Media Options"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-border">
                <p className="font-sans text-xs font-bold uppercase tracking-wider text-foreground">
                  {subView === 'menu'
                    ? 'Start Product Listing'
                    : subView === 'camera-preview'
                      ? 'Camera Preview'
                      : subView === 'images-preview'
                        ? `Selected Photos (${selectedImages.length}/${MAX_LISTING_IMAGES})`
                        : 'Video Link / Clip'}
                </p>
                <button
                  type="button"
                  onClick={() => setCardOpen(false)}
                  aria-label="Close creation card"
                  className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {cardError && (
                <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-2.5 py-2 text-[11px] font-medium text-destructive">
                  {cardError}
                </p>
              )}

              {subView === 'menu' && (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background hover:bg-muted text-left flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <span className="w-9 h-9 rounded-xl bg-[#F2F6F2] dark:bg-[#1F2E24] text-[#2E5339] dark:text-[#6E9470] flex items-center justify-center shrink-0">
                      <Camera className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground">Camera</p>
                      <p className="text-[11px] text-muted-foreground">
                        Take photo or record product video
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background hover:bg-muted text-left flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <span className="w-9 h-9 rounded-xl bg-[#F2F6F2] dark:bg-[#1F2E24] text-[#2E5339] dark:text-[#6E9470] flex items-center justify-center shrink-0">
                      <ImagePlus className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground">Image uploader</p>
                      <p className="text-[11px] text-muted-foreground">
                        Pick up to {MAX_LISTING_IMAGES} photos (JPG/PNG/WebP, ≥600×600px, max 10 MB)
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCardError(null);
                      setSubView('video-sheet');
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background hover:bg-muted text-left flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <span className="w-9 h-9 rounded-xl bg-[#F2F6F2] dark:bg-[#1F2E24] text-[#2E5339] dark:text-[#6E9470] flex items-center justify-center shrink-0">
                      <Video className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground">Video link uploader</p>
                      <p className="text-[11px] text-muted-foreground">
                        Attach YouTube/TikTok link or video clip
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => openWizardWithDraft({})}
                    className="w-full pt-1 text-center text-[11px] font-semibold text-[#2E5339] dark:text-[#6E9470] hover:underline cursor-pointer"
                  >
                    Open Blank Listing Form →
                  </button>
                </div>
              )}

              {subView === 'camera-preview' && cameraCapture && (
                <div className="space-y-3">
                  <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-muted border border-border">
                    {cameraCapture.kind === 'image' ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cameraCapture.previewUrl}
                        alt="Captured product preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <video
                        src={cameraCapture.previewUrl}
                        controls
                        playsInline
                        className="w-full h-full object-cover bg-black"
                      />
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="flex-1 py-2 px-3 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
                    >
                      Retake
                    </button>
                    <button
                      type="button"
                      disabled={busyUpload}
                      onClick={handleSaveCameraCapture}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#2E5339] hover:bg-[#23412C] dark:bg-[#3A6B49] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {busyUpload ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      Save
                    </button>
                  </div>
                </div>
              )}

              {subView === 'images-preview' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                    {selectedImages.map((img, idx) => (
                      <div
                        key={`sel-img-${idx}`}
                        className="relative aspect-square rounded-lg overflow-hidden border border-border bg-muted"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img.previewUrl}
                          alt={`Selected ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            URL.revokeObjectURL(img.previewUrl);
                            setSelectedImages((prev) => prev.filter((_, i) => i !== idx));
                          }}
                          aria-label={`Remove selected image ${idx + 1}`}
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/75 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      className="flex-1 py-2 px-3 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
                    >
                      Add More
                    </button>
                    <button
                      type="button"
                      disabled={busyUpload || selectedImages.length === 0}
                      onClick={handleDoneImages}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#2E5339] hover:bg-[#23412C] dark:bg-[#3A6B49] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {busyUpload ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      Done
                    </button>
                  </div>
                </div>
              )}

              {subView === 'video-sheet' && (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="fab-video-url"
                      className="block text-[11px] font-medium text-muted-foreground"
                    >
                      Paste YouTube or TikTok URL
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id="fab-video-url"
                        type="url"
                        value={videoUrlInput}
                        onChange={(e) => setVideoUrlInput(e.target.value)}
                        placeholder="https://youtube.com/... or tiktok.com/..."
                        className="flex-1 px-2.5 py-2 text-xs bg-background text-foreground border border-input rounded-xl focus:outline-none focus:border-ring"
                      />
                      <button
                        type="button"
                        onClick={handleAddVideoUrl}
                        className="px-2.5 py-2 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={busyUpload}
                    onClick={() => videoInputRef.current?.click()}
                    className="w-full py-2 px-3 rounded-xl border border-dashed border-border bg-muted/40 hover:bg-muted text-xs font-semibold text-foreground inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {busyUpload ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    Choose Video from Device Gallery
                  </button>

                  {attachedVideos.length > 0 && (
                    <div className="space-y-1 max-h-24 overflow-y-auto">
                      {attachedVideos.map((vid, idx) => (
                        <div
                          key={`fab-vid-${idx}`}
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-muted/60 text-[11px]"
                        >
                          <span className="truncate text-foreground">{vid}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setAttachedVideos((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label={`Remove video ${idx + 1}`}
                            className="text-muted-foreground hover:text-destructive cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setCardError(null);
                        setSubView('menu');
                      }}
                      className="flex-1 py-2 px-3 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleDoneVideos}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#2E5339] hover:bg-[#23412C] dark:bg-[#3A6B49] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Done
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Desktop Floating Action Button (mobile uses middle Add tab in bottom nav when hasBottomNav is true) */}
        <button
          type="button"
          onClick={() => {
            setCardError(null);
            setSubView('menu');
            setCardOpen((prev) => !prev);
          }}
          aria-label="Create Listing"
          aria-expanded={cardOpen}
          title="Create Listing"
          className={`fixed ${
            hasBottomNav
              ? 'hidden md:flex md:right-6 md:bottom-6'
              : 'flex right-3 bottom-5 md:right-6 md:bottom-6'
          } z-40 w-14 h-14 rounded-full bg-[#2E5339] text-white dark:bg-[#3A6B49] dark:text-white shadow-lg items-center justify-center hover:opacity-95 active:scale-95 transition-all focus-visible:outline-2 focus-visible:outline-ring cursor-pointer`}
        >
          {cardOpen ? (
            <X className="w-6 h-6" aria-hidden="true" />
          ) : (
            <Plus className="w-6 h-6" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Bottom Slide-Up Multi-Screen Create Listing Modal */}
      <AnimatePresence>
        {wizardOpen && (
          <CreateListingWizard
            key="fab-wizard-modal"
            mode="modal"
            authenticated={authenticated}
            activeScout={activeScout}
            categories={categories}
            initialDraft={wizardModalDraft ?? undefined}
            onClose={() => {
              setWizardOpen(false);
              setWizardModalDraft(null);
            }}
            onComplete={(nextSnapshot, _listingId, action) => {
              setWizardOpen(false);
              setWizardModalDraft(null);
              if (nextSnapshot && onSnapshotUpdate) {
                onSnapshotUpdate(nextSnapshot);
              } else {
                router.push(action === 'publish' ? '/' : '/seller/listings');
                router.refresh();
              }
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
