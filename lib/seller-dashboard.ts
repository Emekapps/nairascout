// NS-BIZ-001..110: Central Seller Dashboard & Business Management Engine (PRD Module 7 & Blueprint Part C)
import { and, desc, eq, inArray } from 'drizzle-orm';
import { requireDb } from '@/lib/db';
import {
  sellerProfiles,
  verificationRecords,
} from '@/lib/db/schema';
import {
  ensureCommerceTables,
  listingPublicationEvents,
  marketplaceOrders,
  notifications,
  productListings,
  productReferralEvents,
  sellerSubscriptionTransactions,
} from '@/lib/db/commerce-schema';
import {
  AuthorizationError,
  assertAccountOperational,
  getEffectivePlanEntitlements,
  hasSellerFinancialAccess,
  type SellerTeamRole,
  type SubscriptionPlan,
} from '@/lib/auth/rbac';
import { loadDbAuthContext } from '@/lib/auth/session';
import {
  normalizeSellerStatus,
  normalizeSubscriptionStatus,
  normalizeVerificationStatus,
} from '@/lib/auth/transitions';
import {
  getSellerPublicationCycleWindow,
  planEnumToId,
  SELLER_PLANS,
} from '@/lib/seller-plans';
import {
  getSellerDashboardCacheMap,
  SELLER_DASHBOARD_CACHE_TTL_MS,
} from '@/lib/seller-dashboard-cache';

export type SellerReportingPeriod =
  | 'today'
  | 'last_7_days'
  | 'last_30_days'
  | 'this_month'
  | 'previous_month'
  | 'custom';

export type SellerNotificationGroupId =
  | 'orders'
  | 'products_inventory'
  | 'buyers_returns'
  | 'referrals'
  | 'finance'
  | 'subscription'
  | 'account_verification'
  | 'platform';

export interface SellerNotificationItem {
  id: string;
  category: string;
  title: string;
  body: string;
  actionUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface SellerNotificationGroup {
  id: SellerNotificationGroupId;
  label: string;
  unreadCount: number;
  totalCount: number;
  items: SellerNotificationItem[];
}

export interface SellerActionAlert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  group: 'orders' | 'inventory' | 'subscription' | 'verification' | 'store';
  title: string;
  message: string;
  actionLabel: string;
  actionHref: string;
  count?: number;
}

export interface SellerDashboardData {
  cachedAt: string;
  cacheExpiresAt: string;
  fromCache: boolean;
  period: {
    key: SellerReportingPeriod;
    label: string;
    fromIso: string;
    toIso: string;
    fromDateLagos: string;
    toDateLagos: string;
  };
  permissions: {
    role: SellerTeamRole;
    canManageListings: boolean;
    canManageOrders: boolean;
    canViewAnalytics: boolean;
    canViewFinancials: boolean;
    canManageBilling: boolean;
    canManageTeam: boolean;
    canManageSettings: boolean;
  };
  businessOverview: {
    sellerProfileId: string;
    sellerName: string;
    logoUrl: string | null;
    sellerType: 'INDIVIDUAL' | 'BUSINESS';
    sellerClassification: 'INDIVIDUAL' | 'BUSINESS_NAME' | 'LLC';
    description: string;
    businessCategory: string;
    businessContactEmail: string | null;
    businessContactPhone: string | null;
    sellerState: string | null;
    sellerLga: string | null;
    businessAddress: string | null;
    authorisedRepName: string | null;
    authorisedRepContact: string | null;
    accountStatus: string;
    sellerStatus: string;
    verificationStatus: string;
    subscriptionPlan: SubscriptionPlan;
    subscriptionPlanName: string;
    subscriptionStatus: string;
    isStorePaused: boolean;
    storePauseReason: string | null;
    storeReopenAt: string | null;
    publicationCycleStart: string;
    publicationCycleEnd: string;
    publicationCycleLabel: string;
    subscriptionExpiresAt: string | null;
    gracePeriodEndsAt: string | null;
    cancelAtPeriodEnd: boolean;
    scheduledDowngradePlan: SubscriptionPlan | null;
  };
  readinessChecklist: Array<{
    id: string;
    label: string;
    done: boolean;
    detail: string;
    href: string;
  }>;
  actionAlerts: SellerActionAlert[];
  productSummary: {
    totalListings: number;
    publishedCount: number;
    draftCount: number;
    expiredCount: number;
    withdrawnCount: number;
    suspendedCount: number;
    outOfStockCount: number;
    lowStockCount: number;
    expiringSoonCount: number;
    activeListingsUsed: number;
    maxActiveListings: number;
    cyclePublicationsUsed: number;
    monthlyPublicationsLimit: number;
    publicationCycleLabel: string;
    categoriesUsed: number;
    maxCategoriesLimit: number | 'ALL';
    upgradeRecommended: boolean;
    upgradeReason: string | null;
  };
  orderSummary: {
    totalAllTimeOrders: number;
    openOrdersCount: number;
    paidNeedsProcessingCount: number;
    processingCount: number;
    dispatchedCount: number;
    deliveredCount: number;
    disputedCount: number;
    refundedCount: number;
    overdueSlaCount: number;
    dueWithin3DaysSlaCount: number;
    periodOrdersCount: number;
  };
  salesPerformance: null | {
    totalOrders: number;
    completedOrders: number;
    pendingOrders: number;
    disputedOrders: number;
    refundedOrders: number;
    grossMerchandiseSalesKobo: number;
    eligibleMerchandiseSalesKobo: number;
    directSalesKobo: number;
    referralGeneratedSalesKobo: number;
    sellerProceeds90Kobo: number;
    platformCommission10Kobo: number;
    averageOrderValueKobo: number;
    advancedAnalyticsEnabled: boolean;
    advancedReportingEnabled: boolean;
    dailySeries: Array<{
      date: string;
      grossSalesKobo: number;
      sellerProceedsKobo: number;
      ordersCount: number;
    }>;
    productBreakdown: Array<{
      listingId: string;
      title: string;
      category: string;
      ordersCount: number;
      unitsSold: number;
      grossSalesKobo: number;
      sellerProceeds90Kobo: number;
    }>;
  };
  referralPerformance: null | {
    privacyNotice: string;
    referralsSentCount: number;
    referralsDeliveredCount: number;
    referralsOpenedCount: number;
    referralOpenRatePct: number;
    referralOrdersCount: number;
    referralMerchandiseKobo: number;
    referralPurchaseConversionRatePct: number;
    conversionFormulaLabel: string;
    productBreakdown: Array<{
      listingId: string;
      title: string;
      referralsSentCount: number;
      referralsDeliveredCount: number;
      referralsOpenedCount: number;
      referralOrdersCount: number;
      referralMerchandiseKobo: number;
      conversionRatePct: number;
    }>;
  };
  financialSummary: null | {
    pendingProceedsKobo: number;
    availablePayableProceedsKobo: number;
    transferredProceedsKobo: number;
    adjustmentsAndRefundsKobo: number;
    periodGrossMerchandiseKobo: number;
    periodPlatformCommission10Kobo: number;
    periodSellerProceeds90Kobo: number;
    scoutPool2PctNote: string;
    nextSettlementScheduleLabel: string;
    settledTransfersCount: number;
  };
  notificationGroups: SellerNotificationGroup[];
  totalUnreadNotifications: number;
}

