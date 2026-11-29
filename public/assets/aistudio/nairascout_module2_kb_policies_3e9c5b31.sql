-- NAIRASCOUT MODULE 2: HELP CENTRE & PLATFORM POLICIES SCHEMA + SEED DATA
-- Run in Supabase Dashboard -> SQL Editor

-- 1. Create platform_policies table
CREATE TABLE IF NOT EXISTS public.platform_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  content_markdown TEXT NOT NULL,
  version TEXT NOT NULL DEFAULT '1.0.0',
  effective_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Create help_articles table
CREATE TABLE IF NOT EXISTS public.help_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  body_markdown TEXT NOT NULL,
  audience_role TEXT NOT NULL DEFAULT 'ALL',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_help_articles_category_sort
  ON public.help_articles(category, sort_order)
  WHERE is_published = TRUE;

-- 3. Enable Row-Level Security (RLS)
ALTER TABLE public.platform_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.help_articles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read published policies" ON public.platform_policies;
CREATE POLICY "Public read published policies"
  ON public.platform_policies FOR SELECT
  USING (is_published = TRUE);

DROP POLICY IF EXISTS "Public read published help articles" ON public.help_articles;
CREATE POLICY "Public read published help articles"
  ON public.help_articles FOR SELECT
  USING (is_published = TRUE);

-- 4. Seed Core Platform Policies (Blueprint Part A & PRD Module 2)
INSERT INTO public.platform_policies (slug, title, summary, content_markdown, version)
VALUES
(
  'programme-rules',
  'NairaScout Programme Rules & Commercial Model',
  'Official rules governing direct purchases, 13-generation product referrals, attribution validity, and commission calculation.',
  E'### 1. Core Commercial Split
- **Seller Proceeds:** Sellers receive **90%** of eligible merchandise revenue (excluding delivery fees and applicable taxes).
- **NairaScout Transaction Commission:** NairaScout retains **10%** of eligible merchandise revenue.
- **13-Generation Referral Pool:** For qualifying referral-generated purchases, **20% of NairaScout''s 10% commission** (equal to **2%** of eligible merchandise revenue) is allocated across up to the **13 most recent eligible referrers** in the purchase''s referral ancestry.
- **14th-Scout Exclusion Rule:** Only the 13 most recent eligible referrers participate. Ineligible ancestors are never skipped, and any undistributed share is retained by NairaScout.

### 2. Direct Purchase (BUY) vs. Referral Purchase (REFER)
- NairaScout uses **event-based attribution**, not universal last-click attribution.
- Clicking **BUY** directly on the marketplace initiates a **Direct Purchase** (0% referral commission distributed), even if the buyer previously received or viewed a referral.
- Clicking **BUY** through a valid, unexpired **Referral Card** attributes the order to that specific referral event.

### 3. Attribution Validity & Fulfilment Windows
- **Referral Validity:** **30 calendar days** from referral creation.
- **Abandoned Checkout Protection:** **7 calendar days** if checkout was initiated while the referral was valid.
- **Listing Duration:** **10 calendar days** per publication.
- **Seller Fulfilment SLA:** **10 calendar days** from confirmed payment.',
  '1.0.0'
),
(
  'payout-policy',
  'Scout Wallet & Monthly Payout Policy',
  'How Pending, Available, and Withdrawn balances work, minimum withdrawal thresholds, and monthly settlement dates.',
  E'### 1. Wallet Balance States
- **Pending:** Commissions calculated from paid orders awaiting delivery confirmation, expiry of the return/dispute window, and standard risk checks.
- **Available:** Finalised commissions cleared for withdrawal.
- **Withdrawn:** Cumulative commissions paid out to your verified payout bank account.

### 2. Payout Schedule & Minimum Threshold
- **Minimum Withdrawal Threshold:** **₦5,000** (500,000 kobo) in Available balance.
- **Monthly Payout Cycle:** Processed on the **15th of each month** for eligible requests.
- **Refunds & Reversals:** If an order is cancelled or refunded, associated pending commissions are reversed in the immutable financial ledger.

### 3. Accounting & Regulatory Notice
NairaScout''s wallet and ledger system is an internal platform accounting capability for tracking marketplace and referral entitlements. NairaScout is not a bank, deposit-taking institution, or licensed escrow service.',
  '1.0.0'
),
(
  'platform-boundaries',
  'Platform Boundaries & Consumer Protection Notice',
  'Clear separation between NairaScout marketplace infrastructure and Seller supply, delivery, and statutory consumer rights.',
  E'### 1. Role of NairaScout
NairaScout provides the digital marketplace, Scouts List relationship tools, referral attribution engine, order tracking workflows, and financial ledger infrastructure.

### 2. Seller Responsibilities
Sellers are independent merchants responsible for:
- Product authenticity, quality, and accurate descriptions.
- Physical inventory availability and packaging.
- Dispatch and physical delivery within the **10-calendar-day** fulfilment SLA.
- Product warranties, after-sales support, and eligible returns.

### 3. Statutory Consumer Rights
Nothing in NairaScout''s return or dispute workflows removes or limits statutory consumer protection remedies available to Buyers under applicable Nigerian law.',
  '1.0.0'
)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  summary = EXCLUDED.summary,
  content_markdown = EXCLUDED.content_markdown,
  version = EXCLUDED.version,
  updated_at = NOW();

