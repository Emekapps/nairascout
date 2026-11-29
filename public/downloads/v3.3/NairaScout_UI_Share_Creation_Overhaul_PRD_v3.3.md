# NAIRASCOUT — UI, QUICK-SHARE PANEL, CREATION FAB & CARD OVERHAUL PRD (v3.3)

**Document Version:** 3.3  
**Target Codebase:** `nairascout-main` (Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, Drizzle ORM, Supabase)  
**Governing Baseline:** `CUSTOM_INSTRUCTIONS.md` (v3.3), Botanical Earth / Warm Ivory (`#FBF7F2`) Design System (`v3.2`), & Approved Modules 1–5  
**Scope Exclusion Confirmed:** Programme Rules / Guide policy selector remains a horizontal capsule slider (tile grid explicitly excluded).

---

## 1. Objective, Conflicts & Architectural Guardrails (`NS-UI-330`)

This PRD specifies Modifications **A–K** across Navigation (`Accounts`, `Guide`, `Support`, `Help Centre`, `More`), Marketplace Discovery (`ProductCard`, Header Inline Search + State/LGA Picker), Fast Scout Sharing (Right-Edge Unfolding Scout Selection Panel), and Fast Vendor Listing Creation (`CopyPlus` Duplicate Flow & Floating Circular FAB).

### Key Technical & Governance Conflict Resolutions (Review Before Implementation)
1. **Verification Gate on `"Publish"` (`G` vs. Module 3 RBAC):**
   * **Rule:** Blueprint Part B / Module 3 strictly forbids publishing a listing before `verification_status === 'VERIFIED'`.
   * **Resolution:** On Screen 4 of the duplicated/created listing form, both **`Save Draft`** and **`Publish`** buttons appear. **`Publish`** executes immediately only for `VERIFIED` active Sellers within plan quotas; for unverified Sellers, **`Publish`** is disabled/guarded with a clear `"Verification Required to Publish"` prompt while **`Save Draft`** remains active.
2. **Duplicated Photo Ownership Safety (`G`):**
   * **Rule:** Removing a prefilled photo copied from another Seller's listing must **never** delete the original Seller's object in Supabase Storage (`listing-media`).
   * **Resolution:** `DELETE /api/seller/listings/media` must strictly verify that the storage object path starts with `${authUser.id}/` before removing from Storage; non-owned prefilled URLs are only detached from the new draft's `imageUrls` state.
3. **Browser `<input type="file">` Constraint on `"Video link uploader"` (`H`):**
   * **Rule:** Web browsers cannot browse YouTube or TikTok URLs from the device's local file gallery (`<input type="file">`), which only selects local video files (`mp4`/`webm`/`mov`).
   * **Resolution:** Tapping **`Video link uploader`** on the FAB selection card opens a clean quick-attachment sheet offering **(a) Paste YouTube / TikTok URL** (validated against plan allowance) and **(b) Choose Video from Device Gallery** (`<input type="file" accept="video/*" />`), with a **`Done`** button that transitions directly to Screen 1 of the Create Listing modal.
4. **Bottom Nav `3/4` vs. `1/3` Width Wording (`H`):**
   * **Resolution:** Wrap the 3 navigation tabs (`Home`, `Accounts`, `More`) in a left-aligned floating capsule spanning **`~75%` (`calc(100% - 76px)`)** on mobile, leaving the right-hand slot (`~25%`) cleanly open for the **`56px × 56px` circular FAB** with balanced spacing.
5. **Internal Attribution Identifiers vs. `"Share"` Label (`I`):**
   * **Resolution:** Rename all user-facing button labels (`REFER` → **`Share`** / **`SHARE`**) across UI components, policies, and help articles while keeping internal database table/column names (`product_referral_events`, `referral_ancestry`, `referral_event_id`) and API action identifiers (`refer_product`) intact to preserve zero-downtime data integrity.
6. **Compliance Terminology & Earnings Non-Guarantee (`D`):**
   * **Resolution:** Keep `NAIRASCOUT_EARNINGS_DISCLAIMER` paired with the new `"NairaScout… Share more, earn more."` tagline and explanatory copy so no guaranteed-income claim is implied, and never use `"escrow"`.