const LAGOS_OFFSET_MS = 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

function formatLagosYmd(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function lagosDayStart(ymd: string): Date {
  return new Date(`${ymd}T00:00:00.000+01:00`);
}

function lagosDayEnd(ymd: string): Date {
  return new Date(`${ymd}T23:59:59.999+01:00`);
}

function shiftLagosYmd(ymd: string, deltaDays: number): string {
  const start = lagosDayStart(ymd);
  const shifted = new Date(start.getTime() + deltaDays * DAY_MS + 12 * 60 * 60 * 1000);
  return formatLagosYmd(shifted);
}

// NS-BIZ-020 (7.11.5.2): Authoritative Africa/Lagos reporting periods (Default: last_30_days)
export function resolveLagosReportingRange(
  rawPeriod?: string | null,
  customFrom?: string | null,
  customTo?: string | null,
  now: Date = new Date()
): {
  key: SellerReportingPeriod;
  label: string;
  from: Date;
  to: Date;
  fromDateLagos: string;
  toDateLagos: string;
} {
  const todayYmd = formatLagosYmd(now);
  const allowed: SellerReportingPeriod[] = [
    'today',
    'last_7_days',
    'last_30_days',
    'this_month',
    'previous_month',
    'custom',
  ];
  const period: SellerReportingPeriod = allowed.includes(rawPeriod as SellerReportingPeriod)
    ? (rawPeriod as SellerReportingPeriod)
    : 'last_30_days';

  if (period === 'today') {
    return {
      key: 'today',
      label: 'Today (WAT)',
      from: lagosDayStart(todayYmd),
      to: lagosDayEnd(todayYmd),
      fromDateLagos: todayYmd,
      toDateLagos: todayYmd,
    };
  }

  if (period === 'last_7_days') {
    const fromYmd = shiftLagosYmd(todayYmd, -6);
    return {
      key: 'last_7_days',
      label: 'Last 7 days',
      from: lagosDayStart(fromYmd),
      to: lagosDayEnd(todayYmd),
      fromDateLagos: fromYmd,
      toDateLagos: todayYmd,
    };
  }

  if (period === 'this_month') {
    const fromYmd = `${todayYmd.slice(0, 7)}-01`;
    return {
      key: 'this_month',
      label: 'This month',
      from: lagosDayStart(fromYmd),
      to: lagosDayEnd(todayYmd),
      fromDateLagos: fromYmd,
      toDateLagos: todayYmd,
    };
  }

  if (period === 'previous_month') {
    const [yrStr, moStr] = todayYmd.split('-');
    const yr = Number(yrStr);
    const mo = Number(moStr);
    const prevYr = mo === 1 ? yr - 1 : yr;
    const prevMo = mo === 1 ? 12 : mo - 1;
    const fromYmd = `${prevYr}-${String(prevMo).padStart(2, '0')}-01`;
    const lastDayNum = new Date(Date.UTC(prevYr, prevMo, 0)).getUTCDate();
    const toYmd = `${prevYr}-${String(prevMo).padStart(2, '0')}-${String(lastDayNum).padStart(2, '0')}`;
    return {
      key: 'previous_month',
      label: 'Previous month',
      from: lagosDayStart(fromYmd),
      to: lagosDayEnd(toYmd),
      fromDateLagos: fromYmd,
      toDateLagos: toYmd,
    };
  }

  if (period === 'custom' && customFrom && customTo) {
    const ymdPattern = /^\d{4}-\d{2}-\d{2}$/;
    if (ymdPattern.test(customFrom) && ymdPattern.test(customTo)) {
      const [startYmd, endYmd] =
        customFrom <= customTo ? [customFrom, customTo] : [customTo, customFrom];
      const startDate = lagosDayStart(startYmd);
      const endDate = lagosDayEnd(endYmd);
      if (!Number.isNaN(startDate.getTime()) && !Number.isNaN(endDate.getTime())) {
        return {
          key: 'custom',
          label: `${startYmd} to ${endYmd}`,
          from: startDate,
          to: endDate,
          fromDateLagos: startYmd,
          toDateLagos: endYmd,
        };
      }
    }
  }

  const fromYmd30 = shiftLagosYmd(todayYmd, -29);
  return {
    key: 'last_30_days',
    label: 'Last 30 days',
    from: lagosDayStart(fromYmd30),
    to: lagosDayEnd(todayYmd),
    fromDateLagos: fromYmd30,
    toDateLagos: todayYmd,
  };
}

// NS-BIZ-080 (7.11.5.8): Map platform notifications into 8 purposeful operational groups
function classifyNotificationGroup(categoryRaw: string): SellerNotificationGroupId {
  const cat = categoryRaw.toUpperCase();
  if (cat.includes('ORDER') || cat.includes('FULFILMENT') || cat.includes('DELIVERY')) {
    return 'orders';
  }
  if (
    cat.includes('LISTING') ||
    cat.includes('PRODUCT') ||
    cat.includes('STOCK') ||
    cat.includes('INVENTORY')
  ) {
    return 'products_inventory';
  }
  if (
    cat.includes('BUYER') ||
    cat.includes('RETURN') ||
    cat.includes('DISPUTE') ||
    cat.includes('REFUND')
  ) {
    return 'buyers_returns';
  }
  if (cat.includes('REFERRAL')) {
    return 'referrals';
  }
  if (
    cat.includes('FINANCE') ||
    cat.includes('PAYOUT') ||
    cat.includes('COMMISSION') ||
    cat.includes('WITHDRAWAL') ||
    cat.includes('WALLET')
  ) {
    return 'finance';
  }
  if (cat.includes('SUBSCRIPTION') || cat.includes('PLAN') || cat.includes('GRACE')) {
    return 'subscription';
  }
  if (
    cat.includes('VERIFICATION') ||
    cat.includes('KYC') ||
    cat.includes('SELLER_TEAM') ||
    cat.includes('ACCOUNT') ||
    cat.includes('SELLER') ||
    cat.includes('RECOVERY') ||
    cat.includes('APPEAL')
  ) {
    return 'account_verification';
  }
  return 'platform';
}

const NOTIFICATION_GROUP_LABELS: Record<SellerNotificationGroupId, string> = {
  orders: 'Orders',
  products_inventory: 'Products & Inventory',
  buyers_returns: 'Buyers & Returns',
  referrals: 'Referrals',
  finance: 'Finance',
  subscription: 'Subscription',
  account_verification: 'Account & Verification',
  platform: 'Platform',
};

const NOTIFICATION_GROUP_ORDER: SellerNotificationGroupId[] = [
  'orders',
  'products_inventory',
  'buyers_returns',
  'referrals',
  'finance',
  'subscription',
  'account_verification',
  'platform',
];

function nextMonthlySettlementLabel(now: Date = new Date()): string {
  const todayYmd = formatLagosYmd(now);
  const [yrStr, moStr, dayStr] = todayYmd.split('-');
  const yr = Number(yrStr);
  const mo = Number(moStr);
  const day = Number(dayStr);
  const targetMo = day <= 15 ? mo : mo === 12 ? 1 : mo + 1;
  const targetYr = day <= 15 ? yr : mo === 12 ? yr + 1 : yr;
  const target = new Date(Date.UTC(targetYr, targetMo - 1, 15, 12, 0, 0));
  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Lagos',
  }).format(target);
}