-- 5. Seed Initial Help Centre Articles
INSERT INTO public.help_articles (slug, category, title, summary, body_markdown, audience_role, sort_order)
VALUES
(
  'how-nairascout-works',
  'GETTING_STARTED',
  'How NairaScout Works: No Earning Limits',
  'Understand how free Scout Accounts, personal networks, and 13-generation product referrals work together.',
  E'Every registered user on NairaScout starts with a **free Scout Account**—no paid subscription, inventory, or large social-media audience is required.

1. **Discover Products:** Browse verified Seller listings in your preferred categories.
2. **Buy or Refer:** Purchase items directly (**BUY**) or recommend them (**REFER**) to contacts in your Scouts List or via your unique Referral Card link.
3. **Earn Across Up to 13 Generations:** When someone buys through your referral—or through referrals shared further down your referral chain—up to the **13 most recent eligible referrers** share the referral commission pool.

*Note: Sending a referral does not guarantee a purchase or commission; earnings arise strictly from genuine, completed purchases.*',
  'ALL',
  1
),
(
  'invite-vs-refer-explained',
  'SCOUTS_REFERRALS',
  'INVITE vs. REFER: What Is the Difference?',
  'Why building your Scouts List (INVITE) is separate from recommending a product (REFER).',
  E'NairaScout keeps contact building and product promotion strictly separate:

- **INVITE (Scouts List):** Sends a contact request to connect with another user on your reusable **Scouts List**. Accepting an invitation does **not** create a referral event or commission link.
- **REFER (Product Referral):** Shares a specific product listing and generates a unique, traceable **Referral Card (`referral_event_id`)**. Only purchases initiated through a valid Referral Card qualify for referral attribution.

You remain in full control of who can invite you (`Everyone`, `Contacts Only`, or `Nobody`) and can mute referrals or block users anytime in **Account Settings → Privacy & Referrals**.',
  'SCOUT',
  2
),
(
  'direct-buy-vs-referral-attribution',
  'SCOUTS_REFERRALS',
  'Why NairaScout Does Not Use Last-Click Attribution',
  'How event-based attribution protects genuine referrals while keeping direct marketplace purchases separate.',
  E'Unlike conventional affiliate networks that use universal last-click cookies, NairaScout uses **event-based attribution**:

- **Referral-Generated Purchase:** Occurs when a Buyer initiates checkout directly from a valid, unexpired **Referral Card** (valid for **30 days** from creation, plus **7 days** of protection if checkout was started).
- **Direct Marketplace Purchase:** Occurs when a Buyer browses the main marketplace feed and taps **BUY** directly on a listing—even if they previously received a referral from someone else.
- **Forwarding Links:** Forwarding another Scout''s URL does not transfer ownership to you. Always tap **REFER** yourself to generate your own traceable Referral Card.',
  'SCOUT',
  3
),
(
  'pending-vs-available-wallet-balances',
  'WALLET_PAYOUTS',
  'Understanding Pending, Available, and Withdrawn Balances',
  'When referral commissions move from Pending to Available and how monthly payouts work.',
  E'Your Scout Wallet separates earnings into three clear states:

- **Pending:** Your commission has been calculated from a paid order, but the order is still within its fulfilment, delivery confirmation, or return/dispute window.
- **Available:** Delivery has been confirmed and clearance conditions are met. Once your Available balance reaches **₦5,000**, you can request a payout.
- **Withdrawn:** Total commissions already paid out to your verified bank account.

Payouts are processed monthly on the **15th of each month**.',
  'SCOUT',
  4
),
(
  'becoming-a-verified-seller',
  'SELLERS_PLANS',
  'How to Activate Seller Capabilities & Publish Listings',
  'Steps to activate your Seller profile, complete verification, and choose a subscription plan.',
  E'Any active Scout can activate Seller capabilities under the **same NairaScout account**:

1. Open **Accounts → Seller Hub & Listings** and complete the 4-step Seller Setup (Individual or Business details, identity/CAC verification documents, and initial plan selection).
2. **Drafts Before Approval:** While your verification is under review, you can create and save **Draft** listings.
3. **Publishing:** Once an authorized Verification Officer approves your submission (**VERIFIED**), your publish button unlocks according to your subscription plan (**Starter** Free, **Traction** ₦4,500/mo, **Growth** ₦35,000/mo, or **Sprawl** ₦250,000/mo).
4. **Fulfilment SLA:** Published listings run for **10 calendar days**, and paid orders must be fulfilled within **10 calendar days**.',
  'SELLER',
  5
)
ON CONFLICT (slug) DO UPDATE SET
  category = EXCLUDED.category,
  title = EXCLUDED.title,
  summary = EXCLUDED.summary,
  body_markdown = EXCLUDED.body_markdown,
  audience_role = EXCLUDED.audience_role,
  sort_order = EXCLUDED.sort_order,
  updated_at = NOW();
