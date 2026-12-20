'use client';

// NS-UI-310 & NS-UI-317 & NS-BIZ-001..110: Dedicated Seller Setup, Seller Hub, Dashboard, Listings & Order Fulfilment Views
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  History,
  Loader2,
  Lock,
  PackagePlus,
  Pause,
  Pencil,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Store,
  Trash2,
  TrendingUp,
  Users,
  X,
  XCircle,
} from '@/components/icons';
import type {
  InventoryLedgerEntryDTO,
  ListingHistoryEntryDTO,
  NairaScoutSnapshot,
  OrderFulfilmentStatus,
  ProductListing,
  SellerClassification,
  SellerPlanId,
  VerificationDocumentType,
} from '@/lib/nairascout-store';
import {
  DEFAULT_LOW_STOCK_THRESHOLD,
  MAX_BRAND_CHARS,
  MAX_FULL_DESC_CHARS,
  MAX_MODEL_CHARS,
  MAX_SHORT_DESC_CHARS,
  MAX_TITLE_CHARS,
  MIN_UNIT_PRICE_NAIRA,
  RETURN_POLICY_TEMPLATES,
  WARRANTY_TEMPLATES,
  type DeliveryCoverageConfig,
  type ProductCondition,
  type ReturnPolicyTemplateCode,
  type StructuredSpecEntry,
  type WarrantyTemplateCode,
} from '@/lib/listing-governance';
import {
  calculateProratedUpgradeKobo,
  getSellerPublicationCycleWindow,
  planIdToEnum,
  SELLER_CLASSIFICATION_DOC_REQUIREMENTS,
  SELLER_PLANS,
  SELLER_TEAM_ROLE_LABELS,
  VERIFICATION_SLA_TARGETS,
} from '@/lib/seller-plans';
import {
  DEFAULT_LISTING_CATEGORIES_SEED,
  NIGERIAN_STATES_SEED,
} from '@/lib/constants/nigeria-and-categories';
import { formatKoboToNaira, formatWholeNaira } from '@/lib/commission-engine';
import { UserAvatar } from './shared/UserAvatar';
import { UserIdentityRow } from './shared/UserIdentityRow';
import { DismissibleNoticePanel } from './shared/DismissibleNoticePanel';
import type { SellerTeamPermissions } from '@/lib/db/schema';
import {
  ALL_SELLER_TEAM_ROLES,
  hasSellerFinancialAccess,
  SELLER_TEAM_ROLE_PERMISSIONS,
  SPRAWL_MAX_TEAM_SEATS,
  type SellerTeamRole,
} from '@/lib/auth/rbac';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import type {
  SellerDashboardData,
  SellerReportingPeriod,
} from '@/lib/seller-dashboard';
import {
  SellerAnalyticsPanel,
  SellerFinancePanel,
  SellerOverviewPanel,
  SellerSettingsAndNotificationsPanel,
} from './seller/SellerDashboardPanels';

export type SellerViewMode = 'all' | 'setup' | 'hub' | 'listings' | 'orders';
export type SellerHubTab = 'overview' | 'analytics' | 'finance' | 'plans' | 'settings' | 'team';

export interface SellerListingUpdatePatch {
  title?: string;
  shortDescription?: string | null;
  category?: string;
  subcategory?: string | null;
  brand?: string | null;
  modelNumber?: string | null;
  condition?: ProductCondition;
  structuredSpecs?: StructuredSpecEntry[];
  priceNaira?: number;
  deliveryFeeNaira?: number;
  stock?: number;
  lowStockThreshold?: number;
  availabilityOverride?: 'AUTO' | 'TEMPORARILY_UNAVAILABLE' | 'DISCONTINUED';
  description?: string;
  imageUrls?: string[];
  videoLinks?: string[];
  deliveryCoverage?: DeliveryCoverageConfig;
  returnPolicyTemplate?: ReturnPolicyTemplateCode;
  returnPolicyCustomNote?: string | null;
  warrantyTemplate?: WarrantyTemplateCode;
  warrantyDuration?: string | null;
}

interface SellerHubViewProps {
  snapshot: NairaScoutSnapshot;
  viewMode?: SellerViewMode;
  activeSubTab?: SellerHubTab;
  onSubTabChange?: (tab: SellerHubTab) => void;
  onAdvanceOrder: (orderId: string, nextStatus: OrderFulfilmentStatus) => Promise<void>;
  onPublishListing: (
    listingId: string
  ) => Promise<
    | {
        ok: boolean;
        error?: string;
        status?: string;
        moderationStatus?: string;
        message?: string;
      }
    | void
  >;
  onWithdrawListing?: (listingId: string) => Promise<void>;
  onUpdateListing?: (
    listingId: string,
    patch: SellerListingUpdatePatch
  ) => Promise<boolean>;
  onDeleteDraftListing?: (listingId: string) => Promise<boolean>;
  onSelectPlan: (planId: SellerPlanId) => Promise<void>;
  onManageSubscription?: (payload: {
    operation: 'purchase' | 'renew' | 'upgrade' | 'schedule_downgrade' | 'cancel' | 'reactivate';
    planId?: SellerPlanId;
    retainedListingIds?: string[];
  }) => Promise<boolean>;
  onToggleStorePause?: (
    paused: boolean,
    options?: { reason?: string | null; reopenAt?: string | null }
  ) => Promise<void>;
  onUpdateSellerSettings?: (patch: {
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
  }) => Promise<boolean>;
  onSaveSellerDraft?: (draft: Record<string, unknown> | null) => Promise<boolean>;
  onActivateSeller: (payload: {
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
  }) => Promise<boolean>;
  onManageTeam: (payload: Record<string, unknown>) => Promise<boolean>;
  onLogoUpdated?: (nextSnapshot: NairaScoutSnapshot) => void;
  onSnapshotUpdated?: (nextSnapshot: NairaScoutSnapshot) => void;
}

const PLAN_ORDER_INDEX: Record<SellerPlanId, number> = {
  starter: 0,
  traction: 1,
  growth: 2,
  sprawl: 3,
};

