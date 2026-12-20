'use client';

// NS-UI-310, NS-UI-314, NS-UI-342: 5-Tab Icon-Only Bottom Nav Bar (Home, Inbox, Add, Wallet, Accounts) & Updated Accounts Drawer
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react';
import {
  BookOpen,
  Calculator,
  ChevronRight,
  GitBranch,
  HelpCircle,
  Home,
  Inbox,
  LifeBuoy,
  LogIn,
  LogOut,
  Package,
  Plus,
  ReceiptText,
  Send,
  Settings,
  Shield,
  ShoppingBag,
  ShoppingCart,
  Store,
  User,
  Users,
  Wallet,
  X,
} from '@/components/icons';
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
  cartCount?: number;
  unreadWalletCount?: number;
  totalEarningsKobo?: number;
  authenticated: boolean;
  activeScout: ActiveScoutDTO | null;
  onLogout: () => Promise<void>;
  isAddActive?: boolean;
  onToggleAdd?: () => void;
  onCloseAdd?: () => void;
}

export function MobileBottomNav({
  activeTab,
  onSelectTab,
  inboxCount,
  cartCount = 0,
  unreadWalletCount = 0,
  totalEarningsKobo = 0,
  authenticated,
  activeScout,
  onLogout,
  isAddActive = false,
  onToggleAdd,
  onCloseAdd,
}: MobileBottomNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const dragControls = useDragControls();
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);

  const isVerifiedSeller =
    authenticated && activeScout?.sellerVerificationStatus === 'VERIFIED';
  const canAccessSellerPortal =
    authenticated &&
    Boolean(activeScout?.isSeller) &&
    activeScout?.sellerProfile?.sellerStatus !== 'CLOSED' &&
    (isVerifiedSeller ||
      (Boolean(activeScout?.sellerRole) && activeScout?.sellerRole !== 'BUSINESS_OWNER'));

  const isHomeActive =
    pathname === '/' && (!activeTab || activeTab === 'marketplace');
  const isInboxActive =
    pathname?.startsWith('/referrals/inbox') ||
    (pathname === '/' && activeTab === 'referrals');
  const isWalletActive =
    pathname === '/wallet' || (pathname === '/' && activeTab === 'wallet');
  const isAccountsActive =
    accountSheetOpen ||
    pathname?.startsWith('/cart') ||
    pathname?.startsWith('/orders') ||
    pathname?.startsWith('/seller') ||
    pathname === '/settings' ||
    pathname?.startsWith('/referrals/sent') ||
    pathname?.startsWith('/network') ||
    pathname?.startsWith('/wallet/ledger');

  const suppressRouteActive = accountSheetOpen || isAddActive;
  const activeTabClass = 'text-[#2E5339] dark:text-[#FFFFFF]';
  const inactiveTabClass =
    'text-[#A1A7A1] dark:text-[#5E6661] hover:text-[#2E5339] dark:hover:text-[#FFFFFF]';

  const handleGoHome = () => {
    setAccountSheetOpen(false);
    onCloseAdd?.();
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
        className="md:hidden fixed inset-x-0 bottom-0 z-40 h-[64px] border-t border-border bg-background/95 backdrop-blur-md"
      >
        <div className="max-w-lg mx-auto grid grid-cols-5 h-full items-center justify-items-center px-2">
          {/* 1. Home (44x44 icon, 64x48 tappable area, no label) */}
          <button
            type="button"
            onClick={handleGoHome}
            aria-label="Home"
            className={`h-[64px] w-[48px] inline-flex items-center justify-center transition-colors cursor-pointer ${
              isHomeActive && !suppressRouteActive ? activeTabClass : inactiveTabClass
            }`}
          >
            <Home className="w-[44px] h-[44px] p-2" aria-hidden="true" />
          </button>

          {/* 2. Inbox (between Home & Add, 44x44 icon, 64x48 tappable area, no label) */}
          <Link
            href="/referrals/inbox"
            onClick={() => {
              setAccountSheetOpen(false);
              onCloseAdd?.();
            }}
            aria-label={inboxCount > 0 ? `Inbox (${inboxCount} referrals)` : 'Inbox'}
            className={`relative h-[64px] w-[48px] inline-flex items-center justify-center transition-colors ${
              isInboxActive && !suppressRouteActive ? activeTabClass : inactiveTabClass
            }`}
          >
            <span className="relative inline-flex items-center justify-center w-[44px] h-[44px]">
              <Inbox className="w-[44px] h-[44px] p-2" aria-hidden="true" />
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

          {/* 3. Add (middle tab between Inbox & Wallet, 44x44 icon, 64x48 tappable area, no label) */}
          <button
            type="button"
            data-add-tab-trigger="true"
            onClick={() => {
              setAccountSheetOpen(false);
              onToggleAdd?.();
            }}
            aria-label="Add Listing"
            aria-expanded={isAddActive}
            className={`h-[64px] w-[48px] inline-flex items-center justify-center transition-colors cursor-pointer ${
              isAddActive && !accountSheetOpen ? activeTabClass : inactiveTabClass
            }`}
          >
            <Plus className="w-[44px] h-[44px] p-2" aria-hidden="true" />
          </button>

          {/* 4. Wallet (between Add & Accounts, 44x44 icon, 64x48 tappable area, no label) */}
          <Link
            href="/wallet"
            onClick={() => {
              setAccountSheetOpen(false);
              onCloseAdd?.();
            }}
            aria-label={
              unreadWalletCount > 0 ? `Wallet (${unreadWalletCount} updates)` : 'Wallet'
            }
            className={`relative h-[64px] w-[48px] inline-flex items-center justify-center transition-colors ${
              isWalletActive && !suppressRouteActive ? activeTabClass : inactiveTabClass
            }`}
          >
            <span className="relative inline-flex items-center justify-center w-[44px] h-[44px]">
              <Wallet className="w-[44px] h-[44px] p-2" aria-hidden="true" />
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

          {/* 5. Accounts (40x40 Circular Avatar, 64x48 tappable area, no label) */}
          <button
            type="button"
            onClick={() => {
              onCloseAdd?.();
              setAccountSheetOpen((prev) => !prev);
            }}
            aria-label="Accounts"
            aria-expanded={accountSheetOpen}
            className={`h-[64px] w-[48px] inline-flex items-center justify-center transition-colors cursor-pointer ${
              isAccountsActive && !isAddActive ? activeTabClass : inactiveTabClass
            }`}
          >
            <span className="w-[40px] h-[40px] inline-flex items-center justify-center">
              {authenticated && activeScout ? (
                <UserAvatar
                  avatarUrl={activeScout.avatarUrl}
                  displayName={activeScout.displayName}
                  username={activeScout.handle}
                  size="lg"
                  className={`!w-[40px] !h-[40px] ${
                    accountSheetOpen
                      ? 'ring-2 ring-[#2E5339] dark:ring-[#FFFFFF]'
                      : 'ring-1 ring-border opacity-85'
                  }`}
                />
              ) : (
                <span
                  className={`w-[40px] h-[40px] rounded-full bg-muted flex items-center justify-center border transition-colors ${
                    accountSheetOpen
                      ? 'border-[#2E5339] ring-2 ring-[#2E5339] dark:border-[#FFFFFF] dark:ring-[#FFFFFF]'
                      : 'border-border'
                  }`}
                >
                  <User className="w-5 h-5" aria-hidden="true" />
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
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Accounts Drawer Menu Items — Grouped for One-Job Clarity & Desktop Parity */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="px-3.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Purchases
                  </p>
                  <Link
                    href="/cart"
                    onClick={() => setAccountSheetOpen(false)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                  >
                    <span className="flex items-center gap-3">
                      <ShoppingCart className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                      Shopping Cart
                    </span>
                    <span className="flex items-center gap-2">
                      {cartCount > 0 && (
                        <span className="font-numeric text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-[#6B4214] dark:bg-[#8A5820] text-white tabular-nums">
                          {cartCount}
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                    </span>
                  </Link>
                  <Link
                    href="/orders"
                    onClick={() => setAccountSheetOpen(false)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                  >
                    <span className="flex items-center gap-3">
                      <ShoppingBag className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                      My Orders
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </div>

                <div className="space-y-1">
                  <p className="px-3.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Referrals &amp; Network
                  </p>
                  <Link
                    href="/referrals/sent"
                    onClick={() => setAccountSheetOpen(false)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                  >
                    <span className="flex items-center gap-3">
                      <Send className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                      Sent Referrals
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/network/scouts"
                    onClick={() => setAccountSheetOpen(false)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                  >
                    <span className="flex items-center gap-3">
                      <Users className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                      Scouts List
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/network/ancestry"
                    onClick={() => setAccountSheetOpen(false)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                  >
                    <span className="flex items-center gap-3">
                      <GitBranch className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                      Ancestry
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/network/calculator"
                    onClick={() => setAccountSheetOpen(false)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                  >
                    <span className="flex items-center gap-3">
                      <Calculator className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                      Commission Calculator
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </div>

                <div className="space-y-1">
                  <p className="px-3.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Wallet &amp; Ledger
                  </p>
                  <Link
                    href="/wallet/withdraw"
                    onClick={() => setAccountSheetOpen(false)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                  >
                    <span className="flex items-center gap-3">
                      <Wallet className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                      Withdraw Earnings
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/wallet/ledger"
                    onClick={() => setAccountSheetOpen(false)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                  >
                    <span className="flex items-center gap-3">
                      <ReceiptText className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                      Financial Ledger
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </div>

                <div className="space-y-1">
                  <p className="px-3.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Seller
                  </p>
                  {!canAccessSellerPortal ? (
                    <Link
                      href="/seller/setup"
                      onClick={() => setAccountSheetOpen(false)}
                      className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#F2F6F2] dark:bg-[#1F2E24] border border-[#5C7C5D]/30 text-sm font-semibold text-foreground"
                    >
                      <span className="flex items-center gap-3">
                        <Store className="w-4 h-4 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />
                        Seller Setup
                      </span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                    </Link>
                  ) : (
                    <>
                      <Link
                        href="/seller/hub"
                        onClick={() => setAccountSheetOpen(false)}
                        className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-muted/60 text-sm font-semibold text-foreground"
                      >
                        <span className="flex items-center gap-3">
                          <Store className="w-4 h-4 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />
                          Seller Hub
                        </span>
                        <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/seller/listings"
                        onClick={() => setAccountSheetOpen(false)}
                        className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                      >
                        <span className="flex items-center gap-3">
                          <Package className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                          Seller Listings
                        </span>
                        <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/seller/orders"
                        onClick={() => setAccountSheetOpen(false)}
                        className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                      >
                        <span className="flex items-center gap-3">
                          <ShoppingBag className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                          Order Fulfilment
                        </span>
                        <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                      </Link>
                    </>
                  )}
                </div>

                {activeScout?.adminRole && (
                  <Link
                    href="/admin"
                    onClick={() => setAccountSheetOpen(false)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-accent text-sm font-semibold text-accent-foreground"
                  >
                    <span className="flex items-center gap-3">
                      <Shield className="w-4 h-4 text-success" aria-hidden="true" />
                      Admin Governance Console
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  </Link>
                )}

                <div className="space-y-1">
                  <p className="px-3.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Account &amp; Help
                  </p>
                  <Link
                    href="/settings"
                    onClick={() => setAccountSheetOpen(false)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                  >
                    <span className="flex items-center gap-3">
                      <Settings className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                      Settings
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/guide"
                    onClick={() => setAccountSheetOpen(false)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                  >
                    <span className="flex items-center gap-3">
                      <BookOpen className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                      Program Guide
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/help"
                    onClick={() => setAccountSheetOpen(false)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                  >
                    <span className="flex items-center gap-3">
                      <HelpCircle className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                      Help Centre
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/support"
                    onClick={() => setAccountSheetOpen(false)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl hover:bg-muted text-sm font-medium text-foreground"
                  >
                    <span className="flex items-center gap-3">
                      <LifeBuoy className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                      Support
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </div>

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
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-semibold bg-[#000000] text-[#FFFFFF] hover:bg-[#1A1A1A] dark:bg-[#FFFFFF] dark:text-[#000000] dark:hover:bg-[#E5E5E5] transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      Sign out
                    </button>
                  ) : (
                    <Link
                      href="/auth/login"
                      onClick={() => setAccountSheetOpen(false)}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-semibold bg-primary text-primary-foreground border border-primary-border"
                    >
                      <LogIn className="w-4 h-4" aria-hidden="true" />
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
