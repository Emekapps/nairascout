// NS-ACC-002: Unified Identity & Decoupled Lifecycle RBAC Definitions
import type { SellerTeamPermissions } from '@/lib/db/schema';
import {
  AccountStatus,
  SellerStatus,
  SubscriptionStatus,
  VerificationStatus,
  normalizeVerificationStatus,
} from './transitions';

export type {
  AccountStatus,
  SellerStatus,
  SubscriptionStatus,
  VerificationStatus,
};

export type SubscriptionPlan = 'STARTER' | 'TRACTION' | 'GROWTH' | 'SPRAWL';

export type AdminRole =
  | 'SUPER_ADMIN'
  | 'PLATFORM_ADMIN'
  | 'VERIFICATION_OFFICER'
  | 'TRUST_AND_SAFETY'
  | 'APPEALS_OFFICER'
  | 'FINANCE_OFFICER'
  | 'SUPPORT_OFFICER'
  | 'OPERATIONS_MANAGER'
  | 'ANALYST_VIEWER';

export const ALL_PLATFORM_ADMIN_ROLES: AdminRole[] = [
  'SUPER_ADMIN',
  'PLATFORM_ADMIN',
  'VERIFICATION_OFFICER',
  'TRUST_AND_SAFETY',
  'APPEALS_OFFICER',
  'FINANCE_OFFICER',
  'SUPPORT_OFFICER',
  'OPERATIONS_MANAGER',
  'ANALYST_VIEWER',
];

export type SellerTeamRole =
  | 'BUSINESS_OWNER'
  | 'BUSINESS_ADMIN'
  | 'PRODUCT_MANAGER'
  | 'ORDER_MANAGER'
  | 'FINANCE_MANAGER'
  | 'ANALYST_VIEWER';

export const ALL_SELLER_TEAM_ROLES: SellerTeamRole[] = [
  'BUSINESS_OWNER',
  'BUSINESS_ADMIN',
  'PRODUCT_MANAGER',
  'ORDER_MANAGER',
  'FINANCE_MANAGER',
  'ANALYST_VIEWER',
];

// NS-ACC-014: Sprawl plan 5-seat cap & all 6 Seller Team Roles
export const SPRAWL_MAX_TEAM_SEATS = 5;
export const MAX_SELLER_TEAM_SEATS = SPRAWL_MAX_TEAM_SEATS;
export const MAX_REFERRAL_RECIPIENTS_PER_BATCH = 20;

export const SELLER_TEAM_ROLE_PERMISSIONS: Record<SellerTeamRole, SellerTeamPermissions> = {
  BUSINESS_OWNER: {
    canManageListings: true,
    canManageOrders: true,
    canViewAnalytics: true,
    canViewFinancials: true,
    canManageBilling: true,
    canManageTeam: true,
  },
  BUSINESS_ADMIN: {
    canManageListings: true,
    canManageOrders: true,
    canViewAnalytics: true,
    canViewFinancials: false,
    canManageBilling: false,
    canManageTeam: true,
  },
  PRODUCT_MANAGER: {
    canManageListings: true,
    canManageOrders: false,
    canViewAnalytics: false,
    canViewFinancials: false,
    canManageBilling: false,
    canManageTeam: false,
  },
  ORDER_MANAGER: {
    canManageListings: false,
    canManageOrders: true,
    canViewAnalytics: false,
    canViewFinancials: false,
    canManageBilling: false,
    canManageTeam: false,
  },
  FINANCE_MANAGER: {
    canManageListings: false,
    canManageOrders: false,
    canViewAnalytics: true,
    canViewFinancials: true,
    canManageBilling: false,
    canManageTeam: false,
  },
  ANALYST_VIEWER: {
    canManageListings: false,
    canManageOrders: false,
    canViewAnalytics: true,
    canViewFinancials: false,
    canManageBilling: false,
    canManageTeam: false,
  },
};

