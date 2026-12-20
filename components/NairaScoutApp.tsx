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
  SellerClassification,
  SellerPlanId,
  VerificationDocumentType,
} from '@/lib/nairascout-store';
import { formatKoboToNaira } from '@/lib/commission-engine';
import {
  DEFAULT_MARKETPLACE_FILTERS,
  countActiveMarketplaceFilters,
  type MarketplaceFilterState,
  type MarketplaceSortOption,
} from '@/lib/search-filters';
import { NIGERIAN_STATES_SEED } from '@/lib/constants/nigeria-and-categories';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import type { NavTab } from './HeaderNav';
import { AppShell } from './layout/AppShell';
import { SiteFooter } from './layout/SiteFooter';
import MarketplaceView from './MarketplaceView';
import ReferralsView from './ReferralsView';
import NetworkView, { type NetworkSubTab } from './NetworkView';
import WalletView from './WalletView';
import type {
  ReturnPolicyTemplateCode,
  WarrantyTemplateCode,
} from '@/lib/listing-governance';
import SellerHubView, { type SellerListingUpdatePatch } from './SellerHubView';
import CheckoutDrawer, { type CheckoutConfirmPayload } from './CheckoutDrawer';
import ReferProductModal from './ReferProductModal';
import { ScoutSelectionPanel } from './referrals/ScoutSelectionPanel';
import CreateListingWizard from './seller/CreateListingWizard';
import { LocationPickerSheet } from './location/LocationPickerSheet';
import { SearchFiltersSheet } from './marketplace/SearchFiltersSheet';

// NS-UI-310, NS-UI-343, NS-PRD9-015: Support URL search, category, location, sort, forYou, and filters
interface NairaScoutAppProps {
  initialSnapshot: NairaScoutSnapshot;
  initialRefEvent?: string | null;
  initialTab?: NavTab;
  initialSearchQuery?: string;
  initialCategory?: string;
  initialLocation?: string;
  initialSort?: MarketplaceSortOption;
  initialForYou?: boolean;
  initialFilters?: Partial<MarketplaceFilterState>;
}