---

## 2. Section A — `Accounts > Support` Dedicated Page & Removal of `Trust & 13-Gen Guide` (`NS-UI-331`)

**Target Files:** `components/layout/MobileBottomNav.tsx`, `components/layout/DesktopSidebar.tsx`, `components/TrustGuideDrawer.tsx`, `app/support/page.tsx` (new), `components/trust/SupportView.tsx` (new)

1. **Remove `"Trust & 13-Gen Guide"` Menu Item:**
   * Remove the `"Trust & 13-Gen Guide"` button/item from the **Accounts** bottom drawer (`MobileBottomNav.tsx`) and `DesktopSidebar.tsx`.
2. **Move `"Support"` to the Bottom of `Accounts` Menu:**
   * Add a **`"Support"`** menu item (`LifeBuoy` icon) at the bottom of the **`Accounts`** navigation list (positioned directly below `Help Center` / above `Appearance` & `Sign out` in `MobileBottomNav.tsx`, and at the bottom of `Account & Rules` in `DesktopSidebar.tsx`).
3. **Dedicated `/support` Page (`app/support/page.tsx` + `components/trust/SupportView.tsx`):**
   * Tapping **`"Support"`** navigates to `/support`.
   * Move the full **Support & Appeal Case** submission form (`topic`, `subject`, `details`) and **Submitted Cases** history list from `TrustGuideDrawer.tsx` into `SupportView.tsx` (backed by `public.support_cases` and `submit_support` in `/api/nairascout`), with the consistent `"← Back to Home"` header.

---

## 3. Section B — `Accounts > Guide` (Formerly `Programme Rules`) (`NS-UI-332`)

**Target Files:** `components/layout/MobileBottomNav.tsx`, `components/layout/DesktopSidebar.tsx`, `app/guide/page.tsx` (new), `app/programme-rules/page.tsx` (redirect/alias), `components/trust/ProgrammeRulesView.tsx`, `components/NairaScoutApp.tsx`, `components/DedicatedAppView.tsx`

1. **Rename Menu Item & Routes:**
   * Change the menu item label `"Program Rules"` / `"Programme Rules"` to **`"Guide"`** in `MobileBottomNav.tsx`, `DesktopSidebar.tsx`, and footer/cross-links.
   * Tapping **`"Guide"`** navigates to **`/guide`** (`app/guide/page.tsx` rendering the Guide view; `/programme-rules` redirects or renders the same view so existing deep links remain functional).
2. **Unwrapped `"Program Guide"` Heading:**
   * Remove the outer card container (`<section className="bg-card border border-border rounded-2xl p-6 ...">`) wrapping the heading area in `ProgrammeRulesView.tsx` so the eyebrow, title, and intro copy sit directly on the Warm Ivory (`#FBF7F2`) / Deep Forest Charcoal (`#121614`) page canvas.
   * Replace `"Programme Rules & Platform Boundaries"` with **`"Program Guide"`**.
3. **Home-Feed Style Sliding Capsules:**
   * Replace the pill-track wrapper (`bg-[#F7F5F0] dark:bg-[#222925] border rounded-full`) around the policy tabs with the exact sliding capsule layout used on the **Home (Feed)** page (`MarketplaceView.tsx`):
     * Container: `-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto scrollbar-none pb-1` -> `<div className="flex items-center gap-2 w-max">`
     * Active button: `px-3.5 py-2 text-xs rounded-xl border whitespace-nowrap shrink-0 bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] font-semibold`
     * Inactive button: `px-3.5 py-2 text-xs rounded-xl border whitespace-nowrap shrink-0 bg-card text-foreground border-border hover:bg-muted font-medium`

---

## 4. Section C — `Accounts > Help Centre` Capsules & Modal Document Reader (`NS-UI-333`)

**Target File:** `components/trust/HelpCentreView.tsx`