// NS-BIZ-078 (7.11.5.9): Least-privilege access to Seller financial summary balances & settlements
export function hasSellerFinancialAccess(
  seller:
    | {
        role: SellerTeamRole;
        permissions: SellerTeamPermissions;
      }
    | null
    | undefined
): boolean {
  if (!seller) return false;
  if (seller.role === 'BUSINESS_OWNER') return true;
  if (typeof seller.permissions?.canViewFinancials === 'boolean') {
    return seller.permissions.canViewFinancials;
  }
  return Boolean(SELLER_TEAM_ROLE_PERMISSIONS[seller.role]?.canViewFinancials);
}

export type CapabilityCode =
  | 'CREATE_REFERRAL'
  | 'PUBLISH_LISTING'
  | 'REQUEST_WITHDRAWAL'
  | 'INITIATE_PURCHASE'
  | 'MANAGE_TEAM';

export type RestrictionScope = 'ACCOUNT' | 'ROLE' | 'CAPABILITY' | 'RESOURCE';

export interface ActiveRestrictionDTO {
  id: string;
  scope: RestrictionScope;
  capabilityCode: CapabilityCode;
  resourceId: string | null;
  reason: string;
  status: 'ACTIVE' | 'LIFTED';
  imposedBy: string;
  expiresAt: string | null;
  createdAt: string;
}

// NS-AUT-005 & NS-AUT-007: Reauthentication window (10 min) & post-recovery cooling-off (24h)
export const REAUTH_WINDOW_MS = 10 * 60 * 1000;
export const WITHDRAWAL_COOLDOWN_HOURS = 24;

export interface UserAuthContext {
  userId: string;
  email: string;
  accountStatus: AccountStatus;
  lastReauthenticatedAt?: Date | null;
  withdrawalCooldownUntil?: Date | null;
  mfaEnabled?: boolean;
  activeRestrictions: ActiveRestrictionDTO[];
  seller?: {
    sellerProfileId: string;
    sellerType: 'INDIVIDUAL' | 'BUSINESS';
    sellerClassification: 'INDIVIDUAL' | 'BUSINESS_NAME' | 'LLC';
    isStorePaused: boolean;
    sellerStatus: SellerStatus;
    sellerVerificationStatus: VerificationStatus;
    subscriptionPlan: SubscriptionPlan;
    subscriptionStatus: SubscriptionStatus;
    role: SellerTeamRole;
    permissions: SellerTeamPermissions;
  } | null;
  adminRole?: AdminRole | null;
}

export class AuthorizationError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(message: string, statusCode = 403, code = 'FORBIDDEN') {
    super(message);
    this.name = 'AuthorizationError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function normalizeAdminRole(raw: string | null | undefined): AdminRole | null {
  if (!raw) return null;
  if (raw === 'FINANCE_OPS') return 'FINANCE_OFFICER';
  if (raw === 'SUPPORT_AGENT') return 'SUPPORT_OFFICER';
  if (ALL_PLATFORM_ADMIN_ROLES.includes(raw as AdminRole)) {
    return raw as AdminRole;
  }
  return null;
}

export function normalizeTeamRole(raw: string | null | undefined): SellerTeamRole {
  if (raw === 'TEAM_MEMBER') return 'PRODUCT_MANAGER';
  if (ALL_SELLER_TEAM_ROLES.includes(raw as SellerTeamRole)) {
    return raw as SellerTeamRole;
  }
  return 'ANALYST_VIEWER';
}

export interface PlanEntitlements {
  monthlyPriceNgn: number;
  maxActiveListings: number;
  monthlyPublications: number;
  maxCategories: number | 'ALL';
  listingDurationDays: number;
  maxImagesPerListing: number;
  maxVideosPerListing: number;
  maxVideoSeconds: number;
  maxVideoSizeMb: number;
  promotionalPlacements: boolean;
  teamAccountsAllowed: boolean;
  maxTeamSeats: number;
  advancedAnalytics: boolean;
}

