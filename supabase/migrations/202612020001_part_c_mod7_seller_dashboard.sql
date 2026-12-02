-- Blueprint Part C & PRD Module 7: Storefront temporary pause metadata (reason & expected reopen date)
ALTER TABLE public.seller_profiles
  ADD COLUMN IF NOT EXISTS store_pause_reason text,
  ADD COLUMN IF NOT EXISTS store_reopen_at timestamptz;