1. **Home-Feed Style Sliding Capsules:**
   * Replace the outer pill-track wrapper around `HELP_ARTICLE_CATEGORIES` pills in `HelpCentreView.tsx` with the exact Home Feed sliding capsule layout (`w-max`, `scrollbar-none`, `rounded-xl border`, `#2E5339` active / `bg-card` inactive).
2. **Scrollable Modal Document Reader (Replacing Bottom Sheet Panel):**
   * Convert the article reader overlay from a bottom-anchored draggable sheet (`items-end ... rounded-t-3xl` with drag handle) into a centered **scrollable modal document reader** across both mobile and desktop (`fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4`):
     * Modal panel: `w-full max-w-2xl rounded-2xl bg-card text-card-foreground border border-border p-5 sm:p-6 space-y-5 max-h-[85vh] overflow-y-auto shadow-xl` (no mobile drag-handle bar or `rounded-t-3xl` bottom sheet styling).
   * Tapping any category/document capsule or article card opens/displays the selected document cleanly inside this scrollable modal reader when reading full content.

---

## 5. Section D — Tagline & Value Proposition Overhaul (`NS-UI-334`)

**Target Files:** `lib/constants/foundation-content.ts`, `components/NairaScoutApp.tsx` (Footer), `components/DedicatedAppView.tsx` (Footer), `components/trust/ProgrammeRulesView.tsx`, `components/trust/HelpCentreView.tsx`, `app/layout.tsx`, `metadata.json`, `supabase/migrations/`

1. **New Tagline:**
   * **`NAIRASCOUT_TAGLINE`** = `"Share more, earn more."` (displayed with brand prefix as **`"NairaScout… Share more, earn more."`** in the Footer and intro headers).
2. **New Accompanying Text:**
   * **`NAIRASCOUT_VALUE_PROPOSITION`** =
     > `"Every product post you share to your contacts is one more product you can earn from when somebody buys the product after seeing it from a contact of your contact. No need to be a vendor. No need to convince anybody to buy. Simply become one among a connected line of persons through whom the product reaches the buyer. That's how you earn a share of the commission on every sale."`
3. **Full Propagation:**
   * Apply across the global Footer, Guide (`ProgrammeRulesView`), Help Centre (`HelpCentreView`), seed constants (`foundation-content.ts`), and existing database records in `public.platform_policies` and `public.help_articles` via the v3.3 SQL migration, always preserving `NAIRASCOUT_EARNINGS_DISCLAIMER`.

---

## 6. Section E — Bottom Nav `"More Options"` → `"More"` (`NS-UI-335`)

**Target File:** `components/layout/MobileBottomNav.tsx`

* Rename the 3rd bottom navigation tab label, `aria-label`, and slide-up drawer heading from `"More Options"` to **`"More"`**.

---

## 7. Section F — Right-Edge Unfolding Scout Selection Panel & Instant Share (`NS-UI-336`)

**Target Files:** `components/referrals/ScoutSelectionPanel.tsx` (new), `components/NairaScoutApp.tsx`, `components/products/ProductDetailView.tsx`, `components/NetworkView.tsx`, `lib/nairascout-store.ts`, `app/api/nairascout/route.ts`, `lib/media/sound.ts` (new Web Audio chime helper)

1. **Interest-Filtered Accepted Scouts List:**
   * Add `interest_categories JSONB NOT NULL DEFAULT '[]'::jsonb` to `public.scouts_list_invitations` and `public.scouts_list_contacts`.
   * When inviting a Scout (`invite_scout`), allow tagging the product interest/category (saved on invitation & copied to `scouts_list_contacts.interest_categories` upon acceptance).
   * When **`Share`** is tapped on a product listing, populate the Scout Selection Panel with accepted `scouts_list_contacts` matching `product.category` via either `contact.interestCategories` OR the contact's `preferredCategories` (strictly excluding blocked accounts and `mute_referrals = true`).
2. **Non-Blocking Right-Edge Floating Layout:**
   * Dock the panel along the **right edge of the viewport** (`fixed right-2 sm:right-4 top-20 bottom-24 z-35 w-[184px] sm:w-[232px] flex flex-col gap-2 pointer-events-none`) with **no dark overlay backdrop**, ensuring the product feed/listing on the left remains **simultaneously visible, scrollable, and interactive**.
   * Individual cards/controls inside the panel set `pointer-events-auto`.