export const SELLER_PLAN_ENTITLEMENTS: Record<SubscriptionPlan, PlanEntitlements> = {
  STARTER: {
    monthlyPriceNgn: 0,
    maxActiveListings: 1,
    monthlyPublications: 3,
    maxCategories: 1,
    listingDurationDays: 10,
    maxImagesPerListing: 6,
    maxVideosPerListing: 0,
    maxVideoSeconds: 0,
    maxVideoSizeMb: 0,
    promotionalPlacements: false,
    teamAccountsAllowed: false,
    maxTeamSeats: 0,
    advancedAnalytics: false,
  },
  TRACTION: {
    monthlyPriceNgn: 4500,
    maxActiveListings: 3,
    monthlyPublications: 10,
    maxCategories: 3,
    listingDurationDays: 10,
    maxImagesPerListing: 6,
    maxVideosPerListing: 1,
    maxVideoSeconds: 60,
    maxVideoSizeMb: 30,
    promotionalPlacements: false,
    teamAccountsAllowed: false,
    maxTeamSeats: 0,
    advancedAnalytics: false,
  },
  GROWTH: {
    monthlyPriceNgn: 35000,
    maxActiveListings: 5,
    monthlyPublications: 25,
    maxCategories: 10,
    listingDurationDays: 10,
    maxImagesPerListing: 6,
    maxVideosPerListing: 3,
    maxVideoSeconds: 120,
    maxVideoSizeMb: 100,
    promotionalPlacements: true,
    teamAccountsAllowed: false,
    maxTeamSeats: 0,
    advancedAnalytics: true,
  },
  SPRAWL: {
    monthlyPriceNgn: 250000,
    maxActiveListings: 20,
    monthlyPublications: 100,
    maxCategories: 'ALL',
    listingDurationDays: 10,
    maxImagesPerListing: 6,
    maxVideosPerListing: 5,
    maxVideoSeconds: 180,
    maxVideoSizeMb: 1024,
    promotionalPlacements: true,
    teamAccountsAllowed: true,
    maxTeamSeats: MAX_SELLER_TEAM_SEATS,
    advancedAnalytics: true,
  },
};

export function getEffectivePlanEntitlements(
  plan: SubscriptionPlan,
  subscriptionStatus: SubscriptionStatus
): PlanEntitlements {
  if (
    subscriptionStatus === 'ACTIVE' ||
    subscriptionStatus === 'GRACE_PERIOD' ||
    subscriptionStatus === 'CANCELLATION_SCHEDULED'
  ) {
    return SELLER_PLAN_ENTITLEMENTS[plan];
  }
  return SELLER_PLAN_ENTITLEMENTS.STARTER;
}

/**
 * Requires accountStatus in ['ACTIVE', 'RESTRICTED'].
 * Denies PENDING_ACTIVATION, SUSPENDED, CLOSURE_PENDING, CLOSED.
 */
export function assertAccountOperational(
  ctx: UserAuthContext | null
): asserts ctx is UserAuthContext {
  if (!ctx) {
    throw new AuthorizationError('Authentication required.', 401, 'UNAUTHENTICATED');
  }
  if (ctx.accountStatus === 'PENDING_ACTIVATION') {
    throw new AuthorizationError(
      'Complete account activation before performing this action.',
      403,
      'ACCOUNT_PENDING_ACTIVATION'
    );
  }
  if (ctx.accountStatus === 'CLOSURE_PENDING' || ctx.accountStatus === 'CLOSED') {
    throw new AuthorizationError('This account is closed or closing.', 403, 'ACCOUNT_CLOSED');
  }
  if (ctx.accountStatus === 'SUSPENDED') {
    throw new AuthorizationError('This account is currently suspended.', 403, 'ACCOUNT_SUSPENDED');
  }
}

// Backward-compatible export name with explicit assertion signature
export function assertActiveAccount(
  ctx: UserAuthContext | null
): asserts ctx is UserAuthContext {
  assertAccountOperational(ctx);
}

/**
 * NS-PRD10-021 (10.14.21): Allows ACTIVE, RESTRICTED, and SUSPENDED accounts to view existing
 * order history (/orders) and submit order-linked Support cases (/support), while strictly
 * blocking unauthenticated, PENDING_ACTIVATION, CLOSURE_PENDING, and CLOSED accounts.
 */
export function assertAccountAllowsOrderHistoryAndSupport(
  ctx: UserAuthContext | null
): asserts ctx is UserAuthContext {
  if (!ctx) {
    throw new AuthorizationError('Authentication required.', 401, 'UNAUTHENTICATED');
  }
  if (ctx.accountStatus === 'PENDING_ACTIVATION') {
    throw new AuthorizationError(
      'Complete account activation before viewing orders or submitting support cases.',
      403,
      'ACCOUNT_PENDING_ACTIVATION'
    );
  }
  if (ctx.accountStatus === 'CLOSURE_PENDING' || ctx.accountStatus === 'CLOSED') {
    throw new AuthorizationError('This account is closed or closing.', 403, 'ACCOUNT_CLOSED');
  }
}

