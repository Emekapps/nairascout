import type { SellerTeamRole, SubscriptionPlan } from '@/lib/auth/rbac';

// NS-SEL-001..158: Blueprint Part C & PRD Module 6 Seller Plans, Verification & Commercial Entitlements
export type SellerPlanId = 'starter' | 'traction' | 'growth' | 'sprawl';
export type SellerClassification = 'INDIVIDUAL' | 'BUSINESS_NAME' | 'LLC';
export type VerificationDocumentType =
  | 'NIN'
  | 'VOTERS_CARD'
  | 'INTERNATIONAL_PASSPORT'
  | 'DRIVERS_LICENCE'
  | 'CAC_BN'
  | 'CAC_INCORPORATION'
  | 'CAC_BUSINESS_NAME_CERT'
  | 'CAC_INCORPORATION_CERT'
  | 'CAC_STATUS_REPORT'
  | 'AUTHORISED_REP_ID'
  | 'UTILITY_BILL'
  | 'PAYOUT_BANK';

export interface SellerPlanSpec {
  id: SellerPlanId;
  enumPlan: SubscriptionPlan;
  name: string;
  tagline: string;
  monthlyPriceKobo: number;
  maxActiveListings: number;
  monthlyPublications: number;
  maxCategories: number | 'All';
  listingDurationDays: number;
  maxImagesPerListing: number;
  videoQuota: string;
  videoProcessing: string;
  analyticsLevel: 'Basic' | 'Advanced';
  orderManagement: 'Basic' | 'Advanced';
  inventoryManagement: 'Basic' | 'Advanced';
  promotionalPlacements: boolean;
  sellerTeamAccounts: boolean;
  maxTeamSeats: number;
  advancedReporting: boolean;
}

export const SUBSCRIPTION_CYCLE_DAYS = 30;
export const SUBSCRIPTION_GRACE_PERIOD_DAYS = 7;
export const LISTING_DURATION_DAYS = 10;
export const MAX_VERIFICATION_RESUBMISSIONS = 3;
export const VERIFICATION_APPEAL_WINDOW_DAYS = 14;

export const VERIFICATION_SLA_TARGETS = {
  initialReviewBusinessDays: 2,
  followUpReviewBusinessDays: 2,
  escalatedReviewBusinessDays: 5,
  maxResubmissionsPerApplication: MAX_VERIFICATION_RESUBMISSIONS,
  appealWindowDays: VERIFICATION_APPEAL_WINDOW_DAYS,
} as const;

export const VERIFICATION_SLA_BY_CLASSIFICATION: Record<
  SellerClassification,
  { label: string; minBusinessDays: number; maxBusinessDays: number; escalatedExtraDays: number }
> = {
  INDIVIDUAL: {
    label: '1–2 business days',
    minBusinessDays: 1,
    maxBusinessDays: 2,
    escalatedExtraDays: 5,
  },
  BUSINESS_NAME: {
    label: '2–3 business days',
    minBusinessDays: 2,
    maxBusinessDays: 3,
    escalatedExtraDays: 5,
  },
  LLC: {
    label: '3–5 business days',
    minBusinessDays: 3,
    maxBusinessDays: 5,
    escalatedExtraDays: 5,
  },
};

export interface SellerClassificationDocRequirement {
  label: string;
  title: string;
  summary: string;
  minimumRequiredDocs: string;
  acceptedDocTypes: Array<{ value: VerificationDocumentType; label: string }>;
  allowedDocuments: Array<{ code: VerificationDocumentType; label: string }>;
}

export const SELLER_CLASSIFICATION_DOC_REQUIREMENTS: Record<
  SellerClassification,
  SellerClassificationDocRequirement
