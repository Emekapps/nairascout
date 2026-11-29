# NAIRASCOUT ACCOUNT LIFECYCLE, VERIFICATION & PRIVACY GOVERNANCE POLICY

**Version:** 1.0.0  
**Effective Date:** November 2026  
**Governing Authority:** NairaScout Blueprint Part B & PRD Module 3

---

## 1. Unified Account Architecture (One User, One Primary Identity)
NairaScout operates on a unified identity model:
- Every registered individual holds **one primary account identity** (`users`) and automatically receives a free **Scout Account** (`scout_profiles`).
- No payment, Seller subscription, personal purchase, or public social-media following is required to discover products, build a Scouts List, refer products, or earn commissions from qualifying purchases.
- Users who wish to sell products activate **Seller Capabilities** under their existing account identity rather than creating a second, separate account.

## 2. Independent Lifecycle Statuses
To prevent administrative or commercial actions in one area from unfairly disrupting unrelated activities, NairaScout maintains four separate status dimensions:
1. **Account Status:** `PENDING_ACTIVATION`, `ACTIVE`, `RESTRICTED`, `SUSPENDED`, `CLOSURE_PENDING`, `CLOSED`.
2. **Seller Capability Status:** `NOT_ACTIVATED`, `ACTIVATION_PENDING`, `ACTIVE`, `RESTRICTED`, `SUSPENDED`, `CLOSURE_PENDING`, `CLOSED`.
3. **Verification Status:** `NOT_STARTED`, `SUBMITTED`, `UNDER_REVIEW`, `ACTION_REQUIRED`, `VERIFIED`, `REJECTED`, `EXPIRED`, `REVOKED`.
4. **Subscription Status:** `NOT_SUBSCRIBED`, `PAYMENT_PENDING`, `ACTIVE`, `PAST_DUE`, `GRACE_PERIOD` (7 calendar days), `SUSPENDED`, `CANCELLATION_SCHEDULED`, `EXPIRED`, `CANCELLED`.

For example, if a Seller subscription enters `GRACE_PERIOD` or expires to the free **Starter** tier, or if Seller privileges are suspended, the user's underlying Scout Account and wallet remain active unless a separate account-level restriction is justified.

## 3. Seller Verification & Public Badges
- **Mandatory Verification Before First Publication:** A Seller may create and save draft product listings after activating Seller capabilities, but **cannot publish any listing** until Seller verification reaches `VERIFIED`.
- **Accurate Badge Representation:** A public **Seller** badge indicates active Seller capability and must never be interpreted as a guarantee of individual product quality or uncompleted verification steps.
- **Business Team Accounts:** Business Sellers subscribed to the **Sprawl** plan may authorize up to **5 team members** under scoped business roles (`Business Owner`, `Business Admin`, `Product Manager`, `Order Manager`, `Finance Manager`, `Analyst/Viewer`). Team access does not transfer ownership of the business or grant platform administrative privileges.

## 4. Scouts List (`INVITE`) vs. Product Referrals (`REFER`)
NairaScout strictly separates contact connections from product recommendations:
- **INVITE:** Sends a request to add another registered user to your **Scouts List**. Accepting an invitation establishes a reusable contact relationship only—it does not create a product referral or commission chain.
- **REFER:** Shares a specific published product with up to **20 permitted recipients** per referral operation, generating a traceable referral event.
- **Recipient Controls:** Users control who may send them Scouts List invitations (`Everyone`, `Contacts Only`, or `Nobody`), may mute incoming product referrals, remove contacts, block unwanted users, and report abusive or unsolicited referral activity.

## 5. Privacy & Information Classification
- **Public Aggregate Indicators:** Public Scout search results may display privacy-safe aggregate indicators (`Working with` count and `Total sold` units from completed, non-reversed attributed purchases).
- **Protected Private Records:** Private downstream referral trees, personal contact information, residential addresses, bank payout details, verification documents, and individual wallet balances are strictly protected and accessible only to the account owner and specifically authorized personnel under least-privilege controls.

## 6. Proportionate Restrictions, Separation of Duties & Two-Track Closure
- **Proportionate Enforcement & Appeals:** Restrictions and suspensions are scoped to the specific capability or role affected and logged in an immutable audit trail. Users may appeal adverse verification, restriction, or dispute decisions for review by an independent officer.
- **Maker-Checker Dual Control:** High-risk financial adjustments, wallet corrections, exceptional payouts, role assignments, and ancestry overrides require dual-officer approval.
- **Two-Track Account Closure:**
  - **Track 1 (Seller Capability Closure):** Closes Seller selling capabilities while keeping the user's Scout Account, Scouts List, and wallet active.
  - **Track 2 (Full Account Closure):** Assesses open orders, unfulfilled Seller obligations, disputes, and payable balances (`CLOSURE_PENDING` → `CLOSED`), disabling login access while **preserving historical referral ancestry, attribution records, and financial ledger entries intact**.
