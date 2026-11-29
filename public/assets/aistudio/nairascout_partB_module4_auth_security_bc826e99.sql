-- NAIRASCOUT PART B & MODULE 4: REGISTRATION, AUTHENTICATION & ACCOUNT SECURITY MIGRATION
-- Aligns with Blueprint Part B (B1, B11, B13) & PRD Module 4 (4.1 - 4.12 + Decisions 1 - 7)

-- 1. Extend public.users with Module 4 policy consent, verification, reauth & cooling-off timestamps
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS privacy_acknowledged_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS last_reauthenticated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS withdrawal_cooldown_until TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE;

-- Backfill existing active users so they are not locked out
UPDATE public.users
SET
  terms_accepted_at = COALESCE(terms_accepted_at, created_at),
  privacy_acknowledged_at = COALESCE(privacy_acknowledged_at, created_at),
  email_verified_at = COALESCE(email_verified_at, created_at)
WHERE account_status = 'ACTIVE';

-- 2. Tiered Support-Assisted Account Recovery Requests (Module 4.7 & Decision 6)
CREATE TABLE IF NOT EXISTS public.account_recovery_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_user_id UUID REFERENCES public.users(id) ON DELETE RESTRICT,
  claimed_email TEXT NOT NULL,
  claimed_username TEXT,
  contact_email_for_updates TEXT NOT NULL,
  reason TEXT NOT NULL,
  evidence_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'SUBMITTED' CHECK (
    status IN ('SUBMITTED', 'UNDER_REVIEW', 'ADDITIONAL_INFO_REQUIRED', 'APPROVED', 'REJECTED')
  ),
  reviewed_by UUID REFERENCES public.users(id) ON DELETE RESTRICT,
  approved_by UUID REFERENCES public.users(id) ON DELETE RESTRICT,
  reviewer_notes TEXT,
  cooldown_applied_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  CONSTRAINT recovery_distinct_reviewer_approver CHECK (
    approved_by IS NULL OR reviewed_by IS NULL OR approved_by <> reviewed_by
  )
);

CREATE INDEX IF NOT EXISTS idx_account_recovery_status
  ON public.account_recovery_requests(status, created_at DESC);

ALTER TABLE public.account_recovery_requests ENABLE ROW LEVEL SECURITY;

-- Only service role / authorized admin routes access recovery requests; never expose publicly
DROP POLICY IF EXISTS "Deny direct public access to recovery requests" ON public.account_recovery_requests;
CREATE POLICY "Deny direct public access to recovery requests" ON public.account_recovery_requests
  FOR ALL USING (FALSE);

