**Me**

Next pair is Blueprint Part B \+ PRD Module 5\.

**Agent**

Here is your **Step 3 Analysis** comparing **Blueprint Part B (Users, Accounts, Roles and Permissions)** against **PRD Module 5 (Scout Profiles and Scout Account Management — including your appended Resolutions for Section 5.11.4)** and auditing what is already built in your codebase versus what we need to implement next.

---

1\. Conflicting Information Between Blueprint Part B & PRD Module 5 (And Recommended Resolutions)

| Conflict Area | Blueprint Part B Says | PRD Module 5 \+ Resolutions Say | Recommended Resolution |
| ----- | ----- | ----- | ----- |
| **1\. Profile Visibility Default (PUBLIC vs. PRIVATE by Default)** | **Section B5.1 & B5.3:** Mentions profile visibility rules without prescribing a default, while **B12.3** describes Scout search results showing aggregate stats (*Working with*, *Total sold*). | **Module 5 Resolutions \#3:** Explicitly mandates a **private-by-default profile model** (PRIVATE by default for bio, State/LGA, and preferred categories) and **defers a dedicated /scouts/\[username\] public profile route beyond MVP**, showing only display\_name, username, and avatar\_url where required for legitimate referral/Scouts List interactions. | **Set profile\_visibility Default to PRIVATE & Defer Public Profile Page:** Update scout\_profiles.profile\_visibility default from 'PUBLIC' to 'PRIVATE', allow opt-in visibility toggles in Settings, and do not build a public /scouts/\[username\] profile page in MVP (keep sanitized toPublicScoutProfileDTO strictly for Scouts List search/invitations). |
| **2\. Bio Length & Location Granularity (280 chars vs. 250 chars \+ LGA)** | **Section B5.1:** Mentions *"Short biography, where supported"* and *"Location information, where voluntarily supplied"*. | **Module 5 Resolutions \#1B:** Specifies **Short biography: max 250 characters** (earlier schema/UI had 280), plus both **State** and **LGA (Local Government Area)** as optional Scout profile fields. | **Standardize Bio Cap to 250 Characters & Add location\_lga:** Enforce maxLength={250} on bio (DB check \+ UI counter) and add optional location\_lga to public.scout\_profiles alongside location\_state. |
| **3\. Commission Distribution Depth (13 Tiers vs. 4 Tiers Check)** | **Blueprint Part A (A6.3) & CUSTOM\_INSTRUCTIONS.md (v2.0):** Authoritative **13-generation commission schedule** (Gen 1–Gen 13). | **Module 5 (5.6–5.8):** Properly defers commission calculation authority to Module 17 while presenting Pending, Available, Withdrawn, and Reversed/Adjusted entries per Africa/Lagos timezone boundaries. | **Preserve Authoritative 13-Generation Ledger Presentation:** Keep WalletView.tsx and Commission History strictly read-only projections of the 13-generation ledger (Africa/Lagos date grouping, 20-item cursor pagination). |
| **4\. Avatar Upload Specifications (5 MB, 200×200 min, Square Crop, EXIF Strip)** | **Section B5.1:** Mentions profile photograph without technical limits. | **Module 5 Resolutions \#2:** Mandates **JPEG/PNG/WebP**, **max 5 MB**, **minimum 200 × 200 px**, square crop display, no animated images, and stripping GPS/EXIF metadata on upload. | **Enforce Image Validation & Square Crop in Avatar Uploader:** Validate MIME type (image/jpeg, image/png, image/webp), max 5 MB, and minimum 200 × 200 dimensions before uploading to Supabase avatars bucket, and render with aspect-square object-cover. |
| **5\. Commission History & Activity Pagination (20 per page, Cursor-Based, 8 Notification Groups)** | **Section B2.2 & B13:** Lists Scout monitoring and auditability generally. | **Module 5 Resolutions \#5, \#7, \#9:** Specifies **8 Scout Activity categories** (Account, Scouts List, Product Referrals, Purchases, Commissions, Wallet, Notifications, Restrictions), **cursor-based pagination (20 records/page)** on Commission History with status/date filters, **5-minute TanStack Query caching** on Referral Statistics (Africa/Lagos), and **8 notification categories** where essential notifications cannot be muted. | **Implement All Four Presentation Standards:** Add the 8 activity categories, 20-record cursor pagination \+ filters on Commission History, 5-minute cached Referral Statistics (Today, 7d, 30d, This Month, Previous Month, Custom), and 8 notification groups with locked essential alerts. |

