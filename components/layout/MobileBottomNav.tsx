'use client';

// NS-UI-310, NS-UI-314, NS-UI-342: 4-Tab Icon-Only Bottom Nav Bar (Home, Inbox, Wallet, Accounts) & Updated Accounts Drawer
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import type { ActiveScoutDTO } from '@/lib/nairascout-store';
import { formatWholeNaira } from '@/lib/commission-engine';
import type { NavTab } from '@/components/HeaderNav';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { ThemeToggle } from './ThemeToggle';

interface MobileBottomNavProps {
  activeTab?: NavTab;
  onSelectTab?: (tab: NavTab) => void;
  onOpenGuide?: () => void;
  inboxCount: number;
  unreadWalletCount?: number;
  totalEarningsKobo?: number;
  authenticated: boolean;
  activeScout: ActiveScoutDTO | null;
  onLogout: () => Promise<void>;
}

export function MobileBottomNav({
  activeTab,
  onSelectTab,
  inboxCount,
  unreadWalletCount = 0,
  totalEarningsKobo = 0,
  authenticated,
  activeScout,
  onLogout,
}: MobileBottomNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const dragControls = useDragControls();
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);

  const isVerifiedSeller =
    authenticated && activeScout?.sellerVerificationStatus === 'VERIFIED';

  const isHomeActive =
    pathname === '/' && (!activeTab || activeTab === 'marketplace');
  const isInboxActive =
    pathname?.startsWith('/referrals/inbox') ||
    (pathname === '/' && activeTab === 'referrals');
  const isWalletActive =
    pathname === '/wallet' || (pathname === '/' && activeTab === 'wallet');
  const isAccountsActive =
    accountSheetOpen ||
    pathname?.startsWith('/seller') ||
    pathname === '/settings' ||
    pathname?.startsWith('/referrals/sent') ||
    pathname?.startsWith('/network') ||
    pathname?.startsWith('/wallet/ledger');

  const handleGoHome = () => {
    setAccountSheetOpen(false);
    if (pathname === '/' && onSelectTab) {
      onSelectTab('marketplace');
    } else {
      router.push('/');
    }
  };

  return (
    <>
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed left-3 bottom-3 z-40 h-[74px] w-[calc(100%-84px)] max-w-[360px] rounded-full border border-border bg-card/95 backdrop-blur-md shadow-lg px-2"
      >
        <div className="grid grid-cols-4 h-full items-center justify-items-center">
          {/* 1. Home (28px icon inside 44x44 wrapper, 74x58 tappable area, no label) */}
          <button
            type="button"
            onClick={handleGoHome}
            aria-label="Home"
            className={`h-[74px] w-[58px] inline-flex items-center justify-center transition-colors cursor-pointer rounded-full ${
              isHomeActive && !accountSheetOpen
                ? 'text-[#2E5339] dark:text-[#FFFFFF]'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <span className="w-[44px] h-[44px] inline-flex items-center justify-center">
              <MaterialIcon name="home" size="lg" />
            </span>
          </button>

          {/* 2. Inbox (between Home & Accounts, 28px icon inside 44x44 wrapper, 74x58 tappable area, no label) */}
          <Link
            href="/referrals/inbox"
            onClick={() => setAccountSheetOpen(false)}
            aria-label={inboxCount > 0 ? `Inbox (${inboxCount} referrals)` : 'Inbox'}
            className={`relative h-[74px] w-[58px] inline-flex items-center justify-center transition-colors rounded-full ${
              isInboxActive && !accountSheetOpen
                ? 'text-[#2E5339] dark:text-[#FFFFFF]'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <span className="relative inline-flex items-center justify-center w-[44px] h-[44px]">
              <MaterialIcon name="inbox" size="lg" />
              {inboxCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-1 right-0.5 px-1 min-w-[16px] h-[16px] rounded-full bg-[#5C7C5D] dark:bg-[#6E9470] text-[#FFFFFF] font-numeric text-[10px] font-bold tabular-nums flex items-center justify-center shadow-xs border border-card"
                >
                  {inboxCount > 99 ? '99+' : inboxCount}
                </span>
              )}
            </span>
          </Link>

          {/* 3. Wallet (between Inbox & Accounts, 28px icon inside 44x44 wrapper, 74x58 tappable area, no label) */}
          <Link
            href="/wallet"
            onClick={() => setAccountSheetOpen(false)}
            aria-label={
              unreadWalletCount > 0 ? `Wallet (${unreadWalletCount} updates)` : 'Wallet'
            }
            className={`relative h-[74px] w-[58px] inline-flex items-center justify-center transition-colors rounded-full ${
              isWalletActive && !accountSheetOpen
                ? 'text-[#2E5339] dark:text-[#FFFFFF]'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <span className="relative inline-flex items-center justify-center w-[44px] h-[44px]">
              <MaterialIcon name="account_balance_wallet" size="lg" />
              {unreadWalletCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-1 right-0.5 px-1 min-w-[16px] h-[16px] rounded-full bg-[#5C7C5D] dark:bg-[#6E9470] text-[#FFFFFF] font-numeric text-[10px] font-bold tabular-nums flex items-center justify-center shadow-xs border border-card"
                >
                  {unreadWalletCount > 99 ? '99+' : unreadWalletCount}
                </span>
              )}
            </span>
          </Link>

          {/* 4. Accounts (44x44 Circular Avatar, 74x58 tappable area, no label) */}
          <button
            type="button"
            onClick={() => setAccountSheetOpen((prev) => !prev)}
            aria-label="Accounts"
            aria-expanded={accountSheetOpen}
            className={`h-[74px] w-[58px] inline-flex items-center justify-center transition-colors cursor-pointer rounded-full ${
              isAccountsActive
                ? 'text-[#2E5339] dark:text-[#FFFFFF]'
                : 'text-muted-foreground'
            }`}
          >
            <span className="w-[44px] h-[44px] inline-flex items-center justify-center">
              {authenticated && activeScout ? (
                <UserAvatar
                  avatarUrl={activeScout.avatarUrl}
                  displayName={activeScout.displayName}
                  username={activeScout.handle}
                  size="lg"
                  className={`!w-[44px] !h-[44px] ${
                    accountSheetOpen
                      ? 'ring-2 ring-[#2E5339] dark:ring-[#6E9470]'
                      : 'ring-1 ring-border'
                  }`}
                />
              ) : (
                <span
                  className={`w-[44px] h-[44px] rounded-full bg-muted flex items-center justify-center border ${
                    accountSheetOpen
                      ? 'border-[#2E5339] ring-2 ring-[#2E5339]'
                      : 'border-border'
                  }`}
                >
                  <MaterialIcon name="person" size="md" className="text-muted-foreground" />
                </span>
              )}
            </span>
          </button>
        </div>
      </nav>

      {/* Slide-up Draggable Accounts Bottom Drawer Sheet */}
      <AnimatePresence>
        {accountSheetOpen && (
          <motion.div
            key="account-sheet-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Accounts Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end"
            onClick={() => setAccountSheetOpen(false)}
          >
            <motion.div
              key="account-sheet-panel"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              drag="y"
              dragControls={dragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info: PanInfo) => {
                if (info.offset.y > 90 || info.velocity.y > 450) {
                  setAccountSheetOpen(false);
                }
              }}
              className="w-full max-h-[86vh] overflow-y-auto rounded-t-3xl bg-card border-t border-border p-5 pb-8 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                onPointerDown={(e) => dragControls.start(e)}
                className="touch-none pt-1 pb-2 -mt-2 flex justify-center cursor-grab active:cursor-grabbing"
              >
                <div className="w-12 h-1.5 rounded-full bg-muted-foreground/30" />
              </div>

              {/* 1. User Profile Card */}
              <div className="flex items-start justify-between gap-3 p-3.5 rounded-2xl bg-[#FBF7F2] dark:bg-[#222925] border border-border">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="relative shrink-0">
                    <UserAvatar
                      avatarUrl={activeScout?.avatarUrl}
                      displayName={
                        authenticated && activeScout ? activeScout.displayName : 'Guest Scout'
                      }
                      username={authenticated && activeScout ? activeScout.handle : 'GS'}
                      size="lg"
                      className="!w-14 !h-14 text-base"
                    />
                    {authenticated && activeScout?.accountStatus === 'ACTIVE' && (
                      <span
                        title="Account Active"
                        aria-label="Account Active"
                        className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-[#047857] border-2 border-card"
                      />
                    )}
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <p className="font-sans text-base font-bold text-foreground truncate">
                      {authenticated && activeScout ? activeScout.displayName : 'Guest Scout'}
                    </p>
                    <p className="font-sans text-xs font-medium text-muted-foreground truncate">
                      {authenticated && activeScout
                        ? `@${activeScout.handle}`
                        : 'Sign in for full access'}
                    </p>
                    {authenticated && activeScout?.email && (
                      <p className="font-sans text-xs text-muted-foreground truncate">
                        {activeScout.email}
                      </p>
                    )}
                    {authenticated && activeScout && (
                      <p className="pt-1 font-sans text-xs font-semibold text-foreground tabular-nums">
                        Inbox ({inboxCount} {inboxCount === 1 ? 'referral' : 'referrals'}) • Total
                        earnings ({formatWholeNaira(totalEarningsKobo)})
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAccountSheetOpen(false)}
                  aria-label="Close account sheet"
                  className="p-2 -mr-1 -mt-1 text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
                >
                  <MaterialIcon name="close" size="sm" />
                </button>
              </div>

              {/* Accounts Drawer Menu Items */}
              <div className="space-y-1.5">
                {/* Settings */}
                <Link
                  href="/settings"
                  onClick={() => setAccountSheetOpen(false)}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                >
                  <span className="flex items-center gap-3">
                    <MaterialIcon name="settings" size="sm" className="text-muted-foreground" />
                    Settings
                  </span>
                  <MaterialIcon name="chevron_right" size="xs" className="text-muted-foreground" />
                </Link>

                {/* Seller Setup (when NOT yet Verified Seller) */}
                {!isVerifiedSeller && (
                  <Link
                    href="/seller/setup"
                    onClick={() => setAccountSheetOpen(false)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl bg-[#F2F6F2] dark:bg-[#1F2E24] border border-[#5C7C5D]/30 text-sm font-semibold text-foreground"
                  >
                    <span className="flex items-center gap-3">
                      <MaterialIcon
                        name="storefront"
                        size="sm"
                        className="text-[#2E5339] dark:text-[#6E9470]"
                      />
                      Seller Setup
                    </span>
                    <MaterialIcon name="chevron_right" size="xs" className="text-muted-foreground" />
                  </Link>
                )}

                {/* Verified Seller Pages */}
                {isVerifiedSeller && (
                  <>
                    <Link
                      href="/seller/hub"
                      onClick={() => setAccountSheetOpen(false)}
                      className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl bg-muted/60 text-sm font-semibold text-foreground"
                    >
                      <span className="flex items-center gap-3">
                        <MaterialIcon
                          name="storefront"
                          size="sm"
                          className="text-[#2E5339] dark:text-[#6E9470]"
                        />
                        Seller Hub
                      </span>
                      <MaterialIcon name="chevron_right" size="xs" className="text-muted-foreground" />
                    </Link>

                    <Link
                      href="/seller/listings"
                      onClick={() => setAccountSheetOpen(false)}
                      className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                    >
                      <span className="flex items-center gap-3">
                        <MaterialIcon name="inventory_2" size="sm" className="text-muted-foreground" />
                        Listings
                      </span>
                      <MaterialIcon name="chevron_right" size="xs" className="text-muted-foreground" />
                    </Link>

                    <Link
                      href="/seller/orders"
                      onClick={() => setAccountSheetOpen(false)}
                      className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                    >
                      <span className="flex items-center gap-3">
                        <MaterialIcon name="receipt_long" size="sm" className="text-muted-foreground" />
                        Order Fulfilment
                      </span>
                      <MaterialIcon name="chevron_right" size="xs" className="text-muted-foreground" />
                    </Link>
                  </>
                )}

                {/* Sent, Scouts List, Ancestry, Financial Ledger, Commission Calculator */}
                <Link
                  href="/referrals/sent"
                  onClick={() => setAccountSheetOpen(false)}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                >
                  <span className="flex items-center gap-3">
                    <MaterialIcon name="send" size="sm" className="text-muted-foreground" />
                    Sent
                  </span>
                  <MaterialIcon name="chevron_right" size="xs" className="text-muted-foreground" />
                </Link>

                <Link
                  href="/network/scouts"
                  onClick={() => setAccountSheetOpen(false)}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                >
                  <span className="flex items-center gap-3">
                    <MaterialIcon name="group" size="sm" className="text-muted-foreground" />
                    Scouts List
                  </span>
                  <MaterialIcon name="chevron_right" size="xs" className="text-muted-foreground" />
                </Link>

                <Link
                  href="/network/ancestry"
                  onClick={() => setAccountSheetOpen(false)}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                >
                  <span className="flex items-center gap-3">
                    <MaterialIcon name="account_tree" size="sm" className="text-muted-foreground" />
                    Ancestry
                  </span>
                  <MaterialIcon name="chevron_right" size="xs" className="text-muted-foreground" />
                </Link>

                <Link
                  href="/wallet/ledger"
                  onClick={() => setAccountSheetOpen(false)}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                >
                  <span className="flex items-center gap-3">
                    <MaterialIcon name="receipt_long" size="sm" className="text-muted-foreground" />
                    Financial Ledger
                  </span>
                  <MaterialIcon name="chevron_right" size="xs" className="text-muted-foreground" />
                </Link>

                <Link
                  href="/network/calculator"
                  onClick={() => setAccountSheetOpen(false)}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                >
                  <span className="flex items-center gap-3">
                    <MaterialIcon name="calculate" size="sm" className="text-muted-foreground" />
                    Commission Calculator
                  </span>
                  <MaterialIcon name="chevron_right" size="xs" className="text-muted-foreground" />
                </Link>

                {activeScout?.adminRole && (
                  <Link
                    href="/admin"
                    onClick={() => setAccountSheetOpen(false)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl bg-accent text-sm font-semibold text-accent-foreground"
                  >
                    <span className="flex items-center gap-3">
                      <MaterialIcon name="shield" size="sm" className="text-success" />
                      Admin Governance Console
                    </span>
                    <MaterialIcon name="chevron_right" size="xs" className="text-muted-foreground" />
                  </Link>
                )}

                {/* Appearance (Light / Dark Mode Toggle) */}
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-border">
                  <span className="text-xs font-medium text-foreground">Appearance</span>
                  <ThemeToggle showLabel />
                </div>

                {/* Sign out Button (or Sign In / Join Free for Guests) */}
                <div className="pt-1">
                  {authenticated ? (
                    <button
                      type="button"
                      onClick={async () => {
                        setAccountSheetOpen(false);
                        await onLogout();
                      }}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-semibold bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors cursor-pointer"
                    >
                      <MaterialIcon name="logout" size="xs" />
                      Sign out
                    </button>
                  ) : (
                    <Link
                      href="/auth/login"
                      onClick={() => setAccountSheetOpen(false)}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-semibold bg-primary text-primary-foreground border border-primary-border"
                    >
                      <MaterialIcon name="login" size="xs" />
                      Sign In / Join Free
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
