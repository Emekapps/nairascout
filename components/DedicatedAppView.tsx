'use client';

// NS-UI-310: Shared Dedicated Page Shell for Standalone App Router Routes
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from '@/components/icons';
import type {
  GlobalSearchCategoryHit,
  GlobalSearchPersonHit,
  GlobalSearchProductHit,
  MarketplaceOrder,
  NairaScoutSnapshot,
  OrderFulfilmentStatus,
  ProductListing,
  ProductReferralEvent,
  SellerClassification,
  SellerPlanId,
  VerificationDocumentType,
} from '@/lib/nairascout-store';
import { formatKoboToNaira } from '@/lib/commission-engine';
import {
  DEFAULT_MARKETPLACE_FILTERS,
  type MarketplaceFilterState,
} from '@/lib/search-filters';
import { NIGERIAN_STATES_SEED } from '@/lib/constants/nigeria-and-categories';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { AppShell } from './layout/AppShell';
import { SiteFooter } from './layout/SiteFooter';
import ReferralsView from './ReferralsView';
import NetworkView from './NetworkView';
import WalletView from './WalletView';
import SellerHubView, {
  type SellerHubTab,
  type SellerListingUpdatePatch,
} from './SellerHubView';
import PrivacySettingsView from './settings/PrivacySettingsView';
import CheckoutDrawer, { type CheckoutConfirmPayload } from './CheckoutDrawer';
import ReferProductModal from './ReferProductModal';
import { ScoutSelectionPanel } from './referrals/ScoutSelectionPanel';
import { LocationPickerSheet } from './location/LocationPickerSheet';
import { SearchFiltersSheet } from './marketplace/SearchFiltersSheet';
import { SellerQuickNavDrawer } from './seller/SellerQuickNavDrawer';

export type DedicatedAppSection =
  | 'referrals-inbox'
  | 'referrals-sent'
  | 'network-scouts'
  | 'network-ancestry'
  | 'network-calculator'
  | 'wallet'
  | 'wallet-withdraw'
  | 'wallet-ledger'
  | 'seller-hub'
  | 'seller-listings'
  | 'seller-orders'
  | 'seller-setup'
  | 'privacy-settings';

interface DedicatedAppViewProps {
  initialSnapshot: NairaScoutSnapshot;
  section: DedicatedAppSection;
}

