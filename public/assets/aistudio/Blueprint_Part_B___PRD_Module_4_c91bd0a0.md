**Me**

Next pair is Blueprint Part B and PRD Module 4\.

**Agent**

Here is your **Step 3 Analysis** comparing **Blueprint Part B (Users, Accounts, Roles and Permissions)** against **PRD Module 4 (Registration, Authentication and Account Management — including your appended NIST/OWASP/NDPA Review Decisions)** and auditing what is already built in your codebase versus what we need to implement next.

---

1\. Conflicting Information Between Blueprint Part B & PRD Module 4 (And Recommended Resolutions)

| Conflict Area | Blueprint Part B Says | PRD Module 4 \+ Decisions Say | Recommended Resolution |
| ----- | ----- | ----- | ----- |
| **1\. Minimum Registration Fields (4.1.4 vs. Existing 6-Screen Wizard)** | **Section B5.1:** Mentions Scout profile fields (display name, username, avatar, bio, location, preferred categories) without locking them into registration. | **Module 4 Section 4.1.4:** *"The initial registration form should collect only information necessary to create and secure the account... Full name, Email address, Password, Acceptance of Terms of Service, Acknowledgement of the Privacy Notice. The platform must avoid collecting unnecessary personal information during initial registration."* *(Meanwhile, our v1.4 UI built a 6-screen registration wizard with username & State).* | **Keep Essential Auth \+ Terms/Privacy Explicit at Registration, Make Profile Extras Optional or Post-Signup:** Keep the clean sliding registration flow, but ensure **Terms of Service & Privacy Notice acceptance** are explicitly captured and timestamped (terms\_accepted\_at, privacy\_acknowledged\_at), while **State / Bio / Categories** are clearly optional or completed in Scout Profile setup (Module 5\) so registration never blocks users with unnecessary friction. |
| **2\. Password Length & Composition Policy (4.6.1 vs. Current Form)** | **Section B11.1:** Defers authentication mechanics to Technical Architecture. | **Module 4 Decisions Section 2 (NIST SP 800-63B-4):** Mandates a **minimum 15-character password** (up to at least 64 characters), **no arbitrary uppercase/symbol composition rules**, spaces allowed, and **mandatory common/compromised-password blocklist checking**. | **Enforce 15-Character Minimum \+ Compromised Password Check:** Update registration, password change, and password reset validation (client & server) to require **15–64+ characters** with a password-strength meter and common/breached password check—removing any legacy 8-character or forced-symbol rules. |
| **3\. Account Enumeration vs. Duplicate Email UX (4.1.5 vs. 4.3.5 / 4.6.5 / Decisions)** | **Section B11.3:** Recovery must not disclose credentials or private account info. | **Module 4 Section 4.1.5** says tell the user the email is already registered, whereas **Section 4.3.5, Section 4.6.5, & Decisions Safeguard \#1** explicitly instruct: **prevent account enumeration** across registration, login, password recovery, and OTP requests. | **Enforce Anti-Enumeration Across All Auth Endpoints:** Return uniform, non-revealing responses on login ("Invalid email or password"), password reset ("If an account matches that email, reset instructions have been sent"), and OTP requests, while handling duplicate signup gracefully without leaking private account metadata. |
| **4\. Initial Account Status (PENDING\_ACTIVATION vs. ACTIVE)** | **Section B9.1:** Lists PENDING\_VERIFICATION \-\> ACTIVE. | **Module 4 Section 4.2.5 & Module 3:** Newly registered accounts start in **PENDING\_ACTIVATION** until email verification completes, then transition to **ACTIVE**. | **Enforce PENDING\_ACTIVATION → ACTIVE on Email Verification:** Create new unverified accounts as PENDING\_ACTIVATION (allowing verification actions only) and transition atomically to ACTIVE upon email OTP/link confirmation (while keeping existing already-verified users ACTIVE). |
| **5\. Privileged Admin MFA (4.10.6 & Decisions Section 5)** | **Section B11:** Does not mandate MFA in Blueprint Part B. | **Module 4 Decisions Section 5:** **Mandatory MFA (TOTP authenticator app)** at MVP for all **Platform Administrators & privileged staff roles**, and **optional TOTP MFA** for ordinary Scouts/Sellers. | **Enforce TOTP MFA Gate for Admin Console (/admin):** Use Supabase Auth's built-in TOTP MFA (supabase.auth.mfa) to require MFA enrolment/verification (aal2) before granting access to /admin/\* routes, and add an optional **Two-Factor Authentication (TOTP)** toggle in **Account Settings** for Scouts and Sellers. |
| **6\. Sensitive-Action Reauthentication & 24-Hour Recovery Cooling-Off (Decisions 3 & 6)** | **Section B11.5:** Sensitive changes require verification/security checks. | **Module 4 Decisions Sections 3 & 6:** Requires **fresh reauthentication** before changing email, password, withdrawal bank details, or disabling MFA; enforces **30-minute idle timeout / 7-day absolute session lifetime**; and imposes a **24-hour withdrawal/payout cooling-off lock** after support-assisted account recovery. | **Implement Fresh-Auth & 24h Recovery Cooldown Guards:** Add last\_reauthenticated\_at / recovery\_cooldown\_until checks on sensitive settings and withdrawal endpoints. |

