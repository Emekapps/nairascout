# **PART 2 — ACCOUNT MANAGEMENT AND USER EXPERIENCES**

# **MODULE 5 — SCOUT PROFILES AND SCOUT ACCOUNT MANAGEMENT**

**Status:** Submitted for Review and Approval

This module translates the approved Blueprint and the first three PRD modules into functional requirements for the Scout-facing account experience. It also maintains clear boundaries with the separate wallet, commission, referral, notification and financial-management modules.

## **5.1 Scout Account Creation**

### **5.1.1 Purpose**

This section defines how a registered NairaScout user receives, accesses and maintains their Scout Account.

Every registered user starts with a free Scout Account by default. Scout functionality is therefore the platform's foundational user capability and does not require a separate paid subscription or Seller activation.

### **5.1.2 Functional Requirements**

**NS-SCT-001 — Automatic Scout Account Provisioning**

The system shall automatically provision a Scout Account when a new user successfully completes account registration.

**NS-SCT-002 — Default Scout Access**

The system shall make the Scout Account available without requiring the user to purchase a subscription or activate Seller capabilities.

**NS-SCT-003 — Single User Identity**

The Scout Account shall operate under the user's existing NairaScout identity. The system shall not create a separate authentication identity for Scout activities.

**NS-SCT-004 — Account Provisioning Integrity**

The system shall prevent duplicate Scout Account provisioning for the same user.

**NS-SCT-005 — Scout Account Availability**

Once provisioned, the Scout Account shall provide access to the Scout features permitted by the user's account status and applicable restrictions.

**NS-SCT-006 — Scout and Seller Capability Separation**

The system shall maintain Scout functionality independently of Seller activation, Seller verification and Seller subscription status.

A user shall be able to participate as a Scout without becoming a Seller.

**NS-SCT-007 — Scout Account Status**

The system shall maintain an identifiable Scout Account status, including whether Scout functionality is active, restricted or otherwise unavailable.

**NS-SCT-008 — Account Continuity**

Activating Seller capabilities shall not create a new user identity, replace the Scout Account or automatically remove the user's existing Scout relationships, referral history or financial records.

### **5.1.3 Business Rules**

1. Every successfully registered user receives a free Scout Account.  
2. Scout Account creation is automatic.  
3. Scout functionality is not conditional on Seller subscription.  
4. A user may participate as a Scout, Buyer and Seller under the same registered identity, subject to the relevant permissions and account statuses.  
5. Suspension or restriction of a particular capability shall not automatically imply suspension of every other capability.  
6. Existing referral ancestry and financial records shall remain preserved when account capabilities change.

---

## **5.2 Scout Profile**

### **5.2.1 Purpose**

The Scout Profile provides the user's identity and relevant public-facing information for participation in NairaScout's referral-commerce ecosystem.

It enables users to recognise Scouts, establish familiarity and associate referral activity with the correct account.

The Scout Profile is distinct from the user's authentication credentials and any Seller business profile.

### **5.2.2 Functional Requirements**

**NS-SCT-009 — Scout Profile Creation**

The system shall automatically create a Scout Profile when a Scout Account is provisioned.

**NS-SCT-010 — Profile Information**

The system shall support the collection and management of relevant Scout profile information, including:

* Display name.  
* Profile photograph or avatar.  
* Short biography.  
* Other approved profile attributes.

**NS-SCT-011 — Profile Editing**

The Scout shall be able to update permitted profile information through the account interface.

**NS-SCT-012 — Profile Photograph**

The system shall allow a Scout to upload, replace or remove a profile photograph, subject to supported file formats, size limits and content moderation requirements.

**NS-SCT-013 — Display Name**

The system shall allow the Scout to manage their display name, subject to platform naming rules and restrictions against impersonation or misleading identities.

**NS-SCT-014 — Profile Validation**

The system shall validate profile information before accepting changes.

**NS-SCT-015 — Profile Visibility**

The system shall control which profile attributes are visible to other users and which remain private.

Public profile information shall be limited to information approved for display under the platform's privacy rules.

**NS-SCT-016 — Private Information Protection**

The system shall not expose a Scout's private authentication information, personal contact details, private Scouts List, referral history or financial records through their public profile.

**NS-SCT-017 — Profile Consistency**

Where a user's identity is displayed across the marketplace, referral interfaces, Scout activity records and other relevant platform areas, the system shall use the appropriate current profile information.

Historical financial and referral records shall retain their integrity even when profile information changes.

**NS-SCT-018 — Profile Moderation**

The system shall support moderation of profile photographs, display names, biographies and other user-submitted profile content.

The platform shall be able to remove or restrict profile content that violates applicable policies.

### **5.2.3 Business Rules**

1. A Scout Profile is associated with one user identity.  
2. A Scout Profile is not a Seller business profile.  
3. Changing a display name or photograph shall not change the user's underlying identity or referral ancestry.  
4. Private contact information shall not become publicly visible merely because a user participates in referral marketing.  
5. Profile visibility shall not provide access to private downstream referral information.  
6. Profile content remains subject to NairaScout's Trust and Safety policies.

---

## **5.3 Scout Dashboard**

### **5.3.1 Purpose**

The Scout Dashboard provides a central interface through which Scouts can monitor their participation, referral activity and earnings.

It shall present relevant information in a concise and understandable format without replacing the specialised interfaces for referral management, wallet management, commission history or notifications.

### **5.3.2 Functional Requirements**

**NS-SCT-019 — Scout Dashboard Availability**

The system shall provide an accessible Scout Dashboard to users with active Scout functionality.

**NS-SCT-020 — Dashboard Summary**

