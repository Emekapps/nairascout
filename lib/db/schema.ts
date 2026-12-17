import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  bigint,
  boolean,
  timestamp,
  jsonb,
  primaryKey,
  uniqueIndex,
  check,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import type { CategorySpecSchema } from '@/lib/listing-governance';

// ============================================================================
// 1. ENUMS (Decoupled State Dimensions — Section 9 Non-Destructive Upgrade)
// ============================================================================

export const accountStatusEnum = pgEnum('account_status', [
  'PENDING_ACTIVATION',
  'PENDING_VERIFICATION',
  'ACTIVE',
  'RESTRICTED',
  'SUSPENDED',
  'CLOSURE_PENDING',
  'CLOSED',
]);

export const sellerTypeEnum = pgEnum('seller_type', ['INDIVIDUAL', 'BUSINESS']);

export const sellerStatusEnum = pgEnum('seller_status', [
  'NOT_ACTIVATED',
  'ACTIVATION_PENDING',
  'ONBOARDING',
  'ACTIVE',
  'RESTRICTED',
  'SUSPENDED',
  'CLOSURE_PENDING',
  'CLOSED',
]);

export const verificationCategoryEnum = pgEnum('verification_category', [
  'CONTACT',
  'IDENTITY',
  'BUSINESS',
  'SELLER',
  'PAYOUT_BANK',
]);

export const verificationStatusEnum = pgEnum('verification_status', [
  'NOT_STARTED',
  'NOT_SUBMITTED',
  'SUBMITTED',
  'PENDING',
  'UNDER_REVIEW',
  'ACTION_REQUIRED',
  'VERIFIED',
  'APPROVED',
  'REJECTED',
  'EXPIRED',
  'REVOKED',
  'SUSPENDED',
]);

export const subscriptionPlanEnum = pgEnum('subscription_plan', [
  'STARTER',
  'TRACTION',
  'GROWTH',
  'SPRAWL',
]);

export const subscriptionStatusEnum = pgEnum('subscription_status', [
  'NOT_SUBSCRIBED',
  'PAYMENT_PENDING',
  'ACTIVE',
  'PAST_DUE',
  'GRACE_PERIOD',
  'SUSPENDED',
  'CANCELLATION_SCHEDULED',
  'EXPIRED',
  'CANCELLED',
]);

export const invitationPolicyEnum = pgEnum('invitation_policy', [
  'EVERYONE',
  'CONTACTS_ONLY',
  'NOBODY',
]);

export const invitationStatusEnum = pgEnum('invitation_status', [
  'PENDING',
  'ACCEPTED',
  'REJECTED',
  'WITHDRAWN',
  'EXPIRED',
  'CANCELLED',
]);

export const teamRoleEnum = pgEnum('team_role', [
  'BUSINESS_OWNER',
  'BUSINESS_ADMIN',
  'PRODUCT_MANAGER',
  'ORDER_MANAGER',
  'FINANCE_MANAGER',
  'ANALYST_VIEWER',
  'TEAM_MEMBER',
]);

export const teamMemberStatusEnum = pgEnum('team_member_status', [
  'INVITED',
  'ACTIVE',
  'REVOKED',
]);

export const adminRoleEnum = pgEnum('admin_role', [
  'SUPER_ADMIN',
  'PLATFORM_ADMIN',
  'VERIFICATION_OFFICER',
  'TRUST_AND_SAFETY',
  'APPEALS_OFFICER',
  'FINANCE_OFFICER',
  'SUPPORT_OFFICER',
  'OPERATIONS_MANAGER',
  'ANALYST_VIEWER',
  'FINANCE_OPS',
  'SUPPORT_AGENT',
]);

export const abuseReportStatusEnum = pgEnum('abuse_report_status', [
  'OPEN',
  'UNDER_REVIEW',
  'RESOLVED',
  'DISMISSED',
]);

// ============================================================================
// 2. PRIMARY IDENTITY, SCOUT PROFILE & PERMANENT REFERRAL ANCESTRY
// ============================================================================

