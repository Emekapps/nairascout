'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { motion } from 'motion/react';
import type {
  GlobalSearchCategoryHit,
  GlobalSearchPersonHit,
  GlobalSearchProductHit,
  MarketplaceOrder,
  NairaScoutSnapshot,
  OrderFulfilmentStatus,
  ProductListing,
  ProductReferralEvent,
  SellerPlanId,
} from '@/lib/nairascout-store';
import {
  NAIRASCOUT_EARNINGS_DISCLAIMER,
  NAIRASCOUT_TAGLINE,
  NAIRASCOUT_VALUE_PROPOSITION,
} from '@/lib/constants/foundation-content';
import { NIGERIAN_STATES_SEED } from '@/lib/constants/nigeria-and-categories';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import type { NavTab } from './HeaderNav';
import { AppShell } from './layout/AppShell';
import MarketplaceView from './MarketplaceView';
import ReferralsView from './ReferralsView';
import NetworkView, { type NetworkSubTab } from './NetworkView';
import WalletView from './WalletView';
import SellerHubView from './SellerHubView';
import CheckoutDrawer from './CheckoutDrawer';
import ReferProductModal from './ReferProductModal';
import { ScoutSelectionPanel } from './referrals/ScoutSelectionPanel';
import CreateListingWizard from './seller/CreateListingWizard';
import { LocationPickerSheet } from './location/LocationPickerSheet';

// NS-UI-310: Support initialSearchQuery and initialCategory from URL params
interface NairaScoutAppProps {
  initialSnapshot: NairaScoutSnapshot;
  initialRefEvent?: string | null;
  initialTab?: NavTab;
  initialSearchQuery?: string;
  initialCategory?: string;
}

