I have uploaded the blueprint document for the User Accounts, Roles & Permissions module.

I want you to ingest and analyze the blueprint document and write a PRD for it. The PRD has to align with the Concept Development document and guide the coding agent to build every component in the Concept Development document that has not already been built into the platform architecture.

—

I have written and uploaded a second PRD for the User Accounts, Roles & Permissions module.

I want you to ingest and analyze it, compare it with the first PRD you wrote for the User Accounts, Roles & Permissions module, then write the PRD for the User Accounts, Roles & Permissions to guide the coding agent in building every piece of the component that has not yet been built into the app as specified in both the first and second PRD for User Accounts, Roles & Permissions, while using your best judgment and adopting best practices used in social, ecommerce and referral platforms.

I have uploaded the blueprint document for the User Accounts, Roles & Permissions module.

I want you to ingest and analyze the blueprint document and write a PRD for it. The PRD has to align with the Concept Development document and guide the coding agent to build every component in the Concept Development document that has not already been built into the platform architecture.

—

I have written and uploaded a second PRD for the User Accounts, Roles & Permissions module.

I want you to ingest and analyze it, compare it with the first PRD you wrote for the User Accounts, Roles & Permissions module, then write the PRD for the User Accounts, Roles & Permissions to guide the coding agent in building every piece of the component that has not yet been built into the app as specified in both the first and second PRD for User Accounts, Roles & Permissions, while using your best judgment and adopting best practices used in social, ecommerce and referral platforms.

**Me**

I have designed a development process we shall adopt going forward with each module. 

Setup step: I will upload the Blueprint Master Structure and the PRD Master Structure.

Step 1: You will tell me which Blueprint module and PRD module we should work with for the next component you recommend we build next.

Step 2: I will upload the Blueprint document \+ PRD you recommended.

Step 3: You will analyze and ingest the Blueprint module and PRD module. Then you will outline:   
\- conflicting information between the two files and your recommended solution.  
\- The different things we can implement with the Blueprint module and PRD module. For example; build a platform component, write a technical documentation, prepare a platform policy, add to the platform’s help/knowledge base, update our CUSTOM\_INSTRUCTIONS.md, etc.)  
\- a development path listing every component, SQL script, document, etc we will need to build/prepare using the information contained in the Blueprint document and its PRD counterpart.

Step 4: Then, we will work together to resolve the conflicting information and make needed adjustments before I give you the go ahead to prepare   
\- the PRD files for the components we need to build,  
\- the SQL scripts we need to run on Supabase,  
\- the documents we need to add to the platform’s knowledge base and policies,  
\- etc.  

That's how we will take the build one module at a time until we complete the platform (MVP build and Post-MVP) build.

Here are the Blueprint Master Structure and the PRD Master Structure.

The logical Blueprint module to start with is Blueprint Module A.

Which PRD module do you recommend we analyze together with Blueprint Module A?

**Agent**

This structured module-by-module workflow is clean, disciplined, and aligns directly with your Blueprint-to-PRD Traceability table.

Step 1 Recommendation: Pair Blueprint Part A with PRD Module 2 (Product Overview and Functional Scope)

According to your **Blueprint-to-PRD Traceability Matrix** (Section 2 of your Master PRD Structure), **Blueprint Part A — Product Foundation and Strategic Direction** maps to **Modules 1–3**:

* **Module 1 (PRD Overview and Document Governance):** Already reviewed and distilled into your CUSTOM\_INSTRUCTIONS.md.  
* **Module 3 (User Types, Roles and Permissions):** Already analyzed, consolidated, migrated to Supabase, and implemented in your codebase.  
* **Module 2 (Product Overview and Functional Scope):** The **exact remaining PRD counterpart** for **Blueprint Part A**.

Why Blueprint Part A \+ PRD Module 2 Is the Right Pair Right Now

