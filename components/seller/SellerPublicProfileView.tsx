'use client';

// NS-UI-344: Public Seller Business Profile View (/sellers/[id])
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Building2,
  MapPin,
  Package,
  ShieldCheck,
  Store,
  TrendingUp,
} from '@/components/icons';
import type {
  GlobalSearchCategoryHit,
  GlobalSearchPersonHit,
  GlobalSearchProductHit,
  MarketplaceOrder,
  NairaScoutSnapshot,
  ProductListing,
  ProductReferralEvent,
  PublicSellerProfileDTO,
} from '@/lib/nairascout-store';
import { NIGERIAN_STATES_SEED } from '@/lib/constants/nigeria-and-categories';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { ProductCard } from '@/components/marketplace/ProductCard';
import CheckoutDrawer from '@/components/CheckoutDrawer';
import ReferProductModal from '@/components/ReferProductModal';
import { ScoutSelectionPanel } from '@/components/referrals/ScoutSelectionPanel';
import CreateListingWizard from '@/components/seller/CreateListingWizard';
import { LocationPickerSheet } from '@/components/location/LocationPickerSheet';

interface SellerPublicProfileViewProps {
  initialSnapshot: NairaScoutSnapshot;
  seller: PublicSellerProfileDTO;
  listings: ProductListing[];
}

