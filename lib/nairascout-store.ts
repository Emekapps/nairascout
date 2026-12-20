import { randomBytes } from 'crypto';
import { and, asc, desc, eq, gte, ilike, inArray, lt, lte, or, sql } from 'drizzle-orm';
import {
  AncestorNode,
  CommissionBreakdown,
  COMMISSION_RULE_VERSION,
  calculateThirteenGenerationCommissions,
  selectCommissionSchedule,
  validateAncestryRelationship,
} from './commission-engine';
import {
  ALL_PLATFORM_ADMIN_ROLES,
  AccountStatus,
  ActiveRestrictionDTO,
  AdminRole,
  AuthorizationError,
  CapabilityCode,
  MAX_SELLER_TEAM_SEATS,
  ProfileVisibility,
  PublicScoutProfileDTO,
  RestrictionScope,
  SELLER_PLAN_ENTITLEMENTS,
  SELLER_TEAM_ROLE_PERMISSIONS,
  SPRAWL_MAX_TEAM_SEATS,
  SellerStatus,
  SellerTeamRole,
  SubscriptionPlan,
  SubscriptionStatus,
  UserAuthContext,
  VerificationStatus,
  WITHDRAWAL_COOLDOWN_HOURS,
  assertAccountAllowsOrderHistoryAndSupport,
  assertAccountOperational,
  assertActiveAccount,
  assertAdminRole,
  assertCanManageSellerDrafts,
  assertCanManageSellerTeam,
  assertCanParticipateAsScout,
  assertCanPublishListing,
  assertCanReviewVerification,
  assertCapabilityNotRestricted,
  assertIndependentAppealsOfficer,
  assertIndependentRecoveryOfficers,
  assertMakerCheckerDistinct,
  assertRecentReauthentication,
  assertReferralBatchValid,
  assertWithdrawalNotInCooldown,
  getEffectivePlanEntitlements,
  normalizeAdminRole,
  normalizeTeamRole,
  toPublicScoutProfileDTO,
} from './auth/rbac';
import {
  InvalidTransitionError,
  normalizeAccountStatus,
  normalizeSellerStatus,
  normalizeSubscriptionStatus,
  normalizeVerificationStatus,
  transitions,
} from './auth/transitions';
import { loadDbAuthContext, SupabaseSessionIdentity } from './auth/session';
import { formatPostgresError, getDb, isPostgresConfigured, NairaScoutDb, requireDb } from './db';
import {
  abuseReports,
  accountRecoveryRequests,
  auditLogs,
  capabilityRestrictions,
  dataRetentionSchedule,
  dismissedSuggestedScouts,
  governanceAppeals,
  helpArticles,
  invitationDeliveryAttempts,
  listingCategories,
  makerCheckerRequests,
  mutedScouts,
  nigerianLgas,
  nigerianStates,
  notificationPreferences,
  platformAdminRoles,
  platformPolicies,
  referralAncestry,
  relationshipHistory,
  scoutProfiles,
  scoutsListContacts,
  scoutsListInvitations,
  sellerProfiles,
  sellerTeamMembers,
  SellerTeamPermissions,
  userBlocks,
  users,
  verificationRecords,
  withdrawalRequests,
} from './db/schema';
import {
  buyerAddresses,
  cartItems,
  checkoutSessions,
  commissionLedgerEntries,
  ensureCommerceTables,
  inventoryLedger,
  listingHistory,
  listingPublicationEvents,
  marketplaceAnalyticsEvents,
  marketplaceOrders,
  notifications,
  orderAddressChangeRequests,
  productListings,
  productReferralEvents,
  products,
  referralDeliveries,
  referralForwardingEvents,
  referralRecipients,
  referralStatusHistory,
  referralViews,
  sellerSubscriptionTransactions,
  supportCaseMessages,
  supportCases,
} from './db/commerce-schema';
import {
  type ReferralAnalyticsPeriod,
  type ReferralAnalyticsSummaryDTO,
  type ReferralAttributionStatus,
  type ReferralChannel,
  type ReferralDeliveryStatus,
  type ReferralLifecycleStatus,
  type ReferralMessageModerationStatus,
  type ReferralPurchaseStatus,
  type ReferralViewingStatus,
  PRODUCT_REFERRAL_REMINDER_HOURS_BEFORE_EXPIRY,
  REFERRAL_INBOX_PAGE_SIZE,
  REFERRAL_VIEW_SESSION_WINDOW_MINUTES,
  generateSecureReferralToken,
  getLagosDateRangeBounds,
  getNextReferralDeliveryRetryAt,
  getProductReferralDeliveryRetryConfig,
  getProductReferralExpiryDays,
  getProductReferralRateLimits,
  isBotOrPreviewUserAgent,
  moderateAndSanitizeReferralMessage,
} from './referral-governance';
import {
  CategorySpecSchema,
  DEFAULT_LOW_STOCK_THRESHOLD,
  DeliveryCoverageConfig,
  LISTING_EXPIRY_REMINDER_HOURS,
  ListingAvailabilityStatus,
  ListingModerationStatus,
  ListingTermsSnapshot,
  MAX_BRAND_CHARS,
  MAX_FULL_DESC_CHARS,
  MAX_MODEL_CHARS,
  MAX_SHORT_DESC_CHARS,
  MAX_TITLE_CHARS,
  MIN_UNIT_PRICE_KOBO,
  MIN_UNIT_PRICE_NAIRA,
  ProductCondition,
  StructuredSpecEntry,
  computeAvailabilityStatus,
  computeListingExpiryDate,
  computeLiveDaysRemaining,
  detectMaterialListingEdit,
  normalizeProductCondition,
  resolveReturnPolicyText,
  resolveWarrantyText,
  runAutomatedListingScreening,
  sanitizeDeliveryCoverage,
  sanitizeStructuredSpecs,
} from './listing-governance';
import {
  DEFAULT_MARKETPLACE_FILTERS,
  MarketplaceFilterState,
  MarketplaceSortOption,
  computeProductRelevanceScore,
  filterAndSortProducts,
  scoreProductSearchMatch,
  tokenizeSearchQuery,
} from './search-filters';
import {
  ABANDONED_CHECKOUT_PROTECTION_DAYS,
  ALL_SUPPORT_TOPIC_CODES,
  BUYER_CONFIRMATION_WINDOW_HOURS,
  BUYER_NOTIFICATION_GROUPS,
  CART_ITEM_TTL_DAYS,
  CHECKOUT_SESSION_TTL_MINUTES,
  type DeliveryAddressInput,
  type DeliveryAddressSnapshot,
  type DeliveryMethod,
  MAX_BUYER_ADDRESSES,
  MAX_SUPPORT_ATTACHMENTS,
  type SupportTopicCode,
  isStateCoveredBySeller,
  normalizeNigerianPhone,
} from './buyer-commerce';
import {
  ABUSE_REPORT_CATEGORIES,
  type AbuseReportRiskLevel,
  type ExternalInvitePreviewDTO,
  MAX_ABUSE_REPORT_ATTACHMENTS,
  MODULE_11_RETENTION_DEFAULTS,
  type MutedScoutDTO,
  NEUTRAL_INVITATION_UNAVAILABLE_MESSAGE,
  NEUTRAL_RELATIONSHIP_UNAVAILABLE_MESSAGE,
  type RelationshipHistoryEntryDTO,
  SCOUTS_INVITATION_REMINDER_HOURS_BEFORE_EXPIRY,
  SCOUTS_SEARCH_PAGE_SIZE,
  getNextDeliveryRetryAt,
  getScoutsInvitationExpiryDays,
  getScoutsInvitationRateLimits,
  sanitizeInvitationPersonalMessage,
} from './scouts-list-governance';
import {
  commissionPayoutOffsets,
  referralCommissionCalculations,
} from './db/attribution-commission-schema';
import {
  buildProductReferralChainNodes,
  getLagosCurrentMonthStartUtc,
  getLagosNextPayoutBusinessDate,
  getProductReferralAttributionDays,
  type OrderedChainNode,
} from './attribution-governance';
import {
  attachProtectedAttributionsToCheckout,
  ensureScoutReferralCode,
  establishOrderItemAttributionTx,
  evaluateReferralFraudSignalsTx,
  findConflictingCheckoutForProducts,
  markOrderAttributionReleasedTx,
  recordCandidateAttributionForUser,
  resolveScoutByReferralCode,
  sweepExpiredAttributionsAndCheckouts,
} from './attribution-service';
import {
  assessProductReferralChainEligibilityTx,
  loadActiveScheduleForDepth,
  persistCommissionCalculationAndAssessmentsTx,
} from './commission-governance';

const SCOUT_BIO_MAX_LENGTH = 250;
const RESERVED_IMPERSONATION_TERMS = [
  'admin',
  'administrator',
  'nairascout',
  'support',
  'helpdesk',
  'moderator',
  'superadmin',
  'trustandsafety',
  'trust_safety',
  'compliance',
  'official',
  'staff',
  'verifier',
  'finance_officer',
];

function containsReservedImpersonationTerm(value: string): string | null {
  const normalized = value.toLowerCase().replace(/[^a-z0-9_]/g, '');
  for (const term of RESERVED_IMPERSONATION_TERMS) {
    if (normalized.includes(term.replace(/_/g, '')) || value.toLowerCase().includes(term)) {
      return term;
    }
  }
  return null;
}
import {
  ListingVideoLink,
  MAX_LISTING_IMAGES,
  parseAndNormalizeVideoLink,
  sanitizeListingImageUrls,
  sanitizeStoredVideoLinks,
} from './media/video-links';
import {
  DEFAULT_LISTING_CATEGORIES_SEED,
  NIGERIAN_LGAS_SEED,
  NIGERIAN_STATES_SEED,
  slugifyCategoryName,
} from './constants/nigeria-and-categories';
import {
  DEFAULT_HELP_ARTICLES_SEED,
  DEFAULT_PLATFORM_POLICIES_SEED,
  HELP_ARTICLE_CATEGORIES,
  HELP_AUDIENCE_ROLES,
  type HelpArticleCategory,
  type HelpAudienceRole,
} from './constants/foundation-content';
import {
  calculateProratedUpgradeKobo,
  getSellerPublicationCycleWindow,
  SELLER_CLASSIFICATION_DOC_REQUIREMENTS,
  SELLER_PLANS,
  SellerClassification,
  SellerPlanId,
  SellerPlanSpec,
  VERIFICATION_SLA_TARGETS,
  VerificationDocumentType,
  planEnumToId,
  planIdToEnum,
} from './seller-plans';
import { invalidateSellerDashboardCache } from './seller-dashboard-cache';
import { createSupabaseAdminClient, isSupabaseConfigured } from './supabase/server';

export {
  SELLER_PLANS,
  SELLER_CLASSIFICATION_DOC_REQUIREMENTS,
  VERIFICATION_SLA_TARGETS,
  calculateProratedUpgradeKobo,
  planEnumToId,
  planIdToEnum,
};
export type {
  SellerClassification,
  SellerPlanId,
  SellerPlanSpec,
  VerificationDocumentType,
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUuid(val: string | null | undefined): val is string {
  return Boolean(val && UUID_REGEX.test(val.trim()));
}

function getExpiryDays(): number {
  return getScoutsInvitationExpiryDays();
}

// NS-SEL-070: Africa/Lagos calendar month key ('YYYY-MM') for monthly publication quotas
export function getLagosBillingMonth(date: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Lagos',
      year: 'numeric',
      month: '2-digit',
    }).formatToParts(date);
    const y = parts.find((p) => p.type === 'year')?.value ?? String(date.getUTCFullYear());
    const m = parts.find((p) => p.type === 'month')?.value ?? String(date.getUTCMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  } catch {
    const lagos = new Date(date.getTime() + 60 * 60 * 1000);
    return `${lagos.getUTCFullYear()}-${String(lagos.getUTCMonth() + 1).padStart(2, '0')}`;
  }
}

// NS-SEL-035: Add Nigerian business days for Verification SLA targets
function addBusinessDays(from: Date, businessDays: number): Date {
  const result = new Date(from.getTime());
  let remaining = Math.max(0, Math.floor(businessDays));
  while (remaining > 0) {
    result.setUTCDate(result.getUTCDate() + 1);
    const day = result.getUTCDay();
    if (day !== 0 && day !== 6) {
      remaining -= 1;
    }
  }
  return result;
}

const PLAN_TIER_ORDER: Record<SubscriptionPlan, number> = {
  STARTER: 0,
  TRACTION: 1,
  GROWTH: 2,
  SPRAWL: 3,
};

export type VerificationCategory =
  | 'CONTACT'
  | 'IDENTITY'
  | 'BUSINESS'
  | 'SELLER'
  | 'PAYOUT_BANK';

export type InvitationPolicy = 'EVERYONE' | 'CONTACTS_ONLY' | 'NOBODY';

export interface SellerProfileRecord {
  id: string;
  ownerUserId: string;
  sellerType: 'INDIVIDUAL' | 'BUSINESS';
  sellerClassification: SellerClassification;
  legalFirstName?: string | null;
  legalLastName?: string | null;
  country: string;
  sellerState?: string | null;
  authorisedRepName?: string | null;
  authorisedRepContact?: string | null;
  sellerName: string;
  logoUrl?: string | null;
  description: string | null;
  businessCategory: string | null;
  businessRegNumber: string | null;
  businessAddress: string | null;
  businessContactEmail: string | null;
  businessContactPhone: string | null;
  isStorePaused: boolean;
  storePausedAt?: string | null;
  storePauseReason?: string | null;
  storeReopenAt?: string | null;
  sellerStatus: SellerStatus;
  sellerLga?: string | null;
  subscriptionPlan: SubscriptionPlan;
  subscriptionStatus: SubscriptionStatus;
  subscriptionStartedAt?: string | null;
  subscriptionExpiresAt?: string | null;
  gracePeriodEndsAt?: string | null;
  cancelAtPeriodEnd: boolean;
  scheduledDowngradePlan?: SubscriptionPlan | null;
  scheduledDowngradeRetainedIds?: string[];
  termsAcceptedAt: string;
  createdAt: string;
}

export interface SellerSubscriptionTransactionDTO {
  id: string;
  sellerProfileId: string;
  operation: string;
  fromPlan: string;
  toPlan: string;
  amountKobo: number;
  proratedCreditKobo: number;
  paymentProvider: string;
  paymentReference: string | null;
  status: string;
  notes: string | null;
  billingPeriodStart: string | null;
  billingPeriodEnd: string | null;
  createdAt: string;
}

export interface PendingTeamInvitationDTO {
  memberId: string;
  sellerProfileId: string;
  sellerName: string;
  role: SellerTeamRole;
  permissions: SellerTeamPermissions;
  invitedByHandle: string | null;
  createdAt: string;
}

export interface SellerTeamMemberRecord {
  id: string;
  sellerProfileId: string;
  userId: string;
  role: SellerTeamRole;
  permissions: SellerTeamPermissions;
  status: 'INVITED' | 'ACTIVE' | 'REVOKED';
  invitedBy: string | null;
  createdAt: string;
  revokedAt: string | null;
}

export type MakerCheckerActionType =
  | 'COMMISSION_ADJUSTMENT'
  | 'WALLET_CORRECTION'
  | 'EXCEPTIONAL_PAYOUT'
  | 'REFUND_EXCEPTION'
  | 'ROLE_ASSIGNMENT'
  | 'ANCESTRY_OVERRIDE'
  | 'RESTORE_SCOUT_RELATIONSHIP'
  | 'CRITICAL_CONFIG';

export interface MakerCheckerRequestDTO {
  id: string;
  actionType: MakerCheckerActionType;
  targetUserId: string;
  targetHandle: string;
  targetEntityId: string | null;
  payload: Record<string, unknown>;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXECUTED';
  makerId: string;
  makerHandle: string;
  checkerId: string | null;
  checkerHandle: string | null;
  checkerNotes: string | null;
  createdAt: string;
  decidedAt: string | null;
}

export type AppealTargetType = 'VERIFICATION' | 'RESTRICTION' | 'SUSPENSION' | 'DISPUTE';
export type GovernanceReasonCategory =
  | 'GENERAL'
  | 'FRAUD_INVESTIGATION'
  | 'SPAM_ABUSE'
  | 'DISPUTE';

export interface GovernanceAppealDTO {
  id: string;
  appellantUserId: string;
  appellantHandle: string;
  targetType: AppealTargetType;
  targetRecordId: string;
  originalReviewerId: string | null;
  originalReviewerHandle: string | null;
  appealReason: string;
  evidencePaths: string[];
  status: 'OPEN' | 'UNDER_REVIEW' | 'UPHELD' | 'OVERTURNED';
  appealsOfficerId: string | null;
  appealsOfficerHandle: string | null;
  decisionNotes: string | null;
  createdAt: string;
  resolvedAt: string | null;
}

export interface ClosureAssessmentDTO {
  openBuyerOrdersCount: number;
  openSellerOrdersCount: number;
  disputedOrdersCount: number;
  activeListingsCount: number;
  pendingWalletKobo: number;
  availableWalletKobo: number;
  canCloseFullAccount: boolean;
  blockingReason: string | null;
}

export interface VerificationRecord {
  id: string;
  userId: string;
  sellerProfileId: string | null;
  category: VerificationCategory;
  classification?: SellerClassification;
  documentType?: string | null;
  status: VerificationStatus;
  evidencePaths: string[];
  resubmissionCount: number;
  rejectionCategory?: string | null;
  escalatedAt?: string | null;
  slaDueAt?: string | null;
  reviewerNotes: string | null;
  reviewedBy: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
}

export interface ProductVariantOption {
  id: string;
  label: string;
  imageUrl?: string;
}

export interface ProductListing {
  id: string;
  productId: string;
  title: string;
  shortDescription?: string | null;
  description: string;
  category: string;
  subcategory?: string | null;
  brand?: string | null;
  modelNumber?: string | null;
  condition?: ProductCondition;
  structuredSpecs?: StructuredSpecEntry[];
  priceKobo: number;
  deliveryFeeKobo: number;
  stock: number;
  lowStockThreshold?: number;
  availabilityStatus?: ListingAvailabilityStatus;
  sellerScoutId: string;
  sellerProfileId: string;
  sellerName: string;
  sellerLogoUrl?: string | null;
  sellerCity: string;
  sellerLga?: string | null;
  hasActiveSellerBadge: boolean;
  isSellerVerified: boolean;
  isStorePaused?: boolean;
  storePauseReason?: string | null;
  storeReopenAt?: string | null;
  status: 'DRAFT' | 'PUBLISHED' | 'EXPIRED' | 'WITHDRAWN' | 'SUSPENDED';
  moderationStatus?: ListingModerationStatus;
  moderationNotes?: string | null;
  moderatedAt?: string | null;
  imageSeed: string;
  imageUrl: string;
  imageUrls: string[];
  videoLinks: ListingVideoLink[];
  daysRemaining: number;
  expiresAt?: string | null;
  specifications: string[];
  deliveryCoverage?: DeliveryCoverageConfig;
  returnPolicyTemplate?: string;
  returnPolicy: string;
  warrantyTemplate?: string;
  warrantyDuration?: string | null;
  warranty: string;
  impressions: number;
  referralShares: number;
  unitsSold?: number;
  createdAt: string;
  publishedAt?: string | null;
  variants?: ProductVariantOption[];
}

export interface ListingHistoryEntryDTO {
  id: string;
  listingId: string;
  productId: string;
  actorUserId: string | null;
  actorHandle: string;
  actorRole: string;
  eventType: string;
  beforeSnapshot: Record<string, unknown> | null;
  afterSnapshot: Record<string, unknown> | null;
  reason: string | null;
  createdAt: string;
}

export interface InventoryLedgerEntryDTO {
  id: string;
  listingId: string;
  actorHandle: string;
  delta: number;
  previousStock: number;
  newStock: number;
  source: string;
  orderId: string | null;
  reason: string | null;
  createdAt: string;
}

export interface PublicSellerProfileDTO {
  id: string;
  userId: string;
  sellerType: 'INDIVIDUAL' | 'BUSINESS';
  sellerName: string;
  logoUrl: string | null;
  description: string;
  businessCategory: string;
  sellerCity: string;
  sellerLga: string | null;
  sellerStatus: SellerStatus;
  isVerified: boolean;
  hasActiveSellerBadge: boolean;
  isStorePaused?: boolean;
  storePauseReason?: string | null;
  storeReopenAt?: string | null;
  createdAt: string;
  totalUnitsSold: number;
}

export interface ScoutsListContact {
  contactId: string;
  ownerUserId: string;
  scoutId: string;
  handle: string;
  displayName: string;
  avatarUrl?: string | null;
  city: string;
  preferredCategories: string[];
  interestCategories: string[];
  muteReferrals: boolean;
  isMutedByViewer?: boolean;
  addedAt: string;
  blocked: boolean;
  hasActiveSellerBadge: boolean;
  isSellerVerified: boolean;
}

export interface ScoutsListInvitation {
  id: string;
  senderId: string;
  recipientId: string | null;
  direction: 'incoming' | 'outgoing';
  otherScoutId: string;
  otherHandle: string;
  otherDisplayName: string;
  otherAvatarUrl?: string | null;
  otherCity: string;
  invitationChannel?: 'IN_APP' | 'EXTERNAL_LINK';
  invitationToken?: string | null;
  personalMessage?: string | null;
  cancellationReason?: string | null;
  interestCategories: string[];
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn' | 'expired' | 'cancelled';
  createdAt: string;
  expiresAt: string;
}

export interface AbuseReportRecord {
  id: string;
  reporterId: string;
  reporterHandle: string;
  reportedUserId: string;
  reportedHandle: string;
  referralEventId: string | null;
  invitationId?: string | null;
  category?: string;
  reason: string;
  description: string;
  riskLevel?: AbuseReportRiskLevel;
  evidencePaths?: string[];
  adminNotes?: string | null;
  status: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';
  resolvedBy: string | null;
  createdAt: string;
  resolvedAt: string | null;
}

export interface AuditLogRecord {
  id: string;
  actorId: string | null;
  actorHandle: string;
  affectedUserId: string;
  affectedHandle: string;
  action: string;
  entityType: string;
  entityId: string | null;
  previousValue: Record<string, unknown> | null;
  newValue: Record<string, unknown> | null;
  reason: string | null;
  createdAt: string;
}

export interface ProductReferralEvent {
  id: string;
  productListingId: string;
  senderScoutId: string;
  senderHandle: string;
  senderDisplayName: string;
  recipientScoutId: string;
  recipientHandle: string;
  recipientDisplayName: string;
  note: string;
  ancestryPathSignature: string;
  createdAt: string;
  expiresAt: string;
  protectionExpiresAt?: string | null;
  status: 'active' | 'expired' | 'converted';
  channel?: ReferralChannel;
  referralToken?: string | null;
  upstreamReferralEventId?: string | null;
  ancestryChain?: Array<{ scoutId: string; handle: string; eventId?: string | null }>;
  lifecycleStatus?: ReferralLifecycleStatus;
  deliveryStatus?: ReferralDeliveryStatus;
  viewingStatus?: ReferralViewingStatus;
  attributionStatus?: ReferralAttributionStatus;
  derivedPurchaseStatus?: ReferralPurchaseStatus;
  messageModerationStatus?: ReferralMessageModerationStatus;
  archivedAt?: string | null;
  withdrawnAt?: string | null;
  restrictedAt?: string | null;
  restrictionReason?: string | null;
  deliveredAt?: string | null;
  openedAt?: string | null;
  viewCount?: number;
  forwardingCount?: number;
  recipientClaimCount?: number;
}

export type OrderFulfilmentStatus =
  | 'Paid'
  | 'Processing'
  | 'Dispatched'
  | 'Delivered'
  | 'Completed'
  | 'Disputed'
  | 'Refunded';

export interface OrderAddressChangeRequestDTO {
  id: string;
  orderId: string;
  buyerUserId: string;
  sellerUserId: string;
  previousAddressSnapshot: DeliveryAddressSnapshot | null;
  requestedAddressSnapshot: DeliveryAddressSnapshot;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewedBy: string | null;
  reviewerNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export interface MarketplaceOrder {
  id: string;
  orderGroupId?: string | null;
  checkoutSessionId?: string | null;
  buyerScoutId: string;
  buyerDisplayName: string;
  productListingId: string;
  productTitle: string;
  sellerScoutId: string;
  sellerName: string;
  quantity: number;
  eligibleMerchandiseKobo: number;
  deliveryFeeKobo: number;
  taxKobo?: number;
  totalChargedKobo: number;
  deliveryMethod?: DeliveryMethod;
  deliveryAddressSnapshot?: DeliveryAddressSnapshot | null;
  pickupArea?: string | null;
  attributionType: 'direct' | 'referral_card';
  referralEventId: string | null;
  fulfilmentStatus: OrderFulfilmentStatus;
  fulfilmentDeadline: string;
  deliveredAt?: string | null;
  buyerConfirmedAt?: string | null;
  buyerConfirmationDueAt?: string | null;
  completedAt?: string | null;
  createdAt: string;
  commissionSnapshot: CommissionBreakdown;
  termsSnapshot?: ListingTermsSnapshot | null;
  pendingAddressChangeRequest?: OrderAddressChangeRequestDTO | null;
  addressChangeRequests?: OrderAddressChangeRequestDTO[];
}

export type LedgerEntryStatus = 'Pending' | 'Available' | 'On Hold' | 'Paid' | 'Reversed';

export interface LedgerEntry {
  id: string;
  reference: string;
  orderId: string;
  referralEventId: string | null;
  beneficiaryScoutId: string;
  generation: number;
  fractionLabel: string;
  amountKobo: number;
  status: LedgerEntryStatus;
  ruleVersion: string;
  description: string;
  createdAt: string;
  linkedToReference?: string;
}

export interface DownstreamGenerationStat {
  generation: number;
  scoutCount: number;
  eligibleCount: number;
  sampleHandles: string[];
  scheduleFractionAtFullDepth: string;
}

export interface SupportAttachmentDTO {
  path: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
}

export interface SupportCaseMessageDTO {
  id: string;
  caseId: string;
  authorUserId: string;
  authorRole: 'USER' | 'SUPPORT' | 'SELLER';
  message: string;
  attachments: SupportAttachmentDTO[];
  createdAt: string;
}

export interface SupportCase {
  id: string;
  userId: string;
  topic: SupportTopicCode;
  subject: string;
  details: string;
  orderId?: string | null;
  orderItemId?: string | null;
  productListingId?: string | null;
  sellerScoutId?: string | null;
  attachments?: SupportAttachmentDTO[];
  messages?: SupportCaseMessageDTO[];
  status: 'Open' | 'Under Review' | 'Resolved';
  updatedAt?: string;
  createdAt: string;
}

export interface BuyerAddressDTO {
  id: string;
  userId: string;
  label: string;
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  lga: string;
  landmark: string | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItemDTO {
  id: string;
  productListingId: string;
  productTitle: string;
  productImageUrl: string;
  category: string;
  sellerProfileId: string;
  sellerScoutId: string;
  sellerName: string;
  sellerCity: string;
  quantity: number;
  selectedVariantLabel: string | null;
  attributionType: 'direct' | 'referral_card';
  referralEventId: string | null;
  referralSenderHandle: string | null;
  referralValid: boolean;
  referralInvalidReason: string | null;
  unitPriceKoboAtAdd: number;
  currentUnitPriceKobo: number;
  deliveryFeeKoboAtAdd: number;
  currentDeliveryFeeKobo: number;
  priceChanged: boolean;
  currentStock: number;
  stockInsufficient: boolean;
  isUnavailable: boolean;
  unavailableReason: string | null;
  pickupAvailable: boolean;
  pickupArea: string | null;
  deliveryCoverageStates: string[];
  expiresAt: string;
  createdAt: string;
}

export interface CartSummaryDTO {
  items: CartItemDTO[];
  itemCount: number;
  totalUnits: number;
  merchandiseSubtotalKobo: number;
  estimatedDeliveryKobo: number;
  taxKobo: number;
  estimatedTotalKobo: number;
  hasPriceChanges: boolean;
  hasAvailabilityIssues: boolean;
  hasExpiredReferrals: boolean;
}

export interface CheckoutSessionDTO {
  id: string;
  userId: string;
  source: 'direct_buy' | 'cart';
  status: 'ACTIVE' | 'EXPIRED' | 'COMPLETED' | 'CANCELLED';
  deliveryMethod: DeliveryMethod;
  addressId: string | null;
  deliveryAddressSnapshot: DeliveryAddressSnapshot | null;
  itemsSnapshot: Array<{
    productListingId: string;
    productTitle: string;
    sellerProfileId: string;
    sellerName: string;
    quantity: number;
    selectedVariantLabel: string | null;
    unitPriceKobo: number;
    deliveryFeeKobo: number;
    merchandiseSubtotalKobo: number;
    attributionType: 'direct' | 'referral_card';
    referralEventId: string | null;
  }>;
  merchandiseSubtotalKobo: number;
  deliveryTotalKobo: number;
  taxKobo: number;
  totalKobo: number;
  priceOrStockWarning: string | null;
  expiresAt: string;
  completedAt: string | null;
  createdAt: string;
}

export interface NotificationPreferenceDTO {
  categoryCode: string;
  label: string;
  description: string;
  isEssential: boolean;
  inAppEnabled: boolean;
  emailEnabled: boolean;
}

export interface BuyerOrderDetailDTO {
  order: MarketplaceOrder;
  listingImageUrl: string | null;
  listingCategory: string | null;
  listingPickupAvailable: boolean;
  listingPickupArea: string | null;
  listingDeliveryStates: string[];
  supportCases: SupportCase[];
}

export interface PaginatedBuyerOrdersResult {
  orders: MarketplaceOrder[];
  summary: {
    allCount: number;
    inProgressCount: number;
    awaitingConfirmationCount: number;
    completedCount: number;
    disputedOrRefundedCount: number;
  };
  nextCursor: string | null;
  hasMore: boolean;
  totalCount: number;
}

export interface PlatformNotification {
  id: string;
  userId: string;
  category: string;
  title: string;
  body: string;
  actionUrl?: string | null;
  createdAt: string;
  isRead: boolean;
  read: boolean;
  readAt?: string | null;
}

export interface WalletSummary {
  pendingKobo: number;
  availableKobo: number;
  onHoldKobo: number;
  paidKobo: number;
  reversedKobo: number;
  minimumPayoutKobo: number;
  nextPayoutDate: string;
  precedingMonthAvailableKobo: number;
  eligibleForNextPayout: boolean;
  pendingWithdrawalKobo?: number;
  withdrawableNowKobo?: number;
  currentMonthAvailableKobo?: number;
  activeOffsetKobo?: number;
}

export interface ActiveScoutDTO {
  id: string;
  email: string;
  handle: string;
  displayName: string;
  avatarUrl?: string | null;
  bio: string | null;
  city: string;
  locationLga?: string | null;
  accountCreatedAt?: string;
  preferredCategories: string[];
  accountStatus: AccountStatus;
  restrictionReason: string | null;
  termsAcceptedAt?: string | null;
  privacyAcknowledgedAt?: string | null;
  emailVerifiedAt?: string | null;
  lastReauthenticatedAt?: string | null;
  withdrawalCooldownUntil?: string | null;
  mfaEnabled: boolean;
  invitePolicy: InvitationPolicy;
  muteReferrals: boolean;
  profileVisibility: ProfileVisibility;
  kycVerified: boolean;
  bankVerified: boolean;
  bankSummary: string;
  isSeller: boolean;
  sellerRole: SellerTeamRole | null;
  sellerPermissions: SellerTeamPermissions | null;
  sellerProfile: SellerProfileRecord | null;
  sellerRegistrationDraft: Record<string, unknown> | null;
  sellerVerificationStatus: VerificationStatus;
  verifications: VerificationRecord[];
  teamMembers: Array<
    SellerTeamMemberRecord & {
      username: string;
      displayName: string;
      email: string;
    }
  >;
  pendingTeamInvitations: PendingTeamInvitationDTO[];
  subscriptionTransactions: SellerSubscriptionTransactionDTO[];
  adminRole: AdminRole | null;
  sellerPlan: SellerPlanId;
  activeRestrictions: ActiveRestrictionDTO[];
  governanceAppeals: GovernanceAppealDTO[];
  closureAssessment: ClosureAssessmentDTO;
}

export interface AccountRecoveryRequestDTO {
  id: string;
  targetUserId: string | null;
  targetHandle: string | null;
  claimedEmail: string;
  claimedUsername: string | null;
  contactEmailForUpdates: string;
  reason: string;
  evidencePaths: string[];
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'RECOMMENDED_APPROVAL' | 'APPROVED' | 'REJECTED';
  reviewedBy: string | null;
  reviewedByHandle: string | null;
  reviewerNotes: string | null;
  reviewedAt: string | null;
  approvedBy: string | null;
  approvedByHandle: string | null;
  approvalNotes: string | null;
  approvedAt: string | null;
  createdAt: string;
}

export interface NigerianStateDTO {
  code: string;
  name: string;
  geoZone: string;
}

export interface NigerianLgaDTO {
  id: string;
  stateCode: string;
  stateName: string;
  lgaName: string;
}

export interface ListingCategoryDTO {
  id: string;
  parentId?: string | null;
  name: string;
  slug: string;
  description: string | null;
  specSchema?: CategorySpecSchema;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface AdminManagedListingRow {
  id: string;
  productId: string;
  title: string;
  shortDescription: string | null;
  category: string;
  subcategory: string | null;
  brand: string | null;
  modelNumber: string | null;
  condition: string;
  priceKobo: number;
  deliveryFeeKobo: number;
  stock: number;
  availabilityStatus: ListingAvailabilityStatus;
  status: ProductListing['status'];
  moderationStatus: ListingModerationStatus;
  moderationNotes: string | null;
  moderatedBy: string | null;
  moderatedAt: string | null;
  sellerProfileId: string;
  sellerScoutId: string;
  sellerName: string;
  sellerHandle: string;
  sellerCity: string;
  imageUrl: string;
  daysRemaining: number;
  expiresAt: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformPolicyDTO {
  id: string;
  slug: string;
  title: string;
  summary: string;
  contentMarkdown: string;
  version: string;
  effectiveDate: string;
  isPublished: boolean;
  updatedBy: string | null;
  updatedAt: string;
}

export interface HelpArticleDTO {
  id: string;
  slug: string;
  category: HelpArticleCategory;
  title: string;
  summary: string;
  bodyMarkdown: string;
  audienceRole: HelpAudienceRole;
  sortOrder: number;
  isPublished: boolean;
  updatedAt: string;
}

export interface ScoutCategorySaleItem {
  listingId: string;
  title: string;
  imageUrl: string;
  category: string;
  unitsSold: number;
  isCurrentlyParticipating: boolean;
  status: ProductListing['status'];
}

export interface NairaScoutSnapshot {
  authenticated: boolean;
  dbConfigured: boolean;
  supabaseConfigured: boolean;
  activeScout: ActiveScoutDTO | null;
  products: ProductListing[];
  sellerListings: ProductListing[];
  scoutsList: ScoutsListContact[];
  invitations: ScoutsListInvitation[];
  blockedUsers: Array<{ userId: string; username: string; displayName: string; createdAt: string }>;
  mutedScouts?: MutedScoutDTO[];
  relationshipHistory?: RelationshipHistoryEntryDTO[];
  suggestedScouts?: PublicScoutProfileDTO[];
  referralsInbox: ProductReferralEvent[];
  sentReferrals: ProductReferralEvent[];
  orders: MarketplaceOrder[];
  ledgerEntries: LedgerEntry[];
  wallet: WalletSummary;
  upstreamAncestry: AncestorNode[];
  downstreamGenerations: DownstreamGenerationStat[];
  sellerStats: {
    activeListingsCount: number;
    draftListingsCount: number;
    monthlyPublicationsUsed: number;
    publicationCycleStart?: string;
    publicationCycleEnd?: string;
    publicationCycleLabel?: string;
    directOrdersCount: number;
    referralOrdersCount: number;
    eligibleMerchandiseKobo: number;
    marketplaceCommissionKobo: number;
    referralPoolGeneratedKobo: number;
    netSellerProceedsKobo: number;
  };
  notifications: PlatformNotification[];
  supportCases: SupportCase[];
  cartCount?: number;
  buyerAddresses?: BuyerAddressDTO[];
  buyerNotificationPreferences?: NotificationPreferenceDTO[];
  allScoutsDirectory: PublicScoutProfileDTO[];
  states: NigerianStateDTO[];
  lgas: NigerianLgaDTO[];
  categories: ListingCategoryDTO[];
  platformPolicies: PlatformPolicyDTO[];
}

// ============================================================================
// INTERNAL POSTGRESQL HELPERS
// ============================================================================

const globalForFoundationSeed = globalThis as unknown as {
  __nsFoundationSeeded?: Promise<void>;
};

async function ensureTablesReady(db: NairaScoutDb) {
  try {
    await ensureCommerceTables((q) => db.execute(q));
    if (!globalForFoundationSeed.__nsFoundationSeeded) {
      globalForFoundationSeed.__nsFoundationSeeded = (async () => {
        for (const policy of DEFAULT_PLATFORM_POLICIES_SEED) {
          await db
            .insert(platformPolicies)
            .values({
              slug: policy.slug,
              title: policy.title,
              summary: policy.summary,
              contentMarkdown: policy.contentMarkdown,
              version: policy.version,
              effectiveDate: new Date(policy.effectiveDate),
              isPublished: policy.isPublished,
            })
            .onConflictDoNothing({ target: platformPolicies.slug });
        }
        for (const article of DEFAULT_HELP_ARTICLES_SEED) {
          await db
            .insert(helpArticles)
            .values({
              slug: article.slug,
              category: article.category,
              title: article.title,
              summary: article.summary,
              bodyMarkdown: article.bodyMarkdown,
              audienceRole: article.audienceRole,
              sortOrder: article.sortOrder,
              isPublished: article.isPublished,
            })
            .onConflictDoNothing({ target: helpArticles.slug });
        }
        // NS-UI-320, NS-UI-321, NS-UI-334, NS-UI-339, NS-UI-342, NS-UI-350: Idempotently update existing DB copy
        await db.execute(sql`
          UPDATE public.platform_policies
          SET
            title = REPLACE(REPLACE(title, 'Programme Rules', 'Program Guide'), 'NairaScout', 'Nairascout'),
            summary = REPLACE(summary, 'NairaScout', 'Nairascout'),
            content_markdown = REPLACE(
              REPLACE(
                REPLACE(
                  REPLACE(
                    REPLACE(
                      REPLACE(
                        REPLACE(
                          REPLACE(
                            REPLACE(
                              REPLACE(
                                content_markdown,
                                '**No earning limits.** Earn way more from people in your referral network who find buyers for products you recommend.',
                                '**Nairascout… No more see finish** Make money discovering products worth sharing.'
                              ),
                              'Every product post you share to your contacts is one more product you can earn from when somebody buys the product after seeing it from a contact of your contact. No need to be a vendor. No need to convince anybody to buy. Simply become one among a connected line of persons through whom the product reaches the buyer. That''s how you earn a share of the commission on every sale.',
                              'Make money discovering products worth sharing.'
                            ),
                            'You earn a share of the commission on every product sale we can trace from the buyer to you through a straight-line chain of 13 referrals.',
                            'Make money discovering products worth sharing.'
                          ),
                          'Share the opportunity',
                          'No more see finish'
                        ),
                        'No earning limits.',
                        'No more see finish'
                      ),
                      'Share more, earn more.',
                      'No more see finish'
                    ),
                    'Share more, earn more',
                    'No more see finish'
                  ),
                  'Traceable REFER Events:',
                  'Traceable Share Events:'
                ),
                'Accounts → Support',
                'Support in the footer'
              ),
              'NairaScout',
              'Nairascout'
            ),
            updated_at = NOW()
          WHERE title LIKE '%Programme Rules%'
             OR title LIKE '%NairaScout%'
             OR summary LIKE '%NairaScout%'
             OR content_markdown LIKE '%NairaScout%'
             OR content_markdown LIKE '%No earning limits%'
             OR content_markdown LIKE '%Share more, earn more%'
             OR content_markdown LIKE '%Share the opportunity%'
             OR content_markdown LIKE '%straight-line chain of 13 referrals%'
             OR content_markdown LIKE '%Every product post you share%'
             OR content_markdown LIKE '%Traceable REFER%'
             OR content_markdown LIKE '%Accounts → Support%';
        `);
        await db.execute(sql`
          UPDATE public.help_articles
          SET
            title = REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(title, 'One Identity, No Earning Limits', 'No More See Finish'), 'Share More, Earn More', 'No More See Finish'), 'Share the Opportunity', 'No More See Finish'), 'Share more, earn more', 'No more see finish'), 'NairaScout', 'Nairascout'),
            summary = REPLACE(REPLACE(REPLACE(summary, 'Sprawl', 'Growth Plus'), 'REFER', 'Share'), 'NairaScout', 'Nairascout'),
            body_markdown = REPLACE(
              REPLACE(
                REPLACE(
                  REPLACE(
                    REPLACE(
                      REPLACE(
                        REPLACE(
                          REPLACE(
                            REPLACE(
                              REPLACE(
                                REPLACE(
                                  REPLACE(
                                    body_markdown,
                                    'Sprawl',
                                    'Growth Plus'
                                  ),
                                  '**No earning limits.** Earn way more from people in your referral network who find buyers for products you recommend.',
                                  '**Nairascout… No more see finish** Make money discovering products worth sharing.'
                                ),
                                'Every product post you share to your contacts is one more product you can earn from when somebody buys the product after seeing it from a contact of your contact. No need to be a vendor. No need to convince anybody to buy. Simply become one among a connected line of persons through whom the product reaches the buyer. That''s how you earn a share of the commission on every sale.',
                                'Make money discovering products worth sharing.'
                              ),
                              'You earn a share of the commission on every product sale we can trace from the buyer to you through a straight-line chain of 13 referrals.',
                              'Make money discovering products worth sharing.'
                            ),
                            'Share the opportunity',
                            'No more see finish'
                          ),
                          'No earning limits.',
                          'No more see finish'
                        ),
                        'Share more, earn more.',
                        'No more see finish'
                      ),
                      'Share more, earn more',
                      'No more see finish'
                    ),
                    '**Referral Card** (\`REFER\`)',
                    '**Referral Card** (**Share**)'
                  ),
                  'Always use **REFER**',
                  'Always use **Share**'
                ),
                'Accounts → Support',
                'Support in the footer'
              ),
              'NairaScout',
              'Nairascout'
            ),
            updated_at = NOW()
          WHERE summary LIKE '%Sprawl%'
             OR title LIKE '%NairaScout%'
             OR title LIKE '%Share the Opportunity%'
             OR summary LIKE '%NairaScout%'
             OR body_markdown LIKE '%NairaScout%'
             OR title LIKE '%Share More, Earn More%'
             OR body_markdown LIKE '%Sprawl%'
             OR body_markdown LIKE '%No earning limits%'
             OR body_markdown LIKE '%Share more, earn more%'
             OR body_markdown LIKE '%Share the opportunity%'
             OR body_markdown LIKE '%straight-line chain of 13 referrals%'
             OR body_markdown LIKE '%Every product post you share%'
             OR body_markdown LIKE '%REFER%'
             OR body_markdown LIKE '%Accounts → Support%';

          UPDATE public.product_listings
          SET return_policy = REPLACE(return_policy, 'NairaScout', 'Nairascout')
          WHERE return_policy LIKE '%NairaScout%';
        `);
      })().catch((seedErr) => {
        globalForFoundationSeed.__nsFoundationSeeded = undefined;
        throw seedErr;
      });
    }
    await globalForFoundationSeed.__nsFoundationSeeded;
  } catch (err) {
    const formatted = formatPostgresError(err);
    console.error('[PostgreSQL DDL Error] ensureCommerceTables failed:', formatted, err);
    throw err;
  }
}

function safeIsoString(value: unknown, fallback: string = new Date(0).toISOString()): string {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? fallback : value.toISOString();
  }
  if (typeof value === 'string' && value.trim()) {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString();
  }
  return fallback;
}

function safeNullableIsoString(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  if (typeof value === 'string' && value.trim()) {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString();
  }
  return null;
}

function safeTimeMs(value: unknown): number {
  if (value instanceof Date) {
    const t = value.getTime();
    return Number.isNaN(t) ? 0 : t;
  }
  if (typeof value === 'string' && value.trim()) {
    const t = new Date(value).getTime();
    return Number.isNaN(t) ? 0 : t;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  return 0;
}

function normalizeCommissionBreakdown(
  raw: CommissionBreakdown | null | undefined,
  eligibleMerchandiseKobo = 0
): CommissionBreakdown {
  const safeMerch = Math.max(0, Math.round(Number(eligibleMerchandiseKobo || 0)));
  if (!raw || typeof raw !== 'object') {
    const mkt = Math.round(safeMerch * 0.1);
    return {
      ruleVersion: COMMISSION_RULE_VERSION,
      eligibleMerchandiseKobo: safeMerch,
      marketplaceCommissionRateBps: 1000,
      marketplaceCommissionKobo: mkt,
      sellerProceedsKobo: safeMerch - mkt,
      referralPoolRateBps: 2000,
      referralPoolKobo: 0,
      actualAncestryDepth: 0,
      scheduleName: 'Direct Marketplace (0% Referral)',
      allocations: [],
      totalAllocatedKobo: 0,
      undistributedRetainedKobo: 0,
      nairaScoutNetRetainedKobo: mkt,
    };
  }
  return {
    ruleVersion: raw.ruleVersion || COMMISSION_RULE_VERSION,
    eligibleMerchandiseKobo: Number(raw.eligibleMerchandiseKobo ?? safeMerch),
    marketplaceCommissionRateBps: Number(raw.marketplaceCommissionRateBps ?? 1000),
    marketplaceCommissionKobo: Number(raw.marketplaceCommissionKobo ?? 0),
    sellerProceedsKobo: Number(raw.sellerProceedsKobo ?? 0),
    referralPoolRateBps: Number(raw.referralPoolRateBps ?? 2000),
    referralPoolKobo: Number(raw.referralPoolKobo ?? 0),
    actualAncestryDepth: Number(raw.actualAncestryDepth ?? 0),
    scheduleName: raw.scheduleName || 'Commission Schedule',
    allocations: Array.isArray(raw.allocations) ? raw.allocations : [],
    totalAllocatedKobo: Number(raw.totalAllocatedKobo ?? 0),
    undistributedRetainedKobo: Number(raw.undistributedRetainedKobo ?? 0),
    nairaScoutNetRetainedKobo: Number(raw.nairaScoutNetRetainedKobo ?? 0),
  };
}

function emptyWallet(): WalletSummary {
  return {
    pendingKobo: 0,
    availableKobo: 0,
    onHoldKobo: 0,
    paidKobo: 0,
    reversedKobo: 0,
    minimumPayoutKobo: 500000,
    nextPayoutDate: '2026-12-15',
    precedingMonthAvailableKobo: 0,
    eligibleForNextPayout: false,
  };
}

function emptyDownstreamStats(): DownstreamGenerationStat[] {
  const fullSchedule = selectCommissionSchedule(13).entries;
  return Array.from({ length: 13 }, (_, idx) => ({
    generation: idx + 1,
    scoutCount: 0,
    eligibleCount: 0,
    sampleHandles: [],
    scheduleFractionAtFullDepth: fullSchedule[idx]?.label ?? '—',
  }));
}

async function computeWalletFromDb(
  db: NairaScoutDb,
  scoutId: string,
  verifRows: Array<typeof verificationRecords.$inferSelect>
): Promise<WalletSummary> {
  const entries = await db
    .select()
    .from(commissionLedgerEntries)
    .where(eq(commissionLedgerEntries.beneficiaryScoutId, scoutId))
    .orderBy(desc(commissionLedgerEntries.createdAt));

  const rootStates = new Map<
    string,
    { status: LedgerEntryStatus; amountKobo: number; statusAt: Date }
  >();
  for (const entry of [...entries].reverse()) {
    const key = entry.linkedToReference || entry.reference;
    rootStates.set(key, {
      status: entry.status as LedgerEntryStatus,
      amountKobo: Number(entry.amountKobo),
      statusAt: entry.createdAt instanceof Date ? entry.createdAt : new Date(entry.createdAt),
    });
  }

  // Approved Decision A5 (PRD Module 13 Section 3.10): Preceding calendar month cutoff in Africa/Lagos
  const lagosMonthStart = getLagosCurrentMonthStartUtc();

  let pendingKobo = 0;
  let availableKobo = 0;
  let precedingMonthAvailableKobo = 0;
  let currentMonthAvailableKobo = 0;
  let onHoldKobo = 0;
  let paidKobo = 0;
  let reversedKobo = 0;

  for (const state of rootStates.values()) {
    if (state.status === 'Pending') pendingKobo += state.amountKobo;
    else if (state.status === 'Available') {
      availableKobo += state.amountKobo;
      if (state.statusAt.getTime() < lagosMonthStart.getTime()) {
        precedingMonthAvailableKobo += state.amountKobo;
      } else {
        currentMonthAvailableKobo += state.amountKobo;
      }
    } else if (state.status === 'On Hold') onHoldKobo += state.amountKobo;
    else if (state.status === 'Paid') paidKobo += state.amountKobo;
    else if (state.status === 'Reversed') reversedKobo += state.amountKobo;
  }

  const kycOk = verifRows.some(
    (v) => v.category === 'IDENTITY' && normalizeVerificationStatus(v.status) === 'VERIFIED'
  );
  const bankOk = verifRows.some(
    (v) => v.category === 'PAYOUT_BANK' && normalizeVerificationStatus(v.status) === 'VERIFIED'
  );
  const minimumPayoutKobo = 500000;

  let pendingWithdrawalKobo = 0;
  try {
    const wrRows = await db
      .select({ amountKobo: withdrawalRequests.amountKobo, status: withdrawalRequests.status })
      .from(withdrawalRequests)
      .where(
        and(
          eq(withdrawalRequests.userId, scoutId),
          inArray(withdrawalRequests.status, ['PENDING', 'PROCESSING'])
        )
      );
    pendingWithdrawalKobo = wrRows.reduce((s, r) => s + Number(r.amountKobo), 0);
  } catch {
    pendingWithdrawalKobo = 0;
  }

  // Approved Decision B10: Deduct active post-payout recovery obligations rather than negative wallet balance
  let activeOffsetKobo = 0;
  try {
    const offRows = await db
      .select({ remainingAmountKobo: commissionPayoutOffsets.remainingAmountKobo })
      .from(commissionPayoutOffsets)
      .where(
        and(
          eq(commissionPayoutOffsets.beneficiaryScoutId, scoutId),
          inArray(commissionPayoutOffsets.status, ['PAYOUT_OFFSET_PENDING', 'PARTIALLY_SETTLED'])
        )
      );
    activeOffsetKobo = offRows.reduce((s, r) => s + Number(r.remainingAmountKobo), 0);
  } catch {
    activeOffsetKobo = 0;
  }

  const withdrawableNowKobo = Math.max(
    0,
    precedingMonthAvailableKobo - pendingWithdrawalKobo - activeOffsetKobo
  );

  return {
    pendingKobo,
    availableKobo,
    onHoldKobo,
    paidKobo,
    reversedKobo,
    minimumPayoutKobo,
    nextPayoutDate: getLagosNextPayoutBusinessDate(),
    precedingMonthAvailableKobo,
    eligibleForNextPayout: withdrawableNowKobo >= minimumPayoutKobo && kycOk && bankOk,
    pendingWithdrawalKobo,
    withdrawableNowKobo,
    currentMonthAvailableKobo,
    activeOffsetKobo,
  };
}

async function buildAncestryChainFromDb(
  db: NairaScoutDb,
  scoutId: string
): Promise<AncestorNode[]> {
  const allAncestry = await db.select().from(referralAncestry);
  const allUsers = await db.select().from(users);
  const allScouts = await db.select().from(scoutProfiles);

  const ancestryByScout = new Map(allAncestry.map((a) => [a.scoutUserId, a]));
  const userMap = new Map(allUsers.map((u) => [u.id, u]));
  const scoutMap = new Map(allScouts.map((s) => [s.userId, s]));

  const chain: AncestorNode[] = [];
  const visited = new Set<string>([scoutId]);
  let currentId = ancestryByScout.get(scoutId)?.directReferrerId ?? null;
  let gen = 1;

  while (currentId && gen <= 13 && !visited.has(currentId)) {
    visited.add(currentId);
    const scout = scoutMap.get(currentId);
    const user = userMap.get(currentId);
    if (!scout || !user) break;

    const isEligible = user.accountStatus === 'ACTIVE';
    chain.push({
      generation: gen,
      scoutId: scout.userId,
      handle: scout.username,
      displayName: scout.displayName,
      eligible: isEligible,
      ineligibilityReason: isEligible
        ? undefined
        : `Account status: ${user.accountStatus} (slot retained at ₦0.00)`,
    });

    currentId = ancestryByScout.get(currentId)?.directReferrerId ?? null;
    gen += 1;
  }

  return chain;
}

async function computeDownstreamFromDb(
  db: NairaScoutDb,
  scoutId: string
): Promise<DownstreamGenerationStat[]> {
  const allAncestry = await db.select().from(referralAncestry);
  const allUsers = await db.select().from(users);
  const allScouts = await db.select().from(scoutProfiles);

  const userMap = new Map(allUsers.map((u) => [u.id, u]));
  const scoutMap = new Map(allScouts.map((s) => [s.userId, s]));
  const childrenByParent = new Map<string, string[]>();

  for (const row of allAncestry) {
    if (!row.directReferrerId) continue;
    const list = childrenByParent.get(row.directReferrerId) ?? [];
    list.push(row.scoutUserId);
    childrenByParent.set(row.directReferrerId, list);
  }

  const fullSchedule = selectCommissionSchedule(13).entries;
  const stats: DownstreamGenerationStat[] = [];
  let frontier: string[] = [scoutId];

  for (let gen = 1; gen <= 13; gen++) {
    const nextFrontier: string[] = [];
    for (const parentId of frontier) {
      const children = childrenByParent.get(parentId) ?? [];
      nextFrontier.push(...children);
    }

    const eligible = nextFrontier.filter((id) => userMap.get(id)?.accountStatus === 'ACTIVE');
    const handles =
      gen <= 2
        ? nextFrontier
            .slice(0, 4)
            .map((id) => `@${scoutMap.get(id)?.username ?? 'scout'}`)
        : [];

    stats.push({
      generation: gen,
      scoutCount: nextFrontier.length,
      eligibleCount: eligible.length,
      sampleHandles: handles,
      scheduleFractionAtFullDepth: fullSchedule[gen - 1]?.label ?? '—',
    });

    frontier = nextFrontier;
  }

  return stats;
}

// NS-E10.4: Compute accurate workingWithCount (distinct product referral chains participated in) and commission-attributable totalSoldUnits (deduplicated per orderId)
function computeScoutE10MetricsMap(
  refRows: Array<{
    productListingId: string;
    senderScoutId: string;
    recipientScoutId: string | null;
  }>,
  orderRows: Array<{
    id: string;
    productListingId: string;
    quantity: number;
    fulfilmentStatus: string;
    commissionSnapshot: CommissionBreakdown | null;
  }>
): Map<string, { workingWithCount: number; totalSoldUnits: number }> {
  const listingsByScout = new Map<string, Set<string>>();
  const ordersByScout = new Map<string, Set<string>>();
  const unitsByScout = new Map<string, number>();

  for (const r of refRows) {
    if (!listingsByScout.has(r.senderScoutId)) listingsByScout.set(r.senderScoutId, new Set());
    listingsByScout.get(r.senderScoutId)!.add(r.productListingId);

    if (r.recipientScoutId) {
      if (!listingsByScout.has(r.recipientScoutId)) {
        listingsByScout.set(r.recipientScoutId, new Set());
      }
      listingsByScout.get(r.recipientScoutId)!.add(r.productListingId);
    }
  }

  for (const o of orderRows) {
    if (o.fulfilmentStatus === 'Refunded') continue;
    const allocs = o.commissionSnapshot?.allocations ?? [];
    for (const alloc of allocs) {
      if (!alloc?.scoutId || !alloc.eligible || Number(alloc.amountKobo) <= 0) continue;
      if (!listingsByScout.has(alloc.scoutId)) listingsByScout.set(alloc.scoutId, new Set());
      listingsByScout.get(alloc.scoutId)!.add(o.productListingId);

      if (!ordersByScout.has(alloc.scoutId)) ordersByScout.set(alloc.scoutId, new Set());
      const seenOrders = ordersByScout.get(alloc.scoutId)!;
      if (!seenOrders.has(o.id)) {
        seenOrders.add(o.id);
        unitsByScout.set(
          alloc.scoutId,
          (unitsByScout.get(alloc.scoutId) ?? 0) + Math.max(0, Number(o.quantity || 0))
        );
      }
    }
  }

  const out = new Map<string, { workingWithCount: number; totalSoldUnits: number }>();
  const allIds = new Set([...listingsByScout.keys(), ...unitsByScout.keys()]);
  for (const uid of allIds) {
    out.set(uid, {
      workingWithCount: listingsByScout.get(uid)?.size ?? 0,
      totalSoldUnits: unitsByScout.get(uid) ?? 0,
    });
  }
  return out;
}

// NS-PRD11-011 & NS-PRD11-018: Notification preference & per-Scout notification-only mute gate
async function emitModule11Notification(
  txOrDb: NairaScoutDb | Parameters<Parameters<NairaScoutDb['transaction']>[0]>[0],
  input: {
    userId: string;
    categoryCode:
      | 'SCOUT_REFERRAL_ACTIVITY'
      | 'SCOUT_INVITATIONS_RECEIVED'
      | 'SCOUT_INVITATIONS_SENT_UPDATES'
      | 'SCOUT_RELATIONSHIPS'
      | 'SCOUT_RELATIONSHIP_CHANGES'
      | 'SCOUT_SAFETY_SECURITY';
    actorScoutId?: string | null;
    title: string;
    body: string;
    actionUrl?: string;
  }
): Promise<boolean> {
  const spec = BUYER_NOTIFICATION_GROUPS.find((g) => g.code === input.categoryCode);
  const isEssential = Boolean(spec?.isEssential);

  if (!isEssential) {
    try {
      const prefRows = await txOrDb
        .select({ inAppEnabled: notificationPreferences.inAppEnabled })
        .from(notificationPreferences)
        .where(
          and(
            eq(notificationPreferences.userId, input.userId),
            eq(notificationPreferences.categoryCode, input.categoryCode)
          )
        )
        .limit(1);
      const enabled = prefRows[0]?.inAppEnabled ?? spec?.defaultInApp ?? true;
      if (!enabled) return false;
    } catch {
      // Fallback to default on missing pref row
    }

    // Per-Scout notification-only mute suppresses referral/invitation notices from muted Scout without blocking delivery
    if (
      input.actorScoutId &&
      (input.categoryCode === 'SCOUT_REFERRAL_ACTIVITY' ||
        input.categoryCode === 'SCOUT_INVITATIONS_RECEIVED')
    ) {
      try {
        const mutedRows = await txOrDb
          .select({ status: mutedScouts.status })
          .from(mutedScouts)
          .where(
            and(
              eq(mutedScouts.muterId, input.userId),
              eq(mutedScouts.mutedUserId, input.actorScoutId),
              eq(mutedScouts.status, 'ACTIVE')
            )
          )
          .limit(1);
        if (mutedRows.length > 0) {
          return false;
        }
      } catch {
        // Ignore if table missing
      }
    }
  }

  await txOrDb.insert(notifications).values({
    userId: input.userId,
    category: input.categoryCode,
    title: input.title,
    body: input.body,
    actionUrl: input.actionUrl || '/network/scouts',
    isRead: false,
  });
  return true;
}

async function recordRelationshipHistoryTx(
  txOrDb: NairaScoutDb | Parameters<Parameters<NairaScoutDb['transaction']>[0]>[0],
  entries: Array<{
    userId: string;
    otherUserId: string;
    relationshipId?: string | null;
    invitationId?: string | null;
    eventType: string;
    actorId?: string | null;
    reason?: string | null;
    metadata?: Record<string, unknown>;
  }>
) {
  if (entries.length === 0) return;
  try {
    await txOrDb.insert(relationshipHistory).values(
      entries.map((e) => ({
        userId: e.userId,
        otherUserId: e.otherUserId,
        relationshipId: e.relationshipId ?? null,
        invitationId: e.invitationId ?? null,
        eventType: e.eventType,
        actorId: e.actorId ?? null,
        reason: e.reason ?? null,
        metadata: e.metadata ?? {},
      }))
    );
  } catch (err) {
    console.error('[recordRelationshipHistoryTx] failed:', formatPostgresError(err), err);
  }
}

// ============================================================================
// ATOMIC SIGNUP / FIRST-LOGIN PROVISIONING (DRIZZLE POSTGRES TRANSACTION)
// ============================================================================

// NS-ACC-001, NS-ACC-017, NS-AUT-002 & NS-REF-001: Idempotent unified PostgreSQL user provisioning + PENDING_ACTIVATION & CLOSED guards
export async function ensureUserProvisionedInDb(
  identity: SupabaseSessionIdentity,
  input?: {
    displayName?: string;
    username?: string;
    locationState?: string;
    referralEventId?: string | null;
    referralScoutUsername?: string | null;
    referralCode?: string | null;
    termsAccepted?: boolean;
    termsAcceptedAt?: string;
    privacyAcknowledgedAt?: string;
  }
): Promise<{ createdNew: boolean; userId: string; accountStatus: AccountStatus }> {
  const db = requireDb();
  await ensureTablesReady(db);

  const normalizedEmail = identity.email.trim().toLowerCase();
  const isEmailConfirmed = Boolean(identity.emailConfirmedAt);
  const confirmedAtDate = identity.emailConfirmedAt ? new Date(identity.emailConfirmedAt) : null;

  const [existingUser, existingByEmail, existingProfile, existingAncestry] = await Promise.all([
    db
      .select({
        id: users.id,
        accountStatus: users.accountStatus,
        emailVerifiedAt: users.emailVerifiedAt,
        termsAcceptedAt: users.termsAcceptedAt,
      })
      .from(users)
      .where(eq(users.id, identity.userId))
      .limit(1),
    db
      .select({ id: users.id, accountStatus: users.accountStatus })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1),
    db
      .select({ userId: scoutProfiles.userId })
      .from(scoutProfiles)
      .where(eq(scoutProfiles.userId, identity.userId))
      .limit(1),
    db
      .select({ scoutUserId: referralAncestry.scoutUserId })
      .from(referralAncestry)
      .where(eq(referralAncestry.scoutUserId, identity.userId))
      .limit(1),
  ]);

  // NS-ACC-017: CLOSED accounts can never be silently reactivated via normal login or registration
  const matchedExisting = existingUser[0] ?? existingByEmail[0];
  if (matchedExisting) {
    const currentAccountStatus = normalizeAccountStatus(matchedExisting.accountStatus);
    if (currentAccountStatus === 'CLOSED' || currentAccountStatus === 'CLOSURE_PENDING') {
      throw new AuthorizationError(
        'This account is closed and cannot be reactivated via normal login or registration. Contact a Super Admin for an explicit audited reinstatement.',
        403,
        'ACCOUNT_CLOSED'
      );
    }
  }

  // NS-AUT-002: Promote PENDING_ACTIVATION -> ACTIVE once email is confirmed in Supabase Auth
  if (existingUser.length > 0 && existingProfile.length > 0 && existingAncestry.length > 0) {
    const existingStatus = normalizeAccountStatus(existingUser[0].accountStatus);
    if (existingStatus === 'PENDING_ACTIVATION' && isEmailConfirmed) {
      const now = new Date();
      await db.transaction(async (tx) => {
        await tx
          .update(users)
          .set({
            accountStatus: 'ACTIVE',
            emailVerifiedAt: confirmedAtDate ?? now,
            updatedAt: now,
          })
          .where(eq(users.id, identity.userId));
        await tx.insert(auditLogs).values({
          actorId: identity.userId,
          affectedUserId: identity.userId,
          action: 'ACCOUNT_ACTIVATED',
          entityType: 'users',
          entityId: identity.userId,
          previousValue: { accountStatus: 'PENDING_ACTIVATION' },
          newValue: { accountStatus: 'ACTIVE', emailVerifiedAt: (confirmedAtDate ?? now).toISOString() },
          reason: 'Email address verified via Supabase Auth OTP/link',
        });
      });
      return { createdNew: false, userId: identity.userId, accountStatus: 'ACTIVE' };
    }
    return { createdNew: false, userId: identity.userId, accountStatus: existingStatus };
  }

  const normalizedPhone = identity.phone?.trim() ? identity.phone.trim() : null;
  const meta = identity.userMetadata || {};
  const parseConsentDate = (raw: unknown): Date | null => {
    if (typeof raw === 'string' && raw.trim()) {
      const parsed = new Date(raw);
      if (!Number.isNaN(parsed.getTime())) return parsed;
    }
    return null;
  };
  const nowConsent = new Date();
  const termsAcceptedAt =
    parseConsentDate(input?.termsAcceptedAt) ??
    parseConsentDate(meta.terms_accepted_at) ??
    (input?.termsAccepted ? nowConsent : null);
  const privacyAcknowledgedAt =
    parseConsentDate(input?.privacyAcknowledgedAt) ??
    parseConsentDate(meta.privacy_acknowledged_at) ??
    (input?.termsAccepted ? nowConsent : null);
  const initialStatus: AccountStatus = isEmailConfirmed ? 'ACTIVE' : 'PENDING_ACTIVATION';

  const rawDisplayName =
    input?.displayName?.trim() ||
    (typeof meta.display_name === 'string' && meta.display_name.trim()) ||
    (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
    normalizedEmail.split('@')[0];

  const baseUsernameRaw =
    input?.username?.trim() ||
    (typeof meta.username === 'string' && meta.username.trim()) ||
    normalizedEmail.split('@')[0];
  const baseSlug =
    baseUsernameRaw
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '_')
      .replace(/^_+|_+$/g, '') || 'scout';

  const locationState =
    input?.locationState?.trim() ||
    (typeof meta.location_state === 'string' && meta.location_state.trim()) ||
    'Lagos';

  try {
    const created = await db.transaction(async (tx) => {
      let anyCreated = false;

      // 1. Idempotent insert into public.users
      let userRow = await tx
        .select({ id: users.id })
        .from(users)
        .where(eq(users.id, identity.userId))
        .limit(1);

      if (userRow.length === 0) {
        await tx
          .insert(users)
          .values({
            id: identity.userId,
            email: normalizedEmail,
            phone: normalizedPhone,
            accountStatus: initialStatus,
            termsAcceptedAt,
            privacyAcknowledgedAt,
            emailVerifiedAt: isEmailConfirmed ? confirmedAtDate ?? nowConsent : null,
          })
          .onConflictDoNothing();

        userRow = await tx
          .select({ id: users.id })
          .from(users)
          .where(eq(users.id, identity.userId))
          .limit(1);

        if (userRow.length === 0 && normalizedPhone !== null) {
          await tx
            .insert(users)
            .values({
              id: identity.userId,
              email: normalizedEmail,
              phone: null,
              accountStatus: initialStatus,
              termsAcceptedAt,
              privacyAcknowledgedAt,
              emailVerifiedAt: isEmailConfirmed ? confirmedAtDate ?? nowConsent : null,
            })
            .onConflictDoNothing();

          userRow = await tx
            .select({ id: users.id })
            .from(users)
            .where(eq(users.id, identity.userId))
            .limit(1);
        }

        if (userRow.length === 0) {
          const emailConflict = await tx
            .select({ id: users.id })
            .from(users)
            .where(eq(users.email, normalizedEmail))
            .limit(1);
          if (emailConflict.length > 0) {
            throw new AuthorizationError(
              `Email ${normalizedEmail} is already registered in public.users under user ID ${emailConflict[0].id} (current Auth ID: ${identity.userId}).`,
              409,
              'USER_EMAIL_ID_MISMATCH'
            );
          }
          throw new Error(`Failed to verify or insert public.users row for ${identity.userId}.`);
        }

        anyCreated = true;
      }

      // 2. Idempotent insert into public.scout_profiles
      let profileRow = await tx
        .select({ userId: scoutProfiles.userId, username: scoutProfiles.username })
        .from(scoutProfiles)
        .where(eq(scoutProfiles.userId, identity.userId))
        .limit(1);

      let resolvedUsername = profileRow[0]?.username ?? baseSlug;

      if (profileRow.length === 0) {
        let candidate = baseSlug;
        let suffix = 1;
        while (true) {
          const taken = await tx
            .select({ userId: scoutProfiles.userId })
            .from(scoutProfiles)
            .where(eq(scoutProfiles.username, candidate))
            .limit(1);
          if (taken.length === 0) break;
          candidate = `${baseSlug}_${suffix++}`;
        }

        await tx
          .insert(scoutProfiles)
          .values({
            userId: identity.userId,
            username: candidate,
            displayName: rawDisplayName,
            locationState,
            preferredCategories: [],
            invitationPolicy: 'EVERYONE',
            muteReferrals: false,
            profileVisibility: 'PRIVATE',
          })
          .onConflictDoNothing();

        profileRow = await tx
          .select({ userId: scoutProfiles.userId, username: scoutProfiles.username })
          .from(scoutProfiles)
          .where(eq(scoutProfiles.userId, identity.userId))
          .limit(1);

        if (profileRow.length === 0) {
          const fallbackUsername = `${baseSlug}_${identity.userId.replace(/-/g, '').slice(0, 8)}`;
          await tx
            .insert(scoutProfiles)
            .values({
              userId: identity.userId,
              username: fallbackUsername,
              displayName: rawDisplayName,
              locationState,
              preferredCategories: [],
              invitationPolicy: 'EVERYONE',
              muteReferrals: false,
              profileVisibility: 'PRIVATE',
            })
            .onConflictDoNothing();

          profileRow = await tx
            .select({ userId: scoutProfiles.userId, username: scoutProfiles.username })
            .from(scoutProfiles)
            .where(eq(scoutProfiles.userId, identity.userId))
            .limit(1);
        }

        resolvedUsername = profileRow[0]?.username ?? candidate;
        anyCreated = true;
      }

      // 3. Idempotent insert into public.referral_ancestry (permanent)
      const ancestryRow = await tx
        .select({ scoutUserId: referralAncestry.scoutUserId })
        .from(referralAncestry)
        .where(eq(referralAncestry.scoutUserId, identity.userId))
        .limit(1);

      let directReferrerId: string | null = null;
      let attributionSource: 'REFERRAL_CARD' | 'REFERRAL_LINK' | 'ORGANIC' = 'ORGANIC';
      let resolvedEventId: string | null = null;

      if (ancestryRow.length === 0) {
        if (input?.referralEventId?.trim()) {
          const refKey = input.referralEventId.trim();
          const evRows = isUuid(refKey)
            ? await tx
                .select()
                .from(productReferralEvents)
                .where(eq(productReferralEvents.id, refKey))
                .limit(1)
            : await tx
                .select()
                .from(productReferralEvents)
                .where(eq(productReferralEvents.referralToken, refKey))
                .limit(1);
          const ev = evRows[0];
          const isValidOnboardingRef = Boolean(
            ev &&
              ev.senderScoutId !== identity.userId &&
              ev.lifecycleStatus !== 'WITHDRAWN' &&
              ev.lifecycleStatus !== 'RESTRICTED' &&
              ev.expiresAt.getTime() > Date.now()
          );
          if (isValidOnboardingRef && ev) {
            directReferrerId = ev.senderScoutId;
            attributionSource = ev.channel === 'EXTERNAL_LINK' ? 'REFERRAL_LINK' : 'REFERRAL_CARD';
            resolvedEventId = ev.id;
          }
        }

        if (!directReferrerId && input?.referralCode?.trim()) {
          const codeMatch = await resolveScoutByReferralCode(tx, input.referralCode);
          if (codeMatch && codeMatch.userId !== identity.userId) {
            directReferrerId = codeMatch.userId;
            attributionSource = 'REFERRAL_LINK';
          }
        }

        if (!directReferrerId && input?.referralScoutUsername?.trim()) {
          const refSlug = input.referralScoutUsername.trim().toLowerCase();
          const refRows = await tx
            .select({ userId: scoutProfiles.userId })
            .from(scoutProfiles)
            .where(eq(scoutProfiles.username, refSlug))
            .limit(1);
          if (refRows[0] && refRows[0].userId !== identity.userId) {
            directReferrerId = refRows[0].userId;
            attributionSource = 'REFERRAL_LINK';
          }
        }

        await tx
          .insert(referralAncestry)
          .values({
            scoutUserId: identity.userId,
            directReferrerId,
            attributionSource,
            referralEventId: resolvedEventId,
          })
          .onConflictDoNothing();

        anyCreated = true;
      }

      // Auto-provision unique immutable Scout recruitment referral code (NS-XXXXXX, PRD 13 2.4.B)
      await ensureScoutReferralCode(tx, identity.userId).catch(() => undefined);

      // Preserve cross-device CANDIDATE attribution from referral event cookie/param (Part G G6.2-G6.5 & B1)
      if (input?.referralEventId?.trim()) {
        await recordCandidateAttributionForUser(tx, identity.userId, input.referralEventId).catch(
          () => undefined
        );
      }

      // Preserve external referral link recipient claim across registration / Email OTP / login (Module 12.9.5 & 12.21.1)
      if (input?.referralEventId?.trim()) {
        const refKey = input.referralEventId.trim();
        const claimEvRows = isUuid(refKey)
          ? await tx
              .select()
              .from(productReferralEvents)
              .where(eq(productReferralEvents.id, refKey))
              .limit(1)
          : await tx
              .select()
              .from(productReferralEvents)
              .where(eq(productReferralEvents.referralToken, refKey))
              .limit(1);
        const claimEv = claimEvRows[0];
        if (
          claimEv &&
          claimEv.channel === 'EXTERNAL_LINK' &&
          claimEv.senderScoutId !== identity.userId &&
          claimEv.lifecycleStatus === 'ACTIVE' &&
          claimEv.expiresAt.getTime() > Date.now()
        ) {
          const [blk] = await tx
            .select({ blockerId: userBlocks.blockerId })
            .from(userBlocks)
            .where(
              and(
                eq(userBlocks.status, 'ACTIVE'),
                or(
                  and(eq(userBlocks.blockerId, identity.userId), eq(userBlocks.blockedId, claimEv.senderScoutId)),
                  and(eq(userBlocks.blockerId, claimEv.senderScoutId), eq(userBlocks.blockedId, identity.userId))
                )
              )
            )
            .limit(1);
          if (!blk) {
            await tx
              .insert(referralRecipients)
              .values({
                referralEventId: claimEv.id,
                recipientUserId: identity.userId,
                claimSource: 'AUTH_FLOW',
                viewingStatus: 'VIEWED',
              })
              .onConflictDoNothing();
          }
        }
      }

      // 4. Idempotent initial CONTACT verification (verified via Supabase Auth)
      const existingContactVerif = await tx
        .select({ id: verificationRecords.id })
        .from(verificationRecords)
        .where(
          and(
            eq(verificationRecords.userId, identity.userId),
            eq(verificationRecords.category, 'CONTACT')
          )
        )
        .limit(1);

      if (existingContactVerif.length === 0) {
        await tx
          .insert(verificationRecords)
          .values({
            userId: identity.userId,
            category: 'CONTACT',
            status: 'VERIFIED',
            evidencePaths: [],
            reviewerNotes: 'Verified via Supabase Auth',
            submittedAt: new Date(),
            reviewedAt: new Date(),
          })
          .onConflictDoNothing();
      }

      // 5. Audit log entry in public.audit_logs (if newly provisioned or missing)
      if (anyCreated) {
        await tx
          .insert(auditLogs)
          .values({
            actorId: identity.userId,
            affectedUserId: identity.userId,
            action: 'USER_PROVISIONED',
            entityType: 'users',
            entityId: identity.userId,
            newValue: {
              email: normalizedEmail,
              username: resolvedUsername,
              attributionSource,
              directReferrerId,
              referralEventId: resolvedEventId,
            },
            reason: 'Atomic Scout identity provisioned via Supabase Auth',
          })
          .onConflictDoNothing();

        // 6. Welcome notification
        await tx
          .insert(notifications)
          .values({
            userId: identity.userId,
            category: 'TRUST',
            title: 'Free Scout Account Provisioned',
            body: directReferrerId
              ? `Your permanent referral ancestry (${attributionSource}) is locked. You can refer products or activate Seller capabilities anytime.`
              : 'Welcome to Nairascout. Browse the marketplace, connect on Scouts List, or activate Seller capabilities anytime.',
            actionUrl: '/',
            isRead: false,
          })
          .onConflictDoNothing();
      }

      return anyCreated;
    });

    return { createdNew: created, userId: identity.userId, accountStatus: initialStatus };
  } catch (err) {
    const formatted = formatPostgresError(err);
    console.error('[ensureUserProvisionedInDb] Transaction failed:', formatted, err);
    throw err;
  }
}

// ============================================================================
// SNAPSHOT BUILDER (100% POSTGRESQL VIA DRIZZLE ORM)
// ============================================================================

export async function getNigerianStates(): Promise<NigerianStateDTO[]> {
  const db = getDb();
  if (!db) {
    return NIGERIAN_STATES_SEED.map((s) => ({ ...s }));
  }
  await ensureTablesReady(db);
  const rows = await db
    .select()
    .from(nigerianStates)
    .orderBy(asc(nigerianStates.name));

  if (rows.length === 0) {
    return NIGERIAN_STATES_SEED.map((s) => ({ ...s }));
  }
  return rows.map((r) => ({
    code: r.code,
    name: r.name,
    geoZone: r.geoZone,
  }));
}

export async function getNigerianLgas(stateCodeOrName?: string): Promise<NigerianLgaDTO[]> {
  const filter = stateCodeOrName?.trim().toLowerCase();
  const db = getDb();
  if (!db) {
    return NIGERIAN_LGAS_SEED.filter(
      (l) => !filter || l.stateCode.toLowerCase() === filter || l.stateName.toLowerCase() === filter
    ).map((l, idx) => ({
      id: `seed-lga-${idx + 1}`,
      stateCode: l.stateCode,
      stateName: l.stateName,
      lgaName: l.lgaName,
    }));
  }
  await ensureTablesReady(db);
  const rows = await db
    .select()
    .from(nigerianLgas)
    .orderBy(asc(nigerianLgas.stateName), asc(nigerianLgas.lgaName));

  const mapped =
    rows.length > 0
      ? rows.map((r) => ({
          id: r.id,
          stateCode: r.stateCode,
          stateName: r.stateName,
          lgaName: r.lgaName,
        }))
      : NIGERIAN_LGAS_SEED.map((l, idx) => ({
          id: `seed-lga-${idx + 1}`,
          stateCode: l.stateCode,
          stateName: l.stateName,
          lgaName: l.lgaName,
        }));

  if (!filter) return mapped;
  return mapped.filter(
    (l) => l.stateCode.toLowerCase() === filter || l.stateName.toLowerCase() === filter
  );
}

function mapListingRowToDto(
  p: typeof productListings.$inferSelect,
  flags: {
    sellerLogoUrl: string | null;
    hasActiveSellerBadge: boolean;
    isSellerVerified: boolean;
    isStorePaused?: boolean;
    storePauseReason?: string | null;
    storeReopenAt?: string | null;
    fallbackSellerLga?: string | null;
  },
  options?: {
    unitsSold?: number;
    variants?: ProductVariantOption[];
  }
): ProductListing {
  const cleanedImages = sanitizeListingImageUrls(p.imageUrls);
  const resolvedImages =
    cleanedImages.length > 0 ? cleanedImages : p.imageUrl ? [p.imageUrl] : [];
  const cleanedVideos = sanitizeStoredVideoLinks(p.videoLinks);
  const effectiveExpiresAt =
    p.expiresAt ??
    (p.publishedAt && p.status === 'PUBLISHED' ? computeListingExpiryDate(p.publishedAt) : null);
  const liveDaysRemaining = computeLiveDaysRemaining(effectiveExpiresAt, p.status);
  const liveAvailability = computeAvailabilityStatus({
    stock: p.stock,
    lowStockThreshold: p.lowStockThreshold ?? DEFAULT_LOW_STOCK_THRESHOLD,
    currentAvailability: p.availabilityStatus,
  });

  return {
    id: p.id,
    productId: p.productId,
    title: p.title,
    shortDescription: p.shortDescription ?? null,
    description: p.description,
    category: p.category,
    subcategory: p.subcategory ?? null,
    brand: p.brand ?? null,
    modelNumber: p.modelNumber ?? null,
    condition: normalizeProductCondition(p.condition),
    structuredSpecs: sanitizeStructuredSpecs(p.structuredSpecs),
    priceKobo: Number(p.priceKobo),
    deliveryFeeKobo: Number(p.deliveryFeeKobo),
    stock: p.stock,
    lowStockThreshold: p.lowStockThreshold ?? DEFAULT_LOW_STOCK_THRESHOLD,
    availabilityStatus: liveAvailability,
    sellerScoutId: p.sellerScoutId,
    sellerProfileId: p.sellerProfileId,
    sellerName: p.sellerName,
    sellerLogoUrl: flags.sellerLogoUrl,
    sellerCity: p.sellerCity,
    sellerLga: p.sellerLga ?? flags.fallbackSellerLga ?? null,
    hasActiveSellerBadge: flags.hasActiveSellerBadge,
    isSellerVerified: flags.isSellerVerified,
    isStorePaused: flags.isStorePaused,
    storePauseReason: flags.storePauseReason,
    storeReopenAt: flags.storeReopenAt,
    status: p.status as ProductListing['status'],
    moderationStatus: (p.moderationStatus || 'APPROVED') as ListingModerationStatus,
    moderationNotes: p.moderationNotes ?? null,
    moderatedAt: safeNullableIsoString(p.moderatedAt),
    imageSeed: p.imageSeed,
    imageUrl: resolvedImages[0] || p.imageUrl || '',
    imageUrls: resolvedImages,
    videoLinks: cleanedVideos,
    daysRemaining: liveDaysRemaining,
    expiresAt: safeNullableIsoString(effectiveExpiresAt),
    specifications: Array.isArray(p.specifications) ? p.specifications : [],
    deliveryCoverage: sanitizeDeliveryCoverage(p.deliveryCoverage, p.sellerCity),
    returnPolicyTemplate: p.returnPolicyTemplate || 'STANDARD_7_DAY',
    returnPolicy: p.returnPolicy,
    warrantyTemplate: p.warrantyTemplate || 'SELLER_WARRANTY',
    warrantyDuration: p.warrantyDuration ?? null,
    warranty: p.warranty,
    impressions: p.impressions,
    referralShares: p.referralShares,
    unitsSold: options?.unitsSold ?? 0,
    createdAt: safeIsoString(p.createdAt),
    publishedAt: safeNullableIsoString(p.publishedAt),
    variants: options?.variants,
  };
}

// NS-PRD8-013..015: Exact 10-day timestamp expiry enforcement & 48h pre-expiry / expiry Seller notifications
async function reconcileExpiredListings(db: NairaScoutDb): Promise<void> {
  const now = new Date();
  const reminderCutoff = new Date(now.getTime() + LISTING_EXPIRY_REMINDER_HOURS * 60 * 60 * 1000);
  const published = await db
    .select()
    .from(productListings)
    .where(eq(productListings.status, 'PUBLISHED'));

  for (const row of published) {
    const expiresAt =
      row.expiresAt ?? (row.publishedAt ? computeListingExpiryDate(row.publishedAt) : null);
    if (!expiresAt) continue;

    if (expiresAt.getTime() <= now.getTime()) {
      await db.transaction(async (tx) => {
        await tx
          .update(productListings)
          .set({
            status: 'EXPIRED',
            daysRemaining: 0,
            expiresAt,
            expiryNotifiedAt: row.expiryNotifiedAt ?? now,
            updatedAt: now,
          })
          .where(and(eq(productListings.id, row.id), eq(productListings.status, 'PUBLISHED')));

        await tx.insert(listingHistory).values({
          listingId: row.id,
          productId: row.productId,
          sellerProfileId: row.sellerProfileId,
          actorUserId: null,
          actorRole: 'SYSTEM',
          eventType: 'EXPIRED',
          beforeSnapshot: { status: 'PUBLISHED', expiresAt: expiresAt.toISOString() },
          afterSnapshot: { status: 'EXPIRED', daysRemaining: 0 },
          reason: '10-day publication window elapsed',
        });

        if (!row.expiryNotifiedAt) {
          await tx.insert(notifications).values({
            userId: row.sellerScoutId,
            category: 'SELLER',
            title: 'Listing Expired After 10-Day Duration',
            body: `Your listing "${row.title}" (${row.id}) expired on ${expiresAt.toISOString().slice(0, 10)}. You can republish it anytime from Seller Listings.`,
            actionUrl: '/seller/listings',
            isRead: false,
          });
        }
      });
    } else if (expiresAt.getTime() <= reminderCutoff.getTime() && !row.expiryReminderSentAt) {
      await db
        .update(productListings)
        .set({ expiryReminderSentAt: now })
        .where(eq(productListings.id, row.id));
      await db.insert(notifications).values({
        userId: row.sellerScoutId,
        category: 'SELLER',
        title: 'Listing Expiring Within 48 Hours',
        body: `Your listing "${row.title}" (${row.id}) will expire on ${expiresAt.toISOString().slice(0, 10)}. Republish if you wish to keep it active.`,
        actionUrl: '/seller/listings',
        isRead: false,
      });
    }
  }
}

export async function getListingCategories(options?: {
  includeInactive?: boolean;
}): Promise<ListingCategoryDTO[]> {
  const includeInactive = options?.includeInactive === true;
  const db = getDb();
  if (!db) {
    return DEFAULT_LISTING_CATEGORIES_SEED.map((c, idx) => ({
      id: `default-${idx + 1}`,
      parentId: null,
      name: c.name,
      slug: c.slug,
      description: c.description ?? null,
      specSchema: { fields: [], requiredDisclosures: [] },
      isActive: c.isActive ?? true,
      sortOrder: c.sortOrder,
      createdAt: new Date(0).toISOString(),
    }));
  }
  await ensureTablesReady(db);
  const rows = includeInactive
    ? await db
        .select()
        .from(listingCategories)
        .orderBy(asc(listingCategories.sortOrder), asc(listingCategories.name))
    : await db
        .select()
        .from(listingCategories)
        .where(eq(listingCategories.isActive, true))
        .orderBy(asc(listingCategories.sortOrder), asc(listingCategories.name));

  return rows.map((r) => ({
    id: r.id,
    parentId: r.parentId ?? null,
    name: r.name,
    slug: r.slug,
    description: r.description ?? null,
    specSchema: (r.specSchema as CategorySpecSchema) ?? { fields: [], requiredDisclosures: [] },
    isActive: r.isActive,
    sortOrder: r.sortOrder,
    createdAt: safeIsoString(r.createdAt),
  }));
}

export async function checkUsernameAvailability(rawUsername: string): Promise<{
  available: boolean;
  normalized: string;
  reason?: string;
}> {
  const trimmed = rawUsername.trim().toLowerCase();
  if (!trimmed) {
    return { available: false, normalized: '', reason: 'Enter a username.' };
  }
  if (!/^[a-z0-9_]{3,24}$/.test(trimmed)) {
    return {
      available: false,
      normalized: trimmed,
      reason: 'Use 3–24 lowercase letters, numbers, or underscores.',
    };
  }
  const db = getDb();
  if (!db) {
    return { available: true, normalized: trimmed };
  }
  const existing = await db
    .select({ userId: scoutProfiles.userId })
    .from(scoutProfiles)
    .where(eq(scoutProfiles.username, trimmed))
    .limit(1);

  if (existing.length > 0) {
    return { available: false, normalized: trimmed, reason: 'This username is already taken.' };
  }
  return { available: true, normalized: trimmed };
}

export function buildOfflineGuestSnapshot(): NairaScoutSnapshot {
  const dbConfigured = isPostgresConfigured();
  const supabaseConfigured = isSupabaseConfigured();
  return {
    authenticated: false,
    dbConfigured,
    supabaseConfigured,
    activeScout: null,
    products: [],
    sellerListings: [],
    scoutsList: [],
    invitations: [],
    blockedUsers: [],
    referralsInbox: [],
    sentReferrals: [],
    orders: [],
    ledgerEntries: [],
    wallet: emptyWallet(),
    upstreamAncestry: [],
    downstreamGenerations: emptyDownstreamStats(),
    sellerStats: {
      activeListingsCount: 0,
      draftListingsCount: 0,
      monthlyPublicationsUsed: 0,
      directOrdersCount: 0,
      referralOrdersCount: 0,
      eligibleMerchandiseKobo: 0,
      marketplaceCommissionKobo: 0,
      referralPoolGeneratedKobo: 0,
      netSellerProceedsKobo: 0,
    },
    notifications: [],
    supportCases: [],
    allScoutsDirectory: [],
    states: NIGERIAN_STATES_SEED.map((s) => ({ ...s })),
    lgas: NIGERIAN_LGAS_SEED.map((l, idx) => ({
      id: `seed-lga-${idx + 1}`,
      stateCode: l.stateCode,
      stateName: l.stateName,
      lgaName: l.lgaName,
    })),
    categories: DEFAULT_LISTING_CATEGORIES_SEED.map((c, idx) => ({
      id: `default-${idx + 1}`,
      parentId: null,
      name: c.name,
      slug: c.slug,
      description: c.description ?? null,
      specSchema: { fields: [], requiredDisclosures: [] },
      isActive: true,
      sortOrder: c.sortOrder,
      createdAt: new Date(0).toISOString(),
    })),
    platformPolicies: DEFAULT_PLATFORM_POLICIES_SEED.map((p, idx) => ({
      id: `seed-policy-${idx + 1}`,
      slug: p.slug,
      title: p.title,
      summary: p.summary,
      contentMarkdown: p.contentMarkdown,
      version: p.version,
      effectiveDate: p.effectiveDate,
      isPublished: p.isPublished,
      updatedBy: null,
      updatedAt: p.effectiveDate,
    })),
  };
}

export async function getNairaScoutSnapshot(
  viewerUserId: string | null,
  referralEventQuery?: string | null
): Promise<NairaScoutSnapshot> {
  const dbConfigured = isPostgresConfigured();
  const supabaseConfigured = isSupabaseConfigured();

  const db = getDb();
  if (!db) {
    return buildOfflineGuestSnapshot();
  }

  await ensureTablesReady(db);

  const [statesList, lgasList, activeCategoriesList, publishedPoliciesList] = await Promise.all([
    getNigerianStates(),
    getNigerianLgas(),
    getListingCategories({ includeInactive: false }),
    getPublishedPlatformPolicies(),
  ]);

  const rawSellers = await db.select().from(sellerProfiles);
  // NS-SEL-110..125: Deterministic grace period, scheduled downgrade & expiry reconciliation
  const nowCheck = new Date();
  let didReconcile = false;
  for (const s of rawSellers) {
    const expMs = safeTimeMs(s.subscriptionExpiresAt);
    const graceMs = safeTimeMs(s.gracePeriodEndsAt);
    const expPassed =
      Boolean(s.subscriptionExpiresAt) &&
      expMs > 0 &&
      expMs <= nowCheck.getTime() &&
      (s.subscriptionStatus === 'ACTIVE' || s.subscriptionStatus === 'CANCELLATION_SCHEDULED');
    const gracePassed =
      s.subscriptionStatus === 'GRACE_PERIOD' &&
      Boolean(s.gracePeriodEndsAt) &&
      graceMs > 0 &&
      graceMs <= nowCheck.getTime();
    if (expPassed || gracePassed) {
      try {
        await db.transaction(async (tx) => {
          await reconcileSellerSubscriptionLifecycleTx(tx, s);
        });
        didReconcile = true;
      } catch (err) {
        console.error(
          '[getNairaScoutSnapshot] reconcileSellerSubscriptionLifecycleTx failed:',
          formatPostgresError(err),
          err
        );
      }
    }
  }
  const allSellers = didReconcile ? await db.select().from(sellerProfiles) : rawSellers;
  try {
    await reconcileExpiredListings(db);
  } catch (err) {
    console.error('[getNairaScoutSnapshot] reconcileExpiredListings failed:', formatPostgresError(err), err);
  }
  try {
    await autoCompleteExpiredDeliveredOrders(db);
  } catch (err) {
    console.error('[getNairaScoutSnapshot] autoCompleteExpiredDeliveredOrders failed:', formatPostgresError(err), err);
  }
  const sellerById = new Map(allSellers.map((s) => [s.id, s]));
  const allVerifs = await db.select().from(verificationRecords);

  const getSellerFlags = (sellerProfileId: string) => {
    const sp = sellerById.get(sellerProfileId);
    const sellerVerif = allVerifs.find(
      (v) => v.sellerProfileId === sellerProfileId && v.category === 'SELLER'
    );
    return {
      sellerLogoUrl: sp?.logoUrl ?? null,
      hasActiveSellerBadge: normalizeSellerStatus(sp?.sellerStatus) === 'ACTIVE',
      isSellerVerified: normalizeVerificationStatus(sellerVerif?.status) === 'VERIFIED',
      isStorePaused: Boolean(sp?.isStorePaused),
      storePauseReason: sp?.storePauseReason ?? null,
      storeReopenAt: safeNullableIsoString(sp?.storeReopenAt),
    };
  };

  const extractProductVariants = (
    specifications: string[] | null | undefined,
    imageUrls: string[]
  ): ProductVariantOption[] => {
    if (!Array.isArray(specifications)) return [];
    for (const rawSpec of specifications) {
      const match = rawSpec.match(
        /^(?:options?|variants?|sizes?|colou?rs?|editions?|styles?)\s*[:\-]\s*(.+)$/i
      );
      if (!match) continue;
      const parts = match[1]
        .split(/[|,/;]/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (parts.length > 1) {
        return parts.slice(0, 6).map((label, idx) => ({
          id: `opt-${idx + 1}`,
          label,
          imageUrl: imageUrls[idx] ?? imageUrls[0],
        }));
      }
    }
    return [];
  };

  const [publishedRows, orderCountsRows] = await Promise.all([
    db
      .select()
      .from(productListings)
      .where(eq(productListings.status, 'PUBLISHED'))
      .orderBy(desc(productListings.createdAt)),
    db
      .select({
        productListingId: marketplaceOrders.productListingId,
        quantity: marketplaceOrders.quantity,
        fulfilmentStatus: marketplaceOrders.fulfilmentStatus,
      })
      .from(marketplaceOrders),
  ]);

  const unitsSoldByListingId = new Map<string, number>();
  for (const row of orderCountsRows) {
    if (row.fulfilmentStatus !== 'Refunded') {
      unitsSoldByListingId.set(
        row.productListingId,
        (unitsSoldByListingId.get(row.productListingId) ?? 0) + Number(row.quantity || 0)
      );
    }
  }

  // NS-SEL-155 & NS-BIZ-102 (7.11.5.10): Expose PUBLISHED listings from ACTIVE, VERIFIED Seller stores.
  // When a store is temporarily paused, existing published listings remain visible & inspectable,
  // while new checkouts are strictly disabled on client and blocked server-side.
  const publishedProducts: ProductListing[] = publishedRows
    .filter((p) => {
      const flags = getSellerFlags(p.sellerProfileId);
      const moderationOk = !p.moderationStatus || p.moderationStatus === 'APPROVED';
      const expMs = safeTimeMs(p.expiresAt);
      const notExpired = !p.expiresAt || expMs === 0 || expMs > Date.now();
      return flags.hasActiveSellerBadge && flags.isSellerVerified && moderationOk && notExpired;
    })
    .map((p) => {
      const flags = getSellerFlags(p.sellerProfileId);
      const cleanedImages = sanitizeListingImageUrls(p.imageUrls);
      const resolvedImages =
        cleanedImages.length > 0 ? cleanedImages : p.imageUrl ? [p.imageUrl] : [];
      return mapListingRowToDto(
        p,
        {
          ...flags,
          fallbackSellerLga: sellerById.get(p.sellerProfileId)?.sellerLga ?? null,
        },
        {
          unitsSold: unitsSoldByListingId.get(p.id) ?? 0,
          variants: extractProductVariants(p.specifications, resolvedImages),
        }
      );
    })
    .sort((a, b) => {
      const sb = computeProductRelevanceScore(b, '', nowCheck.getTime());
      const sa = computeProductRelevanceScore(a, '', nowCheck.getTime());
      if (sb !== sa) return sb - sa;
      return new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime();
    });

  const allScouts = await db.select().from(scoutProfiles);
  const allUsers = await db.select().from(users);
  const scoutByUserId = new Map(allScouts.map((s) => [s.userId, s]));
  const userById = new Map(allUsers.map((u) => [u.id, u]));

  const mapReferralEvent = (
    r: typeof productReferralEvents.$inferSelect,
    claim?: typeof referralRecipients.$inferSelect | null
  ): ProductReferralEvent => {
    const sender = scoutByUserId.get(r.senderScoutId);
    const recipient = r.recipientScoutId ? scoutByUserId.get(r.recipientScoutId) : undefined;
    const effectiveExpiryMs = Math.max(
      safeTimeMs(r.expiresAt),
      r.protectionExpiresAt ? safeTimeMs(r.protectionExpiresAt) : 0
    );
    const baseLifecycle = (r.lifecycleStatus || 'ACTIVE') as ReferralLifecycleStatus;
    const isTimeExpired =
      (baseLifecycle === 'ACTIVE' || r.status === 'active') &&
      effectiveExpiryMs > 0 &&
      effectiveExpiryMs < Date.now();
    const effectiveLifecycle: ReferralLifecycleStatus = isTimeExpired ? 'EXPIRED' : baseLifecycle;
    const legacyStatus: ProductReferralEvent['status'] =
      effectiveLifecycle === 'EXPIRED' || effectiveLifecycle === 'WITHDRAWN' || effectiveLifecycle === 'RESTRICTED'
        ? 'expired'
        : r.status === 'converted' && r.channel !== 'EXTERNAL_LINK'
          ? 'converted'
          : 'active';

    return {
      id: r.id,
      productListingId: r.productListingId,
      senderScoutId: r.senderScoutId,
      senderHandle: sender?.username || 'scout',
      senderDisplayName: sender?.displayName || 'Scout',
      recipientScoutId: r.recipientScoutId || '',
      recipientHandle: r.recipientScoutId ? recipient?.username || 'scout' : 'external_link',
      recipientDisplayName: r.recipientScoutId
        ? recipient?.displayName || 'Scout'
        : 'Shareable External Link',
      note: r.note,
      ancestryPathSignature: r.ancestryPathSignature,
      createdAt: safeIsoString(r.createdAt),
      expiresAt: safeIsoString(r.expiresAt),
      protectionExpiresAt: safeNullableIsoString(r.protectionExpiresAt),
      status: legacyStatus,
      channel: (r.channel === 'EXTERNAL_LINK' ? 'EXTERNAL_LINK' : 'IN_APP') as ReferralChannel,
      referralToken: r.referralToken ?? null,
      upstreamReferralEventId: r.upstreamReferralEventId ?? null,
      ancestryChain: Array.isArray(r.ancestryChain) ? r.ancestryChain : [],
      lifecycleStatus: effectiveLifecycle,
      deliveryStatus: (r.deliveryStatus || 'DELIVERED') as ReferralDeliveryStatus,
      viewingStatus: (
        claim?.viewingStatus ||
        r.viewingStatus ||
        (r.openedAt ? 'VIEWED' : 'NOT_VIEWED')
      ) as ReferralViewingStatus,
      attributionStatus: (
        claim?.attributionStatus ||
        r.attributionStatus ||
        (r.status === 'converted' ? 'CONFIRMED' : 'NOT_ESTABLISHED')
      ) as ReferralAttributionStatus,
      messageModerationStatus: (r.messageModerationStatus || 'APPROVED') as ReferralMessageModerationStatus,
      archivedAt: safeNullableIsoString(claim ? claim.archivedAt : r.archivedAt),
      withdrawnAt: safeNullableIsoString(r.withdrawnAt),
      restrictedAt: safeNullableIsoString(r.restrictedAt),
      restrictionReason: r.restrictionReason ?? null,
      deliveredAt: safeNullableIsoString(r.deliveredAt),
      openedAt: safeNullableIsoString(claim ? claim.firstOpenedAt : r.openedAt),
    };
  };

  if (!viewerUserId) {
    let guestRefInbox: ProductReferralEvent[] = [];
    if (referralEventQuery?.trim()) {
      const q = referralEventQuery.trim();
      const rows = isUuid(q)
        ? await db
            .select()
            .from(productReferralEvents)
            .where(eq(productReferralEvents.id, q))
            .limit(1)
        : await db
            .select()
            .from(productReferralEvents)
            .where(eq(productReferralEvents.referralToken, q))
            .limit(1);
      guestRefInbox = rows.map((row) => mapReferralEvent(row));
    }

    return {
      authenticated: false,
      dbConfigured,
      supabaseConfigured,
      activeScout: null,
      products: publishedProducts,
      sellerListings: [],
      scoutsList: [],
      invitations: [],
      blockedUsers: [],
      mutedScouts: [],
      relationshipHistory: [],
      suggestedScouts: [],
      referralsInbox: guestRefInbox,
      sentReferrals: [],
      orders: [],
      ledgerEntries: [],
      wallet: emptyWallet(),
      upstreamAncestry: [],
      downstreamGenerations: emptyDownstreamStats(),
      sellerStats: {
        activeListingsCount: 0,
        draftListingsCount: 0,
        monthlyPublicationsUsed: 0,
        directOrdersCount: 0,
        referralOrdersCount: 0,
        eligibleMerchandiseKobo: 0,
        marketplaceCommissionKobo: 0,
        referralPoolGeneratedKobo: 0,
        netSellerProceedsKobo: 0,
      },
      notifications: [],
      supportCases: [],
      allScoutsDirectory: [],
      states: statesList,
      lgas: lgasList,
      categories: activeCategoriesList,
      platformPolicies: publishedPoliciesList,
    };
  }

  const viewerUser = userById.get(viewerUserId);
  const viewerScout = scoutByUserId.get(viewerUserId);
  const authCtx = await loadDbAuthContext(viewerUserId);

  if (
    !viewerUser ||
    !viewerScout ||
    !authCtx ||
    authCtx.accountStatus === 'CLOSED' ||
    authCtx.accountStatus === 'CLOSURE_PENDING'
  ) {
    return getNairaScoutSnapshot(null, referralEventQuery);
  }

  const myVerifs: VerificationRecord[] = allVerifs
    .filter((v) => v.userId === viewerUserId)
    .map((v) => ({
      id: v.id,
      userId: v.userId,
      sellerProfileId: v.sellerProfileId,
      category: v.category as VerificationCategory,
      classification: (v.classification as SellerClassification) || 'INDIVIDUAL',
      documentType: v.documentType ?? null,
      status: normalizeVerificationStatus(v.status),
      evidencePaths: v.evidencePaths,
      resubmissionCount: Number(v.resubmissionCount ?? 0),
      rejectionCategory: v.rejectionCategory ?? null,
      escalatedAt: safeNullableIsoString(v.escalatedAt),
      slaDueAt: safeNullableIsoString(v.slaDueAt),
      reviewerNotes: v.reviewerNotes,
      reviewedBy: v.reviewedBy,
      submittedAt: safeNullableIsoString(v.submittedAt),
      reviewedAt: safeNullableIsoString(v.reviewedAt),
    }));

  const sellerProfileRow = authCtx.seller ? sellerById.get(authCtx.seller.sellerProfileId) ?? null : null;
  const sellerProfile: SellerProfileRecord | null = sellerProfileRow
    ? {
        id: sellerProfileRow.id,
        ownerUserId: sellerProfileRow.ownerUserId,
        sellerType: sellerProfileRow.sellerType,
        sellerClassification:
          (sellerProfileRow.sellerClassification as SellerClassification) ||
          (sellerProfileRow.sellerType === 'BUSINESS' ? 'BUSINESS_NAME' : 'INDIVIDUAL'),
        legalFirstName: sellerProfileRow.legalFirstName ?? null,
        legalLastName: sellerProfileRow.legalLastName ?? null,
        country: sellerProfileRow.country || 'Nigeria',
        sellerState: sellerProfileRow.sellerState ?? viewerScout.locationState ?? null,
        authorisedRepName: sellerProfileRow.authorisedRepName ?? null,
        authorisedRepContact: sellerProfileRow.authorisedRepContact ?? null,
        sellerName: sellerProfileRow.sellerName,
        logoUrl: sellerProfileRow.logoUrl ?? null,
        description: sellerProfileRow.description,
        businessCategory: sellerProfileRow.businessCategory,
        businessRegNumber: sellerProfileRow.businessRegNumber,
        businessAddress: sellerProfileRow.businessAddress,
        businessContactEmail: sellerProfileRow.businessContactEmail,
        businessContactPhone: sellerProfileRow.businessContactPhone,
        isStorePaused: Boolean(sellerProfileRow.isStorePaused),
        storePausedAt: safeNullableIsoString(sellerProfileRow.storePausedAt),
        storePauseReason: sellerProfileRow.storePauseReason ?? null,
        storeReopenAt: safeNullableIsoString(sellerProfileRow.storeReopenAt),
        sellerStatus: normalizeSellerStatus(sellerProfileRow.sellerStatus),
        sellerLga: sellerProfileRow.sellerLga ?? viewerScout.locationLga ?? null,
        subscriptionPlan: sellerProfileRow.subscriptionPlan as SubscriptionPlan,
        subscriptionStatus: normalizeSubscriptionStatus(sellerProfileRow.subscriptionStatus),
        subscriptionStartedAt: safeNullableIsoString(sellerProfileRow.subscriptionStartedAt),
        subscriptionExpiresAt: safeNullableIsoString(sellerProfileRow.subscriptionExpiresAt),
        gracePeriodEndsAt: safeNullableIsoString(sellerProfileRow.gracePeriodEndsAt),
        cancelAtPeriodEnd: Boolean(sellerProfileRow.cancelAtPeriodEnd),
        scheduledDowngradePlan: (sellerProfileRow.scheduledDowngradePlan as SubscriptionPlan | null) ?? null,
        scheduledDowngradeRetainedIds: Array.isArray(sellerProfileRow.scheduledDowngradeRetainedIds)
          ? sellerProfileRow.scheduledDowngradeRetainedIds
          : [],
        termsAcceptedAt: safeIsoString(sellerProfileRow.termsAcceptedAt),
        createdAt: safeIsoString(sellerProfileRow.createdAt),
      }
    : null;

  const sellerListingRows = sellerProfile
    ? await db
        .select()
        .from(productListings)
        .where(eq(productListings.sellerProfileId, sellerProfile.id))
        .orderBy(desc(productListings.createdAt))
    : [];

  const sellerListings: ProductListing[] = sellerListingRows.map((p) => {
    const flags = getSellerFlags(p.sellerProfileId);
    const cleanedImages = sanitizeListingImageUrls(p.imageUrls);
    const resolvedImages =
      cleanedImages.length > 0 ? cleanedImages : p.imageUrl ? [p.imageUrl] : [];
    return mapListingRowToDto(
      p,
      {
        ...flags,
        fallbackSellerLga: sellerProfile?.sellerLga ?? null,
      },
      {
        unitsSold: unitsSoldByListingId.get(p.id) ?? 0,
        variants: extractProductVariants(p.specifications, resolvedImages),
      }
    );
  });

  const teamRows = sellerProfile
    ? await db
        .select()
        .from(sellerTeamMembers)
        .where(eq(sellerTeamMembers.sellerProfileId, sellerProfile.id))
    : [];

  const teamMembers = teamRows
    .filter((m) => m.status !== 'REVOKED')
    .map((m) => ({
      id: m.id,
      sellerProfileId: m.sellerProfileId,
      userId: m.userId,
      role: normalizeTeamRole(m.role),
      permissions: m.permissions,
      status: m.status,
      invitedBy: m.invitedBy,
      createdAt: safeIsoString(m.createdAt),
      revokedAt: safeNullableIsoString(m.revokedAt),
      username: scoutByUserId.get(m.userId)?.username || 'member',
      displayName: scoutByUserId.get(m.userId)?.displayName || 'Team Member',
      email: userById.get(m.userId)?.email || '',
    }));

  const myPendingTeamRows = await db
    .select()
    .from(sellerTeamMembers)
    .where(
      and(
        eq(sellerTeamMembers.userId, viewerUserId),
        eq(sellerTeamMembers.status, 'INVITED')
      )
    );

  const pendingTeamInvitations: PendingTeamInvitationDTO[] = myPendingTeamRows.map((m) => ({
    memberId: m.id,
    sellerProfileId: m.sellerProfileId,
    sellerName: sellerById.get(m.sellerProfileId)?.sellerName || 'Seller Store',
    role: normalizeTeamRole(m.role),
    permissions: m.permissions,
    invitedByHandle: m.invitedBy ? scoutByUserId.get(m.invitedBy)?.username || null : null,
    createdAt: safeIsoString(m.createdAt),
  }));

  let subscriptionTransactions: SellerSubscriptionTransactionDTO[] = [];
  if (sellerProfile) {
    try {
      const subTxRows = await db
        .select()
        .from(sellerSubscriptionTransactions)
        .where(eq(sellerSubscriptionTransactions.sellerProfileId, sellerProfile.id))
        .orderBy(desc(sellerSubscriptionTransactions.createdAt))
        .limit(25);
      subscriptionTransactions = subTxRows.map((t) => ({
        id: t.id,
        sellerProfileId: t.sellerProfileId,
        operation: t.operation,
        fromPlan: t.fromPlan,
        toPlan: t.toPlan,
        amountKobo: Number(t.amountKobo),
        proratedCreditKobo: Number(t.proratedCreditKobo),
        paymentProvider: t.paymentProvider,
        paymentReference: t.paymentReference ?? null,
        status: t.status,
        notes: t.notes ?? null,
        billingPeriodStart: safeNullableIsoString(t.billingPeriodStart),
        billingPeriodEnd: safeNullableIsoString(t.billingPeriodEnd),
        createdAt: safeIsoString(t.createdAt),
      }));
    } catch (err) {
      console.error('[getNairaScoutSnapshot] sellerSubscriptionTransactions failed:', formatPostgresError(err), err);
      subscriptionTransactions = [];
    }
  }

  const kycVerified = myVerifs.some((v) => v.category === 'IDENTITY' && v.status === 'VERIFIED');
  const bankVerified = myVerifs.some((v) => v.category === 'PAYOUT_BANK' && v.status === 'VERIFIED');
  const payoutBankRec = myVerifs.find((v) => v.category === 'PAYOUT_BANK');

  let myAppeals: GovernanceAppealDTO[] = [];
  try {
    const appealRows = await db
      .select()
      .from(governanceAppeals)
      .where(eq(governanceAppeals.appellantUserId, viewerUserId))
      .orderBy(desc(governanceAppeals.createdAt));
    myAppeals = appealRows.map((a) => ({
      id: a.id,
      appellantUserId: a.appellantUserId,
      appellantHandle: viewerScout.username,
      targetType: a.targetType as AppealTargetType,
      targetRecordId: a.targetRecordId,
      originalReviewerId: a.originalReviewerId,
      originalReviewerHandle: a.originalReviewerId
        ? scoutByUserId.get(a.originalReviewerId)?.username || 'officer'
        : null,
      appealReason: a.appealReason,
      evidencePaths: a.evidencePaths,
      status: a.status as GovernanceAppealDTO['status'],
      appealsOfficerId: a.appealsOfficerId,
      appealsOfficerHandle: a.appealsOfficerId
        ? scoutByUserId.get(a.appealsOfficerId)?.username || 'appeals_officer'
        : null,
      decisionNotes: a.decisionNotes,
      createdAt: safeIsoString(a.createdAt),
      resolvedAt: safeNullableIsoString(a.resolvedAt),
    }));
  } catch {
    myAppeals = [];
  }

  const viewerWallet = await computeWalletFromDb(
    db,
    viewerUserId,
    allVerifs.filter((v) => v.userId === viewerUserId)
  );

  // Quick obligation pre-check (orders queried cleanly below as well)
  const viewerOrdersForAssessment = await db
    .select()
    .from(marketplaceOrders)
    .where(
      or(
        eq(marketplaceOrders.buyerScoutId, viewerUserId),
        eq(marketplaceOrders.sellerScoutId, viewerUserId)
      )
    );
  const openBuyerOrdersCount = viewerOrdersForAssessment.filter(
    (o) =>
      o.buyerScoutId === viewerUserId &&
      o.fulfilmentStatus !== 'Completed' &&
      o.fulfilmentStatus !== 'Refunded'
  ).length;
  const openSellerOrdersCount = viewerOrdersForAssessment.filter(
    (o) =>
      o.sellerScoutId === viewerUserId &&
      o.fulfilmentStatus !== 'Delivered' &&
      o.fulfilmentStatus !== 'Completed' &&
      o.fulfilmentStatus !== 'Refunded'
  ).length;
  const disputedOrdersCount = viewerOrdersForAssessment.filter(
    (o) => o.fulfilmentStatus === 'Disputed'
  ).length;
  const activePublishedCount = sellerListings.filter((l) => l.status === 'PUBLISHED').length;

  let closureBlockingReason: string | null = null;
  if (disputedOrdersCount > 0) {
    closureBlockingReason = `${disputedOrdersCount} disputed order(s) must reach resolution before closing your full account.`;
  } else if (openSellerOrdersCount > 0) {
    closureBlockingReason = `${openSellerOrdersCount} open Seller order(s) must be delivered or refunded before full account closure.`;
  }

  const activeScout: ActiveScoutDTO = {
    id: viewerUser.id,
    email: viewerUser.email,
    handle: viewerScout.username,
    displayName: viewerScout.displayName,
    avatarUrl: viewerScout.avatarUrl ?? null,
    bio: viewerScout.bio,
    city: viewerScout.locationState || 'Lagos',
    locationLga: viewerScout.locationLga ?? null,
    accountCreatedAt: safeIsoString(viewerUser.createdAt),
    preferredCategories: Array.isArray(viewerScout.preferredCategories)
      ? viewerScout.preferredCategories
      : [],
    accountStatus: normalizeAccountStatus(viewerUser.accountStatus),
    restrictionReason: viewerUser.restrictionReason,
    termsAcceptedAt: safeNullableIsoString(viewerUser.termsAcceptedAt),
    privacyAcknowledgedAt: safeNullableIsoString(viewerUser.privacyAcknowledgedAt),
    emailVerifiedAt: safeNullableIsoString(viewerUser.emailVerifiedAt),
    lastReauthenticatedAt: safeNullableIsoString(viewerUser.lastReauthenticatedAt),
    withdrawalCooldownUntil: safeNullableIsoString(viewerUser.withdrawalCooldownUntil),
    mfaEnabled: Boolean(viewerUser.mfaEnabled),
    invitePolicy: (viewerScout.invitationPolicy as InvitationPolicy) || 'EVERYONE',
    muteReferrals: Boolean(viewerScout.muteReferrals),
    profileVisibility:
      viewerScout.profileVisibility === 'PUBLIC'
        ? 'PUBLIC'
        : viewerScout.profileVisibility === 'NETWORK_ONLY'
          ? 'NETWORK_ONLY'
          : 'PRIVATE',
    kycVerified,
    bankVerified,
    bankSummary: payoutBankRec?.reviewerNotes || (bankVerified ? 'Verified Naira Account' : 'Not submitted'),
    isSeller: Boolean(sellerProfile),
    sellerRole: authCtx.seller?.role ?? null,
    sellerPermissions: authCtx.seller?.permissions ?? null,
    sellerProfile,
    sellerRegistrationDraft: (viewerUser.sellerRegistrationDraft as Record<string, unknown> | null) ?? null,
    sellerVerificationStatus: authCtx.seller?.sellerVerificationStatus ?? 'NOT_STARTED',
    verifications: myVerifs,
    teamMembers,
    pendingTeamInvitations,
    subscriptionTransactions,
    adminRole: authCtx.adminRole ?? null,
    sellerPlan: sellerProfile ? planEnumToId(sellerProfile.subscriptionPlan) : 'starter',
    activeRestrictions: authCtx.activeRestrictions,
    governanceAppeals: myAppeals,
    closureAssessment: {
      openBuyerOrdersCount,
      openSellerOrdersCount,
      disputedOrdersCount,
      activeListingsCount: activePublishedCount,
      pendingWalletKobo: viewerWallet.pendingKobo,
      availableWalletKobo: viewerWallet.availableKobo,
      canCloseFullAccount: closureBlockingReason === null,
      blockingReason: closureBlockingReason,
    },
  };

  // Active Blocks only (NS-PRD11-012: unblocked rows retained with status='UNBLOCKED')
  const blockRows = await db
    .select()
    .from(userBlocks)
    .where(
      and(
        eq(userBlocks.status, 'ACTIVE'),
        or(eq(userBlocks.blockerId, viewerUserId), eq(userBlocks.blockedId, viewerUserId))
      )
    );

  const blockedSet = new Set<string>();
  const myBlocks = [];
  for (const b of blockRows) {
    if (b.blockerId === viewerUserId) {
      blockedSet.add(b.blockedId);
      const bs = scoutByUserId.get(b.blockedId);
      myBlocks.push({
        userId: b.blockedId,
        username: bs?.username || 'user',
        displayName: bs?.displayName || 'Blocked User',
        createdAt: safeIsoString(b.createdAt),
      });
    } else {
      blockedSet.add(b.blockerId);
    }
  }

  // Per-Scout notification-only mutes (A2 / Module 11.11)
  let myMutedScouts: MutedScoutDTO[] = [];
  const mutedByViewerSet = new Set<string>();
  try {
    const muteRows = await db
      .select()
      .from(mutedScouts)
      .where(and(eq(mutedScouts.muterId, viewerUserId), eq(mutedScouts.status, 'ACTIVE')))
      .orderBy(desc(mutedScouts.mutedAt));
    myMutedScouts = muteRows.map((m) => {
      mutedByViewerSet.add(m.mutedUserId);
      const ms = scoutByUserId.get(m.mutedUserId);
      return {
        userId: m.mutedUserId,
        username: ms?.username || 'scout',
        displayName: ms?.displayName || 'Scout',
        avatarUrl: ms?.avatarUrl ?? null,
        mutedAt: safeIsoString(m.mutedAt),
      };
    });
  } catch (err) {
    console.error('[getNairaScoutSnapshot] mutedScouts failed:', formatPostgresError(err), err);
  }

  // Active Contacts only (NS-PRD11-016: soft-terminated contacts preserve history)
  const contactRows = await db
    .select()
    .from(scoutsListContacts)
    .where(
      and(
        eq(scoutsListContacts.ownerUserId, viewerUserId),
        eq(scoutsListContacts.status, 'ACTIVE')
      )
    )
    .orderBy(desc(scoutsListContacts.createdAt));

  const myContacts: ScoutsListContact[] = contactRows.map((c) => {
    const cs = scoutByUserId.get(c.contactUserId);
    const seller = allSellers.find((sp) => sp.ownerUserId === c.contactUserId);
    const flags = seller
      ? getSellerFlags(seller.id)
      : { hasActiveSellerBadge: false, isSellerVerified: false };
    const preferredCategories = Array.isArray(cs?.preferredCategories) ? cs.preferredCategories : [];
    const interestCategories = Array.isArray(c.interestCategories) ? c.interestCategories : [];
    return {
      contactId: c.id,
      ownerUserId: c.ownerUserId,
      scoutId: c.contactUserId,
      handle: cs?.username || 'scout',
      displayName: cs?.displayName || 'Scout',
      avatarUrl: cs?.avatarUrl ?? null,
      city: cs?.locationState || 'Nigeria',
      preferredCategories,
      interestCategories,
      muteReferrals: Boolean(cs?.muteReferrals),
      isMutedByViewer: mutedByViewerSet.has(c.contactUserId),
      addedAt: safeIsoString(c.createdAt).slice(0, 10),
      blocked: blockedSet.has(c.contactUserId),
      ...flags,
    };
  });

  // Invitations (supports open external links where recipientId IS NULL)
  const inviteRows = await db
    .select()
    .from(scoutsListInvitations)
    .where(
      or(
        eq(scoutsListInvitations.senderId, viewerUserId),
        eq(scoutsListInvitations.recipientId, viewerUserId)
      )
    )
    .orderBy(desc(scoutsListInvitations.createdAt));

  const myInvitations: ScoutsListInvitation[] = inviteRows.map((i) => {
    const isIncoming = i.recipientId === viewerUserId;
    const otherId = isIncoming ? i.senderId : (i.recipientId ?? '');
    const os = otherId ? scoutByUserId.get(otherId) : undefined;
    const expMs = safeTimeMs(i.expiresAt);
    const expired = i.status === 'PENDING' && expMs > 0 && expMs <= Date.now();
    return {
      id: i.id,
      senderId: i.senderId,
      recipientId: i.recipientId ?? null,
      direction: isIncoming ? 'incoming' : 'outgoing',
      otherScoutId: otherId,
      otherHandle: i.recipientId ? (os?.username || 'scout') : 'open_link',
      otherDisplayName: i.recipientId ? (os?.displayName || 'Scout') : 'Shareable Invite Link',
      otherAvatarUrl: os?.avatarUrl ?? null,
      otherCity: i.recipientId ? (os?.locationState || 'Nigeria') : 'External Link',
      invitationChannel:
        i.invitationChannel === 'EXTERNAL_LINK' ? 'EXTERNAL_LINK' : 'IN_APP',
      invitationToken: i.invitationToken ?? null,
      personalMessage: i.personalMessage ?? null,
      cancellationReason: i.cancellationReason ?? null,
      interestCategories: Array.isArray(i.interestCategories) ? i.interestCategories : [],
      status: (expired ? 'expired' : i.status.toLowerCase()) as ScoutsListInvitation['status'],
      createdAt: safeIsoString(i.createdAt),
      expiresAt: safeIsoString(i.expiresAt).slice(0, 10),
    };
  });

  // Referral Events + external recipient claims + live view/forwarding/claim counters
  const [refRows, myClaimRows] = await Promise.all([
    db
      .select()
      .from(productReferralEvents)
      .orderBy(desc(productReferralEvents.createdAt)),
    db
      .select()
      .from(referralRecipients)
      .where(eq(referralRecipients.recipientUserId, viewerUserId)),
  ]);
  const myClaimByEventId = new Map(myClaimRows.map((c) => [c.referralEventId, c]));
  const queryRefTrimmed = referralEventQuery?.trim() || null;

  const relevantRefIds = Array.from(
    new Set(
      refRows
        .filter(
          (r) =>
            r.senderScoutId === viewerUserId ||
            r.recipientScoutId === viewerUserId ||
            myClaimByEventId.has(r.id) ||
            (Boolean(queryRefTrimmed) &&
              (r.id === queryRefTrimmed || r.referralToken === queryRefTrimmed))
        )
        .map((r) => r.id)
    )
  );

  const viewCountMap = new Map<string, number>();
  const forwardingCountMap = new Map<string, number>();
  const claimCountMap = new Map<string, number>();
  if (relevantRefIds.length > 0) {
    try {
      const [viewCounts, forwardCounts, claimCounts] = await Promise.all([
        db
          .select({
            referralEventId: referralViews.referralEventId,
            cnt: sql<number>`COUNT(*)::int`,
          })
          .from(referralViews)
          .where(inArray(referralViews.referralEventId, relevantRefIds))
          .groupBy(referralViews.referralEventId),
        db
          .select({
            referralEventId: referralForwardingEvents.referralEventId,
            cnt: sql<number>`COUNT(*)::int`,
          })
          .from(referralForwardingEvents)
          .where(inArray(referralForwardingEvents.referralEventId, relevantRefIds))
          .groupBy(referralForwardingEvents.referralEventId),
        db
          .select({
            referralEventId: referralRecipients.referralEventId,
            cnt: sql<number>`COUNT(*)::int`,
          })
          .from(referralRecipients)
          .where(inArray(referralRecipients.referralEventId, relevantRefIds))
          .groupBy(referralRecipients.referralEventId),
      ]);
      for (const vc of viewCounts) viewCountMap.set(vc.referralEventId, Number(vc.cnt || 0));
      for (const fc of forwardCounts) forwardingCountMap.set(fc.referralEventId, Number(fc.cnt || 0));
      for (const cc of claimCounts) claimCountMap.set(cc.referralEventId, Number(cc.cnt || 0));
    } catch {
      // Tables may still be initializing
    }
  }

  const enrichCounts = (dto: ProductReferralEvent): ProductReferralEvent => ({
    ...dto,
    viewCount: viewCountMap.get(dto.id) ?? (dto.viewingStatus === 'VIEWED' ? 1 : 0),
    forwardingCount: forwardingCountMap.get(dto.id) ?? 0,
    recipientClaimCount:
      dto.channel === 'EXTERNAL_LINK'
        ? claimCountMap.get(dto.id) ?? 0
        : dto.recipientScoutId
          ? 1
          : 0,
  });

  const referralsInbox = refRows
    .filter(
      (r) =>
        (r.recipientScoutId === viewerUserId ||
          myClaimByEventId.has(r.id) ||
          (Boolean(queryRefTrimmed) &&
            (r.id === queryRefTrimmed || r.referralToken === queryRefTrimmed))) &&
        !blockedSet.has(r.senderScoutId)
    )
    .map((r) => enrichCounts(mapReferralEvent(r, myClaimByEventId.get(r.id) ?? null)));

  const sentReferrals = refRows
    .filter((r) => r.senderScoutId === viewerUserId)
    .map((r) => enrichCounts(mapReferralEvent(r)));

  // Orders & Ledger (NS-BIZ-002 & 7.11.5.7: scope Seller business orders to sellerProfile.ownerUserId with least-privilege RBAC)
  const allOrders = await db
    .select()
    .from(marketplaceOrders)
    .orderBy(desc(marketplaceOrders.createdAt));

  const sellerOwnerUserId = sellerProfile?.ownerUserId ?? null;
  const canSeeDetailedSellerOrders = Boolean(
    sellerProfile &&
      authCtx.seller &&
      (sellerOwnerUserId === viewerUserId ||
        authCtx.seller.role === 'BUSINESS_ADMIN' ||
        authCtx.seller.permissions.canManageOrders ||
        Boolean(authCtx.seller.permissions.canViewFinancials))
  );

  const addrChangesByOrderId = new Map<string, OrderAddressChangeRequestDTO[]>();
  try {
    const addrChangeRows = await db
      .select()
      .from(orderAddressChangeRequests)
      .orderBy(desc(orderAddressChangeRequests.createdAt));
    for (const r of addrChangeRows) {
      const dto: OrderAddressChangeRequestDTO = {
        id: r.id,
        orderId: r.orderId,
        buyerUserId: r.buyerUserId,
        sellerUserId: r.sellerUserId,
        previousAddressSnapshot: r.previousAddressSnapshot ?? null,
        requestedAddressSnapshot: r.requestedAddressSnapshot,
        reason: r.reason,
        status: r.status as OrderAddressChangeRequestDTO['status'],
        reviewedBy: r.reviewedBy ?? null,
        reviewerNote: r.reviewerNote ?? null,
        reviewedAt: safeNullableIsoString(r.reviewedAt),
        createdAt: safeIsoString(r.createdAt),
      };
      const arr = addrChangesByOrderId.get(r.orderId) ?? [];
      arr.push(dto);
      addrChangesByOrderId.set(r.orderId, arr);
    }
  } catch (err) {
    console.error('[getNairaScoutSnapshot] orderAddressChangeRequests failed:', formatPostgresError(err), err);
  }

  const visibleOrders: MarketplaceOrder[] = allOrders
    .filter((o) => {
      const normalized = normalizeCommissionBreakdown(
        o.commissionSnapshot,
        Number(o.eligibleMerchandiseKobo)
      );
      return (
        o.buyerScoutId === viewerUserId ||
        (canSeeDetailedSellerOrders && sellerOwnerUserId && o.sellerScoutId === sellerOwnerUserId) ||
        normalized.allocations.some((a) => a.scoutId === viewerUserId)
      );
    })
    .map((o) => {
      const reqs = addrChangesByOrderId.get(o.id) ?? [];
      const pendingReq = reqs.find((r) => r.status === 'PENDING') ?? null;
      const isBuyerOnly =
        o.buyerScoutId === viewerUserId &&
        !(canSeeDetailedSellerOrders && sellerOwnerUserId && o.sellerScoutId === sellerOwnerUserId) &&
        !authCtx.adminRole;
      const normalizedSnapshot = normalizeCommissionBreakdown(
        o.commissionSnapshot,
        Number(o.eligibleMerchandiseKobo)
      );
      const sanitizedSnapshot: CommissionBreakdown = isBuyerOnly
        ? {
            ...normalizedSnapshot,
            allocations: [],
          }
        : normalizedSnapshot;
      return {
        id: o.id,
        orderGroupId: o.orderGroupId ?? null,
        checkoutSessionId: o.checkoutSessionId ?? null,
        buyerScoutId: o.buyerScoutId,
        buyerDisplayName: o.buyerDisplayName,
        productListingId: o.productListingId,
        productTitle: o.productTitle,
        sellerScoutId: o.sellerScoutId,
        sellerName: o.sellerName,
        quantity: o.quantity,
        eligibleMerchandiseKobo: Number(o.eligibleMerchandiseKobo),
        deliveryFeeKobo: Number(o.deliveryFeeKobo),
        taxKobo: Number(o.taxKobo ?? 0),
        totalChargedKobo: Number(o.totalChargedKobo),
        deliveryMethod: (o.deliveryMethod as DeliveryMethod) || 'DELIVERY',
        deliveryAddressSnapshot: o.deliveryAddressSnapshot ?? null,
        pickupArea: o.pickupArea ?? null,
        attributionType: o.attributionType as 'direct' | 'referral_card',
        referralEventId: o.referralEventId,
        fulfilmentStatus: o.fulfilmentStatus as OrderFulfilmentStatus,
        fulfilmentDeadline: safeIsoString(o.fulfilmentDeadline).slice(0, 10),
        deliveredAt: safeNullableIsoString(o.deliveredAt),
        buyerConfirmedAt: safeNullableIsoString(o.buyerConfirmedAt),
        buyerConfirmationDueAt: safeNullableIsoString(o.buyerConfirmationDueAt),
        completedAt: safeNullableIsoString(o.completedAt),
        createdAt: safeIsoString(o.createdAt).slice(0, 10),
        commissionSnapshot: sanitizedSnapshot,
        termsSnapshot: o.termsSnapshot ?? null,
        pendingAddressChangeRequest: pendingReq,
        addressChangeRequests: reqs,
      };
    });

  const ledgerRows = await db
    .select()
    .from(commissionLedgerEntries)
    .where(eq(commissionLedgerEntries.beneficiaryScoutId, viewerUserId))
    .orderBy(desc(commissionLedgerEntries.createdAt));

  const ledgerEntries: LedgerEntry[] = ledgerRows.map((l) => ({
    id: l.id,
    reference: l.reference,
    orderId: l.orderId,
    referralEventId: l.referralEventId,
    beneficiaryScoutId: l.beneficiaryScoutId,
    generation: l.generation,
    fractionLabel: l.fractionLabel,
    amountKobo: Number(l.amountKobo),
    status: l.status as LedgerEntryStatus,
    ruleVersion: l.ruleVersion,
    description: l.description,
    createdAt: safeIsoString(l.createdAt).slice(0, 10),
    linkedToReference: l.linkedToReference ?? undefined,
  }));

  const sellerOrders = sellerOwnerUserId
    ? allOrders.filter(
        (o) => o.sellerScoutId === sellerOwnerUserId && o.fulfilmentStatus !== 'Refunded'
      )
    : [];
  const eligibleMerchandiseKobo = sellerOrders.reduce(
    (sum, o) => sum + Number(o.eligibleMerchandiseKobo),
    0
  );
  const marketplaceCommissionKobo = sellerOrders.reduce(
    (sum, o) =>
      sum +
      normalizeCommissionBreakdown(o.commissionSnapshot, Number(o.eligibleMerchandiseKobo))
        .marketplaceCommissionKobo,
    0
  );
  const referralPoolGeneratedKobo = sellerOrders.reduce(
    (sum, o) =>
      sum +
      normalizeCommissionBreakdown(o.commissionSnapshot, Number(o.eligibleMerchandiseKobo))
        .referralPoolKobo,
    0
  );

  // Sanitized Directory Search & E10.4 Metrics (PostgreSQL only; Private-by-Default NS-SCT-015)
  const e10MetricsMap = computeScoutE10MetricsMap(refRows, allOrders);
  const myContactIds = new Set(myContacts.map((c) => c.scoutId));
  const pendingOtherIds = new Set(
    myInvitations
      .filter((inv) => inv.status === 'pending' && inv.otherScoutId)
      .map((inv) => inv.otherScoutId)
  );

  const allScoutsDirectory: PublicScoutProfileDTO[] = allScouts
    .filter((s) => {
      if (s.userId === viewerUserId) return false;
      const u = userById.get(s.userId);
      if (
        !u ||
        u.accountStatus === 'CLOSED' ||
        u.accountStatus === 'CLOSURE_PENDING' ||
        u.accountStatus === 'SUSPENDED' ||
        u.accountStatus === 'PENDING_ACTIVATION'
      ) {
        return false;
      }
      if (blockedSet.has(s.userId)) return false;
      return true;
    })
    .map((s) => {
      const seller = allSellers.find((sp) => sp.ownerUserId === s.userId);
      const sellerVerif = seller
        ? allVerifs.find((v) => v.sellerProfileId === seller.id && v.category === 'SELLER')
        : undefined;
      const metrics = e10MetricsMap.get(s.userId) ?? {
        workingWithCount: 0,
        totalSoldUnits: 0,
      };

      return toPublicScoutProfileDTO({
        userId: s.userId,
        username: s.username,
        displayName: s.displayName,
        avatarUrl: s.avatarUrl,
        bio: s.bio,
        locationState: s.locationState,
        locationLga: s.locationLga ?? null,
        preferredCategories: s.preferredCategories,
        profileVisibility: s.profileVisibility,
        isViewerContact: myContactIds.has(s.userId),
        sellerStatus: seller ? normalizeSellerStatus(seller.sellerStatus) : null,
        sellerVerificationStatus: sellerVerif
          ? normalizeVerificationStatus(sellerVerif.status)
          : null,
        workingWithCount: metrics.workingWithCount,
        totalSoldUnits: metrics.totalSoldUnits,
      });
    });

  // NS-PRD11-002 (B4): Dismissible Suggested Scouts (strictly PUBLIC operational accounts, prioritized by shared preferredCategories)
  const dismissedSuggestionIds = new Set<string>();
  try {
    const dismissedRows = await db
      .select({ suggestedUserId: dismissedSuggestedScouts.suggestedUserId })
      .from(dismissedSuggestedScouts)
      .where(eq(dismissedSuggestedScouts.userId, viewerUserId));
    for (const d of dismissedRows) dismissedSuggestionIds.add(d.suggestedUserId);
  } catch {
    // Ignore if table not yet initialized
  }

  const viewerCats = new Set(
    (Array.isArray(viewerScout.preferredCategories) ? viewerScout.preferredCategories : []).map((c) =>
      c.toLowerCase()
    )
  );
  const suggestedScouts: PublicScoutProfileDTO[] = allScoutsDirectory
    .filter(
      (s) =>
        s.profileVisibility === 'PUBLIC' &&
        !myContactIds.has(s.userId) &&
        !pendingOtherIds.has(s.userId) &&
        !dismissedSuggestionIds.has(s.userId)
    )
    .map((s) => {
      const sharedCount = (s.preferredCategories ?? []).filter((c) =>
        viewerCats.has(c.toLowerCase())
      ).length;
      return { dto: s, sharedCount };
    })
    .sort(
      (a, b) =>
        b.sharedCount - a.sharedCount ||
        b.dto.totalSoldUnits - a.dto.totalSoldUnits ||
        b.dto.workingWithCount - a.dto.workingWithCount
    )
    .slice(0, 6)
    .map((x) => x.dto);

  // NS-PRD11-016 (11.16.4): Personal relationship history log (private to user)
  let myRelationshipHistory: RelationshipHistoryEntryDTO[] = [];
  try {
    const histRows = await db
      .select()
      .from(relationshipHistory)
      .where(eq(relationshipHistory.userId, viewerUserId))
      .orderBy(desc(relationshipHistory.createdAt))
      .limit(50);
    myRelationshipHistory = histRows.map((h) => {
      const other = scoutByUserId.get(h.otherUserId);
      return {
        id: h.id,
        userId: h.userId,
        otherUserId: h.otherUserId,
        otherHandle: other?.username || 'scout',
        otherDisplayName: other?.displayName || 'Scout',
        relationshipId: h.relationshipId ?? null,
        invitationId: h.invitationId ?? null,
        eventType: h.eventType,
        actorId: h.actorId ?? null,
        reason: h.reason ?? null,
        metadata: (h.metadata as Record<string, unknown>) ?? {},
        createdAt: safeIsoString(h.createdAt),
      };
    });
  } catch (err) {
    console.error('[getNairaScoutSnapshot] relationshipHistory failed:', formatPostgresError(err), err);
  }

  const notifRows = await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, viewerUserId))
    .orderBy(desc(notifications.createdAt));

  const supportRows = await db
    .select()
    .from(supportCases)
    .where(eq(supportCases.userId, viewerUserId))
    .orderBy(desc(supportCases.createdAt));

  // NS-SEL-070 (Part C Resolutions 1 & 2): Billing-cycle publication window (zero carryover)
  let monthlyPublicationsUsed = 0;
  let publicationCycleStart: string | undefined;
  let publicationCycleEnd: string | undefined;
  let publicationCycleLabel: string | undefined;
  if (sellerProfile) {
    try {
      const cycleWindow = getSellerPublicationCycleWindow({
        subscriptionPlan: sellerProfile.subscriptionPlan,
        subscriptionStartedAt: sellerProfile.subscriptionStartedAt,
        subscriptionExpiresAt: sellerProfile.subscriptionExpiresAt,
        createdAt: sellerProfile.createdAt,
      });
      publicationCycleStart = cycleWindow.cycleStart.toISOString();
      publicationCycleEnd = cycleWindow.cycleEnd.toISOString();
      publicationCycleLabel = cycleWindow.label;
      const pubEventRows = await db
        .select({
          id: listingPublicationEvents.id,
          createdAt: listingPublicationEvents.createdAt,
        })
        .from(listingPublicationEvents)
        .where(
          and(
            eq(listingPublicationEvents.sellerProfileId, sellerProfile.id),
            gte(listingPublicationEvents.createdAt, cycleWindow.cycleStart),
            lt(listingPublicationEvents.createdAt, cycleWindow.cycleEnd)
          )
        );
      const legacyCount = sellerListingRows.filter(
        (l) =>
          l.publishedAt &&
          safeTimeMs(l.publishedAt) >= cycleWindow.cycleStart.getTime() &&
          safeTimeMs(l.publishedAt) < cycleWindow.cycleEnd.getTime()
      ).length;
      monthlyPublicationsUsed = Math.max(pubEventRows.length, legacyCount);
    } catch (err) {
      console.error('[getNairaScoutSnapshot] publication cycle computation failed:', formatPostgresError(err), err);
    }
  }

  let cartRowsViewer: Array<{ id: string; expiresAt: Date | string | null }> = [];
  let viewerAddrRows: Array<typeof buyerAddresses.$inferSelect> = [];
  let viewerNotifPrefRows: Array<typeof notificationPreferences.$inferSelect> = [];
  await Promise.all([
    db
      .select({ id: cartItems.id, expiresAt: cartItems.expiresAt })
      .from(cartItems)
      .where(eq(cartItems.userId, viewerUserId))
      .then((r) => {
        cartRowsViewer = r;
      })
      .catch((err) => {
        console.error('[getNairaScoutSnapshot] cartItems failed:', formatPostgresError(err), err);
      }),
    db
      .select()
      .from(buyerAddresses)
      .where(eq(buyerAddresses.userId, viewerUserId))
      .orderBy(desc(buyerAddresses.isDefault), desc(buyerAddresses.createdAt))
      .then((r) => {
        viewerAddrRows = r;
      })
      .catch((err) => {
        console.error('[getNairaScoutSnapshot] buyerAddresses failed:', formatPostgresError(err), err);
      }),
    db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, viewerUserId))
      .then((r) => {
        viewerNotifPrefRows = r;
      })
      .catch((err) => {
        console.error('[getNairaScoutSnapshot] notificationPreferences failed:', formatPostgresError(err), err);
      }),
  ]);
  const activeCartCount = cartRowsViewer.filter(
    (c) => safeTimeMs(c.expiresAt) > Date.now()
  ).length;
  const prefByCode = new Map(viewerNotifPrefRows.map((p) => [p.categoryCode, p]));
  const buyerNotificationPreferences: NotificationPreferenceDTO[] = BUYER_NOTIFICATION_GROUPS.map(
    (g) => {
      const saved = prefByCode.get(g.code);
      return {
        categoryCode: g.code,
        label: g.label,
        description: g.description,
        isEssential: g.isEssential,
        inAppEnabled: g.isEssential ? true : (saved?.inAppEnabled ?? g.defaultInApp),
        emailEnabled: g.isEssential ? true : (saved?.emailEnabled ?? g.defaultEmail),
      };
    }
  );
  const supportCaseIds = supportRows.map((c) => c.id);
  let supportMsgRows: Array<typeof supportCaseMessages.$inferSelect> = [];
  if (supportCaseIds.length > 0) {
    try {
      supportMsgRows = await db
        .select()
        .from(supportCaseMessages)
        .where(inArray(supportCaseMessages.caseId, supportCaseIds))
        .orderBy(asc(supportCaseMessages.createdAt));
    } catch (err) {
      console.error('[getNairaScoutSnapshot] supportCaseMessages failed:', formatPostgresError(err), err);
      supportMsgRows = [];
    }
  }
  const msgsByCaseId = new Map<string, SupportCaseMessageDTO[]>();
  for (const m of supportMsgRows) {
    const arr = msgsByCaseId.get(m.caseId) ?? [];
    arr.push({
      id: m.id,
      caseId: m.caseId,
      authorUserId: m.authorUserId,
      authorRole: (m.authorRole as SupportCaseMessageDTO['authorRole']) || 'USER',
      message: m.message,
      attachments: Array.isArray(m.attachments) ? m.attachments : [],
      createdAt: safeIsoString(m.createdAt),
    });
    msgsByCaseId.set(m.caseId, arr);
  }

  let upstreamAncestry: AncestorNode[] = [];
  let downstreamGenerations: DownstreamGenerationStat[] = emptyDownstreamStats();
  try {
    [upstreamAncestry, downstreamGenerations] = await Promise.all([
      buildAncestryChainFromDb(db, viewerUserId),
      computeDownstreamFromDb(db, viewerUserId),
    ]);
  } catch (err) {
    console.error('[getNairaScoutSnapshot] ancestry/downstream failed:', formatPostgresError(err), err);
  }

  return {
    authenticated: true,
    dbConfigured,
    supabaseConfigured,
    activeScout,
    products: publishedProducts,
    sellerListings,
    scoutsList: myContacts,
    invitations: myInvitations,
    blockedUsers: myBlocks,
    mutedScouts: myMutedScouts,
    relationshipHistory: myRelationshipHistory,
    suggestedScouts,
    referralsInbox,
    sentReferrals,
    orders: visibleOrders,
    ledgerEntries,
    wallet: viewerWallet,
    upstreamAncestry,
    downstreamGenerations,
    sellerStats: {
      activeListingsCount: sellerListings.filter((l) => l.status === 'PUBLISHED').length,
      draftListingsCount: sellerListings.filter((l) => l.status === 'DRAFT').length,
      monthlyPublicationsUsed,
      publicationCycleStart,
      publicationCycleEnd,
      publicationCycleLabel,
      directOrdersCount: sellerOrders.filter((o) => o.attributionType === 'direct').length,
      referralOrdersCount: sellerOrders.filter((o) => o.attributionType === 'referral_card').length,
      eligibleMerchandiseKobo,
      marketplaceCommissionKobo,
      referralPoolGeneratedKobo,
      netSellerProceedsKobo: eligibleMerchandiseKobo - marketplaceCommissionKobo,
    },
    notifications: notifRows.map((n) => ({
      id: n.id,
      userId: n.userId,
      category: n.category,
      title: n.title,
      body: n.body,
      actionUrl: n.actionUrl ?? null,
      createdAt: safeIsoString(n.createdAt),
      isRead: n.isRead,
      read: n.isRead,
      readAt: safeNullableIsoString(n.readAt),
    })),
    supportCases: supportRows.map((c) => ({
      id: c.id,
      userId: c.userId,
      topic: c.topic as SupportCase['topic'],
      subject: c.subject,
      details: c.details,
      orderId: c.orderId ?? null,
      orderItemId: c.orderItemId ?? null,
      productListingId: c.productListingId ?? null,
      sellerScoutId: c.sellerScoutId ?? null,
      attachments: Array.isArray(c.attachments) ? c.attachments : [],
      messages: msgsByCaseId.get(c.id) ?? [],
      status: c.status as SupportCase['status'],
      updatedAt: safeNullableIsoString(c.updatedAt) ?? undefined,
      createdAt: safeIsoString(c.createdAt),
    })),
    cartCount: activeCartCount,
    buyerAddresses: viewerAddrRows.map((a) => ({
      id: a.id,
      userId: a.userId,
      label: a.label,
      recipientName: a.recipientName,
      phone: a.phone,
      addressLine1: a.addressLine1,
      addressLine2: a.addressLine2 ?? null,
      city: a.city,
      state: a.state,
      lga: a.lga,
      landmark: a.landmark ?? null,
      isDefault: a.isDefault,
      createdAt: safeIsoString(a.createdAt),
      updatedAt: safeIsoString(a.updatedAt),
    })),
    buyerNotificationPreferences,
    allScoutsDirectory,
    states: statesList,
    lgas: lgasList,
    categories: activeCategoriesList,
    platformPolicies: publishedPoliciesList,
  };
}

// ============================================================================
// SERVER-ENFORCED TRANSACTIONAL ACTIONS (100% DRIZZLE POSTGRESQL)
// ============================================================================

async function resolveDeliverySnapshotForOrderTx(
  tx: Parameters<Parameters<NairaScoutDb['transaction']>[0]>[0],
  actorUserId: string,
  coverage: DeliveryCoverageConfig,
  deliveryMethod: DeliveryMethod,
  addressId?: string | null,
  inlineAddress?: DeliveryAddressInput | null
): Promise<{
  deliveryMethod: DeliveryMethod;
  deliveryAddressSnapshot: DeliveryAddressSnapshot | null;
  pickupArea: string | null;
}> {
  if (deliveryMethod === 'PICKUP') {
    if (!coverage.pickupAvailable) {
      throw new AuthorizationError(
        'Store pickup is not available for this product.',
        400,
        'PICKUP_NOT_AVAILABLE'
      );
    }
    return {
      deliveryMethod: 'PICKUP',
      deliveryAddressSnapshot: null,
      pickupArea: coverage.pickupArea || 'Seller Store Pickup',
    };
  }

  const nowIso = new Date().toISOString();
  if (addressId) {
    if (!isUuid(addressId)) {
      throw new AuthorizationError('Invalid delivery address selected.', 400, 'INVALID_ADDRESS');
    }
    const [addr] = await tx
      .select()
      .from(buyerAddresses)
      .where(and(eq(buyerAddresses.id, addressId), eq(buyerAddresses.userId, actorUserId)))
      .limit(1);
    if (!addr) {
      throw new AuthorizationError('Selected delivery address not found.', 404, 'ADDRESS_NOT_FOUND');
    }
    if (!isStateCoveredBySeller(coverage.states, addr.state)) {
      throw new AuthorizationError(
        `Seller only delivers to: ${coverage.states.join(', ')}. Choose another address or Pickup.`,
        409,
        'STATE_NOT_COVERED'
      );
    }
    return {
      deliveryMethod: 'DELIVERY',
      deliveryAddressSnapshot: {
        addressId: addr.id,
        label: addr.label,
        recipientName: addr.recipientName,
        phone: addr.phone,
        addressLine1: addr.addressLine1,
        addressLine2: addr.addressLine2 ?? null,
        city: addr.city,
        state: addr.state,
        lga: addr.lga,
        landmark: addr.landmark ?? null,
        capturedAt: nowIso,
      },
      pickupArea: null,
    };
  }

  if (inlineAddress) {
    const phoneCheck = normalizeNigerianPhone(inlineAddress.phone || '');
    if (!phoneCheck.valid) {
      throw new AuthorizationError(phoneCheck.error || 'Invalid Nigerian phone number.', 400, 'INVALID_PHONE');
    }
    const recipientName = String(inlineAddress.recipientName || '').trim();
    const addressLine1 = String(inlineAddress.addressLine1 || '').trim();
    const city = String(inlineAddress.city || '').trim();
    const state = String(inlineAddress.state || '').trim();
    const lga = String(inlineAddress.lga || '').trim();
    if (!recipientName || !addressLine1 || !city || !state || !lga) {
      throw new AuthorizationError(
        'Recipient name, street address, city, state, and LGA are required for delivery.',
        400,
        'INVALID_ADDRESS'
      );
    }
    if (!isStateCoveredBySeller(coverage.states, state)) {
      throw new AuthorizationError(
        `Seller only delivers to: ${coverage.states.join(', ')}. Choose another state or Pickup.`,
        409,
        'STATE_NOT_COVERED'
      );
    }
    return {
      deliveryMethod: 'DELIVERY',
      deliveryAddressSnapshot: {
        addressId: null,
        label: inlineAddress.label?.trim() || 'Checkout Address',
        recipientName,
        phone: phoneCheck.normalized,
        addressLine1,
        addressLine2: inlineAddress.addressLine2?.trim() || null,
        city,
        state,
        lga,
        landmark: inlineAddress.landmark?.trim() || null,
        capturedAt: nowIso,
      },
      pickupArea: null,
    };
  }

  // Fallback to saved default address if present
  const [defaultAddr] = await tx
    .select()
    .from(buyerAddresses)
    .where(eq(buyerAddresses.userId, actorUserId))
    .orderBy(desc(buyerAddresses.isDefault), desc(buyerAddresses.createdAt))
    .limit(1);
  if (!defaultAddr) {
    throw new AuthorizationError(
      'Please add or select a Nigerian delivery address before completing your order.',
      400,
      'ADDRESS_REQUIRED'
    );
  }
  if (!isStateCoveredBySeller(coverage.states, defaultAddr.state)) {
    throw new AuthorizationError(
      `Your saved address (${defaultAddr.state}) is outside the Seller's delivery coverage (${coverage.states.join(', ')}).`,
      409,
      'STATE_NOT_COVERED'
    );
  }
  return {
    deliveryMethod: 'DELIVERY',
    deliveryAddressSnapshot: {
      addressId: defaultAddr.id,
      label: defaultAddr.label,
      recipientName: defaultAddr.recipientName,
      phone: defaultAddr.phone,
      addressLine1: defaultAddr.addressLine1,
      addressLine2: defaultAddr.addressLine2 ?? null,
      city: defaultAddr.city,
      state: defaultAddr.state,
      lga: defaultAddr.lga,
      landmark: defaultAddr.landmark ?? null,
      capturedAt: nowIso,
    },
    pickupArea: null,
  };
}

// NS-COM-001, NS-ORD-001 & NS-PRD10-003..010: Order checkout with delivery/pickup snapshot, explicit expired-referral switch & 13-gen ledger
export async function createOrderFromCheckout(
  actorUserId: string,
  input: {
    productListingId: string;
    quantity: number;
    referralEventId: string | null;
    allowDirectFallback?: boolean;
    deliveryMethod?: DeliveryMethod;
    addressId?: string | null;
    inlineAddress?: DeliveryAddressInput | null;
    checkoutSessionId?: string | null;
    orderGroupId?: string | null;
  }
): Promise<MarketplaceOrder> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);
  assertCapabilityNotRestricted(ctx, 'INITIATE_PURCHASE');

  const buyerRows = await db
    .select()
    .from(scoutProfiles)
    .where(eq(scoutProfiles.userId, actorUserId))
    .limit(1);
  const buyerScout = buyerRows[0];
  if (!buyerScout) {
    throw new AuthorizationError('Scout profile not provisioned.', 400, 'SCOUT_NOT_FOUND');
  }

  return db.transaction(async (tx) => {
    const listingRows = await tx
      .select()
      .from(productListings)
      .where(
        and(
          eq(productListings.id, input.productListingId),
          eq(productListings.status, 'PUBLISHED')
        )
      )
      .limit(1);
    const product = listingRows[0];
    if (!product) {
      throw new AuthorizationError('Published product listing not found.', 404, 'LISTING_NOT_FOUND');
    }

    if (product.expiresAt && product.expiresAt.getTime() <= Date.now()) {
      throw new AuthorizationError(
        'This listing has expired after its 10-day duration and is unavailable for purchase.',
        409,
        'LISTING_EXPIRED'
      );
    }
    if (product.moderationStatus && product.moderationStatus !== 'APPROVED') {
      throw new AuthorizationError(
        'This listing is currently under moderation review and cannot accept new orders.',
        409,
        'LISTING_UNDER_REVIEW'
      );
    }
    if (
      product.availabilityStatus === 'TEMPORARILY_UNAVAILABLE' ||
      product.availabilityStatus === 'DISCONTINUED'
    ) {
      throw new AuthorizationError(
        `This product is marked ${product.availabilityStatus.replace(/_/g, ' ').toLowerCase()} by the Seller.`,
        409,
        'LISTING_UNAVAILABLE'
      );
    }

    const [sellerRow] = await tx
      .select()
      .from(sellerProfiles)
      .where(eq(sellerProfiles.id, product.sellerProfileId))
      .limit(1);
    const [sellerVerif] = await tx
      .select({ status: verificationRecords.status })
      .from(verificationRecords)
      .where(
        and(
          eq(verificationRecords.sellerProfileId, product.sellerProfileId),
          eq(verificationRecords.category, 'SELLER')
        )
      )
      .limit(1);
    if (
      !sellerRow ||
      normalizeSellerStatus(sellerRow.sellerStatus) !== 'ACTIVE' ||
      sellerRow.isStorePaused ||
      normalizeVerificationStatus(sellerVerif?.status) !== 'VERIFIED'
    ) {
      throw new AuthorizationError(
        'This Seller storefront is currently paused or inactive for new orders.',
        409,
        'SELLER_STORE_UNAVAILABLE'
      );
    }

    const reqQty = Math.max(1, Math.floor(input.quantity || 1));
    if (product.stock < reqQty || product.stock <= 0) {
      throw new AuthorizationError('Insufficient product inventory.', 400, 'OUT_OF_STOCK');
    }
    const qty = reqQty;

    const coverage = sanitizeDeliveryCoverage(product.deliveryCoverage, product.sellerCity);
    const requestedMethod: DeliveryMethod = input.deliveryMethod === 'PICKUP' ? 'PICKUP' : 'DELIVERY';
    const deliveryResolved = await resolveDeliverySnapshotForOrderTx(
      tx,
      actorUserId,
      coverage,
      requestedMethod,
      input.addressId,
      input.inlineAddress
    );

    let validReferralEventId: string | null = null;
    if (input.referralEventId) {
      const refKey = input.referralEventId.trim();
      const evRows = isUuid(refKey)
        ? await tx
            .select()
            .from(productReferralEvents)
            .where(eq(productReferralEvents.id, refKey))
            .limit(1)
        : await tx
            .select()
            .from(productReferralEvents)
            .where(eq(productReferralEvents.referralToken, refKey))
            .limit(1);
      const refEvent = evRows[0];
      const effectiveExpiryMs = refEvent
        ? Math.max(
            refEvent.expiresAt.getTime(),
            refEvent.protectionExpiresAt ? refEvent.protectionExpiresAt.getTime() : 0
          )
        : 0;

      let recipientMatch = Boolean(refEvent && refEvent.recipientScoutId === actorUserId);
      if (refEvent && refEvent.channel === 'EXTERNAL_LINK' && refEvent.senderScoutId !== actorUserId) {
        const [claimRow] = await tx
          .select()
          .from(referralRecipients)
          .where(
            and(
              eq(referralRecipients.referralEventId, refEvent.id),
              eq(referralRecipients.recipientUserId, actorUserId)
            )
          )
          .limit(1);
        const [blockRow] = await tx
          .select({ blockerId: userBlocks.blockerId })
          .from(userBlocks)
          .where(
            and(
              eq(userBlocks.status, 'ACTIVE'),
              or(
                and(eq(userBlocks.blockerId, actorUserId), eq(userBlocks.blockedId, refEvent.senderScoutId)),
                and(eq(userBlocks.blockerId, refEvent.senderScoutId), eq(userBlocks.blockedId, actorUserId))
              )
            )
          )
          .limit(1);
        recipientMatch = Boolean(!blockRow && (claimRow || refEvent.recipientScoutId === null));
      }

      const hasProtectedCheckout = Boolean(
        refEvent?.protectionExpiresAt && refEvent.protectionExpiresAt.getTime() >= Date.now()
      );
      const lifecycleUsable = Boolean(
        refEvent &&
          (refEvent.lifecycleStatus === 'ACTIVE' ||
            (hasProtectedCheckout && refEvent.lifecycleStatus !== 'RESTRICTED')) &&
          (refEvent.channel === 'EXTERNAL_LINK' || refEvent.status === 'active' || hasProtectedCheckout)
      );
      const isReferralUsable = Boolean(
        refEvent &&
          recipientMatch &&
          refEvent.senderScoutId !== actorUserId &&
          refEvent.productListingId === product.id &&
          lifecycleUsable &&
          effectiveExpiryMs >= Date.now()
      );
      if (!isReferralUsable) {
        if (!input.allowDirectFallback) {
          throw new AuthorizationError(
            'Referral card is invalid, expired, or belongs to another Scout. Switch to Direct Marketplace to continue.',
            409,
            'REFERRAL_EXPIRED_CAN_SWITCH_DIRECT'
          );
        }
      } else {
        validReferralEventId = refEvent!.id;
        if (refEvent!.channel === 'EXTERNAL_LINK') {
          await tx
            .insert(referralRecipients)
            .values({
              referralEventId: refEvent!.id,
              recipientUserId: actorUserId,
              claimSource: 'CHECKOUT',
              viewingStatus: 'VIEWED',
              attributionStatus: 'CONFIRMED',
            })
            .onConflictDoUpdate({
              target: [referralRecipients.referralEventId, referralRecipients.recipientUserId],
              set: {
                lastOpenedAt: new Date(),
                viewingStatus: 'VIEWED',
                attributionStatus: 'CONFIRMED',
              },
            });
          await tx
            .update(productReferralEvents)
            .set({
              viewingStatus: 'VIEWED',
              attributionStatus: 'CONFIRMED',
              openedAt: refEvent!.openedAt ?? new Date(),
            })
            .where(eq(productReferralEvents.id, refEvent!.id));
        } else {
          await tx
            .update(productReferralEvents)
            .set({
              status: 'converted',
              viewingStatus: 'VIEWED',
              attributionStatus: 'CONFIRMED',
              deliveredAt: refEvent!.deliveredAt ?? refEvent!.createdAt,
              openedAt: refEvent!.openedAt ?? new Date(),
            })
            .where(eq(productReferralEvents.id, refEvent!.id));
        }
        await tx.insert(referralStatusHistory).values({
          referralEventId: refEvent!.id,
          actorUserId,
          dimension: 'ATTRIBUTION',
          previousStatus: refEvent!.attributionStatus || 'NOT_ESTABLISHED',
          newStatus: 'CONFIRMED',
          reason: `Confirmed via checkout (${refEvent!.channel})`,
        });
      }
    }

    const nextStock = product.stock - qty;
    const nextAvailability = computeAvailabilityStatus({
      stock: nextStock,
      lowStockThreshold: product.lowStockThreshold ?? DEFAULT_LOW_STOCK_THRESHOLD,
      currentAvailability: product.availabilityStatus,
    });

    await tx
      .update(productListings)
      .set({
        stock: nextStock,
        availabilityStatus: nextAvailability,
        updatedAt: new Date(),
      })
      .where(eq(productListings.id, product.id));

    const eligibleMerchandiseKobo = Number(product.priceKobo) * qty;
    const deliveryFeeKobo =
      deliveryResolved.deliveryMethod === 'PICKUP' ? 0 : Number(product.deliveryFeeKobo);
    const taxKobo = 0;
    const totalChargedKobo = eligibleMerchandiseKobo + deliveryFeeKobo + taxKobo;
    const isReferral = Boolean(validReferralEventId);

    // Approved Conflict A1 (Option 1): Use the selected product-referral chain (Tier 1 = senderScoutId, Tiers 2..13 = ancestryChain reversed)
    // Preserve full unlimited ancestry chain in referral_ancestry_snapshots; cap commission distribution at 13 generations.
    let fullProductChain: OrderedChainNode[] = [];
    let matchedRefEvent: typeof productReferralEvents.$inferSelect | null = null;
    if (isReferral && validReferralEventId) {
      const [ev] = await tx
        .select()
        .from(productReferralEvents)
        .where(eq(productReferralEvents.id, validReferralEventId))
        .limit(1);
      if (ev) {
        matchedRefEvent = ev;
        const [senderScout] = await tx
          .select({ username: scoutProfiles.username })
          .from(scoutProfiles)
          .where(eq(scoutProfiles.userId, ev.senderScoutId))
          .limit(1);
        fullProductChain = buildProductReferralChainNodes({
          senderScoutId: ev.senderScoutId,
          senderHandle: senderScout?.username || 'scout',
          senderEventId: ev.id,
          upstreamChain: Array.isArray(ev.ancestryChain) ? ev.ancestryChain : [],
        });
      }
    }

    const orderId = `ORD-${Date.now().toString().slice(-6)}${Math.floor(10 + Math.random() * 89)}`;
    const now = new Date();
    const deadline = new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000);

    // Pre-check self-referral & related-account fraud signals before eligibility assessment (Decision B8)
    // Alert rows are persisted after marketplaceOrders insert so the order_id FK succeeds atomically.
    const activeSchedule = await loadActiveScheduleForDepth(
      tx,
      Math.min(fullProductChain.length, 13)
    );
    const flaggedPreviewIds = new Set<string>();
    if (isReferral && fullProductChain.some((n) => n.scoutId === actorUserId)) {
      flaggedPreviewIds.add(actorUserId);
    }
    const directRefId = fullProductChain[0]?.scoutId;
    if (isReferral && directRefId) {
      const [bu, ru] = await Promise.all([
        tx.select({ phone: users.phone }).from(users).where(eq(users.id, actorUserId)).limit(1),
        tx.select({ phone: users.phone }).from(users).where(eq(users.id, directRefId)).limit(1),
      ]);
      if (bu[0]?.phone && ru[0]?.phone && bu[0].phone === ru[0].phone) {
        flaggedPreviewIds.add(directRefId);
      }
      const bankRows = await tx
        .select({ userId: verificationRecords.userId, notes: verificationRecords.reviewerNotes })
        .from(verificationRecords)
        .where(
          and(
            inArray(verificationRecords.userId, [actorUserId, directRefId]),
            eq(verificationRecords.category, 'PAYOUT_BANK'),
            eq(verificationRecords.status, 'VERIFIED')
          )
        );
      const bBank = bankRows.find((b) => b.userId === actorUserId)?.notes?.trim();
      const rBank = bankRows.find((b) => b.userId === directRefId)?.notes?.trim();
      if (bBank && rBank && bBank.toLowerCase() === rBank.toLowerCase()) {
        flaggedPreviewIds.add(directRefId);
      }
    }

    // Approved Conflict A3: Assess each ancestor independently (RESTRICTED without referral restriction = Eligible, SUSPENDED/fraud = On Hold, CLOSED/disqualified = ₦0)
    const assessedNodes = isReferral
      ? await assessProductReferralChainEligibilityTx(
          tx,
          fullProductChain,
          flaggedPreviewIds,
          activeSchedule.maxDepth
        )
      : [];

    const breakdown = calculateThirteenGenerationCommissions(
      eligibleMerchandiseKobo,
      assessedNodes,
      isReferral
    );
    const outcomeByGeneration = new Map(
      assessedNodes.map((n) => [n.generation, n.outcome] as const)
    );

    const termsSnapshot: ListingTermsSnapshot = {
      priceKobo: Number(product.priceKobo),
      deliveryFeeKobo,
      returnPolicy: product.returnPolicy,
      returnPolicyTemplate: product.returnPolicyTemplate || 'STANDARD_7_DAY',
      warranty: product.warranty,
      warrantyTemplate: product.warrantyTemplate || 'SELLER_WARRANTY',
      warrantyDuration: product.warrantyDuration ?? null,
      condition: normalizeProductCondition(product.condition),
      brand: product.brand ?? null,
      modelNumber: product.modelNumber ?? null,
      deliveryCoverage: coverage,
      capturedAt: now.toISOString(),
    };

    await tx.insert(marketplaceOrders).values({
      id: orderId,
      orderGroupId: input.orderGroupId ?? null,
      checkoutSessionId: input.checkoutSessionId ?? null,
      buyerScoutId: actorUserId,
      buyerDisplayName: buyerScout.displayName,
      productListingId: product.id,
      productTitle: product.title,
      sellerScoutId: product.sellerScoutId,
      sellerName: product.sellerName,
      quantity: qty,
      eligibleMerchandiseKobo,
      deliveryFeeKobo,
      taxKobo,
      totalChargedKobo,
      deliveryMethod: deliveryResolved.deliveryMethod,
      deliveryAddressSnapshot: deliveryResolved.deliveryAddressSnapshot,
      pickupArea: deliveryResolved.pickupArea,
      attributionType: isReferral ? 'referral_card' : 'direct',
      referralEventId: validReferralEventId,
      fulfilmentStatus: 'Paid',
      fulfilmentDeadline: deadline,
      commissionSnapshot: breakdown,
      termsSnapshot,
    });

    // Establish immutable Part G attribution record & unlimited-depth Module 13 ancestry snapshot
    const attrExpiresAt = matchedRefEvent
      ? new Date(
          matchedRefEvent.createdAt.getTime() +
            getProductReferralAttributionDays() * 24 * 60 * 60 * 1000
        )
      : null;
    const { attributionId, ancestrySnapshotId } = await establishOrderItemAttributionTx(tx, {
      orderId,
      checkoutSessionId: input.checkoutSessionId ?? null,
      productId: product.productId,
      productListingId: product.id,
      buyerUserId: actorUserId,
      referralEventId: validReferralEventId,
      directReferrerId: matchedRefEvent?.senderScoutId ?? null,
      chainNodes: fullProductChain,
      scheduleVersion: activeSchedule.version,
      attributionExpiresAt: attrExpiresAt,
    });

    // Persist fraud signal alerts now that marketplace_orders & purchase_attributions rows exist (Decision B8)
    if (isReferral) {
      await evaluateReferralFraudSignalsTx(tx, {
        orderId,
        attributionId,
        referralEventId: validReferralEventId,
        buyerUserId: actorUserId,
        sellerUserId: product.sellerScoutId,
        chainNodes: fullProductChain,
      });
    }

    await tx.insert(inventoryLedger).values({
      listingId: product.id,
      sellerProfileId: product.sellerProfileId,
      actorUserId,
      delta: -qty,
      previousStock: product.stock,
      newStock: nextStock,
      source: 'CHECKOUT_DEDUCTION',
      orderId,
      reason: `Immediate stock deduction for order ${orderId}`,
    });

    const ledgerRefByGeneration = new Map<number, string>();
    for (const alloc of breakdown.allocations) {
      if (!alloc.eligible || alloc.amountKobo <= 0) continue;
      const refCode = `LED-${orderId}-G${alloc.generation}`;
      const outcome = outcomeByGeneration.get(alloc.generation);
      const entryStatus: LedgerEntryStatus = outcome === 'ON_HOLD' ? 'On Hold' : 'Pending';
      ledgerRefByGeneration.set(alloc.generation, refCode);
      await tx.insert(commissionLedgerEntries).values({
        reference: refCode,
        orderId,
        referralEventId: validReferralEventId,
        beneficiaryScoutId: alloc.scoutId,
        generation: alloc.generation,
        fractionLabel: alloc.fractionLabel,
        amountKobo: alloc.amountKobo,
        status: entryStatus,
        ruleVersion: activeSchedule.version,
        description:
          entryStatus === 'On Hold'
            ? `Gen ${alloc.generation} (${alloc.fractionLabel}) held On Hold pending review on ${orderId} (${product.title})`
            : `Gen ${alloc.generation} (${alloc.fractionLabel}) pending on ${orderId} (${product.title})`,
      });
    }

    // Persist idempotent Module 13 calculation, allocation, and eligibility assessment audit records
    await persistCommissionCalculationAndAssessmentsTx(tx, {
      orderId,
      attributionId,
      ancestrySnapshotId,
      anchorScoutId: matchedRefEvent?.senderScoutId ?? null,
      breakdown,
      assessedNodes,
      ledgerRefByGeneration,
    });

    await tx.insert(notifications).values({
      userId: actorUserId,
      category: 'ORDER',
      title: `Order ${orderId} confirmed (${isReferral ? 'Purchase via Referral' : 'Direct Marketplace'})`,
      body: isReferral
        ? `Your order for ${product.title} is confirmed with referral attribution. Seller will fulfil within 10 calendar days.`
        : `Your Direct Marketplace order for ${product.title} is confirmed. Seller will fulfil within 10 calendar days.`,
      actionUrl: `/orders/${orderId}`,
      isRead: false,
    });

    await tx.insert(notifications).values({
      userId: product.sellerScoutId,
      category: 'SELLER_ORDER',
      title: `New Order ${orderId} Received`,
      body: `${buyerScout.displayName} ordered ${qty} × ${product.title} (${deliveryResolved.deliveryMethod === 'PICKUP' ? 'Store Pickup' : deliveryResolved.deliveryAddressSnapshot?.state || 'Delivery'}). Fulfil within 10 days.`,
      actionUrl: '/seller/orders',
      isRead: false,
    });

    await tx.insert(marketplaceAnalyticsEvents).values({
      eventType: 'CONFIRMED_PURCHASE',
      productListingId: product.id,
      actorUserId,
      sourceSurface: isReferral ? 'referral_checkout' : 'direct_checkout',
      metadata: {
        orderId,
        quantity: qty,
        eligibleMerchandiseKobo,
        deliveryMethod: deliveryResolved.deliveryMethod,
        attributionType: isReferral ? 'referral_card' : 'direct',
      },
    });

    invalidateSellerDashboardCache(product.sellerProfileId);
    return {
      id: orderId,
      orderGroupId: input.orderGroupId ?? null,
      checkoutSessionId: input.checkoutSessionId ?? null,
      buyerScoutId: actorUserId,
      buyerDisplayName: buyerScout.displayName,
      productListingId: product.id,
      productTitle: product.title,
      sellerScoutId: product.sellerScoutId,
      sellerName: product.sellerName,
      quantity: qty,
      eligibleMerchandiseKobo,
      deliveryFeeKobo,
      taxKobo,
      totalChargedKobo,
      deliveryMethod: deliveryResolved.deliveryMethod,
      deliveryAddressSnapshot: deliveryResolved.deliveryAddressSnapshot,
      pickupArea: deliveryResolved.pickupArea,
      attributionType: isReferral ? 'referral_card' : 'direct',
      referralEventId: validReferralEventId,
      fulfilmentStatus: 'Paid',
      fulfilmentDeadline: deadline.toISOString().slice(0, 10),
      deliveredAt: null,
      buyerConfirmedAt: null,
      buyerConfirmationDueAt: null,
      completedAt: null,
      createdAt: now.toISOString().slice(0, 10),
      commissionSnapshot: breakdown,
      termsSnapshot,
    };
  });
}

// NS-PRD10-017: Auto-complete Delivered orders after 72-hour Buyer confirmation window & release Pending commissions
export async function autoCompleteExpiredDeliveredOrders(db: NairaScoutDb): Promise<number> {
  const now = new Date();
  const expiredDelivered = await db
    .select()
    .from(marketplaceOrders)
    .where(
      and(
        eq(marketplaceOrders.fulfilmentStatus, 'Delivered'),
        lte(marketplaceOrders.buyerConfirmationDueAt, now)
      )
    );
  if (expiredDelivered.length === 0) return 0;

  let completedCount = 0;
  for (const ord of expiredDelivered) {
    await db.transaction(async (tx) => {
      const updated = await tx
        .update(marketplaceOrders)
        .set({
          fulfilmentStatus: 'Completed',
          completedAt: now,
        })
        .where(
          and(
            eq(marketplaceOrders.id, ord.id),
            eq(marketplaceOrders.fulfilmentStatus, 'Delivered')
          )
        )
        .returning({ id: marketplaceOrders.id });
      if (updated.length === 0) return;
      completedCount += 1;

      const entries = await tx
        .select()
        .from(commissionLedgerEntries)
        .where(eq(commissionLedgerEntries.orderId, ord.id));
      const rootEntries = entries.filter((l) => !l.linkedToReference);
      const alreadyReleasedRefs = new Set(
        entries
          .filter((l) => l.status === 'Available' && l.linkedToReference)
          .map((l) => l.linkedToReference!)
      );

      for (const root of rootEntries) {
        if (alreadyReleasedRefs.has(root.reference)) continue;
        if (root.status === 'On Hold') continue;
        await tx.insert(commissionLedgerEntries).values({
          reference: `${root.reference}-AVA`,
          orderId: ord.id,
          referralEventId: root.referralEventId,
          beneficiaryScoutId: root.beneficiaryScoutId,
          generation: root.generation,
          fractionLabel: root.fractionLabel,
          amountKobo: Number(root.amountKobo),
          status: 'Available',
          ruleVersion: COMMISSION_RULE_VERSION,
          description: `72h confirmation window elapsed · commission released to Available (${root.reference})`,
          linkedToReference: root.reference,
        });
        const formattedAmount = `₦${(Number(root.amountKobo) / 100).toLocaleString('en-NG', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`;
        await tx.insert(notifications).values({
          userId: root.beneficiaryScoutId,
          category: 'WALLET',
          title: 'Commission Released to Available',
          body: `${formattedAmount} for ${ord.productTitle} (${ord.id}) — 72-hour Buyer confirmation window completed.`,
          actionUrl: '/wallet',
          isRead: false,
        });
      }

      await markOrderAttributionReleasedTx(tx, ord.id, null).catch(() => undefined);

      await tx.insert(notifications).values({
        userId: ord.buyerScoutId,
        category: 'ORDER',
        title: `Order ${ord.id} Marked Completed`,
        body: `Your 72-hour delivery confirmation window for ${ord.productTitle} has closed and the order is now Completed.`,
        actionUrl: `/orders/${ord.id}`,
        isRead: false,
      });
    });
  }
  return completedCount;
}

export async function advanceOrderStatus(
  actorUserId: string,
  input: { orderId: string; nextStatus: OrderFulfilmentStatus }
): Promise<MarketplaceOrder> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountAllowsOrderHistoryAndSupport(ctx);

  return db.transaction(async (tx) => {
    const rows = await tx
      .select()
      .from(marketplaceOrders)
      .where(eq(marketplaceOrders.id, input.orderId))
      .limit(1);
    const order = rows[0];
    if (!order) {
      throw new AuthorizationError('Order not found.', 404, 'ORDER_NOT_FOUND');
    }

    let isOrderSeller = order.sellerScoutId === actorUserId;
    if (!isOrderSeller && ctx.seller && ctx.seller.permissions.canManageOrders) {
      const sellerRows = await tx
        .select()
        .from(sellerProfiles)
        .where(eq(sellerProfiles.id, ctx.seller.sellerProfileId))
        .limit(1);
      if (sellerRows[0]?.ownerUserId === order.sellerScoutId) {
        isOrderSeller = true;
      }
    }
    const isOrderBuyer = order.buyerScoutId === actorUserId;
    const isAdmin = Boolean(ctx.adminRole);

    if (!isOrderSeller && !isOrderBuyer && !isAdmin) {
      throw new AuthorizationError('You are not authorized to update this order.', 403, 'FORBIDDEN');
    }
    if (!isOrderBuyer && !isAdmin) {
      assertActiveAccount(ctx);
    }

    const currentStatus = order.fulfilmentStatus as OrderFulfilmentStatus;
    if (currentStatus === 'Refunded' || currentStatus === 'Completed') {
      throw new AuthorizationError(
        `${currentStatus} orders are terminal and cannot be transitioned.`,
        409,
        'ORDER_TERMINAL'
      );
    }

    // NS-PRD10-017: Strict Buyer vs Seller permission boundaries
    if (isOrderBuyer && !isOrderSeller && !isAdmin) {
      if (input.nextStatus === 'Completed') {
        if (currentStatus !== 'Dispatched' && currentStatus !== 'Delivered') {
          throw new AuthorizationError(
            'You can confirm receipt only after the Seller has marked the order Dispatched or Delivered.',
            409,
            'INVALID_ORDER_TRANSITION'
          );
        }
      } else if (input.nextStatus === 'Disputed') {
        if (
          currentStatus !== 'Paid' &&
          currentStatus !== 'Processing' &&
          currentStatus !== 'Dispatched' &&
          currentStatus !== 'Delivered'
        ) {
          throw new AuthorizationError('Dispute cannot be opened in this order state.', 409, 'INVALID_ORDER_TRANSITION');
        }
      } else {
        throw new AuthorizationError(
          'Buyers can only confirm receipt or open a dispute on an order.',
          403,
          'FORBIDDEN'
        );
      }
    } else if (isOrderSeller && !isAdmin) {
      const allowedBySeller: Record<string, OrderFulfilmentStatus[]> = {
        Paid: ['Processing', 'Dispatched', 'Disputed'],
        Processing: ['Dispatched', 'Disputed'],
        Dispatched: ['Delivered', 'Disputed'],
        Delivered: ['Disputed'],
        Disputed: ['Refunded'],
      };
      const allowed = allowedBySeller[currentStatus] ?? [];
      if (!allowed.includes(input.nextStatus)) {
        throw new AuthorizationError(
          `Sellers cannot transition an order from ${currentStatus} to ${input.nextStatus}. Buyers confirm receipt after delivery.`,
          409,
          'INVALID_ORDER_TRANSITION'
        );
      }
    }

    const now = new Date();
    const updatePatch: Partial<typeof marketplaceOrders.$inferInsert> = {
      fulfilmentStatus: input.nextStatus,
    };

    if (input.nextStatus === 'Delivered') {
      updatePatch.deliveredAt = order.deliveredAt ?? now;
      updatePatch.buyerConfirmationDueAt = new Date(
        now.getTime() + BUYER_CONFIRMATION_WINDOW_HOURS * 60 * 60 * 1000
      );
    } else if (input.nextStatus === 'Completed') {
      updatePatch.deliveredAt = order.deliveredAt ?? now;
      updatePatch.buyerConfirmedAt = isOrderBuyer ? now : order.buyerConfirmedAt ?? null;
      updatePatch.completedAt = now;
    }

    await tx
      .update(marketplaceOrders)
      .set(updatePatch)
      .where(eq(marketplaceOrders.id, order.id));

    let newLedgerStatus: LedgerEntryStatus | null = null;
    let reasonLabel = '';
    if (input.nextStatus === 'Completed') {
      newLedgerStatus = 'Available';
      reasonLabel = isOrderBuyer
        ? 'Buyer confirmed receipt · commission released to Available'
        : 'Order completed · commission released to Available';
    } else if (input.nextStatus === 'Disputed') {
      newLedgerStatus = 'On Hold';
      reasonLabel = 'Delivery dispute opened · commission placed On Hold';
    } else if (input.nextStatus === 'Refunded') {
      newLedgerStatus = 'Reversed';
      reasonLabel = 'Order refunded · commission reversed';
    }

    if (newLedgerStatus) {
      const entries = await tx
        .select()
        .from(commissionLedgerEntries)
        .where(eq(commissionLedgerEntries.orderId, order.id));
      const rootEntries = entries.filter((l) => !l.linkedToReference);
      const existingRefs = new Set(entries.map((l) => l.reference));

      for (const root of rootEntries) {
        const targetRef = `${root.reference}-${newLedgerStatus.slice(0, 3).toUpperCase()}`;
        if (existingRefs.has(targetRef)) continue;
        if (newLedgerStatus === 'Available' && root.status === 'On Hold') continue;
        await tx.insert(commissionLedgerEntries).values({
          reference: targetRef,
          orderId: order.id,
          referralEventId: root.referralEventId,
          beneficiaryScoutId: root.beneficiaryScoutId,
          generation: root.generation,
          fractionLabel: root.fractionLabel,
          amountKobo: Number(root.amountKobo),
          status: newLedgerStatus,
          ruleVersion: COMMISSION_RULE_VERSION,
          description: `${reasonLabel} (${root.reference})`,
          linkedToReference: root.reference,
        });

        const formattedAmount = `₦${(Number(root.amountKobo) / 100).toLocaleString('en-NG', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`;
        const notifTitle =
          newLedgerStatus === 'Available'
            ? 'Commission Released to Available'
            : newLedgerStatus === 'On Hold'
              ? 'Commission Placed On Hold'
              : 'Commission Reversed';
        await tx.insert(notifications).values({
          userId: root.beneficiaryScoutId,
          category: 'WALLET',
          title: notifTitle,
          body: `${formattedAmount} for ${order.productTitle} (${order.id}) — ${reasonLabel}.`,
          actionUrl: '/wallet',
          isRead: false,
        });
      }

      if (input.nextStatus === 'Completed') {
        await markOrderAttributionReleasedTx(tx, order.id, actorUserId).catch(() => undefined);
      }
    }

    // NS-PRD10-022: Buyer deep-link notifications on every fulfilment milestone
    const buyerNotifCopy: Record<string, { title: string; body: string }> = {
      Processing: {
        title: `Order ${order.id} is Being Prepared`,
        body: `${order.sellerName} has started preparing ${order.productTitle}.`,
      },
      Dispatched: {
        title: `Order ${order.id} Dispatched`,
        body: `${order.productTitle} is now in transit. You can confirm receipt once it arrives.`,
      },
      Delivered: {
        title: `Order ${order.id} Delivered — Confirm Within 72 Hours`,
        body: `${order.sellerName} marked ${order.productTitle} as delivered. Please inspect and confirm receipt within 72 hours, or open a dispute if there is an issue.`,
      },
      Completed: {
        title: `Order ${order.id} Completed`,
        body: `Thank you for confirming receipt of ${order.productTitle}.`,
      },
      Disputed: {
        title: `Dispute Opened on Order ${order.id}`,
        body: `Your order ${order.productTitle} is marked Under Dispute while Trust & Safety reviews.`,
      },
      Refunded: {
        title: `Order ${order.id} Refunded`,
        body: `Order ${order.id} (${order.productTitle}) has been marked Refunded.`,
      },
    };
    if (buyerNotifCopy[input.nextStatus]) {
      await tx.insert(notifications).values({
        userId: order.buyerScoutId,
        category: 'ORDER',
        title: buyerNotifCopy[input.nextStatus].title,
        body: buyerNotifCopy[input.nextStatus].body,
        actionUrl: `/orders/${order.id}`,
        isRead: false,
      });
    }

    if (isOrderBuyer && (input.nextStatus === 'Completed' || input.nextStatus === 'Disputed')) {
      await tx.insert(notifications).values({
        userId: order.sellerScoutId,
        category: 'SELLER_ORDER',
        title:
          input.nextStatus === 'Completed'
            ? `Buyer Confirmed Order ${order.id}`
            : `Buyer Opened Dispute on Order ${order.id}`,
        body:
          input.nextStatus === 'Completed'
            ? `${order.buyerDisplayName} confirmed receipt for ${order.productTitle}.`
            : `${order.buyerDisplayName} opened a dispute on ${order.productTitle}. Review in Seller Orders.`,
        actionUrl: '/seller/orders',
        isRead: false,
      });
    }

    invalidateSellerDashboardCache();
    return {
      id: order.id,
      orderGroupId: order.orderGroupId ?? null,
      checkoutSessionId: order.checkoutSessionId ?? null,
      buyerScoutId: order.buyerScoutId,
      buyerDisplayName: order.buyerDisplayName,
      productListingId: order.productListingId,
      productTitle: order.productTitle,
      sellerScoutId: order.sellerScoutId,
      sellerName: order.sellerName,
      quantity: order.quantity,
      eligibleMerchandiseKobo: Number(order.eligibleMerchandiseKobo),
      deliveryFeeKobo: Number(order.deliveryFeeKobo),
      taxKobo: Number(order.taxKobo ?? 0),
      totalChargedKobo: Number(order.totalChargedKobo),
      deliveryMethod: (order.deliveryMethod as DeliveryMethod) || 'DELIVERY',
      deliveryAddressSnapshot: order.deliveryAddressSnapshot ?? null,
      pickupArea: order.pickupArea ?? null,
      attributionType: order.attributionType as 'direct' | 'referral_card',
      referralEventId: order.referralEventId,
      fulfilmentStatus: input.nextStatus,
      fulfilmentDeadline: order.fulfilmentDeadline.toISOString().slice(0, 10),
      deliveredAt: (updatePatch.deliveredAt ?? order.deliveredAt)?.toISOString() ?? null,
      buyerConfirmedAt: (updatePatch.buyerConfirmedAt ?? order.buyerConfirmedAt)?.toISOString() ?? null,
      buyerConfirmationDueAt:
        (updatePatch.buyerConfirmationDueAt ?? order.buyerConfirmationDueAt)?.toISOString() ?? null,
      completedAt: (updatePatch.completedAt ?? order.completedAt)?.toISOString() ?? null,
      createdAt: order.createdAt.toISOString().slice(0, 10),
      commissionSnapshot: order.commissionSnapshot,
      termsSnapshot: order.termsSnapshot ?? null,
    };
  });
}

// Shared Module 12 buyer referral validation (supports UUID + referral_token, IN_APP + EXTERNAL_LINK claims, protection window)
async function validateReferralEventForBuyerTx(
  dbOrTx: NairaScoutDb | Parameters<Parameters<NairaScoutDb['transaction']>[0]>[0],
  actorUserId: string,
  productListingId: string,
  refIdOrToken: string
): Promise<{
  valid: boolean;
  event: typeof productReferralEvents.$inferSelect | null;
  reason?: string;
}> {
  const key = refIdOrToken.trim();
  if (!key) return { valid: false, event: null, reason: 'Missing referral identifier.' };

  const rows = isUuid(key)
    ? await dbOrTx
        .select()
        .from(productReferralEvents)
        .where(eq(productReferralEvents.id, key))
        .limit(1)
    : await dbOrTx
        .select()
        .from(productReferralEvents)
        .where(eq(productReferralEvents.referralToken, key))
        .limit(1);

  const ref = rows[0];
  if (!ref || ref.productListingId !== productListingId || ref.senderScoutId === actorUserId) {
    return { valid: false, event: ref ?? null, reason: 'Referral card is not valid for this listing.' };
  }

  const nowMs = Date.now();
  const effectiveExpiryMs = Math.max(
    ref.expiresAt.getTime(),
    ref.protectionExpiresAt ? ref.protectionExpiresAt.getTime() : 0
  );
  if (effectiveExpiryMs < nowMs) {
    return { valid: false, event: ref, reason: 'Referral link has expired.' };
  }

  const hasProtectedCheckout = Boolean(
    ref.protectionExpiresAt && ref.protectionExpiresAt.getTime() >= nowMs
  );
  const lifecycleUsable =
    ref.lifecycleStatus !== 'RESTRICTED' &&
    (ref.lifecycleStatus === 'ACTIVE' || hasProtectedCheckout) &&
    (ref.channel === 'EXTERNAL_LINK' || ref.status === 'active' || hasProtectedCheckout);

  if (!lifecycleUsable) {
    return { valid: false, event: ref, reason: 'Referral is no longer active.' };
  }

  if (ref.channel === 'EXTERNAL_LINK') {
    const [claimRows, blockRows] = await Promise.all([
      dbOrTx
        .select({ id: referralRecipients.id })
        .from(referralRecipients)
        .where(
          and(
            eq(referralRecipients.referralEventId, ref.id),
            eq(referralRecipients.recipientUserId, actorUserId)
          )
        )
        .limit(1),
      dbOrTx
        .select({ blockerId: userBlocks.blockerId })
        .from(userBlocks)
        .where(
          and(
            eq(userBlocks.status, 'ACTIVE'),
            or(
              and(eq(userBlocks.blockerId, actorUserId), eq(userBlocks.blockedId, ref.senderScoutId)),
              and(eq(userBlocks.blockerId, ref.senderScoutId), eq(userBlocks.blockedId, actorUserId))
            )
          )
        )
        .limit(1),
    ]);
    if (blockRows.length > 0) {
      return { valid: false, event: ref, reason: 'Referral unavailable.' };
    }
    if (claimRows.length > 0 || ref.recipientScoutId === null) {
      return { valid: true, event: ref };
    }
    return { valid: false, event: ref, reason: 'Referral claim unavailable.' };
  }

  if (ref.recipientScoutId !== actorUserId) {
    return { valid: false, event: ref, reason: 'Referral card belongs to another Scout.' };
  }
  return { valid: true, event: ref };
}

async function resolveUpstreamAncestryForSender(
  db: NairaScoutDb,
  sender: { userId: string; username: string },
  productListingId: string,
  upstreamRefIdOrToken?: string | null
): Promise<{
  upstreamEventId: string | null;
  ancestryChain: Array<{ scoutId: string; handle: string; eventId?: string | null }>;
}> {
  const trimmed = upstreamRefIdOrToken?.trim();
  if (!trimmed) {
    return { upstreamEventId: null, ancestryChain: [] };
  }

  const upstreamRows = isUuid(trimmed)
    ? await db
        .select()
        .from(productReferralEvents)
        .where(eq(productReferralEvents.id, trimmed))
        .limit(1)
    : await db
        .select()
        .from(productReferralEvents)
        .where(eq(productReferralEvents.referralToken, trimmed))
        .limit(1);

  const upstream = upstreamRows[0];
  if (!upstream || upstream.productListingId !== productListingId) {
    return { upstreamEventId: null, ancestryChain: [] };
  }

  if (upstream.senderScoutId === sender.userId) {
    throw new AuthorizationError('Circular product referral path rejected.', 400, 'CIRCULAR_PATH');
  }

  const existingChain = Array.isArray(upstream.ancestryChain)
    ? upstream.ancestryChain.filter((c) => Boolean(c && c.scoutId))
    : [];

  if (existingChain.some((c) => c.scoutId === sender.userId)) {
    throw new AuthorizationError('Circular product referral path rejected.', 400, 'CIRCULAR_PATH');
  }

  let nextChain = [...existingChain];
  if (!nextChain.some((c) => c.scoutId === upstream.senderScoutId)) {
    const [upSender] = await db
      .select({ username: scoutProfiles.username })
      .from(scoutProfiles)
      .where(eq(scoutProfiles.userId, upstream.senderScoutId))
      .limit(1);
    nextChain = [
      ...nextChain,
      {
        scoutId: upstream.senderScoutId,
        handle: upSender?.username || 'scout',
        eventId: upstream.id,
      },
    ];
  }

  return {
    upstreamEventId: upstream.id,
    ancestryChain: nextChain,
  };
}

async function assertListingEligibleForReferral(
  db: NairaScoutDb,
  productListingId: string
): Promise<typeof productListings.$inferSelect> {
  const listingRows = await db
    .select()
    .from(productListings)
    .where(
      and(
        eq(productListings.id, productListingId),
        eq(productListings.status, 'PUBLISHED')
      )
    )
    .limit(1);
  const product = listingRows[0];
  if (!product) {
    throw new AuthorizationError('Published product listing not found.', 404, 'LISTING_NOT_FOUND');
  }
  if (product.moderationStatus && product.moderationStatus !== 'APPROVED') {
    throw new AuthorizationError('This listing is not approved for sharing.', 403, 'LISTING_UNAVAILABLE');
  }
  if (product.expiresAt && product.expiresAt.getTime() <= Date.now()) {
    throw new AuthorizationError('This listing has expired and cannot be shared.', 409, 'LISTING_EXPIRED');
  }
  // NS-PRD12-006 (12.21.5): Allow sharing OUT_OF_STOCK listings, block DISCONTINUED / TEMPORARILY_UNAVAILABLE
  if (
    product.availabilityStatus === 'DISCONTINUED' ||
    product.availabilityStatus === 'TEMPORARILY_UNAVAILABLE'
  ) {
    throw new AuthorizationError(
      'This product is discontinued or temporarily unavailable for referrals.',
      409,
      'LISTING_UNAVAILABLE'
    );
  }

  const [sellerRow] = await db
    .select({ sellerStatus: sellerProfiles.sellerStatus })
    .from(sellerProfiles)
    .where(eq(sellerProfiles.id, product.sellerProfileId))
    .limit(1);
  if (
    !sellerRow ||
    sellerRow.sellerStatus === 'SUSPENDED' ||
    sellerRow.sellerStatus === 'CLOSURE_PENDING' ||
    sellerRow.sellerStatus === 'CLOSED'
  ) {
    throw new AuthorizationError(
      'This Seller storefront is not currently active for referrals.',
      409,
      'SELLER_UNAVAILABLE'
    );
  }
  return product;
}

async function enforceSenderReferralRateLimits(
  db: NairaScoutDb,
  senderUserId: string,
  newRecipientCount: number
): Promise<void> {
  const limits = getProductReferralRateLimits();
  const now = Date.now();
  const oneHourAgo = new Date(now - 60 * 60 * 1000);
  const oneDayAgo = new Date(now - 24 * 60 * 60 * 1000);

  const recentRows = await db
    .select({ createdAt: productReferralEvents.createdAt })
    .from(productReferralEvents)
    .where(
      and(
        eq(productReferralEvents.senderScoutId, senderUserId),
        gte(productReferralEvents.createdAt, oneDayAgo)
      )
    );

  const hourlyCount = recentRows.filter((r) => r.createdAt.getTime() >= oneHourAgo.getTime()).length;
  if (hourlyCount + 1 > limits.perHour) {
    throw new AuthorizationError(
      `Hourly product referral limit (${limits.perHour}) reached. Please wait before sharing again.`,
      429,
      'REFERRAL_HOURLY_LIMIT_EXCEEDED'
    );
  }
  if (recentRows.length + newRecipientCount > limits.recipientsPerDay) {
    throw new AuthorizationError(
      `Daily product referral limit (${limits.recipientsPerDay} recipients/day) reached. Try again tomorrow.`,
      429,
      'REFERRAL_DAILY_LIMIT_EXCEEDED'
    );
  }
}

// NS-REF-002 & NS-PRD12-001..009: Batch product referral creation (1..20 active Scouts List recipients, rate limits, 30d validity, 250-char moderation, upstream ancestry)
export async function createReferralBatchForActor(
  actorUserId: string,
  input: {
    productListingId: string;
    recipientScoutIds: string[];
    note: string;
    upstreamReferralEventId?: string | null;
    idempotencyKey?: string | null;
  }
): Promise<ProductReferralEvent[]> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertCanParticipateAsScout(ctx);

  // Enforce 1..20 batch boundary upfront before touching DB
  const requestedIds = assertReferralBatchValid(actorUserId, input.recipientScoutIds);
  for (const rid of requestedIds) {
    if (!isUuid(rid)) {
      throw new AuthorizationError('Recipient Scout not found.', 404, 'RECIPIENT_NOT_FOUND');
    }
  }

  let modResult;
  try {
    modResult = moderateAndSanitizeReferralMessage(input.note);
  } catch (err) {
    throw new AuthorizationError(
      err instanceof Error ? err.message : 'Invalid personal referral message.',
      400,
      'INVALID_REFERRAL_MESSAGE'
    );
  }

  const product = await assertListingEligibleForReferral(db, input.productListingId);

  const scoutRows = await db
    .select()
    .from(scoutProfiles)
    .where(inArray(scoutProfiles.userId, [actorUserId, ...requestedIds]));
  const sender = scoutRows.find((s) => s.userId === actorUserId);
  if (!sender) {
    throw new AuthorizationError('Sender Scout profile not found.', 404, 'SENDER_NOT_FOUND');
  }

  const idempotencyKeyTrimmed = input.idempotencyKey?.trim() || null;
  if (idempotencyKeyTrimmed) {
    const existingByKey = await db
      .select()
      .from(productReferralEvents)
      .where(
        and(
          eq(productReferralEvents.senderScoutId, actorUserId),
          eq(productReferralEvents.idempotencyKey, idempotencyKeyTrimmed)
        )
      );
    if (existingByKey.length > 0) {
      const recMap = new Map(scoutRows.map((s) => [s.userId, s]));
      return existingByKey.map((ev) => {
        const rec = ev.recipientScoutId ? recMap.get(ev.recipientScoutId) : undefined;
        return {
          id: ev.id,
          productListingId: ev.productListingId,
          senderScoutId: sender.userId,
          senderHandle: sender.username,
          senderDisplayName: sender.displayName,
          recipientScoutId: ev.recipientScoutId || '',
          recipientHandle: rec?.username || 'scout',
          recipientDisplayName: rec?.displayName || 'Scout',
          note: ev.note,
          ancestryPathSignature: ev.ancestryPathSignature,
          createdAt: ev.createdAt.toISOString(),
          expiresAt: ev.expiresAt.toISOString(),
          status: (ev.status as ProductReferralEvent['status']) || 'active',
          channel: (ev.channel === 'EXTERNAL_LINK' ? 'EXTERNAL_LINK' : 'IN_APP') as ReferralChannel,
          referralToken: ev.referralToken ?? null,
          upstreamReferralEventId: ev.upstreamReferralEventId ?? null,
          ancestryChain: Array.isArray(ev.ancestryChain) ? ev.ancestryChain : [],
          lifecycleStatus: (ev.lifecycleStatus || 'ACTIVE') as ReferralLifecycleStatus,
          deliveryStatus: (ev.deliveryStatus || 'DELIVERED') as ReferralDeliveryStatus,
          viewingStatus: (ev.viewingStatus || 'NOT_VIEWED') as ReferralViewingStatus,
          attributionStatus: (ev.attributionStatus || 'NOT_ESTABLISHED') as ReferralAttributionStatus,
          messageModerationStatus: (ev.messageModerationStatus || 'APPROVED') as ReferralMessageModerationStatus,
        };
      });
    }
  }

  const upstreamMeta = await resolveUpstreamAncestryForSender(
    db,
    { userId: sender.userId, username: sender.username },
    product.id,
    input.upstreamReferralEventId
  );

  const [recipientUsers, blockRows, contactRows] = await Promise.all([
    db.select().from(users).where(inArray(users.id, requestedIds)),
    db
      .select()
      .from(userBlocks)
      .where(
        and(
          eq(userBlocks.status, 'ACTIVE'),
          or(eq(userBlocks.blockerId, sender.userId), eq(userBlocks.blockedId, sender.userId))
        )
      ),
    db
      .select({ contactUserId: scoutsListContacts.contactUserId })
      .from(scoutsListContacts)
      .where(
        and(
          eq(scoutsListContacts.ownerUserId, sender.userId),
          inArray(scoutsListContacts.contactUserId, requestedIds),
          eq(scoutsListContacts.status, 'ACTIVE')
        )
      ),
  ]);

  const recipientUserMap = new Map(recipientUsers.map((u) => [u.id, u]));
  const recipientScoutMap = new Map(scoutRows.map((s) => [s.userId, s]));
  const activeContactSet = new Set(contactRows.map((c) => c.contactUserId));

  const blockedPairUserIds = new Set<string>();
  for (const b of blockRows) {
    blockedPairUserIds.add(b.blockerId === sender.userId ? b.blockedId : b.blockerId);
  }

  if (requestedIds.length === 1 && blockedPairUserIds.has(requestedIds[0]!)) {
    throw new AuthorizationError(NEUTRAL_RELATIONSHIP_UNAVAILABLE_MESSAGE, 403, 'USER_BLOCKED');
  }

  const mutedRecipientIds = new Set<string>();
  for (const rid of requestedIds) {
    if (!activeContactSet.has(rid)) {
      if (requestedIds.length === 1) {
        throw new AuthorizationError(
          'In-app referrals can only be sent to active Scouts List contacts.',
          403,
          'NOT_IN_SCOUTS_LIST'
        );
      }
      blockedPairUserIds.add(rid);
      continue;
    }
    const recUser = recipientUserMap.get(rid);
    const recScout = recipientScoutMap.get(rid);
    if (
      !recUser ||
      !recScout ||
      recUser.accountStatus === 'CLOSED' ||
      recUser.accountStatus === 'CLOSURE_PENDING' ||
      recUser.accountStatus === 'SUSPENDED' ||
      recUser.accountStatus === 'PENDING_ACTIVATION'
    ) {
      if (requestedIds.length === 1) {
        throw new AuthorizationError(
          'This Scout account is not eligible to receive referrals right now.',
          403,
          'RECIPIENT_INELIGIBLE'
        );
      }
      blockedPairUserIds.add(rid);
    } else if (recScout.muteReferrals) {
      // A2: Preserve global recipient-controlled muteReferrals delivery opt-out
      mutedRecipientIds.add(rid);
    }
  }

  const validRecipientIds = assertReferralBatchValid(actorUserId, requestedIds, {
    blockedPairUserIds,
    mutedRecipientIds,
  });

  await enforceSenderReferralRateLimits(db, sender.userId, validRecipientIds.length);

  const allAnc = await db.select().from(referralAncestry);
  const ancestryMap: Record<string, string | null> = {};
  for (const row of allAnc) ancestryMap[row.scoutUserId] = row.directReferrerId;

  const existingListingRefs = await db
    .select()
    .from(productReferralEvents)
    .where(
      and(
        eq(productReferralEvents.productListingId, product.id),
        eq(productReferralEvents.lifecycleStatus, 'ACTIVE')
      )
    );

  const now = new Date();
  const expiryDays = getProductReferralExpiryDays();
  const expiresAt = new Date(now.getTime() + expiryDays * 24 * 60 * 60 * 1000);
  const noteText = modResult.note ?? '';
  const createdEvents: ProductReferralEvent[] = [];

  await db.transaction(async (tx) => {
    for (let idx = 0; idx < validRecipientIds.length; idx++) {
      const rid = validRecipientIds[idx]!;
      const recipient = recipientScoutMap.get(rid)!;

      // Reject true referral cycle (recipient already in upstream chain or direct reverse cycle)
      const recipientInUpstreamChain = upstreamMeta.ancestryChain.some(
        (node) => node.scoutId === recipient.userId
      );
      const ancestryCheck = validateAncestryRelationship(recipient.userId, sender.userId, ancestryMap);
      const hasReverse = existingListingRefs.some(
        (r) =>
          r.senderScoutId === recipient.userId &&
          r.recipientScoutId === sender.userId &&
          r.expiresAt.getTime() > now.getTime()
      );
      if (recipientInUpstreamChain || (hasReverse && !ancestryCheck.valid)) {
        if (validRecipientIds.length === 1) {
          throw new AuthorizationError('Circular product referral path rejected.', 400, 'CIRCULAR_PATH');
        }
        continue;
      }

      // F6 / A9: Reject duplicate active referral scoped to same (listing, sender, recipient, upstreamEvent)
      const dup = existingListingRefs.find(
        (r) =>
          r.senderScoutId === sender.userId &&
          r.recipientScoutId === recipient.userId &&
          (r.upstreamReferralEventId ?? null) === (upstreamMeta.upstreamEventId ?? null) &&
          r.expiresAt.getTime() > now.getTime()
      );
      if (dup) {
        if (validRecipientIds.length === 1) {
          throw new AuthorizationError(
            `Active referral ${dup.id} already exists for @${recipient.username} on this listing.`,
            409,
            'DUPLICATE_REFERRAL'
          );
        }
        continue;
      }

      const pathSignature = `${sender.username}->${recipient.username}`;
      const rowIdempotencyKey =
        idempotencyKeyTrimmed && validRecipientIds.length === 1
          ? idempotencyKeyTrimmed
          : idempotencyKeyTrimmed
            ? `${idempotencyKeyTrimmed}:${rid}`
            : null;

      const [inserted] = await tx
        .insert(productReferralEvents)
        .values({
          productListingId: product.id,
          senderScoutId: sender.userId,
          recipientScoutId: recipient.userId,
          channel: 'IN_APP',
          idempotencyKey: rowIdempotencyKey,
          upstreamReferralEventId: upstreamMeta.upstreamEventId,
          ancestryChain: upstreamMeta.ancestryChain,
          note: noteText,
          ancestryPathSignature: pathSignature,
          status: 'active',
          lifecycleStatus: 'ACTIVE',
          deliveryStatus: 'DELIVERED',
          viewingStatus: 'NOT_VIEWED',
          attributionStatus: 'NOT_ESTABLISHED',
          messageModerationStatus: modResult.moderationStatus,
          expiresAt,
          deliveredAt: now,
        })
        .returning();

      await tx.insert(referralDeliveries).values({
        referralEventId: inserted.id,
        recipientUserId: recipient.userId,
        channel: 'IN_APP',
        idempotencyKey: `${inserted.id}:IN_APP:1`,
        attemptNumber: 1,
        maxAttempts: getProductReferralDeliveryRetryConfig().maxAttempts,
        status: 'DELIVERED',
        deliveredAt: now,
      });

      await tx.insert(referralStatusHistory).values({
        referralEventId: inserted.id,
        actorUserId: sender.userId,
        dimension: 'LIFECYCLE',
        previousStatus: null,
        newStatus: 'ACTIVE',
        reason: upstreamMeta.upstreamEventId
          ? `Independent referral created from upstream event ${upstreamMeta.upstreamEventId}`
          : 'In-app product referral created',
      });

      if (modResult.moderationStatus === 'REVIEW_REQUIRED') {
        await tx.insert(abuseReports).values({
          reporterId: sender.userId,
          reportedUserId: sender.userId,
          referralEventId: inserted.id,
          category: 'Spam or unsolicited referrals',
          reason: 'Automated Referral Message Screening',
          description: modResult.flaggedReason || 'Flagged for Trust & Safety review.',
          riskLevel: 'MEDIUM',
          status: 'OPEN',
        });
      }

      createdEvents.push({
        id: inserted.id,
        productListingId: inserted.productListingId,
        senderScoutId: sender.userId,
        senderHandle: sender.username,
        senderDisplayName: sender.displayName,
        recipientScoutId: recipient.userId,
        recipientHandle: recipient.username,
        recipientDisplayName: recipient.displayName,
        note: inserted.note,
        ancestryPathSignature: inserted.ancestryPathSignature,
        createdAt: inserted.createdAt.toISOString(),
        expiresAt: inserted.expiresAt.toISOString(),
        status: 'active',
        channel: 'IN_APP',
        referralToken: inserted.referralToken ?? null,
        upstreamReferralEventId: inserted.upstreamReferralEventId ?? null,
        ancestryChain: upstreamMeta.ancestryChain,
        lifecycleStatus: 'ACTIVE',
        deliveryStatus: 'DELIVERED',
        viewingStatus: 'NOT_VIEWED',
        attributionStatus: 'NOT_ESTABLISHED',
        messageModerationStatus: modResult.moderationStatus,
        deliveredAt: now.toISOString(),
      });
    }

    if (createdEvents.length === 0) {
      throw new AuthorizationError(
        'No new referral cards could be created (duplicate active referrals or circular paths).',
        409,
        'DUPLICATE_REFERRAL'
      );
    }

    await tx
      .update(productListings)
      .set({ referralShares: product.referralShares + createdEvents.length })
      .where(eq(productListings.id, product.id));

    await tx.insert(auditLogs).values({
      actorId: sender.userId,
      affectedUserId: sender.userId,
      action: 'PRODUCT_REFERRAL_CREATED',
      entityType: 'product_referral_events',
      entityId: createdEvents[0]!.id,
      newValue: {
        channel: 'IN_APP',
        count: createdEvents.length,
        productListingId: product.id,
        upstreamReferralEventId: upstreamMeta.upstreamEventId,
      },
      reason: 'In-app referral batch dispatched',
    });

    for (const ev of createdEvents) {
      await emitModule11Notification(tx, {
        userId: ev.recipientScoutId,
        categoryCode: 'SCOUT_REFERRAL_ACTIVITY',
        actorScoutId: sender.userId,
        title: `@${sender.username} shared a product with you`,
        body: `${sender.displayName} shared "${product.title}" with you on NairaScout.`,
        actionUrl: `/products/${product.id}?ref=${ev.id}`,
      });
    }
  });

  return createdEvents;
}

// NS-PRD12-009 (A4, A8, B2): Persistent shareable external referral link creation (/r/[token])
export async function createExternalReferralLinkForActor(
  actorUserId: string,
  input: {
    productListingId: string;
    note?: string | null;
    upstreamReferralEventId?: string | null;
    idempotencyKey?: string | null;
  }
): Promise<{ event: ProductReferralEvent; sharePath: string }> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertCanParticipateAsScout(ctx);

  let modResult;
  try {
    modResult = moderateAndSanitizeReferralMessage(input.note ?? '');
  } catch (err) {
    throw new AuthorizationError(
      err instanceof Error ? err.message : 'Invalid personal referral message.',
      400,
      'INVALID_REFERRAL_MESSAGE'
    );
  }

  const product = await assertListingEligibleForReferral(db, input.productListingId);

  const [sender] = await db
    .select()
    .from(scoutProfiles)
    .where(eq(scoutProfiles.userId, actorUserId))
    .limit(1);
  if (!sender) {
    throw new AuthorizationError('Sender Scout profile not found.', 404, 'SENDER_NOT_FOUND');
  }

  const idempotencyKeyTrimmed = input.idempotencyKey?.trim() || null;
  if (idempotencyKeyTrimmed) {
    const [existingByKey] = await db
      .select()
      .from(productReferralEvents)
      .where(
        and(
          eq(productReferralEvents.senderScoutId, actorUserId),
          eq(productReferralEvents.idempotencyKey, idempotencyKeyTrimmed)
        )
      )
      .limit(1);
    if (existingByKey) {
      const sharePath = `/r/${existingByKey.referralToken || existingByKey.id}`;
      return {
        sharePath,
        event: {
          id: existingByKey.id,
          productListingId: existingByKey.productListingId,
          senderScoutId: sender.userId,
          senderHandle: sender.username,
          senderDisplayName: sender.displayName,
          recipientScoutId: '',
          recipientHandle: 'external_link',
          recipientDisplayName: 'Shareable External Link',
          note: existingByKey.note,
          ancestryPathSignature: existingByKey.ancestryPathSignature,
          createdAt: existingByKey.createdAt.toISOString(),
          expiresAt: existingByKey.expiresAt.toISOString(),
          status: (existingByKey.status as ProductReferralEvent['status']) || 'active',
          channel: 'EXTERNAL_LINK',
          referralToken: existingByKey.referralToken ?? null,
          upstreamReferralEventId: existingByKey.upstreamReferralEventId ?? null,
          ancestryChain: Array.isArray(existingByKey.ancestryChain)
            ? existingByKey.ancestryChain
            : [],
          lifecycleStatus: (existingByKey.lifecycleStatus || 'ACTIVE') as ReferralLifecycleStatus,
          deliveryStatus: 'NOT_APPLICABLE',
          viewingStatus: (existingByKey.viewingStatus || 'NOT_VIEWED') as ReferralViewingStatus,
          attributionStatus: (existingByKey.attributionStatus || 'NOT_ESTABLISHED') as ReferralAttributionStatus,
          messageModerationStatus: (existingByKey.messageModerationStatus || 'APPROVED') as ReferralMessageModerationStatus,
        },
      };
    }
  }

  const upstreamMeta = await resolveUpstreamAncestryForSender(
    db,
    { userId: sender.userId, username: sender.username },
    product.id,
    input.upstreamReferralEventId
  );

  await enforceSenderReferralRateLimits(db, sender.userId, 1);

  const now = new Date();
  const expiresAt = new Date(now.getTime() + getProductReferralExpiryDays() * 24 * 60 * 60 * 1000);
  const referralToken = generateSecureReferralToken();
  const noteText = modResult.note ?? '';

  const [inserted] = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(productReferralEvents)
      .values({
        productListingId: product.id,
        senderScoutId: sender.userId,
        recipientScoutId: null,
        channel: 'EXTERNAL_LINK',
        referralToken,
        idempotencyKey: idempotencyKeyTrimmed,
        upstreamReferralEventId: upstreamMeta.upstreamEventId,
        ancestryChain: upstreamMeta.ancestryChain,
        note: noteText,
        ancestryPathSignature: `${sender.username}->external_link`,
        status: 'active',
        lifecycleStatus: 'ACTIVE',
        deliveryStatus: 'NOT_APPLICABLE',
        viewingStatus: 'NOT_VIEWED',
        attributionStatus: 'NOT_ESTABLISHED',
        messageModerationStatus: modResult.moderationStatus,
        expiresAt,
      })
      .returning();

    await tx
      .update(productListings)
      .set({ referralShares: product.referralShares + 1 })
      .where(eq(productListings.id, product.id));

    await tx.insert(referralStatusHistory).values({
      referralEventId: row.id,
      actorUserId: sender.userId,
      dimension: 'LIFECYCLE',
      previousStatus: null,
      newStatus: 'ACTIVE',
      reason: 'External shareable referral link generated',
    });

    if (modResult.moderationStatus === 'REVIEW_REQUIRED') {
      await tx.insert(abuseReports).values({
        reporterId: sender.userId,
        reportedUserId: sender.userId,
        referralEventId: row.id,
        category: 'Spam or unsolicited referrals',
        reason: 'Automated Referral Message Screening',
        description: modResult.flaggedReason || 'Flagged for Trust & Safety review.',
        riskLevel: 'MEDIUM',
        status: 'OPEN',
      });
    }

    await tx.insert(auditLogs).values({
      actorId: sender.userId,
      affectedUserId: sender.userId,
      action: 'EXTERNAL_REFERRAL_LINK_CREATED',
      entityType: 'product_referral_events',
      entityId: row.id,
      newValue: {
        channel: 'EXTERNAL_LINK',
        productListingId: product.id,
        upstreamReferralEventId: upstreamMeta.upstreamEventId,
      },
      reason: 'Generated persistent shareable external referral link',
    });

    return [row];
  });

  const sharePath = `/r/${inserted.referralToken || inserted.id}`;
  return {
    sharePath,
    event: {
      id: inserted.id,
      productListingId: inserted.productListingId,
      senderScoutId: sender.userId,
      senderHandle: sender.username,
      senderDisplayName: sender.displayName,
      recipientScoutId: '',
      recipientHandle: 'external_link',
      recipientDisplayName: 'Shareable External Link',
      note: inserted.note,
      ancestryPathSignature: inserted.ancestryPathSignature,
      createdAt: inserted.createdAt.toISOString(),
      expiresAt: inserted.expiresAt.toISOString(),
      status: 'active',
      channel: 'EXTERNAL_LINK',
      referralToken: inserted.referralToken ?? null,
      upstreamReferralEventId: inserted.upstreamReferralEventId ?? null,
      ancestryChain: upstreamMeta.ancestryChain,
      lifecycleStatus: 'ACTIVE',
      deliveryStatus: 'NOT_APPLICABLE',
      viewingStatus: 'NOT_VIEWED',
      attributionStatus: 'NOT_ESTABLISHED',
      messageModerationStatus: modResult.moderationStatus,
    },
  };
}

export async function createReferralEventForActor(
  actorUserId: string,
  input: {
    productListingId: string;
    recipientScoutId: string;
    note: string;
    upstreamReferralEventId?: string | null;
    idempotencyKey?: string | null;
  }
): Promise<ProductReferralEvent> {
  const events = await createReferralBatchForActor(actorUserId, {
    productListingId: input.productListingId,
    recipientScoutIds: input.recipientScoutId ? [input.recipientScoutId] : [],
    note: input.note,
    upstreamReferralEventId: input.upstreamReferralEventId,
    idempotencyKey: input.idempotencyKey,
  });
  return events[0]!;
}

// NS-UI-350: Real DB query for a Scout's category referral participation & commission-shared sales volume
export async function getScoutCategorySalesSchedule(
  actorUserId: string,
  scoutId: string,
  category: string
): Promise<ScoutCategorySaleItem[]> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  if (!isUuid(scoutId)) {
    throw new AuthorizationError('Scout not found.', 404, 'SCOUT_NOT_FOUND');
  }
  const normalizedCategory = category.trim();
  if (!normalizedCategory) {
    throw new AuthorizationError('Product category is required.', 400, 'INVALID_CATEGORY');
  }

  if (actorUserId !== scoutId) {
    const [contactRow] = await db
      .select({ id: scoutsListContacts.id })
      .from(scoutsListContacts)
      .where(
        and(
          eq(scoutsListContacts.ownerUserId, actorUserId),
          eq(scoutsListContacts.contactUserId, scoutId),
          eq(scoutsListContacts.status, 'ACTIVE')
        )
      )
      .limit(1);
    if (!contactRow) {
      throw new AuthorizationError(
        'This Scout is not in your active Scouts List.',
        403,
        'FORBIDDEN'
      );
    }

    const [blockRow] = await db
      .select({ blockerId: userBlocks.blockerId })
      .from(userBlocks)
      .where(
        and(
          eq(userBlocks.status, 'ACTIVE'),
          or(
            and(eq(userBlocks.blockerId, actorUserId), eq(userBlocks.blockedId, scoutId)),
            and(eq(userBlocks.blockerId, scoutId), eq(userBlocks.blockedId, actorUserId))
          )
        )
      )
      .limit(1);
    if (blockRow) {
      throw new AuthorizationError(NEUTRAL_RELATIONSHIP_UNAVAILABLE_MESSAGE, 403, 'USER_BLOCKED');
    }
  }

  const categoryListings = await db
    .select()
    .from(productListings)
    .where(sql`LOWER(${productListings.category}) = LOWER(${normalizedCategory})`)
    .orderBy(desc(productListings.createdAt));

  if (categoryListings.length === 0) {
    return [];
  }

  const categoryListingIds = categoryListings.map((l) => l.id);

  const [referralEventsRows, orderRows, ledgerRows] = await Promise.all([
    db
      .select()
      .from(productReferralEvents)
      .where(
        and(
          inArray(productReferralEvents.productListingId, categoryListingIds),
          or(
            eq(productReferralEvents.senderScoutId, scoutId),
            eq(productReferralEvents.recipientScoutId, scoutId)
          )
        )
      ),
    db
      .select()
      .from(marketplaceOrders)
      .where(
        and(
          inArray(marketplaceOrders.productListingId, categoryListingIds),
          sql`${marketplaceOrders.fulfilmentStatus} <> 'Refunded'`
        )
      ),
    db
      .select()
      .from(commissionLedgerEntries)
      .where(eq(commissionLedgerEntries.beneficiaryScoutId, scoutId))
      .orderBy(asc(commissionLedgerEntries.createdAt)),
  ]);

  // Determine net commission participation per orderId from append-only ledger
  const ledgerStateByRootRef = new Map<string, { orderId: string; status: string; amountKobo: number }>();
  for (const row of ledgerRows) {
    const rootKey = row.linkedToReference || row.reference;
    ledgerStateByRootRef.set(rootKey, {
      orderId: row.orderId,
      status: row.status,
      amountKobo: Number(row.amountKobo || 0),
    });
  }
  const activeCommissionOrderIds = new Set<string>();
  const reversedOrderIds = new Set<string>();
  for (const state of ledgerStateByRootRef.values()) {
    if (state.status === 'Reversed') {
      reversedOrderIds.add(state.orderId);
    } else if (state.amountKobo > 0) {
      activeCommissionOrderIds.add(state.orderId);
    }
  }

  const unitsSoldByListing = new Map<string, number>();
  const commissionParticipatedListings = new Set<string>();

  for (const order of orderRows) {
    if (reversedOrderIds.has(order.id)) continue;
    const hasLedgerShare = activeCommissionOrderIds.has(order.id);
    const hasAllocationShare = Boolean(
      order.commissionSnapshot?.allocations?.some(
        (alloc) => alloc.scoutId === scoutId && alloc.eligible && Number(alloc.amountKobo) > 0
      )
    );
    if (hasLedgerShare || hasAllocationShare) {
      commissionParticipatedListings.add(order.productListingId);
      unitsSoldByListing.set(
        order.productListingId,
        (unitsSoldByListing.get(order.productListingId) ?? 0) + Number(order.quantity || 0)
      );
    }
  }

  const nowMs = Date.now();
  const hasAnyRefEventListings = new Set<string>();
  const hasActiveRefEventListings = new Set<string>();
  for (const ev of referralEventsRows) {
    hasAnyRefEventListings.add(ev.productListingId);
    if (ev.status === 'active' && ev.expiresAt.getTime() >= nowMs) {
      hasActiveRefEventListings.add(ev.productListingId);
    }
  }

  const items: Array<ScoutCategorySaleItem & { createdAtMs: number }> = [];
  for (const listing of categoryListings) {
    const participated =
      hasAnyRefEventListings.has(listing.id) || commissionParticipatedListings.has(listing.id);
    if (!participated) continue;

    const unitsSold = unitsSoldByListing.get(listing.id) ?? 0;
    const isCurrentlyParticipating =
      listing.status === 'PUBLISHED' &&
      (hasActiveRefEventListings.has(listing.id) || commissionParticipatedListings.has(listing.id));

    const cleanedImages = sanitizeListingImageUrls(listing.imageUrls);
    const primaryImage = cleanedImages[0] || listing.imageUrl;

    items.push({
      listingId: listing.id,
      title: listing.title,
      imageUrl: primaryImage,
      category: listing.category,
      unitsSold,
      isCurrentlyParticipating,
      status: listing.status as ProductListing['status'],
      createdAtMs: listing.createdAt.getTime(),
    });
  }

  items.sort((a, b) => {
    if (b.unitsSold !== a.unitsSold) return b.unitsSold - a.unitsSold;
    if (a.isCurrentlyParticipating !== b.isCurrentlyParticipating) {
      return a.isCurrentlyParticipating ? -1 : 1;
    }
    return b.createdAtMs - a.createdAtMs;
  });

  return items.map(({ createdAtMs: _ts, ...rest }) => rest);
}

// NS-E1..E9 & NS-PRD11-004..009: In-app Scouts List invitation with 30-day expiry, rate limits, cooldowns, neutral block messaging & sanitized personal message
export async function inviteToScoutsListForActor(
  actorUserId: string,
  targetScoutId: string,
  optionsOrInterests?:
    | string[]
    | { interestCategories?: string[]; personalMessage?: string | null }
): Promise<ScoutsListInvitation> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertCanParticipateAsScout(ctx);

  const rawInterestCategories = Array.isArray(optionsOrInterests)
    ? optionsOrInterests
    : optionsOrInterests?.interestCategories;
  const personalMessage = Array.isArray(optionsOrInterests)
    ? null
    : sanitizeInvitationPersonalMessage(optionsOrInterests?.personalMessage);

  if (!isUuid(targetScoutId)) {
    throw new AuthorizationError('Scout not found.', 404, 'SCOUT_NOT_FOUND');
  }
  if (targetScoutId === actorUserId) {
    throw new AuthorizationError('You cannot invite yourself to your Scouts List.', 400, 'SELF_INVITE');
  }

  const [actorScoutRows, targetUserRows, targetScoutRows] = await Promise.all([
    db.select().from(scoutProfiles).where(eq(scoutProfiles.userId, actorUserId)).limit(1),
    db.select().from(users).where(eq(users.id, targetScoutId)).limit(1),
    db.select().from(scoutProfiles).where(eq(scoutProfiles.userId, targetScoutId)).limit(1),
  ]);

  const actorScout = actorScoutRows[0];
  const targetUser = targetUserRows[0];
  const target = targetScoutRows[0];
  if (
    !targetUser ||
    !target ||
    targetUser.accountStatus === 'CLOSED' ||
    targetUser.accountStatus === 'CLOSURE_PENDING' ||
    targetUser.accountStatus === 'SUSPENDED' ||
    targetUser.accountStatus === 'PENDING_ACTIVATION'
  ) {
    throw new AuthorizationError(NEUTRAL_INVITATION_UNAVAILABLE_MESSAGE, 403, 'INVITATION_UNAVAILABLE');
  }

  // Active Block check — always neutral response, never leak block state or blocker identity (A4)
  const blockRows = await db
    .select({ blockerId: userBlocks.blockerId })
    .from(userBlocks)
    .where(
      and(
        eq(userBlocks.status, 'ACTIVE'),
        or(
          and(eq(userBlocks.blockerId, actorUserId), eq(userBlocks.blockedId, targetScoutId)),
          and(eq(userBlocks.blockerId, targetScoutId), eq(userBlocks.blockedId, actorUserId))
        )
      )
    )
    .limit(1);
  if (blockRows.length > 0) {
    throw new AuthorizationError(NEUTRAL_INVITATION_UNAVAILABLE_MESSAGE, 403, 'INVITATION_UNAVAILABLE');
  }

  if (target.invitationPolicy === 'NOBODY') {
    throw new AuthorizationError(
      NEUTRAL_INVITATION_UNAVAILABLE_MESSAGE,
      403,
      'INVITE_POLICY_NOBODY'
    );
  }
  if (target.invitationPolicy === 'CONTACTS_ONLY') {
    const [actorContacts, targetContacts] = await Promise.all([
      db
        .select({ contactUserId: scoutsListContacts.contactUserId })
        .from(scoutsListContacts)
        .where(
          and(
            eq(scoutsListContacts.ownerUserId, actorUserId),
            eq(scoutsListContacts.status, 'ACTIVE')
          )
        ),
      db
        .select({ contactUserId: scoutsListContacts.contactUserId })
        .from(scoutsListContacts)
        .where(
          and(
            eq(scoutsListContacts.ownerUserId, targetScoutId),
            eq(scoutsListContacts.status, 'ACTIVE')
          )
        ),
    ]);
    const actorSet = new Set(actorContacts.map((c) => c.contactUserId));
    const sharesMutual = targetContacts.some((c) => actorSet.has(c.contactUserId));
    if (!sharesMutual) {
      throw new AuthorizationError(
        NEUTRAL_INVITATION_UNAVAILABLE_MESSAGE,
        403,
        'INVITE_POLICY_CONTACTS_ONLY'
      );
    }
  }

  const existingContact = await db
    .select({ id: scoutsListContacts.id })
    .from(scoutsListContacts)
    .where(
      and(
        eq(scoutsListContacts.ownerUserId, actorUserId),
        eq(scoutsListContacts.contactUserId, targetScoutId),
        eq(scoutsListContacts.status, 'ACTIVE')
      )
    )
    .limit(1);
  if (existingContact.length > 0) {
    throw new AuthorizationError(`@${target.username} is already in your Scouts List.`, 409, 'ALREADY_CONTACT');
  }

  const now = new Date();
  // Lazy expiry of any overdue PENDING pair rows before duplicate/cooldown evaluation
  await db
    .update(scoutsListInvitations)
    .set({ status: 'EXPIRED' })
    .where(
      and(
        eq(scoutsListInvitations.status, 'PENDING'),
        lte(scoutsListInvitations.expiresAt, now),
        or(
          and(
            eq(scoutsListInvitations.senderId, actorUserId),
            eq(scoutsListInvitations.recipientId, targetScoutId)
          ),
          and(
            eq(scoutsListInvitations.senderId, targetScoutId),
            eq(scoutsListInvitations.recipientId, actorUserId)
          )
        )
      )
    );

  const pendingDup = await db
    .select({ id: scoutsListInvitations.id })
    .from(scoutsListInvitations)
    .where(
      and(
        eq(scoutsListInvitations.status, 'PENDING'),
        sql`${scoutsListInvitations.expiresAt} > ${now}`,
        or(
          and(
            eq(scoutsListInvitations.senderId, actorUserId),
            eq(scoutsListInvitations.recipientId, targetScoutId)
          ),
          and(
            eq(scoutsListInvitations.senderId, targetScoutId),
            eq(scoutsListInvitations.recipientId, actorUserId)
          )
        )
      )
    )
    .limit(1);
  if (pendingDup.length > 0) {
    throw new AuthorizationError(
      `A pending Scouts List invitation already exists with @${target.username}.`,
      409,
      'DUPLICATE_INVITE'
    );
  }

  // B3: Enforce hourly (5), daily (20), simultaneous pending (100) limits & pair cooldowns
  const limits = getScoutsInvitationRateLimits();
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const [recentSentRows, pendingCountRows, pairHistoryRows] = await Promise.all([
    db
      .select({ id: scoutsListInvitations.id, createdAt: scoutsListInvitations.createdAt })
      .from(scoutsListInvitations)
      .where(
        and(
          eq(scoutsListInvitations.senderId, actorUserId),
          gte(scoutsListInvitations.createdAt, oneDayAgo)
        )
      ),
    db
      .select({ id: scoutsListInvitations.id })
      .from(scoutsListInvitations)
      .where(
        and(
          eq(scoutsListInvitations.senderId, actorUserId),
          eq(scoutsListInvitations.status, 'PENDING'),
          sql`${scoutsListInvitations.expiresAt} > ${now}`
        )
      ),
    db
      .select()
      .from(scoutsListInvitations)
      .where(
        and(
          eq(scoutsListInvitations.senderId, actorUserId),
          eq(scoutsListInvitations.recipientId, targetScoutId),
          inArray(scoutsListInvitations.status, ['REJECTED', 'WITHDRAWN', 'EXPIRED'])
        )
      )
      .orderBy(desc(scoutsListInvitations.createdAt))
      .limit(5),
  ]);

  const hourlyCount = recentSentRows.filter((r) => r.createdAt >= oneHourAgo).length;
  if (hourlyCount >= limits.perHour) {
    throw new AuthorizationError(
      `Hourly invitation limit (${limits.perHour}/hour) reached. Please wait before sending more invitations.`,
      429,
      'INVITE_HOURLY_LIMIT_EXCEEDED'
    );
  }
  if (recentSentRows.length >= limits.perDay) {
    throw new AuthorizationError(
      `Daily invitation limit (${limits.perDay}/day) reached. Please try again tomorrow.`,
      429,
      'INVITE_DAILY_LIMIT_EXCEEDED'
    );
  }
  if (pendingCountRows.length >= limits.maxPending) {
    throw new AuthorizationError(
      `You have reached the maximum of ${limits.maxPending} simultaneous pending invitations. Withdraw older invitations before sending new ones.`,
      429,
      'INVITE_PENDING_CAP_EXCEEDED'
    );
  }

  for (const prev of pairHistoryRows) {
    const refTime =
      prev.status === 'EXPIRED'
        ? prev.expiresAt.getTime()
        : (prev.respondedAt ?? prev.createdAt).getTime();
    const cooldownDays =
      prev.status === 'REJECTED'
        ? limits.rejectedCooldownDays
        : limits.withdrawnOrExpiredCooldownDays;
    const cooldownUntilMs = refTime + cooldownDays * 24 * 60 * 60 * 1000;
    if (cooldownDays > 0 && now.getTime() < cooldownUntilMs) {
      const waitDays = Math.max(1, Math.ceil((cooldownUntilMs - now.getTime()) / (24 * 60 * 60 * 1000)));
      throw new AuthorizationError(
        `Please wait ${waitDays} more day(s) before re-inviting @${target.username}.`,
        429,
        'INVITE_COOLDOWN_ACTIVE'
      );
    }
  }

  const interestCategories = Array.isArray(rawInterestCategories)
    ? Array.from(new Set(rawInterestCategories.map((c) => c.trim()).filter(Boolean))).slice(0, 12)
    : [];

  const expiresAt = new Date(now.getTime() + getExpiryDays() * 24 * 60 * 60 * 1000);
  const invitationToken = randomBytes(18).toString('base64url');

  const inv = await db.transaction(async (tx) => {
    const [inserted] = await tx
      .insert(scoutsListInvitations)
      .values({
        senderId: actorUserId,
        recipientId: targetScoutId,
        invitationChannel: 'IN_APP',
        invitationToken,
        personalMessage,
        status: 'PENDING',
        interestCategories,
        expiresAt,
      })
      .returning();

    await tx.insert(invitationDeliveryAttempts).values({
      invitationId: inserted.id,
      channel: 'IN_APP',
      attemptNumber: 1,
      status: 'DELIVERED',
      providerResponse: 'DISPATCHED_IN_APP',
    });

    await recordRelationshipHistoryTx(tx, [
      {
        userId: actorUserId,
        otherUserId: targetScoutId,
        invitationId: inserted.id,
        eventType: 'INVITATION_SENT',
        actorId: actorUserId,
        metadata: { channel: 'IN_APP', interestCategories },
      },
    ]);

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: targetScoutId,
      action: 'SCOUTS_INVITATION_SENT',
      entityType: 'scouts_list_invitations',
      entityId: inserted.id,
      newValue: { channel: 'IN_APP', expiresAt: expiresAt.toISOString() },
      reason: 'Scouts List invitation dispatched',
    });

    await emitModule11Notification(tx, {
      userId: targetScoutId,
      categoryCode: 'SCOUT_INVITATIONS_RECEIVED',
      actorScoutId: actorUserId,
      title: `New Scouts List invitation from @${actorScout?.username || 'scout'}`,
      body: personalMessage
        ? `${actorScout?.displayName || 'A Scout'} invited you to their Scouts List: "${personalMessage}"`
        : `${actorScout?.displayName || 'A Scout'} invited you to collaborate on their Scouts List.`,
      actionUrl: '/network/scouts',
    });

    return inserted;
  });

  return {
    id: inv.id,
    senderId: inv.senderId,
    recipientId: inv.recipientId,
    direction: 'outgoing',
    otherScoutId: target.userId,
    otherHandle: target.username,
    otherDisplayName: target.displayName,
    otherAvatarUrl: target.avatarUrl ?? null,
    otherCity: target.locationState || 'Nigeria',
    invitationChannel: 'IN_APP',
    invitationToken: inv.invitationToken ?? null,
    personalMessage: inv.personalMessage ?? null,
    cancellationReason: null,
    interestCategories: Array.isArray(inv.interestCategories) ? inv.interestCategories : [],
    status: 'pending',
    createdAt: inv.createdAt.toISOString(),
    expiresAt: inv.expiresAt.toISOString().slice(0, 10),
  };
}

// NS-E5 & NS-PRD11-006..009: Atomic conditional invitation response with expiry enforcement & B1 pending policy rule
export async function respondToInvitationForActor(
  actorUserId: string,
  input: { invitationId: string; decision: 'accept' | 'reject' | 'withdraw' }
) {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertCanParticipateAsScout(ctx);

  if (!isUuid(input.invitationId)) {
    throw new AuthorizationError('Invitation not found.', 404, 'INVITE_NOT_FOUND');
  }

  const now = new Date();
  const [preCheck] = await db
    .select()
    .from(scoutsListInvitations)
    .where(eq(scoutsListInvitations.id, input.invitationId))
    .limit(1);

  if (!preCheck || preCheck.status !== 'PENDING') {
    throw new AuthorizationError('Pending invitation not found.', 404, 'INVITE_NOT_FOUND');
  }

  // Lazy atomic expiry outside rollback transaction so EXPIRED persists
  if (preCheck.expiresAt.getTime() <= now.getTime()) {
    const [expiredRow] = await db
      .update(scoutsListInvitations)
      .set({ status: 'EXPIRED' })
      .where(
        and(
          eq(scoutsListInvitations.id, preCheck.id),
          eq(scoutsListInvitations.status, 'PENDING')
        )
      )
      .returning();
    if (expiredRow && expiredRow.recipientId) {
      await recordRelationshipHistoryTx(db, [
        {
          userId: expiredRow.senderId,
          otherUserId: expiredRow.recipientId,
          invitationId: expiredRow.id,
          eventType: 'INVITATION_EXPIRED',
          reason: 'Invitation expired at 30-day deadline',
        },
      ]);
    }
    throw new AuthorizationError('This Scouts List invitation has expired.', 410, 'INVITE_EXPIRED');
  }

  if (input.decision === 'accept' && preCheck.recipientId === actorUserId) {
    const [senderUserRows, blockRows] = await Promise.all([
      db.select().from(users).where(eq(users.id, preCheck.senderId)).limit(1),
      db
        .select({ blockerId: userBlocks.blockerId })
        .from(userBlocks)
        .where(
          and(
            eq(userBlocks.status, 'ACTIVE'),
            or(
              and(eq(userBlocks.blockerId, preCheck.senderId), eq(userBlocks.blockedId, actorUserId)),
              and(eq(userBlocks.blockerId, actorUserId), eq(userBlocks.blockedId, preCheck.senderId))
            )
          )
        )
        .limit(1),
    ]);
    const senderUser = senderUserRows[0];
    const senderUnavailable =
      !senderUser ||
      senderUser.accountStatus === 'CLOSED' ||
      senderUser.accountStatus === 'CLOSURE_PENDING' ||
      senderUser.accountStatus === 'SUSPENDED' ||
      senderUser.accountStatus === 'PENDING_ACTIVATION';
    if (blockRows.length > 0 || senderUnavailable) {
      await db
        .update(scoutsListInvitations)
        .set({
          status: 'CANCELLED',
          cancellationReason: blockRows.length > 0 ? 'BLOCKED' : 'ACCOUNT_UNAVAILABLE',
          respondedAt: now,
        })
        .where(
          and(
            eq(scoutsListInvitations.id, preCheck.id),
            eq(scoutsListInvitations.status, 'PENDING')
          )
        );
      throw new AuthorizationError(NEUTRAL_INVITATION_UNAVAILABLE_MESSAGE, 403, 'INVITATION_UNAVAILABLE');
    }
  }

  await db.transaction(async (tx) => {
    const rows = await tx
      .select()
      .from(scoutsListInvitations)
      .where(eq(scoutsListInvitations.id, input.invitationId))
      .limit(1);
    const inv = rows[0];
    if (!inv || inv.status !== 'PENDING' || inv.expiresAt.getTime() <= now.getTime()) {
      throw new AuthorizationError('Pending invitation not found or expired.', 409, 'INVITE_NOT_PENDING');
    }

    if (input.decision === 'withdraw') {
      if (inv.senderId !== actorUserId) {
        throw new AuthorizationError('Only the sender can withdraw an invitation.', 403, 'FORBIDDEN');
      }
      const [withdrawn] = await tx
        .update(scoutsListInvitations)
        .set({ status: 'WITHDRAWN', respondedAt: now })
        .where(
          and(
            eq(scoutsListInvitations.id, inv.id),
            eq(scoutsListInvitations.status, 'PENDING'),
            sql`${scoutsListInvitations.expiresAt} > ${now}`
          )
        )
        .returning();
      if (!withdrawn) {
        throw new AuthorizationError('Invitation is no longer pending.', 409, 'INVITE_CONFLICT');
      }
      if (inv.recipientId) {
        await recordRelationshipHistoryTx(tx, [
          {
            userId: actorUserId,
            otherUserId: inv.recipientId,
            invitationId: inv.id,
            eventType: 'INVITATION_WITHDRAWN',
            actorId: actorUserId,
          },
        ]);
      }
      await tx.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: inv.recipientId || actorUserId,
        action: 'SCOUTS_INVITATION_WITHDRAWN',
        entityType: 'scouts_list_invitations',
        entityId: inv.id,
        reason: 'Sender withdrew invitation',
      });
      return;
    }

    if (inv.recipientId !== actorUserId) {
      throw new AuthorizationError('Only the recipient can accept or reject an invitation.', 403, 'FORBIDDEN');
    }

    const [actorScoutRows, senderScoutRows] = await Promise.all([
      tx.select().from(scoutProfiles).where(eq(scoutProfiles.userId, actorUserId)).limit(1),
      tx.select().from(scoutProfiles).where(eq(scoutProfiles.userId, inv.senderId)).limit(1),
    ]);
    const actorScout = actorScoutRows[0];
    const senderScout = senderScoutRows[0];

    if (input.decision === 'reject') {
      const [rejected] = await tx
        .update(scoutsListInvitations)
        .set({ status: 'REJECTED', respondedAt: now })
        .where(
          and(
            eq(scoutsListInvitations.id, inv.id),
            eq(scoutsListInvitations.status, 'PENDING'),
            sql`${scoutsListInvitations.expiresAt} > ${now}`
          )
        )
        .returning();
      if (!rejected) {
        throw new AuthorizationError('Invitation is no longer pending.', 409, 'INVITE_CONFLICT');
      }

      await recordRelationshipHistoryTx(tx, [
        {
          userId: inv.senderId,
          otherUserId: actorUserId,
          invitationId: inv.id,
          eventType: 'INVITATION_REJECTED',
          actorId: actorUserId,
        },
        {
          userId: actorUserId,
          otherUserId: inv.senderId,
          invitationId: inv.id,
          eventType: 'INVITATION_REJECTED',
          actorId: actorUserId,
        },
      ]);

      await tx.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: inv.senderId,
        action: 'SCOUTS_INVITATION_REJECTED',
        entityType: 'scouts_list_invitations',
        entityId: inv.id,
        reason: 'Recipient declined Scouts List invitation',
      });

      await emitModule11Notification(tx, {
        userId: inv.senderId,
        categoryCode: 'SCOUT_INVITATIONS_SENT_UPDATES',
        actorScoutId: actorUserId,
        title: 'Scouts List invitation declined',
        body: `@${actorScout?.username || 'scout'} declined your Scouts List invitation.`,
        actionUrl: '/network/scouts',
      });
      return;
    }

    // Accept (atomic conditional check prevents race conditions)
    const [accepted] = await tx
      .update(scoutsListInvitations)
      .set({ status: 'ACCEPTED', respondedAt: now })
      .where(
        and(
          eq(scoutsListInvitations.id, inv.id),
          eq(scoutsListInvitations.status, 'PENDING'),
          sql`${scoutsListInvitations.expiresAt} > ${now}`
        )
      )
      .returning();
    if (!accepted) {
      throw new AuthorizationError('Invitation is no longer pending.', 409, 'INVITE_CONFLICT');
    }

    const invInterests = Array.isArray(inv.interestCategories) ? inv.interestCategories : [];
    const contactRowsCreated = await tx
      .insert(scoutsListContacts)
      .values([
        {
          ownerUserId: inv.senderId,
          contactUserId: inv.recipientId,
          sourceInvitationId: inv.id,
          interestCategories: invInterests,
          status: 'ACTIVE',
        },
        {
          ownerUserId: inv.recipientId,
          contactUserId: inv.senderId,
          sourceInvitationId: inv.id,
          interestCategories: invInterests,
          status: 'ACTIVE',
        },
      ])
      .onConflictDoUpdate({
        target: [scoutsListContacts.ownerUserId, scoutsListContacts.contactUserId],
        set: {
          sourceInvitationId: inv.id,
          interestCategories: invInterests,
          status: 'ACTIVE',
          removedBy: null,
          removedAt: null,
          terminationReason: null,
        },
      })
      .returning();

    const senderContactRow = contactRowsCreated.find((c) => c.ownerUserId === inv.senderId);
    const recipientContactRow = contactRowsCreated.find((c) => c.ownerUserId === inv.recipientId);

    await recordRelationshipHistoryTx(tx, [
      {
        userId: inv.senderId,
        otherUserId: inv.recipientId,
        relationshipId: senderContactRow?.id ?? null,
        invitationId: inv.id,
        eventType: 'INVITATION_ACCEPTED',
        actorId: actorUserId,
      },
      {
        userId: inv.recipientId,
        otherUserId: inv.senderId,
        relationshipId: recipientContactRow?.id ?? null,
        invitationId: inv.id,
        eventType: 'INVITATION_ACCEPTED',
        actorId: actorUserId,
      },
    ]);

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: inv.senderId,
      action: 'SCOUTS_INVITATION_ACCEPTED',
      entityType: 'scouts_list_invitations',
      entityId: inv.id,
      reason: 'Reciprocal Scouts List relationship established',
    });

    await emitModule11Notification(tx, {
      userId: inv.senderId,
      categoryCode: 'SCOUT_INVITATIONS_SENT_UPDATES',
      actorScoutId: actorUserId,
      title: `@${actorScout?.username || 'scout'} accepted your invitation`,
      body: `You and ${actorScout?.displayName || 'this Scout'} are now connected on Scouts List.`,
      actionUrl: '/network/scouts',
    });
    await emitModule11Notification(tx, {
      userId: inv.recipientId,
      categoryCode: 'SCOUT_RELATIONSHIPS',
      actorScoutId: inv.senderId,
      title: `Connected with @${senderScout?.username || 'scout'}`,
      body: `${senderScout?.displayName || 'Your contact'} is now in your Scouts List for product sharing.`,
      actionUrl: '/network/scouts',
    });
  });
}

// NS-E7, NS-PRD11-012 & NS-PRD11-016 (A3 & A4): Reciprocal soft-termination, soft-updated blocks, cancellation & audit trail
export async function manageRelationshipForActor(
  actorUserId: string,
  input: {
    contactId?: string;
    targetUserId?: string;
    operation: 'remove' | 'block' | 'unblock';
  }
) {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertActiveAccount(ctx);

  const now = new Date();

  await db.transaction(async (tx) => {
    let targetId = input.targetUserId;
    if (!targetId && isUuid(input.contactId)) {
      const cRows = await tx
        .select()
        .from(scoutsListContacts)
        .where(
          and(
            eq(scoutsListContacts.id, input.contactId),
            eq(scoutsListContacts.ownerUserId, actorUserId)
          )
        )
        .limit(1);
      targetId = cRows[0]?.contactUserId;
    }

    if (!isUuid(targetId) || targetId === actorUserId) {
      throw new AuthorizationError('Valid target user is required.', 400, 'INVALID_TARGET');
    }

    const [actorScoutRows, targetScoutRows] = await Promise.all([
      tx.select({ username: scoutProfiles.username }).from(scoutProfiles).where(eq(scoutProfiles.userId, actorUserId)).limit(1),
      tx.select({ username: scoutProfiles.username }).from(scoutProfiles).where(eq(scoutProfiles.userId, targetId)).limit(1),
    ]);

    if (input.operation === 'remove') {
      const terminated = await tx
        .update(scoutsListContacts)
        .set({
          status: 'REMOVED',
          removedBy: actorUserId,
          removedAt: now,
          terminationReason: 'REMOVED_BY_USER',
        })
        .where(
          and(
            eq(scoutsListContacts.status, 'ACTIVE'),
            or(
              and(
                eq(scoutsListContacts.ownerUserId, actorUserId),
                eq(scoutsListContacts.contactUserId, targetId)
              ),
              and(
                eq(scoutsListContacts.ownerUserId, targetId),
                eq(scoutsListContacts.contactUserId, actorUserId)
              )
            )
          )
        )
        .returning();

      const actorRel = terminated.find((r) => r.ownerUserId === actorUserId);
      const targetRel = terminated.find((r) => r.ownerUserId === targetId);

      await recordRelationshipHistoryTx(tx, [
        {
          userId: actorUserId,
          otherUserId: targetId,
          relationshipId: actorRel?.id ?? null,
          eventType: 'RELATIONSHIP_REMOVED',
          actorId: actorUserId,
          reason: 'Removed from Scouts List',
        },
        {
          userId: targetId,
          otherUserId: actorUserId,
          relationshipId: targetRel?.id ?? null,
          eventType: 'RELATIONSHIP_REMOVED',
          actorId: actorUserId,
          reason: 'Removed from Scouts List',
        },
      ]);

      await tx.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: targetId,
        action: 'SCOUT_RELATIONSHIP_REMOVED',
        entityType: 'scouts_list_contacts',
        entityId: actorRel?.id ?? null,
        previousValue: { status: 'ACTIVE' },
        newValue: { status: 'REMOVED', reciprocal: true },
        reason: 'Reciprocal Scouts List removal by user',
      });

      await emitModule11Notification(tx, {
        userId: targetId,
        categoryCode: 'SCOUT_RELATIONSHIP_CHANGES',
        actorScoutId: actorUserId,
        title: 'Scouts List connection updated',
        body: `@${actorScoutRows[0]?.username || 'scout'} is no longer in your active Scouts List.`,
        actionUrl: '/network/scouts',
      });
      return;
    }

    if (input.operation === 'block') {
      await tx
        .insert(userBlocks)
        .values({
          blockerId: actorUserId,
          blockedId: targetId,
          status: 'ACTIVE',
          unblockedAt: null,
          adminAction: false,
        })
        .onConflictDoUpdate({
          target: [userBlocks.blockerId, userBlocks.blockedId],
          set: {
            status: 'ACTIVE',
            unblockedAt: null,
            adminAction: false,
            createdAt: now,
          },
        });

      const blockedContacts = await tx
        .update(scoutsListContacts)
        .set({
          status: 'BLOCKED',
          removedBy: actorUserId,
          removedAt: now,
          terminationReason: 'BLOCKED',
        })
        .where(
          and(
            eq(scoutsListContacts.status, 'ACTIVE'),
            or(
              and(
                eq(scoutsListContacts.ownerUserId, actorUserId),
                eq(scoutsListContacts.contactUserId, targetId)
              ),
              and(
                eq(scoutsListContacts.ownerUserId, targetId),
                eq(scoutsListContacts.contactUserId, actorUserId)
              )
            )
          )
        )
        .returning();

      const cancelledInvites = await tx
        .update(scoutsListInvitations)
        .set({
          status: 'CANCELLED',
          cancellationReason: 'BLOCKED',
          respondedAt: now,
        })
        .where(
          and(
            eq(scoutsListInvitations.status, 'PENDING'),
            or(
              and(
                eq(scoutsListInvitations.senderId, actorUserId),
                eq(scoutsListInvitations.recipientId, targetId)
              ),
              and(
                eq(scoutsListInvitations.senderId, targetId),
                eq(scoutsListInvitations.recipientId, actorUserId)
              )
            )
          )
        )
        .returning();

      const actorRel = blockedContacts.find((r) => r.ownerUserId === actorUserId);
      const historyEntries = [
        {
          userId: actorUserId,
          otherUserId: targetId,
          relationshipId: actorRel?.id ?? null,
          eventType: 'USER_BLOCKED',
          actorId: actorUserId,
          reason: `Blocked @${targetScoutRows[0]?.username || 'user'}`,
        },
        ...cancelledInvites.map((ci) => ({
          userId: ci.senderId,
          otherUserId: targetId === ci.senderId ? actorUserId : targetId,
          invitationId: ci.id,
          eventType: 'INVITATION_CANCELLED',
          actorId: actorUserId,
          reason: 'BLOCKED',
        })),
      ];
      await recordRelationshipHistoryTx(tx, historyEntries);

      await tx.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: targetId,
        action: 'SCOUT_USER_BLOCKED',
        entityType: 'user_blocks',
        entityId: null,
        newValue: {
          status: 'ACTIVE',
          terminatedContactsCount: blockedContacts.length,
          cancelledInvitationsCount: cancelledInvites.length,
        },
        reason: 'User initiated Scouts List block',
      });
    } else if (input.operation === 'unblock') {
      await tx
        .update(userBlocks)
        .set({
          status: 'UNBLOCKED',
          unblockedAt: now,
        })
        .where(
          and(
            eq(userBlocks.blockerId, actorUserId),
            eq(userBlocks.blockedId, targetId),
            eq(userBlocks.status, 'ACTIVE')
          )
        );

      await recordRelationshipHistoryTx(tx, [
        {
          userId: actorUserId,
          otherUserId: targetId,
          eventType: 'USER_UNBLOCKED',
          actorId: actorUserId,
          reason: `Unblocked @${targetScoutRows[0]?.username || 'user'}`,
        },
      ]);

      await tx.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: targetId,
        action: 'SCOUT_USER_UNBLOCKED',
        entityType: 'user_blocks',
        entityId: null,
        previousValue: { status: 'ACTIVE' },
        newValue: { status: 'UNBLOCKED' },
        reason: 'User lifted Scouts List block (historical termination preserved)',
      });
    }
  });
}

// NS-PRD11-011 (A2): Per-Scout notification-only mute/unmute (never blocks referral card delivery or removes contact)
export async function muteScoutForActor(
  actorUserId: string,
  targetUserId: string,
  muted: boolean
): Promise<{ muted: boolean }> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  if (!isUuid(targetUserId) || targetUserId === actorUserId) {
    throw new AuthorizationError('Valid Scout user is required.', 400, 'INVALID_TARGET');
  }

  const now = new Date();
  await db.transaction(async (tx) => {
    await tx
      .insert(mutedScouts)
      .values({
        muterId: actorUserId,
        mutedUserId: targetUserId,
        status: muted ? 'ACTIVE' : 'UNMUTED',
        mutedAt: now,
        unmutedAt: muted ? null : now,
      })
      .onConflictDoUpdate({
        target: [mutedScouts.muterId, mutedScouts.mutedUserId],
        set: {
          status: muted ? 'ACTIVE' : 'UNMUTED',
          ...(muted ? { mutedAt: now, unmutedAt: null } : { unmutedAt: now }),
        },
      });

    await recordRelationshipHistoryTx(tx, [
      {
        userId: actorUserId,
        otherUserId: targetUserId,
        eventType: muted ? 'SCOUT_MUTED' : 'SCOUT_UNMUTED',
        actorId: actorUserId,
        reason: muted
          ? 'Muted referral & invitation notifications from this Scout'
          : 'Unmuted referral & invitation notifications from this Scout',
      },
    ]);

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: targetUserId,
      action: muted ? 'SCOUT_NOTIFICATIONS_MUTED' : 'SCOUT_NOTIFICATIONS_UNMUTED',
      entityType: 'muted_scouts',
      entityId: null,
      newValue: { status: muted ? 'ACTIVE' : 'UNMUTED' },
      reason: 'Per-Scout notification mute preference updated',
    });
  });

  return { muted };
}

// NS-PRD11-013 (B7): Expanded Abuse Reporting with 8 categories, invitationId, evidencePaths (max 5) & risk triage
export async function reportAbuseForActor(
  actorUserId: string,
  input: {
    reportedUserId: string;
    referralEventId?: string | null;
    invitationId?: string | null;
    category?: string;
    reason?: string;
    description: string;
    evidencePaths?: string[];
  }
): Promise<AbuseReportRecord> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertActiveAccount(ctx);

  if (!isUuid(input.reportedUserId) || input.reportedUserId === actorUserId) {
    throw new AuthorizationError('Valid reported user ID is required.', 400, 'INVALID_TARGET');
  }

  const description = (input.description || '').trim();
  if (!description) {
    throw new AuthorizationError('Please provide details for this report.', 400, 'DESCRIPTION_REQUIRED');
  }

  const rawCategory = (input.category || '').trim();
  const matchedCategory = ABUSE_REPORT_CATEGORIES.find(
    (c) => c.toLowerCase() === rawCategory.toLowerCase()
  );
  const category = matchedCategory || 'Other policy violation';

  const cleanEvidencePaths = Array.isArray(input.evidencePaths)
    ? input.evidencePaths
        .map((p) => String(p).trim())
        .filter((p) => p.length > 0 && !p.includes('..') && p.startsWith(`${actorUserId}/`))
        .slice(0, MAX_ABUSE_REPORT_ATTACHMENTS)
    : [];

  const riskLevel: AbuseReportRiskLevel =
    category === 'Fraud or suspected scam' ||
    category === 'Abusive or threatening behaviour' ||
    category === 'Impersonation'
      ? 'HIGH'
      : category === 'Harassment or intimidation' || category === 'Unauthorised or suspicious activity'
        ? 'MEDIUM'
        : 'LOW';

  const [rep] = await db
    .insert(abuseReports)
    .values({
      reporterId: actorUserId,
      reportedUserId: input.reportedUserId,
      referralEventId: isUuid(input.referralEventId) ? input.referralEventId : null,
      invitationId: isUuid(input.invitationId) ? input.invitationId : null,
      category,
      reason: (input.reason || category).trim(),
      description,
      riskLevel,
      evidencePaths: cleanEvidencePaths,
      status: 'OPEN',
    })
    .returning();

  await db.insert(auditLogs).values({
    actorId: actorUserId,
    affectedUserId: input.reportedUserId,
    action: 'ABUSE_REPORT_SUBMITTED',
    entityType: 'abuse_reports',
    entityId: rep.id,
    newValue: {
      category,
      riskLevel,
      evidenceCount: cleanEvidencePaths.length,
      invitationId: rep.invitationId,
    },
    reason: rep.reason,
  });

  const scoutRows = await db
    .select()
    .from(scoutProfiles)
    .where(inArray(scoutProfiles.userId, [actorUserId, input.reportedUserId]));

  return {
    id: rep.id,
    reporterId: rep.reporterId,
    reporterHandle: scoutRows.find((s) => s.userId === actorUserId)?.username || 'user',
    reportedUserId: rep.reportedUserId,
    reportedHandle: scoutRows.find((s) => s.userId === input.reportedUserId)?.username || 'user',
    referralEventId: rep.referralEventId,
    invitationId: rep.invitationId ?? null,
    category: rep.category,
    reason: rep.reason,
    description: rep.description,
    riskLevel: (rep.riskLevel || 'LOW') as AbuseReportRiskLevel,
    evidencePaths: Array.isArray(rep.evidencePaths) ? rep.evidencePaths : [],
    adminNotes: rep.adminNotes ?? null,
    status: rep.status,
    resolvedBy: rep.resolvedBy,
    createdAt: rep.createdAt.toISOString(),
    resolvedAt: rep.resolvedAt?.toISOString() ?? null,
  };
}

// ============================================================================
// SELLER ONBOARDING, DRAFTS, VERIFICATION GATE & TEAM MANAGEMENT
// ============================================================================

// NS-SEL-110..125: Deterministic grace period, scheduled downgrade & expiry reconciliation
async function reconcileSellerSubscriptionLifecycleTx(
  tx: NairaScoutDb | DbTransactionClient,
  seller: typeof sellerProfiles.$inferSelect
): Promise<typeof sellerProfiles.$inferSelect> {
  const now = new Date();
  const currentPlan = seller.subscriptionPlan as SubscriptionPlan;
  const currentStatus = normalizeSubscriptionStatus(seller.subscriptionStatus);

  const suspendExcessListingsAndSeats = async (targetPlan: SubscriptionPlan, reason: string) => {
    const targetSpec = SELLER_PLANS[planEnumToId(targetPlan)];
    const published = await tx
      .select()
      .from(productListings)
      .where(
        and(
          eq(productListings.sellerProfileId, seller.id),
          eq(productListings.status, 'PUBLISHED')
        )
      )
      .orderBy(desc(productListings.publishedAt), desc(productListings.createdAt));

    if (published.length > targetSpec.maxActiveListings) {
      const retainedPref = Array.isArray(seller.scheduledDowngradeRetainedIds)
        ? seller.scheduledDowngradeRetainedIds
        : [];
      const retainedSet = new Set<string>();
      for (const id of retainedPref) {
        if (published.some((l) => l.id === id) && retainedSet.size < targetSpec.maxActiveListings) {
          retainedSet.add(id);
        }
      }
      for (const l of published) {
        if (retainedSet.size >= targetSpec.maxActiveListings) break;
        retainedSet.add(l.id);
      }
      const toSuspend = published.filter((l) => !retainedSet.has(l.id)).map((l) => l.id);
      if (toSuspend.length > 0) {
        await tx
          .update(productListings)
          .set({ status: 'SUSPENDED' })
          .where(inArray(productListings.id, toSuspend));
      }
    }

    if (targetPlan !== 'SPRAWL') {
      await tx
        .update(sellerTeamMembers)
        .set({ status: 'REVOKED', revokedAt: now })
        .where(
          and(
            eq(sellerTeamMembers.sellerProfileId, seller.id),
            inArray(sellerTeamMembers.status, ['ACTIVE', 'INVITED']),
            sql`${sellerTeamMembers.role} <> 'BUSINESS_OWNER'`
          )
        );
    }

    await tx.insert(auditLogs).values({
      actorId: null,
      affectedUserId: seller.ownerUserId,
      action: 'SELLER_SUBSCRIPTION_RECONCILED',
      entityType: 'seller_profiles',
      entityId: seller.id,
      previousValue: { subscriptionPlan: currentPlan, subscriptionStatus: currentStatus },
      newValue: { subscriptionPlan: targetPlan },
      reason,
    });
  };

  if (
    (currentStatus === 'ACTIVE' || currentStatus === 'CANCELLATION_SCHEDULED') &&
    seller.subscriptionExpiresAt &&
    seller.subscriptionExpiresAt.getTime() <= now.getTime()
  ) {
    if (seller.scheduledDowngradePlan) {
      const targetPlan = seller.scheduledDowngradePlan as SubscriptionPlan;
      const nextPeriodEnd =
        targetPlan === 'STARTER' ? null : new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      await suspendExcessListingsAndSeats(
        targetPlan,
        `Scheduled downgrade to ${targetPlan} applied at billing period end`
      );
      const [updated] = await tx
        .update(sellerProfiles)
        .set({
          subscriptionPlan: targetPlan,
          subscriptionStatus: 'ACTIVE',
          subscriptionStartedAt: now,
          subscriptionExpiresAt: nextPeriodEnd,
          gracePeriodEndsAt: null,
          cancelAtPeriodEnd: false,
          scheduledDowngradePlan: null,
          scheduledDowngradeRetainedIds: [],
          updatedAt: now,
        })
        .where(eq(sellerProfiles.id, seller.id))
        .returning();

      await tx.insert(sellerSubscriptionTransactions).values({
        sellerProfileId: seller.id,
        actorUserId: seller.ownerUserId,
        operation: 'DOWNGRADE_APPLIED',
        fromPlan: currentPlan,
        toPlan: targetPlan,
        amountKobo: 0,
        status: 'COMPLETED',
        notes: `Scheduled downgrade from ${currentPlan} to ${targetPlan} took effect.`,
        billingPeriodStart: now,
        billingPeriodEnd: nextPeriodEnd,
      });
      await tx.insert(notifications).values({
        userId: seller.ownerUserId,
        category: 'SUBSCRIPTION',
        title: `Plan Changed to ${SELLER_PLANS[planEnumToId(targetPlan)].name}`,
        body: `Your scheduled plan change to ${SELLER_PLANS[planEnumToId(targetPlan)].name} is now active.`,
        actionUrl: '/seller/hub',
        isRead: false,
      });
      return updated ?? seller;
    }

    if (seller.cancelAtPeriodEnd || currentStatus === 'CANCELLATION_SCHEDULED') {
      await suspendExcessListingsAndSeats('STARTER', 'Cancelled subscription period ended; downgraded to Starter');
      const [updated] = await tx
        .update(sellerProfiles)
        .set({
          subscriptionPlan: 'STARTER',
          subscriptionStatus: 'EXPIRED',
          subscriptionExpiresAt: null,
          gracePeriodEndsAt: null,
          cancelAtPeriodEnd: false,
          scheduledDowngradePlan: null,
          scheduledDowngradeRetainedIds: [],
          updatedAt: now,
        })
        .where(eq(sellerProfiles.id, seller.id))
        .returning();

      await tx.insert(sellerSubscriptionTransactions).values({
        sellerProfileId: seller.id,
        actorUserId: seller.ownerUserId,
        operation: 'GRACE_EXPIRED',
        fromPlan: currentPlan,
        toPlan: 'STARTER',
        amountKobo: 0,
        status: 'COMPLETED',
        notes: 'Cancelled paid cycle ended; storefront reverted to Starter.',
      });
      return updated ?? seller;
    }

    if (currentPlan !== 'STARTER') {
      const graceEnd = new Date(seller.subscriptionExpiresAt.getTime() + 7 * 24 * 60 * 60 * 1000);
      if (graceEnd.getTime() > now.getTime()) {
        const [updated] = await tx
          .update(sellerProfiles)
          .set({
            subscriptionStatus: 'GRACE_PERIOD',
            gracePeriodEndsAt: graceEnd,
            updatedAt: now,
          })
          .where(eq(sellerProfiles.id, seller.id))
          .returning();

        await tx.insert(notifications).values({
          userId: seller.ownerUserId,
          category: 'SUBSCRIPTION',
          title: 'Subscription Entered 7-Day Grace Period',
          body: `Your ${SELLER_PLANS[planEnumToId(currentPlan)].name} plan renewal is due. Existing listings remain live until ${graceEnd.toISOString().slice(0, 10)}.`,
          actionUrl: '/seller/hub',
          isRead: false,
        });
        return updated ?? seller;
      }
      // Both expiry and 7-day grace period already elapsed
      await suspendExcessListingsAndSeats('STARTER', '7-day subscription grace period expired');
      const [updated] = await tx
        .update(sellerProfiles)
        .set({
          subscriptionPlan: 'STARTER',
          subscriptionStatus: 'EXPIRED',
          subscriptionExpiresAt: null,
          gracePeriodEndsAt: null,
          cancelAtPeriodEnd: false,
          scheduledDowngradePlan: null,
          scheduledDowngradeRetainedIds: [],
          updatedAt: now,
        })
        .where(eq(sellerProfiles.id, seller.id))
        .returning();
      return updated ?? seller;
    }
  }

  if (
    currentStatus === 'GRACE_PERIOD' &&
    seller.gracePeriodEndsAt &&
    seller.gracePeriodEndsAt.getTime() <= now.getTime()
  ) {
    await suspendExcessListingsAndSeats('STARTER', '7-day subscription grace period expired');
    const [updated] = await tx
      .update(sellerProfiles)
      .set({
        subscriptionPlan: 'STARTER',
        subscriptionStatus: 'EXPIRED',
        subscriptionExpiresAt: null,
        gracePeriodEndsAt: null,
        cancelAtPeriodEnd: false,
        scheduledDowngradePlan: null,
        scheduledDowngradeRetainedIds: [],
        updatedAt: now,
      })
      .where(eq(sellerProfiles.id, seller.id))
      .returning();

    await tx.insert(sellerSubscriptionTransactions).values({
      sellerProfileId: seller.id,
      actorUserId: seller.ownerUserId,
      operation: 'GRACE_EXPIRED',
      fromPlan: currentPlan,
      toPlan: 'STARTER',
      amountKobo: 0,
      status: 'COMPLETED',
      notes: '7-day grace period elapsed without renewal; reverted to Starter.',
    });
    await tx.insert(notifications).values({
      userId: seller.ownerUserId,
      category: 'SUBSCRIPTION',
      title: 'Subscription Grace Period Ended',
      body: 'Your paid plan reverted to Starter. Excess active listings have been suspended and can be reactivated upon renewal or upgrade.',
      actionUrl: '/seller/hub',
      isRead: false,
    });
    return updated ?? seller;
  }

  return seller;
}

// NS-SEL-011: Save and resume partial Seller registration draft across sessions
export async function saveSellerRegistrationDraft(
  actorUserId: string,
  draft: Record<string, unknown> | null
): Promise<{ savedAt: string | null }> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  const now = new Date();
  const payload = draft ? { ...draft, updatedAt: now.toISOString() } : null;
  await db
    .update(users)
    .set({
      sellerRegistrationDraft: payload,
      updatedAt: now,
    })
    .where(eq(users.id, actorUserId));

  return { savedAt: payload ? now.toISOString() : null };
}

function mapSellerProfileRecord(
  seller: typeof sellerProfiles.$inferSelect
): SellerProfileRecord {
  return {
    id: seller.id,
    ownerUserId: seller.ownerUserId,
    sellerType: seller.sellerType,
    sellerClassification:
      (seller.sellerClassification as SellerClassification) ||
      (seller.sellerType === 'BUSINESS' ? 'BUSINESS_NAME' : 'INDIVIDUAL'),
    legalFirstName: seller.legalFirstName ?? null,
    legalLastName: seller.legalLastName ?? null,
    country: seller.country || 'Nigeria',
    sellerState: seller.sellerState ?? null,
    authorisedRepName: seller.authorisedRepName ?? null,
    authorisedRepContact: seller.authorisedRepContact ?? null,
    sellerName: seller.sellerName,
    logoUrl: seller.logoUrl ?? null,
    description: seller.description,
    businessCategory: seller.businessCategory,
    businessRegNumber: seller.businessRegNumber,
    businessAddress: seller.businessAddress,
    businessContactEmail: seller.businessContactEmail,
    businessContactPhone: seller.businessContactPhone,
    isStorePaused: Boolean(seller.isStorePaused),
    storePausedAt: seller.storePausedAt?.toISOString() ?? null,
    sellerStatus: normalizeSellerStatus(seller.sellerStatus),
    sellerLga: seller.sellerLga ?? null,
    subscriptionPlan: seller.subscriptionPlan as SubscriptionPlan,
    subscriptionStatus: normalizeSubscriptionStatus(seller.subscriptionStatus),
    subscriptionStartedAt: seller.subscriptionStartedAt?.toISOString() ?? null,
    subscriptionExpiresAt: seller.subscriptionExpiresAt?.toISOString() ?? null,
    gracePeriodEndsAt: seller.gracePeriodEndsAt?.toISOString() ?? null,
    cancelAtPeriodEnd: Boolean(seller.cancelAtPeriodEnd),
    scheduledDowngradePlan: (seller.scheduledDowngradePlan as SubscriptionPlan | null) ?? null,
    scheduledDowngradeRetainedIds: Array.isArray(seller.scheduledDowngradeRetainedIds)
      ? seller.scheduledDowngradeRetainedIds
      : [],
    termsAcceptedAt: seller.termsAcceptedAt.toISOString(),
    createdAt: seller.createdAt.toISOString(),
  };
}

// NS-SEL-001, NS-SEL-010..035 & NS-VER-001: Seller capability activation & classification-aware verification initiation
export async function activateSellerOnboarding(
  actorUserId: string,
  input: {
    sellerType?: 'INDIVIDUAL' | 'BUSINESS';
    sellerClassification?: SellerClassification;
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
    documentType?: VerificationDocumentType | string;
    evidencePaths: string[];
    termsAccepted: boolean;
  }
): Promise<SellerProfileRecord> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  if (!input.termsAccepted) {
    throw new AuthorizationError('You must accept the Seller Terms to proceed.', 400, 'TERMS_REQUIRED');
  }
  if (ctx.seller) {
    throw new AuthorizationError('Seller capabilities are already activated on this account.', 409, 'SELLER_EXISTS');
  }

  const classification: SellerClassification =
    input.sellerClassification === 'LLC' ||
    input.sellerClassification === 'BUSINESS_NAME' ||
    input.sellerClassification === 'INDIVIDUAL'
      ? input.sellerClassification
      : input.sellerType === 'BUSINESS'
        ? 'BUSINESS_NAME'
        : 'INDIVIDUAL';
  const resolvedSellerType: 'INDIVIDUAL' | 'BUSINESS' =
    classification === 'INDIVIDUAL' ? 'INDIVIDUAL' : 'BUSINESS';

  const sellerNameTrimmed = input.sellerName.trim();
  const legalFirstName = input.legalFirstName?.trim() || null;
  const legalLastName = input.legalLastName?.trim() || null;
  const derivedIndividualName = [legalFirstName, legalLastName].filter(Boolean).join(' ').trim();
  const resolvedSellerName = sellerNameTrimmed || derivedIndividualName;
  if (!resolvedSellerName) {
    throw new AuthorizationError(
      classification === 'INDIVIDUAL'
        ? 'Legal first and last name (or store display name) are required.'
        : 'Registered Business Name is required.',
      400,
      'SELLER_NAME_REQUIRED'
    );
  }
  if (classification !== 'INDIVIDUAL' && !input.businessRegNumber?.trim()) {
    throw new AuthorizationError(
      classification === 'LLC'
        ? 'CAC Registration Number (RC) is required for Limited Liability Companies.'
        : 'CAC Business Name Registration Number (BN) is required for registered businesses.',
      400,
      'BUSINESS_REG_NUMBER_REQUIRED'
    );
  }
  if (classification === 'LLC' && !input.authorisedRepName?.trim()) {
    throw new AuthorizationError(
      'Authorised Representative name is required for Limited Liability Companies.',
      400,
      'AUTHORISED_REP_REQUIRED'
    );
  }

  const docType = (input.documentType || (classification === 'INDIVIDUAL' ? 'NIN' : classification === 'LLC' ? 'CAC_INCORPORATION' : 'CAC_BN')).trim();
  if (docType === 'PAYOUT_BANK') {
    throw new AuthorizationError(
      'Bank account details cannot be used to satisfy Seller identity or business verification.',
      400,
      'BANK_CANNOT_VERIFY_SELLER'
    );
  }

  const cleanLogoUrl =
    typeof input.logoUrl === 'string' &&
    (input.logoUrl.startsWith('https://') || input.logoUrl.startsWith('http://'))
      ? input.logoUrl.trim()
      : null;

  const cleanPaths =
    input.evidencePaths.length > 0
      ? input.evidencePaths
      : [`verification-docs/${actorUserId}/seller-kyc-${Date.now()}.pdf`];
  const now = new Date();
  const slaDueAt = addBusinessDays(now, VERIFICATION_SLA_TARGETS.initialReviewBusinessDays);
  const enumPlan = planIdToEnum(input.planId);
  const periodEnd = enumPlan === 'STARTER' ? null : new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  return db.transaction(async (tx) => {
    const [seller] = await tx
      .insert(sellerProfiles)
      .values({
        ownerUserId: actorUserId,
        sellerType: resolvedSellerType,
        sellerClassification: classification,
        legalFirstName,
        legalLastName,
        country: input.country?.trim() || 'Nigeria',
        sellerState: input.sellerState?.trim() || null,
        sellerLga: input.sellerLga?.trim() || null,
        authorisedRepName: input.authorisedRepName?.trim() || null,
        authorisedRepContact: input.authorisedRepContact?.trim() || null,
        sellerName: resolvedSellerName,
        logoUrl: cleanLogoUrl,
        description: input.description.trim() || null,
        businessCategory: input.businessCategory,
        businessRegNumber:
          resolvedSellerType === 'BUSINESS' ? input.businessRegNumber?.trim() || null : null,
        businessAddress: input.businessAddress?.trim() || null,
        businessContactEmail: input.businessContactEmail?.trim() || ctx.email,
        businessContactPhone: input.businessContactPhone?.trim() || null,
        isStorePaused: false,
        sellerStatus: 'ACTIVATION_PENDING',
        subscriptionPlan: enumPlan,
        subscriptionStatus: 'ACTIVE',
        subscriptionStartedAt: now,
        subscriptionExpiresAt: periodEnd,
        termsAcceptedAt: now,
      })
      .returning();

    await tx
      .update(users)
      .set({ sellerRegistrationDraft: null, updatedAt: now })
      .where(eq(users.id, actorUserId));

    await tx.insert(sellerTeamMembers).values({
      sellerProfileId: seller.id,
      userId: actorUserId,
      role: 'BUSINESS_OWNER',
      permissions: SELLER_TEAM_ROLE_PERMISSIONS.BUSINESS_OWNER,
      status: 'ACTIVE',
    });

    await tx.insert(verificationRecords).values({
      userId: actorUserId,
      sellerProfileId: seller.id,
      category: 'SELLER',
      classification,
      documentType: docType,
      status: 'SUBMITTED',
      evidencePaths: cleanPaths,
      resubmissionCount: 0,
      automatedStatus: 'PENDING_AUTOMATED_AND_OFFICER_CHECK',
      slaDueAt,
      submittedAt: now,
    });

    await tx.insert(verificationRecords).values({
      userId: actorUserId,
      category: 'IDENTITY',
      classification,
      documentType: docType,
      status: 'SUBMITTED',
      evidencePaths: cleanPaths,
      resubmissionCount: 0,
      automatedStatus: 'PENDING_AUTOMATED_AND_OFFICER_CHECK',
      slaDueAt,
      submittedAt: now,
    });

    if (resolvedSellerType === 'BUSINESS') {
      await tx.insert(verificationRecords).values({
        userId: actorUserId,
        sellerProfileId: seller.id,
        category: 'BUSINESS',
        classification,
        documentType: docType,
        status: 'SUBMITTED',
        evidencePaths: cleanPaths,
        resubmissionCount: 0,
        automatedStatus: 'PENDING_AUTOMATED_AND_OFFICER_CHECK',
        slaDueAt,
        submittedAt: now,
      });
    }

    if (enumPlan !== 'STARTER') {
      const planSpec = SELLER_PLANS[input.planId];
      await tx.insert(sellerSubscriptionTransactions).values({
        sellerProfileId: seller.id,
        actorUserId,
        operation: 'PURCHASE',
        fromPlan: 'STARTER',
        toPlan: enumPlan,
        amountKobo: planSpec.monthlyPriceKobo,
        paymentProvider: 'INITIAL_SETUP',
        status: 'COMPLETED',
        notes: `Initial Seller setup on ${planSpec.name} plan`,
        billingPeriodStart: now,
        billingPeriodEnd: periodEnd,
      });
    }

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: actorUserId,
      action: 'SELLER_ONBOARDING_SUBMITTED',
      entityType: 'seller_profiles',
      entityId: seller.id,
      newValue: {
        sellerType: seller.sellerType,
        sellerClassification: classification,
        documentType: docType,
        sellerStatus: 'ACTIVATION_PENDING',
        subscriptionPlan: seller.subscriptionPlan,
        slaDueAt: slaDueAt.toISOString(),
      },
    });

    await tx.insert(notifications).values({
      userId: actorUserId,
      category: 'TRUST',
      title: 'Seller Application & Verification Received',
      body: `Your ${SELLER_CLASSIFICATION_DOC_REQUIREMENTS[classification].label} application is queued for review. Initial review target: ${VERIFICATION_SLA_TARGETS.initialReviewBusinessDays} business days.`,
      actionUrl: '/seller/setup',
      isRead: false,
    });

    return mapSellerProfileRecord(seller);
  });
}

// NS-SEL-002, NS-SEL-006 & NS-PRD8-001..005: Create Seller draft listing with canonical Product record,
// ₦5,000 minimum unit price, strict char caps, structured fields, and NO silent stock-photo fallback.
export async function createSellerDraftListing(
  actorUserId: string,
  input: {
    title: string;
    shortDescription?: string | null;
    category: string;
    subcategory?: string | null;
    brand?: string | null;
    modelNumber?: string | null;
    condition?: string | null;
    structuredSpecs?: StructuredSpecEntry[];
    priceNaira: number;
    deliveryFeeNaira: number;
    stock: number;
    lowStockThreshold?: number;
    description: string;
    imageUrls?: string[];
    videoLinks?: Array<string | { url: string; platform?: string }>;
    deliveryCoverage?: DeliveryCoverageConfig | null;
    returnPolicyTemplate?: string | null;
    returnPolicyCustomNote?: string | null;
    warrantyTemplate?: string | null;
    warrantyDuration?: string | null;
  }
): Promise<ProductListing> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertCanManageSellerDrafts(ctx);

  const title = input.title.trim();
  const shortDescription = input.shortDescription?.trim() || null;
  const description = input.description.trim();
  const category = input.category.trim();
  const subcategory = input.subcategory?.trim() || null;
  const brand = input.brand?.trim() || null;
  const modelNumber = input.modelNumber?.trim() || null;
  const condition = normalizeProductCondition(input.condition);
  const structuredSpecs = sanitizeStructuredSpecs(input.structuredSpecs);

  if (!title) {
    throw new AuthorizationError('Product Name is required.', 400, 'TITLE_REQUIRED');
  }
  if (title.length > MAX_TITLE_CHARS) {
    throw new AuthorizationError(
      `Product Name cannot exceed ${MAX_TITLE_CHARS} characters.`,
      400,
      'TITLE_TOO_LONG'
    );
  }
  if (shortDescription && shortDescription.length > MAX_SHORT_DESC_CHARS) {
    throw new AuthorizationError(
      `Short summary cannot exceed ${MAX_SHORT_DESC_CHARS} characters.`,
      400,
      'SHORT_DESC_TOO_LONG'
    );
  }
  if (!category) {
    throw new AuthorizationError('Category is required.', 400, 'CATEGORY_REQUIRED');
  }
  if (!description) {
    throw new AuthorizationError('Description is required.', 400, 'DESCRIPTION_REQUIRED');
  }
  if (description.length > MAX_FULL_DESC_CHARS) {
    throw new AuthorizationError(
      `Full description cannot exceed ${MAX_FULL_DESC_CHARS} characters.`,
      400,
      'DESCRIPTION_TOO_LONG'
    );
  }
  if (brand && brand.length > MAX_BRAND_CHARS) {
    throw new AuthorizationError(
      `Brand name cannot exceed ${MAX_BRAND_CHARS} characters.`,
      400,
      'BRAND_TOO_LONG'
    );
  }
  if (modelNumber && modelNumber.length > MAX_MODEL_CHARS) {
    throw new AuthorizationError(
      `Model number cannot exceed ${MAX_MODEL_CHARS} characters.`,
      400,
      'MODEL_TOO_LONG'
    );
  }
  if (!Number.isFinite(input.priceNaira) || input.priceNaira < MIN_UNIT_PRICE_NAIRA) {
    throw new AuthorizationError(
      `Minimum unit selling price is ₦${MIN_UNIT_PRICE_NAIRA.toLocaleString('en-NG')}.`,
      400,
      'PRICE_BELOW_MINIMUM'
    );
  }

  const sellerRows = await db
    .select()
    .from(sellerProfiles)
    .where(eq(sellerProfiles.id, ctx!.seller!.sellerProfileId))
    .limit(1);
  const seller = await reconcileSellerSubscriptionLifecycleTx(db, sellerRows[0]!);
  const ownerScoutRows = await db
    .select()
    .from(scoutProfiles)
    .where(eq(scoutProfiles.userId, seller.ownerUserId))
    .limit(1);
  const ownerScout = ownerScoutRows[0];

  const planSpec = SELLER_PLANS[planEnumToId(seller.subscriptionPlan as SubscriptionPlan)];
  const planEntitlements = getEffectivePlanEntitlements(
    seller.subscriptionPlan as SubscriptionPlan,
    normalizeSubscriptionStatus(seller.subscriptionStatus)
  );

  const rawImageInputs = Array.isArray(input.imageUrls) ? input.imageUrls : [];
  if (rawImageInputs.length > MAX_LISTING_IMAGES) {
    throw new AuthorizationError(
      `A maximum of ${MAX_LISTING_IMAGES} images can be attached to a listing.`,
      400,
      'IMAGE_LIMIT_EXCEEDED'
    );
  }
  const cleanedImages = sanitizeListingImageUrls(rawImageInputs).filter(
    (u) => !u.includes('picsum.photos')
  );

  const rawVideoEntries = (Array.isArray(input.videoLinks) ? input.videoLinks : [])
    .map((v) => (typeof v === 'string' ? v.trim() : typeof v?.url === 'string' ? v.url.trim() : ''))
    .filter(Boolean);

  if (rawVideoEntries.length > planEntitlements.maxVideosPerListing) {
    throw new AuthorizationError(
      planEntitlements.maxVideosPerListing === 0
        ? `Your ${planSpec.name} plan does not include product video links. Upgrade to Traction, Growth, or Growth Plus to attach videos.`
        : `Your ${planSpec.name} plan allows up to ${planEntitlements.maxVideosPerListing} video link(s) per listing.`,
      403,
      'VIDEO_QUOTA_EXCEEDED'
    );
  }

  const validatedVideos: ListingVideoLink[] = [];
  for (const rawUrl of rawVideoEntries) {
    const parsed = parseAndNormalizeVideoLink(rawUrl);
    if (!parsed) {
      throw new AuthorizationError(
        `Invalid video link "${rawUrl}". Only valid YouTube, TikTok, or uploaded clip URLs are permitted.`,
        400,
        'INVALID_VIDEO_URL'
      );
    }
    validatedVideos.push(parsed);
  }

  const suffix = `${Date.now().toString().slice(-5)}${Math.floor(10 + Math.random() * 89)}`;
  const id = `LST-${suffix}`;
  const productId = `PRD-${suffix}`;
  const seed = `nairascout-item-${suffix}`;
  const stockCount = Math.max(0, Math.round(input.stock || 0));
  const threshold = Math.max(
    1,
    Math.min(1000, Math.round(input.lowStockThreshold ?? DEFAULT_LOW_STOCK_THRESHOLD))
  );
  const availability = computeAvailabilityStatus({
    stock: stockCount,
    lowStockThreshold: threshold,
  });
  const sellerState = seller.sellerState || ownerScout?.locationState || 'Lagos';
  const deliveryCoverage = sanitizeDeliveryCoverage(input.deliveryCoverage, sellerState);
  const resolvedReturn = resolveReturnPolicyText(
    input.returnPolicyTemplate,
    input.returnPolicyCustomNote
  );
  const resolvedWarranty = resolveWarrantyText(input.warrantyTemplate, input.warrantyDuration);

  const specLines = [
    ...(brand ? [`Brand: ${brand}`] : []),
    ...(modelNumber ? [`Model: ${modelNumber}`] : []),
    `Condition: ${condition}`,
    ...structuredSpecs.map((s) => `${s.key}: ${s.value}`),
  ];

  const [inserted] = await db.transaction(async (tx) => {
    await tx.insert(products).values({
      id: productId,
      sellerProfileId: seller.id,
      ownerUserId: seller.ownerUserId,
      title,
      shortDescription,
      description,
      category,
      subcategory,
      brand,
      modelNumber,
      condition,
      structuredSpecs,
    });

    const [createdListing] = await tx
      .insert(productListings)
      .values({
        id,
        productId,
        title,
        shortDescription,
        description,
        category,
        subcategory,
        brand,
        modelNumber,
        condition,
        structuredSpecs,
        priceKobo: Math.round(input.priceNaira * 100),
        deliveryFeeKobo: Math.round(Math.max(0, input.deliveryFeeNaira) * 100),
        stock: stockCount,
        lowStockThreshold: threshold,
        availabilityStatus: availability,
        sellerScoutId: seller.ownerUserId,
        sellerProfileId: seller.id,
        sellerName: seller.sellerName,
        sellerCity: sellerState,
        sellerLga: seller.sellerLga ?? ownerScout?.locationLga ?? null,
        status: 'DRAFT',
        moderationStatus: 'APPROVED',
        imageSeed: seed,
        imageUrl: cleanedImages[0] ?? '',
        imageUrls: cleanedImages,
        videoLinks: validatedVideos,
        daysRemaining: planSpec.listingDurationDays,
        specifications: specLines.length > 0 ? specLines : ['10-day publication duration once published'],
        deliveryCoverage,
        returnPolicyTemplate: resolvedReturn.code,
        returnPolicy: resolvedReturn.text,
        warrantyTemplate: resolvedWarranty.code,
        warrantyDuration: resolvedWarranty.duration,
        warranty: resolvedWarranty.text,
      })
      .returning();

    await tx.insert(inventoryLedger).values({
      listingId: id,
      sellerProfileId: seller.id,
      actorUserId,
      delta: stockCount,
      previousStock: 0,
      newStock: stockCount,
      source: 'INITIAL',
      reason: 'Initial draft inventory configured',
    });

    await tx.insert(listingHistory).values({
      listingId: id,
      productId,
      sellerProfileId: seller.id,
      actorUserId,
      actorRole: 'SELLER',
      eventType: 'CREATED',
      beforeSnapshot: null,
      afterSnapshot: {
        title,
        category,
        priceKobo: Number(createdListing.priceKobo),
        stock: stockCount,
        status: 'DRAFT',
      },
      reason: 'Seller created listing draft',
    });

    return [createdListing];
  });

  invalidateSellerDashboardCache(seller.id);

  return mapListingRowToDto(inserted, {
    sellerLogoUrl: seller.logoUrl ?? null,
    hasActiveSellerBadge: normalizeSellerStatus(seller.sellerStatus) === 'ACTIVE',
    isSellerVerified:
      normalizeVerificationStatus(ctx!.seller!.sellerVerificationStatus) === 'VERIFIED',
    isStorePaused: Boolean(seller.isStorePaused),
    storePauseReason: seller.storePauseReason ?? null,
    storeReopenAt: seller.storeReopenAt?.toISOString() ?? null,
    fallbackSellerLga: seller.sellerLga ?? ownerScout?.locationLga ?? null,
  });
}

// NS-SEL-074 & NS-PRD8-017: Edit listing details, inventory, availability, and media WITHOUT
// consuming monthly publication quota. Material edits on PUBLISHED listings trigger re-moderation.
export async function updateSellerListingById(
  actorUserId: string,
  listingId: string,
  patch: {
    title?: string;
    shortDescription?: string | null;
    category?: string;
    subcategory?: string | null;
    brand?: string | null;
    modelNumber?: string | null;
    condition?: string | null;
    structuredSpecs?: StructuredSpecEntry[];
    priceNaira?: number;
    deliveryFeeNaira?: number;
    stock?: number;
    lowStockThreshold?: number;
    availabilityOverride?: 'AUTO' | 'TEMPORARILY_UNAVAILABLE' | 'DISCONTINUED';
    description?: string;
    imageUrls?: string[];
    videoLinks?: Array<string | { url: string; platform?: string }>;
    deliveryCoverage?: DeliveryCoverageConfig | null;
    returnPolicyTemplate?: string | null;
    returnPolicyCustomNote?: string | null;
    warrantyTemplate?: string | null;
    warrantyDuration?: string | null;
  }
): Promise<ProductListing> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertCanManageSellerDrafts(ctx);

  const rows = await db
    .select()
    .from(productListings)
    .where(eq(productListings.id, listingId))
    .limit(1);
  const existing = rows[0];
  if (!existing) {
    throw new AuthorizationError('Listing not found.', 404, 'LISTING_NOT_FOUND');
  }
  if (existing.sellerProfileId !== ctx!.seller!.sellerProfileId) {
    throw new AuthorizationError('You do not own this listing.', 403, 'FORBIDDEN');
  }

  const sellerRows = await db
    .select()
    .from(sellerProfiles)
    .where(eq(sellerProfiles.id, existing.sellerProfileId))
    .limit(1);
  const seller = sellerRows[0]!;
  const entitlements = getEffectivePlanEntitlements(
    seller.subscriptionPlan as SubscriptionPlan,
    normalizeSubscriptionStatus(seller.subscriptionStatus)
  );

  const nextTitle = patch.title !== undefined ? patch.title.trim() : existing.title;
  if (!nextTitle) {
    throw new AuthorizationError('Product Name is required.', 400, 'TITLE_REQUIRED');
  }
  if (nextTitle.length > MAX_TITLE_CHARS) {
    throw new AuthorizationError(
      `Product Name cannot exceed ${MAX_TITLE_CHARS} characters.`,
      400,
      'TITLE_TOO_LONG'
    );
  }
  const nextShortDesc =
    patch.shortDescription !== undefined
      ? patch.shortDescription?.trim() || null
      : existing.shortDescription ?? null;
  if (nextShortDesc && nextShortDesc.length > MAX_SHORT_DESC_CHARS) {
    throw new AuthorizationError(
      `Short summary cannot exceed ${MAX_SHORT_DESC_CHARS} characters.`,
      400,
      'SHORT_DESC_TOO_LONG'
    );
  }
  const nextDesc = patch.description !== undefined ? patch.description.trim() : existing.description;
  if (!nextDesc) {
    throw new AuthorizationError('Description is required.', 400, 'DESCRIPTION_REQUIRED');
  }
  if (nextDesc.length > MAX_FULL_DESC_CHARS) {
    throw new AuthorizationError(
      `Full description cannot exceed ${MAX_FULL_DESC_CHARS} characters.`,
      400,
      'DESCRIPTION_TOO_LONG'
    );
  }
  const nextBrand =
    patch.brand !== undefined ? patch.brand?.trim() || null : existing.brand ?? null;
  if (nextBrand && nextBrand.length > MAX_BRAND_CHARS) {
    throw new AuthorizationError(
      `Brand name cannot exceed ${MAX_BRAND_CHARS} characters.`,
      400,
      'BRAND_TOO_LONG'
    );
  }
  const nextModel =
    patch.modelNumber !== undefined
      ? patch.modelNumber?.trim() || null
      : existing.modelNumber ?? null;
  if (nextModel && nextModel.length > MAX_MODEL_CHARS) {
    throw new AuthorizationError(
      `Model number cannot exceed ${MAX_MODEL_CHARS} characters.`,
      400,
      'MODEL_TOO_LONG'
    );
  }

  let nextPriceKobo = Number(existing.priceKobo);
  if (patch.priceNaira !== undefined) {
    if (!Number.isFinite(patch.priceNaira) || patch.priceNaira < MIN_UNIT_PRICE_NAIRA) {
      throw new AuthorizationError(
        `Minimum unit selling price is ₦${MIN_UNIT_PRICE_NAIRA.toLocaleString('en-NG')}.`,
        400,
        'PRICE_BELOW_MINIMUM'
      );
    }
    nextPriceKobo = Math.round(patch.priceNaira * 100);
  }

  const existingImages = sanitizeListingImageUrls(existing.imageUrls);
  let nextImages = existingImages;
  if (patch.imageUrls !== undefined) {
    if (patch.imageUrls.length > MAX_LISTING_IMAGES) {
      throw new AuthorizationError(
        `A maximum of ${MAX_LISTING_IMAGES} images can be attached to a listing.`,
        400,
        'IMAGE_LIMIT_EXCEEDED'
      );
    }
    const cleaned = sanitizeListingImageUrls(patch.imageUrls).filter(
      (u) => !u.includes('picsum.photos')
    );
    if (existing.status === 'PUBLISHED' && cleaned.length === 0) {
      throw new AuthorizationError(
        'Published listings must retain at least 1 product image.',
        400,
        'IMAGE_REQUIRED'
      );
    }
    nextImages = cleaned;
  }

  const existingVideos = sanitizeStoredVideoLinks(existing.videoLinks);
  let nextVideos = existingVideos;
  if (patch.videoLinks !== undefined) {
    const rawVideoEntries = patch.videoLinks
      .map((v) => (typeof v === 'string' ? v.trim() : typeof v?.url === 'string' ? v.url.trim() : ''))
      .filter(Boolean);
    const parsedVideos: ListingVideoLink[] = [];
    for (const rawUrl of rawVideoEntries) {
      const parsed = parseAndNormalizeVideoLink(rawUrl);
      if (!parsed) {
        throw new AuthorizationError(
          `Invalid video link "${rawUrl}".`,
          400,
          'INVALID_VIDEO_URL'
        );
      }
      parsedVideos.push(parsed);
    }

    // NS-PRD8-022 (8.22.16): Downgraded Sellers keep existing published videos until listing expiry,
    // and can remove/reorder them, but cannot add new videos above their current plan limit.
    const existingUrlSet = new Set(existingVideos.map((v) => v.url));
    const keepingOnlyRetainedVideos =
      existing.status === 'PUBLISHED' &&
      parsedVideos.every((v) => existingUrlSet.has(v.url)) &&
      parsedVideos.length <= existingVideos.length;

    if (!keepingOnlyRetainedVideos && parsedVideos.length > entitlements.maxVideosPerListing) {
      throw new AuthorizationError(
        `Your current plan allows up to ${entitlements.maxVideosPerListing} video link(s) per listing.`,
        403,
        'VIDEO_QUOTA_EXCEEDED'
      );
    }
    nextVideos = parsedVideos;
  }

  const nextCategory = patch.category?.trim() || existing.category;
  if (
    existing.status === 'PUBLISHED' &&
    nextCategory !== existing.category &&
    entitlements.maxCategories !== 'ALL'
  ) {
    const published = await db
      .select({ category: productListings.category })
      .from(productListings)
      .where(
        and(
          eq(productListings.sellerProfileId, existing.sellerProfileId),
          eq(productListings.status, 'PUBLISHED')
        )
      );
    const distinctCats = new Set(published.map((p) => p.category));
    if (!distinctCats.has(nextCategory) && distinctCats.size >= entitlements.maxCategories) {
      throw new AuthorizationError(
        `Category limit (${entitlements.maxCategories}) reached for your current plan.`,
        403,
        'CATEGORY_LIMIT_REACHED'
      );
    }
  }

  const nextSubcategory =
    patch.subcategory !== undefined
      ? patch.subcategory?.trim() || null
      : existing.subcategory ?? null;
  const nextCondition =
    patch.condition !== undefined
      ? normalizeProductCondition(patch.condition)
      : normalizeProductCondition(existing.condition);
  const nextSpecs =
    patch.structuredSpecs !== undefined
      ? sanitizeStructuredSpecs(patch.structuredSpecs)
      : sanitizeStructuredSpecs(existing.structuredSpecs);
  const nextStock =
    typeof patch.stock === 'number' && Number.isFinite(patch.stock)
      ? Math.max(0, Math.round(patch.stock))
      : existing.stock;
  const nextThreshold =
    typeof patch.lowStockThreshold === 'number' && Number.isFinite(patch.lowStockThreshold)
      ? Math.max(1, Math.min(1000, Math.round(patch.lowStockThreshold)))
      : existing.lowStockThreshold ?? DEFAULT_LOW_STOCK_THRESHOLD;
  const nextAvailability = computeAvailabilityStatus({
    stock: nextStock,
    lowStockThreshold: nextThreshold,
    currentAvailability: existing.availabilityStatus,
    manualOverride: patch.availabilityOverride ?? null,
  });

  const nextDeliveryCoverage =
    patch.deliveryCoverage !== undefined
      ? sanitizeDeliveryCoverage(patch.deliveryCoverage, existing.sellerCity)
      : sanitizeDeliveryCoverage(existing.deliveryCoverage, existing.sellerCity);

  const nextReturn =
    patch.returnPolicyTemplate !== undefined || patch.returnPolicyCustomNote !== undefined
      ? resolveReturnPolicyText(
          patch.returnPolicyTemplate ?? existing.returnPolicyTemplate,
          patch.returnPolicyCustomNote
        )
      : {
          code: existing.returnPolicyTemplate || 'STANDARD_7_DAY',
          text: existing.returnPolicy,
        };

  const nextWarranty =
    patch.warrantyTemplate !== undefined || patch.warrantyDuration !== undefined
      ? resolveWarrantyText(
          patch.warrantyTemplate ?? existing.warrantyTemplate,
          patch.warrantyDuration !== undefined ? patch.warrantyDuration : existing.warrantyDuration
        )
      : {
          code: existing.warrantyTemplate || 'SELLER_WARRANTY',
          duration: existing.warrantyDuration ?? null,
          text: existing.warranty,
        };

  const specLines = [
    ...(nextBrand ? [`Brand: ${nextBrand}`] : []),
    ...(nextModel ? [`Model: ${nextModel}`] : []),
    `Condition: ${nextCondition}`,
    ...nextSpecs.map((s) => `${s.key}: ${s.value}`),
  ];

  // NS-PRD8-016 & NS-PRD8-017: Automated content screen + material edit detection on PUBLISHED listings
  const screening = runAutomatedListingScreening({
    title: nextTitle,
    shortDescription: nextShortDesc,
    description: nextDesc,
    brand: nextBrand,
    structuredSpecs: nextSpecs,
  });

  const materialCheck =
    existing.status === 'PUBLISHED'
      ? detectMaterialListingEdit(
          {
            title: existing.title,
            category: existing.category,
            condition: normalizeProductCondition(existing.condition),
            brand: existing.brand ?? null,
            modelNumber: existing.modelNumber ?? null,
            shortDescription: existing.shortDescription ?? null,
            description: existing.description,
            imageUrls: existingImages,
            videoLinks: existingVideos,
            returnPolicyTemplate: existing.returnPolicyTemplate || 'STANDARD_7_DAY',
            warrantyTemplate: existing.warrantyTemplate || 'SELLER_WARRANTY',
            structuredSpecs: sanitizeStructuredSpecs(existing.structuredSpecs),
          },
          {
            title: nextTitle,
            category: nextCategory,
            condition: nextCondition,
            brand: nextBrand,
            modelNumber: nextModel,
            shortDescription: nextShortDesc,
            description: nextDesc,
            imageUrls: nextImages,
            videoLinks: nextVideos,
            returnPolicyTemplate: nextReturn.code,
            warrantyTemplate: nextWarranty.code,
            structuredSpecs: nextSpecs,
          }
        )
      : { isMaterial: false, reasons: [] };

  let nextModerationStatus = (existing.moderationStatus || 'APPROVED') as ListingModerationStatus;
  let nextModerationNotes = existing.moderationNotes ?? null;

  if (!screening.passed) {
    nextModerationStatus = 'PENDING_REVIEW';
    nextModerationNotes = `Automated moderation flag: ${screening.flags.join('; ')}`;
  } else if (existing.moderationStatus === 'CHANGES_REQUIRED') {
    nextModerationStatus = 'PENDING_REVIEW';
    nextModerationNotes = 'Seller submitted requested edits for moderation review.';
  } else if (materialCheck.isMaterial) {
    nextModerationStatus = 'PENDING_REVIEW';
    nextModerationNotes = `Material edit pending moderation review: ${materialCheck.reasons.join(', ')}`;
  }

  const now = new Date();
  const [updated] = await db.transaction(async (tx) => {
    const [saved] = await tx
      .update(productListings)
      .set({
        title: nextTitle,
        shortDescription: nextShortDesc,
        category: nextCategory,
        subcategory: nextSubcategory,
        brand: nextBrand,
        modelNumber: nextModel,
        condition: nextCondition,
        structuredSpecs: nextSpecs,
        specifications: specLines.length > 0 ? specLines : existing.specifications,
        description: nextDesc,
        priceKobo: nextPriceKobo,
        deliveryFeeKobo:
          typeof patch.deliveryFeeNaira === 'number' && Number.isFinite(patch.deliveryFeeNaira)
            ? Math.round(Math.max(0, patch.deliveryFeeNaira) * 100)
            : existing.deliveryFeeKobo,
        stock: nextStock,
        lowStockThreshold: nextThreshold,
        availabilityStatus: nextAvailability,
        imageUrl: nextImages[0] ?? '',
        imageUrls: nextImages,
        videoLinks: nextVideos,
        deliveryCoverage: nextDeliveryCoverage,
        returnPolicyTemplate: nextReturn.code,
        returnPolicy: nextReturn.text,
        warrantyTemplate: nextWarranty.code,
        warrantyDuration: nextWarranty.duration,
        warranty: nextWarranty.text,
        moderationStatus: nextModerationStatus,
        moderationNotes: nextModerationNotes,
        updatedAt: now,
      })
      .where(eq(productListings.id, existing.id))
      .returning();

    await tx
      .update(products)
      .set({
        title: nextTitle,
        shortDescription: nextShortDesc,
        description: nextDesc,
        category: nextCategory,
        subcategory: nextSubcategory,
        brand: nextBrand,
        modelNumber: nextModel,
        condition: nextCondition,
        structuredSpecs: nextSpecs,
        updatedAt: now,
      })
      .where(eq(products.id, existing.productId));

    if (nextStock !== existing.stock) {
      await tx.insert(inventoryLedger).values({
        listingId: existing.id,
        sellerProfileId: existing.sellerProfileId,
        actorUserId,
        delta: nextStock - existing.stock,
        previousStock: existing.stock,
        newStock: nextStock,
        source: 'SELLER_EDIT',
        reason: 'Seller updated listing inventory count',
      });
    }

    const eventType =
      patch.availabilityOverride && nextAvailability !== existing.availabilityStatus
        ? 'AVAILABILITY_CHANGED'
        : nextStock !== existing.stock && nextTitle === existing.title && nextDesc === existing.description
          ? 'STOCK_ADJUSTED'
          : 'EDITED';

    await tx.insert(listingHistory).values({
      listingId: existing.id,
      productId: existing.productId,
      sellerProfileId: existing.sellerProfileId,
      actorUserId,
      actorRole: 'SELLER',
      eventType,
      beforeSnapshot: {
        title: existing.title,
        category: existing.category,
        priceKobo: Number(existing.priceKobo),
        stock: existing.stock,
        availabilityStatus: existing.availabilityStatus,
        moderationStatus: existing.moderationStatus,
      },
      afterSnapshot: {
        title: saved.title,
        category: saved.category,
        priceKobo: Number(saved.priceKobo),
        stock: saved.stock,
        availabilityStatus: saved.availabilityStatus,
        moderationStatus: saved.moderationStatus,
      },
      reason:
        materialCheck.isMaterial
          ? `Material edit (${materialCheck.reasons.join(', ')})`
          : !screening.passed
            ? `Flagged edit (${screening.flags.join('; ')})`
            : 'Seller updated listing details',
    });

    return [saved];
  });

  invalidateSellerDashboardCache(existing.sellerProfileId);

  return mapListingRowToDto(updated, {
    sellerLogoUrl: seller.logoUrl ?? null,
    hasActiveSellerBadge: normalizeSellerStatus(seller.sellerStatus) === 'ACTIVE',
    isSellerVerified:
      normalizeVerificationStatus(ctx!.seller!.sellerVerificationStatus) === 'VERIFIED',
    isStorePaused: Boolean(seller.isStorePaused),
    storePauseReason: seller.storePauseReason ?? null,
    storeReopenAt: seller.storeReopenAt?.toISOString() ?? null,
    fallbackSellerLga: seller.sellerLga ?? null,
  });
}

// NS-SEL-003, NS-SEL-071, NS-VER-002 & NS-PRD8-003/013/016: Publish/Republish/Reactivate Seller listing
export async function publishSellerListingById(
  actorUserId: string,
  listingId: string
): Promise<ProductListing> {
  const db = requireDb();
  await ensureTablesReady(db);

  const initialCtx = await loadDbAuthContext(actorUserId);
  const sellerProfileId = initialCtx?.seller?.sellerProfileId;

  const listingRows = await db
    .select()
    .from(productListings)
    .where(eq(productListings.id, listingId))
    .limit(1);
  const listing = listingRows[0];
  if (!listing) {
    throw new AuthorizationError('Listing not found.', 404, 'LISTING_NOT_FOUND');
  }
  if (sellerProfileId && listing.sellerProfileId !== sellerProfileId) {
    throw new AuthorizationError('You do not own this listing.', 403, 'FORBIDDEN');
  }

  return db.transaction(async (tx) => {
    const [sellerRow] = await tx
      .select()
      .from(sellerProfiles)
      .where(eq(sellerProfiles.id, listing.sellerProfileId))
      .limit(1);
    const activeSellerRow = sellerRow
      ? await reconcileSellerSubscriptionLifecycleTx(tx, sellerRow)
      : null;
    const rawCtx = await loadDbAuthContext(actorUserId);
    const ctx =
      rawCtx && rawCtx.seller && activeSellerRow
        ? {
            ...rawCtx,
            seller: {
              ...rawCtx.seller,
              sellerStatus: normalizeSellerStatus(activeSellerRow.sellerStatus),
              subscriptionPlan: activeSellerRow.subscriptionPlan as SubscriptionPlan,
              subscriptionStatus: normalizeSubscriptionStatus(activeSellerRow.subscriptionStatus),
            },
          }
        : rawCtx;

    const sellerListings = await tx
      .select()
      .from(productListings)
      .where(eq(productListings.sellerProfileId, listing.sellerProfileId));

    const lagosMonth = getLagosBillingMonth();
    const cycleWindow = getSellerPublicationCycleWindow({
      subscriptionPlan: (activeSellerRow?.subscriptionPlan as SubscriptionPlan) ?? 'STARTER',
      subscriptionStartedAt: activeSellerRow?.subscriptionStartedAt ?? null,
      subscriptionExpiresAt: activeSellerRow?.subscriptionExpiresAt ?? null,
      createdAt: activeSellerRow?.createdAt ?? null,
    });
    const pubEvents = await tx
      .select({ id: listingPublicationEvents.id })
      .from(listingPublicationEvents)
      .where(
        and(
          eq(listingPublicationEvents.sellerProfileId, listing.sellerProfileId),
          gte(listingPublicationEvents.createdAt, cycleWindow.cycleStart),
          lt(listingPublicationEvents.createdAt, cycleWindow.cycleEnd)
        )
      );
    const legacyCount = sellerListings.filter(
      (l) =>
        l.publishedAt &&
        l.publishedAt >= cycleWindow.cycleStart &&
        l.publishedAt < cycleWindow.cycleEnd
    ).length;
    const pubsUsed = Math.max(pubEvents.length, legacyCount);

    const activePublished = sellerListings.filter((p) => p.status === 'PUBLISHED');
    const distinctCats = new Set(activePublished.map((p) => p.category));

    if (listing.status === 'PUBLISHED') {
      return mapListingRowToDto(listing, {
        sellerLogoUrl: activeSellerRow?.logoUrl ?? null,
        hasActiveSellerBadge: true,
        isSellerVerified: true,
        isStorePaused: Boolean(activeSellerRow?.isStorePaused),
        storePauseReason: activeSellerRow?.storePauseReason ?? null,
        storeReopenAt: activeSellerRow?.storeReopenAt?.toISOString() ?? null,
        fallbackSellerLga: activeSellerRow?.sellerLga ?? null,
      });
    }

    // NS-PRD8-003: Require at least 1 real uploaded product image before publishing
    const rawCandidateImages =
      Array.isArray(listing.imageUrls) && listing.imageUrls.length > 0
        ? listing.imageUrls
        : listing.imageUrl
          ? [listing.imageUrl]
          : [];
    const realImages = sanitizeListingImageUrls(rawCandidateImages).filter(
      (u) => !u.includes('picsum.photos')
    );
    if (realImages.length === 0) {
      throw new AuthorizationError(
        'Upload at least 1 product image (min 600×600px, JPG/PNG/WebP) before publishing.',
        400,
        'IMAGE_REQUIRED'
      );
    }

    if (Number(listing.priceKobo) < MIN_UNIT_PRICE_KOBO) {
      throw new AuthorizationError(
        `Unit selling price must be at least ₦${MIN_UNIT_PRICE_NAIRA.toLocaleString('en-NG')} before publishing.`,
        400,
        'PRICE_BELOW_MINIMUM'
      );
    }

    if (listing.stock < 1) {
      throw new AuthorizationError(
        'At least 1 unit of stock is required to publish a listing.',
        400,
        'STOCK_REQUIRED'
      );
    }

    if (listing.moderationStatus === 'REJECTED') {
      throw new AuthorizationError(
        listing.moderationNotes || 'This listing was rejected by moderation and cannot be published.',
        403,
        'LISTING_REJECTED'
      );
    }

    // Validate category exists/active & required category specification schema
    const catRows = await tx
      .select()
      .from(listingCategories)
      .where(eq(listingCategories.name, listing.category))
      .limit(1);
    const catMeta = catRows[0];
    if (catMeta && !catMeta.isActive) {
      throw new AuthorizationError(
        `Category "${listing.category}" has been deactivated. Select an active category before publishing.`,
        400,
        'CATEGORY_INACTIVE'
      );
    }
    const specSchema = (catMeta?.specSchema as CategorySpecSchema | undefined) ?? {
      fields: [],
      requiredDisclosures: [],
    };
    const specsByKey = new Map(
      sanitizeStructuredSpecs(listing.structuredSpecs).map((s) => [s.key.toLowerCase(), s.value])
    );
    for (const reqField of specSchema.fields ?? []) {
      if (reqField.required && !specsByKey.get(reqField.key.toLowerCase())) {
        throw new AuthorizationError(
          `Category "${listing.category}" requires specification "${reqField.label}".`,
          400,
          'REQUIRED_SPEC_MISSING'
        );
      }
    }

    assertCanPublishListing(ctx, {
      currentActiveListings: activePublished.length,
      publicationsThisMonth: pubsUsed,
      distinctCategoriesUsed: distinctCats.size,
      isNewCategory: !distinctCats.has(listing.category),
    });

    // NS-PRD8-022 (8.22.16): Republishing after a downgrade must satisfy current plan's video limit
    const currentEntitlements = getEffectivePlanEntitlements(
      ctx!.seller!.subscriptionPlan,
      ctx!.seller!.subscriptionStatus
    );
    const attachedVideos = sanitizeStoredVideoLinks(listing.videoLinks);
    if (attachedVideos.length > currentEntitlements.maxVideosPerListing) {
      throw new AuthorizationError(
        `Your current plan allows up to ${currentEntitlements.maxVideosPerListing} video(s) per listing. Remove excess videos before republishing.`,
        403,
        'VIDEO_QUOTA_EXCEEDED'
      );
    }

    // Automated moderation screening prior to publish
    const screening = runAutomatedListingScreening({
      title: listing.title,
      shortDescription: listing.shortDescription,
      description: listing.description,
      brand: listing.brand,
      structuredSpecs: sanitizeStructuredSpecs(listing.structuredSpecs),
    });

    if (!screening.passed || listing.moderationStatus === 'CHANGES_REQUIRED') {
      const reviewNote = !screening.passed
        ? `Automated moderation review required: ${screening.flags.join('; ')}`
        : 'Listing submitted for moderation review before publication.';
      const [queued] = await tx
        .update(productListings)
        .set({
          moderationStatus: 'PENDING_REVIEW',
          moderationNotes: reviewNote,
          updatedAt: new Date(),
        })
        .where(eq(productListings.id, listing.id))
        .returning();

      await tx.insert(listingHistory).values({
        listingId: listing.id,
        productId: listing.productId,
        sellerProfileId: listing.sellerProfileId,
        actorUserId,
        actorRole: 'SELLER',
        eventType: 'MODERATED',
        beforeSnapshot: { moderationStatus: listing.moderationStatus },
        afterSnapshot: { moderationStatus: 'PENDING_REVIEW' },
        reason: reviewNote,
      });

      await tx.insert(notifications).values({
        userId: listing.sellerScoutId,
        category: 'SELLER',
        title: 'Listing Submitted for Moderation Review',
        body: `"${listing.title}" was queued for Trust & Safety review (${reviewNote}). No monthly publication allowance was consumed.`,
        actionUrl: '/seller/listings',
        isRead: false,
      });

      invalidateSellerDashboardCache(listing.sellerProfileId);
      return mapListingRowToDto(queued, {
        sellerLogoUrl: sellerRow?.logoUrl ?? null,
        hasActiveSellerBadge: true,
        isSellerVerified: true,
        isStorePaused: Boolean(sellerRow?.isStorePaused),
        storePauseReason: sellerRow?.storePauseReason ?? null,
        storeReopenAt: sellerRow?.storeReopenAt?.toISOString() ?? null,
        fallbackSellerLga: sellerRow?.sellerLga ?? null,
      });
    }

    const now = new Date();
    const isRepublish = Boolean(listing.publishedAt);
    const planAtPublish = ctx!.seller!.subscriptionPlan;
    const planDuration = SELLER_PLANS[planEnumToId(planAtPublish)].listingDurationDays;
    const expiresAt = computeListingExpiryDate(now, planDuration);
    const nextAvailability = computeAvailabilityStatus({
      stock: listing.stock,
      lowStockThreshold: listing.lowStockThreshold ?? DEFAULT_LOW_STOCK_THRESHOLD,
      currentAvailability: listing.availabilityStatus,
    });

    const [updated] = await tx
      .update(productListings)
      .set({
        status: 'PUBLISHED',
        moderationStatus: 'APPROVED',
        publishedAt: now,
        expiresAt,
        expiryReminderSentAt: null,
        expiryNotifiedAt: null,
        daysRemaining: planDuration,
        availabilityStatus: nextAvailability,
        updatedAt: now,
      })
      .where(eq(productListings.id, listing.id))
      .returning();

    await tx.insert(listingPublicationEvents).values({
      sellerProfileId: listing.sellerProfileId,
      listingId: listing.id,
      actorUserId,
      billingMonth: lagosMonth,
      eventType: isRepublish ? 'REPUBLISH' : 'FIRST_PUBLISH',
      planAtPublish,
      expiresAt,
    });

    await tx.insert(listingHistory).values({
      listingId: listing.id,
      productId: listing.productId,
      sellerProfileId: listing.sellerProfileId,
      actorUserId,
      actorRole: 'SELLER',
      eventType: isRepublish ? 'REPUBLISHED' : 'PUBLISHED',
      beforeSnapshot: { status: listing.status },
      afterSnapshot: {
        status: 'PUBLISHED',
        expiresAt: expiresAt.toISOString(),
        planAtPublish,
      },
      reason: isRepublish ? 'Seller republished listing' : 'Seller published listing',
    });

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: listing.sellerScoutId,
      action: isRepublish ? 'LISTING_REPUBLISHED' : 'LISTING_PUBLISHED',
      entityType: 'product_listings',
      entityId: null,
      previousValue: { status: listing.status },
      newValue: {
        listingId: listing.id,
        status: 'PUBLISHED',
        billingMonth: lagosMonth,
        planAtPublish,
        expiresAt: expiresAt.toISOString(),
      },
    });

    invalidateSellerDashboardCache(updated.sellerProfileId);

    return mapListingRowToDto(updated, {
      sellerLogoUrl: sellerRow?.logoUrl ?? null,
      hasActiveSellerBadge: true,
      isSellerVerified: true,
      isStorePaused: Boolean(sellerRow?.isStorePaused),
      storePauseReason: sellerRow?.storePauseReason ?? null,
      storeReopenAt: sellerRow?.storeReopenAt?.toISOString() ?? null,
      fallbackSellerLga: sellerRow?.sellerLga ?? null,
    });
  });
}

// NS-SEL-073: Early Seller withdrawal of a published listing (never refunds monthly publication allowance)
export async function withdrawSellerListingById(
  actorUserId: string,
  listingId: string
): Promise<ProductListing> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertCanManageSellerDrafts(ctx);

  const rows = await db
    .select()
    .from(productListings)
    .where(eq(productListings.id, listingId))
    .limit(1);
  const existing = rows[0];
  if (!existing) {
    throw new AuthorizationError('Listing not found.', 404, 'LISTING_NOT_FOUND');
  }
  if (existing.sellerProfileId !== ctx!.seller!.sellerProfileId) {
    throw new AuthorizationError('You do not own this listing.', 403, 'FORBIDDEN');
  }
  if (existing.status !== 'PUBLISHED') {
    throw new AuthorizationError(
      'Only currently published listings can be withdrawn early.',
      409,
      'LISTING_NOT_PUBLISHED'
    );
  }

  const now = new Date();
  const [updated] = await db.transaction(async (tx) => {
    const [saved] = await tx
      .update(productListings)
      .set({ status: 'WITHDRAWN', daysRemaining: 0, withdrawnAt: now, updatedAt: now })
      .where(eq(productListings.id, existing.id))
      .returning();

    await tx.insert(listingHistory).values({
      listingId: existing.id,
      productId: existing.productId,
      sellerProfileId: existing.sellerProfileId,
      actorUserId,
      actorRole: 'SELLER',
      eventType: 'WITHDRAWN',
      beforeSnapshot: { status: 'PUBLISHED' },
      afterSnapshot: { status: 'WITHDRAWN' },
      reason: 'Seller withdrew listing before 10-day expiration',
    });

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: existing.sellerScoutId,
      action: 'LISTING_WITHDRAWN',
      entityType: 'product_listings',
      entityId: null,
      previousValue: { status: 'PUBLISHED' },
      newValue: { listingId: existing.id, status: 'WITHDRAWN', publicationSlotRestored: false },
    });

    return [saved];
  });

  const [sellerRow] = await db
    .select({
      logoUrl: sellerProfiles.logoUrl,
      sellerStatus: sellerProfiles.sellerStatus,
      sellerLga: sellerProfiles.sellerLga,
      isStorePaused: sellerProfiles.isStorePaused,
      storePauseReason: sellerProfiles.storePauseReason,
      storeReopenAt: sellerProfiles.storeReopenAt,
    })
    .from(sellerProfiles)
    .where(eq(sellerProfiles.id, existing.sellerProfileId))
    .limit(1);

  invalidateSellerDashboardCache(existing.sellerProfileId);

  return mapListingRowToDto(updated, {
    sellerLogoUrl: sellerRow?.logoUrl ?? null,
    hasActiveSellerBadge: normalizeSellerStatus(sellerRow?.sellerStatus) === 'ACTIVE',
    isSellerVerified:
      normalizeVerificationStatus(ctx!.seller!.sellerVerificationStatus) === 'VERIFIED',
    isStorePaused: Boolean(sellerRow?.isStorePaused),
    storePauseReason: sellerRow?.storePauseReason ?? null,
    storeReopenAt: sellerRow?.storeReopenAt?.toISOString() ?? null,
    fallbackSellerLga: sellerRow?.sellerLga ?? null,
  });
}

// NS-PRD8-012 (8.12.4): Safe Delete Draft option exclusively for DRAFT listings with zero orders or referrals
export async function deleteSellerDraftListingById(
  actorUserId: string,
  listingId: string
): Promise<{ deletedId: string }> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertCanManageSellerDrafts(ctx);

  const rows = await db
    .select()
    .from(productListings)
    .where(eq(productListings.id, listingId))
    .limit(1);
  const existing = rows[0];
  if (!existing) {
    throw new AuthorizationError('Listing not found.', 404, 'LISTING_NOT_FOUND');
  }
  if (existing.sellerProfileId !== ctx!.seller!.sellerProfileId) {
    throw new AuthorizationError('You do not own this listing.', 403, 'FORBIDDEN');
  }
  if (existing.status !== 'DRAFT') {
    throw new AuthorizationError(
      'Only DRAFT listings can be deleted. Published or historical listings are permanently retained.',
      409,
      'ONLY_DRAFTS_DELETABLE'
    );
  }

  return db.transaction(async (tx) => {
    const [orderRef] = await tx
      .select({ id: marketplaceOrders.id })
      .from(marketplaceOrders)
      .where(eq(marketplaceOrders.productListingId, existing.id))
      .limit(1);
    if (orderRef) {
      throw new AuthorizationError(
        'This draft has linked orders and cannot be deleted.',
        409,
        'LISTING_HAS_ORDERS'
      );
    }

    const [referralRef] = await tx
      .select({ id: productReferralEvents.id })
      .from(productReferralEvents)
      .where(eq(productReferralEvents.productListingId, existing.id))
      .limit(1);
    if (referralRef) {
      throw new AuthorizationError(
        'This draft has referral events and cannot be deleted.',
        409,
        'LISTING_HAS_REFERRALS'
      );
    }

    await tx.delete(productListings).where(eq(productListings.id, existing.id));

    const [otherRefs] = await tx
      .select({ id: productListings.id })
      .from(productListings)
      .where(eq(productListings.productId, existing.productId))
      .limit(1);
    if (!otherRefs) {
      await tx.delete(products).where(eq(products.id, existing.productId));
    }

    await tx.insert(listingHistory).values({
      listingId: existing.id,
      productId: existing.productId,
      sellerProfileId: existing.sellerProfileId,
      actorUserId,
      actorRole: 'SELLER',
      eventType: 'DRAFT_DELETED',
      beforeSnapshot: {
        title: existing.title,
        category: existing.category,
        priceKobo: Number(existing.priceKobo),
        stock: existing.stock,
        status: existing.status,
      },
      afterSnapshot: null,
      reason: 'Seller deleted unused DRAFT listing',
    });

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: existing.sellerScoutId,
      action: 'LISTING_DRAFT_DELETED',
      entityType: 'product_listings',
      entityId: null,
      previousValue: { listingId: existing.id, title: existing.title, status: 'DRAFT' },
      newValue: null,
      reason: 'Unused Seller draft deleted',
    });

    invalidateSellerDashboardCache(existing.sellerProfileId);
    return { deletedId: existing.id };
  });
}

// NS-PRD8-018: Read append-only Listing History & Inventory Ledger for Seller owner or Platform Admin
export async function getSellerListingHistory(
  actorUserId: string,
  listingId: string
): Promise<{
  history: ListingHistoryEntryDTO[];
  inventory: InventoryLedgerEntryDTO[];
}> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  if (!ctx) {
    throw new AuthorizationError('Authentication required.', 401, 'UNAUTHENTICATED');
  }

  const [listing] = await db
    .select()
    .from(productListings)
    .where(eq(productListings.id, listingId))
    .limit(1);

  const isAdmin = Boolean(ctx.adminRole && ALL_PLATFORM_ADMIN_ROLES.includes(ctx.adminRole));
  const isOwner = Boolean(
    ctx.seller && listing && listing.sellerProfileId === ctx.seller.sellerProfileId
  );

  if (!isAdmin && !isOwner) {
    const [histOwner] = await db
      .select({ sellerProfileId: listingHistory.sellerProfileId })
      .from(listingHistory)
      .where(eq(listingHistory.listingId, listingId))
      .limit(1);
    if (!histOwner || histOwner.sellerProfileId !== ctx.seller?.sellerProfileId) {
      throw new AuthorizationError('Forbidden to inspect this listing history.', 403, 'FORBIDDEN');
    }
  }

  const [histRows, invRows, allScouts] = await Promise.all([
    db
      .select()
      .from(listingHistory)
      .where(eq(listingHistory.listingId, listingId))
      .orderBy(desc(listingHistory.createdAt))
      .limit(100),
    db
      .select()
      .from(inventoryLedger)
      .where(eq(inventoryLedger.listingId, listingId))
      .orderBy(desc(inventoryLedger.createdAt))
      .limit(100),
    db.select({ userId: scoutProfiles.userId, username: scoutProfiles.username }).from(scoutProfiles),
  ]);

  const handleMap = new Map(allScouts.map((s) => [s.userId, s.username]));

  return {
    history: histRows.map((h) => ({
      id: h.id,
      listingId: h.listingId,
      productId: h.productId,
      actorUserId: h.actorUserId ?? null,
      actorHandle: h.actorUserId ? handleMap.get(h.actorUserId) || 'user' : 'system',
      actorRole: h.actorRole,
      eventType: h.eventType,
      beforeSnapshot: h.beforeSnapshot ?? null,
      afterSnapshot: h.afterSnapshot ?? null,
      reason: h.reason ?? null,
      createdAt: h.createdAt.toISOString(),
    })),
    inventory: invRows.map((inv) => ({
      id: inv.id,
      listingId: inv.listingId,
      actorHandle: inv.actorUserId ? handleMap.get(inv.actorUserId) || 'user' : 'system',
      delta: inv.delta,
      previousStock: inv.previousStock,
      newStock: inv.newStock,
      source: inv.source,
      orderId: inv.orderId ?? null,
      reason: inv.reason ?? null,
      createdAt: inv.createdAt.toISOString(),
    })),
  };
}

// NS-SEL-090..125: Prorated Upgrades, Renewals, Grace Period Recovery, Scheduled Downgrades & Cancellations
export async function manageSellerSubscriptionForActor(
  actorUserId: string,
  input: {
    operation: 'purchase' | 'renew' | 'upgrade' | 'schedule_downgrade' | 'cancel' | 'reactivate';
    planId?: SellerPlanId;
    retainedListingIds?: string[];
    paymentReference?: string;
    idempotencyKey?: string;
  }
): Promise<{
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  chargedKobo: number;
  creditAppliedKobo: number;
}> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);
  if (!ctx.seller) {
    throw new AuthorizationError('Activate Seller capabilities first.', 403, 'NOT_A_SELLER');
  }
  if (!ctx.seller.permissions.canManageBilling && ctx.seller.role !== 'BUSINESS_OWNER') {
    throw new AuthorizationError('Billing permission required.', 403, 'FORBIDDEN');
  }

  const subResult = await db.transaction(
    async (
      tx
    ): Promise<{
      plan: SubscriptionPlan;
      status: SubscriptionStatus;
      chargedKobo: number;
      creditAppliedKobo: number;
    }> => {
    const rows = await tx
      .select()
      .from(sellerProfiles)
      .where(eq(sellerProfiles.id, ctx.seller!.sellerProfileId))
      .limit(1);
    const seller = await reconcileSellerSubscriptionLifecycleTx(tx, rows[0]!);
    const currentPlan = seller.subscriptionPlan as SubscriptionPlan;
    const currentStatus = normalizeSubscriptionStatus(seller.subscriptionStatus);
    const now = new Date();

    if (input.idempotencyKey?.trim()) {
      const existingTx = await tx
        .select()
        .from(sellerSubscriptionTransactions)
        .where(
          and(
            eq(sellerSubscriptionTransactions.sellerProfileId, seller.id),
            eq(sellerSubscriptionTransactions.idempotencyKey, input.idempotencyKey.trim())
          )
        )
        .limit(1);
      if (existingTx[0]) {
        return {
          plan: currentPlan,
          status: currentStatus,
          chargedKobo: Number(existingTx[0].amountKobo),
          creditAppliedKobo: Number(existingTx[0].proratedCreditKobo),
        };
      }
    }

    const paymentRef =
      input.paymentReference?.trim() ||
      `SUB-${seller.id.slice(0, 6).toUpperCase()}-${Date.now().toString().slice(-6)}`;

    if (input.operation === 'cancel') {
      if (currentPlan === 'STARTER') {
        throw new AuthorizationError('Starter is already free and does not require cancellation.', 400, 'STARTER_NO_CANCEL');
      }
      if (currentStatus === 'CANCELLATION_SCHEDULED') {
        return { plan: currentPlan, status: 'CANCELLATION_SCHEDULED', chargedKobo: 0, creditAppliedKobo: 0 };
      }
      transitions.subscription(currentStatus, 'CANCELLATION_SCHEDULED');
      await tx
        .update(sellerProfiles)
        .set({
          subscriptionStatus: 'CANCELLATION_SCHEDULED',
          cancelAtPeriodEnd: true,
          updatedAt: now,
        })
        .where(eq(sellerProfiles.id, seller.id));
      await tx.insert(sellerSubscriptionTransactions).values({
        sellerProfileId: seller.id,
        actorUserId,
        operation: 'CANCEL',
        fromPlan: currentPlan,
        toPlan: currentPlan,
        amountKobo: 0,
        idempotencyKey: input.idempotencyKey?.trim() || null,
        status: 'COMPLETED',
        notes: 'Renewal cancelled; entitlements remain active until billing period end.',
        billingPeriodEnd: seller.subscriptionExpiresAt,
      });
      await tx.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: seller.ownerUserId,
        action: 'SELLER_SUBSCRIPTION_CANCEL_SCHEDULED',
        entityType: 'seller_profiles',
        entityId: seller.id,
        previousValue: { subscriptionPlan: currentPlan, subscriptionStatus: currentStatus },
        newValue: { subscriptionStatus: 'CANCELLATION_SCHEDULED', cancelAtPeriodEnd: true },
      });
      return { plan: currentPlan, status: 'CANCELLATION_SCHEDULED', chargedKobo: 0, creditAppliedKobo: 0 };
    }

    if (input.operation === 'reactivate') {
      if (currentStatus !== 'CANCELLATION_SCHEDULED' && !seller.scheduledDowngradePlan) {
        throw new AuthorizationError('No pending cancellation or scheduled downgrade to reverse.', 409, 'NOTHING_TO_REACTIVATE');
      }
      if (currentStatus !== 'ACTIVE') {
        transitions.subscription(currentStatus, 'ACTIVE');
      }
      await tx
        .update(sellerProfiles)
        .set({
          subscriptionStatus: 'ACTIVE',
          cancelAtPeriodEnd: false,
          scheduledDowngradePlan: null,
          scheduledDowngradeRetainedIds: [],
          updatedAt: now,
        })
        .where(eq(sellerProfiles.id, seller.id));
      await tx.insert(sellerSubscriptionTransactions).values({
        sellerProfileId: seller.id,
        actorUserId,
        operation: 'REACTIVATE',
        fromPlan: currentPlan,
        toPlan: currentPlan,
        amountKobo: 0,
        idempotencyKey: input.idempotencyKey?.trim() || null,
        status: 'COMPLETED',
        notes: 'Seller reversed scheduled cancellation/downgrade.',
        billingPeriodEnd: seller.subscriptionExpiresAt,
      });
      return { plan: currentPlan, status: 'ACTIVE', chargedKobo: 0, creditAppliedKobo: 0 };
    }

    if (input.operation === 'schedule_downgrade') {
      if (!input.planId) {
        throw new AuthorizationError('Target plan is required for downgrade scheduling.', 400, 'PLAN_REQUIRED');
      }
      const targetPlan = planIdToEnum(input.planId);
      if (PLAN_TIER_ORDER[targetPlan] >= PLAN_TIER_ORDER[currentPlan]) {
        throw new AuthorizationError(
          'Scheduled downgrade target must be a lower tier than your current plan.',
          400,
          'INVALID_DOWNGRADE_TARGET'
        );
      }
      const targetSpec = SELLER_PLANS[input.planId];
      const requestedRetained = Array.isArray(input.retainedListingIds)
        ? Array.from(new Set(input.retainedListingIds.map(String)))
        : [];
      if (requestedRetained.length > targetSpec.maxActiveListings) {
        throw new AuthorizationError(
          `You can retain at most ${targetSpec.maxActiveListings} active listing(s) on the ${targetSpec.name} plan.`,
          400,
          'RETAINED_LISTINGS_EXCEED_CAP'
        );
      }

      await tx
        .update(sellerProfiles)
        .set({
          scheduledDowngradePlan: targetPlan,
          scheduledDowngradeRetainedIds: requestedRetained,
          cancelAtPeriodEnd: targetPlan === 'STARTER',
          updatedAt: now,
        })
        .where(eq(sellerProfiles.id, seller.id));

      await tx.insert(sellerSubscriptionTransactions).values({
        sellerProfileId: seller.id,
        actorUserId,
        operation: 'SCHEDULE_DOWNGRADE',
        fromPlan: currentPlan,
        toPlan: targetPlan,
        amountKobo: 0,
        idempotencyKey: input.idempotencyKey?.trim() || null,
        status: 'COMPLETED',
        notes: `Downgrade to ${targetSpec.name} scheduled for period end (${seller.subscriptionExpiresAt?.toISOString().slice(0, 10) ?? 'next cycle'}).`,
        billingPeriodEnd: seller.subscriptionExpiresAt,
      });
      await tx.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: seller.ownerUserId,
        action: 'SELLER_SUBSCRIPTION_DOWNGRADE_SCHEDULED',
        entityType: 'seller_profiles',
        entityId: seller.id,
        previousValue: { subscriptionPlan: currentPlan },
        newValue: {
          scheduledDowngradePlan: targetPlan,
          retainedListingIds: requestedRetained,
        },
      });
      return { plan: currentPlan, status: currentStatus, chargedKobo: 0, creditAppliedKobo: 0 };
    }

    if (input.operation === 'renew') {
      const targetPlan = (input.planId ? planIdToEnum(input.planId) : currentPlan) as SubscriptionPlan;
      if (targetPlan === 'STARTER') {
        return { plan: 'STARTER', status: 'ACTIVE', chargedKobo: 0, creditAppliedKobo: 0 };
      }
      const targetSpec = SELLER_PLANS[planEnumToId(targetPlan)];
      if (currentStatus !== 'ACTIVE') {
        transitions.subscription(currentStatus, 'ACTIVE');
      }
      const baseDate =
        seller.subscriptionExpiresAt && seller.subscriptionExpiresAt.getTime() > now.getTime()
          ? seller.subscriptionExpiresAt
          : now;
      const nextExpiry = new Date(baseDate.getTime() + 30 * 24 * 60 * 60 * 1000);
      await tx
        .update(sellerProfiles)
        .set({
          subscriptionPlan: targetPlan,
          subscriptionStatus: 'ACTIVE',
          subscriptionStartedAt: seller.subscriptionStartedAt ?? now,
          subscriptionExpiresAt: nextExpiry,
          gracePeriodEndsAt: null,
          cancelAtPeriodEnd: false,
          scheduledDowngradePlan: null,
          scheduledDowngradeRetainedIds: [],
          updatedAt: now,
        })
        .where(eq(sellerProfiles.id, seller.id));

      await tx.insert(sellerSubscriptionTransactions).values({
        sellerProfileId: seller.id,
        actorUserId,
        operation: 'RENEW',
        fromPlan: currentPlan,
        toPlan: targetPlan,
        amountKobo: targetSpec.monthlyPriceKobo,
        paymentProvider: 'VERIFIED_CHECKOUT',
        paymentReference: paymentRef,
        idempotencyKey: input.idempotencyKey?.trim() || null,
        status: 'COMPLETED',
        notes: `Manual renewal of ${targetSpec.name} plan (30 days)`,
        billingPeriodStart: baseDate,
        billingPeriodEnd: nextExpiry,
      });
      await tx.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: seller.ownerUserId,
        action: 'SELLER_SUBSCRIPTION_RENEWED',
        entityType: 'seller_profiles',
        entityId: seller.id,
        previousValue: { subscriptionPlan: currentPlan, subscriptionStatus: currentStatus },
        newValue: {
          subscriptionPlan: targetPlan,
          subscriptionStatus: 'ACTIVE',
          amountKobo: targetSpec.monthlyPriceKobo,
          nextExpiry: nextExpiry.toISOString(),
        },
      });
      return {
        plan: targetPlan,
        status: 'ACTIVE',
        chargedKobo: targetSpec.monthlyPriceKobo,
        creditAppliedKobo: 0,
      };
    }

    // 'purchase' or 'upgrade'
    if (!input.planId) {
      throw new AuthorizationError('Target plan is required.', 400, 'PLAN_REQUIRED');
    }
    const nextPlan = planIdToEnum(input.planId);
    const targetSpec = SELLER_PLANS[input.planId];
    if (PLAN_TIER_ORDER[nextPlan] < PLAN_TIER_ORDER[currentPlan] && currentStatus !== 'EXPIRED') {
      throw new AuthorizationError(
        'Lower-tier plan changes take effect at period end via schedule_downgrade.',
        400,
        'USE_SCHEDULE_DOWNGRADE'
      );
    }

    if (currentStatus !== 'ACTIVE') {
      transitions.subscription(currentStatus, 'ACTIVE');
    }

    const proration =
      currentPlan !== 'STARTER' &&
      currentPlan !== nextPlan &&
      seller.subscriptionExpiresAt &&
      seller.subscriptionExpiresAt.getTime() > now.getTime()
        ? calculateProratedUpgradeKobo({
            currentPlan,
            targetPlan: nextPlan,
            subscriptionExpiresAt: seller.subscriptionExpiresAt,
            now,
          })
        : {
            chargeKobo: targetSpec.monthlyPriceKobo,
            remainingDays: 30,
            totalDays: 30,
            creditAppliedKobo: 0,
          };

    const preservedExpiry =
      nextPlan === 'STARTER'
        ? null
        : currentPlan !== 'STARTER' &&
            seller.subscriptionExpiresAt &&
            seller.subscriptionExpiresAt.getTime() > now.getTime()
          ? seller.subscriptionExpiresAt
          : new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    await tx
      .update(sellerProfiles)
      .set({
        subscriptionPlan: nextPlan,
        subscriptionStatus: 'ACTIVE',
        subscriptionStartedAt: seller.subscriptionStartedAt ?? now,
        subscriptionExpiresAt: preservedExpiry,
        gracePeriodEndsAt: null,
        cancelAtPeriodEnd: false,
        scheduledDowngradePlan: null,
        scheduledDowngradeRetainedIds: [],
        updatedAt: now,
      })
      .where(eq(sellerProfiles.id, seller.id));

    await tx.insert(sellerSubscriptionTransactions).values({
      sellerProfileId: seller.id,
      actorUserId,
      operation: currentPlan === 'STARTER' || currentStatus === 'EXPIRED' ? 'PURCHASE' : 'UPGRADE',
      fromPlan: currentPlan,
      toPlan: nextPlan,
      amountKobo: proration.chargeKobo,
      proratedCreditKobo: proration.creditAppliedKobo,
      paymentProvider: 'VERIFIED_CHECKOUT',
      paymentReference: paymentRef,
      idempotencyKey: input.idempotencyKey?.trim() || null,
      status: 'COMPLETED',
      notes:
        proration.creditAppliedKobo > 0
          ? `Prorated upgrade to ${targetSpec.name} (${proration.remainingDays}/${proration.totalDays} days remaining)`
          : `Subscribed to ${targetSpec.name} plan`,
      billingPeriodStart: now,
      billingPeriodEnd: preservedExpiry,
    });

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: seller.ownerUserId,
      action: 'SELLER_SUBSCRIPTION_UPDATED',
      entityType: 'seller_profiles',
      entityId: seller.id,
      previousValue: { subscriptionPlan: currentPlan, subscriptionStatus: currentStatus },
      newValue: {
        subscriptionPlan: nextPlan,
        subscriptionStatus: 'ACTIVE',
        chargedKobo: proration.chargeKobo,
        creditAppliedKobo: proration.creditAppliedKobo,
      },
    });

    return {
      plan: nextPlan as SubscriptionPlan,
      status: 'ACTIVE' as SubscriptionStatus,
      chargedKobo: proration.chargeKobo,
      creditAppliedKobo: proration.creditAppliedKobo,
    };
  });

  invalidateSellerDashboardCache(ctx.seller.sellerProfileId);
  return subResult;
}

export async function upgradeSellerPlanForActor(actorUserId: string, planId: SellerPlanId) {
  return manageSellerSubscriptionForActor(actorUserId, {
    operation: 'upgrade',
    planId,
  });
}

// NS-SEL-155 & NS-BIZ-090 (7.11.5.10): Temporary Store Pause / Resume
// Storefront and published listings remain visible for inspection while checkout is paused and open orders/SLAs continue.
export async function toggleSellerStorePause(
  actorUserId: string,
  paused: boolean,
  options?: { reason?: string | null; reopenAt?: string | null }
): Promise<{ isStorePaused: boolean; storePauseReason: string | null; storeReopenAt: string | null }> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);
  if (!ctx.seller) {
    throw new AuthorizationError('Seller capabilities are not activated.', 403, 'NOT_A_SELLER');
  }
  if (ctx.seller.role !== 'BUSINESS_OWNER' && ctx.seller.role !== 'BUSINESS_ADMIN') {
    throw new AuthorizationError(
      'Only the Business Owner or Business Admin can pause or resume the storefront.',
      403,
      'FORBIDDEN'
    );
  }
  if (ctx.seller.sellerStatus !== 'ACTIVE') {
    throw new AuthorizationError(
      `Storefront cannot be paused or resumed while Seller status is ${ctx.seller.sellerStatus}.`,
      409,
      'SELLER_NOT_ACTIVE'
    );
  }

  const cleanReason =
    paused && typeof options?.reason === 'string' && options.reason.trim().length > 0
      ? options.reason.trim().slice(0, 240)
      : null;

  let parsedReopenAt: Date | null = null;
  if (paused && typeof options?.reopenAt === 'string' && options.reopenAt.trim().length > 0) {
    const d = new Date(options.reopenAt.trim());
    if (Number.isNaN(d.getTime())) {
      throw new AuthorizationError('Expected reopening date is invalid.', 400, 'INVALID_REOPEN_DATE');
    }
    parsedReopenAt = d;
  }

  const now = new Date();
  await db
    .update(sellerProfiles)
    .set({
      isStorePaused: paused,
      storePausedAt: paused ? now : null,
      storePauseReason: cleanReason,
      storeReopenAt: parsedReopenAt,
      updatedAt: now,
    })
    .where(eq(sellerProfiles.id, ctx.seller.sellerProfileId));

  await db.insert(auditLogs).values({
    actorId: actorUserId,
    affectedUserId: actorUserId,
    action: paused ? 'SELLER_STORE_PAUSED' : 'SELLER_STORE_RESUMED',
    entityType: 'seller_profiles',
    entityId: ctx.seller.sellerProfileId,
    previousValue: { isStorePaused: !paused },
    newValue: {
      isStorePaused: paused,
      storePauseReason: cleanReason,
      storeReopenAt: parsedReopenAt?.toISOString() ?? null,
    },
  });

  invalidateSellerDashboardCache(ctx.seller.sellerProfileId);
  return {
    isStorePaused: paused,
    storePauseReason: cleanReason,
    storeReopenAt: parsedReopenAt?.toISOString() ?? null,
  };
}

// NS-BIZ-085: Seller Business Profile & Contact Settings Update (Business Owner / Business Admin)
export async function updateSellerBusinessSettings(
  actorUserId: string,
  input: {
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
  }
): Promise<SellerProfileRecord> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);
  if (!ctx.seller) {
    throw new AuthorizationError('Seller capabilities are not activated.', 403, 'NOT_A_SELLER');
  }
  if (
    ctx.seller.sellerStatus === 'CLOSED' ||
    ctx.seller.sellerStatus === 'CLOSURE_PENDING'
  ) {
    throw new AuthorizationError('Closed Seller profiles cannot be modified.', 409, 'SELLER_CLOSED');
  }
  if (ctx.seller.role !== 'BUSINESS_OWNER' && ctx.seller.role !== 'BUSINESS_ADMIN') {
    throw new AuthorizationError(
      'Only the Business Owner or Business Admin can update Seller business settings.',
      403,
      'FORBIDDEN'
    );
  }

  const [existing] = await db
    .select()
    .from(sellerProfiles)
    .where(eq(sellerProfiles.id, ctx.seller.sellerProfileId))
    .limit(1);
  if (!existing) {
    throw new AuthorizationError('Seller profile not found.', 404, 'SELLER_NOT_FOUND');
  }

  let nextName = existing.sellerName;
  if (input.sellerName !== undefined) {
    const trimmed = input.sellerName.trim();
    if (trimmed.length < 2 || trimmed.length > 80) {
      throw new AuthorizationError(
        'Storefront or business name must be between 2 and 80 characters.',
        400,
        'INVALID_SELLER_NAME'
      );
    }
    const reservedHit = containsReservedImpersonationTerm(trimmed);
    if (reservedHit && !ctx.adminRole) {
      throw new AuthorizationError(
        `Storefront name cannot contain reserved platform term "${reservedHit}".`,
        400,
        'IMPERSONATION_BLOCKED'
      );
    }
    nextName = trimmed;
  }

  let nextDescription = existing.description;
  if (input.description !== undefined) {
    const trimmed = input.description.trim();
    if (trimmed.length > 800) {
      throw new AuthorizationError(
        'Business description must be 800 characters or fewer.',
        400,
        'DESCRIPTION_TOO_LONG'
      );
    }
    nextDescription = trimmed || null;
  }

  let nextEmail = existing.businessContactEmail;
  if (input.businessContactEmail !== undefined) {
    const trimmed = (input.businessContactEmail ?? '').trim();
    if (trimmed && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      throw new AuthorizationError(
        'Provide a valid business contact email address.',
        400,
        'INVALID_BUSINESS_EMAIL'
      );
    }
    nextEmail = trimmed || null;
  }

  const nextCategory =
    input.businessCategory !== undefined
      ? input.businessCategory.trim() || existing.businessCategory
      : existing.businessCategory;
  const nextPhone =
    input.businessContactPhone !== undefined
      ? (input.businessContactPhone ?? '').trim().slice(0, 32) || null
      : existing.businessContactPhone;
  const nextState =
    input.sellerState !== undefined
      ? (input.sellerState ?? '').trim().slice(0, 60) || null
      : existing.sellerState;
  const nextLga =
    input.sellerLga !== undefined
      ? (input.sellerLga ?? '').trim().slice(0, 80) || null
      : existing.sellerLga;
  const nextAddress =
    input.businessAddress !== undefined
      ? (input.businessAddress ?? '').trim().slice(0, 240) || null
      : existing.businessAddress;
  const nextRepName =
    input.authorisedRepName !== undefined
      ? (input.authorisedRepName ?? '').trim().slice(0, 100) || null
      : existing.authorisedRepName;
  const nextRepContact =
    input.authorisedRepContact !== undefined
      ? (input.authorisedRepContact ?? '').trim().slice(0, 100) || null
      : existing.authorisedRepContact;

  const now = new Date();
  const [updated] = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(sellerProfiles)
      .set({
        sellerName: nextName,
        description: nextDescription,
        businessCategory: nextCategory,
        businessContactEmail: nextEmail,
        businessContactPhone: nextPhone,
        sellerState: nextState,
        sellerLga: nextLga,
        businessAddress: nextAddress,
        authorisedRepName: nextRepName,
        authorisedRepContact: nextRepContact,
        updatedAt: now,
      })
      .where(eq(sellerProfiles.id, existing.id))
      .returning();

    const listingSyncPatch: Partial<typeof productListings.$inferInsert> = {
      sellerName: nextName,
      sellerLga: nextLga,
      updatedAt: now,
    };
    if (nextState) {
      listingSyncPatch.sellerCity = nextState;
    }
    await tx
      .update(productListings)
      .set(listingSyncPatch)
      .where(eq(productListings.sellerProfileId, existing.id));

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: existing.ownerUserId,
      action: 'SELLER_SETTINGS_UPDATED',
      entityType: 'seller_profiles',
      entityId: existing.id,
      previousValue: {
        sellerName: existing.sellerName,
        businessCategory: existing.businessCategory,
        sellerState: existing.sellerState,
        sellerLga: existing.sellerLga,
      },
      newValue: {
        sellerName: nextName,
        businessCategory: nextCategory,
        sellerState: nextState,
        sellerLga: nextLga,
      },
    });

    return [row];
  });

  invalidateSellerDashboardCache(existing.id);

  return {
    id: updated.id,
    ownerUserId: updated.ownerUserId,
    sellerType: updated.sellerType as SellerProfileRecord['sellerType'],
    sellerClassification:
      (updated.sellerClassification as SellerClassification) || 'INDIVIDUAL',
    legalFirstName: updated.legalFirstName ?? null,
    legalLastName: updated.legalLastName ?? null,
    country: updated.country || 'Nigeria',
    sellerState: updated.sellerState ?? null,
    sellerLga: updated.sellerLga ?? null,
    authorisedRepName: updated.authorisedRepName ?? null,
    authorisedRepContact: updated.authorisedRepContact ?? null,
    sellerName: updated.sellerName,
    logoUrl: updated.logoUrl ?? null,
    description: updated.description || '',
    businessCategory: updated.businessCategory || 'General Merchandise',
    businessRegNumber: updated.businessRegNumber ?? null,
    businessAddress: updated.businessAddress ?? null,
    businessContactEmail: updated.businessContactEmail ?? null,
    businessContactPhone: updated.businessContactPhone ?? null,
    sellerStatus: normalizeSellerStatus(updated.sellerStatus),
    isStorePaused: Boolean(updated.isStorePaused),
    storePausedAt: updated.storePausedAt?.toISOString() ?? null,
    storePauseReason: updated.storePauseReason ?? null,
    storeReopenAt: updated.storeReopenAt?.toISOString() ?? null,
    subscriptionPlan: updated.subscriptionPlan as SubscriptionPlan,
    subscriptionStatus: normalizeSubscriptionStatus(updated.subscriptionStatus),
    subscriptionStartedAt: updated.subscriptionStartedAt?.toISOString() ?? null,
    subscriptionExpiresAt: updated.subscriptionExpiresAt?.toISOString() ?? null,
    gracePeriodEndsAt: updated.gracePeriodEndsAt?.toISOString() ?? null,
    cancelAtPeriodEnd: Boolean(updated.cancelAtPeriodEnd),
    scheduledDowngradePlan:
      (updated.scheduledDowngradePlan as SubscriptionPlan | null) ?? null,
    scheduledDowngradeRetainedIds: Array.isArray(updated.scheduledDowngradeRetainedIds)
      ? updated.scheduledDowngradeRetainedIds
      : [],
    termsAcceptedAt: updated.termsAcceptedAt?.toISOString() ?? null,
    createdAt: updated.createdAt.toISOString(),
  };
}

// NS-ACC-014 & NS-SEL-004: Seller team seat management (Business Seller + Growth Plus plan, strict max 5 active/invited seats, invite acceptance & permission updates)
export async function manageSellerTeamForActor(
  actorUserId: string,
  input:
    | {
        operation: 'invite';
        memberEmail: string;
        role: SellerTeamRole;
        permissions?: Partial<SellerTeamPermissions>;
      }
    | { operation: 'revoke'; memberId: string }
    | { operation: 'accept_invite' | 'decline_invite'; memberId: string }
    | {
        operation: 'update_permissions';
        memberId: string;
        role?: SellerTeamRole;
        permissions?: Partial<SellerTeamPermissions>;
      }
) {
  const db = requireDb();
  await ensureTablesReady(db);

  if (input.operation === 'accept_invite' || input.operation === 'decline_invite') {
    const ctx = await loadDbAuthContext(actorUserId);
    assertAccountOperational(ctx);
    if (!isUuid(input.memberId)) {
      throw new AuthorizationError('Team invitation not found.', 404, 'INVITE_NOT_FOUND');
    }

    const rows = await db
      .select()
      .from(sellerTeamMembers)
      .where(
        and(
          eq(sellerTeamMembers.id, input.memberId),
          eq(sellerTeamMembers.userId, actorUserId),
          eq(sellerTeamMembers.status, 'INVITED')
        )
      )
      .limit(1);
    const invite = rows[0];
    if (!invite) {
      throw new AuthorizationError('Pending team invitation not found.', 404, 'INVITE_NOT_FOUND');
    }

    const now = new Date();
    if (input.operation === 'decline_invite') {
      await db
        .update(sellerTeamMembers)
        .set({ status: 'REVOKED', revokedAt: now })
        .where(eq(sellerTeamMembers.id, invite.id));
      await db.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: actorUserId,
        action: 'SELLER_TEAM_INVITE_DECLINED',
        entityType: 'seller_team_members',
        entityId: invite.id,
      });
      return;
    }

    const [sellerRow] = await db
      .select()
      .from(sellerProfiles)
      .where(eq(sellerProfiles.id, invite.sellerProfileId))
      .limit(1);
    if (!sellerRow) {
      throw new AuthorizationError('Seller storefront no longer exists.', 404, 'SELLER_NOT_FOUND');
    }
    const reconciledSeller = await reconcileSellerSubscriptionLifecycleTx(db, sellerRow);
    const ent = getEffectivePlanEntitlements(
      reconciledSeller.subscriptionPlan as SubscriptionPlan,
      normalizeSubscriptionStatus(reconciledSeller.subscriptionStatus)
    );
    if (!ent.teamAccountsAllowed) {
      throw new AuthorizationError(
        'This Seller no longer holds an active Growth Plus plan for team seats.',
        403,
        'SPRAWL_PLAN_REQUIRED'
      );
    }

    await db
      .update(sellerTeamMembers)
      .set({ status: 'ACTIVE' })
      .where(eq(sellerTeamMembers.id, invite.id));

    await db.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: actorUserId,
      action: 'SELLER_TEAM_INVITE_ACCEPTED',
      entityType: 'seller_team_members',
      entityId: invite.id,
      newValue: { sellerProfileId: invite.sellerProfileId, role: invite.role },
    });
    return;
  }

  const ctx = await loadDbAuthContext(actorUserId);
  assertCanManageSellerTeam(ctx, { operation: input.operation });

  const sellerId = ctx!.seller!.sellerProfileId;

  if (input.operation === 'revoke') {
    if (!isUuid(input.memberId)) {
      throw new AuthorizationError('Team member not found.', 404, 'MEMBER_NOT_FOUND');
    }
    const rows = await db
      .select()
      .from(sellerTeamMembers)
      .where(
        and(
          eq(sellerTeamMembers.id, input.memberId),
          eq(sellerTeamMembers.sellerProfileId, sellerId)
        )
      )
      .limit(1);
    const target = rows[0];
    if (!target) {
      throw new AuthorizationError('Team member not found.', 404, 'MEMBER_NOT_FOUND');
    }
    if (target.role === 'BUSINESS_OWNER') {
      throw new AuthorizationError('Cannot revoke the Business Owner.', 400, 'OWNER_IMMUTABLE');
    }
    await db
      .update(sellerTeamMembers)
      .set({ status: 'REVOKED', revokedAt: new Date() })
      .where(eq(sellerTeamMembers.id, target.id));

    await db.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: target.userId,
      action: 'SELLER_TEAM_MEMBER_REVOKED',
      entityType: 'seller_team_members',
      entityId: target.id,
      previousValue: { status: target.status, role: target.role },
      newValue: { status: 'REVOKED' },
      reason: 'Seller team seat revoked; Seller privileges cleared on next server request',
    });
    invalidateSellerDashboardCache(sellerId);
    return;
  }

  if (input.operation === 'update_permissions') {
    if (!isUuid(input.memberId)) {
      throw new AuthorizationError('Team member not found.', 404, 'MEMBER_NOT_FOUND');
    }
    const rows = await db
      .select()
      .from(sellerTeamMembers)
      .where(
        and(
          eq(sellerTeamMembers.id, input.memberId),
          eq(sellerTeamMembers.sellerProfileId, sellerId)
        )
      )
      .limit(1);
    const target = rows[0];
    if (!target || target.status === 'REVOKED') {
      throw new AuthorizationError('Active or invited team member not found.', 404, 'MEMBER_NOT_FOUND');
    }
    if (target.role === 'BUSINESS_OWNER') {
      throw new AuthorizationError('Cannot alter Business Owner permissions.', 403, 'OWNER_IMMUTABLE');
    }
    const nextRole = input.role ? normalizeTeamRole(input.role) : normalizeTeamRole(target.role);
    if (nextRole === 'BUSINESS_OWNER') {
      throw new AuthorizationError('Business ownership cannot be assigned through team edits.', 403, 'OWNER_TRANSFER_RESTRICTED');
    }
    const defaults = SELLER_TEAM_ROLE_PERMISSIONS[nextRole];
    const nextPerms: SellerTeamPermissions = {
      canManageListings: input.permissions?.canManageListings ?? (input.role ? defaults.canManageListings : target.permissions.canManageListings),
      canManageOrders: input.permissions?.canManageOrders ?? (input.role ? defaults.canManageOrders : target.permissions.canManageOrders),
      canViewAnalytics: input.permissions?.canViewAnalytics ?? (input.role ? defaults.canViewAnalytics : target.permissions.canViewAnalytics),
      canViewFinancials:
        input.permissions?.canViewFinancials ??
        (input.role ? Boolean(defaults.canViewFinancials) : Boolean(target.permissions.canViewFinancials ?? defaults.canViewFinancials)),
      canManageBilling: false,
      canManageTeam: input.permissions?.canManageTeam ?? (input.role ? defaults.canManageTeam : target.permissions.canManageTeam),
    };

    await db
      .update(sellerTeamMembers)
      .set({ role: nextRole, permissions: nextPerms })
      .where(eq(sellerTeamMembers.id, target.id));

    await db.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: target.userId,
      action: 'SELLER_TEAM_PERMISSIONS_UPDATED',
      entityType: 'seller_team_members',
      entityId: target.id,
      previousValue: { role: target.role, permissions: target.permissions },
      newValue: { role: nextRole, permissions: nextPerms },
    });
    invalidateSellerDashboardCache(sellerId);
    return;
  }

  if (input.operation !== 'invite') {
    return;
  }

  const normalizedRole = normalizeTeamRole(input.role);
  if (normalizedRole === 'BUSINESS_OWNER') {
    throw new AuthorizationError(
      'Business ownership cannot be assigned through team invitations.',
      403,
      'OWNER_TRANSFER_RESTRICTED'
    );
  }

  // NS-ACC-014: Enforce Growth Plus Plan Max 5 Team Seats (ACTIVE or INVITED members excluding primary owner)
  const currentMembers = await db
    .select()
    .from(sellerTeamMembers)
    .where(eq(sellerTeamMembers.sellerProfileId, sellerId));
  const activeOrInvitedSeats = currentMembers.filter(
    (m) => (m.status === 'ACTIVE' || m.status === 'INVITED') && m.role !== 'BUSINESS_OWNER'
  ).length;
  assertCanManageSellerTeam(ctx, {
    operation: 'invite',
    activeOrInvitedSeats,
  });

  const userRows = await db
    .select()
    .from(users)
    .where(eq(users.email, input.memberEmail.trim().toLowerCase()))
    .limit(1);
  const memberUser = userRows[0];
  if (!memberUser) {
    throw new AuthorizationError(
      'Invited user must have a registered Nairascout account first.',
      404,
      'USER_NOT_FOUND'
    );
  }

  const targetStatus = normalizeAccountStatus(memberUser.accountStatus);
  if (targetStatus === 'CLOSED' || targetStatus === 'CLOSURE_PENDING' || targetStatus === 'SUSPENDED') {
    throw new AuthorizationError(
      `Invited user account is ${targetStatus} and cannot hold a Seller team seat.`,
      403,
      'TARGET_ACCOUNT_NOT_ELIGIBLE'
    );
  }

  const existing = currentMembers.find(
    (m) => m.userId === memberUser.id && (m.status === 'ACTIVE' || m.status === 'INVITED')
  );
  if (existing) {
    throw new AuthorizationError(
      'User already occupies an active or invited team seat.',
      409,
      'ALREADY_MEMBER'
    );
  }

  const defaultPerms = SELLER_TEAM_ROLE_PERMISSIONS[normalizedRole];
  const mergedPerms: SellerTeamPermissions = {
    canManageListings: input.permissions?.canManageListings ?? defaultPerms.canManageListings,
    canManageOrders: input.permissions?.canManageOrders ?? defaultPerms.canManageOrders,
    canViewAnalytics: input.permissions?.canViewAnalytics ?? defaultPerms.canViewAnalytics,
    canViewFinancials:
      input.permissions?.canViewFinancials ?? Boolean(defaultPerms.canViewFinancials),
    canManageBilling: false,
    canManageTeam: input.permissions?.canManageTeam ?? defaultPerms.canManageTeam,
  };

  const [created] = await db
    .insert(sellerTeamMembers)
    .values({
      sellerProfileId: sellerId,
      userId: memberUser.id,
      role: normalizedRole,
      permissions: mergedPerms,
      status: 'INVITED',
      invitedBy: actorUserId,
    })
    .returning();

  await db.insert(notifications).values({
    userId: memberUser.id,
    category: 'SELLER_TEAM',
    title: 'Seller Team Seat Invitation',
    body: `You were invited as ${normalizedRole.replace(/_/g, ' ')} on a Growth Plus Seller storefront. Accept or decline from Seller Hub.`,
    actionUrl: '/seller/hub',
    isRead: false,
  });

  await db.insert(auditLogs).values({
    actorId: actorUserId,
    affectedUserId: memberUser.id,
    action: 'SELLER_TEAM_MEMBER_INVITED',
    entityType: 'seller_team_members',
    entityId: created.id,
    newValue: {
      role: normalizedRole,
      permissions: mergedPerms,
      status: 'INVITED',
      seatsUsed: activeOrInvitedSeats + 1,
      seatCap: SPRAWL_MAX_TEAM_SEATS,
    },
  });

  invalidateSellerDashboardCache(sellerId);
}

// ============================================================================
// SETTINGS, PRIVACY, VERIFICATION SUBMISSIONS, APPEALS & TWO-TRACK CLOSURE
// ============================================================================

// NS-SCT-010, NS-SCT-015: Profile & Privacy update with 250-char bio cap, LGA, anti-impersonation check, and PRIVATE default
export async function updateProfileAndPrivacy(
  actorUserId: string,
  input: {
    displayName?: string;
    username?: string;
    bio?: string;
    locationState?: string;
    locationLga?: string | null;
    preferredCategories?: string[];
    invitationPolicy?: InvitationPolicy;
    muteReferrals?: boolean;
    profileVisibility?: ProfileVisibility;
  }
) {
  const db = requireDb();

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  const rows = await db
    .select()
    .from(scoutProfiles)
    .where(eq(scoutProfiles.userId, actorUserId))
    .limit(1);
  const scout = rows[0];
  if (!scout) {
    throw new AuthorizationError('Scout profile not found.', 404, 'NOT_FOUND');
  }

  let nextDisplayName = scout.displayName;
  if (input.displayName !== undefined) {
    const trimmed = input.displayName.trim();
    if (trimmed.length < 2 || trimmed.length > 60) {
      throw new AuthorizationError(
        'Display Name must be between 2 and 60 characters.',
        400,
        'INVALID_DISPLAY_NAME'
      );
    }
    const reservedHit = containsReservedImpersonationTerm(trimmed);
    if (reservedHit && !ctx.adminRole) {
      throw new AuthorizationError(
        `Display Name cannot contain reserved platform term "${reservedHit}".`,
        400,
        'IMPERSONATION_BLOCKED'
      );
    }
    nextDisplayName = trimmed;
  }

  let nextUsername = scout.username;
  if (input.username !== undefined && input.username.trim().toLowerCase() !== scout.username.toLowerCase()) {
    const cleanUsername = input.username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
    if (!/^[a-z0-9_]{3,30}$/.test(cleanUsername)) {
      throw new AuthorizationError(
        'Username must be 3–30 URL-safe characters (letters, numbers, underscores).',
        400,
        'INVALID_USERNAME'
      );
    }
    const reservedHit = containsReservedImpersonationTerm(cleanUsername);
    if (reservedHit && !ctx.adminRole) {
      throw new AuthorizationError(
        `Username cannot contain reserved platform term "${reservedHit}".`,
        400,
        'IMPERSONATION_BLOCKED'
      );
    }
    const conflict = await db
      .select({ userId: scoutProfiles.userId })
      .from(scoutProfiles)
      .where(eq(scoutProfiles.username, cleanUsername))
      .limit(1);
    if (conflict[0] && conflict[0].userId !== actorUserId) {
      throw new AuthorizationError('Username is already taken.', 409, 'USERNAME_TAKEN');
    }
    nextUsername = cleanUsername;
  }

  let nextBio = scout.bio;
  if (input.bio !== undefined) {
    const trimmedBio = input.bio.trim();
    if (trimmedBio.length > SCOUT_BIO_MAX_LENGTH) {
      throw new AuthorizationError(
        `Short biography must be ${SCOUT_BIO_MAX_LENGTH} characters or fewer.`,
        400,
        'BIO_TOO_LONG'
      );
    }
    nextBio = trimmedBio || null;
  }

  const nextVisibility: ProfileVisibility =
    input.profileVisibility === 'PUBLIC' ||
    input.profileVisibility === 'NETWORK_ONLY' ||
    input.profileVisibility === 'PRIVATE'
      ? input.profileVisibility
      : scout.profileVisibility === 'PUBLIC'
        ? 'PUBLIC'
        : scout.profileVisibility === 'NETWORK_ONLY'
          ? 'NETWORK_ONLY'
          : 'PRIVATE';

  const nextLga =
    input.locationLga !== undefined
      ? (input.locationLga ?? '').trim() || null
      : scout.locationLga;

  await db.transaction(async (tx) => {
    await tx
      .update(scoutProfiles)
      .set({
        username: nextUsername,
        displayName: nextDisplayName,
        bio: nextBio,
        locationState:
          input.locationState !== undefined
            ? input.locationState.trim() || scout.locationState
            : scout.locationState,
        locationLga: nextLga,
        preferredCategories:
          input.preferredCategories !== undefined
            ? input.preferredCategories
            : scout.preferredCategories,
        invitationPolicy: input.invitationPolicy ?? scout.invitationPolicy,
        muteReferrals:
          input.muteReferrals !== undefined ? input.muteReferrals : scout.muteReferrals,
        profileVisibility: nextVisibility,
        updatedAt: new Date(),
      })
      .where(eq(scoutProfiles.userId, actorUserId));

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: actorUserId,
      action: 'PROFILE_UPDATED',
      entityType: 'scout_profile',
      entityId: actorUserId,
      previousValue: {
        displayName: scout.displayName,
        username: scout.username,
        locationState: scout.locationState,
        locationLga: scout.locationLga,
        profileVisibility: scout.profileVisibility,
      },
      newValue: {
        displayName: nextDisplayName,
        username: nextUsername,
        locationState:
          input.locationState !== undefined
            ? input.locationState.trim() || scout.locationState
            : scout.locationState,
        locationLga: nextLga,
        profileVisibility: nextVisibility,
      },
      reason: 'Scout updated profile or privacy preferences',
    });
  });
}

export async function updateScoutAvatarForActor(
  actorUserId: string,
  nextAvatarUrl: string | null
): Promise<{ previousAvatarUrl: string | null }> {
  const db = requireDb();

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  return db.transaction(async (tx) => {
    const rows = await tx
      .select({
        userId: scoutProfiles.userId,
        avatarUrl: scoutProfiles.avatarUrl,
      })
      .from(scoutProfiles)
      .where(eq(scoutProfiles.userId, actorUserId))
      .limit(1);

    const scout = rows[0];
    if (!scout) {
      throw new AuthorizationError('Scout profile not found.', 404, 'NOT_FOUND');
    }

    const previousAvatarUrl = scout.avatarUrl ?? null;

    await tx
      .update(scoutProfiles)
      .set({
        avatarUrl: nextAvatarUrl,
        updatedAt: new Date(),
      })
      .where(eq(scoutProfiles.userId, actorUserId));

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: actorUserId,
      action: nextAvatarUrl ? 'AVATAR_UPDATED' : 'AVATAR_REMOVED',
      entityType: 'scout_profile',
      entityId: actorUserId,
      previousValue: { avatarUrl: previousAvatarUrl },
      newValue: { avatarUrl: nextAvatarUrl },
      reason: nextAvatarUrl
        ? 'User uploaded profile avatar to Supabase Storage avatars bucket'
        : 'User removed profile avatar',
    });

    return { previousAvatarUrl };
  });
}

export async function updateSellerLogoForActor(
  actorUserId: string,
  nextLogoUrl: string | null
): Promise<{ hasSellerProfile: boolean; previousLogoUrl: string | null }> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  const result = await db.transaction(async (tx) => {
    const rows = await tx
      .select({
        id: sellerProfiles.id,
        logoUrl: sellerProfiles.logoUrl,
      })
      .from(sellerProfiles)
      .where(eq(sellerProfiles.ownerUserId, actorUserId))
      .limit(1);

    const seller = rows[0];
    if (!seller) {
      return { hasSellerProfile: false, sellerProfileId: null as string | null, previousLogoUrl: null };
    }

    const previousLogoUrl = seller.logoUrl ?? null;

    await tx
      .update(sellerProfiles)
      .set({
        logoUrl: nextLogoUrl,
        updatedAt: new Date(),
      })
      .where(eq(sellerProfiles.id, seller.id));

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: actorUserId,
      action: nextLogoUrl ? 'SELLER_LOGO_UPDATED' : 'SELLER_LOGO_REMOVED',
      entityType: 'seller_profiles',
      entityId: seller.id,
      previousValue: { logoUrl: previousLogoUrl },
      newValue: { logoUrl: nextLogoUrl },
      reason: nextLogoUrl
        ? 'Seller uploaded business profile photo to Supabase Storage seller-logos bucket'
        : 'Seller removed business profile photo',
    });

    return { hasSellerProfile: true, sellerProfileId: seller.id, previousLogoUrl };
  });

  if (result.sellerProfileId) {
    invalidateSellerDashboardCache(result.sellerProfileId);
  }
  return {
    hasSellerProfile: result.hasSellerProfile,
    previousLogoUrl: result.previousLogoUrl,
  };
}

// NS-SEL-025..045: Verification submission with document-type checks, max 3 resubmissions & SLA due date
export async function submitVerificationEvidence(
  actorUserId: string,
  input: {
    category: VerificationCategory;
    documentType?: VerificationDocumentType | string;
    classification?: SellerClassification;
    evidencePaths: string[];
    bankSummary?: string;
  }
): Promise<VerificationRecord> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  if (input.category === 'PAYOUT_BANK') {
    // NS-AUT-007: Block payout bank destination updates during 24-hour post-recovery cooling-off lock
    assertWithdrawalNotInCooldown(ctx);
    // NS-AUT-005: Require fresh reauthentication within 10 minutes before adding/editing payout bank destination
    assertRecentReauthentication(ctx);
  } else if (input.documentType === 'PAYOUT_BANK') {
    throw new AuthorizationError(
      'Bank account details cannot be used to satisfy KYC, Identity, Business, or Seller verification.',
      400,
      'BANK_CANNOT_VERIFY_IDENTITY'
    );
  }

  const sellerId =
    input.category === 'SELLER' || input.category === 'BUSINESS'
      ? ctx.seller?.sellerProfileId ?? null
      : null;

  const classification: SellerClassification =
    input.classification ??
    ctx.seller?.sellerClassification ??
    (ctx.seller?.sellerType === 'BUSINESS' ? 'BUSINESS_NAME' : 'INDIVIDUAL');

  const resolvedDocType =
    input.documentType?.trim() ||
    (input.category === 'PAYOUT_BANK'
      ? 'PAYOUT_BANK'
      : classification === 'LLC'
        ? 'CAC_INCORPORATION'
        : classification === 'BUSINESS_NAME'
          ? 'CAC_BN'
          : 'NIN');

  const cleanPaths =
    input.evidencePaths.length > 0
      ? input.evidencePaths
      : [`verification-docs/${actorUserId}/${input.category.toLowerCase()}-${Date.now()}.pdf`];
  const now = new Date();
  const slaDueAt = addBusinessDays(
    now,
    VERIFICATION_SLA_TARGETS.initialReviewBusinessDays
  );

  const existing = await db
    .select()
    .from(verificationRecords)
    .where(
      and(
        eq(verificationRecords.userId, actorUserId),
        eq(verificationRecords.category, input.category)
      )
    )
    .limit(1);

  if (existing[0]) {
    const prevNormalized = normalizeVerificationStatus(existing[0].status);
    const isResubmission =
      prevNormalized === 'REJECTED' ||
      prevNormalized === 'ACTION_REQUIRED' ||
      prevNormalized === 'EXPIRED' ||
      prevNormalized === 'REVOKED';

    if (
      isResubmission &&
      Number(existing[0].resubmissionCount ?? 0) >= VERIFICATION_SLA_TARGETS.maxResubmissionsPerApplication
    ) {
      throw new AuthorizationError(
        `Maximum verification resubmissions (${VERIFICATION_SLA_TARGETS.maxResubmissionsPerApplication}) reached. Submit an independent appeal or contact Support.`,
        409,
        'MAX_RESUBMISSIONS_REACHED'
      );
    }

    if (prevNormalized !== 'SUBMITTED') {
      try {
        transitions.verification(prevNormalized, 'SUBMITTED');
      } catch (err) {
        if (err instanceof InvalidTransitionError) {
          throw new AuthorizationError(err.message, 409, 'INVALID_STATUS_TRANSITION');
        }
        throw err;
      }
    }

    const nextResubCount = isResubmission
      ? Number(existing[0].resubmissionCount ?? 0) + 1
      : Number(existing[0].resubmissionCount ?? 0);

    const [updated] = await db
      .update(verificationRecords)
      .set({
        classification,
        documentType: resolvedDocType,
        status: 'SUBMITTED',
        evidencePaths: cleanPaths,
        resubmissionCount: nextResubCount,
        rejectionCategory: null,
        automatedStatus: 'PENDING_AUTOMATED_AND_OFFICER_CHECK',
        slaDueAt: addBusinessDays(now, VERIFICATION_SLA_TARGETS.followUpReviewBusinessDays),
        submittedAt: now,
        reviewerNotes:
          input.category === 'PAYOUT_BANK' && input.bankSummary?.trim()
            ? input.bankSummary.trim()
            : null,
        updatedAt: now,
      })
      .where(eq(verificationRecords.id, existing[0].id))
      .returning();

    return {
      id: updated.id,
      userId: updated.userId,
      sellerProfileId: updated.sellerProfileId,
      category: updated.category as VerificationCategory,
      classification: (updated.classification as SellerClassification) || 'INDIVIDUAL',
      documentType: updated.documentType ?? null,
      status: normalizeVerificationStatus(updated.status),
      evidencePaths: updated.evidencePaths,
      resubmissionCount: Number(updated.resubmissionCount ?? 0),
      rejectionCategory: updated.rejectionCategory ?? null,
      escalatedAt: updated.escalatedAt?.toISOString() ?? null,
      slaDueAt: updated.slaDueAt?.toISOString() ?? null,
      reviewerNotes: updated.reviewerNotes,
      reviewedBy: updated.reviewedBy,
      submittedAt: updated.submittedAt?.toISOString() ?? null,
      reviewedAt: updated.reviewedAt?.toISOString() ?? null,
    };
  }

  const [created] = await db
    .insert(verificationRecords)
    .values({
      userId: actorUserId,
      sellerProfileId: sellerId,
      category: input.category,
      classification,
      documentType: resolvedDocType,
      status: 'SUBMITTED',
      evidencePaths: cleanPaths,
      resubmissionCount: 0,
      automatedStatus: 'PENDING_AUTOMATED_AND_OFFICER_CHECK',
      slaDueAt,
      reviewerNotes:
        input.category === 'PAYOUT_BANK' && input.bankSummary?.trim()
          ? input.bankSummary.trim()
          : null,
      submittedAt: now,
    })
    .returning();

  return {
    id: created.id,
    userId: created.userId,
    sellerProfileId: created.sellerProfileId,
    category: created.category as VerificationCategory,
    classification: (created.classification as SellerClassification) || 'INDIVIDUAL',
    documentType: created.documentType ?? null,
    status: normalizeVerificationStatus(created.status),
    evidencePaths: created.evidencePaths,
    resubmissionCount: Number(created.resubmissionCount ?? 0),
    rejectionCategory: created.rejectionCategory ?? null,
    escalatedAt: created.escalatedAt?.toISOString() ?? null,
    slaDueAt: created.slaDueAt?.toISOString() ?? null,
    reviewerNotes: created.reviewerNotes,
    reviewedBy: created.reviewedBy,
    submittedAt: created.submittedAt?.toISOString() ?? null,
    reviewedAt: created.reviewedAt?.toISOString() ?? null,
  };
}

/**
 * Two-Track Closure Track 1: Close Seller Capabilities Only.
 * Preserves Scout account (`users.accountStatus = 'ACTIVE'`), Scouts List,
 * permanent referral ancestry, and Scout referral wallet/commissions intact.
 */
// NS-ACC-005 & NS-SEL-006: Voluntary Seller-only closure (preserves Scout identity & ancestry)
export async function closeSellerCapabilityVoluntarily(actorUserId: string, reason?: string) {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);
  if (!ctx.seller) {
    throw new AuthorizationError('No Seller profile found on this account.', 404, 'NOT_A_SELLER');
  }
  if (ctx.seller.role !== 'BUSINESS_OWNER') {
    throw new AuthorizationError(
      'Only the Business Owner can close Seller capabilities.',
      403,
      'OWNER_REQUIRED'
    );
  }

  const closureReason = reason?.trim() || 'Voluntary Seller capability closure';

  await db.transaction(async (tx) => {
    const sellerRows = await tx
      .select()
      .from(sellerProfiles)
      .where(eq(sellerProfiles.id, ctx.seller!.sellerProfileId))
      .limit(1);
    const seller = sellerRows[0];
    if (!seller) {
      throw new AuthorizationError('Seller profile not found.', 404, 'NOT_A_SELLER');
    }

    const prevStatus = normalizeSellerStatus(seller.sellerStatus);
    try {
      transitions.seller(prevStatus, 'CLOSURE_PENDING');
      transitions.seller('CLOSURE_PENDING', 'CLOSED');
    } catch (err) {
      if (err instanceof InvalidTransitionError) {
        throw new AuthorizationError(err.message, 409, 'INVALID_STATUS_TRANSITION');
      }
      throw err;
    }

    const sellerOrders = await tx
      .select()
      .from(marketplaceOrders)
      .where(eq(marketplaceOrders.sellerScoutId, seller.ownerUserId));
    const unresolvedOrders = sellerOrders.filter(
      (o) =>
        o.fulfilmentStatus !== 'Delivered' &&
        o.fulfilmentStatus !== 'Completed' &&
        o.fulfilmentStatus !== 'Refunded'
    );
    if (unresolvedOrders.length > 0) {
      throw new AuthorizationError(
        `Cannot close Seller capabilities while ${unresolvedOrders.length} Seller order(s) remain unfulfilled or disputed.`,
        409,
        'OPEN_SELLER_OBLIGATIONS'
      );
    }

    await tx
      .update(sellerProfiles)
      .set({ sellerStatus: 'CLOSURE_PENDING', updatedAt: new Date() })
      .where(eq(sellerProfiles.id, seller.id));

    await tx
      .update(productListings)
      .set({ status: 'EXPIRED' })
      .where(
        and(
          eq(productListings.sellerProfileId, seller.id),
          inArray(productListings.status, ['PUBLISHED', 'DRAFT'])
        )
      );

    await tx
      .update(sellerProfiles)
      .set({ sellerStatus: 'CLOSED', updatedAt: new Date() })
      .where(eq(sellerProfiles.id, seller.id));

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: seller.ownerUserId,
      action: 'SELLER_CAPABILITY_CLOSED',
      entityType: 'seller_profiles',
      entityId: seller.id,
      previousValue: { sellerStatus: prevStatus },
      newValue: {
        sellerStatus: 'CLOSED',
        scoutAccountPreserved: true,
        listingsExpired: true,
      },
      reason: closureReason,
    });

    await tx.insert(notifications).values({
      userId: seller.ownerUserId,
      category: 'TRUST',
      title: 'Seller Capabilities Closed (Scout Account Active)',
      body: 'Your Seller storefront and listings have been closed. Your Scout browsing, Scouts List, referrals, and wallet remain active.',
      actionUrl: '/?tab=seller',
      isRead: false,
    });
  });
}

/**
 * Two-Track Closure Track 2: Full NairaScout Account Closure.
 * Assesses obligations -> transitions Account CLOSURE_PENDING -> CLOSED,
 * closes any Seller capabilities, revokes sessions, while preserving users,
 * referral_ancestry, product_referral_events, orders, and ledger records.
 */
// NS-ACC-005 & NS-GOV-001: Voluntary account closure (retains immutable ancestry, orders, ledger & audit logs)
export async function closeAccountVoluntarily(actorUserId: string, reason?: string) {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  const closureReason = reason?.trim() || 'Voluntary full account closure';

  await db.transaction(async (tx) => {
    const userRows = await tx.select().from(users).where(eq(users.id, actorUserId)).limit(1);
    const user = userRows[0];
    if (!user) {
      throw new AuthorizationError('User account not found.', 404, 'USER_NOT_FOUND');
    }

    const prevStatus = normalizeAccountStatus(user.accountStatus);
    try {
      transitions.account(prevStatus, 'CLOSURE_PENDING');
      transitions.account('CLOSURE_PENDING', 'CLOSED');
    } catch (err) {
      if (err instanceof InvalidTransitionError) {
        throw new AuthorizationError(err.message, 409, 'INVALID_STATUS_TRANSITION');
      }
      throw err;
    }

    const userOrders = await tx
      .select()
      .from(marketplaceOrders)
      .where(
        or(
          eq(marketplaceOrders.buyerScoutId, actorUserId),
          eq(marketplaceOrders.sellerScoutId, actorUserId)
        )
      );
    const disputedOrders = userOrders.filter((o) => o.fulfilmentStatus === 'Disputed');
    const openSellerOrders = userOrders.filter(
      (o) =>
        o.sellerScoutId === actorUserId &&
        o.fulfilmentStatus !== 'Delivered' &&
        o.fulfilmentStatus !== 'Completed' &&
        o.fulfilmentStatus !== 'Refunded'
    );
    if (disputedOrders.length > 0 || openSellerOrders.length > 0) {
      throw new AuthorizationError(
        `Account closure paused at obligation check: resolve ${disputedOrders.length} disputed order(s) and ${openSellerOrders.length} open Seller order(s) first.`,
        409,
        'OPEN_OBLIGATIONS_EXIST'
      );
    }

    // Step 1: Enter CLOSURE_PENDING
    await tx
      .update(users)
      .set({
        accountStatus: 'CLOSURE_PENDING',
        restrictionReason: closureReason,
        updatedAt: new Date(),
      })
      .where(eq(users.id, actorUserId));

    // Close owned Seller profile if not already closed
    const ownedSellerRows = await tx
      .select()
      .from(sellerProfiles)
      .where(eq(sellerProfiles.ownerUserId, actorUserId))
      .limit(1);
    if (ownedSellerRows[0]) {
      const sellerNorm = normalizeSellerStatus(ownedSellerRows[0].sellerStatus);
      if (sellerNorm !== 'CLOSED') {
        await tx
          .update(sellerProfiles)
          .set({ sellerStatus: 'CLOSED', updatedAt: new Date() })
          .where(eq(sellerProfiles.id, ownedSellerRows[0].id));
      }
    }

    // Pause active/draft Seller listings without deleting any financial or referral rows
    await tx
      .update(productListings)
      .set({ status: 'EXPIRED' })
      .where(
        and(
          eq(productListings.sellerScoutId, actorUserId),
          inArray(productListings.status, ['PUBLISHED', 'DRAFT'])
        )
      );

    // Revoke active Seller team memberships
    await tx
      .update(sellerTeamMembers)
      .set({ status: 'REVOKED', revokedAt: new Date() })
      .where(eq(sellerTeamMembers.userId, actorUserId));

    // NS-PRD10-019: Purge active shopping cart items and cancel active checkout sessions while preserving orders/ledger
    await tx.delete(cartItems).where(eq(cartItems.userId, actorUserId));
    await tx
      .update(checkoutSessions)
      .set({ status: 'CANCELLED', updatedAt: new Date() })
      .where(
        and(
          eq(checkoutSessions.userId, actorUserId),
          eq(checkoutSessions.status, 'ACTIVE')
        )
      );

    // NS-PRD11-016 (B5): Cancel pending Scouts List invitations and soft-terminate active relationships while preserving ancestry, events, orders & ledger
    const nowClose = new Date();
    const cancelledOnClose = await tx
      .update(scoutsListInvitations)
      .set({
        status: 'CANCELLED',
        cancellationReason: 'ACCOUNT_CLOSURE',
        respondedAt: nowClose,
      })
      .where(
        and(
          eq(scoutsListInvitations.status, 'PENDING'),
          or(
            eq(scoutsListInvitations.senderId, actorUserId),
            eq(scoutsListInvitations.recipientId, actorUserId)
          )
        )
      )
      .returning();

    const closedContacts = await tx
      .update(scoutsListContacts)
      .set({
        status: 'CLOSED',
        removedBy: actorUserId,
        removedAt: nowClose,
        terminationReason: 'ACCOUNT_CLOSED',
      })
      .where(
        and(
          eq(scoutsListContacts.status, 'ACTIVE'),
          or(
            eq(scoutsListContacts.ownerUserId, actorUserId),
            eq(scoutsListContacts.contactUserId, actorUserId)
          )
        )
      )
      .returning();

    if (closedContacts.length > 0 || cancelledOnClose.length > 0) {
      const historyRows: Array<{
        userId: string;
        otherUserId: string;
        relationshipId?: string | null;
        invitationId?: string | null;
        eventType: string;
        actorId: string;
        reason: string;
      }> = [];
      for (const c of closedContacts) {
        historyRows.push({
          userId: c.ownerUserId,
          otherUserId: c.contactUserId,
          relationshipId: c.id,
          eventType: 'RELATIONSHIP_CLOSED',
          actorId: actorUserId,
          reason: 'ACCOUNT_CLOSED',
        });
      }
      for (const ci of cancelledOnClose) {
        if (ci.recipientId) {
          historyRows.push({
            userId: ci.senderId,
            otherUserId: ci.recipientId,
            invitationId: ci.id,
            eventType: 'INVITATION_CANCELLED',
            actorId: actorUserId,
            reason: 'ACCOUNT_CLOSURE',
          });
        }
      }
      await recordRelationshipHistoryTx(tx, historyRows);
    }

    // Step 2: Finalize CLOSED while preserving users, referral_ancestry, events, orders, ledger
    await tx
      .update(users)
      .set({
        accountStatus: 'CLOSED',
        closedAt: nowClose,
        restrictionReason: closureReason,
        updatedAt: nowClose,
      })
      .where(eq(users.id, actorUserId));

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: actorUserId,
      action: 'ACCOUNT_CLOSED_VOLUNTARY',
      entityType: 'users',
      entityId: actorUserId,
      previousValue: { accountStatus: prevStatus },
      newValue: {
        accountStatus: 'CLOSURE_PENDING -> CLOSED',
        historicalRecordsPreserved: true,
      },
      reason: closureReason,
    });
  });
}

export async function submitGovernanceAppealForActor(
  actorUserId: string,
  input: {
    targetType: AppealTargetType;
    targetRecordId: string;
    appealReason: string;
    evidencePaths?: string[];
  }
): Promise<GovernanceAppealDTO> {
  const db = requireDb();

  const ctx = await loadDbAuthContext(actorUserId);
  if (!ctx || ctx.accountStatus === 'CLOSED') {
    throw new AuthorizationError('Authentication required on a non-closed account.', 403, 'FORBIDDEN');
  }
  if (!input.appealReason.trim()) {
    throw new AuthorizationError('Appeal reason is required.', 400, 'REASON_REQUIRED');
  }
  if (!isUuid(input.targetRecordId)) {
    throw new AuthorizationError('Valid target record UUID is required.', 400, 'INVALID_TARGET');
  }

  let originalReviewerId: string | null = null;
  if (input.targetType === 'VERIFICATION') {
    const vRows = await db
      .select()
      .from(verificationRecords)
      .where(eq(verificationRecords.id, input.targetRecordId))
      .limit(1);
    const vRec = vRows[0];
    if (!vRec || vRec.userId !== actorUserId) {
      throw new AuthorizationError('Verification record not found for your account.', 404, 'NOT_FOUND');
    }
    const vStatus = normalizeVerificationStatus(vRec.status);
    if (vStatus !== 'REJECTED' && vStatus !== 'REVOKED') {
      throw new AuthorizationError(
        'Formal verification appeals are available after a REJECTED or REVOKED decision.',
        409,
        'APPEAL_NOT_ELIGIBLE'
      );
    }
    if (vRec.reviewedAt) {
      const appealDeadlineMs =
        vRec.reviewedAt.getTime() + VERIFICATION_SLA_TARGETS.appealWindowDays * 24 * 60 * 60 * 1000;
      if (Date.now() > appealDeadlineMs) {
        throw new AuthorizationError(
          `The ${VERIFICATION_SLA_TARGETS.appealWindowDays}-day verification appeal window has elapsed.`,
          409,
          'APPEAL_WINDOW_EXPIRED'
        );
      }
    }
    const priorAppeals = await db
      .select({ id: governanceAppeals.id, createdAt: governanceAppeals.createdAt })
      .from(governanceAppeals)
      .where(
        and(
          eq(governanceAppeals.appellantUserId, actorUserId),
          eq(governanceAppeals.targetType, 'VERIFICATION'),
          eq(governanceAppeals.targetRecordId, input.targetRecordId)
        )
      );
    const decisionCutoff = vRec.reviewedAt?.getTime() ?? 0;
    if (priorAppeals.some((a) => a.createdAt.getTime() >= decisionCutoff)) {
      throw new AuthorizationError(
        'You have already filed the maximum 1 formal appeal for this verification decision.',
        409,
        'APPEAL_ALREADY_FILED'
      );
    }
    originalReviewerId = vRec.reviewedBy;
  } else if (input.targetType === 'RESTRICTION') {
    const rRows = await db
      .select()
      .from(capabilityRestrictions)
      .where(eq(capabilityRestrictions.id, input.targetRecordId))
      .limit(1);
    if (!rRows[0] || rRows[0].userId !== actorUserId) {
      throw new AuthorizationError('Restriction record not found for your account.', 404, 'NOT_FOUND');
    }
    originalReviewerId = rRows[0].imposedBy;
  }

  const [created] = await db
    .insert(governanceAppeals)
    .values({
      appellantUserId: actorUserId,
      targetType: input.targetType,
      targetRecordId: input.targetRecordId,
      originalReviewerId,
      appealReason: input.appealReason.trim(),
      evidencePaths: Array.isArray(input.evidencePaths) ? input.evidencePaths : [],
      status: 'OPEN',
    })
    .returning();

  await db.insert(auditLogs).values({
    actorId: actorUserId,
    affectedUserId: actorUserId,
    action: 'GOVERNANCE_APPEAL_SUBMITTED',
    entityType: 'governance_appeals',
    entityId: created.id,
    newValue: { targetType: input.targetType, targetRecordId: input.targetRecordId },
    reason: input.appealReason.trim(),
  });

  const scoutRows = await db
    .select()
    .from(scoutProfiles)
    .where(eq(scoutProfiles.userId, actorUserId))
    .limit(1);

  return {
    id: created.id,
    appellantUserId: created.appellantUserId,
    appellantHandle: scoutRows[0]?.username || 'scout',
    targetType: created.targetType as AppealTargetType,
    targetRecordId: created.targetRecordId,
    originalReviewerId: created.originalReviewerId,
    originalReviewerHandle: null,
    appealReason: created.appealReason,
    evidencePaths: created.evidencePaths,
    status: 'OPEN',
    appealsOfficerId: null,
    appealsOfficerHandle: null,
    decisionNotes: null,
    createdAt: created.createdAt.toISOString(),
    resolvedAt: null,
  };
}

// ============================================================================
// ADMIN GOVERNANCE, MAKER-CHECKER & APPEALS CONSOLE (100% POSTGRESQL)
// ============================================================================

export async function getAdminConsoleSnapshot(actorUserId: string) {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ALL_PLATFORM_ADMIN_ROLES);

  const allVerifs = await db
    .select()
    .from(verificationRecords)
    .orderBy(desc(verificationRecords.createdAt));
  const allUsers = await db.select().from(users).orderBy(desc(users.createdAt));
  const allScouts = await db.select().from(scoutProfiles);
  const allSellers = await db.select().from(sellerProfiles);
  const allAncestry = await db.select().from(referralAncestry);
  const allAdmins = await db.select().from(platformAdminRoles);
  const allAbuse = await db.select().from(abuseReports).orderBy(desc(abuseReports.createdAt));
  const allAudit = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt));
  const allLedger = await db.select().from(commissionLedgerEntries);
  const allListingsRows = await db
    .select()
    .from(productListings)
    .orderBy(desc(productListings.updatedAt), desc(productListings.createdAt));

  let allRestrictions: Array<typeof capabilityRestrictions.$inferSelect> = [];
  let allMakerChecker: Array<typeof makerCheckerRequests.$inferSelect> = [];
  let allAppeals: Array<typeof governanceAppeals.$inferSelect> = [];
  let allRecoveries: Array<typeof accountRecoveryRequests.$inferSelect> = [];

  try {
    allRestrictions = await db
      .select()
      .from(capabilityRestrictions)
      .orderBy(desc(capabilityRestrictions.createdAt));
    allMakerChecker = await db
      .select()
      .from(makerCheckerRequests)
      .orderBy(desc(makerCheckerRequests.createdAt));
    allAppeals = await db
      .select()
      .from(governanceAppeals)
      .orderBy(desc(governanceAppeals.createdAt));
    allRecoveries = await db
      .select()
      .from(accountRecoveryRequests)
      .orderBy(desc(accountRecoveryRequests.createdAt));
  } catch {
    // Graceful if Section 9 or Module 4 tables unavailable in test env
  }

  const userMap = new Map(allUsers.map((u) => [u.id, u]));
  const scoutMap = new Map(allScouts.map((s) => [s.userId, s]));
  const sellerById = new Map(allSellers.map((s) => [s.id, s]));
  const sellerByOwner = new Map(allSellers.map((s) => [s.ownerUserId, s]));
  const ancestrySet = new Set(allAncestry.map((a) => a.scoutUserId));
  const adminMap = new Map(allAdmins.map((a) => [a.userId, normalizeAdminRole(a.adminRole)]));

  const verificationQueue = allVerifs.map((v) => {
    const scout = scoutMap.get(v.userId);
    const seller = v.sellerProfileId ? sellerById.get(v.sellerProfileId) : null;
    return {
      id: v.id,
      userId: v.userId,
      sellerProfileId: v.sellerProfileId,
      category: v.category as VerificationCategory,
      classification: (v.classification as SellerClassification) || 'INDIVIDUAL',
      documentType: v.documentType ?? null,
      status: normalizeVerificationStatus(v.status),
      evidencePaths: v.evidencePaths,
      resubmissionCount: Number(v.resubmissionCount ?? 0),
      rejectionCategory: v.rejectionCategory ?? null,
      escalatedAt: v.escalatedAt?.toISOString() ?? null,
      slaDueAt: v.slaDueAt?.toISOString() ?? null,
      reviewerNotes: v.reviewerNotes,
      reviewedBy: v.reviewedBy,
      submittedAt: v.submittedAt?.toISOString() ?? null,
      reviewedAt: v.reviewedAt?.toISOString() ?? null,
      username: scout?.username || 'unknown',
      displayName: scout?.displayName || 'Unknown User',
      avatarUrl: scout?.avatarUrl ?? null,
      email: userMap.get(v.userId)?.email || '',
      sellerName: seller?.sellerName || null,
      sellerType: seller?.sellerType || null,
      sellerClassification: seller?.sellerClassification || null,
      sellerStatus: seller ? normalizeSellerStatus(seller.sellerStatus) : null,
      sellerOwnerUserId: seller?.ownerUserId ?? v.userId,
    };
  });

  const managedUsers = allUsers.map((u) => {
    const scout = scoutMap.get(u.id);
    const seller = sellerByOwner.get(u.id) ?? null;
    const ledgerCount = allLedger.filter((l) => l.beneficiaryScoutId === u.id).length;
    return {
      userId: u.id,
      email: u.email,
      username: scout?.username || '',
      displayName: scout?.displayName || '',
      avatarUrl: scout?.avatarUrl ?? null,
      accountStatus: normalizeAccountStatus(u.accountStatus),
      restrictionReason: u.restrictionReason,
      closedAt: u.closedAt?.toISOString() ?? null,
      sellerProfileId: seller?.id || null,
      sellerName: seller?.sellerName || null,
      sellerClassification: seller?.sellerClassification || null,
      isStorePaused: Boolean(seller?.isStorePaused),
      sellerStatus: seller ? normalizeSellerStatus(seller.sellerStatus) : null,
      subscriptionPlan: seller?.subscriptionPlan || null,
      subscriptionStatus: seller ? normalizeSubscriptionStatus(seller.subscriptionStatus) : null,
      gracePeriodEndsAt: seller?.gracePeriodEndsAt?.toISOString() ?? null,
      cancelAtPeriodEnd: Boolean(seller?.cancelAtPeriodEnd),
      scheduledDowngradePlan: seller?.scheduledDowngradePlan || null,
      adminRole: adminMap.get(u.id) ?? null,
      hasPermanentAncestry: ancestrySet.has(u.id),
      ledgerEntriesCount: ledgerCount,
    };
  });

  return {
    adminUserId: actorUserId,
    adminRole: ctx!.adminRole ?? null,
    verifications: verificationQueue,
    users: managedUsers,
    restrictions: allRestrictions.map((r) => ({
      id: r.id,
      userId: r.userId,
      userHandle: scoutMap.get(r.userId)?.username || 'user',
      scope: r.scope as RestrictionScope,
      capabilityCode: r.capabilityCode as CapabilityCode,
      resourceId: r.resourceId,
      reason: r.reason,
      status: r.status as 'ACTIVE' | 'LIFTED',
      imposedBy: r.imposedBy,
      imposedByHandle: scoutMap.get(r.imposedBy)?.username || 'admin',
      expiresAt: r.expiresAt?.toISOString() ?? null,
      createdAt: r.createdAt.toISOString(),
      liftedAt: r.liftedAt?.toISOString() ?? null,
    })),
    makerCheckerRequests: allMakerChecker.map((m) => ({
      id: m.id,
      actionType: m.actionType as MakerCheckerActionType,
      targetUserId: m.targetUserId,
      targetHandle: scoutMap.get(m.targetUserId)?.username || 'user',
      targetEntityId: m.targetEntityId,
      payload: m.payload,
      reason: m.reason,
      status: m.status as MakerCheckerRequestDTO['status'],
      makerId: m.makerId,
      makerHandle: scoutMap.get(m.makerId)?.username || 'maker',
      checkerId: m.checkerId,
      checkerHandle: m.checkerId ? scoutMap.get(m.checkerId)?.username || 'checker' : null,
      checkerNotes: m.checkerNotes,
      createdAt: m.createdAt.toISOString(),
      decidedAt: m.decidedAt?.toISOString() ?? null,
    })),
    governanceAppeals: allAppeals.map((a) => ({
      id: a.id,
      appellantUserId: a.appellantUserId,
      appellantHandle: scoutMap.get(a.appellantUserId)?.username || 'user',
      targetType: a.targetType as AppealTargetType,
      targetRecordId: a.targetRecordId,
      originalReviewerId: a.originalReviewerId,
      originalReviewerHandle: a.originalReviewerId
        ? scoutMap.get(a.originalReviewerId)?.username || 'officer'
        : null,
      appealReason: a.appealReason,
      evidencePaths: a.evidencePaths,
      status: a.status as GovernanceAppealDTO['status'],
      appealsOfficerId: a.appealsOfficerId,
      appealsOfficerHandle: a.appealsOfficerId
        ? scoutMap.get(a.appealsOfficerId)?.username || 'appeals_officer'
        : null,
      decisionNotes: a.decisionNotes,
      createdAt: a.createdAt.toISOString(),
      resolvedAt: a.resolvedAt?.toISOString() ?? null,
    })),
    abuseReports: allAbuse.map((r) => ({
      id: r.id,
      reporterId: r.reporterId,
      reporterHandle: scoutMap.get(r.reporterId)?.username || 'user',
      reportedUserId: r.reportedUserId,
      reportedHandle: scoutMap.get(r.reportedUserId)?.username || 'user',
      referralEventId: r.referralEventId,
      invitationId: r.invitationId ?? null,
      category: r.category || 'Other policy violation',
      reason: r.reason,
      description: r.description,
      riskLevel: (r.riskLevel || 'LOW') as AbuseReportRiskLevel,
      evidencePaths: Array.isArray(r.evidencePaths) ? r.evidencePaths : [],
      adminNotes: r.adminNotes ?? null,
      status: r.status,
      resolvedBy: r.resolvedBy,
      createdAt: r.createdAt.toISOString(),
      resolvedAt: r.resolvedAt?.toISOString() ?? null,
    })),
    auditLogs: allAudit.map((l) => ({
      id: l.id,
      actorId: l.actorId,
      actorHandle: l.actorId ? scoutMap.get(l.actorId)?.username || 'admin' : 'system',
      affectedUserId: l.affectedUserId,
      affectedHandle: scoutMap.get(l.affectedUserId)?.username || 'user',
      action: l.action,
      entityType: l.entityType,
      entityId: l.entityId,
      previousValue: (l.previousValue as Record<string, unknown> | null) ?? null,
      newValue: (l.newValue as Record<string, unknown> | null) ?? null,
      reason: l.reason,
      createdAt: l.createdAt.toISOString(),
    })),
    categories: await getListingCategories({ includeInactive: true }),
    policies:
      ctx!.adminRole === 'SUPER_ADMIN' || ctx!.adminRole === 'PLATFORM_ADMIN'
        ? await getAllPlatformPoliciesForAdmin(db)
        : [],
    helpArticles:
      ctx!.adminRole === 'SUPER_ADMIN' || ctx!.adminRole === 'PLATFORM_ADMIN'
        ? await getAllHelpArticlesForAdmin(db)
        : [],
    recoveryRequests:
      ctx!.adminRole === 'SUPER_ADMIN' ||
      ctx!.adminRole === 'SUPPORT_OFFICER' ||
      ctx!.adminRole === 'TRUST_AND_SAFETY' ||
      ctx!.adminRole === 'ANALYST_VIEWER'
        ? allRecoveries.map((r) => ({
            id: r.id,
            targetUserId: r.targetUserId ?? null,
            targetHandle: r.targetUserId ? scoutMap.get(r.targetUserId)?.username || null : null,
            claimedEmail: r.claimedEmail,
            claimedUsername: r.claimedUsername ?? null,
            contactEmailForUpdates: r.contactEmailForUpdates,
            reason: r.reason,
            evidencePaths: r.evidencePaths,
            status: r.status as AccountRecoveryRequestDTO['status'],
            reviewedBy: r.reviewedBy ?? null,
            reviewedByHandle: r.reviewedBy ? scoutMap.get(r.reviewedBy)?.username || 'officer' : null,
            reviewerNotes: r.reviewerNotes ?? null,
            reviewedAt: r.reviewedAt?.toISOString() ?? null,
            approvedBy: r.approvedBy ?? null,
            approvedByHandle: r.approvedBy ? scoutMap.get(r.approvedBy)?.username || 'officer' : null,
            approvalNotes: r.approvalNotes ?? null,
            approvedAt: r.approvedAt?.toISOString() ?? null,
            createdAt: r.createdAt.toISOString(),
          }))
        : [],
    listings: allListingsRows.map((l): AdminManagedListingRow => ({
      id: l.id,
      productId: l.productId,
      title: l.title,
      shortDescription: l.shortDescription ?? null,
      category: l.category,
      subcategory: l.subcategory ?? null,
      brand: l.brand ?? null,
      modelNumber: l.modelNumber ?? null,
      condition: l.condition || 'NEW',
      priceKobo: Number(l.priceKobo),
      deliveryFeeKobo: Number(l.deliveryFeeKobo),
      stock: l.stock,
      availabilityStatus: (l.availabilityStatus || 'IN_STOCK') as ListingAvailabilityStatus,
      status: l.status as ProductListing['status'],
      moderationStatus: (l.moderationStatus || 'APPROVED') as ListingModerationStatus,
      moderationNotes: l.moderationNotes ?? null,
      moderatedBy: l.moderatedBy ?? null,
      moderatedAt: l.moderatedAt?.toISOString() ?? null,
      sellerProfileId: l.sellerProfileId,
      sellerScoutId: l.sellerScoutId,
      sellerName: l.sellerName,
      sellerHandle: scoutMap.get(l.sellerScoutId)?.username || 'seller',
      sellerCity: l.sellerCity,
      imageUrl: l.imageUrl,
      daysRemaining: computeLiveDaysRemaining(l.expiresAt, l.status),
      expiresAt: l.expiresAt?.toISOString() ?? null,
      publishedAt: l.publishedAt?.toISOString() ?? null,
      createdAt: l.createdAt.toISOString(),
      updatedAt: l.updatedAt.toISOString(),
    })),
    referralModerationEvents: await (async () => {
      try {
        const flaggedIds = new Set(
          allAbuse.map((a) => a.referralEventId).filter((id): id is string => Boolean(id))
        );
        const recentRefs = await db
          .select()
          .from(productReferralEvents)
          .orderBy(desc(productReferralEvents.createdAt))
          .limit(60);
        return recentRefs
          .filter(
            (r) =>
              flaggedIds.has(r.id) ||
              r.lifecycleStatus === 'RESTRICTED' ||
              r.messageModerationStatus === 'REVIEW_REQUIRED' ||
              r.messageModerationStatus === 'BLOCKED'
          )
          .map((r) => ({
            id: r.id,
            productListingId: r.productListingId,
            senderScoutId: r.senderScoutId,
            senderHandle: scoutMap.get(r.senderScoutId)?.username || 'scout',
            recipientHandle: r.recipientScoutId
              ? scoutMap.get(r.recipientScoutId)?.username || 'scout'
              : 'external_link',
            channel: r.channel,
            note: r.note,
            lifecycleStatus: r.lifecycleStatus,
            messageModerationStatus: r.messageModerationStatus,
            restrictionReason: r.restrictionReason ?? null,
            restrictedAt: r.restrictedAt?.toISOString() ?? null,
            createdAt: r.createdAt.toISOString(),
          }));
      } catch {
        return [];
      }
    })(),
  };
}

// NS-PRD8-016: Admin listing moderation (APPROVE / REQUEST_CHANGES / REJECT / SUSPEND / REINSTATE)
export async function adminModerateListing(
  actorUserId: string,
  input: {
    listingId: string;
    decision: 'APPROVE' | 'REQUEST_CHANGES' | 'REJECT' | 'SUSPEND' | 'REINSTATE';
    notes: string;
  }
): Promise<AdminManagedListingRow> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['PLATFORM_ADMIN', 'TRUST_AND_SAFETY']);

  const listingId = input.listingId.trim();
  const notes = input.notes.trim();
  if (!listingId) {
    throw new AuthorizationError('Listing ID is required.', 400, 'LISTING_ID_REQUIRED');
  }
  if (
    input.decision !== 'APPROVE' &&
    input.decision !== 'REQUEST_CHANGES' &&
    input.decision !== 'REJECT' &&
    input.decision !== 'SUSPEND' &&
    input.decision !== 'REINSTATE'
  ) {
    throw new AuthorizationError('Unsupported moderation decision.', 400, 'INVALID_DECISION');
  }
  if (
    (input.decision === 'REQUEST_CHANGES' ||
      input.decision === 'REJECT' ||
      input.decision === 'SUSPEND') &&
    notes.length < 5
  ) {
    throw new AuthorizationError(
      'Moderation notes (at least 5 characters) are required when requesting changes, rejecting, or suspending a listing.',
      400,
      'NOTES_REQUIRED'
    );
  }

  const now = new Date();

  const updated = await db.transaction(async (tx) => {
    const [current] = await tx
      .select()
      .from(productListings)
      .where(eq(productListings.id, listingId))
      .limit(1);

    if (!current) {
      throw new AuthorizationError('Listing not found.', 404, 'LISTING_NOT_FOUND');
    }

    let nextModerationStatus: ListingModerationStatus =
      (current.moderationStatus as ListingModerationStatus) || 'APPROVED';
    let nextStatus = current.status;
    let nextExpiresAt = current.expiresAt;
    let nextPublishedAt = current.publishedAt;

    if (input.decision === 'APPROVE' || input.decision === 'REINSTATE') {
      nextModerationStatus = 'APPROVED';
      if (current.status === 'SUSPENDED') {
        nextStatus = 'PUBLISHED';
      }
      if (nextStatus === 'PUBLISHED' && (!nextExpiresAt || nextExpiresAt.getTime() <= now.getTime())) {
        nextPublishedAt = nextPublishedAt ?? now;
        nextExpiresAt = computeListingExpiryDate(now, 10);
      }
    } else if (input.decision === 'REQUEST_CHANGES') {
      nextModerationStatus = 'CHANGES_REQUIRED';
    } else if (input.decision === 'REJECT') {
      nextModerationStatus = 'REJECTED';
      if (current.status === 'PUBLISHED') {
        nextStatus = 'SUSPENDED';
      }
    } else if (input.decision === 'SUSPEND') {
      nextModerationStatus = 'REJECTED';
      nextStatus = 'SUSPENDED';
    }

    const [saved] = await tx
      .update(productListings)
      .set({
        moderationStatus: nextModerationStatus,
        moderationNotes: notes || (input.decision === 'APPROVE' ? 'Approved by moderation review.' : null),
        moderatedBy: actorUserId,
        moderatedAt: now,
        status: nextStatus,
        publishedAt: nextPublishedAt,
        expiresAt: nextExpiresAt,
        daysRemaining: computeLiveDaysRemaining(nextExpiresAt, nextStatus, now),
        updatedAt: now,
      })
      .where(eq(productListings.id, current.id))
      .returning();

    await tx.insert(listingHistory).values({
      listingId: current.id,
      productId: current.productId,
      sellerProfileId: current.sellerProfileId,
      actorUserId,
      actorRole: ctx!.adminRole ?? 'ADMIN',
      eventType: `MODERATED_${input.decision}`,
      beforeSnapshot: {
        status: current.status,
        moderationStatus: current.moderationStatus,
        moderationNotes: current.moderationNotes,
      },
      afterSnapshot: {
        status: saved.status,
        moderationStatus: saved.moderationStatus,
        moderationNotes: saved.moderationNotes,
      },
      reason: notes || `Admin moderation decision: ${input.decision}`,
    });

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: current.sellerScoutId,
      action: `LISTING_MODERATION_${input.decision}`,
      entityType: 'product_listings',
      entityId: null,
      previousValue: {
        listingId: current.id,
        status: current.status,
        moderationStatus: current.moderationStatus,
      },
      newValue: {
        listingId: saved.id,
        status: saved.status,
        moderationStatus: saved.moderationStatus,
      },
      reason: notes || `Admin ${input.decision} listing "${current.title}"`,
    });

    const notifyTitles: Record<typeof input.decision, string> = {
      APPROVE: 'Listing Approved',
      REINSTATE: 'Listing Reinstated',
      REQUEST_CHANGES: 'Listing Requires Edits',
      REJECT: 'Listing Moderation Rejected',
      SUSPEND: 'Listing Suspended',
    };

    await tx.insert(notifications).values({
      userId: current.sellerScoutId,
      category: 'SELLER',
      title: notifyTitles[input.decision],
      body:
        notes
          ? `"${current.title}": ${notes}`
          : `"${current.title}" moderation status is now ${nextModerationStatus.replace(/_/g, ' ')}.`,
      actionUrl: '/seller/listings',
    });

    return saved;
  });

  invalidateSellerDashboardCache(updated.sellerProfileId);

  const [scoutRow] = await db
    .select({ username: scoutProfiles.username })
    .from(scoutProfiles)
    .where(eq(scoutProfiles.userId, updated.sellerScoutId))
    .limit(1);

  return {
    id: updated.id,
    productId: updated.productId,
    title: updated.title,
    shortDescription: updated.shortDescription ?? null,
    category: updated.category,
    subcategory: updated.subcategory ?? null,
    brand: updated.brand ?? null,
    modelNumber: updated.modelNumber ?? null,
    condition: updated.condition || 'NEW',
    priceKobo: Number(updated.priceKobo),
    deliveryFeeKobo: Number(updated.deliveryFeeKobo),
    stock: updated.stock,
    availabilityStatus: (updated.availabilityStatus || 'IN_STOCK') as ListingAvailabilityStatus,
    status: updated.status as ProductListing['status'],
    moderationStatus: (updated.moderationStatus || 'APPROVED') as ListingModerationStatus,
    moderationNotes: updated.moderationNotes ?? null,
    moderatedBy: updated.moderatedBy ?? null,
    moderatedAt: updated.moderatedAt?.toISOString() ?? null,
    sellerProfileId: updated.sellerProfileId,
    sellerScoutId: updated.sellerScoutId,
    sellerName: updated.sellerName,
    sellerHandle: scoutRow?.username || 'seller',
    sellerCity: updated.sellerCity,
    imageUrl: updated.imageUrl,
    daysRemaining: computeLiveDaysRemaining(updated.expiresAt, updated.status),
    expiresAt: updated.expiresAt?.toISOString() ?? null,
    publishedAt: updated.publishedAt?.toISOString() ?? null,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  };
}

// NS-VER-003, NS-SEL-040..046 & NS-GOV-001: Verification officer review with SLA escalation, rejection taxonomy, revocation & audit trail
export async function adminReviewVerification(
  actorUserId: string,
  input: {
    verificationId: string;
    decision: 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED' | 'ACTION_REQUIRED' | 'REVOKED' | 'APPROVED';
    reviewerNotes: string;
    rejectionCategory?: 'CORRECTABLE' | 'PROHIBITED_INELIGIBLE' | null;
    escalate?: boolean;
  }
) {
  const db = requireDb();

  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['VERIFICATION_OFFICER', 'PLATFORM_ADMIN']);

  const canonicalDecision = normalizeVerificationStatus(input.decision);
  if (
    canonicalDecision !== 'UNDER_REVIEW' &&
    canonicalDecision !== 'VERIFIED' &&
    canonicalDecision !== 'REJECTED' &&
    canonicalDecision !== 'ACTION_REQUIRED' &&
    canonicalDecision !== 'REVOKED'
  ) {
    throw new AuthorizationError('Unsupported verification decision.', 400, 'INVALID_DECISION');
  }

  if (!input.reviewerNotes.trim() && canonicalDecision !== 'UNDER_REVIEW') {
    throw new AuthorizationError('Mandatory reviewer notes are required.', 400, 'NOTES_REQUIRED');
  }
  if (!isUuid(input.verificationId)) {
    throw new AuthorizationError('Verification record not found.', 404, 'VERIFICATION_NOT_FOUND');
  }

  return db.transaction(async (tx) => {
    const rows = await tx
      .select()
      .from(verificationRecords)
      .where(eq(verificationRecords.id, input.verificationId))
      .limit(1);
    const verif = rows[0];
    if (!verif) {
      throw new AuthorizationError('Verification record not found.', 404, 'VERIFICATION_NOT_FOUND');
    }

    let targetOwnerId = verif.userId;
    let sellerRow: typeof sellerProfiles.$inferSelect | undefined;
    if (verif.sellerProfileId) {
      const sRows = await tx
        .select()
        .from(sellerProfiles)
        .where(eq(sellerProfiles.id, verif.sellerProfileId))
        .limit(1);
      sellerRow = sRows[0];
      if (sellerRow) {
        targetOwnerId = sellerRow.ownerUserId;
      }
    }

    // Separation of duties: prevent officers from reviewing/approving own Seller or KYC application
    assertCanReviewVerification(actorUserId, verif.userId);
    assertCanReviewVerification(actorUserId, targetOwnerId);

    const prevStatus = normalizeVerificationStatus(verif.status);
    try {
      if (prevStatus === 'SUBMITTED' && canonicalDecision !== 'UNDER_REVIEW') {
        transitions.verification('SUBMITTED', 'UNDER_REVIEW');
        transitions.verification('UNDER_REVIEW', canonicalDecision);
      } else if (prevStatus !== canonicalDecision) {
        transitions.verification(prevStatus, canonicalDecision);
      }
    } catch (err) {
      if (err instanceof InvalidTransitionError) {
        throw new AuthorizationError(err.message, 409, 'INVALID_STATUS_TRANSITION');
      }
      throw err;
    }

    const now = new Date();
    const notes =
      input.reviewerNotes.trim() ||
      (input.escalate
        ? 'Escalated for senior verification review (5 business days SLA)'
        : canonicalDecision === 'UNDER_REVIEW'
          ? 'Claimed for Verification Officer review'
          : '');

    const rejectionCategory =
      canonicalDecision === 'REJECTED' || canonicalDecision === 'ACTION_REQUIRED'
        ? input.rejectionCategory || 'CORRECTABLE'
        : null;

    const escalatedAt = input.escalate ? now : verif.escalatedAt;
    const slaDueAt = input.escalate
      ? addBusinessDays(now, VERIFICATION_SLA_TARGETS.escalatedReviewBusinessDays)
      : canonicalDecision === 'UNDER_REVIEW'
        ? verif.slaDueAt ?? addBusinessDays(now, VERIFICATION_SLA_TARGETS.initialReviewBusinessDays)
        : null;

    const [updated] = await tx
      .update(verificationRecords)
      .set({
        status: canonicalDecision,
        rejectionCategory,
        escalatedAt,
        slaDueAt,
        reviewerNotes: notes,
        reviewedBy: actorUserId,
        reviewedAt: now,
        updatedAt: now,
      })
      .where(eq(verificationRecords.id, verif.id))
      .returning();

    if (verif.category === 'SELLER' && sellerRow && canonicalDecision === 'VERIFIED') {
      const prevSellerStatus = normalizeSellerStatus(sellerRow.sellerStatus);
      if (prevSellerStatus === 'ACTIVATION_PENDING' || prevSellerStatus === 'RESTRICTED') {
        transitions.seller(prevSellerStatus, 'ACTIVE');
        await tx
          .update(sellerProfiles)
          .set({ sellerStatus: 'ACTIVE', updatedAt: now })
          .where(eq(sellerProfiles.id, sellerRow.id));
      }
    }

    if (verif.category === 'SELLER' && sellerRow && canonicalDecision === 'REVOKED') {
      const prevSellerStatus = normalizeSellerStatus(sellerRow.sellerStatus);
      if (prevSellerStatus === 'ACTIVE' || prevSellerStatus === 'ACTIVATION_PENDING') {
        await tx
          .update(sellerProfiles)
          .set({ sellerStatus: 'RESTRICTED', updatedAt: now })
          .where(eq(sellerProfiles.id, sellerRow.id));
      }
      await tx
        .update(productListings)
        .set({ status: 'SUSPENDED' })
        .where(
          and(
            eq(productListings.sellerProfileId, sellerRow.id),
            eq(productListings.status, 'PUBLISHED')
          )
        );
    }

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: verif.userId,
      action: input.escalate ? 'VERIFICATION_ESCALATED' : `VERIFICATION_${canonicalDecision}`,
      entityType: 'verification_records',
      entityId: verif.id,
      previousValue: { status: prevStatus, category: verif.category },
      newValue: {
        status: canonicalDecision,
        category: verif.category,
        rejectionCategory,
        escalated: Boolean(input.escalate),
      },
      reason: notes,
    });

    await tx.insert(notifications).values({
      userId: verif.userId,
      category: 'TRUST',
      title: input.escalate
        ? `${verif.category} verification escalated`
        : `${verif.category} verification ${canonicalDecision}`,
      body: notes,
      actionUrl: '/settings',
      isRead: false,
    });

    return updated;
  });
}

// NS-ACC-016: Transactional helper to place all currently PENDING commissions for a user ON_HOLD
// Preserves all existing ledger rows and permanent referral_ancestry intact (append-only).
type DbTransactionClient = Parameters<Parameters<NairaScoutDb['transaction']>[0]>[0];

async function placeUserPendingCommissionsOnHoldTx(
  tx: DbTransactionClient,
  targetUserId: string,
  descriptionPrefix: string
): Promise<{
  heldEntriesCount: number;
  heldTotalKobo: number;
  heldReferences: string[];
}> {
  const allEntries = await tx
    .select()
    .from(commissionLedgerEntries)
    .where(eq(commissionLedgerEntries.beneficiaryScoutId, targetUserId))
    .orderBy(asc(commissionLedgerEntries.createdAt));

  const latestByChain = new Map<
    string,
    { root: typeof commissionLedgerEntries.$inferSelect; latestStatus: string }
  >();

  for (const entry of allEntries) {
    const chainKey = entry.linkedToReference || entry.reference;
    const existing = latestByChain.get(chainKey);
    if (!existing) {
      latestByChain.set(chainKey, { root: entry, latestStatus: entry.status });
    } else {
      existing.latestStatus = entry.status;
    }
  }

  const pendingRoots = Array.from(latestByChain.values())
    .filter((item) => item.latestStatus === 'Pending')
    .map((item) => item.root);

  let heldTotalKobo = 0;
  const heldReferences: string[] = [];

  for (const root of pendingRoots) {
    const amountKobo = Number(root.amountKobo);
    heldTotalKobo += amountKobo;
    heldReferences.push(root.reference);
    await tx.insert(commissionLedgerEntries).values({
      reference: `${root.reference}-HOLD`,
      orderId: root.orderId,
      referralEventId: root.referralEventId,
      beneficiaryScoutId: root.beneficiaryScoutId,
      generation: root.generation,
      fractionLabel: root.fractionLabel,
      amountKobo,
      status: 'On Hold',
      ruleVersion: COMMISSION_RULE_VERSION,
      description: `${descriptionPrefix} (${root.reference})`,
      linkedToReference: root.reference,
    });
  }

  return {
    heldEntriesCount: pendingRoots.length,
    heldTotalKobo,
    heldReferences,
  };
}

// NS-GOV-002 & NS-ACC-016: Granular capability restriction impose/lift with automatic ON_HOLD on FRAUD_INVESTIGATION
export async function adminManageRestriction(
  actorUserId: string,
  input:
    | {
        operation: 'IMPOSE';
        targetUserId: string;
        scope: RestrictionScope;
        capabilityCode: CapabilityCode;
        reasonCategory?: GovernanceReasonCategory;
        reason: string;
        expiresInDays?: number | null;
      }
    | {
        operation: 'LIFT';
        restrictionId: string;
        reason: string;
      }
) {
  const db = requireDb();
  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['TRUST_AND_SAFETY', 'PLATFORM_ADMIN']);

  if (!input.reason.trim()) {
    throw new AuthorizationError('Documented governance reason is required.', 400, 'REASON_REQUIRED');
  }
  const reason = input.reason.trim();

  if (input.operation === 'LIFT') {
    if (!isUuid(input.restrictionId)) {
      throw new AuthorizationError('Restriction record not found.', 404, 'NOT_FOUND');
    }
    await db.transaction(async (tx) => {
      const rows = await tx
        .select()
        .from(capabilityRestrictions)
        .where(eq(capabilityRestrictions.id, input.restrictionId))
        .limit(1);
      const existing = rows[0];
      if (!existing || existing.status === 'LIFTED') {
        throw new AuthorizationError('Active restriction not found.', 404, 'NOT_FOUND');
      }
      await tx
        .update(capabilityRestrictions)
        .set({ status: 'LIFTED', liftedAt: new Date(), liftedBy: actorUserId })
        .where(eq(capabilityRestrictions.id, existing.id));

      await tx.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: existing.userId,
        action: 'CAPABILITY_RESTRICTION_LIFTED',
        entityType: 'capability_restrictions',
        entityId: existing.id,
        previousValue: { status: 'ACTIVE', capabilityCode: existing.capabilityCode },
        newValue: { status: 'LIFTED' },
        reason,
      });
    });
    return;
  }

  if (!isUuid(input.targetUserId)) {
    throw new AuthorizationError('Target user not found.', 404, 'USER_NOT_FOUND');
  }

  const reasonCategory: GovernanceReasonCategory = input.reasonCategory ?? 'GENERAL';

  await db.transaction(async (tx) => {
    const expiresAt =
      input.expiresInDays && input.expiresInDays > 0
        ? new Date(Date.now() + input.expiresInDays * 24 * 60 * 60 * 1000)
        : null;

    const [created] = await tx
      .insert(capabilityRestrictions)
      .values({
        userId: input.targetUserId,
        scope: input.scope,
        capabilityCode: input.capabilityCode,
        reason,
        status: 'ACTIVE',
        imposedBy: actorUserId,
        expiresAt,
      })
      .returning();

    let holdResult = {
      heldEntriesCount: 0,
      heldTotalKobo: 0,
      heldReferences: [] as string[],
    };

    if (reasonCategory === 'FRAUD_INVESTIGATION') {
      holdResult = await placeUserPendingCommissionsOnHoldTx(
        tx,
        input.targetUserId,
        `Fraud investigation hold: ${reason}`
      );
    }

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: input.targetUserId,
      action: 'CAPABILITY_RESTRICTION_IMPOSED',
      entityType: 'capability_restrictions',
      entityId: created.id,
      previousValue: { restrictionActive: false },
      newValue: {
        scope: input.scope,
        capabilityCode: input.capabilityCode,
        reasonCategory,
        heldCommissionsCount: holdResult.heldEntriesCount,
        heldCommissionsKobo: holdResult.heldTotalKobo,
        expiresAt: expiresAt?.toISOString() ?? null,
      },
      reason,
    });

    await tx.insert(notifications).values({
      userId: input.targetUserId,
      category: 'TRUST',
      title: `Capability Restricted: ${input.capabilityCode}`,
      body:
        holdResult.heldEntriesCount > 0
          ? `${reason}. ${holdResult.heldEntriesCount} pending commission entry(s) have been placed On Hold pending review. You may submit an independent appeal from Account Settings.`
          : `${reason}. You may submit an independent appeal from Account Settings if you believe this is in error.`,
      actionUrl: '/settings',
      isRead: false,
    });
  });
}

// NS-GOV-002 & NS-ACC-016: Account/Seller/Subscription governance status enforcement & fraud ON_HOLD placement
export async function adminApplyUserAction(
  actorUserId: string,
  input: {
    targetUserId: string;
    actionType:
      | 'SET_ACCOUNT_STATUS'
      | 'SET_SELLER_STATUS'
      | 'SET_SUBSCRIPTION_STATUS'
      | 'HOLD_PENDING_COMMISSIONS'
      | 'RESOLVE_ABUSE_REPORT';
    accountStatus?: AccountStatus;
    sellerStatus?: SellerStatus;
    subscriptionStatus?: SubscriptionStatus;
    reasonCategory?: GovernanceReasonCategory;
    abuseReportId?: string;
    abuseResolution?: 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';
    abuseRiskLevel?: AbuseReportRiskLevel;
    adminNotes?: string;
    reason: string;
  }
) {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, [
    'PLATFORM_ADMIN',
    'TRUST_AND_SAFETY',
    'FINANCE_OFFICER',
    'OPERATIONS_MANAGER',
  ]);

  if (!input.reason.trim()) {
    throw new AuthorizationError(
      'Documented reason is required for admin governance actions.',
      400,
      'REASON_REQUIRED'
    );
  }
  if (!isUuid(input.targetUserId)) {
    throw new AuthorizationError('Target user not found.', 404, 'USER_NOT_FOUND');
  }

  const reason = input.reason.trim();
  const reasonCategory: GovernanceReasonCategory = input.reasonCategory ?? 'GENERAL';

  await db.transaction(async (tx) => {
    const userRows = await tx
      .select()
      .from(users)
      .where(eq(users.id, input.targetUserId))
      .limit(1);
    const targetUser = userRows[0];
    if (!targetUser) {
      throw new AuthorizationError('Target user not found.', 404, 'USER_NOT_FOUND');
    }

    if (input.actionType === 'SET_ACCOUNT_STATUS' && input.accountStatus) {
      if (input.accountStatus === 'SUSPENDED' || reasonCategory === 'FRAUD_INVESTIGATION') {
        assertAdminRole(ctx, ['TRUST_AND_SAFETY', 'PLATFORM_ADMIN']);
      }

      const prev = normalizeAccountStatus(targetUser.accountStatus);
      try {
        transitions.account(prev, input.accountStatus);
      } catch (err) {
        if (err instanceof InvalidTransitionError) {
          throw new AuthorizationError(err.message, 409, 'INVALID_STATUS_TRANSITION');
        }
        throw err;
      }

      await tx
        .update(users)
        .set({
          accountStatus: input.accountStatus,
          restrictionReason: reason,
          updatedAt: new Date(),
        })
        .where(eq(users.id, targetUser.id));

      // NS-ACC-016: Automatically place PENDING commissions ON_HOLD on account suspension or fraud investigation
      let holdResult = {
        heldEntriesCount: 0,
        heldTotalKobo: 0,
        heldReferences: [] as string[],
      };
      if (input.accountStatus === 'SUSPENDED' || reasonCategory === 'FRAUD_INVESTIGATION') {
        holdResult = await placeUserPendingCommissionsOnHoldTx(
          tx,
          targetUser.id,
          `Fraud/suspension hold: ${reason}`
        );
      }

      // B5: Account suspension cascades to cancel pending Scouts List invitations
      let cancelledPendingInvites = 0;
      if (input.accountStatus === 'SUSPENDED') {
        const suspNow = new Date();
        const cancelledRows = await tx
          .update(scoutsListInvitations)
          .set({
            status: 'CANCELLED',
            cancellationReason: 'ACCOUNT_SUSPENDED',
            respondedAt: suspNow,
          })
          .where(
            and(
              eq(scoutsListInvitations.status, 'PENDING'),
              or(
                eq(scoutsListInvitations.senderId, targetUser.id),
                eq(scoutsListInvitations.recipientId, targetUser.id)
              )
            )
          )
          .returning();
        cancelledPendingInvites = cancelledRows.length;
        if (cancelledRows.length > 0) {
          await recordRelationshipHistoryTx(
            tx,
            cancelledRows
              .filter((r) => Boolean(r.recipientId))
              .map((r) => ({
                userId: r.senderId,
                otherUserId: r.recipientId!,
                invitationId: r.id,
                eventType: 'INVITATION_CANCELLED',
                actorId: actorUserId,
                reason: 'ACCOUNT_SUSPENDED',
              }))
          );
        }
      }

      await tx.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: targetUser.id,
        action: 'ADMIN_ACCOUNT_STATUS_CHANGED',
        entityType: 'users',
        entityId: targetUser.id,
        previousValue: { accountStatus: prev },
        newValue: {
          accountStatus: input.accountStatus,
          reasonCategory,
          heldCommissionsCount: holdResult.heldEntriesCount,
          heldCommissionsKobo: holdResult.heldTotalKobo,
          cancelledPendingInvites,
        },
        reason,
      });

      if (holdResult.heldEntriesCount > 0) {
        await tx.insert(notifications).values({
          userId: targetUser.id,
          category: 'TRUST',
          title: 'Account Suspended · Pending Commissions Placed On Hold',
          body: `${reason}. ${holdResult.heldEntriesCount} pending commission entry(s) were placed On Hold while your account is under review.`,
          actionUrl: '/?tab=wallet',
          isRead: false,
        });
      }
    }

    if (input.actionType === 'SET_SELLER_STATUS' && input.sellerStatus) {
      const sellerRows = await tx
        .select()
        .from(sellerProfiles)
        .where(eq(sellerProfiles.ownerUserId, targetUser.id))
        .limit(1);
      const seller = sellerRows[0];
      if (!seller) {
        throw new AuthorizationError('Target user has no Seller profile.', 400, 'NO_SELLER_PROFILE');
      }
      const prev = normalizeSellerStatus(seller.sellerStatus);
      try {
        transitions.seller(prev, input.sellerStatus);
      } catch (err) {
        if (err instanceof InvalidTransitionError) {
          throw new AuthorizationError(err.message, 409, 'INVALID_STATUS_TRANSITION');
        }
        throw err;
      }

      await tx
        .update(sellerProfiles)
        .set({ sellerStatus: input.sellerStatus, updatedAt: new Date() })
        .where(eq(sellerProfiles.id, seller.id));

      await tx.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: targetUser.id,
        action: 'ADMIN_SELLER_STATUS_CHANGED',
        entityType: 'seller_profiles',
        entityId: seller.id,
        previousValue: { sellerStatus: prev },
        newValue: { sellerStatus: input.sellerStatus, scoutAccountUnaffected: true },
        reason,
      });
    }

    if (input.actionType === 'SET_SUBSCRIPTION_STATUS' && input.subscriptionStatus) {
      const sellerRows = await tx
        .select()
        .from(sellerProfiles)
        .where(eq(sellerProfiles.ownerUserId, targetUser.id))
        .limit(1);
      const seller = sellerRows[0];
      if (!seller) {
        throw new AuthorizationError('Target user has no Seller profile.', 400, 'NO_SELLER_PROFILE');
      }

      const prevSub = normalizeSubscriptionStatus(seller.subscriptionStatus);
      try {
        transitions.subscription(prevSub, input.subscriptionStatus);
      } catch (err) {
        if (err instanceof InvalidTransitionError) {
          throw new AuthorizationError(err.message, 409, 'INVALID_STATUS_TRANSITION');
        }
        throw err;
      }

      const nextExpiresAt =
        input.subscriptionStatus === 'GRACE_PERIOD'
          ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
          : seller.subscriptionExpiresAt;

      await tx
        .update(sellerProfiles)
        .set({
          subscriptionStatus: input.subscriptionStatus,
          subscriptionExpiresAt: nextExpiresAt,
          updatedAt: new Date(),
        })
        .where(eq(sellerProfiles.id, seller.id));

      // Downgrade rule: When subscription becomes EXPIRED, suspend excess active listings above STARTER cap (1) without deleting
      let suspendedCount = 0;
      if (input.subscriptionStatus === 'EXPIRED') {
        const published = await tx
          .select()
          .from(productListings)
          .where(
            and(
              eq(productListings.sellerProfileId, seller.id),
              eq(productListings.status, 'PUBLISHED')
            )
          )
          .orderBy(desc(productListings.createdAt));
        const starterMaxActive = SELLER_PLANS.starter.maxActiveListings;
        if (published.length > starterMaxActive) {
          const excessIds = published.slice(starterMaxActive).map((l) => l.id);
          await tx
            .update(productListings)
            .set({ status: 'EXPIRED' })
            .where(inArray(productListings.id, excessIds));
          suspendedCount = excessIds.length;
        }
      }

      await tx.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: targetUser.id,
        action: 'ADMIN_SUBSCRIPTION_STATUS_CHANGED',
        entityType: 'seller_profiles',
        entityId: seller.id,
        previousValue: { subscriptionStatus: prevSub },
        newValue: {
          subscriptionStatus: input.subscriptionStatus,
          excessListingsSuspended: suspendedCount,
        },
        reason,
      });
    }

    if (input.actionType === 'HOLD_PENDING_COMMISSIONS') {
      assertAdminRole(ctx, ['TRUST_AND_SAFETY', 'FINANCE_OFFICER']);
      const holdResult = await placeUserPendingCommissionsOnHoldTx(
        tx,
        targetUser.id,
        `Trust & Safety hold: ${reason}`
      );

      await tx.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: targetUser.id,
        action: 'ADMIN_COMMISSIONS_PLACED_ON_HOLD',
        entityType: 'commission_ledger_entries',
        entityId: null,
        previousValue: { status: 'Pending' },
        newValue: {
          status: 'On Hold',
          heldEntriesCount: holdResult.heldEntriesCount,
          heldTotalKobo: holdResult.heldTotalKobo,
        },
        reason,
      });
    }

    if (input.actionType === 'RESOLVE_ABUSE_REPORT' && isUuid(input.abuseReportId)) {
      assertAdminRole(ctx, ['TRUST_AND_SAFETY', 'PLATFORM_ADMIN', 'SUPPORT_OFFICER']);
      const nextStatus = input.abuseResolution || 'RESOLVED';
      const nowAbuse = new Date();
      const setPayload: {
        status: 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';
        riskLevel?: AbuseReportRiskLevel;
        adminNotes?: string | null;
        resolvedBy?: string | null;
        resolvedAt?: Date | null;
      } = {
        status: nextStatus,
      };
      if (input.abuseRiskLevel) {
        setPayload.riskLevel = input.abuseRiskLevel;
      }
      if (typeof input.adminNotes === 'string' && input.adminNotes.trim()) {
        setPayload.adminNotes = input.adminNotes.trim();
      } else {
        setPayload.adminNotes = reason;
      }
      if (nextStatus === 'RESOLVED' || nextStatus === 'DISMISSED') {
        setPayload.resolvedBy = actorUserId;
        setPayload.resolvedAt = nowAbuse;
      }

      await tx
        .update(abuseReports)
        .set(setPayload)
        .where(eq(abuseReports.id, input.abuseReportId));

      await tx.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: targetUser.id,
        action: `ABUSE_REPORT_${nextStatus}`,
        entityType: 'abuse_reports',
        entityId: input.abuseReportId,
        newValue: {
          reportId: input.abuseReportId,
          status: nextStatus,
          riskLevel: setPayload.riskLevel ?? null,
        },
        reason,
      });
    }
  });
}

// NS-ACC-017: Explicit, audited SUPER_ADMIN-only reinstatement of a CLOSED account (preserving permanent ancestry)
export async function adminReinstateClosedAccount(
  actorUserId: string,
  input: {
    targetUserId: string;
    reason: string;
  }
) {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['SUPER_ADMIN']);

  if (!isUuid(input.targetUserId)) {
    throw new AuthorizationError('Target user not found.', 404, 'USER_NOT_FOUND');
  }
  const reason = input.reason.trim();
  if (reason.length < 5) {
    throw new AuthorizationError(
      'Documented Super Admin reinstatement justification (minimum 5 characters) is required.',
      400,
      'REASON_REQUIRED'
    );
  }

  return db.transaction(async (tx) => {
    const rows = await tx
      .select()
      .from(users)
      .where(eq(users.id, input.targetUserId))
      .limit(1);
    const targetUser = rows[0];
    if (!targetUser) {
      throw new AuthorizationError('Target user not found.', 404, 'USER_NOT_FOUND');
    }

    const prevStatus = normalizeAccountStatus(targetUser.accountStatus);
    if (prevStatus !== 'CLOSED') {
      throw new AuthorizationError(
        `Account reinstatement is only valid for CLOSED accounts (current status: ${prevStatus}).`,
        409,
        'INVALID_STATUS_TRANSITION'
      );
    }

    const now = new Date();
    const [reinstated] = await tx
      .update(users)
      .set({
        accountStatus: 'ACTIVE',
        closedAt: null,
        restrictionReason: null,
        updatedAt: now,
      })
      .where(eq(users.id, targetUser.id))
      .returning();

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: targetUser.id,
      action: 'ADMIN_ACCOUNT_REINSTATED',
      entityType: 'users',
      entityId: targetUser.id,
      previousValue: {
        accountStatus: prevStatus,
        closedAt: targetUser.closedAt?.toISOString() ?? null,
      },
      newValue: {
        accountStatus: 'ACTIVE',
        reinstatedBySuperAdmin: actorUserId,
        referralAncestryPreserved: true,
      },
      reason,
    });

    await tx.insert(notifications).values({
      userId: targetUser.id,
      category: 'TRUST',
      title: 'Nairascout Account Reinstated',
      body: `Your closed account has been explicitly reinstated to ACTIVE status by Super Admin review: ${reason}`,
      actionUrl: '/settings',
      isRead: false,
    });

    return reinstated;
  });
}

// NS-GOV-003 & NS-REF-004: Maker-Checker request creation (ANCESTRY_OVERRIDE restricted strictly to SUPER_ADMIN)
export async function adminCreateMakerCheckerRequest(
  actorUserId: string,
  input: {
    actionType: MakerCheckerActionType;
    targetUserId: string;
    targetEntityId?: string | null;
    payload: Record<string, unknown>;
    reason: string;
  }
) {
  const db = requireDb();
  const ctx = await loadDbAuthContext(actorUserId);
  if (input.actionType === 'ANCESTRY_OVERRIDE') {
    assertAdminRole(ctx, ['SUPER_ADMIN']);
  } else if (input.actionType === 'RESTORE_SCOUT_RELATIONSHIP') {
    assertAdminRole(ctx, ['TRUST_AND_SAFETY', 'SUPPORT_OFFICER', 'PLATFORM_ADMIN']);
    const secondUserId = String(input.payload?.secondUserId || '');
    if (!isUuid(secondUserId) || secondUserId === input.targetUserId) {
      throw new AuthorizationError(
        'A distinct second Scout user UUID is required to restore a relationship.',
        400,
        'INVALID_SECOND_USER'
      );
    }
    const activeBlock = await db
      .select({ blockerId: userBlocks.blockerId })
      .from(userBlocks)
      .where(
        and(
          eq(userBlocks.status, 'ACTIVE'),
          or(
            and(
              eq(userBlocks.blockerId, input.targetUserId),
              eq(userBlocks.blockedId, secondUserId)
            ),
            and(
              eq(userBlocks.blockerId, secondUserId),
              eq(userBlocks.blockedId, input.targetUserId)
            )
          )
        )
      )
      .limit(1);
    if (activeBlock.length > 0) {
      throw new AuthorizationError(
        'Cannot initiate relationship restoration while an active block exists between these accounts.',
        409,
        'ACTIVE_BLOCK_EXISTS'
      );
    }
  } else {
    assertAdminRole(ctx, [
      'FINANCE_OFFICER',
      'PLATFORM_ADMIN',
      'TRUST_AND_SAFETY',
      'OPERATIONS_MANAGER',
    ]);
  }

  if (!isUuid(input.targetUserId)) {
    throw new AuthorizationError('Valid target user UUID is required.', 400, 'INVALID_TARGET');
  }
  if (!input.reason.trim()) {
    throw new AuthorizationError('Maker justification reason is required.', 400, 'REASON_REQUIRED');
  }

  const [created] = await db
    .insert(makerCheckerRequests)
    .values({
      actionType: input.actionType,
      targetUserId: input.targetUserId,
      targetEntityId: isUuid(input.targetEntityId) ? input.targetEntityId : null,
      payload: input.payload || {},
      reason: input.reason.trim(),
      status: 'PENDING',
      makerId: actorUserId,
    })
    .returning();

  await db.insert(auditLogs).values({
    actorId: actorUserId,
    affectedUserId: input.targetUserId,
    action: 'MAKER_CHECKER_REQUEST_CREATED',
    entityType: 'maker_checker_requests',
    entityId: created.id,
    newValue: { actionType: input.actionType, payload: input.payload },
    reason: input.reason.trim(),
  });

  return created;
}

// NS-GOV-003 & NS-REF-004: Dual-control Maker-Checker execution (ANCESTRY_OVERRIDE requires dual SUPER_ADMIN + SET LOCAL)
export async function adminDecideMakerCheckerRequest(
  actorUserId: string,
  input: {
    requestId: string;
    decision: 'APPROVED' | 'REJECTED';
    checkerNotes: string;
  }
) {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['FINANCE_OFFICER', 'PLATFORM_ADMIN', 'TRUST_AND_SAFETY']);

  if (!isUuid(input.requestId)) {
    throw new AuthorizationError('Maker-Checker request not found.', 404, 'NOT_FOUND');
  }
  if (!input.checkerNotes.trim()) {
    throw new AuthorizationError('Checker decision notes are required.', 400, 'NOTES_REQUIRED');
  }

  return db.transaction(async (tx) => {
    const rows = await tx
      .select()
      .from(makerCheckerRequests)
      .where(eq(makerCheckerRequests.id, input.requestId))
      .limit(1);
    const reqRow = rows[0];
    if (!reqRow || reqRow.status !== 'PENDING') {
      throw new AuthorizationError('Pending Maker-Checker request not found.', 404, 'NOT_FOUND');
    }

    // Strict Dual-Control Check: maker_id !== checker_id
    assertMakerCheckerDistinct(reqRow.makerId, actorUserId);

    // NS-REF-004: Strict dual-approved SUPER_ADMIN authorization for ANCESTRY_OVERRIDE
    if (reqRow.actionType === 'ANCESTRY_OVERRIDE') {
      assertAdminRole(ctx, ['SUPER_ADMIN']);
      const makerRoleRows = await tx
        .select({ adminRole: platformAdminRoles.adminRole })
        .from(platformAdminRoles)
        .where(eq(platformAdminRoles.userId, reqRow.makerId))
        .limit(1);
      if (normalizeAdminRole(makerRoleRows[0]?.adminRole) !== 'SUPER_ADMIN') {
        throw new AuthorizationError(
          'ANCESTRY_OVERRIDE requires dual-approved SUPER_ADMIN Maker-Checker authorization.',
          403,
          'SUPER_ADMIN_DUAL_CONTROL_REQUIRED'
        );
      }
    }

    const now = new Date();
    const notes = input.checkerNotes.trim();

    if (input.decision === 'REJECTED') {
      const [rejected] = await tx
        .update(makerCheckerRequests)
        .set({
          status: 'REJECTED',
          checkerId: actorUserId,
          checkerNotes: notes,
          decidedAt: now,
        })
        .where(eq(makerCheckerRequests.id, reqRow.id))
        .returning();

      await tx.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: reqRow.targetUserId,
        action: 'MAKER_CHECKER_REJECTED',
        entityType: 'maker_checker_requests',
        entityId: reqRow.id,
        previousValue: { status: 'PENDING' },
        newValue: { status: 'REJECTED' },
        reason: notes,
      });
      return rejected;
    }

    // Execute approved dual-control action atomically
    const payload = reqRow.payload || {};
    if (
      reqRow.actionType === 'COMMISSION_ADJUSTMENT' ||
      reqRow.actionType === 'WALLET_CORRECTION'
    ) {
      const amountNaira = Number(payload.amountNaira || 0);
      const amountKobo = Math.round(amountNaira * 100);
      if (amountKobo !== 0) {
        const ref = `MC-${reqRow.id.slice(0, 8).toUpperCase()}`;
        await tx.insert(commissionLedgerEntries).values({
          reference: ref,
          orderId: String(payload.orderId || ref),
          referralEventId: null,
          beneficiaryScoutId: reqRow.targetUserId,
          generation: 1,
          fractionLabel: 'Dual-Control Adj',
          amountKobo: Math.abs(amountKobo),
          status: amountKobo > 0 ? 'Available' : 'Reversed',
          ruleVersion: COMMISSION_RULE_VERSION,
          description: `Maker-Checker ${reqRow.actionType}: ${reqRow.reason} (${notes})`,
        });
      }
    } else if (reqRow.actionType === 'ROLE_ASSIGNMENT') {
      const assignedRole = String(payload.adminRole || '');
      if (ALL_PLATFORM_ADMIN_ROLES.includes(assignedRole as AdminRole)) {
        await tx
          .insert(platformAdminRoles)
          .values({
            userId: reqRow.targetUserId,
            adminRole: assignedRole as AdminRole,
            assignedBy: actorUserId,
          })
          .onConflictDoUpdate({
            target: platformAdminRoles.userId,
            set: { adminRole: assignedRole as AdminRole, assignedBy: actorUserId },
          });
      }
    } else if (reqRow.actionType === 'ANCESTRY_OVERRIDE') {
      const newDirectReferrerId =
        typeof payload.directReferrerId === 'string' && isUuid(payload.directReferrerId)
          ? payload.directReferrerId
          : null;
      if (newDirectReferrerId === reqRow.targetUserId) {
        throw new AuthorizationError('Self-referral ancestry override rejected.', 400, 'SELF_REFERRAL');
      }

      if (newDirectReferrerId) {
        const allAncestryRows = await tx
          .select({
            scoutUserId: referralAncestry.scoutUserId,
            directReferrerId: referralAncestry.directReferrerId,
          })
          .from(referralAncestry);
        const directReferrerMap: Record<string, string | null> = {};
        for (const row of allAncestryRows) {
          directReferrerMap[row.scoutUserId] = row.directReferrerId;
        }
        const cycleCheck = validateAncestryRelationship(
          reqRow.targetUserId,
          newDirectReferrerId,
          directReferrerMap
        );
        if (!cycleCheck.valid) {
          throw new AuthorizationError(
            cycleCheck.reason || 'Circular referral ancestry rejected.',
            400,
            'CIRCULAR_ANCESTRY'
          );
        }
      }

      // NS-REF-004: Authorize PostgreSQL trg_protect_referral_ancestry strictly inside this transaction
      await tx.execute(sql`SET LOCAL app.allow_ancestry_override = 'true'`);
      await tx
        .update(referralAncestry)
        .set({
          directReferrerId: newDirectReferrerId,
          attributionSource: newDirectReferrerId ? 'MAKER_CHECKER_OVERRIDE' : 'ORGANIC',
        })
        .where(eq(referralAncestry.scoutUserId, reqRow.targetUserId));
    } else if (reqRow.actionType === 'RESTORE_SCOUT_RELATIONSHIP') {
      assertAdminRole(ctx, ['TRUST_AND_SAFETY', 'PLATFORM_ADMIN']);
      const secondUserId = String(payload.secondUserId || '');
      if (!isUuid(secondUserId) || secondUserId === reqRow.targetUserId) {
        throw new AuthorizationError(
          'Valid distinct second user UUID is required for RESTORE_SCOUT_RELATIONSHIP.',
          400,
          'INVALID_SECOND_USER'
        );
      }

      const [pairUsers, activeBlocks] = await Promise.all([
        tx
          .select({ id: users.id, accountStatus: users.accountStatus })
          .from(users)
          .where(inArray(users.id, [reqRow.targetUserId, secondUserId])),
        tx
          .select({ blockerId: userBlocks.blockerId })
          .from(userBlocks)
          .where(
            and(
              eq(userBlocks.status, 'ACTIVE'),
              or(
                and(
                  eq(userBlocks.blockerId, reqRow.targetUserId),
                  eq(userBlocks.blockedId, secondUserId)
                ),
                and(
                  eq(userBlocks.blockerId, secondUserId),
                  eq(userBlocks.blockedId, reqRow.targetUserId)
                )
              )
            )
          )
          .limit(1),
      ]);

      if (activeBlocks.length > 0) {
        throw new AuthorizationError(
          'Cannot restore Scouts List relationship while an active block exists between the accounts.',
          409,
          'ACTIVE_BLOCK_EXISTS'
        );
      }

      if (
        pairUsers.length < 2 ||
        pairUsers.some(
          (u) =>
            u.accountStatus === 'CLOSED' ||
            u.accountStatus === 'CLOSURE_PENDING' ||
            u.accountStatus === 'SUSPENDED'
        )
      ) {
        throw new AuthorizationError(
          'Both accounts must be operational before restoring a Scouts List relationship.',
          409,
          'ACCOUNT_NOT_OPERATIONAL'
        );
      }

      const restoredRows = await tx
        .insert(scoutsListContacts)
        .values([
          {
            ownerUserId: reqRow.targetUserId,
            contactUserId: secondUserId,
            status: 'ACTIVE',
          },
          {
            ownerUserId: secondUserId,
            contactUserId: reqRow.targetUserId,
            status: 'ACTIVE',
          },
        ])
        .onConflictDoUpdate({
          target: [scoutsListContacts.ownerUserId, scoutsListContacts.contactUserId],
          set: {
            status: 'ACTIVE',
            removedBy: null,
            removedAt: null,
            terminationReason: null,
          },
        })
        .returning();

      const firstRel = restoredRows.find((r) => r.ownerUserId === reqRow.targetUserId);
      const secondRel = restoredRows.find((r) => r.ownerUserId === secondUserId);

      await recordRelationshipHistoryTx(tx, [
        {
          userId: reqRow.targetUserId,
          otherUserId: secondUserId,
          relationshipId: firstRel?.id ?? null,
          eventType: 'RELATIONSHIP_RESTORED',
          actorId: actorUserId,
          reason: `${reqRow.reason} (${notes})`,
          metadata: { incidentRef: payload.incidentRef ?? null },
        },
        {
          userId: secondUserId,
          otherUserId: reqRow.targetUserId,
          relationshipId: secondRel?.id ?? null,
          eventType: 'RELATIONSHIP_RESTORED',
          actorId: actorUserId,
          reason: `${reqRow.reason} (${notes})`,
          metadata: { incidentRef: payload.incidentRef ?? null },
        },
      ]);

      await Promise.all([
        emitModule11Notification(tx, {
          userId: reqRow.targetUserId,
          categoryCode: 'SCOUT_RELATIONSHIP_CHANGES',
          title: 'Scouts List connection restored',
          body: 'A previously removed Scouts List connection has been restored by Platform Support.',
          actionUrl: '/network/scouts',
        }),
        emitModule11Notification(tx, {
          userId: secondUserId,
          categoryCode: 'SCOUT_RELATIONSHIP_CHANGES',
          title: 'Scouts List connection restored',
          body: 'A previously removed Scouts List connection has been restored by Platform Support.',
          actionUrl: '/network/scouts',
        }),
      ]);
    }

    const [executed] = await tx
      .update(makerCheckerRequests)
      .set({
        status: 'EXECUTED',
        checkerId: actorUserId,
        checkerNotes: notes,
        decidedAt: now,
      })
      .where(eq(makerCheckerRequests.id, reqRow.id))
      .returning();

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: reqRow.targetUserId,
      action: `MAKER_CHECKER_EXECUTED_${reqRow.actionType}`,
      entityType: 'maker_checker_requests',
      entityId: reqRow.id,
      previousValue: { status: 'PENDING', makerId: reqRow.makerId },
      newValue: { status: 'EXECUTED', checkerId: actorUserId, payload },
      reason: notes,
    });

    return executed;
  });
}

// NS-ACC-015 & NS-GOV-004: Independent Appeals Officer adjudication (appeals_officer_id !== original_reviewer_id)
export async function adminDecideAppeal(
  actorUserId: string,
  input: {
    appealId: string;
    decision: 'UNDER_REVIEW' | 'UPHELD' | 'OVERTURNED';
    decisionNotes: string;
  }
) {
  const db = requireDb();
  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['APPEALS_OFFICER']);

  if (!isUuid(input.appealId)) {
    throw new AuthorizationError('Appeal record not found.', 404, 'NOT_FOUND');
  }
  if (!input.decisionNotes.trim() && input.decision !== 'UNDER_REVIEW') {
    throw new AuthorizationError('Appeal resolution notes are required.', 400, 'NOTES_REQUIRED');
  }

  return db.transaction(async (tx) => {
    const rows = await tx
      .select()
      .from(governanceAppeals)
      .where(eq(governanceAppeals.id, input.appealId))
      .limit(1);
    const appeal = rows[0];
    if (!appeal) {
      throw new AuthorizationError('Appeal record not found.', 404, 'NOT_FOUND');
    }
    if (appeal.status === 'UPHELD' || appeal.status === 'OVERTURNED') {
      throw new AuthorizationError(
        `Appeal is already resolved (${appeal.status}).`,
        409,
        'APPEAL_ALREADY_RESOLVED'
      );
    }

    // Independent reviewer enforcement: cannot adjudicate own prior decision or own appeal
    assertIndependentAppealsOfficer(
      actorUserId,
      appeal.originalReviewerId,
      appeal.appellantUserId
    );

    const now = new Date();
    const notes = input.decisionNotes.trim() || 'Marked Under Review by independent Appeals Officer';

    if (input.decision === 'OVERTURNED') {
      if (appeal.targetType === 'RESTRICTION') {
        await tx
          .update(capabilityRestrictions)
          .set({ status: 'LIFTED', liftedAt: now, liftedBy: actorUserId })
          .where(eq(capabilityRestrictions.id, appeal.targetRecordId));
      } else if (appeal.targetType === 'VERIFICATION') {
        await tx
          .update(verificationRecords)
          .set({
            status: 'SUBMITTED',
            reviewerNotes: `Appeal overturned: ${notes}`,
            updatedAt: now,
          })
          .where(eq(verificationRecords.id, appeal.targetRecordId));
      }
    }

    const [updated] = await tx
      .update(governanceAppeals)
      .set({
        status: input.decision,
        appealsOfficerId: actorUserId,
        decisionNotes: notes,
        resolvedAt: input.decision === 'UNDER_REVIEW' ? null : now,
      })
      .where(eq(governanceAppeals.id, appeal.id))
      .returning();

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: appeal.appellantUserId,
      action: `APPEAL_${input.decision}`,
      entityType: 'governance_appeals',
      entityId: appeal.id,
      previousValue: { status: appeal.status },
      newValue: { status: input.decision, targetType: appeal.targetType },
      reason: notes,
    });

    await tx.insert(notifications).values({
      userId: appeal.appellantUserId,
      category: 'TRUST',
      title: `Appeal ${input.decision}`,
      body: notes,
      actionUrl: '/settings',
      isRead: false,
    });

    return updated;
  });
}

export async function submitSupportCaseForActor(
  actorUserId: string,
  input: {
    topic: SupportCase['topic'];
    subject: string;
    details: string;
    orderId?: string | null;
    orderItemId?: string | null;
    productListingId?: string | null;
    attachments?: SupportAttachmentDTO[];
  }
): Promise<SupportCase> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountAllowsOrderHistoryAndSupport(ctx);

  const normalizedTopic = String(input.topic || '').trim();
  if (!ALL_SUPPORT_TOPIC_CODES.has(normalizedTopic)) {
    throw new AuthorizationError('Invalid support case category.', 400, 'INVALID_SUPPORT_TOPIC');
  }
  const subject = input.subject.trim();
  const details = input.details.trim();
  if (subject.length < 3 || subject.length > 160) {
    throw new AuthorizationError('Support case subject must be 3–160 characters.', 400, 'INVALID_SUBJECT');
  }
  if (details.length < 10 || details.length > 4000) {
    throw new AuthorizationError('Please provide details (10–4000 characters).', 400, 'INVALID_DETAILS');
  }

  const sanitizedAttachments = Array.isArray(input.attachments)
    ? input.attachments.slice(0, MAX_SUPPORT_ATTACHMENTS).map((a) => ({
        path: String(a.path || '').trim(),
        name: String(a.name || 'attachment').slice(0, 120),
        mimeType: String(a.mimeType || 'application/octet-stream').slice(0, 80),
        sizeBytes: Math.max(0, Number(a.sizeBytes || 0)),
      }))
    : [];

  let resolvedOrderId = input.orderId?.trim() || null;
  let resolvedListingId = input.productListingId?.trim() || null;
  let resolvedSellerId: string | null = null;

  if (resolvedOrderId) {
    const [ord] = await db
      .select()
      .from(marketplaceOrders)
      .where(eq(marketplaceOrders.id, resolvedOrderId))
      .limit(1);
    if (!ord) {
      throw new AuthorizationError('Referenced order not found.', 404, 'ORDER_NOT_FOUND');
    }
    const isSellerOwner = ctx.seller?.sellerProfileId
      ? (
          await db
            .select({ ownerUserId: sellerProfiles.ownerUserId })
            .from(sellerProfiles)
            .where(eq(sellerProfiles.id, ctx.seller.sellerProfileId))
            .limit(1)
        )[0]?.ownerUserId === ord.sellerScoutId
      : false;
    if (ord.buyerScoutId !== actorUserId && ord.sellerScoutId !== actorUserId && !isSellerOwner && !ctx.adminRole) {
      throw new AuthorizationError('You do not have access to attach this order.', 403, 'FORBIDDEN');
    }
    resolvedOrderId = ord.id;
    resolvedListingId = resolvedListingId || ord.productListingId;
    resolvedSellerId = ord.sellerScoutId;
  }

  // NS-PRD10-020: Suspended accounts may only submit support cases linked to an existing order or appeal/restriction help
  if (ctx.accountStatus === 'SUSPENDED' && !resolvedOrderId && normalizedTopic !== 'suspended_account_order_help') {
    throw new AuthorizationError(
      'Suspended accounts can submit order-linked support inquiries. Please select an order.',
      403,
      'ORDER_REQUIRED_FOR_SUSPENDED'
    );
  }

  const id = `SUP-${Date.now().toString().slice(-5)}${Math.floor(10 + Math.random() * 89)}`;
  const now = new Date();
  const [created] = await db.transaction(async (tx) => {
    const [inserted] = await tx
      .insert(supportCases)
      .values({
        id,
        userId: actorUserId,
        topic: normalizedTopic,
        subject,
        details,
        orderId: resolvedOrderId,
        orderItemId: input.orderItemId?.trim() || null,
        productListingId: resolvedListingId,
        sellerScoutId: resolvedSellerId,
        attachments: sanitizedAttachments,
        status: 'Under Review',
        updatedAt: now,
      })
      .returning();

    await tx.insert(supportCaseMessages).values({
      caseId: inserted.id,
      authorUserId: actorUserId,
      authorRole: 'USER',
      message: details,
      attachments: sanitizedAttachments,
    });

    return [inserted];
  });

  return {
    id: created.id,
    userId: created.userId,
    topic: created.topic as SupportCase['topic'],
    subject: created.subject,
    details: created.details,
    orderId: created.orderId ?? null,
    orderItemId: created.orderItemId ?? null,
    productListingId: created.productListingId ?? null,
    sellerScoutId: created.sellerScoutId ?? null,
    attachments: Array.isArray(created.attachments) ? created.attachments : [],
    messages: [
      {
        id: `${created.id}-init`,
        caseId: created.id,
        authorUserId: actorUserId,
        authorRole: 'USER',
        message: details,
        attachments: sanitizedAttachments,
        createdAt: created.createdAt.toISOString(),
      },
    ],
    status: created.status as SupportCase['status'],
    updatedAt: created.updatedAt?.toISOString() ?? created.createdAt.toISOString(),
    createdAt: created.createdAt.toISOString(),
  };
}

function sanitizeCategorySpecSchema(raw: unknown): CategorySpecSchema {
  if (!raw || typeof raw !== 'object') {
    return { fields: [], requiredDisclosures: [] };
  }
  const obj = raw as { fields?: unknown; requiredDisclosures?: unknown };
  const fields: CategorySpecSchema['fields'] = [];
  if (Array.isArray(obj.fields)) {
    const seenKeys = new Set<string>();
    for (const f of obj.fields) {
      if (!f || typeof f !== 'object') continue;
      const label = String((f as { label?: unknown }).label ?? '').trim().slice(0, 60);
      const rawKey = String((f as { key?: unknown }).key ?? label)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 48);
      if (!label || !rawKey || seenKeys.has(rawKey)) continue;
      seenKeys.add(rawKey);
      fields.push({
        key: rawKey,
        label,
        required: Boolean((f as { required?: unknown }).required),
        placeholder:
          typeof (f as { placeholder?: unknown }).placeholder === 'string'
            ? (f as { placeholder: string }).placeholder.trim().slice(0, 80)
            : undefined,
      });
      if (fields.length >= 12) break;
    }
  }
  const requiredDisclosures = Array.isArray(obj.requiredDisclosures)
    ? obj.requiredDisclosures
        .map((d) => String(d).trim().slice(0, 140))
        .filter(Boolean)
        .slice(0, 8)
    : [];
  return { fields, requiredDisclosures };
}

// NS-GOV-005 & NS-PRD8-009: Admin-managed product listing categories, subcategories, spec schemas & migration (SUPER_ADMIN)
export async function adminCreateListingCategory(
  actorUserId: string,
  input: {
    parentId?: string | null;
    name: string;
    description?: string | null;
    specSchema?: CategorySpecSchema;
    isActive?: boolean;
    sortOrder?: number;
  }
): Promise<ListingCategoryDTO> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['SUPER_ADMIN']);

  const name = input.name.trim();
  if (name.length < 2 || name.length > 64) {
    throw new AuthorizationError(
      'Category name must be between 2 and 64 characters.',
      400,
      'INVALID_CATEGORY_NAME'
    );
  }

  const baseSlug = slugifyCategoryName(name);
  if (!baseSlug) {
    throw new AuthorizationError('Category name must include letters or numbers.', 400, 'INVALID_SLUG');
  }

  const parentId = input.parentId && input.parentId.trim() ? input.parentId.trim() : null;
  if (parentId && !isUuid(parentId)) {
    throw new AuthorizationError('Invalid parent category ID.', 400, 'INVALID_PARENT_CATEGORY');
  }

  const description = input.description?.trim() ? input.description.trim() : null;
  const specSchema = sanitizeCategorySpecSchema(input.specSchema);
  const isActive = input.isActive !== false;
  const sortOrder = Number.isFinite(input.sortOrder) ? Number(input.sortOrder) : 0;

  return db.transaction(async (tx) => {
    if (parentId) {
      const [parentRow] = await tx
        .select({ id: listingCategories.id, parentId: listingCategories.parentId })
        .from(listingCategories)
        .where(eq(listingCategories.id, parentId))
        .limit(1);
      if (!parentRow) {
        throw new AuthorizationError('Parent category not found.', 404, 'PARENT_CATEGORY_NOT_FOUND');
      }
      if (parentRow.parentId) {
        throw new AuthorizationError(
          'Subcategories cannot be nested deeper than 2 levels.',
          400,
          'MAX_CATEGORY_DEPTH'
        );
      }
    }

    const existing = await tx
      .select({ id: listingCategories.id })
      .from(listingCategories)
      .where(or(eq(listingCategories.name, name), eq(listingCategories.slug, baseSlug)))
      .limit(1);

    if (existing.length > 0) {
      throw new AuthorizationError(
        `A listing category named "${name}" already exists.`,
        409,
        'CATEGORY_ALREADY_EXISTS'
      );
    }

    const [created] = await tx
      .insert(listingCategories)
      .values({
        parentId,
        name,
        slug: baseSlug,
        description,
        specSchema,
        isActive,
        sortOrder,
        createdBy: actorUserId,
      })
      .returning();

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: actorUserId,
      action: 'CREATE_LISTING_CATEGORY',
      entityType: 'listing_category',
      entityId: created.id,
      previousValue: null,
      newValue: {
        parentId: created.parentId,
        name: created.name,
        slug: created.slug,
        specSchema: created.specSchema,
        isActive: created.isActive,
        sortOrder: created.sortOrder,
      },
      reason: `Super Admin added listing ${created.parentId ? 'subcategory' : 'category'} "${created.name}"`,
    });

    return {
      id: created.id,
      parentId: created.parentId ?? null,
      name: created.name,
      slug: created.slug,
      description: created.description ?? null,
      specSchema: (created.specSchema as CategorySpecSchema) ?? { fields: [], requiredDisclosures: [] },
      isActive: created.isActive,
      sortOrder: created.sortOrder,
      createdAt: created.createdAt.toISOString(),
    };
  });
}

export async function adminUpdateListingCategory(
  actorUserId: string,
  input: {
    id: string;
    parentId?: string | null;
    name?: string;
    description?: string | null;
    specSchema?: CategorySpecSchema;
    isActive?: boolean;
    sortOrder?: number;
  }
): Promise<ListingCategoryDTO> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['SUPER_ADMIN']);

  if (!isUuid(input.id)) {
    throw new AuthorizationError('Invalid listing category ID.', 400, 'INVALID_CATEGORY_ID');
  }

  return db.transaction(async (tx) => {
    const rows = await tx
      .select()
      .from(listingCategories)
      .where(eq(listingCategories.id, input.id))
      .limit(1);
    const current = rows[0];
    if (!current) {
      throw new AuthorizationError('Listing category not found.', 404, 'CATEGORY_NOT_FOUND');
    }

    let nextParentId = current.parentId ?? null;
    if (input.parentId !== undefined) {
      const normalizedParent = input.parentId && input.parentId.trim() ? input.parentId.trim() : null;
      if (normalizedParent) {
        if (!isUuid(normalizedParent) || normalizedParent === current.id) {
          throw new AuthorizationError('Invalid parent category ID.', 400, 'INVALID_PARENT_CATEGORY');
        }
        const [parentRow] = await tx
          .select({ id: listingCategories.id, parentId: listingCategories.parentId })
          .from(listingCategories)
          .where(eq(listingCategories.id, normalizedParent))
          .limit(1);
        if (!parentRow || parentRow.parentId) {
          throw new AuthorizationError(
            'Parent category must be an existing top-level category.',
            400,
            'INVALID_PARENT_CATEGORY'
          );
        }
      }
      nextParentId = normalizedParent;
    }

    let nextName = current.name;
    let nextSlug = current.slug;
    if (typeof input.name === 'string') {
      const trimmed = input.name.trim();
      if (trimmed.length < 2 || trimmed.length > 64) {
        throw new AuthorizationError(
          'Category name must be between 2 and 64 characters.',
          400,
          'INVALID_CATEGORY_NAME'
        );
      }
      const candidateSlug = slugifyCategoryName(trimmed);
      if (!candidateSlug) {
        throw new AuthorizationError('Category name must include letters or numbers.', 400, 'INVALID_SLUG');
      }
      if (trimmed !== current.name || candidateSlug !== current.slug) {
        const conflict = await tx
          .select({ id: listingCategories.id })
          .from(listingCategories)
          .where(or(eq(listingCategories.name, trimmed), eq(listingCategories.slug, candidateSlug)))
          .limit(1);
        if (conflict[0] && conflict[0].id !== current.id) {
          throw new AuthorizationError(
            `Another category already uses "${trimmed}".`,
            409,
            'CATEGORY_ALREADY_EXISTS'
          );
        }
      }
      nextName = trimmed;
      nextSlug = candidateSlug;
    }

    const nextDescription =
      input.description !== undefined
        ? input.description?.trim() || null
        : current.description;
    const nextSpecSchema =
      input.specSchema !== undefined
        ? sanitizeCategorySpecSchema(input.specSchema)
        : ((current.specSchema as CategorySpecSchema) ?? { fields: [], requiredDisclosures: [] });
    const nextIsActive =
      typeof input.isActive === 'boolean' ? input.isActive : current.isActive;
    const nextSortOrder =
      typeof input.sortOrder === 'number' && Number.isFinite(input.sortOrder)
        ? input.sortOrder
        : current.sortOrder;

    const [updated] = await tx
      .update(listingCategories)
      .set({
        parentId: nextParentId,
        name: nextName,
        slug: nextSlug,
        description: nextDescription,
        specSchema: nextSpecSchema,
        isActive: nextIsActive,
        sortOrder: nextSortOrder,
      })
      .where(eq(listingCategories.id, current.id))
      .returning();

    const toggledOnly =
      nextParentId === (current.parentId ?? null) &&
      nextName === current.name &&
      nextDescription === current.description &&
      nextSortOrder === current.sortOrder &&
      input.specSchema === undefined &&
      nextIsActive !== current.isActive;

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: actorUserId,
      action: toggledOnly ? 'TOGGLE_LISTING_CATEGORY' : 'UPDATE_LISTING_CATEGORY',
      entityType: 'listing_category',
      entityId: updated.id,
      previousValue: {
        parentId: current.parentId,
        name: current.name,
        slug: current.slug,
        description: current.description,
        specSchema: current.specSchema,
        isActive: current.isActive,
        sortOrder: current.sortOrder,
      },
      newValue: {
        parentId: updated.parentId,
        name: updated.name,
        slug: updated.slug,
        description: updated.description,
        specSchema: updated.specSchema,
        isActive: updated.isActive,
        sortOrder: updated.sortOrder,
      },
      reason: toggledOnly
        ? `Super Admin ${updated.isActive ? 'activated' : 'deactivated'} category "${updated.name}"`
        : `Super Admin updated listing category "${updated.name}"`,
    });

    return {
      id: updated.id,
      parentId: updated.parentId ?? null,
      name: updated.name,
      slug: updated.slug,
      description: updated.description ?? null,
      specSchema: (updated.specSchema as CategorySpecSchema) ?? { fields: [], requiredDisclosures: [] },
      isActive: updated.isActive,
      sortOrder: updated.sortOrder,
      createdAt: updated.createdAt.toISOString(),
    };
  });
}

// NS-PRD8-009: Migrate & reassign active/draft listings between categories cleanly (preserving historical orders)
export async function adminMigrateCategoryListings(
  actorUserId: string,
  input: {
    fromCategoryId: string;
    toCategoryId: string;
    deactivateSource?: boolean;
  }
): Promise<{
  migratedListingsCount: number;
  migratedProductsCount: number;
  fromCategoryName: string;
  toCategoryName: string;
}> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['SUPER_ADMIN']);

  if (!isUuid(input.fromCategoryId) || !isUuid(input.toCategoryId)) {
    throw new AuthorizationError('Valid source and target category IDs are required.', 400, 'INVALID_CATEGORY_ID');
  }
  if (input.fromCategoryId === input.toCategoryId) {
    throw new AuthorizationError('Source and destination categories must be different.', 400, 'SAME_CATEGORY');
  }

  return db.transaction(async (tx) => {
    const [fromCat] = await tx
      .select()
      .from(listingCategories)
      .where(eq(listingCategories.id, input.fromCategoryId))
      .limit(1);
    const [toCat] = await tx
      .select()
      .from(listingCategories)
      .where(eq(listingCategories.id, input.toCategoryId))
      .limit(1);

    if (!fromCat || !toCat) {
      throw new AuthorizationError('One or both categories could not be found.', 404, 'CATEGORY_NOT_FOUND');
    }
    if (!toCat.isActive) {
      throw new AuthorizationError(
        'Target category must be active before migrating listings into it.',
        400,
        'TARGET_CATEGORY_INACTIVE'
      );
    }

    const affectedListings = await tx
      .select({
        id: productListings.id,
        productId: productListings.productId,
        sellerProfileId: productListings.sellerProfileId,
      })
      .from(productListings)
      .where(eq(productListings.category, fromCat.name));

    if (affectedListings.length > 0) {
      await tx
        .update(productListings)
        .set({ category: toCat.name, updatedAt: new Date() })
        .where(eq(productListings.category, fromCat.name));
    }

    const affectedProducts = await tx
      .select({ id: products.id })
      .from(products)
      .where(eq(products.category, fromCat.name));

    if (affectedProducts.length > 0) {
      await tx
        .update(products)
        .set({ category: toCat.name, updatedAt: new Date() })
        .where(eq(products.category, fromCat.name));
    }

    if (input.deactivateSource) {
      await tx
        .update(listingCategories)
        .set({ isActive: false })
        .where(eq(listingCategories.id, fromCat.id));
    }

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: actorUserId,
      action: 'MIGRATE_CATEGORY_LISTINGS',
      entityType: 'listing_category',
      entityId: toCat.id,
      previousValue: {
        fromCategoryId: fromCat.id,
        fromCategoryName: fromCat.name,
        listingsAffected: affectedListings.length,
      },
      newValue: {
        toCategoryId: toCat.id,
        toCategoryName: toCat.name,
        deactivatedSource: Boolean(input.deactivateSource),
      },
      reason: `Super Admin migrated ${affectedListings.length} listing(s) from "${fromCat.name}" to "${toCat.name}"`,
    });

    return {
      migratedListingsCount: affectedListings.length,
      migratedProductsCount: affectedProducts.length,
      fromCategoryName: fromCat.name,
      toCategoryName: toCat.name,
    };
  });
}

export interface GlobalSearchProductHit {
  id: string;
  title: string;
  category: string;
  brand?: string | null;
  priceKobo: number;
  imageUrl: string;
  sellerName: string;
  sellerCity: string;
  sellerLogoUrl: string | null;
  stock?: number;
  availabilityStatus?: ListingAvailabilityStatus;
  isStorePaused?: boolean;
}

export interface GlobalSearchCategoryHit {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
}

export interface GlobalSearchBrandHit {
  name: string;
  listingCount: number;
}

export interface GlobalSearchPersonHit {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  locationState: string | null;
  sellerName: string | null;
  sellerLogoUrl: string | null;
  isSeller: boolean;
  isSellerVerified: boolean;
}

export interface GlobalSearchResponse {
  query: string;
  products: GlobalSearchProductHit[];
  categories: GlobalSearchCategoryHit[];
  brands: GlobalSearchBrandHit[];
  people: GlobalSearchPersonHit[];
  responseTimeMs?: number;
}

export async function searchGlobalDirectory(
  rawQuery: string,
  viewerUserId: string | null
): Promise<GlobalSearchResponse> {
  const startedAt = Date.now();
  const query = rawQuery.trim();
  if (query.length < 3 || !isPostgresConfigured()) {
    return { query, products: [], categories: [], brands: [], people: [], responseTimeMs: 0 };
  }

  const db = getDb();
  if (!db) {
    return { query, products: [], categories: [], brands: [], people: [], responseTimeMs: 0 };
  }

  await ensureTablesReady(db);
  const pattern = `%${query.replace(/[%_\\]/g, '\\$&')}%`;
  const tokens = tokenizeSearchQuery(query).slice(0, 6);
  const tokenConditions = tokens.map((tok) => {
    const tokPat = `%${tok.replace(/[%_\\]/g, '\\$&')}%`;
    return or(
      ilike(productListings.title, tokPat),
      ilike(productListings.shortDescription, tokPat),
      ilike(productListings.description, tokPat),
      ilike(productListings.brand, tokPat),
      ilike(productListings.modelNumber, tokPat),
      ilike(productListings.category, tokPat),
      ilike(productListings.subcategory, tokPat),
      ilike(productListings.sellerName, tokPat),
      sql`${productListings.structuredSpecs}::text ILIKE ${tokPat}`
    );
  });

  const ftsCondition = sql`to_tsvector(
    'simple',
    COALESCE(${productListings.title}, '') || ' ' ||
    COALESCE(${productListings.shortDescription}, '') || ' ' ||
    COALESCE(${productListings.description}, '') || ' ' ||
    COALESCE(${productListings.brand}, '') || ' ' ||
    COALESCE(${productListings.modelNumber}, '') || ' ' ||
    COALESCE(${productListings.category}, '') || ' ' ||
    COALESCE(${productListings.subcategory}, '') || ' ' ||
    COALESCE(${productListings.sellerName}, '')
  ) @@ plainto_tsquery('simple', ${query})`;

  const phraseOrTokenMatch = or(
    ftsCondition,
    ilike(productListings.title, pattern),
    ilike(productListings.shortDescription, pattern),
    ilike(productListings.description, pattern),
    ilike(productListings.brand, pattern),
    ilike(productListings.modelNumber, pattern),
    ilike(productListings.category, pattern),
    ilike(productListings.subcategory, pattern),
    ilike(productListings.sellerName, pattern),
    ...(tokenConditions.length > 0 ? [or(...tokenConditions)] : [])
  );

  const now = new Date();
  const [matchedProducts, matchedCategories, allScoutsRows, allSellerRows, allUserRows, allVerifsRows] =
    await Promise.all([
      db
        .select()
        .from(productListings)
        .where(
          and(
            eq(productListings.status, 'PUBLISHED'),
            eq(productListings.moderationStatus, 'APPROVED'),
            or(sql`${productListings.expiresAt} IS NULL`, gte(productListings.expiresAt, now)),
            phraseOrTokenMatch
          )
        )
        .orderBy(desc(productListings.createdAt))
        .limit(60),
      db
        .select({
          id: listingCategories.id,
          name: listingCategories.name,
          slug: listingCategories.slug,
          parentId: listingCategories.parentId,
        })
        .from(listingCategories)
        .where(
          and(
            eq(listingCategories.isActive, true),
            or(ilike(listingCategories.name, pattern), ilike(listingCategories.slug, pattern))
          )
        )
        .orderBy(asc(listingCategories.sortOrder), asc(listingCategories.name))
        .limit(5),
      db.select().from(scoutProfiles),
      db.select().from(sellerProfiles),
      db.select({ id: users.id, accountStatus: users.accountStatus }).from(users),
      db
        .select({
          sellerProfileId: verificationRecords.sellerProfileId,
          category: verificationRecords.category,
          status: verificationRecords.status,
        })
        .from(verificationRecords)
        .where(eq(verificationRecords.category, 'SELLER')),
    ]);

  let blockedIds = new Set<string>();
  if (viewerUserId) {
    const blocks = await db
      .select()
      .from(userBlocks)
      .where(
        and(
          eq(userBlocks.status, 'ACTIVE'),
          or(eq(userBlocks.blockerId, viewerUserId), eq(userBlocks.blockedId, viewerUserId))
        )
      );
    blockedIds = new Set(
      blocks.map((b) => (b.blockerId === viewerUserId ? b.blockedId : b.blockerId))
    );
  }

  const sellerById = new Map(allSellerRows.map((s) => [s.id, s]));
  const sellerByOwner = new Map(allSellerRows.map((s) => [s.ownerUserId, s]));
  const userStatusById = new Map(allUserRows.map((u) => [u.id, u.accountStatus]));
  const verifiedSellerIds = new Set(
    allVerifsRows
      .filter((v) => v.sellerProfileId && normalizeVerificationStatus(v.status) === 'VERIFIED')
      .map((v) => v.sellerProfileId as string)
  );

  // NS-PRD9-004: Align paused-store visibility with main marketplace feed (still exclude inactive/unverified sellers)
  const eligibleCandidates = matchedProducts.filter((p) => {
    const seller = sellerById.get(p.sellerProfileId);
    return Boolean(
      seller &&
        normalizeSellerStatus(seller.sellerStatus) === 'ACTIVE' &&
        verifiedSellerIds.has(seller.id)
    );
  });

  const rankedCandidates = eligibleCandidates
    .map((p) => {
      const seller = sellerById.get(p.sellerProfileId);
      const liveAvailability = computeAvailabilityStatus({
        stock: p.stock,
        lowStockThreshold: p.lowStockThreshold ?? DEFAULT_LOW_STOCK_THRESHOLD,
        currentAvailability: p.availabilityStatus,
      });
      const candidateLike = {
        id: p.id,
        title: p.title,
        shortDescription: p.shortDescription ?? null,
        description: p.description,
        category: p.category,
        subcategory: p.subcategory ?? null,
        brand: p.brand ?? null,
        modelNumber: p.modelNumber ?? null,
        condition: p.condition ?? 'NEW',
        structuredSpecs: Array.isArray(p.structuredSpecs) ? p.structuredSpecs : [],
        specifications: Array.isArray(p.specifications) ? p.specifications : [],
        priceKobo: Number(p.priceKobo),
        stock: p.stock,
        availabilityStatus: liveAvailability,
        moderationStatus: p.moderationStatus,
        status: p.status,
        daysRemaining: computeLiveDaysRemaining(p.expiresAt, p.status),
        isStorePaused: Boolean(seller?.isStorePaused),
        sellerProfileId: p.sellerProfileId,
        sellerName: p.sellerName,
        sellerCity: p.sellerCity,
        sellerLga: p.sellerLga ?? seller?.sellerLga ?? null,
        imageUrls: Array.isArray(p.imageUrls) ? p.imageUrls : [],
        unitsSold: 0,
        referralShares: p.referralShares ?? 0,
        impressions: p.impressions ?? 0,
        createdAt: p.createdAt.toISOString(),
        publishedAt: p.publishedAt?.toISOString() ?? null,
      };
      const matchScore = scoreProductSearchMatch(candidateLike, query);
      const rankScore = computeProductRelevanceScore(candidateLike, query, now.getTime());
      return { p, seller, liveAvailability, matchScore, rankScore };
    })
    .filter((entry) => entry.matchScore > 0)
    .sort((a, b) => b.rankScore - a.rankScore);

  const products: GlobalSearchProductHit[] = rankedCandidates.slice(0, 5).map(({ p, seller, liveAvailability }) => ({
    id: p.id,
    title: p.title,
    category: p.category,
    brand: p.brand ?? null,
    priceKobo: Number(p.priceKobo),
    imageUrl: p.imageUrl,
    sellerName: p.sellerName,
    sellerCity: p.sellerCity,
    sellerLogoUrl: seller?.logoUrl ?? null,
    stock: p.stock,
    availabilityStatus: liveAvailability,
    isStorePaused: Boolean(seller?.isStorePaused),
  }));

  // Matching public brands (Module 9.16.5)
  const brandCounts = new Map<string, { display: string; count: number }>();
  const qLower = query.toLowerCase();
  for (const { p } of rankedCandidates) {
    const rawBrand = p.brand?.trim();
    if (!rawBrand) continue;
    if (
      rawBrand.toLowerCase().includes(qLower) ||
      tokens.some((tok) => rawBrand.toLowerCase().includes(tok))
    ) {
      const key = rawBrand.toLowerCase();
      const existing = brandCounts.get(key);
      if (existing) existing.count += 1;
      else brandCounts.set(key, { display: rawBrand, count: 1 });
    }
  }
  const brands: GlobalSearchBrandHit[] = Array.from(brandCounts.values())
    .sort((a, b) => b.count - a.count || a.display.localeCompare(b.display))
    .slice(0, 3)
    .map((b) => ({ name: b.display, listingCount: b.count }));

  const people: GlobalSearchPersonHit[] = allScoutsRows
    .filter((s) => {
      if (viewerUserId && s.userId === viewerUserId) return false;
      if (blockedIds.has(s.userId)) return false;
      const status = userStatusById.get(s.userId);
      if (!status || status === 'CLOSED' || status === 'SUSPENDED') return false;
      const seller = sellerByOwner.get(s.userId);
      return (
        s.username.toLowerCase().includes(qLower) ||
        s.displayName.toLowerCase().includes(qLower) ||
        (seller ? seller.sellerName.toLowerCase().includes(qLower) : false)
      );
    })
    .slice(0, 4)
    .map((s) => {
      const seller = sellerByOwner.get(s.userId);
      const sellerActive = Boolean(seller && normalizeSellerStatus(seller.sellerStatus) !== 'CLOSED');
      const dto = toPublicScoutProfileDTO({
        userId: s.userId,
        username: s.username,
        displayName: s.displayName,
        avatarUrl: s.avatarUrl,
        bio: s.bio,
        locationState: s.locationState,
        sellerStatus: seller ? normalizeSellerStatus(seller.sellerStatus) : null,
        sellerVerificationStatus:
          seller && verifiedSellerIds.has(seller.id) ? 'VERIFIED' : null,
        workingWithCount: 0,
        totalSoldUnits: 0,
      });
      return {
        userId: dto.userId,
        username: dto.username,
        displayName: dto.displayName,
        avatarUrl: dto.avatarUrl,
        locationState: dto.locationState,
        sellerName: sellerActive && seller ? seller.sellerName : null,
        sellerLogoUrl: sellerActive && seller ? seller.logoUrl ?? null : null,
        isSeller: sellerActive,
        isSellerVerified: Boolean(seller && verifiedSellerIds.has(seller.id)),
      };
    });

  return {
    query,
    products,
    categories: matchedCategories.slice(0, 4),
    brands,
    people,
    responseTimeMs: Date.now() - startedAt,
  };
}

// NS-PRD9-017: Server-side cursor-paginated marketplace listing discovery (20 items/page default)
export async function searchMarketplaceListings(input: {
  viewerUserId: string | null;
  q?: string;
  category?: string;
  forYouOnly?: boolean;
  location?: string;
  filters?: Partial<MarketplaceFilterState>;
  sort?: MarketplaceSortOption;
  cursor?: string | null;
  limit?: number;
}): Promise<{
  items: ProductListing[];
  totalCount: number;
  nextCursor: string | null;
  hasMore: boolean;
  responseTimeMs: number;
}> {
  const startedAt = Date.now();
  const limit = Math.max(1, Math.min(50, Math.floor(input.limit ?? 20)));
  const snap = await getNairaScoutSnapshot(input.viewerUserId, null);

  const mergedFilters: MarketplaceFilterState = {
    ...DEFAULT_MARKETPLACE_FILTERS,
    ...(input.filters ?? {}),
    specFilters: {
      ...(input.filters?.specFilters ?? {}),
    },
  };

  const preferredCategories =
    snap.authenticated && snap.activeScout
      ? snap.activeScout.preferredCategories.filter(Boolean)
      : [];

  const sortedAll = filterAndSortProducts(snap.products, {
    category: input.category || 'All',
    forYouOnly: Boolean(input.forYouOnly),
    preferredCategories,
    location: input.location || 'All',
    searchQuery: input.q || '',
    filters: mergedFilters,
    sort: input.sort || 'relevance',
    nowMs: Date.now(),
  });

  let startIndex = 0;
  if (input.cursor) {
    try {
      const parsed = JSON.parse(Buffer.from(input.cursor, 'base64url').toString('utf8')) as {
        lastId?: string;
        offset?: number;
      };
      if (parsed.lastId) {
        const idx = sortedAll.findIndex((item) => item.id === parsed.lastId);
        if (idx >= 0) startIndex = idx + 1;
        else if (typeof parsed.offset === 'number' && parsed.offset >= 0) {
          startIndex = Math.floor(parsed.offset);
        }
      } else if (typeof parsed.offset === 'number' && parsed.offset >= 0) {
        startIndex = Math.floor(parsed.offset);
      }
    } catch {
      const numericOffset = Number(input.cursor);
      if (Number.isFinite(numericOffset) && numericOffset >= 0) {
        startIndex = Math.floor(numericOffset);
      }
    }
  }

  const pageItems = sortedAll.slice(startIndex, startIndex + limit);
  const nextOffset = startIndex + pageItems.length;
  const hasMore = nextOffset < sortedAll.length;
  const lastItem = pageItems[pageItems.length - 1];
  const nextCursor =
    hasMore && lastItem
      ? Buffer.from(JSON.stringify({ lastId: lastItem.id, offset: nextOffset }), 'utf8').toString(
          'base64url'
        )
      : null;

  return {
    items: pageItems,
    totalCount: sortedAll.length,
    nextCursor,
    hasMore,
    responseTimeMs: Date.now() - startedAt,
  };
}

export type MarketplaceAnalyticsEventType =
  | 'IMPRESSION'
  | 'PDP_VISIT'
  | 'BUY_CLICK'
  | 'SHARE_CLICK'
  | 'CHECKOUT_INITIATED'
  | 'CONFIRMED_PURCHASE'
  | 'SEARCH_QUERY';

const ALLOWED_ANALYTICS_EVENT_TYPES = new Set<MarketplaceAnalyticsEventType>([
  'IMPRESSION',
  'PDP_VISIT',
  'BUY_CLICK',
  'SHARE_CLICK',
  'CHECKOUT_INITIATED',
  'CONFIRMED_PURCHASE',
  'SEARCH_QUERY',
]);

// NS-PRD9-013: Append-only Marketplace Funnel Event Recording
export async function recordMarketplaceAnalyticsEvent(input: {
  eventType: string;
  productListingId?: string | null;
  productListingIds?: string[];
  actorUserId?: string | null;
  sourceSurface?: string;
  metadata?: Record<string, unknown>;
}): Promise<{ recorded: number }> {
  if (!isPostgresConfigured()) return { recorded: 0 };
  const eventType = input.eventType as MarketplaceAnalyticsEventType;
  if (!ALLOWED_ANALYTICS_EVENT_TYPES.has(eventType)) {
    throw new AuthorizationError('Unsupported marketplace analytics event type.', 400, 'INVALID_EVENT');
  }

  const db = getDb();
  if (!db) return { recorded: 0 };
  await ensureTablesReady(db);

  const safeSurface = (input.sourceSurface || 'marketplace').slice(0, 64);
  const safeMeta =
    input.metadata && typeof input.metadata === 'object' && !Array.isArray(input.metadata)
      ? input.metadata
      : {};

  if (eventType === 'IMPRESSION') {
    const ids = Array.from(
      new Set(
        [
          ...(Array.isArray(input.productListingIds) ? input.productListingIds : []),
          ...(input.productListingId ? [input.productListingId] : []),
        ]
          .map((s) => String(s).trim())
          .filter((s) => s.length > 0 && s.length <= 80)
      )
    ).slice(0, 20);

    if (ids.length === 0) return { recorded: 0 };

    await db.transaction(async (tx) => {
      await tx.insert(marketplaceAnalyticsEvents).values(
        ids.map((id) => ({
          eventType: 'IMPRESSION',
          productListingId: id,
          actorUserId: input.actorUserId ?? null,
          sourceSurface: safeSurface,
          metadata: safeMeta,
        }))
      );
      await tx
        .update(productListings)
        .set({
          impressions: sql`${productListings.impressions} + 1`,
        })
        .where(inArray(productListings.id, ids));
    });

    return { recorded: ids.length };
  }

  const listingId = input.productListingId ? String(input.productListingId).trim().slice(0, 80) : null;
  await db.insert(marketplaceAnalyticsEvents).values({
    eventType,
    productListingId: listingId || null,
    actorUserId: input.actorUserId ?? null,
    sourceSurface: safeSurface,
    metadata: safeMeta,
  });
  return { recorded: 1 };
}

// NS-PRD9-011: Authoritative pre-checkout availability & price revalidation (9.11.5 / 9.11.7)
export async function checkListingAvailabilityForCheckout(listingId: string): Promise<{
  available: boolean;
  reason: string | null;
  stock: number;
  priceKobo: number;
  deliveryFeeKobo: number;
  availabilityStatus: ListingAvailabilityStatus;
  isStorePaused: boolean;
} | null> {
  if (!isPostgresConfigured()) return null;
  const db = requireDb();
  await ensureTablesReady(db);

  const [listing] = await db
    .select()
    .from(productListings)
    .where(eq(productListings.id, listingId))
    .limit(1);

  if (!listing) return null;

  const [seller] = await db
    .select()
    .from(sellerProfiles)
    .where(eq(sellerProfiles.id, listing.sellerProfileId))
    .limit(1);
  const [sellerVerif] = await db
    .select({ status: verificationRecords.status })
    .from(verificationRecords)
    .where(
      and(
        eq(verificationRecords.sellerProfileId, listing.sellerProfileId),
        eq(verificationRecords.category, 'SELLER')
      )
    )
    .limit(1);

  const liveAvailability = computeAvailabilityStatus({
    stock: listing.stock,
    lowStockThreshold: listing.lowStockThreshold ?? DEFAULT_LOW_STOCK_THRESHOLD,
    currentAvailability: listing.availabilityStatus,
  });

  const isStorePaused = Boolean(seller?.isStorePaused);
  const isExpired = Boolean(listing.expiresAt && listing.expiresAt.getTime() <= Date.now());
  const moderationBlocked = Boolean(
    listing.moderationStatus && listing.moderationStatus !== 'APPROVED'
  );
  const sellerEligible = Boolean(
    seller &&
      normalizeSellerStatus(seller.sellerStatus) === 'ACTIVE' &&
      normalizeVerificationStatus(sellerVerif?.status) === 'VERIFIED'
  );

  let reason: string | null = null;
  if (listing.status !== 'PUBLISHED') reason = 'This listing is no longer published.';
  else if (isExpired) reason = 'This listing has expired and is unavailable for purchase.';
  else if (moderationBlocked) reason = 'This listing is currently under review.';
  else if (!sellerEligible) reason = 'This Seller store is not active.';
  else if (isStorePaused) reason = 'This Seller storefront is temporarily paused.';
  else if (
    liveAvailability === 'TEMPORARILY_UNAVAILABLE' ||
    liveAvailability === 'DISCONTINUED'
  ) {
    reason = `This item is currently ${liveAvailability.replace(/_/g, ' ').toLowerCase()}.`;
  } else if (listing.stock <= 0 || liveAvailability === 'OUT_OF_STOCK') {
    reason = 'This product is now out of stock.';
  }

  return {
    available: reason === null,
    reason,
    stock: listing.stock,
    priceKobo: Number(listing.priceKobo),
    deliveryFeeKobo: Number(listing.deliveryFeeKobo),
    availabilityStatus: liveAvailability,
    isStorePaused,
  };
}

// NS-NOT-001 & NS-ACC-017: Fetch notifications and unread count with live accountStatus verification
export async function getNotificationsForActor(actorUserId: string): Promise<{
  notifications: PlatformNotification[];
  unreadCount: number;
}> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  const rows = await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, actorUserId))
    .orderBy(desc(notifications.createdAt));

  const mapped: PlatformNotification[] = rows.map((n) => ({
    id: n.id,
    userId: n.userId,
    category: n.category,
    title: n.title,
    body: n.body,
    actionUrl: n.actionUrl ?? null,
    createdAt: n.createdAt.toISOString(),
    isRead: n.isRead,
    read: n.isRead,
    readAt: n.readAt?.toISOString() ?? null,
  }));

  return {
    notifications: mapped,
    unreadCount: mapped.filter((n) => !n.isRead).length,
  };
}

// NS-NOT-001 & NS-ACC-017: Mark single or all notifications as read with live accountStatus verification
export async function markNotificationReadForActor(
  actorUserId: string,
  options: { notificationId?: string; markAll?: boolean }
): Promise<{
  notifications: PlatformNotification[];
  unreadCount: number;
}> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  const now = new Date();
  if (options.markAll) {
    await db
      .update(notifications)
      .set({ isRead: true, readAt: now })
      .where(and(eq(notifications.userId, actorUserId), eq(notifications.isRead, false)));
  } else if (options.notificationId && isUuid(options.notificationId)) {
    await db
      .update(notifications)
      .set({ isRead: true, readAt: now })
      .where(
        and(
          eq(notifications.id, options.notificationId),
          eq(notifications.userId, actorUserId),
          eq(notifications.isRead, false)
        )
      );
  } else {
    throw new AuthorizationError('Valid notification ID or markAll flag is required.', 400, 'INVALID_NOTIFICATION_ID');
  }

  return getNotificationsForActor(actorUserId);
}

// ============================================================================
// PLATFORM POLICIES & HELP CENTRE KNOWLEDGE BASE (NS-FND-003 .. NS-FND-007)
// ============================================================================

const VALID_HELP_CATEGORIES = new Set<string>(HELP_ARTICLE_CATEGORIES.map((c) => c.id));
const VALID_HELP_ROLES = new Set<string>(HELP_AUDIENCE_ROLES.map((r) => r.id));

function mapPolicyRow(row: typeof platformPolicies.$inferSelect): PlatformPolicyDTO {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    contentMarkdown: row.contentMarkdown,
    version: row.version,
    effectiveDate: row.effectiveDate.toISOString(),
    isPublished: row.isPublished,
    updatedBy: row.updatedBy ?? null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function mapHelpArticleRow(row: typeof helpArticles.$inferSelect): HelpArticleDTO {
  return {
    id: row.id,
    slug: row.slug,
    category: (VALID_HELP_CATEGORIES.has(row.category)
      ? row.category
      : 'GETTING_STARTED') as HelpArticleCategory,
    title: row.title,
    summary: row.summary,
    bodyMarkdown: row.bodyMarkdown,
    audienceRole: (VALID_HELP_ROLES.has(row.audienceRole)
      ? row.audienceRole
      : 'ALL') as HelpAudienceRole,
    sortOrder: row.sortOrder,
    isPublished: row.isPublished,
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function getAllPlatformPoliciesForAdmin(db: NairaScoutDb): Promise<PlatformPolicyDTO[]> {
  const rows = await db.select().from(platformPolicies).orderBy(asc(platformPolicies.slug));
  return rows.map(mapPolicyRow);
}

async function getAllHelpArticlesForAdmin(db: NairaScoutDb): Promise<HelpArticleDTO[]> {
  const rows = await db
    .select()
    .from(helpArticles)
    .orderBy(asc(helpArticles.sortOrder), asc(helpArticles.title));
  return rows.map(mapHelpArticleRow);
}

// NS-FND-003 & NS-FND-006: Public read of published Platform Policies & Programme Rules
export async function getPublishedPlatformPolicies(slug?: string): Promise<PlatformPolicyDTO[]> {
  const fallback: PlatformPolicyDTO[] = DEFAULT_PLATFORM_POLICIES_SEED.map((p, idx) => ({
    id: `seed-policy-${idx + 1}`,
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    contentMarkdown: p.contentMarkdown,
    version: p.version,
    effectiveDate: p.effectiveDate,
    isPublished: p.isPublished,
    updatedBy: null,
    updatedAt: p.effectiveDate,
  })).filter((p) => !slug || p.slug === slug);

  if (!isPostgresConfigured()) return fallback;
  const db = getDb();
  if (!db) return fallback;

  await ensureTablesReady(db);
  const rows = slug
    ? await db
        .select()
        .from(platformPolicies)
        .where(and(eq(platformPolicies.isPublished, true), eq(platformPolicies.slug, slug)))
        .orderBy(asc(platformPolicies.slug))
    : await db
        .select()
        .from(platformPolicies)
        .where(eq(platformPolicies.isPublished, true))
        .orderBy(asc(platformPolicies.slug));

  return rows.length > 0 ? rows.map(mapPolicyRow) : fallback;
}

// NS-FND-004 & NS-FND-005: Public read & keyword search of published Help Centre articles
export async function getPublishedHelpArticles(options?: {
  q?: string;
  category?: string;
}): Promise<HelpArticleDTO[]> {
  const query = (options?.q || '').trim().toLowerCase();
  const category = (options?.category || '').trim().toUpperCase();

  const filterInMemory = (list: HelpArticleDTO[]) =>
    list.filter((article) => {
      const catOk = !category || category === 'ALL' || article.category === category;
      const textOk =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.summary.toLowerCase().includes(query) ||
        article.bodyMarkdown.toLowerCase().includes(query);
      return catOk && textOk;
    });

  const fallback: HelpArticleDTO[] = DEFAULT_HELP_ARTICLES_SEED.map((a, idx) => ({
    id: `seed-article-${idx + 1}`,
    slug: a.slug,
    category: a.category,
    title: a.title,
    summary: a.summary,
    bodyMarkdown: a.bodyMarkdown,
    audienceRole: a.audienceRole,
    sortOrder: a.sortOrder,
    isPublished: a.isPublished,
    updatedAt: '2026-11-25T00:00:00.000Z',
  }));

  if (!isPostgresConfigured()) return filterInMemory(fallback);
  const db = getDb();
  if (!db) return filterInMemory(fallback);

  await ensureTablesReady(db);

  const whereClauses = [eq(helpArticles.isPublished, true)];
  if (category && category !== 'ALL' && VALID_HELP_CATEGORIES.has(category)) {
    whereClauses.push(eq(helpArticles.category, category));
  }
  if (query) {
    const pattern = `%${query.replace(/[%_\\]/g, '\\$&')}%`;
    const searchClause = or(
      ilike(helpArticles.title, pattern),
      ilike(helpArticles.summary, pattern),
      ilike(helpArticles.bodyMarkdown, pattern)
    );
    if (searchClause) whereClauses.push(searchClause);
  }

  const rows = await db
    .select()
    .from(helpArticles)
    .where(and(...whereClauses))
    .orderBy(asc(helpArticles.sortOrder), asc(helpArticles.title));

  return rows.map(mapHelpArticleRow);
}

// NS-FND-007: Admin content editor snapshot (SUPER_ADMIN & PLATFORM_ADMIN)
export async function getAdminContentSnapshot(actorUserId: string): Promise<{
  policies: PlatformPolicyDTO[];
  helpArticles: HelpArticleDTO[];
}> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['SUPER_ADMIN', 'PLATFORM_ADMIN']);

  const [policies, articles] = await Promise.all([
    getAllPlatformPoliciesForAdmin(db),
    getAllHelpArticlesForAdmin(db),
  ]);

  return { policies, helpArticles: articles };
}

// NS-FND-007: Create or update Platform Policy with version & audit trail
export async function adminUpsertPlatformPolicy(
  actorUserId: string,
  input: {
    id?: string;
    slug: string;
    title: string;
    summary: string;
    contentMarkdown: string;
    version: string;
    effectiveDate?: string;
    isPublished: boolean;
  }
): Promise<PlatformPolicyDTO> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['SUPER_ADMIN', 'PLATFORM_ADMIN']);

  const cleanSlug = slugifyCategoryName(input.slug || input.title);
  const title = (input.title || '').trim();
  const summary = (input.summary || '').trim();
  const contentMarkdown = (input.contentMarkdown || '').trim();
  const version = (input.version || '1.0.0').trim();
  const effectiveDate = input.effectiveDate ? new Date(input.effectiveDate) : new Date();

  if (!cleanSlug || title.length < 3 || summary.length < 5 || contentMarkdown.length < 10) {
    throw new AuthorizationError(
      'Policy slug, title, summary, and markdown content are required.',
      400,
      'INVALID_POLICY_PAYLOAD'
    );
  }
  if (Number.isNaN(effectiveDate.getTime())) {
    throw new AuthorizationError('Valid effective date is required.', 400, 'INVALID_EFFECTIVE_DATE');
  }

  return db.transaction(async (tx) => {
    const now = new Date();
    let existing: typeof platformPolicies.$inferSelect | undefined;
    if (input.id && isUuid(input.id)) {
      const rows = await tx
        .select()
        .from(platformPolicies)
        .where(eq(platformPolicies.id, input.id))
        .limit(1);
      existing = rows[0];
    } else {
      const rows = await tx
        .select()
        .from(platformPolicies)
        .where(eq(platformPolicies.slug, cleanSlug))
        .limit(1);
      existing = rows[0];
    }

    if (existing) {
      const [updated] = await tx
        .update(platformPolicies)
        .set({
          slug: cleanSlug,
          title,
          summary,
          contentMarkdown,
          version,
          effectiveDate,
          isPublished: input.isPublished,
          updatedBy: actorUserId,
          updatedAt: now,
        })
        .where(eq(platformPolicies.id, existing.id))
        .returning();

      await tx.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: actorUserId,
        action: 'UPDATE_PLATFORM_POLICY',
        entityType: 'platform_policy',
        entityId: updated.id,
        previousValue: {
          slug: existing.slug,
          title: existing.title,
          version: existing.version,
          isPublished: existing.isPublished,
        },
        newValue: {
          slug: updated.slug,
          title: updated.title,
          version: updated.version,
          isPublished: updated.isPublished,
        },
        reason: `Admin updated platform policy "${updated.slug}" (v${updated.version})`,
      });

      return mapPolicyRow(updated);
    }

    const [created] = await tx
      .insert(platformPolicies)
      .values({
        slug: cleanSlug,
        title,
        summary,
        contentMarkdown,
        version,
        effectiveDate,
        isPublished: input.isPublished,
        updatedBy: actorUserId,
        updatedAt: now,
      })
      .returning();

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: actorUserId,
      action: 'CREATE_PLATFORM_POLICY',
      entityType: 'platform_policy',
      entityId: created.id,
      previousValue: null,
      newValue: {
        slug: created.slug,
        title: created.title,
        version: created.version,
        isPublished: created.isPublished,
      },
      reason: `Admin created platform policy "${created.slug}" (v${created.version})`,
    });

    return mapPolicyRow(created);
  });
}

// NS-FND-007: Create or update Help Centre article with audit trail
export async function adminUpsertHelpArticle(
  actorUserId: string,
  input: {
    id?: string;
    slug: string;
    category: string;
    title: string;
    summary: string;
    bodyMarkdown: string;
    audienceRole: string;
    sortOrder?: number;
    isPublished: boolean;
  }
): Promise<HelpArticleDTO> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['SUPER_ADMIN', 'PLATFORM_ADMIN']);

  const cleanSlug = slugifyCategoryName(input.slug || input.title);
  const category = (input.category || '').trim().toUpperCase();
  const title = (input.title || '').trim();
  const summary = (input.summary || '').trim();
  const bodyMarkdown = (input.bodyMarkdown || '').trim();
  const audienceRole = (input.audienceRole || 'ALL').trim().toUpperCase();
  const sortOrder = Number.isFinite(Number(input.sortOrder)) ? Number(input.sortOrder) : 0;

  if (!cleanSlug || title.length < 3 || summary.length < 5 || bodyMarkdown.length < 10) {
    throw new AuthorizationError(
      'Article slug, title, summary, and markdown body are required.',
      400,
      'INVALID_HELP_ARTICLE_PAYLOAD'
    );
  }
  if (!VALID_HELP_CATEGORIES.has(category)) {
    throw new AuthorizationError('Invalid Help Centre article category.', 400, 'INVALID_CATEGORY');
  }
  if (!VALID_HELP_ROLES.has(audienceRole)) {
    throw new AuthorizationError('Invalid audience role.', 400, 'INVALID_AUDIENCE_ROLE');
  }

  return db.transaction(async (tx) => {
    const now = new Date();
    let existing: typeof helpArticles.$inferSelect | undefined;
    if (input.id && isUuid(input.id)) {
      const rows = await tx
        .select()
        .from(helpArticles)
        .where(eq(helpArticles.id, input.id))
        .limit(1);
      existing = rows[0];
    } else {
      const rows = await tx
        .select()
        .from(helpArticles)
        .where(eq(helpArticles.slug, cleanSlug))
        .limit(1);
      existing = rows[0];
    }

    if (existing) {
      const [updated] = await tx
        .update(helpArticles)
        .set({
          slug: cleanSlug,
          category,
          title,
          summary,
          bodyMarkdown,
          audienceRole,
          sortOrder,
          isPublished: input.isPublished,
          updatedAt: now,
        })
        .where(eq(helpArticles.id, existing.id))
        .returning();

      await tx.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: actorUserId,
        action: 'UPDATE_HELP_ARTICLE',
        entityType: 'help_article',
        entityId: updated.id,
        previousValue: {
          slug: existing.slug,
          category: existing.category,
          title: existing.title,
          isPublished: existing.isPublished,
        },
        newValue: {
          slug: updated.slug,
          category: updated.category,
          title: updated.title,
          isPublished: updated.isPublished,
        },
        reason: `Admin updated help article "${updated.slug}"`,
      });

      return mapHelpArticleRow(updated);
    }

    const [created] = await tx
      .insert(helpArticles)
      .values({
        slug: cleanSlug,
        category,
        title,
        summary,
        bodyMarkdown,
        audienceRole,
        sortOrder,
        isPublished: input.isPublished,
        updatedAt: now,
      })
      .returning();

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: actorUserId,
      action: 'CREATE_HELP_ARTICLE',
      entityType: 'help_article',
      entityId: created.id,
      previousValue: null,
      newValue: {
        slug: created.slug,
        category: created.category,
        title: created.title,
        isPublished: created.isPublished,
      },
      reason: `Admin created help article "${created.slug}"`,
    });

    return mapHelpArticleRow(created);
  });
}

// ============================================================================
// MODULE 4 SECURITY EVENTS, REAUTHENTICATION & ACCOUNT RECOVERY (NS-AUT-003..007)
// ============================================================================

// NS-AUT-005: Record fresh reauthentication timestamp (last_reauthenticated_at)
export async function recordUserReauthentication(
  actorUserId: string,
  method: 'PASSWORD' | 'EMAIL_OTP'
): Promise<{ lastReauthenticatedAt: string }> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  const now = new Date();
  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({
        lastReauthenticatedAt: now,
        updatedAt: now,
      })
      .where(eq(users.id, actorUserId));

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: actorUserId,
      action: 'SENSITIVE_ACTION_REAUTHENTICATED',
      entityType: 'users',
      entityId: actorUserId,
      newValue: { method, lastReauthenticatedAt: now.toISOString() },
      reason: `Fresh identity confirmation completed via ${method}`,
    });
  });

  return { lastReauthenticatedAt: now.toISOString() };
}

export type SecurityEventAction =
  | 'PASSWORD_RESET_COMPLETED'
  | 'PASSWORD_CHANGED'
  | 'OTHER_SESSIONS_REVOKED'
  | 'EMAIL_CHANGE_REQUESTED'
  | 'MFA_ENABLED'
  | 'MFA_DISABLED';

// NS-AUT-003, NS-AUT-004, NS-AUT-005 & NS-AUT-006: Audited security lifecycle events
export async function recordSecurityEventForActor(
  actorUserId: string,
  action: SecurityEventAction,
  details?: Record<string, unknown>
): Promise<{ ok: true }> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  if (
    action === 'PASSWORD_CHANGED' ||
    action === 'EMAIL_CHANGE_REQUESTED' ||
    action === 'MFA_DISABLED'
  ) {
    assertRecentReauthentication(ctx);
  }

  const now = new Date();
  await db.transaction(async (tx) => {
    if (action === 'MFA_ENABLED') {
      await tx
        .update(users)
        .set({ mfaEnabled: true, updatedAt: now })
        .where(eq(users.id, actorUserId));
    } else if (action === 'MFA_DISABLED') {
      await tx
        .update(users)
        .set({ mfaEnabled: false, updatedAt: now })
        .where(eq(users.id, actorUserId));
    } else if (action === 'PASSWORD_RESET_COMPLETED' || action === 'PASSWORD_CHANGED') {
      await tx
        .update(users)
        .set({ lastReauthenticatedAt: now, updatedAt: now })
        .where(eq(users.id, actorUserId));
    }

    const notificationCopy: Record<SecurityEventAction, { title: string; body: string }> = {
      PASSWORD_RESET_COMPLETED: {
        title: 'Password Reset Completed',
        body: 'Your account password was reset and all other active sessions were signed out.',
      },
      PASSWORD_CHANGED: {
        title: 'Password Changed',
        body: 'Your account password was updated and all other active devices were signed out.',
      },
      OTHER_SESSIONS_REVOKED: {
        title: 'Other Devices Signed Out',
        body: 'All other active sessions on your Nairascout account were signed out.',
      },
      EMAIL_CHANGE_REQUESTED: {
        title: 'Email Change Requested',
        body: 'A new email verification request was initiated. Your primary email stays unchanged until confirmed.',
      },
      MFA_ENABLED: {
        title: 'Two-Factor Authentication Enabled',
        body: 'TOTP Authenticator 2FA is now active on your Nairascout account.',
      },
      MFA_DISABLED: {
        title: 'Two-Factor Authentication Disabled',
        body: 'TOTP Authenticator 2FA was disabled on your Nairascout account.',
      },
    };

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: actorUserId,
      action,
      entityType: 'users',
      entityId: actorUserId,
      newValue: details ?? {},
      reason: notificationCopy[action].body,
    });

    await tx.insert(notifications).values({
      userId: actorUserId,
      category: 'SECURITY',
      title: notificationCopy[action].title,
      body: notificationCopy[action].body,
      actionUrl: '/settings',
      isRead: false,
    });
  });

  return { ok: true };
}

// NS-AUT-007: Public submission of lost-email account recovery request (anti-enumeration safe)
export async function submitAccountRecoveryRequest(input: {
  claimedEmail: string;
  claimedUsername?: string | null;
  contactEmailForUpdates: string;
  reason: string;
  evidencePaths: string[];
}): Promise<{ id: string; status: 'SUBMITTED' }> {
  const db = requireDb();
  await ensureTablesReady(db);

  const claimedEmail = input.claimedEmail.trim().toLowerCase();
  const claimedUsername = input.claimedUsername?.trim().toLowerCase() || null;
  const contactEmail = input.contactEmailForUpdates.trim().toLowerCase();
  const reason = input.reason.trim();

  if (!claimedEmail || !contactEmail || reason.length < 15) {
    throw new AuthorizationError(
      'Claimed email, reachable contact email, and a detailed reason (minimum 15 chars) are required.',
      400,
      'INVALID_RECOVERY_PAYLOAD'
    );
  }
  if (input.evidencePaths.length === 0) {
    throw new AuthorizationError(
      'Upload government ID or ownership evidence before submitting an account recovery request.',
      400,
      'EVIDENCE_REQUIRED'
    );
  }

  let matchedUserId: string | null = null;
  const byEmail = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, claimedEmail))
    .limit(1);
  if (byEmail[0]) {
    matchedUserId = byEmail[0].id;
  } else if (claimedUsername) {
    const byHandle = await db
      .select({ userId: scoutProfiles.userId })
      .from(scoutProfiles)
      .where(eq(scoutProfiles.username, claimedUsername))
      .limit(1);
    if (byHandle[0]) {
      matchedUserId = byHandle[0].userId;
    }
  }

  const [created] = await db
    .insert(accountRecoveryRequests)
    .values({
      targetUserId: matchedUserId,
      claimedEmail,
      claimedUsername,
      contactEmailForUpdates: contactEmail,
      reason,
      evidencePaths: input.evidencePaths,
      status: 'SUBMITTED',
    })
    .returning();

  return { id: created.id, status: 'SUBMITTED' };
}

// NS-AUT-007: Stage 1 Support/Trust Officer review & recommendation
export async function adminReviewRecoveryRequest(
  actorUserId: string,
  input: {
    requestId: string;
    decision: 'UNDER_REVIEW' | 'RECOMMENDED_APPROVAL' | 'REJECTED';
    reviewerNotes: string;
  }
) {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['SUPPORT_OFFICER', 'TRUST_AND_SAFETY']);

  if (!isUuid(input.requestId)) {
    throw new AuthorizationError('Invalid recovery request ID.', 400, 'INVALID_RECOVERY_ID');
  }
  const notes = input.reviewerNotes.trim();
  if (notes.length < 5 && input.decision !== 'UNDER_REVIEW') {
    throw new AuthorizationError(
      'Documented reviewer notes are required before recommending approval or rejecting.',
      400,
      'REVIEWER_NOTES_REQUIRED'
    );
  }

  return db.transaction(async (tx) => {
    const rows = await tx
      .select()
      .from(accountRecoveryRequests)
      .where(eq(accountRecoveryRequests.id, input.requestId))
      .limit(1);
    const current = rows[0];
    if (!current) {
      throw new AuthorizationError('Recovery request not found.', 404, 'RECOVERY_NOT_FOUND');
    }
    if (current.status === 'APPROVED' || current.status === 'REJECTED') {
      throw new AuthorizationError(
        `Recovery request is already ${current.status}.`,
        409,
        'RECOVERY_ALREADY_DECIDED'
      );
    }

    const now = new Date();
    const [updated] = await tx
      .update(accountRecoveryRequests)
      .set({
        status: input.decision,
        reviewedBy: actorUserId,
        reviewerNotes: notes || 'Review claimed by support officer',
        reviewedAt: now,
        updatedAt: now,
      })
      .where(eq(accountRecoveryRequests.id, current.id))
      .returning();

    if (current.targetUserId) {
      await tx.insert(auditLogs).values({
        actorId: actorUserId,
        affectedUserId: current.targetUserId,
        action: `ACCOUNT_RECOVERY_${input.decision}`,
        entityType: 'account_recovery_requests',
        entityId: current.id,
        previousValue: { status: current.status },
        newValue: { status: input.decision, claimedEmail: current.claimedEmail },
        reason: notes || 'Recovery request review updated',
      });
    }

    return updated;
  });
}

// NS-AUT-007: Stage 2 Distinct Officer Approval -> Email Update, Session Revocation & 24-Hour Cooling-Off Lock
export async function adminApproveRecoveryRequest(
  actorUserId: string,
  input: {
    requestId: string;
    approvalNotes: string;
  }
) {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['SUPPORT_OFFICER', 'TRUST_AND_SAFETY']);

  if (!isUuid(input.requestId)) {
    throw new AuthorizationError('Invalid recovery request ID.', 400, 'INVALID_RECOVERY_ID');
  }
  const approvalNotes = input.approvalNotes.trim();
  if (approvalNotes.length < 5) {
    throw new AuthorizationError(
      'Documented approval justification (minimum 5 chars) is required.',
      400,
      'APPROVAL_NOTES_REQUIRED'
    );
  }

  const reqRows = await db
    .select()
    .from(accountRecoveryRequests)
    .where(eq(accountRecoveryRequests.id, input.requestId))
    .limit(1);
  const current = reqRows[0];
  if (!current) {
    throw new AuthorizationError('Recovery request not found.', 404, 'RECOVERY_NOT_FOUND');
  }
  if (current.status === 'APPROVED' || current.status === 'REJECTED') {
    throw new AuthorizationError(
      `Recovery request is already ${current.status}.`,
      409,
      'RECOVERY_ALREADY_DECIDED'
    );
  }
  if (current.status !== 'RECOMMENDED_APPROVAL') {
    throw new AuthorizationError(
      'Recovery request must first be recommended for approval by a reviewing officer.',
      409,
      'RECOVERY_REVIEW_REQUIRED'
    );
  }

  assertIndependentRecoveryOfficers(current.reviewedBy, actorUserId);

  let targetUserId = current.targetUserId;
  if (!targetUserId) {
    const byEmail = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, current.claimedEmail.toLowerCase()))
      .limit(1);
    targetUserId = byEmail[0]?.id ?? null;
  }
  if (!targetUserId && current.claimedUsername) {
    const byHandle = await db
      .select({ userId: scoutProfiles.userId })
      .from(scoutProfiles)
      .where(eq(scoutProfiles.username, current.claimedUsername.toLowerCase()))
      .limit(1);
    targetUserId = byHandle[0]?.userId ?? null;
  }
  if (!targetUserId) {
    throw new AuthorizationError(
      'Could not resolve a matching user account for this recovery request.',
      404,
      'TARGET_USER_NOT_FOUND'
    );
  }

  const targetRows = await db.select().from(users).where(eq(users.id, targetUserId)).limit(1);
  const targetUser = targetRows[0];
  if (!targetUser) {
    throw new AuthorizationError('Target user record does not exist.', 404, 'TARGET_USER_NOT_FOUND');
  }

  const newEmail = current.contactEmailForUpdates.trim().toLowerCase();
  const oldEmail = targetUser.email.trim().toLowerCase();

  const emailTaken = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, newEmail))
    .limit(1);
  if (emailTaken[0] && emailTaken[0].id !== targetUserId) {
    throw new AuthorizationError(
      `The update email ${newEmail} is already registered to another Nairascout account.`,
      409,
      'EMAIL_ALREADY_IN_USE'
    );
  }

  const supabaseAdmin = createSupabaseAdminClient();
  if (supabaseAdmin) {
    const { error: authUpdateErr } = await supabaseAdmin.auth.admin.updateUserById(targetUserId, {
      email: newEmail,
      email_confirm: true,
    });
    if (authUpdateErr) {
      throw new AuthorizationError(
        `Supabase Auth email update failed: ${authUpdateErr.message}`,
        502,
        'SUPABASE_ADMIN_UPDATE_FAILED'
      );
    }
  }

  // Revoke all existing Supabase Auth sessions for target user
  await db
    .execute(sql`DELETE FROM auth.sessions WHERE user_id = ${targetUserId}::uuid`)
    .catch(() => undefined);
  await db
    .execute(sql`DELETE FROM auth.refresh_tokens WHERE user_id = ${targetUserId}::text`)
    .catch(() => undefined);

  const now = new Date();
  const cooldownUntil = new Date(now.getTime() + WITHDRAWAL_COOLDOWN_HOURS * 60 * 60 * 1000);

  return db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({
        email: newEmail,
        emailVerifiedAt: now,
        withdrawalCooldownUntil: cooldownUntil,
        lastReauthenticatedAt: null,
        updatedAt: now,
      })
      .where(eq(users.id, targetUserId!));

    const [updated] = await tx
      .update(accountRecoveryRequests)
      .set({
        targetUserId,
        status: 'APPROVED',
        approvedBy: actorUserId,
        approvalNotes,
        approvedAt: now,
        updatedAt: now,
      })
      .where(eq(accountRecoveryRequests.id, current.id))
      .returning();

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: targetUserId!,
      action: 'ACCOUNT_RECOVERY_APPROVED',
      entityType: 'account_recovery_requests',
      entityId: current.id,
      previousValue: { email: oldEmail, status: current.status },
      newValue: {
        email: newEmail,
        status: 'APPROVED',
        sessionsRevoked: true,
        withdrawalCooldownUntil: cooldownUntil.toISOString(),
        notifiedEmails: [oldEmail, newEmail],
      },
      reason: approvalNotes,
    });

    await tx.insert(notifications).values({
      userId: targetUserId!,
      category: 'SECURITY',
      title: 'Account Recovery Approved (24h Financial Cooling-Off Active)',
      body: `Your account email was updated from ${oldEmail} to ${newEmail}, all prior sessions were signed out, and a 24-hour cooling-off lock applies to withdrawals and payout bank edits until ${cooldownUntil.toUTCString()}. Both addresses were notified.`,
      actionUrl: '/settings',
      isRead: false,
    });

    return {
      request: updated,
      oldEmail,
      newEmail,
      withdrawalCooldownUntil: cooldownUntil.toISOString(),
    };
  });
}

// Keep reference to dataRetentionSchedule exported for schema completeness checks
export async function getDataRetentionScheduleForAdmin(actorUserId: string) {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ALL_PLATFORM_ADMIN_ROLES);
  return db.select().from(dataRetentionSchedule).orderBy(asc(dataRetentionSchedule.tableName));
}

// ============================================================================
// MODULE 5: SCOUT STATS, ACTIVITY FEED, CURSOR COMMISSIONS, NOTIF PREFS & WITHDRAWALS
// ============================================================================

// NS-SCT-056 & NS-PRD12-012 (12.21.7): Bot-filtered, 30-min session-deduplicated referral view tracking & external link claim
export async function markReferralEventOpenedForActor(
  actorUserId: string | null,
  referralEventIdOrToken: string,
  options?: { userAgent?: string | null; sessionKey?: string | null; claimSource?: string }
): Promise<{ ok: boolean; ignored?: boolean; openedAt: string | null; referralEventId?: string }> {
  if (isBotOrPreviewUserAgent(options?.userAgent)) {
    return { ok: true, ignored: true, openedAt: null };
  }

  const db = requireDb();
  await ensureTablesReady(db);
  const key = referralEventIdOrToken.trim();
  if (!key) {
    return { ok: false, openedAt: null };
  }

  const rows = isUuid(key)
    ? await db
        .select()
        .from(productReferralEvents)
        .where(eq(productReferralEvents.id, key))
        .limit(1)
    : await db
        .select()
        .from(productReferralEvents)
        .where(eq(productReferralEvents.referralToken, key))
        .limit(1);

  const ev = rows[0];
  if (!ev) return { ok: false, openedAt: null };

  // Never count sender opening their own referral card or link as a recipient view
  if (actorUserId && ev.senderScoutId === actorUserId) {
    return { ok: false, openedAt: ev.openedAt?.toISOString() ?? null, referralEventId: ev.id };
  }

  const now = new Date();
  const resolvedSessionKey =
    options?.sessionKey?.trim() || (actorUserId ? `user:${actorUserId}` : 'guest:anon');
  const dedupCutoff = new Date(now.getTime() - REFERRAL_VIEW_SESSION_WINDOW_MINUTES * 60 * 1000);

  const recentViews = await db
    .select({ id: referralViews.id })
    .from(referralViews)
    .where(
      and(
        eq(referralViews.referralEventId, ev.id),
        eq(referralViews.sessionKey, resolvedSessionKey),
        gte(referralViews.createdAt, dedupCutoff)
      )
    )
    .limit(1);

  if (recentViews.length === 0) {
    await db.insert(referralViews).values({
      referralEventId: ev.id,
      viewerUserId: actorUserId,
      sessionKey: resolvedSessionKey,
      userAgent: options?.userAgent ? options.userAgent.slice(0, 240) : null,
      isAuthenticated: Boolean(actorUserId),
      isUniqueSessionView: true,
      isUniqueEventView: !ev.openedAt,
    });
  }

  const effectiveExpMs = Math.max(
    ev.expiresAt.getTime(),
    ev.protectionExpiresAt?.getTime() ?? 0
  );
  if (
    actorUserId &&
    ev.channel === 'EXTERNAL_LINK' &&
    ev.lifecycleStatus === 'ACTIVE' &&
    effectiveExpMs >= now.getTime()
  ) {
    const [blockRow] = await db
      .select({ blockerId: userBlocks.blockerId })
      .from(userBlocks)
      .where(
        and(
          eq(userBlocks.status, 'ACTIVE'),
          or(
            and(eq(userBlocks.blockerId, actorUserId), eq(userBlocks.blockedId, ev.senderScoutId)),
            and(eq(userBlocks.blockerId, ev.senderScoutId), eq(userBlocks.blockedId, actorUserId))
          )
        )
      )
      .limit(1);
    if (!blockRow) {
      await db
        .insert(referralRecipients)
        .values({
          referralEventId: ev.id,
          recipientUserId: actorUserId,
          claimSource: options?.claimSource || 'LINK_VISIT',
          viewingStatus: 'VIEWED',
          lastOpenedAt: now,
        })
        .onConflictDoUpdate({
          target: [referralRecipients.referralEventId, referralRecipients.recipientUserId],
          set: {
            lastOpenedAt: now,
            viewingStatus: 'VIEWED',
          },
        });
    }
  }

  if (ev.openedAt && ev.viewingStatus === 'VIEWED') {
    return { ok: true, openedAt: ev.openedAt.toISOString(), referralEventId: ev.id };
  }

  await db
    .update(productReferralEvents)
    .set({
      deliveredAt: ev.deliveredAt ?? ev.createdAt,
      openedAt: ev.openedAt ?? now,
      viewingStatus: 'VIEWED',
    })
    .where(eq(productReferralEvents.id, ev.id));

  if (ev.viewingStatus !== 'VIEWED') {
    await db.insert(referralStatusHistory).values({
      referralEventId: ev.id,
      actorUserId,
      dimension: 'VIEWING',
      previousStatus: ev.viewingStatus || 'NOT_VIEWED',
      newStatus: 'VIEWED',
      reason: 'First valid non-bot view recorded',
    });
  }

  return { ok: true, openedAt: (ev.openedAt ?? now).toISOString(), referralEventId: ev.id };
}

// NS-UI-023 & NS-PRD12-009: Resolve UUID OR external referral_token to target PDP & actionability metadata
export async function getReferralEventDestinationById(referralEventIdOrToken: string): Promise<{
  id: string;
  productListingId: string;
  senderHandle: string | null;
  channel: ReferralChannel;
  referralToken: string | null;
  lifecycleStatus: ReferralLifecycleStatus;
  expiresAt: string;
  note: string;
  isActionable: boolean;
  unavailableReason: string | null;
} | null> {
  const db = getDb();
  const key = referralEventIdOrToken.trim();
  if (!db || !key) return null;
  await ensureTablesReady(db);

  const rows = isUuid(key)
    ? await db
        .select()
        .from(productReferralEvents)
        .where(eq(productReferralEvents.id, key))
        .limit(1)
    : await db
        .select()
        .from(productReferralEvents)
        .where(eq(productReferralEvents.referralToken, key))
        .limit(1);

  const row = rows[0];
  if (!row) return null;

  const [senderRows, listingRows] = await Promise.all([
    db
      .select({ username: scoutProfiles.username })
      .from(scoutProfiles)
      .where(eq(scoutProfiles.userId, row.senderScoutId))
      .limit(1),
    db
      .select({
        status: productListings.status,
        availabilityStatus: productListings.availabilityStatus,
        expiresAt: productListings.expiresAt,
      })
      .from(productListings)
      .where(eq(productListings.id, row.productListingId))
      .limit(1),
  ]);

  const nowMs = Date.now();
  const expiredByTime = row.expiresAt.getTime() <= nowMs;
  const effectiveLifecycle: ReferralLifecycleStatus =
    row.lifecycleStatus === 'ACTIVE' && expiredByTime
      ? 'EXPIRED'
      : ((row.lifecycleStatus || 'ACTIVE') as ReferralLifecycleStatus);
  const listing = listingRows[0];

  let unavailableReason: string | null = null;
  if (effectiveLifecycle === 'WITHDRAWN') {
    unavailableReason = 'This product referral was withdrawn by the Scout.';
  } else if (effectiveLifecycle === 'RESTRICTED') {
    unavailableReason = 'This product referral is no longer available.';
  } else if (effectiveLifecycle === 'EXPIRED' || row.status === 'expired') {
    unavailableReason = 'This referral link has expired after its 30-day window.';
  } else if (!listing || listing.status !== 'PUBLISHED') {
    unavailableReason = 'This product listing is no longer active.';
  } else if (
    listing.availabilityStatus === 'DISCONTINUED' ||
    listing.availabilityStatus === 'TEMPORARILY_UNAVAILABLE'
  ) {
    unavailableReason = 'This product is temporarily unavailable or discontinued.';
  }

  return {
    id: row.id,
    productListingId: row.productListingId,
    senderHandle: senderRows[0]?.username ?? null,
    channel: (row.channel === 'EXTERNAL_LINK' ? 'EXTERNAL_LINK' : 'IN_APP') as ReferralChannel,
    referralToken: row.referralToken ?? null,
    lifecycleStatus: effectiveLifecycle,
    expiresAt: row.expiresAt.toISOString(),
    note: row.note,
    isActionable: unavailableReason === null,
    unavailableReason,
  };
}

// NS-PRD12-014 (12.14.6): Record forwarding separately without mutating original sender or ancestry
export async function recordReferralForwardingForActor(
  actorUserId: string | null,
  referralEventIdOrToken: string,
  shareChannel = 'copy_link'
): Promise<{ ok: boolean; referralEventId: string; sharePath: string }> {
  const db = requireDb();
  await ensureTablesReady(db);
  const key = referralEventIdOrToken.trim();
  if (!key) {
    throw new AuthorizationError('Referral identifier is required.', 400, 'INVALID_REFERRAL');
  }

  const rows = isUuid(key)
    ? await db
        .select()
        .from(productReferralEvents)
        .where(eq(productReferralEvents.id, key))
        .limit(1)
    : await db
        .select()
        .from(productReferralEvents)
        .where(eq(productReferralEvents.referralToken, key))
        .limit(1);

  const ev = rows[0];
  if (!ev) {
    throw new AuthorizationError('Referral event not found.', 404, 'REFERRAL_NOT_FOUND');
  }
  if (ev.lifecycleStatus !== 'ACTIVE' || ev.expiresAt.getTime() <= Date.now()) {
    throw new AuthorizationError('Only active referrals can be forwarded.', 409, 'REFERRAL_INACTIVE');
  }

  await db.insert(referralForwardingEvents).values({
    referralEventId: ev.id,
    forwardedByUserId: actorUserId,
    shareChannel: shareChannel.slice(0, 40) || 'copy_link',
  });

  const sharePath = `/r/${ev.referralToken || ev.id}`;
  return { ok: true, referralEventId: ev.id, sharePath };
}

// NS-PRD12-011 (12.11): Recipient inbox archive/restore (never blocks attribution or checkout)
export async function archiveReferralForActor(
  actorUserId: string,
  referralEventId: string,
  archived = true
): Promise<{ ok: boolean; archivedAt: string | null }> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  if (!isUuid(referralEventId)) {
    throw new AuthorizationError('Valid referral event ID is required.', 400, 'INVALID_REFERRAL');
  }
  const [ev] = await db
    .select()
    .from(productReferralEvents)
    .where(eq(productReferralEvents.id, referralEventId))
    .limit(1);
  if (!ev) {
    throw new AuthorizationError('Referral event not found.', 404, 'REFERRAL_NOT_FOUND');
  }

  const now = new Date();
  const nextVal = archived ? now : null;

  if (ev.channel === 'EXTERNAL_LINK') {
    const [claim] = await db
      .select()
      .from(referralRecipients)
      .where(
        and(
          eq(referralRecipients.referralEventId, ev.id),
          eq(referralRecipients.recipientUserId, actorUserId)
        )
      )
      .limit(1);
    if (!claim) {
      throw new AuthorizationError('You do not have this referral in your inbox.', 403, 'FORBIDDEN');
    }
    await db
      .update(referralRecipients)
      .set({ archivedAt: nextVal })
      .where(eq(referralRecipients.id, claim.id));
  } else {
    if (ev.recipientScoutId !== actorUserId) {
      throw new AuthorizationError('You can only archive referrals received by you.', 403, 'FORBIDDEN');
    }
    await db
      .update(productReferralEvents)
      .set({ archivedAt: nextVal })
      .where(eq(productReferralEvents.id, ev.id));
  }

  await db.insert(referralStatusHistory).values({
    referralEventId: ev.id,
    actorUserId,
    dimension: 'ARCHIVE',
    previousStatus: archived ? 'UNARCHIVED' : 'ARCHIVED',
    newStatus: archived ? 'ARCHIVED' : 'UNARCHIVED',
    reason: archived ? 'Recipient archived referral card' : 'Recipient restored referral card',
  });

  return { ok: true, archivedAt: nextVal ? nextVal.toISOString() : null };
}

// NS-PRD12-016 (12.16 & 12.21.6): Sender withdraws referral (halts future attribution; preserves active 7d protection & confirmed orders)
export async function withdrawReferralForActor(
  actorUserId: string,
  referralEventId: string
): Promise<{ ok: boolean; lifecycleStatus: ReferralLifecycleStatus; withdrawnAt: string }> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  if (!isUuid(referralEventId)) {
    throw new AuthorizationError('Valid referral event ID is required.', 400, 'INVALID_REFERRAL');
  }
  const [ev] = await db
    .select()
    .from(productReferralEvents)
    .where(eq(productReferralEvents.id, referralEventId))
    .limit(1);
  if (!ev) {
    throw new AuthorizationError('Referral event not found.', 404, 'REFERRAL_NOT_FOUND');
  }
  if (ev.senderScoutId !== actorUserId) {
    throw new AuthorizationError('Only the referral sender can withdraw this referral.', 403, 'FORBIDDEN');
  }
  if (ev.lifecycleStatus === 'WITHDRAWN') {
    return {
      ok: true,
      lifecycleStatus: 'WITHDRAWN',
      withdrawnAt: (ev.withdrawnAt ?? new Date()).toISOString(),
    };
  }
  if (ev.lifecycleStatus === 'RESTRICTED') {
    throw new AuthorizationError('Restricted referrals cannot be withdrawn.', 409, 'REFERRAL_RESTRICTED');
  }

  const now = new Date();
  await db.transaction(async (tx) => {
    const keepStatusConverted = ev.status === 'converted';
    await tx
      .update(productReferralEvents)
      .set({
        lifecycleStatus: 'WITHDRAWN',
        withdrawnAt: now,
        status: keepStatusConverted ? 'converted' : 'expired',
      })
      .where(eq(productReferralEvents.id, ev.id));

    await tx.insert(referralStatusHistory).values({
      referralEventId: ev.id,
      actorUserId,
      dimension: 'LIFECYCLE',
      previousStatus: ev.lifecycleStatus || 'ACTIVE',
      newStatus: 'WITHDRAWN',
      reason: 'Withdrawn by sender Scout (existing protected checkouts & confirmed commissions preserved)',
    });

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: actorUserId,
      action: 'PRODUCT_REFERRAL_WITHDRAWN',
      entityType: 'product_referral_events',
      entityId: ev.id,
      previousValue: { lifecycleStatus: ev.lifecycleStatus },
      newValue: { lifecycleStatus: 'WITHDRAWN', withdrawnAt: now.toISOString() },
      reason: 'Sender withdrew referral',
    });
  });

  return { ok: true, lifecycleStatus: 'WITHDRAWN', withdrawnAt: now.toISOString() };
}

// NS-PRD12-011: 20-record paginated Inbox endpoint with filter tabs
export async function getPaginatedReferralInboxForActor(
  actorUserId: string,
  options?: {
    filter?: 'all' | 'active_unviewed' | 'viewed' | 'archived' | 'expired';
    page?: number;
    pageSize?: number;
  }
): Promise<{
  items: ProductReferralEvent[];
  totalCount: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  const page = Math.max(1, Math.floor(options?.page ?? 1));
  const pageSize = Math.min(50, Math.max(1, Math.floor(options?.pageSize ?? REFERRAL_INBOX_PAGE_SIZE)));
  const filter = options?.filter || 'all';

  const [myInAppRows, myClaims, blockRows] = await Promise.all([
    db
      .select()
      .from(productReferralEvents)
      .where(eq(productReferralEvents.recipientScoutId, actorUserId))
      .orderBy(desc(productReferralEvents.createdAt)),
    db
      .select()
      .from(referralRecipients)
      .where(eq(referralRecipients.recipientUserId, actorUserId)),
    db
      .select()
      .from(userBlocks)
      .where(
        and(
          eq(userBlocks.status, 'ACTIVE'),
          or(eq(userBlocks.blockerId, actorUserId), eq(userBlocks.blockedId, actorUserId))
        )
      ),
  ]);

  const blockedSenderIds = new Set<string>(
    blockRows.map((b) => (b.blockerId === actorUserId ? b.blockedId : b.blockerId))
  );
  const claimByEventId = new Map(myClaims.map((c) => [c.referralEventId, c]));
  const claimedIds = myClaims.map((c) => c.referralEventId).filter((id) => !myInAppRows.some((r) => r.id === id));
  const claimedExtRows =
    claimedIds.length > 0
      ? await db
          .select()
          .from(productReferralEvents)
          .where(inArray(productReferralEvents.id, claimedIds))
      : [];

  const combinedRows = [...myInAppRows, ...claimedExtRows]
    .filter((r) => !blockedSenderIds.has(r.senderScoutId))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const senderIds = Array.from(new Set(combinedRows.map((r) => r.senderScoutId)));
  const senderScouts =
    senderIds.length > 0
      ? await db.select().from(scoutProfiles).where(inArray(scoutProfiles.userId, senderIds))
      : [];
  const senderMap = new Map(senderScouts.map((s) => [s.userId, s]));
  const viewerScout = await db
    .select()
    .from(scoutProfiles)
    .where(eq(scoutProfiles.userId, actorUserId))
    .limit(1);

  const nowMs = Date.now();
  const mapped: ProductReferralEvent[] = combinedRows.map((r) => {
    const claim = claimByEventId.get(r.id) ?? null;
    const sender = senderMap.get(r.senderScoutId);
    const effExpMs = Math.max(
      r.expiresAt.getTime(),
      r.protectionExpiresAt ? r.protectionExpiresAt.getTime() : 0
    );
    const baseLifecycle = (r.lifecycleStatus || 'ACTIVE') as ReferralLifecycleStatus;
    const effectiveLifecycle: ReferralLifecycleStatus =
      baseLifecycle === 'ACTIVE' && effExpMs < nowMs ? 'EXPIRED' : baseLifecycle;
    const viewingStatus = (
      claim?.viewingStatus ||
      r.viewingStatus ||
      (r.openedAt ? 'VIEWED' : 'NOT_VIEWED')
    ) as ReferralViewingStatus;
    const archivedAt = claim ? claim.archivedAt : r.archivedAt;

    return {
      id: r.id,
      productListingId: r.productListingId,
      senderScoutId: r.senderScoutId,
      senderHandle: sender?.username || 'scout',
      senderDisplayName: sender?.displayName || 'Scout',
      recipientScoutId: r.recipientScoutId || actorUserId,
      recipientHandle: viewerScout[0]?.username || 'you',
      recipientDisplayName: viewerScout[0]?.displayName || 'You',
      note: r.note,
      ancestryPathSignature: r.ancestryPathSignature,
      createdAt: r.createdAt.toISOString(),
      expiresAt: r.expiresAt.toISOString(),
      protectionExpiresAt: r.protectionExpiresAt?.toISOString() ?? null,
      status:
        effectiveLifecycle !== 'ACTIVE'
          ? 'expired'
          : r.status === 'converted' && r.channel !== 'EXTERNAL_LINK'
            ? 'converted'
            : 'active',
      channel: (r.channel === 'EXTERNAL_LINK' ? 'EXTERNAL_LINK' : 'IN_APP') as ReferralChannel,
      referralToken: r.referralToken ?? null,
      upstreamReferralEventId: r.upstreamReferralEventId ?? null,
      ancestryChain: Array.isArray(r.ancestryChain) ? r.ancestryChain : [],
      lifecycleStatus: effectiveLifecycle,
      deliveryStatus: (r.deliveryStatus || 'DELIVERED') as ReferralDeliveryStatus,
      viewingStatus,
      attributionStatus: (claim?.attributionStatus || r.attributionStatus || 'NOT_ESTABLISHED') as ReferralAttributionStatus,
      messageModerationStatus: (r.messageModerationStatus || 'APPROVED') as ReferralMessageModerationStatus,
      archivedAt: archivedAt?.toISOString() ?? null,
      withdrawnAt: r.withdrawnAt?.toISOString() ?? null,
      restrictedAt: r.restrictedAt?.toISOString() ?? null,
      restrictionReason: r.restrictionReason ?? null,
      deliveredAt: r.deliveredAt?.toISOString() ?? null,
      openedAt: (claim ? claim.firstOpenedAt : r.openedAt)?.toISOString() ?? null,
    };
  });

  const filtered = mapped.filter((item) => {
    const isArchived = Boolean(item.archivedAt);
    const isInactive = item.lifecycleStatus !== 'ACTIVE' || item.status === 'expired';
    if (filter === 'archived') return isArchived;
    if (filter === 'expired') return !isArchived && isInactive;
    if (filter === 'active_unviewed') {
      return !isArchived && !isInactive && item.viewingStatus === 'NOT_VIEWED';
    }
    if (filter === 'viewed') {
      return !isArchived && !isInactive && item.viewingStatus === 'VIEWED';
    }
    return !isArchived;
  });

  const totalCount = filtered.length;
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);
  return {
    items,
    totalCount,
    page,
    pageSize,
    hasMore: start + items.length < totalCount,
  };
}

// NS-PRD12-015 (12.20): Scout Referral Analytics powered by Africa/Lagos boundaries & authoritative ledger
export async function getReferralAnalyticsForActor(
  actorUserId: string,
  options?: {
    period?: ReferralAnalyticsPeriod;
    startDate?: string | null;
    endDate?: string | null;
  }
): Promise<ReferralAnalyticsSummaryDTO> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  const period: ReferralAnalyticsPeriod = options?.period || '30d';
  const bounds = getLagosDateRangeBounds(period, options?.startDate, options?.endDate);

  const [sentRows, allOrders, ledgerRows] = await Promise.all([
    db
      .select()
      .from(productReferralEvents)
      .where(
        and(
          eq(productReferralEvents.senderScoutId, actorUserId),
          gte(productReferralEvents.createdAt, bounds.start),
          lte(productReferralEvents.createdAt, bounds.end)
        )
      ),
    db
      .select()
      .from(marketplaceOrders)
      .where(
        and(
          gte(marketplaceOrders.createdAt, bounds.start),
          lte(marketplaceOrders.createdAt, bounds.end)
        )
      ),
    db
      .select()
      .from(commissionLedgerEntries)
      .where(
        and(
          eq(commissionLedgerEntries.beneficiaryScoutId, actorUserId),
          gte(commissionLedgerEntries.createdAt, bounds.start),
          lte(commissionLedgerEntries.createdAt, bounds.end)
        )
      ),
  ]);

  const sentIds = sentRows.map((r) => r.id);
  const [deliveryRows, viewRows, claimRows] =
    sentIds.length > 0
      ? await Promise.all([
          db
            .select()
            .from(referralDeliveries)
            .where(inArray(referralDeliveries.referralEventId, sentIds)),
          db
            .select()
            .from(referralViews)
            .where(inArray(referralViews.referralEventId, sentIds)),
          db
            .select()
            .from(referralRecipients)
            .where(inArray(referralRecipients.referralEventId, sentIds)),
        ])
      : [[], [], []];

  const inAppEventsCreated = sentRows.filter((r) => r.channel !== 'EXTERNAL_LINK').length;
  const externalLinksCreated = sentRows.filter((r) => r.channel === 'EXTERNAL_LINK').length;
  const distinctRecipientIds = new Set<string>();
  for (const r of sentRows) {
    if (r.recipientScoutId) distinctRecipientIds.add(r.recipientScoutId);
  }
  for (const c of claimRows) distinctRecipientIds.add(c.recipientUserId);

  const successfulDeliveries =
    deliveryRows.length > 0
      ? deliveryRows.filter((d) => d.status === 'DELIVERED').length
      : sentRows.filter((r) => r.deliveryStatus === 'DELIVERED').length;
  const failedDeliveries =
    deliveryRows.length > 0
      ? deliveryRows.filter((d) => d.status === 'FAILED').length
      : sentRows.filter((r) => r.deliveryStatus === 'FAILED').length;

  const viewedEventSet = new Set<string>();
  const viewerKeys = new Set<string>();
  for (const r of sentRows) {
    if (r.viewingStatus === 'VIEWED' || r.openedAt) viewedEventSet.add(r.id);
  }
  for (const v of viewRows) {
    viewedEventSet.add(v.referralEventId);
    viewerKeys.add(v.viewerUserId || v.sessionKey);
  }
  const viewedEvents = viewedEventSet.size;
  const distinctViewers = Math.max(viewerKeys.size, viewedEvents);
  const referralOpenRatePct =
    sentRows.length > 0 ? Math.round((viewedEvents / sentRows.length) * 1000) / 10 : 0;

  const sentIdSet = new Set(sentIds);
  const attributedOrders = allOrders.filter(
    (o) =>
      (o.referralEventId && sentIdSet.has(o.referralEventId)) ||
      (o.commissionSnapshot?.allocations ?? []).some(
        (a) => a.scoutId === actorUserId && a.eligible && Number(a.amountKobo) > 0
      )
  );
  const nonRefundedOrders = attributedOrders.filter((o) => o.fulfilmentStatus !== 'Refunded');
  const refundedPurchasesCount = attributedOrders.filter(
    (o) => o.fulfilmentStatus === 'Refunded'
  ).length;

  const eligibleMerchandiseSalesKobo = attributedOrders.reduce(
    (sum, o) => sum + Number(o.eligibleMerchandiseKobo || 0),
    0
  );
  const netEligibleMerchandiseSalesKobo = nonRefundedOrders.reduce(
    (sum, o) => sum + Number(o.eligibleMerchandiseKobo || 0),
    0
  );

  let pendingCommissionKobo = 0;
  let confirmedCommissionKobo = 0;
  for (const l of ledgerRows) {
    if (l.status === 'Pending' || l.status === 'On Hold') {
      pendingCommissionKobo += Number(l.amountKobo || 0);
    } else if (l.status === 'Available' || l.status === 'Paid') {
      confirmedCommissionKobo += Number(l.amountKobo || 0);
    }
  }

  const workingWithListings = new Set<string>(sentRows.map((r) => r.productListingId));
  let totalSoldUnits = 0;
  for (const o of nonRefundedOrders) {
    workingWithListings.add(o.productListingId);
    totalSoldUnits += Math.max(0, Number(o.quantity || 0));
  }

  const referralConversionRatePct =
    sentRows.length > 0
      ? Math.round((nonRefundedOrders.length / sentRows.length) * 1000) / 10
      : 0;

  return {
    period,
    startDateLagos: bounds.startLabel,
    endDateLagos: bounds.endLabel,
    timezone: 'Africa/Lagos',
    lastUpdatedAt: new Date().toISOString(),
    totalEventsCreated: sentRows.length,
    inAppEventsCreated,
    externalLinksCreated,
    distinctRecipientsReached: distinctRecipientIds.size,
    successfulDeliveries,
    failedDeliveries,
    viewedEvents,
    distinctViewers,
    referralOpenRatePct,
    referralGeneratedPurchases: nonRefundedOrders.length,
    referralConversionRatePct,
    eligibleMerchandiseSalesKobo,
    netEligibleMerchandiseSalesKobo,
    refundedPurchasesCount,
    pendingCommissionKobo,
    confirmedCommissionKobo,
    workingWithCount: workingWithListings.size,
    totalSoldUnits,
  };
}

// NS-PRD12-018: Admin Trust & Safety referral restriction / restoration
export async function adminRestrictReferral(
  actorUserId: string,
  input: {
    referralEventId: string;
    action: 'RESTRICT' | 'RESTORE';
    reason: string;
  }
): Promise<{ ok: boolean; lifecycleStatus: ReferralLifecycleStatus }> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAdminRole(ctx, ['TRUST_AND_SAFETY', 'PLATFORM_ADMIN', 'SUPER_ADMIN', 'OPERATIONS_MANAGER']);

  if (!isUuid(input.referralEventId)) {
    throw new AuthorizationError('Valid referral event ID is required.', 400, 'INVALID_REFERRAL');
  }
  const reason = (input.reason || '').trim();
  if (!reason) {
    throw new AuthorizationError('Reason is required for referral moderation.', 400, 'REASON_REQUIRED');
  }

  const [ev] = await db
    .select()
    .from(productReferralEvents)
    .where(eq(productReferralEvents.id, input.referralEventId))
    .limit(1);
  if (!ev) {
    throw new AuthorizationError('Referral event not found.', 404, 'REFERRAL_NOT_FOUND');
  }

  const now = new Date();
  const nextLifecycle: ReferralLifecycleStatus =
    input.action === 'RESTRICT'
      ? 'RESTRICTED'
      : ev.expiresAt.getTime() <= now.getTime()
        ? 'EXPIRED'
        : 'ACTIVE';

  await db.transaction(async (tx) => {
    await tx
      .update(productReferralEvents)
      .set({
        lifecycleStatus: nextLifecycle,
        restrictedAt: input.action === 'RESTRICT' ? now : null,
        restrictedBy: input.action === 'RESTRICT' ? actorUserId : null,
        restrictionReason: input.action === 'RESTRICT' ? reason : null,
        status:
          input.action === 'RESTRICT'
            ? ev.status === 'converted'
              ? 'converted'
              : 'expired'
            : nextLifecycle === 'ACTIVE'
              ? 'active'
              : ev.status,
      })
      .where(eq(productReferralEvents.id, ev.id));

    await tx.insert(referralStatusHistory).values({
      referralEventId: ev.id,
      actorUserId,
      dimension: 'MODERATION',
      previousStatus: ev.lifecycleStatus,
      newStatus: nextLifecycle,
      reason,
    });

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: ev.senderScoutId,
      action:
        input.action === 'RESTRICT'
          ? 'ADMIN_REFERRAL_RESTRICTED'
          : 'ADMIN_REFERRAL_RESTORED',
      entityType: 'product_referral_events',
      entityId: ev.id,
      previousValue: { lifecycleStatus: ev.lifecycleStatus },
      newValue: { lifecycleStatus: nextLifecycle, reason },
      reason,
    });

    await tx.insert(notifications).values({
      userId: ev.senderScoutId,
      category: 'SCOUT_SAFETY_SECURITY',
      title:
        input.action === 'RESTRICT'
          ? 'Product referral restricted by Trust & Safety'
          : 'Product referral restored by Trust & Safety',
      body:
        input.action === 'RESTRICT'
          ? `A product referral you sent was restricted: ${reason}`
          : `Your product referral was restored after review: ${reason}`,
      actionUrl: '/referrals/sent',
      isRead: false,
    });
  });

  return { ok: true, lifecycleStatus: nextLifecycle };
}

// NS-SCT-075 & NS-UI-319: Authoritative server-side withdrawal request (minimum ₦5,000, 15th monthly schedule)
export interface WithdrawalRequestDTO {
  id: string;
  amountKobo: number;
  bankSummary: string;
  scheduledPayoutDate: string;
  status: string;
  failureReason: string | null;
  requestedAt: string;
  processedAt: string | null;
}

function getNextLagosPayoutDate(): string {
  const now = new Date();
  const lagosNow = new Date(now.getTime() + 60 * 60 * 1000);
  const year = lagosNow.getUTCFullYear();
  const month = lagosNow.getUTCMonth();
  const day = lagosNow.getUTCDate();
  const target =
    day < 15
      ? new Date(Date.UTC(year, month, 15))
      : new Date(Date.UTC(year, month + 1, 15));
  return target.toISOString().slice(0, 10);
}

export async function requestWithdrawalForActor(
  actorUserId: string,
  input?: { amountKobo?: number }
): Promise<WithdrawalRequestDTO> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertActiveAccount(ctx);
  assertCapabilityNotRestricted(ctx, 'REQUEST_WITHDRAWAL');
  assertWithdrawalNotInCooldown(ctx);

  return db.transaction(async (tx) => {
    const verifRows = await tx
      .select()
      .from(verificationRecords)
      .where(eq(verificationRecords.userId, actorUserId));

    const kycOk = verifRows.some(
      (v) => v.category === 'IDENTITY' && normalizeVerificationStatus(v.status) === 'VERIFIED'
    );
    const bankRecord = verifRows.find(
      (v) => v.category === 'PAYOUT_BANK' && normalizeVerificationStatus(v.status) === 'VERIFIED'
    );

    if (!kycOk || !bankRecord) {
      throw new AuthorizationError(
        'Verified Identity KYC and a confirmed same-name Nigerian bank account are required before requesting a payout.',
        403,
        'KYC_OR_BANK_REQUIRED'
      );
    }

    const wallet = await computeWalletFromDb(
      tx as unknown as NairaScoutDb,
      actorUserId,
      verifRows
    );
    const withdrawableNowKobo = wallet.withdrawableNowKobo ?? wallet.availableKobo;
    const requestedAmountKobo =
      input?.amountKobo && Number.isFinite(input.amountKobo) && input.amountKobo > 0
        ? Math.floor(input.amountKobo)
        : withdrawableNowKobo;

    if (requestedAmountKobo < 500000) {
      throw new AuthorizationError(
        'Minimum Scout withdrawal threshold is ₦5,000.00 (500,000 kobo).',
        400,
        'MINIMUM_WITHDRAWAL_NOT_MET'
      );
    }
    if (requestedAmountKobo > withdrawableNowKobo) {
      throw new AuthorizationError(
        'Requested payout exceeds your authoritative ledger Available balance.',
        400,
        'INSUFFICIENT_AVAILABLE_BALANCE'
      );
    }

    const bankSummary = bankRecord.reviewerNotes?.trim() || 'Verified Naira Bank Account';
    const scheduledPayoutDate = getNextLagosPayoutDate();

    const [created] = await tx
      .insert(withdrawalRequests)
      .values({
        userId: actorUserId,
        amountKobo: requestedAmountKobo,
        bankSummary,
        scheduledPayoutDate,
        status: 'PENDING',
      })
      .returning();

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: actorUserId,
      action: 'WITHDRAWAL_REQUESTED',
      entityType: 'withdrawal_requests',
      entityId: created.id,
      newValue: {
        amountKobo: requestedAmountKobo,
        scheduledPayoutDate,
        bankSummary,
      },
      reason: 'Scout queued monthly payout withdrawal request',
    });

    await tx.insert(notifications).values({
      userId: actorUserId,
      category: 'WALLET',
      title: 'Withdrawal Queued for Monthly Payout',
      body: `₦${(requestedAmountKobo / 100).toLocaleString('en-NG', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} queued for the ${scheduledPayoutDate} payout cycle (${bankSummary}).`,
      actionUrl: '/wallet',
      isRead: false,
    });

    return {
      id: created.id,
      amountKobo: Number(created.amountKobo),
      bankSummary: created.bankSummary,
      scheduledPayoutDate: created.scheduledPayoutDate,
      status: created.status,
      failureReason: created.failureReason ?? null,
      requestedAt: created.requestedAt.toISOString(),
      processedAt: created.processedAt?.toISOString() ?? null,
    };
  });
}

// NS-SCT-070 & NS-UI-319: 20-record cursor-paginated Financial Ledger with Africa/Lagos date boundaries
export interface PaginatedLedgerEntryDTO extends LedgerEntry {
  productTitle?: string;
}

export interface PaginatedLedgerResponse {
  entries: PaginatedLedgerEntryDTO[];
  nextCursor: string | null;
  hasMore: boolean;
  totalCount: number;
}

const VALID_LEDGER_STATUSES = new Set<string>([
  'Pending',
  'Available',
  'On Hold',
  'Paid',
  'Reversed',
]);

export async function getCursorPaginatedLedgerForActor(
  actorUserId: string,
  params?: {
    cursor?: string | null;
    limit?: number;
    status?: string | null;
    from?: string | null;
    to?: string | null;
    product?: string | null;
  }
): Promise<PaginatedLedgerResponse> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  const limit = Math.min(Math.max(Number(params?.limit || 20), 1), 50);
  const conditions = [eq(commissionLedgerEntries.beneficiaryScoutId, actorUserId)];

  const statusParam = params?.status?.trim();
  if (statusParam && statusParam !== 'All' && VALID_LEDGER_STATUSES.has(statusParam)) {
    conditions.push(eq(commissionLedgerEntries.status, statusParam));
  }

  const fromParam = params?.from?.trim();
  if (fromParam && /^\d{4}-\d{2}-\d{2}$/.test(fromParam)) {
    const startLagos = new Date(`${fromParam}T00:00:00+01:00`);
    if (!Number.isNaN(startLagos.getTime())) {
      conditions.push(gte(commissionLedgerEntries.createdAt, startLagos));
    }
  }

  const toParam = params?.to?.trim();
  if (toParam && /^\d{4}-\d{2}-\d{2}$/.test(toParam)) {
    const endLagos = new Date(`${toParam}T23:59:59.999+01:00`);
    if (!Number.isNaN(endLagos.getTime())) {
      conditions.push(lte(commissionLedgerEntries.createdAt, endLagos));
    }
  }

  const productParam = params?.product?.trim();
  if (productParam) {
    const matchingOrders = await db
      .select({ id: marketplaceOrders.id })
      .from(marketplaceOrders)
      .where(ilike(marketplaceOrders.productTitle, `%${productParam}%`));
    const matchingIds = matchingOrders.map((o) => o.id);
    if (matchingIds.length > 0) {
      conditions.push(
        or(
          inArray(commissionLedgerEntries.orderId, matchingIds),
          ilike(commissionLedgerEntries.description, `%${productParam}%`),
          ilike(commissionLedgerEntries.orderId, `%${productParam}%`),
          ilike(commissionLedgerEntries.reference, `%${productParam}%`)
        )!
      );
    } else {
      conditions.push(
        or(
          ilike(commissionLedgerEntries.description, `%${productParam}%`),
          ilike(commissionLedgerEntries.orderId, `%${productParam}%`),
          ilike(commissionLedgerEntries.reference, `%${productParam}%`)
        )!
      );
    }
  }

  const baseWhere = and(...conditions);

  const countRows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(commissionLedgerEntries)
    .where(baseWhere);
  const totalCount = Number(countRows[0]?.count ?? 0);

  const pageConditions = [...conditions];
  const cursorParam = params?.cursor?.trim();
  if (cursorParam) {
    const [rawTs, rawId] = cursorParam.split('|');
    const cursorDate = new Date(rawTs);
    if (!Number.isNaN(cursorDate.getTime())) {
      if (isUuid(rawId)) {
        pageConditions.push(
          or(
            lt(commissionLedgerEntries.createdAt, cursorDate),
            and(
              eq(commissionLedgerEntries.createdAt, cursorDate),
              lt(commissionLedgerEntries.id, rawId)
            )
          )!
        );
      } else {
        pageConditions.push(lt(commissionLedgerEntries.createdAt, cursorDate));
      }
    }
  }

  const rows = await db
    .select()
    .from(commissionLedgerEntries)
    .where(and(...pageConditions))
    .orderBy(desc(commissionLedgerEntries.createdAt), desc(commissionLedgerEntries.id))
    .limit(limit + 1);

  const hasMore = rows.length > limit;
  const pageRows = hasMore ? rows.slice(0, limit) : rows;
  const lastRow = pageRows[pageRows.length - 1];
  const nextCursor =
    hasMore && lastRow ? `${lastRow.createdAt.toISOString()}|${lastRow.id}` : null;

  const orderIds = Array.from(new Set(pageRows.map((r) => r.orderId).filter(Boolean)));
  const orderTitleById = new Map<string, string>();
  if (orderIds.length > 0) {
    const ordRows = await db
      .select({ id: marketplaceOrders.id, productTitle: marketplaceOrders.productTitle })
      .from(marketplaceOrders)
      .where(inArray(marketplaceOrders.id, orderIds));
    for (const o of ordRows) {
      orderTitleById.set(o.id, o.productTitle);
    }
  }

  const entries: PaginatedLedgerEntryDTO[] = pageRows.map((l) => ({
    id: l.id,
    reference: l.reference,
    orderId: l.orderId,
    referralEventId: l.referralEventId,
    beneficiaryScoutId: l.beneficiaryScoutId,
    generation: l.generation,
    fractionLabel: l.fractionLabel,
    amountKobo: Number(l.amountKobo),
    status: l.status as LedgerEntryStatus,
    ruleVersion: l.ruleVersion,
    description: l.description,
    createdAt: l.createdAt.toISOString().slice(0, 10),
    linkedToReference: l.linkedToReference ?? undefined,
    productTitle: orderTitleById.get(l.orderId),
  }));

  return {
    entries,
    nextCursor,
    hasMore,
    totalCount,
  };
}

// NS-UI-344: Public Seller Business Profile Loader (/sellers/[id])
export async function getPublicSellerProfile(sellerProfileId: string): Promise<{
  seller: PublicSellerProfileDTO;
  listings: ProductListing[];
} | null> {
  if (!isPostgresConfigured()) return null;
  const db = requireDb();
  await ensureTablesReady(db);

  const [sellerRow] = await db
    .select()
    .from(sellerProfiles)
    .where(eq(sellerProfiles.id, sellerProfileId))
    .limit(1);

  if (!sellerRow) return null;
  const sellerStatus = normalizeSellerStatus(sellerRow.sellerStatus);
  if (sellerStatus === 'CLOSED' || sellerStatus === 'CLOSURE_PENDING') {
    return null;
  }

  const [scoutRow, verifRows, listingRows, orderRows] = await Promise.all([
    db
      .select()
      .from(scoutProfiles)
      .where(eq(scoutProfiles.userId, sellerRow.ownerUserId))
      .limit(1),
    db
      .select()
      .from(verificationRecords)
      .where(
        and(
          eq(verificationRecords.sellerProfileId, sellerRow.id),
          eq(verificationRecords.category, 'SELLER')
        )
      )
      .limit(1),
    db
      .select()
      .from(productListings)
      .where(
        and(
          eq(productListings.sellerProfileId, sellerRow.id),
          eq(productListings.status, 'PUBLISHED')
        )
      )
      .orderBy(desc(productListings.createdAt)),
    db
      .select({
        productListingId: marketplaceOrders.productListingId,
        quantity: marketplaceOrders.quantity,
        fulfilmentStatus: marketplaceOrders.fulfilmentStatus,
      })
      .from(marketplaceOrders)
      .where(eq(marketplaceOrders.sellerScoutId, sellerRow.ownerUserId)),
  ]);

  const sellerScout = scoutRow[0];
  const sellerVerif = verifRows[0];
  const isVerified = normalizeVerificationStatus(sellerVerif?.status) === 'VERIFIED';
  const hasActiveSellerBadge = sellerStatus === 'ACTIVE';
  const isStorePaused = Boolean(sellerRow.isStorePaused);
  const storePauseReason = sellerRow.storePauseReason ?? null;
  const storeReopenAt = sellerRow.storeReopenAt?.toISOString() ?? null;
  const storefrontLive = hasActiveSellerBadge && isVerified;

  const unitsSoldByListingId = new Map<string, number>();
  let totalUnitsSold = 0;
  for (const row of orderRows) {
    if (row.fulfilmentStatus !== 'Refunded') {
      const qty = Number(row.quantity || 0);
      totalUnitsSold += qty;
      unitsSoldByListingId.set(
        row.productListingId,
        (unitsSoldByListingId.get(row.productListingId) ?? 0) + qty
      );
    }
  }

  const cleanImages = (urls: string[] | null | undefined, fallback: string) => {
    const valid = (urls ?? []).filter((u) => typeof u === 'string' && u.trim().length > 0);
    return valid.length > 0 ? valid : fallback ? [fallback] : [];
  };

  const listings: ProductListing[] = storefrontLive
    ? listingRows.map((p) => {
    const resolvedImages = cleanImages(p.imageUrls, p.imageUrl);
    return {
      id: p.id,
      productId: p.productId,
      title: p.title,
      description: p.description,
      category: p.category,
      priceKobo: Number(p.priceKobo),
      deliveryFeeKobo: Number(p.deliveryFeeKobo),
      stock: p.stock,
      sellerScoutId: p.sellerScoutId,
      sellerProfileId: p.sellerProfileId,
      sellerName: p.sellerName,
      sellerLogoUrl: sellerRow.logoUrl ?? null,
      sellerCity: p.sellerCity,
      sellerLga: p.sellerLga ?? sellerRow.sellerLga ?? sellerScout?.locationLga ?? null,
      hasActiveSellerBadge,
      isSellerVerified: isVerified,
      isStorePaused,
      storePauseReason,
      storeReopenAt,
      status: p.status as ProductListing['status'],
      imageSeed: p.imageSeed,
      imageUrl: resolvedImages[0] || p.imageUrl,
      imageUrls: resolvedImages,
      videoLinks: Array.isArray(p.videoLinks) ? (p.videoLinks as ListingVideoLink[]) : [],
      daysRemaining: p.daysRemaining,
      specifications: p.specifications,
      returnPolicy: p.returnPolicy,
      warranty: p.warranty,
      impressions: p.impressions,
      referralShares: p.referralShares,
      unitsSold: unitsSoldByListingId.get(p.id) ?? 0,
      createdAt: p.createdAt.toISOString(),
      publishedAt: p.publishedAt?.toISOString() ?? null,
      variants: [],
    };
  })
    : [];

  return {
    seller: {
      id: sellerRow.id,
      userId: sellerRow.ownerUserId,
      sellerType: sellerRow.sellerType === 'BUSINESS' ? 'BUSINESS' : 'INDIVIDUAL',
      sellerName: sellerRow.sellerName,
      logoUrl: sellerRow.logoUrl ?? null,
      description: sellerRow.description ?? '',
      businessCategory: sellerRow.businessCategory ?? 'General Merchandise',
      sellerCity: sellerScout?.locationState || listings[0]?.sellerCity || 'Lagos',
      sellerLga: sellerRow.sellerLga ?? sellerScout?.locationLga ?? null,
      sellerStatus,
      isVerified,
      hasActiveSellerBadge,
      isStorePaused,
      storePauseReason,
      storeReopenAt,
      createdAt: sellerRow.createdAt.toISOString(),
      totalUnitsSold,
    },
    listings,
  };
}



// ============================================================================
// MODULE 10: BUYER ADDRESSES, CART, CHECKOUT SESSIONS, ORDERS, SUPPORT & NOTIF PREFS
// ============================================================================

function mapBuyerAddressRow(row: typeof buyerAddresses.$inferSelect): BuyerAddressDTO {
  return {
    id: row.id,
    userId: row.userId,
    label: row.label,
    recipientName: row.recipientName,
    phone: row.phone,
    addressLine1: row.addressLine1,
    addressLine2: row.addressLine2 ?? null,
    city: row.city,
    state: row.state,
    lga: row.lga,
    landmark: row.landmark ?? null,
    isDefault: row.isDefault,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function validateAndCleanAddressInput(input: DeliveryAddressInput): {
  label: string;
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  lga: string;
  landmark: string | null;
  isDefault: boolean;
} {
  const phoneCheck = normalizeNigerianPhone(input.phone || '');
  if (!phoneCheck.valid) {
    throw new AuthorizationError(phoneCheck.error || 'Invalid Nigerian phone number.', 400, 'INVALID_PHONE');
  }
  const label = (input.label || 'Home').trim().slice(0, 40) || 'Home';
  const recipientName = (input.recipientName || '').trim().slice(0, 80);
  const addressLine1 = (input.addressLine1 || '').trim().slice(0, 180);
  const addressLine2 = input.addressLine2 ? input.addressLine2.trim().slice(0, 120) : null;
  const city = (input.city || '').trim().slice(0, 60);
  const state = (input.state || '').trim().slice(0, 60);
  const lga = (input.lga || '').trim().slice(0, 80);
  const landmark = input.landmark ? input.landmark.trim().slice(0, 140) : null;

  if (recipientName.length < 2) {
    throw new AuthorizationError('Recipient name is required.', 400, 'INVALID_RECIPIENT');
  }
  if (addressLine1.length < 5) {
    throw new AuthorizationError('Street address must be at least 5 characters.', 400, 'INVALID_ADDRESS');
  }
  if (!city || !state || !lga) {
    throw new AuthorizationError('City, State, and LGA are required.', 400, 'INVALID_LOCATION');
  }

  return {
    label,
    recipientName,
    phone: phoneCheck.normalized,
    addressLine1,
    addressLine2: addressLine2 || null,
    city,
    state,
    lga,
    landmark: landmark || null,
    isDefault: Boolean(input.isDefault),
  };
}

// NS-PRD10-003: Buyer Nigerian Delivery Address Book (max 5 addresses)
export async function getBuyerAddressesForActor(actorUserId: string): Promise<BuyerAddressDTO[]> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountAllowsOrderHistoryAndSupport(ctx);

  const rows = await db
    .select()
    .from(buyerAddresses)
    .where(eq(buyerAddresses.userId, actorUserId))
    .orderBy(desc(buyerAddresses.isDefault), desc(buyerAddresses.createdAt));
  return rows.map(mapBuyerAddressRow);
}

export async function createBuyerAddressForActor(
  actorUserId: string,
  input: DeliveryAddressInput
): Promise<BuyerAddressDTO> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  const clean = validateAndCleanAddressInput(input);
  return db.transaction(async (tx) => {
    const existing = await tx
      .select()
      .from(buyerAddresses)
      .where(eq(buyerAddresses.userId, actorUserId));
    if (existing.length >= MAX_BUYER_ADDRESSES) {
      throw new AuthorizationError(
        `Maximum ${MAX_BUYER_ADDRESSES} saved delivery addresses reached. Remove or edit an existing address.`,
        409,
        'MAX_ADDRESSES_REACHED'
      );
    }

    const shouldBeDefault = clean.isDefault || existing.length === 0;
    if (shouldBeDefault) {
      await tx
        .update(buyerAddresses)
        .set({ isDefault: false, updatedAt: new Date() })
        .where(eq(buyerAddresses.userId, actorUserId));
    }

    const [created] = await tx
      .insert(buyerAddresses)
      .values({
        userId: actorUserId,
        label: clean.label,
        recipientName: clean.recipientName,
        phone: clean.phone,
        addressLine1: clean.addressLine1,
        addressLine2: clean.addressLine2,
        city: clean.city,
        state: clean.state,
        lga: clean.lga,
        landmark: clean.landmark,
        isDefault: shouldBeDefault,
      })
      .returning();

    return mapBuyerAddressRow(created);
  });
}

export async function updateBuyerAddressForActor(
  actorUserId: string,
  addressId: string,
  input: DeliveryAddressInput
): Promise<BuyerAddressDTO> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);
  if (!isUuid(addressId)) {
    throw new AuthorizationError('Invalid address ID.', 400, 'INVALID_ADDRESS');
  }

  const clean = validateAndCleanAddressInput(input);
  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(buyerAddresses)
      .where(and(eq(buyerAddresses.id, addressId), eq(buyerAddresses.userId, actorUserId)))
      .limit(1);
    if (!existing) {
      throw new AuthorizationError('Address not found.', 404, 'ADDRESS_NOT_FOUND');
    }

    if (clean.isDefault) {
      await tx
        .update(buyerAddresses)
        .set({ isDefault: false, updatedAt: new Date() })
        .where(eq(buyerAddresses.userId, actorUserId));
    }

    const [updated] = await tx
      .update(buyerAddresses)
      .set({
        label: clean.label,
        recipientName: clean.recipientName,
        phone: clean.phone,
        addressLine1: clean.addressLine1,
        addressLine2: clean.addressLine2,
        city: clean.city,
        state: clean.state,
        lga: clean.lga,
        landmark: clean.landmark,
        isDefault: clean.isDefault || existing.isDefault,
        updatedAt: new Date(),
      })
      .where(eq(buyerAddresses.id, addressId))
      .returning();

    return mapBuyerAddressRow(updated);
  });
}

export async function deleteBuyerAddressForActor(
  actorUserId: string,
  addressId: string
): Promise<BuyerAddressDTO[]> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);
  if (!isUuid(addressId)) {
    throw new AuthorizationError('Invalid address ID.', 400, 'INVALID_ADDRESS');
  }

  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(buyerAddresses)
      .where(and(eq(buyerAddresses.id, addressId), eq(buyerAddresses.userId, actorUserId)))
      .limit(1);
    if (!existing) {
      throw new AuthorizationError('Address not found.', 404, 'ADDRESS_NOT_FOUND');
    }

    await tx.delete(buyerAddresses).where(eq(buyerAddresses.id, addressId));

    const remaining = await tx
      .select()
      .from(buyerAddresses)
      .where(eq(buyerAddresses.userId, actorUserId))
      .orderBy(desc(buyerAddresses.isDefault), desc(buyerAddresses.createdAt));

    if (existing.isDefault && remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
      await tx
        .update(buyerAddresses)
        .set({ isDefault: true, updatedAt: new Date() })
        .where(eq(buyerAddresses.id, remaining[0].id));
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    return remaining.map(mapBuyerAddressRow);
  });
}

// NS-PRD10-006: Server-Persisted Shopping Cart (30-day TTL, mixed Direct + Referral origin, price/stock/pause checks)
export async function getCartForActor(actorUserId: string): Promise<CartSummaryDTO> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountAllowsOrderHistoryAndSupport(ctx);

  const now = new Date();
  await db
    .delete(cartItems)
    .where(and(eq(cartItems.userId, actorUserId), lte(cartItems.expiresAt, now)));

  const rows = await db
    .select()
    .from(cartItems)
    .where(eq(cartItems.userId, actorUserId))
    .orderBy(desc(cartItems.createdAt));

  if (rows.length === 0) {
    return {
      items: [],
      itemCount: 0,
      totalUnits: 0,
      merchandiseSubtotalKobo: 0,
      estimatedDeliveryKobo: 0,
      taxKobo: 0,
      estimatedTotalKobo: 0,
      hasPriceChanges: false,
      hasAvailabilityIssues: false,
      hasExpiredReferrals: false,
    };
  }

  const listingIds = Array.from(new Set(rows.map((r) => r.productListingId)));
  const refIds = Array.from(
    new Set(rows.map((r) => r.referralEventId).filter((v): v is string => Boolean(v)))
  );

  const [listingRows, refRows] = await Promise.all([
    db.select().from(productListings).where(inArray(productListings.id, listingIds)),
    refIds.length > 0
      ? db.select().from(productReferralEvents).where(inArray(productReferralEvents.id, refIds))
      : Promise.resolve([]),
  ]);

  const listingById = new Map(listingRows.map((l) => [l.id, l]));
  const sellerIds = Array.from(new Set(listingRows.map((l) => l.sellerProfileId)));
  const [sellerRows, sellerVerifRows] = await Promise.all([
    sellerIds.length > 0
      ? db.select().from(sellerProfiles).where(inArray(sellerProfiles.id, sellerIds))
      : Promise.resolve([]),
    sellerIds.length > 0
      ? db
          .select()
          .from(verificationRecords)
          .where(
            and(
              inArray(verificationRecords.sellerProfileId, sellerIds),
              eq(verificationRecords.category, 'SELLER')
            )
          )
      : Promise.resolve([]),
  ]);
  const sellerById = new Map(sellerRows.map((s) => [s.id, s]));
  const verifBySellerId = new Map(
    sellerVerifRows.map((v) => [v.sellerProfileId || '', normalizeVerificationStatus(v.status)])
  );

  const refById = new Map(refRows.map((r) => [r.id, r]));
  const senderIds = Array.from(new Set(refRows.map((r) => r.senderScoutId)));
  const senderScouts =
    senderIds.length > 0
      ? await db.select().from(scoutProfiles).where(inArray(scoutProfiles.userId, senderIds))
      : [];
  const senderHandleByUserId = new Map(senderScouts.map((s) => [s.userId, s.username]));

  const items: CartItemDTO[] = [];
  let merchandiseSubtotalKobo = 0;
  let estimatedDeliveryKobo = 0;
  let hasPriceChanges = false;
  let hasAvailabilityIssues = false;
  let hasExpiredReferrals = false;

  for (const row of rows) {
    const listing = listingById.get(row.productListingId);
    if (!listing) continue;
    const seller = sellerById.get(listing.sellerProfileId);
    const sellerVerifStatus = verifBySellerId.get(listing.sellerProfileId) ?? 'NOT_STARTED';
    const coverage = sanitizeDeliveryCoverage(listing.deliveryCoverage, listing.sellerCity);

    let unavailableReason: string | null = null;
    if (listing.status !== 'PUBLISHED') {
      unavailableReason = 'This listing is no longer published.';
    } else if (listing.expiresAt && listing.expiresAt.getTime() <= now.getTime()) {
      unavailableReason = 'This listing has expired after its 10-day window.';
    } else if (listing.moderationStatus && listing.moderationStatus !== 'APPROVED') {
      unavailableReason = 'Listing is under moderation review.';
    } else if (
      listing.availabilityStatus === 'TEMPORARILY_UNAVAILABLE' ||
      listing.availabilityStatus === 'DISCONTINUED'
    ) {
      unavailableReason = `Seller marked this item ${listing.availabilityStatus.replace(/_/g, ' ').toLowerCase()}.`;
    } else if (!seller || normalizeSellerStatus(seller.sellerStatus) !== 'ACTIVE' || sellerVerifStatus !== 'VERIFIED') {
      unavailableReason = 'Seller storefront is currently inactive.';
    } else if (seller.isStorePaused) {
      unavailableReason = seller.storePauseReason
        ? `Store temporarily paused: ${seller.storePauseReason}`
        : 'Seller store is temporarily paused.';
    } else if (listing.stock <= 0) {
      unavailableReason = 'Out of stock.';
    }

    const stockInsufficient = listing.stock < row.quantity;
    if (unavailableReason || stockInsufficient) {
      hasAvailabilityIssues = true;
    }

    let referralValid = true;
    let referralInvalidReason: string | null = null;
    let referralSenderHandle: string | null = null;
    if (row.attributionType === 'referral_card') {
      const ref = row.referralEventId ? refById.get(row.referralEventId) : undefined;
      referralSenderHandle = ref ? senderHandleByUserId.get(ref.senderScoutId) ?? null : null;
      const validation = ref
        ? await validateReferralEventForBuyerTx(db, actorUserId, listing.id, ref.id)
        : { valid: false, event: null, reason: 'Referral card not found.' };
      if (!validation.valid) {
        referralValid = false;
        referralInvalidReason =
          'This referral link has expired, been withdrawn, or is unavailable. Switch item to Direct Marketplace to check out.';
        hasExpiredReferrals = true;
      }
    }

    const currentUnitPriceKobo = Number(listing.priceKobo);
    const currentDeliveryFeeKobo = Number(listing.deliveryFeeKobo);
    const priceChanged =
      currentUnitPriceKobo !== Number(row.unitPriceKoboAtAdd) ||
      currentDeliveryFeeKobo !== Number(row.deliveryFeeKoboAtAdd);
    if (priceChanged) hasPriceChanges = true;

    const cleanedImgs = sanitizeListingImageUrls(listing.imageUrls);
    const productImageUrl = cleanedImgs[0] || listing.imageUrl;

    if (!unavailableReason) {
      merchandiseSubtotalKobo += currentUnitPriceKobo * row.quantity;
      estimatedDeliveryKobo += currentDeliveryFeeKobo;
    }

    items.push({
      id: row.id,
      productListingId: listing.id,
      productTitle: listing.title,
      productImageUrl,
      category: listing.category,
      sellerProfileId: listing.sellerProfileId,
      sellerScoutId: listing.sellerScoutId,
      sellerName: listing.sellerName,
      sellerCity: listing.sellerCity,
      quantity: row.quantity,
      selectedVariantLabel: row.selectedVariantLabel ?? null,
      attributionType: row.attributionType === 'referral_card' ? 'referral_card' : 'direct',
      referralEventId: row.referralEventId ?? null,
      referralSenderHandle,
      referralValid,
      referralInvalidReason,
      unitPriceKoboAtAdd: Number(row.unitPriceKoboAtAdd),
      currentUnitPriceKobo,
      deliveryFeeKoboAtAdd: Number(row.deliveryFeeKoboAtAdd),
      currentDeliveryFeeKobo,
      priceChanged,
      currentStock: listing.stock,
      stockInsufficient,
      isUnavailable: Boolean(unavailableReason),
      unavailableReason,
      pickupAvailable: Boolean(coverage.pickupAvailable),
      pickupArea: coverage.pickupArea ?? null,
      deliveryCoverageStates: coverage.states,
      expiresAt: row.expiresAt.toISOString(),
      createdAt: row.createdAt.toISOString(),
    });
  }

  return {
    items,
    itemCount: items.length,
    totalUnits: items.reduce((s, i) => s + i.quantity, 0),
    merchandiseSubtotalKobo,
    estimatedDeliveryKobo,
    taxKobo: 0,
    estimatedTotalKobo: merchandiseSubtotalKobo + estimatedDeliveryKobo,
    hasPriceChanges,
    hasAvailabilityIssues,
    hasExpiredReferrals,
  };
}

export async function upsertCartItemForActor(
  actorUserId: string,
  input: {
    productListingId: string;
    quantity?: number;
    selectedVariantLabel?: string | null;
    referralEventId?: string | null;
    switchToDirect?: boolean;
    mode?: 'add' | 'set';
  }
): Promise<CartSummaryDTO> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);
  assertCapabilityNotRestricted(ctx, 'INITIATE_PURCHASE');

  const [listing] = await db
    .select()
    .from(productListings)
    .where(eq(productListings.id, input.productListingId))
    .limit(1);
  if (!listing || listing.status !== 'PUBLISHED') {
    throw new AuthorizationError('Published product listing not found.', 404, 'LISTING_NOT_FOUND');
  }
  if (listing.stock <= 0 || listing.availabilityStatus === 'DISCONTINUED' || listing.availabilityStatus === 'TEMPORARILY_UNAVAILABLE') {
    throw new AuthorizationError('This product is currently unavailable to add to cart.', 409, 'LISTING_UNAVAILABLE');
  }

  const [existing] = await db
    .select()
    .from(cartItems)
    .where(
      and(
        eq(cartItems.userId, actorUserId),
        eq(cartItems.productListingId, listing.id)
      )
    )
    .limit(1);

  const requestedQty = Math.max(1, Math.floor(input.quantity ?? 1));
  const nextQty =
    input.mode === 'set'
      ? Math.min(listing.stock, requestedQty)
      : Math.min(listing.stock, (existing?.quantity ?? 0) + requestedQty);

  let nextAttribution: 'direct' | 'referral_card' = 'direct';
  let nextReferralEventId: string | null = null;

  if (!input.switchToDirect) {
    const candidateRefId =
      input.referralEventId !== undefined ? input.referralEventId : existing?.referralEventId ?? null;
    if (candidateRefId) {
      const validation = await validateReferralEventForBuyerTx(
        db,
        actorUserId,
        listing.id,
        candidateRefId
      );
      if (validation.valid && validation.event) {
        nextAttribution = 'referral_card';
        nextReferralEventId = validation.event.id;
      }
    }
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + CART_ITEM_TTL_DAYS * 24 * 60 * 60 * 1000);

  if (existing) {
    await db
      .update(cartItems)
      .set({
        quantity: Math.max(1, nextQty),
        selectedVariantLabel:
          input.selectedVariantLabel !== undefined
            ? input.selectedVariantLabel
            : existing.selectedVariantLabel,
        attributionType: nextAttribution,
        referralEventId: nextReferralEventId,
        unitPriceKoboAtAdd: Number(listing.priceKobo),
        deliveryFeeKoboAtAdd: Number(listing.deliveryFeeKobo),
        expiresAt,
        updatedAt: now,
      })
      .where(eq(cartItems.id, existing.id));
  } else {
    await db.insert(cartItems).values({
      userId: actorUserId,
      productListingId: listing.id,
      quantity: Math.max(1, nextQty),
      selectedVariantLabel: input.selectedVariantLabel?.trim() || null,
      attributionType: nextAttribution,
      referralEventId: nextReferralEventId,
      unitPriceKoboAtAdd: Number(listing.priceKobo),
      deliveryFeeKoboAtAdd: Number(listing.deliveryFeeKobo),
      expiresAt,
    });
  }

  return getCartForActor(actorUserId);
}

export async function removeCartItemForActor(
  actorUserId: string,
  cartItemId: string
): Promise<CartSummaryDTO> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountAllowsOrderHistoryAndSupport(ctx);

  if (isUuid(cartItemId)) {
    await db
      .delete(cartItems)
      .where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, actorUserId)));
  } else {
    await db
      .delete(cartItems)
      .where(and(eq(cartItems.productListingId, cartItemId), eq(cartItems.userId, actorUserId)));
  }
  return getCartForActor(actorUserId);
}

export async function clearCartForActor(actorUserId: string): Promise<CartSummaryDTO> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountAllowsOrderHistoryAndSupport(ctx);
  await db.delete(cartItems).where(eq(cartItems.userId, actorUserId));
  return getCartForActor(actorUserId);
}

// NS-PRD10-007: DB-backed Checkout Sessions (30-min inactivity expiry + 7-day abandoned-checkout referral protection)
function mapCheckoutSessionRow(row: typeof checkoutSessions.$inferSelect): CheckoutSessionDTO {
  const effectiveStatus =
    row.status === 'ACTIVE' && row.expiresAt.getTime() <= Date.now() ? 'EXPIRED' : row.status;
  return {
    id: row.id,
    userId: row.userId,
    source: row.source === 'cart' ? 'cart' : 'direct_buy',
    status: effectiveStatus as CheckoutSessionDTO['status'],
    deliveryMethod: row.deliveryMethod === 'PICKUP' ? 'PICKUP' : 'DELIVERY',
    addressId: row.addressId ?? null,
    deliveryAddressSnapshot: row.deliveryAddressSnapshot ?? null,
    itemsSnapshot: Array.isArray(row.itemsSnapshot) ? row.itemsSnapshot : [],
    merchandiseSubtotalKobo: Number(row.merchandiseSubtotalKobo),
    deliveryTotalKobo: Number(row.deliveryTotalKobo),
    taxKobo: Number(row.taxKobo ?? 0),
    totalKobo: Number(row.totalKobo),
    priceOrStockWarning: row.priceOrStockWarning ?? null,
    expiresAt: row.expiresAt.toISOString(),
    completedAt: row.completedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function getActiveCheckoutSessionForActor(
  actorUserId: string,
  sessionId?: string | null
): Promise<CheckoutSessionDTO | null> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountAllowsOrderHistoryAndSupport(ctx);

  const now = new Date();
  await db
    .update(checkoutSessions)
    .set({ status: 'EXPIRED', updatedAt: now })
    .where(
      and(
        eq(checkoutSessions.userId, actorUserId),
        eq(checkoutSessions.status, 'ACTIVE'),
        lte(checkoutSessions.expiresAt, now)
      )
    );

  const rows = sessionId
    ? await db
        .select()
        .from(checkoutSessions)
        .where(and(eq(checkoutSessions.id, sessionId), eq(checkoutSessions.userId, actorUserId)))
        .limit(1)
    : await db
        .select()
        .from(checkoutSessions)
        .where(
          and(
            eq(checkoutSessions.userId, actorUserId),
            eq(checkoutSessions.status, 'ACTIVE')
          )
        )
        .orderBy(desc(checkoutSessions.updatedAt))
        .limit(1);

  return rows[0] ? mapCheckoutSessionRow(rows[0]) : null;
}

export async function createOrRefreshCheckoutSessionForActor(
  actorUserId: string,
  input: {
    source: 'direct_buy' | 'cart';
    productListingId?: string;
    quantity?: number;
    selectedVariantLabel?: string | null;
    referralEventId?: string | null;
    allowDirectFallback?: boolean;
    deliveryMethod?: DeliveryMethod;
    addressId?: string | null;
    inlineAddress?: DeliveryAddressInput | null;
  }
): Promise<CheckoutSessionDTO> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);
  assertCapabilityNotRestricted(ctx, 'INITIATE_PURCHASE');

  const now = new Date();
  const expiresAt = new Date(now.getTime() + CHECKOUT_SESSION_TTL_MINUTES * 60 * 1000);
  const protectionUntil = new Date(
    now.getTime() + ABANDONED_CHECKOUT_PROTECTION_DAYS * 24 * 60 * 60 * 1000
  );

  let itemsSnapshot: CheckoutSessionDTO['itemsSnapshot'] = [];
  const warnings: string[] = [];
  const deliveryMethod: DeliveryMethod = input.deliveryMethod === 'PICKUP' ? 'PICKUP' : 'DELIVERY';

  if (input.source === 'cart') {
    const cart = await getCartForActor(actorUserId);
    if (cart.items.length === 0) {
      throw new AuthorizationError('Your shopping cart is empty.', 400, 'EMPTY_CART');
    }
    if (cart.hasAvailabilityIssues) {
      throw new AuthorizationError(
        'Remove or update unavailable or out-of-stock items in your cart before checkout.',
        409,
        'CART_UNAVAILABLE_ITEMS'
      );
    }
    if (cart.hasExpiredReferrals && !input.allowDirectFallback) {
      throw new AuthorizationError(
        'One or more referral items in your cart have expired. Switch them to Direct Marketplace to proceed.',
        409,
        'REFERRAL_EXPIRED_CAN_SWITCH_DIRECT'
      );
    }
    if (cart.hasPriceChanges) {
      warnings.push('One or more item prices or delivery fees changed since you added them to your cart.');
    }
    itemsSnapshot = cart.items.map((item) => {
      const useDirect = !item.referralValid && Boolean(input.allowDirectFallback);
      return {
        productListingId: item.productListingId,
        productTitle: item.productTitle,
        sellerProfileId: item.sellerProfileId,
        sellerName: item.sellerName,
        quantity: item.quantity,
        selectedVariantLabel: item.selectedVariantLabel,
        unitPriceKobo: item.currentUnitPriceKobo,
        deliveryFeeKobo: deliveryMethod === 'PICKUP' ? 0 : item.currentDeliveryFeeKobo,
        merchandiseSubtotalKobo: item.currentUnitPriceKobo * item.quantity,
        attributionType: useDirect ? 'direct' : item.attributionType,
        referralEventId: useDirect ? null : item.referralEventId,
      };
    });
  } else {
    if (!input.productListingId) {
      throw new AuthorizationError('Product listing ID is required.', 400, 'LISTING_NOT_FOUND');
    }
    const [listing] = await db
      .select()
      .from(productListings)
      .where(and(eq(productListings.id, input.productListingId), eq(productListings.status, 'PUBLISHED')))
      .limit(1);
    if (!listing) {
      throw new AuthorizationError('Published listing not found.', 404, 'LISTING_NOT_FOUND');
    }
    const qty = Math.max(1, Math.min(listing.stock, Math.floor(input.quantity ?? 1)));
    let attrType: 'direct' | 'referral_card' = 'direct';
    let refId: string | null = null;
    if (input.referralEventId) {
      const validation = await validateReferralEventForBuyerTx(
        db,
        actorUserId,
        listing.id,
        input.referralEventId
      );
      if (validation.valid && validation.event) {
        attrType = 'referral_card';
        refId = validation.event.id;
      } else if (!input.allowDirectFallback) {
        throw new AuthorizationError(
          'Referral card is invalid or expired. Switch to Direct Marketplace to continue.',
          409,
          'REFERRAL_EXPIRED_CAN_SWITCH_DIRECT'
        );
      }
    }
    itemsSnapshot = [
      {
        productListingId: listing.id,
        productTitle: listing.title,
        sellerProfileId: listing.sellerProfileId,
        sellerName: listing.sellerName,
        quantity: qty,
        selectedVariantLabel: input.selectedVariantLabel?.trim() || null,
        unitPriceKobo: Number(listing.priceKobo),
        deliveryFeeKobo: deliveryMethod === 'PICKUP' ? 0 : Number(listing.deliveryFeeKobo),
        merchandiseSubtotalKobo: Number(listing.priceKobo) * qty,
        attributionType: attrType,
        referralEventId: refId,
      },
    ];
  }

  let deliveryAddressSnapshot: DeliveryAddressSnapshot | null = null;
  let resolvedAddressId: string | null = null;
  if (deliveryMethod === 'DELIVERY' && (input.addressId || input.inlineAddress)) {
    const resolved = await db.transaction((tx) =>
      resolveDeliverySnapshotForOrderTx(
        tx,
        actorUserId,
        {
          states: ['Nationwide'],
          estimatedDeliveryDays: '2–5 business days',
          pickupAvailable: false,
          pickupArea: null,
        },
        'DELIVERY',
        input.addressId,
        input.inlineAddress
      )
    );
    deliveryAddressSnapshot = resolved.deliveryAddressSnapshot;
    resolvedAddressId = resolved.deliveryAddressSnapshot?.addressId ?? null;
  }

  // Extend 7-day abandoned-checkout attribution protection on active referral events in this session
  const activeRefIds = itemsSnapshot
    .map((i) => i.referralEventId)
    .filter((id): id is string => Boolean(id && isUuid(id)));
  if (activeRefIds.length > 0) {
    await db
      .update(productReferralEvents)
      .set({ protectionExpiresAt: protectionUntil })
      .where(
        and(
          inArray(productReferralEvents.id, activeRefIds),
          eq(productReferralEvents.lifecycleStatus, 'ACTIVE')
        )
      );
    for (const activeRefId of activeRefIds) {
      await db
        .update(productReferralEvents)
        .set({ attributionStatus: 'PROTECTED' })
        .where(
          and(
            eq(productReferralEvents.id, activeRefId),
            inArray(productReferralEvents.attributionStatus, ['NOT_ESTABLISHED', 'CANDIDATE'])
          )
        );
    }
  }

  // Approved Decision A4 (Part G G8.9): Prevent bypassing an unexpired active or 7-day protected abandoned checkout for the same product
  const conflictingSession = await findConflictingCheckoutForProducts(
    db,
    actorUserId,
    itemsSnapshot.map((i) => i.productListingId)
  );
  if (conflictingSession) {
    throw new AuthorizationError(
      `You already have an unexpired checkout session (${conflictingSession.sessionId}) for this product. Resume or cancel it before starting a new checkout.`,
      409,
      'ABANDONED_CHECKOUT_EXISTS'
    );
  }

  const merchandiseSubtotalKobo = itemsSnapshot.reduce((s, i) => s + i.merchandiseSubtotalKobo, 0);
  const deliveryTotalKobo = itemsSnapshot.reduce((s, i) => s + i.deliveryFeeKobo, 0);
  const taxKobo = 0;
  const totalKobo = merchandiseSubtotalKobo + deliveryTotalKobo + taxKobo;

  const sessionId = `CHK-${Date.now().toString().slice(-6)}${Math.floor(10 + Math.random() * 89)}`;
  const [created] = await db
    .insert(checkoutSessions)
    .values({
      id: sessionId,
      userId: actorUserId,
      source: input.source,
      status: 'ACTIVE',
      deliveryMethod,
      addressId: resolvedAddressId,
      deliveryAddressSnapshot,
      itemsSnapshot,
      merchandiseSubtotalKobo,
      deliveryTotalKobo,
      taxKobo,
      totalKobo,
      priceOrStockWarning: warnings.length > 0 ? warnings.join(' ') : null,
      expiresAt,
    })
    .returning();

  await attachProtectedAttributionsToCheckout(db, {
    buyerUserId: actorUserId,
    checkoutSessionId: sessionId,
    protectionExpiresAt: protectionUntil,
    items: itemsSnapshot.map((i) => ({
      productListingId: i.productListingId,
      referralEventId: i.referralEventId ?? null,
      attributionType: i.attributionType,
    })),
  }).catch(() => undefined);

  return mapCheckoutSessionRow(created);
}

export async function confirmCheckoutSessionForActor(
  actorUserId: string,
  input: {
    sessionId: string;
    deliveryMethod?: DeliveryMethod;
    addressId?: string | null;
    inlineAddress?: DeliveryAddressInput | null;
    allowDirectFallback?: boolean;
  }
): Promise<{ orderGroupId: string; orders: MarketplaceOrder[] }> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);
  assertCapabilityNotRestricted(ctx, 'INITIATE_PURCHASE');

  const [sessionRow] = await db
    .select()
    .from(checkoutSessions)
    .where(and(eq(checkoutSessions.id, input.sessionId), eq(checkoutSessions.userId, actorUserId)))
    .limit(1);
  if (!sessionRow) {
    throw new AuthorizationError('Checkout session not found.', 404, 'CHECKOUT_SESSION_NOT_FOUND');
  }
  if (sessionRow.status !== 'ACTIVE' || sessionRow.expiresAt.getTime() <= Date.now()) {
    await db
      .update(checkoutSessions)
      .set({ status: 'EXPIRED', updatedAt: new Date() })
      .where(eq(checkoutSessions.id, sessionRow.id));
    throw new AuthorizationError(
      'Your checkout session expired after 30 minutes of inactivity. Please review your cart and start a fresh checkout.',
      409,
      'CHECKOUT_SESSION_EXPIRED'
    );
  }

  const items = Array.isArray(sessionRow.itemsSnapshot) ? sessionRow.itemsSnapshot : [];
  if (items.length === 0) {
    throw new AuthorizationError('Checkout session has no items.', 400, 'EMPTY_CHECKOUT_SESSION');
  }

  const orderGroupId = `GRP-${Date.now().toString().slice(-6)}${Math.floor(10 + Math.random() * 89)}`;
  const effectiveMethod: DeliveryMethod =
    input.deliveryMethod ?? (sessionRow.deliveryMethod === 'PICKUP' ? 'PICKUP' : 'DELIVERY');
  const effectiveAddressId = input.addressId !== undefined ? input.addressId : sessionRow.addressId;
  const effectiveInlineAddress: DeliveryAddressInput | null =
    input.inlineAddress ??
    (sessionRow.deliveryAddressSnapshot && !effectiveAddressId
      ? {
          label: sessionRow.deliveryAddressSnapshot.label ?? undefined,
          recipientName: sessionRow.deliveryAddressSnapshot.recipientName,
          phone: sessionRow.deliveryAddressSnapshot.phone,
          addressLine1: sessionRow.deliveryAddressSnapshot.addressLine1,
          addressLine2: sessionRow.deliveryAddressSnapshot.addressLine2,
          city: sessionRow.deliveryAddressSnapshot.city,
          state: sessionRow.deliveryAddressSnapshot.state,
          lga: sessionRow.deliveryAddressSnapshot.lga,
          landmark: sessionRow.deliveryAddressSnapshot.landmark,
        }
      : null);

  const createdOrders: MarketplaceOrder[] = [];
  for (const item of items) {
    const order = await createOrderFromCheckout(actorUserId, {
      productListingId: item.productListingId,
      quantity: item.quantity,
      referralEventId: item.referralEventId ?? null,
      allowDirectFallback: input.allowDirectFallback,
      deliveryMethod: effectiveMethod,
      addressId: effectiveAddressId,
      inlineAddress: effectiveInlineAddress,
      checkoutSessionId: sessionRow.id,
      orderGroupId,
    });
    createdOrders.push(order);
  }

  if (sessionRow.source === 'cart') {
    const listingIds = items.map((i) => i.productListingId);
    await db
      .delete(cartItems)
      .where(and(eq(cartItems.userId, actorUserId), inArray(cartItems.productListingId, listingIds)));
  }

  await db
    .update(checkoutSessions)
    .set({ status: 'COMPLETED', completedAt: new Date(), updatedAt: new Date() })
    .where(eq(checkoutSessions.id, sessionRow.id));

  return { orderGroupId, orders: createdOrders };
}

// NS-PRD10-011..015: Buyer Order Dashboard & Detail (20-order cursor pagination, strict Buyer redaction, SUSPENDED read allowed)
export async function listBuyerOrdersForActor(
  actorUserId: string,
  params?: {
    cursor?: string | null;
    limit?: number;
    status?: string | null;
    search?: string | null;
    seller?: string | null;
    from?: string | null;
    to?: string | null;
    attribution?: string | null;
  }
): Promise<PaginatedBuyerOrdersResult> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountAllowsOrderHistoryAndSupport(ctx);

  await autoCompleteExpiredDeliveredOrders(db);

  const allBuyerOrders = await db
    .select()
    .from(marketplaceOrders)
    .where(eq(marketplaceOrders.buyerScoutId, actorUserId))
    .orderBy(desc(marketplaceOrders.createdAt), desc(marketplaceOrders.id));

  const summary = {
    allCount: allBuyerOrders.length,
    inProgressCount: allBuyerOrders.filter((o) =>
      o.fulfilmentStatus === 'Paid' ||
      o.fulfilmentStatus === 'Processing' ||
      o.fulfilmentStatus === 'Dispatched'
    ).length,
    awaitingConfirmationCount: allBuyerOrders.filter((o) => o.fulfilmentStatus === 'Delivered').length,
    completedCount: allBuyerOrders.filter((o) => o.fulfilmentStatus === 'Completed').length,
    disputedOrRefundedCount: allBuyerOrders.filter(
      (o) => o.fulfilmentStatus === 'Disputed' || o.fulfilmentStatus === 'Refunded'
    ).length,
  };

  const conditions = [eq(marketplaceOrders.buyerScoutId, actorUserId)];
  const statusParam = params?.status?.trim();
  if (statusParam && statusParam !== 'ALL') {
    if (statusParam === 'IN_PROGRESS') {
      conditions.push(inArray(marketplaceOrders.fulfilmentStatus, ['Paid', 'Processing', 'Dispatched']));
    } else if (statusParam === 'ISSUES') {
      conditions.push(inArray(marketplaceOrders.fulfilmentStatus, ['Disputed', 'Refunded']));
    } else {
      conditions.push(eq(marketplaceOrders.fulfilmentStatus, statusParam));
    }
  }

  const sellerParam = params?.seller?.trim();
  if (sellerParam) {
    conditions.push(ilike(marketplaceOrders.sellerName, `%${sellerParam}%`));
  }

  const searchParam = params?.search?.trim();
  if (searchParam) {
    conditions.push(
      or(
        ilike(marketplaceOrders.id, `%${searchParam}%`),
        ilike(marketplaceOrders.productTitle, `%${searchParam}%`),
        ilike(marketplaceOrders.sellerName, `%${searchParam}%`),
        ilike(marketplaceOrders.orderGroupId, `%${searchParam}%`)
      )!
    );
  }

  const attrParam = params?.attribution?.trim();
  if (attrParam === 'direct' || attrParam === 'referral_card') {
    conditions.push(eq(marketplaceOrders.attributionType, attrParam));
  }

  const fromParam = params?.from?.trim();
  if (fromParam && /^\d{4}-\d{2}-\d{2}$/.test(fromParam)) {
    const startLagos = new Date(`${fromParam}T00:00:00+01:00`);
    if (!Number.isNaN(startLagos.getTime())) {
      conditions.push(gte(marketplaceOrders.createdAt, startLagos));
    }
  }

  const toParam = params?.to?.trim();
  if (toParam && /^\d{4}-\d{2}-\d{2}$/.test(toParam)) {
    const endLagos = new Date(`${toParam}T23:59:59.999+01:00`);
    if (!Number.isNaN(endLagos.getTime())) {
      conditions.push(lte(marketplaceOrders.createdAt, endLagos));
    }
  }

  const countRows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(marketplaceOrders)
    .where(and(...conditions));
  const totalCount = Number(countRows[0]?.count ?? 0);

  const limit = Math.min(Math.max(Number(params?.limit ?? 20), 1), 50);
  const pageConditions = [...conditions];
  const cursorParam = params?.cursor?.trim();
  if (cursorParam) {
    const [rawTs, rawId] = cursorParam.split('|');
    const cursorDate = new Date(rawTs);
    if (!Number.isNaN(cursorDate.getTime()) && rawId) {
      pageConditions.push(
        or(
          lt(marketplaceOrders.createdAt, cursorDate),
          and(eq(marketplaceOrders.createdAt, cursorDate), lt(marketplaceOrders.id, rawId))
        )!
      );
    }
  }

  const rows = await db
    .select()
    .from(marketplaceOrders)
    .where(and(...pageConditions))
    .orderBy(desc(marketplaceOrders.createdAt), desc(marketplaceOrders.id))
    .limit(limit + 1);

  const hasMore = rows.length > limit;
  const pageRows = hasMore ? rows.slice(0, limit) : rows;
  const lastRow = pageRows[pageRows.length - 1];
  const nextCursor =
    hasMore && lastRow ? `${lastRow.createdAt.toISOString()}|${lastRow.id}` : null;

  const orderIds = pageRows.map((o) => o.id);
  const addrChanges =
    orderIds.length > 0
      ? await db
          .select()
          .from(orderAddressChangeRequests)
          .where(inArray(orderAddressChangeRequests.orderId, orderIds))
          .orderBy(desc(orderAddressChangeRequests.createdAt))
      : [];
  const addrByOrder = new Map<string, OrderAddressChangeRequestDTO[]>();
  for (const r of addrChanges) {
    const arr = addrByOrder.get(r.orderId) ?? [];
    arr.push({
      id: r.id,
      orderId: r.orderId,
      buyerUserId: r.buyerUserId,
      sellerUserId: r.sellerUserId,
      previousAddressSnapshot: r.previousAddressSnapshot ?? null,
      requestedAddressSnapshot: r.requestedAddressSnapshot,
      reason: r.reason,
      status: r.status as OrderAddressChangeRequestDTO['status'],
      reviewedBy: r.reviewedBy ?? null,
      reviewerNote: r.reviewerNote ?? null,
      reviewedAt: r.reviewedAt?.toISOString() ?? null,
      createdAt: r.createdAt.toISOString(),
    });
    addrByOrder.set(r.orderId, arr);
  }

  const orders: MarketplaceOrder[] = pageRows.map((o) => {
    const reqs = addrByOrder.get(o.id) ?? [];
    return {
      id: o.id,
      orderGroupId: o.orderGroupId ?? null,
      checkoutSessionId: o.checkoutSessionId ?? null,
      buyerScoutId: o.buyerScoutId,
      buyerDisplayName: o.buyerDisplayName,
      productListingId: o.productListingId,
      productTitle: o.productTitle,
      sellerScoutId: o.sellerScoutId,
      sellerName: o.sellerName,
      quantity: o.quantity,
      eligibleMerchandiseKobo: Number(o.eligibleMerchandiseKobo),
      deliveryFeeKobo: Number(o.deliveryFeeKobo),
      taxKobo: Number(o.taxKobo ?? 0),
      totalChargedKobo: Number(o.totalChargedKobo),
      deliveryMethod: (o.deliveryMethod as DeliveryMethod) || 'DELIVERY',
      deliveryAddressSnapshot: o.deliveryAddressSnapshot ?? null,
      pickupArea: o.pickupArea ?? null,
      attributionType: o.attributionType as 'direct' | 'referral_card',
      referralEventId: o.referralEventId,
      fulfilmentStatus: o.fulfilmentStatus as OrderFulfilmentStatus,
      fulfilmentDeadline: o.fulfilmentDeadline.toISOString().slice(0, 10),
      deliveredAt: o.deliveredAt?.toISOString() ?? null,
      buyerConfirmedAt: o.buyerConfirmedAt?.toISOString() ?? null,
      buyerConfirmationDueAt: o.buyerConfirmationDueAt?.toISOString() ?? null,
      completedAt: o.completedAt?.toISOString() ?? null,
      createdAt: o.createdAt.toISOString().slice(0, 10),
      commissionSnapshot: {
        ...o.commissionSnapshot,
        allocations: [], // Strictly redacted on Buyer view
      },
      termsSnapshot: o.termsSnapshot ?? null,
      pendingAddressChangeRequest: reqs.find((r) => r.status === 'PENDING') ?? null,
      addressChangeRequests: reqs,
    };
  });

  return { orders, summary, nextCursor, hasMore, totalCount };
}

export async function getBuyerOrderDetailForActor(
  actorUserId: string,
  orderId: string
): Promise<BuyerOrderDetailDTO | null> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountAllowsOrderHistoryAndSupport(ctx);

  await autoCompleteExpiredDeliveredOrders(db);

  const [o] = await db
    .select()
    .from(marketplaceOrders)
    .where(eq(marketplaceOrders.id, orderId))
    .limit(1);
  if (!o) return null;

  let isSeller = o.sellerScoutId === actorUserId;
  if (!isSeller && ctx.seller) {
    const [sp] = await db
      .select({ ownerUserId: sellerProfiles.ownerUserId })
      .from(sellerProfiles)
      .where(eq(sellerProfiles.id, ctx.seller.sellerProfileId))
      .limit(1);
    if (sp?.ownerUserId === o.sellerScoutId) isSeller = true;
  }
  const isBuyer = o.buyerScoutId === actorUserId;
  if (!isBuyer && !isSeller && !ctx.adminRole) {
    throw new AuthorizationError('You do not have access to view this order.', 403, 'FORBIDDEN');
  }

  const [listingRows, addrRows, linkedSupportRows] = await Promise.all([
    db.select().from(productListings).where(eq(productListings.id, o.productListingId)).limit(1),
    db
      .select()
      .from(orderAddressChangeRequests)
      .where(eq(orderAddressChangeRequests.orderId, o.id))
      .orderBy(desc(orderAddressChangeRequests.createdAt)),
    db
      .select()
      .from(supportCases)
      .where(and(eq(supportCases.orderId, o.id), eq(supportCases.userId, o.buyerScoutId)))
      .orderBy(desc(supportCases.createdAt)),
  ]);

  const listing = listingRows[0];
  const coverage = listing
    ? sanitizeDeliveryCoverage(listing.deliveryCoverage, listing.sellerCity)
    : o.termsSnapshot?.deliveryCoverage ?? {
        states: ['Nationwide'],
        estimatedDeliveryDays: '2–5 business days',
        pickupAvailable: false,
        pickupArea: null,
      };
  const imgs = listing ? sanitizeListingImageUrls(listing.imageUrls) : [];
  const addrDtos: OrderAddressChangeRequestDTO[] = addrRows.map((r) => ({
    id: r.id,
    orderId: r.orderId,
    buyerUserId: r.buyerUserId,
    sellerUserId: r.sellerUserId,
    previousAddressSnapshot: r.previousAddressSnapshot ?? null,
    requestedAddressSnapshot: r.requestedAddressSnapshot,
    reason: r.reason,
    status: r.status as OrderAddressChangeRequestDTO['status'],
    reviewedBy: r.reviewedBy ?? null,
    reviewerNote: r.reviewerNote ?? null,
    reviewedAt: r.reviewedAt?.toISOString() ?? null,
    createdAt: r.createdAt.toISOString(),
  }));

  const isBuyerOnly = isBuyer && !isSeller && !ctx.adminRole;
  const orderDto: MarketplaceOrder = {
    id: o.id,
    orderGroupId: o.orderGroupId ?? null,
    checkoutSessionId: o.checkoutSessionId ?? null,
    buyerScoutId: o.buyerScoutId,
    buyerDisplayName: o.buyerDisplayName,
    productListingId: o.productListingId,
    productTitle: o.productTitle,
    sellerScoutId: o.sellerScoutId,
    sellerName: o.sellerName,
    quantity: o.quantity,
    eligibleMerchandiseKobo: Number(o.eligibleMerchandiseKobo),
    deliveryFeeKobo: Number(o.deliveryFeeKobo),
    taxKobo: Number(o.taxKobo ?? 0),
    totalChargedKobo: Number(o.totalChargedKobo),
    deliveryMethod: (o.deliveryMethod as DeliveryMethod) || 'DELIVERY',
    deliveryAddressSnapshot: o.deliveryAddressSnapshot ?? null,
    pickupArea: o.pickupArea ?? null,
    attributionType: o.attributionType as 'direct' | 'referral_card',
    referralEventId: o.referralEventId,
    fulfilmentStatus: o.fulfilmentStatus as OrderFulfilmentStatus,
    fulfilmentDeadline: o.fulfilmentDeadline.toISOString().slice(0, 10),
    deliveredAt: o.deliveredAt?.toISOString() ?? null,
    buyerConfirmedAt: o.buyerConfirmedAt?.toISOString() ?? null,
    buyerConfirmationDueAt: o.buyerConfirmationDueAt?.toISOString() ?? null,
    completedAt: o.completedAt?.toISOString() ?? null,
    createdAt: o.createdAt.toISOString().slice(0, 10),
    commissionSnapshot: isBuyerOnly
      ? { ...o.commissionSnapshot, allocations: [] }
      : o.commissionSnapshot,
    termsSnapshot: o.termsSnapshot ?? null,
    pendingAddressChangeRequest: addrDtos.find((r) => r.status === 'PENDING') ?? null,
    addressChangeRequests: addrDtos,
  };

  return {
    order: orderDto,
    listingImageUrl: imgs[0] || listing?.imageUrl || null,
    listingCategory: listing?.category ?? null,
    listingPickupAvailable: Boolean(coverage.pickupAvailable),
    listingPickupArea: coverage.pickupArea ?? null,
    listingDeliveryStates: coverage.states,
    supportCases: linkedSupportRows.map((c) => ({
      id: c.id,
      userId: c.userId,
      topic: c.topic as SupportCase['topic'],
      subject: c.subject,
      details: c.details,
      orderId: c.orderId ?? null,
      orderItemId: c.orderItemId ?? null,
      productListingId: c.productListingId ?? null,
      sellerScoutId: c.sellerScoutId ?? null,
      attachments: Array.isArray(c.attachments) ? c.attachments : [],
      status: c.status as SupportCase['status'],
      updatedAt: c.updatedAt?.toISOString(),
      createdAt: c.createdAt.toISOString(),
    })),
  };
}

// NS-PRD10-016: Post-order Buyer Delivery Address Change Requests (immutable original order snapshot)
export async function requestOrderAddressChangeForActor(
  actorUserId: string,
  input: {
    orderId: string;
    addressId?: string | null;
    inlineAddress?: DeliveryAddressInput | null;
    reason: string;
  }
): Promise<OrderAddressChangeRequestDTO> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountAllowsOrderHistoryAndSupport(ctx);

  const reason = (input.reason || '').trim();
  if (reason.length < 5) {
    throw new AuthorizationError('Please explain why you need to update the delivery address.', 400, 'REASON_REQUIRED');
  }

  return db.transaction(async (tx) => {
    const [order] = await tx
      .select()
      .from(marketplaceOrders)
      .where(eq(marketplaceOrders.id, input.orderId))
      .limit(1);
    if (!order || order.buyerScoutId !== actorUserId) {
      throw new AuthorizationError('Order not found for your account.', 404, 'ORDER_NOT_FOUND');
    }
    if (order.deliveryMethod === 'PICKUP') {
      throw new AuthorizationError('Store pickup orders do not have a delivery address.', 409, 'PICKUP_ORDER');
    }
    if (order.fulfilmentStatus !== 'Paid' && order.fulfilmentStatus !== 'Processing') {
      throw new AuthorizationError(
        'Delivery address change requests can only be submitted before the Seller dispatches the order.',
        409,
        'ORDER_ALREADY_DISPATCHED'
      );
    }

    const existingPending = await tx
      .select()
      .from(orderAddressChangeRequests)
      .where(
        and(
          eq(orderAddressChangeRequests.orderId, order.id),
          eq(orderAddressChangeRequests.status, 'PENDING')
        )
      )
      .limit(1);
    if (existingPending[0]) {
      throw new AuthorizationError(
        'An address change request is already pending Seller review for this order.',
        409,
        'REQUEST_ALREADY_PENDING'
      );
    }

    const [listing] = await tx
      .select()
      .from(productListings)
      .where(eq(productListings.id, order.productListingId))
      .limit(1);
    const coverage = listing
      ? sanitizeDeliveryCoverage(listing.deliveryCoverage, listing.sellerCity)
      : order.termsSnapshot?.deliveryCoverage ?? {
          states: ['Nationwide'],
          estimatedDeliveryDays: '2–5 business days',
          pickupAvailable: false,
          pickupArea: null,
        };

    const resolved = await resolveDeliverySnapshotForOrderTx(
      tx,
      actorUserId,
      coverage,
      'DELIVERY',
      input.addressId,
      input.inlineAddress
    );
    if (!resolved.deliveryAddressSnapshot) {
      throw new AuthorizationError('A valid replacement delivery address is required.', 400, 'INVALID_ADDRESS');
    }

    const [created] = await tx
      .insert(orderAddressChangeRequests)
      .values({
        orderId: order.id,
        buyerUserId: actorUserId,
        sellerUserId: order.sellerScoutId,
        previousAddressSnapshot: order.deliveryAddressSnapshot ?? null,
        requestedAddressSnapshot: resolved.deliveryAddressSnapshot,
        reason,
        status: 'PENDING',
      })
      .returning();

    await tx.insert(notifications).values({
      userId: order.sellerScoutId,
      category: 'SELLER_ORDER',
      title: `Delivery Address Change Requested (${order.id})`,
      body: `${order.buyerDisplayName} requested an address update for ${order.productTitle}. Review in Seller Orders before dispatch.`,
      actionUrl: '/seller/orders',
      isRead: false,
    });

    return {
      id: created.id,
      orderId: created.orderId,
      buyerUserId: created.buyerUserId,
      sellerUserId: created.sellerUserId,
      previousAddressSnapshot: created.previousAddressSnapshot ?? null,
      requestedAddressSnapshot: created.requestedAddressSnapshot,
      reason: created.reason,
      status: created.status as OrderAddressChangeRequestDTO['status'],
      reviewedBy: created.reviewedBy ?? null,
      reviewerNote: created.reviewerNote ?? null,
      reviewedAt: created.reviewedAt?.toISOString() ?? null,
      createdAt: created.createdAt.toISOString(),
    };
  });
}

export async function respondToOrderAddressChangeForActor(
  actorUserId: string,
  input: {
    requestId: string;
    decision: 'APPROVED' | 'REJECTED';
    reviewerNote?: string | null;
  }
): Promise<OrderAddressChangeRequestDTO> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertActiveAccount(ctx);
  if (!isUuid(input.requestId)) {
    throw new AuthorizationError('Invalid address change request ID.', 400, 'INVALID_REQUEST');
  }

  return db.transaction(async (tx) => {
    const [reqRow] = await tx
      .select()
      .from(orderAddressChangeRequests)
      .where(eq(orderAddressChangeRequests.id, input.requestId))
      .limit(1);
    if (!reqRow) {
      throw new AuthorizationError('Address change request not found.', 404, 'REQUEST_NOT_FOUND');
    }

    let isAllowedSeller = reqRow.sellerUserId === actorUserId;
    if (!isAllowedSeller && ctx.seller && ctx.seller.permissions.canManageOrders) {
      const [sp] = await tx
        .select({ ownerUserId: sellerProfiles.ownerUserId })
        .from(sellerProfiles)
        .where(eq(sellerProfiles.id, ctx.seller.sellerProfileId))
        .limit(1);
      if (sp?.ownerUserId === reqRow.sellerUserId) isAllowedSeller = true;
    }
    if (!isAllowedSeller && !ctx.adminRole) {
      throw new AuthorizationError('Only the fulfilling Seller can decide address change requests.', 403, 'FORBIDDEN');
    }
    if (reqRow.status !== 'PENDING') {
      throw new AuthorizationError('This request has already been decided.', 409, 'ALREADY_DECIDED');
    }

    const now = new Date();
    const note = input.reviewerNote?.trim() || null;
    const [updated] = await tx
      .update(orderAddressChangeRequests)
      .set({
        status: input.decision,
        reviewedBy: actorUserId,
        reviewerNote: note,
        reviewedAt: now,
      })
      .where(eq(orderAddressChangeRequests.id, reqRow.id))
      .returning();

    await tx.insert(notifications).values({
      userId: reqRow.buyerUserId,
      category: 'ORDER',
      title:
        input.decision === 'APPROVED'
          ? `Address Change Approved (${reqRow.orderId})`
          : `Address Change Declined (${reqRow.orderId})`,
      body:
        input.decision === 'APPROVED'
          ? `Seller approved your updated delivery address for order ${reqRow.orderId}.`
          : `Seller declined your address change request for order ${reqRow.orderId}${note ? `: ${note}` : '.'}`,
      actionUrl: `/orders/${reqRow.orderId}`,
      isRead: false,
    });

    return {
      id: updated.id,
      orderId: updated.orderId,
      buyerUserId: updated.buyerUserId,
      sellerUserId: updated.sellerUserId,
      previousAddressSnapshot: updated.previousAddressSnapshot ?? null,
      requestedAddressSnapshot: updated.requestedAddressSnapshot,
      reason: updated.reason,
      status: updated.status as OrderAddressChangeRequestDTO['status'],
      reviewedBy: updated.reviewedBy ?? null,
      reviewerNote: updated.reviewerNote ?? null,
      reviewedAt: updated.reviewedAt?.toISOString() ?? null,
      createdAt: updated.createdAt.toISOString(),
    };
  });
}

// NS-PRD10-021: Support Cases with Messages & Attachments
export async function getSupportCasesWithMessagesForActor(
  actorUserId: string
): Promise<SupportCase[]> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountAllowsOrderHistoryAndSupport(ctx);

  const rows = await db
    .select()
    .from(supportCases)
    .where(eq(supportCases.userId, actorUserId))
    .orderBy(desc(supportCases.createdAt));

  if (rows.length === 0) return [];
  const caseIds = rows.map((r) => r.id);
  const msgRows = await db
    .select()
    .from(supportCaseMessages)
    .where(inArray(supportCaseMessages.caseId, caseIds))
    .orderBy(asc(supportCaseMessages.createdAt));

  const msgsByCase = new Map<string, SupportCaseMessageDTO[]>();
  for (const m of msgRows) {
    const arr = msgsByCase.get(m.caseId) ?? [];
    arr.push({
      id: m.id,
      caseId: m.caseId,
      authorUserId: m.authorUserId,
      authorRole: (m.authorRole as SupportCaseMessageDTO['authorRole']) || 'USER',
      message: m.message,
      attachments: Array.isArray(m.attachments) ? m.attachments : [],
      createdAt: m.createdAt.toISOString(),
    });
    msgsByCase.set(m.caseId, arr);
  }

  return rows.map((c) => ({
    id: c.id,
    userId: c.userId,
    topic: c.topic as SupportCase['topic'],
    subject: c.subject,
    details: c.details,
    orderId: c.orderId ?? null,
    orderItemId: c.orderItemId ?? null,
    productListingId: c.productListingId ?? null,
    sellerScoutId: c.sellerScoutId ?? null,
    attachments: Array.isArray(c.attachments) ? c.attachments : [],
    messages: msgsByCase.get(c.id) ?? [],
    status: c.status as SupportCase['status'],
    updatedAt: c.updatedAt?.toISOString(),
    createdAt: c.createdAt.toISOString(),
  }));
}

export async function addSupportCaseReplyForActor(
  actorUserId: string,
  input: {
    caseId: string;
    message: string;
    attachments?: SupportAttachmentDTO[];
  }
): Promise<SupportCaseMessageDTO> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountAllowsOrderHistoryAndSupport(ctx);

  const msg = (input.message || '').trim();
  if (msg.length < 2 || msg.length > 4000) {
    throw new AuthorizationError('Reply must be 2–4000 characters.', 400, 'INVALID_MESSAGE');
  }

  const [existing] = await db
    .select()
    .from(supportCases)
    .where(eq(supportCases.id, input.caseId))
    .limit(1);
  if (!existing) {
    throw new AuthorizationError('Support case not found.', 404, 'SUPPORT_CASE_NOT_FOUND');
  }
  if (existing.userId !== actorUserId && !ctx.adminRole) {
    throw new AuthorizationError('You do not have access to reply to this case.', 403, 'FORBIDDEN');
  }

  const cleanAttachments = Array.isArray(input.attachments)
    ? input.attachments.slice(0, MAX_SUPPORT_ATTACHMENTS).map((a) => ({
        path: String(a.path || '').trim(),
        name: String(a.name || 'attachment').slice(0, 120),
        mimeType: String(a.mimeType || 'application/octet-stream').slice(0, 80),
        sizeBytes: Math.max(0, Number(a.sizeBytes || 0)),
      }))
    : [];

  const authorRole: SupportCaseMessageDTO['authorRole'] = ctx.adminRole ? 'SUPPORT' : 'USER';
  const [created] = await db.transaction(async (tx) => {
    const [inserted] = await tx
      .insert(supportCaseMessages)
      .values({
        caseId: existing.id,
        authorUserId: actorUserId,
        authorRole,
        message: msg,
        attachments: cleanAttachments,
      })
      .returning();

    await tx
      .update(supportCases)
      .set({ updatedAt: new Date() })
      .where(eq(supportCases.id, existing.id));

    return [inserted];
  });

  return {
    id: created.id,
    caseId: created.caseId,
    authorUserId: created.authorUserId,
    authorRole,
    message: created.message,
    attachments: Array.isArray(created.attachments) ? created.attachments : [],
    createdAt: created.createdAt.toISOString(),
  };
}

// NS-PRD10-022: 7 Module 10 Buyer & Scout Notification Preferences (essential alerts locked ON)
export async function getNotificationPreferencesForActor(
  actorUserId: string
): Promise<NotificationPreferenceDTO[]> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountAllowsOrderHistoryAndSupport(ctx);

  const saved = await db
    .select()
    .from(notificationPreferences)
    .where(eq(notificationPreferences.userId, actorUserId));
  const byCode = new Map(saved.map((r) => [r.categoryCode, r]));

  return BUYER_NOTIFICATION_GROUPS.map((g) => {
    const row = byCode.get(g.code);
    return {
      categoryCode: g.code,
      label: g.label,
      description: g.description,
      isEssential: g.isEssential,
      inAppEnabled: g.isEssential ? true : (row?.inAppEnabled ?? g.defaultInApp),
      emailEnabled: g.isEssential ? true : (row?.emailEnabled ?? g.defaultEmail),
    };
  });
}

export async function updateNotificationPreferencesForActor(
  actorUserId: string,
  updates: Array<{
    categoryCode: string;
    inAppEnabled: boolean;
    emailEnabled: boolean;
  }>
): Promise<NotificationPreferenceDTO[]> {
  const db = requireDb();
  await ensureTablesReady(db);
  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  const groupByCode = new Map(BUYER_NOTIFICATION_GROUPS.map((g) => [g.code, g]));
  const now = new Date();

  for (const item of updates) {
    const spec = groupByCode.get(item.categoryCode);
    if (!spec) continue;
    const inAppEnabled = spec.isEssential ? true : Boolean(item.inAppEnabled);
    const emailEnabled = spec.isEssential ? true : Boolean(item.emailEnabled);

    await db
      .insert(notificationPreferences)
      .values({
        userId: actorUserId,
        categoryCode: spec.code,
        inAppEnabled,
        emailEnabled,
        isEssential: spec.isEssential,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [notificationPreferences.userId, notificationPreferences.categoryCode],
        set: {
          inAppEnabled,
          emailEnabled,
          isEssential: spec.isEssential,
          updatedAt: now,
        },
      });
  }

  return getNotificationPreferencesForActor(actorUserId);
}

// ============================================================================
// MODULE 11: SCOUT DIRECTORY SEARCH, SUGGESTED DISMISS, EXTERNAL INVITES & CRON
// ============================================================================

const scoutSearchRateBuckets = new Map<string, number[]>();

export interface ScoutSearchResultItem extends PublicScoutProfileDTO {
  relationshipStatus: 'CONTACT' | 'PENDING_OUTGOING' | 'PENDING_INCOMING' | 'NONE';
  pendingInvitationId?: string | null;
}

export interface ScoutSearchResponse {
  items: ScoutSearchResultItem[];
  nextCursor: string | null;
  hasMore: boolean;
  totalMatched: number;
}

// NS-PRD11-002 (A5): Cursor-paginated (20/page), rate-limited Scout directory search
export async function searchScoutsDirectoryForActor(
  viewerUserId: string,
  opts: {
    query?: string;
    cursor?: string | null;
    limit?: number;
    category?: string;
  }
): Promise<ScoutSearchResponse> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(viewerUserId);
  assertAccountOperational(ctx);

  // Sliding-window per-user rate limit (30 searches/minute)
  const nowMs = Date.now();
  const windowStartMs = nowMs - 60 * 1000;
  const recent = (scoutSearchRateBuckets.get(viewerUserId) ?? []).filter(
    (ts) => ts >= windowStartMs
  );
  if (recent.length >= 30) {
    throw new AuthorizationError(
      'Too many Scout searches. Please pause briefly and try again.',
      429,
      'SEARCH_RATE_LIMITED'
    );
  }
  recent.push(nowMs);
  scoutSearchRateBuckets.set(viewerUserId, recent);

  const pageSize = Math.max(
    1,
    Math.min(50, Number(opts.limit || SCOUTS_SEARCH_PAGE_SIZE))
  );
  const query = (opts.query || '').trim().toLowerCase();
  const catFilter = (opts.category || '').trim().toLowerCase();

  const [
    allScoutsRows,
    allUsersRows,
    allSellersRows,
    allVerifsRows,
    blockRows,
    contactRows,
    pendingInvRows,
    refRows,
    orderRows,
  ] = await Promise.all([
    db.select().from(scoutProfiles).orderBy(desc(scoutProfiles.createdAt), asc(scoutProfiles.userId)),
    db.select({ id: users.id, accountStatus: users.accountStatus }).from(users),
    db.select().from(sellerProfiles),
    db
      .select({
        sellerProfileId: verificationRecords.sellerProfileId,
        category: verificationRecords.category,
        status: verificationRecords.status,
      })
      .from(verificationRecords)
      .where(eq(verificationRecords.category, 'SELLER')),
    db
      .select()
      .from(userBlocks)
      .where(
        and(
          eq(userBlocks.status, 'ACTIVE'),
          or(eq(userBlocks.blockerId, viewerUserId), eq(userBlocks.blockedId, viewerUserId))
        )
      ),
    db
      .select({ contactUserId: scoutsListContacts.contactUserId })
      .from(scoutsListContacts)
      .where(
        and(
          eq(scoutsListContacts.ownerUserId, viewerUserId),
          eq(scoutsListContacts.status, 'ACTIVE')
        )
      ),
    db
      .select()
      .from(scoutsListInvitations)
      .where(
        and(
          eq(scoutsListInvitations.status, 'PENDING'),
          sql`${scoutsListInvitations.expiresAt} > NOW()`,
          or(
            eq(scoutsListInvitations.senderId, viewerUserId),
            eq(scoutsListInvitations.recipientId, viewerUserId)
          )
        )
      ),
    db
      .select({
        productListingId: productReferralEvents.productListingId,
        senderScoutId: productReferralEvents.senderScoutId,
        recipientScoutId: productReferralEvents.recipientScoutId,
      })
      .from(productReferralEvents),
    db
      .select({
        id: marketplaceOrders.id,
        productListingId: marketplaceOrders.productListingId,
        quantity: marketplaceOrders.quantity,
        fulfilmentStatus: marketplaceOrders.fulfilmentStatus,
        commissionSnapshot: marketplaceOrders.commissionSnapshot,
      })
      .from(marketplaceOrders),
  ]);

  const userStatusMap = new Map(allUsersRows.map((u) => [u.id, u.accountStatus]));
  const sellerByOwner = new Map(allSellersRows.map((s) => [s.ownerUserId, s]));
  const verifiedSellerIds = new Set(
    allVerifsRows
      .filter((v) => v.sellerProfileId && normalizeVerificationStatus(v.status) === 'VERIFIED')
      .map((v) => v.sellerProfileId as string)
  );
  const blockedIds = new Set(
    blockRows.map((b) => (b.blockerId === viewerUserId ? b.blockedId : b.blockerId))
  );
  const contactSet = new Set(contactRows.map((c) => c.contactUserId));

  const outgoingPendingMap = new Map<string, string>();
  const incomingPendingMap = new Map<string, string>();
  for (const inv of pendingInvRows) {
    if (inv.senderId === viewerUserId && inv.recipientId) {
      outgoingPendingMap.set(inv.recipientId, inv.id);
    } else if (inv.recipientId === viewerUserId) {
      incomingPendingMap.set(inv.senderId, inv.id);
    }
  }

  const e10Map = computeScoutE10MetricsMap(refRows, orderRows);

  const matched = allScoutsRows.filter((s) => {
    if (s.userId === viewerUserId) return false;
    if (blockedIds.has(s.userId)) return false;
    const acctStatus = userStatusMap.get(s.userId);
    if (
      !acctStatus ||
      acctStatus === 'CLOSED' ||
      acctStatus === 'CLOSURE_PENDING' ||
      acctStatus === 'SUSPENDED' ||
      acctStatus === 'PENDING_ACTIVATION'
    ) {
      return false;
    }

    const isContact = contactSet.has(s.userId);
    const canSeeLocation =
      s.profileVisibility === 'PUBLIC' ||
      (s.profileVisibility === 'NETWORK_ONLY' && isContact);

    if (catFilter) {
      const hasCat =
        canSeeLocation &&
        Array.isArray(s.preferredCategories) &&
        s.preferredCategories.some((c) => c.toLowerCase() === catFilter);
      if (!hasCat) return false;
    }

    if (!query) return true;

    const matchIdentity =
      s.username.toLowerCase().includes(query) ||
      s.displayName.toLowerCase().includes(query);
    const matchLocation =
      canSeeLocation &&
      ((s.locationState || '').toLowerCase().includes(query) ||
        (s.locationLga || '').toLowerCase().includes(query));

    return matchIdentity || matchLocation;
  });

  let startIndex = 0;
  if (opts.cursor) {
    const [, cursorUserId] = opts.cursor.split('|');
    const idx = matched.findIndex((s) => s.userId === cursorUserId);
    if (idx >= 0) startIndex = idx + 1;
  }

  const pageSlice = matched.slice(startIndex, startIndex + pageSize);
  const hasMore = startIndex + pageSize < matched.length;
  const lastRow = pageSlice[pageSlice.length - 1];
  const nextCursor =
    hasMore && lastRow ? `${lastRow.createdAt.toISOString()}|${lastRow.userId}` : null;

  const items: ScoutSearchResultItem[] = pageSlice.map((s) => {
    const seller = sellerByOwner.get(s.userId);
    const isContact = contactSet.has(s.userId);
    const metrics = e10Map.get(s.userId) ?? { workingWithCount: 0, totalSoldUnits: 0 };
    const dto = toPublicScoutProfileDTO({
      userId: s.userId,
      username: s.username,
      displayName: s.displayName,
      avatarUrl: s.avatarUrl,
      bio: s.bio,
      locationState: s.locationState,
      locationLga: s.locationLga ?? null,
      preferredCategories: s.preferredCategories,
      profileVisibility: s.profileVisibility,
      isViewerContact: isContact,
      sellerStatus: seller ? normalizeSellerStatus(seller.sellerStatus) : null,
      sellerVerificationStatus:
        seller && verifiedSellerIds.has(seller.id) ? 'VERIFIED' : null,
      workingWithCount: metrics.workingWithCount,
      totalSoldUnits: metrics.totalSoldUnits,
    });

    let relationshipStatus: ScoutSearchResultItem['relationshipStatus'] = 'NONE';
    let pendingInvitationId: string | null = null;
    if (isContact) {
      relationshipStatus = 'CONTACT';
    } else if (outgoingPendingMap.has(s.userId)) {
      relationshipStatus = 'PENDING_OUTGOING';
      pendingInvitationId = outgoingPendingMap.get(s.userId) ?? null;
    } else if (incomingPendingMap.has(s.userId)) {
      relationshipStatus = 'PENDING_INCOMING';
      pendingInvitationId = incomingPendingMap.get(s.userId) ?? null;
    }

    return {
      ...dto,
      relationshipStatus,
      pendingInvitationId,
    };
  });

  return {
    items,
    nextCursor,
    hasMore,
    totalMatched: matched.length,
  };
}

// NS-PRD11-002 (B4): Dismiss a Suggested Scout strip entry
export async function dismissSuggestedScoutForActor(
  actorUserId: string,
  suggestedUserId: string
): Promise<{ dismissed: boolean }> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertAccountOperational(ctx);

  if (!isUuid(suggestedUserId) || suggestedUserId === actorUserId) {
    throw new AuthorizationError('Valid Scout user ID is required.', 400, 'INVALID_TARGET');
  }

  await db
    .insert(dismissedSuggestedScouts)
    .values({
      userId: actorUserId,
      suggestedUserId,
    })
    .onConflictDoNothing();

  return { dismissed: true };
}

// NS-PRD11-004 (B2): Create shareable external Scouts List invitation link (user-addressed or open link)
export async function createExternalInviteLinkForActor(
  actorUserId: string,
  input: {
    targetScoutId?: string | null;
    interestCategories?: string[];
    personalMessage?: string | null;
  }
): Promise<{ invitation: ScoutsListInvitation; inviteUrlPath: string }> {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertCanParticipateAsScout(ctx);

  const personalMessage = sanitizeInvitationPersonalMessage(input.personalMessage);
  const interestCategories = Array.isArray(input.interestCategories)
    ? Array.from(new Set(input.interestCategories.map((c) => c.trim()).filter(Boolean))).slice(0, 12)
    : [];

  const targetScoutId =
    input.targetScoutId && isUuid(input.targetScoutId) ? input.targetScoutId : null;

  if (targetScoutId === actorUserId) {
    throw new AuthorizationError('You cannot invite yourself.', 400, 'SELF_INVITE');
  }

  const now = new Date();
  let targetScout: typeof scoutProfiles.$inferSelect | null = null;
  if (targetScoutId) {
    const [targetUserRows, targetScoutRows, blockRows, contactRows] = await Promise.all([
      db.select().from(users).where(eq(users.id, targetScoutId)).limit(1),
      db.select().from(scoutProfiles).where(eq(scoutProfiles.userId, targetScoutId)).limit(1),
      db
        .select({ blockerId: userBlocks.blockerId })
        .from(userBlocks)
        .where(
          and(
            eq(userBlocks.status, 'ACTIVE'),
            or(
              and(eq(userBlocks.blockerId, actorUserId), eq(userBlocks.blockedId, targetScoutId)),
              and(eq(userBlocks.blockerId, targetScoutId), eq(userBlocks.blockedId, actorUserId))
            )
          )
        )
        .limit(1),
      db
        .select({ id: scoutsListContacts.id })
        .from(scoutsListContacts)
        .where(
          and(
            eq(scoutsListContacts.ownerUserId, actorUserId),
            eq(scoutsListContacts.contactUserId, targetScoutId),
            eq(scoutsListContacts.status, 'ACTIVE')
          )
        )
        .limit(1),
    ]);
    const targetUser = targetUserRows[0];
    targetScout = targetScoutRows[0] ?? null;
    if (
      !targetUser ||
      !targetScout ||
      targetUser.accountStatus === 'CLOSED' ||
      targetUser.accountStatus === 'CLOSURE_PENDING' ||
      targetUser.accountStatus === 'SUSPENDED' ||
      targetUser.accountStatus === 'PENDING_ACTIVATION' ||
      blockRows.length > 0
    ) {
      throw new AuthorizationError(NEUTRAL_INVITATION_UNAVAILABLE_MESSAGE, 403, 'INVITATION_UNAVAILABLE');
    }
    if (contactRows.length > 0) {
      throw new AuthorizationError(
        `@${targetScout.username} is already in your Scouts List.`,
        409,
        'ALREADY_CONTACT'
      );
    }
  }

  // Enforce hourly/daily/pending caps (B3)
  const limits = getScoutsInvitationRateLimits();
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const [recentSentRows, pendingCountRows] = await Promise.all([
    db
      .select({ id: scoutsListInvitations.id, createdAt: scoutsListInvitations.createdAt })
      .from(scoutsListInvitations)
      .where(
        and(
          eq(scoutsListInvitations.senderId, actorUserId),
          gte(scoutsListInvitations.createdAt, oneDayAgo)
        )
      ),
    db
      .select({ id: scoutsListInvitations.id })
      .from(scoutsListInvitations)
      .where(
        and(
          eq(scoutsListInvitations.senderId, actorUserId),
          eq(scoutsListInvitations.status, 'PENDING'),
          sql`${scoutsListInvitations.expiresAt} > ${now}`
        )
      ),
  ]);

  if (recentSentRows.filter((r) => r.createdAt >= oneHourAgo).length >= limits.perHour) {
    throw new AuthorizationError(
      `Hourly invitation limit (${limits.perHour}/hour) reached.`,
      429,
      'INVITE_HOURLY_LIMIT_EXCEEDED'
    );
  }
  if (recentSentRows.length >= limits.perDay) {
    throw new AuthorizationError(
      `Daily invitation limit (${limits.perDay}/day) reached.`,
      429,
      'INVITE_DAILY_LIMIT_EXCEEDED'
    );
  }
  if (pendingCountRows.length >= limits.maxPending) {
    throw new AuthorizationError(
      `Maximum of ${limits.maxPending} simultaneous pending invitations reached.`,
      429,
      'INVITE_PENDING_CAP_EXCEEDED'
    );
  }

  const invitationToken = randomBytes(20).toString('base64url');
  const expiresAt = new Date(now.getTime() + getExpiryDays() * 24 * 60 * 60 * 1000);

  const inserted = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(scoutsListInvitations)
      .values({
        senderId: actorUserId,
        recipientId: targetScoutId,
        invitationChannel: 'EXTERNAL_LINK',
        invitationToken,
        personalMessage,
        status: 'PENDING',
        interestCategories,
        expiresAt,
      })
      .returning();

    await tx.insert(invitationDeliveryAttempts).values({
      invitationId: row.id,
      channel: 'LINK',
      attemptNumber: 1,
      status: 'DELIVERED',
      providerResponse: 'EXTERNAL_LINK_MINTED',
    });

    if (targetScoutId) {
      await recordRelationshipHistoryTx(tx, [
        {
          userId: actorUserId,
          otherUserId: targetScoutId,
          invitationId: row.id,
          eventType: 'INVITATION_SENT',
          actorId: actorUserId,
          metadata: { channel: 'EXTERNAL_LINK' },
        },
      ]);
    }

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: targetScoutId || actorUserId,
      action: 'SCOUTS_EXTERNAL_INVITE_LINK_CREATED',
      entityType: 'scouts_list_invitations',
      entityId: row.id,
      newValue: { channel: 'EXTERNAL_LINK', targetScoutId, expiresAt: expiresAt.toISOString() },
      reason: 'External shareable Scouts List invitation link generated',
    });

    return row;
  });

  return {
    invitation: {
      id: inserted.id,
      senderId: inserted.senderId,
      recipientId: inserted.recipientId ?? null,
      direction: 'outgoing',
      otherScoutId: targetScout?.userId ?? '',
      otherHandle: targetScout?.username ?? 'open_link',
      otherDisplayName: targetScout?.displayName ?? 'Shareable Invite Link',
      otherAvatarUrl: targetScout?.avatarUrl ?? null,
      otherCity: targetScout?.locationState ?? 'External Link',
      invitationChannel: 'EXTERNAL_LINK',
      invitationToken: inserted.invitationToken ?? invitationToken,
      personalMessage: inserted.personalMessage ?? null,
      cancellationReason: null,
      interestCategories: Array.isArray(inserted.interestCategories)
        ? inserted.interestCategories
        : [],
      status: 'pending',
      createdAt: inserted.createdAt.toISOString(),
      expiresAt: inserted.expiresAt.toISOString().slice(0, 10),
    },
    inviteUrlPath: `/invite/${invitationToken}`,
  };
}

// NS-PRD11-004 (B2): Read-only external invitation preview (never auto-accepts)
export async function getExternalInvitePreviewByToken(
  rawToken: string,
  viewerUserId?: string | null
): Promise<ExternalInvitePreviewDTO | null> {
  const db = requireDb();
  await ensureTablesReady(db);

  const token = rawToken.trim();
  if (!token || token.length > 128) return null;

  const [inv] = await db
    .select()
    .from(scoutsListInvitations)
    .where(eq(scoutsListInvitations.invitationToken, token))
    .limit(1);
  if (!inv) return null;

  const now = new Date();
  let effectiveStatus = inv.status;
  if (inv.status === 'PENDING' && inv.expiresAt.getTime() <= now.getTime()) {
    await db
      .update(scoutsListInvitations)
      .set({ status: 'EXPIRED' })
      .where(
        and(
          eq(scoutsListInvitations.id, inv.id),
          eq(scoutsListInvitations.status, 'PENDING')
        )
      );
    effectiveStatus = 'EXPIRED';
  }

  const [senderUserRows, senderScoutRows, sellerRows, verifRows] = await Promise.all([
    db.select({ id: users.id, accountStatus: users.accountStatus }).from(users).where(eq(users.id, inv.senderId)).limit(1),
    db.select().from(scoutProfiles).where(eq(scoutProfiles.userId, inv.senderId)).limit(1),
    db.select().from(sellerProfiles).where(eq(sellerProfiles.ownerUserId, inv.senderId)).limit(1),
    db
      .select({ sellerProfileId: verificationRecords.sellerProfileId, status: verificationRecords.status })
      .from(verificationRecords)
      .where(eq(verificationRecords.category, 'SELLER')),
  ]);

  const senderUser = senderUserRows[0];
  const senderScout = senderScoutRows[0];
  const senderSeller = sellerRows[0];
  const isSellerVerified = Boolean(
    senderSeller &&
      verifRows.some(
        (v) =>
          v.sellerProfileId === senderSeller.id &&
          normalizeVerificationStatus(v.status) === 'VERIFIED'
      )
  );

  let actionable = effectiveStatus === 'PENDING' && inv.expiresAt.getTime() > now.getTime();
  let unavailableReason: string | null = null;

  const senderOperational = Boolean(
    senderUser &&
      (senderUser.accountStatus === 'ACTIVE' || senderUser.accountStatus === 'RESTRICTED')
  );
  if (!senderOperational) {
    actionable = false;
    unavailableReason = NEUTRAL_INVITATION_UNAVAILABLE_MESSAGE;
  } else if (effectiveStatus !== 'PENDING') {
    actionable = false;
    unavailableReason =
      effectiveStatus === 'ACCEPTED'
        ? 'This Scouts List invitation has already been accepted.'
        : effectiveStatus === 'EXPIRED'
          ? 'This Scouts List invitation link has expired.'
          : 'This Scouts List invitation is no longer active.';
  }

  if (viewerUserId && actionable) {
    if (viewerUserId === inv.senderId) {
      actionable = false;
      unavailableReason = 'You sent this Scouts List invitation link.';
    } else if (inv.recipientId && inv.recipientId !== viewerUserId) {
      actionable = false;
      unavailableReason = NEUTRAL_INVITATION_UNAVAILABLE_MESSAGE;
    } else {
      const [blockRow, contactRow] = await Promise.all([
        db
          .select({ blockerId: userBlocks.blockerId })
          .from(userBlocks)
          .where(
            and(
              eq(userBlocks.status, 'ACTIVE'),
              or(
                and(eq(userBlocks.blockerId, viewerUserId), eq(userBlocks.blockedId, inv.senderId)),
                and(eq(userBlocks.blockerId, inv.senderId), eq(userBlocks.blockedId, viewerUserId))
              )
            )
          )
          .limit(1),
        db
          .select({ id: scoutsListContacts.id })
          .from(scoutsListContacts)
          .where(
            and(
              eq(scoutsListContacts.ownerUserId, viewerUserId),
              eq(scoutsListContacts.contactUserId, inv.senderId),
              eq(scoutsListContacts.status, 'ACTIVE')
            )
          )
          .limit(1),
      ]);
      if (blockRow.length > 0) {
        actionable = false;
        unavailableReason = NEUTRAL_INVITATION_UNAVAILABLE_MESSAGE;
      } else if (contactRow.length > 0) {
        actionable = false;
        unavailableReason = `You and @${senderScout?.username || 'scout'} are already in each other's Scouts List.`;
      }
    }
  }

  const canShowLocation =
    senderScout && senderScout.profileVisibility === 'PUBLIC' ? senderScout.locationState : null;

  return {
    token,
    invitationId: inv.id,
    senderId: inv.senderId,
    senderHandle: senderScout?.username || 'scout',
    senderDisplayName: senderScout?.displayName || 'NairaScout Member',
    senderAvatarUrl: senderScout?.avatarUrl ?? null,
    senderLocation: canShowLocation ?? null,
    senderIsSellerVerified: isSellerVerified,
    recipientId: inv.recipientId ?? null,
    interestCategories: Array.isArray(inv.interestCategories) ? inv.interestCategories : [],
    personalMessage: inv.personalMessage ?? null,
    status: effectiveStatus.toLowerCase(),
    expiresAt: inv.expiresAt.toISOString(),
    createdAt: inv.createdAt.toISOString(),
    actionable,
    unavailableReason,
  };
}

// NS-PRD11-004 (B2): Explicit authenticated acceptance/rejection via external invitation token
export async function respondToExternalInviteTokenForActor(
  actorUserId: string,
  input: { token: string; decision: 'accept' | 'reject' }
) {
  const db = requireDb();
  await ensureTablesReady(db);

  const ctx = await loadDbAuthContext(actorUserId);
  assertCanParticipateAsScout(ctx);

  const token = (input.token || '').trim();
  if (!token) {
    throw new AuthorizationError('Invitation token is required.', 400, 'INVALID_TOKEN');
  }

  const now = new Date();
  const [preInv] = await db
    .select()
    .from(scoutsListInvitations)
    .where(eq(scoutsListInvitations.invitationToken, token))
    .limit(1);

  if (!preInv) {
    throw new AuthorizationError('Invitation link not found.', 404, 'INVITE_NOT_FOUND');
  }
  if (preInv.senderId === actorUserId) {
    throw new AuthorizationError('You cannot respond to your own invitation link.', 400, 'SELF_INVITE');
  }
  if (preInv.recipientId && preInv.recipientId !== actorUserId) {
    throw new AuthorizationError(NEUTRAL_INVITATION_UNAVAILABLE_MESSAGE, 403, 'INVITATION_UNAVAILABLE');
  }
  if (preInv.status !== 'PENDING') {
    throw new AuthorizationError('This Scouts List invitation is no longer pending.', 409, 'INVITE_NOT_PENDING');
  }
  if (preInv.expiresAt.getTime() <= now.getTime()) {
    await db
      .update(scoutsListInvitations)
      .set({ status: 'EXPIRED' })
      .where(
        and(
          eq(scoutsListInvitations.id, preInv.id),
          eq(scoutsListInvitations.status, 'PENDING')
        )
      );
    throw new AuthorizationError('This Scouts List invitation link has expired.', 410, 'INVITE_EXPIRED');
  }

  const [senderUserRows, blockRows] = await Promise.all([
    db.select().from(users).where(eq(users.id, preInv.senderId)).limit(1),
    db
      .select({ blockerId: userBlocks.blockerId })
      .from(userBlocks)
      .where(
        and(
          eq(userBlocks.status, 'ACTIVE'),
          or(
            and(eq(userBlocks.blockerId, actorUserId), eq(userBlocks.blockedId, preInv.senderId)),
            and(eq(userBlocks.blockerId, preInv.senderId), eq(userBlocks.blockedId, actorUserId))
          )
        )
      )
      .limit(1),
  ]);

  const senderUser = senderUserRows[0];
  const senderOperational = Boolean(
    senderUser &&
      (senderUser.accountStatus === 'ACTIVE' || senderUser.accountStatus === 'RESTRICTED')
  );
  if (blockRows.length > 0 || !senderOperational) {
    throw new AuthorizationError(NEUTRAL_INVITATION_UNAVAILABLE_MESSAGE, 403, 'INVITATION_UNAVAILABLE');
  }

  await db.transaction(async (tx) => {
    const [existingContact] = await tx
      .select({ id: scoutsListContacts.id })
      .from(scoutsListContacts)
      .where(
        and(
          eq(scoutsListContacts.ownerUserId, actorUserId),
          eq(scoutsListContacts.contactUserId, preInv.senderId),
          eq(scoutsListContacts.status, 'ACTIVE')
        )
      )
      .limit(1);
    if (existingContact && input.decision === 'accept') {
      throw new AuthorizationError('You are already connected with this Scout.', 409, 'ALREADY_CONTACT');
    }

    const [actorScoutRows, senderScoutRows] = await Promise.all([
      tx.select().from(scoutProfiles).where(eq(scoutProfiles.userId, actorUserId)).limit(1),
      tx.select().from(scoutProfiles).where(eq(scoutProfiles.userId, preInv.senderId)).limit(1),
    ]);
    const actorScout = actorScoutRows[0];
    const senderScout = senderScoutRows[0];

    const nextStatus = input.decision === 'accept' ? 'ACCEPTED' : 'REJECTED';
    const [updatedInv] = await tx
      .update(scoutsListInvitations)
      .set({
        status: nextStatus,
        recipientId: actorUserId,
        respondedAt: now,
      })
      .where(
        and(
          eq(scoutsListInvitations.id, preInv.id),
          eq(scoutsListInvitations.status, 'PENDING'),
          sql`${scoutsListInvitations.expiresAt} > ${now}`
        )
      )
      .returning();

    if (!updatedInv) {
      throw new AuthorizationError('This invitation has already been claimed or expired.', 409, 'INVITE_CONFLICT');
    }

    if (input.decision === 'reject') {
      await recordRelationshipHistoryTx(tx, [
        {
          userId: preInv.senderId,
          otherUserId: actorUserId,
          invitationId: preInv.id,
          eventType: 'INVITATION_REJECTED',
          actorId: actorUserId,
          metadata: { channel: 'EXTERNAL_LINK' },
        },
        {
          userId: actorUserId,
          otherUserId: preInv.senderId,
          invitationId: preInv.id,
          eventType: 'INVITATION_REJECTED',
          actorId: actorUserId,
          metadata: { channel: 'EXTERNAL_LINK' },
        },
      ]);

      await emitModule11Notification(tx, {
        userId: preInv.senderId,
        categoryCode: 'SCOUT_INVITATIONS_SENT_UPDATES',
        actorScoutId: actorUserId,
        title: 'External Scouts List invitation declined',
        body: `@${actorScout?.username || 'scout'} declined your Scouts List invitation link.`,
        actionUrl: '/network/scouts',
      });
      return;
    }

    const invInterests = Array.isArray(preInv.interestCategories)
      ? preInv.interestCategories
      : [];
    const createdContacts = await tx
      .insert(scoutsListContacts)
      .values([
        {
          ownerUserId: preInv.senderId,
          contactUserId: actorUserId,
          sourceInvitationId: preInv.id,
          interestCategories: invInterests,
          status: 'ACTIVE',
        },
        {
          ownerUserId: actorUserId,
          contactUserId: preInv.senderId,
          sourceInvitationId: preInv.id,
          interestCategories: invInterests,
          status: 'ACTIVE',
        },
      ])
      .onConflictDoUpdate({
        target: [scoutsListContacts.ownerUserId, scoutsListContacts.contactUserId],
        set: {
          sourceInvitationId: preInv.id,
          interestCategories: invInterests,
          status: 'ACTIVE',
          removedBy: null,
          removedAt: null,
          terminationReason: null,
        },
      })
      .returning();

    const senderContactRow = createdContacts.find((c) => c.ownerUserId === preInv.senderId);
    const recipientContactRow = createdContacts.find((c) => c.ownerUserId === actorUserId);

    await recordRelationshipHistoryTx(tx, [
      {
        userId: preInv.senderId,
        otherUserId: actorUserId,
        relationshipId: senderContactRow?.id ?? null,
        invitationId: preInv.id,
        eventType: 'INVITATION_ACCEPTED',
        actorId: actorUserId,
        metadata: { channel: 'EXTERNAL_LINK' },
      },
      {
        userId: actorUserId,
        otherUserId: preInv.senderId,
        relationshipId: recipientContactRow?.id ?? null,
        invitationId: preInv.id,
        eventType: 'INVITATION_ACCEPTED',
        actorId: actorUserId,
        metadata: { channel: 'EXTERNAL_LINK' },
      },
    ]);

    await tx.insert(auditLogs).values({
      actorId: actorUserId,
      affectedUserId: preInv.senderId,
      action: 'SCOUTS_EXTERNAL_INVITATION_ACCEPTED',
      entityType: 'scouts_list_invitations',
      entityId: preInv.id,
      reason: 'Accepted external shareable Scouts List invitation link',
    });

    await emitModule11Notification(tx, {
      userId: preInv.senderId,
      categoryCode: 'SCOUT_INVITATIONS_SENT_UPDATES',
      actorScoutId: actorUserId,
      title: `@${actorScout?.username || 'scout'} joined via your invite link`,
      body: `You and ${actorScout?.displayName || 'this Scout'} are now connected on Scouts List.`,
      actionUrl: '/network/scouts',
    });
    await emitModule11Notification(tx, {
      userId: actorUserId,
      categoryCode: 'SCOUT_RELATIONSHIPS',
      actorScoutId: preInv.senderId,
      title: `Connected with @${senderScout?.username || 'scout'}`,
      body: `${senderScout?.displayName || 'Your contact'} is now in your Scouts List for product sharing.`,
      actionUrl: '/network/scouts',
    });
  });

  return { ok: true, decision: input.decision };
}

// NS-PRD11-010 (B6): Cron sweeper for 30d expiry, idempotent 72h pre-expiry reminders & 3-attempt delivery retries
export async function runScoutsInvitationsCronSweep(): Promise<{
  expiredCount: number;
  remindersSentCount: number;
  retriesProcessedCount: number;
  retriesDeliveredCount: number;
  retriesFailedCount: number;
}> {
  const db = requireDb();
  await ensureTablesReady(db);

  const now = new Date();
  const reminderCutoff = new Date(
    now.getTime() + SCOUTS_INVITATION_REMINDER_HOURS_BEFORE_EXPIRY * 60 * 60 * 1000
  );

  // 1. Atomic expiry sweep
  const expiredRows = await db
    .update(scoutsListInvitations)
    .set({ status: 'EXPIRED' })
    .where(
      and(
        eq(scoutsListInvitations.status, 'PENDING'),
        lte(scoutsListInvitations.expiresAt, now)
      )
    )
    .returning();

  if (expiredRows.length > 0) {
    await recordRelationshipHistoryTx(
      db,
      expiredRows
        .filter((r) => Boolean(r.recipientId))
        .map((r) => ({
          userId: r.senderId,
          otherUserId: r.recipientId!,
          invitationId: r.id,
          eventType: 'INVITATION_EXPIRED',
          reason: 'Cron expiry sweep at 30-day deadline',
        }))
    );
  }

  // 2. Idempotent 72h pre-expiry reminder sweep
  const dueReminders = await db
    .update(scoutsListInvitations)
    .set({ expiryReminderSentAt: now })
    .where(
      and(
        eq(scoutsListInvitations.status, 'PENDING'),
        sql`${scoutsListInvitations.expiresAt} > ${now}`,
        lte(scoutsListInvitations.expiresAt, reminderCutoff),
        sql`${scoutsListInvitations.expiryReminderSentAt} IS NULL`
      )
    )
    .returning();

  let remindersSentCount = 0;
  if (dueReminders.length > 0) {
    const involvedIds = Array.from(
      new Set(
        dueReminders.flatMap((r) => (r.recipientId ? [r.senderId, r.recipientId] : [r.senderId]))
      )
    );
    const scouts =
      involvedIds.length > 0
        ? await db.select().from(scoutProfiles).where(inArray(scoutProfiles.userId, involvedIds))
        : [];
    const scoutMap = new Map(scouts.map((s) => [s.userId, s]));

    for (const inv of dueReminders) {
      const senderHandle = scoutMap.get(inv.senderId)?.username || 'scout';
      const recipientHandle = inv.recipientId
        ? scoutMap.get(inv.recipientId)?.username || 'scout'
        : 'shareable link recipient';

      await emitModule11Notification(db, {
        userId: inv.senderId,
        categoryCode: 'SCOUT_INVITATIONS_SENT_UPDATES',
        title: 'Scouts List invitation expiring within 72 hours',
        body: `Your Scouts List invitation to @${recipientHandle} expires soon.`,
        actionUrl: '/network/scouts',
      });

      if (inv.recipientId) {
        await emitModule11Notification(db, {
          userId: inv.recipientId,
          categoryCode: 'SCOUT_INVITATIONS_RECEIVED',
          actorScoutId: inv.senderId,
          title: 'Scouts List invitation expires in 72 hours',
          body: `Your invitation from @${senderHandle} expires soon. Respond before it expires.`,
          actionUrl: '/network/scouts',
        });
      }
      remindersSentCount += 1;
    }
  }

  // 3. Process due 3-attempt delivery retries (Attempt 1 immediate -> +30m -> +6h -> FAILED)
  const dueRetries = await db
    .select()
    .from(invitationDeliveryAttempts)
    .where(
      and(
        eq(invitationDeliveryAttempts.status, 'RETRY_SCHEDULED'),
        lte(invitationDeliveryAttempts.nextRetryAt, now)
      )
    )
    .limit(50);

  let retriesProcessedCount = 0;
  let retriesDeliveredCount = 0;
  let retriesFailedCount = 0;

  for (const attempt of dueRetries) {
    retriesProcessedCount += 1;
    const [invRow] = await db
      .select()
      .from(scoutsListInvitations)
      .where(eq(scoutsListInvitations.id, attempt.invitationId))
      .limit(1);

    if (!invRow || invRow.status !== 'PENDING' || invRow.expiresAt.getTime() <= now.getTime()) {
      await db
        .update(invitationDeliveryAttempts)
        .set({ status: 'FAILED', providerResponse: 'INVITATION_INACTIVE', nextRetryAt: null })
        .where(eq(invitationDeliveryAttempts.id, attempt.id));
      retriesFailedCount += 1;
      continue;
    }

    const nextAttempt = attempt.attemptNumber + 1;
    // Mark current retry delivered if recipient user is operational
    let delivered = Boolean(invRow.recipientId);
    if (invRow.recipientId) {
      const [recUser] = await db
        .select({ accountStatus: users.accountStatus })
        .from(users)
        .where(eq(users.id, invRow.recipientId))
        .limit(1);
      delivered = Boolean(
        recUser && (recUser.accountStatus === 'ACTIVE' || recUser.accountStatus === 'RESTRICTED')
      );
    }

    if (delivered) {
      await db
        .update(invitationDeliveryAttempts)
        .set({
          attemptNumber: nextAttempt,
          status: 'DELIVERED',
          providerResponse: 'RETRY_DELIVERED',
          nextRetryAt: null,
        })
        .where(eq(invitationDeliveryAttempts.id, attempt.id));
      retriesDeliveredCount += 1;
    } else if (nextAttempt >= 3) {
      await db
        .update(invitationDeliveryAttempts)
        .set({
          attemptNumber: nextAttempt,
          status: 'FAILED',
          providerResponse: 'MAX_RETRY_ATTEMPTS_EXHAUSTED',
          nextRetryAt: null,
        })
        .where(eq(invitationDeliveryAttempts.id, attempt.id));
      retriesFailedCount += 1;
    } else {
      await db
        .update(invitationDeliveryAttempts)
        .set({
          attemptNumber: nextAttempt,
          status: 'RETRY_SCHEDULED',
          providerResponse: 'RECIPIENT_UNAVAILABLE_RETRY',
          nextRetryAt: getNextDeliveryRetryAt(nextAttempt, now),
        })
        .where(eq(invitationDeliveryAttempts.id, attempt.id));
    }
  }

  await sweepExpiredAttributionsAndCheckouts(db).catch(() => undefined);

  return {
    expiredCount: expiredRows.length,
    remindersSentCount,
    retriesProcessedCount,
    retriesDeliveredCount,
    retriesFailedCount,
  };
}

// NS-PRD12-010 & NS-PRD12-016 (B3, B7): Cron sweeper for 30d product referral expiry, 72h pre-expiry reminders & 3-attempt delivery retries
export async function runProductReferralsCronSweep(): Promise<{
  expiredCount: number;
  remindersSentCount: number;
  retriesProcessedCount: number;
  retriesDeliveredCount: number;
  retriesFailedCount: number;
}> {
  const db = requireDb();
  await ensureTablesReady(db);

  const now = new Date();
  const reminderCutoff = new Date(
    now.getTime() + PRODUCT_REFERRAL_REMINDER_HOURS_BEFORE_EXPIRY * 60 * 60 * 1000
  );

  // 1. Atomic expiry sweep (respecting abandoned-checkout protection window when active)
  const dueExpiryRows = await db
    .select()
    .from(productReferralEvents)
    .where(
      and(
        eq(productReferralEvents.lifecycleStatus, 'ACTIVE'),
        lte(productReferralEvents.expiresAt, now)
      )
    );

  const expiredRows: typeof dueExpiryRows = [];
  for (const row of dueExpiryRows) {
    if (row.protectionExpiresAt && row.protectionExpiresAt.getTime() > now.getTime()) {
      continue;
    }
    const [updated] = await db
      .update(productReferralEvents)
      .set({
        lifecycleStatus: 'EXPIRED',
        status: row.status === 'converted' ? 'converted' : 'expired',
      })
      .where(
        and(
          eq(productReferralEvents.id, row.id),
          eq(productReferralEvents.lifecycleStatus, 'ACTIVE')
        )
      )
      .returning();
    if (updated) {
      expiredRows.push(updated);
      await db.insert(referralStatusHistory).values({
        referralEventId: updated.id,
        dimension: 'LIFECYCLE',
        previousStatus: 'ACTIVE',
        newStatus: 'EXPIRED',
        reason: 'Automated 30-day product referral expiry sweep',
      });
    }
  }

  // 2. Idempotent 72h pre-expiry reminder sweep (respecting per-Scout mutes & notification prefs)
  const dueReminders = await db
    .update(productReferralEvents)
    .set({ expiryReminderSentAt: now })
    .where(
      and(
        eq(productReferralEvents.lifecycleStatus, 'ACTIVE'),
        sql`${productReferralEvents.expiresAt} > ${now}`,
        lte(productReferralEvents.expiresAt, reminderCutoff),
        sql`${productReferralEvents.expiryReminderSentAt} IS NULL`
      )
    )
    .returning();

  let remindersSentCount = 0;
  if (dueReminders.length > 0) {
    const listingIds = Array.from(new Set(dueReminders.map((r) => r.productListingId)));
    const listings =
      listingIds.length > 0
        ? await db.select().from(productListings).where(inArray(productListings.id, listingIds))
        : [];
    const listingTitleMap = new Map(listings.map((l) => [l.id, l.title]));

    for (const ref of dueReminders) {
      const title = listingTitleMap.get(ref.productListingId) || 'a product';
      await emitModule11Notification(db, {
        userId: ref.senderScoutId,
        categoryCode: 'SCOUT_REFERRAL_ACTIVITY',
        title: 'Product referral expires within 72 hours',
        body: `Your shared referral for "${title}" expires soon.`,
        actionUrl: '/referrals/sent',
      });
      if (ref.recipientScoutId) {
        await emitModule11Notification(db, {
          userId: ref.recipientScoutId,
          categoryCode: 'SCOUT_REFERRAL_ACTIVITY',
          actorScoutId: ref.senderScoutId,
          title: 'Shared product referral expires in 72 hours',
          body: `A product shared with you ("${title}") expires soon.`,
          actionUrl: `/products/${ref.productListingId}?ref=${ref.id}`,
        });
      }
      remindersSentCount += 1;
    }
  }

  // 3. Process due 3-attempt delivery retries (immediate -> +30m -> +6h -> FAILED)
  const retryCfg = getProductReferralDeliveryRetryConfig();
  const dueRetries = await db
    .select()
    .from(referralDeliveries)
    .where(
      and(
        eq(referralDeliveries.status, 'RETRY_SCHEDULED'),
        lte(referralDeliveries.nextRetryAt, now)
      )
    )
    .limit(50);

  let retriesProcessedCount = 0;
  let retriesDeliveredCount = 0;
  let retriesFailedCount = 0;

  for (const attempt of dueRetries) {
    retriesProcessedCount += 1;
    const [refRow] = await db
      .select()
      .from(productReferralEvents)
      .where(eq(productReferralEvents.id, attempt.referralEventId))
      .limit(1);

    if (!refRow || refRow.lifecycleStatus !== 'ACTIVE' || refRow.expiresAt.getTime() <= now.getTime()) {
      await db
        .update(referralDeliveries)
        .set({
          status: 'CANCELLED',
          failureReason: 'REFERRAL_INACTIVE',
          nextRetryAt: null,
          updatedAt: now,
        })
        .where(eq(referralDeliveries.id, attempt.id));
      retriesFailedCount += 1;
      continue;
    }

    const nextAttempt = attempt.attemptNumber + 1;
    let delivered = Boolean(attempt.recipientUserId);
    if (attempt.recipientUserId) {
      const [recUser] = await db
        .select({ accountStatus: users.accountStatus })
        .from(users)
        .where(eq(users.id, attempt.recipientUserId))
        .limit(1);
      delivered = Boolean(
        recUser && (recUser.accountStatus === 'ACTIVE' || recUser.accountStatus === 'RESTRICTED')
      );
    }

    if (delivered) {
      await db
        .update(referralDeliveries)
        .set({
          attemptNumber: nextAttempt,
          status: 'DELIVERED',
          failureReason: null,
          nextRetryAt: null,
          deliveredAt: now,
          updatedAt: now,
        })
        .where(eq(referralDeliveries.id, attempt.id));
      await db
        .update(productReferralEvents)
        .set({ deliveryStatus: 'DELIVERED', deliveredAt: refRow.deliveredAt ?? now })
        .where(eq(productReferralEvents.id, refRow.id));
      retriesDeliveredCount += 1;
    } else if (nextAttempt >= retryCfg.maxAttempts) {
      await db
        .update(referralDeliveries)
        .set({
          attemptNumber: nextAttempt,
          status: 'FAILED',
          failureClassification: 'PERMANENT',
          failureReason: 'MAX_RETRY_ATTEMPTS_EXHAUSTED',
          nextRetryAt: null,
          updatedAt: now,
        })
        .where(eq(referralDeliveries.id, attempt.id));
      await db
        .update(productReferralEvents)
        .set({ deliveryStatus: 'FAILED' })
        .where(eq(productReferralEvents.id, refRow.id));
      retriesFailedCount += 1;
    } else {
      await db
        .update(referralDeliveries)
        .set({
          attemptNumber: nextAttempt,
          status: 'RETRY_SCHEDULED',
          failureClassification: 'TRANSIENT',
          failureReason: 'RECIPIENT_UNAVAILABLE_RETRY',
          nextRetryAt: getNextReferralDeliveryRetryAt(nextAttempt, now),
          updatedAt: now,
        })
        .where(eq(referralDeliveries.id, attempt.id));
    }
  }

  return {
    expiredCount: expiredRows.length,
    remindersSentCount,
    retriesProcessedCount,
    retriesDeliveredCount,
    retriesFailedCount,
  };
}