The dashboard shall present relevant Scout account information, which may include:

* Scout profile summary.  
* Referral activity summary.  
* Scouts List summary.  
* Referral-generated purchase statistics.  
* Commission summary.  
* Wallet balance summary.  
* Recent Scout activity.  
* Relevant notifications and account alerts.

**NS-SCT-021 — Dashboard Navigation**

The dashboard shall provide navigation to the relevant dedicated Scout features, including:

* Scout Profile.  
* Scouts List.  
* Product Referrals.  
* Scout Activity.  
* Scout Wallet.  
* Commission History.  
* Referral Statistics.  
* Notifications.  
* Scout Account Settings.

**NS-SCT-022 — Dashboard Data Accuracy**

Dashboard figures shall be derived from authoritative platform records rather than independently maintained, potentially inconsistent totals.

**NS-SCT-023 — Dashboard Updates**

The dashboard shall reflect relevant changes in Scout activity, referral attribution, order outcomes and financial records within the applicable system update and processing timelines.

**NS-SCT-024 — Empty States**

The system shall provide appropriate empty states for new Scouts who have not yet accumulated referrals, purchases, commissions or other activity.

**NS-SCT-025 — Restricted Account Experience**

Where Scout functionality is restricted, the dashboard shall communicate the affected capabilities and any permitted next steps.

It shall not display restricted actions as available.

**NS-SCT-026 — Dashboard Data Privacy**

The dashboard shall only display information the authenticated user is authorised to access.

It shall not expose private information belonging to other Scouts, Buyers or Sellers.

### **5.3.3 Dashboard Presentation Principles**

The dashboard should prioritise:

1. The Scout's current account and activity position.  
2. Referral performance.  
3. Earnings and wallet position.  
4. Recent activity requiring attention.  
5. Clear access to the Scout's principal activities.

The dashboard should avoid presenting estimated earnings as confirmed or available funds.

---

## **5.4 Scout Account Settings**

### **5.4.1 Purpose**

This section defines the settings through which Scouts manage preferences and account-related choices that affect their Scout experience.

General authentication and security settings remain governed by Module 4\. Seller-specific settings remain governed by the relevant Seller modules.

### **5.4.2 Functional Requirements**

**NS-SCT-027 — Scout Settings Interface**

The system shall provide a dedicated Scout Account Settings interface.

**NS-SCT-028 — Profile Settings Access**

The Scout shall be able to access and update permitted profile settings from the account interface.

**NS-SCT-029 — Notification Preferences**

The Scout shall be able to manage supported notification preferences, subject to mandatory security, financial and other essential communications.

**NS-SCT-030 — Privacy Preferences**

The system shall provide access to applicable privacy and profile-visibility settings.

**NS-SCT-031 — Communication Preferences**

The Scout shall be able to manage optional communication preferences where supported by the platform.

**NS-SCT-032 — Settings Persistence**

Changes to Scout settings shall be saved and applied consistently across supported interfaces.

**NS-SCT-033 — Settings Security**

The system shall require appropriate authentication or re-authentication before sensitive account changes.

**NS-SCT-034 — Account Closure Access**

The Scout shall be able to initiate the applicable account closure process through the account settings interface.

Account closure shall follow the requirements established in Module 4 and shall not bypass outstanding financial, transactional or legal obligations.

### **5.4.3 Business Rules**

1. Scout settings shall not override platform-wide security requirements.  
2. Essential financial, security and account-status communications cannot be disabled through ordinary notification preferences where delivery is necessary.  
3. Changes to Scout preferences shall not modify existing referral attribution or commission entitlements.  
4. Seller-specific settings shall be managed through Seller account interfaces.  
5. Account closure shall be handled as a controlled account-management process rather than an ordinary profile-setting change.

---

## **5.5 Scout Activity**

### **5.5.1 Purpose**

Scout Activity provides a chronological record of relevant actions and events associated with the Scout's participation on NairaScout.

It helps Scouts understand what they have done, what has happened to their referrals and which activities may require attention.

This interface is an activity-history and presentation feature. It does not replace the authoritative transaction, referral, commission or audit records maintained by their respective platform modules.

### **5.5.2 Functional Requirements**

**NS-SCT-035 — Scout Activity Interface**

The system shall provide a dedicated Scout Activity interface.

**NS-SCT-036 — Activity Recording**

The system shall make relevant Scout activities available for display, including:

* Product referrals created.  
* Referral invitations sent.  
* Referral delivery outcomes where available.  
* Referral-related activity.  
* Qualifying purchases associated with the Scout's referrals.  
* Commission-related events.  
* Wallet-related events.  
* Scouts List relationship events.  
* Relevant account-status events.

**NS-SCT-037 — Activity Classification**

The system shall categorise Scout activities into meaningful event types.

**NS-SCT-038 — Activity Chronology**

The system shall present activity records in chronological order using the appropriate event timestamps.

**NS-SCT-039 — Activity Details**

Where permitted, the Scout shall be able to open an activity record to view additional information about the event.

**NS-SCT-040 — Activity Filtering**

The system should support filtering activity by relevant categories and date ranges.

**NS-SCT-041 — Activity Pagination**

The system shall support pagination or incremental loading of historical activity records.

**NS-SCT-042 — Activity Record Integrity**

Changes to a Scout's display name, profile photograph or other profile attributes shall not alter the historical meaning or financial integrity of recorded activities.

**NS-SCT-043 — Activity Privacy**

Activity records shall not disclose private information about other users or reveal restricted downstream referral information.

**NS-SCT-044 — Activity Retention**

The system shall preserve activity information according to applicable record-retention policies and legal requirements.

### **5.5.3 Business Rules**

