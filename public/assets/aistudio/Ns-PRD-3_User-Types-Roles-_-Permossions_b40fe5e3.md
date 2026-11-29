# **NAIRASCOUT**

# **MODULE 3 — USER TYPES, ROLES AND PERMISSIONS**

**Document:** NairaScout Product Requirements Document  
**Module:** 3 of 31  
**Title:** User Types, Roles and Permissions  
**Status:** Submitted for Review and Approval  
**Authority:** Approved NairaScout Blueprint, Parts A–S  
**Related Modules:**

* Module 1 — PRD Overview and Document Governance  
* Module 2 — Product Overview and Functional Scope  
* Module 4 — Registration, Authentication and Account Management  
* Module 5 — Scout Profiles and Scout Account Management  
* Module 6 — Seller Activation, Verification and Subscription Management

---

## **3.1 User Classification**

### **3.1.1 General Principle**

NairaScout must distinguish between:

1. A user's identity.  
2. The user's participation roles.  
3. The user's permissions.  
4. The user's account status.  
5. The status of any Seller capabilities.  
6. The user's verification status.  
7. The user's subscription status, where applicable.

These concepts must not be treated as interchangeable.

A user has one primary platform account identity but may participate in several commercial capacities.

For example, the same person may be a Scout, Buyer and Seller without needing separate accounts for each activity.

### **3.1.2 Primary User Categories**

The platform recognises the following primary user categories.

| User category | Description |
| ----- | ----- |
| General Account Holder | A registered NairaScout user with an account and default Scout Account |
| Scout | A user who participates in product discovery and referral activities |
| Buyer | A user who purchases products through NairaScout |
| Seller | A user who activates Seller capabilities to publish and sell products |
| Seller Team Member | An authorised person granted access to a Seller's business operations |
| Platform Administrator | An authorised person responsible for platform-wide administration |
| Operational Personnel | Authorised personnel responsible for specific operational functions |
| System Service Account | A non-human identity used by authorised system processes and integrations |

### **3.1.3 One Identity, Multiple Roles**

The platform must support multiple roles under one user identity.

Examples:

* A Scout may purchase a product and become a Buyer in that transaction.  
* A Buyer may refer a product and become a Scout in that activity.  
* A Seller may purchase another Seller's product.  
* A Seller may also refer products from other Sellers.  
* A Seller may appoint authorised team members to assist with business operations.

The system must not create duplicate user identities merely because a user participates in more than one role.

### **3.1.4 Default Scout Account**

Every registered user starts with a free Scout Account.

Seller functionality is optional and must be activated separately.

A user does not need to:

* Subscribe to a paid Seller plan.  
* Publish a product.  
* Own a business.  
* Have a public audience.

to participate in ordinary Scout activities.

### **3.1.5 Role Versus Status**

A role describes what a user is permitted to do.

A status describes the current state of the account, capability or commercial relationship.

For example:

* A user may have the Seller role but have a pending verification status.  
* A Seller may have verified credentials but an inactive subscription.  
* A Scout may have an active account but temporarily restricted referral privileges.  
* A user may have Buyer capabilities while Seller capabilities are suspended.

The system must evaluate both role and applicable status before granting access to a protected action.

### **3.1.6 Role Assignment Principles**

Role assignment must follow these principles:

1. General account registration creates the user's default Scout Account.  
2. Buyer functionality is available to eligible registered users.  
3. Seller capabilities require Seller activation.  
4. Seller publication requires successful Seller verification.  
5. Seller team-member access requires an authorised invitation or assignment.  
6. Administrative and operational roles require explicit authorisation.  
7. Users must not grant themselves privileged roles.  
8. Role changes must be recorded in an auditable history.

---

## **3.2 Scout Capabilities**

### **3.2.1 Scout Definition**

A Scout is a registered user who participates in NairaScout's product referral network.

The Scout's principal purpose is to connect products with potential Buyers through personal and interconnected referral relationships.

### **3.2.2 Standard Scout Capabilities**

An eligible Scout must be able to:

1. Access the marketplace.  
2. Discover published products.  
3. View permitted Seller and product information.  
4. Purchase eligible products.  
5. Manage their Scout profile.  
6. Build and manage a Scouts List.  
7. Invite other users to join their Scouts List.  
8. Accept or reject Scouts List invitations.  
9. Remove contacts.  
10. Mute or block permitted users.  
11. Refer eligible products.  
12. Select permitted referral recipients.  
13. View referral history.  
14. View received referrals.  
15. Monitor referral statuses.  
16. Receive referral-related notifications.  
17. View relevant referral activity.  
18. View eligible commission records.  
19. Access their Scout wallet.  
20. Request eligible withdrawals.  
21. View wallet transactions and withdrawal history.  
22. Submit complaints or disputes through approved workflows.

### **3.2.3 Scout Referral Permissions**

A Scout may create product referrals subject to the applicable platform rules.

The system must enforce:

* Product eligibility.  
* Listing publication status.  
* Referral validity.  
* Recipient restrictions.  
* Scouts List relationship requirements for applicable in-app referrals.  
* External referral-link rules.  
* Maximum recipients per referral operation.  
* Blocking restrictions.  
* Referral ancestry recording.  
* Referral-event creation.

The approved initial maximum recipients per referral operation is 20\.

### **3.2.4 Scout Commission Eligibility**

A Scout is not entitled to a commission merely because the Scout:

* Has an account.  
* Has a Scouts List.  
* Receives a referral.  
* Opens a referral.  
* Shares a product link.  
* Views a product.  
* Participates in a referral network.

Commission eligibility requires a qualifying purchase and satisfaction of the approved attribution and commission rules.

### **3.2.5 Scout Wallet Permissions**

An eligible Scout may:

* View pending commissions.  
* View available commissions.  
* View withdrawn commissions.  
* View wallet transaction history.  
* Submit a withdrawal request where eligible.  
* View withdrawal status.  
* Review applicable commission adjustments.

A Scout must not be permitted to:

* Manually edit wallet balances.  
* Credit their own wallet.  
* Alter commission calculations.  
* Approve their own withdrawals.  
* Modify financial ledger records.

### **3.2.6 Scout Restrictions**

Scout capabilities may be restricted where necessary because of:

* Account suspension.  
* Trust and Safety intervention.  
* Referral abuse.  
* Fraud investigation.  
* Financial irregularities.  
* Applicable legal or compliance requirements.

Restrictions must be proportionate and must not automatically affect unrelated permissions unless justified.

---

## **3.3 Seller Capabilities**

### **3.3.1 Seller Definition**

A Seller is a registered user who activates Seller capabilities to publish and sell products through NairaScout.

Seller functionality is optional and is separate from the user's default Scout Account.

### **3.3.2 Seller Activation**

A user must complete the applicable Seller activation process before accessing protected Seller-management functions.

Activation must establish the relevant Seller profile and business information required by the platform.

Seller activation does not automatically mean that the Seller has been verified or is authorised to publish products.

### **3.3.3 Seller Capabilities**

An eligible Seller must be able to:

1. Access the Seller dashboard.  
2. Manage Seller profile and business information.  
3. View subscription information.  
4. Manage permitted subscription actions.  
5. Create product listings.  
6. Edit product listings.  
7. Publish eligible product listings.  
8. Monitor listing status.  
9. Monitor listing publication allowances.  
10. Manage product availability and stock information.  
11. View product performance.  
12. Receive and manage orders.  
13. Update fulfilment statuses.  
14. Provide delivery evidence.  
15. Respond to eligible return requests.  
16. Respond to relevant complaints.  
17. View Seller financial records.  
18. View Seller payout information.  
19. Access permitted business reports.  
20. Invite or manage team members where the subscription permits.

### **3.3.4 Seller Publication Permissions**

A Seller must satisfy all applicable conditions before publishing a product.

These include:

* Seller activation.  
* Successful Seller verification.  
* An eligible Seller status.  
* A subscription or plan entitlement permitting the publication.  
* Compliance with listing limits.  
* Compliance with product and listing policies.  
* Completion of required product information.

The platform must not allow an unverified Seller to publish their first product listing.

### **3.3.5 Seller Subscription Permissions**

A Seller may manage their subscription according to the approved plan rules.

The system must enforce:

* Plan-specific entitlements.  
* Listing limits.  
* Publication allowances.  
* Category limits.  
* Media limits.  
* Team-member limits.  
* Renewal rules.  
* Upgrade rules.  
* Downgrade rules.  
* The seven-day renewal grace period.