-- 3. NDPA 2023 Record-Category Data Retention Schedule (Module 4 Decision 7)
CREATE TABLE IF NOT EXISTS public.data_retention_schedule (
  record_category TEXT PRIMARY KEY,
  retention_period_days INTEGER,
  retention_policy_label TEXT NOT NULL,
  legal_or_operational_basis TEXT NOT NULL,
  auto_purge_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.data_retention_schedule ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read data retention schedule" ON public.data_retention_schedule;
CREATE POLICY "Public read data retention schedule" ON public.data_retention_schedule
  FOR SELECT USING (TRUE);

INSERT INTO public.data_retention_schedule (
  record_category, retention_period_days, retention_policy_label, legal_or_operational_basis, auto_purge_enabled
)
VALUES
  ('ACTIVE_ACCOUNT_PROFILE', NULL, 'Retained while account remains active', 'Contractual service delivery (NDPA 2023 s.24)', FALSE),
  ('CLOSED_ACCOUNT_PROFILE', 90, 'Delete or anonymise non-essential PII 90 days after closure once obligations settle', 'Storage limitation & data minimisation (NDPA 2023 s.24)', TRUE),
  ('PASSWORD_RESET_TOKENS', 0, 'Delete immediately upon consumption or expiry', 'Authentication security hygiene (OWASP)', TRUE),
  ('OTP_VALUES', 0, 'Delete immediately upon verification or 10-minute expiry', 'Single-use credential protection (OWASP / NIST)', TRUE),
  ('OTP_VERIFICATION_METADATA', 365, '12 months', 'Security audit & abuse rate-limit traceability', TRUE),
  ('AUTH_AND_SESSION_LOGS', 365, '12 months (extended under documented incident hold)', 'Security monitoring & incident investigation', TRUE),
  ('RESTRICTION_AND_SECURITY_RECORDS', 1825, 'Up to 5 years or duration of dispute/investigation', 'Governance enforcement & legal defence', FALSE),
  ('VERIFICATION_DOCUMENTS', 365, 'Retained only while verification is active/required plus statutory audit window', 'KYC/KYB compliance & data minimisation', FALSE),
  ('FINANCIAL_AND_REFERRAL_LEDGER', 2555, 'Minimum 7 years (immutable ledger & referral ancestry)', 'Financial accounting, tax & attribution integrity', FALSE)
ON CONFLICT (record_category) DO NOTHING;

-- 4. Update Auth User Provisioning Trigger to record Terms/Privacy acceptance & PENDING_ACTIVATION -> ACTIVE
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER AS $$
DECLARE
  generated_username TEXT;
  clean_display_name TEXT;
  ref_scout_id UUID;
  ref_event_id UUID;
  attr_source TEXT;
  initial_acc_status account_status;
  verified_ts TIMESTAMPTZ;
BEGIN
  clean_display_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'display_name'), ''),
    SPLIT_PART(NEW.email, '@', 1)
  );

  generated_username := COALESCE(
    NULLIF(LOWER(REGEXP_REPLACE(NEW.raw_user_meta_data->>'username', '[^a-zA-Z0-9_]', '', 'g')), ''),
    LOWER(REGEXP_REPLACE(SPLIT_PART(NEW.email, '@', 1), '[^a-zA-Z0-9]', '', 'g'))
      || '_' || SUBSTRING(REPLACE(NEW.id::text, '-', '') FROM 1 FOR 6)
  );

  BEGIN
    ref_scout_id := NULLIF(NEW.raw_user_meta_data->>'direct_referrer_id', '')::UUID;
  EXCEPTION WHEN OTHERS THEN
    ref_scout_id := NULL;
  END;

  IF ref_scout_id = NEW.id THEN
    ref_scout_id := NULL;
  END IF;

  BEGIN
    ref_event_id := NULLIF(NEW.raw_user_meta_data->>'referral_event_id', '')::UUID;
  EXCEPTION WHEN OTHERS THEN
    ref_event_id := NULL;
  END;

  attr_source := COALESCE(
    NULLIF(NEW.raw_user_meta_data->>'attribution_source', ''),
    CASE WHEN ref_scout_id IS NOT NULL THEN 'REFERRAL_LINK' ELSE 'ORGANIC' END
  );

  IF NEW.email_confirmed_at IS NOT NULL THEN
    initial_acc_status := 'ACTIVE';
    verified_ts := NEW.email_confirmed_at;
  ELSE
    initial_acc_status := 'PENDING_ACTIVATION';
    verified_ts := NULL;
  END IF;

  INSERT INTO public.users (
    id, email, account_status, terms_accepted_at, privacy_acknowledged_at, email_verified_at
  )
  VALUES (
    NEW.id,
    NEW.email,
    initial_acc_status,
    NOW(),
    NOW(),
    verified_ts
  )
  ON CONFLICT (id) DO UPDATE SET
    email_verified_at = COALESCE(public.users.email_verified_at, EXCLUDED.email_verified_at),
    account_status = CASE
      WHEN public.users.account_status = 'PENDING_ACTIVATION' AND EXCLUDED.email_verified_at IS NOT NULL
      THEN 'ACTIVE'::account_status
      ELSE public.users.account_status
    END;

  INSERT INTO public.scout_profiles (user_id, username, display_name)
  VALUES (NEW.id, generated_username, clean_display_name)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.referral_ancestry (
    scout_user_id, direct_referrer_id, attribution_source, referral_event_id
  )
  VALUES (NEW.id, ref_scout_id, attr_source, ref_event_id)
  ON CONFLICT (scout_user_id) DO NOTHING;

  INSERT INTO public.audit_logs (
    actor_id, affected_user_id, action, entity_type, entity_id, new_value
  )
  VALUES (
    NEW.id,
    NEW.id,
    'USER_REGISTERED',
    'users',
    NEW.id,
    jsonb_build_object(
      'email', NEW.email,
      'account_status', initial_acc_status,
      'attribution_source', attr_source
    )
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger when email_confirmed_at updates on auth.users to promote PENDING_ACTIVATION -> ACTIVE
CREATE OR REPLACE FUNCTION public.handle_auth_user_verified()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL THEN
    UPDATE public.users
    SET
      email_verified_at = NEW.email_confirmed_at,
      account_status = CASE
        WHEN account_status = 'PENDING_ACTIVATION' THEN 'ACTIVE'::account_status
        ELSE account_status
      END,
      updated_at = NOW()
    WHERE id = NEW.id;

    INSERT INTO public.audit_logs (
      actor_id, affected_user_id, action, entity_type, entity_id, new_value
    )
    VALUES (
      NEW.id,
      NEW.id,
      'EMAIL_VERIFIED_ACTIVATED',
      'users',
      NEW.id,
      jsonb_build_object('email_verified_at', NEW.email_confirmed_at)
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_verified ON auth.users;
CREATE TRIGGER on_auth_user_verified
  AFTER UPDATE OF email_confirmed_at ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_auth_user_verified();

-- 5. Seed Module 4 Security Policy & Help Centre Articles
DO $$
DECLARE
  has_policies BOOLEAN;
  has_help BOOLEAN;
  help_body_col TEXT;
  has_help_summary BOOLEAN;
  has_help_sort BOOLEAN;
  has_help_pub BOOLEAN;
  policy_summary TEXT := 'Explains NairaScout password standards (15+ characters), email OTP verification, 30-minute session timeouts, mandatory admin 2FA, tiered account recovery, and NDPA 2023 data retention.';
  policy_body TEXT := E'## 1. Account Registration & Activation\nNairaScout uses email-and-password registration with mandatory email verification. Newly registered accounts start in `PENDING_ACTIVATION` and transition automatically to `ACTIVE` once email verification succeeds.\n\n## 2. Password & OTP Security Standards\n- **Passwords:** Minimum **15 characters** (supporting up to 64+ characters and spaces). Common or known compromised passwords are blocked.\n- **One-Time Passcodes (OTP):** 6-digit single-use codes valid for **10 minutes**, with a **60-second** resend cooldown and a maximum of **5 verification attempts**.\n\n## 3. Session Lifetimes & Multi-Factor Authentication (2FA)\n- **Sessions:** Idle sessions expire after **30 minutes** of inactivity; active sessions expire after **7 days**.\n- **Sensitive-Action Reauthentication:** Changing your email, password, payout bank destination, or 2FA settings requires fresh authentication.\n- **Two-Factor Authentication (TOTP):** Mandatory for all platform administrators and optional for all Scouts and Sellers under **Account Settings → Security**.\n\n## 4. Account Recovery & 24-Hour Financial Cooling-Off\n- Users with email access can reset passwords self-service via single-use email links.\n- Users who lose access to their registered email may submit a **Support-Assisted Recovery Request** with identity evidence. Approved high-risk recoveries immediately revoke old sessions and enforce a **24-hour cooling-off period** before payout destinations can be changed or withdrawals requested.\n\n## 5. Data Retention (NDPA 2023)\nPersonal and authentication records follow NairaScout''s category-based retention schedule, while financial ledger and referral ancestry records are preserved for statutory accounting and attribution integrity.';
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'platform_policies'
  ) INTO has_policies;

  IF has_policies THEN
    INSERT INTO public.platform_policies (slug, title, summary, content_markdown, version, is_published)
    VALUES (
      'auth-security-data-retention',
      'Authentication, Account Security & Data Retention Policy',
      policy_summary,
      policy_body,
      '1.0',
      TRUE
    )
    ON CONFLICT (slug) DO UPDATE SET
      title = EXCLUDED.title,
      summary = EXCLUDED.summary,
      content_markdown = EXCLUDED.content_markdown;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'help_articles'
  ) INTO has_help;

  IF has_help THEN
    SELECT column_name INTO help_body_col
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'help_articles'
      AND column_name IN ('content_markdown', 'content', 'body', 'markdown_content')
    LIMIT 1;

    SELECT EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'help_articles' AND column_name = 'summary'
    ) INTO has_help_summary;

    SELECT EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'help_articles' AND column_name = 'sort_order'
    ) INTO has_help_sort;

    SELECT EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'help_articles' AND column_name = 'is_published'
    ) INTO has_help_pub;

    IF help_body_col IS NOT NULL THEN
      EXECUTE format(
        'INSERT INTO public.help_articles (slug, category, title%s, %I%s%s)
         VALUES
           ($1, $2, $3%s, $4%s%s),
           ($5, $6, $7%s, $8%s%s),
           ($9, $10, $11%s, $12%s%s)
         ON CONFLICT (slug) DO UPDATE SET
           title = EXCLUDED.title,
           %I = EXCLUDED.%I',
        CASE WHEN has_help_summary THEN ', summary' ELSE '' END,
        help_body_col,
        CASE WHEN has_help_sort THEN ', sort_order' ELSE '' END,
        CASE WHEN has_help_pub THEN ', is_published' ELSE '' END,
        CASE WHEN has_help_summary THEN ', $13' ELSE '' END,
        CASE WHEN has_help_sort THEN ', 20' ELSE '' END,
        CASE WHEN has_help_pub THEN ', TRUE' ELSE '' END,
        CASE WHEN has_help_summary THEN ', $14' ELSE '' END,
        CASE WHEN has_help_sort THEN ', 21' ELSE '' END,
        CASE WHEN has_help_pub THEN ', TRUE' ELSE '' END,
        CASE WHEN has_help_summary THEN ', $15' ELSE '' END,
        CASE WHEN has_help_sort THEN ', 22' ELSE '' END,
        CASE WHEN has_help_pub THEN ', TRUE' ELSE '' END,
        help_body_col,
        help_body_col
      )
      USING
        'password-and-otp-rules',
        'Account Security',
        'Password Rules (15+ Characters) and Email OTP Verification',
        E'NairaScout follows modern NIST security guidelines:\n\n- **Minimum 15 Characters:** Passwords must be at least **15 characters** long (spaces are allowed, and up to 64+ characters are supported). You do not need forced symbols—a memorable passphrase works great.\n- **6-Digit Email OTP:** Verification codes remain valid for **10 minutes**, can be resent after **60 seconds**, and lock after **5 failed attempts**.',
        'two-factor-authentication-and-sessions',
        'Account Security',
        'Enabling Two-Factor Authentication (2FA) and Managing Active Sessions',
        E'- **Enable 2FA:** Go to **Account Settings → Security** to link an authenticator app (TOTP) for extra account protection. 2FA is mandatory for all platform administrators.\n- **Session Timeouts:** For your protection, inactive sessions automatically sign out after **30 minutes**, and all sessions expire after **7 days**. Changing your password signs out all other devices automatically.',
        'recovering-account-without-email-access',
        'Account Security',
        'How to Recover Your Account If You Forgot Your Password or Lost Email Access',
        E'- **Forgot Password:** Tap **Forgot Password?** on the Sign In screen to receive a single-use password reset link at your registered email.\n- **Lost Access to Your Email:** Tap **Lost access to your email?** to submit a Support-Assisted Recovery Request with identity verification. Once approved, existing sessions are revoked and a **24-hour security cooling-off period** applies before bank payout details can be edited or withdrawals submitted.',
        'Learn why NairaScout requires 15-character passwords and how 10-minute email OTP codes work.',
        'Set up TOTP Two-Factor Authentication and understand 30-minute idle session timeouts.',
        'Step-by-step instructions for password resets and support-assisted recovery when you cannot access your email.';
    END IF;
  END IF;
END $$;