1. Scout Activity is a user-facing presentation of relevant recorded events.  
2. The underlying event remains authoritative in its originating platform module.  
3. A notification is not necessarily a separate business event.  
4. An activity entry shall not imply that a purchase, delivery, commission or withdrawal has been completed unless the authoritative record confirms that status.  
5. Historical activity shall not be deleted merely because a user removes a Scout relationship or closes a profile.  
6. Private information about other Scouts shall remain protected.

---

## **5.6 Scout Wallet Overview**

### **5.6.1 Purpose**

The Scout Wallet Overview gives Scouts visibility into their commission-related financial position.

It provides a summary of the balances and withdrawal position maintained by the authoritative wallet and financial-management components of NairaScout.

This section defines the Scout-facing wallet overview only. Detailed commission calculation, ledger management, withdrawal processing, payout reconciliation and financial accounting are governed by Modules 17, 18 and 19\.

### **5.6.2 Functional Requirements**

**NS-SCT-045 — Wallet Overview Access**

The system shall provide an accessible Scout Wallet Overview to eligible Scouts.

**NS-SCT-046 — Wallet Balance Presentation**

The wallet overview shall display the Scout's relevant balance categories:

* Pending balance.  
* Available balance.  
* Withdrawn amount or withdrawal history summary, where applicable.

**NS-SCT-047 — Balance Accuracy**

All displayed balances shall be obtained from authoritative wallet records.

The dashboard shall not independently calculate or modify authoritative financial balances.

**NS-SCT-048 — Currency Presentation**

All Scout wallet balances shall be displayed in Nigerian naira (NGN), using the appropriate naira and kobo precision.

**NS-SCT-049 — Balance Explanation**

The interface shall explain the distinction between:

* Pending commissions that have not yet become available.  
* Available funds that may qualify for withdrawal.  
* Funds already withdrawn.

**NS-SCT-050 — Withdrawal Eligibility Summary**

The system shall display relevant withdrawal eligibility information, including whether the Scout has reached the minimum withdrawal threshold of ₦5,000.

**NS-SCT-051 — Wallet Navigation**

The wallet overview shall provide access to the dedicated withdrawal and transaction-history interfaces governed by Module 18\.

**NS-SCT-052 — Wallet Status**

The system shall communicate relevant wallet restrictions, holds or other conditions that affect the Scout's ability to withdraw funds.

**NS-SCT-053 — Financial Information Privacy**

Wallet information shall only be accessible to the authenticated account holder and authorised platform personnel.

### **5.6.3 Business Rules**

1. Scout commissions originate from qualifying referral-generated purchases under the approved commission model.  
2. Commissions are allocated from NairaScout's 10% transaction commission pool, not directly from the full merchandise price.  
3. Pending, available and withdrawn balances shall remain distinct.  
4. The minimum Scout withdrawal threshold is ₦5,000.  
5. Meeting the minimum threshold does not automatically guarantee withdrawal approval; applicable verification, risk and processing requirements still apply.  
6. The wallet overview shall not represent pending commissions as withdrawable funds.  
7. The wallet overview shall not independently create, release, reverse or modify financial transactions.

---

## **5.7 Scout Referral Statistics**

### **5.7.1 Purpose**

Scout Referral Statistics provide performance information about the referrals made by a Scout and the qualifying commercial activity generated through those referrals.

The objective is to help Scouts understand the effectiveness of their referral activities without exposing private information about other users or their downstream referral networks.

### **5.7.2 Functional Requirements**

**NS-SCT-054 — Referral Statistics Interface**

The system shall provide a dedicated referral statistics interface.

**NS-SCT-055 — Referral Volume**

The system shall display the number of product referrals created by the Scout.

**NS-SCT-056 — Referral Delivery Statistics**

Where reliable delivery information is available, the system shall display relevant referral delivery statistics.

**NS-SCT-057 — Referral Engagement Statistics**

The system may display relevant engagement measures, such as referral openings or other supported engagement events.

These measures shall be clearly distinguished from confirmed purchases.

**NS-SCT-058 — Purchase Conversion Statistics**

The system shall display qualifying purchases attributed to the Scout's referral activity.

**NS-SCT-059 — Referral Performance Periods**

The system shall support relevant reporting periods, including:

* Today.  
* Last seven days.  
* Last 30 days.  
* This month.  
* Previous month.  
* Custom date range, where supported.

**NS-SCT-060 — Referral Performance Breakdown**

The system should support relevant breakdowns by:

* Product.  
* Referral date.  
* Referral status.  
* Purchase outcome.  
* Applicable reporting period.

**NS-SCT-061 — Commission Performance Summary**

The system shall display commission-related performance summaries associated with the Scout's qualifying referral activity.

**NS-SCT-062 — Statistics Accuracy**

Referral statistics shall be calculated from authoritative referral, attribution, order and commission records.

**NS-SCT-063 — Historical Statistics**

The system shall preserve access to historical referral performance information in accordance with applicable data-retention rules.

**NS-SCT-064 — Statistics Privacy**

The system shall not reveal private identities, contact information, individual purchase histories or private activity records of downstream Scouts.

### **5.7.3 Business Rules**

1. A referral sent is not automatically a successful referral.  
2. A referral opening or view is not automatically a qualifying purchase.  
3. A purchase shall only count as attributed referral commerce when the authoritative attribution engine confirms the qualifying attribution.  
4. General marketplace purchases shall not be represented as referral-generated purchases merely because the Buyer previously received or viewed a referral.  
5. Cancelled or fully refunded purchases shall not be represented as retained qualifying purchase revenue.  
6. Partial refunds and returns shall be reflected appropriately in applicable financial performance measures.  
7. Referral statistics shall distinguish activity volume, engagement, attributed purchases and commission outcomes.  
8. A Scout's statistics shall not expose private downstream network information.

