# NAIRASCOUT — ACCOUNTS SETTINGS, SELLER HUB, LISTINGS & ORDER FULFILMENT OVERHAUL PRD (v3.2)

**Document Version:** 3.2  
**Target Codebase:** `nairascout-main` (Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, Drizzle ORM)  
**Governing Baseline:** `CUSTOM_INSTRUCTIONS.md` (v3.2) & Botanical Earth / Warm Ivory (`#FBF7F2`) Design System (`v3.1`)

---

## 1. Objective & Architectural Guardrails

Implement the targeted UI, header, selection-card, and layout refinements across **Accounts > Settings**, **Accounts > Seller Hub**, **Accounts > Listings**, and **Accounts > Order Fulfilment**, and rename the **`Sprawl`** subscription plan to **`Growth Plus`** across the entire UI and database.

### Non-Negotiable Guardrails
1. **Zero Logic/Security Regression:** Preserve all server-side RBAC, Supabase RLS, `lib/commission-engine.ts` (13-generation schedule), integer kobo (`BIGINT`) accounting, NIST 15-character password rules, TOTP 2FA (`aal2`), private-by-default Scout profiles, 250-char bio limit, 5 MB / 200×200 px square avatars, and 20-item cursor pagination.
2. **Botanical Earth & Warm Ivory Tokens (`v3.1`):**
   * Light Mode Canvas: `#FBF7F2` (Warm Ivory), Cards: `#FFFFFF` (`1px solid #E2DDD5`), `BUY`: `#6B4214`, `REFER` & Active Pills: `#2E5339`, Selected Card Borders & Checkmarks: Sage Olive `#5C7C5D` with `#F2F6F2` selected tint (`dark:#1F2E24` & `#6E9470` in Dark Mode `#121614` / `#1A201D`).
3. **Traceability:** Tag updated components and routes with `// NS-UI-320` comments.

---

## 2. Global Plan Rename: `Sprawl` → `Growth Plus` (`NS-UI-321`)

* **Scope:** Replace `"Sprawl"` with **`"Growth Plus"`** anywhere it appears as a subscription plan title across the UI and constants:
  * `lib/seller-plans.ts` (`name: 'Growth Plus'` for internal plan code `'SPRAWL'` so existing database enum rows remain 100% compatible without breaking foreign keys).
  * `lib/constants/foundation-content.ts`
  * `components/SellerHubView.tsx`
  * `components/SettingsView.tsx`
  * `components/AdminConsoleView.tsx`
  * `components/TrustGuideDrawer.tsx`
  * `components/trust/ProgrammeRulesView.tsx`
  * `components/trust/HelpCentreView.tsx`
  * `components/seller/CreateListingWizard.tsx`
  * Any fallback policy/help text or tooltip referencing `"Sprawl"`.

---

## 3. Section A — Accounts > Settings (`NS-UI-322`)

**Target Files:** `components/SettingsView.tsx`, `components/DedicatedAppView.tsx`, `components/layout/TopUtilityBar.tsx`

### A.1 Header (`Accounts > Settings`)
1. **Replace Username With Notification Button:** Remove `@username` from the Settings top header and render the **Notifications Bell button** (with live `#5C7C5D` unread dot opening `/notifications`).
2. **Page Heading = User's Display Name:** Replace the `"Account Settings"` page heading with the authenticated user's **Display Name** (`profile.displayName`).
3. **Remove Divider Line:** Remove the horizontal divider line underneath the Settings capsule pills (`Profile`, `Privacy Controls`, `Verification`, `Account Lifecycle`).

### A.2 `Profile` Pill
1. **Avatar Uploader Container:** Remove the helper text `"Square-cropped with EXIF/GPS metadata stripped automatically."` from inside the avatar uploader card (keep the client/server square crop and EXIF/GPS stripping logic active).
2. **Separate `Bio` Container:** Extract the **Bio** textarea (`maxLength={250}` + live `X / 250` counter) into its own standalone card container (`rounded-2xl border border-border bg-card p-4`).
3. **Unwrapped 3-Column Rounded-Square Tiles for `Preferred Categories`:**
   * Do **not** wrap `Preferred Categories` in an outer card container—render the section label directly on the canvas followed by a **3-column grid (`grid-cols-3 gap-2.5`)** so **three category tiles comfortably fit horizontally per row on mobile**.
   * Replace capsule pills with **rounded-corner square selection tiles** (`aspect-square` or `min-h-[84px] rounded-xl p-2.5 flex flex-col items-center justify-center text-center transition-all`):
     * **Selected State:** Highlighted `2px` border (`border-2 border-[#5C7C5D] bg-[#F2F6F2] dark:bg-[#1F2E24]`) + visible Sage Olive **checkmark icon (`CheckCircle2`)**.
     * **Unselected State:** `border border-[#E2DDD5] dark:border-[#2E3631] bg-card`.
