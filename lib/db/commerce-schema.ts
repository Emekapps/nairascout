import {
  pgTable,
  uuid,
  text,
  integer,
  bigint,
  boolean,
  timestamp,
  jsonb,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import type { CommissionBreakdown } from '@/lib/commission-engine';
import type { ListingVideoLink } from '@/lib/media/video-links';
import type {
  DeliveryCoverageConfig,
  ListingTermsSnapshot,
  StructuredSpecEntry,
} from '@/lib/listing-governance';
import type { DeliveryAddressSnapshot } from '@/lib/buyer-commerce';
import { users, sellerProfiles, subscriptionPlanEnum } from './schema';
import { ensureAttributionAndCommissionTables } from './attribution-commission-schema';

// NS-PRD8-001: Canonical Seller Product Catalogue entity decoupled from time-bounded listing instances
export const products = pgTable('products', {
  id: text('id').primaryKey(),
  sellerProfileId: uuid('seller_profile_id')
    .notNull()
    .references(() => sellerProfiles.id, { onDelete: 'restrict' }),
  ownerUserId: uuid('owner_user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  title: text('title').notNull(),
  shortDescription: text('short_description'),
  description: text('description').notNull(),
  category: text('category').notNull(),
  subcategory: text('subcategory'),
  brand: text('brand'),
  modelNumber: text('model_number'),
  condition: text('condition').default('NEW').notNull(),
  structuredSpecs: jsonb('structured_specs').$type<StructuredSpecEntry[]>().default([]).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const productListings = pgTable('product_listings', {
  id: text('id').primaryKey(),
  productId: text('product_id').notNull(),
  title: text('title').notNull(),
  shortDescription: text('short_description'),
  description: text('description').notNull(),
  category: text('category').notNull(),
  subcategory: text('subcategory'),
  brand: text('brand'),
  modelNumber: text('model_number'),
  condition: text('condition').default('NEW').notNull(),
  structuredSpecs: jsonb('structured_specs').$type<StructuredSpecEntry[]>().default([]).notNull(),
  priceKobo: bigint('price_kobo', { mode: 'number' }).notNull(),
  deliveryFeeKobo: bigint('delivery_fee_kobo', { mode: 'number' }).notNull(),
  stock: integer('stock').notNull(),
  lowStockThreshold: integer('low_stock_threshold').default(5).notNull(),
  availabilityStatus: text('availability_status').default('IN_STOCK').notNull(),
  sellerScoutId: uuid('seller_scout_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  sellerProfileId: uuid('seller_profile_id')
    .notNull()
    .references(() => sellerProfiles.id, { onDelete: 'restrict' }),
  sellerName: text('seller_name').notNull(),
  sellerCity: text('seller_city').notNull(),
  sellerLga: text('seller_lga'),
  status: text('status').default('DRAFT').notNull(), // 'DRAFT' | 'PUBLISHED' | 'EXPIRED' | 'WITHDRAWN' | 'SUSPENDED'
  moderationStatus: text('moderation_status').default('APPROVED').notNull(), // 'APPROVED' | 'PENDING_REVIEW' | 'CHANGES_REQUIRED' | 'REJECTED'
  moderationNotes: text('moderation_notes'),
  moderatedBy: uuid('moderated_by'),
  moderatedAt: timestamp('moderated_at', { withTimezone: true }),
  imageSeed: text('image_seed').notNull(),
  imageUrl: text('image_url').notNull(),
  imageUrls: jsonb('image_urls').$type<string[]>().default([]).notNull(),
  videoLinks: jsonb('video_links').$type<ListingVideoLink[]>().default([]).notNull(),
  daysRemaining: integer('days_remaining').default(10).notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  expiryReminderSentAt: timestamp('expiry_reminder_sent_at', { withTimezone: true }),
  expiryNotifiedAt: timestamp('expiry_notified_at', { withTimezone: true }),
  specifications: jsonb('specifications').$type<string[]>().default([]).notNull(),
  deliveryCoverage: jsonb('delivery_coverage')
    .$type<DeliveryCoverageConfig>()
    .default({
      states: ['Nationwide'],
      estimatedDeliveryDays: '2–5 business days',
      pickupAvailable: false,
      pickupArea: null,
    })
    .notNull(),
  returnPolicyTemplate: text('return_policy_template').default('STANDARD_7_DAY').notNull(),
  returnPolicy: text('return_policy').notNull(),
  warrantyTemplate: text('warranty_template').default('SELLER_WARRANTY').notNull(),
  warrantyDuration: text('warranty_duration'),
  warranty: text('warranty').notNull(),
  impressions: integer('impressions').default(0).notNull(),
  referralShares: integer('referral_shares').default(0).notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  withdrawnAt: timestamp('withdrawn_at', { withTimezone: true }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const productReferralEvents = pgTable('product_referral_events', {
  id: uuid('id').defaultRandom().primaryKey(),
  productListingId: text('product_listing_id')
    .notNull()
    .references(() => productListings.id, { onDelete: 'restrict' }),
  senderScoutId: uuid('sender_scout_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  recipientScoutId: uuid('recipient_scout_id').references(() => users.id, {
    onDelete: 'restrict',
  }),
  note: text('note').notNull(),
  ancestryPathSignature: text('ancestry_path_signature').notNull(),
  status: text('status').default('active').notNull(), // 'active' | 'expired' | 'converted' (legacy UI sync)
  channel: text('channel').default('IN_APP').notNull(), // 'IN_APP' | 'EXTERNAL_LINK'
  referralToken: text('referral_token'),
  idempotencyKey: text('idempotency_key'),
  upstreamReferralEventId: uuid('upstream_referral_event_id'),
  ancestryChain: jsonb('ancestry_chain')
    .$type<Array<{ scoutId: string; handle: string; eventId?: string | null }>>()
    .default([])
    .notNull(),
  lifecycleStatus: text('lifecycle_status').default('ACTIVE').notNull(), // 'ACTIVE' | 'WITHDRAWN' | 'EXPIRED' | 'RESTRICTED'
  deliveryStatus: text('delivery_status').default('DELIVERED').notNull(), // 'PENDING' | 'DELIVERED' | 'FAILED' | 'CANCELLED' | 'NOT_APPLICABLE'
  viewingStatus: text('viewing_status').default('NOT_VIEWED').notNull(), // 'NOT_VIEWED' | 'VIEWED'
  attributionStatus: text('attribution_status').default('NOT_ESTABLISHED').notNull(), // 'NOT_ESTABLISHED' | 'CANDIDATE' | 'PROTECTED' | 'CONFIRMED' | 'RELEASED' | 'INVALIDATED'
  messageModerationStatus: text('message_moderation_status').default('APPROVED').notNull(),
  archivedAt: timestamp('archived_at', { withTimezone: true }),
  withdrawnAt: timestamp('withdrawn_at', { withTimezone: true }),
  restrictedAt: timestamp('restricted_at', { withTimezone: true }),
  restrictedBy: uuid('restricted_by'),
  restrictionReason: text('restriction_reason'),
  expiryReminderSentAt: timestamp('expiry_reminder_sent_at', { withTimezone: true }),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  protectionExpiresAt: timestamp('protection_expires_at', { withTimezone: true }),
  deliveredAt: timestamp('delivered_at', { withTimezone: true }),
  openedAt: timestamp('opened_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD12-001..025: Authenticated recipient claims for reusable external referral links
export const referralRecipients = pgTable('referral_recipients', {
  id: uuid('id').defaultRandom().primaryKey(),
  referralEventId: uuid('referral_event_id')
    .notNull()
    .references(() => productReferralEvents.id, { onDelete: 'cascade' }),
  recipientUserId: uuid('recipient_user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  claimSource: text('claim_source').default('LINK_VISIT').notNull(),
  firstOpenedAt: timestamp('first_opened_at', { withTimezone: true }).defaultNow().notNull(),
  lastOpenedAt: timestamp('last_opened_at', { withTimezone: true }).defaultNow().notNull(),
  viewingStatus: text('viewing_status').default('VIEWED').notNull(),
  attributionStatus: text('attribution_status').default('NOT_ESTABLISHED').notNull(),
  archivedAt: timestamp('archived_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD12-010 (12.21.9): Persistent asynchronous referral delivery queue & retries
export const referralDeliveries = pgTable('referral_deliveries', {
  id: uuid('id').defaultRandom().primaryKey(),
  referralEventId: uuid('referral_event_id')
    .notNull()
    .references(() => productReferralEvents.id, { onDelete: 'cascade' }),
  recipientUserId: uuid('recipient_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  channel: text('channel').notNull(), // 'IN_APP' | 'EMAIL' | 'EXTERNAL_LINK'
  idempotencyKey: text('idempotency_key').notNull(),
  attemptNumber: integer('attempt_number').default(1).notNull(),
  maxAttempts: integer('max_attempts').default(3).notNull(),
  status: text('status').default('PENDING').notNull(), // 'PENDING' | 'DELIVERED' | 'RETRY_SCHEDULED' | 'FAILED' | 'CANCELLED' | 'NOT_APPLICABLE'
  failureClassification: text('failure_classification'), // 'TRANSIENT' | 'PERMANENT'
  failureReason: text('failure_reason'),
  nextRetryAt: timestamp('next_retry_at', { withTimezone: true }),
  deliveredAt: timestamp('delivered_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD12-012 & 12.21.7: Bot-filtered & 30-min session-deduplicated referral view events
export const referralViews = pgTable('referral_views', {
  id: uuid('id').defaultRandom().primaryKey(),
  referralEventId: uuid('referral_event_id')
    .notNull()
    .references(() => productReferralEvents.id, { onDelete: 'cascade' }),
  viewerUserId: uuid('viewer_user_id').references(() => users.id, { onDelete: 'set null' }),
  sessionKey: text('session_key').notNull(),
  userAgent: text('user_agent'),
  isAuthenticated: boolean('is_authenticated').default(false).notNull(),
  isUniqueSessionView: boolean('is_unique_session_view').default(true).notNull(),
  isUniqueEventView: boolean('is_unique_event_view').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD12-014 (12.14.6): Forwarding activity tracked separately from originating referral creation
export const referralForwardingEvents = pgTable('referral_forwarding_events', {
  id: uuid('id').defaultRandom().primaryKey(),
  referralEventId: uuid('referral_event_id')
    .notNull()
    .references(() => productReferralEvents.id, { onDelete: 'cascade' }),
  forwardedByUserId: uuid('forwarded_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  shareChannel: text('share_channel').default('copy_link').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD12-019 (12.19.7): Append-only referral status transition audit history
export const referralStatusHistory = pgTable('referral_status_history', {
  id: uuid('id').defaultRandom().primaryKey(),
  referralEventId: uuid('referral_event_id')
    .notNull()
    .references(() => productReferralEvents.id, { onDelete: 'cascade' }),
  actorUserId: uuid('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
  dimension: text('dimension').notNull(), // 'LIFECYCLE' | 'DELIVERY' | 'VIEWING' | 'ATTRIBUTION' | 'ARCHIVE' | 'MODERATION'
  previousStatus: text('previous_status'),
  newStatus: text('new_status').notNull(),
  reason: text('reason'),
  metadata: jsonb('metadata').$type<Record<string, unknown>>().default({}).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const marketplaceOrders = pgTable('marketplace_orders', {
  id: text('id').primaryKey(),
  orderGroupId: text('order_group_id'),
  checkoutSessionId: text('checkout_session_id'),
  buyerScoutId: uuid('buyer_scout_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  buyerDisplayName: text('buyer_display_name').notNull(),
  productListingId: text('product_listing_id')
    .notNull()
    .references(() => productListings.id, { onDelete: 'restrict' }),
  productTitle: text('product_title').notNull(),
  sellerScoutId: uuid('seller_scout_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  sellerName: text('seller_name').notNull(),
  quantity: integer('quantity').notNull(),
  eligibleMerchandiseKobo: bigint('eligible_merchandise_kobo', { mode: 'number' }).notNull(),
  deliveryFeeKobo: bigint('delivery_fee_kobo', { mode: 'number' }).notNull(),
  taxKobo: bigint('tax_kobo', { mode: 'number' }).default(0).notNull(),
  totalChargedKobo: bigint('total_charged_kobo', { mode: 'number' }).notNull(),
  deliveryMethod: text('delivery_method').default('DELIVERY').notNull(), // 'DELIVERY' | 'PICKUP'
  deliveryAddressSnapshot: jsonb('delivery_address_snapshot').$type<DeliveryAddressSnapshot | null>(),
  pickupArea: text('pickup_area'),
  attributionType: text('attribution_type').notNull(), // 'direct' | 'referral_card'
  referralEventId: uuid('referral_event_id').references(() => productReferralEvents.id, {
    onDelete: 'restrict',
  }),
  fulfilmentStatus: text('fulfilment_status').default('Paid').notNull(), // 'Paid' | 'Processing' | 'Dispatched' | 'Delivered' | 'Completed' | 'Disputed' | 'Refunded'
  fulfilmentDeadline: timestamp('fulfilment_deadline', { withTimezone: true }).notNull(),
  deliveredAt: timestamp('delivered_at', { withTimezone: true }),
  buyerConfirmedAt: timestamp('buyer_confirmed_at', { withTimezone: true }),
  buyerConfirmationDueAt: timestamp('buyer_confirmation_due_at', { withTimezone: true }),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  commissionSnapshot: jsonb('commission_snapshot').$type<CommissionBreakdown>().notNull(),
  termsSnapshot: jsonb('terms_snapshot').$type<ListingTermsSnapshot | null>(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const commissionLedgerEntries = pgTable('commission_ledger_entries', {
  id: uuid('id').defaultRandom().primaryKey(),
  reference: text('reference').notNull(),
  orderId: text('order_id')
    .notNull()
    .references(() => marketplaceOrders.id, { onDelete: 'restrict' }),
  referralEventId: uuid('referral_event_id').references(() => productReferralEvents.id, {
    onDelete: 'restrict',
  }),
  beneficiaryScoutId: uuid('beneficiary_scout_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  generation: integer('generation').notNull(),
  fractionLabel: text('fraction_label').notNull(),
  amountKobo: bigint('amount_kobo', { mode: 'number' }).notNull(),
  status: text('status').notNull(), // 'Pending' | 'Available' | 'On Hold' | 'Paid' | 'Reversed'
  ruleVersion: text('rule_version').notNull(),
  description: text('description').notNull(),
  linkedToReference: text('linked_to_reference'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const platformNotifications = pgTable('platform_notifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  category: text('category').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  read: boolean('read').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  category: text('category').default('SYSTEM').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  actionUrl: text('action_url'),
  isRead: boolean('is_read').default(false).notNull(),
  readAt: timestamp('read_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const supportCases = pgTable('support_cases', {
  id: text('id').primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  topic: text('topic').notNull(),
  subject: text('subject').notNull(),
  details: text('details').notNull(),
  orderId: text('order_id'),
  orderItemId: text('order_item_id'),
  productListingId: text('product_listing_id'),
  sellerScoutId: uuid('seller_scout_id'),
  attachments: jsonb('attachments')
    .$type<Array<{ path: string; name: string; mimeType: string; sizeBytes: number }>>()
    .default([])
    .notNull(),
  status: text('status').default('Under Review').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD10-021: Chronological support case messages & attachments
export const supportCaseMessages = pgTable('support_case_messages', {
  id: uuid('id').defaultRandom().primaryKey(),
  caseId: text('case_id')
    .notNull()
    .references(() => supportCases.id, { onDelete: 'cascade' }),
  authorUserId: uuid('author_user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  authorRole: text('author_role').default('USER').notNull(), // 'USER' | 'SUPPORT' | 'SELLER'
  message: text('message').notNull(),
  attachments: jsonb('attachments')
    .$type<Array<{ path: string; name: string; mimeType: string; sizeBytes: number }>>()
    .default([])
    .notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD10-003: Buyer saved Nigerian delivery addresses (max 5 per user)
export const buyerAddresses = pgTable('buyer_addresses', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  label: text('label').default('Home').notNull(),
  recipientName: text('recipient_name').notNull(),
  phone: text('phone').notNull(),
  addressLine1: text('address_line_1').notNull(),
  addressLine2: text('address_line_2'),
  city: text('city').notNull(),
  state: text('state').notNull(),
  lga: text('lga').notNull(),
  landmark: text('landmark'),
  isDefault: boolean('is_default').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD10-006: Server-persisted Shopping Cart (30-day TTL, mixed Direct + Referral attribution)
export const cartItems = pgTable('cart_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  productListingId: text('product_listing_id')
    .notNull()
    .references(() => productListings.id, { onDelete: 'cascade' }),
  quantity: integer('quantity').default(1).notNull(),
  selectedVariantLabel: text('selected_variant_label'),
  attributionType: text('attribution_type').default('direct').notNull(), // 'direct' | 'referral_card'
  referralEventId: uuid('referral_event_id').references(() => productReferralEvents.id, {
    onDelete: 'set null',
  }),
  unitPriceKoboAtAdd: bigint('unit_price_kobo_at_add', { mode: 'number' }).notNull(),
  deliveryFeeKoboAtAdd: bigint('delivery_fee_kobo_at_add', { mode: 'number' }).default(0).notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD10-007: DB-backed Checkout Sessions (30-min inactivity expiry & consolidated multi-item verification)
export const checkoutSessions = pgTable('checkout_sessions', {
  id: text('id').primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  source: text('source').default('direct_buy').notNull(), // 'direct_buy' | 'cart'
  status: text('status').default('ACTIVE').notNull(), // 'ACTIVE' | 'EXPIRED' | 'COMPLETED' | 'CANCELLED'
  deliveryMethod: text('delivery_method').default('DELIVERY').notNull(), // 'DELIVERY' | 'PICKUP'
  addressId: uuid('address_id'),
  deliveryAddressSnapshot: jsonb('delivery_address_snapshot').$type<DeliveryAddressSnapshot | null>(),
  itemsSnapshot: jsonb('items_snapshot')
    .$type<
      Array<{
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
      }>
    >()
    .default([])
    .notNull(),
  merchandiseSubtotalKobo: bigint('merchandise_subtotal_kobo', { mode: 'number' }).default(0).notNull(),
  deliveryTotalKobo: bigint('delivery_total_kobo', { mode: 'number' }).default(0).notNull(),
  taxKobo: bigint('tax_kobo', { mode: 'number' }).default(0).notNull(),
  totalKobo: bigint('total_kobo', { mode: 'number' }).default(0).notNull(),
  priceOrStockWarning: text('price_or_stock_warning'),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD10-016: Post-order Buyer Delivery Address Change Requests (immutable audit & Seller decision)
export const orderAddressChangeRequests = pgTable('order_address_change_requests', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderId: text('order_id')
    .notNull()
    .references(() => marketplaceOrders.id, { onDelete: 'cascade' }),
  buyerUserId: uuid('buyer_user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  sellerUserId: uuid('seller_user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  previousAddressSnapshot: jsonb('previous_address_snapshot').$type<DeliveryAddressSnapshot | null>(),
  requestedAddressSnapshot: jsonb('requested_address_snapshot').$type<DeliveryAddressSnapshot>().notNull(),
  reason: text('reason').notNull(),
  status: text('status').default('PENDING').notNull(), // 'PENDING' | 'APPROVED' | 'REJECTED'
  reviewedBy: uuid('reviewed_by'),
  reviewerNote: text('reviewer_note'),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-SEL-070: Monthly publication event ledger (counts FIRST_PUBLISH and REPUBLISH in Africa/Lagos calendar months)
export const listingPublicationEvents = pgTable('listing_publication_events', {
  id: uuid('id').defaultRandom().primaryKey(),
  sellerProfileId: uuid('seller_profile_id')
    .notNull()
    .references(() => sellerProfiles.id, { onDelete: 'cascade' }),
  listingId: text('listing_id')
    .notNull()
    .references(() => productListings.id, { onDelete: 'cascade' }),
  actorUserId: uuid('actor_user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  billingMonth: text('billing_month').notNull(),
  eventType: text('event_type').notNull(), // 'FIRST_PUBLISH' | 'REPUBLISH'
  planAtPublish: text('plan_at_publish').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD8-018: Append-only Listing Audit & Change History (immutable record for Sellers & Admins)
export const listingHistory = pgTable('listing_history', {
  id: uuid('id').defaultRandom().primaryKey(),
  listingId: text('listing_id').notNull(),
  productId: text('product_id').notNull(),
  sellerProfileId: uuid('seller_profile_id').notNull(),
  actorUserId: uuid('actor_user_id'),
  actorRole: text('actor_role').notNull(), // 'SELLER' | 'ADMIN' | 'SYSTEM'
  eventType: text('event_type').notNull(), // 'CREATED' | 'EDITED' | 'PUBLISHED' | 'REPUBLISHED' | 'WITHDRAWN' | 'EXPIRED' | 'AVAILABILITY_CHANGED' | 'STOCK_ADJUSTED' | 'MODERATED' | 'DRAFT_DELETED'
  beforeSnapshot: jsonb('before_snapshot').$type<Record<string, unknown> | null>(),
  afterSnapshot: jsonb('after_snapshot').$type<Record<string, unknown> | null>(),
  reason: text('reason'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD8-008: Append-only Inventory Movement Ledger
export const inventoryLedger = pgTable('inventory_ledger', {
  id: uuid('id').defaultRandom().primaryKey(),
  listingId: text('listing_id').notNull(),
  sellerProfileId: uuid('seller_profile_id').notNull(),
  actorUserId: uuid('actor_user_id'),
  delta: integer('delta').notNull(),
  previousStock: integer('previous_stock').notNull(),
  newStock: integer('new_stock').notNull(),
  source: text('source').notNull(), // 'INITIAL' | 'SELLER_EDIT' | 'CHECKOUT_DEDUCTION' | 'ORDER_RESTORE'
  orderId: text('order_id'),
  reason: text('reason'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-SEL-090..125: Seller subscription billing ledger (strictly separate from referral commission ledger)
export const sellerSubscriptionTransactions = pgTable('seller_subscription_transactions', {
  id: uuid('id').defaultRandom().primaryKey(),
  sellerProfileId: uuid('seller_profile_id')
    .notNull()
    .references(() => sellerProfiles.id, { onDelete: 'restrict' }),
  actorUserId: uuid('actor_user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  operation: text('operation').notNull(), // 'PURCHASE' | 'RENEW' | 'UPGRADE' | 'SCHEDULE_DOWNGRADE' | 'CANCEL' | 'REACTIVATE' | 'DOWNGRADE_APPLIED' | 'GRACE_EXPIRED'
  fromPlan: subscriptionPlanEnum('from_plan').default('STARTER').notNull(),
  toPlan: subscriptionPlanEnum('to_plan').notNull(),
  amountKobo: bigint('amount_kobo', { mode: 'number' }).notNull(),
  proratedCreditKobo: bigint('prorated_credit_kobo', { mode: 'number' }).default(0).notNull(),
  paymentProvider: text('payment_provider').default('INTERNAL').notNull(),
  paymentReference: text('payment_reference'),
  idempotencyKey: text('idempotency_key'),
  status: text('status').default('COMPLETED').notNull(),
  billingPeriodStart: timestamp('billing_period_start', { withTimezone: true }),
  billingPeriodEnd: timestamp('billing_period_end', { withTimezone: true }),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD9-013: Append-only Marketplace Discovery & Funnel Event Tracking
export const marketplaceAnalyticsEvents = pgTable('marketplace_analytics_events', {
  id: uuid('id').defaultRandom().primaryKey(),
  eventType: text('event_type').notNull(), // 'IMPRESSION' | 'PDP_VISIT' | 'BUY_CLICK' | 'SHARE_CLICK' | 'CHECKOUT_INITIATED' | 'CONFIRMED_PURCHASE' | 'SEARCH_QUERY'
  productListingId: text('product_listing_id'),
  actorUserId: uuid('actor_user_id'),
  sourceSurface: text('source_surface').default('marketplace').notNull(),
  metadata: jsonb('metadata').$type<Record<string, unknown>>().default({}).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

const globalForDdl = globalThis as unknown as {
  __nsCommerceTablesReady?: Promise<void>;
};

/**
 * Ensures commerce tables exist in PostgreSQL idempotently without modifying lib/db/schema.ts.
 */
export async function ensureCommerceTables(
  executeSql: (query: ReturnType<typeof sql>) => Promise<unknown>
): Promise<void> {
  if (!globalForDdl.__nsCommerceTablesReady) {
    globalForDdl.__nsCommerceTablesReady = (async () => {
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.product_listings (
          id text PRIMARY KEY,
          product_id text NOT NULL,
          title text NOT NULL,
          description text NOT NULL,
          category text NOT NULL,
          price_kobo bigint NOT NULL,
          delivery_fee_kobo bigint NOT NULL,
          stock integer NOT NULL,
          seller_scout_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          seller_profile_id uuid NOT NULL REFERENCES public.seller_profiles(id) ON DELETE RESTRICT,
          seller_name text NOT NULL,
          seller_city text NOT NULL,
          status text NOT NULL DEFAULT 'DRAFT',
          image_seed text NOT NULL,
          image_url text NOT NULL,
          days_remaining integer NOT NULL DEFAULT 10,
          specifications jsonb NOT NULL DEFAULT '[]'::jsonb,
          return_policy text NOT NULL,
          warranty text NOT NULL,
          impressions integer NOT NULL DEFAULT 0,
          referral_shares integer NOT NULL DEFAULT 0,
          published_at timestamptz,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.product_referral_events (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          product_listing_id text NOT NULL REFERENCES public.product_listings(id) ON DELETE RESTRICT,
          sender_scout_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          recipient_scout_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          note text NOT NULL,
          ancestry_path_signature text NOT NULL,
          status text NOT NULL DEFAULT 'active',
          expires_at timestamptz NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.marketplace_orders (
          id text PRIMARY KEY,
          buyer_scout_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          buyer_display_name text NOT NULL,
          product_listing_id text NOT NULL REFERENCES public.product_listings(id) ON DELETE RESTRICT,
          product_title text NOT NULL,
          seller_scout_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          seller_name text NOT NULL,
          quantity integer NOT NULL,
          eligible_merchandise_kobo bigint NOT NULL,
          delivery_fee_kobo bigint NOT NULL,
          total_charged_kobo bigint NOT NULL,
          attribution_type text NOT NULL,
          referral_event_id uuid REFERENCES public.product_referral_events(id) ON DELETE RESTRICT,
          fulfilment_status text NOT NULL DEFAULT 'Paid',
          fulfilment_deadline timestamptz NOT NULL,
          commission_snapshot jsonb NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.commission_ledger_entries (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          reference text NOT NULL,
          order_id text NOT NULL REFERENCES public.marketplace_orders(id) ON DELETE RESTRICT,
          referral_event_id uuid REFERENCES public.product_referral_events(id) ON DELETE RESTRICT,
          beneficiary_scout_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          generation integer NOT NULL,
          fraction_label text NOT NULL,
          amount_kobo bigint NOT NULL,
          status text NOT NULL,
          rule_version text NOT NULL,
          description text NOT NULL,
          linked_to_reference text,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.platform_notifications (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
          category text NOT NULL,
          title text NOT NULL,
          body text NOT NULL,
          read boolean NOT NULL DEFAULT false,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.support_cases (
          id text PRIMARY KEY,
          user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          topic text NOT NULL,
          subject text NOT NULL,
          details text NOT NULL,
          status text NOT NULL DEFAULT 'Under Review',
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.nigerian_states (
          code text PRIMARY KEY,
          name text NOT NULL UNIQUE,
          geo_zone text NOT NULL
        );
      `);
      await executeSql(sql`
        INSERT INTO public.nigerian_states (code, name, geo_zone) VALUES
          ('AB', 'Abia', 'South East'),
          ('AD', 'Adamawa', 'North East'),
          ('AK', 'Akwa Ibom', 'South South'),
          ('AN', 'Anambra', 'South East'),
          ('BA', 'Bauchi', 'North East'),
          ('BY', 'Bayelsa', 'South South'),
          ('BE', 'Benue', 'North Central'),
          ('BO', 'Borno', 'North East'),
          ('CR', 'Cross River', 'South South'),
          ('DE', 'Delta', 'South South'),
          ('EB', 'Ebonyi', 'South East'),
          ('ED', 'Edo', 'South South'),
          ('EK', 'Ekiti', 'South West'),
          ('EN', 'Enugu', 'South East'),
          ('FC', 'FCT - Abuja', 'North Central'),
          ('GO', 'Gombe', 'North East'),
          ('IM', 'Imo', 'South East'),
          ('JI', 'Jigawa', 'North West'),
          ('KD', 'Kaduna', 'North West'),
          ('KN', 'Kano', 'North West'),
          ('KT', 'Katsina', 'North West'),
          ('KE', 'Kebbi', 'North West'),
          ('KO', 'Kogi', 'North Central'),
          ('KW', 'Kwara', 'North Central'),
          ('LA', 'Lagos', 'South West'),
          ('NA', 'Nasarawa', 'North Central'),
          ('NI', 'Niger', 'North Central'),
          ('OG', 'Ogun', 'South West'),
          ('ON', 'Ondo', 'South West'),
          ('OS', 'Osun', 'South West'),
          ('OY', 'Oyo', 'South West'),
          ('PL', 'Plateau', 'North Central'),
          ('RI', 'Rivers', 'South South'),
          ('SO', 'Sokoto', 'North West'),
          ('TA', 'Taraba', 'North East'),
          ('YO', 'Yobe', 'North East'),
          ('ZA', 'Zamfara', 'North West')
        ON CONFLICT (code) DO NOTHING;
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.listing_categories (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          name text NOT NULL UNIQUE,
          slug text NOT NULL UNIQUE,
          description text,
          is_active boolean NOT NULL DEFAULT true,
          sort_order integer NOT NULL DEFAULT 0,
          created_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        INSERT INTO public.listing_categories (name, slug, sort_order) VALUES
          ('Fashion & Apparel', 'fashion-apparel', 1),
          ('Electronics & Gadgets', 'electronics-gadgets', 2),
          ('Phones & Accessories', 'phones-accessories', 3),
          ('Beauty & Personal Care', 'beauty-personal-care', 4),
          ('Home & Living', 'home-living', 5),
          ('Health & Wellness', 'health-wellness', 6),
          ('Groceries & Provisions', 'groceries-provisions', 7),
          ('Books & Education', 'books-education', 8)
        ON CONFLICT (slug) DO NOTHING;
      `);
      await executeSql(sql`
        ALTER TABLE public.seller_profiles
          ADD COLUMN IF NOT EXISTS logo_url text;
      `);
      await executeSql(sql`
        ALTER TABLE public.product_listings
          ADD COLUMN IF NOT EXISTS image_urls jsonb NOT NULL DEFAULT '[]'::jsonb,
          ADD COLUMN IF NOT EXISTS video_links jsonb NOT NULL DEFAULT '[]'::jsonb;
      `);
      await executeSql(sql`
        UPDATE public.product_listings
        SET image_urls = jsonb_build_array(image_url)
        WHERE jsonb_array_length(image_urls) = 0
          AND image_url IS NOT NULL
          AND image_url <> '';
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.notifications (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
          category text NOT NULL DEFAULT 'SYSTEM',
          title text NOT NULL,
          body text NOT NULL,
          action_url text,
          is_read boolean NOT NULL DEFAULT false,
          read_at timestamptz,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_notifications_user_unread
          ON public.notifications(user_id, is_read, created_at DESC);
      `);
      await executeSql(sql`
        INSERT INTO public.notifications (id, user_id, category, title, body, is_read, created_at)
        SELECT id, user_id, UPPER(category), title, body, read, created_at
        FROM public.platform_notifications
        ON CONFLICT (id) DO NOTHING;
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.platform_policies (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          slug text NOT NULL UNIQUE,
          title text NOT NULL,
          summary text NOT NULL,
          content_markdown text NOT NULL,
          version text NOT NULL DEFAULT '1.0.0',
          effective_date timestamptz NOT NULL DEFAULT now(),
          is_published boolean NOT NULL DEFAULT true,
          updated_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_platform_policies_published
          ON public.platform_policies(is_published, slug);
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.help_articles (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          slug text NOT NULL UNIQUE,
          category text NOT NULL,
          title text NOT NULL,
          summary text NOT NULL,
          body_markdown text NOT NULL,
          audience_role text NOT NULL DEFAULT 'ALL',
          sort_order integer NOT NULL DEFAULT 0,
          is_published boolean NOT NULL DEFAULT true,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_help_articles_category_published
          ON public.help_articles(is_published, category, sort_order);
      `);
      // NS-AUT-008: Module 4 auth security columns & recovery/retention tables
      await executeSql(sql`
        ALTER TABLE public.users
          ADD COLUMN IF NOT EXISTS terms_accepted_at timestamptz,
          ADD COLUMN IF NOT EXISTS privacy_acknowledged_at timestamptz,
          ADD COLUMN IF NOT EXISTS email_verified_at timestamptz,
          ADD COLUMN IF NOT EXISTS last_reauthenticated_at timestamptz,
          ADD COLUMN IF NOT EXISTS withdrawal_cooldown_until timestamptz,
          ADD COLUMN IF NOT EXISTS mfa_enabled boolean NOT NULL DEFAULT false;
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.account_recovery_requests (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          target_user_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
          claimed_email text NOT NULL,
          claimed_username text,
          contact_email_for_updates text NOT NULL,
          reason text NOT NULL,
          evidence_paths jsonb NOT NULL DEFAULT '[]'::jsonb,
          status text NOT NULL DEFAULT 'SUBMITTED',
          reviewed_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
          reviewer_notes text,
          reviewed_at timestamptz,
          approved_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
          approval_notes text,
          approved_at timestamptz,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now(),
          CONSTRAINT account_recovery_distinct_officers CHECK (
            approved_by IS NULL OR reviewed_by IS NULL OR approved_by <> reviewed_by
          )
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.data_retention_schedule (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          table_name text NOT NULL UNIQUE,
          retention_days integer NOT NULL,
          legal_basis text NOT NULL,
          purge_action text NOT NULL,
          last_run_at timestamptz,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      // NS-SCT-010, NS-SCT-015, NS-SCT-056, NS-SCT-075, NS-SCT-076: Module 5 columns & tables
      await executeSql(sql`
        ALTER TABLE public.scout_profiles
          ADD COLUMN IF NOT EXISTS location_lga text;
      `);
      await executeSql(sql`
        ALTER TABLE public.scout_profiles
          ALTER COLUMN profile_visibility SET DEFAULT 'PRIVATE';
      `);
      await executeSql(sql`
        ALTER TABLE public.product_referral_events
          ADD COLUMN IF NOT EXISTS delivered_at timestamptz,
          ADD COLUMN IF NOT EXISTS opened_at timestamptz;
      `);
      await executeSql(sql`
        UPDATE public.product_referral_events
        SET delivered_at = created_at
        WHERE delivered_at IS NULL;
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.notification_preferences (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
          category_code text NOT NULL,
          in_app_enabled boolean NOT NULL DEFAULT true,
          email_enabled boolean NOT NULL DEFAULT true,
          is_essential boolean NOT NULL DEFAULT false,
          updated_at timestamptz NOT NULL DEFAULT now(),
          CONSTRAINT notification_preferences_user_category_unique UNIQUE (user_id, category_code)
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.withdrawal_requests (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          amount_kobo bigint NOT NULL CHECK (amount_kobo >= 500000),
          bank_summary text NOT NULL,
          scheduled_payout_date text NOT NULL,
          status text NOT NULL DEFAULT 'PENDING',
          failure_reason text,
          requested_at timestamptz NOT NULL DEFAULT now(),
          processed_at timestamptz
        );
      `);
      // NS-UI-336 & NS-UI-341: v3.3 columns & Nigerian LGAs lookup table
      await executeSql(sql`
        ALTER TABLE public.scouts_list_invitations
          ADD COLUMN IF NOT EXISTS interest_categories jsonb NOT NULL DEFAULT '[]'::jsonb;
      `);
      await executeSql(sql`
        ALTER TABLE public.scouts_list_contacts
          ADD COLUMN IF NOT EXISTS interest_categories jsonb NOT NULL DEFAULT '[]'::jsonb;
      `);
      await executeSql(sql`
        ALTER TABLE public.seller_profiles
          ADD COLUMN IF NOT EXISTS seller_lga text;
      `);
      await executeSql(sql`
        ALTER TABLE public.product_listings
          ADD COLUMN IF NOT EXISTS seller_lga text;
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.nigerian_lgas (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          state_code text NOT NULL REFERENCES public.nigerian_states(code) ON DELETE CASCADE,
          state_name text NOT NULL,
          lga_name text NOT NULL,
          CONSTRAINT nigerian_lgas_unique_per_state UNIQUE (state_code, lga_name)
        );
      `);
      await executeSql(sql`
        INSERT INTO public.nigerian_lgas (state_code, state_name, lga_name) VALUES
          ('RI', 'Rivers', 'Port Harcourt'),
          ('RI', 'Rivers', 'Obio/Akpor'),
          ('RI', 'Rivers', 'Eleme'),
          ('RI', 'Rivers', 'Ikwerre'),
          ('RI', 'Rivers', 'Oyigbo'),
          ('RI', 'Rivers', 'Bonny'),
          ('LA', 'Lagos', 'Ikeja'),
          ('LA', 'Lagos', 'Eti-Osa'),
          ('LA', 'Lagos', 'Lagos Island'),
          ('LA', 'Lagos', 'Lagos Mainland'),
          ('LA', 'Lagos', 'Surulere'),
          ('LA', 'Lagos', 'Alimosho'),
          ('LA', 'Lagos', 'Kosofe'),
          ('LA', 'Lagos', 'Ikorodu'),
          ('LA', 'Lagos', 'Lekki / Ibeju-Lekki'),
          ('FC', 'FCT - Abuja', 'Abuja Municipal (AMAC)'),
          ('FC', 'FCT - Abuja', 'Bwari'),
          ('FC', 'FCT - Abuja', 'Gwagwalada'),
          ('FC', 'FCT - Abuja', 'Kuje'),
          ('KN', 'Kano', 'Kano Municipal'),
          ('KN', 'Kano', 'Nassarawa'),
          ('KN', 'Kano', 'Fagge'),
          ('KN', 'Kano', 'Tarauni'),
          ('OY', 'Oyo', 'Ibadan North'),
          ('OY', 'Oyo', 'Ibadan South-West'),
          ('OY', 'Oyo', 'Egbeda'),
          ('OY', 'Oyo', 'Ogbomosho North'),
          ('EN', 'Enugu', 'Enugu North'),
          ('EN', 'Enugu', 'Enugu South'),
          ('EN', 'Enugu', 'Enugu East'),
          ('EN', 'Enugu', 'Nsukka'),
          ('IM', 'Imo', 'Owerri Municipal'),
          ('IM', 'Imo', 'Owerri North'),
          ('IM', 'Imo', 'Owerri West'),
          ('IM', 'Imo', 'Orlu'),
          ('OG', 'Ogun', 'Abeokuta South'),
          ('OG', 'Ogun', 'Abeokuta North'),
          ('OG', 'Ogun', 'Ado-Odo/Ota'),
          ('OG', 'Ogun', 'Sagamu'),
          ('AN', 'Anambra', 'Awka South'),
          ('AN', 'Anambra', 'Onitsha North'),
          ('AN', 'Anambra', 'Nnewi North'),
          ('DE', 'Delta', 'Oshimili South (Asaba)'),
          ('DE', 'Delta', 'Warri South'),
          ('DE', 'Delta', 'Uvwie'),
          ('ED', 'Edo', 'Oredo (Benin City)'),
          ('ED', 'Edo', 'Egor'),
          ('ED', 'Edo', 'Ikpoba-Okha'),
          ('KD', 'Kaduna', 'Kaduna North'),
          ('KD', 'Kaduna', 'Kaduna South'),
          ('KD', 'Kaduna', 'Zaria'),
          ('AB', 'Abia', 'Aba North'),
          ('AB', 'Abia', 'Aba South'),
          ('AB', 'Abia', 'Umuahia North')
        ON CONFLICT (state_code, lga_name) DO NOTHING;
      `);
      // NS-SEL-001..158: Part C & Module 6 Seller classification, verification SLA, store pause & subscription lifecycle
      await executeSql(sql`
        ALTER TABLE public.users
          ADD COLUMN IF NOT EXISTS seller_registration_draft jsonb;
      `);
      await executeSql(sql`
        ALTER TABLE public.seller_profiles
          ADD COLUMN IF NOT EXISTS seller_classification text NOT NULL DEFAULT 'INDIVIDUAL',
          ADD COLUMN IF NOT EXISTS legal_first_name text,
          ADD COLUMN IF NOT EXISTS legal_last_name text,
          ADD COLUMN IF NOT EXISTS country text NOT NULL DEFAULT 'Nigeria',
          ADD COLUMN IF NOT EXISTS seller_state text,
          ADD COLUMN IF NOT EXISTS authorised_rep_name text,
          ADD COLUMN IF NOT EXISTS authorised_rep_contact text,
          ADD COLUMN IF NOT EXISTS is_store_paused boolean NOT NULL DEFAULT false,
          ADD COLUMN IF NOT EXISTS store_paused_at timestamptz,
          ADD COLUMN IF NOT EXISTS store_pause_reason text,
          ADD COLUMN IF NOT EXISTS store_reopen_at timestamptz,
          ADD COLUMN IF NOT EXISTS subscription_started_at timestamptz,
          ADD COLUMN IF NOT EXISTS grace_period_ends_at timestamptz,
          ADD COLUMN IF NOT EXISTS cancel_at_period_end boolean NOT NULL DEFAULT false,
          ADD COLUMN IF NOT EXISTS scheduled_downgrade_plan public.subscription_plan,
          ADD COLUMN IF NOT EXISTS scheduled_downgrade_retained_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
          ADD COLUMN IF NOT EXISTS registration_draft jsonb;
      `);
      await executeSql(sql`
        ALTER TABLE public.verification_records
          ADD COLUMN IF NOT EXISTS classification text,
          ADD COLUMN IF NOT EXISTS document_type text,
          ADD COLUMN IF NOT EXISTS rejection_category text,
          ADD COLUMN IF NOT EXISTS resubmission_count integer NOT NULL DEFAULT 0,
          ADD COLUMN IF NOT EXISTS automated_status text,
          ADD COLUMN IF NOT EXISTS sla_due_at timestamptz,
          ADD COLUMN IF NOT EXISTS escalated_at timestamptz;
      `);
      await executeSql(sql`
        ALTER TABLE public.product_listings
          ADD COLUMN IF NOT EXISTS withdrawn_at timestamptz,
          ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.listing_publication_events (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          seller_profile_id uuid NOT NULL REFERENCES public.seller_profiles(id) ON DELETE CASCADE,
          listing_id text NOT NULL REFERENCES public.product_listings(id) ON DELETE CASCADE,
          actor_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          billing_month text NOT NULL,
          event_type text NOT NULL,
          plan_at_publish text NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_listing_pub_events_seller_month
          ON public.listing_publication_events(seller_profile_id, billing_month);
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.seller_subscription_transactions (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          seller_profile_id uuid NOT NULL REFERENCES public.seller_profiles(id) ON DELETE RESTRICT,
          actor_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          operation text NOT NULL,
          from_plan public.subscription_plan NOT NULL DEFAULT 'STARTER',
          to_plan public.subscription_plan NOT NULL,
          amount_kobo bigint NOT NULL,
          prorated_credit_kobo bigint NOT NULL DEFAULT 0,
          payment_provider text NOT NULL DEFAULT 'INTERNAL',
          payment_reference text,
          idempotency_key text,
          status text NOT NULL DEFAULT 'COMPLETED',
          billing_period_start timestamptz,
          billing_period_end timestamptz,
          notes text,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        ALTER TABLE public.seller_subscription_transactions
          ADD COLUMN IF NOT EXISTS operation text NOT NULL DEFAULT 'PURCHASE',
          ADD COLUMN IF NOT EXISTS prorated_credit_kobo bigint NOT NULL DEFAULT 0,
          ADD COLUMN IF NOT EXISTS payment_provider text NOT NULL DEFAULT 'INTERNAL',
          ADD COLUMN IF NOT EXISTS billing_period_start timestamptz,
          ADD COLUMN IF NOT EXISTS billing_period_end timestamptz;
      `);
      await executeSql(sql`
        UPDATE public.seller_subscription_transactions
        SET from_plan = 'STARTER'
        WHERE from_plan IS NULL;
      `);
      await executeSql(sql`
        ALTER TABLE public.seller_subscription_transactions
          ALTER COLUMN idempotency_key DROP NOT NULL;
      `);
      await executeSql(sql`
        DO $$
        BEGIN
          IF EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'seller_subscription_transactions'
              AND column_name = 'transaction_type'
          ) THEN
            ALTER TABLE public.seller_subscription_transactions
              ALTER COLUMN transaction_type DROP NOT NULL;
          END IF;
        END $$;
      `);
      await executeSql(sql`
        CREATE UNIQUE INDEX IF NOT EXISTS seller_sub_tx_idempotency_unique
          ON public.seller_subscription_transactions(idempotency_key);
      `);
      // NS-PRD8-001..022: Blueprint Part D & PRD Module 8 canonical catalogue, moderation, expiry & history
      await executeSql(sql`
        ALTER TABLE public.listing_categories
          ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES public.listing_categories(id) ON DELETE SET NULL,
          ADD COLUMN IF NOT EXISTS spec_schema jsonb NOT NULL DEFAULT '{"fields":[],"requiredDisclosures":[]}'::jsonb;
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.products (
          id text PRIMARY KEY,
          seller_profile_id uuid NOT NULL REFERENCES public.seller_profiles(id) ON DELETE RESTRICT,
          owner_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          title text NOT NULL,
          short_description text,
          description text NOT NULL,
          category text NOT NULL,
          subcategory text,
          brand text,
          model_number text,
          condition text NOT NULL DEFAULT 'NEW',
          structured_specs jsonb NOT NULL DEFAULT '[]'::jsonb,
          updated_at timestamptz NOT NULL DEFAULT now(),
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        ALTER TABLE public.product_listings
          ADD COLUMN IF NOT EXISTS short_description text,
          ADD COLUMN IF NOT EXISTS subcategory text,
          ADD COLUMN IF NOT EXISTS brand text,
          ADD COLUMN IF NOT EXISTS model_number text,
          ADD COLUMN IF NOT EXISTS condition text NOT NULL DEFAULT 'NEW',
          ADD COLUMN IF NOT EXISTS structured_specs jsonb NOT NULL DEFAULT '[]'::jsonb,
          ADD COLUMN IF NOT EXISTS low_stock_threshold integer NOT NULL DEFAULT 5,
          ADD COLUMN IF NOT EXISTS availability_status text NOT NULL DEFAULT 'IN_STOCK',
          ADD COLUMN IF NOT EXISTS moderation_status text NOT NULL DEFAULT 'APPROVED',
          ADD COLUMN IF NOT EXISTS moderation_notes text,
          ADD COLUMN IF NOT EXISTS moderated_by uuid,
          ADD COLUMN IF NOT EXISTS moderated_at timestamptz,
          ADD COLUMN IF NOT EXISTS expires_at timestamptz,
          ADD COLUMN IF NOT EXISTS expiry_reminder_sent_at timestamptz,
          ADD COLUMN IF NOT EXISTS expiry_notified_at timestamptz,
          ADD COLUMN IF NOT EXISTS delivery_coverage jsonb NOT NULL DEFAULT '{"states":["Nationwide"],"estimatedDeliveryDays":"2–5 business days","pickupAvailable":false,"pickupArea":null}'::jsonb,
          ADD COLUMN IF NOT EXISTS return_policy_template text NOT NULL DEFAULT 'STANDARD_7_DAY',
          ADD COLUMN IF NOT EXISTS warranty_template text NOT NULL DEFAULT 'SELLER_WARRANTY',
          ADD COLUMN IF NOT EXISTS warranty_duration text;
      `);
      await executeSql(sql`
        ALTER TABLE public.listing_publication_events
          ADD COLUMN IF NOT EXISTS expires_at timestamptz;
      `);
      await executeSql(sql`
        ALTER TABLE public.marketplace_orders
          ADD COLUMN IF NOT EXISTS terms_snapshot jsonb;
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.listing_history (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          listing_id text NOT NULL,
          product_id text NOT NULL,
          seller_profile_id uuid NOT NULL,
          actor_user_id uuid,
          actor_role text NOT NULL,
          event_type text NOT NULL,
          before_snapshot jsonb,
          after_snapshot jsonb,
          reason text,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_listing_history_listing_created
          ON public.listing_history(listing_id, created_at DESC);
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.inventory_ledger (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          listing_id text NOT NULL,
          seller_profile_id uuid NOT NULL,
          actor_user_id uuid,
          delta integer NOT NULL,
          previous_stock integer NOT NULL,
          new_stock integer NOT NULL,
          source text NOT NULL,
          order_id text,
          reason text,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_inventory_ledger_listing_created
          ON public.inventory_ledger(listing_id, created_at DESC);
      `);
      // Backfill canonical products rows and 10-day timestamps for existing listings
      await executeSql(sql`
        INSERT INTO public.products (
          id, seller_profile_id, owner_user_id, title, short_description, description,
          category, subcategory, brand, model_number, condition, structured_specs, created_at, updated_at
        )
        SELECT DISTINCT ON (pl.product_id)
          pl.product_id, pl.seller_profile_id, pl.seller_scout_id, pl.title, pl.short_description, pl.description,
          pl.category, pl.subcategory, pl.brand, pl.model_number, pl.condition, pl.structured_specs, pl.created_at, pl.updated_at
        FROM public.product_listings pl
        ON CONFLICT (id) DO NOTHING;
      `);
      await executeSql(sql`
        UPDATE public.product_listings
        SET expires_at = published_at + interval '10 days'
        WHERE published_at IS NOT NULL
          AND expires_at IS NULL
          AND status = 'PUBLISHED';
      `);
      await executeSql(sql`
        UPDATE public.product_listings
        SET availability_status = CASE
          WHEN stock <= 0 THEN 'OUT_OF_STOCK'
          WHEN stock <= low_stock_threshold THEN 'LOW_STOCK'
          ELSE 'IN_STOCK'
        END
        WHERE availability_status NOT IN ('TEMPORARILY_UNAVAILABLE', 'DISCONTINUED');
      `);
      // NS-PRD9-013 & NS-PRD9-014: Marketplace funnel event tracking & PostgreSQL search indexes
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.marketplace_analytics_events (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          event_type text NOT NULL,
          product_listing_id text,
          actor_user_id uuid,
          source_surface text NOT NULL DEFAULT 'marketplace',
          metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_marketplace_analytics_type_created
          ON public.marketplace_analytics_events(event_type, created_at DESC);
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_marketplace_analytics_listing_created
          ON public.marketplace_analytics_events(product_listing_id, created_at DESC);
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_product_listings_discovery
          ON public.product_listings(status, moderation_status, created_at DESC);
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_product_listings_fts_gin
          ON public.product_listings
          USING GIN (
            to_tsvector(
              'simple',
              COALESCE(title, '') || ' ' ||
              COALESCE(short_description, '') || ' ' ||
              COALESCE(description, '') || ' ' ||
              COALESCE(brand, '') || ' ' ||
              COALESCE(model_number, '') || ' ' ||
              COALESCE(category, '') || ' ' ||
              COALESCE(subcategory, '') || ' ' ||
              COALESCE(seller_name, '')
            )
          );
      `);
      await executeSql(sql`
        DO $$
        BEGIN
          CREATE EXTENSION IF NOT EXISTS pg_trgm;
          CREATE INDEX IF NOT EXISTS idx_product_listings_title_trgm
            ON public.product_listings USING GIN (title gin_trgm_ops);
          CREATE INDEX IF NOT EXISTS idx_product_listings_brand_trgm
            ON public.product_listings USING GIN (COALESCE(brand, '') gin_trgm_ops);
        EXCEPTION WHEN OTHERS THEN
          NULL;
        END $$;
      `);
      // NS-PRD10-001..022: Module 10 Buyer commerce tables, order confirmation timers, addresses, cart, checkout sessions & support threads
      await executeSql(sql`
        ALTER TABLE public.product_referral_events
          ADD COLUMN IF NOT EXISTS protection_expires_at timestamptz;
      `);
      await executeSql(sql`
        ALTER TABLE public.marketplace_orders
          ADD COLUMN IF NOT EXISTS order_group_id text,
          ADD COLUMN IF NOT EXISTS checkout_session_id text,
          ADD COLUMN IF NOT EXISTS delivery_method text NOT NULL DEFAULT 'DELIVERY',
          ADD COLUMN IF NOT EXISTS delivery_address_snapshot jsonb,
          ADD COLUMN IF NOT EXISTS pickup_area text,
          ADD COLUMN IF NOT EXISTS tax_kobo bigint NOT NULL DEFAULT 0,
          ADD COLUMN IF NOT EXISTS delivered_at timestamptz,
          ADD COLUMN IF NOT EXISTS buyer_confirmed_at timestamptz,
          ADD COLUMN IF NOT EXISTS buyer_confirmation_due_at timestamptz,
          ADD COLUMN IF NOT EXISTS completed_at timestamptz;
      `);
      await executeSql(sql`
        ALTER TABLE public.support_cases
          ADD COLUMN IF NOT EXISTS order_id text,
          ADD COLUMN IF NOT EXISTS order_item_id text,
          ADD COLUMN IF NOT EXISTS product_listing_id text,
          ADD COLUMN IF NOT EXISTS seller_scout_id uuid,
          ADD COLUMN IF NOT EXISTS attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
          ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.support_case_messages (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          case_id text NOT NULL REFERENCES public.support_cases(id) ON DELETE CASCADE,
          author_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          author_role text NOT NULL DEFAULT 'USER',
          message text NOT NULL,
          attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_support_case_messages_case_created
          ON public.support_case_messages(case_id, created_at ASC);
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.buyer_addresses (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
          label text NOT NULL DEFAULT 'Home',
          recipient_name text NOT NULL,
          phone text NOT NULL,
          address_line_1 text NOT NULL,
          address_line_2 text,
          city text NOT NULL,
          state text NOT NULL,
          lga text NOT NULL,
          landmark text,
          is_default boolean NOT NULL DEFAULT false,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_buyer_addresses_user
          ON public.buyer_addresses(user_id, is_default DESC, created_at DESC);
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.cart_items (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
          product_listing_id text NOT NULL REFERENCES public.product_listings(id) ON DELETE CASCADE,
          quantity integer NOT NULL DEFAULT 1,
          selected_variant_label text,
          attribution_type text NOT NULL DEFAULT 'direct',
          referral_event_id uuid REFERENCES public.product_referral_events(id) ON DELETE SET NULL,
          unit_price_kobo_at_add bigint NOT NULL,
          delivery_fee_kobo_at_add bigint NOT NULL DEFAULT 0,
          expires_at timestamptz NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE UNIQUE INDEX IF NOT EXISTS idx_cart_items_user_listing_unique
          ON public.cart_items(user_id, product_listing_id);
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.checkout_sessions (
          id text PRIMARY KEY,
          user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
          source text NOT NULL DEFAULT 'direct_buy',
          status text NOT NULL DEFAULT 'ACTIVE',
          delivery_method text NOT NULL DEFAULT 'DELIVERY',
          address_id uuid,
          delivery_address_snapshot jsonb,
          items_snapshot jsonb NOT NULL DEFAULT '[]'::jsonb,
          merchandise_subtotal_kobo bigint NOT NULL DEFAULT 0,
          delivery_total_kobo bigint NOT NULL DEFAULT 0,
          tax_kobo bigint NOT NULL DEFAULT 0,
          total_kobo bigint NOT NULL DEFAULT 0,
          price_or_stock_warning text,
          expires_at timestamptz NOT NULL,
          completed_at timestamptz,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_checkout_sessions_user_status
          ON public.checkout_sessions(user_id, status, expires_at DESC);
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.order_address_change_requests (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id text NOT NULL REFERENCES public.marketplace_orders(id) ON DELETE CASCADE,
          buyer_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          seller_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          previous_address_snapshot jsonb,
          requested_address_snapshot jsonb NOT NULL,
          reason text NOT NULL,
          status text NOT NULL DEFAULT 'PENDING',
          reviewed_by uuid,
          reviewer_note text,
          reviewed_at timestamptz,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_order_addr_change_order_status
          ON public.order_address_change_requests(order_id, status, created_at DESC);
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_marketplace_orders_buyer_created
          ON public.marketplace_orders(buyer_scout_id, created_at DESC);
      `);
      // NS-E1..E15 & NS-PRD11-001..024: Blueprint Part E & PRD Module 11 Scouts List DDL migrations
      await executeSql(sql`
        ALTER TYPE public.invitation_status ADD VALUE IF NOT EXISTS 'CANCELLED';
      `);
      await executeSql(sql`
        ALTER TABLE public.scouts_list_invitations
          ALTER COLUMN recipient_id DROP NOT NULL,
          ADD COLUMN IF NOT EXISTS invitation_channel text NOT NULL DEFAULT 'IN_APP',
          ADD COLUMN IF NOT EXISTS invitation_token text,
          ADD COLUMN IF NOT EXISTS personal_message text,
          ADD COLUMN IF NOT EXISTS cancellation_reason text,
          ADD COLUMN IF NOT EXISTS expiry_reminder_sent_at timestamptz;
      `);
      await executeSql(sql`
        CREATE UNIQUE INDEX IF NOT EXISTS idx_scouts_list_invitations_token_unique
          ON public.scouts_list_invitations(invitation_token)
          WHERE invitation_token IS NOT NULL;
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_scouts_list_invitations_pair_status
          ON public.scouts_list_invitations(sender_id, recipient_id, status, created_at DESC);
      `);
      await executeSql(sql`
        DO $$
        BEGIN
          IF EXISTS (
            SELECT 1 FROM pg_constraint WHERE conname = 'no_self_invite'
          ) THEN
            ALTER TABLE public.scouts_list_invitations DROP CONSTRAINT no_self_invite;
          END IF;
          ALTER TABLE public.scouts_list_invitations
            ADD CONSTRAINT no_self_invite CHECK (recipient_id IS NULL OR sender_id <> recipient_id);
        EXCEPTION WHEN OTHERS THEN
          NULL;
        END $$;
      `);
      await executeSql(sql`
        ALTER TABLE public.scouts_list_contacts
          ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'ACTIVE',
          ADD COLUMN IF NOT EXISTS removed_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
          ADD COLUMN IF NOT EXISTS removed_at timestamptz,
          ADD COLUMN IF NOT EXISTS termination_reason text;
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_scouts_list_contacts_owner_status
          ON public.scouts_list_contacts(owner_user_id, status, created_at DESC);
      `);
      await executeSql(sql`
        ALTER TABLE public.user_blocks
          ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'ACTIVE',
          ADD COLUMN IF NOT EXISTS unblocked_at timestamptz,
          ADD COLUMN IF NOT EXISTS admin_action boolean NOT NULL DEFAULT false;
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.muted_scouts (
          muter_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
          muted_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
          status text NOT NULL DEFAULT 'ACTIVE',
          muted_at timestamptz NOT NULL DEFAULT now(),
          unmuted_at timestamptz,
          PRIMARY KEY (muter_id, muted_user_id)
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.relationship_history (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
          other_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
          relationship_id uuid REFERENCES public.scouts_list_contacts(id) ON DELETE SET NULL,
          invitation_id uuid REFERENCES public.scouts_list_invitations(id) ON DELETE SET NULL,
          event_type text NOT NULL,
          actor_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
          reason text,
          metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_relationship_history_user_created
          ON public.relationship_history(user_id, created_at DESC);
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.invitation_delivery_attempts (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          invitation_id uuid NOT NULL REFERENCES public.scouts_list_invitations(id) ON DELETE CASCADE,
          channel text NOT NULL,
          attempt_number integer NOT NULL DEFAULT 1,
          status text NOT NULL DEFAULT 'DELIVERED',
          provider_response text,
          next_retry_at timestamptz,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_inv_delivery_attempts_retry
          ON public.invitation_delivery_attempts(status, next_retry_at);
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.dismissed_suggested_scouts (
          user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
          suggested_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
          created_at timestamptz NOT NULL DEFAULT now(),
          PRIMARY KEY (user_id, suggested_user_id)
        );
      `);
      await executeSql(sql`
        ALTER TABLE public.abuse_reports
          ADD COLUMN IF NOT EXISTS invitation_id uuid REFERENCES public.scouts_list_invitations(id) ON DELETE SET NULL,
          ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'Other policy violation',
          ADD COLUMN IF NOT EXISTS risk_level text NOT NULL DEFAULT 'LOW',
          ADD COLUMN IF NOT EXISTS evidence_paths jsonb NOT NULL DEFAULT '[]'::jsonb,
          ADD COLUMN IF NOT EXISTS admin_notes text;
      `);
      await executeSql(sql`
        DO $$
        BEGIN
          IF EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'data_retention_schedule'
              AND column_name = 'table_name'
          ) THEN
            INSERT INTO public.data_retention_schedule (table_name, retention_days, legal_basis, purge_action) VALUES
              ('abuse_reports', 730, 'NDPA safety & moderation audit retention (24 months after resolution)', 'ANONYMIZE'),
              ('user_blocks', 730, 'NDPA safety & block history retention (24 months after unblock)', 'DELETE')
            ON CONFLICT (table_name) DO NOTHING;
          ELSIF EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'data_retention_schedule'
              AND column_name = 'record_category'
          ) THEN
            INSERT INTO public.data_retention_schedule (
              record_category, retention_period_days, retention_policy_label, legal_or_operational_basis, auto_purge_enabled
            ) VALUES
              ('ABUSE_REPORTS', 730, '24 months after resolution', 'NDPA safety & moderation audit retention (24 months after resolution)', FALSE),
              ('USER_BLOCKS', 730, '24 months after unblock', 'NDPA safety & block history retention (24 months after unblock)', TRUE)
            ON CONFLICT (record_category) DO NOTHING;
          END IF;
        END $$;
      `);
      // NS-F1..F19 & NS-PRD12-001..025: Blueprint Part F & PRD Module 12 Product Referral Management DDL migrations
      await executeSql(sql`
        ALTER TABLE public.product_referral_events
          ALTER COLUMN recipient_scout_id DROP NOT NULL,
          ADD COLUMN IF NOT EXISTS channel text NOT NULL DEFAULT 'IN_APP',
          ADD COLUMN IF NOT EXISTS referral_token text,
          ADD COLUMN IF NOT EXISTS idempotency_key text,
          ADD COLUMN IF NOT EXISTS upstream_referral_event_id uuid REFERENCES public.product_referral_events(id) ON DELETE SET NULL,
          ADD COLUMN IF NOT EXISTS ancestry_chain jsonb NOT NULL DEFAULT '[]'::jsonb,
          ADD COLUMN IF NOT EXISTS lifecycle_status text NOT NULL DEFAULT 'ACTIVE',
          ADD COLUMN IF NOT EXISTS delivery_status text NOT NULL DEFAULT 'DELIVERED',
          ADD COLUMN IF NOT EXISTS viewing_status text NOT NULL DEFAULT 'NOT_VIEWED',
          ADD COLUMN IF NOT EXISTS attribution_status text NOT NULL DEFAULT 'NOT_ESTABLISHED',
          ADD COLUMN IF NOT EXISTS message_moderation_status text NOT NULL DEFAULT 'APPROVED',
          ADD COLUMN IF NOT EXISTS archived_at timestamptz,
          ADD COLUMN IF NOT EXISTS withdrawn_at timestamptz,
          ADD COLUMN IF NOT EXISTS restricted_at timestamptz,
          ADD COLUMN IF NOT EXISTS restricted_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
          ADD COLUMN IF NOT EXISTS restriction_reason text,
          ADD COLUMN IF NOT EXISTS expiry_reminder_sent_at timestamptz;
      `);
      await executeSql(sql`
        UPDATE public.product_referral_events
        SET
          lifecycle_status = CASE
            WHEN status = 'expired' THEN 'EXPIRED'
            ELSE lifecycle_status
          END,
          viewing_status = CASE
            WHEN opened_at IS NOT NULL THEN 'VIEWED'
            ELSE viewing_status
          END,
          attribution_status = CASE
            WHEN status = 'converted' AND attribution_status = 'NOT_ESTABLISHED' THEN 'CONFIRMED'
            ELSE attribution_status
          END
        WHERE (status = 'expired' AND lifecycle_status = 'ACTIVE')
           OR (opened_at IS NOT NULL AND viewing_status = 'NOT_VIEWED')
           OR (status = 'converted' AND attribution_status = 'NOT_ESTABLISHED');
      `);
      await executeSql(sql`
        CREATE UNIQUE INDEX IF NOT EXISTS idx_product_referral_events_token_unique
          ON public.product_referral_events(referral_token)
          WHERE referral_token IS NOT NULL;
      `);
      await executeSql(sql`
        CREATE UNIQUE INDEX IF NOT EXISTS idx_product_referral_events_sender_idempotency
          ON public.product_referral_events(sender_scout_id, idempotency_key)
          WHERE idempotency_key IS NOT NULL;
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_product_referral_events_sender_created
          ON public.product_referral_events(sender_scout_id, created_at DESC);
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_product_referral_events_recipient_created
          ON public.product_referral_events(recipient_scout_id, lifecycle_status, created_at DESC);
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.referral_recipients (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          referral_event_id uuid NOT NULL REFERENCES public.product_referral_events(id) ON DELETE CASCADE,
          recipient_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
          claim_source text NOT NULL DEFAULT 'LINK_VISIT',
          first_opened_at timestamptz NOT NULL DEFAULT now(),
          last_opened_at timestamptz NOT NULL DEFAULT now(),
          viewing_status text NOT NULL DEFAULT 'VIEWED',
          attribution_status text NOT NULL DEFAULT 'NOT_ESTABLISHED',
          archived_at timestamptz,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE UNIQUE INDEX IF NOT EXISTS idx_referral_recipients_event_user_unique
          ON public.referral_recipients(referral_event_id, recipient_user_id);
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_referral_recipients_user_created
          ON public.referral_recipients(recipient_user_id, created_at DESC);
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.referral_deliveries (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          referral_event_id uuid NOT NULL REFERENCES public.product_referral_events(id) ON DELETE CASCADE,
          recipient_user_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
          channel text NOT NULL,
          idempotency_key text NOT NULL UNIQUE,
          attempt_number integer NOT NULL DEFAULT 1,
          max_attempts integer NOT NULL DEFAULT 3,
          status text NOT NULL DEFAULT 'PENDING',
          failure_classification text,
          failure_reason text,
          next_retry_at timestamptz,
          delivered_at timestamptz,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_referral_deliveries_retry
          ON public.referral_deliveries(status, next_retry_at);
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.referral_views (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          referral_event_id uuid NOT NULL REFERENCES public.product_referral_events(id) ON DELETE CASCADE,
          viewer_user_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
          session_key text NOT NULL,
          user_agent text,
          is_authenticated boolean NOT NULL DEFAULT false,
          is_unique_session_view boolean NOT NULL DEFAULT true,
          is_unique_event_view boolean NOT NULL DEFAULT false,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_referral_views_event_session
          ON public.referral_views(referral_event_id, session_key, created_at DESC);
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.referral_forwarding_events (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          referral_event_id uuid NOT NULL REFERENCES public.product_referral_events(id) ON DELETE CASCADE,
          forwarded_by_user_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
          share_channel text NOT NULL DEFAULT 'copy_link',
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_referral_forwarding_event_created
          ON public.referral_forwarding_events(referral_event_id, created_at DESC);
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.referral_status_history (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          referral_event_id uuid NOT NULL REFERENCES public.product_referral_events(id) ON DELETE CASCADE,
          actor_user_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
          dimension text NOT NULL,
          previous_status text,
          new_status text NOT NULL,
          reason text,
          metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_referral_status_history_event_created
          ON public.referral_status_history(referral_event_id, created_at DESC);
      `);
      await executeSql(sql`
        DO $$
        BEGIN
          IF EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'data_retention_schedule'
              AND column_name = 'table_name'
          ) THEN
            INSERT INTO public.data_retention_schedule (table_name, retention_days, legal_basis, purge_action) VALUES
              ('referral_views', 365, 'NDPA operational analytics & view deduplication retention (12 months)', 'DELETE'),
              ('referral_deliveries', 365, 'Operational referral delivery diagnostics retention (12 months)', 'DELETE'),
              ('product_referral_messages', 730, 'Personal referral message retention (24 months post-expiry/withdrawal)', 'ANONYMIZE')
            ON CONFLICT (table_name) DO NOTHING;
          ELSIF EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'data_retention_schedule'
              AND column_name = 'record_category'
          ) THEN
            INSERT INTO public.data_retention_schedule (
              record_category, retention_period_days, retention_policy_label, legal_or_operational_basis, auto_purge_enabled
            ) VALUES
              ('REFERRAL_VIEWS', 365, '12 months', 'NDPA operational analytics & view deduplication retention (12 months)', TRUE),
              ('REFERRAL_DELIVERIES', 365, '12 months', 'Operational referral delivery diagnostics retention (12 months)', TRUE),
              ('PRODUCT_REFERRAL_MESSAGES', 730, '24 months post-expiry/withdrawal', 'Personal referral message retention (24 months post-expiry/withdrawal)', FALSE)
            ON CONFLICT (record_category) DO NOTHING;
          END IF;
        END $$;
      `);
      await ensureAttributionAndCommissionTables(executeSql);
    })().catch((err) => {
      globalForDdl.__nsCommerceTablesReady = undefined;
      throw err;
    });
  }
  await globalForDdl.__nsCommerceTablesReady;
}
