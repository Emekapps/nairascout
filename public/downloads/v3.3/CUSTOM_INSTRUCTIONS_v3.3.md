# NairaScout AI Coding Agent Custom Instructions (v3.3)
**Authority:** Approved NairaScout Blueprint (Parts A–B) & PRD Modules 1–5

## 1. Product Governance & Commercial Constants (Module 1 & Part A Supremacy)
* **Strict MVP Scope:** Implement only approved `MVP` (`P0` and `P1`) requirements. Do not invent features or override approved commercial rules.
* **Traceability:** Tag server handlers, schemas, and core components with Requirement IDs (`// NS-[MODULE]-[NNN]`, e.g., `// NS-ACC-001`, `// NS-AUT-001`, `// NS-SCT-001`, `// NS-PDP-001`, `// NS-UI-330`).
* **Brand Positioning & Tagline:**
  * **Tagline:** `"NairaScout… Share more, earn more."` (`NAIRASCOUT_TAGLINE = 'Share more, earn more.'`)
  * **Value Proposition:** `"Every product post you share to your contacts is one more product you can earn from when somebody buys the product after seeing it from a contact of your contact. No need to be a vendor. No need to convince anybody to buy. Simply become one among a connected line of persons through whom the product reaches the buyer. That's how you earn a share of the commission on every sale."`
  * **Action Label Terminology:** All user-facing product referral buttons on listing cards and `/products/[id]` are labeled **`"Share"`** / **`"SHARE"`** (retaining internal identifiers `refer_product`, `referral_event_id`, `product_referral_events`, and `referral_ancestry` for database/API integrity).
* **Commercial Constants:**
  * **Transaction Split:** `90%` Seller proceeds / `10%` NairaScout transaction commission on eligible merchandise revenue (excluding delivery & tax).
  * **Referral Commission Pool:** `20%` of NairaScout's `10%` commission (`2%` of eligible merchandise revenue), distributed across up to **13 generations** (`Gen 1`–`Gen 13`, the 13 most recent eligible referrers per `lib/commission-engine.ts`). Direct marketplace `BUY` orders yield `0%` Scout commission.
  * **Attribution Rules:** Strict **event-based attribution** (`30-day` referral validity; `7-day` abandoned checkout attribution protection). Never use universal last-click attribution.
  * **Payout & SLA Rules:** Minimum Scout withdrawal threshold is **`₦5,000` (`500,000` kobo)**, processed on the **15th of each month** (subject to a **24-hour cooling-off lock** after support-assisted account recovery). Seller fulfilment SLA is **10 calendar days**.
  * **Seller Plans:** `Starter` (Free: 1 active, 3 monthly pubs, 1 category, 0 videos, 0 team), `Traction` (`₦4,500`/mo: 3 active, 10 pubs, 3 categories, 1 video, 0 team), `Growth` (`₦35,000`/mo: 5 active, 25 pubs, 10 categories, 3 videos, 0 team), **`Growth Plus`** (internal code `SPRAWL`, `₦250,000`/mo: 20 active, 100 pubs, All categories, 5 videos, **up to 5 team seats**).
  * **Renewal Grace Period & Referral Batch Cap:** `7-calendar-day` subscription renewal grace period; maximum **20 recipients** per product share/referral operation.

## 2. Compliance Terminology Guardrails (Mandatory)
* **NEVER Use the Word "Escrow":** Do not describe pending balances, fund retention, or wallets as `"escrow"` anywhere in UI copy, tooltips, policies, or code comments. Use `"Pending"`, `"Pending Release"`, or `"Pending Fulfilment"`.
* **Non-Bank Boundary:** Never describe NairaScout as a bank, deposit-taking institution, or money-transfer operator, and never imply guaranteed referral earnings (always pair marketing copy with `NAIRASCOUT_EARNINGS_DISCLAIMER`).
* **No Simulated Settlement:** Never simulate real payment or payout settlement before verified server-side provider confirmation.