4. **Unwrapped `"Save Profile Changes"` Button:** Render the **`"Save Profile Changes"`** submit button directly on the page canvas—do **not** wrap it in a card container.
5. **Remove Shortcut Link:** Remove `"Manage Privacy & Profile Visibility →"` from the Profile tab.

### A.3 `Privacy & Referrals` Pill → Renamed to `Privacy Controls`
1. **Rename Pill:** Change the pill label `"Privacy & Referrals"` to **`"Privacy Controls"`**.
2. **Move `"Blocked Users"` Stat Card to Top:** Render the **`"Blocked Users"`** stat card at the very top of the `Privacy Controls` tab.
3. **Remove Section Title:** Remove the heading `"Scouts List, Profile Privacy & Referral Controls"`.
4. **`Scout Profile Visibility` Container + Selection Cards:**
   * Wrap **`"Scout Profile Visibility"`** in its own standalone card container (`rounded-2xl border border-border bg-card p-4 space-y-3`).
   * Replace the `<select>` dropdown with **3 stacked privacy selection cards**, each showing the option name, short description, and a **Sage Olive checkmark (`CheckCircle2`) + highlighted border (`border-2 border-[#5C7C5D] bg-[#F2F6F2] dark:bg-[#1F2E24]`)** when selected:
     * **`Private (Default)`** (`PRIVATE`) — *"Hide optional bio, State/LGA and categories"*
     * **`Scouts List Only`** (`CONTACTS_ONLY`) — *"Share optional details with contacts"*
     * **`Public Directory`** (`PUBLIC`) — *"Share optional details in Scouts search"*
   * Directly underneath the 3 privacy selection cards (inside or below the group), display:
     > *"Email address, phone number, Scouts List connections, referral ancestry, and wallet figures remain strictly private regardless of visibility mode."*
5. **`Scouts List Invitation` Container + Selection Cards:**
   * Wrap **`"Scouts List Invitation"`** with the support text **`"Who can send you invitations?"`** underneath in a separate card container (`rounded-2xl border border-border bg-card p-4 space-y-3`).
   * Replace the `<select>` dropdown with **3 stacked privacy selection cards**, each featuring option name, short description, and checkmark + highlighted `#5C7C5D` border when selected:
     * **`Everyone`** (`ANYONE`) — *"Any active Scout can invite you"*
     * **`Contacts Only`** (`MUTUAL_CONTACTS`) — *"Only Scouts sharing a mutual contact"*
     * **`Nobody`** (`NOBODY`) — *"Disable all incoming Scouts List invites"*
6. **`Mute Incoming Product Referrals` Container:**
   * Wrap the checkbox **`"Mute Incoming Product Referrals"`** together with its description text **`"When enabled, other Scouts cannot dispatch new product referral cards to your inbox. Your permanent ancestry links remain unaffected"`** inside its own separate card container (`rounded-2xl border border-border bg-card p-4`).
7. **Unwrapped `"Save Privacy Preferences"` Button:** Render the **`"Save Privacy Preferences"`** button directly on the page canvas—do **not** wrap it in a container.

### A.4 `Verification & Banking` Pill → Renamed to `Verification`
1. **Rename Pill:** Change the pill label `"Verification & Banking"` to **`"Verification"`**.
2. **Reorder Sections:** Move the submission section to the **top** of the `Verification` tab (above the `"Verification Records"` section).
3. **Rename Section Title:** Change `"Submit Verification/Bank Details"` to **`"Submit Verification Details"`**.
4. **Selection Cards Replacing Dropdown:**
   * Replace the verification type `<select>` dropdown with **4 selection cards** (`grid-cols-1 sm:grid-cols-2 gap-2.5`), each displaying option name, short description, and a **Sage Olive checkmark (`CheckCircle2`) + highlighted border (`border-2 border-[#5C7C5D] bg-[#F2F6F2] dark:bg-[#1F2E24]`)** when selected:
     * **`IDENTITY`** — *"NIN/Passport/Driver's Licence"*
     * **`PAYOUT BANK`** (`PAYOUT_BANK`) — *"Naira Settlement Account"*
     * **`SELLER`** — *"Additional Seller Proof"*
     * **`BUSINESS`** — *"CAC Registration"*