export const users = pgTable('users', {
  id: uuid('id').primaryKey(),
  email: text('email').notNull().unique(),
  phone: text('phone').unique(),
  accountStatus: accountStatusEnum('account_status').default('ACTIVE').notNull(),
  restrictionReason: text('restriction_reason'),
  closedAt: timestamp('closed_at', { withTimezone: true }),
  termsAcceptedAt: timestamp('terms_accepted_at', { withTimezone: true }),
  privacyAcknowledgedAt: timestamp('privacy_acknowledged_at', { withTimezone: true }),
  emailVerifiedAt: timestamp('email_verified_at', { withTimezone: true }),
  lastReauthenticatedAt: timestamp('last_reauthenticated_at', { withTimezone: true }),
  withdrawalCooldownUntil: timestamp('withdrawal_cooldown_until', { withTimezone: true }),
  mfaEnabled: boolean('mfa_enabled').default(false).notNull(),
  sellerRegistrationDraft: jsonb('seller_registration_draft').$type<Record<string, unknown> | null>(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-SCT-010 & NS-SCT-015: Scout profile with optional LGA & Private-by-Default visibility
export const scoutProfiles = pgTable('scout_profiles', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'restrict' }),
  username: text('username').notNull().unique(),
  displayName: text('display_name').notNull(),
  avatarUrl: text('avatar_url'),
  bio: text('bio'),
  locationState: text('location_state'),
  locationLga: text('location_lga'),
  preferredCategories: jsonb('preferred_categories').$type<string[]>().default([]).notNull(),
  invitationPolicy: invitationPolicyEnum('invitation_policy').default('EVERYONE').notNull(),
  muteReferrals: boolean('mute_referrals').default(false).notNull(),
  profileVisibility: text('profile_visibility').default('PRIVATE').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const referralAncestry = pgTable(
  'referral_ancestry',
  {
    scoutUserId: uuid('scout_user_id')
      .primaryKey()
      .references(() => users.id, { onDelete: 'restrict' }),
    directReferrerId: uuid('direct_referrer_id').references(() => users.id, {
      onDelete: 'restrict',
    }),
    attributionSource: text('attribution_source').notNull(),
    referralEventId: uuid('referral_event_id'),
    lockedAt: timestamp('locked_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    check('no_self_referral', sql`${table.scoutUserId} <> ${table.directReferrerId}`),
  ]
);

// ============================================================================
// 3. SELLER PROFILES, BUSINESS TEAM MEMBERS & VERIFICATION RECORDS
// ============================================================================

export const sellerProfiles = pgTable('seller_profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  ownerUserId: uuid('owner_user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  sellerType: sellerTypeEnum('seller_type').notNull(),
  sellerClassification: text('seller_classification').default('INDIVIDUAL').notNull(),
  legalFirstName: text('legal_first_name'),
  legalLastName: text('legal_last_name'),
  country: text('country').default('Nigeria').notNull(),
  sellerState: text('seller_state'),
  authorisedRepName: text('authorised_rep_name'),
  authorisedRepContact: text('authorised_rep_contact'),
  sellerName: text('seller_name').notNull(),
  logoUrl: text('logo_url'),
  description: text('description'),
  businessCategory: text('business_category'),
  businessRegNumber: text('business_reg_number'),
  businessAddress: text('business_address'),
  businessContactEmail: text('business_contact_email'),
  businessContactPhone: text('business_contact_phone'),
  sellerStatus: sellerStatusEnum('seller_status').default('ACTIVATION_PENDING').notNull(),
  isStorePaused: boolean('is_store_paused').default(false).notNull(),
  storePausedAt: timestamp('store_paused_at', { withTimezone: true }),
  storePauseReason: text('store_pause_reason'),
  storeReopenAt: timestamp('store_reopen_at', { withTimezone: true }),
  sellerLga: text('seller_lga'),
  subscriptionPlan: subscriptionPlanEnum('subscription_plan').default('STARTER').notNull(),
  subscriptionStatus: subscriptionStatusEnum('subscription_status').default('ACTIVE').notNull(),
  subscriptionStartedAt: timestamp('subscription_started_at', { withTimezone: true }),
  subscriptionExpiresAt: timestamp('subscription_expires_at', { withTimezone: true }),
  gracePeriodEndsAt: timestamp('grace_period_ends_at', { withTimezone: true }),
  cancelAtPeriodEnd: boolean('cancel_at_period_end').default(false).notNull(),
  scheduledDowngradePlan: subscriptionPlanEnum('scheduled_downgrade_plan'),
  scheduledDowngradeRetainedIds: jsonb('scheduled_downgrade_retained_ids')
    .$type<string[]>()
    .default([])
    .notNull(),
  registrationDraft: jsonb('registration_draft').$type<Record<string, unknown> | null>(),
  termsAcceptedAt: timestamp('terms_accepted_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export interface SellerTeamPermissions {
  canManageListings: boolean;
  canManageOrders: boolean;
  canViewAnalytics: boolean;
  canViewFinancials?: boolean;
  canManageBilling: boolean;
  canManageTeam: boolean;
}

export const sellerTeamMembers = pgTable(
  'seller_team_members',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    sellerProfileId: uuid('seller_profile_id')
      .notNull()
      .references(() => sellerProfiles.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    role: teamRoleEnum('role').notNull(),
    permissions: jsonb('permissions').$type<SellerTeamPermissions>().notNull(),
    status: teamMemberStatusEnum('status').default('ACTIVE').notNull(),
    invitedBy: uuid('invited_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
  },
  (table) => [
    uniqueIndex('unique_active_team_member')
      .on(table.sellerProfileId, table.userId)
      .where(sql`${table.status} = 'ACTIVE'`),
  ]
);

export const verificationRecords = pgTable('verification_records', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  sellerProfileId: uuid('seller_profile_id').references(() => sellerProfiles.id, {
    onDelete: 'restrict',
  }),
  category: verificationCategoryEnum('category').notNull(),
  classification: text('classification'),
  documentType: text('document_type'),
  status: verificationStatusEnum('status').default('NOT_STARTED').notNull(),
  rejectionCategory: text('rejection_category'), // 'CORRECTABLE' | 'PROHIBITED_INELIGIBLE'
  resubmissionCount: integer('resubmission_count').default(0).notNull(),
  automatedStatus: text('automated_status'),
  slaDueAt: timestamp('sla_due_at', { withTimezone: true }),
  escalatedAt: timestamp('escalated_at', { withTimezone: true }),
  evidencePaths: jsonb('evidence_paths').$type<string[]>().default([]).notNull(),
  reviewerNotes: text('reviewer_notes'),
  reviewedBy: uuid('reviewed_by').references(() => users.id, { onDelete: 'set null' }),
  submittedAt: timestamp('submitted_at', { withTimezone: true }),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// ============================================================================
// 4. SCOUTS LIST CONTACTS, INVITATIONS, BLOCKS & ABUSE REPORTS
// ============================================================================

// NS-E1..E15 & NS-PRD11-001..024: Scouts List Invitations, Reciprocal Contacts, Blocks, Mutes, History & Abuse Reports
export const scoutsListInvitations = pgTable(
  'scouts_list_invitations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    senderId: uuid('sender_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    recipientId: uuid('recipient_id').references(() => users.id, { onDelete: 'cascade' }),
    status: invitationStatusEnum('status').default('PENDING').notNull(),
    invitationChannel: text('invitation_channel').default('IN_APP').notNull(),
    invitationToken: text('invitation_token').unique(),
    personalMessage: text('personal_message'),
    cancellationReason: text('cancellation_reason'),
    expiryReminderSentAt: timestamp('expiry_reminder_sent_at', { withTimezone: true }),
    interestCategories: jsonb('interest_categories').$type<string[]>().default([]).notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    respondedAt: timestamp('responded_at', { withTimezone: true }),
  },
  (table) => [
    check(
      'no_self_invite',
      sql`${table.recipientId} IS NULL OR ${table.senderId} <> ${table.recipientId}`
    ),
  ]
);

export const scoutsListContacts = pgTable(
  'scouts_list_contacts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    ownerUserId: uuid('owner_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    contactUserId: uuid('contact_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    sourceInvitationId: uuid('source_invitation_id').references(
      () => scoutsListInvitations.id,
      { onDelete: 'set null' }
    ),
    interestCategories: jsonb('interest_categories').$type<string[]>().default([]).notNull(),
    status: text('status').default('ACTIVE').notNull(), // 'ACTIVE' | 'REMOVED' | 'BLOCKED' | 'CLOSED'
    removedBy: uuid('removed_by').references(() => users.id, { onDelete: 'set null' }),
    removedAt: timestamp('removed_at', { withTimezone: true }),
    terminationReason: text('termination_reason'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('unique_scout_contact_pair').on(table.ownerUserId, table.contactUserId),
  ]
);

export const userBlocks = pgTable(
  'user_blocks',
  {
    blockerId: uuid('blocker_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    blockedId: uuid('blocked_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    status: text('status').default('ACTIVE').notNull(), // 'ACTIVE' | 'UNBLOCKED'
    unblockedAt: timestamp('unblocked_at', { withTimezone: true }),
    adminAction: boolean('admin_action').default(false).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.blockerId, table.blockedId] })]
);

export const mutedScouts = pgTable(
  'muted_scouts',
  {
    muterId: uuid('muter_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    mutedUserId: uuid('muted_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    status: text('status').default('ACTIVE').notNull(), // 'ACTIVE' | 'UNMUTED'
    mutedAt: timestamp('muted_at', { withTimezone: true }).defaultNow().notNull(),
    unmutedAt: timestamp('unmuted_at', { withTimezone: true }),
  },
  (table) => [primaryKey({ columns: [table.muterId, table.mutedUserId] })]
);

export const relationshipHistory = pgTable('relationship_history', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  otherUserId: uuid('other_user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  relationshipId: uuid('relationship_id').references(() => scoutsListContacts.id, {
    onDelete: 'set null',
  }),
  invitationId: uuid('invitation_id').references(() => scoutsListInvitations.id, {
    onDelete: 'set null',
  }),
  eventType: text('event_type').notNull(),
  actorId: uuid('actor_id').references(() => users.id, { onDelete: 'set null' }),
  reason: text('reason'),
  metadata: jsonb('metadata').$type<Record<string, unknown>>().default({}).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const invitationDeliveryAttempts = pgTable('invitation_delivery_attempts', {
  id: uuid('id').defaultRandom().primaryKey(),
  invitationId: uuid('invitation_id')
    .notNull()
    .references(() => scoutsListInvitations.id, { onDelete: 'cascade' }),
  channel: text('channel').notNull(), // 'IN_APP' | 'EMAIL' | 'LINK'
  attemptNumber: integer('attempt_number').default(1).notNull(),
  status: text('status').default('DELIVERED').notNull(), // 'PENDING' | 'RETRY_SCHEDULED' | 'DELIVERED' | 'FAILED'
  providerResponse: text('provider_response'),
  nextRetryAt: timestamp('next_retry_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const dismissedSuggestedScouts = pgTable(
  'dismissed_suggested_scouts',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    suggestedUserId: uuid('suggested_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.suggestedUserId] })]
);

export const abuseReports = pgTable('abuse_reports', {
  id: uuid('id').defaultRandom().primaryKey(),
  reporterId: uuid('reporter_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  reportedUserId: uuid('reported_user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  referralEventId: uuid('referral_event_id'),
  invitationId: uuid('invitation_id').references(() => scoutsListInvitations.id, {
    onDelete: 'set null',
  }),
  category: text('category').default('Other policy violation').notNull(),
  reason: text('reason').notNull(),
  description: text('description').notNull(),
  riskLevel: text('risk_level').default('LOW').notNull(),
  evidencePaths: jsonb('evidence_paths').$type<string[]>().default([]).notNull(),
  adminNotes: text('admin_notes'),
  status: abuseReportStatusEnum('status').default('OPEN').notNull(),
  resolvedBy: uuid('resolved_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  resolvedAt: timestamp('resolved_at', { withTimezone: true }),
});

// ============================================================================
// 5. PLATFORM ADMIN ROLES, AUDIT LOGS & MODULE 3 GOVERNANCE TABLES
// ============================================================================

export const platformAdminRoles = pgTable('platform_admin_roles', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  adminRole: adminRoleEnum('admin_role').notNull(),
  assignedBy: uuid('assigned_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  actorId: uuid('actor_id').references(() => users.id, { onDelete: 'restrict' }),
  affectedUserId: uuid('affected_user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: uuid('entity_id'),
  previousValue: jsonb('previous_value'),
  newValue: jsonb('new_value'),
  reason: text('reason'),
  ipAddress: text('ip_address'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const capabilityRestrictions = pgTable(
  'capability_restrictions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    scope: text('scope').notNull(), // 'ACCOUNT' | 'ROLE' | 'CAPABILITY' | 'RESOURCE'
    capabilityCode: text('capability_code').notNull(), // 'CREATE_REFERRAL' | 'PUBLISH_LISTING' | 'REQUEST_WITHDRAWAL' | 'INITIATE_PURCHASE' | 'MANAGE_TEAM'
    resourceId: uuid('resource_id'),
    reason: text('reason').notNull(),
    status: text('status').default('ACTIVE').notNull(), // 'ACTIVE' | 'LIFTED'
    imposedBy: uuid('imposed_by')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    liftedAt: timestamp('lifted_at', { withTimezone: true }),
    liftedBy: uuid('lifted_by').references(() => users.id, { onDelete: 'restrict' }),
  },
  (table) => [
    check(
      'capability_restriction_scope_check',
      sql`${table.scope} IN ('ACCOUNT', 'ROLE', 'CAPABILITY', 'RESOURCE')`
    ),
    check('capability_restriction_status_check', sql`${table.status} IN ('ACTIVE', 'LIFTED')`),
  ]
);

export const makerCheckerRequests = pgTable(
  'maker_checker_requests',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    actionType: text('action_type').notNull(),
    targetUserId: uuid('target_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    targetEntityId: uuid('target_entity_id'),
    payload: jsonb('payload').$type<Record<string, unknown>>().default({}).notNull(),
    reason: text('reason').notNull(),
    status: text('status').default('PENDING').notNull(), // 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXECUTED'
    makerId: uuid('maker_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    checkerId: uuid('checker_id').references(() => users.id, { onDelete: 'restrict' }),
    checkerNotes: text('checker_notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    decidedAt: timestamp('decided_at', { withTimezone: true }),
  },
  (table) => [
    check(
      'maker_checker_distinct_officers',
      sql`${table.checkerId} IS NULL OR ${table.makerId} <> ${table.checkerId}`
    ),
  ]
);

export const governanceAppeals = pgTable(
  'governance_appeals',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    appellantUserId: uuid('appellant_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    targetType: text('target_type').notNull(), // 'VERIFICATION' | 'RESTRICTION' | 'SUSPENSION' | 'DISPUTE'
    targetRecordId: uuid('target_record_id').notNull(),
    originalReviewerId: uuid('original_reviewer_id').references(() => users.id, {
      onDelete: 'restrict',
    }),
    appealReason: text('appeal_reason').notNull(),
    evidencePaths: jsonb('evidence_paths').$type<string[]>().default([]).notNull(),
    status: text('status').default('OPEN').notNull(), // 'OPEN' | 'UNDER_REVIEW' | 'UPHELD' | 'OVERTURNED'
    appealsOfficerId: uuid('appeals_officer_id').references(() => users.id, {
      onDelete: 'restrict',
    }),
    decisionNotes: text('decision_notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    resolvedAt: timestamp('resolved_at', { withTimezone: true }),
  },
  (table) => [
    check(
      'independent_appeals_reviewer',
      sql`${table.appealsOfficerId} IS NULL OR ${table.originalReviewerId} IS NULL OR ${table.appealsOfficerId} <> ${table.originalReviewerId}`
    ),
  ]
);

// ============================================================================
// 6. REFERENCE LOOKUP TABLES (NIGERIAN STATES & ADMIN-MANAGED CATEGORIES)
// ============================================================================

export const nigerianStates = pgTable('nigerian_states', {
  code: text('code').primaryKey(),
  name: text('name').notNull().unique(),
  geoZone: text('geo_zone').notNull(),
});

export const nigerianLgas = pgTable(
  'nigerian_lgas',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    stateCode: text('state_code')
      .notNull()
      .references(() => nigerianStates.code, { onDelete: 'cascade' }),
    stateName: text('state_name').notNull(),
    lgaName: text('lga_name').notNull(),
  },
  (table) => [
    uniqueIndex('nigerian_lgas_unique_per_state').on(table.stateCode, table.lgaName),
  ]
);

export const listingCategories = pgTable('listing_categories', {
  id: uuid('id').defaultRandom().primaryKey(),
  parentId: uuid('parent_id'),
  name: text('name').notNull().unique(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  specSchema: jsonb('spec_schema')
    .$type<CategorySpecSchema>()
    .default({ fields: [], requiredDisclosures: [] })
    .notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
  createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// ============================================================================
// 7. PLATFORM POLICIES & HELP CENTRE KNOWLEDGE BASE (NS-FND-003, NS-FND-004)
// ============================================================================

// NS-FND-003: Versioned Platform Policies & Programme Rules
export const platformPolicies = pgTable('platform_policies', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  summary: text('summary').notNull(),
  contentMarkdown: text('content_markdown').notNull(),
  version: text('version').notNull().default('1.0.0'),
  effectiveDate: timestamp('effective_date', { withTimezone: true }).defaultNow().notNull(),
  isPublished: boolean('is_published').default(true).notNull(),
  updatedBy: uuid('updated_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-FND-004: Searchable Help Centre & Knowledge Base Articles
export const helpArticles = pgTable('help_articles', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: text('slug').notNull().unique(),
  category: text('category').notNull(),
  title: text('title').notNull(),
  summary: text('summary').notNull(),
  bodyMarkdown: text('body_markdown').notNull(),
  audienceRole: text('audience_role').notNull().default('ALL'),
  sortOrder: integer('sort_order').notNull().default(0),
  isPublished: boolean('is_published').default(true).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// ============================================================================
// 8. ACCOUNT RECOVERY & NDPA DATA RETENTION SCHEDULE (NS-AUT-007, NS-AUT-008)
// ============================================================================

// NS-AUT-007: Support-assisted email-loss recovery requests with dual-officer approval
export const accountRecoveryRequests = pgTable(
  'account_recovery_requests',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    targetUserId: uuid('target_user_id').references(() => users.id, { onDelete: 'set null' }),
    claimedEmail: text('claimed_email').notNull(),
    claimedUsername: text('claimed_username'),
    contactEmailForUpdates: text('contact_email_for_updates').notNull(),
    reason: text('reason').notNull(),
    evidencePaths: jsonb('evidence_paths').$type<string[]>().default([]).notNull(),
    status: text('status').default('SUBMITTED').notNull(), // 'SUBMITTED' | 'UNDER_REVIEW' | 'RECOMMENDED_APPROVAL' | 'APPROVED' | 'REJECTED'
    reviewedBy: uuid('reviewed_by').references(() => users.id, { onDelete: 'set null' }),
    reviewerNotes: text('reviewer_notes'),
    reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
    approvedBy: uuid('approved_by').references(() => users.id, { onDelete: 'set null' }),
    approvalNotes: text('approval_notes'),
    approvedAt: timestamp('approved_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    check(
      'account_recovery_distinct_officers',
      sql`${table.approvedBy} IS NULL OR ${table.reviewedBy} IS NULL OR ${table.approvedBy} <> ${table.reviewedBy}`
    ),
  ]
);

// NS-AUT-008: NDPA Data Retention Schedule
export const dataRetentionSchedule = pgTable('data_retention_schedule', {
  id: uuid('id').defaultRandom().primaryKey(),
  tableName: text('table_name').notNull().unique(),
  retentionDays: integer('retention_days').notNull(),
  legalBasis: text('legal_basis').notNull(),
  purgeAction: text('purge_action').notNull(), // 'ARCHIVE' | 'ANONYMIZE' | 'DELETE' | 'RETAIN_PERMANENT'
  lastRunAt: timestamp('last_run_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// ============================================================================
// 9. MODULE 5: NOTIFICATION PREFERENCES & AUTHORITATIVE WITHDRAWALS (NS-SCT-075, NS-SCT-076)
// ============================================================================

// NS-SCT-076: 8-group notification preferences with essential alert locking
export const notificationPreferences = pgTable(
  'notification_preferences',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    categoryCode: text('category_code').notNull(),
    inAppEnabled: boolean('in_app_enabled').default(true).notNull(),
    emailEnabled: boolean('email_enabled').default(true).notNull(),
    isEssential: boolean('is_essential').default(false).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('notification_preferences_user_category_unique').on(
      table.userId,
      table.categoryCode
    ),
  ]
);

// NS-SCT-075: Authoritative withdrawal requests (verified server-side against ledger balance)
export const withdrawalRequests = pgTable('withdrawal_requests', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  amountKobo: bigint('amount_kobo', { mode: 'number' }).notNull(),
  bankSummary: text('bank_summary').notNull(),
  scheduledPayoutDate: text('scheduled_payout_date').notNull(),
  status: text('status').default('PENDING').notNull(), // 'PENDING' | 'PROCESSING' | 'PAID' | 'FAILED' | 'CANCELLED'
  failureReason: text('failure_reason'),
  requestedAt: timestamp('requested_at', { withTimezone: true }).defaultNow().notNull(),
  processedAt: timestamp('processed_at', { withTimezone: true }),
});