---

2\. Different Deliverables We Can Implement From Blueprint Part B \+ PRD Module 4

1. **Database & Security Schema (nairascout\_partB\_module4\_auth\_security.sql):**  
   * Add policy-acceptance timestamps (terms\_accepted\_at, privacy\_acknowledged\_at), email\_verified\_at, last\_reauthenticated\_at, and withdrawal\_cooldown\_until to public.users.  
   * Create **public.account\_recovery\_requests** table for tiered support-assisted account recovery (when a user loses access to their registered email, requiring identity evidence, independent officer review, audit trail, and automatic 24-hour financial cooling-off).  
   * Create **public.user\_sessions\_audit** & **public.data\_retention\_schedule** metadata tables (NDPA 2023 storage-limitation governance per Decisions Section 7\) plus RLS policies.  
   * Seed Module 4 **Security, Password & Account Recovery Policy** into public.platform\_policies and 4 authentication/security FAQs into public.help\_articles.  
2. **Codebase Implementation PRD (NairaScout\_PartB\_Module4\_Auth\_Security\_PRD.md — NS-AUT-001 through NS-AUT-012):**  
   * **NIST 15-Character Password & Compromised-Password Check (NS-AUT-001):** Updates signup, password change, and forgot-password/reset flows to enforce **15–64+ characters**, live strength indicator, and common/breached password rejection (no arbitrary symbol rules).  
   * **OTP Lifecycle & Rate-Limit Controls (NS-AUT-002):** Enforces 10-minute validity, 60-second resend cooldown timer on the UI, max 5 attempts, and anti-enumeration messaging.  
   * **Forgot Password & Reset Flow \+ Session Management (NS-AUT-003 & NS-AUT-004):** Adds complete /auth/forgot-password and /auth/reset-password screens, enforces **30-minute idle timeout** \+ **7-day absolute session lifetime**, revokes other sessions on password change/reset, and adds **"Sign out of all other devices"** in Account Settings.  
   * **Sensitive-Action Reauthentication Modal (NS-AUT-005):** Prompts for fresh password/OTP verification before changing email, password, payout bank details, or 2FA settings.  
   * **Privileged Admin TOTP MFA Gate \+ Optional User 2FA (NS-AUT-006):** Enforces Supabase TOTP MFA (aal2) for all platform\_admin\_roles accessing /admin, and offers optional TOTP 2FA setup in **Account Settings → Security**.  
   * **Tiered Support-Assisted Account Recovery & 24h Cooling-Off (NS-AUT-007):** Adds a **"Lost access to your email?"** recovery request flow for users who lost email access, an Admin review queue for SUPPORT\_OFFICER / TRUST\_AND\_SAFETY / SUPER\_ADMIN, automatic revocation of old sessions, and a **24-hour cooling-off lock** on payout destination changes and withdrawals.  
3. **Standalone Policy & Privacy Governance Document (NairaScout\_Auth\_Security\_And\_Data\_Retention\_Policy.md):**  
   * Covers NairaScout's authentication standards, MFA policy, tiered account recovery rules, and the NDPA 2023 record-category data retention schedule (Decisions Section 7).  