A Seller's subscription status must be evaluated independently of their Scout Account status.

### **3.3.6 Seller Order Permissions**

A Seller may access and manage orders associated with their own business.

The Seller must not be able to:

* View another Seller's private orders.  
* Modify another Seller's fulfilment records.  
* Access another Seller's financial records.  
* Alter Buyer payment confirmations.  
* Independently declare a payment successful.  
* Modify Scout commission records.

Seller access must be limited to the relevant Seller business and its authorised team members.

### **3.3.7 Seller Financial Permissions**

An eligible Seller may view:

* Eligible merchandise revenue.  
* Seller allocations.  
* Applicable refunds and adjustments.  
* Payout status.  
* Relevant transaction history.  
* Financial reports.

A Seller must not be able to modify the platform's authoritative financial ledger or independently alter their payable balance.

### **3.3.8 Seller Team-Member Permissions**

Where permitted by the Seller's subscription, a Seller may invite team members and assign approved business permissions.

The Seller must not be able to assign platform-wide administrative privileges through Seller team management.

The Sprawl plan includes a maximum of five team-member seats.

Team-member permissions must remain within the Seller's authorised business scope.

---

## **3.4 Buyer Capabilities**

### **3.4.1 Buyer Definition**

A Buyer is a user who purchases products through NairaScout.

Buyer functionality is available to eligible registered users and is not dependent on activating Seller capabilities.

### **3.4.2 Buyer Capabilities**

An eligible Buyer must be able to:

1. Browse published products.  
2. Search for products.  
3. View product information.  
4. View permitted Seller information.  
5. Initiate direct purchases.  
6. Initiate purchases through valid product referrals.  
7. Review checkout summaries.  
8. Submit payment instructions.  
9. View payment status.  
10. Access order history.  
11. Track order progress.  
12. Receive order notifications.  
13. Confirm delivery where applicable.  
14. Submit eligible return requests.  
15. Submit complaints.  
16. Raise disputes.  
17. View refund status.  
18. Access permitted order-related communication.

### **3.4.3 Direct and Referral Purchases**

The platform must distinguish between:

* A direct marketplace purchase.  
* A purchase initiated through a specific valid product referral.

The Buyer must not be required to understand the technical attribution process.

However, the platform must retain the purchase-origin information necessary to apply the approved commercial rules.

### **3.4.4 Buyer Order Permissions**

A Buyer may view and manage their own orders.

A Buyer must not be able to:

* View another Buyer's private orders.  
* Change another Buyer's order.  
* Modify Seller fulfilment records.  
* Mark an order as paid without verified payment.  
* Alter commission or financial records.

### **3.4.5 Buyer Return and Dispute Permissions**

A Buyer may initiate return, complaint and dispute processes subject to applicable conditions and deadlines.

The system must enforce:

* Applicable return windows.  
* Eligible return reasons.  
* Evidence requirements where appropriate.  
* Relevant Seller response periods.  
* Dispute escalation rules.  
* Applicable refund conditions.

---

## **3.5 Administrative Roles**

### **3.5.1 General Principle**

Administrative roles provide authorised personnel with access to platform-wide or specialised management capabilities.

Administrative permissions must be granted according to operational responsibility and the principle of least privilege.

An administrative role must not automatically provide unrestricted access to all platform data or functions.

### **3.5.2 Super Administrator**

The Super Administrator is the highest platform-level administrative role.

Subject to organisational authorisation, this role may:

* Manage administrative users and roles.  
* Configure platform-wide settings.  
* Manage critical operational configurations.  
* Authorise designated high-risk administrative actions.  
* Review platform-wide operational information.  
* Access authorised audit records.  
* Manage emergency platform restrictions.  
* Oversee administrative access.

The Super Administrator role must be tightly controlled.

It must not be used as an ordinary daily operating account.

Sensitive financial and security actions must retain appropriate approval and audit requirements even when initiated by a Super Administrator.

### **3.5.3 Platform Administrator**

The Platform Administrator manages ordinary platform-wide administration.

Permitted activities may include:

* User account administration.  
* Seller account administration.  
* General platform configuration within assigned permissions.  
* Listing oversight.  
* Operational monitoring.  
* Administrative reporting.  
* Escalation of sensitive issues.

A Platform Administrator must not automatically receive unrestricted financial, security or privacy-sensitive permissions.

### **3.5.4 User Management Administrator**

Responsible for authorised user-account administration.

Permissions may include:

* Viewing permitted user records.  
* Reviewing account status.  
* Managing permitted account restrictions.  
* Reviewing user reports.  
* Escalating verification or security matters.

This role must not automatically grant access to private financial information.

### **3.5.5 Seller Verification Administrator**

Responsible for reviewing Seller verification submissions.

Permissions may include:

* Viewing submitted verification information.  
* Reviewing verification evidence.  
* Requesting additional information.  
* Approving verification.  
* Rejecting verification with an appropriate reason.  
* Recording verification decisions.  
* Reviewing verification history.

A verification administrator must not be permitted to approve their own Seller verification submission where the administrator also has a Seller account.

### **3.5.6 Listing and Content Moderator**

Responsible for reviewing listings and relevant platform content.

Permissions may include:

* Viewing flagged listings.  
* Reviewing listing information.  
* Approving or rejecting moderation actions.  
* Suspending or removing non-compliant listings.  
* Recording moderation reasons.  
* Escalating serious violations.

Moderation access must not automatically grant access to unrelated financial records.

### **3.5.7 Trust and Safety Administrator**

Responsible for investigating abuse, fraud indicators and violations of platform policies.

Permissions may include:

* Reviewing relevant reports.  
* Investigating suspicious activity.  
* Reviewing authorised referral and transaction evidence.  
* Applying permitted restrictions.  
* Escalating high-risk cases.  
* Recording investigation findings.  
* Recommending or initiating authorised enforcement actions.

Access to sensitive information must be limited to what is necessary for the investigation.

### **3.5.8 Financial Administrator**

Responsible for authorised financial operations and reconciliation.

Permissions may include:

* Viewing financial transaction records.  
* Reviewing payment-provider responses.  
* Monitoring Seller payouts.  
* Monitoring Scout withdrawals.  
* Reviewing commission calculations.  
* Reconciling financial records.  
* Investigating financial discrepancies.  
* Initiating authorised financial adjustments.  
* Preparing financial reports.

A Financial Administrator must not automatically have authority to approve and execute every financial action.

High-risk adjustments and payouts must follow appropriate approval controls.

### **3.5.9 Audit Administrator**

Responsible for reviewing platform records and administrative activity.

Permissions may include:

* Reviewing audit logs.  
* Reviewing authorised financial histories.  
* Examining administrative actions.  
* Reviewing access and permission changes.  
* Producing audit reports.

Audit access should ordinarily be read-only.

Audit personnel must not modify the records they are responsible for independently reviewing.

---

## **3.6 Operational Roles**

### **3.6.1 General Principle**

Operational roles support day-to-day platform operations.

They are distinct from general administrative authority and must be scoped to specific functions.

### **3.6.2 Customer Support Officer**

Responsible for handling routine user enquiries and support requests.

Permitted activities may include:

* Viewing relevant user information.  
* Viewing support cases.  
* Reviewing permitted order information.  
* Recording complaints.  
* Communicating through approved support channels.  
* Escalating financial, security and Trust and Safety matters.  
* Updating support-case status.

A Support Officer must not independently alter financial ledger records, approve their own refund exceptions or access unrelated private information.

### **3.6.3 Dispute Resolution Officer**

Responsible for handling assigned disputes and appeals.

Permitted activities may include:

* Reviewing dispute records.  
* Reviewing relevant order and referral evidence.  
* Requesting additional information.  
* Recording findings.  
* Recommending or approving permitted resolutions.  
* Escalating complex cases.  
* Recording appeal decisions.

Where practical, a person responsible for an initial decision should not be the sole reviewer of an appeal against that decision.

### **3.6.4 Payment and Reconciliation Officer**

Responsible for monitoring payment events and reconciliation exceptions.

Permitted activities may include:

* Reviewing payment records.  
* Comparing internal records with provider records.  
* Investigating failed or delayed transfers.  
* Recording reconciliation outcomes.  
* Escalating unresolved discrepancies.

