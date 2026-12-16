'use client';

// NS-UI-310: AppShell wiring 5-Tab Mobile Bottom Nav, Desktop Sidebar & Top Utility Bar
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type {
  ActiveScoutDTO,
  GlobalSearchCategoryHit,
  GlobalSearchPersonHit,
  GlobalSearchProductHit,
  ListingCategoryDTO,
  NairaScoutSnapshot,
  PlatformNotification,
} from '@/lib/nairascout-store';
import type { NavTab } from '@/components/HeaderNav';
import { DesktopSidebar } from './DesktopSidebar';
import { TopUtilityBar } from './TopUtilityBar';
import { MobileBottomNav } from './MobileBottomNav';
import { SiteFooter } from './SiteFooter';
import { VerifiedSellerFab } from '@/components/seller/VerifiedSellerFab';

interface AppShellProps {
  activeTab?: NavTab;
  onSelectTab?: (tab: NavTab) => void;
  onOpenGuide?: () => void;
  inboxCount: number;
  cartCount?: number;
  totalEarningsKobo?: number;
  notifications: PlatformNotification[];
  authenticated: boolean;
  activeScout: ActiveScoutDTO | null;
  categories?: ListingCategoryDTO[];
  onSnapshotUpdate?: (snapshot: NairaScoutSnapshot) => void;
  onLogout: () => Promise<void>;
  searchQuery: string;
  selectedLocation: string;
  activeFilterCount?: number;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  onOpenLocationPicker: () => void;
  onOpenFilters?: () => void;
  onOpenMobileSearch?: () => void;
  onSelectSearchProduct?: (product: GlobalSearchProductHit) => void;
  onSelectSearchCategory?: (category: GlobalSearchCategoryHit) => void;
  onSelectSearchBrand?: (brandName: string) => void;
  onSelectSearchPerson?: (person: GlobalSearchPersonHit) => void;
  banners?: React.ReactNode;
  footer?: React.ReactNode;
  headerMode?: 'default' | 'seller-subpage';
  onOpenSellerMenu?: () => void;
  sellerMenuOpen?: boolean;
  children: React.ReactNode;
}

export function AppShell({
  activeTab,
  onSelectTab,
  onOpenGuide,
  inboxCount,
  cartCount = 0,
  totalEarningsKobo = 0,
  notifications,
  authenticated,
  activeScout,
  categories,
  onSnapshotUpdate,
  onLogout,
  searchQuery,
  selectedLocation,
  activeFilterCount = 0,
  onSearchChange,
  onSearchSubmit,
  onOpenLocationPicker,
  onOpenFilters,
  onOpenMobileSearch,
  onSelectSearchProduct,
  onSelectSearchCategory,
  onSelectSearchBrand,
  onSelectSearchPerson,
  banners,
  footer,
  headerMode = 'default',
  onOpenSellerMenu,
  sellerMenuOpen = false,
  children,
}: AppShellProps) {
  const router = useRouter();
  const [addCardOpen, setAddCardOpen] = useState(false);
  const [addWizardOpen, setAddWizardOpen] = useState(false);

  const unreadWalletCount = useMemo(
    () =>
      notifications.filter(
        (n) =>
          !(n.isRead ?? n.read) &&
          (n.category === 'WALLET' || n.category === 'COMMISSION' || n.category === 'PAYOUT')
      ).length,
    [notifications]
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <DesktopSidebar
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        onOpenGuide={onOpenGuide}
        inboxCount={inboxCount}
        cartCount={cartCount}
        unreadWalletCount={unreadWalletCount}
        authenticated={authenticated}
        activeScout={activeScout}
      />

      <div className="flex-1 flex flex-col md:pl-60 min-w-0">
        <TopUtilityBar
          searchQuery={searchQuery}
          selectedLocation={selectedLocation}
          activeFilterCount={activeFilterCount}
          onSearchChange={onSearchChange}
          onSearchSubmit={onSearchSubmit}
          onOpenLocationPicker={onOpenLocationPicker}
          onOpenFilters={onOpenFilters}
          onOpenMobileSearch={onOpenMobileSearch}
          onSelectSearchProduct={onSelectSearchProduct}
          onSelectSearchCategory={onSelectSearchCategory}
          onSelectSearchBrand={onSelectSearchBrand}
          onSelectSearchPerson={onSelectSearchPerson}
          onSelectHome={() => {
            if (onSelectTab) {
              onSelectTab('marketplace');
            } else {
              router.push('/');
            }
          }}
          notifications={notifications}
          cartCount={cartCount}
          authenticated={authenticated}
          headerMode={headerMode}
          onOpenSellerMenu={onOpenSellerMenu}
          sellerMenuOpen={sellerMenuOpen}
        />

        {banners}

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 md:pb-10">
          {children}
        </main>

        {footer ?? <SiteFooter />}
      </div>

      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        onOpenGuide={onOpenGuide}
        inboxCount={inboxCount}
        cartCount={cartCount}
        unreadWalletCount={unreadWalletCount}
        totalEarningsKobo={totalEarningsKobo}
        authenticated={authenticated}
        activeScout={activeScout}
        onLogout={onLogout}
        isAddActive={addCardOpen || addWizardOpen}
        onToggleAdd={() => setAddCardOpen((prev) => !prev)}
        onCloseAdd={() => setAddCardOpen(false)}
      />

      <VerifiedSellerFab
        authenticated={authenticated}
        activeScout={activeScout}
        categories={categories}
        onSnapshotUpdate={onSnapshotUpdate}
        hasBottomNav
        cardOpen={addCardOpen}
        onCardOpenChange={setAddCardOpen}
        onWizardOpenChange={setAddWizardOpen}
      />
    </div>
  );
}