> = {
  INDIVIDUAL: {
    label: 'Individual Seller',
    title: 'Individual Seller',
    summary: 'Solo Nigerian seller. Requires legal name, State/LGA, and a valid Nigerian government ID.',
    minimumRequiredDocs: '1 valid Nigerian government-issued photo ID (NIN, Passport, PVC, or Driver\'s Licence).',
    acceptedDocTypes: [
      { value: 'NIN', label: 'National Identification Number (NIN Slip / e-ID)' },
      { value: 'INTERNATIONAL_PASSPORT', label: 'Nigerian International Passport' },
      { value: 'VOTERS_CARD', label: "Permanent Voter's Card (PVC)" },
      { value: 'DRIVERS_LICENCE', label: "Nigerian Driver's Licence" },
    ],
    allowedDocuments: [
      { code: 'NIN', label: 'National Identification Number (NIN Slip / e-ID)' },
      { code: 'INTERNATIONAL_PASSPORT', label: 'Nigerian International Passport' },
      { code: 'VOTERS_CARD', label: "Permanent Voter's Card (PVC)" },
      { code: 'DRIVERS_LICENCE', label: "Nigerian Driver's Licence" },
    ],
  },
  BUSINESS_NAME: {
    label: 'Registered Business Name (Enterprise)',
    title: 'Registered Business Name (Enterprise)',
    summary: 'CAC-registered Business Name. Requires CAC BN Certificate and proprietor ID.',
    minimumRequiredDocs: 'CAC Business Name (BN) Certificate + proprietor government ID.',
    acceptedDocTypes: [
      { value: 'CAC_BN', label: 'CAC Certificate of Business Name Registration' },
      { value: 'CAC_STATUS_REPORT', label: 'CAC Status Report / Annual Return Extract' },
      { value: 'NIN', label: 'Proprietor Valid Government ID (NIN / Passport / PVC)' },
    ],
    allowedDocuments: [
      { code: 'CAC_BN', label: 'CAC Certificate of Business Name Registration' },
      { code: 'CAC_STATUS_REPORT', label: 'CAC Status Report / Annual Return Extract' },
      { code: 'NIN', label: 'Proprietor Valid Government ID (NIN / Passport / PVC)' },
    ],
  },
  LLC: {
    label: 'Limited Liability Company (LTD / PLC)',
    title: 'Limited Liability Company (LTD / PLC)',
    summary: 'Corporate entity. Requires CAC Incorporation Certificate, Status Report, and Authorised Rep ID.',
    minimumRequiredDocs: 'CAC Certificate of Incorporation (RC) + CAC Status Report + Authorised Rep ID.',
    acceptedDocTypes: [
      { value: 'CAC_INCORPORATION', label: 'CAC Certificate of Incorporation (RC Number)' },
      { value: 'CAC_STATUS_REPORT', label: 'CAC Status Report (Directors & Shareholding)' },
      { value: 'AUTHORISED_REP_ID', label: 'Authorised Representative Valid Government ID' },
    ],
    allowedDocuments: [
      { code: 'CAC_INCORPORATION', label: 'CAC Certificate of Incorporation (RC Number)' },
      { code: 'CAC_STATUS_REPORT', label: 'CAC Status Report (Directors & Shareholding)' },
      { code: 'AUTHORISED_REP_ID', label: 'Authorised Representative Valid Government ID' },
    ],
  },
};

export const SELLER_TEAM_ROLE_LABELS: Record<
  SellerTeamRole,
  { label: string; summary: string }
> = {
  BUSINESS_OWNER: {
    label: 'Business Owner',
    summary: 'Full business control, subscription billing, payout settings, team management, listings, and orders.',
  },
  BUSINESS_ADMIN: {
    label: 'Business Admin',
    summary: 'Manages listings, orders, analytics, and team invitations (cannot manage subscription billing or payout bank).',
  },
  PRODUCT_MANAGER: {
    label: 'Product Manager',
    summary: 'Creates, edits, and manages product listings and stock within plan limits.',
  },
  ORDER_MANAGER: {
    label: 'Order Manager',
    summary: 'Views orders, updates fulfilment statuses, and handles delivery evidence.',
  },
  FINANCE_MANAGER: {
    label: 'Finance Manager',
    summary: 'Views Seller revenue, commission expenses, refunds, and payout reports.',
  },
  ANALYST_VIEWER: {
    label: 'Analyst Viewer',
    summary: 'Read-only access to business sales and referral analytics.',
  },
};

