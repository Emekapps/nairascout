-- NS-SEL-001..158: Blueprint Part C & PRD Module 6
-- Seller Classification, Registration Drafts, Verification SLA/Resubmission,
-- Subscription Lifecycle, Proration Billing Ledger, Store Pause & Listing Withdrawal

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS seller_registration_draft jsonb;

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
  ADD COLUMN IF NOT EXISTS subscription_started_at timestamptz,
  ADD COLUMN IF NOT EXISTS grace_period_ends_at timestamptz,
  ADD COLUMN IF NOT EXISTS cancel_at_period_end boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS scheduled_downgrade_plan public.subscription_plan,
  ADD COLUMN IF NOT EXISTS scheduled_downgrade_retained_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS registration_draft jsonb;

ALTER TABLE public.verification_records
  ADD COLUMN IF NOT EXISTS classification text,
  ADD COLUMN IF NOT EXISTS document_type text,
  ADD COLUMN IF NOT EXISTS rejection_category text,
  ADD COLUMN IF NOT EXISTS resubmission_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS automated_status text,
  ADD COLUMN IF NOT EXISTS sla_due_at timestamptz,
  ADD COLUMN IF NOT EXISTS escalated_at timestamptz;

ALTER TABLE public.product_listings
  ADD COLUMN IF NOT EXISTS withdrawn_at timestamptz,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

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

CREATE INDEX IF NOT EXISTS idx_listing_pub_events_seller_month
  ON public.listing_publication_events(seller_profile_id, billing_month);

ALTER TABLE public.listing_publication_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS listing_pub_events_owner_or_admin_select ON public.listing_publication_events;
CREATE POLICY listing_pub_events_owner_or_admin_select
  ON public.listing_publication_events
  FOR SELECT
  USING (
    actor_user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.seller_profiles sp
      WHERE sp.id = seller_profile_id AND sp.owner_user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.platform_admin_roles par
      WHERE par.user_id = auth.uid()
    )
  );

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

ALTER TABLE public.seller_subscription_transactions
  ADD COLUMN IF NOT EXISTS operation text NOT NULL DEFAULT 'PURCHASE',
  ADD COLUMN IF NOT EXISTS prorated_credit_kobo bigint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS payment_provider text NOT NULL DEFAULT 'INTERNAL',
  ADD COLUMN IF NOT EXISTS billing_period_start timestamptz,
  ADD COLUMN IF NOT EXISTS billing_period_end timestamptz;

UPDATE public.seller_subscription_transactions
SET from_plan = 'STARTER'
WHERE from_plan IS NULL;

ALTER TABLE public.seller_subscription_transactions
  ALTER COLUMN idempotency_key DROP NOT NULL;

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

CREATE UNIQUE INDEX IF NOT EXISTS seller_sub_tx_idempotency_unique
  ON public.seller_subscription_transactions(idempotency_key);

ALTER TABLE public.seller_subscription_transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS seller_sub_tx_owner_or_admin_select ON public.seller_subscription_transactions;
CREATE POLICY seller_sub_tx_owner_or_admin_select
  ON public.seller_subscription_transactions
  FOR SELECT
  USING (
    actor_user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.seller_profiles sp
      WHERE sp.id = seller_profile_id AND sp.owner_user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.platform_admin_roles par
      WHERE par.user_id = auth.uid()
    )
  );
