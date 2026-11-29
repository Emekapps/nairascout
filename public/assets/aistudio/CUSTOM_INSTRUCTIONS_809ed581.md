# NairaScout AI Coding Agent Custom Instructions (v2.2)
**Authority:** Approved NairaScout Blueprint (Parts A–B) & PRD Modules 1–5

## 1. Product Governance & Commercial Constants (Module 1 & Part A Supremacy)
* **Strict MVP Scope:** Implement only approved `MVP` (`P0` and `P1`) requirements. Do not invent features or override approved commercial rules.
* **Traceability:** Tag server handlers, schemas, and core components with Requirement IDs (`// NS-[MODULE]-[NNN]`, e.g., `// NS-ACC-001`, `// NS-AUT-001`, `// NS-SCT-001`).
* **Commercial Constants:**
  * **Transaction Split:** `90%` Seller proceeds / `10%` NairaScout transaction commission on eligible merchandise revenue (excluding delivery & tax).
  * **Referral Commission Pool:** `20%` of NairaScout's `10%` commission (`2%` of eligible merchandise revenue), distributed across up to **13 generations** (`Gen 1`–`Gen 13`, the 13 most recent eligible referrers per `lib/commission-engine.ts`). Direct marketplace `BUY` orders yield `0%` Scout commission.
  * **Attribution Rules:** Strict **event-based attribution** (`30-day` referral validity; `7-day` abandoned checkout attribution protection). Never use universal last-click attribution.
  * **Payout & SLA Rules:** Minimum Scout withdrawal threshold is **`₦5,000` (`500,000` kobo)**, processed on the **15th of each month** (subject to a **24-hour cooling-off lock** after support-assisted account recovery). Seller fulfilment SLA is **10 calendar days**.
  * **Seller Plans:** `Starter` (Free: 1 active, 3 monthly pubs, 1 category, 0 videos, 0 team), `Traction` (`₦4,500`/mo: 3 active, 10 pubs, 3 categories, 1 video, 0 team), `Growth` (`₦35,000`/mo: 5 active, 25 pubs, 10 categories, 3 videos, 0 team), `Sprawl` (`₦250,000`/mo: 20 active, 100 pubs, All categories, 5 videos, **up to 5 team seats**).
  * **Renewal Grace Period & Referral Batch Cap:** `7-calendar-day` subscription renewal grace period; maximum **20 recipients** per product referral operation.

## 2. Compliance Terminology Guardrails (Mandatory)
* **NEVER Use the Word "Escrow":** Do not describe pending balances, fund retention, or wallets as `"escrow"` anywhere in UI copy, tooltips, policies, or code comments. Use `"Pending"`, `"Pending Release"`, or `"Pending Fulfilment"`.
* **Non-Bank Boundary:** Never describe NairaScout as a bank, deposit-taking institution, or money-transfer operator, and never imply guaranteed referral earnings.
* **No Simulated Settlement:** Never simulate real payment or payout settlement before verified server-side provider confirmation.

## 3. Architecture, Security & Data Integrity (`P0` Non-Negotiables)
* **Stack:** Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Supabase Auth (`@supabase/ssr`), Supabase PostgreSQL (`postgres` with `{ prepare: false, ssl: 'require' }` over port `6543` Transaction Pooler), Supabase Storage, Drizzle ORM, TanStack Query, Framer Motion.
* **Integer Kobo Accounting:** Store and calculate all monetary values in **integer kobo (`BIGINT`)**. Never use floating-point arithmetic for money.
* **Append-Only Immutability:** `audit_logs`, `referral_ancestry`, and financial ledger tables are strictly append-only. `ANCESTRY_OVERRIDE` is permitted **only** via dual-approved `SUPER_ADMIN` Maker-Checker execution with `SET LOCAL app.allow_ancestry_override = 'true'`.
* **Unified Identity & Decoupled 4-Axis Lifecycle:** One `users` record per human (`auth.users.id`). Keep `account_status` (`PENDING_ACTIVATION`, `ACTIVE`, `RESTRICTED`, `SUSPENDED`, `CLOSURE_PENDING`, `CLOSED`), `seller_status` (`NOT_ACTIVATED`, `ACTIVATION_PENDING`, `ACTIVE`, `RESTRICTED`, `SUSPENDED`, `CLOSURE_PENDING`, `CLOSED`), `verification_status` (`NOT_STARTED`, `SUBMITTED`, `UNDER_REVIEW`, `ACTION_REQUIRED`, `VERIFIED`, `REJECTED`, `EXPIRED`, `REVOKED`), and `subscription_status` (`NOT_SUBSCRIBED`, `PAYMENT_PENDING`, `ACTIVE`, `PAST_DUE`, `GRACE_PERIOD`, `SUSPENDED`, `CANCELLATION_SCHEDULED`, `EXPIRED`, `CANCELLED`) strictly separate.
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

## 4. Design System & Mobile-First UX Standards (v2.2)
* **Typography:** Standalone **`Lexend` Extrabold (`800`)** `NairaScout` wordmark in top header (no geometric `N` icon); **`Plus Jakarta Sans`** for headings/UI copy; **`Inter` (`tabular-nums`)** for Naira prices, wallet balances, and generation figures.
* **Color Tokens:**
  * **Light Mode:** Canvas `#F3F4F6`, Cards/Unhighlighted Pills `#FFFFFF` (with the exact same `1px` border color and thickness as Light Mode search bar inputs), Secondary Badges `#D1D5D8`, Highlighted Pills `#000000` + white text.
  * **Dark Mode (Midnight Obsidian):** Canvas `#101010`, Cards `#181818`.
  * **Commerce & Referral Action Buttons:** **`BUY` / `BUY DIRECT` buttons = Red (`#E53935`)** + white text; **`REFER` buttons = Black (`#000000`)** + white text (with subtle `#2E2E2E` border in Dark Mode).
  * **Semantic Accents:** **Deep Emerald (`#005B46`)** for all positive/active badges, unread notification badges, checkmarks (`CheckCircle2`), positive links, and semantic highlights; Yellow Sun (`#EAB308`) for Light Mode icon, Silver Moon (`#CBD5E1`) for Dark Mode icon; red circled cancel (`XCircle`) for unavailable features; destructive red (`bg-destructive text-destructive-foreground`) for `Sign out`, `Open Closure Flow`, and `Close Seller Only`.
* **Navigation & Layout:**
  * **Product Detail Route:** Tapping any product listing card opens a dedicated **Product Detail Page (`/products/[id]`)** (never a modal), featuring `BUY DIRECT` (`#E53935`) and `REFER` (`#000000`).
  * **Sliding Pill Containers:** Hide horizontal scrollbars completely (`scrollbar-none`), and ensure overflowing mobile pill bars position the rightmost visible pill **halfway into the viewport** as a horizontal-scroll affordance.
  * **Header & Bottom Nav:** Mobile header shows Search (`🔍`) + Notifications bell (opens full Notifications page with `#005B46` unread badges); Desktop header shows `>= 3`-char smart search bar + Notifications bell. Mobile Bottom Nav uses user's circular avatar for `Accounts` tab (opens handle-draggable animated bottom sheet).
  * **Verified Seller FAB & Forms:** Rounded-square bottom-right FAB opens a 4-screen slidable `Create Listing` wizard (`Save Draft` on Screen 4); stack multi-widget KPI cards and multi-field forms vertically on mobile; style `<select>` dropdowns with symmetrical `14px` left/right padding; use `DismissibleNoticePanel` (`30-day Dismiss` / `Permanent Don't show this again`).