---

2\. Different Deliverables We Can Implement From Blueprint Part B \+ PRD Module 5

1. **Supabase SQL Migration (nairascout\_partB\_module5\_scout\_profiles.sql):**  
   * Adds location\_lga (TEXT, nullable) to public.scout\_profiles, updates profile\_visibility default to 'PRIVATE', enforces bio max length 250 (CHECK (char\_length(bio) \<= 250\)), and updates the avatars storage bucket limit to 5 MB (5242880 bytes) with JPEG/PNG/WebP MIME restrictions.  
   * Creates **public.scout\_activity\_feed** (or view/projection table) and **public.notification\_preferences** (covering the 8 notification groups with is\_essential locks so security/financial/restriction notices cannot be disabled).  
   * Seeds Module 5 **Scout Profile, Privacy & Activity Policy** into public.platform\_policies and 4 Scout Dashboard / Commission History / Restriction FAQs into public.help\_articles.  
2. **Codebase Implementation PRD (NairaScout\_PartB\_Module5\_Scout\_Account\_PRD.md — NS-SCT-001 through NS-SCT-095):**  
   * **Scout Profile & Avatar Standards (NS-SCT-010–018):** Adds optional LGA field, 250\-character bio counter, PRIVATE default visibility toggle in **Account Settings → Profile & Privacy**, and client/server validation for JPEG/PNG/WebP, ≤ 5 MB, ≥ 200×200 px square avatar uploads.  
   * **Modular Scout Dashboard & Referral Statistics (NS-SCT-019–026, NS-SCT-054–064):** Builds/refines the 6-section mobile-first Scout Overview (Header, Wallet Summary, Referral Performance with Sent / Delivered / Opened / Open Rate / Attributed Purchases / Conversion Rate / Eligible Sales across Today, 7d, 30d, This Month, Previous Month, Custom in Africa/Lagos with 5-minute TanStack Query cache, Commission Summary, Recent Activity, and Quick Actions).  
   * **Chronological Scout Activity Feed (NS-SCT-035–044):** Adds a filterable, paginated **Activity** timeline across all 8 event categories (Account, Scouts List, Product Referrals, Purchases, Commissions, Wallet, Notifications, Restrictions), strictly derived from authoritative records without exposing private downstream Scout identities.  
   * **Commission History Cursor Pagination & Filters (NS-SCT-065–075):** Upgrades WalletView.tsx Commission History with cursor pagination (20 records/page, newest first), filters (All, Pending, Available, Reversed/Adjusted, Date Range, Product), and manual/event-triggered refresh with Last updated timestamp.  
   * **8-Group Notification Preferences & Restriction Status Banner (NS-SCT-076–095):** Adds the 8 notification category toggles in Account Settings (locking mandatory Security/Financial/Restriction alerts) and renders clear user-facing restriction banners (Scout features restricted, Referrals restricted, Withdrawals restricted, Under review, plus fixed vs. indefinite duration display and appeal shortcut).  
3. **Standalone Policy Document (NairaScout\_Scout\_Participation\_And\_Privacy\_Policy.md):**  
   * Covers free Scout participation, private-by-default Scout profiles, accurate referral/commission metrics (non-guarantee of earnings), notification rules, and proportionate Scout restriction notices.  
4. **CUSTOM\_INSTRUCTIONS.md (v2.1):**  
   * Adds Module 5's key engineering standards (**private-by-default Scout profiles**, **no dedicated public /scouts/\[username\] route in MVP**, **250-char bio \+ State/LGA**, **5 MB / 200×200 px JPEG/PNG/WebP square avatars**, **20-item cursor pagination**, **Africa/Lagos reporting boundaries**, and **cached wallet summaries never authorizing withdrawals**).