* **Establishes Platform Boundaries & Glossary (A10–A12 & 2.5–2.11):** Locks in what belongs in **MVP** vs. **Post-MVP** vs. **Out-of-Scope** across the entire application before we build deeper transaction and referral engines.  
* **Captures Compliance & Legal Terminology Rules (A7.8 & A12):** Specifically enforces critical wording rules—such as **never calling pending fund retention "escrow"** until Bachs and Nigerian legal confirmation is finalized—across your UI copy, Trust Guide, and platform policies.  
* **Populates Core Public Trust Pages:** Gives us the exact approved positioning (*"No earning limits"*), commercial rules, and product boundaries needed to flesh out your **Programme Rules**, **Trust & Guide**, and **Help Centre** foundations.

*(Note: Since you already included the full text of **Blueprint Part A** in your message above, you only need to upload **PRD Module 2 — Product Overview and Functional Scope** next so we can begin **Step 3**).*

Please upload **PRD Module 2 (Product Overview and Functional Scope)** so I can analyze it alongside **Blueprint Part A** and deliver your Step 3 breakdown (conflicts, implementation deliverables, and development path).

**Me**

***PRD Module 2 — Product Overview and Functional Scope*** uploaded

**Agent**

Here is your **Step 3 Analysis** of **Blueprint Part A (Product Foundation and Strategic Direction)** paired with **PRD Module 2 (Product Overview and Functional Scope)**.

---

1\. Conflicting Information Between Blueprint Part A & PRD Module 2 (And Recommended Resolutions)

| Conflict Area | Blueprint Part A Says | PRD Module 2 Says | Recommended Resolution |
| ----- | ----- | ----- | ----- |
| **1\. Commission Distribution Depth (13 Tiers vs. 4 Tiers)** | **Sections A1.3, A3.3, & A6.3:** Explicitly defines a **thirteen-tier commission arrangement** where *"only the thirteen most recent eligible referrers can participate in the commission distribution"* (with a 14th-Scout exclusion rule). | **Internal contradiction inside Module 2:** Sections **2.9.2(J)** and **2.5.11** state *"Thirteen-tier eligible referral distribution"*, whereas Sections **2.7.4**, **2.9.3**, and **2.11.8** state *"commission distribution is limited to the four most recent eligible referrers"*. | **Enforce 13 Tiers (Blueprint Supremacy):** Under Module 1 Section 1.2.5 (*Blueprint supremacy*), Blueprint Part A overrides outdated 4-tier draft text in Module 2\. Keep our live **13-generation commission schedule** (lib/commission-engine.ts) untouched and standardize all PRD/policy copy to **13 generations / 13 most recent eligible referrers**. |
| **2\. Approved Tagline & Hook** | **Section A2.1:** Tagline is **"No earning limits."** Hook is **"Earn way more from people in your referral network who find buyers for products you recommend."** | **Sections 2.2.1 & 2.2.3:** Uses **"NairaScout — Don't limit your affiliate earnings to buyers you find yourself. Earn way more from strangers in your referral network who find buyers for products you promote."** plus an earlier tagline (*"The best things in life are not always available"*). | **Use Blueprint Part A as Primary & Module 2 as Secondary:** Use Blueprint A2.1 (**"No earning limits."** \+ *"people in your referral network..."*) as the primary landing/marketing copy across the app and Help Centre, while retaining Module 2.2.1 as approved secondary marketing copy. |
| **3\. Escrow Terminology in Existing UI (WalletView.tsx)** | **Sections A7.8 & A12:** Strictly prohibits calling pending fund retention **"escrow"** until contractual approval and Nigerian legal confirmation are complete. | **Sections 2.8.6 & 2.11.10:** Reinforces that platform accounting and pending balances **must not be described as an escrow service** unless independently established by legal/contractual review. | **Audit & Purge Remaining "Escrow" Copy:** Earlier we renamed *"Pending Escrow"* to *"Pending"* on the Wallet KPI card, but we must audit the rest of the codebase (TrustGuideDrawer.tsx, WalletView.tsx, Programme Rules, and footer disclaimers) to ensure zero UI text describes NairaScout as an escrow provider. |
| **4\. External Link Forwarding (2.11.13) vs. Video Deep-Link (v1.9)** | **Section A9.3 & A9.4:** Preserves independent referral paths and deterministic event-based attribution per referral card. | **Section 2.11.13:** Clarifies that **forwarding an existing referral URL** does not automatically reassign referral ownership to the forwarder—a Scout must click **REFER** to generate their own traceable referral event. | **Keep Strict Event-Based Attribution:** Ensure the UI clearly distinguishes sharing a product via the **REFER** button (creates a new referral\_event\_id for that Scout) versus copying/forwarding someone else's URL. |

