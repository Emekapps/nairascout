import type { SellerTeamRole, SubscriptionPlan } from '@/lib/auth/rbac';

// NS-SEL-001..158: Blueprint Part C & PRD Module 6 Seller Plans, Verification & Commercial Entitlements
export type SellerPlanId = 'starter' | 'traction' | 'growth' | 'sprawl';
export type SellerClassification = 'INDIVIDUAL' | 'BUSINESS_NAME' | 'LLC';
export type VerificationDocumentType =
  | 'NIN'
  | 'VOTERS_CARD'
  | 'INTERNATIONAL_PASSPORT'
  | 'DRIVERS_LICENCE'
  | 'CAC_BUSINESS_NAME_CERT'
  | 'CAC_INCORPORATION_CERT'
  | 'CAC_STATUS_REPORT'
  | 'AUTHORISED_REP_ID';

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

export const VERIFICATION_SLA_TARGETS: Record<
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

export const SELLER_CLASSIFICATION_DOC_REQUIREMENTS: Record<
  SellerClassification,
  {
    title: string;
    summary: string;
    allowedDocuments: Array<{ code: VerificationDocumentType; label: string }>;
  }
> = {
  INDIVIDUAL: {
    title: 'Individual Seller',
    summary: 'Solo Nigerian seller. Requires legal name, State/LGA, and a valid Nigerian government ID.',
    allowedDocuments: [
      { code: 'NIN', label: 'National Identification Number (NIN Slip / e-ID)' },
      { code: 'VOTERS_CARD', label: "Permanent Voter's Card (PVC)" },
      { code: 'INTERNATIONAL_PASSPORT', label: 'Nigerian International Passport' },
      { code: 'DRIVERS_LICENCE', label: "Nigerian Driver's Licence" },
    ],
  },
  BUSINESS_NAME: {
    title: 'Registered Business Name (Enterprise)',
    summary: 'CAC-registered Business Name. Requires CAC BN Certificate and proprietor ID.',
    allowedDocuments: [
      { code: 'CAC_BUSINESS_NAME_CERT', label: 'CAC Certificate of Business Name Registration' },
      { code: 'CAC_STATUS_REPORT', label: 'CAC Status Report / Annual Return Extract' },
      { code: 'NIN', label: 'Proprietor Valid Government ID (NIN / Passport / PVC)' },
    ],
  },
  LLC: {
    title: 'Limited Liability Company (LTD / PLC)',
    summary: 'Corporate entity. Requires CAC Incorporation Certificate, Status Report, and Authorised Rep ID.',
    allowedDocuments: [
      { code: 'CAC_INCORPORATION_CERT', label: 'CAC Certificate of Incorporation (RC Number)' },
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
export function calculateProratedUpgradeKobo(
  currentPlanId: SellerPlanId,
  targetPlanId: SellerPlanId,
  remainingDays: number,
  cycleDays = SUBSCRIPTION_CYCLE_DAYS
): {
  fullPriceKobo: number;
  currentCreditKobo: number;
  proratedDueKobo: number;
  remainingDays: number;
} {
  const currentSpec = SELLER_PLANS[currentPlanId];
  const targetSpec = SELLER_PLANS[targetPlanId];
  const clampedDays = Math.max(0, Math.min(cycleDays, Math.round(remainingDays)));

  if (!isPlanUpgrade(currentPlanId, targetPlanId)) {
    return {
      fullPriceKobo: targetSpec.monthlyPriceKobo,
      currentCreditKobo: 0,
      proratedDueKobo: 0,
      remainingDays: clampedDays,
    };
  }

  if (currentPlanId === 'starter' || clampedDays <= 0) {
    return {
      fullPriceKobo: targetSpec.monthlyPriceKobo,
      currentCreditKobo: 0,
      proratedDueKobo: targetSpec.monthlyPriceKobo,
      remainingDays: clampedDays,
    };
  }

  const currentCreditKobo = Math.round((currentSpec.monthlyPriceKobo * clampedDays) / cycleDays);
  const proratedTargetCost = Math.round((targetSpec.monthlyPriceKobo * clampedDays) / cycleDays);
  const proratedDueKobo = Math.max(0, proratedTargetCost - currentCreditKobo);

  return {
    fullPriceKobo: targetSpec.monthlyPriceKobo,
    currentCreditKobo,
    proratedDueKobo,
    remainingDays: clampedDays,
  };
}