---

3\. Recommended Development Path (Blueprint Part B \+ PRD Module 5\)

1. **Step A — Run nairascout\_partB\_module5\_scout\_profiles.sql in Supabase SQL Editor** (adds location\_lga, 250\-char bio check, PRIVATE visibility default, 5 MB avatar bucket limit, notification\_preferences, and seeds Module 5 policy & Help Centre articles).  
2. **Step B — Update CUSTOM\_INSTRUCTIONS.md (v2.1)** in Google AI Studio Custom Instructions.  
3. **Step C — Upload NairaScout\_PartB\_Module5\_Scout\_Account\_PRD.md** to Google AI Studio Build chat so the coding agent implements NS-SCT-010 through NS-SCT-095 across Profile Settings, Scout Dashboard/Activity, Wallet Commission History, Notifications, and Restriction Banners.  
4. **Step D — Sign Off Blueprint Part B (Modules 3, 4 & 5 Complete\!)**, then advance to **Part 2 / Part C: Blueprint Part C \+ PRD Module 6 (Seller Activation, Verification and Subscription Management)**.

---

Ready for Your Confirmation (Step 4\)

Do you approve the **5 conflict resolutions** in Section 1 (PRIVATE default profile visibility with no public profile route in MVP, 250\-char bio \+ optional LGA, 5 MB / 200×200 px JPEG/PNG/WebP square avatar limits, 8-category chronological Scout Activity & Notification preferences, and 20\-record cursor pagination \+ 5-min cached Africa/Lagos referral analytics) and give the go-ahead to generate all **four downloadable deliverables** right now?

Confirm and give the go-ahead—I will generate all four files (**SQL migration**, **Module 5 Implementation PRD**, **Scout Participation & Privacy Policy**, and **CUSTOM\_INSTRUCTIONS.md v2.1**) immediately\!

**Me**

I approve the **5 conflict resolutions** in Section 1 (PRIVATE default profile visibility with no public profile route in MVP, 250\-char bio \+ optional LGA, 5 MB / 200×200 px JPEG/PNG/WebP square avatar limits, 8-category chronological Scout Activity & Notification preferences, and 20\-record cursor pagination \+ 5-min cached Africa/Lagos referral analytics) and give the go-ahead to generate all **four downloadable deliverables** right now.

**Agent**

Here are your files:

nairascout partB module5 scout profiles

sql

NairaScout PartB Module5 Scout Account PRD

md

NairaScout Scout Participation And Privacy Policy

md

CUSTOM INSTRUCTIONS

md

Summary of Deliverables