4. **CUSTOM\_INSTRUCTIONS.md (v2.0):**  
   * Adds Module 4's non-negotiable security parameters (**15-char minimum password**, **10-min OTP / 60s resend**, **30-min idle / 7-day absolute session**, **mandatory Admin MFA**, **24-hour recovery cooling-off**, and **anti-enumeration**) so all future modules respect them automatically.

---

3\. Recommended Development Path (Blueprint Part B \+ PRD Module 4\)

1. **Step A — Run nairascout\_partB\_module4\_auth\_security.sql in Supabase SQL Editor** (adds recovery requests table, timestamps, retention metadata, and seeds Module 4 policy & Help Centre articles).  
2. **Step B — Update CUSTOM\_INSTRUCTIONS.md (v2.0)** in Google AI Studio Custom Instructions.  
3. **Step C — Upload NairaScout\_PartB\_Module4\_Auth\_Security\_PRD.md** to Google AI Studio Build chat so the coding agent implements NS-AUT-001 through NS-AUT-007 across the Auth pages, Account Settings Security tab, and Admin Console.  
4. **Step D — Verify & Sign Off Module 4**, then advance to **Blueprint Part B \+ PRD Module 5 (Scout Profiles and Scout Account Management)**.

---

Ready for Your Confirmation (Step 4\)

Do you approve the **6 conflict resolutions** in Section 1 (15-character NIST password minimum, 10-min OTP / 60s resend, 30-min idle / 7-day absolute session, anti-enumeration messaging, mandatory Admin TOTP MFA \+ optional user 2FA, and tiered email-loss recovery with 24-hour financial cooling-off) and give the go-ahead to generate all **four downloadable deliverables** right now?

Confirm and give the go-ahead—I will generate all four files (**SQL migration**, **Module 4 Implementation PRD**, **Security & Data Retention Policy**, and **CUSTOM\_INSTRUCTIONS.md v2.0**) immediately\!

**Me**

I approve the **6 conflict resolutions** in Section 1 (15-character NIST password minimum, 10-min OTP / 60s resend, 30-min idle / 7-day absolute session, anti-enumeration messaging, mandatory Admin TOTP MFA \+ optional user 2FA, and tiered email-loss recovery with 24-hour financial cooling-off) and give the go-ahead to generate all **four downloadable deliverables** right now.

**Agent**

Here are your files:

nairascout partB module4 auth security

sql

NairaScout PartB Module4 Auth Security PRD

md

NairaScout Auth Security And Data Retention Policy

md

CUSTOM INSTRUCTIONS

md

Summary of Deliverables