3. **Sequential Scale-Like Unfolding Animation:**
   * Animate the panel and Scout chips sequentially (`motion.div` with `transition={{ delay: idx * 0.055, duration: 0.24, ease: [0.22, 1, 0.36, 1] }}`, `initial={{ opacity: 0, scaleY: 0.25, x: 36, rotateX: -24 }}`, `animate={{ opacity: 1, scaleY: 1, x: 0, rotateX: 0 }}`, `style={{ transformOrigin: 'top right' }}`) to create a smooth scale-like unfolding cascade.
4. **Scout Chip Anatomy & Gestures:**
   * Each chip displays:
     * Circular **Scout Avatar** (`UserAvatar`)
     * **Scout Display Name** (and `@username`)
     * **Category Preference Pills** (compact tags highlighting the matching interest category)
   * **Tap Chip → Instant Auto-Dispatch + Push Sound:**
     * Tapping a Scout chip immediately invokes `POST /api/nairascout` (`action: 'refer_product'`) for that recipient, generating the unique `referral_event_id`, placing the Referral Card into the recipient's Inbox, inserting a persistent notification in `public.notifications`, showing a crisp `"Shared ✓"` state on the chip, and playing a **notification chime** (Web Audio API chime + browser `Notification` / Supabase Realtime chime on recipient receipt when permitted).
     * Strictly enforces server-side `20`-recipient batch cap per listing share, block checks, and `CREATE_REFERRAL` restriction checks.
   * **Drag Down Tag → Dismiss Without Sharing:**
     * Wrapping each unshared chip in `drag="y"` (`dragConstraints={{ top: 0, bottom: 120 }}`, `onDragEnd`: if `info.offset.y > 48 || info.velocity.y > 300`, dismiss that Scout chip from the active panel list cleanly).
   * Include a compact **"Share Link / Social"** footer button inside the panel to access WhatsApp / X / Copy Referral URL when sharing outside Scouts List.

---

## 8. Section G — Vendor Fast Duplicate (`CopyPlus`) & Publish Flow (`NS-UI-337`)

**Target Files:** `components/marketplace/ProductCard.tsx`, `components/seller/CreateListingWizard.tsx`, `app/api/seller/listings/route.ts`, `app/api/seller/listings/media/route.ts`

1. **`CopyPlus` Button Placement on `ProductCard`:**
   * Render a **`CopyPlus`** (Lucide `CopyPlus`) button **directly above the Deep Link Button (DLB)** overlaid in the bottom-right corner of the image frame (`bottom-12 right-2.5` when a video DLB is present; `bottom-2.5 right-2.5` when no DLB exists) for authenticated Sellers.
2. **Slide-Up Multi-Screen Modal Prefill Specification:**
   * Tapping `CopyPlus` opens `CreateListingWizard` as a **full-view slide-up modal from the bottom** (`initial={{ y: '100%' }}`, `animate={{ y: 0 }}`) prefilled strictly as follows:
     * **Screen 1:** `title` = prefilled source product name; `category` = prefilled source category.
     * **Screen 2:** `stock` = **empty (`""`)**; `priceNaira` = prefilled source unit price (`Math.round(priceKobo / 100)`).
     * **Screen 3:** `deliveryFeeNaira` = **empty (`""`)**; `description` = prefilled source description.
     * **Screen 4:** `imageUrls` = prefilled source product photos; `videoInputs` = **empty (`[]`)**.
3. **Screen 4 CTAs (`Save Draft` & `Publish`):**
   * Provide both **`Save Draft`** and **`Publish`** buttons on Screen 4:
     * **`Save Draft`:** Persists listing with `status = 'DRAFT'`.
     * **`Publish`:** Persists and immediately publishes (`status = 'PUBLISHED'`, `publishedAt = NOW()`) so the recreated listing appears immediately on the Home Feed—enforcing `verification_status === 'VERIFIED'`, `seller_status === 'ACTIVE'`, active listing limit, monthly publication limit, and `PUBLISH_LISTING` restriction checks on the server.