export default function NairaScoutApp({
  initialSnapshot,
  initialRefEvent,
  initialTab,
  initialSearchQuery = '',
  initialCategory = 'All',
  initialLocation = 'All',
  initialSort = 'relevance',
  initialForYou = false,
  initialFilters,
}: NairaScoutAppProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [snapshot, setSnapshot] = useState<NairaScoutSnapshot>(initialSnapshot);
  const [activeTab, setActiveTab] = useState<NavTab>(
    initialTab ?? (initialRefEvent ? 'referrals' : 'marketplace')
  );
  const [globalSearchQuery, setGlobalSearchQuery] = useState(initialSearchQuery);
  const [locationFilter, setLocationFilter] = useState<string>(initialLocation);
  const [locationSheetOpen, setLocationSheetOpen] = useState(false);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [marketplaceFilters, setMarketplaceFilters] = useState<MarketplaceFilterState>({
    ...DEFAULT_MARKETPLACE_FILTERS,
    ...initialFilters,
  });
  const [marketplaceCategoryFilter, setMarketplaceCategoryFilter] = useState<string>(initialCategory);
  const [marketplaceSort, setMarketplaceSort] = useState<MarketplaceSortOption>(initialSort);
  const [marketplaceForYouOnly, setMarketplaceForYouOnly] = useState<boolean>(initialForYou);
  const [networkSubTab, setNetworkSubTab] = useState<NetworkSubTab>('explorer');
  const [networkScoutSearch, setNetworkScoutSearch] = useState('');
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

  const handleSelectSearchBrand = (brandName: string) => {
    setMarketplaceFilters((prev) => ({ ...prev, brand: brandName }));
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

  // NS-PRD9-015: Synchronize marketplace discovery query, filters, sort, and location with URL parameters
  const serializedSpecsParam = useMemo(() => {
    const cleanEntries = Object.entries(marketplaceFilters.specFilters ?? {}).filter(
      ([, v]) => v.trim().length > 0
    );
    return cleanEntries.length > 0 ? JSON.stringify(Object.fromEntries(cleanEntries)) : '';
  }, [marketplaceFilters.specFilters]);

  useEffect(() => {
    if (typeof window === 'undefined' || activeTab !== 'marketplace') return;
    const current = new URLSearchParams(window.location.search);
    const next = new URLSearchParams();
    if (current.get('refEvent')) next.set('refEvent', current.get('refEvent')!);
    if (current.get('refScout')) next.set('refScout', current.get('refScout')!);
    if (globalSearchQuery.trim()) next.set('q', globalSearchQuery.trim());
    if (marketplaceCategoryFilter && marketplaceCategoryFilter !== 'All') {
      next.set('category', marketplaceCategoryFilter);
    }
    if (marketplaceFilters.subcategory.trim()) {
      next.set('subcategory', marketplaceFilters.subcategory.trim());
    }
    if (marketplaceFilters.minPriceNaira.trim()) {
      next.set('minPrice', marketplaceFilters.minPriceNaira.trim());
    }
    if (marketplaceFilters.maxPriceNaira.trim()) {
      next.set('maxPrice', marketplaceFilters.maxPriceNaira.trim());
    }
    if (marketplaceFilters.brand.trim()) next.set('brand', marketplaceFilters.brand.trim());
    if (marketplaceFilters.condition !== 'all') {
      next.set('condition', marketplaceFilters.condition);
    }
    if (marketplaceFilters.availability !== 'all') {
      next.set('availability', marketplaceFilters.availability);
    }
    if (serializedSpecsParam) next.set('specs', serializedSpecsParam);
    if (marketplaceSort !== 'relevance') next.set('sort', marketplaceSort);
    if (marketplaceForYouOnly) next.set('forYou', '1');
    if (locationFilter && locationFilter !== 'All') next.set('location', locationFilter);
    if (marketplaceFilters.commissionRange !== 'all') {
      next.set('commission', marketplaceFilters.commissionRange);
    }
    if (marketplaceFilters.soldRange !== 'all') next.set('sold', marketplaceFilters.soldRange);
    if (marketplaceFilters.forwardedRange !== 'all') {
      next.set('forwarded', marketplaceFilters.forwardedRange);
    }
    if (marketplaceFilters.period !== 'all') next.set('period', marketplaceFilters.period);
    if (marketplaceFilters.period === 'custom' && marketplaceFilters.customFrom) {
      next.set('from', marketplaceFilters.customFrom);
    }
    if (marketplaceFilters.period === 'custom' && marketplaceFilters.customTo) {
      next.set('to', marketplaceFilters.customTo);
    }

    const qs = next.toString();
    const targetUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    if (`${window.location.pathname}${window.location.search}` !== targetUrl) {
      window.history.replaceState(null, '', targetUrl);
    }
  }, [
    activeTab,
    globalSearchQuery,
    marketplaceCategoryFilter,
    marketplaceFilters.subcategory,
    marketplaceFilters.minPriceNaira,
    marketplaceFilters.maxPriceNaira,
    marketplaceFilters.brand,
    marketplaceFilters.condition,
    marketplaceFilters.availability,
    marketplaceFilters.commissionRange,
    marketplaceFilters.soldRange,
    marketplaceFilters.forwardedRange,
    marketplaceFilters.period,
    marketplaceFilters.customFrom,
    marketplaceFilters.customTo,
    serializedSpecsParam,
    marketplaceSort,
    marketplaceForYouOnly,
    locationFilter,
  ]);

  const invalidateScoutQueries = () => {
    void queryClient.invalidateQueries({ queryKey: ['scout-stats'] });
    void queryClient.invalidateQueries({ queryKey: ['scout-activity'] });
    void queryClient.invalidateQueries({ queryKey: ['scout-commissions'] });
    void queryClient.invalidateQueries({ queryKey: ['scout-category-sales'] });
    void queryClient.invalidateQueries({ queryKey: ['seller-dashboard'] });
  };

  const showFeedback = (type: 'ok' | 'err', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => {
      setFeedback((prev) => (prev?.message === message ? null : prev));
    }, 5000);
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
    setActiveTab('marketplace');
    showFeedback('ok', 'Signed out cleanly.');
    router.refresh();
  };

  const handleConfirmOrder = async (
    payload: CheckoutConfirmPayload
  ): Promise<MarketplaceOrder | null> => {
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
      showFeedback('ok', `Order ${orderId} updated to ${nextStatus}. Ledger updated.`);
    }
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
  }): Promise<boolean> => {
    const data = await callApi({ action: 'report_abuse', ...payload });
    if (!data?.report) return false;
    showFeedback('ok', `Abuse report ${data.report.id} logged for Trust & Safety review.`);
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

  const handleSaveSellerDraft = async (
    draft: Record<string, unknown> | null
  ): Promise<boolean> => {
    const data = await callJsonApi('/api/seller/onboarding', { draft }, 'PATCH');
    if (!data?.ok) return false;
    showFeedback('ok', 'Seller onboarding progress saved. You can resume anytime.');
    return true;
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
      showFeedback('ok', `Seller plan updated to ${planId.toUpperCase()}.`);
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

  const handleManageTeam = async (payload: Record<string, unknown>): Promise<boolean> => {
    const data = await callJsonApi('/api/seller/team', payload);
    if (!data) return false;
    invalidateScoutQueries();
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

      {(snapshot.activeScout?.pendingTeamInvitations?.length ?? 0) > 0 && (
        <div className="bg-accent border-b border-border px-4 py-2.5 text-xs text-foreground text-center">
          You have{' '}
          <strong>{snapshot.activeScout?.pendingTeamInvitations?.length}</strong> pending Growth Plus
          store team invitation
          {(snapshot.activeScout?.pendingTeamInvitations?.length ?? 0) > 1 ? 's' : ''}.{' '}
          <Link href="/seller/setup" className="underline font-semibold text-primary">
            Review &amp; Accept/Decline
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

  const activeFilterCount = countActiveMarketplaceFilters(marketplaceFilters);

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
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
        activeFilterCount={activeFilterCount}
        onSearchChange={(q) => setGlobalSearchQuery(q)}
        onSearchSubmit={() => {
          setActiveTab('marketplace');
        }}
        onOpenLocationPicker={() => setLocationSheetOpen(true)}
        onOpenFilters={() => setFilterSheetOpen(true)}
        onSelectSearchProduct={handleSelectSearchProduct}
        onSelectSearchCategory={handleSelectSearchCategory}
        onSelectSearchBrand={handleSelectSearchBrand}
        onSelectSearchPerson={handleSelectSearchPerson}
        banners={banners}
        footer={
          <SiteFooter
            onOpenCalculator={() => {
              setNetworkSubTab('simulator');
              setActiveTab('network');
            }}
          />
        }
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
              onSnapshotUpdate={setSnapshot}
              externalSearchQuery={globalSearchQuery}
              onExternalSearchChange={setGlobalSearchQuery}
              externalLocationFilter={locationFilter}
              onExternalLocationChange={setLocationFilter}
              externalCategoryFilter={marketplaceCategoryFilter}
              onExternalCategoryChange={setMarketplaceCategoryFilter}
              externalFilters={marketplaceFilters}
              onExternalFiltersChange={setMarketplaceFilters}
              externalSort={marketplaceSort}
              onExternalSortChange={setMarketplaceSort}
              externalForYouOnly={marketplaceForYouOnly}
              onExternalForYouChange={setMarketplaceForYouOnly}
              onStartDirectCheckout={(product) =>
                setCheckoutSession({ product, referralEvent: null })
              }
              onOpenReferModal={(product) => setSharePanelProduct(product)}
              onShareBatch={(product, recipientScoutIds) =>
                handleSendReferral({
                  productListingId: product.id,
                  recipientScoutIds,
                  note: '',
                })
              }
              onOpenShareModal={(product, initialRecipientId) =>
                setReferModalState({ product, initialRecipientId })
              }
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
              onSnapshotUpdated={setSnapshot}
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
              onMuteScout={handleMuteScout}
              onReportAbuse={handleReportAbuse}
              onOpenReferForProduct={(product) => setSharePanelProduct(product)}
              onSendReferralToContact={handleSendReferral}
              onSnapshotUpdated={setSnapshot}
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
              onLogoUpdated={setSnapshot}
              onSnapshotUpdated={setSnapshot}
            />
          )}
        </motion.div>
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
        onOpenShareModal={(product) => setReferModalState({ product })}
      />

      <ReferProductModal
        key={referModalState ? `${referModalState.product.id}-${referModalState.initialRecipientId ?? 'all'}` : 'closed'}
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
            shortDescription: duplicateProduct.shortDescription || '',
            category: duplicateProduct.category,
            subcategory: duplicateProduct.subcategory || '',
            brand: duplicateProduct.brand || '',
            modelNumber: duplicateProduct.modelNumber || '',
            condition: duplicateProduct.condition || 'NEW',
            structuredSpecs: duplicateProduct.structuredSpecs ?? [],
            stock: '',
            priceNaira: String(Math.round(duplicateProduct.priceKobo / 100)),
            deliveryFeeNaira: '',
            description: duplicateProduct.description,
            deliveryCoverage: duplicateProduct.deliveryCoverage,
            returnPolicyTemplate: duplicateProduct.returnPolicyTemplate as
              | ReturnPolicyTemplateCode
              | undefined,
            warrantyTemplate: duplicateProduct.warrantyTemplate as
              | WarrantyTemplateCode
              | undefined,
            warrantyDuration: duplicateProduct.warrantyDuration || '',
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

      <SearchFiltersSheet
        key={filterSheetOpen ? 'filters-open' : 'filters-closed'}
        open={filterSheetOpen}
        filters={marketplaceFilters}
        selectedCategory={marketplaceCategoryFilter}
        categories={snapshot.categories}
        products={snapshot.products}
        onApplyFilters={(next, nextCategory) => {
          setMarketplaceFilters(next);
          if (nextCategory !== undefined) {
            setMarketplaceCategoryFilter(nextCategory);
          }
          setActiveTab('marketplace');
        }}
        onClose={() => setFilterSheetOpen(false)}
      />
    </>
  );
}