export const SELLER_PLANS: Record<SellerPlanId, SellerPlanSpec> = {
  starter: {
    id: 'starter',
    enumPlan: 'STARTER',
    name: 'Starter',
    tagline: 'For new individual sellers testing social commerce',
    monthlyPriceKobo: 0,
    maxActiveListings: 1,
    monthlyPublications: 3,
    maxCategories: 1,
    listingDurationDays: LISTING_DURATION_DAYS,
    maxImagesPerListing: 6,
    videoQuota: 'None',
    videoProcessing: '—',
    analyticsLevel: 'Basic',
    orderManagement: 'Basic',
    inventoryManagement: 'Basic',
    promotionalPlacements: false,
    sellerTeamAccounts: false,
    maxTeamSeats: 0,
    advancedReporting: false,
  },
  traction: {
    id: 'traction',
    enumPlan: 'TRACTION',
    name: 'Traction',
    tagline: 'For active merchants building repeat referrals',
    monthlyPriceKobo: 450000,
    maxActiveListings: 3,
    monthlyPublications: 10,
    maxCategories: 3,
    listingDurationDays: LISTING_DURATION_DAYS,
    maxImagesPerListing: 6,
    videoQuota: '1 per listing (60s · 30 MB)',
    videoProcessing: 'Auto compression · manual thumbnail',
    analyticsLevel: 'Basic',
    orderManagement: 'Basic',
    inventoryManagement: 'Basic',
    promotionalPlacements: false,
    sellerTeamAccounts: false,
    maxTeamSeats: 0,
    advancedReporting: false,
  },
  growth: {
    id: 'growth',
    enumPlan: 'GROWTH',
    name: 'Growth',
    tagline: 'For scaling brands with multi-category catalogues',
    monthlyPriceKobo: 3500000,
    maxActiveListings: 5,
    monthlyPublications: 25,
    maxCategories: 10,
    listingDurationDays: LISTING_DURATION_DAYS,
    maxImagesPerListing: 6,
    videoQuota: '3 per listing (120s · 100 MB each)',
    videoProcessing: 'Auto compression · manual thumbnail',
    analyticsLevel: 'Advanced',
    orderManagement: 'Advanced',
    inventoryManagement: 'Advanced',
    promotionalPlacements: true,
    sellerTeamAccounts: false,
    maxTeamSeats: 0,
    advancedReporting: false,
  },
  sprawl: {
    id: 'sprawl',
    enumPlan: 'SPRAWL',
    // NS-UI-320, NS-UI-321: Display name Growth Plus (internal code SPRAWL)
    name: 'Growth Plus',
    tagline: 'For high-volume sellers and merchant teams (up to 5 seats)',
    monthlyPriceKobo: 25000000,
    maxActiveListings: 20,
    monthlyPublications: 100,
    maxCategories: 'All',
    listingDurationDays: LISTING_DURATION_DAYS,
    maxImagesPerListing: 6,
    videoQuota: '5 per listing (180s · 1 GB each)',
    videoProcessing: 'No compression · auto thumbnail',
    analyticsLevel: 'Advanced',
    orderManagement: 'Advanced',
    inventoryManagement: 'Advanced',
    promotionalPlacements: true,
    sellerTeamAccounts: true,
    maxTeamSeats: 5,
    advancedReporting: true,
  },
};

export const PLAN_RANK: Record<SellerPlanId, number> = {
  starter: 0,
  traction: 1,
  growth: 2,
  sprawl: 3,
};

export function planEnumToId(plan: SubscriptionPlan): SellerPlanId {
  return plan.toLowerCase() as SellerPlanId;
}

export function planIdToEnum(planId: SellerPlanId): SubscriptionPlan {
  return SELLER_PLANS[planId].enumPlan;
}

export function isPlanUpgrade(from: SellerPlanId, to: SellerPlanId): boolean {
  return PLAN_RANK[to] > PLAN_RANK[from];
}

export function isPlanDowngrade(from: SellerPlanId, to: SellerPlanId): boolean {
  return PLAN_RANK[to] < PLAN_RANK[from];
}