---

## **5.8 Scout Commission History**

### **5.8.1 Purpose**

Scout Commission History provides a transparent record of commissions earned or expected from qualifying referral-generated purchases.

It allows Scouts to understand how commissions arise, their current processing status and how commission outcomes relate to their referral activities.

The commission calculation engine and authoritative commission ledger are governed by Module 17\. This section defines how commission records are presented to Scouts.

### **5.8.2 Functional Requirements**

**NS-SCT-065 — Commission History Interface**

The system shall provide a dedicated Scout Commission History interface.

**NS-SCT-066 — Commission Records**

The system shall display relevant commission records associated with the authenticated Scout.

**NS-SCT-067 — Commission Record Details**

Where applicable, each commission record shall display:

* Commission reference.  
* Associated product or order reference.  
* Commission amount.  
* Relevant transaction date.  
* Commission status.  
* Applicable processing or availability information.

**NS-SCT-068 — Commission Status Presentation**

The interface shall distinguish relevant commission statuses, including:

* Pending.  
* Available.  
* Withdrawn.  
* Reversed or adjusted, where applicable.

**NS-SCT-069 — Commission Source**

The system shall identify the relevant referral-generated purchase or qualifying downstream activity associated with the commission, subject to privacy restrictions.

**NS-SCT-070 — Commission Breakdown**

Where appropriate, the system shall display the Scout's commission allocation and the relevant calculation explanation without exposing another Scout's private financial information.

**NS-SCT-071 — Commission History Filtering**

The Scout shall be able to filter commission records by date, status and other relevant supported categories.

**NS-SCT-072 — Commission History Pagination**

The system shall support pagination or incremental loading of historical commission records.

**NS-SCT-073 — Commission Adjustments**

Where a commission is adjusted, reversed or otherwise corrected, the interface shall display the resulting status and an appropriate explanation.

**NS-SCT-074 — Commission Record Accuracy**

All commission information shall be sourced from the authoritative commission records and ledger.

**NS-SCT-075 — Commission History Privacy**

A Scout shall not be able to view the private commission records or individual earnings of other Scouts.

### **5.8.3 Business Rules**

1. Commission amounts shall reflect the approved commission distribution model.  
2. Commission calculations shall be based on the eligible transaction commission pool.  
3. The system shall not present an estimated commission as a confirmed available balance.  
4. A commission shall only become available according to the approved financial release rules.  
5. Refunds, returns, cancellations and qualifying financial adjustments shall be reflected in the relevant commission records.  
6. A Scout shall be able to distinguish a commission that has been earned but remains pending from one that is available for withdrawal.  
7. Commission history shall remain auditable and shall not be silently overwritten.

---

## **5.9 Scout Notifications**

### **5.9.1 Purpose**

This section defines how Scouts access and manage notifications relevant to their Scout activities.

The notification delivery infrastructure, event triggers, channel integrations, notification templates and system-wide communication rules are governed by Module 20\.

### **5.9.2 Functional Requirements**

**NS-SCT-076 — Scout Notification Interface**

The system shall provide a dedicated notification interface for Scouts.

**NS-SCT-077 — Scout-Relevant Notifications**

The notification interface shall display relevant notifications, including:

* Scouts List invitations and relationship events.  
* Product referral events.  
* Relevant referral engagement or status updates.  
* Qualifying purchase notifications.  
* Commission updates.  
* Wallet and withdrawal updates.  
* Account security and restriction notices.  
* Relevant platform announcements.

**NS-SCT-078 — Notification Status**

The system shall distinguish unread and read notifications.

**NS-SCT-079 — Notification Navigation**

Where a notification relates to an identifiable platform record, the system shall provide an appropriate route to that record, subject to access permissions.

**NS-SCT-080 — Notification History**

The system shall allow Scouts to access their available notification history.

**NS-SCT-081 — Notification Preferences**

The Scout shall be able to access supported notification preferences from the Scout account interface.

**NS-SCT-082 — Essential Notifications**

The system shall preserve delivery of mandatory security, financial, account restriction and other essential notifications in accordance with Module 20\.

**NS-SCT-083 — Notification Privacy**

Notifications shall not expose confidential information about other users or reveal private downstream referral activity.

### **5.9.3 Business Rules**

1. Notifications inform users about events; they are not themselves authoritative business records.  
2. Reading or archiving a notification shall not reverse or alter the underlying event.  
3. Notification delivery failure shall not automatically invalidate an otherwise valid referral, purchase, commission or financial transaction.  
4. Essential communications shall not be disabled through ordinary optional notification settings.  
5. Notification content shall comply with the platform's privacy and security requirements.

---

## **5.10 Scout Account Restrictions**

### **5.10.1 Purpose**

This section defines how restrictions affecting Scout Accounts are represented and enforced through the Scout-facing experience.

It ensures that Scouts understand when their ability to participate has been limited and what actions remain available.

The platform-wide investigation, moderation, fraud prevention, suspension and dispute procedures are governed by Modules 21 and 22\.

### **5.10.2 Functional Requirements**

**NS-SCT-084 — Restriction Awareness**

The system shall identify when a Scout Account or any Scout capability is subject to a restriction.

**NS-SCT-085 — Restriction Classification**

The system shall support the presentation of applicable restriction categories, including:

* Temporary Scout capability restriction.  
* Referral creation restriction.  
* Scouts List interaction restriction.  
* Wallet or withdrawal restriction.  
* Account-wide restriction affecting Scout access.

