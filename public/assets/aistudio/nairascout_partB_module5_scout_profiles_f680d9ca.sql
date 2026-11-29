-- ============================================================================
-- NAIRASCOUT BLUEPRINT PART B + PRD MODULE 5 MIGRATION
-- Scout Profiles, Private-by-Default Visibility, Avatar Constraints,
-- 8-Group Notification Preferences, & Module 5 Policies/Help Seeds
-- ============================================================================

-- 1. Update scout_profiles for Module 5.11.4 Resolutions (#1B, #2, #3)
ALTER TABLE public.scout_profiles
  ADD COLUMN IF NOT EXISTS location_lga TEXT;

ALTER TABLE public.scout_profiles
  ALTER COLUMN profile_visibility SET DEFAULT 'PRIVATE';

-- Enforce 250-character maximum biography limit
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'scout_profiles_bio_max_250'
  ) THEN
    ALTER TABLE public.scout_profiles
      ADD CONSTRAINT scout_profiles_bio_max_250
      CHECK (bio IS NULL OR char_length(bio) <= 250);
  END IF;
END $$;

-- 2. Enforce 5 MB max file size and JPEG/PNG/WebP MIME types on 'avatars' bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  TRUE,
  5242880, -- 5 MB exact limit (Module 5.11.4 #2)
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- 3. Eight-Group Notification Preferences Table (Module 5.9 & 5.11.4 #9)
CREATE TABLE IF NOT EXISTS public.notification_preferences (
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  category_code TEXT NOT NULL CHECK (category_code IN (
    'ACCOUNT_SECURITY',
    'SCOUTS_LIST',
    'PRODUCT_REFERRALS',
    'PURCHASES_ORDERS',
    'COMMISSIONS',
    'WALLET_WITHDRAWALS',
    'PLATFORM_ANNOUNCEMENTS',
    'RESTRICTIONS_VERIFICATION'
  )),
  in_app_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  email_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  is_essential BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, category_code)
);

ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own notification preferences" ON public.notification_preferences;
CREATE POLICY "Users manage own notification preferences"
  ON public.notification_preferences
  FOR ALL USING (auth.uid() = user_id);

-- Helper function to seed default 8 notification groups for a user
CREATE OR REPLACE FUNCTION public.seed_default_notification_preferences(p_user_id UUID)
RETURNS VOID AS $$
BEGIN
  INSERT INTO public.notification_preferences (user_id, category_code, in_app_enabled, email_enabled, is_essential)
  VALUES
    (p_user_id, 'ACCOUNT_SECURITY', TRUE, TRUE, TRUE),
    (p_user_id, 'SCOUTS_LIST', TRUE, TRUE, FALSE),
    (p_user_id, 'PRODUCT_REFERRALS', TRUE, TRUE, FALSE),
    (p_user_id, 'PURCHASES_ORDERS', TRUE, TRUE, TRUE),
    (p_user_id, 'COMMISSIONS', TRUE, TRUE, FALSE),
    (p_user_id, 'WALLET_WITHDRAWALS', TRUE, TRUE, TRUE),
    (p_user_id, 'PLATFORM_ANNOUNCEMENTS', TRUE, FALSE, FALSE),
    (p_user_id, 'RESTRICTIONS_VERIFICATION', TRUE, TRUE, TRUE)
  ON CONFLICT (user_id, category_code) DO NOTHING;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Backfill notification preferences for all existing users
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN SELECT id FROM public.users LOOP
    PERFORM public.seed_default_notification_preferences(r.id);
  END LOOP;
END $$;

-- 4. Seed Module 5 Policy & Help Articles safely into platform_policies and help_articles
DO $$
DECLARE
  policy_body_col TEXT;
  help_body_col TEXT;
  policy_text TEXT := E'## 1. Free Scout Participation & One Identity\nEvery registered NairaScout user automatically receives a free **Scout Account** under one unified platform identity. You do not need to pay a subscription fee, own inventory, or maintain a public social media following to discover products, refer products, or earn qualifying commissions.\n\n## 2. Private-by-Default Scout Profiles\nYour Scout profile is **private by default**. Your email address, phone number, residential details, Scouts List, referral ancestry, and wallet balances are never exposed on public profiles or search results. Display name, username, and square profile avatar are shown only where required for legitimate referral and Scouts List interactions.\n\n## 3. Accurate Referral & Commission Reporting\nSending or opening a referral does not guarantee a purchase or commission. Commissions are calculated in integer kobo from NairaScout''s 10% transaction commission pool across up to 13 eligible generations once qualifying orders satisfy delivery and release conditions.\n\n## 4. Notifications & Proportionate Restrictions\nYou may customize optional notification categories in Account Settings, while essential security, order, withdrawal, and restriction notices remain active. Any restriction imposed for policy or risk review targets the specific affected capability without erasing valid historical referral ancestry or earned balances.';
BEGIN
  SELECT column_name INTO policy_body_col
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'platform_policies'
    AND column_name IN ('content_markdown', 'content', 'body')
  LIMIT 1;

  IF policy_body_col IS NOT NULL THEN
    EXECUTE format(
      'INSERT INTO public.platform_policies (slug, title, summary, %I, version, is_published)
       VALUES ($1, $2, $3, $4, ''1.0'', TRUE)
       ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, summary = EXCLUDED.summary, %I = EXCLUDED.%I, updated_at = NOW()',
      policy_body_col, policy_body_col, policy_body_col
    ) USING
      'scout-participation-privacy',
      'Scout Participation, Profile Privacy & Activity Policy',
      'Governs free Scout participation, private-by-default Scout profiles, referral analytics, notification preferences, and proportionate capability restrictions.',
      policy_text;
  END IF;

  SELECT column_name INTO help_body_col
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'help_articles'
    AND column_name IN ('content_markdown', 'content', 'body')
  LIMIT 1;

  IF help_body_col IS NOT NULL THEN
    EXECUTE format(
      'INSERT INTO public.help_articles (slug, category, title, summary, %I, sort_order, is_published)
       VALUES
         ($1, $2, $3, $4, $5, 20, TRUE),
         ($6, $7, $8, $9, $10, 21, TRUE),
         ($11, $12, $13, $14, $15, 22, TRUE),
         ($16, $17, $18, $19, $20, 23, TRUE)
       ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, summary = EXCLUDED.summary, %I = EXCLUDED.%I, updated_at = NOW()',
      help_body_col, help_body_col, help_body_col
    ) USING
      'scout-profile-privacy-defaults',
      'Scouts & Profiles',
      'How Your Scout Profile & Privacy Settings Work',
      'Learn why Scout profiles are private by default and how to manage your avatar, bio, State, and LGA.',
      E'Your NairaScout Scout Profile is **private by default**. Other users never see your email address, phone number, Scouts List, wallet balance, or private downstream network.\n\n- **Profile Photo:** Upload a square JPEG, PNG, or WebP photo (up to 5 MB, minimum 200x200 px).\n- **Bio & Location:** Add an optional 250-character bio, State, and Local Government Area (LGA) in **Account Settings → Profile**.\n- **Visibility:** Control whether optional profile fields appear in Scouts List discovery under **Privacy & Referrals**.',

      'understanding-scout-referral-stats',
      'Scouts & Profiles',
      'Understanding Your Referral Statistics & Activity Feed',
      'See the difference between referrals sent, opened, attributed purchases, and confirmed commissions.',
      E'NairaScout separates each stage of a referral so your performance metrics are always transparent:\n\n1. **Sent & Delivered:** Distinct product referral events sent to permitted recipients.\n2. **Opened:** Distinct referrals viewed by recipients (multiple opens by the same person count once).\n3. **Attributed Purchases:** Orders completed directly through your valid referral card—never general marketplace browsing.\n4. **Commission Status:** Commissions move from **Pending** to **Available** once order delivery and release rules are met.',

      'scout-notification-categories',
      'Account & Security',
      'Managing Your 8 Notification Categories',
      'Customize optional alerts while keeping essential security, order, and payout notices active.',
      E'In **Account Settings → Notifications**, you can configure preferences across 8 categories: Account & Security, Scouts List, Product Referrals, Purchases & Orders, Commissions, Wallet & Withdrawals, Platform Announcements, and Restrictions & Verification.\n\nEssential alerts for account security, order fulfilment, withdrawals, and account restrictions remain active to protect your account.',

      'understanding-scout-restrictions',
      'Account & Security',
      'What Happens If a Scout Capability Is Temporarily Restricted?',
      'How proportionate capability restrictions work and how to submit an appeal.',
      E'If an account or capability is restricted for a policy or risk review, NairaScout applies the restriction only to the affected capability (such as creating new referrals or requesting withdrawals) without erasing your historical referral ancestry or earned balances.\n\nCheck your **Account Settings** or **Notifications** page to view the restriction reason, duration, and available appeal instructions.';
  END IF;
END $$;