export default function DedicatedAppView({
  initialSnapshot,
  section,
}: DedicatedAppViewProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [snapshot, setSnapshot] = useState<NairaScoutSnapshot>(initialSnapshot);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState<string>('All');
  const [locationSheetOpen, setLocationSheetOpen] = useState(false);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [networkScoutSearch, setNetworkScoutSearch] = useState('');
  const [checkoutSession, setCheckoutSession] = useState<{
    product: ProductListing;
    referralEvent: ProductReferralEvent | null;
  } | null>(null);
  const [sharePanelProduct, setSharePanelProduct] = useState<ProductListing | null>(null);
  const [referModalProduct, setReferModalProduct] = useState<ProductListing | null>(null);
  const [sellerMenuOpen, setSellerMenuOpen] = useState(false);
  const [sellerHubTab, setSellerHubTab] = useState<SellerHubTab>('overview');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; message: string } | null>(null);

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

  const invalidateScoutQueries = () => {
    void queryClient.invalidateQueries({ queryKey: ['scout-stats'] });
    void queryClient.invalidateQueries({ queryKey: ['scout-activity'] });
    void queryClient.invalidateQueries({ queryKey: ['scout-commissions'] });
    void queryClient.invalidateQueries({ queryKey: ['wallet-ledger'] });
    void queryClient.invalidateQueries({ queryKey: ['seller-dashboard'] });
  };

  const callJsonApi = async (
    url: string,
    body?: Record<string, unknown>,
    method: 'POST' | 'PATCH' | 'DELETE' = 'POST'
  ) => {
    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'NairaScout',
      },
      body: method === 'DELETE' ? undefined : JSON.stringify(body ?? {}),
    });
    const rawText = await res.text();
    let data: Record<string, any> = {};
    if (rawText) {
      try {
        data = JSON.parse(rawText);
      } catch {
        data = { error: res.ok ? undefined : `Request failed (HTTP ${res.status}).` };
      }
    }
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
    router.push('/');
    router.refresh();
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

  const handleConfirmOrder = async (
    payload: CheckoutConfirmPayload
  ): Promise<MarketplaceOrder | null> => {
    const data = await callApi({ action: 'checkout', ...payload });
    if (!data?.order) return null;
    invalidateScoutQueries();
    showFeedback(
      'ok',
      data.order.attributionType === 'referral_card'
        ? `Order ${data.order.id} placed with Referral-Card Attribution.`
        : `Direct order ${data.order.id} placed (0% Scout commission).`
    );
    return data.order;
  };

  const handleSendReferral = async (payload: {
    productListingId: string;
    recipientScoutIds: string[];
    note: string;
    upstreamReferralEventId?: string | null;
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
      showFeedback('ok', `Order ${orderId} updated to ${nextStatus}.`);
    }
  };

  const handlePublishListing = async (listingId: string) => {
    try {
      const res = await fetch(`/api/seller/listings/${encodeURIComponent(listingId)}/publish`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({}),
      });
      const rawText = await res.text();
      let data: Record<string, any> = {};
      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch {
          data = {};
        }
      }
      if (!res.ok) {
        const message = data.error || `Could not publish listing (HTTP ${res.status}).`;
        showFeedback('err', message);
        return { ok: false, error: message };
      }
      if (data.snapshot) {
        setSnapshot(data.snapshot);
      }
      if (!data.listing) {
        const message = 'Listing could not be published. Please try again.';
        showFeedback('err', message);
        return { ok: false, error: message };
      }
      invalidateScoutQueries();
      if (data.listing.status !== 'PUBLISHED') {
        const message =
          data.listing.moderationStatus === 'PENDING_REVIEW'
            ? `Listing "${data.listing.title}" was submitted for moderation review and is not live yet.`
            : `Listing "${data.listing.title}" remained ${data.listing.status}.`;
        showFeedback('err', message);
        return {
          ok: false,
          error: message,
          status: data.listing.status,
          moderationStatus: data.listing.moderationStatus,
        };
      }
      const message = `Listing "${data.listing.title}" published to Marketplace.`;
      showFeedback('ok', message);
      return { ok: true, status: data.listing.status, message };
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Network error while publishing listing.';
      showFeedback('err', message);
      return { ok: false, error: message };
    }
  };

  const handleWithdrawListing = async (listingId: string) => {
    const data = await callJsonApi(`/api/seller/listings/${encodeURIComponent(listingId)}`, {
      action: 'withdraw',
    });
    if (data?.listing) {
      invalidateScoutQueries();
      showFeedback(
        'ok',
        `Listing "${data.listing.title}" withdrawn. Monthly publication usage remains recorded.`
      );
    }
  };

  const handleUpdateListing = async (
    listingId: string,
    patch: SellerListingUpdatePatch
  ): Promise<boolean> => {
    const data = await callJsonApi(
      `/api/seller/listings/${encodeURIComponent(listingId)}`,
      patch as Record<string, unknown>,
      'PATCH'
    );
    if (!data?.listing) return false;
    invalidateScoutQueries();
    showFeedback(
      'ok',
      `Listing "${data.listing.title}" updated without using a monthly publication slot.`
    );
    return true;
  };

  const handleDeleteDraftListing = async (listingId: string): Promise<boolean> => {
    const data = await callJsonApi(
      `/api/seller/listings/${encodeURIComponent(listingId)}`,
      undefined,
      'DELETE'
    );
    if (!data?.ok) return false;
    invalidateScoutQueries();
    showFeedback('ok', 'Draft listing deleted.');
    return true;
  };

  const handleSelectPlan = async (planId: SellerPlanId) => {
    const data = await callApi({ action: 'update_seller_plan', planId });
    if (data) {
      showFeedback('ok', `Seller plan switched to ${planId.toUpperCase()}.`);
    }
  };

  const handleManageSubscription = async (payload: {
    operation: 'purchase' | 'renew' | 'upgrade' | 'schedule_downgrade' | 'cancel' | 'reactivate';
    planId?: SellerPlanId;
    retainedListingIds?: string[];
  }): Promise<boolean> => {
    const data = await callApi({ action: 'manage_subscription', ...payload });
    if (!data?.subscription) return false;
    const chargedKobo = Number(data.subscription.chargedKobo || 0);
    if (payload.operation === 'upgrade') {
      showFeedback(
        'ok',
        `Plan upgraded to ${String(payload.planId || '').toUpperCase()}${
          chargedKobo > 0 ? ` (${formatKoboToNaira(chargedKobo)} prorated charge recorded)` : ''
        }.`
      );
    } else if (payload.operation === 'schedule_downgrade') {
      showFeedback(
        'ok',
        `Downgrade to ${String(payload.planId || '').toUpperCase()} scheduled for end of billing cycle.`
      );
    } else if (payload.operation === 'cancel') {
      showFeedback('ok', 'Auto-renewal cancelled. Plan benefits stay active until cycle end.');
    } else if (payload.operation === 'reactivate') {
      showFeedback('ok', 'Subscription auto-renewal reactivated.');
    } else if (payload.operation === 'renew') {
      showFeedback(
        'ok',
        `Subscription renewed for 30 days (${formatKoboToNaira(chargedKobo)}).`
      );
    } else {
      showFeedback('ok', 'Seller subscription updated.');
    }
    return true;
  };

  const handleToggleStorePause = async (
    paused: boolean,
    options?: { reason?: string | null; reopenAt?: string | null }
  ) => {
    const data = await callApi({
      action: 'toggle_store_pause',
      paused,
      reason: options?.reason ?? null,
      reopenAt: options?.reopenAt ?? null,
    });
    if (data?.ok) {
      invalidateScoutQueries();
      showFeedback(
        'ok',
        paused
          ? 'Store paused. Your listings remain inspectable while checkout is disabled until resumed.'
          : 'Store resumed. Active listings are open for purchase in the Marketplace again.'
      );
    }
  };

  const handleUpdateSellerSettings = async (patch: {
    sellerName?: string;
    description?: string;
    businessCategory?: string;
    businessContactEmail?: string | null;
    businessContactPhone?: string | null;
    sellerState?: string | null;
    sellerLga?: string | null;
    businessAddress?: string | null;
    authorisedRepName?: string | null;
    authorisedRepContact?: string | null;
  }): Promise<boolean> => {
    const data = await callJsonApi('/api/seller/settings', patch, 'PATCH');
    if (!data?.ok) return false;
    invalidateScoutQueries();
    showFeedback('ok', 'Seller business profile & contact settings updated.');
    return true;
  };

  const handleSaveSellerDraft = async (
    draft: Record<string, unknown> | null
  ): Promise<boolean> => {
    const data = await callJsonApi('/api/seller/onboarding', { draft }, 'PATCH');
    if (!data?.ok) return false;
    showFeedback('ok', 'Seller onboarding progress saved. You can resume anytime.');
    return true;
  };

  const handleActivateSeller = async (payload: {
    sellerType: 'INDIVIDUAL' | 'BUSINESS';
    sellerClassification: SellerClassification;
    legalFirstName?: string;
    legalLastName?: string;
    country?: string;
    sellerState?: string;
    sellerLga?: string;
    authorisedRepName?: string;
    authorisedRepContact?: string;
    sellerName: string;
    logoUrl?: string | null;
    description: string;
    businessCategory: string;
    businessRegNumber?: string;
    businessAddress?: string;
    businessContactEmail?: string;
    businessContactPhone?: string;
    planId: SellerPlanId;
    documentType: VerificationDocumentType;
    evidencePaths: string[];
    termsAccepted: boolean;
  }): Promise<boolean> => {
    const data = await callJsonApi('/api/seller/onboarding', payload);
    if (!data?.seller) return false;
    showFeedback(
      'ok',
      'Seller verification application submitted. You may create Draft listings while verification is under review.'
    );
    return true;
  };

  const handleManageTeam = async (payload: Record<string, unknown>): Promise<boolean> => {
    const data = await callJsonApi('/api/seller/team', payload);
    if (!data) return false;
    invalidateScoutQueries();
    showFeedback('ok', 'Business Seller team updated.');
    return true;
  };

  const handleInviteScout = async (
    targetScoutId: string,
    interestCategories?: string[],
    personalMessage?: string
  ) => {
    const data = await callApi({
      action: 'invite_scout',
      targetScoutId,
      interestCategories: interestCategories ?? [],
      personalMessage: personalMessage ?? null,
    });
    if (data) {
      showFeedback('ok', 'Scouts List invitation sent.');
    }
  };

  const handleRespondInvite = async (
    invitationId: string,
    decision: 'accept' | 'reject' | 'withdraw'
  ) => {
    const data = await callApi({ action: 'respond_invite', invitationId, decision });
    if (data) {
      showFeedback('ok', `Invitation ${decision}ed.`);
    }
  };

  const handleManageContact = async (payload: {
    contactId?: string;
    targetUserId?: string;
    operation: 'remove' | 'block' | 'unblock';
  }) => {
    const data = await callApi({ action: 'manage_contact', ...payload });
    if (data) {
      showFeedback('ok', `Relationship updated (${payload.operation}).`);
    }
  };

  const handleMuteScout = async (targetUserId: string, muted: boolean): Promise<boolean> => {
    const data = await callApi({ action: 'mute_scout', targetUserId, muted });
    if (!data?.ok) return false;
    showFeedback(
      'ok',
      muted
        ? 'Notifications muted for this Scout (referral cards still deliver).'
        : 'Notifications unmuted for this Scout.'
    );
    return true;
  };

  const handleReportAbuse = async (payload: {
    reportedUserId: string;
    invitationId?: string | null;
    category?: string;
    reason: string;
    description: string;
    evidencePaths?: string[];
  }) => {
    const data = await callApi({ action: 'report_abuse', ...payload });
    if (!data) return false;
    showFeedback('ok', 'Abuse report logged for Trust & Safety review.');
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

      {(snapshot.activeScout?.pendingTeamInvitations?.length ?? 0) > 0 &&
        section !== 'seller-setup' &&
        section !== 'seller-hub' && (
          <div className="bg-accent border-b border-border px-4 py-2.5 text-xs text-foreground text-center">
            You have{' '}
            <strong>{snapshot.activeScout?.pendingTeamInvitations?.length}</strong> pending Growth
            Plus store team invitation
            {(snapshot.activeScout?.pendingTeamInvitations?.length ?? 0) > 1 ? 's' : ''}.{' '}
            <Link href="/seller/setup" className="underline font-semibold text-primary">
              Review &amp; Accept/Decline
            </Link>
          </div>
        )}
    </>
  );

  const applyFiltersToFeed = (next: MarketplaceFilterState, nextCategory?: string) => {
    const params = new URLSearchParams();
    if (globalSearchQuery.trim()) params.set('q', globalSearchQuery.trim());
    if (nextCategory && nextCategory !== 'All') params.set('category', nextCategory);
    if (next.subcategory.trim()) params.set('subcategory', next.subcategory.trim());
    if (next.minPriceNaira.trim()) params.set('minPrice', next.minPriceNaira.trim());
    if (next.maxPriceNaira.trim()) params.set('maxPrice', next.maxPriceNaira.trim());
    if (next.brand.trim()) params.set('brand', next.brand.trim());
    if (next.condition !== 'all') params.set('condition', next.condition);
    if (next.availability !== 'all') params.set('availability', next.availability);
    const specEntries = Object.entries(next.specFilters ?? {}).filter(
      ([, v]) => v.trim().length > 0
    );
    if (specEntries.length > 0) {
      params.set('specs', JSON.stringify(Object.fromEntries(specEntries)));
    }
    if (next.commissionRange !== 'all') params.set('commission', next.commissionRange);
    if (next.soldRange !== 'all') params.set('sold', next.soldRange);
    if (next.forwardedRange !== 'all') params.set('forwarded', next.forwardedRange);
    if (next.period !== 'all') params.set('period', next.period);
    if (next.period === 'custom' && next.customFrom) params.set('from', next.customFrom);
    if (next.period === 'custom' && next.customTo) params.set('to', next.customTo);
    const qs = params.toString();
    router.push(qs ? `/?${qs}` : '/');
  };

  const isSellerSubPage =
    section === 'seller-hub' ||
    section === 'seller-listings' ||
    section === 'seller-orders';
  const showSellerQuickNav =
    section === 'seller-hub' &&
    snapshot.authenticated &&
    Boolean(snapshot.activeScout?.sellerProfile) &&
    snapshot.activeScout?.sellerProfile?.sellerStatus !== 'CLOSED';

  return (
    <>
      <AppShell
        inboxCount={activeInboxCount}
        cartCount={snapshot.cartCount ?? 0}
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
        activeFilterCount={0}
        onSearchChange={setGlobalSearchQuery}
        onSearchSubmit={() => {
          const q = globalSearchQuery.trim();
          router.push(q ? `/?q=${encodeURIComponent(q)}` : '/');
        }}
        onOpenLocationPicker={() => setLocationSheetOpen(true)}
        onOpenFilters={() => setFilterSheetOpen(true)}
        onSelectSearchProduct={handleSelectSearchProduct}
        onSelectSearchCategory={handleSelectSearchCategory}
        onSelectSearchBrand={(brandName) => {
          setGlobalSearchQuery('');
          router.push(`/?brand=${encodeURIComponent(brandName)}`);
        }}
        onSelectSearchPerson={handleSelectSearchPerson}
        banners={banners}
        footer={<SiteFooter />}
        headerMode={isSellerSubPage ? 'seller-subpage' : 'default'}
        onOpenSellerMenu={showSellerQuickNav ? () => setSellerMenuOpen(true) : undefined}
        sellerMenuOpen={sellerMenuOpen}
      >
        <div className="space-y-5">
          {!isSellerSubPage && (
            <div>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back
              </Link>
            </div>
          )}

          {section === 'referrals-inbox' && (
            <ReferralsView
              snapshot={snapshot}
              viewMode="inbox"
              onStartReferralCheckout={(product, referralEvent) =>
                setCheckoutSession({ product, referralEvent })
              }
              onOpenReferModal={(product) => setSharePanelProduct(product)}
              onSnapshotUpdated={setSnapshot}
            />
          )}

          {section === 'referrals-sent' && (
            <ReferralsView
              snapshot={snapshot}
              viewMode="sent"
              onStartReferralCheckout={(product, referralEvent) =>
                setCheckoutSession({ product, referralEvent })
              }
              onOpenReferModal={(product) => setSharePanelProduct(product)}
              onSnapshotUpdated={setSnapshot}
            />
          )}

          {(section === 'network-scouts' ||
            section === 'network-ancestry' ||
            section === 'network-calculator') && (
            <NetworkView
              snapshot={snapshot}
              viewMode={
                section === 'network-scouts'
                  ? 'scouts'
                  : section === 'network-ancestry'
                    ? 'ancestry'
                    : 'calculator'
              }
              externalScoutSearch={networkScoutSearch}
              onExternalScoutSearchChange={setNetworkScoutSearch}
              onInviteScout={handleInviteScout}
              onRespondInvite={handleRespondInvite}
              onManageContact={handleManageContact}
              onMuteScout={handleMuteScout}
              onReportAbuse={handleReportAbuse}
              onOpenReferForProduct={(product) => setSharePanelProduct(product)}
              onSendReferralToContact={handleSendReferral}
              onSnapshotUpdated={setSnapshot}
            />
          )}

          {section === 'wallet' && (
            <WalletView
              snapshot={snapshot}
              viewMode="wallet"
              onSnapshotUpdated={setSnapshot}
            />
          )}

          {section === 'wallet-withdraw' && (
            <WalletView
              snapshot={snapshot}
              viewMode="withdraw"
              onSnapshotUpdated={setSnapshot}
            />
          )}

          {section === 'wallet-ledger' && (
            <WalletView
              snapshot={snapshot}
              viewMode="ledger"
              onSnapshotUpdated={setSnapshot}
            />
          )}

          {(section === 'seller-hub' ||
            section === 'seller-listings' ||
            section === 'seller-orders' ||
            section === 'seller-setup') && (
            <SellerHubView
              snapshot={snapshot}
              viewMode={
                section === 'seller-hub'
                  ? 'hub'
                  : section === 'seller-listings'
                    ? 'listings'
                    : section === 'seller-orders'
                      ? 'orders'
                      : 'setup'
              }
              activeSubTab={section === 'seller-hub' ? sellerHubTab : undefined}
              onSubTabChange={section === 'seller-hub' ? setSellerHubTab : undefined}
              onAdvanceOrder={handleAdvanceOrder}
              onPublishListing={handlePublishListing}
              onWithdrawListing={handleWithdrawListing}
              onUpdateListing={handleUpdateListing}
              onDeleteDraftListing={handleDeleteDraftListing}
              onSelectPlan={handleSelectPlan}
              onManageSubscription={handleManageSubscription}
              onToggleStorePause={handleToggleStorePause}
              onUpdateSellerSettings={handleUpdateSellerSettings}
              onSaveSellerDraft={handleSaveSellerDraft}
              onActivateSeller={handleActivateSeller}
              onManageTeam={handleManageTeam}
              onLogoUpdated={(next) => {
                invalidateScoutQueries();
                setSnapshot(next);
              }}
              onSnapshotUpdated={setSnapshot}
            />
          )}

          {section === 'privacy-settings' && (
            <PrivacySettingsView
              snapshot={snapshot}
              onSnapshotUpdated={setSnapshot}
            />
          )}
        </div>
      </AppShell>

      <CheckoutDrawer
        authenticated={snapshot.authenticated}
        session={checkoutSession}
        buyerAddresses={snapshot.buyerAddresses}
        states={snapshot.states}
        lgas={snapshot.lgas}
        onClose={() => setCheckoutSession(null)}
        onOtpAuthenticated={(nextSnapshot) => {
          setSnapshot(nextSnapshot);
          showFeedback('ok', 'Email verified. Complete your order below.');
        }}
        onCartUpdated={setSnapshot}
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

      <LocationPickerSheet
        open={locationSheetOpen}
        selectedLocation={locationFilter}
        states={availableStates}
        lgas={snapshot.lgas}
        onSelectLocation={(loc) => {
          setLocationFilter(loc);
        }}
        onClose={() => setLocationSheetOpen(false)}
      />

      <SearchFiltersSheet
        key={filterSheetOpen ? 'dedicated-filters-open' : 'dedicated-filters-closed'}
        open={filterSheetOpen}
        filters={DEFAULT_MARKETPLACE_FILTERS}
        selectedCategory="All"
        categories={snapshot.categories}
        products={snapshot.products}
        onApplyFilters={applyFiltersToFeed}
        onClose={() => setFilterSheetOpen(false)}
      />

      {showSellerQuickNav && (
        <SellerQuickNavDrawer
          open={sellerMenuOpen}
          onClose={() => setSellerMenuOpen(false)}
          snapshot={snapshot}
          onSelectTab={(tab) => setSellerHubTab(tab)}
        />
      )}
    </>
  );
}
