-- NAIRASCOUT BLUEPRINT PART B + PRD MODULE 3 FINAL DELTA MIGRATION (v3)
-- Enforces 5-seat Sprawl team cap, creates platform_config, and seeds Module 3 policies & Help Centre articles.

-- 1. Enforce Maximum 5 Team Member Seats per Seller Profile (Sprawl Plan Cap)
CREATE OR REPLACE FUNCTION public.enforce_sprawl_team_seat_limit()
RETURNS TRIGGER AS $$
DECLARE
  active_seat_count INTEGER;
BEGIN
  IF NEW.status IN ('ACTIVE', 'INVITED') THEN
    SELECT COUNT(*) INTO active_seat_count
    FROM public.seller_team_members
    WHERE seller_profile_id = NEW.seller_profile_id
      AND status IN ('ACTIVE', 'INVITED')
      AND id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);

    IF active_seat_count >= 5 THEN
      RAISE EXCEPTION 'Sprawl plan allows a maximum of 5 team member seats per Business Seller.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_enforce_sprawl_team_seat_limit ON public.seller_team_members;
CREATE TRIGGER trg_enforce_sprawl_team_seat_limit
  BEFORE INSERT OR UPDATE ON public.seller_team_members
  FOR EACH ROW EXECUTE FUNCTION public.enforce_sprawl_team_seat_limit();

-- 2. Configurable Platform Governance Constants (Blueprint B15 & Module 3)
CREATE TABLE IF NOT EXISTS public.platform_config (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  description TEXT NOT NULL,
  updated_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.platform_config ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read platform config" ON public.platform_config;
CREATE POLICY "Public read platform config" ON public.platform_config
  FOR SELECT USING (TRUE);

INSERT INTO public.platform_config (key, value, description)
VALUES
  ('scouts_list_invitation_expiry_days', '14'::jsonb, 'Configurable number of days before a pending Scouts List invitation expires (Blueprint B7.3).'),
  ('max_referral_recipients_per_batch', '20'::jsonb, 'Maximum recipients permitted in a single product referral operation (Module 3.2.3).'),
  ('sprawl_max_team_seats', '5'::jsonb, 'Maximum team member seats included in the Sprawl subscription plan (Module 3.3.8).'),
  ('subscription_grace_period_days', '7'::jsonb, 'Calendar days allowed in GRACE_PERIOD after a renewal payment fails (Module 3.11.7).')
ON CONFLICT (key) DO NOTHING;

-- 3. Seed Module 3 Account & Privacy Policy and Help Centre Articles safely
DO $$
DECLARE
  has_policies BOOLEAN;
  has_policy_summary BOOLEAN;
  has_help BOOLEAN;
  help_body_col TEXT;
  has_help_summary BOOLEAN;
  has_help_sort BOOLEAN;
  has_help_pub BOOLEAN;
  policy_summary TEXT := 'Governs NairaScout unified user identity, free Scout participation, Seller verification before first publication, Scouts List relationship privacy, and Two-Track Account Closure.';
  policy_body TEXT := E'## 1. Unified Identity & Free Scout Participation
Every registered user holds one primary NairaScout account and automatically receives a free **Scout Account**. No payment, subscription, or public audience is required to discover products, build a Scouts List, refer products, or earn commissions from qualifying purchases.

## 2. Optional Seller Capabilities & Mandatory Verification
Activating Seller capabilities attaches a Seller profile to your existing account. You may create and save draft listings during onboarding, but **Seller verification (`VERIFIED`) is mandatory before publishing your first listing**.

## 3. Scouts List Privacy & Relationship Controls
- **INVITE vs. REFER:** Accepting a Scouts List invitation establishes a contact connection only; it does not create a product referral or commission link.
- **User Controls:** You control who can send you invitations (`Everyone`, `Contacts Only`, or `Nobody`), can mute incoming product referrals, remove contacts, block users, and report abuse.
- **Protected Information:** Private referral histories, downstream buyer identities, wallet balances, and verification documents are never exposed in public profiles or search results.

## 4. Proportionate Restrictions & Two-Track Closure
- **Decoupled Lifecycle States:** Account status, Seller status, verification status, and subscription status operate independently so restricting one capability does not unnecessarily disable unrelated Scout or Buyer functions.
- **Two-Track Closure:** You may close only your Seller store while keeping your Scout account active, or request full account closure. Historical referral ancestry, orders, and financial ledger entries are preserved permanently to protect attribution and financial integrity.';
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'platform_policies'
  ) INTO has_policies;

  IF has_policies THEN
    SELECT EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'platform_policies' AND column_name = 'summary'
    ) INTO has_policy_summary;

    IF has_policy_summary THEN
      INSERT INTO public.platform_policies (slug, title, summary, content_markdown, version, is_published)
      VALUES (
        'account-privacy-governance',
        'Account Lifecycle, Verification & Privacy Policy',
        policy_summary,
        policy_body,
        '1.0',
        TRUE
      )
      ON CONFLICT (slug) DO UPDATE SET
        title = EXCLUDED.title,
        summary = EXCLUDED.summary,
        content_markdown = EXCLUDED.content_markdown;
    ELSE
      INSERT INTO public.platform_policies (slug, title, content_markdown, version, is_published)
      VALUES (
        'account-privacy-governance',
        'Account Lifecycle, Verification & Privacy Policy',
        policy_body,
        '1.0',
        TRUE
      )
      ON CONFLICT (slug) DO UPDATE SET
        title = EXCLUDED.title,
        content_markdown = EXCLUDED.content_markdown;
    END IF;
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
           ($9, $10, $11%s, $12%s%s),
           ($13, $14, $15%s, $16%s%s)
         ON CONFLICT (slug) DO UPDATE SET
           title = EXCLUDED.title,
           %I = EXCLUDED.%I',
        CASE WHEN has_help_summary THEN ', summary' ELSE '' END,
        help_body_col,
        CASE WHEN has_help_sort THEN ', sort_order' ELSE '' END,
        CASE WHEN has_help_pub THEN ', is_published' ELSE '' END,
        CASE WHEN has_help_summary THEN ', $17' ELSE '' END,
        CASE WHEN has_help_sort THEN ', 10' ELSE '' END,
        CASE WHEN has_help_pub THEN ', TRUE' ELSE '' END,
        CASE WHEN has_help_summary THEN ', $18' ELSE '' END,
        CASE WHEN has_help_sort THEN ', 11' ELSE '' END,
        CASE WHEN has_help_pub THEN ', TRUE' ELSE '' END,
        CASE WHEN has_help_summary THEN ', $19' ELSE '' END,
        CASE WHEN has_help_sort THEN ', 12' ELSE '' END,
        CASE WHEN has_help_pub THEN ', TRUE' ELSE '' END,
        CASE WHEN has_help_summary THEN ', $20' ELSE '' END,
        CASE WHEN has_help_sort THEN ', 13' ELSE '' END,
        CASE WHEN has_help_pub THEN ', TRUE' ELSE '' END,
        help_body_col,
        help_body_col
      )
      USING
        'one-account-multiple-roles',
        'Accounts & Roles',
        'One Account, Multiple Roles: Using NairaScout as a Scout, Buyer, and Seller',
        E'Every person on NairaScout starts with one primary account and a free **Scout Account**.