---

## 4. Section B — Accounts > Seller Hub (`NS-UI-323`)

**Target Files:** `app/seller/hub/page.tsx`, `components/SellerHubView.tsx`, `components/DedicatedAppView.tsx`, `components/layout/TopUtilityBar.tsx`

### B.1 Header (`Accounts > Seller Hub`)
1. **Replace Wordmark With `"← Back to Home"`:** In the top header when viewing Seller Hub, replace the `NairaScout` wordmark with a clean **`"← Back to Home"`** link/button navigating to `/`.
2. **Remove Search Button:** Hide/remove the Search (`🔍`) icon button from the header.
3. **Add Light/Dark Mode Toggle:** Render `<ThemeToggle />` (Yellow Sun `#EAB308` / Silver Moon `#CBD5E1`) to the **right** of the Notification bell button in the header.

### B.2 Page Heading Area (`Accounts > Seller Hub`)
1. **Remove `"← Back"` Link** from the top of the page heading area.
2. **Seller Logo + `"Change Logo"` Capsule:**
   * Replace the `"Seller Hub"` text heading with the **Seller's rounded-square Business Logo** (`w-16 h-16 rounded-2xl object-cover` with the Medium Emerald `#10B981` active dot when `seller_status === 'ACTIVE'`) alongside a **`"camera icon + Change Logo"` capsule button** (`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border border-border bg-card`) positioned at the **lower right hand beside the Logo**.
3. **Stacked Seller Details (Unwrapped — Do NOT Wrap in a Container):**
   * Directly below the Seller's Logo row, render these elements unwrapped on the page background in top-to-bottom order:
     1. **Business Name + Seller Type:** e.g., **`"Emikado Electronics (INDIVIDUAL)"`** (`${sellerProfile.sellerName} (${sellerProfile.sellerType})`).
     2. **Seller Status & Verification Status Badges Side-by-Side:** e.g., Seller: ACTIVE badge alongside Verification: VERIFIED badge.
     3. **Subscription Plan Badge:** e.g., Plan: Growth Plus (or Starter, Traction, Growth).
     4. **"Close Seller Capabilities" Button:** Action button triggering the Seller capability closure flow.
     5. **Remove Divider Line** above the chip toggle (Overview / Plans).

### B.3 Chips Toggle > Overview Chip

1. **Replace "Listings →" Shortcut:** Replace the "Listings →" shortcut link/card with a "Close Seller Capabilities →" shortcut link inside its container card.
2. **Remove "Order Fulfilment" Shortcut:** Remove the "Order Fulfilment" shortcut link and its container card from the Overview chip.
3. **Bottom Navigation Link:** Add **"← Back to Seller Hub"** shortcut link at the bottom of the page.

### B.4 Chips Toggle > Plans ([active plan]) Chip

1. **Rename Sprawl → Growth Plus:** Display **"Growth Plus"** on the top subscription tier card (and in the chip label if active).
2. **"Close Seller Capabilities →" Container Link Under Growth Plus Card:**
	• Directly underneath the **"Growth Plus"** plan card, render a card container (rounded-2xl border border-border bg-card p-4) containing the text shortcut link **"Close Seller Capabilities →"** (styled as a clean text link—do NOT turn it into a solid red button).
3. **Bottom Navigation Link:** Add **"← Back to Seller Hub"** shortcut link at the bottom of the page.

### 5. Section C — Accounts > Listings (NS-UI-324)

**Target Files:** app/seller/listings/page.tsx, components/SellerHubView.tsx, components/DedicatedAppView.tsx, components/layout/TopUtilityBar.tsx

**C.1 Header (Accounts > Listings)**