export default function NairaScoutApp({
  initialSnapshot,
  initialRefEvent,
  initialTab,
  initialSearchQuery = '',
  initialCategory = 'All',
}: NairaScoutAppProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [snapshot, setSnapshot] = useState<NairaScoutSnapshot>(initialSnapshot);
  const [activeTab, setActiveTab] = useState<NavTab>(
    initialTab ?? (initialRefEvent ? 'referrals' : 'marketplace')
  );
  const [globalSearchQuery, setGlobalSearchQuery] = useState(initialSearchQuery);
  const [locationFilter, setLocationFilter] = useState<string>('All');
  const [locationSheetOpen, setLocationSheetOpen] = useState(false);
  const [marketplaceCategoryFilter, setMarketplaceCategoryFilter] = useState<string>(initialCategory);
  const [networkSubTab, setNetworkSubTab] = useState<NetworkSubTab>('explorer');
  const [networkScoutSearch, setNetworkScoutSearch] = useState('');
  const [checkoutSession, setCheckoutSession] = useState<{
    product: ProductListing;
    referralEvent: ProductReferralEvent | null;
  } | null>(null);
  const [sharePanelProduct, setSharePanelProduct] = useState<ProductListing | null>(null);
  const [referModalProduct, setReferModalProduct] = useState<ProductListing | null>(null);
  const [duplicateProduct, setDuplicateProduct] = useState<ProductListing | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; message: string } | null>(null);

  const isActiveSeller = Boolean(
    snapshot.authenticated &&
      snapshot.activeScout?.sellerProfile &&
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

  const handleSelectSearchProduct = (product: GlobalSearchProductHit) => {
    setGlobalSearchQuery('');
    router.push(`/products/${encodeURIComponent(product.id)}`);
  };

  const handleSelectSearchCategory = (cat: GlobalSearchCategoryHit) => {
    setMarketplaceCategoryFilter(cat.name);
    setGlobalSearchQuery('');
    setActiveTab('marketplace');
  };

  const handleSelectSearchPerson = (person: GlobalSearchPersonHit) => {
    if (!snapshot.authenticated && person.isSeller && person.sellerName) {
      setMarketplaceCategoryFilter('All');
      setGlobalSearchQuery(person.sellerName);
      setActiveTab('marketplace');
    } else {
      setGlobalSearchQuery('');
      setNetworkSubTab('scouts_list');
      setNetworkScoutSearch(person.username);
      setActiveTab('network');
    }
  };

  useEffect(() => {
    if (!initialRefEvent) return;
    void fetch('/api/nairascout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'NairaScout',
      },
      body: JSON.stringify({
        action: 'mark_referral_opened',
        referralEventId: initialRefEvent,
      }),
    }).catch(() => undefined);
  }, [initialRefEvent]);

  const invalidateScoutQueries = () => {
    void queryClient.invalidateQueries({ queryKey: ['scout-stats'] });
    void queryClient.invalidateQueries({ queryKey: ['scout-activity'] });
    void queryClient.invalidateQueries({ queryKey: ['scout-commissions'] });
  };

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

  const callApi = async (body: Record<string, unknown>) => {
    return callJsonApi('/api/nairascout', body);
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
    setActiveTab('marketplace');
    showFeedback('ok', 'Signed out cleanly.');
    router.refresh();
  };

  const handleConfirmOrder = async (payload: {
    productListingId: string;
    quantity: number;
    referralEventId: string | null;
  }): Promise<MarketplaceOrder | null> => {
    const data = await callApi({ action: 'checkout', ...payload });
    if (!data?.order) return null;
    invalidateScoutQueries();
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
    invalidateScoutQueries();
    showFeedback(
      'ok',
      events.length === 1
        ? `Referral card ${events[0].id} sent to @${events[0].recipientHandle}.`
        : `${events.length} referral cards dispatched across your Scouts List.`
    );
    return events;
  };

  const handleAdvanceOrder = async (orderId: string, nextStatus: OrderFulfilmentStatus) => {
    const data = await callApi({ action: 'advance_order', orderId, nextStatus });
    if (data?.order) {
      invalidateScoutQueries();
      showFeedback('ok', `Order ${orderId} updated to ${nextStatus}. Ledger updated.`);
    }
  };

  const handleInviteScout = async (targetScoutId: string, interestCategories?: string[]) => {
    const data = await callApi({
      action: 'invite_scout',
      targetScoutId,
      interestCategories: interestCategories ?? [],
    });
    if (data?.invitation) {
      showFeedback(
        'ok',
        `Scouts List invitation sent to @${data.invitation.otherHandle}.`
      );
    }
  };

  const handleRespondInvite = async (
    invitationId: string,
    decision: 'accept' | 'reject' | 'withdraw'
  ) => {
    const data = await callApi({ action: 'respond_invite', invitationId, decision });
    if (data) {
      showFeedback('ok', `Invitation updated (${decision}).`);
    }
  };

  const handleManageContact = async (payload: {
    contactId?: string;
    targetUserId?: string;
    operation: 'remove' | 'block' | 'unblock';
  }) => {
    const data = await callApi({ action: 'manage_contact', ...payload });
    if (data) {
      showFeedback('ok', 'Scouts List relationship updated.');
    }
  };

  const handleReportAbuse = async (payload: {
    reportedUserId: string;
    reason: string;
    description: string;
  }): Promise<boolean> => {
    const data = await callApi({ action: 'report_abuse', ...payload });
    if (!data?.report) return false;
    showFeedback('ok', `Abuse report ${data.report.id} logged for Trust & Safety review.`);
    return true;
  };

  const handleActivateSeller = async (payload: {
    sellerType: 'INDIVIDUAL' | 'BUSINESS';
    sellerName: string;
    logoUrl?: string | null;
    description: string;
    businessCategory: string;
    businessRegNumber?: string;
    businessAddress?: string;
    planId: SellerPlanId;
    evidencePaths: string[];
    termsAccepted: boolean;
  }): Promise<boolean> => {
    const data = await callJsonApi('/api/seller/onboarding', payload);
    if (!data?.seller) return false;
    showFeedback(
      'ok',
      'Seller onboarding submitted. You may create Draft listings while verification is pending.'
    );
    return true;
  };


  const handlePublishListing = async (listingId: string) => {
    const data = await callJsonApi(`/api/seller/listings/${encodeURIComponent(listingId)}/publish`, {});
    if (data?.listing) {
      showFeedback('ok', `Listing "${data.listing.title}" published to Marketplace.`);
    }
  };

  const handleSelectPlan = async (planId: SellerPlanId) => {
    const data = await callApi({ action: 'update_seller_plan', planId });
    if (data) {
      showFeedback('ok', `Seller plan updated to ${planId}.`);
    }
  };

  const handleManageTeam = async (payload: Record<string, unknown>): Promise<boolean> => {
    const data = await callJsonApi('/api/seller/team', payload);
    if (!data) return false;
    showFeedback('ok', 'Seller team membership updated.');
    return true;
  };

  const activeInboxCount = snapshot.referralsInbox.filter((r) => r.status === 'active').length;

  const banners = (
    <>
      {feedback && (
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
      )}

      {snapshot.activeScout?.accountStatus === 'PENDING_ACTIVATION' && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200 text-center">
          Email confirmation required (<strong>PENDING_ACTIVATION</strong>) before creating
          referrals, publishing listings, or making purchases.{' '}
          <Link
            href={`/auth/verify-email?email=${encodeURIComponent(snapshot.activeScout.email)}`}
            className="underline font-semibold"
          >
            Verify Email Address Now
          </Link>
        </div>
      )}

      {snapshot.activeScout?.activeRestrictions &&
        snapshot.activeScout.activeRestrictions.some((r) => r.status === 'ACTIVE') && (
          <div className="bg-destructive/10 border-b border-destructive/30 px-4 py-2.5 text-xs text-destructive text-center">
            Active capability restriction(s):{' '}
            <span className="font-sans font-semibold">
              {snapshot.activeScout.activeRestrictions
                .filter((r) => r.status === 'ACTIVE')
                .map((r) => r.capabilityCode)
                .join(', ')}
            </span>{' '}
            — Unrelated account features remain operational.{' '}
            <a href="/settings" className="underline font-semibold">
              Review &amp; Appeal
            </a>
          </div>
        )}

      {(!snapshot.dbConfigured || !snapshot.supabaseConfigured) && (
        <div className="bg-amber-500/10 border-b border-amber-500/30 px-4 py-2.5 text-xs text-amber-700 dark:text-amber-300 text-center">
          Live database and authentication require environment configuration:{' '}
          {!snapshot.dbConfigured && <span className="font-sans font-semibold">DATABASE_URL </span>}
          {!snapshot.supabaseConfigured && (
            <span className="font-sans font-semibold">
              NEXT_PUBLIC_SUPABASE_URL NEXT_PUBLIC_SUPABASE_ANON_KEY
            </span>
          )}
        </div>
      )}
    </>
  );

  const footer = (
    <footer className="border-t border-border bg-card/70 pb-24 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 text-xs text-muted-foreground">
        <div className="space-y-1.5 max-w-2xl">
          <p className="font-semibold text-foreground">
            NairaScout… {NAIRASCOUT_TAGLINE}
          </p>
          <p className="leading-relaxed">{NAIRASCOUT_VALUE_PROPOSITION}</p>
          <p className="text-[11px] opacity-90">{NAIRASCOUT_EARNINGS_DISCLAIMER}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 shrink-0">
          <Link
            href="/guide?policy=programme-rules"
            className="hover:text-foreground transition-colors"
          >
            Guide
          </Link>
          <button
            type="button"
            onClick={() => {
              setNetworkSubTab('simulator');
              setActiveTab('network');
            }}
            className="hover:text-foreground transition-colors cursor-pointer"
          >
            Commission Calculator
          </button>
          <Link
            href="/guide?policy=payout-policy"
            className="hover:text-foreground transition-colors"
          >
            Payout Policy
          </Link>
          <Link
            href="/guide?policy=platform-boundaries"
            className="hover:text-foreground transition-colors"
          >
            Platform Boundaries
          </Link>
          <Link href="/help" className="hover:text-foreground transition-colors">
            Help Centre
          </Link>
          <Link href="/support" className="hover:text-foreground transition-colors">
            Support
          </Link>
        </div>
      </div>
    </footer>
  );

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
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
        onSearchChange={(q) => setGlobalSearchQuery(q)}
        onSearchSubmit={() => {
          setActiveTab('marketplace');
        }}
        onOpenLocationPicker={() => setLocationSheetOpen(true)}
        onSelectSearchProduct={handleSelectSearchProduct}
        onSelectSearchCategory={handleSelectSearchCategory}
        onSelectSearchPerson={handleSelectSearchPerson}
        banners={banners}
        footer={footer}
      >
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          {activeTab === 'marketplace' && (
            <MarketplaceView
              snapshot={snapshot}
              externalSearchQuery={globalSearchQuery}
              onExternalSearchChange={setGlobalSearchQuery}
              externalLocationFilter={locationFilter}
              onExternalLocationChange={setLocationFilter}
              externalCategoryFilter={marketplaceCategoryFilter}
              onExternalCategoryChange={setMarketplaceCategoryFilter}
              onStartDirectCheckout={(product) =>
                setCheckoutSession({ product, referralEvent: null })
              }
              onOpenReferModal={(product) => setSharePanelProduct(product)}
              onDuplicateListing={
                isActiveSeller ? (product) => setDuplicateProduct(product) : undefined
              }
              onGoToReferrals={() => setActiveTab('referrals')}
            />
          )}

          {activeTab === 'referrals' && (
            <ReferralsView
              snapshot={snapshot}
              onStartReferralCheckout={(product, referralEvent) =>
                setCheckoutSession({ product, referralEvent })
              }
              onOpenReferModal={(product) => setSharePanelProduct(product)}
            />
          )}

          {activeTab === 'network' && (
            <NetworkView
              snapshot={snapshot}
              externalSubTab={networkSubTab}
              onExternalSubTabChange={setNetworkSubTab}
              externalScoutSearch={networkScoutSearch}
              onExternalScoutSearchChange={setNetworkScoutSearch}
              onInviteScout={handleInviteScout}
              onRespondInvite={handleRespondInvite}
              onManageContact={handleManageContact}
              onReportAbuse={handleReportAbuse}
              onOpenReferForProduct={(product) => setSharePanelProduct(product)}
            />
          )}

          {activeTab === 'wallet' && (
            <WalletView snapshot={snapshot} onSnapshotUpdated={setSnapshot} />
          )}

          {activeTab === 'seller' && (
            <SellerHubView
              snapshot={snapshot}
              onAdvanceOrder={handleAdvanceOrder}
              onPublishListing={handlePublishListing}
              onSelectPlan={handleSelectPlan}
              onActivateSeller={handleActivateSeller}
              onManageTeam={handleManageTeam}
              onLogoUpdated={setSnapshot}
            />
          )}
        </motion.div>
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
        key={sharePanelProduct?.id ?? 'share-panel-closed'}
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
        onOpenShareModal={(product) => setReferModalProduct(product)}
      />

      <ReferProductModal
        key={referModalProduct?.id ?? 'closed'}
        product={referModalProduct}
        snapshot={snapshot}
        onClose={() => setReferModalProduct(null)}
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
            invalidateScoutQueries();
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
          setActiveTab('marketplace');
        }}
        onClose={() => setLocationSheetOpen(false)}
      />
    </>
  );
}