export default function SellerPublicProfileView({
  initialSnapshot,
  seller,
  listings,
}: SellerPublicProfileViewProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [snapshot, setSnapshot] = useState<NairaScoutSnapshot>(initialSnapshot);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState<string>('All');
  const [locationSheetOpen, setLocationSheetOpen] = useState(false);
  const [checkoutSession, setCheckoutSession] = useState<{
    product: ProductListing;
    referralEvent: ProductReferralEvent | null;
  } | null>(null);
  const [sharePanelProduct, setSharePanelProduct] = useState<ProductListing | null>(null);
  const [referModalState, setReferModalState] = useState<{
    product: ProductListing;
    initialRecipientId?: string;
  } | null>(null);
  const [duplicateProduct, setDuplicateProduct] = useState<ProductListing | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; message: string } | null>(null);

  const isOwnerSeller = Boolean(
    snapshot.authenticated &&
      snapshot.activeScout?.sellerProfile &&
      snapshot.activeScout.sellerProfile.id === seller.id &&
      snapshot.activeScout.sellerProfile.sellerStatus !== 'CLOSED'
  );

  const availableStates = useMemo(() => {
    const dbStates =
      snapshot.states && snapshot.states.length > 0
        ? snapshot.states.map((s) => s.name)
        : NIGERIAN_STATES_SEED.map((s) => s.name);
    const productCities = snapshot.products.map((p) => p.sellerCity).filter(Boolean);
    return Array.from(new Set([...dbStates, ...productCities]));
  }, [snapshot.states, snapshot.products]);

  const showFeedback = (type: 'ok' | 'err', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => {
      setFeedback((prev) => (prev?.message === message ? null : prev));
    }, 5000);
  };

  const callJsonApi = async (url: string, body: Record<string, unknown>) => {
    const res = await fetch(url, {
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

  const handleLogout = async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    const data = await callJsonApi('/api/auth/session', { action: 'logout' });
    if (data?.snapshot) {
      setSnapshot(data.snapshot);
    }
    router.push('/');
    router.refresh();
  };

  const handleConfirmOrder = async (payload: {
    productListingId: string;
    quantity: number;
    referralEventId: string | null;
  }): Promise<MarketplaceOrder | null> => {
    const data = await callJsonApi('/api/nairascout', { action: 'checkout', ...payload });
    if (!data?.order) return null;
    queryClient.invalidateQueries({ queryKey: ['scout-category-sales'] });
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
    const data = await callJsonApi('/api/nairascout', { action: 'refer_product', ...payload });
    const events: ProductReferralEvent[] = Array.isArray(data?.events)
      ? data.events
      : data?.event
        ? [data.event]
        : [];
    if (events.length === 0) return null;
    queryClient.invalidateQueries({ queryKey: ['scout-category-sales'] });
    showFeedback(
      'ok',
      events.length === 1
        ? `Referral card ${events[0].id} sent to @${events[0].recipientHandle}.`
        : `${events.length} referral cards dispatched across your Scouts List.`
    );
    return events;
  };

  const handleSelectSearchProduct = (product: GlobalSearchProductHit) => {
    setGlobalSearchQuery('');
    router.push(`/products/${encodeURIComponent(product.id)}`);
  };

  const handleSelectSearchCategory = (cat: GlobalSearchCategoryHit) => {
    setGlobalSearchQuery('');
    router.push(`/?category=${encodeURIComponent(cat.name)}`);
  };

  const handleSelectSearchPerson = (person: GlobalSearchPersonHit) => {
    setGlobalSearchQuery('');
    if (!snapshot.authenticated && person.isSeller && person.sellerName) {
      router.push(`/?q=${encodeURIComponent(person.sellerName)}`);
    } else {
      router.push('/network/scouts');
    }
  };

  const sellerListings = useMemo(() => {
    const liveIds = new Map(snapshot.products.map((p) => [p.id, p]));
    return listings.map((item) => liveIds.get(item.id) ?? item);
  }, [listings, snapshot.products]);

  const activeInboxCount = snapshot.referralsInbox.filter((r) => r.status === 'active').length;
  const sellerLocationLabel = [seller.sellerLga, seller.sellerCity].filter(Boolean).join(', ');
  const memberSinceLabel = new Intl.DateTimeFormat('en-NG', {
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Lagos',
  }).format(new Date(seller.createdAt));

  const banners = feedback ? (
    <div
      role="status"
      aria-live="polite"
      className={`border-b px-4 py-2.5 text-xs font-medium text-center ${
        feedback.type === 'ok'
          ? 'bg-accent border-border text-accent-foreground'
          : 'bg-destructive/10 border-destructive/30 text-destructive'
      }`}
    >
      {feedback.message}
    </div>
  ) : null;

  return (
    <>
      <AppShell
        inboxCount={activeInboxCount}
        totalEarningsKobo={
          (snapshot.wallet.availableKobo ?? 0) +
          (snapshot.wallet.pendingKobo ?? 0) +
          (snapshot.wallet.paidKobo ?? 0)
        }
        notifications={snapshot.notifications}
        authenticated={snapshot.authenticated}
        activeScout={snapshot.activeScout}
        categories={snapshot.categories}
        onSnapshotUpdate={setSnapshot}
        onLogout={handleLogout}
        searchQuery={globalSearchQuery}
        selectedLocation={locationFilter}
        onSearchChange={setGlobalSearchQuery}
        onSearchSubmit={() => {
          const q = globalSearchQuery.trim();
          router.push(q ? `/?q=${encodeURIComponent(q)}` : '/');
        }}
        onOpenLocationPicker={() => setLocationSheetOpen(true)}
        onSelectSearchProduct={handleSelectSearchProduct}
        onSelectSearchCategory={handleSelectSearchCategory}
        onSelectSearchPerson={handleSelectSearchPerson}
        banners={banners}
      >
        <div className="space-y-6">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to Home
            </Link>
          </div>

          {/* Public Seller Business Profile Header */}
          <section className="rounded-2xl bg-card border border-border p-5 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="relative inline-flex shrink-0">
                  <UserAvatar
                    avatarUrl={seller.logoUrl}
                    displayName={seller.sellerName}
                    size="logo"
                    shape="circle"
                    className="bg-secondary text-secondary-foreground border-border"
                  />
                  {seller.hasActiveSellerBadge && (
                    <span
                      aria-label="Active Seller"
                      className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#10B981] border-2 border-card"
                    />
                  )}
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-sans text-xl sm:text-2xl font-bold text-foreground truncate">
                      {seller.sellerName}
                    </h1>
                    {seller.isVerified && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F2F6F2] dark:bg-[#1F2E24] border border-[#5C7C5D]/40 text-[#2E5339] dark:text-[#6E9470] text-[11px] font-semibold shrink-0">
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        Verified Seller
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                      {seller.businessCategory}
                    </span>
                    {sellerLocationLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                          {sellerLocationLabel}
                        </span>
                      </>
                    )}
                    {seller.hasActiveSellerBadge && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-foreground font-semibold">
                          <Store className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
                          ACTIVE
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0 text-center bg-[#F7F5F0] dark:bg-[#222925] border border-border rounded-xl px-4 py-3">
                <div>
                  <p className="text-[11px] text-muted-foreground">Listings</p>
                  <p className="font-numeric text-base font-bold text-foreground tabular-nums">
                    {sellerListings.length}
                  </p>
                </div>
                <div className="border-x border-border px-3">
                  <p className="text-[11px] text-muted-foreground">Units Sold</p>
                  <p className="font-numeric text-base font-bold text-foreground tabular-nums">
                    {seller.totalUnitsSold.toLocaleString('en-NG')}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">Member Since</p>
                  <p className="font-numeric text-xs font-bold text-foreground pt-1 whitespace-nowrap">
                    {memberSinceLabel}
                  </p>
                </div>
              </div>
            </div>

            {seller.description && (
              <p className="text-sm text-muted-foreground leading-relaxed border-t border-border/70 pt-4">
                {seller.description}
              </p>
            )}

            {seller.isStorePaused && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                <p className="font-bold">Store Paused — Purchases Disabled</p>
                <p>
                  {seller.storePauseReason ||
                    'This storefront is temporarily paused. Listings remain open for inspection and Share referrals, while checkouts are paused until the Seller reopens.'}
                </p>
                {seller.storeReopenAt && (
                  <p className="font-semibold">
                    Expected reopening: {seller.storeReopenAt.slice(0, 10)}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Seller Published Listings */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-foreground" aria-hidden="true" />
                <h2 className="font-sans text-lg font-bold text-foreground">
                  Published Products ({sellerListings.length})
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                10-Day Fulfilment SLA
              </span>
            </div>

            {sellerListings.length === 0 ? (
              <div className="bg-card border border-border rounded-2xl p-10 text-center space-y-2">
                <p className="font-sans text-base font-semibold text-foreground">
                  No active listings published yet
                </p>
                <p className="text-xs text-muted-foreground">
                  Check back soon for new listings from {seller.sellerName}.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
                {sellerListings.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    snapshot={snapshot}
                    onBuyDirect={(item) =>
                      setCheckoutSession({ product: item, referralEvent: null })
                    }
                    onRefer={(item) => setSharePanelProduct(item)}
                    onShareBatch={(item, recipientScoutIds) =>
                      handleSendReferral({
                        productListingId: item.id,
                        recipientScoutIds,
                        note: '',
                      })
                    }
                    onOpenShareModal={(item, initialRecipientId) =>
                      setReferModalState({ product: item, initialRecipientId })
                    }
                    onDuplicate={isOwnerSeller ? (item) => setDuplicateProduct(item) : undefined}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </AppShell>

      <CheckoutDrawer
        authenticated={snapshot.authenticated}
        session={checkoutSession}
        onClose={() => setCheckoutSession(null)}
        onOtpAuthenticated={(nextSnapshot) => {
          setSnapshot(nextSnapshot);
          showFeedback('ok', 'Email verified. Complete your order below.');
        }}
        onConfirmOrder={handleConfirmOrder}
      />

      <ScoutSelectionPanel
        key={sharePanelProduct?.id ?? 'seller-share-panel-closed'}
        product={sharePanelProduct}
        snapshot={snapshot}
        onClose={() => setSharePanelProduct(null)}
        onShareToScout={(product, recipientScoutId) =>
          handleSendReferral({
            productListingId: product.id,
            recipientScoutIds: [recipientScoutId],
            note: '',
          })
        }
        onOpenShareModal={(product) => setReferModalState({ product })}
      />

      <ReferProductModal
        key={referModalState ? `${referModalState.product.id}-${referModalState.initialRecipientId ?? 'all'}` : 'seller-refer-closed'}
        product={referModalState?.product ?? null}
        snapshot={snapshot}
        initialRecipientId={referModalState?.initialRecipientId ?? null}
        onClose={() => setReferModalState(null)}
        onSendReferral={handleSendReferral}
      />

      {duplicateProduct && (
        <CreateListingWizard
          key={`duplicate-${duplicateProduct.id}`}
          mode="modal"
          initialSnapshot={snapshot}
          initialDraft={{
            title: duplicateProduct.title,
            category: duplicateProduct.category,
            stock: '',
            priceNaira: String(Math.round(duplicateProduct.priceKobo / 100)),
            deliveryFeeNaira: '',
            description: duplicateProduct.description,
            imageUrls:
              duplicateProduct.imageUrls && duplicateProduct.imageUrls.length > 0
                ? duplicateProduct.imageUrls
                : duplicateProduct.imageUrl
                  ? [duplicateProduct.imageUrl]
                  : [],
            videoLinks: [],
          }}
          onClose={() => setDuplicateProduct(null)}
          onComplete={(nextSnapshot, _listingId, action) => {
            setDuplicateProduct(null);
            if (nextSnapshot) setSnapshot(nextSnapshot);
            showFeedback(
              'ok',
              action === 'publish'
                ? 'Listing published immediately to Marketplace Feed.'
                : 'Listing saved to Seller Drafts.'
            );
          }}
        />
      )}

      <LocationPickerSheet
        open={locationSheetOpen}
        selectedLocation={locationFilter}
        states={availableStates}
        lgas={snapshot.lgas}
        onSelectLocation={(loc) => {
          setLocationFilter(loc);
          router.push('/');
        }}
        onClose={() => setLocationSheetOpen(false)}
      />
    </>
  );
}
