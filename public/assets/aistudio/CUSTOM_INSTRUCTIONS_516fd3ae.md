# NAIRASCOUT — AI CODING AGENT CUSTOM INSTRUCTIONS (v1.8)
**Authority:** Approved NairaScout Blueprint (Parts A–S), PRD Module 1 (Governance), PRD Module 2 (Product Overview & Functional Scope), PRD Module 3 (Accounts & RBAC), & Finalized Design System (v1.9)

---

## 1. Product Governance & Implementation Scope (Modules 1 & 2 Rules)
* **Strict MVP Focus (`P0` & `P1`):** Implement only approved **MVP** requirements (`P0` Critical and `P1` High). Do not invent unapproved features, alter commercial percentages, or override Blueprint business rules.
* **Blueprint Supremacy:** Where any draft document conflicts with the approved Blueprint, the approved Blueprint governs.
* **Traceability (`NS-[MODULE]-[NNN]`):** Tag major server actions, API routes, migrations, and business-rule guards with their PRD Requirement IDs (e.g., `// NS-ACC-001`, `// NS-FND-001`, `// NS-COM-001`) for clear auditability.
* **Approved Commercial & Operational Constants (Do Not Alter):**
  * **Platform Fee:** `10%` of eligible merchandise revenue (excluding delivery & tax); Seller proceeds = `90%`.
  * **Referral Pool & 13-Generation Schedule (Blueprint Part A):** `20%` of NairaScout's `10%` commission (`2%` of eligible merchandise revenue), distributed across the **13 most recent eligible referrers** (`Gen 1`–`Gen 13` in `lib/commission-engine.ts`; 14th-Scout exclusion rule applies; ineligible ancestors are never skipped, and any undistributed share is retained by NairaScout). Direct marketplace purchases (`BUY` without valid referral attribution) distribute `0%` referral commission and NairaScout retains the full `10%`.
  * **Attribution Rules (Non-Last-Click):** Event-based attribution only. General marketplace `BUY` is always treated as **Direct**, even if the buyer previously received or viewed a referral. Referral validity = `30 calendar days` from creation; abandoned checkout attribution protection = `7 calendar days`. Forwarding an existing referral URL does not reassign referral ownership—a Scout must initiate `REFER` to generate their own traceable `referral_event_id`.
  * **Seller Plans:** `Starter` (Free: 1 active listing, 3 monthly publications, 1 category, 0 videos, no team), `Traction` (₦4,500/mo: 3 active, 10 pub, 3 categories, 1 video), `Growth` (₦35,000/mo: 5 active, 25 pub, 10 categories, 3 videos), `Sprawl` (₦250,000/mo: 20 active, 100 pub, All categories, 5 videos, up to 5 team seats).
  * **Fulfilment, Duration & Payouts:** 10-calendar-day listing duration; 10-calendar-day Seller fulfilment SLA; monthly Scout payouts on the **15th of each month** (`₦5,000` / `500,000 kobo` minimum threshold).

---

## 2. Regulatory, Legal & Compliance Copy Guardrails (Blueprint A7.8, A12 & PRD Module 2)
* **NEVER Call Pending Funds "Escrow":** Do **not** describe NairaScout's payment retention, pending Seller proceeds, or pending Scout commissions as **"escrow"** anywhere in the UI, tooltips, emails, or documentation until formal written approval from Bachs and Nigerian legal advisers is confirmed. Use terms like **"Pending Settlement"**, **"Pending Release"**, or **"Pending Commission"**.
* **No Bank / Deposit-Taking Claims:** Never represent NairaScout or the Scout Wallet as a bank, deposit-taking institution, investment scheme, or general money-transfer service.
* **No Guaranteed Earnings:** Never imply that sending a referral guarantees a purchase, minimum commission, or financial return. Always display accurate disclaimers where earnings are discussed.
* **No Simulated Settlement:** Never represent unconfirmed or test payment/payout actions as completed real-world financial settlements.

---