---

2\. Different Deliverables We Can Implement From Blueprint Part A \+ PRD Module 2

Using both documents together, we can produce **four distinct categories of deliverables**:

1. **Platform Code & UI Components:**  
   * **Programme Rules & Trust Guide Page/Drawer (components/trust/TrustGuideDrawer.tsx / /programme-rules):** Replace placeholder/stub trust copy with authoritative, structured explanations of NairaScout's **3 commercial mechanisms** (Seller Subscriptions, 10% Transaction Fee / 90% Seller Proceeds, and 13-Generation Referral Pool), **Direct vs. Referral Purchase Classification** (non-last-click event attribution), and **Pending vs. Available Commission Rules**—strictly avoiding "escrow" claims.  
   * **Commission & Earnings Disclaimer Banner:** Standardize the mandatory non-guarantee disclaimer (*Module 2.2.4(5) & 2.11.6*: sending a referral does not guarantee a purchase or commission) across Referral Cards, Calculator, and Wallet views.  
   * **In-Feed Carousel & Onboarding Copy Alignment:** Align our 6-slide in-feed carousel and onboarding panels with Blueprint Part A's approved tagline (**"No earning limits."**) and commercial rules.  
   * **Compliance Copy Guard / Audit:** Clean up any remaining "escrow" references in UI components, tooltips, and constants.  