/**
 * Checks granular capability_restrictions for active non-expired locks.
 */
export function assertCapabilityNotRestricted(
  ctx: UserAuthContext | null,
  capabilityCode: CapabilityCode,
  resourceId?: string | null
): void {
  assertAccountOperational(ctx);
  const now = Date.now();
  const lock = ctx.activeRestrictions.find((r) => {
    if (r.status !== 'ACTIVE') return false;
    if (r.expiresAt && new Date(r.expiresAt).getTime() <= now) return false;
    if (r.scope === 'ACCOUNT') return true;
    if (r.scope === 'RESOURCE' && resourceId && r.resourceId === resourceId) {
      return r.capabilityCode === capabilityCode;
    }
    return r.capabilityCode === capabilityCode;
  });

  if (lock) {
    throw new AuthorizationError(
      `Capability ${capabilityCode} is currently restricted: ${lock.reason}`,
      403,
      'CAPABILITY_RESTRICTED'
    );
  }
}

export function assertCanParticipateAsScout(ctx: UserAuthContext | null): void {
  assertAccountOperational(ctx);
  assertCapabilityNotRestricted(ctx, 'CREATE_REFERRAL');
}

export function assertCanManageSellerDrafts(ctx: UserAuthContext | null): void {
  assertAccountOperational(ctx);
  if (!ctx.seller) {
    throw new AuthorizationError('Seller capabilities are not activated.', 403, 'NOT_A_SELLER');
  }
  if (
    ctx.seller.sellerStatus === 'SUSPENDED' ||
    ctx.seller.sellerStatus === 'RESTRICTED' ||
    ctx.seller.sellerStatus === 'CLOSURE_PENDING' ||
    ctx.seller.sellerStatus === 'CLOSED'
  ) {
    throw new AuthorizationError(
      `Seller privileges are currently ${ctx.seller.sellerStatus}. Scout capabilities remain independent.`,
      403,
      'SELLER_NOT_OPERATIONAL'
    );
  }
  if (!ctx.seller.permissions.canManageListings) {
    throw new AuthorizationError(
      'You do not have permission to manage listings for this Seller account.',
      403,
      'MISSING_LISTING_PERMISSION'
    );
  }
}

// NS-SEL-003 & NS-VER-002: Fail-secure server enforcement of SELLER VERIFIED status and plan caps
export function assertCanPublishListing(
  ctx: UserAuthContext | null,
  usage: {
    currentActiveListings: number;
    publicationsThisMonth: number;
    distinctCategoriesUsed: number;
    isNewCategory: boolean;
  }
): void {
  assertAccountOperational(ctx);
  if (ctx.accountStatus !== 'ACTIVE') {
    throw new AuthorizationError(
      'Account must be ACTIVE without account-wide restriction to publish listings.',
      403,
      'ACCOUNT_RESTRICTED'
    );
  }
  assertCapabilityNotRestricted(ctx, 'PUBLISH_LISTING');
  assertCanManageSellerDrafts(ctx);
  const seller = ctx!.seller!;

  if (seller.sellerStatus !== 'ACTIVE') {
    throw new AuthorizationError(
      `Seller status is ${seller.sellerStatus}. Seller must be ACTIVE before publishing listings.`,
      403,
      'SELLER_NOT_ACTIVE'
    );
  }

  const verifStatus = normalizeVerificationStatus(seller.sellerVerificationStatus);
  if (verifStatus !== 'VERIFIED') {
    throw new AuthorizationError(
      `Seller verification is currently ${verifStatus}. Verification must be VERIFIED before publishing listings.`,
      403,
      'SELLER_VERIFICATION_REQUIRED'
    );
  }

  const subAllowed =
    seller.subscriptionPlan === 'STARTER' ||
    seller.subscriptionStatus === 'ACTIVE' ||
    seller.subscriptionStatus === 'GRACE_PERIOD' ||
    seller.subscriptionStatus === 'CANCELLATION_SCHEDULED';

  if (!subAllowed) {
    throw new AuthorizationError(
      `Subscription status (${seller.subscriptionStatus}) does not permit new listing publications.`,
      403,
      'SUBSCRIPTION_INACTIVE'
    );
  }

  const entitlements = getEffectivePlanEntitlements(
    seller.subscriptionPlan,
    seller.subscriptionStatus
  );

  if (usage.currentActiveListings >= entitlements.maxActiveListings) {
    throw new AuthorizationError(
      `Active listing limit (${entitlements.maxActiveListings}) reached for the ${seller.subscriptionPlan} plan.`,
      403,
      'LISTING_LIMIT_REACHED'
    );
  }

  if (usage.publicationsThisMonth >= entitlements.monthlyPublications) {
    throw new AuthorizationError(
      `Monthly publication allowance (${entitlements.monthlyPublications}) reached for the ${seller.subscriptionPlan} plan.`,
      403,
      'PUBLICATION_QUOTA_REACHED'
    );
  }

  if (
    entitlements.maxCategories !== 'ALL' &&
    usage.isNewCategory &&
    usage.distinctCategoriesUsed >= entitlements.maxCategories
  ) {
    throw new AuthorizationError(
      `Category limit (${entitlements.maxCategories}) reached for the ${seller.subscriptionPlan} plan.`,
      403,
      'CATEGORY_LIMIT_REACHED'
    );
  }
}

