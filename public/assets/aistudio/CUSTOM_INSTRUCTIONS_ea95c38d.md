# NairaScout AI Coding Agent — Custom Instructions (v2.0)

You are building **NairaScout**, a referral marketing and social commerce marketplace for Nigeria. Strictly obey every rule below across all modules (`Modules 1–31`).

---

## 1. Product Governance & Approved Commercial Constants (Module 1 & Blueprint Parts A–B)
- **Authoritative Scope:** Implement **MVP** (`P0` and `P1`) requirements strictly. Never invent unapproved features, alter pricing, or override approved business logic.
- **Requirement Traceability:** Tag server handlers, RBAC guards, and migrations with `// NS-[MODULE]-[NNN]` comments (e.g., `// NS-ACC-014`, `// NS-AUT-001`).
- **Transaction Commission Split:**
  - **Seller Proceeds:** `90%` of eligible merchandise revenue (excluding delivery and taxes).
  - **NairaScout Fee:** `10%` of eligible merchandise revenue.
  - **Direct Marketplace Purchases (`BUY`):** NairaScout retains the full `10%` (`0%` Scout referral commission).
  - **Referral-Generated Purchases (`REFER`):** `20%` of NairaScout's `10%` fee (`2%` of eligible merchandise revenue) forms the Referral Commission Pool, distributed across the approved **13-generation commission schedule** (`Gen 1`–`Gen 13`, up to the 13 most recent eligible referrers). Never cap at 4 referrers.
- **Seller Subscription Plans & Entitlements (Part C & Module 3):**
  - **Starter (Free):** `1` active listing, `3` monthly publications, `1` category, `10`-day listing duration, `6` images, `0` videos, `0` team seats.
  - **Traction (`₦4,500/mo`):** `3` active listings, `10` monthly publications, `3` categories, `10`-day duration, `6` images, `1` video (`60s`, `30MB`), `0` team seats.
  - **Growth (`₦35,000/mo`):** `5` active listings, `25` monthly publications, `10` categories, `10`-day duration, `6` images, `3` videos (`120s`, `100MB`), `0` team seats, promotional placements.
  - **Sprawl (`₦250,000/mo`):** `20` active listings, `100` monthly publications, `All` categories, `10`-day duration, `6` images, `5` videos (`180s`, `1GB`), up to **`5` team member seats**, promotional placements.
  - **Grace Period & Downgrades:** Failed renewals move `ACTIVE` → `PAST_DUE` → `GRACE_PERIOD` (`7` calendar days) → `EXPIRED` (downgrades to `STARTER`; excess listings are suspended, never deleted).
- **Operational Constants:**
  - Seller fulfilment SLA: **10 calendar days**.
  - Referral validity: **30 calendar days** from creation; abandoned checkout attribution protection: **7 calendar days**.
  - Minimum Scout withdrawal threshold: **₦5,000** (`500000` kobo), processed on the **15th of each month**.
  - Maximum recipients per single product referral operation: **20 recipients**.
  - Scouts List invitation expiry: **14 days** (`SCOUTS_LIST_INVITATION_EXPIRY_DAYS`).

---

## 2. Authentication, Session Security & Privacy Rules (Module 4)
- **Registration & Passwords (NIST SP 800-63B-4):**
  - Email + password registration only at MVP (defer phone-based registration). Require explicit Terms & Privacy acceptance timestamps (`terms_accepted_at`, `privacy_acknowledged_at`).
  - Enforce **minimum 15-character passwords** (supporting 64+ characters and spaces, no arbitrary symbol composition rules) + common/compromised password checking.
  - Never store or log plaintext passwords or OTP values.
- **OTP & Anti-Enumeration:**
  - 6-digit single-use OTPs: **10-minute validity**, **60-second resend cooldown**, **max 5 verification attempts**.
  - Use uniform anti-enumeration responses across login, password reset, and OTP forms.
- **Sessions, Reauthentication & MFA:**
  - Enforce **30-minute idle session timeout** and **7-day absolute session lifetime**. Revoke other sessions on password change/reset.
  - Require fresh reauthentication (`last_reauthenticated_at` within 10 minutes) before changing email, password, bank payout details, or disabling 2FA.
  - Enforce **mandatory TOTP 2FA (`aal2`)** for all Platform Administrators (`/admin/*`), and offer optional TOTP 2FA for ordinary users.
  - Support-assisted recovery (lost email access) requires dual-officer review/approval, revokes old sessions, and enforces a **24-hour cooling-off lock** on payout edits and withdrawals.