**NS-SCT-086 — Restriction Information**

Where permitted, the system shall communicate:

* The affected capability.  
* The general reason for the restriction.  
* The effective date.  
* The expected duration or review date, where applicable.  
* Any available review or appeal process.

**NS-SCT-087 — Capability-Level Enforcement**

The system shall enforce restrictions against the specific affected capabilities rather than unnecessarily disabling unrelated functions.

**NS-SCT-088 — Server-Side Restriction Enforcement**

The system shall enforce applicable restrictions on the server side.

Hiding or disabling a user-interface control alone shall not constitute sufficient enforcement.

**NS-SCT-089 — Restricted Action Prevention**

The system shall prevent a restricted Scout from completing prohibited actions, including through direct API requests or alternative interfaces.

**NS-SCT-090 — Restriction Notifications**

The system shall provide appropriate notifications when a restriction is imposed, materially changed, reviewed or lifted, subject to applicable security and investigation requirements.

**NS-SCT-091 — Restriction Review Access**

Where an appeal or review is permitted, the system shall provide an appropriate route for the Scout to access the applicable review process.

**NS-SCT-092 — Restriction History**

The system shall maintain relevant restriction history and audit information.

**NS-SCT-093 — Restriction Removal**

When an authorised restriction expires or is formally lifted, the system shall restore the affected Scout capabilities according to the authorised decision.

**NS-SCT-094 — Financial Record Preservation**

A restriction shall not automatically delete or invalidate existing referral, commission, wallet, order or transaction records.

**NS-SCT-095 — Restriction Privacy**

The system shall not publicly disclose private investigation details, confidential moderation information or sensitive account-restriction information.

### **5.10.3 Business Rules**

1. Restrictions may apply to the entire account, a particular role, a specific capability or an individual resource.  
2. A restriction affecting Scout referral creation shall not automatically imply that the user's Buyer functionality must also be disabled.  
3. A restriction affecting withdrawals shall not automatically erase earned commissions or wallet records.  
4. Financial holds shall follow the applicable financial, risk and dispute-management rules.  
5. Restrictions shall be imposed, reviewed and lifted only by authorised processes or personnel.  
6. Restriction decisions and changes shall be auditable.  
7. Users shall receive appropriate information about restrictions without compromising investigations, other users' privacy or platform security.  
8. Appeal rights and applicable review procedures shall follow the Trust, Safety and Dispute Management requirements.

---

# **5.11 Module-Wide Requirements and Implementation Considerations**

### **5.11.1 Cross-Module Dependencies**

Module 5 depends on the following modules:

| Related Module | Dependency |
| ----- | ----- |
| Module 1 | PRD governance, requirement traceability and change management |
| Module 2 | Product overview, functional scope and platform boundaries |
| Module 3 | User types, roles, permissions and account statuses |
| Module 4 | Registration, authentication, account security and account management |
| Module 11 | Scouts List and invitations |
| Module 12 | Product referral management |
| Module 13 | Referral attribution |
| Module 15 | Order and fulfilment information |
| Module 16 | Returns, refunds and disputes |
| Module 17 | Commission calculation and commission records |
| Module 18 | Scout wallet and withdrawals |
| Module 20 | Notifications and communication |
| Module 21 | Trust, Safety, fraud prevention and moderation |
| Module 22 | Disputes, complaints and customer support |
| Module 23 | Analytics, dashboards and reporting |
| Module 24 | Platform administration and operational management |
| Module 26 | Security, privacy and access control |
| Module 27 | Non-functional requirements |
| Module 28 | Background jobs and automated processes |

### **5.11.2 Data and Record Ownership**

The Scout-facing interfaces in this module shall consume information from the appropriate authoritative platform records.

| Information | Authoritative Module |
| ----- | ----- |
| User identity and authentication | Module 4 |
| Scout profile | Module 5 |
| Scout account status and restrictions | Modules 3, 21 and 24 |
| Scouts List relationships | Module 11 |
| Product referral records | Module 12 |
| Referral attribution | Module 13 |
| Order and purchase outcomes | Modules 14 and 15 |
| Returns and refunds | Module 16 |
| Commission calculations and records | Module 17 |
| Wallet balances and withdrawals | Module 18 |
| Seller financial allocations and platform accounting | Module 19 |
| Notification records and delivery | Module 20 |

### **5.11.3 General Security and Privacy Requirements**

1. All Scout account information shall be accessible only to authenticated users with appropriate permissions.  
2. All sensitive account and financial operations shall be subject to server-side authorisation.  
3. Scout interfaces shall not expose private information belonging to other users.  
4. Financial figures shall be obtained from authoritative financial records.  
5. Historical records shall not be silently altered through profile or account-setting changes.  
6. Relevant account and financial actions shall be auditable.  
7. The system shall apply appropriate privacy controls to cached data, API responses and client-side state.

### **5.11.4 Items Requiring Technical Design**

The following implementation details remain subject to technical design and must not be treated as newly approved business rules:

1. Exact Scout Profile fields beyond the foundational fields specified in this module.  
2. Profile photograph file-size, dimension and format limits.  
3. Profile visibility defaults and any public Scout profile route.  
4. Exact dashboard widget arrangement and responsive layout.  
5. Activity event categories and presentation rules.  
6. Referral statistics definitions, aggregation methods and caching strategy.  
7. Commission history pagination and filtering implementation.  
8. Wallet summary refresh frequency.  
9. Notification grouping and presentation behaviour.  
10. Exact restriction-status labels and the user-facing presentation of restriction durations.

Technical design must preserve the approved Blueprint and PRD decisions. Any proposed change to an approved business rule shall follow the change-management process in Module 1\.