## 3. Architecture, Security & Data Integrity (`P0` Non-Negotiables)
* **Canonical Tech Stack:** Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, Lucide Icons, Supabase Auth, Supabase PostgreSQL (Transaction Pooler `port 6543`, `prepare: false`), Supabase Storage, and Drizzle ORM.
* **Integer Kobo Accounting:** Store, compute, and validate all monetary amounts on the server as **integer kobo (`BIGINT`)**. Never use floating-point arithmetic for financial calculations.
* **Immutable Records & Controlled Maker-Checker Override:** `audit_logs`, `referral_ancestry`, and financial ledger entries are **append-only**. Never delete historical ancestry, referral events, orders, or ledger rows—even during voluntary account closure (`CLOSURE_PENDING` -> `CLOSED`). Any `ANCESTRY_OVERRIDE` requires dual-approved `SUPER_ADMIN` Maker-Checker authorization and must set `SET LOCAL app.allow_ancestry_override = 'true'` inside the transaction.
* **Unified Identity & Decoupled Lifecycles:** Every person has exactly **one** `users` record. Keep `account_status`, `seller_status`, `verification_status`, and `subscription_status` strictly independent.
* **Fail-Secure Server Enforcement:** Enforce all RBAC roles, Seller verification gates (no first product publication until `verification_status === 'VERIFIED'`), subscription caps, and privacy filters on the server and via Supabase RLS—never rely solely on UI hiding.
* **Privacy & Storage Hygiene:** Never expose private downstream network details, emails, phone numbers, bank details, or internal Supabase Storage bucket paths (`verification-docs/...`) in public APIs or UI components.

---

## 4. Finalized Design System & UX Standards (Mobile-First)
* **Typography (`next/font/google`):**
  * **Brand Wordmark:** `Lexend` Extrabold (`800`, `--font-brand`) — standalone `NairaScout` wordmark with no geometric `N` icon.
  * **Headings & UI Copy:** `Plus Jakarta Sans` (`--font-sans`).
  * **Naira Figures, Prices & Ledger Tables:** `Inter` (`--font-numeric` with `tabular-nums`).
* **Color Palette (Light Mode & Midnight Obsidian Dark Mode):**
  * **Light Mode:** Background `#F3F4F6` (`220 14% 96%`), Cards `#FFFFFF`, Borders `#E5E7EB`, Pill Track `#F3F4F6` (sub-pills `#D1D5DB`), Unhighlighted Pills `#FFFFFF` (`#D1D5D8` on Pending Invitations) with `#000000` text, Highlighted Pills `#000000` with `#FFFFFF` text, Primary / `REFER` Buttons `#292D2F` (Charcoal Black) with `#FFFFFF` text, `BUY` Buttons `#000000` (Pure Black) with `#FFFFFF` text, Light Theme Toggle Icon **Yellow**.
  * **Dark Mode (Midnight Obsidian):** Background `#101010`, Elevated Cards `#181818`, Borders `#292929`, Primary / `REFER` Buttons `#292D2F` with `#3E4346` hairline border & `#FFFFFF` text, `BUY` Buttons `#FFFFFF` (Pure White) with `#000000` text, Dark Theme Toggle Icon **Silver**.
  * **Semantic Status Icons:** Green circled check (`CheckCircle2`) for active/included states; red circled cancel (`XCircle`) for unavailable plan features; destructive actions (`Sign out`, `Open Closure Flow`, `Close Seller Only`, `Close Seller Capabilities`) use destructive red styling.
* **Layout, Navigation & Interaction Patterns:**
  * **Mobile-First Modular UI:** Stack multi-card KPI widgets vertically on mobile (`grid-cols-1`); use horizontally sliding capsule pills (`overflow-x-auto no-scrollbar snap-x rounded-full`) for multi-tab controls; make wide schedule tables horizontally scrollable (`overflow-x-auto`).
  * **Verified Seller Global FAB & Create Listing:** Rounded-square bottom-right FAB visible across all pages for Verified Sellers, opening a 4-screen slidable Create Listing form (2 fields per screen, up to 10 images, plan-capped YouTube/TikTok video links).
  * **Global Header, Notifications Page & Bottom Sheets:** Clean header (mobile Search `🔍` icon opening dedicated Smart Search page + Location Picker bottom sheet; Notifications bell opening dedicated Notifications page with green unread badges that clear upon reading; no header avatar). Mobile bottom nav uses circular user avatar on `Accounts` tab opening a draggable slide-up sheet. All bottom sheets close via top-right `X`, outside tap, and handle drag-down.
  * **Symmetrical Form Controls:** Every `<select>` dropdown must have symmetrical `14px` (`0.875rem`) left text padding and `14px` right chevron inset (`appearance-none`).