// NS-BIZ-001..110: Central Seller Dashboard Data Aggregator with 5-minute TTL cache & RBAC filtering
export async function getSellerDashboardForActor(
  actorUserId: string,
  options?: {
    period?: string | null;
    from?: string | null;
    to?: string | null;
    forceRefresh?: boolean;
  }
): Promise<SellerDashboardData> {
  const db = requireDb();
  await ensureCommerceTables((q) => db.execute(q));

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);
  if (!ctx.seller) {
    throw new AuthorizationError('Seller capabilities are not activated.', 403, 'NOT_A_SELLER');
  }
  if (ctx.seller.sellerStatus === 'CLOSED') {
    throw new AuthorizationError('Seller profile is closed.', 409, 'SELLER_CLOSED');
  }

  const now = new Date();
  const range = resolveLagosReportingRange(options?.period, options?.from, options?.to, now);
  const sellerId = ctx.seller.sellerProfileId;
  const role = ctx.seller.role;
  const perms = ctx.seller.permissions;
  const canManageListings = Boolean(perms.canManageListings || role === 'BUSINESS_OWNER');
  const canManageOrders = Boolean(perms.canManageOrders || role === 'BUSINESS_OWNER');
  const canViewAnalytics = Boolean(
    perms.canViewAnalytics || role === 'BUSINESS_OWNER' || role === 'BUSINESS_ADMIN'
  );
  const canViewFinancials = hasSellerFinancialAccess(ctx.seller);
  const canManageBilling = Boolean(perms.canManageBilling || role === 'BUSINESS_OWNER');
  const canManageTeam = Boolean(perms.canManageTeam || role === 'BUSINESS_OWNER');
  const canManageSettings = role === 'BUSINESS_OWNER' || role === 'BUSINESS_ADMIN';

  const cacheMap = getSellerDashboardCacheMap();
  const cacheKey = `${sellerId}:${actorUserId}:${range.key}:${range.fromDateLagos}:${range.toDateLagos}:${
    canManageListings ? 1 : 0
  }${canManageOrders ? 1 : 0}${canViewAnalytics ? 1 : 0}${canViewFinancials ? 1 : 0}`;

  if (!options?.forceRefresh) {
    const cached = cacheMap.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      const payload = cached.payload as SellerDashboardData;
      return { ...payload, fromCache: true };
    }
  }

  const [sellerRow] = await db
    .select()
    .from(sellerProfiles)
    .where(eq(sellerProfiles.id, sellerId))
    .limit(1);
  if (!sellerRow) {
    throw new AuthorizationError('Seller profile not found.', 404, 'SELLER_NOT_FOUND');
  }

  const ownerUserId = sellerRow.ownerUserId;
  const sellerPlan = sellerRow.subscriptionPlan as SubscriptionPlan;
  const subStatus = normalizeSubscriptionStatus(sellerRow.subscriptionStatus);
  const sellerStatus = normalizeSellerStatus(sellerRow.sellerStatus);
  const verifStatus = normalizeVerificationStatus(ctx.seller.sellerVerificationStatus);
  const entitlements = getEffectivePlanEntitlements(sellerPlan, subStatus);
  const planSpec = SELLER_PLANS[planEnumToId(sellerPlan)];

  const cycleWindow = getSellerPublicationCycleWindow(
    {
      subscriptionPlan: sellerPlan,
      subscriptionStartedAt: sellerRow.subscriptionStartedAt,
      subscriptionExpiresAt: sellerRow.subscriptionExpiresAt,
      createdAt: sellerRow.createdAt,
    },
    now
  );

  const [listingRows, pubEventRows, orderRows, verifRows, notificationRows, subTxRows] =
    await Promise.all([
      db
        .select()
        .from(productListings)
        .where(eq(productListings.sellerProfileId, sellerId))
        .orderBy(desc(productListings.createdAt)),
      db
        .select()
        .from(listingPublicationEvents)
        .where(eq(listingPublicationEvents.sellerProfileId, sellerId)),
      db
        .select()
        .from(marketplaceOrders)
        .where(eq(marketplaceOrders.sellerScoutId, ownerUserId))
        .orderBy(desc(marketplaceOrders.createdAt)),
      db
        .select()
        .from(verificationRecords)
        .where(eq(verificationRecords.userId, ownerUserId)),
      db
        .select()
        .from(notifications)
        .where(eq(notifications.userId, actorUserId))
        .orderBy(desc(notifications.createdAt)),
      db
        .select()
        .from(sellerSubscriptionTransactions)
        .where(eq(sellerSubscriptionTransactions.sellerProfileId, sellerId)),
    ]);

  const listingIds = listingRows.map((l) => l.id);
  const referralRows =
    listingIds.length > 0
      ? await db
          .select()
          .from(productReferralEvents)
          .where(inArray(productReferralEvents.productListingId, listingIds))
      : [];

  // 1. Readiness checklist
  const payoutBankRec = verifRows.find((v) => v.category === 'PAYOUT_BANK');
  const payoutBankVerified =
    normalizeVerificationStatus(payoutBankRec?.status) === 'VERIFIED';
  const hasLogo = Boolean(sellerRow.logoUrl);
  const hasPublishedProduct = listingRows.some((l) => l.status === 'PUBLISHED');

  const readinessChecklist = [
    {
      id: 'kyc',
      label: 'Seller Verification Approved',
      done: verifStatus === 'VERIFIED',
      detail:
        verifStatus === 'VERIFIED'
          ? 'Identity / CAC verification approved.'
          : `Current verification status: ${verifStatus}`,
      href: '/settings?tab=verification',
    },
    {
      id: 'payout_bank',
      label: 'Payout Bank Verification',
      done: payoutBankVerified,
      detail: payoutBankVerified
        ? 'Settlement account verified.'
        : 'Add and verify your Nigerian bank account for settlements.',
      href: '/settings?tab=verification',
    },
    {
      id: 'profile',
      label: 'Business Logo & Description',
      done: hasLogo && Boolean(sellerRow.description?.trim()),
      detail:
        hasLogo && sellerRow.description?.trim()
          ? 'Storefront branding is complete.'
          : 'Upload your store logo and business description.',
      href: '/seller/hub',
    },
    {
      id: 'listing',
      label: 'First Published Listing',
      done: hasPublishedProduct,
      detail: hasPublishedProduct
        ? 'At least one active product is live on the Marketplace.'
        : 'Publish an approved product listing to start receiving orders.',
      href: '/seller/listings/new',
    },
  ];

  // 2. Inventory & Publication Cycle Summary (always reflects current state per 7.11.5.2)
  const publishedListings = listingRows.filter((l) => l.status === 'PUBLISHED');
  const draftCount = listingRows.filter((l) => l.status === 'DRAFT').length;
  const expiredCount = listingRows.filter((l) => l.status === 'EXPIRED').length;
  const withdrawnCount = listingRows.filter((l) => l.status === 'WITHDRAWN').length;
  const suspendedCount = listingRows.filter((l) => l.status === 'SUSPENDED').length;
  const outOfStockCount = publishedListings.filter((l) => Number(l.stock) <= 0).length;
  const lowStockCount = publishedListings.filter(
    (l) => Number(l.stock) > 0 && Number(l.stock) <= 3
  ).length;
  const expiringSoonCount = publishedListings.filter(
    (l) => Number(l.daysRemaining) >= 0 && Number(l.daysRemaining) <= 3
  ).length;

  const cycleStartMs = cycleWindow.cycleStart.getTime();
  const cycleEndMs = cycleWindow.cycleEnd.getTime();
  const cyclePublicationsUsed = pubEventRows.filter((e) => {
    const ts = e.createdAt.getTime();
    return ts >= cycleStartMs && ts < cycleEndMs;
  }).length;
  const distinctActiveCategories = new Set(publishedListings.map((l) => l.category)).size;

  const atListingCap = publishedListings.length >= entitlements.maxActiveListings;
  const atPubCap = cyclePublicationsUsed >= entitlements.monthlyPublications;
  const upgradeRecommended = (atListingCap || atPubCap) && sellerPlan !== 'SPRAWL';
  const upgradeReason = atListingCap
    ? `You are using ${publishedListings.length} of ${entitlements.maxActiveListings} active listing slots on ${planSpec.name}.`
    : atPubCap
      ? `You have used ${cyclePublicationsUsed} of ${entitlements.monthlyPublications} cycle publications on ${planSpec.name}.`
      : null;

  // 3. Orders & Fulfilment SLA Summary (current state + period slice)
  const nowMs = now.getTime();
  const threeDaysMs = 3 * DAY_MS;
  const openOrders = orderRows.filter(
    (o) => o.fulfilmentStatus !== 'Delivered' && o.fulfilmentStatus !== 'Refunded'
  );
  const paidNeedsProcessingCount = orderRows.filter((o) => o.fulfilmentStatus === 'Paid').length;
  const processingCount = orderRows.filter((o) => o.fulfilmentStatus === 'Processing').length;
  const dispatchedCount = orderRows.filter((o) => o.fulfilmentStatus === 'Dispatched').length;
  const deliveredCount = orderRows.filter((o) => o.fulfilmentStatus === 'Delivered').length;
  const disputedCount = orderRows.filter((o) => o.fulfilmentStatus === 'Disputed').length;
  const refundedCount = orderRows.filter((o) => o.fulfilmentStatus === 'Refunded').length;

  const overdueSlaCount = openOrders.filter(
    (o) => o.fulfilmentDeadline.getTime() < nowMs
  ).length;
  const dueWithin3DaysSlaCount = openOrders.filter((o) => {
    const diff = o.fulfilmentDeadline.getTime() - nowMs;
    return diff >= 0 && diff <= threeDaysMs;
  }).length;

  const rangeFromMs = range.from.getTime();
  const rangeToMs = range.to.getTime();
  const periodOrders = orderRows.filter((o) => {
    const ts = o.createdAt.getTime();
    return ts >= rangeFromMs && ts <= rangeToMs;
  });

  // 4. Operational Action Alerts (always current regardless of selected period, role-aware)
  const actionAlerts: SellerActionAlert[] = [];
  if (verifStatus !== 'VERIFIED') {
    actionAlerts.push({
      id: 'alert-verification',
      severity: verifStatus === 'REJECTED' || verifStatus === 'ACTION_REQUIRED' ? 'critical' : 'warning',
      group: 'verification',
      title: `Seller Verification: ${verifStatus}`,
      message:
        verifStatus === 'REJECTED' || verifStatus === 'ACTION_REQUIRED'
          ? 'Review verification feedback and resubmit documents to unlock public publishing.'
          : 'Public publishing unlocks once Seller verification reaches VERIFIED.',
      actionLabel: 'Review Verification',
      actionHref: '/settings?tab=verification',
    });
  }
  if (sellerRow.isStorePaused) {
    actionAlerts.push({
      id: 'alert-store-paused',
      severity: 'warning',
      group: 'store',
      title: 'Storefront Temporarily Paused',
      message:
        sellerRow.storePauseReason ||
        'Your storefront listings remain inspectable while checkout is disabled.',
      actionLabel: 'Manage Store Status',
      actionHref: '/seller/hub?tab=settings',
    });
  }
  if (subStatus === 'GRACE_PERIOD') {
    actionAlerts.push({
      id: 'alert-sub-grace',
      severity: 'critical',
      group: 'subscription',
      title: '7-Day Renewal Grace Period Active',
      message: sellerRow.gracePeriodEndsAt
        ? `Renew before ${sellerRow.gracePeriodEndsAt.toISOString().slice(0, 10)} to retain ${planSpec.name} listing capacity.`
        : 'Renew your subscription before grace period expiry to avoid excess listing suspension.',
      actionLabel: 'Renew Plan',
      actionHref: '/seller/hub?tab=plans',
    });
  }
  if (canManageOrders && overdueSlaCount > 0) {
    actionAlerts.push({
      id: 'alert-overdue-sla',
      severity: 'critical',
      group: 'orders',
      title: `${overdueSlaCount} Order${overdueSlaCount === 1 ? '' : 's'} Exceeded 10-Day SLA`,
      message: 'Immediate dispatch or buyer resolution required to avoid SLA enforcement.',
      actionLabel: 'Open Order Fulfilment',
      actionHref: '/seller/orders',
      count: overdueSlaCount,
    });
  }
  if (canManageOrders && paidNeedsProcessingCount + dueWithin3DaysSlaCount > 0) {
    actionAlerts.push({
      id: 'alert-orders-attention',
      severity: 'warning',
      group: 'orders',
      title: `${paidNeedsProcessingCount} Paid & ${dueWithin3DaysSlaCount} Due Soon`,
      message: 'Review paid orders awaiting processing and upcoming 10-day fulfilment deadlines.',
      actionLabel: 'Fulfil Orders',
      actionHref: '/seller/orders',
      count: paidNeedsProcessingCount + dueWithin3DaysSlaCount,
    });
  }
  if (canManageOrders && disputedCount > 0) {
    actionAlerts.push({
      id: 'alert-disputes',
      severity: 'critical',
      group: 'orders',
      title: `${disputedCount} Active Order Dispute${disputedCount === 1 ? '' : 's'}`,
      message: 'Disputed orders remain on hold pending review and resolution.',
      actionLabel: 'Review Disputes',
      actionHref: '/seller/orders',
      count: disputedCount,
    });
  }
  if (canManageListings && outOfStockCount > 0) {
    actionAlerts.push({
      id: 'alert-out-of-stock',
      severity: 'warning',
      group: 'inventory',
      title: `${outOfStockCount} Published Product${outOfStockCount === 1 ? '' : 's'} Out of Stock`,
      message: 'Restock published items or withdraw listings unavailable for fulfilment.',
      actionLabel: 'Update Stock',
      actionHref: '/seller/listings',
      count: outOfStockCount,
    });
  }
  if (canManageListings && (lowStockCount > 0 || expiringSoonCount > 0)) {
    actionAlerts.push({
      id: 'alert-low-stock-expiring',
      severity: 'info',
      group: 'inventory',
      title: `${lowStockCount} Low Stock · ${expiringSoonCount} Expiring Within 3 Days`,
      message: 'Listings expire 10 days after publication unless republished inside your billing cycle.',
      actionLabel: 'Manage Listings',
      actionHref: '/seller/listings',
    });
  }

  // 5. Sales & Referral Performance Analytics (role-gated by canViewAnalytics)
  const listingById = new Map(listingRows.map((l) => [l.id, l]));

  let salesPerformance: SellerDashboardData['salesPerformance'] = null;
  let referralPerformance: SellerDashboardData['referralPerformance'] = null;

  if (canViewAnalytics) {
    let grossMerchandiseSalesKobo = 0;
    let eligibleMerchandiseSalesKobo = 0;
    let directSalesKobo = 0;
    let referralGeneratedSalesKobo = 0;
    let sellerProceeds90Kobo = 0;
    let platformCommission10Kobo = 0;
    let completedOrders = 0;
    let pendingOrders = 0;
    let disputedOrdersPeriod = 0;
    let refundedOrdersPeriod = 0;

    const dailyMap = new Map<
      string,
      { date: string; grossSalesKobo: number; sellerProceedsKobo: number; ordersCount: number }
    >();
    const productSalesMap = new Map<
      string,
      {
        listingId: string;
        title: string;
        category: string;
        ordersCount: number;
        unitsSold: number;
        grossSalesKobo: number;
        sellerProceeds90Kobo: number;
      }
    >();

    for (const o of periodOrders) {
      const merchKobo = Number(o.eligibleMerchandiseKobo);
      const sellerShare = Number(
        o.commissionSnapshot?.sellerProceedsKobo ?? Math.round(merchKobo * 0.9)
      );
      const platformFee = Number(
        o.commissionSnapshot?.marketplaceCommissionKobo ?? merchKobo - sellerShare
      );

      grossMerchandiseSalesKobo += merchKobo;

      if (o.fulfilmentStatus === 'Delivered') completedOrders += 1;
      else if (o.fulfilmentStatus === 'Disputed') disputedOrdersPeriod += 1;
      else if (o.fulfilmentStatus === 'Refunded') refundedOrdersPeriod += 1;
      else pendingOrders += 1;

      if (o.fulfilmentStatus !== 'Refunded') {
        eligibleMerchandiseSalesKobo += merchKobo;
        sellerProceeds90Kobo += sellerShare;
        platformCommission10Kobo += platformFee;

        if (o.attributionType === 'referral_card') {
          referralGeneratedSalesKobo += merchKobo;
        } else {
          directSalesKobo += merchKobo;
        }

        const lagosDate = formatLagosYmd(o.createdAt);
        const dayBucket = dailyMap.get(lagosDate) ?? {
          date: lagosDate,
          grossSalesKobo: 0,
          sellerProceedsKobo: 0,
          ordersCount: 0,
        };
        dayBucket.grossSalesKobo += merchKobo;
        dayBucket.sellerProceedsKobo += sellerShare;
        dayBucket.ordersCount += 1;
        dailyMap.set(lagosDate, dayBucket);

        const listInfo = listingById.get(o.productListingId);
        const prodBucket = productSalesMap.get(o.productListingId) ?? {
          listingId: o.productListingId,
          title: listInfo?.title || o.productTitle,
          category: listInfo?.category || 'General',
          ordersCount: 0,
          unitsSold: 0,
          grossSalesKobo: 0,
          sellerProceeds90Kobo: 0,
        };
        prodBucket.ordersCount += 1;
        prodBucket.unitsSold += Number(o.quantity);
        prodBucket.grossSalesKobo += merchKobo;
        prodBucket.sellerProceeds90Kobo += sellerShare;
        productSalesMap.set(o.productListingId, prodBucket);
      }
    }

    const nonRefundedCount = Math.max(0, periodOrders.length - refundedOrdersPeriod);
    const averageOrderValueKobo =
      nonRefundedCount > 0 ? Math.round(eligibleMerchandiseSalesKobo / nonRefundedCount) : 0;

    const dailySeries = entitlements.advancedAnalytics
      ? Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date))
      : [];

    const productBreakdown = Array.from(productSalesMap.values()).sort(
      (a, b) => b.grossSalesKobo - a.grossSalesKobo
    );

    salesPerformance = {
      totalOrders: periodOrders.length,
      completedOrders,
      pendingOrders,
      disputedOrders: disputedOrdersPeriod,
      refundedOrders: refundedOrdersPeriod,
      grossMerchandiseSalesKobo,
      eligibleMerchandiseSalesKobo,
      directSalesKobo,
      referralGeneratedSalesKobo,
      sellerProceeds90Kobo,
      platformCommission10Kobo,
      averageOrderValueKobo,
      advancedAnalyticsEnabled: entitlements.advancedAnalytics,
      advancedReportingEnabled: planSpec.advancedReporting,
      dailySeries,
      productBreakdown,
    };

    // Privacy-safe aggregate Referral Performance (7.11.5.4)
    const periodReferrals = referralRows.filter((r) => {
      const ts = r.createdAt.getTime();
      return ts >= rangeFromMs && ts <= rangeToMs;
    });
    const periodRefOrders = periodOrders.filter(
      (o) => o.attributionType === 'referral_card' && o.fulfilmentStatus !== 'Refunded'
    );

    const referralsSentCount = periodReferrals.length;
    const referralsDeliveredCount = periodReferrals.filter((r) => Boolean(r.deliveredAt) || true).length;
    const referralsOpenedCount = periodReferrals.filter((r) => Boolean(r.openedAt)).length;
    const referralOpenRatePct =
      referralsDeliveredCount > 0
        ? Math.round((referralsOpenedCount / referralsDeliveredCount) * 1000) / 10
        : 0;
    const referralOrdersCount = periodRefOrders.length;
    const referralMerchandiseKobo = periodRefOrders.reduce(
      (sum, o) => sum + Number(o.eligibleMerchandiseKobo),
      0
    );
    const referralPurchaseConversionRatePct =
      referralsDeliveredCount > 0
        ? Math.round((referralOrdersCount / referralsDeliveredCount) * 1000) / 10
        : 0;

    const refByProductMap = new Map<
      string,
      {
        listingId: string;
        title: string;
        referralsSentCount: number;
        referralsDeliveredCount: number;
        referralsOpenedCount: number;
        referralOrdersCount: number;
        referralMerchandiseKobo: number;
        conversionRatePct: number;
      }
    >();

    for (const r of periodReferrals) {
      const lst = listingById.get(r.productListingId);
      const b = refByProductMap.get(r.productListingId) ?? {
        listingId: r.productListingId,
        title: lst?.title || r.productListingId,
        referralsSentCount: 0,
        referralsDeliveredCount: 0,
        referralsOpenedCount: 0,
        referralOrdersCount: 0,
        referralMerchandiseKobo: 0,
        conversionRatePct: 0,
      };
      b.referralsSentCount += 1;
      b.referralsDeliveredCount += 1;
      if (r.openedAt) b.referralsOpenedCount += 1;
      refByProductMap.set(r.productListingId, b);
    }

    for (const o of periodRefOrders) {
      const lst = listingById.get(o.productListingId);
      const b = refByProductMap.get(o.productListingId) ?? {
        listingId: o.productListingId,
        title: lst?.title || o.productTitle,
        referralsSentCount: 0,
        referralsDeliveredCount: 0,
        referralsOpenedCount: 0,
        referralOrdersCount: 0,
        referralMerchandiseKobo: 0,
        conversionRatePct: 0,
      };
      b.referralOrdersCount += 1;
      b.referralMerchandiseKobo += Number(o.eligibleMerchandiseKobo);
      refByProductMap.set(o.productListingId, b);
    }

    const refProductBreakdown = Array.from(refByProductMap.values())
      .map((item) => ({
        ...item,
        conversionRatePct:
          item.referralsDeliveredCount > 0
            ? Math.round((item.referralOrdersCount / item.referralsDeliveredCount) * 1000) / 10
            : 0,
      }))
      .sort((a, b) => b.referralsSentCount - a.referralsSentCount);

    referralPerformance = {
      privacyNotice:
        'Aggregate product-level metrics only. Scout personal contact lists, recipient identities, and referral chains remain strictly private.',
      referralsSentCount,
      referralsDeliveredCount,
      referralsOpenedCount,
      referralOpenRatePct,
      referralOrdersCount,
      referralMerchandiseKobo,
      referralPurchaseConversionRatePct,
      conversionFormulaLabel: `${referralOrdersCount} referral purchase${
        referralOrdersCount === 1 ? '' : 's'
      } ÷ ${referralsDeliveredCount} delivered referral card${
        referralsDeliveredCount === 1 ? '' : 's'
      } × 100`,
      productBreakdown: refProductBreakdown,
    };
  }

  // 6. Seller Financial Summary (strictly role-gated by canViewFinancials per 7.11.5.9)
  let financialSummary: SellerDashboardData['financialSummary'] = null;
  if (canViewFinancials) {
    let pendingProceedsKobo = 0;
    let availablePayableProceedsKobo = 0;
    const transferredProceedsKobo = 0; // Zero simulated settlement prior to verified settlement records
    let adjustmentsAndRefundsKobo = 0;

    for (const o of orderRows) {
      const merchKobo = Number(o.eligibleMerchandiseKobo);
      const sellerShare = Number(
        o.commissionSnapshot?.sellerProceedsKobo ?? Math.round(merchKobo * 0.9)
      );
      if (o.fulfilmentStatus === 'Delivered') {
        availablePayableProceedsKobo += sellerShare;
      } else if (o.fulfilmentStatus === 'Refunded') {
        adjustmentsAndRefundsKobo += sellerShare;
      } else {
        pendingProceedsKobo += sellerShare;
      }
    }

    let periodGrossMerchandiseKobo = 0;
    let periodPlatformCommission10Kobo = 0;
    let periodSellerProceeds90Kobo = 0;
    for (const o of periodOrders) {
      if (o.fulfilmentStatus === 'Refunded') continue;
      const merchKobo = Number(o.eligibleMerchandiseKobo);
      const sellerShare = Number(
        o.commissionSnapshot?.sellerProceedsKobo ?? Math.round(merchKobo * 0.9)
      );
      const platformFee = Number(
        o.commissionSnapshot?.marketplaceCommissionKobo ?? merchKobo - sellerShare
      );
      periodGrossMerchandiseKobo += merchKobo;
      periodSellerProceeds90Kobo += sellerShare;
      periodPlatformCommission10Kobo += platformFee;
    }

    financialSummary = {
      pendingProceedsKobo,
      availablePayableProceedsKobo,
      transferredProceedsKobo,
      adjustmentsAndRefundsKobo,
      periodGrossMerchandiseKobo,
      periodPlatformCommission10Kobo,
      periodSellerProceeds90Kobo,
      scoutPool2PctNote:
        'Your Seller proceeds remain 90% of eligible merchandise revenue. Scout referral commissions (2% pool across up to 13 generations) are funded out of Nairascout’s 10% platform commission—never deducted from your 90%.',
      nextSettlementScheduleLabel: nextMonthlySettlementLabel(now),
      settledTransfersCount: subTxRows.filter((t) => t.operation === 'SETTLEMENT_PAID').length,
    };
  }

  // 7. Grouped Seller Notifications across 8 operational categories (7.11.5.8)
  const groupedBuckets = new Map<SellerNotificationGroupId, SellerNotificationItem[]>();
  for (const id of NOTIFICATION_GROUP_ORDER) {
    groupedBuckets.set(id, []);
  }
  for (const n of notificationRows) {
    const groupId = classifyNotificationGroup(n.category);
    if (groupId === 'finance' && !canViewFinancials) continue;
    if (groupId === 'orders' && !canManageOrders && !canViewAnalytics) continue;
    if (groupId === 'subscription' && !canManageBilling && !canManageSettings) continue;

    groupedBuckets.get(groupId)!.push({
      id: n.id,
      category: n.category,
      title: n.title,
      body: n.body,
      actionUrl: n.actionUrl ?? null,
      isRead: n.isRead,
      createdAt: n.createdAt.toISOString(),
    });
  }

  const notificationGroups: SellerNotificationGroup[] = NOTIFICATION_GROUP_ORDER.map((id) => {
    const items = groupedBuckets.get(id) ?? [];
    return {
      id,
      label: NOTIFICATION_GROUP_LABELS[id],
      unreadCount: items.filter((i) => !i.isRead).length,
      totalCount: items.length,
      items: items.slice(0, 12),
    };
  });

  const totalUnreadNotifications = notificationGroups.reduce((s, g) => s + g.unreadCount, 0);

  const cachedAt = now.toISOString();
  const cacheExpiresAt = new Date(now.getTime() + SELLER_DASHBOARD_CACHE_TTL_MS).toISOString();

  const payload: SellerDashboardData = {
    cachedAt,
    cacheExpiresAt,
    fromCache: false,
    period: {
      key: range.key,
      label: range.label,
      fromIso: range.from.toISOString(),
      toIso: range.to.toISOString(),
      fromDateLagos: range.fromDateLagos,
      toDateLagos: range.toDateLagos,
    },
    permissions: {
      role,
      canManageListings,
      canManageOrders,
      canViewAnalytics,
      canViewFinancials,
      canManageBilling,
      canManageTeam,
      canManageSettings,
    },
    businessOverview: {
      sellerProfileId: sellerRow.id,
      sellerName: sellerRow.sellerName,
      logoUrl: sellerRow.logoUrl ?? null,
      sellerType: sellerRow.sellerType === 'BUSINESS' ? 'BUSINESS' : 'INDIVIDUAL',
      sellerClassification:
        (sellerRow.sellerClassification as 'INDIVIDUAL' | 'BUSINESS_NAME' | 'LLC') ||
        'INDIVIDUAL',
      description: sellerRow.description ?? '',
      businessCategory: sellerRow.businessCategory ?? 'General Merchandise',
      businessContactEmail: sellerRow.businessContactEmail ?? null,
      businessContactPhone: sellerRow.businessContactPhone ?? null,
      sellerState: sellerRow.sellerState ?? null,
      sellerLga: sellerRow.sellerLga ?? null,
      businessAddress: sellerRow.businessAddress ?? null,
      authorisedRepName: sellerRow.authorisedRepName ?? null,
      authorisedRepContact: sellerRow.authorisedRepContact ?? null,
      accountStatus: ctx.accountStatus,
      sellerStatus,
      verificationStatus: verifStatus,
      subscriptionPlan: sellerPlan,
      subscriptionPlanName: planSpec.name,
      subscriptionStatus: subStatus,
      isStorePaused: Boolean(sellerRow.isStorePaused),
      storePauseReason: sellerRow.storePauseReason ?? null,
      storeReopenAt: sellerRow.storeReopenAt?.toISOString() ?? null,
      publicationCycleStart: cycleWindow.cycleStart.toISOString(),
      publicationCycleEnd: cycleWindow.cycleEnd.toISOString(),
      publicationCycleLabel: cycleWindow.label,
      subscriptionExpiresAt: sellerRow.subscriptionExpiresAt?.toISOString() ?? null,
      gracePeriodEndsAt: sellerRow.gracePeriodEndsAt?.toISOString() ?? null,
      cancelAtPeriodEnd: Boolean(sellerRow.cancelAtPeriodEnd),
      scheduledDowngradePlan:
        (sellerRow.scheduledDowngradePlan as SubscriptionPlan | null) ?? null,
    },
    readinessChecklist,
    actionAlerts,
    productSummary: {
      totalListings: listingRows.length,
      publishedCount: publishedListings.length,
      draftCount,
      expiredCount,
      withdrawnCount,
      suspendedCount,
      outOfStockCount,
      lowStockCount,
      expiringSoonCount,
      activeListingsUsed: publishedListings.length,
      maxActiveListings: entitlements.maxActiveListings,
      cyclePublicationsUsed,
      monthlyPublicationsLimit: entitlements.monthlyPublications,
      publicationCycleLabel: cycleWindow.label,
      categoriesUsed: distinctActiveCategories,
      maxCategoriesLimit: entitlements.maxCategories,
      upgradeRecommended,
      upgradeReason,
    },
    orderSummary: {
      totalAllTimeOrders: orderRows.length,
      openOrdersCount: openOrders.length,
      paidNeedsProcessingCount,
      processingCount,
      dispatchedCount,
      deliveredCount,
      disputedCount,
      refundedCount,
      overdueSlaCount,
      dueWithin3DaysSlaCount,
      periodOrdersCount: periodOrders.length,
    },
    salesPerformance,
    referralPerformance,
    financialSummary,
    notificationGroups,
    totalUnreadNotifications,
  };

  cacheMap.set(cacheKey, {
    expiresAt: Date.now() + SELLER_DASHBOARD_CACHE_TTL_MS,
    payload,
  });

  // Avoid unused import warning for LAGOS_OFFSET_MS while keeping exact UTC+1 offset constant documented
  void LAGOS_OFFSET_MS;

  return payload;
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