# **Resolutions for Module 5.11.4**

## **1\. Exact Scout Profile fields**

We would distinguish between foundational account information, profile information and optional personalisation fields.

### **A. Foundational fields**

These should be populated from the user's account and registration records:

* Scout's unique user ID (internal).  
* First and last name.  
* Email address (private).  
* Phone number (private).  
* Account creation date.  
* Account status.

### **B. Scout profile fields**

We’d adopt the following profile fields:

| Field | Requirement |
| ----- | ----- |
| Profile photograph | Optional |
| Display name | Required |
| Username | Required; unique |
| Short biography | Optional; maximum 250 characters |
| State | Optional |
| LGA | Optional |
| Preferred product categories | Optional |
| Profile creation date | System-generated |
| Last profile update | System-generated |

The username should be unique and subject to validation. A user should not be able to impersonate another person, use misleading platform-related names or use prohibited terms.

### **C. Privacy restrictions**

The following should never be displayed on a public Scout profile:

* Email address.  
* Phone number.  
* Residential address.  
* Exact location or coordinates.  
* Private Scouts List.  
* Private referral relationships.  
* Individual downstream Scout identities.  
* Individual transaction details.  
* Wallet balance and withdrawal information.  
* Verification documents.

**Decision:** Adopt these profile fields, with optional fields clearly distinguished from mandatory ones.

**Priority:** MVP.

## **2\. Profile photograph file-size, dimension and format limits**

We’d go with:

| Requirement | Recommended limit |
| ----- | ----- |
| Accepted formats | JPEG, PNG, WebP |
| Maximum file size | 5 MB |
| Minimum dimensions | 200 × 200 pixels |
| Recommended dimensions | 500 × 500 pixels |
| Maximum processed dimensions | 800 × 800 pixels |
| Display format | Square crop |
| Animated images | Not supported initially |

Additional requirements:

* Generate an optimised display image and thumbnail.  
* Preserve the original only where necessary.  
* Strip unnecessary metadata, especially GPS information.  
* Validate file contents rather than relying solely on file extensions.  
* Reject corrupted, unsupported or potentially malicious uploads.  
* Allow users to replace or remove their profile photographs.  
* Use a default avatar where no photograph exists.

**Decision:** Adopt these limits for MVP.

## **3\. Profile visibility defaults and public Scout profile route**

We’d go with a **private-by-default profile model**.

A Scout's profile should not automatically become a publicly searchable personal profile merely because the person registers.

### **Visibility model**

| Profile information | Default visibility |
| ----- | ----- |
| Display name | Visible where required for platform interactions |
| Username | Visible where required for platform interactions |
| Profile photograph | Visible where required for platform interactions |
| Biography | Private unless public profile is enabled |
| Preferred categories | Private |
| State and LGA | Private unless explicitly made public |
| Contact information | Always private |
| Scouts List | Always private |
| Referral ancestry | Always private |
| Wallet and commission information | Always private |

### **Public Scout profile route**

We’d defer a dedicated public Scout profile route beyond MVP.

The initial platform should provide the identity information necessary for legitimate referral interactions without turning every Scout into a publicly discoverable profile.

A public Scout profile may be introduced later if there is a clear product need, with:

* Explicit opt-in.  
* Granular visibility controls.  
* No exposure of private contact information or referral ancestry.  
* A way to disable public visibility.  
* Appropriate blocking and privacy enforcement.

**Decision:** Private by default; no dedicated public Scout profile route in MVP.

This protects users who want to participate in referral commerce without exposing their personal lives or networks publicly.

## **4\. Exact dashboard widget arrangement and responsive layout**

We’d go with a modular dashboard with six primary sections.

### **A. Dashboard header**

Display:

* Greeting.  
* Scout display name.  
* Profile photograph.  
* Account status where relevant.  
* Notifications shortcut.

### **B. Wallet summary**

Display:

* Pending commissions.  
* Available balance.  
* Withdrawn total.  
* Withdrawal action, subject to eligibility.

The wallet summary must use authoritative Module 18 records.

### **C. Referral performance summary**

Display:

* Total referrals sent.  
* Successfully delivered referrals.  
* Referral events opened.  
* Referral-generated purchases.  
* Referral-generated eligible sales value.

These should be aggregate metrics, not disclosures of private downstream relationships.

### **D. Commission summary**

Display:

* Pending commissions.  
* Available commissions.  
* Recent commission earnings.  
* Link to commission history.

### **E. Recent activity**

Display a chronological summary of relevant Scout activities, with links to the relevant records where authorised.

### **F. Quick actions**

Shortcuts:

* Find Products.  
* Refer a Product.  
* View Scouts List.  
* View Referral Activity.  
* View Wallet.  
* Manage Profile.

### **Responsive behaviour**

**Desktop:**

* Multi-column layout.  
* Wallet and performance summaries prominently displayed.  
* Recent activity and quick actions arranged below or alongside summary cards.

**Mobile:**

* Single-column layout.  
* Wallet and urgent account information near the top.  
* Quick actions easily accessible.  
* Recent activity displayed in a compact chronological list.  
* Avoid horizontal scrolling.

I do not recommend allowing users to customize dashboard widgets in MVP. This adds complexity without being essential to the initial product.

**Decision:** Adopt this modular layout, with mobile-first responsive implementation.

**Priority:** MVP.

## **5\. Activity event categories and presentation rules**

We’d group Scout Activity into the following categories:

| Category | Examples |
| ----- | ----- |
| Account | Account created, profile updated, security-related events |
| Scouts List | Invitation sent, invitation accepted, relationship removed |
| Product Referrals | Referral created, delivered, opened, expired |
| Purchases | Referral-generated purchase, direct purchase where relevant |
| Commissions | Commission earned, pending, released, adjusted |
| Wallet | Withdrawal requested, processing, successful, failed |
| Notifications | Important platform notices |
| Restrictions | Account or capability restriction imposed or lifted |

### **Presentation rules**

Each activity entry should contain:

* Event description.  
* Date and time.  
* Relevant status.  
* Related product or transaction reference, where appropriate.  
* Link to the relevant page, where authorised.

Activity should be:

* Chronological, newest first.  
* Grouped by date where practical.  
* Paginated or progressively loaded.  
* Filterable by category.  
* Clear about pending, successful, failed and reversed events.

### **Important distinction**

Scout Activity is a presentation layer, not an independent business ledger.

For example:

* A referral activity entry must derive from the referral record.  
* A commission entry must derive from the commission ledger.  
* A withdrawal entry must derive from the wallet and payout records.

An activity entry must not create or alter the underlying event it describes.

**Decision:** Adopt these categories and presentation rules.

**Priority:** MVP.

## **6\. Referral statistics definitions, aggregation methods and caching strategy**

We’d use the following centrally defined metrics.

| Metric | Definition |
| ----- | ----- |
| Referral events sent | Number of distinct product referral events created by the Scout |
| Successful referral deliveries | Number of referral events successfully delivered to their intended recipients |
| Referral events opened | Number of distinct referral events opened by recipients |
| Referral open rate | Distinct opened referral events ÷ successfully delivered referral events × 100 |
| Referral-generated purchases | Number of qualifying purchases attributed to the Scout's referral events |
| Referral conversion rate | Qualifying referral-generated purchases ÷ successfully delivered referral events × 100 |
| Referral-generated eligible sales value | Eligible merchandise revenue from purchases attributed to the Scout's referrals |
| Commission generated | Commission amounts attributed to the Scout, separated by financial status |

### **Important measurement rules**

1. A referral event is not the same as a notification or delivery attempt.  
2. Multiple notification attempts must not inflate the referral-event count.  
3. A referral opened multiple times should count as one opened referral event for the open-rate metric.  
4. A purchase should be counted according to the approved attribution record, not merely because a recipient previously viewed a referral.  
5. Direct marketplace purchases must not be included in referral-generated purchases.  
6. Cancelled and fully refunded purchases should not inflate completed referral-generated sales performance.  
7. Partially refunded purchases should reflect the adjusted eligible merchandise value.  
8. The same purchase must not be counted multiple times across referral statistics.

### **Aggregation periods**

We’d go with:

* Today.  
* Last 7 days.  
* Last 30 days.  
* This month.  
* Previous month.  
* Custom date range.

Use Africa/Lagos for user-facing date boundaries.

### **Caching**

Approach:

* Cache referral performance summaries for approximately five minutes.  
* Invalidate or refresh affected summaries following material referral, attribution, order or refund events.  
* Show the last-updated timestamp.  
* Ensure financial figures reconcile to authoritative financial records.

Use TanStack Query for frontend server-state fetching, caching, mutations and invalidation.

**Decision:** Adopt these definitions and aggregation rules. Keep the authoritative attribution and commission calculations in Modules 13 and 17\.

**Priority:** MVP.

## **7\. Commission history pagination and filtering**

We’d adopt a transaction-oriented commission history rather than a simple list of earnings totals.

Each commission entry should display:

* Commission reference.  
* Related product.  
* Related purchase/order reference, where disclosure is permitted.  
* Commission tier or referral position, where appropriate.  
* Commission amount.  
* Commission status.  
* Date earned.  
* Date released, if applicable.  
* Adjustment or reversal status, where applicable.

### **Filters**

Support:

* All commissions.  
* Pending.  
* Available.  
* Reversed or adjusted.  
* Date range.  
* Product.  
* Commission status.

### **Pagination**

We’d adopt:

* Cursor-based pagination.  
* 20 records per page initially.  
* Newest first.  
* Preserve filter and sorting context when navigating.  
* Progressive loading on mobile.

### **Privacy**

A Scout should not see:

* Private downstream Scout identities.  
* Other Scouts' individual earnings.  
* Other Scouts' wallet balances.  
* Private Buyer information beyond what is necessary and authorised.

### **Financial authority**

The commission history must read from Module 17's authoritative commission records and reconcile with Module 18's wallet records.

The interface must distinguish:

* Commission calculated.  
* Commission pending.  
* Commission released to available balance.  
* Commission adjusted or reversed.

**Decision:** Adopt cursor-based pagination with 20 records per page and the stated filters.

**Priority:** MVP.

## **8\. Wallet summary refresh frequency**

We would adopt a hybrid refresh strategy.

| Wallet information | Recommended refresh |
| ----- | ----- |
| Available balance | Refresh after wallet transaction and on page access |
| Pending balance | Refresh after commission events and on page access |
| Withdrawn total | Refresh after payout status changes |
| Withdrawal history | Refresh after withdrawal events |
| Last-updated time | Display prominently |

Additional requirements:

* Refresh wallet summaries when the user opens the Wallet page.  
* Refresh after a withdrawal request.  
* Refresh after successful or failed payout notifications.  
* Refresh when commissions transition from pending to available.  
* Provide a manual refresh action.  
* Use server-authoritative balances.

**Critical financial safeguard:** A cached wallet summary must never determine whether a withdrawal can be approved or executed. Withdrawal eligibility must be checked against authoritative wallet and ledger records at the time of the transaction.

**Decison:** Adopt event-triggered refresh with refresh-on-access and a manual refresh option.