This role must not be able to fabricate payment success or independently modify provider-confirmed financial outcomes.

### **3.6.5 Operations Officer**

Responsible for routine platform operations.

Permitted activities may include:

* Monitoring operational queues.  
* Reviewing system-generated alerts.  
* Coordinating operational workflows.  
* Monitoring order and fulfilment exceptions.  
* Escalating incidents.  
* Preparing operational reports.

Access must be limited to assigned operational functions.

### **3.6.6 Reporting and Analytics Officer**

Responsible for preparing authorised operational and management reports.

Permissions may include:

* Viewing approved analytics.  
* Generating reports.  
* Exporting permitted datasets.  
* Monitoring performance metrics.  
* Preparing aggregate business reports.

This role must not automatically provide access to private personal data, complete referral contact lists or unrestricted financial account details.

### **3.6.7 System Service Accounts**

System service accounts are non-human identities used by authorised application services, scheduled jobs and integrations.

They may perform defined operations such as:

* Sending notifications.  
* Processing background jobs.  
* Updating scheduled statuses.  
* Processing payment-provider webhooks.  
* Running reconciliation tasks.  
* Generating authorised financial calculations.  
* Performing permitted data maintenance.

Each service account must:

1. Have a defined purpose.  
2. Have only the permissions required for that purpose.  
3. Use secure authentication credentials.  
4. Have an identifiable owner or responsible technical function.  
5. Be auditable.  
6. Be revocable.  
7. Avoid interactive human login unless explicitly justified.

System service accounts must not inherit unrestricted Super Administrator permissions merely for implementation convenience.

---

## **3.7 Role-Based Permissions**

### **3.7.1 Permission Model**

NairaScout must implement role-based access control supported by resource ownership, account status and contextual business rules.

The permission system must consider:

* User identity.  
* Assigned roles.  
* Assigned permissions.  
* Account status.  
* Seller status.  
* Verification status.  
* Subscription status.  
* Resource ownership.  
* Resource relationships.  
* Transaction state.  
* Applicable restrictions.  
* Administrative authorisation.

A role alone must not be sufficient to authorise every action.

### **3.7.2 Permission Categories**

Permissions must be organised into functional categories.

| Permission category | Description |
| ----- | ----- |
| Account | Registration, profile and account management |
| Scout | Scouts List and referral participation |
| Buyer | Checkout, orders and Buyer actions |
| Seller | Seller profile, listings and business management |
| Subscription | Seller plan and subscription management |
| Order | Order viewing and fulfilment management |
| Financial | Wallets, commissions, payouts and reconciliation |
| Verification | User and Seller verification |
| Moderation | Listing and content moderation |
| Trust and Safety | Investigations and enforcement |
| Support | Support cases and complaints |
| Disputes | Dispute and appeal management |
| Analytics | Dashboard and reporting access |
| Administration | Platform configuration and administration |
| Audit | Read-only review of authorised historical records |
| System | Background processing and integration operations |

### **3.7.3 Permission Actions**

The system should distinguish the following actions where applicable:

* Create.  
* View.  
* View sensitive information.  
* Update.  
* Delete or archive.  
* Publish.  
* Suspend.  
* Restore.  
* Approve.  
* Reject.  
* Assign.  
* Export.  
* Initiate.  
* Execute.  
* Reverse or adjust.  
* Configure.

Sensitive operations must not be treated as ordinary update permissions.

### **3.7.4 High-Level Role and Permission Matrix**

The following matrix establishes the intended high-level access boundaries.

Detailed permissions must be implemented at the resource and action level.

| Capability | General User | Scout | Buyer | Seller | Seller Team Member | Platform Admin | Specialised Operations |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| Manage own account | Yes | Yes | Yes | Yes | Yes | Own account | Own account |
| Browse marketplace | Yes | Yes | Yes | Yes | Yes | Yes | As authorised |
| Purchase products | Yes | Yes | Yes | Yes | Yes | If acting as Buyer | If acting as Buyer |
| Manage Scouts List | Yes | Yes | Yes | Yes | If eligible | No automatic access | No automatic access |
| Create product referrals | Yes | Yes | Yes | Yes | If eligible | No automatic access | No automatic access |
| Manage own Scout wallet | If eligible | Yes | If eligible | If eligible | If eligible | No | Financial access only where authorised |
| Activate Seller capabilities | Yes | Yes | Yes | Already activated | No | No automatic self-assignment | No |
| Manage own Seller listings | No | No | No | Yes | If authorised | Oversight only | Moderation access where authorised |
| Manage Seller subscription | No | No | No | Yes | If authorised | Oversight only | No automatic access |
| View own Seller orders | No | No | No | Yes | If authorised | Oversight only | Assigned operational access |
| Manage own Seller fulfilment | No | No | No | Yes | If authorised | No automatic access | Assigned operational access |
| Manage own Buyer orders | If Buyer | If Buyer | Yes | If Buyer | If Buyer | No automatic access | No automatic access |
| Manage own returns | If Buyer | If Buyer | Yes | If Seller | If authorised | Oversight only | Assigned dispute/support access |
| Review Seller verification | No | No | No | No | No | If assigned | Verification role |
| Moderate listings | No | No | No | No | No | If assigned | Moderation role |
| Investigate fraud | No | No | No | No | No | If assigned | Trust and Safety role |
| Manage platform finances | No | No | No | No | No | If separately authorised | Financial role |
| Manage support cases | No | No | No | No | No | If assigned | Support role |
| Resolve disputes | No | No | No | No | No | If assigned | Dispute Resolution role |
| View platform analytics | No | No | No | Own permitted reports | Assigned reports | If authorised | Analytics role |
| Configure platform settings | No | No | No | No | No | If authorised | Only assigned settings |
| Review audit records | Own permitted history | Own permitted history | Own permitted history | Own permitted history | Assigned history | If authorised | Audit role |

**Important:** The matrix describes role boundaries, not unconditional access. For example, a Scout's ability to refer a product remains subject to product eligibility, account restrictions, referral rules and other applicable conditions.

### **3.7.5 Resource Ownership**

The platform must enforce resource ownership.

Examples:

* A Scout can view their own Scouts List, not another user's private contact list.  
* A Buyer can view their own orders, not another Buyer's orders.  
* A Seller can manage their own listings, not another Seller's listings.  
* A Seller team member can access only the business resources assigned to them.  
* A user can view their own wallet, not another user's wallet.  
* An administrator can access additional resources only where their assigned permissions authorise it.

### **3.7.6 Permission Inheritance**

Permission inheritance must be explicit.

A user who is both a Scout and Seller receives the combined applicable capabilities of those roles, subject to account status and restrictions.

However:

* Seller privileges must not automatically grant administrative privileges.  
* Buyer privileges must not grant Seller privileges.  
* Seller team-member privileges must not grant ownership of the Seller account.  
* Administrative privileges must not automatically grant unrestricted financial or privacy-sensitive access.  
* System service permissions must not automatically grant human administrative access.

### **3.7.7 Separation of Duties**

The platform must support separation of duties for sensitive operations.

Examples include:

* A user must not approve their own Seller verification.  
* A user must not approve their own financial adjustment.  
* A user must not approve their own payout exception.  
* Financial reconciliation should be distinguishable from financial execution.  
* Audit access should ordinarily be read-only.  
* Appeals should receive appropriate independent review where practical.

The system should support configurable approval requirements for high-risk administrative actions.

### **3.7.8 Permission Changes**

Permission changes must be:

* Authorised.  
* Recorded.  
* Timestamped.  
* Associated with the person or process making the change.  
* Traceable to the affected user or role.  
* Reversible where appropriate.

The system must not silently grant or remove sensitive permissions.

---

## **3.8 Account Statuses**

### **3.8.1 General Principle**

Account status describes the overall operational condition of a user's NairaScout account.

It is separate from the user's roles, Seller status, verification status and subscription status.

### **3.8.2 Proposed Account Statuses**

The following status set is proposed for implementation.

| Status | Description |
| ----- | ----- |
| PENDING\_ACTIVATION | Account registration has started but required activation steps remain incomplete |
| ACTIVE | Account is operational and may use permitted functionality |
| RESTRICTED | Selected account capabilities have been limited |
| SUSPENDED | Account access or substantial functionality has been temporarily disabled |
| CLOSURE\_PENDING | Account closure has been requested and is undergoing applicable processing |
| CLOSED | Account has been closed and ordinary access is disabled |