// NS-ACC-014 & NS-SEL-004: Business Seller & Sprawl plan team-seat enforcement (max 5 seats)
export function assertCanManageSellerTeam(
  ctx: UserAuthContext | null,
  options?: { operation?: 'invite' | 'revoke' | 'update_permissions'; activeOrInvitedSeats?: number }
): void {
  assertAccountOperational(ctx);
  assertCapabilityNotRestricted(ctx, 'MANAGE_TEAM');
  const seller = ctx?.seller;
  if (!seller || seller.sellerType !== 'BUSINESS') {
    throw new AuthorizationError(
      'Team accounts are only available for Business Sellers.',
      403,
      'BUSINESS_SELLER_REQUIRED'
    );
  }
  if (seller.sellerStatus === 'CLOSED' || seller.sellerStatus === 'SUSPENDED') {
    throw new AuthorizationError(
      `Seller status is ${seller.sellerStatus}. Team changes are locked.`,
      403,
      'SELLER_NOT_OPERATIONAL'
    );
  }

  const entitlements = getEffectivePlanEntitlements(
    seller.subscriptionPlan,
    seller.subscriptionStatus
  );

  if (!entitlements.teamAccountsAllowed) {
    throw new AuthorizationError(
      'Upgrade to the Growth Plus plan to manage Seller team accounts (up to 5 seats).',
      403,
      'SPRAWL_PLAN_REQUIRED'
    );
  }

  if (!seller.permissions.canManageTeam && seller.role !== 'BUSINESS_OWNER') {
    throw new AuthorizationError(
      'You do not have permission to manage team members.',
      403,
      'MISSING_TEAM_PERMISSION'
    );
  }

  if (
    options?.operation === 'invite' &&
    typeof options.activeOrInvitedSeats === 'number' &&
    options.activeOrInvitedSeats >= SPRAWL_MAX_TEAM_SEATS
  ) {
    throw new AuthorizationError(
      `Growth Plus plan seat cap (${SPRAWL_MAX_TEAM_SEATS} active or invited team seats) reached. Revoke an inactive seat before inviting another member.`,
      403,
      'SPRAWL_TEAM_SEAT_LIMIT_REACHED'
    );
  }
}

/**
 * Enforces referral batch boundaries (1..20 recipients) and removes/rejects blocked/muted recipients.
 */