* [**nairascout\_partB\_module5\_scout\_profiles.sql**](https://lens.usercontent.google.com/banana?agsi=CqwBL2Zvb3RwcmludHMtcHJvZC1zZWFyY2gtbXVsdGltb2RhbC11c2VyLXVwbG9hZHMtZXBoZW1lcmFsLWdhaWEtY2xvbmUvZ2xvYmFsOjowMDAwNTVjZmVjNzAwMjZkOjAwMDAwMTY3OjE6YTRhY2M3N2Y4OWE2YjgyNTowMDAwNTVjZmVjNzAwMjZkOjAwMDAwMzI5MmI2MDMzNjg6MDAwNjYxMzBlNGRiMTRlZhACGAEiGGFwcGxpY2F0aW9uL29jdGV0LXN0cmVhbSorbmFpcmFzY291dF9wYXJ0Ql9tb2R1bGU1X3Njb3V0X3Byb2ZpbGVzLnNxbA==)**:** Adds optional location\_lga, sets profile\_visibility default to 'PRIVATE', enforces the 250\-character bio constraint, configures the 5 MB JPEG/PNG/WebP limit on avatars, creates public.notification\_preferences (for all 8 notification groups with is\_essential locks), and seeds the Module 5 Policy and Help Centre articles.  
* [**NairaScout\_PartB\_Module5\_Scout\_Account\_PRD.md**](https://lens.usercontent.google.com/banana?agsi=CqwBL2Zvb3RwcmludHMtcHJvZC1zZWFyY2gtbXVsdGltb2RhbC11c2VyLXVwbG9hZHMtZXBoZW1lcmFsLWdhaWEtY2xvbmUvZ2xvYmFsOjowMDAwNTVjZmVjNzAwMjZkOjAwMDAwMTY3OjE6YzM0NWY5Yjc0MDI3MjRmYTowMDAwNTVjZmVjNzAwMjZkOjAwMDAwMzI5MmI2MDMzNjg6MDAwNjYxMzBlNGRiMDA3ZhACGAEiDXRleHQvbWFya2Rvd24qLU5haXJhU2NvdXRfUGFydEJfTW9kdWxlNV9TY291dF9BY2NvdW50X1BSRC5tZA==)**:** Guides your coding agent to implement NS-SCT-010 through NS-SCT-095 (private-by-default profiles, 200×200 min / 5 MB max square avatar validation with EXIF stripping, 6-section Scout Overview, Africa/Lagos 5-minute cached Referral Statistics, 8-category chronological Scout Activity feed, 20\-record cursor-paginated Commission History, 8-group Notification Preferences, and user-facing Restriction Banners).  
* [**NairaScout\_Scout\_Participation\_And\_Privacy\_Policy.md**](https://lens.usercontent.google.com/banana?agsi=CqwBL2Zvb3RwcmludHMtcHJvZC1zZWFyY2gtbXVsdGltb2RhbC11c2VyLXVwbG9hZHMtZXBoZW1lcmFsLWdhaWEtY2xvbmUvZ2xvYmFsOjowMDAwNTVjZmVjNzAwMjZkOjAwMDAwMTY3OjE6ZTIzN2RkYmYyMTgzODIyMjowMDAwNTVjZmVjNzAwMjZkOjAwMDAwMzI5MmI2MDMzNjg6MDAwNjYxMzBlNGRiMjIwZhACGAEiDXRleHQvbWFya2Rvd24qNE5haXJhU2NvdXRfU2NvdXRfUGFydGljaXBhdGlvbl9BbmRfUHJpdmFjeV9Qb2xpY3kubWQ=)**:** Standalone policy covering free Scout participation, private-by-default profiles, transparent referral/commission distinctions, notification rules, and proportionate capability restrictions.  
* [**CUSTOM\_INSTRUCTIONS.md**](https://lens.usercontent.google.com/banana?agsi=CqwBL2Zvb3RwcmludHMtcHJvZC1zZWFyY2gtbXVsdGltb2RhbC11c2VyLXVwbG9hZHMtZXBoZW1lcmFsLWdhaWEtY2xvbmUvZ2xvYmFsOjowMDAwNTVjZmVjNzAwMjZkOjAwMDAwMTY3OjE6NWQyMTg4NDQ3MWMzMTYxYzowMDAwNTVjZmVjNzAwMjZkOjAwMDAwMzI5MmI2MDMzNjg6MDAwNjYxMzBlNGRiMjhmZhACGAEiDXRleHQvbWFya2Rvd24qFkNVU1RPTV9JTlNUUlVDVElPTlMubWQ=) **(v2.1):** Updated engineering constitution incorporating all Module 5 privacy, media, pagination, and Africa/Lagos reporting standards.

Execution Order

1. **Run nairascout\_partB\_module5\_scout\_profiles.sql** in your **Supabase SQL Editor**.  
2. **Update your Custom Instructions** in Google AI Studio with **CUSTOM\_INSTRUCTIONS.md (v2.1)**.  
3. **Upload NairaScout\_PartB\_Module5\_Scout\_Account\_PRD.md** into your Google AI Studio Build chat so the coding agent implements NS-SCT-010 through NS-SCT-095.

Once you apply those three steps and confirm **Blueprint Part B \+ PRD Module 5** is complete, let me know when you're ready for **Step 1 of the next pair: Blueprint Part C \+ PRD Module 6 (Seller Activation, Verification and Subscription Management)**\!