**Priority:** MVP.

## **9\. Notification grouping and presentation behaviour**

I recommend using these notification groups:

1. Account and Security.  
2. Scouts List.  
3. Product Referrals.  
4. Purchases and Orders.  
5. Commissions.  
6. Wallet and Withdrawals.  
7. Platform Announcements.  
8. Restrictions and Verification.

### **Presentation rules**

* Display unread notification count.  
* Support read/unread status.  
* Provide a chronological notification history.  
* Allow grouping of repetitive non-critical notifications.  
* Preserve separate records for distinct financial events.  
* Link notifications to the relevant resource where appropriate.  
* Use prominent presentation for urgent security, financial and account-restriction notifications.  
* Respect role and permission restrictions.  
* Do not expose private information through notification previews.

### **Notification preferences**

Users may control optional notification categories and supported delivery channels.

However, users must not be able to disable essential security, financial or legally required communications.

Module 20 remains authoritative for notification generation, delivery, preferences and channel behaviour.

**Decision:** Adopt the groups and presentation rules, while keeping notification delivery logic centralised in Module 20\.

**Priority:** MVP.

## **10\. Restriction-status labels and user-facing presentation**

Use clear labels that communicate what has happened without unnecessarily exposing internal investigation information.

### **Recommended status labels**

| Internal restriction state | User-facing label |
| ----- | ----- |
| No restriction | Active |
| Account-wide suspension | Account suspended |
| Account limitation | Account limited |
| Scout capability restriction | Scout features restricted |
| Referral restriction | Referrals restricted |
| Wallet withdrawal restriction | Withdrawals restricted |
| Temporary restriction | Temporarily restricted |
| Permanent restriction | Permanently restricted |
| Restriction under review | Under review |
| Restriction lifted | Restriction lifted |

The internal system should maintain more detailed reason codes than the user-facing labels.

### **Restriction information shown to the Scout**

Where appropriate, display:

* Restriction type.  
* Affected functionality.  
* Effective date.  
* Expected end date, if known.  
* Whether the restriction is temporary or indefinite.  
* Whether an appeal is available.  
* Relevant appeal instructions.  
* Whether existing commissions or wallet balances are affected.

### **Restriction duration rules**

Distinguish:

**Fixed-duration restrictions:** Display the expected end date and time.

**Indefinite restrictions:** Display that the restriction remains in effect pending review or further decision. Do not invent an end date.

**Permanent restrictions:** Clearly state that the restriction is permanent and provide any applicable appeal information.

**Under-review restrictions:** Explain that the restriction is under review without disclosing confidential investigative details.

The interface should not automatically restore a restricted capability merely because a displayed date has passed. Restoration must follow the authoritative restriction record and applicable administrative decision.

**Recommendation:** Adopt these labels and presentation rules, with internal reason codes and authoritative status records.

**Priority:** MVP.

---

# **5.12 Module Completion and Review**

Module 5 defines the functional requirements for:

* Automatic Scout Account provisioning.  
* Scout Profile creation and management.  
* Scout Dashboard.  
* Scout Account Settings.  
* Scout Activity.  
* Scout Wallet Overview.  
* Scout Referral Statistics.  
* Scout Commission History.  
* Scout Notifications.  
* Scout Account Restrictions.

The module does not replace the dedicated requirements for referral management, attribution, commission calculation, wallet processing, notifications, financial accounting or Trust and Safety.

We would resolve Module 5.11.4 by keeping the Scout experience simple, privacy-conscious and consistent with the authoritative records maintained by the other modules.

The key principle is that a Scout Profile, Scout Dashboard and Scout Activity feed should present information about a Scout without becoming independent sources of business, referral or financial records.

---

# **Consolidated decision**

| No. | Decision | Resolution | Priority |
| ----- | ----- | ----- | ----- |
| 1 | Scout Profile fields | Foundational identity plus optional profile and personalisation fields | MVP |
| 2 | Profile photograph | JPEG/PNG/WebP, 5 MB, minimum 200 × 200 px | MVP |
| 3 | Profile visibility | Private by default; no dedicated public Scout profile route initially | MVP |
| 4 | Dashboard layout | Modular, responsive, mobile-first dashboard | MVP |
| 5 | Activity categories | Account, Scouts List, referrals, purchases, commissions, wallet, notifications and restrictions | MVP |
| 6 | Referral statistics | Centrally defined event-based metrics, five-minute caching | MVP |
| 7 | Commission history | Cursor pagination, 20 records per page, status and date filters | MVP |
| 8 | Wallet refresh | Event-triggered, refresh-on-access and manual refresh | MVP |
| 9 | Notifications | Eight groups, with essential notifications protected | MVP |
| 10 | Restriction presentation | Clear user-facing labels, duration and appeal information where appropriate | MVP |

## **Three important cross-module safeguards**

Explicitly preserving these relationships:

1. **Profile and privacy:** Module 5 must not expose information protected by Modules 3, 4, 11, 12 and 26\. A Scout's participation in referral commerce must not automatically make their personal information publicly discoverable.

2. **Financial information:** Modules 17 and 18 remain authoritative for commissions and wallet balances. Module 5 only presents those records.

3. **Notifications and activity:** Module 20 remains authoritative for notification processing, while Module 5 presents relevant notifications and activity records without creating duplicate business events.

## **Overall Decision**

We would adopt all ten decisions.

One point deserves particular attention: **NairaScout should not require a Scout to maintain a publicly discoverable personal profile to participate in referral commerce.** A person should be able to refer products, build legitimate referral relationships and earn commissions without making their contact details, personal history or referral network publicly accessible.