// NS-BIZ-070 (7.11.5.6): Growth Plus summary CSV export with formula-injection neutralization
export function generateSellerDashboardCsv(data: SellerDashboardData): string {
  const lines: string[] = [];
  const pushRow = (cols: Array<string | number | null | undefined>) => {
    lines.push(cols.map(escapeCsvCell).join(','));
  };

  pushRow(['Nairascout Seller Dashboard Summary Export']);
  pushRow(['Storefront', data.businessOverview.sellerName]);
  pushRow(['Plan', `${data.businessOverview.subscriptionPlanName} (${data.businessOverview.subscriptionStatus})`]);
  pushRow(['Reporting Period', `${data.period.label} (${data.period.fromDateLagos} to ${data.period.toDateLagos} Africa/Lagos)`]);
  pushRow(['Generated At', data.cachedAt]);
  pushRow([]);

  if (data.salesPerformance) {
    pushRow(['Sales Performance Summary']);
    pushRow(['Metric', 'Value']);
    pushRow(['Total Period Orders', data.salesPerformance.totalOrders]);
    pushRow(['Delivered Orders', data.salesPerformance.completedOrders]);
    pushRow(['Pending Orders', data.salesPerformance.pendingOrders]);
    pushRow(['Disputed Orders', data.salesPerformance.disputedOrders]);
    pushRow(['Refunded Orders', data.salesPerformance.refundedOrders]);
    pushRow(['Gross Merchandise Sales (NGN)', (data.salesPerformance.grossMerchandiseSalesKobo / 100).toFixed(2)]);
    pushRow(['Eligible Merchandise Sales (NGN)', (data.salesPerformance.eligibleMerchandiseSalesKobo / 100).toFixed(2)]);
    pushRow(['Direct Marketplace Sales (NGN)', (data.salesPerformance.directSalesKobo / 100).toFixed(2)]);
    pushRow(['Referral-Generated Sales (NGN)', (data.salesPerformance.referralGeneratedSalesKobo / 100).toFixed(2)]);
    pushRow(['Nairascout 10% Commission (NGN)', (data.salesPerformance.platformCommission10Kobo / 100).toFixed(2)]);
    pushRow(['Seller 90% Proceeds (NGN)', (data.salesPerformance.sellerProceeds90Kobo / 100).toFixed(2)]);
    pushRow([]);
  }

  if (data.financialSummary) {
    pushRow(['Financial Summary (All Balances in NGN)']);
    pushRow(['Category', 'Amount (NGN)']);
    pushRow(['Pending Seller Proceeds', (data.financialSummary.pendingProceedsKobo / 100).toFixed(2)]);
    pushRow(['Available / Payable Seller Proceeds', (data.financialSummary.availablePayableProceedsKobo / 100).toFixed(2)]);
    pushRow(['Transferred Proceeds', (data.financialSummary.transferredProceedsKobo / 100).toFixed(2)]);
    pushRow(['Adjustments & Refunds', (data.financialSummary.adjustmentsAndRefundsKobo / 100).toFixed(2)]);
    pushRow([]);
  }

  if (data.salesPerformance && data.salesPerformance.productBreakdown.length > 0) {
    pushRow(['Product Sales Breakdown']);
    pushRow(['Listing ID', 'Product Title', 'Category', 'Orders', 'Units Sold', 'Eligible Sales (NGN)', 'Seller 90% Proceeds (NGN)']);
    for (const p of data.salesPerformance.productBreakdown) {
      pushRow([
        p.listingId,
        p.title,
        p.category,
        p.ordersCount,
        p.unitsSold,
        (p.grossSalesKobo / 100).toFixed(2),
        (p.sellerProceeds90Kobo / 100).toFixed(2),
      ]);
    }
  }

  return lines.join('\r\n');
}