## 3. Architecture, Security & Data Integrity (`P0` Non-Negotiables)
* **Stack:** Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Supabase Auth (`@supabase/ssr`), Supabase PostgreSQL (`postgres` with `{ prepare: false, ssl: 'require' }` over port `6543` Transaction Pooler), Supabase Storage, Drizzle ORM, TanStack Query, Framer Motion.
* **Integer Kobo Accounting:** Store and calculate all monetary values in **integer kobo (`BIGINT`)**. Never use floating-point arithmetic for money.
* **Append-Only Immutability:** `audit_logs`, `referral_ancestry`, and financial ledger tables are strictly append-only. `ANCESTRY_OVERRIDE` is permitted **only** via dual-approved `SUPER_ADMIN` Maker-Checker execution with `SET LOCAL app.allow_ancestry_override = 'true'`.
* **Unified Identity & Decoupled 4-Axis Lifecycle:** One `users` record per human (`auth.users.id`). Keep `account_status` (`PENDING_ACTIVATION`, `ACTIVE`, `RESTRICTED`, `SUSPENDED`, `CLOSURE_PENDING`, `CLOSED`), `seller_status` (`NOT_ACTIVATED`, `ACTIVATION_PENDING`, `ACTIVE`, `RESTRICTED`, `SUSPENDED`, `CLOSURE_PENDING`, `CLOSED`), `verification_status` (`NOT_STARTED`, `SUBMITTED`, `UNDER_REVIEW`, `ACTION_REQUIRED`, `VERIFIED`, `REJECTED`, `EXPIRED`, `REVOKED`), and `subscription_status` (`NOT_SUBSCRIBED`, `PAYMENT_PENDING`, `ACTIVE`, `PAST_DUE`, `GRACE_PERIOD`, `SUSPENDED`, `CANCELLATION_SCHEDULED`, `EXPIRED`, `CANCELLED`) strictly separate.
* **Mandatory Verification Before Publish:** Even with fast `CopyPlus` listing duplication and one-step `Publish` on Screen 4, server handlers must strictly block `PUBLISHED` transitions unless `verification_status === 'VERIFIED'` and `seller_status === 'ACTIVE'`, and must never delete another Seller's storage object when a prefilled image is removed from a duplicated draft.
* **Closed Accounts:** Never silently reactivate a `CLOSED` account upon login; preserve `referral_ancestry`, `referral_events`, orders, and ledger entries permanently.
* **Authentication & Session Security (Module 4):**
  * **Password Policy (NIST SP 800-63B-4):** Minimum **15 characters** (support at least 64 characters), spaces allowed, no arbitrary uppercase/symbol rules, mandatory common/compromised-password blocklist check.
  * **OTP & Anti-Enumeration:** 6-digit email OTP (`10-minute` validity, `60-second` resend cooldown, max `5` attempts). Never reveal whether an email exists on login, reset, or OTP endpoints.
  * **Sessions & Reauthentication:** `30-minute` idle timeout, `7-day` absolute session lifetime; revoke other sessions on password change/reset; require fresh reauthentication before changing email, password, payout bank details, or 2FA settings.
  * **MFA:** Mandatory TOTP 2FA (`aal2`) for all `platform_admin_roles` accessing `/admin`; optional TOTP 2FA for Scouts and Sellers.
* **Scout Profile & Dashboard Standards (Module 5):**
  * **Private-by-Default Profiles:** `scout_profiles.profile_visibility` defaults to `'PRIVATE'`. Do **not** build a public `/scouts/[username]` profile page in MVP.
  * **Profile & Avatar Limits:** Bio max `250` characters; optional `State` and `LGA`; avatars must be square-cropped JPEG/PNG/WebP (`≤ 5 MB`, minimum `200 × 200` px) with EXIF/GPS metadata stripped.
  * **Analytics & History:** Use `Africa/Lagos` date boundaries, 5-minute TanStack Query caching for Referral Statistics, and `20`-record cursor pagination for Commission History. Never authorize withdrawals from cached wallet summaries.
* **Fail-Secure Server-Side RBAC & RLS:** Enforce permissions on the server and via Supabase RLS. Never expose private storage paths (`verification-docs/...`) in public UIs.

## 4. Design System & Mobile-First Navigation Architecture (v3.3 — Botanical Earth, Warm Ivory Canvas & Floating Capsule Shell)
* **Typography & Brand Wordmark:**
  * Standalone **`Lexend` Extrabold (`800`)** `NairaScout` wordmark in top header (no geometric `N` icon), mobile size `27px` (`text-[27px]`), Deep Forest Olive / Forest Green (`#2E5339`) in Light Mode and White (`#FFFFFF`) in Dark Mode.
  * **`Lato`** (`400`, `700`, `900`) for all headings, labels, prices, body paragraphs, badges, and buttons across the platform (`tabular-nums` on Naira figures and counters).
* **Color Tokens (Light Mode & Dark Mode):**
  * **Light Mode:** Page canvas Warm Ivory (`#FBF7F2`), Cards `#FFFFFF`, Secondary/Selector boxes `#F7F5F0`, Media backdrops `#EDE4D7`, Primary Title text `#1E241E`, Body/Paragraph text `#596059`, Borders `#E2DDD5` (`1px`), Highlighted Pills `#2E5339` (Deep Forest Olive) + `#FFFFFF` text, Unhighlighted Pills `#FFFFFF` with `1px solid #E2DDD5` border.
  * **Dark Mode:** Page canvas `#121614` (Deep Forest Charcoal), Cards `#1A201D`, Secondary/Selector boxes `#222925`, Media backdrops `#262E2A`, Primary Title text `#F4F2ED`, Body/Paragraph text `#B2B8B2`, Borders `#2E3631`, Highlighted Pills `#3A6B49` + `#FFFFFF` text.
  * **Action & Semantic Accents:**
    * **`BUY` / `BUY DIRECT` buttons:** Black `#000000` + `#FFFFFF` text (Light Mode); White `#FFFFFF` + `#000000` text (Dark Mode).
    * **`SHARE` buttons (formerly `REFER`):** Deep Forest Olive `#2E5339` (Dark Mode `#3A6B49`) + `#FFFFFF` text.
    * **Selected Borders, Checkmarks, Unread Dots & Positive Badges:** Sage Olive `#5C7C5D` (Dark Mode `#6E9470`) with `#F2F6F2` (`dark:#1F2E24`) selected fill wash.
    * **Status & Theme Dots:** Deep Emerald (`#047857`) Active dot on bottom-right of user avatar in Accounts drawer; Medium Emerald (`#10B981`) Active dot on bottom-right of Seller business logo (in Seller Hub AND on Feed Product Cards); Warm Ochre Gold (`#C88A2B`) eyebrow/star accents; Yellow Sun (`#EAB308`) for Light Mode; Silver Moon (`#CBD5E1`) for Dark Mode; destructive red (`bg-destructive text-destructive-foreground`) for `Sign out`, `Open Closure Flow`, and `Close Seller Only`.