---

## 9. Section H — Floating Capsule Bottom Nav, Universal Circular FAB & Creation Card (`NS-UI-338`)

**Target Files:** `components/layout/MobileBottomNav.tsx`, `components/seller/VerifiedSellerFab.tsx` (refactored to universal `CreateListingFab.tsx`), `components/seller/CreateListingWizard.tsx`

1. **Floating Left-Aligned Capsule (`Home`, `Accounts`, `More`):**
   * Replace the full-width docked mobile bottom bar with a **floating left-aligned capsule container** (`fixed left-3 bottom-3 z-40 h-[68px] w-[calc(100%-88px)] rounded-full border border-border bg-card/95 backdrop-blur-md shadow-lg px-2`), housing the 3 tabs (**`Home`**, **`Accounts`**, **`More`**) inside ~3/4 of the viewport width and leaving the right-hand slot open for the circular FAB.
2. **Circular Universal FAB in Right-Hand Empty Slot:**
   * Reshape the FAB into a **circle (`w-14 h-14 rounded-full`)** positioned in the right-hand slot (`fixed right-3 bottom-[19px] z-40`).
   * Make the FAB visible to **all users**: **Guests**, **authenticated Scouts**, and **Verified Sellers**.
3. **Lasting Creation Option Selection Card (Slides Up From FAB):**
   * Tapping the circular FAB toggles a **lasting floating selection card** positioned directly above the FAB (`bottom-[88px] right-3 z-45`) containing 3 creation options (remains open until an option is completed or user taps outside / close):
     1. **`Camera`:** Triggers `<input type="file" accept="image/*,video/*" capture="environment" />` to take product photos or record video; shows a quick preview with a **`Save`** button that opens **Screen 1** of the Create Listing modal with captured media attached.
     2. **`Image uploader`:** Triggers `<input type="file" accept="image/jpeg,image/png,image/webp" multiple />` to pick photos from device memory; tapping **`Done`** opens **Screen 1** of the Create Listing modal with selected photos attached.
     3. **`Video link uploader`:** Opens a quick attachment sheet supporting **YouTube / TikTok link input** (per plan limits) and optional **Device Video Gallery** (`<input type="file" accept="video/mp4,video/webm,video/quicktime" />`); tapping **`Done`** opens **Screen 1** of the Create Listing modal with attached video media.
   * **Guest / Non-Seller Persistence:** Draft inputs/attachments created before login are preserved in `sessionStorage` across `/auth/login` or Seller Setup so users never lose work, while server-side Draft/Publish APIs continue enforcing authentication and `VERIFIED` Seller gates.

---

## 10. Section I — Global Rename `"Refer"` Button Label → `"Share"` (`NS-UI-339`)

**Target Files:** `components/marketplace/ProductCard.tsx`, `components/products/ProductDetailView.tsx`, `components/marketplace/InFeedPromoCarousel.tsx`, `components/ReferProductModal.tsx`, `components/ReferralsView.tsx`, `components/NetworkView.tsx`, `lib/constants/foundation-content.ts`, `supabase/migrations/`

* Replace every user-facing **`"REFER"`** / **`"Refer"`** / **`"REFER TO SCOUTS LIST / SHARE LINK"`** action button label with **`"Share"`** / **`"SHARE"`** across product cards, `/products/[id]`, modals, help articles, and platform policy texts.
* Keep internal route paths (`/referrals/*`, `/r/[id]`), API actions (`refer_product`), and database tables (`product_referral_events`, `referral_ancestry`) intact.

---

## 11. Section J — Unwrapped Product Listing Cards (`NS-UI-340`)

**Target File:** `components/marketplace/ProductCard.tsx`