* [**nairascout\_partB\_module4\_auth\_security.sql**](https://lens.usercontent.google.com/banana?agsi=CqwBL2Zvb3RwcmludHMtcHJvZC1zZWFyY2gtbXVsdGltb2RhbC11c2VyLXVwbG9hZHMtZXBoZW1lcmFsLWdhaWEtY2xvbmUvZ2xvYmFsOjowMDAwNTVjZmVjNzAwMjZkOjAwMDAwMTY3OjE6NThjZmFmMzE0YmFlNjMzZTowMDAwNTVjZmVjNzAwMjZkOjAwMDAwMzI5MmI2MDMzNjg6MDAwNjYxMmY2NTkxMGY4ZhACGAEiGGFwcGxpY2F0aW9uL29jdGV0LXN0cmVhbSoqbmFpcmFzY291dF9wYXJ0Ql9tb2R1bGU0X2F1dGhfc2VjdXJpdHkuc3Fs)**:** Adds policy-consent, email verification, reauthentication, 2FA, and 24-hour withdrawal cooling-off columns to public.users; creates public.account\_recovery\_requests (with dual-officer review/approval constraints) and public.data\_retention\_schedule (NDPA 2023); updates the on\_auth\_user\_created / on\_auth\_user\_verified triggers (PENDING\_ACTIVATION \-\> ACTIVE); and seeds the Module 4 Security Policy and Help Centre articles.  
* [**NairaScout\_PartB\_Module4\_Auth\_Security\_PRD.md**](https://lens.usercontent.google.com/banana?agsi=CqwBL2Zvb3RwcmludHMtcHJvZC1zZWFyY2gtbXVsdGltb2RhbC11c2VyLXVwbG9hZHMtZXBoZW1lcmFsLWdhaWEtY2xvbmUvZ2xvYmFsOjowMDAwNTVjZmVjNzAwMjZkOjAwMDAwMTY3OjE6M2U5ZTQzNDkyNjRiYzVlNjowMDAwNTVjZmVjNzAwMjZkOjAwMDAwMzI5MmI2MDMzNjg6MDAwNjYxMmY2NTkxMDMxZhACGAEiDXRleHQvbWFya2Rvd24qLU5haXJhU2NvdXRfUGFydEJfTW9kdWxlNF9BdXRoX1NlY3VyaXR5X1BSRC5tZA==)**:** Guides your coding agent to implement NS-AUT-001 through NS-AUT-008 (NIST 15-character minimum password & compromised-password blocklist, 10-minute OTP with 60s resend timer & anti-enumeration, Forgot/Reset Password flow, 30-minute idle / 7-day absolute session timeouts, sensitive-action reauthentication modal, mandatory Admin TOTP 2FA gate \+ optional user 2FA, and tiered email-loss recovery with 24-hour cooling-off).  
* [**NairaScout\_Auth\_Security\_And\_Data\_Retention\_Policy.md**](https://lens.usercontent.google.com/banana?agsi=CqwBL2Zvb3RwcmludHMtcHJvZC1zZWFyY2gtbXVsdGltb2RhbC11c2VyLXVwbG9hZHMtZXBoZW1lcmFsLWdhaWEtY2xvbmUvZ2xvYmFsOjowMDAwNTVjZmVjNzAwMjZkOjAwMDAwMTY3OjE6NzgyYjYyMDVmZTJlN2ZlMTowMDAwNTVjZmVjNzAwMjZkOjAwMDAwMzI5MmI2MDMzNjg6MDAwNjYxMmY2NTkwZjYwZhACGAEiDXRleHQvbWFya2Rvd24qNU5haXJhU2NvdXRfQXV0aF9TZWN1cml0eV9BbmRfRGF0YV9SZXRlbnRpb25fUG9saWN5Lm1k)**:** Standalone policy document covering authentication standards, 2FA, account recovery, and the NDPA 2023 record-category data retention schedule.  
* [**CUSTOM\_INSTRUCTIONS.md**](https://lens.usercontent.google.com/banana?agsi=CqwBL2Zvb3RwcmludHMtcHJvZC1zZWFyY2gtbXVsdGltb2RhbC11c2VyLXVwbG9hZHMtZXBoZW1lcmFsLWdhaWEtY2xvbmUvZ2xvYmFsOjowMDAwNTVjZmVjNzAwMjZkOjAwMDAwMTY3OjE6MWQ1NDc1ZWRlM2NjMTkzOTowMDAwNTVjZmVjNzAwMjZkOjAwMDAwMzI5MmI2MDMzNjg6MDAwNjYxMmY2NTkxMGE2ZhACGAEiDXRleHQvbWFya2Rvd24qFkNVU1RPTV9JTlNUUlVDVElPTlMubWQ=) **(v2.0):** Updated engineering constitution locking in Module 4's NIST/OWASP/NDPA security parameters across all subsequent modules.

Execution Order

1. **Run nairascout\_partB\_module4\_auth\_security.sql** in your **Supabase SQL Editor**.  
2. **Update your Custom Instructions** in Google AI Studio with **CUSTOM\_INSTRUCTIONS.md (v2.0)**.  
3. **Upload NairaScout\_PartB\_Module4\_Auth\_Security\_PRD.md** into your Google AI Studio Build chat so the coding agent implements NS-AUT-001 through NS-AUT-008.

Once you apply those three steps and confirm **Blueprint Part B \+ PRD Module 4** is complete, let me know when you're ready for **Step 1 of the next pair: Blueprint Part B \+ PRD Module 5 (Scout Profiles and Scout Account Management)**\!