- **As a Scout:** Discover products, build your Scouts List, refer products, and earn commissions from qualifying purchases.
- **As a Buyer:** Purchase products directly from the marketplace or through referral cards.
- **As a Seller:** Activate Seller capabilities under your existing account to list and sell products once verified.',
        'scouts-list-invite-vs-refer',
        'Scouts List & Referrals',
        'Scouts List (INVITE) vs. Product Referrals (REFER): Managing Contacts & Privacy',
        E'NairaScout separates relationship management from product recommendations:

1. **INVITE (Scouts List):** Sends a connection request to add another user to your Scouts List. Accepting an invitation does **not** create a product referral or commission link.
2. **REFER (Product Referral):** Shares a specific product with up to **20 recipients** at once, creating a unique traceable referral event.',
        'seller-verification-and-team-seats',
        'Sellers & Plans',
        'How Seller Verification, Plan Entitlements, and Sprawl Team Seats Work',
        E'- **Drafts vs. Publishing:** After activating Seller capabilities, you can create and save draft product listings right away. Publishing your first listing requires `VERIFIED` Seller status.
- **Sprawl Team Seats:** Business Sellers on the **Sprawl** plan can invite up to **5 team members** with scoped roles (`Business Owner`, `Business Admin`, `Product Manager`, `Order Manager`, `Finance Manager`, and `Analyst/Viewer`).',
        'two-track-account-closure',
        'Accounts & Roles',
        'Closing Your Seller Store vs. Closing Your Full NairaScout Account',
        E'In **Account Settings → Account Lifecycle**, NairaScout provides two distinct closure options:

- **Track 1 — Close Seller Capabilities Only:** Deactivates your Seller store and listings while keeping your Scout Account, Scouts List, and referral wallet active.
- **Track 2 — Close Full NairaScout Account:** Checks for open orders, unfulfilled Seller obligations, open disputes, and payable wallet balances. While obligations are being resolved, your account enters `CLOSURE_PENDING` before completing `CLOSED`.',
        'Learn how your single NairaScout account lets you shop, refer products, and sell without creating separate logins.',
        'Understand the difference between adding someone to your Scouts List and referring a product, plus how muting and blocking work.',
        'Everything Sellers need to know about verification before first publication and adding up to 5 team members on the Sprawl plan.',
        'How Two-Track Closure works and what happens to open orders, wallet balances, and referral history.';
    END IF;
  END IF;
END $$;