// NS-SEL-095: Integer kobo prorated upgrade computation for mid-cycle plan upgrades
export function calculateProratedUpgradeKobo(params: {
  currentPlan: SubscriptionPlan;
  targetPlan: SubscriptionPlan;
  subscriptionExpiresAt: Date | null;
  now?: Date;
}): {
  chargeKobo: number;
  remainingDays: number;
  totalDays: number;
  creditAppliedKobo: number;
} {
  const totalDays = SUBSCRIPTION_CYCLE_DAYS;
  const now = params.now ?? new Date();
  const currentPlanId = planEnumToId(params.currentPlan);
  const targetPlanId = planEnumToId(params.targetPlan);
  const currentSpec = SELLER_PLANS[currentPlanId];
  const targetSpec = SELLER_PLANS[targetPlanId];

  const msRemaining = params.subscriptionExpiresAt
    ? Math.max(0, params.subscriptionExpiresAt.getTime() - now.getTime())
    : 0;
  const rawRemainingDays = Math.ceil(msRemaining / (24 * 60 * 60 * 1000));
  const remainingDays = Math.max(0, Math.min(totalDays, rawRemainingDays));

  if (!isPlanUpgrade(currentPlanId, targetPlanId)) {
    return {
      chargeKobo: 0,
      remainingDays,
      totalDays,
      creditAppliedKobo: 0,
    };
  }

  if (currentPlanId === 'starter' || remainingDays <= 0) {
    return {
      chargeKobo: targetSpec.monthlyPriceKobo,
      remainingDays: currentPlanId === 'starter' ? totalDays : remainingDays,
      totalDays,
      creditAppliedKobo: 0,
    };
  }

  const creditAppliedKobo = Math.round((currentSpec.monthlyPriceKobo * remainingDays) / totalDays);
  const proratedTargetCost = Math.round((targetSpec.monthlyPriceKobo * remainingDays) / totalDays);
  const chargeKobo = Math.max(0, proratedTargetCost - creditAppliedKobo);

  return {
    chargeKobo,
    remainingDays,
    totalDays,
    creditAppliedKobo,
  };
}

// NS-SEL-070 (Blueprint Part C Resolutions 1 & 2):
// Publication allowances reset at the start of each Seller's 30-day subscription billing cycle (never calendar month),
// and unused allowances expire at cycle end with zero carryover.
export function getSellerPublicationCycleWindow(
  params: {
    subscriptionPlan?: SubscriptionPlan;
    subscriptionStartedAt?: Date | string | null;
    subscriptionExpiresAt?: Date | string | null;
    createdAt?: Date | string | null;
  },
  now: Date = new Date()
): {
  cycleStart: Date;
  cycleEnd: Date;
  label: string;
} {
  const cycleMs = SUBSCRIPTION_CYCLE_DAYS * 24 * 60 * 60 * 1000;
  const parseDate = (val: Date | string | null | undefined): Date | null => {
    if (!val) return null;
    const d = val instanceof Date ? val : new Date(val);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  const expiresAt = parseDate(params.subscriptionExpiresAt);
  const startedAt = parseDate(params.subscriptionStartedAt);
  const createdAt = parseDate(params.createdAt);

  let cycleStart: Date;
  let cycleEnd: Date;

  if (
    params.subscriptionPlan &&
    params.subscriptionPlan !== 'STARTER' &&
    expiresAt &&
    expiresAt.getTime() > now.getTime()
  ) {
    cycleEnd = expiresAt;
    cycleStart = new Date(expiresAt.getTime() - cycleMs);
  } else {
    const anchor = startedAt ?? createdAt ?? now;
    if (anchor.getTime() > now.getTime()) {
      cycleStart = now;
      cycleEnd = new Date(now.getTime() + cycleMs);
    } else {
      const elapsedCycles = Math.floor((now.getTime() - anchor.getTime()) / cycleMs);
      cycleStart = new Date(anchor.getTime() + elapsedCycles * cycleMs);
      cycleEnd = new Date(cycleStart.getTime() + cycleMs);
    }
  }

  const fmt = (d: Date) =>
    new Intl.DateTimeFormat('en-NG', {
      day: 'numeric',
      month: 'short',
      timeZone: 'Africa/Lagos',
    }).format(d);

  return {
    cycleStart,
    cycleEnd,
    label: `${fmt(cycleStart)} – ${fmt(cycleEnd)}`,
  };
}