export function assertReferralBatchValid(
  senderId: string,
  recipientIds: string[],
  options?: {
    blockedPairUserIds?: Set<string>;
    mutedRecipientIds?: Set<string>;
  }
): string[] {
  const uniqueIds = Array.from(new Set(recipientIds.map((id) => id.trim()).filter(Boolean)));
  if (uniqueIds.length < 1) {
    throw new AuthorizationError(
      'Select at least 1 Scouts List recipient for a product referral.',
      400,
      'NO_RECIPIENTS_SELECTED'
    );
  }
  if (uniqueIds.length > MAX_REFERRAL_RECIPIENTS_PER_BATCH) {
    throw new AuthorizationError(
      `Product referrals are capped at ${MAX_REFERRAL_RECIPIENTS_PER_BATCH} recipients per operation (received ${uniqueIds.length}).`,
      400,
      'REFERRAL_BATCH_LIMIT_EXCEEDED'
    );
  }
  if (uniqueIds.includes(senderId)) {
    throw new AuthorizationError('Self-referrals are prohibited.', 400, 'SELF_REFERRAL');
  }

  const blocked = options?.blockedPairUserIds;
  const muted = options?.mutedRecipientIds;

  const eligible: string[] = [];
  for (const rid of uniqueIds) {
    if (blocked?.has(rid)) {
      if (uniqueIds.length === 1) {
        throw new AuthorizationError(
          'Cannot send product referral due to a block between accounts.',
          403,
          'USER_BLOCKED'
        );
      }
      continue;
    }
    if (muted?.has(rid)) {
      if (uniqueIds.length === 1) {
        throw new AuthorizationError(
          'Recipient has muted incoming product referrals.',
          403,
          'REFERRALS_MUTED'
        );
      }
      continue;
    }
    eligible.push(rid);
  }

  if (eligible.length === 0) {
    throw new AuthorizationError(
      'No eligible recipients remaining after privacy and block filters.',
      403,
      'NO_ELIGIBLE_RECIPIENTS'
    );
  }
  return eligible;
}

// NS-VER-003: Separation of duties on verification review
export function assertCanReviewVerification(
  officerUserId: string,
  targetSellerOwnerId: string
): void {
  if (officerUserId === targetSellerOwnerId) {
    throw new AuthorizationError(
      'Separation of duties violation: officers cannot approve or review their own verification.',
      403,
      'SELF_APPROVAL_PROHIBITED'
    );
  }
}

// NS-GOV-003: Maker-Checker dual-control distinct officer guard
export function assertMakerCheckerDistinct(makerId: string, checkerId: string): void {
  if (makerId === checkerId) {
    throw new AuthorizationError(
      'Maker-Checker dual control requires a second distinct authorized officer.',
      403,
      'MAKER_CHECKER_SAME_OFFICER'
    );
  }
}

// NS-ACC-015 & NS-GOV-004: Enforce independent appeals reviewer (appeals_officer_id !== original_reviewer_id)
export function assertIndependentAppealsOfficer(
  appealsOfficerId: string,
  originalReviewerId: string | null | undefined,
  appellantUserId?: string
): void {
  if (appellantUserId && appealsOfficerId === appellantUserId) {
    throw new AuthorizationError(
      'You cannot adjudicate your own appeal.',
      403,
      'SELF_APPEAL_REVIEW_PROHIBITED'
    );
  }
  if (originalReviewerId && appealsOfficerId === originalReviewerId) {
    throw new AuthorizationError(
      'Independent review required: the original decision officer cannot adjudicate this appeal.',
      403,
      'CONFLICT_OF_INTEREST'
    );
  }
}

export function assertAdminRole(
  ctx: UserAuthContext | null,
  allowedRoles: AdminRole[]
): void {
  assertAccountOperational(ctx);
  if (!ctx.adminRole) {
    throw new AuthorizationError('Administrative access required.', 403, 'NOT_AN_ADMIN');
  }
  if (ctx.adminRole === 'SUPER_ADMIN') {
    return;
  }
  if (!allowedRoles.includes(ctx.adminRole)) {
    throw new AuthorizationError(
      `Role ${ctx.adminRole} is not authorized for this action.`,
      403,
      'INSUFFICIENT_ADMIN_ROLE'
    );
  }
}

// NS-AUT-005: Sensitive-action fresh reauthentication guard (last_reauthenticated_at within 10 min)
export function assertRecentReauthentication(ctx: UserAuthContext | null): void {
  assertAccountOperational(ctx);
  const reauthAt = ctx.lastReauthenticatedAt;
  if (!reauthAt || Date.now() - reauthAt.getTime() > REAUTH_WINDOW_MS) {
    throw new AuthorizationError(
      'Confirm your identity (reauthenticate within the last 10 minutes) before making this sensitive change.',
      403,
      'REAUTH_REQUIRED'
    );
  }
}