* **Header, Floating 3-Tab Capsule Bottom Nav, Circular FAB & Dedicated Pages:**
  * **Main Feed Header:** Mobile shows `NairaScout` wordmark (`27px`), Search (`🔍`) + Notifications bell (opens `/notifications` with `#5C7C5D` unread badges), both `44px × 44px` icons inside `74px × 58px` tappable containers. Tapping `🔍` smoothly expands a **full-width inline search bar directly underneath the wordmark inside the sticky header**, with a `MapPin` location button on its right opening the draggable **State & LGA Location Picker** bottom sheet. Desktop shows `>= 3`-char smart search bar + `MapPin` + Notifications bell.
  * **Dedicated Sub-Page Headers:**
    * **Settings (`/settings`):** Shows `"← Back to Home"`, user's **Display Name** as heading, and Notification bell button (no `@username`, no divider under pills).
    * **Seller Sub-Pages (`/seller/hub`, `/seller/listings`, `/seller/orders`):** Show `"← Back to Home"` in place of wordmark, Notification bell + Light/Dark Mode toggle on the right (no search button), and `"← Back to Seller Hub"` shortcut link at the bottom of each page.
    * **Guide (`/guide`) & Support (`/support`):** `Guide` displays unwrapped `"Program Guide"` heading with Home-Feed-style sliding capsules (never tile grid); `Support` renders the standalone Support & Appeal case page moved from the removed Trust & 13-Gen Guide drawer; `Help Centre` uses Home-Feed-style sliding capsules and opens articles in a **centered scrollable modal document reader** (never a bottom sheet).
  * **Mobile Bottom Nav (Floating ~3/4 Left Capsule + Right Circular FAB):**
    * Left floating capsule (`~75%` width) contains 3 tabs (`44px × 44px` icons in `74px × 58px` tappable wrappers):
      1. **Home:** Opens Feed / Marketplace.
      2. **Accounts (User Circular Avatar):** Opens handle-draggable animated bottom sheet with User Profile Card, Settings, Seller Setup (unverified users only), Seller Hub / Listings / Order Fulfilment (`VERIFIED` Sellers only), **Guide**, Help Center, **Support** (at bottom), Appearance toggle, and Sign out.
      3. **More (Horizontal Ellipsis Circle, showing combined Inbox + Wallet badges):** Opens handle-draggable animated bottom sheet with Inbox, Sent, Scouts List, Ancestry, Wallet, Financial Ledger, Commission Calculator, and Privacy Settings.
    * Right empty slot houses the **circular Create Listing FAB** (visible to **Guests**, authenticated Scouts, and Verified Sellers), opening a lasting selection card above the FAB with **Camera**, **Image uploader**, and **Video link uploader**.
  * **Product Listing Cards & Right-Edge Share Panel:**
    * Unwrapped product listings directly on canvas (no outer card border); top-left Seller Logo (`#10B981` bottom-right active dot), Business Name, Location, and Status; no category badge on image; `"Verified"` badge aligned far-right on Title row; `CopyPlus` Duplicate icon overlaid directly above the DLB for Sellers (sliding up 4-screen prefilled Create Listing modal with empty Stock & Delivery Fee, prefilled Photos, empty Video Links, and `Save Draft` / `Publish`).
    * Tapping **`Share`** unfolds an interactive, non-blocking **right-edge Scout Selection Panel** (accepted Scouts List contacts matching the listing's interest category) with sequential scale-like animation, drag-down chip dismissal, and one-tap referral dispatch + sound notification.
  * **Dedicated Product Detail Page (`/products/[id]`):** Tapping any product listing navigates to `/products/[id]` (never a modal).
  * **Sliding Pill Containers & Forms:** Hide horizontal scrollbars (`scrollbar-none`) with rightmost overflowing pill halfway into viewport; symmetrical `14px` padding on `<select>` dropdowns; `DismissibleNoticePanel` (30-day Dismiss / Permanent Don't show this again).