### **3.8.3 PENDING\_ACTIVATION**

This status applies where the registration process has not satisfied all required activation conditions.

The platform may permit limited registration-related actions.

Protected commercial activities must remain unavailable until activation requirements are met.

### **3.8.4 ACTIVE**

An active account may use its permitted platform capabilities, subject to applicable role, verification, subscription and transaction rules.

ACTIVE does not mean that every possible capability is available.

For example, an active user may not yet be verified as a Seller.

### **3.8.5 RESTRICTED**

A restricted account remains recognised by the platform but has selected capabilities disabled or limited.

Examples include:

* Referral restrictions.  
* Withdrawal restrictions.  
* Listing restrictions.  
* Messaging restrictions.  
* Restrictions pending investigation.

The system must record the affected capabilities and the reason for restriction.

### **3.8.6 SUSPENDED**

A suspended account has access or substantial functionality temporarily disabled.

Suspension may result from:

* Serious policy violations.  
* Security incidents.  
* Fraud investigations.  
* Legal or compliance requirements.  
* Other authorised enforcement decisions.

The platform must record the suspension reason, scope, authorising party, commencement time and applicable review or expiry conditions.

### **3.8.7 CLOSURE\_PENDING**

This status indicates that a closure request has been received but relevant processing remains incomplete.

During this period, the platform must apply the appropriate restrictions while preserving necessary financial, legal, security and audit records.

### **3.8.8 CLOSED**

A closed account must not be able to perform ordinary authenticated platform activities.

Closure must not automatically erase records that must be retained for legitimate financial, legal, security, dispute-resolution or audit purposes.

### **3.8.9 Account Status Transitions**

Permitted transitions must be controlled.

Examples:

* PENDING\_ACTIVATION → ACTIVE  
* ACTIVE → RESTRICTED  
* ACTIVE → SUSPENDED  
* ACTIVE → CLOSURE\_PENDING  
* RESTRICTED → ACTIVE  
* RESTRICTED → SUSPENDED  
* SUSPENDED → ACTIVE, where reinstatement is authorised  
* SUSPENDED → RESTRICTED, where partial reinstatement is authorised  
* CLOSURE\_PENDING → CLOSED  
* CLOSURE\_PENDING → ACTIVE, where a closure request is withdrawn and reinstatement is permitted

A closed account must not be silently reactivated. Any permitted restoration must follow a defined recovery or re-registration process.

---

## **3.9 Seller Statuses**

### **3.9.1 General Principle**

Seller status describes the operational state of the Seller capability associated with a user account.

It must be separate from the general account status.

A user may have an ACTIVE account while their Seller capability is inactive or suspended.

### **3.9.2 Proposed Seller Statuses**

| Status | Description |
| ----- | ----- |
| NOT\_ACTIVATED | User has not activated Seller capabilities |
| ACTIVATION\_PENDING | Seller activation has started but required steps remain incomplete |
| PENDING\_VERIFICATION | Seller activation is complete and verification is awaiting a decision |
| VERIFIED | Seller has satisfied the applicable verification requirements |
| ACTIVE | Seller capabilities are operational, subject to subscription and other applicable rules |
| RESTRICTED | Selected Seller capabilities are limited |
| SUSPENDED | Seller capabilities are temporarily disabled |
| CLOSED | Seller capabilities have been closed |

### **3.9.3 NOT\_ACTIVATED**

The user has not activated Seller capabilities.

The user may continue using permitted Scout and Buyer functionality.

### **3.9.4 ACTIVATION\_PENDING**

The user has initiated Seller activation but has not completed the necessary activation steps.

The platform may allow completion of the Seller setup process.

Product publication must remain unavailable.

### **3.9.5 PENDING\_VERIFICATION**

The Seller has submitted the required verification information and is awaiting review.

The Seller must not publish their first product while verification remains pending.

### **3.9.6 VERIFIED**

The Seller has satisfied the applicable verification requirements.

Verification does not automatically mean that all Seller functions are operational.

Subscription, account status and other eligibility conditions must also be evaluated.

### **3.9.7 ACTIVE**

Seller capabilities are operational, subject to the applicable plan, subscription and platform rules.

### **3.9.8 RESTRICTED**

Selected Seller capabilities have been limited.

Examples include:

* New listing publication disabled.  
* Existing listing management restricted.  
* Withdrawal access restricted.  
* Order-related permissions limited.

The system must record the restriction scope and reason.

### **3.9.9 SUSPENDED**

Seller capabilities are temporarily disabled.

The user's unrelated Scout or Buyer functionality should not automatically be suspended unless a separate account-level restriction is justified.

### **3.9.10 CLOSED**

Seller capabilities have been closed.

Historical listings, orders, referrals and financial records must remain available for legitimate operational, legal and audit purposes.

### **3.9.11 Seller Status and Verification Status**

Seller status and verification status must remain separate.

For example:

* PENDING\_VERIFICATION Seller status may correspond to SUBMITTED or UNDER\_REVIEW verification status.  
* VERIFIED verification status may be followed by ACTIVE Seller status.  
* A previously verified Seller may later become RESTRICTED or SUSPENDED without erasing the historical verification result.

---

## **3.10 Verification Statuses**

### **3.10.1 General Principle**

Verification status describes the state of a particular verification process.

It must not be confused with account status or Seller status.

The platform must be able to maintain verification history and identify the type of verification being performed.

### **3.10.2 Verification Categories**

The platform may support distinct verification processes, including:

* Seller identity verification.  
* Seller business verification.  
* Additional verification required for specific commercial or compliance purposes.  
* Other verification processes introduced through approved requirements.

The specific information and evidence required for each verification category will be defined in the relevant modules.

### **3.10.3 Proposed Verification Statuses**

| Status | Description |
| ----- | ----- |
| NOT\_STARTED | Verification has not been initiated |
| SUBMITTED | Required information or evidence has been submitted |
| UNDER\_REVIEW | Verification is being reviewed |
| ACTION\_REQUIRED | Additional information or correction is required |
| VERIFIED | Verification has been successfully completed |
| REJECTED | Verification has been rejected |
| EXPIRED | A previously valid verification has expired |
| REVOKED | A previous verification decision has been withdrawn |

### **3.10.4 NOT\_STARTED**

No verification submission has been made.

### **3.10.5 SUBMITTED**

The required information or evidence has been submitted and is awaiting review or processing.

### **3.10.6 UNDER\_REVIEW**

An authorised verification process is examining the submission.

### **3.10.7 ACTION\_REQUIRED**

The submission requires additional information, correction or clarification.

The platform must communicate the required action to the affected user.

### **3.10.8 VERIFIED**

The relevant verification process has been completed successfully.

The platform must record:

* Verification type.  
* Verification decision.  
* Decision date.  
* Reviewing authority or provider.  
* Relevant evidence references.  
* Expiry information where applicable.

### **3.10.9 REJECTED**

The verification submission has been rejected.

The system must retain the decision and an appropriate reason.

Where resubmission is permitted, the user must be able to follow the applicable process.

### **3.10.10 EXPIRED**

A previously valid verification has expired and requires renewal or reassessment where applicable.

### **3.10.11 REVOKED**

A previous verification decision has been withdrawn.

Revocation must require an authorised decision and an auditable reason.

### **3.10.12 Verification Independence**

Verification outcomes must be maintained separately from:

* Subscription payment status.  
* Seller listing publication allowance.  
* Scout commission eligibility.  
* General account status.

A verification decision must not automatically change unrelated financial records.

---

## **3.11 Subscription Statuses**

### **3.11.1 General Principle**

Subscription status describes the current state of a Seller's subscription.

It is separate from:

* General account status.  
* Seller status.  
* Verification status.  
* Listing publication status.

### **3.11.2 Approved Seller Plans**

| Plan | Monthly price |
| ----- | ----- |
| Starter | Free |
| Traction | ₦4,500 |
| Growth | ₦35,000 |
| Sprawl | ₦250,000 |

The Starter plan is free. Paid plans are subject to their applicable subscription conditions.

### **3.11.3 Proposed Subscription Statuses**