1. **Replace Wordmark With "← Back to Home"**.
2. **Remove Search Button.**
3. **Add Light/Dark Mode Toggle** to the **right** of the Notification button.

**C.2 Page Heading Area (Accounts > Listings)**

1. **Remove "← Back" Link.**
2. **Rename Heading to "Your Listings":** Replace "Listings" with **"Your Listings"**.
3. **Quick KPI Stats Under Heading:** Directly underneath "Your Listings", render the compact KPI summary line (tabular-nums), e.g.:**3/3 active • 0 Drafts • 3/10 monthly publications**
4. **Replace Top "← Back to Seller Hub" Link With "+ Create Listing" Button:**
	• In the heading area, replace "← Back to Seller Hub" with the primary **"+ Create Listing"** button (navigating to /seller/listings/new).
5. **Remove Divider Line** below the heading area.
6. **Bottom Navigation Link:** Add **"← Back to Seller Hub"** shortcut link at the bottom of the page.

### 6. Section D — Accounts > Order Fulfilment (NS-UI-325)

**Target Files:** app/seller/orders/page.tsx, components/SellerHubView.tsx, components/DedicatedAppView.tsx, components/layout/TopUtilityBar.tsx

**D.1 Header (Accounts > Order Fulfilment)**

1. **Replace Wordmark With "← Back to Home"**.
2. **Remove Search Button.**
3. **Add Light/Dark Mode Toggle** to the **right** of the Notification button.

**D.2 Page Heading Area (Accounts > Order Fulfilment)**

1. **Remove "← Back" Link.**
2. **Remove Divider Line.**
3. **Remove Sub-Heading:** Remove "Order Fulfilment & Commission Release Pipeline".
4. **Update Supporting Text Under "Order Fulfilment" Heading:**
	• Replace "Confirming delivery transitions linked Scout commissions from Pending to Available in the immutable ledger." with:**"Confirming that an order has been delivered makes the commissions earned by Scouts available for withdrawal."**
	• Position this supporting text directly underneath the **"Order Fulfilment"** page heading.
5. **Bottom Navigation Link:** Add **"← Back to Seller Hub"** shortcut link at the bottom of the page.

### 7. Verification Checklist (Definition of Done)

1. npm run build passes with zero TypeScript errors.
2. "Sprawl" is renamed to **"Growth Plus"** across all UI views, plan cards, and seeded policies/help content.
3. **Accounts > Settings:** Header shows Display Name + Notification button (no @username, no divider under pills); Profile tab removes the EXIF caption, puts Bio in its own container, displays 3-per-row rounded-square Preferred Category tiles (unwrapped), unwraps "Save Profile Changes", and removes "Manage Privacy & Profile Visibility →"; Privacy tab is renamed "Privacy Controls" with Blocked Users at top, removes the section title, uses selection cards for Profile Visibility & Invitation Policy + exact privacy disclaimer, wraps Mute Referrals in a container, and unwraps "Save Privacy Preferences"; Verification tab is renamed "Verification" with "Submit Verification Details" at top using 4 selection cards (IDENTITY, PAYOUT BANK, SELLER, BUSINESS).
4. **Accounts > Seller Hub:** Header shows "← Back to Home", Notification button + Theme Toggle (no search button); heading area shows rounded-square Logo + lower-right "Camera + Change Logo" capsule, followed by unwrapped Business Name (Name (TYPE)), side-by-side Seller & Verification badges, Subscription Plan badge, and "Close Seller Capabilities" button (no divider above chip toggle); Overview chip has "Close Seller Capabilities →" container, no "Order Fulfilment" card, and "← Back to Seller Hub" at bottom; Plans chip shows "Growth Plus", wrapped "Close Seller Capabilities →" text link below it, and "← Back to Seller Hub" at bottom.
5. **Accounts > Listings:** Header has "← Back to Home", Notification + Theme Toggle (no search); heading reads "Your Listings" with KPI summary line (X/Y active • Z Drafts • A/B monthly publications), "+ Create Listing" button, no divider line, and "← Back to Seller Hub" at bottom.
6. **Accounts > Order Fulfilment:** Header has "← Back to Home", Notification + Theme Toggle (no search); heading reads "Order Fulfilment" with updated supporting text underneath, no "Order Fulfilment & Commission Release Pipeline", no divider line, and "← Back to Seller Hub" at bottom.