2. **Platform Policies & Legal/Trust Documents (Markdown / In-App Pages):**  
   * **NairaScout Programme Rules & Commercial Policy** (covering the 10% platform commission, 90% Seller allocation, 13-generation referral pool, 30-day referral validity, 7-day abandoned checkout attribution protection, 10-day Seller fulfilment SLA, and ₦5,000 payout threshold).  
   * **Platform Boundaries & Consumer Protection Notice** (clarifying NairaScout's role as marketplace infrastructure vs. Seller product/delivery responsibilities, statutory consumer rights, and non-bank/non-escrow accounting status per A10.2, A12, 2.8.5, and 2.8.6).  
3. **Help Centre & Knowledge Base Content (public.help\_articles or structured Knowledge Base module):**  
   * Structured FAQ & Help Centre articles answering core Scout, Buyer, and Seller questions:  
     * *How NairaScout Works (Marketplace \+ 13-Generation Referral Network)*  
     * *Direct Purchase (BUY) vs. Product Referral (REFER) — Why NairaScout Doesn't Use Last-Click Attribution*  
     * *Understanding Pending, Available, and Withdrawn Wallet Balances*  
     * *Scouts List (INVITE) vs. Product Referrals (REFER)*  
     * *Seller Responsibilities, 10-Day Fulfilment SLA, and Consumer Returns*  
4. **CUSTOM\_INSTRUCTIONS.md & Architectural Rules Update:**  
   * Add explicit **Compliance & Terminology Guardrails** from Blueprint A12 & Module 2.8.6 / 2.11.6–2.11.13:  
     * Never describe pending funds or wallet balances as **"escrow"** or NairaScout as a bank/deposit-taking institution.  
     * Never imply guaranteed earnings or minimum commissions.  
     * Enforce **event-based attribution** (never universal last-click attribution; general marketplace BUY is always direct).  
     * Never simulate real financial settlement before Bachs / payment-provider confirmation (2.9.5).

---

3\. Recommended Development Path (Blueprint Part A \+ PRD Module 2\)

Here is the exact build sequence to complete everything governed by **Blueprint Part A \+ PRD Module 2**:

1. **Step A — Update CUSTOM\_INSTRUCTIONS.md (v1.8):**  
   * Add the compliance terminology rules (no "escrow" wording, no guaranteed earnings, event-based non-last-click attribution, no simulated settlement) so every subsequent module (Modules 4–31) obeys them automatically.  
2. **Step B — Database & Content Schema for Help Centre & Platform Policies (Supabase SQL):**  
   * Create public.help\_articles and public.platform\_policies tables (with RLS read access for all users and write access restricted to SUPER\_ADMIN / PLATFORM\_ADMIN) so your Help Centre, Programme Rules, and Compliance Policies are dynamically managed and versioned rather than hardcoded.  
3. **Step C — Build the Trust, Programme Rules & Help Centre UI Module:**  
   * Upgrade TrustGuideDrawer.tsx and build dedicated mobile-first views for **Programme Rules**, **Platform Boundaries & Consumer Notice**, and **Help Centre** (with category filtering and search), ensuring zero "escrow" terminology remains anywhere in the codebase.  
4. **Step D — Verify & Sign Off Module 2 Completion Criteria:**  
   * Confirm all 11 Module 2 completion criteria and Blueprint Part A rules are live on nairascout.com before advancing to **Part 2 (Blueprint Part B \+ PRD Module 4: Registration, Authentication and Account Management)**.

---

Ready for Your Confirmation (Step 4\)

Please confirm:

1. Do you agree with resolving the **13-tier vs. 4-tier** discrepancy in favor of **13 generations** (Blueprint Part A supremacy)?  
2. Would you like me to generate **all four deliverables** right now:  
   * Updated **CUSTOM\_INSTRUCTIONS.md (v1.8)**  
   * **NairaScout\_Module2\_Foundation\_Trust\_HelpCentre\_PRD.md** (guiding the coding agent to purge any "escrow" strings and build the dynamic **Programme Rules**, **Platform Boundaries**, and **Help Centre** module)  
   * **nairascout\_module2\_kb\_policies.sql** (creating & seeding public.help\_articles and public.platform\_policies in Supabase)  
   * **NairaScout\_Programme\_Rules\_And\_Boundaries\_Policy.md** (your ready-to-publish policy document)?

Confirm if you're happy with those resolutions and give the go-ahead—I will generate all four files right away so you can apply them before we move on to **Module 4**\!

**Me**

1\. Yes, I agree with resolving the **13-tier vs. 4-tier** discrepancy in favor of **13 generations** (Blueprint Part A supremacy).  
2\. I would you like you to generate **all four deliverables** right now

**Agent**

Here are your four deliverables:

CUSTOM INSTRUCTIONS

md

NairaScout Module2 Foundation Trust HelpCentre PRD

md

nairascout module2 kb policies

sql

NairaScout Programme Rules And Boundaries Policy

md

, , , and .

Summary of Your Four Deliverables

* **CUSTOM\_INSTRUCTIONS.md (v1.8):** Updates your engineering constitution with **Blueprint Part A supremacy** (13-generation commission distribution across the 13 most recent eligible referrers), strict **compliance terminology guardrails** (never describing pending funds/wallets as "escrow", no bank/deposit-taking claims, no guaranteed earnings), and your finalized v1.9 design tokens.  
* **nairascout\_module2\_kb\_policies.sql:** Creates and enables RLS on public.platform\_policies and public.help\_articles, and seeds your core policies (programme-rules, payout-policy, platform-boundaries) plus initial Help Centre articles for Scouts, Buyers, and Sellers.  
* **NairaScout\_Module2\_Foundation\_Trust\_HelpCentre\_PRD.md:** Guides your coding agent to purge any remaining "escrow" strings (NS-FND-001), build the searchable /help Help Centre (NS-FND-005), wire footer/Trust & Guide policy views (NS-FND-006), and add a Super Admin content editor (NS-FND-007).  
* **NairaScout\_Programme\_Rules\_And\_Boundaries\_Policy.md:** Your clean, standalone policy document covering NairaScout's commercial split, 13-generation rules, event-based attribution, monthly payout terms, and statutory consumer protection boundaries.

Execution Order for This Module

1. **Run nairascout\_module2\_kb\_policies.sql** in your **Supabase SQL Editor**.  
2. **Update your Custom Instructions** in Google AI Studio with the new **CUSTOM\_INSTRUCTIONS.md (v1.8)**.  
3. **Upload NairaScout\_Module2\_Foundation\_Trust\_HelpCentre\_PRD.md** to your Google AI Studio Build chat and instruct the agent to implement NS-FND-001 through NS-FND-007.

Once you apply those three steps and confirm **Blueprint Part A \+ PRD Module 2** is complete, let me know when you're ready for **Step 1 of the next module**—I recommend pairing **Blueprint Part B** with **PRD Module 4 (Registration, Authentication and Account Management)** next\!

**Me**

So, how do I paste/publish NairaScout\_Programme\_Rules\_And\_Boundaries\_Policy.md on the platform?

**Agent**

You actually **do not need to manually copy-paste** NairaScout\_Programme\_Rules\_And\_Boundaries\_Policy.md if you run nairascout\_module2\_kb\_policies.sql—because that SQL script already seeds the three core policies (programme-rules, payout-policy, and platform-boundaries) directly into your public.platform\_policies database table.

However, once your coding agent finishes building the **Admin Knowledge Base & Policy Manager (NS-FND-007)** from NairaScout\_Module2\_Foundation\_Trust\_HelpCentre\_PRD.md, you can publish or update the full Markdown text anytime in two ways:

Method 1: Publish Directly Through Your Admin Console (Recommended)

1. **Open the Admin Console** on ://nairascout.com (signed in as your SUPER\_ADMIN account).  
2. Go to the **Policies & Help Centre** manager (NS-FND-007).  
3. Click **Edit** on **Programme Rules**, **Payout Policy**, or **Platform Boundaries & Consumer Protection Notice** (or click **\+ New Policy**).  
4. Open **NairaScout\_Programme\_Rules\_And\_Boundaries\_Policy.md** on your Chromebook, copy the Markdown text (Ctrl \+ A → Ctrl \+ C), paste it into the **Content (Markdown)** editor, and click **Save & Publish**.  
   * It will immediately render on the live **Trust & Guide**, **Programme Rules**, **Payout Policy**, and **Platform Boundaries** pages linked in your footer.

Method 2: Upload the .md File to Google AI Studio (If You Want the Agent to Import It)

If you want your coding agent to embed or seed the exact full-length text of NairaScout\_Programme\_Rules\_And\_Boundaries\_Policy.md right away during the build:

1. Upload **NairaScout\_Programme\_Rules\_And\_Boundaries\_Policy.md** alongside **NairaScout\_Module2\_Foundation\_Trust\_HelpCentre\_PRD.md** into your Google AI Studio Build chat.  
2. Add this sentence to your prompt:  
   *"Also use the exact Markdown text inside NairaScout\_Programme\_Rules\_And\_Boundaries\_Policy.md as the default fallback/seed content for our programme-rules, payout-policy, and platform-boundaries views."*

Once you run **nairascout\_module2\_kb\_policies.sql** and your coding agent finishes building the **Help Centre & Policy views**, let me know **if the pages render cleanly on nairascout.com** or when you're ready to start **Blueprint Part B \+ PRD Module 4 (Registration, Authentication and Account Management)**\!