function getDefaultLagosDateRange() {
  const now = new Date();
  const toIso = now.toISOString().slice(0, 10);
  const fromIso = new Date(now.getTime() - 29 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return { fromIso, toIso };
}

export default function SellerHubView({
  snapshot,
  viewMode = 'all',
  activeSubTab,
  onSubTabChange,
  onAdvanceOrder,
  onPublishListing,
  onWithdrawListing,
  onUpdateListing,
  onDeleteDraftListing,
  onSelectPlan,
  onManageSubscription,
  onToggleStorePause,
  onUpdateSellerSettings,
  onSaveSellerDraft,
  onActivateSeller,
  onManageTeam,
  onLogoUpdated,
  onSnapshotUpdated,
}: SellerHubViewProps) {
  const [internalSubTab, setInternalSubTab] = useState<SellerHubTab>('overview');
  const subTab = activeSubTab ?? internalSubTab;
  const setSubTab = (next: SellerHubTab) => {
    if (onSubTabChange) {
      onSubTabChange(next);
    } else {
      setInternalSubTab(next);
    }
  };
  const onSubTabChangeRef = useRef(onSubTabChange);
  useEffect(() => {
    onSubTabChangeRef.current = onSubTabChange;
  }, [onSubTabChange]);
  const [nowMs, setNowMs] = useState<number>(0);
  const [reportingPeriod, setReportingPeriod] = useState<SellerReportingPeriod>('last_30_days');
  const [{ fromIso: defaultFrom, toIso: defaultTo }] = useState(() => getDefaultLagosDateRange());
  const [customFrom, setCustomFrom] = useState(defaultFrom);
  const [customTo, setCustomTo] = useState(defaultTo);

  // Listings & Orders search/filter controls (NS-BIZ-026..040)
  const [listingSearch, setListingSearch] = useState('');
  const [listingStatusFilter, setListingStatusFilter] = useState<
    'ALL' | 'PUBLISHED' | 'DRAFT' | 'EXPIRED' | 'WITHDRAWN' | 'SUSPENDED'
  >('ALL');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    'ALL' | 'OPEN' | OrderFulfilmentStatus
  >('ALL');
  const [addressResponseBusyId, setAddressResponseBusyId] = useState<string | null>(null);
  const [orderFeedback, setOrderFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [publishingListingId, setPublishingListingId] = useState<string | null>(null);
  const [publishFeedbackByListingId, setPublishFeedbackByListingId] = useState<
    Record<string, { type: 'ok' | 'err'; text: string }>
  >({});

  const activeCategoryNames =
    snapshot.categories && snapshot.categories.length > 0
      ? snapshot.categories.filter((c) => c.isActive).map((c) => c.name)
      : DEFAULT_LISTING_CATEGORIES_SEED.map((c) => c.name);
  const defaultCategory = activeCategoryNames[0] || 'Fashion & Apparel';
  const availableStates =
    snapshot.states && snapshot.states.length > 0
      ? snapshot.states.map((s) => s.name)
      : NIGERIAN_STATES_SEED.map((s) => s.name);

  const savedDraft = (snapshot.activeScout?.sellerRegistrationDraft ?? {}) as Record<
    string,
    unknown
  >;

  const [submitting, setSubmitting] = useState(false);
  const [draftSaving, setDraftSaving] = useState(false);

  // Onboarding wizard state hydrated from server draft (NS-SEL-010..035)
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(() => {
    const s = Number(savedDraft.wizardStep);
    return s === 2 || s === 3 || s === 4 ? s : 1;
  });
  const [sellerClassification, setSellerClassification] = useState<SellerClassification>(() => {
    const raw = savedDraft.sellerClassification;
    return raw === 'LLC' || raw === 'BUSINESS_NAME' || raw === 'INDIVIDUAL' ? raw : 'INDIVIDUAL';
  });
  const sellerType: 'INDIVIDUAL' | 'BUSINESS' =
    sellerClassification === 'INDIVIDUAL' ? 'INDIVIDUAL' : 'BUSINESS';
  const [legalFirstName, setLegalFirstName] = useState(String(savedDraft.legalFirstName || ''));
  const [legalLastName, setLegalLastName] = useState(String(savedDraft.legalLastName || ''));
  const [sellerName, setSellerName] = useState(String(savedDraft.sellerName || ''));
  const [logoUrl, setLogoUrl] = useState<string | null>(
    snapshot.activeScout?.sellerProfile?.logoUrl ??
      (typeof savedDraft.logoUrl === 'string' ? savedDraft.logoUrl : null)
  );
  const [logoBusy, setLogoBusy] = useState(false);
  const [logoFeedback, setLogoFeedback] = useState<{
    type: 'ok' | 'err';
    message: string;
  } | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const activeLogoInputRef = useRef<HTMLInputElement | null>(null);
  const [sellerDesc, setSellerDesc] = useState(String(savedDraft.description || ''));
  const [bizCat, setBizCat] = useState(String(savedDraft.businessCategory || defaultCategory));
  const [bizReg, setBizReg] = useState(String(savedDraft.businessRegNumber || ''));
  const [bizAddr, setBizAddr] = useState(String(savedDraft.businessAddress || ''));
  const [bizEmail, setBizEmail] = useState(String(savedDraft.businessContactEmail || ''));
  const [bizPhone, setBizPhone] = useState(String(savedDraft.businessContactPhone || ''));
  const [country, setCountry] = useState(String(savedDraft.country || 'Nigeria'));
  const [sellerState, setSellerState] = useState(
    String(savedDraft.sellerState || snapshot.activeScout?.city || 'Lagos')
  );
  const [sellerLga, setSellerLga] = useState(
    String(savedDraft.sellerLga || snapshot.activeScout?.locationLga || '')
  );
  const [authRepName, setAuthRepName] = useState(String(savedDraft.authorisedRepName || ''));
  const [authRepContact, setAuthRepContact] = useState(
    String(savedDraft.authorisedRepContact || '')
  );
  const [documentType, setDocumentType] = useState<VerificationDocumentType>(() => {
    const raw = savedDraft.documentType;
    return typeof raw === 'string' ? (raw as VerificationDocumentType) : 'NIN';
  });
  const [docFilename, setDocFilename] = useState(
    String(savedDraft.docFilename || 'gov-id-nin.pdf')
  );
  const [docFile, setDocFile] = useState<File | null>(null);
  const [wizardPlan, setWizardPlan] = useState<SellerPlanId>(() => {
    const p = savedDraft.planId;
    return p === 'traction' || p === 'growth' || p === 'sprawl' ? p : 'starter';
  });
  const [termsAccepted, setTermsAccepted] = useState(Boolean(savedDraft.termsAccepted));

  // Inline listing edit & Module 8 governance state (NS-SEL-074 & NS-PRD8-012..018)
  const [editingListingId, setEditingListingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editShortDescription, setEditShortDescription] = useState('');
  const [editCategory, setEditCategory] = useState(defaultCategory);
  const [editSubcategory, setEditSubcategory] = useState('');
  const [editBrand, setEditBrand] = useState('');
  const [editModelNumber, setEditModelNumber] = useState('');
  const [editCondition, setEditCondition] = useState<ProductCondition>('NEW');
  const [editPriceNaira, setEditPriceNaira] = useState('');
  const [editDeliveryNaira, setEditDeliveryNaira] = useState('');
  const [editStock, setEditStock] = useState('');
  const [editLowStockThreshold, setEditLowStockThreshold] = useState(
    String(DEFAULT_LOW_STOCK_THRESHOLD)
  );
  const [editAvailabilityOverride, setEditAvailabilityOverride] = useState<
    'AUTO' | 'TEMPORARILY_UNAVAILABLE' | 'DISCONTINUED'
  >('AUTO');
  const [editDeliveryStates, setEditDeliveryStates] = useState('Nationwide (Nigeria)');
  const [editEstimatedDeliveryDays, setEditEstimatedDeliveryDays] = useState('2–5 business days');
  const [editPickupAvailable, setEditPickupAvailable] = useState(false);
  const [editPickupArea, setEditPickupArea] = useState('');
  const [editReturnPolicyTemplate, setEditReturnPolicyTemplate] =
    useState<ReturnPolicyTemplateCode>('STANDARD_7_DAY');
  const [editReturnPolicyCustomNote, setEditReturnPolicyCustomNote] = useState('');
  const [editWarrantyTemplate, setEditWarrantyTemplate] =
    useState<WarrantyTemplateCode>('SELLER_WARRANTY');
  const [editWarrantyDuration, setEditWarrantyDuration] = useState('6 months');
  const [editImageUrls, setEditImageUrls] = useState<string[]>([]);
  const [editDescription, setEditDescription] = useState('');

  const [confirmDeleteDraftId, setConfirmDeleteDraftId] = useState<string | null>(null);
  const [deletingDraftId, setDeletingDraftId] = useState<string | null>(null);

  const [historyOpenListingId, setHistoryOpenListingId] = useState<string | null>(null);
  const [historyLoadingId, setHistoryLoadingId] = useState<string | null>(null);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [historyByListingId, setHistoryByListingId] = useState<
    Record<
      string,
      {
        history: ListingHistoryEntryDTO[];
        inventory: InventoryLedgerEntryDTO[];
      }
    >
  >({});

  // Scheduled downgrade retained-listings selector (NS-SEL-105)
  const [downgradeTargetPlan, setDowngradeTargetPlan] = useState<SellerPlanId | null>(null);
  const [retainedIds, setRetainedIds] = useState<string[]>([]);

  // Team invite & inline permission edit state (NS-ACC-014 & NS-SEL-004)
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState<Exclude<SellerTeamRole, 'BUSINESS_OWNER'>>(
    'PRODUCT_MANAGER'
  );
  const [memberPerms, setMemberPerms] = useState<SellerTeamPermissions>(
    SELLER_TEAM_ROLE_PERMISSIONS.PRODUCT_MANAGER
  );
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [editMemberRole, setEditMemberRole] = useState<Exclude<SellerTeamRole, 'BUSINESS_OWNER'>>(
    'PRODUCT_MANAGER'
  );
  const [editMemberPerms, setEditMemberPerms] = useState<SellerTeamPermissions>(
    SELLER_TEAM_ROLE_PERMISSIONS.PRODUCT_MANAGER
  );

  // Sync optional ?tab=... query parameter and client clock asynchronously without SSR mismatch or cascading sync setState
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const frameId = window.requestAnimationFrame(() => {
      setNowMs(Date.now());
      const rawTab = new URLSearchParams(window.location.search).get('tab');
      if (rawTab === 'operations') {
        if (onSubTabChangeRef.current) onSubTabChangeRef.current('overview');
        else setInternalSubTab('overview');
      } else if (
        rawTab === 'overview' ||
        rawTab === 'analytics' ||
        rawTab === 'finance' ||
        rawTab === 'plans' ||
        rawTab === 'settings' ||
        rawTab === 'team'
      ) {
        if (onSubTabChangeRef.current) onSubTabChangeRef.current(rawTab);
        else setInternalSubTab(rawTab);
      }
    });
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const hasSellerProfile = Boolean(
    snapshot.authenticated &&
      snapshot.activeScout?.sellerProfile &&
      snapshot.activeScout.sellerProfile.sellerStatus !== 'CLOSED'
  );
  const dashboardSellerId = snapshot.activeScout?.sellerProfile?.id ?? 'none';

  const dashboardQuery = useQuery<SellerDashboardData>({
    queryKey: ['seller-dashboard', dashboardSellerId, reportingPeriod, customFrom, customTo],
    enabled: hasSellerProfile && (viewMode === 'all' || viewMode === 'hub'),
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const params = new URLSearchParams({ period: reportingPeriod });
      if (reportingPeriod === 'custom') {
        if (customFrom) params.set('from', customFrom);
        if (customTo) params.set('to', customTo);
      }
      const res = await fetch(`/api/seller/dashboard?${params.toString()}`, {
        headers: { 'X-Requested-With': 'NairaScout' },
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not load Seller Dashboard.');
      }
      const payload = (json?.dashboard ?? json) as SellerDashboardData | undefined;
      if (!payload || !payload.period || !payload.productSummary || !payload.businessOverview) {
        throw new Error('Unexpected Seller Dashboard response format.');
      }
      return payload;
    },
  });

  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setLogoFeedback({ type: 'err', message: 'Use JPG, PNG, or WebP images only.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setLogoFeedback({ type: 'err', message: 'Image must be 5 MB or smaller.' });
      return;
    }

    setLogoBusy(true);
    setLogoFeedback(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/seller/logo', {
        method: 'POST',
        headers: { 'X-Requested-With': 'NairaScout' },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setLogoFeedback({
          type: 'err',
          message: data.error || 'Could not upload business profile photo.',
        });
        return;
      }
      setLogoUrl(data.logoUrl ?? null);
      if (data.snapshot && onLogoUpdated) {
        onLogoUpdated(data.snapshot);
      }
      setLogoFeedback({ type: 'ok', message: 'Business profile photo updated.' });
    } catch {
      setLogoFeedback({ type: 'err', message: 'Network error uploading business photo.' });
    } finally {
      setLogoBusy(false);
    }
  };

  const handleRemoveLogo = async () => {
    setLogoBusy(true);
    setLogoFeedback(null);
    try {
      const res = await fetch('/api/seller/logo', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({ logoUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLogoFeedback({
          type: 'err',
          message: data.error || 'Could not remove business profile photo.',
        });
        return;
      }
      setLogoUrl(null);
      if (data.snapshot && onLogoUpdated) {
        onLogoUpdated(data.snapshot);
      }
      setLogoFeedback({ type: 'ok', message: 'Business profile photo removed.' });
    } catch {
      setLogoFeedback({ type: 'err', message: 'Network error removing business photo.' });
    } finally {
      setLogoBusy(false);
    }
  };

  const handleRespondAddressChange = async (
    orderId: string,
    requestId: string,
    decision: 'APPROVED' | 'REJECTED'
  ) => {
    setAddressResponseBusyId(requestId);
    setOrderFeedback(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({
          action: 'respond_address_change',
          requestId,
          decision,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOrderFeedback({
          type: 'err',
          text: data.error || 'Could not respond to address change request.',
        });
        return;
      }
      if (data.snapshot && onSnapshotUpdated) {
        onSnapshotUpdated(data.snapshot);
      }
      setOrderFeedback({
        type: 'ok',
        text:
          decision === 'APPROVED'
            ? `Delivery address change approved for order ${orderId}.`
            : `Delivery address change rejected for order ${orderId}.`,
      });
    } catch {
      setOrderFeedback({
        type: 'err',
        text: 'Network error while updating address change request.',
      });
    } finally {
      setAddressResponseBusyId(null);
    }
  };

  if (!snapshot.authenticated || !snapshot.activeScout) {
    return (
      <div className="bg-card border border-border rounded-2xl p-10 text-center space-y-3">
        <Store className="w-8 h-8 text-foreground mx-auto" aria-hidden="true" />
        <h1 className="font-sans text-xl md:text-2xl font-bold text-foreground">
          Seller Capabilities Attach to Your Scout Identity
        </h1>
        <p className="text-sm text-muted-foreground max-w-lg mx-auto">
          Sign in or register for a free Scout account first, then activate Individual or Business
          Seller capabilities under the same primary identity.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link
            href="/auth/login"
            className="px-4 py-2 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90"
          >
            Sign In
          </Link>
          <Link
            href="/auth/register"
            className="px-4 py-2 text-xs font-semibold text-foreground border border-border rounded-xl hover:bg-muted"
          >
            Create Scout Account
          </Link>
        </div>
      </div>
    );
  }

  const scout = snapshot.activeScout;

  const pendingInvitationsNode =
    scout.pendingTeamInvitations && scout.pendingTeamInvitations.length > 0 ? (
      <div className="bg-card border border-[#5C7C5D]/40 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />
            <h2 className="font-sans text-sm font-bold text-foreground">
              Pending Business Seller Team Invitations ({scout.pendingTeamInvitations.length})
            </h2>
          </div>
        </div>
        <div className="divide-y divide-border">
          {scout.pendingTeamInvitations.map((inv) => (
            <div
              key={inv.memberId}
              className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div>
                <p className="font-semibold text-foreground">
                  {inv.sellerName} · Role: {SELLER_TEAM_ROLE_LABELS[inv.role]?.label || inv.role}
                </p>
                <p className="text-muted-foreground mt-0.5">
                  {inv.invitedByHandle ? `Invited by @${inv.invitedByHandle} · ` : ''}
                  Permissions:{' '}
                  {[
                    inv.permissions.canManageListings ? 'Listings' : null,
                    inv.permissions.canManageOrders ? 'Orders' : null,
                    inv.permissions.canViewAnalytics ? 'Analytics' : null,
                    inv.permissions.canManageTeam ? 'Team' : null,
                  ]
                    .filter(Boolean)
                    .join(', ') || 'Read-only'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={async () => {
                    setSubmitting(true);
                    await onManageTeam({ operation: 'accept_invite', memberId: inv.memberId });
                    setSubmitting(false);
                  }}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] hover:opacity-90 cursor-pointer"
                >
                  Accept
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={async () => {
                    setSubmitting(true);
                    await onManageTeam({ operation: 'decline_invite', memberId: inv.memberId });
                    setSubmitting(false);
                  }}
                  className="px-3 py-1.5 text-xs font-medium rounded-xl border border-border text-foreground hover:bg-muted cursor-pointer"
                >
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    ) : null;

  // Seller Activation Wizard when user has no SellerProfile yet
  if (!scout.sellerProfile) {
    const classDocSpec = SELLER_CLASSIFICATION_DOC_REQUIREMENTS[sellerClassification];

    const handleSaveDraftClick = async () => {
      if (!onSaveSellerDraft) return;
      setDraftSaving(true);
      await onSaveSellerDraft({
        wizardStep,
        sellerClassification,
        legalFirstName,
        legalLastName,
        sellerName,
        logoUrl,
        description: sellerDesc,
        businessCategory: bizCat,
        businessRegNumber: bizReg,
        businessAddress: bizAddr,
        businessContactEmail: bizEmail,
        businessContactPhone: bizPhone,
        country,
        sellerState,
        sellerLga,
        authorisedRepName: authRepName,
        authorisedRepContact: authRepContact,
        documentType,
        docFilename,
        planId: wizardPlan,
        termsAccepted,
      });
      setDraftSaving(false);
    };

    const handleCompleteWizard = async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitting(true);
      let targetPath = `verification-docs/${scout.id}/${docFilename || 'kyc.pdf'}`;
      const supabase = createSupabaseBrowserClient();
      if (docFile && supabase) {
        const objectKey = `${scout.id}/${Date.now()}-${docFile.name}`;
        const { error: uploadErr } = await supabase.storage
          .from('verification-docs')
          .upload(objectKey, docFile, { upsert: true });
        if (!uploadErr) {
          targetPath = `verification-docs/${objectKey}`;
        }
      }
      await onActivateSeller({
        sellerType,
        sellerClassification,
        legalFirstName: legalFirstName.trim() || undefined,
        legalLastName: legalLastName.trim() || undefined,
        country: country.trim() || 'Nigeria',
        sellerState: sellerState.trim() || undefined,
        sellerLga: sellerLga.trim() || undefined,
        authorisedRepName: authRepName.trim() || undefined,
        authorisedRepContact: authRepContact.trim() || undefined,
        sellerName: sellerName || `${scout.displayName} Store`,
        logoUrl,
        description: sellerDesc,
        businessCategory: bizCat,
        businessRegNumber: bizReg.trim() || undefined,
        businessAddress: bizAddr.trim() || undefined,
        businessContactEmail: bizEmail.trim() || undefined,
        businessContactPhone: bizPhone.trim() || undefined,
        planId: wizardPlan,
        documentType,
        evidencePaths: [targetPath],
        termsAccepted,
      });
      setSubmitting(false);
    };

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="border-b border-border pb-5 flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-sans text-xl md:text-2xl font-bold tracking-tight text-foreground">
            Seller Setup
          </h1>
          {onSaveSellerDraft && (
            <button
              type="button"
              disabled={draftSaving}
              onClick={handleSaveDraftClick}
              className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-border bg-card text-foreground hover:bg-muted cursor-pointer disabled:opacity-50"
            >
              {draftSaving ? 'Saving Draft...' : 'Save Progress & Resume Later'}
            </button>
          )}
        </div>

        {pendingInvitationsNode}

        <DismissibleNoticePanel
          storageKey="nairascout_seller_setup_notice_v1"
          title="Activate Seller Capabilities"
          description={`Attached to your account (@${scout.handle}). You may start creating your product listings and saving them as drafts. But publishing requires Seller verification approval.`}
          ariaLabel="Activate Seller Capabilities Notice"
        />

        <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar scrollbar-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] pb-1 text-xs font-medium">
          <div className="flex items-center gap-2 w-max">
            {[
              { step: 1, label: '1. Classification' },
              { step: 2, label: '2. Seller & Legal Profile' },
              { step: 3, label: '3. Verification Docs' },
              { step: 4, label: '4. Plan & Terms' },
            ].map((s) => (
              <button
                key={s.step}
                type="button"
                onClick={() => setWizardStep(s.step as 1 | 2 | 3 | 4)}
                className={`whitespace-nowrap shrink-0 rounded-full px-3.5 py-2 cursor-pointer transition-colors border ${
                  wizardStep === s.step
                    ? 'bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:text-[#FFFFFF] dark:border-[#3A6B49] font-semibold'
                    : 'bg-card text-foreground border-border hover:opacity-90'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleCompleteWizard}
          className="bg-card border border-border rounded-2xl p-6 space-y-5"
        >
          {wizardStep === 1 && (
            <div className="space-y-4">
              <h2 className="font-sans text-lg font-bold text-foreground">
                Step 1: Choose Seller Classification
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(['INDIVIDUAL', 'BUSINESS_NAME', 'LLC'] as SellerClassification[]).map((cls) => {
                  const spec = SELLER_CLASSIFICATION_DOC_REQUIREMENTS[cls];
                  const selected = sellerClassification === cls;
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => {
                        setSellerClassification(cls);
                        setDocumentType(spec.acceptedDocTypes[0].value);
                      }}
                      className={`p-4 text-left rounded-2xl border cursor-pointer transition-colors ${
                        selected
                          ? 'border-2 border-[#5C7C5D] bg-[#F2F6F2] dark:bg-[#1F2E24]'
                          : 'border-border bg-background hover:bg-muted/50'
                      }`}
                    >
                      <p className="font-sans text-sm font-bold text-foreground">{spec.label}</p>
                      <p className="text-xs text-muted-foreground mt-1">{spec.summary}</p>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setWizardStep(2)}
                className="px-5 py-2.5 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 cursor-pointer"
              >
                Continue to Seller &amp; Legal Profile
              </button>
            </div>
          )}

          {wizardStep === 2 && (
            <div className="space-y-4">
              <h2 className="font-sans text-lg font-bold text-foreground">
                Step 2: {classDocSpec.label} Details
              </h2>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl border border-border bg-muted/40">
                <UserAvatar
                  avatarUrl={logoUrl}
                  displayName={sellerName || scout.displayName}
                  username={scout.handle}
                  size="logo"
                  shape="rounded-square"
                />
                <div className="flex-1 space-y-2">
                  <div>
                    <p className="font-sans text-sm font-semibold text-foreground">
                      Business Profile Photo / Store Logo
                    </p>
                    <p className="font-sans text-xs text-muted-foreground">
                      JPG, PNG, or WebP up to 5 MB. Shown on your storefront and product cards.
                    </p>
                  </div>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleLogoFileChange}
                    className="sr-only"
                    aria-label="Upload business profile photo"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={logoBusy}
                      onClick={() => logoInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                    >
                      {logoBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {logoBusy
                        ? 'Uploading...'
                        : logoUrl
                          ? 'Change Business Photo'
                          : 'Upload Business Photo'}
                    </button>
                    {logoUrl && (
                      <button
                        type="button"
                        disabled={logoBusy}
                        onClick={handleRemoveLogo}
                        className="px-3.5 py-2 text-xs font-semibold text-destructive border border-destructive/30 rounded-xl hover:bg-destructive/10 disabled:opacity-50 cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  {logoFeedback && (
                    <p
                      className={`text-xs font-medium ${
                        logoFeedback.type === 'ok' ? 'text-success' : 'text-destructive'
                      }`}
                    >
                      {logoFeedback.message}
                    </p>
                  )}
                </div>
              </div>

              {sellerClassification === 'INDIVIDUAL' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Legal First Name
                    </label>
                    <input
                      type="text"
                      required
                      value={legalFirstName}
                      onChange={(e) => setLegalFirstName(e.target.value)}
                      placeholder="Legal first name as on ID"
                      className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Legal Last Name
                    </label>
                    <input
                      type="text"
                      required
                      value={legalLastName}
                      onChange={(e) => setLegalLastName(e.target.value)}
                      placeholder="Legal surname as on ID"
                      className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  {sellerClassification === 'INDIVIDUAL'
                    ? 'Storefront / Seller Display Name'
                    : 'Registered Business Name'}
                </label>
                <input
                  type="text"
                  required
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  placeholder="e.g., Lagos Botanical Studio"
                  className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Primary Category
                  </label>
                  <select
                    value={bizCat}
                    onChange={(e) => setBizCat(e.target.value)}
                    className="w-full px-[14px] py-2 text-sm border border-input rounded-xl bg-background text-foreground"
                  >
                    {activeCategoryNames.map((catName) => (
                      <option key={catName} value={catName}>
                        {catName}
                      </option>
                    ))}
                  </select>
                </div>
                {sellerClassification !== 'INDIVIDUAL' && (
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      {sellerClassification === 'LLC'
                        ? 'CAC RC Registration Number'
                        : 'CAC Business Name Number'}
                    </label>
                    <input
                      type="text"
                      required
                      value={bizReg}
                      onChange={(e) => setBizReg(e.target.value)}
                      placeholder={sellerClassification === 'LLC' ? 'RC-123456' : 'BN-123456'}
                      className="w-full px-3 py-2 text-sm font-sans bg-background text-foreground border border-input rounded-xl"
                    />
                  </div>
                )}
              </div>

              {sellerClassification !== 'INDIVIDUAL' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Business Contact Email
                    </label>
                    <input
                      type="email"
                      required
                      value={bizEmail}
                      onChange={(e) => setBizEmail(e.target.value)}
                      placeholder="orders@yourbusiness.ng"
                      className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Business Contact Phone
                    </label>
                    <input
                      type="tel"
                      required
                      value={bizPhone}
                      onChange={(e) => setBizPhone(e.target.value)}
                      placeholder="+2348000000000"
                      className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Authorised Representative Name{' '}
                      {sellerClassification === 'LLC' ? '(Required)' : '(Optional)'}
                    </label>
                    <input
                      type="text"
                      required={sellerClassification === 'LLC'}
                      value={authRepName}
                      onChange={(e) => setAuthRepName(e.target.value)}
                      placeholder="Director / Authorised Signatory"
                      className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Authorised Rep Contact
                    </label>
                    <input
                      type="text"
                      value={authRepContact}
                      onChange={(e) => setAuthRepContact(e.target.value)}
                      placeholder="Rep phone or email"
                      className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    State
                  </label>
                  <select
                    value={sellerState}
                    onChange={(e) => setSellerState(e.target.value)}
                    className="w-full px-[14px] py-2 text-sm border border-input rounded-xl bg-background text-foreground"
                  >
                    {availableStates.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    LGA
                  </label>
                  <input
                    type="text"
                    value={sellerLga}
                    onChange={(e) => setSellerLga(e.target.value)}
                    placeholder="e.g. Ikeja, Eti-Osa"
                    className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Business / Fulfilment Address
                </label>
                <input
                  type="text"
                  required={sellerClassification !== 'INDIVIDUAL'}
                  value={bizAddr}
                  onChange={(e) => setBizAddr(e.target.value)}
                  placeholder="Street, City, State"
                  className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={sellerDesc}
                  onChange={(e) => setSellerDesc(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl"
                />
              </div>
              <button
                type="button"
                onClick={() => setWizardStep(3)}
                className="px-5 py-2.5 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 cursor-pointer"
              >
                Continue to Verification Docs
              </button>
            </div>
          )}

          {wizardStep === 3 && (
            <div className="space-y-4">
              <h2 className="font-sans text-lg font-bold text-foreground">
                Step 3: Upload Verification Documents ({classDocSpec.label})
              </h2>
              <p className="text-xs text-muted-foreground">
                Minimum required: <strong className="text-foreground">{classDocSpec.minimumRequiredDocs}</strong>{' '}
                Bank details cannot satisfy Seller KYC.
              </p>

              <div>
                <label
                  htmlFor="wizard-doc-type"
                  className="block text-xs font-medium text-muted-foreground mb-1"
                >
                  Document Type
                </label>
                <select
                  id="wizard-doc-type"
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value as VerificationDocumentType)}
                  className="w-full px-[14px] py-2 text-sm border border-input rounded-xl bg-background text-foreground"
                >
                  {classDocSpec.acceptedDocTypes.map((dt) => (
                    <option key={dt.value} value={dt.value}>
                      {dt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Select Evidence File (PDF, JPG, PNG)
                </label>
                <input
                  type="file"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setDocFile(f);
                      setDocFilename(f.name);
                    }
                  }}
                  className="block w-full text-xs text-muted-foreground file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-secondary file:text-secondary-foreground file:font-semibold"
                />
                <p className="mt-1 text-xs font-sans text-success">
                  {docFile
                    ? `Document ready for submission (${docFilename})`
                    : 'Upload clear ID or CAC certificate'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-border bg-muted/40 text-xs text-muted-foreground space-y-1">
                <p className="font-semibold text-foreground">Verification SLA Targets</p>
                <p>
                  Initial review within{' '}
                  <strong>{VERIFICATION_SLA_TARGETS.initialReviewBusinessDays} business days</strong>{' '}
                  (escalated: <strong>{VERIFICATION_SLA_TARGETS.escalatedReviewBusinessDays} business days</strong>).
                  Up to <strong>{VERIFICATION_SLA_TARGETS.maxResubmissionsPerApplication}</strong>{' '}
                  resubmissions permitted; appeals accepted within{' '}
                  <strong>{VERIFICATION_SLA_TARGETS.appealWindowDays} days</strong>.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setWizardStep(4)}
                className="px-5 py-2.5 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 cursor-pointer"
              >
                Continue to Plan Selection
              </button>
            </div>
          )}

          {wizardStep === 4 && (
            <div className="space-y-4">
              <h2 className="font-sans text-lg font-bold text-foreground">
                Step 4: Select Plan
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(['starter', 'traction', 'growth', 'sprawl'] as SellerPlanId[]).map((pid) => {
                  const p = SELLER_PLANS[pid];
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => setWizardPlan(pid)}
                      className={`p-3 text-left rounded-xl border cursor-pointer ${
                        wizardPlan === pid
                          ? 'border-2 border-[#5C7C5D] bg-[#F2F6F2] dark:bg-[#1F2E24]'
                          : 'border-border bg-background'
                      }`}
                    >
                      <p className="text-xs font-bold text-foreground">{p.name}</p>
                      <p className="font-numeric text-xs text-success mt-1 tabular-nums">
                        {p.monthlyPriceKobo === 0 ? 'Free' : `${formatWholeNaira(p.monthlyPriceKobo)}/mo`}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {p.maxActiveListings} active · {p.monthlyPublications}/mo
                      </p>
                    </button>
                  );
                })}
              </div>

              <label className="flex items-start gap-2.5 text-xs text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 accent-foreground"
                />
                <span>
                  I accept Nairascout Seller Terms, the 10-day fulfilment SLA, and the 10%
                  marketplace commission schedule (separate from Scout referral commissions).
                </span>
              </label>

              <div className="flex flex-wrap items-center gap-3">
                {onSaveSellerDraft && (
                  <button
                    type="button"
                    disabled={draftSaving}
                    onClick={handleSaveDraftClick}
                    className="px-4 py-2.5 text-xs font-semibold border border-border bg-background hover:bg-muted text-foreground rounded-xl cursor-pointer disabled:opacity-50"
                  >
                    {draftSaving ? 'Saving...' : 'Save Draft'}
                  </button>
                )}
                <button
                  type="submit"
                  disabled={submitting || !termsAccepted}
                  className="flex-1 py-2.5 px-4 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 disabled:opacity-45 cursor-pointer"
                >
                  {submitting ? 'Activating Seller Role...' : 'Submit & Activate Seller Role'}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    );
  }

  const currentPlan = SELLER_PLANS[scout.sellerPlan] || SELLER_PLANS.starter;
  const { sellerStats } = snapshot;
  const sellerProfile = scout.sellerProfile;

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
  const canManageBilling =
    teamRole === 'BUSINESS_OWNER' || Boolean(teamPerms.canManageBilling);
  const canManageTeam =
    teamRole === 'BUSINESS_OWNER' ||
    teamRole === 'BUSINESS_ADMIN' ||
    Boolean(teamPerms.canManageTeam);

  const publicationCycle = getSellerPublicationCycleWindow({
    subscriptionPlan: planIdToEnum(scout.sellerPlan),
    subscriptionExpiresAt: sellerProfile.subscriptionExpiresAt,
    createdAt: sellerProfile.createdAt,
  });

  const publishRestriction = scout.activeRestrictions?.find(
    (r) => r.status === 'ACTIVE' && r.capabilityCode === 'PUBLISH_LISTING'
  );
  const canPublishNow =
    sellerProfile.sellerStatus === 'ACTIVE' &&
    scout.sellerVerificationStatus === 'VERIFIED' &&
    !publishRestriction;
  const delegatedSeatsUsed = (scout.teamMembers ?? []).filter(
    (m) => (m.status === 'ACTIVE' || m.status === 'INVITED') && m.role !== 'BUSINESS_OWNER'
  ).length;

  const handleInviteTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberEmail.trim()) return;
    setSubmitting(true);
    const ok = await onManageTeam({
      operation: 'invite',
      memberEmail,
      role: memberRole,
      permissions: memberPerms,
    });
    if (ok) setMemberEmail('');
    setSubmitting(false);
  };

  const latestSellerVerif = scout.verifications.find(
    (v) => v.category === 'SELLER' || v.category === 'BUSINESS'
  );

  // Dedicated Seller Setup status page when user already submitted Seller activation
  if (viewMode === 'setup') {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="border-b border-border pb-5">
          <h1 className="font-sans text-xl md:text-2xl font-bold tracking-tight text-foreground">
            Seller Setup &amp; Verification Status
          </h1>
        </div>

        {pendingInvitationsNode}

        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3.5">
            <div className="relative shrink-0">
              <UserAvatar
                avatarUrl={sellerProfile.logoUrl}
                displayName={sellerProfile.sellerName}
                username={scout.handle}
                size="logo"
                shape="rounded-square"
              />
              {sellerProfile.sellerStatus === 'ACTIVE' && (
                <span
                  title="Seller Active"
                  aria-label="Seller Active"
                  className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#10B981] border-2 border-card"
                />
              )}
            </div>
            <div>
              <p className="font-sans text-lg font-bold text-foreground">
                {sellerProfile.sellerName}
              </p>
              <p className="text-xs text-muted-foreground">
                Classification: {SELLER_CLASSIFICATION_DOC_REQUIREMENTS[sellerProfile.sellerClassification]?.label || sellerProfile.sellerClassification} · Seller:{' '}
                {sellerProfile.sellerStatus} · Verification: {scout.sellerVerificationStatus}
              </p>
            </div>
          </div>

          {latestSellerVerif && (
            <div className="p-3.5 rounded-xl border border-border bg-muted/40 text-xs space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-foreground">
                  Latest Application ({latestSellerVerif.documentType || latestSellerVerif.category})
                </span>
                <span className="font-numeric text-muted-foreground tabular-nums">
                  Resubmissions: {latestSellerVerif.resubmissionCount} /{' '}
                  {VERIFICATION_SLA_TARGETS.maxResubmissionsPerApplication}
                </span>
              </div>
              {latestSellerVerif.slaDueAt &&
                (latestSellerVerif.status === 'SUBMITTED' ||
                  latestSellerVerif.status === 'UNDER_REVIEW') && (
                  <p className="text-muted-foreground">
                    SLA Review Target: {latestSellerVerif.slaDueAt.slice(0, 10)} (
                    {latestSellerVerif.escalatedAt
                      ? `${VERIFICATION_SLA_TARGETS.escalatedReviewBusinessDays}bd escalated`
                      : `${VERIFICATION_SLA_TARGETS.initialReviewBusinessDays}bd target`}
                    )
                  </p>
                )}
              {latestSellerVerif.rejectionCategory && (
                <p className="font-semibold text-destructive">
                  Rejection Category: {latestSellerVerif.rejectionCategory}
                </p>
              )}
              {latestSellerVerif.reviewerNotes && (
                <p className="text-muted-foreground">
                  Reviewer Note: {latestSellerVerif.reviewerNotes}
                </p>
              )}
            </div>
          )}

          <p className="text-sm text-muted-foreground leading-relaxed">
            {canPublishNow
              ? 'Your Seller storefront is verified and active. Manage your storefront, listings, and order fulfilment from Seller Hub.'
              : 'Your Seller application is recorded. You can create and save Draft listings now; public publishing unlocks as soon as a Verification Officer marks your Seller verification as VERIFIED.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {canPublishNow ? (
              <Link
                href="/seller/hub"
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#2E5339] text-[#FFFFFF] dark:bg-[#3A6B49] hover:opacity-90"
              >
                Open Seller Hub →
              </Link>
            ) : (
              <Link
                href="/seller/listings/new"
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#2E5339] text-[#FFFFFF] dark:bg-[#3A6B49] hover:opacity-90"
              >
                Create Draft Listing
              </Link>
            )}
            <Link
              href="/settings?tab=verification"
              className="px-4 py-2 text-xs font-semibold rounded-xl border border-border bg-card text-foreground hover:bg-muted"
            >
              {scout.sellerVerificationStatus === 'REJECTED' ||
              scout.sellerVerificationStatus === 'REVOKED'
                ? 'Resubmit or Appeal (14d Window)'
                : 'Review Verification Records'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const showProfileAndStats = viewMode === 'all' || viewMode === 'hub';
  const showListingsSection = viewMode === 'all' || viewMode === 'listings';
  const showOrdersSection = viewMode === 'all' || viewMode === 'orders';

  const startEditListing = (lst: ProductListing) => {
    setEditingListingId(lst.id);
    setEditTitle(lst.title);
    setEditShortDescription(lst.shortDescription || '');
    setEditCategory(lst.category);
    setEditSubcategory(lst.subcategory || '');
    setEditBrand(lst.brand || '');
    setEditModelNumber(lst.modelNumber || '');
    setEditCondition(lst.condition || 'NEW');
    setEditPriceNaira(String(Math.round(lst.priceKobo / 100)));
    setEditDeliveryNaira(String(Math.round(lst.deliveryFeeKobo / 100)));
    setEditStock(String(lst.stock));
    setEditLowStockThreshold(String(lst.lowStockThreshold ?? DEFAULT_LOW_STOCK_THRESHOLD));
    setEditAvailabilityOverride(
      lst.availabilityStatus === 'TEMPORARILY_UNAVAILABLE' ||
        lst.availabilityStatus === 'DISCONTINUED'
        ? lst.availabilityStatus
        : 'AUTO'
    );
    setEditDeliveryStates(
      lst.deliveryCoverage?.states?.length
        ? lst.deliveryCoverage.states.join(', ')
        : 'Nationwide (Nigeria)'
    );
    setEditEstimatedDeliveryDays(
      lst.deliveryCoverage?.estimatedDeliveryDays || '2–5 business days'
    );
    setEditPickupAvailable(Boolean(lst.deliveryCoverage?.pickupAvailable));
    setEditPickupArea(lst.deliveryCoverage?.pickupArea || '');
    setEditReturnPolicyTemplate(
      (lst.returnPolicyTemplate && lst.returnPolicyTemplate in RETURN_POLICY_TEMPLATES
        ? lst.returnPolicyTemplate
        : 'STANDARD_7_DAY') as ReturnPolicyTemplateCode
    );
    setEditReturnPolicyCustomNote('');
    setEditWarrantyTemplate(
      (lst.warrantyTemplate && lst.warrantyTemplate in WARRANTY_TEMPLATES
        ? lst.warrantyTemplate
        : 'SELLER_WARRANTY') as WarrantyTemplateCode
    );
    setEditWarrantyDuration(lst.warrantyDuration || '');
    setEditImageUrls(
      lst.imageUrls && lst.imageUrls.length > 0
        ? lst.imageUrls
        : lst.imageUrl
          ? [lst.imageUrl]
          : []
    );
    setEditDescription(lst.description);
  };

  const toggleListingHistory = async (listingId: string) => {
    if (historyOpenListingId === listingId) {
      setHistoryOpenListingId(null);
      return;
    }
    setHistoryOpenListingId(listingId);
    setHistoryError(null);
    setHistoryLoadingId(listingId);
    try {
      const res = await fetch(`/api/seller/listings/${encodeURIComponent(listingId)}/history`, {
        headers: { 'X-Requested-With': 'NairaScout' },
      });
      const json = await res.json();
      if (!res.ok) {
        setHistoryError(json?.error || 'Could not load listing history.');
      } else {
        setHistoryByListingId((prev) => ({
          ...prev,
          [listingId]: {
            history: Array.isArray(json.history) ? json.history : [],
            inventory: Array.isArray(json.inventory) ? json.inventory : [],
          },
        }));
      }
    } catch {
      setHistoryError('Network error while loading listing history.');
    } finally {
      setHistoryLoadingId(null);
    }
  };

  const filteredListings = snapshot.sellerListings.filter((lst) => {
    if (listingStatusFilter !== 'ALL' && lst.status !== listingStatusFilter) {
      return false;
    }
    const q = listingSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      lst.title.toLowerCase().includes(q) ||
      lst.category.toLowerCase().includes(q) ||
      lst.id.toLowerCase().includes(q)
    );
  });

  const listingsSectionNode = !canManageListings ? (
    <section className="bg-card border border-border rounded-2xl p-8 text-center space-y-3">
      <Lock className="w-7 h-7 text-muted-foreground mx-auto" aria-hidden="true" />
      <h2 className="font-sans text-base font-bold text-foreground">
        Listings Management Restricted
      </h2>
      <p className="text-xs text-muted-foreground max-w-md mx-auto">
        Your assigned Business Team role ({SELLER_TEAM_ROLE_LABELS[teamRole]?.label || teamRole})
        does not include product listing management permissions.
      </p>
      <Link
        href="/seller/hub"
        className="inline-flex px-4 py-2 text-xs font-semibold rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49]"
      >
        ← Return to Seller Hub
      </Link>
    </section>
  ) : (
    <section className="space-y-4">
      {viewMode === 'all' && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-sans text-lg font-bold text-foreground">
              Your Listings ({snapshot.sellerListings.length})
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
              {sellerStats.activeListingsCount}/{currentPlan.maxActiveListings} active •{' '}
              {sellerStats.draftListingsCount} Drafts • {sellerStats.monthlyPublicationsUsed}/
              {currentPlan.monthlyPublications} cycle publications ({publicationCycle.label})
            </p>
          </div>
          <Link
            href="/seller/listings/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] hover:opacity-90 transition-opacity"
          >
            <PackagePlus className="w-3.5 h-3.5" aria-hidden="true" />
            + Create Listing
          </Link>
        </div>
      )}

      {/* Search & Status Filters for Seller Listings */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={listingSearch}
            onChange={(e) => setListingSearch(e.target.value)}
            placeholder="Search listings by title, ID, or category..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-card text-foreground border border-border rounded-xl"
          />
        </div>
        <div className="-mx-1 px-1 overflow-x-auto no-scrollbar scrollbar-none">
          <div className="flex items-center gap-1.5 w-max text-xs">
            {(
              ['ALL', 'PUBLISHED', 'DRAFT', 'EXPIRED', 'WITHDRAWN', 'SUSPENDED'] as const
            ).map((statusOpt) => (
              <button
                key={statusOpt}
                type="button"
                onClick={() => setListingStatusFilter(statusOpt)}
                className={`px-3 py-1.5 rounded-full border cursor-pointer whitespace-nowrap ${
                  listingStatusFilter === statusOpt
                    ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] font-semibold'
                    : 'bg-card text-foreground border-border font-medium'
                }`}
              >
                {statusOpt === 'ALL' ? `All (${snapshot.sellerListings.length})` : statusOpt}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl divide-y divide-border">
        {filteredListings.length === 0 ? (
          <div className="p-6 text-sm text-muted-foreground">
            {snapshot.sellerListings.length === 0
              ? 'No listings yet. Create a product draft using the Create Listing wizard.'
              : 'No listings match the current search or status filter.'}
          </div>
        ) : (
          filteredListings.map((lst) => {
            const isEditing = editingListingId === lst.id;
            const statusClass =
              lst.status === 'PUBLISHED'
                ? 'bg-[#F2F6F2] text-[#2E5339] dark:bg-[#1F2E24] dark:text-[#6E9470]'
                : lst.status === 'SUSPENDED'
                  ? 'bg-destructive/10 text-destructive'
                  : lst.status === 'WITHDRAWN' || lst.status === 'EXPIRED'
                    ? 'bg-muted text-muted-foreground'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300';

            return (
              <div key={lst.id} className="p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-muted-foreground">
                        {lst.id} · {lst.category}
                        {lst.subcategory ? ` / ${lst.subcategory}` : ''}
                      </span>
                      <span className={`px-2 py-0.5 rounded-md font-semibold ${statusClass}`}>
                        {lst.status}
                      </span>
                      {lst.availabilityStatus && lst.availabilityStatus !== 'IN_STOCK' && (
                        <span
                          className={`px-2 py-0.5 rounded-md font-semibold ${
                            lst.availabilityStatus === 'LOW_STOCK'
                              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                              : 'bg-destructive/10 text-destructive'
                          }`}
                        >
                          {lst.availabilityStatus.replace(/_/g, ' ')}
                        </span>
                      )}
                      {lst.moderationStatus && lst.moderationStatus !== 'APPROVED' && (
                        <span
                          className={`px-2 py-0.5 rounded-md font-semibold ${
                            lst.moderationStatus === 'PENDING_REVIEW'
                              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                              : 'bg-destructive/10 text-destructive'
                          }`}
                        >
                          Moderation: {lst.moderationStatus.replace(/_/g, ' ')}
                        </span>
                      )}
                      {lst.status === 'PUBLISHED' && (
                        <span className="font-numeric text-muted-foreground tabular-nums">
                          {lst.daysRemaining}d left
                        </span>
                      )}
                    </div>
                    <p className="font-sans text-sm font-semibold text-foreground mt-1">
                      {lst.title}
                    </p>
                    {(lst.brand || lst.modelNumber || lst.condition) && (
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {[
                          lst.condition || null,
                          lst.brand ? `Brand: ${lst.brand}` : null,
                          lst.modelNumber ? `Model: ${lst.modelNumber}` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    )}
                    <p className="font-numeric text-xs text-muted-foreground mt-0.5 tabular-nums">
                      {formatWholeNaira(lst.priceKobo)} (+{formatWholeNaira(lst.deliveryFeeKobo)} delivery) ·{' '}
                      {lst.stock} in stock · {lst.imageUrls?.length || 1} image
                      {(lst.imageUrls?.length || 1) === 1 ? '' : 's'}
                      {lst.videoLinks && lst.videoLinks.length > 0
                        ? ` · ${lst.videoLinks.length} video${lst.videoLinks.length === 1 ? '' : 's'}`
                        : ''}
                    </p>
                    {lst.moderationNotes && (
                      <p className="mt-1.5 text-[11px] text-amber-800 dark:text-amber-200 bg-amber-500/10 border border-amber-500/25 rounded-lg px-2.5 py-1.5">
                        <strong>Moderation Note:</strong> {lst.moderationNotes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {onUpdateListing && (
                      <button
                        type="button"
                        onClick={() =>
                          isEditing ? setEditingListingId(null) : startEditListing(lst)
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-border rounded-xl text-foreground hover:bg-muted cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        {isEditing ? 'Close Edit' : 'Edit'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleListingHistory(lst.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-border rounded-xl text-foreground hover:bg-muted cursor-pointer"
                    >
                      <History className="w-3.5 h-3.5" aria-hidden="true" />
                      {historyOpenListingId === lst.id ? 'Hide History' : 'History'}
                    </button>

                    {lst.status === 'PUBLISHED' && onWithdrawListing && (
                      <button
                        type="button"
                        onClick={() => onWithdrawListing(lst.id)}
                        className="px-3 py-1.5 text-xs font-semibold border border-destructive/30 text-destructive rounded-xl hover:bg-destructive/10 cursor-pointer"
                      >
                        Withdraw
                      </button>
                    )}

                    {lst.status === 'DRAFT' &&
                      onDeleteDraftListing &&
                      (confirmDeleteDraftId === lst.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={deletingDraftId === lst.id}
                            onClick={async () => {
                              setDeletingDraftId(lst.id);
                              await onDeleteDraftListing(lst.id);
                              setDeletingDraftId(null);
                              setConfirmDeleteDraftId(null);
                            }}
                            className="px-2.5 py-1.5 text-xs font-semibold bg-destructive text-destructive-foreground rounded-xl hover:opacity-90 disabled:opacity-50 cursor-pointer"
                          >
                            {deletingDraftId === lst.id ? 'Deleting...' : 'Confirm Delete'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteDraftId(null)}
                            className="px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteDraftId(lst.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-destructive/30 text-destructive rounded-xl hover:bg-destructive/10 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Delete Draft
                        </button>
                      ))}

                    {(lst.status === 'DRAFT' ||
                      lst.status === 'EXPIRED' ||
                      lst.status === 'WITHDRAWN' ||
                      lst.status === 'SUSPENDED') && (
                      <button
                        type="button"
                        disabled={!canPublishNow || publishingListingId === lst.id}
                        title={
                          canPublishNow
                            ? 'Publish listing to Marketplace (consumes 1 monthly publication)'
                            : 'SELLER verification must be VERIFIED and Seller status ACTIVE before publishing'
                        }
                        onClick={async () => {
                          setPublishingListingId(lst.id);
                          setPublishFeedbackByListingId((prev) => {
                            if (!prev[lst.id]) return prev;
                            const next = { ...prev };
                            delete next[lst.id];
                            return next;
                          });
                          try {
                            const result = await onPublishListing(lst.id);
                            if (result && !result.ok) {
                              setPublishFeedbackByListingId((prev) => ({
                                ...prev,
                                [lst.id]: {
                                  type: 'err',
                                  text:
                                    result.error ||
                                    'Listing could not be published. Check eligibility and try again.',
                                },
                              }));
                            } else if (result?.ok) {
                              setPublishFeedbackByListingId((prev) => ({
                                ...prev,
                                [lst.id]: {
                                  type: 'ok',
                                  text: result.message || 'Listing published to Marketplace.',
                                },
                              }));
                            }
                          } finally {
                            setPublishingListingId((curr) => (curr === lst.id ? null : curr));
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 disabled:opacity-45 cursor-pointer"
                      >
                        {publishingListingId === lst.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : canPublishNow ? (
                          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        {publishingListingId === lst.id
                          ? lst.status === 'DRAFT'
                            ? 'Publishing...'
                            : lst.status === 'SUSPENDED'
                              ? 'Reactivating...'
                              : 'Republishing...'
                          : lst.status === 'DRAFT'
                            ? 'Publish Listing'
                            : lst.status === 'SUSPENDED'
                              ? 'Reactivate'
                              : 'Republish'}
                      </button>
                    )}
                  </div>
                </div>

                {publishFeedbackByListingId[lst.id] && (
                  <div
                    role="alert"
                    className={`rounded-xl border px-3 py-2 text-xs font-medium ${
                      publishFeedbackByListingId[lst.id].type === 'ok'
                        ? 'bg-[#F2F6F2] border-[#5C7C5D]/35 text-[#2E5339] dark:bg-[#1F2E24] dark:text-[#6E9470]'
                        : 'bg-destructive/10 border-destructive/30 text-destructive'
                    }`}
                  >
                    {publishFeedbackByListingId[lst.id].text}
                  </div>
                )}

                {historyOpenListingId === lst.id && (
                  <div className="p-4 rounded-xl border border-border bg-muted/30 space-y-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-foreground">
                        Audit History &amp; Inventory Ledger ({lst.id})
                      </p>
                      <button
                        type="button"
                        onClick={() => setHistoryOpenListingId(null)}
                        className="text-muted-foreground hover:text-foreground cursor-pointer"
                        aria-label="Close history"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    {historyLoadingId === lst.id ? (
                      <p className="text-muted-foreground flex items-center gap-1.5">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        Loading listing history...
                      </p>
                    ) : historyError ? (
                      <p className="text-destructive">{historyError}</p>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            Listing Events ({historyByListingId[lst.id]?.history.length ?? 0})
                          </p>
                          {(historyByListingId[lst.id]?.history.length ?? 0) === 0 ? (
                            <p className="text-muted-foreground">No listing events logged yet.</p>
                          ) : (
                            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                              {historyByListingId[lst.id]?.history.map((entry) => (
                                <div
                                  key={entry.id}
                                  className="p-2 rounded-lg border border-border bg-background space-y-0.5"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-foreground">
                                      {entry.eventType}
                                    </span>
                                    <span className="font-numeric text-[10px] text-muted-foreground tabular-nums">
                                      {entry.createdAt.slice(0, 19).replace('T', ' ')}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-muted-foreground">
                                    @{entry.actorHandle} ({entry.actorRole})
                                    {entry.reason ? ` — ${entry.reason}` : ''}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="space-y-2">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            Inventory Ledger ({historyByListingId[lst.id]?.inventory.length ?? 0})
                          </p>
                          {(historyByListingId[lst.id]?.inventory.length ?? 0) === 0 ? (
                            <p className="text-muted-foreground">No stock movements recorded yet.</p>
                          ) : (
                            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                              {historyByListingId[lst.id]?.inventory.map((inv) => (
                                <div
                                  key={inv.id}
                                  className="p-2 rounded-lg border border-border bg-background space-y-0.5"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-foreground">
                                      {inv.source} ({inv.delta >= 0 ? `+${inv.delta}` : inv.delta})
                                    </span>
                                    <span className="font-numeric text-[10px] text-muted-foreground tabular-nums">
                                      {inv.previousStock} → {inv.newStock}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-muted-foreground">
                                    {inv.reason || (inv.orderId ? `Order ${inv.orderId}` : null) || inv.createdAt.slice(0, 19).replace('T', ' ')}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {isEditing && onUpdateListing && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setSubmitting(true);
                      const parsedStates = editDeliveryStates
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean);
                      const ok = await onUpdateListing(lst.id, {
                        title: editTitle,
                        shortDescription: editShortDescription.trim() || null,
                        category: editCategory,
                        subcategory: editSubcategory.trim() || null,
                        brand: editBrand.trim() || null,
                        modelNumber: editModelNumber.trim() || null,
                        condition: editCondition,
                        priceNaira: Number(editPriceNaira),
                        deliveryFeeNaira: Number(editDeliveryNaira),
                        stock: Number(editStock),
                        lowStockThreshold: Number(editLowStockThreshold || DEFAULT_LOW_STOCK_THRESHOLD),
                        availabilityOverride: editAvailabilityOverride,
                        deliveryCoverage: {
                          states: parsedStates.length > 0 ? parsedStates : ['Nationwide (Nigeria)'],
                          estimatedDeliveryDays:
                            editEstimatedDeliveryDays.trim() || '2–5 business days',
                          pickupAvailable: editPickupAvailable,
                          pickupArea: editPickupAvailable ? editPickupArea.trim() || null : null,
                        },
                        returnPolicyTemplate: editReturnPolicyTemplate,
                        returnPolicyCustomNote: editReturnPolicyCustomNote.trim() || null,
                        warrantyTemplate: editWarrantyTemplate,
                        warrantyDuration: editWarrantyDuration.trim() || null,
                        imageUrls: editImageUrls.length > 0 ? editImageUrls : undefined,
                        description: editDescription,
                      });
                      setSubmitting(false);
                      if (ok) setEditingListingId(null);
                    }}
                    className="p-4 rounded-xl border border-border bg-muted/40 space-y-3"
                  >
                    <p className="text-[11px] font-semibold text-foreground">
                      Edit Listing Details (Edits do not consume a monthly publication slot;
                      material edits may trigger re-screening)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-muted-foreground">
                          <span>Product Name</span>
                          <span className="font-numeric tabular-nums">
                            {editTitle.length}/{MAX_TITLE_CHARS}
                          </span>
                        </div>
                        <input
                          type="text"
                          required
                          maxLength={MAX_TITLE_CHARS}
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          placeholder="Product title"
                          className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-muted-foreground">
                          <span>Category</span>
                        </div>
                        <select
                          value={editCategory}
                          onChange={(e) => {
                            setEditCategory(e.target.value);
                            setEditSubcategory('');
                          }}
                          className="w-full px-[14px] py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                        >
                          {activeCategoryNames.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-2 space-y-1">
                        <div className="flex justify-between text-[10px] text-muted-foreground">
                          <span>Short Highlight (Optional)</span>
                          <span className="font-numeric tabular-nums">
                            {editShortDescription.length}/{MAX_SHORT_DESC_CHARS}
                          </span>
                        </div>
                        <input
                          type="text"
                          maxLength={MAX_SHORT_DESC_CHARS}
                          value={editShortDescription}
                          onChange={(e) => setEditShortDescription(e.target.value)}
                          placeholder="One-line product summary shown on Product Detail Page"
                          className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="block text-[10px] text-muted-foreground">
                          Subcategory (Optional)
                        </span>
                        <input
                          type="text"
                          value={editSubcategory}
                          onChange={(e) => setEditSubcategory(e.target.value)}
                          placeholder="e.g., Smartphones, Sneakers..."
                          className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="block text-[10px] text-muted-foreground">Condition</span>
                        <select
                          value={editCondition}
                          onChange={(e) => setEditCondition(e.target.value as ProductCondition)}
                          className="w-full px-[14px] py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                        >
                          <option value="NEW">New</option>
                          <option value="USED">Used / Pre-owned</option>
                          <option value="REFURBISHED">Refurbished</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <span className="block text-[10px] text-muted-foreground">Brand</span>
                        <input
                          type="text"
                          maxLength={MAX_BRAND_CHARS}
                          value={editBrand}
                          onChange={(e) => setEditBrand(e.target.value)}
                          placeholder="Brand name"
                          className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="block text-[10px] text-muted-foreground">
                          Model / SKU Number
                        </span>
                        <input
                          type="text"
                          maxLength={MAX_MODEL_CHARS}
                          value={editModelNumber}
                          onChange={(e) => setEditModelNumber(e.target.value)}
                          placeholder="Model number"
                          className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="block text-[10px] text-muted-foreground">
                          Unit Price (Min ₦{MIN_UNIT_PRICE_NAIRA.toLocaleString()})
                        </span>
                        <input
                          type="number"
                          min={MIN_UNIT_PRICE_NAIRA}
                          required
                          value={editPriceNaira}
                          onChange={(e) => setEditPriceNaira(e.target.value)}
                          placeholder="Unit price (₦)"
                          className="w-full px-3 py-2 text-xs font-numeric tabular-nums bg-background text-foreground border border-input rounded-xl"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="block text-[10px] text-muted-foreground">
                          Delivery Fee (₦)
                        </span>
                        <input
                          type="number"
                          min={0}
                          required
                          value={editDeliveryNaira}
                          onChange={(e) => setEditDeliveryNaira(e.target.value)}
                          placeholder="Delivery fee (₦)"
                          className="w-full px-3 py-2 text-xs font-numeric tabular-nums bg-background text-foreground border border-input rounded-xl"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="block text-[10px] text-muted-foreground">
                          Available Stock
                        </span>
                        <input
                          type="number"
                          min={0}
                          required
                          value={editStock}
                          onChange={(e) => setEditStock(e.target.value)}
                          placeholder="Stock count"
                          className="w-full px-3 py-2 text-xs font-numeric tabular-nums bg-background text-foreground border border-input rounded-xl"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="block text-[10px] text-muted-foreground">
                          Low-Stock Alert Threshold
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={editLowStockThreshold}
                          onChange={(e) => setEditLowStockThreshold(e.target.value)}
                          className="w-full px-3 py-2 text-xs font-numeric tabular-nums bg-background text-foreground border border-input rounded-xl"
                        />
                      </div>
                      <div className="sm:col-span-2 space-y-1">
                        <span className="block text-[10px] text-muted-foreground">
                          Availability Override
                        </span>
                        <select
                          value={editAvailabilityOverride}
                          onChange={(e) =>
                            setEditAvailabilityOverride(
                              e.target.value as 'AUTO' | 'TEMPORARILY_UNAVAILABLE' | 'DISCONTINUED'
                            )
                          }
                          className="w-full px-[14px] py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                        >
                          <option value="AUTO">Automatic (Based on Stock Count)</option>
                          <option value="TEMPORARILY_UNAVAILABLE">
                            Temporarily Unavailable (Paused Checkout)
                          </option>
                          <option value="DISCONTINUED">Discontinued</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <span className="block text-[10px] text-muted-foreground">
                          Delivery Coverage States (comma-separated)
                        </span>
                        <input
                          type="text"
                          value={editDeliveryStates}
                          onChange={(e) => setEditDeliveryStates(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="block text-[10px] text-muted-foreground">
                          Estimated Delivery Window
                        </span>
                        <input
                          type="text"
                          value={editEstimatedDeliveryDays}
                          onChange={(e) => setEditEstimatedDeliveryDays(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                        />
                      </div>
                      <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-2 text-xs text-foreground cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editPickupAvailable}
                            onChange={(e) => setEditPickupAvailable(e.target.checked)}
                            className="accent-foreground"
                          />
                          Self-pickup available
                        </label>
                        {editPickupAvailable && (
                          <input
                            type="text"
                            value={editPickupArea}
                            onChange={(e) => setEditPickupArea(e.target.value)}
                            placeholder="Pickup area / landmark"
                            className="flex-1 min-w-[180px] px-3 py-1.5 text-xs bg-background text-foreground border border-input rounded-xl"
                          />
                        )}
                      </div>
                      <div className="space-y-1">
                        <span className="block text-[10px] text-muted-foreground">
                          Return Policy Template
                        </span>
                        <select
                          value={editReturnPolicyTemplate}
                          onChange={(e) =>
                            setEditReturnPolicyTemplate(
                              e.target.value as ReturnPolicyTemplateCode
                            )
                          }
                          className="w-full px-[14px] py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                        >
                          {Object.values(RETURN_POLICY_TEMPLATES).map((tpl) => (
                            <option key={tpl.code} value={tpl.code}>
                              {tpl.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <span className="block text-[10px] text-muted-foreground">
                          Return Custom Note (Optional)
                        </span>
                        <input
                          type="text"
                          value={editReturnPolicyCustomNote}
                          onChange={(e) => setEditReturnPolicyCustomNote(e.target.value)}
                          placeholder="Leave blank to keep existing template text"
                          className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="block text-[10px] text-muted-foreground">
                          Warranty Coverage
                        </span>
                        <select
                          value={editWarrantyTemplate}
                          onChange={(e) =>
                            setEditWarrantyTemplate(e.target.value as WarrantyTemplateCode)
                          }
                          className="w-full px-[14px] py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                        >
                          {Object.values(WARRANTY_TEMPLATES).map((tpl) => (
                            <option key={tpl.code} value={tpl.code}>
                              {tpl.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <span className="block text-[10px] text-muted-foreground">
                          Warranty Duration
                        </span>
                        <input
                          type="text"
                          disabled={editWarrantyTemplate === 'NO_ADDITIONAL_WARRANTY'}
                          value={editWarrantyDuration}
                          onChange={(e) => setEditWarrantyDuration(e.target.value)}
                          placeholder="e.g., 12 months"
                          className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl disabled:opacity-50"
                        />
                      </div>
                    </div>

                    {editImageUrls.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="block text-[10px] text-muted-foreground">
                          Listing Photos Order (First photo is main cover)
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {editImageUrls.map((imgUrl, idx) => (
                            <div
                              key={`${imgUrl}-${idx}`}
                              className="flex items-center gap-1 px-2 py-1 rounded-lg border border-border bg-background text-[11px]"
                            >
                              <span className="font-numeric text-muted-foreground">#{idx + 1}</span>
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() =>
                                  setEditImageUrls((prev) => {
                                    const next = [...prev];
                                    [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                                    return next;
                                  })
                                }
                                className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                                aria-label="Move photo left"
                              >
                                <ChevronLeft className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === editImageUrls.length - 1}
                                onClick={() =>
                                  setEditImageUrls((prev) => {
                                    const next = [...prev];
                                    [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                                    return next;
                                  })
                                }
                                className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                                aria-label="Move photo right"
                              >
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                              {editImageUrls.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditImageUrls((prev) => prev.filter((_, i) => i !== idx))
                                  }
                                  className="p-0.5 text-destructive hover:opacity-80 cursor-pointer"
                                  aria-label="Remove photo"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-muted-foreground">
                        <span>Full Product Description</span>
                        <span className="font-numeric tabular-nums">
                          {editDescription.length}/{MAX_FULL_DESC_CHARS}
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        required
                        maxLength={MAX_FULL_DESC_CHARS}
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] hover:opacity-90 cursor-pointer"
                      >
                        {submitting ? 'Saving...' : 'Save Changes'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingListingId(null)}
                        className="px-3 py-2 text-xs text-muted-foreground cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );

  const filteredOrders = snapshot.orders.filter((order) => {
    if (orderStatusFilter === 'OPEN') {
      if (
        order.fulfilmentStatus === 'Delivered' ||
        order.fulfilmentStatus === 'Completed' ||
        order.fulfilmentStatus === 'Refunded'
      ) {
        return false;
      }
    } else if (orderStatusFilter !== 'ALL' && order.fulfilmentStatus !== orderStatusFilter) {
      return false;
    }
    const q = orderSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      order.id.toLowerCase().includes(q) ||
      order.productTitle.toLowerCase().includes(q) ||
      order.sellerName.toLowerCase().includes(q)
    );
  });

  const ordersSectionNode = !canManageOrders ? (
    <section className="bg-card border border-border rounded-2xl p-8 text-center space-y-3">
      <Lock className="w-7 h-7 text-muted-foreground mx-auto" aria-hidden="true" />
      <h2 className="font-sans text-base font-bold text-foreground">
        Order Fulfilment Restricted
      </h2>
      <p className="text-xs text-muted-foreground max-w-md mx-auto">
        Your assigned Business Team role ({SELLER_TEAM_ROLE_LABELS[teamRole]?.label || teamRole})
        does not include order fulfilment permissions.
      </p>
      <Link
        href="/seller/hub"
        className="inline-flex px-4 py-2 text-xs font-semibold rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49]"
      >
        ← Return to Seller Hub
      </Link>
    </section>
  ) : (
    <section className="space-y-4">
      {viewMode === 'all' && (
        <div>
          <h2 className="font-sans text-lg font-bold text-foreground">
            Order Fulfilment
          </h2>
          <p className="text-xs text-muted-foreground">
            Marking an order as Delivered starts the Buyer&apos;s 72-hour confirmation window;
            pending commissions release when the Buyer confirms receipt or after the 72-hour window.
            Seller fulfilment SLA is 10 calendar days from payment.
          </p>
        </div>
      )}

      {orderFeedback && (
        <div
          role="status"
          className={`px-3.5 py-2.5 rounded-xl text-xs font-medium border ${
            orderFeedback.type === 'ok'
              ? 'bg-[#F2F6F2] dark:bg-[#1F2E24] border-[#5C7C5D]/40 text-foreground'
              : 'bg-destructive/10 border-destructive/30 text-destructive'
          }`}
        >
          {orderFeedback.text}
        </div>
      )}

      {/* Search & Status Filters for Orders */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={orderSearch}
            onChange={(e) => setOrderSearch(e.target.value)}
            placeholder="Search orders by ID or product title..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-card text-foreground border border-border rounded-xl"
          />
        </div>
        <div className="-mx-1 px-1 overflow-x-auto no-scrollbar scrollbar-none">
          <div className="flex items-center gap-1.5 w-max text-xs">
            {(
              [
                'ALL',
                'OPEN',
                'Paid',
                'Processing',
                'Dispatched',
                'Delivered',
                'Completed',
                'Disputed',
                'Refunded',
              ] as const
            ).map((statusOpt) => (
              <button
                key={statusOpt}
                type="button"
                onClick={() => setOrderStatusFilter(statusOpt)}
                className={`px-3 py-1.5 rounded-full border cursor-pointer whitespace-nowrap ${
                  orderStatusFilter === statusOpt
                    ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] font-semibold'
                    : 'bg-card text-foreground border-border font-medium'
                }`}
              >
                {statusOpt === 'ALL'
                  ? `All (${snapshot.orders.length})`
                  : statusOpt === 'OPEN'
                    ? 'Open Queue'
                    : statusOpt}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl divide-y divide-border">
        {filteredOrders.length === 0 ? (
          <div className="p-6 text-sm text-muted-foreground">
            {snapshot.orders.length === 0
              ? 'No orders yet.'
              : 'No orders match the current search or status filter.'}
          </div>
        ) : (
          filteredOrders.map((order) => {
            const isOpenOrder =
              order.fulfilmentStatus !== 'Delivered' &&
              order.fulfilmentStatus !== 'Completed' &&
              order.fulfilmentStatus !== 'Refunded';
            const hasClientClock = nowMs > 0;
            const remainingMs = hasClientClock
              ? new Date(order.fulfilmentDeadline).getTime() - nowMs
              : 0;
            const remainingHours = Math.ceil(remainingMs / (1000 * 60 * 60));
            const remainingDays = Math.max(0, Math.ceil(remainingMs / (1000 * 60 * 60 * 24)));
            const isOverdue = isOpenOrder && hasClientClock && remainingMs < 0;
            const isDueSoon = isOpenOrder && hasClientClock && !isOverdue && remainingHours <= 48;

            return (
              <div key={order.id} className="p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-sans text-xs font-semibold text-success">
                      {order.id} ·{' '}
                      {order.attributionType === 'referral_card'
                        ? `Referral-Generated (${order.referralEventId})`
                        : 'Direct Marketplace'}
                    </p>
                    <h3 className="mt-1 font-sans text-base font-semibold text-foreground">
                      {order.productTitle} (×{order.quantity})
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Seller: {order.sellerName} · Merchandise:{' '}
                      <span className="font-numeric text-foreground tabular-nums">
                        {formatKoboToNaira(order.eligibleMerchandiseKobo)}
                      </span>
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 tabular-nums">
                      Placed: {order.createdAt.slice(0, 10)} · 10-Day SLA Deadline:{' '}
                      {order.fulfilmentDeadline.slice(0, 10)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {isOpenOrder && hasClientClock && (
                      <span
                        className={`font-numeric text-[11px] font-semibold px-2.5 py-1 rounded-lg border tabular-nums ${
                          isOverdue
                            ? 'bg-destructive/10 border-destructive/30 text-destructive'
                            : isDueSoon
                              ? 'bg-amber-500/15 border-amber-500/30 text-amber-800 dark:text-amber-300'
                              : 'bg-[#F2F6F2] border-[#5C7C5D]/30 text-[#2E5339] dark:bg-[#1F2E24] dark:text-[#6E9470]'
                        }`}
                      >
                        {isOverdue
                          ? 'Overdue SLA'
                          : isDueSoon
                            ? `Due Soon (${Math.max(1, remainingHours)}h)`
                            : `On Track (${remainingDays}d left)`}
                      </span>
                    )}
                    {order.fulfilmentStatus === 'Delivered' && !order.buyerConfirmedAt && (
                      <span className="text-[11px] font-medium px-2.5 py-1 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300">
                        Awaiting Buyer Receipt Confirmation (72h auto-complete)
                      </span>
                    )}
                    <span className="font-sans text-xs font-semibold px-2.5 py-1 rounded-lg bg-muted text-foreground">
                      {order.fulfilmentStatus}
                    </span>
                  </div>
                </div>

                {/* Delivery / Pickup Destination */}
                <div className="p-3 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border text-xs space-y-1">
                  {order.deliveryMethod === 'PICKUP' ? (
                    <p className="text-foreground font-medium">
                      Store Pickup: {order.pickupArea || 'Seller Storefront'}
                    </p>
                  ) : order.deliveryAddressSnapshot ? (
                    <>
                      <p className="font-semibold text-foreground">
                        Deliver to: {order.deliveryAddressSnapshot.recipientName} ·{' '}
                        {order.deliveryAddressSnapshot.phone}
                      </p>
                      <p className="text-muted-foreground">
                        {order.deliveryAddressSnapshot.addressLine1}
                        {order.deliveryAddressSnapshot.addressLine2
                          ? `, ${order.deliveryAddressSnapshot.addressLine2}`
                          : ''}{' '}
                        — {order.deliveryAddressSnapshot.city}, {order.deliveryAddressSnapshot.lga}{' '}
                        LGA, {order.deliveryAddressSnapshot.state}
                      </p>
                    </>
                  ) : (
                    <p className="text-muted-foreground">
                      Delivery Method: Standard Delivery
                    </p>
                  )}
                </div>

                {/* Pending Buyer Address Change Request */}
                {order.pendingAddressChangeRequest && (
                  <div className="p-3.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-amber-900 dark:text-amber-200">
                        Pending Buyer Address Change Request
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        Requested {order.pendingAddressChangeRequest.createdAt.slice(0, 10)}
                      </span>
                    </div>
                    <p className="text-foreground">
                      New Address:{' '}
                      <span className="font-semibold">
                        {order.pendingAddressChangeRequest.requestedAddressSnapshot.recipientName} (
                        {order.pendingAddressChangeRequest.requestedAddressSnapshot.phone}) —{' '}
                        {order.pendingAddressChangeRequest.requestedAddressSnapshot.addressLine1},{' '}
                        {order.pendingAddressChangeRequest.requestedAddressSnapshot.city},{' '}
                        {order.pendingAddressChangeRequest.requestedAddressSnapshot.lga} LGA,{' '}
                        {order.pendingAddressChangeRequest.requestedAddressSnapshot.state}
                      </span>
                    </p>
                    <p className="text-muted-foreground">
                      Reason: {order.pendingAddressChangeRequest.reason}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={
                          addressResponseBusyId === order.pendingAddressChangeRequest.id
                        }
                        onClick={() =>
                          handleRespondAddressChange(
                            order.id,
                            order.pendingAddressChangeRequest!.id,
                            'APPROVED'
                          )
                        }
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2E5339] text-white dark:bg-[#3A6B49] cursor-pointer disabled:opacity-60"
                      >
                        Approve Address
                      </button>
                      <button
                        type="button"
                        disabled={
                          addressResponseBusyId === order.pendingAddressChangeRequest.id
                        }
                        onClick={() =>
                          handleRespondAddressChange(
                            order.id,
                            order.pendingAddressChangeRequest!.id,
                            'REJECTED'
                          )
                        }
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-destructive/40 text-destructive hover:bg-destructive/10 cursor-pointer disabled:opacity-60"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                )}

                {isOpenOrder && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
                    {order.fulfilmentStatus === 'Paid' && (
                      <button
                        type="button"
                        onClick={() => onAdvanceOrder(order.id, 'Processing')}
                        className="px-3 py-1.5 text-xs font-medium bg-secondary hover:bg-muted rounded-lg text-secondary-foreground cursor-pointer"
                      >
                        Mark Processing
                      </button>
                    )}
                    {(order.fulfilmentStatus === 'Paid' ||
                      order.fulfilmentStatus === 'Processing') && (
                      <button
                        type="button"
                        onClick={() => onAdvanceOrder(order.id, 'Dispatched')}
                        className="px-3 py-1.5 text-xs font-medium bg-secondary hover:bg-muted rounded-lg text-secondary-foreground cursor-pointer"
                      >
                        Mark Dispatched
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onAdvanceOrder(order.id, 'Delivered')}
                      className="px-3 py-1.5 text-xs font-semibold bg-primary border border-primary-border hover:bg-primary/90 rounded-lg text-primary-foreground cursor-pointer"
                    >
                      Mark Delivered (Starts 72h Confirmation)
                    </button>
                    {order.fulfilmentStatus !== 'Disputed' && (
                      <button
                        type="button"
                        onClick={() => onAdvanceOrder(order.id, 'Disputed')}
                        className="px-3 py-1.5 text-xs font-medium border border-amber-500/40 text-amber-600 dark:text-amber-400 rounded-lg hover:bg-amber-500/10 cursor-pointer"
                      >
                        Hold (Dispute)
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onAdvanceOrder(order.id, 'Refunded')}
                      className="px-3 py-1.5 text-xs font-medium border border-destructive/30 text-destructive rounded-lg hover:bg-destructive/10 cursor-pointer"
                    >
                      Refund &amp; Reverse
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );

  return (
    <div className="space-y-6">
      {/* NS-UI-324 & NS-UI-325: Clean Heading Area (no divider line, no top Back link) */}
      {viewMode === 'listings' && (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-sans text-xl md:text-2xl font-bold tracking-tight text-foreground">
              Your Listings
            </h1>
            <p className="font-numeric text-xs text-muted-foreground mt-1 tabular-nums">
              {sellerStats.activeListingsCount}/{currentPlan.maxActiveListings} active •{' '}
              {sellerStats.draftListingsCount} Drafts • {sellerStats.monthlyPublicationsUsed}/
              {currentPlan.monthlyPublications} cycle publications ({publicationCycle.label} · no
              carryover)
            </p>
          </div>
          {canManageListings && (
            <Link
              href="/seller/listings/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-[#2E5339] text-[#FFFFFF] dark:bg-[#3A6B49] hover:opacity-90 transition-opacity shrink-0"
            >
              + Create Listing
            </Link>
          )}
        </div>
      )}

      {viewMode === 'orders' && (
        <div className="space-y-1">
          <h1 className="font-sans text-xl md:text-2xl font-bold tracking-tight text-foreground">
            Order Fulfilment
          </h1>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Marking an order as Delivered starts the Buyer&apos;s 72-hour confirmation window;
            pending commissions release when the Buyer confirms receipt or after the 72-hour window.
            Seller fulfilment SLA is 10 calendar days from payment.
          </p>
        </div>
      )}

      {viewMode === 'all' && (
        <div>
          <h1 className="font-sans text-xl md:text-2xl font-bold tracking-tight text-foreground">
            Seller Hub
          </h1>
        </div>
      )}

      {/* Mandatory Verification & Lifecycle Gate Banner */}
      {pendingInvitationsNode}

      {sellerProfile.isStorePaused && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-amber-900 dark:text-amber-200 space-y-0.5">
            <p className="font-semibold">Storefront Paused</p>
            <p>
              Your storefront and listings are temporarily hidden from Marketplace feed &amp; search,
              and new checkouts are paused. Existing paid orders remain open for fulfilment.
            </p>
          </div>
          {onToggleStorePause && sellerProfile.sellerStatus === 'ACTIVE' && (
            <button
              type="button"
              onClick={() => onToggleStorePause(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] cursor-pointer shrink-0"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              Resume Store
            </button>
          )}
        </div>
      )}

      {sellerProfile.subscriptionStatus === 'GRACE_PERIOD' && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-destructive">
          <div>
            <p className="font-semibold">7-Day Subscription Renewal Grace Period Active</p>
            <p className="mt-0.5">
              {sellerProfile.gracePeriodEndsAt
                ? `Renew before ${sellerProfile.gracePeriodEndsAt.slice(0, 10)} to prevent automatic Starter downgrade and suspension of excess listings.`
                : 'Renew now to prevent automatic downgrade.'}
            </p>
          </div>
          {onManageSubscription && (
            <button
              type="button"
              onClick={() =>
                onManageSubscription({ operation: 'renew', planId: scout.sellerPlan })
              }
              className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-destructive text-destructive-foreground cursor-pointer shrink-0"
            >
              Renew Plan Now
            </button>
          )}
        </div>
      )}

      {sellerProfile.cancelAtPeriodEnd && (
        <div className="bg-muted/60 border border-border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-foreground">
          <div>
            <p className="font-semibold">Subscription Cancellation Scheduled</p>
            <p className="text-muted-foreground mt-0.5">
              Your {currentPlan.name} capacity remains active until{' '}
              {sellerProfile.subscriptionExpiresAt?.slice(0, 10) || 'end of cycle'}.
            </p>
          </div>
          {onManageSubscription && (
            <button
              type="button"
              onClick={() => onManageSubscription({ operation: 'reactivate' })}
              className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] cursor-pointer shrink-0"
            >
              Keep Plan (Undo Cancel)
            </button>
          )}
        </div>
      )}

      {sellerProfile.scheduledDowngradePlan && (
        <div className="bg-muted/60 border border-border rounded-2xl p-4 text-xs text-foreground">
          <p className="font-semibold">
            Scheduled Downgrade → {sellerProfile.scheduledDowngradePlan}
          </p>
          <p className="text-muted-foreground mt-0.5">
            Takes effect at end of current billing cycle (
            {sellerProfile.subscriptionExpiresAt?.slice(0, 10) || 'cycle end'}).{' '}
            {sellerProfile.scheduledDowngradeRetainedIds?.length
              ? `${sellerProfile.scheduledDowngradeRetainedIds.length} retained listing(s) selected.`
              : ''}
          </p>
        </div>
      )}

      {!canPublishNow && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle
            className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="text-xs text-amber-900 dark:text-amber-200 space-y-1">
            <p className="font-semibold">
              Seller Publish Gate Active (Seller: {sellerProfile.sellerStatus} · Verification:{' '}
              {scout.sellerVerificationStatus})
            </p>
            <p>
              {publishRestriction
                ? `Publishing is currently restricted (${publishRestriction.reason}). Draft creation and Scout referral functions remain available.`
                : sellerProfile.sellerStatus === 'CLOSED'
                  ? 'Seller capabilities are closed. Your Scout identity, referral links, and commission wallet remain active.'
                  : 'You can create and edit Draft listings now, while public publishing is blocked (HTTP 403) until a Verification Officer marks your SELLER verification record as VERIFIED.'}
            </p>
          </div>
        </div>
      )}

      {showProfileAndStats && (
        <div className="space-y-6">
          {/* NS-UI-323: Unwrapped Seller Logo + Change Logo Capsule & Stacked Details */}
          <div className="space-y-3.5">
            <div className="flex items-end gap-3">
              <div className="relative shrink-0">
                <UserAvatar
                  avatarUrl={sellerProfile.logoUrl}
                  displayName={sellerProfile.sellerName}
                  username={scout.handle}
                  size="logo"
                  shape="rounded-square"
                />
                {sellerProfile.sellerStatus === 'ACTIVE' && (
                  <span
                    title="Seller Active"
                    aria-label="Seller Active"
                    className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#10B981] border-2 border-background"
                  />
                )}
              </div>

              <input
                ref={activeLogoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleLogoFileChange}
                className="sr-only"
                aria-label="Update business profile photo"
              />
              <button
                type="button"
                disabled={logoBusy}
                onClick={() => activeLogoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border border-border bg-card text-foreground hover:bg-muted cursor-pointer disabled:opacity-50"
              >
                {logoBusy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                Change Logo
              </button>
            </div>

            {logoFeedback && (
              <p
                className={`text-xs font-medium ${
                  logoFeedback.type === 'ok' ? 'text-success' : 'text-destructive'
                }`}
              >
                {logoFeedback.message}
              </p>
            )}

            {/* 1. Business Name + Classification */}
            <p className="font-sans text-lg md:text-xl font-bold text-foreground">
              {sellerProfile.sellerName} (
              {SELLER_CLASSIFICATION_DOC_REQUIREMENTS[sellerProfile.sellerClassification]?.label ||
                sellerProfile.sellerType}
              )
            </p>

            {/* 2. Seller Status & Verification Status Badges Side-by-Side */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#F7F5F0] dark:bg-muted border border-border font-sans text-xs font-semibold text-foreground">
                Seller: {sellerProfile.sellerStatus}
              </span>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-md font-sans text-xs font-semibold border ${
                  scout.sellerVerificationStatus === 'VERIFIED'
                    ? 'bg-[#F2F6F2] border-[#5C7C5D]/30 text-[#5C7C5D] dark:bg-[#1F2E24] dark:text-[#6E9470] dark:border-[#6E9470]/40'
                    : 'bg-[#C88A2B]/12 border-[#C88A2B]/30 text-[#6B4214] dark:text-[#E0A13B]'
                }`}
              >
                Verification: {scout.sellerVerificationStatus}
              </span>
              {sellerProfile.isStorePaused && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 font-sans text-xs font-semibold text-amber-800 dark:text-amber-300">
                  Paused
                </span>
              )}
            </div>

            {/* 3. Subscription Plan Badge */}
            <div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-card text-muted-foreground border border-border font-sans text-xs font-medium">
                Plan: {currentPlan.name} ({sellerProfile.subscriptionStatus})
                {sellerProfile.subscriptionExpiresAt
                  ? ` · Expires ${sellerProfile.subscriptionExpiresAt.slice(0, 10)}`
                  : ''}
              </span>
            </div>

            {/* 4. Store Pause / Resume & Close Seller Capabilities Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              {onToggleStorePause && sellerProfile.sellerStatus === 'ACTIVE' && (
                <button
                  type="button"
                  onClick={() => onToggleStorePause(!sellerProfile.isStorePaused)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-border bg-card text-foreground hover:bg-muted cursor-pointer"
                >
                  {sellerProfile.isStorePaused ? (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      Resume Store
                    </>
                  ) : (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      Pause Store
                    </>
                  )}
                </button>
              )}
              <Link
                href="/settings/closure"
                className="inline-flex items-center justify-center px-3.5 py-2 text-xs font-semibold rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Close Seller Capabilities
              </Link>
            </div>

            {/* 5. Reporting Period Controls + Cache Status + 6-Tab Capsule Navigation */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                  <Calendar className="w-3.5 h-3.5 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />
                  Reporting Period:
                </span>
                <select
                  aria-label="Reporting Period"
                  value={reportingPeriod}
                  onChange={(e) => setReportingPeriod(e.target.value as SellerReportingPeriod)}
                  className="px-[14px] py-1.5 text-xs bg-background text-foreground border border-input rounded-xl"
                >
                  <option value="today">Today (Africa/Lagos)</option>
                  <option value="last_7_days">Last 7 days</option>
                  <option value="last_30_days">Last 30 days</option>
                  <option value="this_month">This month</option>
                  <option value="previous_month">Previous month</option>
                  <option value="custom">Custom range</option>
                </select>
                {reportingPeriod === 'custom' && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <input
                      type="date"
                      aria-label="Custom start date"
                      value={customFrom}
                      onChange={(e) => setCustomFrom(e.target.value)}
                      className="px-2.5 py-1.5 text-xs bg-background text-foreground border border-input rounded-xl"
                    />
                    <span className="text-muted-foreground">to</span>
                    <input
                      type="date"
                      aria-label="Custom end date"
                      value={customTo}
                      onChange={(e) => setCustomTo(e.target.value)}
                      className="px-2.5 py-1.5 text-xs bg-background text-foreground border border-input rounded-xl"
                    />
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(() => {
                  const cachedDate = dashboardQuery.data?.cachedAt
                    ? new Date(dashboardQuery.data.cachedAt)
                    : null;
                  if (!cachedDate || Number.isNaN(cachedDate.getTime())) return null;
                  return (
                    <span className="font-numeric text-[11px] text-muted-foreground tabular-nums">
                      Updated{' '}
                      {new Intl.DateTimeFormat('en-NG', {
                        hour: '2-digit',
                        minute: '2-digit',
                        timeZone: 'Africa/Lagos',
                      }).format(cachedDate)}{' '}
                      WAT · {dashboardQuery.data?.fromCache ? 'Cached (5m)' : 'Live'}
                    </span>
                  );
                })()}
                <button
                  type="button"
                  disabled={dashboardQuery.isFetching}
                  onClick={() => void dashboardQuery.refetch()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-muted font-semibold text-foreground cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${dashboardQuery.isFetching ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={() => setSubTab('settings')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-muted font-semibold text-foreground cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5 text-[#5C7C5D]" aria-hidden="true" />
                  Alerts
                  {(dashboardQuery.data?.totalUnreadNotifications ?? 0) > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-[#5C7C5D] text-white text-[10px] font-numeric tabular-nums">
                      {dashboardQuery.data?.totalUnreadNotifications}
                    </span>
                  )}
                </button>
              </div>
            </div>

            <div className="pt-1 -mx-1 px-1 overflow-x-auto no-scrollbar scrollbar-none">
              <div className="flex items-center gap-1.5 p-1 bg-[#F7F5F0] dark:bg-[#222925] border border-border rounded-xl w-max">
                <button
                  type="button"
                  onClick={() => setSubTab('overview')}
                  className={`px-3.5 py-2 text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    subTab === 'overview'
                      ? 'bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:text-[#FFFFFF] dark:border-[#3A6B49] font-semibold shadow-sm'
                      : 'bg-card text-foreground border-border font-medium hover:opacity-90'
                  }`}
                >
                  Overview
                </button>
                {canViewAnalytics && (
                  <button
                    type="button"
                    onClick={() => setSubTab('analytics')}
                    className={`inline-flex items-center gap-1 px-3.5 py-2 text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      subTab === 'analytics'
                        ? 'bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:text-[#FFFFFF] dark:border-[#3A6B49] font-semibold shadow-sm'
                        : 'bg-card text-foreground border-border font-medium hover:opacity-90'
                    }`}
                  >
                    <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                    Analytics
                  </button>
                )}
                {canViewFinancials && (
                  <button
                    type="button"
                    onClick={() => setSubTab('finance')}
                    className={`inline-flex items-center gap-1 px-3.5 py-2 text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      subTab === 'finance'
                        ? 'bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:text-[#FFFFFF] dark:border-[#3A6B49] font-semibold shadow-sm'
                        : 'bg-card text-foreground border-border font-medium hover:opacity-90'
                    }`}
                  >
                    <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                    Finance
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSubTab('plans')}
                  className={`px-3.5 py-2 text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    subTab === 'plans'
                      ? 'bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:text-[#FFFFFF] dark:border-[#3A6B49] font-semibold shadow-sm'
                      : 'bg-card text-foreground border-border font-medium hover:opacity-90'
                  }`}
                >
                  Plans ({currentPlan.name})
                </button>
                <button
                  type="button"
                  onClick={() => setSubTab('settings')}
                  className={`inline-flex items-center gap-1 px-3.5 py-2 text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    subTab === 'settings'
                      ? 'bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:text-[#FFFFFF] dark:border-[#3A6B49] font-semibold shadow-sm'
                      : 'bg-card text-foreground border-border font-medium hover:opacity-90'
                  }`}
                >
                  <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                  Settings
                </button>
                {sellerProfile.sellerType === 'BUSINESS' && (
                  <button
                    type="button"
                    onClick={() => setSubTab('team')}
                    className={`inline-flex items-center gap-1 px-3.5 py-2 text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      subTab === 'team'
                        ? 'bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:text-[#FFFFFF] dark:border-[#3A6B49] font-semibold shadow-sm'
                        : 'bg-card text-foreground border-border font-medium hover:opacity-90'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" aria-hidden="true" />
                    Team
                  </button>
                )}
              </div>
            </div>
          </div>

          {(subTab === 'overview' ||
            subTab === 'analytics' ||
            subTab === 'finance' ||
            subTab === 'settings') && (
            <>
              {sellerProfile.sellerStatus === 'CLOSED' ? (
                <div className="rounded-2xl border border-border bg-card p-6 text-xs text-muted-foreground">
                  Seller capabilities for this account are closed. Your Scout profile, referral
                  links, and commission wallet remain active.
                </div>
              ) : dashboardQuery.isLoading ? (
                <div className="rounded-2xl border border-border bg-card p-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  Loading Seller Dashboard metrics...
                </div>
              ) : dashboardQuery.isError || !dashboardQuery.data ? (
                <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-5 flex flex-wrap items-center justify-between gap-3 text-xs text-destructive">
                  <span>
                    {dashboardQuery.error instanceof Error
                      ? dashboardQuery.error.message
                      : 'Unable to load Seller Dashboard metrics.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => void dashboardQuery.refetch()}
                    className="px-3 py-1.5 rounded-lg bg-card border border-border text-foreground font-semibold cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <>
                  {subTab === 'overview' && (
                    <SellerOverviewPanel
                      dashboard={dashboardQuery.data}
                      snapshot={snapshot}
                      onSelectTab={setSubTab}
                    />
                  )}
                  {subTab === 'analytics' && (
                    <SellerAnalyticsPanel
                      dashboard={dashboardQuery.data}
                      onUpgradeClick={() => setSubTab('plans')}
                    />
                  )}
                  {subTab === 'finance' && (
                    <SellerFinancePanel dashboard={dashboardQuery.data} />
                  )}
                  {subTab === 'settings' && (
                    <SellerSettingsAndNotificationsPanel
                      dashboard={dashboardQuery.data}
                      snapshot={snapshot}
                      onUpdateSellerSettings={onUpdateSellerSettings}
                      onToggleStorePause={onToggleStorePause}
                      onRefreshDashboard={() => void dashboardQuery.refetch()}
                      onSnapshotUpdated={onSnapshotUpdated}
                    />
                  )}
                </>
              )}
            </>
          )}

          {subTab === 'plans' && (
            <div className="space-y-6">
              {!canManageBilling && (
                <div className="rounded-2xl border border-border bg-muted/50 p-4 flex items-center gap-2.5 text-xs text-muted-foreground">
                  <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    Plan upgrades, downgrades, renewals, and cancellations are restricted to the
                    Primary Business Owner. Current plan entitlements remain visible below.
                  </span>
                </div>
              )}
              <div className="bg-card border border-border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Store className="w-5 h-5 text-foreground shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>
                      Seller subscriptions purchase Seller listing, video, and operational capacity.
                      Subscriptions are strictly separate from the referral commission programme.
                    </p>
                    <p className="text-xs">
                      Current 30-day publication cycle: <strong>{publicationCycle.label}</strong>{' '}
                      (unused publication allowances expire at cycle end with zero carryover).
                    </p>
                  </div>
                </div>
                {onManageSubscription && canManageBilling && currentPlan.monthlyPriceKobo > 0 && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={async () => {
                        setSubmitting(true);
                        await onManageSubscription({ operation: 'renew', planId: scout.sellerPlan });
                        setSubmitting(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] hover:opacity-90 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      Manual Renew
                    </button>
                    {sellerProfile.cancelAtPeriodEnd ? (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={async () => {
                          setSubmitting(true);
                          await onManageSubscription({ operation: 'reactivate' });
                          setSubmitting(false);
                        }}
                        className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-border text-foreground hover:bg-muted cursor-pointer"
                      >
                        Reactivate Auto-Renew
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={async () => {
                          setSubmitting(true);
                          await onManageSubscription({ operation: 'cancel' });
                          setSubmitting(false);
                        }}
                        className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-destructive/30 text-destructive hover:bg-destructive/10 cursor-pointer"
                      >
                        Cancel at Period End
                      </button>
                    )}
                  </div>
                )}
              </div>

              {downgradeTargetPlan && (
                <div className="bg-card border-2 border-[#5C7C5D] rounded-2xl p-5 space-y-4">
                  <div>
                    <h3 className="font-sans text-base font-bold text-foreground">
                      Schedule Downgrade to {SELLER_PLANS[downgradeTargetPlan].name}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Choose up to{' '}
                      <strong>{SELLER_PLANS[downgradeTargetPlan].maxActiveListings}</strong>{' '}
                      published listing(s) to retain when the downgrade applies at cycle end. Excess
                      published listings will become SUSPENDED (eligible for reactivation later).
                    </p>
                  </div>
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {snapshot.sellerListings
                      .filter((l) => l.status === 'PUBLISHED')
                      .map((l) => {
                        const checked = retainedIds.includes(l.id);
                        const limit = SELLER_PLANS[downgradeTargetPlan].maxActiveListings;
                        const disabledChoice = !checked && retainedIds.length >= limit;
                        return (
                          <label
                            key={l.id}
                            className={`flex items-center justify-between gap-3 p-2.5 rounded-xl border text-xs ${
                              checked
                                ? 'border-[#5C7C5D] bg-[#F2F6F2] dark:bg-[#1F2E24]'
                                : 'border-border bg-background'
                            } ${disabledChoice ? 'opacity-50' : 'cursor-pointer'}`}
                          >
                            <span className="font-medium text-foreground truncate">{l.title}</span>
                            <input
                              type="checkbox"
                              disabled={disabledChoice}
                              checked={checked}
                              onChange={(e) => {
                                setRetainedIds((prev) =>
                                  e.target.checked
                                    ? [...prev, l.id].slice(0, limit)
                                    : prev.filter((id) => id !== l.id)
                                );
                              }}
                              className="accent-foreground shrink-0"
                            />
                          </label>
                        );
                      })}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={async () => {
                        if (!onManageSubscription) return;
                        setSubmitting(true);
                        const ok = await onManageSubscription({
                          operation: 'schedule_downgrade',
                          planId: downgradeTargetPlan,
                          retainedListingIds: retainedIds,
                        });
                        setSubmitting(false);
                        if (ok) setDowngradeTargetPlan(null);
                      }}
                      className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] cursor-pointer"
                    >
                      Confirm Scheduled Downgrade
                    </button>
                    <button
                      type="button"
                      onClick={() => setDowngradeTargetPlan(null)}
                      className="px-3 py-2 text-xs text-muted-foreground cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {(['starter', 'traction', 'growth', 'sprawl'] as SellerPlanId[]).map((planId) => {
                  const plan = SELLER_PLANS[planId];
                  const isCurrent = scout.sellerPlan === planId;
                  const isUpgrade = PLAN_ORDER_INDEX[planId] > PLAN_ORDER_INDEX[scout.sellerPlan];
                  const isDowngrade = PLAN_ORDER_INDEX[planId] < PLAN_ORDER_INDEX[scout.sellerPlan];
                  const proration =
                    isUpgrade && currentPlan.monthlyPriceKobo > 0
                      ? calculateProratedUpgradeKobo({
                          currentPlan: planIdToEnum(scout.sellerPlan),
                          targetPlan: plan.enumPlan,
                          subscriptionExpiresAt: sellerProfile.subscriptionExpiresAt
                            ? new Date(sellerProfile.subscriptionExpiresAt)
                            : null,
                        })
                      : null;

                  return (
                    <div
                      key={planId}
                      className={`bg-card rounded-2xl p-6 flex flex-col justify-between gap-6 border ${
                        isCurrent ? 'border-foreground' : 'border-border'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <h3 className="font-sans text-lg font-bold text-foreground">{plan.name}</h3>
                          {isCurrent && (
                            <span className="font-sans text-xs font-semibold text-success">
                              Current
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground min-h-[32px]">
                          {plan.tagline}
                        </p>

                        <p className="mt-4 font-numeric text-2xl font-bold text-foreground tabular-nums">
                          {plan.monthlyPriceKobo === 0
                            ? 'Free'
                            : `${formatWholeNaira(plan.monthlyPriceKobo)}/mo`}
                        </p>
                        {proration && (
                          <p className="mt-1 font-numeric text-[11px] font-semibold text-[#2E5339] dark:text-[#6E9470] tabular-nums">
                            Prorated upgrade today: {formatKoboToNaira(proration.chargeKobo)} (
                            {proration.remainingDays}d remaining)
                          </p>
                        )}

                        <ul className="mt-5 pt-4 border-t border-border space-y-2.5 text-xs">
                          <li className="flex items-center gap-2 text-foreground">
                            <CheckCircle2
                              className="h-4 w-4 text-[#5C7C5D] dark:text-[#6E9470] shrink-0"
                              aria-hidden="true"
                            />
                            <span>{plan.maxActiveListings} active product listings</span>
                          </li>
                          <li className="flex items-center gap-2 text-foreground">
                            <CheckCircle2
                              className="h-4 w-4 text-[#5C7C5D] dark:text-[#6E9470] shrink-0"
                              aria-hidden="true"
                            />
                            <span>{plan.monthlyPublications} monthly publications</span>
                          </li>
                          <li className="flex items-center gap-2 text-foreground">
                            <CheckCircle2
                              className="h-4 w-4 text-[#5C7C5D] dark:text-[#6E9470] shrink-0"
                              aria-hidden="true"
                            />
                            <span>{plan.maxCategories} product categories</span>
                          </li>
                          <li
                            className={`flex items-center gap-2 ${
                              plan.videoQuota === 'None' ? 'text-muted-foreground' : 'text-foreground'
                            }`}
                          >
                            {plan.videoQuota === 'None' ? (
                              <XCircle className="h-4 w-4 text-destructive shrink-0" aria-hidden="true" />
                            ) : (
                              <CheckCircle2
                                className="h-4 w-4 text-[#5C7C5D] dark:text-[#6E9470] shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span>Video: {plan.videoQuota}</span>
                          </li>
                          <li
                            className={`flex items-center gap-2 ${
                              plan.promotionalPlacements ? 'text-foreground' : 'text-muted-foreground'
                            }`}
                          >
                            {plan.promotionalPlacements ? (
                              <CheckCircle2
                                className="h-4 w-4 text-[#5C7C5D] dark:text-[#6E9470] shrink-0"
                                aria-hidden="true"
                              />
                            ) : (
                              <XCircle className="h-4 w-4 text-destructive shrink-0" aria-hidden="true" />
                            )}
                            <span>Promotions</span>
                          </li>
                          <li
                            className={`flex items-center gap-2 ${
                              plan.sellerTeamAccounts ? 'text-foreground' : 'text-muted-foreground'
                            }`}
                          >
                            {plan.sellerTeamAccounts ? (
                              <CheckCircle2
                                className="h-4 w-4 text-[#5C7C5D] dark:text-[#6E9470] shrink-0"
                                aria-hidden="true"
                              />
                            ) : (
                              <XCircle className="h-4 w-4 text-destructive shrink-0" aria-hidden="true" />
                            )}
                            <span>
                              {plan.sellerTeamAccounts
                                ? `Team (Up to ${plan.maxTeamSeats} seats)`
                                : 'Team'}
                            </span>
                          </li>
                        </ul>
                      </div>

                      <button
                        type="button"
                        disabled={isCurrent || submitting || !canManageBilling}
                        onClick={async () => {
                          if (!canManageBilling) return;
                          if (isDowngrade && onManageSubscription) {
                            const pubIds = snapshot.sellerListings
                              .filter((l) => l.status === 'PUBLISHED')
                              .slice(0, plan.maxActiveListings)
                              .map((l) => l.id);
                            setRetainedIds(pubIds);
                            setDowngradeTargetPlan(planId);
                            return;
                          }
                          if (onManageSubscription) {
                            setSubmitting(true);
                            await onManageSubscription({
                              operation: currentPlan.monthlyPriceKobo === 0 ? 'purchase' : 'upgrade',
                              planId,
                            });
                            setSubmitting(false);
                          } else {
                            await onSelectPlan(planId);
                          }
                        }}
                        className={`w-full py-2.5 px-4 text-xs font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-55 ${
                          isCurrent
                            ? 'bg-muted text-muted-foreground cursor-default'
                            : 'bg-primary text-primary-foreground border border-primary-border hover:bg-primary/90'
                        }`}
                      >
                        {isCurrent
                          ? 'Active Plan'
                          : !canManageBilling
                            ? 'Owner Only'
                            : isDowngrade
                              ? `Schedule Downgrade → ${plan.name}`
                              : isUpgrade
                                ? `Upgrade to ${plan.name}`
                                : `Switch to ${plan.name}`}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Subscription Billing History (Separate from Commission Ledger) */}
              <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
                <h3 className="font-sans text-base font-bold text-foreground">
                  Subscription Billing History ({scout.subscriptionTransactions?.length ?? 0})
                </h3>
                {!scout.subscriptionTransactions || scout.subscriptionTransactions.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No subscription billing transactions recorded yet.
                  </p>
                ) : (
                  <div className="divide-y divide-border">
                    {scout.subscriptionTransactions.map((tx) => (
                      <div
                        key={tx.id}
                        className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-foreground">
                            {tx.operation} · {tx.fromPlan} → {tx.toPlan}
                          </p>
                          <p className="text-muted-foreground mt-0.5">
                            {tx.createdAt.slice(0, 10)} · {tx.paymentProvider}
                            {tx.paymentReference ? ` · Ref: ${tx.paymentReference}` : ''}
                          </p>
                        </div>
                        <div className="text-right font-numeric tabular-nums">
                          <p className="font-bold text-foreground">
                            {formatKoboToNaira(tx.amountKobo)}
                          </p>
                          {tx.proratedCreditKobo > 0 && (
                            <p className="text-[11px] text-success">
                              Credit: {formatKoboToNaira(tx.proratedCreditKobo)}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* NS-UI-323 B.4.2: Clean text link container directly underneath Growth Plus card */}
              <div className="rounded-2xl border border-border bg-card p-4">
                <Link
                  href="/settings/closure"
                  className="text-xs font-semibold text-foreground hover:underline"
                >
                  Close Seller Capabilities →
                </Link>
              </div>
            </div>
          )}

          {subTab === 'team' && (
            <div className="space-y-6">
              {!currentPlan.sellerTeamAccounts ? (
                <div className="bg-card border border-border rounded-2xl p-8 space-y-3">
                  <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                    <Lock className="w-5 h-5" aria-hidden="true" />
                    <h2 className="font-sans text-lg font-bold text-foreground">
                      Seller Team Accounts Require the Growth Plus Plan
                    </h2>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Business Sellers on the Growth Plus plan (₦250,000/mo) can delegate listing, order, and
                    analytics permissions to team members while keeping primary Scout identities
                    separate.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubTab('plans')}
                    className="px-4 py-2 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 cursor-pointer"
                  >
                    View Growth Plus Plan Entitlements
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-7 bg-card border border-border rounded-2xl divide-y divide-border overflow-hidden">
                    <div className="p-4 flex items-center justify-between text-xs bg-muted/50">
                      <span className="font-semibold text-foreground">
                        Team Seats &amp; Invitations
                      </span>
                      <span className="font-numeric font-semibold text-foreground px-2.5 py-1 rounded-full bg-background border border-border tabular-nums">
                        Seats Used: {delegatedSeatsUsed} / {SPRAWL_MAX_TEAM_SEATS}
                      </span>
                    </div>
                    {scout.teamMembers.map((m) => {
                      const isEditingPerms = editingMemberId === m.id;
                      return (
                        <div key={m.id} className="p-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="space-y-1 min-w-0">
                              <UserIdentityRow
                                displayName={m.displayName}
                                username={m.username}
                                size="sm"
                                subtitle={`${SELLER_TEAM_ROLE_LABELS[m.role]?.label || m.role} (${m.role}) · ${m.email}`}
                              />
                              <span
                                className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                                  m.status === 'ACTIVE'
                                    ? 'bg-[#F2F6F2] text-[#2E5339] dark:bg-[#1F2E24] dark:text-[#6E9470]'
                                    : m.status === 'INVITED'
                                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                      : 'bg-muted text-muted-foreground'
                                }`}
                              >
                                {m.status}
                              </span>
                            </div>
                            {canManageTeam && m.role !== 'BUSINESS_OWNER' && m.status !== 'REVOKED' && (
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isEditingPerms) {
                                      setEditingMemberId(null);
                                      return;
                                    }
                                    setEditingMemberId(m.id);
                                    setEditMemberRole(
                                      m.role as Exclude<SellerTeamRole, 'BUSINESS_OWNER'>
                                    );
                                    setEditMemberPerms({
                                      ...m.permissions,
                                      canViewFinancials: Boolean(
                                        m.permissions.canViewFinancials ??
                                          SELLER_TEAM_ROLE_PERMISSIONS[m.role]?.canViewFinancials
                                      ),
                                      canManageBilling: false,
                                    });
                                  }}
                                  className="px-3 py-1.5 text-xs font-medium border border-border rounded-lg text-foreground hover:bg-muted cursor-pointer"
                                >
                                  {isEditingPerms ? 'Close' : 'Permissions'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onManageTeam({ operation: 'revoke', memberId: m.id })}
                                  className="px-3 py-1.5 text-xs font-medium text-destructive border border-destructive/30 rounded-lg cursor-pointer"
                                >
                                  Revoke
                                </button>
                              </div>
                            )}
                          </div>

                          {isEditingPerms && canManageTeam && (
                            <div className="p-3 rounded-xl border border-border bg-muted/40 space-y-2.5 text-xs">
                              <select
                                aria-label="Edit Team Member Role"
                                value={editMemberRole}
                                onChange={(e) => {
                                  const val = e.target.value as Exclude<
                                    SellerTeamRole,
                                    'BUSINESS_OWNER'
                                  >;
                                  setEditMemberRole(val);
                                  setEditMemberPerms({
                                    ...SELLER_TEAM_ROLE_PERMISSIONS[val],
                                    canManageBilling: false,
                                  });
                                }}
                                className="w-full px-[14px] py-2 text-xs border border-input rounded-xl bg-background text-foreground"
                              >
                                {ALL_SELLER_TEAM_ROLES.filter((r) => r !== 'BUSINESS_OWNER').map(
                                  (r) => (
                                    <option key={r} value={r}>
                                      {SELLER_TEAM_ROLE_LABELS[r].label}
                                    </option>
                                  )
                                )}
                              </select>
                              <div className="grid grid-cols-2 gap-1.5 text-muted-foreground">
                                {(
                                  [
                                    ['canManageListings', 'Manage Listings'],
                                    ['canManageOrders', 'Manage Orders'],
                                    ['canViewAnalytics', 'View Analytics'],
                                    ['canViewFinancials', 'View Financial Summary'],
                                    ['canManageTeam', 'Manage Team'],
                                    ['canManageBilling', 'Billing (Owner Only)'],
                                  ] as const
                                ).map(([k, lbl]) => {
                                  const locked = k === 'canManageBilling';
                                  return (
                                    <label
                                      key={k}
                                      className={`flex items-center gap-1.5 ${
                                        locked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                                      }`}
                                    >
                                      <input
                                        type="checkbox"
                                        disabled={locked}
                                        checked={locked ? false : Boolean(editMemberPerms[k])}
                                        onChange={(e) => {
                                          if (locked) return;
                                          setEditMemberPerms((p) => ({
                                            ...p,
                                            [k]: e.target.checked,
                                          }));
                                        }}
                                        className="accent-foreground"
                                      />
                                      <span>{lbl}</span>
                                    </label>
                                  );
                                })}
                              </div>
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={async () => {
                                  setSubmitting(true);
                                  const ok = await onManageTeam({
                                    operation: 'update_permissions',
                                    memberId: m.id,
                                    role: editMemberRole,
                                    permissions: {
                                      ...editMemberPerms,
                                      canManageBilling: false,
                                    },
                                  });
                                  setSubmitting(false);
                                  if (ok) setEditingMemberId(null);
                                }}
                                className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] cursor-pointer"
                              >
                                Save Permissions
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="lg:col-span-5 bg-card border border-border rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-sans text-base font-bold text-foreground">
                        Add Business Team Member
                      </h3>
                      <span className="font-numeric text-xs font-semibold text-muted-foreground tabular-nums">
                        Seats Used: {delegatedSeatsUsed} / {SPRAWL_MAX_TEAM_SEATS}
                      </span>
                    </div>
                    {!canManageTeam ? (
                      <p className="text-xs text-muted-foreground">
                        Team invitations and seat permissions are restricted to Business Owners and
                        Business Admins.
                      </p>
                    ) : (
                      <form onSubmit={handleInviteTeam} className="space-y-3">
                        <input
                          type="email"
                          required
                          disabled={delegatedSeatsUsed >= SPRAWL_MAX_TEAM_SEATS}
                          value={memberEmail}
                          onChange={(e) => setMemberEmail(e.target.value)}
                          placeholder="Registered Scout email..."
                          className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl disabled:opacity-55"
                        />
                        <div className="relative">
                          <select
                            aria-label="Seller Team Role"
                            disabled={delegatedSeatsUsed >= SPRAWL_MAX_TEAM_SEATS}
                            value={memberRole}
                            onChange={(e) => {
                              const val = e.target.value as SellerTeamRole;
                              if (val === 'BUSINESS_OWNER') return;
                              setMemberRole(val);
                              setMemberPerms(SELLER_TEAM_ROLE_PERMISSIONS[val]);
                            }}
                            className="w-full appearance-none pl-3.5 pr-10 py-2 text-sm border border-input rounded-xl bg-background text-foreground disabled:opacity-55"
                          >
                            {ALL_SELLER_TEAM_ROLES.map((roleKey) => (
                              <option
                                key={roleKey}
                                value={roleKey}
                                disabled={roleKey === 'BUSINESS_OWNER'}
                              >
                                {SELLER_TEAM_ROLE_LABELS[roleKey].label}
                                {roleKey === 'BUSINESS_OWNER' ? ' (Primary Owner Only)' : ''}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            className="w-4 h-4 text-muted-foreground absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          {SELLER_TEAM_ROLE_LABELS[memberRole].summary}
                        </p>
                        <div className="space-y-1.5 text-xs text-muted-foreground">
                          {(
                            [
                              ['canManageListings', 'Manage Listings'],
                              ['canManageOrders', 'Manage Orders'],
                              ['canViewAnalytics', 'View Sales & Referral Analytics'],
                              ['canViewFinancials', 'View Financial Summary'],
                              ['canManageBilling', 'Manage Billing (Owner Only)'],
                              ['canManageTeam', 'Manage Team'],
                            ] as const
                          ).map(([key, label]) => {
                            const isBillingLocked = key === 'canManageBilling';
                            return (
                              <label
                                key={key}
                                className={`flex items-center gap-2 ${
                                  isBillingLocked ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  disabled={isBillingLocked || delegatedSeatsUsed >= SPRAWL_MAX_TEAM_SEATS}
                                  checked={isBillingLocked ? false : Boolean(memberPerms[key])}
                                  onChange={(e) => {
                                    if (isBillingLocked) return;
                                    setMemberPerms((p) => ({ ...p, [key]: e.target.checked }));
                                  }}
                                  className="accent-foreground"
                                />
                                <span>{label}</span>
                              </label>
                            );
                          })}
                        </div>
                        <button
                          type="submit"
                          disabled={submitting || delegatedSeatsUsed >= SPRAWL_MAX_TEAM_SEATS}
                          className="w-full py-2.5 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 disabled:opacity-45 cursor-pointer"
                        >
                          {delegatedSeatsUsed >= SPRAWL_MAX_TEAM_SEATS
                            ? 'Seat Limit Reached (5 / 5)'
                            : 'Add Team Member'}
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {showListingsSection && (subTab === 'overview' || viewMode === 'listings') && listingsSectionNode}
      {showOrdersSection && (subTab === 'overview' || viewMode === 'orders') && ordersSectionNode}

      {(viewMode === 'hub' || viewMode === 'listings' || viewMode === 'orders') && (
        <div className="pt-2">
          <Link
            href="/seller/hub"
            className="text-xs font-semibold text-[#2E5339] dark:text-[#6E9470] hover:underline"
          >
            ← Back to Seller Hub
          </Link>
        </div>
      )}
    </div>
  );
}