| Status | Description |
| ----- | ----- |
| NOT\_SUBSCRIBED | No applicable Seller subscription has been activated |
| ACTIVE | Subscription is currently active |
| PAYMENT\_PENDING | Subscription payment has been initiated but not confirmed |
| PAST\_DUE | A renewal payment is overdue |
| GRACE\_PERIOD | The subscription is within the approved seven-day renewal grace period |
| SUSPENDED | Subscription entitlements have been suspended |
| CANCELLATION\_SCHEDULED | Cancellation is scheduled to take effect at the end of the applicable paid period |
| EXPIRED | Subscription validity has ended |
| CANCELLED | Subscription has been cancelled |

### **3.11.4 ACTIVE**

The subscription is valid and the Seller receives the applicable plan entitlements.

### **3.11.5 PAYMENT\_PENDING**

A subscription payment has been initiated but has not yet been confirmed.

The system must not grant paid entitlements solely on the basis of an unverified payment initiation.

### **3.11.6 PAST\_DUE**

A renewal payment is overdue.

The platform must apply the approved renewal and grace-period rules.

### **3.11.7 GRACE\_PERIOD**

The subscription is within the approved seven-calendar-day renewal grace period.

The platform must apply the approved grace-period entitlement rules.

### **3.11.8 SUSPENDED**

The subscription's applicable entitlements have been suspended.

The Seller may retain access to permitted account, historical and subscription-management functions.

### **3.11.9 CANCELLATION\_SCHEDULED**

The Seller has requested cancellation, but the cancellation is scheduled to take effect at the end of the paid period.

The subscription remains subject to its existing validity until the effective cancellation date.

### **3.11.10 EXPIRED**

The subscription has reached the end of its validity without successful renewal.

The system must apply the approved downgrade and entitlement rules.

### **3.11.11 CANCELLED**

The subscription has been cancelled.

Historical subscription and payment records must remain available for audit and reporting.

### **3.11.12 Subscription and Entitlement Enforcement**

The platform must not assume that an active Seller subscription automatically authorises every Seller action.

For example, a Seller must still satisfy verification and account-status requirements before publishing products.

Likewise, an inactive paid subscription does not automatically close the user's Scout Account.

### **3.11.13 Downgrade and Expiry**

The platform must preserve the approved subscription rules:

* Downgrades take effect at the end of the paid period.  
* Upgrades take effect immediately after successful payment.  
* Excess listings following a downgrade are suspended, not deleted.  
* Listing expiry and subscription changes must not erase historical records.

---

## **3.12 Account Suspension and Restriction**

### **3.12.1 General Principle**

NairaScout must support proportionate restrictions and suspensions to protect users, Sellers, Buyers and the integrity of the platform.

Restrictions must be distinguishable from full account suspension.

### **3.12.2 Restriction Scope**

The platform should support restrictions at different levels.

**A. Account-level restriction**

Limits selected or all account capabilities.

**B. Role-level restriction**

Limits a particular participation role without necessarily disabling unrelated roles.

**C. Capability-level restriction**

Disables a particular function, such as:

* Creating new referrals.  
* Publishing listings.  
* Requesting withdrawals.  
* Initiating new purchases.  
* Managing team members.

**D. Resource-level restriction**

Applies to a specific resource, such as:

* A product listing.  
* An order.  
* A referral event.  
* A withdrawal request.

### **3.12.3 Reasons for Restriction**

Restrictions may be necessary because of:

* Suspected fraud.  
* Confirmed policy violations.  
* Referral manipulation.  
* Suspicious financial activity.  
* Account compromise.  
* Abuse or harassment.  
* Seller misconduct.  
* Buyer misconduct.  
* Legal or regulatory requirements.  
* Other legitimate platform-protection concerns.

### **3.12.4 Restriction Record**

Every formal restriction must record:

* Affected account or resource.  
* Restriction type.  
* Restricted capabilities.  
* Reason.  
* Supporting evidence references where applicable.  
* Initiating administrator or authorised process.  
* Effective date and time.  
* Review date or expiry condition where applicable.  
* Appeal or review status.  
* Reinstatement decision, where applicable.

### **3.12.5 Suspension Record**

A suspension must record:

* Affected user.  
* Suspension scope.  
* Reason.  
* Effective date.  
* Authorising role.  
* Relevant case or investigation reference.  
* Applicable review conditions.  
* Reinstatement or closure outcome.

### **3.12.6 Effect on Existing Transactions**

Suspension must not automatically erase or invalidate existing financial obligations.

The platform must preserve:

* Completed orders.  
* Pending orders.  
* Existing refund obligations.  
* Seller payout records.  
* Scout commission records.  
* Relevant disputes.  
* Financial and audit history.

Where a transaction presents a legitimate risk, the platform may apply a specific financial or transaction restriction in accordance with approved rules.

### **3.12.7 Effect on Scout and Seller Capabilities**

A Seller suspension must not automatically suspend unrelated Scout and Buyer functionality.

Similarly, a restriction on Scout referral activity must not automatically prevent the user from accessing unrelated completed orders.

Where broader restrictions are necessary, the system must record the justification.

### **3.12.8 User Notification**

Where legally and operationally appropriate, affected users must receive a notification explaining:

* That a restriction or suspension has been applied.  
* The general reason.  
* The affected capabilities.  
* The applicable review or appeal process.  
* Any required user action.

Sensitive investigation information need not be disclosed where disclosure could compromise security, an investigation or legal obligations.

### **3.12.9 Reinstatement**

Restrictions and suspensions may be removed or modified only through an authorised process.

The system must preserve the original enforcement record and the reinstatement decision.

---

## **3.13 Account Closure**

### **3.13.1 General Principle**

The platform must allow users to request closure of their accounts, subject to applicable financial, contractual, legal, security and operational requirements.

Account closure must be distinct from temporary suspension.

### **3.13.2 Closure Request**

An authenticated user must be able to initiate an account-closure request through an approved process.

The platform must:

* Confirm the user's identity as appropriate.  
* Record the request.  
* Explain relevant consequences.  
* Identify outstanding obligations where applicable.  
* Apply appropriate restrictions during processing.  
* Record the final closure outcome.

### **3.13.3 Outstanding Transactions**

Account closure must not automatically cancel or erase:

* Existing paid orders.  
* Outstanding delivery obligations.  
* Eligible refund claims.  
* Disputes.  
* Financial reconciliation obligations.  
* Seller payout obligations.  
* Scout commission obligations.  
* Other legally or contractually required records.

The platform must apply the relevant procedures before or after closure as appropriate.

### **3.13.4 Seller Account Closure**

Where a user has Seller capabilities, closure must consider:

* Active product listings.  
* Outstanding orders.  
* Pending fulfilment.  
* Returns and refunds.  
* Seller financial obligations.  
* Team-member access.  
* Subscription status.  
* Historical business records.

Closing Seller capabilities must not automatically close the user's general NairaScout account.

### **3.13.5 Scout Account Closure**

Closure of a Scout Account must consider:

* Pending commissions.  
* Available commissions.  
* Outstanding withdrawals.  
* Referral records.  
* Referral ancestry.  
* Existing disputes.  
* Financial adjustments.

Historical referral ancestry must not be erased merely because an account is closed.

The platform must preserve the information necessary to maintain historical attribution and financial integrity while applying appropriate privacy protections.

### **3.13.6 Team-Member Access After Closure**

When a Seller account is closed or a team member's authorisation is revoked:

* Applicable team-member permissions must be removed.  
* Active sessions or credentials may be revoked as appropriate.  
* Historical actions must remain attributable to the person who performed them.  
* Business records must remain available to authorised parties where required.

### **3.13.7 Data Retention and Deletion**

Account closure does not mean automatic deletion of every associated record.

The platform must distinguish:

* Personal data that may be deleted.  
* Personal data that must be retained.  
* Financial and transaction records requiring retention.  
* Audit records.  
* Records subject to disputes or investigations.  
* Records required for legal or regulatory compliance.

Retention and deletion rules must follow the applicable privacy and data-protection requirements.

### **3.13.8 Closed Account Access**

A closed account must not retain ordinary access to platform functionality.

Where a user needs access to a historical record, the platform may provide an authorised process that does not reactivate the closed account.

---

## **3.14 Permission Enforcement**

### **3.14.1 Enforcement Principle**

All protected actions must be authorised by the server-side application.

The user interface may hide or disable unavailable actions, but interface controls must never be treated as the authoritative security mechanism.

### **3.14.2 Server-Side Authorisation**

Before executing a protected action, the system must evaluate:

1. The authenticated identity.  
2. The user's assigned roles.  
3. The required permission.  
4. The user's account status.  
5. The relevant role or capability status.  
6. Verification requirements.  
7. Subscription entitlements where applicable.  
8. Resource ownership or authorised relationship.  
9. Transaction state.  
10. Applicable restrictions.  
11. Additional approval requirements for sensitive actions.

If any mandatory condition is not satisfied, the action must be denied.

### **3.14.3 Role-Based Access Control**

The platform must implement role-based access control for user and administrative capabilities.

Roles should map to clearly defined permissions rather than being scattered as hard-coded assumptions throughout the application.

The system must support changes to role assignments and permission definitions without requiring unrelated business logic to be rewritten.

### **3.14.4 Resource-Level Authorisation**

Access must be checked at the level of the specific resource.

Examples:

* A Seller may access only their own business records.  
* A team member may access only resources assigned by the Seller.  
* A Buyer may access only their own order information.  
* A Scout may access only their own wallet and permitted referral records.  
* An administrator may access protected information only where their assigned role authorises it.

### **3.14.5 Database-Level Security**

The implementation must use appropriate database-level protections, including Supabase Row-Level Security where applicable.

Database access policies must reinforce application-level permissions.

The application must not rely solely on client-side restrictions to protect private records.

Privileged server-side database access must be controlled and must not expose service credentials to the browser.

### **3.14.6 API and Server Action Protection**

Every protected API endpoint, server action and background operation must enforce the applicable permissions.

A user must not be able to bypass restrictions by:

* Calling an endpoint directly.  
* Modifying request parameters.  
* Replaying an unauthorised request.  
* Accessing another user's resource identifier.  
* Manipulating client-side role information.  
* Submitting an unauthorised administrative action.

### **3.14.7 Subscription and Verification Enforcement**

The platform must evaluate subscription and verification requirements at the point where the relevant action is performed.

Examples:

* A Seller cannot publish a first listing without successful verification.  
* A Seller cannot exceed their active listing allowance.  
* A Seller cannot access paid-plan entitlements without a valid applicable subscription state.  
* A user cannot perform a restricted financial action merely because their account is ACTIVE.

### **3.14.8 Session and Permission Changes**

Where material permission changes occur, the platform must ensure that existing sessions do not continue to exercise revoked privileges indefinitely.

The system should support appropriate session invalidation or permission re-evaluation for sensitive changes, including:

* Account suspension.  
* Account closure.  
* Administrative role revocation.  
* Seller team-member removal.  
* Credential compromise.  
* High-risk security restrictions.

### **3.14.9 Audit Logging**

The platform must log sensitive permission-related actions, including:

* Role assignment.  
* Role removal.  
* Permission changes.  
* Account restriction.  
* Account suspension.  
* Reinstatement.  
* Seller status changes.  
* Verification decisions.  
* Administrative overrides.  
* Sensitive access and financial actions where appropriate.

Audit records must identify the actor, affected resource, action, timestamp and relevant reason or reference.

### **3.14.10 Denied Access**

When access is denied, the platform must return an appropriate response without unnecessarily disclosing sensitive information.

For example, the system should not reveal another user's private information merely because a caller guessed a valid resource identifier.

### **3.14.11 Permission Testing**

Permission enforcement must be tested for:

* Correct role access.  
* Incorrect role access.  
* Cross-user access attempts.  
* Cross-Seller access attempts.  
* Team-member boundary violations.  
* Suspended accounts.  
* Restricted capabilities.  
* Expired subscriptions.  
* Unverified Sellers.  
* Revoked administrative privileges.  
* Direct API access.  
* Database-level access restrictions.

### **3.14.12 Fail-Secure Behaviour**

When the system cannot establish that an action is authorised, it must deny the action.

Permission checks must not default to approval because of:

* Missing role information.  
* Unavailable authorisation data.  
* Unexpected application errors.  
* Missing subscription information.  
* Unresolved account status.  
* Unverified ownership.

---

## **COMPLETION CRITERIA**

Module 3 is complete when:

1. User identities and participation roles are clearly distinguished.  
2. Multiple roles under one user identity are supported.  
3. Scout capabilities are defined.  
4. Seller capabilities are defined.  
5. Buyer capabilities are defined.  
6. Administrative roles are distinguished from operational roles.  
7. The role-based permission model is established.  
8. Resource ownership and permission inheritance are addressed.  
9. Account statuses are defined.  
10. Seller statuses are defined.  
11. Verification statuses are defined.  
12. Subscription statuses are defined.  
13. Account restrictions and suspensions are addressed.  
14. Account closure and associated record-retention considerations are addressed.  
15. Server-side, database-level and API-level permission enforcement requirements are established.  
16. The module remains consistent with the approved Blueprint and Modules 1 and 2\.

---

**Review note** 

We have deliberately separated account status, Seller status, verification status and subscription status. This is important because a user can have an active account while their Seller capability is pending verification, restricted or suspended. It also prevents a subscription problem from unnecessarily disabling unrelated Scout or Buyer functionality.

I’ll await your approval or revisions before proceeding to Module 4\.

We would adopt a more explicit separation between **user identity, participation roles, account status, Seller status, verification status and subscription status**.

This is particularly important for NairaScout because one person can simultaneously be a Scout, Buyer and Seller, while also having financial records, referral relationships and potentially administrative permissions.

Our decisions address the four review areas.

# **Decisions**

## **1\. Adequacy of the proposed lifecycle statuses**

Whether the proposed account, Seller, verification and subscription statuses adequately represent the required lifecycle states.

We would retain the four separate status vocabularies introduced in Sections 3.8–3.11, but would make a few refinements to prevent overlapping meanings and ambiguous transitions.

### **1.1 Account statuses**

The proposed statuses are:

* `PENDING_ACTIVATION`  
* `ACTIVE`  
* `RESTRICTED`  
* `SUSPENDED`  
* `CLOSURE_PENDING`  
* `CLOSED`

We would retain all six.

| Status | Meaning | Treatment |
| ----- | ----- | ----- |
| PENDING\_ACTIVATION | Account created but mandatory activation requirements incomplete | Restricted access to activation-related functions |
| ACTIVE | Account is operational | Normal access according to assigned permissions |
| RESTRICTED | Specific account functions or capabilities limited | Only unaffected functions remain available |
| SUSPENDED | Account access temporarily or indefinitely disabled | Block normal account activity, subject to permitted recovery or appeal functions |
| CLOSURE\_PENDING | Closure requested but outstanding checks or obligations remain | Prevent new participation where appropriate while preserving necessary access |
| CLOSED | Account closure completed | No normal access; retain legally or operationally necessary records |

**Additional decision:** Do not introduce a separate `DEACTIVATED` status initially. It could overlap with suspended and closed accounts.

A distinction must also be maintained between account restriction and capability restriction. For example, a user may have an active account but temporarily lose the ability to make withdrawals.

### **1.2 Seller statuses**

The proposed statuses are:

* `NOT_ACTIVATED`  
* `ACTIVATION_PENDING`  
* `PENDING_VERIFICATION`  
* `VERIFIED`  
* `ACTIVE`  
* `RESTRICTED`  
* `SUSPENDED`  
* `CLOSED`

We would refine this vocabulary because `VERIFIED` and `ACTIVE` describe different things.

Verification is an assessment outcome; Seller activation is a capability lifecycle.

For example, a Seller can be verified but not yet subscribed to a paid plan, or can have active Seller capabilities while operating on the free Starter plan.

Seller capability statuses:

| Status | Meaning |
| ----- | ----- |
| `NOT_ACTIVATED` | User has not activated Seller capabilities |
| `ACTIVATION_PENDING` | Seller activation process has started but is incomplete |
| `ACTIVE` | Seller capabilities are activated and available, subject to verification and subscription entitlements |
| `RESTRICTED` | Some Seller capabilities are restricted |
| `SUSPENDED` | Seller capabilities are suspended |
| `CLOSURE_PENDING` | Seller capability closure requested but outstanding obligations remain |
| `CLOSED` | Seller capabilities permanently closed |

Move `PENDING_VERIFICATION` and `VERIFIED` out of the Seller status vocabulary and retain them exclusively in the separate verification status.

This avoids contradictory states such as a Seller being simultaneously `VERIFIED` and `PENDING_VERIFICATION`.

The Seller status must not be confused with the Seller's subscription status. A Seller can remain `ACTIVE` while subscribed to Starter, Traction, Growth or Sprawl, subject to the relevant entitlements.