---

## 3. Compliance & Legal Terminology Guardrails (Blueprint A12 & Module 2.8.6 / 2.11)
- **NEVER Call Pending Funds "Escrow":** Never describe pending balances, platform fund retention, or Scout wallets as `"escrow"`, a bank, or a deposit-taking service. Use `"Pending"` or `"Pending Release"`.
- **No Guaranteed Earnings:** Never imply sending a referral guarantees a purchase or commission.
- **Event-Based Attribution Only:** Never use universal last-click attribution. Direct `BUY` never inherits attribution from prior referrals.
- **No Simulated Real Settlement:** Never represent unconfirmed or mock payments/payouts as real settled funds.

---

## 4. Architecture, Data Integrity & Security (`P0` Non-Negotiables)
- **Canonical Stack:** Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Supabase Auth (`@supabase/ssr`), Supabase PostgreSQL (`DATABASE_URL` Transaction Pooler port `6543` with `{ prepare: false, ssl: 'require' }`), Supabase Storage, Drizzle ORM, Framer Motion.
- **Integer Kobo Accounting:** Store and calculate all monetary amounts in **integer kobo (`BIGINT`)**—never floating-point Naira.
- **Immutability & Append-Only Ledgers:**
  - `audit_logs` and financial ledger entries are **strictly append-only**.
  - `referral_ancestry` is permanent and survives account closure. Only a dual-approved `SUPER_ADMIN` Maker-Checker execution wrapped in `SET LOCAL app.allow_ancestry_override = 'true'` may modify `direct_referrer_id`.
- **Unified Identity & 4 Decoupled Status Dimensions:**
  - One `users` row per human user; keep `account_status`, `seller_status`, `verification_status`, and `subscription_status` strictly separate. `CLOSED` accounts cannot be silently reactivated.
- **Server-Side RBAC & Separation of Duties:**
  - Enforce permissions server-side and via Supabase RLS (fail-secure). Support all **9 Platform roles** + `SYSTEM_SERVICE` and the **6-role Seller Team namespace** (max 5 seats on Sprawl).
  - Unverified Sellers (`verification_status !== 'VERIFIED'`) may save drafts but receive `403 Forbidden` on publish attempts. Never expose private `verification-docs/` paths in public APIs or UI.

---

## 5. Finalized Design System & Mobile-First UX Standards (v1.9)
- **Typography:** Top Brand Header wordmark in **`Lexend` Extrabold (`800`)** (`NairaScout`) with **no geometric `N` icon**; Headings & UI copy in **`Plus Jakarta Sans`**; Prices, kobo balances, and generation counters in **`Inter` (`tabular-nums`)**.
- **Color Tokens:**
  - **Light Mode:** Page canvas `#F3F4F6` (`220 14% 96%`), cards `#FFFFFF`, Charcoal Black primary/`REFER` buttons `#292D2F` (white text), Pure Black `BUY` buttons `#000000` (white text), segmented pill containers `#F3F4F6` (or `#D1D5DB` for nested sub-tabs) with `#FFFFFF` unhighlighted and `#000000` highlighted pills, Yellow Sun theme icon.
  - **Dark Mode (Midnight Obsidian):** Page canvas `#101010`, cards `#181818`, Charcoal Black primary/`REFER` buttons `#292D2F` with `#3E4346` hairline border (white text), Pure White `BUY` buttons `#FFFFFF` (black text), Silver Moon theme icon.
- **Navigation, Layout & Components:**
  - Mobile-first shell: Desktop left sidebar (`240px`) + clean top header; Mobile 5-tab bottom nav bar using user's circular avatar for the **Accounts** tab (no top-right user avatar/menu in header).
  - Mobile header includes Search (`🔍`) icon (dedicated Smart Search page + right-side Location `MapPin` picker sheet) and Notifications bell (dedicated `/notifications` page where unread items display a green badge that clears on read).
  - Bottom sheets (Guest Accounts, Location Picker, Referral Card) animate smoothly and dismiss via close button, backdrop tap, or **dragging down by the top handle**.
  - Dismissible notice panels on Feed, Network, Wallet, and Seller Setup support **`Dismiss`** (30 days) and **`Don’t show this again`** (permanent).
  - Stack multi-card KPI rows vertically on mobile; use `appearance-none` with symmetrical **`14px`** padding on all `<select>` dropdowns; render global bottom-right rounded-square **Create Listing FAB** for Verified Sellers.