export function formatRemainingCooldown(cooldownUntil: Date | string | null | undefined): string | null {
  if (!cooldownUntil) return null;
  const target = cooldownUntil instanceof Date ? cooldownUntil : new Date(cooldownUntil);
  const diffMs = target.getTime() - Date.now();
  if (Number.isNaN(diffMs) || diffMs <= 0) return null;
  const totalMinutes = Math.ceil(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

// NS-AUT-007: Enforce 24-hour cooling-off lock on bank payout edits & withdrawals after recovery
export function assertWithdrawalNotInCooldown(ctx: UserAuthContext | null): void {
  assertAccountOperational(ctx);
  const remaining = formatRemainingCooldown(ctx.withdrawalCooldownUntil);
  if (remaining) {
    throw new AuthorizationError(
      `24-hour post-recovery financial cooling-off lock is active. Payout bank edits and withdrawals resume in ${remaining}.`,
      403,
      'WITHDRAWAL_COOLDOWN_ACTIVE'
    );
  }
}

// NS-AUT-007: Distinct officer enforcement for support-assisted account recovery approval
export function assertIndependentRecoveryOfficers(
  reviewedBy: string | null | undefined,
  approvedBy: string
): void {
  if (!reviewedBy) {
    throw new AuthorizationError(
      'A reviewing officer must recommend approval before final recovery authorization.',
      409,
      'RECOVERY_REVIEW_REQUIRED'
    );
  }
  if (reviewedBy === approvedBy) {
    throw new AuthorizationError(
      'Dual-officer control required: the reviewing officer cannot approve the same recovery request.',
      403,
      'RECOVERY_SAME_OFFICER'
    );
  }
}

export type ProfileVisibility = 'PRIVATE' | 'NETWORK_ONLY' | 'PUBLIC';

export interface PublicScoutProfileDTO {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  locationState: string | null;
  locationLga: string | null;
  preferredCategories: string[];
  profileVisibility: ProfileVisibility;
  hasActiveSellerBadge: boolean;
  isSellerVerified: boolean;
  workingWithCount: number;
  totalSoldUnits: number;
}

// NS-PRI-001 & NS-SCT-015: Public Scout DTO sanitizer (private-by-default; strips email, phone, bank, ancestry, and hidden optional fields)
export function toPublicScoutProfileDTO(input: {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  locationState: string | null;
  locationLga?: string | null;
  preferredCategories?: string[];
  profileVisibility?: string | null;
  isViewerContact?: boolean;
  sellerStatus?: SellerStatus | null;
  sellerVerificationStatus?: VerificationStatus | null;
  workingWithCount?: number;
  totalSoldUnits?: number;
}): PublicScoutProfileDTO {
  const vis: ProfileVisibility =
    input.profileVisibility === 'PUBLIC'
      ? 'PUBLIC'
      : input.profileVisibility === 'NETWORK_ONLY'
        ? 'NETWORK_ONLY'
        : 'PRIVATE';
  const showOptionalProfileFields =
    vis === 'PUBLIC' || (vis === 'NETWORK_ONLY' && Boolean(input.isViewerContact));

  return {
    userId: input.userId,
    username: input.username,
    displayName: input.displayName,
    avatarUrl: input.avatarUrl,
    bio: showOptionalProfileFields ? input.bio : null,
    locationState: showOptionalProfileFields ? input.locationState : null,
    locationLga: showOptionalProfileFields ? (input.locationLga ?? null) : null,
    preferredCategories: showOptionalProfileFields ? (input.preferredCategories ?? []) : [],
    profileVisibility: vis,
    hasActiveSellerBadge: input.sellerStatus === 'ACTIVE',
    isSellerVerified:
      normalizeVerificationStatus(input.sellerVerificationStatus) === 'VERIFIED',
    workingWithCount: input.workingWithCount ?? 0,
    totalSoldUnits: input.totalSoldUnits ?? 0,
  };
}
