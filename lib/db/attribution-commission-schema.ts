// NS-G14, NS-G15 & NS-PRD13-001..020: Additive Blueprint Part G & PRD Module 13 PostgreSQL Schema
import {
  pgTable,
  uuid,
  text,
  integer,
  bigint,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
  check,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { users } from './schema';
import {
  checkoutSessions,
  marketplaceOrders,
  productListings,
  productReferralEvents,
} from './commerce-schema';

// NS-PRD13-002 (2.4.B): Unique immutable Scout recruitment referral codes
export const scoutReferralCodes = pgTable('scout_referral_codes', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'restrict' }),
  code: text('code').notNull().unique(),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-G14.1..G14.2: Authoritative Purchase Attribution Domain (per checkout item / order item)
export const purchaseAttributions = pgTable('purchase_attributions', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderId: text('order_id').references(() => marketplaceOrders.id, { onDelete: 'restrict' }),
  orderItemId: text('order_item_id'),
  checkoutSessionId: text('checkout_session_id').references(() => checkoutSessions.id, {
    onDelete: 'set null',
  }),
  referralEventId: uuid('referral_event_id').references(() => productReferralEvents.id, {
    onDelete: 'restrict',
  }),
  productId: text('product_id').notNull(),
  productListingId: text('product_listing_id')
    .notNull()
    .references(() => productListings.id, { onDelete: 'restrict' }),
  buyerId: uuid('buyer_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  directReferrerId: uuid('direct_referrer_id').references(() => users.id, {
    onDelete: 'restrict',
  }),
  purchaseOriginType: text('purchase_origin_type').notNull(), // 'DIRECT' | 'REFERRAL_GENERATED'
  ruleVersion: text('rule_version').notNull(),
  attributionStatus: text('attribution_status').default('CANDIDATE').notNull(), // 'CANDIDATE' | 'PROTECTED' | 'CONFIRMED' | 'RELEASED' | 'CANCELLED' | 'EXPIRED' | 'INVALIDATED' | 'DISPUTED' | 'CORRECTED'
  referralAncestrySnapshot: jsonb('referral_ancestry_snapshot')
    .$type<Array<{ generation: number; scoutId: string; handle: string; eventId?: string | null }>>()
    .default([])
    .notNull(),
  fullAncestryDepth: integer('full_ancestry_depth').default(0).notNull(),
  idempotencyKey: text('idempotency_key').unique(),
  attributionTimestamp: timestamp('attribution_timestamp', { withTimezone: true })
    .defaultNow()
    .notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  protectionExpiresAt: timestamp('protection_expires_at', { withTimezone: true }),
  metadata: jsonb('metadata').$type<Record<string, unknown>>().default({}).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-G14.5: Append-only Attribution Audit Trail Events