**Best practice:** Adopt the refined Seller status vocabulary and keep verification independent.

### **1.3 Verification statuses**

The proposed statuses are:

* `NOT_STARTED`  
* `SUBMITTED`  
* `UNDER_REVIEW`  
* `ACTION_REQUIRED`  
* `VERIFIED`  
* `REJECTED`  
* `EXPIRED`  
* `REVOKED`

We would retain all eight.

| Status | Meaning |
| ----- | ----- |
| NOT\_STARTED | Verification has not commenced |
| SUBMITTED | Required information and evidence have been submitted |
| UNDER\_REVIEW | Application is being assessed |
| ACTION\_REQUIRED | Seller must supply additional information or correct deficiencies |
| VERIFIED | Verification requirements have been satisfied |
| REJECTED | Application has been rejected |
| EXPIRED | Previously valid verification has expired under applicable rules |
| REVOKED | Previously granted verification has been withdrawn |

I recommend two additional rules:

**First:** `REJECTED` must not automatically mean the Seller is permanently prohibited from applying again. Resubmission and appeal rules adopted under Module 6.18.5 must apply.

**Second:** `REVOKED` must be distinguishable from `EXPIRED`. Expiry may result from a time-based requirement, whereas revocation results from an authorised decision.

The verification record should also retain:

* Verification submission date.  
* Decision date.  
* Reviewing officer or process.  
* Decision reason code.  
* Evidence references.  
* Resubmission history.  
* Appeal history.  
* Expiry date, where applicable.

**Best practice:** Adopt all eight statuses without adding more at this stage.

### **1.4 Subscription statuses**

The proposed statuses are:

* `NOT_SUBSCRIBED`  
* `ACTIVE`  
* `PAYMENT_PENDING`  
* `PAST_DUE`  
* `GRACE_PERIOD`  
* `SUSPENDED`  
* `CANCELLATION_SCHEDULED`  
* `EXPIRED`  
* `CANCELLED`

We would retain the nine statuses, with precise meanings.

| Status | Meaning |
| ----- | ----- |
| NOT\_SUBSCRIBED | No paid Seller subscription exists; Starter applies |
| PAYMENT\_PENDING | Subscription payment initiated but not confirmed |
| ACTIVE | Paid subscription is active |
| PAST\_DUE | Renewal payment is unsuccessful or outstanding |
| GRACE\_PERIOD | Seller is within the approved seven-calendar-day renewal grace period |
| SUSPENDED | Subscription entitlements are suspended under applicable rules |
| CANCELLATION\_SCHEDULED | Renewal cancellation requested, effective at the end of the paid period |
| EXPIRED | Subscription period and applicable grace period have ended without successful renewal |
| CANCELLED | Subscription has been cancelled according to the applicable rules |

 Additional clarifications:

1. `PAYMENT_PENDING` must never grant paid-plan entitlements before successful server-side payment confirmation.  
2. `PAST_DUE` and `GRACE_PERIOD` must remain distinct so the platform can accurately report unsuccessful renewal and the grace-period lifecycle.  
3. `CANCELLATION_SCHEDULED` must not immediately remove entitlements.  
4. `EXPIRED` should trigger the approved Starter downgrade and entitlement-enforcement process.  
5. `CANCELLED` should not imply deletion of historical subscription or payment records.

A particularly important point: **subscription suspension must not automatically mean Seller account suspension**.

Subscription expiry is a commercial entitlement event. Seller suspension is a platform governance or operational action.

**Best practice:** Retain all nine statuses and explicitly document their permitted transitions.

---

## **2\. Administrative and operational role boundaries**

Whether the administrative and operational role boundaries are appropriate.

We would separate platform administration, operational execution, financial control, trust and safety, and customer support.

A single person may hold more than one role where operationally necessary, but permissions must remain separately assigned and auditable.

### **2.1 Platform roles**

| Role | Primary responsibilities | Important restrictions |
| ----- | ----- | ----- |
| Super Administrator | Overall platform administration, critical configuration and emergency intervention | Highly restricted assignment; all actions audited |
| Platform Administrator | General platform administration, user and system management | Cannot automatically approve their own sensitive requests |
| Trust and Safety Officer | Verification investigations, moderation, restrictions and enforcement | Cannot independently approve their own appeals |
| Verification Officer | Seller verification review and decisions | Cannot approve their own submitted verification application |
| Appeals/Dispute Resolution Officer | Review appeals and disputed administrative decisions | Should be independent of the original decision where practicable |
| Finance Officer | Financial monitoring, reconciliation, settlement and authorised financial operations | Cannot independently approve their own exceptional adjustments |
| Customer Support Officer | Account enquiries, complaints and permitted support-assisted workflows | No unrestricted financial, verification or administrative access |
| Operations Manager | Routine operational oversight and workflow coordination | Cannot bypass specialised financial or verification controls |
| Analyst/Viewer | Read-only reporting and analytics | No operational or financial mutation permissions |

### **2.2 Important role distinctions**

I recommend making the following boundaries explicit.

**Platform Administrator versus Super Administrator**

The Super Administrator has exceptional platform-level privileges. This should not become an ordinary daily-use account.

**Verification Officer versus Trust and Safety Officer**

Verification Officers assess identity and business evidence. Trust and Safety Officers investigate abuse, fraud, prohibited activity and platform-integrity concerns.

They may collaborate, but their responsibilities should not be automatically interchangeable.

**Finance Officer versus Customer Support Officer**

Customer Support may view permitted transaction statuses to answer questions but should not independently modify commission balances, approve exceptional withdrawals or perform financial reconciliation.

**Appeals Officer versus original decision-maker**

An appeal should ordinarily be reviewed by someone other than the person who made the original decision.

**Analyst versus operational administrator**

An Analyst should have read-only access. Access to personally identifiable information should be restricted to what is necessary for the reporting function.

### **2.3 Seller team roles**

Seller team roles should remain separate from platform administrative roles.

The Seller's Business Owner controls the business's team membership and assigned permissions.

The approved Seller team structure should be reconciled with Module 6.18.5 and Module 7.11.5:

* Business Owner.  
* Business Administrator.  
* Product Manager.  
* Order Manager.  
* Finance Manager.  
* Analyst/Viewer.

These are Seller-side roles, not NairaScout platform roles.

A Seller's Business Administrator must never automatically receive NairaScout platform-administration privileges.

**Best practice:** Adopt these role boundaries and maintain separate platform and Seller permission namespaces.

---

## **3\. Adequacy of separation-of-duties requirements**

Whether the separation-of-duties requirements are sufficient.

We would strengthen the separation-of-duties requirements.

The existing principles of least privilege, specialised roles, no self-approval and independent reconciliation are appropriate, but NairaScout should explicitly define which actions require independent approval.

### **3.1 Actions requiring separation of duties**

| Activity | Control |
| ----- | ----- |
| Seller verification | Reviewer must not approve their own application |
| Verification revocation | Authorised decision with recorded justification |
| Account suspension | Authorised officer; independent review for serious or prolonged restrictions where practicable |
| Appeal determination | Different reviewer from original decision-maker where practicable |
| Commission adjustment | Maker-checker approval for manual exceptional adjustments |
| Wallet balance correction | Independent approval and immutable audit trail |
| Exceptional payout release | Separate initiation and approval |
| Refund exception | Authorised financial approval |
| Financial reconciliation | Reconciler should not independently create the transactions being reconciled |
| Platform role assignment | Restricted to authorised administrators and fully audited |
| Critical configuration change | Independent approval for high-risk changes |
| Production database migration | Review and approval before production execution |

### **3.2 Maker-checker principle**

For sensitive operations, I recommend a maker-checker workflow:

1. An authorised user initiates an action.  
2. The system records the request.  
3. A second authorised user reviews it.  
4. The second user approves or rejects it.  
5. The system executes the approved action.  
6. Both users and the resulting transaction are recorded in the audit trail.

This should apply particularly to manual financial adjustments and exceptional payout decisions.

### **3.3 Emergency access**

The Super Administrator may need emergency access to address serious incidents.

Best practice:

* Emergency access must be justified.  
* The action must be logged.  
* The access should be time-limited where practical.  
* A post-action review should be conducted.  
* Emergency access must not silently erase or bypass audit records.

### **3.4 Automated processes**

Automated processes should also have controlled permissions.

