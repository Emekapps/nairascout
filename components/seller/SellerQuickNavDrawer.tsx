'use client';

// NS-BIZ-001 & NS-UI-346: Slide-over Quick Navigation Side Menu for Seller Hub
import { useEffect } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  ExternalLink,
  Package,
  PackagePlus,
  ReceiptText,
  Store,
  TrendingUp,
  X,
} from '@/components/icons';
import type { NairaScoutSnapshot } from '@/lib/nairascout-store';
import {
  hasSellerFinancialAccess,
  SELLER_TEAM_ROLE_PERMISSIONS,
  type SellerTeamRole,
} from '@/lib/auth/rbac';
import type { SellerHubTab } from '@/components/SellerHubView';

interface SellerQuickNavDrawerProps {
  open: boolean;
  onClose: () => void;
  snapshot: NairaScoutSnapshot;
  onSelectTab: (tab: SellerHubTab) => void;
}

export function SellerQuickNavDrawer({
  open,
  onClose,
  snapshot,
  onSelectTab,
}: SellerQuickNavDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const scout = snapshot.activeScout;
  const sellerProfile = scout?.sellerProfile;
  if (!snapshot.authenticated || !scout || !sellerProfile || sellerProfile.sellerStatus === 'CLOSED') {
    return null;
  }

  const teamRole = (scout.sellerRole ?? 'BUSINESS_OWNER') as SellerTeamRole;
  const teamPerms = scout.sellerPermissions ?? SELLER_TEAM_ROLE_PERMISSIONS.BUSINESS_OWNER;
  const canManageListings =
    teamRole === 'BUSINESS_OWNER' ||
    teamRole === 'BUSINESS_ADMIN' ||
    Boolean(teamPerms.canManageListings);
  const canManageOrders =
    teamRole === 'BUSINESS_OWNER' ||
    teamRole === 'BUSINESS_ADMIN' ||
    Boolean(teamPerms.canManageOrders);
  const canViewAnalytics =
    teamRole === 'BUSINESS_OWNER' ||
    teamRole === 'BUSINESS_ADMIN' ||
    Boolean(teamPerms.canViewAnalytics);
  const canViewFinancials = hasSellerFinancialAccess({
    role: teamRole,
    permissions: teamPerms,
  });

  const totalListings = snapshot.sellerListings.length;
  const openOrdersCount = snapshot.orders.filter(
    (order) =>
      order.fulfilmentStatus !== 'Delivered' &&
      order.fulfilmentStatus !== 'Completed' &&
      order.fulfilmentStatus !== 'Refunded'
  ).length;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="seller-quick-nav-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Quick Navigation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex justify-end"
          onClick={onClose}
        >
          <motion.aside
            key="seller-quick-nav-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 340 }}
            onClick={(e) => e.stopPropagation()}
            className="w-[304px] max-w-[85vw] h-full bg-card text-card-foreground border-l border-border shadow-2xl p-5 flex flex-col gap-5 overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-border">
              <div className="min-w-0">
                <h2 className="font-sans text-base font-bold text-foreground">
                  Quick Navigation
                </h2>
                <p className="text-xs text-muted-foreground truncate mt-0.5">
                  {sellerProfile.sellerName}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Quick Navigation"
                className="p-1.5 -mr-1 -mt-0.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Seller Quick Navigation Links" className="flex flex-col gap-2.5 text-xs">
              {canManageListings && (
                <>
                  <Link
                    href="/seller/listings/new"
                    onClick={onClose}
                    className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] font-semibold hover:opacity-90 transition-opacity"
                  >
                    <span className="flex items-center gap-2.5">
                      <PackagePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                      Create Listing
                    </span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/seller/listings"
                    onClick={onClose}
                    className="flex items-center justify-between gap-2 p-3 rounded-xl border border-border bg-background hover:bg-muted font-semibold text-foreground transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Package className="w-4 h-4 shrink-0" aria-hidden="true" />
                      Manage Listings ({totalListings})
                    </span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </>
              )}

              {canManageOrders && (
                <Link
                  href="/seller/orders"
                  onClick={onClose}
                  className="flex items-center justify-between gap-2 p-3 rounded-xl border border-border bg-background hover:bg-muted font-semibold text-foreground transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <ReceiptText className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Order Fulfilment ({openOrdersCount} open)
                  </span>
                  <span aria-hidden="true">→</span>
                </Link>
              )}

              <Link
                href={`/sellers/${encodeURIComponent(sellerProfile.id)}`}
                onClick={onClose}
                className="flex items-center justify-between gap-2 p-3 rounded-xl border border-border bg-background hover:bg-muted font-semibold text-foreground transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Public Storefront
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
              </Link>

              {canViewAnalytics && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('analytics');
                    onClose();
                  }}
                  className="flex items-center justify-between gap-2 p-3 rounded-xl border border-border bg-background hover:bg-muted font-semibold text-foreground text-left transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <BarChart3 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Sales &amp; Referral Analytics
                  </span>
                  <span aria-hidden="true">→</span>
                </button>
              )}

              {canViewFinancials && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('finance');
                    onClose();
                  }}
                  className="flex items-center justify-between gap-2 p-3 rounded-xl border border-border bg-background hover:bg-muted font-semibold text-foreground text-left transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <TrendingUp className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Seller Financial Summary
                  </span>
                  <span aria-hidden="true">→</span>
                </button>
              )}
            </nav>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
