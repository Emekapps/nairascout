# NAIRASCOUT AUTHENTICATION, ACCOUNT SECURITY & DATA RETENTION POLICY

**Version:** 1.0.0  
**Effective Date:** November 2026  
**Governing Authority:** NairaScout Blueprint Part B, PRD Module 4, NIST SP 800-63B-4, OWASP ASVS & Nigeria Data Protection Act (NDPA) 2023

---

## 1. Account Registration & Activation
- **Email-Based Identity:** NairaScout accounts are registered using a unique email address and password, accompanied by explicit acceptance of our Terms of Service and Privacy Notice.
- **Activation Lifecycle:** Newly registered accounts begin in `PENDING_ACTIVATION` and transition to `ACTIVE` upon successful verification of the registered email address.
- **Scout-First Access:** Completing registration automatically provisions a free Scout Account with no payment or Seller subscription required.

## 2. Password & One-Time Passcode (OTP) Standards
- **Minimum 15-Character Passwords:** In line with NIST SP 800-63B-4 guidance, NairaScout requires passwords of **at least 15 characters** (supporting passphrases with spaces up to 64+ characters) and blocks commonly used or known compromised passwords.
- **Single-Use Email OTPs:** Verification codes are 6-digit single-use tokens valid for **10 minutes**, subject to a **60-second** resend interval and a maximum of **5 verification attempts**.

## 3. Session Management & Multi-Factor Authentication (2FA)
- **Session Timeouts:** Inactive sessions automatically sign out after **30 minutes** of inactivity, and all sessions expire after **7 days**.
- **Sensitive-Action Reauthentication:** Fresh identity confirmation is required before changing your registered email address, changing your password, updating bank payout details, or disabling Two-Factor Authentication.
- **Two-Factor Authentication (TOTP):** Authenticator-app 2FA is **mandatory** for all platform administrators and operational staff, and **available optionally** to all Scouts and Sellers under **Account Settings → Security**.

## 4. Account Recovery & 24-Hour Financial Cooling-Off
- **Self-Service Reset:** Users with access to their registered email may reset their password using a single-use, time-limited reset link. Changing or resetting a password automatically signs out all other active devices.
- **Support-Assisted Recovery (Lost Email Access):** Users who permanently lose access to their registered email may submit a recovery request with government-issued identity evidence. Recovery requests undergo independent two-officer verification, immediately terminate all existing sessions upon approval, notify prior contact channels, and enforce a **24-hour security cooling-off period** before payout destinations can be modified or withdrawals requested.

## 5. NDPA 2023 Record-Category Data Retention Schedule
In accordance with the storage-limitation and data-minimisation principles of the **Nigeria Data Protection Act (NDPA) 2023**, NairaScout retains records strictly according to their operational and legal purpose:

| Record Category | Retention Standard | Purpose / Legal Basis |
| :--- | :--- | :--- |
| **Active Account Profile** | While account remains active | Contractual marketplace & referral service delivery |
| **Closed Account Non-Essential PII** | Deleted or anonymised 90 days after closure (once obligations settle) | Data minimisation & storage limitation (NDPA 2023 s.24) |
| **OTP Codes & Password Reset Tokens** | Deleted immediately upon use or expiry (10 min for OTP) | Single-use credential protection |
| **Authentication & Session Metadata** | 12 months (subject to documented security-incident holds) | Security monitoring & abuse investigation |
| **Restriction & Enforcement Records** | Up to 5 years or duration of active dispute/investigation | Platform governance & legal defence |
| **KYC / KYB Verification Documents** | Duration of active Seller/payout requirement + statutory audit window | Identity & business compliance |
| **Financial Ledger & Referral Ancestry** | Minimum 7 years (immutable accounting & attribution records) | Statutory accounting, tax & commission integrity |

*Note: Statutory retention periods remain subject to ongoing Nigerian legal and regulatory compliance review.*