1. **Unwrap Card Container:** Remove the outer `<article className="rounded-2xl border border-border bg-card ...">` card wrapper so listings render directly on the page canvas (`border-b border-border/70 pb-6` separation between feed items).
2. **Remove Top-Left Category Badge:** Remove `<span className="...">{product.category}</span>` from the top-left corner of the product media frame.
3. **Top-Left Seller Header Strip:** Display Seller's rounded-square **Logo**, **Business Name**, **Location** (`sellerCity`), and **Status** (`ACTIVE`) cleanly in the top-left header strip of each listing.
4. **Medium Emerald (`#10B981`) Active Dot on Logo:** Render the Medium Emerald (`#10B981`) status dot in the **bottom-right corner of the Seller's rounded-square business logo** when active.
5. **Move `"Verified"` Badge to Listing Title Row:** Remove `"Verified"` from the top seller strip/media frame and place it at the **far right on the same row as the product title** (`flex items-center justify-between gap-2`).

---

## 12. Section K — Inline Expanding Header Search Bar + State & LGA Location Sheet (`NS-UI-341`)

**Target Files:** `components/layout/TopUtilityBar.tsx`, `components/location/LocationPickerSheet.tsx`, `components/NairaScoutApp.tsx`, `lib/constants/nigeria-and-categories.ts`, `lib/db/schema.ts`

1. **Inline Expanding Search Bar Inside Header (Remove Dedicated Mobile Search Page Trigger):**
   * On mobile (`< md`), tapping the Header `Search` (`🔍`) icon no longer opens `MobileSearchView`.
   * Instead, the header smoothly expands (`AnimatePresence`) to display a **full-length smart search bar directly beneath the `NairaScout` wordmark inside the sticky `<header>`**, featuring:
     * Auto-focused search input (`>= 3`-character live suggestions dropdown for Products, Categories, Scouts/Sellers)
     * **`MapPin` Location button** immediately to the right of the search bar
     * Collapse/close (`X`) button to retract the expanded search row
2. **State & LGA Location Picker Bottom Sheet (`LocationPickerSheet.tsx`):**
   * Tapping the `MapPin` button opens the draggable `LocationPickerSheet` bottom drawer upgraded to browse and filter **both Nigerian States AND LGAs** (e.g., `"Port Harcourt, Rivers State"`, `"Obio/Akpor, Rivers State"`, `"Ikeja, Lagos"`, etc.) backed by `public.nigerian_states` and `public.nigerian_lgas`.

---

## 13. Verification Checklist (Definition of Done)

1. [ ] `npm run build` and `npm run lint` pass with 0 errors.
2. [ ] **Accounts Menu:** `"Trust & 13-Gen Guide"` is removed; `"Support"` sits at the bottom and opens dedicated `/support`; `"Programme Rules"` is renamed `"Guide"` and opens `/guide` with unwrapped `"Program Guide"` heading and Home-Feed-style sliding capsules; Help Centre uses Home-Feed-style sliding capsules and opens documents in a centered scrollable modal (not bottom sheet).
3. [ ] **Copy & Labels:** Tagline reads `"NairaScout… Share more, earn more."` with updated copy across UI, Footer, and database; `"More Options"` is renamed `"More"`; `"Refer"` buttons read `"Share"` everywhere.
4. [ ] **Scout Selection Panel:** Tapping `Share` unfolds accepted interest-matched Scouts sequentially along the right edge without covering the product feed; tapping a chip dispatches the referral + sound notification; dragging a chip down dismisses it.
5. [ ] **Duplicate & FAB Creation:** `CopyPlus` sits above DLB on product images and slides up the 4-screen prefilled modal (empty Stock & Delivery Fee, prefilled Photos, empty Video Links) with `Save Draft` + `Publish` (verified gate enforced); bottom nav uses a left-aligned floating 3/4 capsule + right-side circular FAB visible to all users with lasting `Camera` / `Image uploader` / `Video link uploader` card.
6. [ ] **Product Cards & Header Search:** Product cards are unwrapped with Seller Logo (`#10B981` bottom-right dot), Name, Location & Status top-left, no image category badge, and `"Verified"` aligned far-right on the Title row; mobile header `Search` expands inline beneath `NairaScout` with `MapPin` opening the State + LGA Location sheet.