For example, a scheduled subscription-expiry process may suspend paid-plan entitlements, but it must not have unrestricted permission to suspend user accounts or modify financial balances.

Each background process should operate with only the permissions necessary for its assigned task.

**Decision:** Adopt formal maker-checker controls for sensitive financial and administrative actions, together with narrowly scoped automated permissions.

---

## **4\. Adequacy of account closure rules and preservation of financial and referral records**

Whether the account closure rules adequately preserve financial and referral records.

We strengthen the account closure provisions to make closure a controlled lifecycle process rather than a simple database deletion.

This is especially important because NairaScout maintains interconnected financial, referral and order histories.

### **4.1 Distinguish account closure from Seller capability closure**

A user may wish to stop selling without leaving NairaScout.

Therefore, distinguish:

**Seller capability closure**

* Seller capabilities are closed.  
* Seller listings are handled according to the applicable withdrawal and suspension rules.  
* Existing orders, returns, refunds and disputes remain accessible where necessary.  
* Scout functionality remains available.  
* Existing commissions and wallet records are preserved.

**Entire account closure**

* The user's overall NairaScout account is being closed.  
* Scout and Seller participation capabilities are addressed.  
* Outstanding financial, referral, order and dispute obligations are reviewed.  
* Authentication access is disabled when closure is completed.  
* Records that must be retained remain subject to appropriate access restrictions and retention rules.

### **4.2 Closure workflow**

We follow this sequence.

**Stage 1 — Closure request**

The user submits a closure request and completes appropriate authentication.

**Stage 2 — Outstanding obligations assessment**

The platform checks for:

* Pending orders.  
* Unfulfilled Seller obligations.  
* Open returns.  
* Open disputes.  
* Pending refunds.  
* Pending commission calculations.  
* Available wallet balances.  
* Pending withdrawals.  
* Financial reconciliation issues.  
* Active subscription obligations.  
* Outstanding verification or investigation matters.

**Stage 3 — Closure eligibility determination**

If outstanding obligations remain, the account enters `CLOSURE_PENDING`.

The system should explain which obligations prevent immediate completion and what the user needs to do.

**Stage 4 — Financial and referral preservation**

Preserve records required for:

* Commission calculation and payment.  
* Wallet reconciliation.  
* Seller settlements.  
* Refunds and reversals.  
* Referral attribution.  
* Order history.  
* Dispute resolution.  
* Fraud prevention.  
* Legal and regulatory obligations.

**Stage 5 — Closure completion**

When applicable requirements are satisfied:

* Disable authentication.  
* Revoke active sessions.  
* Disable participation capabilities.  
* Remove the account from ordinary discovery and active user interactions.  
* Apply applicable deletion or anonymisation rules to personal data no longer required.

### **4.3 Financial records must not disappear**

I recommend explicitly protecting the following records:

* Orders and order items.  
* Payment references.  
* Refund transactions.  
* Commission calculations.  
* Commission allocations.  
* Wallet ledger entries.  
* Withdrawal requests.  
* Payout transactions.  
* Financial adjustments.  
* Reconciliation records.

These records should not be deleted merely because the user closes their account.

Where possible, personal information that is no longer necessary should be removed or anonymised without destroying the financial integrity of the records.

### **4.4 Referral ancestry must be preserved**

This is particularly important to NairaScout's business model.

Closing a Scout account must not automatically erase the referral ancestry associated with historical referral events.

For example:

A Scout may refer a product to another Scout, who later generates a qualifying purchase through their own referral network.

If the original Scout closes their account, the platform must still be able to establish the historical referral chain and determine whether any commission remains payable under the approved rules.

Therefore:

* Preserve historical referral events.  
* Preserve referral ancestry.  
* Preserve attribution records.  
* Preserve commission eligibility and calculation records.  
* Preserve relevant audit history.  
* Do not automatically reassign historical referral relationships to another Scout.  
* Do not expose the closed user's private information to other users merely because the records remain preserved.

### **4.5 Closure must not be used to evade restrictions**

An account under investigation, suspension or financial review should not be allowed to use closure as a mechanism for bypassing legitimate platform obligations.

The platform may delay closure completion where necessary to resolve an outstanding investigation, dispute or legal obligation.

However, such delays must be justified, documented and proportionate.

**Decision:** Adopt a controlled closure workflow, with distinct Seller capability closure and full account closure, and explicit preservation of financial and referral ancestry records.

---

# **Consolidated best practices**

| Review area | Best practice | Priority |
| ----- | ----- | ----- |
| Account statuses | Retain all six proposed statuses | MVP |
| Seller statuses | Refine to separate Seller lifecycle from verification | MVP |
| Verification statuses | Retain all eight proposed statuses | MVP |
| Subscription statuses | Retain all nine proposed statuses with explicit transitions | MVP |
| Administrative roles | Adopt specialised platform roles and clear boundaries | MVP |
| Operational roles | Keep operational responsibilities separate from administrative privileges | MVP |
| Seller team roles | Maintain separate Seller-side permission namespace | MVP |
| Separation of duties | Adopt maker-checker controls for sensitive actions | MVP |
| Emergency access | Time-limited, justified and audited | MVP |
| Account closure | Introduce controlled closure workflow | MVP |
| Seller capability closure | Keep separate from full account closure | MVP |
| Financial records | Preserve necessary historical financial records | MVP |
| Referral records | Preserve historical referral ancestry and attribution | MVP |
| Personal data | Apply proportionate retention, deletion and anonymisation | MVP |

# **Additional best practice: Define a status-transition matrix**

Module 3 should include a status-transition matrix.

Having a list of valid statuses is not sufficient. The system must also know which transitions are permitted, what triggers them and who or what is authorised to perform them.

For example:

| Entity | From | To | Trigger |
| ----- | ----- | ----- | ----- |
| Account | PENDING\_ACTIVATION | ACTIVE | Required activation completed |
| Account | ACTIVE | RESTRICTED | Authorised restriction |
| Account | RESTRICTED | ACTIVE | Restriction lifted |
| Account | ACTIVE | SUSPENDED | Authorised suspension |
| Account | ACTIVE | CLOSURE\_PENDING | Closure request |
| Account | CLOSURE\_PENDING | CLOSED | Closure requirements satisfied |
| Seller | NOT\_ACTIVATED | ACTIVATION\_PENDING | Seller activation initiated |
| Seller | ACTIVATION\_PENDING | ACTIVE | Activation requirements satisfied |
| Seller | ACTIVE | RESTRICTED | Authorised Seller restriction |
| Seller | ACTIVE | SUSPENDED | Authorised Seller suspension |
| Verification | NOT\_STARTED | SUBMITTED | Evidence submitted |
| Verification | SUBMITTED | UNDER\_REVIEW | Review commenced |
| Verification | UNDER\_REVIEW | ACTION\_REQUIRED | Additional information needed |
| Verification | UNDER\_REVIEW | VERIFIED | Successful verification |
| Verification | UNDER\_REVIEW | REJECTED | Rejection decision |
| Subscription | ACTIVE | CANCELLATION\_SCHEDULED | Renewal cancellation requested |
| Subscription | ACTIVE | PAST\_DUE | Renewal payment unsuccessful |
| Subscription | PAST\_DUE | GRACE\_PERIOD | Grace period commenced |
| Subscription | GRACE\_PERIOD | ACTIVE | Successful renewal payment |
| Subscription | GRACE\_PERIOD | EXPIRED | Grace period ends without successful renewal |

The full transition matrix should include additional transitions, guards, permissions, notifications and audit requirements.

Importantly, status transitions must not be implemented as unrestricted direct database updates. They should pass through authorised application services and validated business rules.

---

# **Overall Decisions**

Adopting all four sets of recommendations and the additional status-transition matrix.

The most important architectural decision is this:

**Account status, Seller status, verification status and subscription status must remain independent lifecycle dimensions.**

For example, a user could legitimately have:

* Account: `ACTIVE`  
* Seller: `ACTIVE`  
* Verification: `VERIFIED`  
* Subscription: `GRACE_PERIOD`

This means the user can still access their account and Seller capabilities, but their paid subscription is within its renewal grace period.

Similarly, a user could have an active Scout account but a suspended Seller capability. Suspending Seller activity should not automatically disable unrelated Scout functionality unless an authorised account-level restriction requires it.

This separation will make NairaScout's permissions, dashboards, background processes and administrative workflows substantially easier to reason about.