export const purchaseAttributionEvents = pgTable('purchase_attribution_events', {
  id: uuid('id').defaultRandom().primaryKey(),
  attributionId: uuid('attribution_id')
    .notNull()
    .references(() => purchaseAttributions.id, { onDelete: 'restrict' }),
  actorUserId: uuid('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
  eventType: text('event_type').notNull(), // 'ESTABLISHED' | 'VALIDATED' | 'PROTECTED' | 'CONFIRMED' | 'RELEASED' | 'CANCELLED' | 'EXPIRED' | 'INVALIDATED' | 'DISPUTED' | 'CORRECTED' | 'ORDER_LINKED'
  previousStatus: text('previous_status'),
  newStatus: text('new_status').notNull(),
  reason: text('reason'),
  metadata: jsonb('metadata').$type<Record<string, unknown>>().default({}).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-G9.7 & NS-G14.3: Append-only Maker-Checker Attribution Corrections
export const attributionCorrections = pgTable(
  'attribution_corrections',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    attributionId: uuid('attribution_id')
      .notNull()
      .references(() => purchaseAttributions.id, { onDelete: 'restrict' }),
    orderId: text('order_id').references(() => marketplaceOrders.id, { onDelete: 'restrict' }),
    originalReferralEventId: uuid('original_referral_event_id'),
    correctedReferralEventId: uuid('corrected_referral_event_id'),
    originalOriginType: text('original_origin_type').notNull(),
    correctedOriginType: text('corrected_origin_type').notNull(),
    originalSnapshot: jsonb('original_snapshot').$type<Record<string, unknown>>().notNull(),
    correctedSnapshot: jsonb('corrected_snapshot').$type<Record<string, unknown>>().notNull(),
    reason: text('reason').notNull(),
    evidencePaths: jsonb('evidence_paths').$type<string[]>().default([]).notNull(),
    status: text('status').default('PENDING').notNull(), // 'PENDING' | 'APPROVED' | 'REJECTED'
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
      'attr_correction_distinct_officers',
      sql`${table.checkerId} IS NULL OR ${table.makerId} <> ${table.checkerId}`
    ),
  ]
);

// NS-PRD13-002 (2.12): Immutable Transaction-Level Referral Ancestry Snapshots (retains unlimited full depth)
export const referralAncestrySnapshots = pgTable('referral_ancestry_snapshots', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderId: text('order_id')
    .notNull()
    .unique()
    .references(() => marketplaceOrders.id, { onDelete: 'restrict' }),
  attributionId: uuid('attribution_id').references(() => purchaseAttributions.id, {
    onDelete: 'restrict',
  }),
  referralEventId: uuid('referral_event_id').references(() => productReferralEvents.id, {
    onDelete: 'restrict',
  }),
  anchorType: text('anchor_type').default('PRODUCT_REFERRAL_CHAIN').notNull(),
  anchorScoutId: uuid('anchor_scout_id').references(() => users.id, { onDelete: 'restrict' }),
  buyerScoutId: uuid('buyer_scout_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  ancestryNodes: jsonb('ancestry_nodes')
    .$type<Array<{ generation: number; scoutId: string; handle: string; eventId?: string | null }>>()
    .default([])
    .notNull(),
  fullDepth: integer('full_depth').default(0).notNull(),
  commissionableDepthCap: integer('commissionable_depth_cap').default(13).notNull(),
  ancestryVersion: text('ancestry_version').default('v1.0-product-chain').notNull(),
  scheduleVersion: text('schedule_version').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD13-004 (1.8 & 4.20): Version-Controlled Commission Schedules
export const referralCommissionSchedules = pgTable('referral_commission_schedules', {
  id: uuid('id').defaultRandom().primaryKey(),
  version: text('version').notNull().unique(),
  name: text('name').notNull(),
  marketplaceCommissionBps: integer('marketplace_commission_bps').default(1000).notNull(), // 10%
  referralPoolBps: integer('referral_pool_bps').default(2000).notNull(), // 20% of marketplace commission
  maxCommissionDepth: integer('max_commission_depth').default(13).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  effectiveFrom: timestamp('effective_from', { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const referralCommissionScheduleTiers = pgTable(
  'referral_commission_schedule_tiers',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    scheduleId: uuid('schedule_id')
      .notNull()
      .references(() => referralCommissionSchedules.id, { onDelete: 'cascade' }),
    minDepth: integer('min_depth').notNull(),
    maxDepth: integer('max_depth').notNull(),
    generation: integer('generation').notNull(),
    numerator: integer('numerator').notNull(),
    denominator: integer('denominator').notNull(),
    fractionLabel: text('fraction_label').notNull(),
  },
  (table) => [
    uniqueIndex('idx_schedule_tier_unique').on(
      table.scheduleId,
      table.minDepth,
      table.maxDepth,
      table.generation
    ),
  ]
);

// NS-PRD13-003 (3.18): Version-Controlled Eligibility Rules
export const referralEligibilityRules = pgTable('referral_eligibility_rules', {
  id: uuid('id').defaultRandom().primaryKey(),
  version: text('version').notNull().unique(),
  description: text('description').notNull(),
  rulesJson: jsonb('rules_json').$type<Record<string, unknown>>().notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  effectiveFrom: timestamp('effective_from', { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD13-004 (4.14 & 4.19): Idempotent Transaction-Level Commission Calculations
export const referralCommissionCalculations = pgTable('referral_commission_calculations', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderId: text('order_id')
    .notNull()
    .unique()
    .references(() => marketplaceOrders.id, { onDelete: 'restrict' }),
  attributionId: uuid('attribution_id').references(() => purchaseAttributions.id, {
    onDelete: 'restrict',
  }),
  ancestrySnapshotId: uuid('ancestry_snapshot_id').references(() => referralAncestrySnapshots.id, {
    onDelete: 'restrict',
  }),
  anchorScoutId: uuid('anchor_scout_id').references(() => users.id, { onDelete: 'restrict' }),
  idempotencyKey: text('idempotency_key').notNull().unique(),
  eligibleMerchandiseKobo: bigint('eligible_merchandise_kobo', { mode: 'number' }).notNull(),
  marketplaceCommissionKobo: bigint('marketplace_commission_kobo', { mode: 'number' }).notNull(),
  referralPoolKobo: bigint('referral_pool_kobo', { mode: 'number' }).notNull(),
  totalAllocatedKobo: bigint('total_allocated_kobo', { mode: 'number' }).notNull(),
  totalHeldKobo: bigint('total_held_kobo', { mode: 'number' }).default(0).notNull(),
  undistributedBalanceKobo: bigint('undistributed_balance_kobo', { mode: 'number' }).notNull(),
  actualAncestryDepth: integer('actual_ancestry_depth').notNull(),
  scheduleName: text('schedule_name').notNull(),
  scheduleVersion: text('schedule_version').notNull(),
  eligibilityRuleVersion: text('eligibility_rule_version').notNull(),
  marketplacePolicyVersion: text('marketplace_policy_version').default('v1.0-90-10').notNull(),
  engineVersion: text('engine_version').default('v4.0-13G-2026.11').notNull(),
  processingStatus: text('processing_status').default('POSTED').notNull(), // 'POSTED' | 'PARTIALLY_REVERSED' | 'REVERSED' | 'RECONCILED'
  calculatedAt: timestamp('calculated_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD13-004 (4.20): Individual Beneficiary Allocations per Calculation
export const referralCommissionAllocations = pgTable(
  'referral_commission_allocations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    calculationId: uuid('calculation_id')
      .notNull()
      .references(() => referralCommissionCalculations.id, { onDelete: 'restrict' }),
    orderId: text('order_id')
      .notNull()
      .references(() => marketplaceOrders.id, { onDelete: 'restrict' }),
    beneficiaryScoutId: uuid('beneficiary_scout_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    generation: integer('generation').notNull(),
    fractionLabel: text('fraction_label').notNull(),
    numerator: integer('numerator').notNull(),
    denominator: integer('denominator').notNull(),
    grossCalculatedKobo: bigint('gross_calculated_kobo', { mode: 'number' }).notNull(),
    payableAmountKobo: bigint('payable_amount_kobo', { mode: 'number' }).notNull(),
    ledgerReference: text('ledger_reference'),
    eligibilityOutcome: text('eligibility_outcome').notNull(), // 'ELIGIBLE' | 'ON_HOLD' | 'INELIGIBLE'
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('idx_comm_alloc_calc_gen_unique').on(table.calculationId, table.generation),
  ]
);

// NS-PRD13-003 (3.16 & 3.18): Per-Generation Auditable Eligibility Assessments
export const referralCommissionAssessments = pgTable('referral_commission_assessments', {
  id: uuid('id').defaultRandom().primaryKey(),
  calculationId: uuid('calculation_id').references(() => referralCommissionCalculations.id, {
    onDelete: 'restrict',
  }),
  orderId: text('order_id')
    .notNull()
    .references(() => marketplaceOrders.id, { onDelete: 'restrict' }),
  beneficiaryScoutId: uuid('beneficiary_scout_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  generation: integer('generation').notNull(),
  eligibilityResult: text('eligibility_result').notNull(), // 'ELIGIBLE' | 'ON_HOLD' | 'INELIGIBLE'
  accountStatusAtAssessment: text('account_status_at_assessment').notNull(),
  decisionReason: text('decision_reason').notNull(),
  ruleVersion: text('rule_version').notNull(),
  reviewReference: text('review_reference'),
  assessedAt: timestamp('assessed_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD13-004 (4.16): Append-only Partial/Full Refund Commission Reversals
export const referralCommissionReversals = pgTable('referral_commission_reversals', {
  id: uuid('id').defaultRandom().primaryKey(),
  calculationId: uuid('calculation_id')
    .notNull()
    .references(() => referralCommissionCalculations.id, { onDelete: 'restrict' }),
  orderId: text('order_id')
    .notNull()
    .references(() => marketplaceOrders.id, { onDelete: 'restrict' }),
  beneficiaryScoutId: uuid('beneficiary_scout_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  generation: integer('generation').notNull(),
  originalLedgerReference: text('original_ledger_reference').notNull(),
  reversalLedgerReference: text('reversal_ledger_reference').notNull().unique(),
  refundReference: text('refund_reference').notNull(),
  originalCommissionKobo: bigint('original_commission_kobo', { mode: 'number' }).notNull(),
  revisedCommissionKobo: bigint('revised_commission_kobo', { mode: 'number' }).notNull(),
  amountReversedKobo: bigint('amount_reversed_kobo', { mode: 'number' }).notNull(),
  recoveryMode: text('recovery_mode').notNull(), // 'LEDGER_REVERSAL' | 'PAYOUT_OFFSET'
  reason: text('reason').notNull(),
  actorUserId: uuid('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD13-003 (3.14): Append-only Recovery Obligations for Already-Paid Refunded Commissions (never negative wallet)
export const commissionPayoutOffsets = pgTable('commission_payout_offsets', {
  id: uuid('id').defaultRandom().primaryKey(),
  beneficiaryScoutId: uuid('beneficiary_scout_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  reversalId: uuid('reversal_id')
    .notNull()
    .references(() => referralCommissionReversals.id, { onDelete: 'restrict' }),
  orderId: text('order_id')
    .notNull()
    .references(() => marketplaceOrders.id, { onDelete: 'restrict' }),
  originalAmountKobo: bigint('original_amount_kobo', { mode: 'number' }).notNull(),
  remainingAmountKobo: bigint('remaining_amount_kobo', { mode: 'number' }).notNull(),
  status: text('status').default('PAYOUT_OFFSET_PENDING').notNull(), // 'PAYOUT_OFFSET_PENDING' | 'PARTIALLY_SETTLED' | 'SETTLED' | 'WAIVED'
  reason: text('reason').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-PRD13-003 (3.13): Per-Commission Temporary Withholding Holds
export const referralCommissionHolds = pgTable('referral_commission_holds', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderId: text('order_id').references(() => marketplaceOrders.id, { onDelete: 'restrict' }),
  ledgerReference: text('ledger_reference'),
  beneficiaryScoutId: uuid('beneficiary_scout_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  reason: text('reason').notNull(),
  holdType: text('hold_type').default('FRAUD_REVIEW').notNull(), // 'FRAUD_REVIEW' | 'ACCOUNT_SUSPENSION_REVIEW' | 'DISPUTE' | 'CHARGEBACK'
  status: text('status').default('ACTIVE').notNull(), // 'ACTIVE' | 'RELEASED' | 'FORFEITED'
  placedBy: uuid('placed_by').references(() => users.id, { onDelete: 'set null' }),
  resolvedBy: uuid('resolved_by').references(() => users.id, { onDelete: 'set null' }),
  resolutionNotes: text('resolution_notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  resolvedAt: timestamp('resolved_at', { withTimezone: true }),
});

// NS-PRD13-003 (3.7 & 3.18): Permanent or Scoped Commission Disqualifications
export const referralCommissionDisqualifications = pgTable(
  'referral_commission_disqualifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    scoutUserId: uuid('scout_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    reason: text('reason').notNull(),
    scope: text('scope').default('PROGRAMME').notNull(), // 'PROGRAMME' | 'TEMPORARY'
    status: text('status').default('ACTIVE').notNull(), // 'ACTIVE' | 'LIFTED'
    imposedBy: uuid('imposed_by')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    liftedBy: uuid('lifted_by').references(() => users.id, { onDelete: 'set null' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    liftedAt: timestamp('lifted_at', { withTimezone: true }),
  }
);

// NS-PRD13-003 (3.17) & NS-G13.6: Commission Eligibility Appeals & Attribution Disputes
export const referralCommissionAppeals = pgTable(
  'referral_commission_appeals',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    appellantUserId: uuid('appellant_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    appealType: text('appeal_type').notNull(), // 'COMMISSION_ELIGIBILITY' | 'ATTRIBUTION_DISPUTE'
    orderId: text('order_id').references(() => marketplaceOrders.id, { onDelete: 'restrict' }),
    attributionId: uuid('attribution_id').references(() => purchaseAttributions.id, {
      onDelete: 'restrict',
    }),
    ledgerReference: text('ledger_reference'),
    originalAssessorId: uuid('original_assessor_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    reason: text('reason').notNull(),
    evidencePaths: jsonb('evidence_paths').$type<string[]>().default([]).notNull(),
    status: text('status').default('OPEN').notNull(), // 'OPEN' | 'UNDER_REVIEW' | 'UPHELD' | 'OVERTURNED' | 'DISMISSED'
    slaDueAt: timestamp('sla_due_at', { withTimezone: true }).notNull(),
    reviewerId: uuid('reviewer_id').references(() => users.id, { onDelete: 'set null' }),
    decisionNotes: text('decision_notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    resolvedAt: timestamp('resolved_at', { withTimezone: true }),
  },
  (table) => [
    check(
      'comm_appeal_distinct_reviewer',
      sql`${table.reviewerId} IS NULL OR ${table.originalAssessorId} IS NULL OR ${table.reviewerId} <> ${table.originalAssessorId}`
    ),
  ]
);

// NS-PRD13-004 (4.21): Automated Daily / Monthly / Transaction Reconciliation Reports
export const referralCommissionReconciliations = pgTable('referral_commission_reconciliations', {
  id: uuid('id').defaultRandom().primaryKey(),
  reportType: text('report_type').notNull(), // 'TRANSACTION' | 'DAILY' | 'MONTHLY'
  periodStart: timestamp('period_start', { withTimezone: true }).notNull(),
  periodEnd: timestamp('period_end', { withTimezone: true }).notNull(),
  eligibleMarketplaceCommissionKobo: bigint('eligible_marketplace_commission_kobo', {
    mode: 'number',
  }).notNull(),
  referralPoolGeneratedKobo: bigint('referral_pool_generated_kobo', { mode: 'number' }).notNull(),
  allocatedKobo: bigint('allocated_kobo', { mode: 'number' }).notNull(),
  pendingKobo: bigint('pending_kobo', { mode: 'number' }).notNull(),
  availableKobo: bigint('available_kobo', { mode: 'number' }).notNull(),
  onHoldKobo: bigint('on_hold_kobo', { mode: 'number' }).notNull(),
  paidKobo: bigint('paid_kobo', { mode: 'number' }).notNull(),
  reversedKobo: bigint('reversed_kobo', { mode: 'number' }).notNull(),
  undistributedPoolKobo: bigint('undistributed_pool_kobo', { mode: 'number' }).notNull(),
  discrepancyKobo: bigint('discrepancy_kobo', { mode: 'number' }).default(0).notNull(),
  status: text('status').default('BALANCED').notNull(), // 'BALANCED' | 'EXCEPTION'
  notes: text('notes'),
  runBy: uuid('run_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// NS-G13.2..G13.4 & NS-PRD13-003 (3.12): Fraud & Manipulation Alerts
export const referralFraudAlerts = pgTable('referral_fraud_alerts', {
  id: uuid('id').defaultRandom().primaryKey(),
  signalType: text('signal_type').notNull(), // 'SELF_REFERRAL' | 'CIRCULAR_ANCESTRY' | 'SHARED_DEVICE_IP' | 'RELATED_ACCOUNT' | 'HIGH_VELOCITY_REFUND'
  riskScore: integer('risk_score').notNull(),
  severity: text('severity').notNull(), // 'LOW' | 'MEDIUM' | 'HIGH'
  orderId: text('order_id').references(() => marketplaceOrders.id, { onDelete: 'set null' }),
  attributionId: uuid('attribution_id').references(() => purchaseAttributions.id, {
    onDelete: 'set null',
  }),
  referralEventId: uuid('referral_event_id').references(() => productReferralEvents.id, {
    onDelete: 'set null',
  }),
  subjectUserId: uuid('subject_user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  details: jsonb('details').$type<Record<string, unknown>>().default({}).notNull(),
  status: text('status').default('OPEN').notNull(), // 'OPEN' | 'UNDER_REVIEW' | 'CLEARED' | 'CONFIRMED_FRAUD'
  reviewedBy: uuid('reviewed_by').references(() => users.id, { onDelete: 'set null' }),
  reviewNotes: text('review_notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  resolvedAt: timestamp('resolved_at', { withTimezone: true }),
});

const globalForPartGDdl = globalThis as unknown as {
  __nsPartGAndM13TablesReady?: Promise<void>;
};

export async function ensureAttributionAndCommissionTables(
  executeSql: (query: ReturnType<typeof sql>) => Promise<unknown>
): Promise<void> {
  if (!globalForPartGDdl.__nsPartGAndM13TablesReady) {
    globalForPartGDdl.__nsPartGAndM13TablesReady = (async () => {
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.scout_referral_codes (
          user_id uuid PRIMARY KEY REFERENCES public.users(id) ON DELETE RESTRICT,
          code text NOT NULL UNIQUE,
          is_active boolean NOT NULL DEFAULT true,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.purchase_attributions (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id text REFERENCES public.marketplace_orders(id) ON DELETE RESTRICT,
          order_item_id text,
          checkout_session_id text REFERENCES public.checkout_sessions(id) ON DELETE SET NULL,
          referral_event_id uuid REFERENCES public.product_referral_events(id) ON DELETE RESTRICT,
          product_id text NOT NULL,
          product_listing_id text NOT NULL REFERENCES public.product_listings(id) ON DELETE RESTRICT,
          buyer_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          direct_referrer_id uuid REFERENCES public.users(id) ON DELETE RESTRICT,
          purchase_origin_type text NOT NULL,
          rule_version text NOT NULL,
          attribution_status text NOT NULL DEFAULT 'CANDIDATE',
          referral_ancestry_snapshot jsonb NOT NULL DEFAULT '[]'::jsonb,
          full_ancestry_depth integer NOT NULL DEFAULT 0,
          idempotency_key text UNIQUE,
          attribution_timestamp timestamptz NOT NULL DEFAULT now(),
          expires_at timestamptz,
          protection_expires_at timestamptz,
          metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_purchase_attributions_buyer_listing
          ON public.purchase_attributions(buyer_id, product_listing_id, attribution_status, created_at DESC);
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_purchase_attributions_order
          ON public.purchase_attributions(order_id);
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.purchase_attribution_events (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          attribution_id uuid NOT NULL REFERENCES public.purchase_attributions(id) ON DELETE RESTRICT,
          actor_user_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
          event_type text NOT NULL,
          previous_status text,
          new_status text NOT NULL,
          reason text,
          metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_purchase_attr_events_attr
          ON public.purchase_attribution_events(attribution_id, created_at DESC);
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.attribution_corrections (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          attribution_id uuid NOT NULL REFERENCES public.purchase_attributions(id) ON DELETE RESTRICT,
          order_id text REFERENCES public.marketplace_orders(id) ON DELETE RESTRICT,
          original_referral_event_id uuid,
          corrected_referral_event_id uuid,
          original_origin_type text NOT NULL,
          corrected_origin_type text NOT NULL,
          original_snapshot jsonb NOT NULL,
          corrected_snapshot jsonb NOT NULL,
          reason text NOT NULL,
          evidence_paths jsonb NOT NULL DEFAULT '[]'::jsonb,
          status text NOT NULL DEFAULT 'PENDING',
          maker_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          checker_id uuid REFERENCES public.users(id) ON DELETE RESTRICT,
          checker_notes text,
          created_at timestamptz NOT NULL DEFAULT now(),
          decided_at timestamptz,
          CONSTRAINT attr_correction_distinct_officers CHECK (checker_id IS NULL OR maker_id <> checker_id)
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.referral_ancestry_snapshots (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id text NOT NULL UNIQUE REFERENCES public.marketplace_orders(id) ON DELETE RESTRICT,
          attribution_id uuid REFERENCES public.purchase_attributions(id) ON DELETE RESTRICT,
          referral_event_id uuid REFERENCES public.product_referral_events(id) ON DELETE RESTRICT,
          anchor_type text NOT NULL DEFAULT 'PRODUCT_REFERRAL_CHAIN',
          anchor_scout_id uuid REFERENCES public.users(id) ON DELETE RESTRICT,
          buyer_scout_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          ancestry_nodes jsonb NOT NULL DEFAULT '[]'::jsonb,
          full_depth integer NOT NULL DEFAULT 0,
          commissionable_depth_cap integer NOT NULL DEFAULT 13,
          ancestry_version text NOT NULL DEFAULT 'v1.0-product-chain',
          schedule_version text NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.referral_commission_schedules (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          version text NOT NULL UNIQUE,
          name text NOT NULL,
          marketplace_commission_bps integer NOT NULL DEFAULT 1000,
          referral_pool_bps integer NOT NULL DEFAULT 2000,
          max_commission_depth integer NOT NULL DEFAULT 13,
          is_active boolean NOT NULL DEFAULT true,
          effective_from timestamptz NOT NULL DEFAULT now(),
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.referral_commission_schedule_tiers (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          schedule_id uuid NOT NULL REFERENCES public.referral_commission_schedules(id) ON DELETE CASCADE,
          min_depth integer NOT NULL,
          max_depth integer NOT NULL,
          generation integer NOT NULL,
          numerator integer NOT NULL,
          denominator integer NOT NULL,
          fraction_label text NOT NULL,
          CONSTRAINT idx_schedule_tier_unique UNIQUE (schedule_id, min_depth, max_depth, generation)
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.referral_eligibility_rules (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          version text NOT NULL UNIQUE,
          description text NOT NULL,
          rules_json jsonb NOT NULL,
          is_active boolean NOT NULL DEFAULT true,
          effective_from timestamptz NOT NULL DEFAULT now(),
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.referral_commission_calculations (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id text NOT NULL UNIQUE REFERENCES public.marketplace_orders(id) ON DELETE RESTRICT,
          attribution_id uuid REFERENCES public.purchase_attributions(id) ON DELETE RESTRICT,
          ancestry_snapshot_id uuid REFERENCES public.referral_ancestry_snapshots(id) ON DELETE RESTRICT,
          anchor_scout_id uuid REFERENCES public.users(id) ON DELETE RESTRICT,
          idempotency_key text NOT NULL UNIQUE,
          eligible_merchandise_kobo bigint NOT NULL,
          marketplace_commission_kobo bigint NOT NULL,
          referral_pool_kobo bigint NOT NULL,
          total_allocated_kobo bigint NOT NULL,
          total_held_kobo bigint NOT NULL DEFAULT 0,
          undistributed_balance_kobo bigint NOT NULL,
          actual_ancestry_depth integer NOT NULL,
          schedule_name text NOT NULL,
          schedule_version text NOT NULL,
          eligibility_rule_version text NOT NULL,
          marketplace_policy_version text NOT NULL DEFAULT 'v1.0-90-10',
          engine_version text NOT NULL DEFAULT 'v4.0-13G-2026.11',
          processing_status text NOT NULL DEFAULT 'POSTED',
          calculated_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.referral_commission_allocations (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          calculation_id uuid NOT NULL REFERENCES public.referral_commission_calculations(id) ON DELETE RESTRICT,
          order_id text NOT NULL REFERENCES public.marketplace_orders(id) ON DELETE RESTRICT,
          beneficiary_scout_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          generation integer NOT NULL,
          fraction_label text NOT NULL,
          numerator integer NOT NULL,
          denominator integer NOT NULL,
          gross_calculated_kobo bigint NOT NULL,
          payable_amount_kobo bigint NOT NULL,
          ledger_reference text,
          eligibility_outcome text NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now(),
          CONSTRAINT idx_comm_alloc_calc_gen_unique UNIQUE (calculation_id, generation)
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.referral_commission_assessments (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          calculation_id uuid REFERENCES public.referral_commission_calculations(id) ON DELETE RESTRICT,
          order_id text NOT NULL REFERENCES public.marketplace_orders(id) ON DELETE RESTRICT,
          beneficiary_scout_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          generation integer NOT NULL,
          eligibility_result text NOT NULL,
          account_status_at_assessment text NOT NULL,
          decision_reason text NOT NULL,
          rule_version text NOT NULL,
          review_reference text,
          assessed_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_comm_assessments_order
          ON public.referral_commission_assessments(order_id, generation);
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.referral_commission_reversals (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          calculation_id uuid NOT NULL REFERENCES public.referral_commission_calculations(id) ON DELETE RESTRICT,
          order_id text NOT NULL REFERENCES public.marketplace_orders(id) ON DELETE RESTRICT,
          beneficiary_scout_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          generation integer NOT NULL,
          original_ledger_reference text NOT NULL,
          reversal_ledger_reference text NOT NULL UNIQUE,
          refund_reference text NOT NULL,
          original_commission_kobo bigint NOT NULL,
          revised_commission_kobo bigint NOT NULL,
          amount_reversed_kobo bigint NOT NULL,
          recovery_mode text NOT NULL,
          reason text NOT NULL,
          actor_user_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.commission_payout_offsets (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          beneficiary_scout_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          reversal_id uuid NOT NULL REFERENCES public.referral_commission_reversals(id) ON DELETE RESTRICT,
          order_id text NOT NULL REFERENCES public.marketplace_orders(id) ON DELETE RESTRICT,
          original_amount_kobo bigint NOT NULL,
          remaining_amount_kobo bigint NOT NULL,
          status text NOT NULL DEFAULT 'PAYOUT_OFFSET_PENDING',
          reason text NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE INDEX IF NOT EXISTS idx_comm_offsets_user_status
          ON public.commission_payout_offsets(beneficiary_scout_id, status);
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.referral_commission_holds (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id text REFERENCES public.marketplace_orders(id) ON DELETE RESTRICT,
          ledger_reference text,
          beneficiary_scout_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          reason text NOT NULL,
          hold_type text NOT NULL DEFAULT 'FRAUD_REVIEW',
          status text NOT NULL DEFAULT 'ACTIVE',
          placed_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
          resolved_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
          resolution_notes text,
          created_at timestamptz NOT NULL DEFAULT now(),
          resolved_at timestamptz
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.referral_commission_disqualifications (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          scout_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          reason text NOT NULL,
          scope text NOT NULL DEFAULT 'PROGRAMME',
          status text NOT NULL DEFAULT 'ACTIVE',
          imposed_by uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          lifted_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
          expires_at timestamptz,
          created_at timestamptz NOT NULL DEFAULT now(),
          lifted_at timestamptz
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.referral_commission_appeals (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          appellant_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          appeal_type text NOT NULL,
          order_id text REFERENCES public.marketplace_orders(id) ON DELETE RESTRICT,
          attribution_id uuid REFERENCES public.purchase_attributions(id) ON DELETE RESTRICT,
          ledger_reference text,
          original_assessor_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
          reason text NOT NULL,
          evidence_paths jsonb NOT NULL DEFAULT '[]'::jsonb,
          status text NOT NULL DEFAULT 'OPEN',
          sla_due_at timestamptz NOT NULL,
          reviewer_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
          decision_notes text,
          created_at timestamptz NOT NULL DEFAULT now(),
          resolved_at timestamptz,
          CONSTRAINT comm_appeal_distinct_reviewer CHECK (reviewer_id IS NULL OR original_assessor_id IS NULL OR reviewer_id <> original_assessor_id)
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.referral_commission_reconciliations (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          report_type text NOT NULL,
          period_start timestamptz NOT NULL,
          period_end timestamptz NOT NULL,
          eligible_marketplace_commission_kobo bigint NOT NULL,
          referral_pool_generated_kobo bigint NOT NULL,
          allocated_kobo bigint NOT NULL,
          pending_kobo bigint NOT NULL,
          available_kobo bigint NOT NULL,
          on_hold_kobo bigint NOT NULL,
          paid_kobo bigint NOT NULL,
          reversed_kobo bigint NOT NULL,
          undistributed_pool_kobo bigint NOT NULL,
          discrepancy_kobo bigint NOT NULL DEFAULT 0,
          status text NOT NULL DEFAULT 'BALANCED',
          notes text,
          run_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await executeSql(sql`
        CREATE TABLE IF NOT EXISTS public.referral_fraud_alerts (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          signal_type text NOT NULL,
          risk_score integer NOT NULL,
          severity text NOT NULL,
          order_id text REFERENCES public.marketplace_orders(id) ON DELETE SET NULL,
          attribution_id uuid REFERENCES public.purchase_attributions(id) ON DELETE SET NULL,
          referral_event_id uuid REFERENCES public.product_referral_events(id) ON DELETE SET NULL,
          subject_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
          details jsonb NOT NULL DEFAULT '{}'::jsonb,
          status text NOT NULL DEFAULT 'OPEN',
          reviewed_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
          review_notes text,
          created_at timestamptz NOT NULL DEFAULT now(),
          resolved_at timestamptz
        );
      `);

      // Seed version-controlled 13-tier commission schedule v4.0-13G-2026.11 idempotently
      await executeSql(sql`
        INSERT INTO public.referral_commission_schedules (
          version, name, marketplace_commission_bps, referral_pool_bps, max_commission_depth, is_active
        ) VALUES (
          'v4.0-13G-2026.11', 'NairaScout 13-Generation Referral Schedule v4.0', 1000, 2000, 13, true
        ) ON CONFLICT (version) DO NOTHING;
      `);
      await executeSql(sql`
        DO $$
        DECLARE sched_id uuid;
        BEGIN
          SELECT id INTO sched_id FROM public.referral_commission_schedules WHERE version = 'v4.0-13G-2026.11' LIMIT 1;
          IF sched_id IS NOT NULL THEN
            INSERT INTO public.referral_commission_schedule_tiers (schedule_id, min_depth, max_depth, generation, numerator, denominator, fraction_label) VALUES
              (sched_id, 1, 1, 1, 1, 2, '1/2'),
              (sched_id, 2, 2, 1, 1, 4, '1/4'),
              (sched_id, 2, 2, 2, 1, 5, '1/5'),
              (sched_id, 3, 3, 1, 1, 5, '1/5'),
              (sched_id, 3, 3, 2, 1, 6, '1/6'),
              (sched_id, 3, 3, 3, 1, 10, '1/10'),
              (sched_id, 4, 13, 1, 1, 6, '1/6'),
              (sched_id, 4, 13, 2, 1, 10, '1/10'),
              (sched_id, 4, 13, 3, 1, 20, '1/20'),
              (sched_id, 4, 13, 4, 1, 30, '1/30'),
              (sched_id, 4, 13, 5, 1, 40, '1/40'),
              (sched_id, 4, 13, 6, 1, 50, '1/50'),
              (sched_id, 4, 13, 7, 1, 60, '1/60'),
              (sched_id, 4, 13, 8, 1, 70, '1/70'),
              (sched_id, 4, 13, 9, 1, 80, '1/80'),
              (sched_id, 4, 13, 10, 1, 90, '1/90'),
              (sched_id, 4, 13, 11, 1, 100, '1/100'),
              (sched_id, 4, 13, 12, 1, 110, '1/110'),
              (sched_id, 4, 13, 13, 1, 120, '1/120')
            ON CONFLICT (schedule_id, min_depth, max_depth, generation) DO NOTHING;
          END IF;
        END $$;
      `);
      await executeSql(sql`
        INSERT INTO public.referral_eligibility_rules (version, description, rules_json, is_active) VALUES (
          'v1.0-m13-2026.12',
          'Product-referral chain attribution; inactive/non-selling eligible; RESTRICTED without referral restriction eligible; SUSPENDED/fraud held for review; CLOSED ineligible for new commissions.',
          '{"anchor":"PRODUCT_REFERRAL_CHAIN","maxCommissionDepth":13,"restrictedWithoutReferralRestrictionEligible":true,"suspendedTreatment":"ON_HOLD","fraudTreatment":"ON_HOLD","closedNewCommissionTreatment":"INELIGIBLE","payoutEligibilityPeriod":"PRECEDING_CALENDAR_MONTH","disputeWindowDays":14,"disputeSlaBusinessDays":5}'::jsonb,
          true
        ) ON CONFLICT (version) DO NOTHING;
      `);
    })().catch((err) => {
      globalForPartGDdl.__nsPartGAndM13TablesReady = undefined;
      throw err;
    });
  }
  await globalForPartGDdl.__nsPartGAndM13TablesReady;
}
