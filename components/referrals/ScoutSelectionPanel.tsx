'use client';

// NS-UI-336: Non-Blocking Right-Edge Unfolding Scout Selection Panel & Instant Auto-Dispatch
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import { Check, Loader2, ShareArrow, Users, X } from '@/components/icons';
import type {
  NairaScoutSnapshot,
  ProductListing,
  ProductReferralEvent,
} from '@/lib/nairascout-store';
import { playShareNotificationChime } from '@/lib/media/sound';
import { UserAvatar } from '@/components/shared/UserAvatar';

const MAX_SHARE_RECIPIENTS = 20;

interface ScoutSelectionPanelProps {
  product: ProductListing | null;
  snapshot: NairaScoutSnapshot;
  onClose: () => void;
  onShareToScout: (
    product: ProductListing,
    recipientScoutId: string
  ) => Promise<ProductReferralEvent[] | null>;
  onOpenShareModal: (product: ProductListing) => void;
}

export function ScoutSelectionPanel({
  product,
  snapshot,
  onClose,
  onShareToScout,
  onOpenShareModal,
}: ScoutSelectionPanelProps) {
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [sharedIds, setSharedIds] = useState<string[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [showAllAccepted, setShowAllAccepted] = useState(false);

  const eligibleContacts = useMemo(() => {
    if (!product) return [];
    return snapshot.scoutsList.filter((c) => !c.blocked && !c.muteReferrals);
  }, [product, snapshot.scoutsList]);

  const matchedContacts = useMemo(() => {
    if (!product) return [];
    const targetCat = product.category.toLowerCase();
    const interestMatched = eligibleContacts.filter((c) => {
      const interests = c.interestCategories ?? [];
      const preferred = c.preferredCategories ?? [];
      return (
        interests.some((cat) => cat.toLowerCase() === targetCat) ||
        preferred.some((cat) => cat.toLowerCase() === targetCat)
      );
    });
    const list = showAllAccepted ? eligibleContacts : interestMatched;
    return list.filter((c) => !dismissedIds.includes(c.scoutId));
  }, [product, eligibleContacts, showAllAccepted, dismissedIds]);

  if (!product) return null;

  const referralRestriction = snapshot.activeScout?.activeRestrictions?.find(
    (r) => r.status === 'ACTIVE' && r.capabilityCode === 'CREATE_REFERRAL'
  );
  const atBatchCap = sharedIds.length >= MAX_SHARE_RECIPIENTS;

  const handleTapScoutChip = async (scoutId: string) => {
    if (
      busyId ||
      sharedIds.includes(scoutId) ||
      atBatchCap ||
      Boolean(referralRestriction)
    ) {
      return;
    }
    setBusyId(scoutId);
    const events = await onShareToScout(product, scoutId);
    if (events && events.length > 0) {
      playShareNotificationChime();
      setSharedIds((prev) => (prev.includes(scoutId) ? prev : [...prev, scoutId]));
    }
    setBusyId(null);
  };

  const handleDismissChip = (scoutId: string) => {
    setDismissedIds((prev) => (prev.includes(scoutId) ? prev : [...prev, scoutId]));
  };

  return (
    <AnimatePresence>
      <div
        role="region"
        aria-label={`Share ${product.title} to Scouts`}
        className="fixed right-2 sm:right-4 top-20 bottom-24 z-35 w-[196px] sm:w-[238px] flex flex-col justify-between gap-2 pointer-events-none"
      >
        {/* Top Floating Panel Header */}
        <motion.div
          initial={{ opacity: 0, x: 28, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 28, scale: 0.95 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto rounded-2xl border border-border bg-card/95 backdrop-blur-md shadow-xl p-2.5 space-y-1.5 shrink-0"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#5C7C5D] dark:text-[#6E9470] truncate">
                {product.category}
              </p>
              <p className="text-xs font-bold text-foreground truncate">{product.title}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Scout selection panel"
              className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground leading-snug">
            Tap to Share · Drag down to dismiss ({sharedIds.length}/{MAX_SHARE_RECIPIENTS})
          </p>
        </motion.div>

        {/* Sequential Unfolding Scout Chips */}
        <div className="flex-1 overflow-y-auto scrollbar-none py-0.5 space-y-2 pr-0.5">
          {!snapshot.authenticated ? (
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              className="pointer-events-auto rounded-2xl border border-border bg-card/95 backdrop-blur-md shadow-xl p-3 space-y-2.5"
            >
              <p className="text-xs font-semibold text-foreground">
                Sign in to Share with your Scouts List
              </p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Send traceable product cards to contacts or share via link.
              </p>
              <Link
                href="/auth/login"
                className="block w-full text-center py-2 px-3 rounded-xl bg-[#2E5339] dark:bg-[#3A6B49] text-white text-xs font-bold"
              >
                Sign In
              </Link>
            </motion.div>
          ) : referralRestriction ? (
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              className="pointer-events-auto rounded-2xl border border-destructive/40 bg-card/95 backdrop-blur-md shadow-xl p-3 text-[11px] text-destructive"
            >
              Sharing restricted ({referralRestriction.reason}).
            </motion.div>
          ) : matchedContacts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              className="pointer-events-auto rounded-2xl border border-border bg-card/95 backdrop-blur-md shadow-xl p-3 space-y-2"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Users className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
                <span>
                  {eligibleContacts.length === 0
                    ? 'No active Scouts yet'
                    : `No Scouts tagged for ${product.category}`}
                </span>
              </div>
              {eligibleContacts.length > 0 && !showAllAccepted ? (
                <button
                  type="button"
                  onClick={() => setShowAllAccepted(true)}
                  className="w-full py-1.5 px-2.5 rounded-xl border border-border bg-background hover:bg-muted text-[11px] font-semibold text-foreground cursor-pointer"
                >
                  Show All Scouts ({eligibleContacts.length})
                </button>
              ) : (
                <Link
                  href="/network/scouts"
                  onClick={onClose}
                  className="block w-full text-center py-1.5 px-2.5 rounded-xl border border-border bg-background hover:bg-muted text-[11px] font-semibold text-foreground"
                >
                  Manage Scouts List
                </Link>
              )}
            </motion.div>
          ) : (
            matchedContacts.map((contact, idx) => {
              const isShared = sharedIds.includes(contact.scoutId);
              const isBusy = busyId === contact.scoutId;
              const tags = Array.from(
                new Set([
                  ...(contact.interestCategories ?? []),
                  ...(contact.preferredCategories ?? []),
                ])
              ).slice(0, 2);

              return (
                <motion.div
                  key={contact.contactId}
                  initial={{ opacity: 0, scaleY: 0.25, x: 36, rotateX: -24 }}
                  animate={{ opacity: 1, scaleY: 1, x: 0, rotateX: 0 }}
                  exit={{ opacity: 0, y: 40, scale: 0.9 }}
                  transition={{
                    delay: idx * 0.055,
                    duration: 0.24,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{ transformOrigin: 'top right' }}
                  drag={isShared ? false : 'y'}
                  dragConstraints={{ top: 0, bottom: 120 }}
                  dragElastic={{ top: 0.06, bottom: 0.55 }}
                  onDragEnd={(_, info: PanInfo) => {
                    if (!isShared && (info.offset.y > 48 || info.velocity.y > 300)) {
                      handleDismissChip(contact.scoutId);
                    }
                  }}
                  className="pointer-events-auto touch-pan-x"
                >
                  <button
                    type="button"
                    disabled={isBusy || isShared || atBatchCap}
                    onClick={() => handleTapScoutChip(contact.scoutId)}
                    className={`w-full text-left rounded-2xl border p-2.5 shadow-lg backdrop-blur-md transition-colors cursor-pointer ${
                      isShared
                        ? 'border-[#5C7C5D] bg-[#F2F6F2] dark:border-[#6E9470] dark:bg-[#1F2E24]'
                        : 'border-border bg-card/95 hover:border-[#2E5339] dark:hover:border-[#6E9470]'
                    } disabled:cursor-default`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <UserAvatar
                        avatarUrl={contact.avatarUrl}
                        displayName={contact.displayName}
                        username={contact.handle}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-foreground truncate">
                          {contact.displayName}
                        </p>
                        <p className="text-[10px] text-muted-foreground truncate">
                          @{contact.handle}
                        </p>
                      </div>
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                          isShared
                            ? 'bg-[#5C7C5D] dark:bg-[#6E9470] text-white'
                            : 'bg-[#2E5339] dark:bg-[#3A6B49] text-white'
                        }`}
                      >
                        {isBusy ? (
                          <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                        ) : isShared ? (
                          <Check className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <ShareArrow className="w-3 h-3" aria-hidden="true" />
                        )}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1">
                      <div className="flex flex-wrap gap-1 min-w-0">
                        {tags.map((tag) => {
                          const isExact = tag.toLowerCase() === product.category.toLowerCase();
                          return (
                            <span
                              key={tag}
                              className={`px-1.5 py-0.5 rounded-md text-[9px] font-semibold truncate max-w-[115px] ${
                                isExact
                                  ? 'bg-[#2E5339] text-white dark:bg-[#3A6B49]'
                                  : 'bg-secondary text-secondary-foreground border border-border'
                              }`}
                            >
                              {tag}
                            </span>
                          );
                        })}
                      </div>
                      {isShared && (
                        <span className="text-[10px] font-bold text-[#2E5339] dark:text-[#6E9470] shrink-0">
                          Shared ✓
                        </span>
                      )}
                    </div>
                  </button>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Compact Share Link / Social Footer */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="pointer-events-auto rounded-2xl border border-border bg-card/95 backdrop-blur-md shadow-xl p-2 space-y-1.5 shrink-0"
        >
          {eligibleContacts.length > 0 && !showAllAccepted && matchedContacts.length > 0 && (
            <button
              type="button"
              onClick={() => setShowAllAccepted(true)}
              className="w-full py-1 text-[10px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
            >
              View all Scouts ({eligibleContacts.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const target = product;
              onClose();
              onOpenShareModal(target);
            }}
            className="w-full h-9 px-3 rounded-xl bg-[#2E5339] hover:bg-[#23412C] dark:bg-[#3A6B49] dark:hover:bg-[#305A3D] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <ShareArrow className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Share Link / Social</span>
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
