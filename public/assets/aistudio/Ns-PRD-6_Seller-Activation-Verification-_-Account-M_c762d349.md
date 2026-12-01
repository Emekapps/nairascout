**PART 2 — ACCOUNT MANAGEMENT AND USER EXPERIENCES**

# **MODULE 6 — SELLER ACTIVATION, VERIFICATION AND SUBSCRIPTION MANAGEMENT**

This module incorporates the approved Seller plans, prices, entitlements, verification requirements, renewal rules and grace-period arrangements from the Blueprint. It preserves the distinction between Seller activation, Seller verification and Seller subscription status.

## **6.1 Seller Capability Activation**

### **6.1.1 Purpose**

This section defines how an existing NairaScout user activates Seller capabilities under their existing user identity.

Seller participation is optional. A registered user can use NairaScout as a Scout and Buyer without becoming a Seller.

Activating Seller capabilities enables the user to access the platform's Seller-specific functions, subject to applicable registration, verification, subscription and account-status requirements.

### **6.1.2 Functional Requirements**

**NS-SEL-001 — Seller Activation Entry Point**

The system shall provide an accessible entry point through which an eligible registered user can initiate Seller capability activation.

**NS-SEL-002 — Existing User Identity**

Seller activation shall take place under the user's existing NairaScout identity.

The system shall not create a separate authentication identity for the Seller.

**NS-SEL-003 — Optional Seller Participation**

The system shall allow registered users to participate as Scouts and Buyers without activating Seller capabilities.

**NS-SEL-004 — Seller Activation Process**

The system shall provide a structured process for users to initiate Seller registration and supply the required Seller information.

**NS-SEL-005 — Seller Capability Status**

The system shall maintain a distinct Seller capability status for each user.

This status shall be distinguishable from:

* General user account status.  
* Scout Account status.  
* Seller verification status.  
* Seller subscription status.

**NS-SEL-006 — Seller Activation Confirmation**

The system shall communicate the outcome of the Seller activation process to the user.

**NS-SEL-007 — Seller Dashboard Access**

The system shall grant access to the Seller Dashboard and relevant Seller functions according to the user's Seller capability status and applicable permissions.

**NS-SEL-008 — Seller and Scout Functionality Separation**

Activating Seller capabilities shall not automatically disable or replace the user's Scout functionality.

**NS-SEL-009 — Seller Subscription Independence**

The system shall maintain Seller subscription entitlements independently of Scout functionality and Scout commission eligibility.

A user's Seller subscription status shall not automatically determine whether the user can earn qualifying Scout commissions.

### **6.1.3 Business Rules**

1. Every registered user starts with a free Scout Account.  
2. Seller capabilities are optional and must be activated separately.  
3. Seller activation does not create a new user identity.  
4. Seller participation requires compliance with applicable registration and verification requirements.  
5. Seller activation, Seller verification and Seller subscription are separate processes.  
6. A Seller subscription does not replace the mandatory Seller verification requirement.  
7. Seller subscription status shall not automatically affect the user's ability to participate as a Scout.

---

## **6.2 Seller Registration**

### **6.2.1 Purpose**

Seller Registration collects the information required to establish a Seller account and enable the platform to identify the business or individual responsible for product listings and commercial obligations.

The registration process shall support appropriate Seller types while maintaining the platform's verification, accountability and consumer-protection requirements.

### **6.2.2 Functional Requirements**

**NS-SEL-010 — Seller Registration Interface**

The system shall provide a dedicated Seller Registration interface.

**NS-SEL-011 — Seller Type Selection**

The registration process shall support the Seller classifications approved for the platform.

The system shall accommodate individual and business Sellers, subject to the applicable verification requirements.

**NS-SEL-012 — Seller Information Collection**

The system shall collect the information required to establish a Seller profile.

This may include:

* Seller or business name.  
* Seller type.  
* Business description.  
* Business contact information.  
* Business address or operating location.  
* Relevant business identification information.  
* Other information required for verification and platform operations.

**NS-SEL-013 — Required Field Validation**

The system shall validate mandatory registration fields before accepting a Seller registration submission.

**NS-SEL-014 — Duplicate Registration Controls**

The system shall apply appropriate controls to identify potentially duplicate Seller registrations.

Duplicate detection shall not automatically result in rejection without an appropriate review process.

**NS-SEL-015 — Registration Drafts**

The system should allow a user to save an incomplete Seller registration and resume it later.

**NS-SEL-016 — Registration Submission**

The system shall record the submission date and time when a user completes Seller registration.

**NS-SEL-017 — Registration Acknowledgement**

The system shall acknowledge successful registration submission and communicate the next steps.

**NS-SEL-018 — Registration Record**

The system shall maintain a Seller registration record linked to the user's existing NairaScout identity.

### **6.2.3 Business Rules**

1. Seller registration is associated with an existing NairaScout user identity.  
2. Registration submission does not automatically constitute Seller verification.  
3. Seller registration does not automatically authorise product publication.  
4. Mandatory verification must be completed before the Seller's first product publication.  
5. The platform shall preserve submitted registration information and relevant changes for audit and operational purposes.  
6. Specific documentation and identity requirements shall be governed by the Seller verification process and applicable legal requirements.

---

## **6.3 Seller Profile**

### **6.3.1 Purpose**

The Seller Profile provides the business-facing identity through which a Seller presents their business to Buyers and Scouts.

It is distinct from the user's personal Scout Profile and authentication credentials.

### **6.3.2 Functional Requirements**

**NS-SEL-019 — Seller Profile Creation**

The system shall create a Seller Profile as part of the Seller registration and activation process.

**NS-SEL-020 — Seller Profile Information**

The system shall support relevant Seller profile information, including:

* Seller or business name.  
* Business description.  
* Business logo or profile image.  
* Business contact information.  
* Business operating location.  
* Other approved business profile attributes.

**NS-SEL-021 — Seller Profile Editing**

The Seller shall be able to update permitted Seller Profile information.

**NS-SEL-022 — Seller Profile Validation**

The system shall validate submitted profile information according to applicable platform rules.

**NS-SEL-023 — Seller Profile Visibility**

The system shall support appropriate public-facing Seller profile presentation.

The information displayed publicly shall be governed by platform privacy and disclosure requirements.

**NS-SEL-024 — Seller Profile Consistency**

The system shall use the appropriate Seller Profile information across Seller listings, Seller-facing interfaces and relevant marketplace presentations.

**NS-SEL-025 — Seller Profile Moderation**

The system shall support moderation of Seller profile content, including business descriptions, logos and other submitted materials.

**NS-SEL-026 — Seller Profile and Verification Separation**

The system shall maintain Seller Profile information separately from verification evidence and internal verification decisions.

**NS-SEL-027 — Seller Identity Changes**

Material changes to Seller identity information shall be recorded and may trigger additional verification or review where appropriate.

### **6.3.3 Business Rules**

1. A Seller Profile is linked to the user's existing NairaScout identity.  
2. A Seller Profile is distinct from the user's Scout Profile.  
3. Editing public business information shall not automatically alter previously recorded orders, referrals or financial transactions.  
4. Changes to material identity information may require verification.  
5. Private verification documents and internal review information shall not be exposed through the public Seller Profile.  
6. Seller Profile presentation shall not imply that every product or transaction has been independently guaranteed by NairaScout.

---

## **6.4 Seller Verification**

### **6.4.1 Purpose**

Seller Verification establishes whether a Seller has satisfied the platform's applicable identity and business verification requirements.

Verification is a mandatory prerequisite to a Seller's first product publication.

It is intended to improve accountability, reduce impersonation and fraudulent business activity, and support consumer trust.

### **6.4.2 Functional Requirements**

**NS-SEL-028 — Mandatory Seller Verification**

The system shall require Seller verification before allowing the Seller to publish their first product listing.

**NS-SEL-029 — Verification Submission**

The system shall provide an interface through which a Seller can submit the information and supporting evidence required for verification.

**NS-SEL-030 — Verification Categories**

The system shall support verification requirements appropriate to the Seller classification, including individual and business Sellers.

**NS-SEL-031 — Verification Information**

The system shall support collection of relevant verification information, which may include:

* Identity information.  
* Business identity information.  
* Applicable identification documents.  
* Relevant business registration evidence.  
* Contact information.  
* Other information required by approved verification policies.

**NS-SEL-032 — Verification Document Upload**

The system shall support secure submission of required verification documents.

**NS-SEL-033 — Verification Submission Validation**

The system shall validate mandatory verification fields and document submissions before accepting a completed verification request.

**NS-SEL-034 — Verification Status**

The system shall maintain a distinct verification status for each Seller.

Supported statuses shall include, at minimum:

* Not submitted.  
* Pending review.  
* Approved.  
* Rejected.  
* Additional information required.  
* Suspended or revoked, where applicable.

**NS-SEL-035 — Verification Evidence Protection**

The system shall restrict access to sensitive verification documents and information to authorised personnel and services.

**NS-SEL-036 — Verification Decision Recording**

The system shall record verification decisions, relevant timestamps and authorised decision-makers.

**NS-SEL-037 — Verification Reassessment**

The system shall support additional verification or reassessment when material changes, compliance concerns or other legitimate circumstances require it.

**NS-SEL-038 — Verification Status Communication**

The system shall communicate relevant verification status changes to the Seller.

### **6.4.3 Business Rules**

1. Seller verification is mandatory before first product publication.  
2. Seller verification is separate from Seller subscription purchase.  
3. Paying for a Seller subscription does not automatically satisfy verification requirements.  
4. Verification approval does not constitute a guarantee of product quality, Seller performance or future transaction outcomes.  
5. Verification requirements shall be proportionate to the Seller type and applicable legal obligations.  
6. Verification documents shall not be publicly displayed.  
7. Verification decisions shall be auditable.  
8. A Seller whose verification is suspended or revoked shall be subject to the applicable restrictions established by the platform.

---

## **6.5 Seller Verification Workflow**

### **6.5.1 Purpose**

This section defines the functional workflow through which a Seller submits verification information and receives a verification decision.

### **6.5.2 Functional Requirements**

**NS-SEL-039 — Verification Initiation**

The system shall allow an eligible Seller to initiate verification from the Seller account interface.

**NS-SEL-040 — Verification Requirements Display**

Before submission, the system shall display the applicable information and documentation requirements.

**NS-SEL-041 — Verification Form Completion**

The system shall provide structured forms for the Seller to submit the required information.

**NS-SEL-042 — Document Submission**

The Seller shall be able to upload required verification documents through the verification interface.

**NS-SEL-043 — Submission Confirmation**

The system shall provide confirmation when a verification submission is successfully received.

**NS-SEL-044 — Verification Queue**

The system shall make submitted verification applications available to authorised reviewers through an appropriate administrative interface.

**NS-SEL-045 — Verification Review**

Authorised reviewers shall be able to examine submitted information and supporting documents.

**NS-SEL-046 — Verification Review Actions**

The system shall support the following review outcomes:

* Approve verification.  
* Reject verification.  
* Request additional information.  
* Escalate for further review.

**NS-SEL-047 — Additional Information Requests**

Where information is insufficient or unclear, the reviewer shall be able to request additional information from the Seller.

**NS-SEL-048 — Verification Resubmission**

The system shall allow the Seller to provide requested additional information or corrected documents.

**NS-SEL-049 — Verification Status Updates**

The system shall update the Seller's verification status following an authorised review decision.

**NS-SEL-050 — Verification Workflow History**

The system shall maintain the history of verification submissions, requests, responses and decisions.

**NS-SEL-051 — Verification Review Accountability**

The system shall record the identity of the authorised reviewer responsible for each verification decision.

**NS-SEL-052 — Verification Notifications**

The system shall notify the Seller when:

* A verification submission is received.  
* A review decision is made.  
* Additional information is required.  
* A verification status changes.

### **6.5.3 Business Rules**

1. Verification decisions shall be made through authorised review processes.  
2. An incomplete submission shall not be treated as approved verification.  
3. A request for additional information shall not be treated as a rejection.  
4. Verification status shall remain pending until an authorised decision is recorded.  
5. Reviewers shall have access only to the verification information necessary for their assigned responsibilities.  
6. Verification workflow records shall be retained for audit and compliance purposes.  
7. The platform shall support manual review even if automated verification tools are introduced later.

---

## **6.6 Seller Approval and Rejection**

### **6.6.1 Purpose**

This section defines how verification decisions are communicated and how approval or rejection affects Seller capabilities.

### **6.6.2 Functional Requirements**

**NS-SEL-053 — Seller Verification Approval**

The system shall allow an authorised reviewer to approve a Seller verification application.

**NS-SEL-054 — Approval Recording**

Upon approval, the system shall record:

* Seller identity.  
* Verification decision.  
* Decision date and time.  
* Authorised reviewer.  
* Applicable verification category.  
* Other relevant decision metadata.

**NS-SEL-055 — Seller Approval Notification**

The system shall notify the Seller when verification is approved.

**NS-SEL-056 — Publication Eligibility**

A Seller whose verification is approved and whose other applicable requirements are satisfied shall become eligible to publish product listings, subject to plan entitlements and other platform restrictions.

**NS-SEL-057 — Verification Rejection**

The system shall allow an authorised reviewer to reject a verification application.

**NS-SEL-058 — Rejection Reason**

The system shall require an appropriate reason or reason category to be recorded when rejecting a verification application.

**NS-SEL-059 — Rejection Notification**

The system shall communicate the rejection decision and permitted next steps to the Seller.

**NS-SEL-060 — Resubmission or Review**

Where permitted by platform policy, the system shall provide an appropriate process for a rejected Seller to correct information, resubmit verification or request a review.

**NS-SEL-061 — Approval Status Enforcement**

The system shall prevent Sellers without approved verification from publishing their first product listing.

**NS-SEL-062 — Verification Badge**

The system shall support an appropriate Seller verification indicator where approved for public presentation.

### **6.6.3 Business Rules**

1. Verification approval is a prerequisite for first product publication.  
2. Verification approval does not automatically activate a paid subscription.  
3. Verification approval does not guarantee product authenticity, quality, Seller reliability or fulfilment performance.  
4. A rejected Seller shall not be treated as verified.  
5. A Seller may be required to provide additional evidence before approval.  
6. The platform shall maintain an auditable record of approval and rejection decisions.

**Important distinction:** Any public Seller badge associated with activated Seller capabilities shall not be represented as a guarantee of quality or authenticity. Verification status and Seller capability status must remain distinct in the system.

---

## **6.7 Seller Subscription Plans**

### **6.7.1 Purpose**

This section defines the subscription plans through which Sellers obtain access to different levels of listing and business-management capabilities.

The subscription model is intended to provide Sellers with progressively greater marketplace capacity as their businesses grow.

### **6.7.2 Approved Subscription Plans**

The system shall support the following approved plans:

| Entitlement | Starter | Traction | Growth | Growth Plus |
| ----- | ----- | ----- | ----- | ----- |
| Monthly price | Free | ₦4,500 | ₦35,000 | ₦250,000 |
| Maximum active listings | 1 | 3 | 5 | 20 |
| Monthly listing publications | 3 | 10 | 25 | 100 |
| Product categories | 1 | 3 | 10 | All |
| Listing duration | 10 days | 10 days | 10 days | 10 days |
| Images per listing | 6 | 6 | 6 | 6 |
| Videos per listing | 0 | 1 | 3 | 5 |
| Team-member seats | Not included | Not included | Not included | Maximum 5 |

The Starter plan is free. The other plans are paid monthly subscriptions.

### **6.7.3 Functional Requirements**

**NS-SEL-063 — Subscription Plan Catalogue**

The system shall display the available Seller subscription plans and their applicable entitlements.

**NS-SEL-064 — Plan Comparison**

The system shall allow Sellers to compare plan prices, listing limits and other relevant entitlements.

**NS-SEL-065 — Plan Information**

Each plan shall have a clearly identifiable:

* Plan name.  
* Price.  
* Billing interval.  
* Listing allowance.  
* Active listing limit.  
* Category allowance.  
* Media allowance.  
* Other applicable entitlements.

**NS-SEL-066 — Plan Configuration**

The system shall maintain subscription plan definitions and entitlements in a controlled configuration structure.

**NS-SEL-067 — Plan Versioning**

The system shall preserve sufficient historical information about plan versions and entitlement changes to correctly interpret existing subscriptions and historical billing records.

**NS-SEL-068 — Current Plan Display**

The Seller Dashboard shall display the Seller's current subscription plan and relevant subscription status.

**NS-SEL-069 — Plan Entitlement Visibility**

The system shall make the Seller's applicable plan entitlements accessible through the subscription interface.

### **6.7.4 Business Rules**

1. The Starter plan is free.  
2. Traction costs ₦4,500 per month.  
3. Growth costs ₦35,000 per month.  
4. Growth Plus costs ₦250,000 per month.  
5. Subscription plans are independent of Scout functionality.  
6. Seller subscription does not automatically establish verification.  
7. Subscription entitlements shall be enforced consistently across the Seller Dashboard, listing-management interfaces and relevant backend services.  
8. Plan changes shall not silently alter historical subscription or transaction records.

---

## **6.8 Subscription Purchase**

### **6.8.1 Purpose**

This section defines how a Seller selects and pays for a paid subscription plan.

### **6.8.2 Functional Requirements**

**NS-SEL-070 — Subscription Selection**

The system shall allow an eligible Seller to select an available subscription plan.

**NS-SEL-071 — Subscription Purchase Summary**

Before payment, the system shall display:

* Selected plan.  
* Subscription price.  
* Billing interval.  
* Applicable entitlements.  
* Payment amount.  
* Relevant subscription terms.

**NS-SEL-072 — Subscription Payment Initiation**

The system shall initiate subscription payment through an approved payment integration.

**NS-SEL-073 — Payment Confirmation**

The system shall confirm subscription payment using authoritative server-side payment verification.

A browser redirect or client-side success message alone shall not constitute proof of successful payment.

**NS-SEL-074 — Subscription Activation**

The system shall activate the paid subscription after successful payment confirmation.

**NS-SEL-075 — Subscription Record**

The system shall create an authoritative subscription record containing relevant information, including:

* Seller identity.  
* Selected plan.  
* Subscription price.  
* Payment reference.  
* Subscription start date.  
* Subscription expiry or renewal date.  
* Subscription status.

**NS-SEL-076 — Failed Payment Handling**

Where payment fails or cannot be confirmed, the system shall not activate the paid subscription.

**NS-SEL-077 — Duplicate Payment Protection**

The system shall implement appropriate idempotency and reconciliation controls to prevent duplicate subscription activation or duplicate billing records.

**NS-SEL-078 — Subscription Purchase Notification**

The system shall notify the Seller when a subscription purchase is successfully completed or fails.

### **6.8.3 Business Rules**

1. A paid subscription becomes active only after successful payment confirmation.  
2. Subscription activation shall be recorded independently of Seller verification.  
3. A Seller who has paid but has not completed mandatory verification shall remain unable to publish their first listing.  
4. Subscription payment records shall be linked to the relevant Seller and subscription period.  
5. The platform shall not rely solely on payment-provider redirects to determine payment success.  
6. Subscription payment and renewal processing shall use approved payment-provider capabilities and applicable commercial arrangements.

---

## **6.9 Subscription Renewal**

### **6.9.1 Purpose**

This section defines how Seller subscriptions continue beyond their current paid period.

### **6.9.2 Functional Requirements**

**NS-SEL-079 — Subscription Renewal Management**

The system shall support renewal of paid Seller subscriptions.

**NS-SEL-080 — Renewal Date Tracking**

The system shall maintain the next applicable renewal date for each active paid subscription.

**NS-SEL-081 — Renewal Payment**

Where recurring payment is enabled and authorised, the system shall initiate renewal payment according to the approved billing arrangement.

**NS-SEL-082 — Renewal Confirmation**

The system shall verify renewal payment server-side before recording successful renewal.

**NS-SEL-083 — Renewal Period Extension**

Following successful renewal, the system shall extend the subscription entitlement period according to the applicable billing cycle.

**NS-SEL-084 — Renewal Failure**

Where renewal payment fails, the system shall record the failure and apply the relevant subscription grace-period rules.

**NS-SEL-085 — Renewal Notification**

The system shall notify Sellers about relevant upcoming renewals, successful renewals and failed renewal attempts.

**NS-SEL-086 — Renewal History**

The system shall maintain a history of subscription renewal attempts and outcomes.

### **6.9.3 Business Rules**

1. Paid Seller subscriptions operate on monthly billing periods.  
2. A successful renewal extends the applicable subscription period.  
3. Failed renewal shall not be represented as successful payment.  
4. Renewal failures shall trigger the applicable grace-period process.  
5. Subscription renewal records shall remain available for financial reconciliation and customer support.  
6. Recurring billing shall only be implemented through payment-provider capabilities and payment authorisations approved for production use.

---

## **6.10 Subscription Upgrade**

### **6.10.1 Purpose**

This section defines how a Seller moves from a lower subscription plan to a higher plan.

### **6.10.2 Functional Requirements**

**NS-SEL-087 — Upgrade Availability**

The system shall allow eligible Sellers to select an available higher subscription plan.

**NS-SEL-088 — Upgrade Comparison**

The system shall display the differences between the Seller's current plan and the proposed upgraded plan.

**NS-SEL-089 — Upgrade Payment Summary**

Before confirming an upgrade, the system shall display the applicable payment amount and relevant billing information.

**NS-SEL-090 — Upgrade Payment Processing**

The system shall process any required upgrade payment through an approved payment integration.

**NS-SEL-091 — Immediate Upgrade Activation**

Upon successful payment confirmation, the system shall activate the upgraded plan immediately.

**NS-SEL-092 — Upgrade Entitlement Application**

The system shall apply the upgraded plan's entitlements immediately following successful upgrade activation.

**NS-SEL-093 — Upgrade Record**

The system shall record the previous plan, new plan, effective date, payment reference and relevant billing adjustments.

**NS-SEL-094 — Upgrade Notification**

The system shall notify the Seller when the upgrade is successfully completed.

### **6.10.3 Business Rules**

1. Upgrades take effect immediately after successful payment.  
2. New entitlements shall become available immediately after upgrade activation.  
3. The system shall prevent duplicate upgrade processing.  
4. Any proration, credit or billing adjustment rules must follow the approved subscription billing policy and shall not be invented by the user interface.  
5. Upgrade history shall remain auditable.

---

## **6.11 Subscription Downgrade**

### **6.11.1 Purpose**

This section defines how a Seller moves from a higher subscription plan to a lower plan.

### **6.11.2 Functional Requirements**

**NS-SEL-095 — Downgrade Availability**

The system shall allow eligible Sellers to request a lower subscription plan.

**NS-SEL-096 — Downgrade Impact Summary**

Before confirming a downgrade, the system shall explain the expected effects on:

* Maximum active listings.  
* Monthly publication allowance.  
* Product category allowance.  
* Video allowance.  
* Team-member seats, where applicable.  
* Other affected entitlements.

**NS-SEL-097 — Downgrade Scheduling**

The system shall schedule an approved downgrade to take effect at the end of the current paid subscription period.

**NS-SEL-098 — Downgrade Confirmation**

The system shall communicate the scheduled effective date and expected entitlement changes.

**NS-SEL-099 — Downgrade Record**

The system shall maintain a record of the current plan, requested plan, effective date and relevant changes.

**NS-SEL-100 — Downgrade Entitlement Enforcement**

At the effective downgrade date, the system shall apply the entitlements of the new plan.

**NS-SEL-101 — Excess Listing Handling**

Where a downgrade results in the Seller exceeding the new plan's maximum active listing allowance, the system shall suspend excess listings rather than delete them.

**NS-SEL-102 — Downgrade Notification**

The system shall notify the Seller when a downgrade is scheduled and when it takes effect.

### **6.11.3 Business Rules**

1. Downgrades take effect at the end of the current paid subscription period.  
2. A requested downgrade shall not immediately remove the Seller's current paid entitlements.  
3. Excess active listings resulting from a downgrade shall be suspended, not deleted.  
4. Suspended listings shall retain their underlying records and historical referral, order and transaction associations.  
5. The system shall communicate relevant entitlement reductions before the downgrade takes effect.  
6. The exact selection and prioritisation rules for determining which listings are suspended shall be defined in Module 8 and the relevant technical design.

---

## **6.12 Subscription Expiry**

### **6.12.1 Purpose**

This section defines how the platform handles the end of a Seller's subscription period.

### **6.12.2 Functional Requirements**

**NS-SEL-103 — Subscription Expiry Tracking**

The system shall track the expiry date of each paid subscription.

**NS-SEL-104 — Expiry Detection**

The system shall detect when a subscription reaches the end of its applicable paid period without a successful renewal.

**NS-SEL-105 — Expired Subscription Status**

The system shall update the subscription status when the paid period ends and the applicable renewal conditions are not satisfied.

**NS-SEL-106 — Expiry Notification**

The system shall notify the Seller when their subscription expires.

**NS-SEL-107 — Expiry Entitlement Handling**

The system shall apply the relevant entitlement restrictions when a subscription expires, subject to the approved grace-period rules.

**NS-SEL-108 — Expiry History**

The system shall retain the historical subscription record and its expiry information.

### **6.12.3 Business Rules**

1. Subscription expiry does not delete the Seller's account or Seller Profile.  
2. Subscription expiry does not automatically close the user's Scout Account.  
3. Subscription expiry does not erase historical listings, orders, referrals, commissions or financial records.  
4. The platform shall apply the applicable grace-period arrangements before final subscription-related entitlement restrictions.  
5. Subscription expiry and Seller account suspension are separate events.

---

## **6.13 Subscription Grace Period**

### **6.13.1 Purpose**

This section defines the additional period granted to Sellers following an unsuccessful subscription renewal.

The grace period provides Sellers with an opportunity to resolve payment issues without immediate loss of their subscription-related capabilities.

### **6.13.2 Approved Grace Period**

The approved subscription renewal grace period is **seven calendar days**.

### **6.13.3 Functional Requirements**

**NS-SEL-109 — Grace Period Initiation**

The system shall initiate the applicable grace period when a paid subscription reaches its renewal point without successful renewal.

**NS-SEL-110 — Grace Period Duration**

The system shall apply a seven-calendar-day grace period.

**NS-SEL-111 — Grace Period Status**

The system shall maintain an identifiable subscription grace-period status.

**NS-SEL-112 — Grace Period Notification**

The system shall notify the Seller that the subscription has entered the grace period.

**NS-SEL-113 — Grace Period Renewal Access**

The system shall allow the Seller to resolve the outstanding renewal payment during the grace period.

**NS-SEL-114 — Successful Payment During Grace Period**

Where renewal payment is successfully completed during the grace period, the system shall restore or continue the applicable paid subscription entitlements according to the subscription billing rules.

**NS-SEL-115 — Grace Period Expiry**

Where renewal remains unsuccessful after the seven-calendar-day grace period, the system shall apply the applicable expired-subscription restrictions.

**NS-SEL-116 — Grace Period Tracking**

The system shall record the beginning and end of the grace period and relevant payment attempts.

### **6.13.4 Business Rules**

1. The grace period lasts seven calendar days.  
2. The grace period follows unsuccessful subscription renewal.  
3. The grace period does not constitute a new paid subscription period.  
4. Successful renewal during the grace period shall restore the applicable paid entitlement status.  
5. Failure to renew within the grace period shall trigger the applicable expired-subscription restrictions.  
6. The system shall not silently extend the grace period beyond the approved duration without an authorised policy change.

---

## **6.14 Subscription Cancellation**

### **6.14.1 Purpose**

This section defines how a Seller requests cancellation of a paid subscription and how the platform manages the resulting subscription status.

### **6.14.2 Functional Requirements**

**NS-SEL-117 — Cancellation Access**

The system shall provide Sellers with an accessible option to initiate subscription cancellation.

**NS-SEL-118 — Cancellation Confirmation**

The system shall request confirmation before processing a cancellation request.

**NS-SEL-119 — Cancellation Acknowledgement**

The system shall confirm when a cancellation request has been successfully recorded.

**NS-SEL-120 — Cancellation Record**

The system shall record the cancellation request, date and time, affected subscription and relevant status.

**NS-SEL-121 — Cancellation Notification**

The system shall notify the Seller of the cancellation outcome and any relevant effective date.

**NS-SEL-122 — Subscription Cancellation History**

The system shall preserve subscription cancellation records for support, audit and financial reconciliation.

### **6.14.3 Business Rules**

1. Cancellation of a subscription is distinct from closure of the Seller Account.  
2. Cancellation shall not automatically close the user's NairaScout identity or Scout Account.  
3. Cancellation shall not delete historical listings, orders, referrals or financial records.  
4. The exact effective timing of cancellation, including treatment of prepaid subscription time, shall follow the approved billing policy.  
5. Cancellation shall not automatically imply a refund of an already-paid subscription amount.  
6. The platform shall communicate the effective cancellation date and any remaining entitlement period clearly.

**Implementation decision still required:** The precise cancellation effective-date policy and treatment of any prepaid unused subscription period must be finalised before subscription cancellation is implemented for production. The system shall support the approved policy once confirmed.

---

## **6.15 Plan Entitlement Enforcement**

### **6.15.1 Purpose**

This section defines how the platform applies subscription-plan entitlements to Seller activities.

Entitlement enforcement ensures that Sellers receive the capabilities associated with their current plan and that plan restrictions are applied consistently.

### **6.15.2 Functional Requirements**

**NS-SEL-123 — Entitlement Engine**

The system shall maintain an authoritative mechanism for determining a Seller's current subscription entitlements.

**NS-SEL-124 — Active Listing Limit**

The system shall enforce the maximum number of active listings permitted under the Seller's current plan.

**NS-SEL-125 — Monthly Publication Allowance**

The system shall enforce the monthly listing publication allowance applicable to the Seller's plan.

**NS-SEL-126 — Product Category Allowance**

The system shall enforce the maximum number of product categories permitted under the Seller's current plan.

**NS-SEL-127 — Image Allowance**

The system shall enforce the maximum of six images per listing across all approved plans.

**NS-SEL-128 — Video Allowance**

The system shall enforce the applicable video allowance:

* Starter: no video.  
* Traction: one video per listing.  
* Growth: three videos per listing.  
* Growth Plus: five videos per listing.

**NS-SEL-129 — Listing Duration**

The system shall enforce the approved listing duration of ten calendar days.

**NS-SEL-130 — Entitlement Validation**

The system shall validate relevant plan entitlements before permitting an action that consumes or depends on an entitlement.

**NS-SEL-131 — Entitlement Feedback**

Where an action is blocked by a plan restriction, the system shall explain the applicable limit and identify the relevant upgrade option where appropriate.

**NS-SEL-132 — Entitlement Consistency**

Entitlements shall be enforced consistently through the user interface, server-side application services and relevant background processes.

**NS-SEL-133 — Entitlement Configuration**

The system shall support controlled management of subscription entitlements without requiring unrelated application logic to be rewritten for every plan adjustment.

**NS-SEL-134 — Entitlement Auditability**

The system shall preserve sufficient information to determine which plan and entitlement rules applied to a Seller at a given time.

### **6.15.3 Business Rules**

1. The Starter plan allows one active listing and three monthly listing publications.  
2. The Traction plan allows three active listings and ten monthly listing publications.  
3. The Growth plan allows five active listings and twenty-five monthly listing publications.  
4. The Growth Plus plan allows twenty active listings and one hundred monthly listing publications.  
5. Category allowances are one, three, ten and all available categories respectively.  
6. Each listing may contain up to six images.  
7. Listing video allowances are plan-dependent.  
8. Every listing has a ten-calendar-day duration.  
9. Republishing an expired listing consumes another publication allowance.  
10. Ordinary listing edits do not consume another publication allowance.  
11. Downgrade-related excess listings are suspended, not deleted.  
12. Plan entitlement enforcement shall not erase historical transactions or financial records.

---

## **6.16 Seller Team Accounts**

### **6.16.1 Purpose**

This section defines how eligible Sellers provide controlled access to their Seller operations through additional team-member accounts.

Team accounts are intended to support businesses that need more than one authorised person to manage their NairaScout Seller activities.

### **6.16.2 Approved Plan Entitlement**

The Growth Plus plan includes a maximum of five team-member seats.

The team-seat entitlement is not included in the Starter, Traction or Growth plans.

### **6.16.3 Functional Requirements**

**NS-SEL-135 — Team Account Management**

The system shall provide an appropriate interface for eligible Sellers to manage team-member access.

**NS-SEL-136 — Team Seat Enforcement**

The system shall enforce the maximum of five team-member seats under the Growth Plus plan.

**NS-SEL-137 — Team Invitation**

The system shall allow an authorised Seller account administrator to invite eligible users to join the Seller's team.

**NS-SEL-138 — Team Invitation Acceptance**

The system shall require invited users to accept the invitation before receiving team access.

**NS-SEL-139 — Existing User Identity**

A team member shall access NairaScout through their own registered user identity.

The system shall not require a team member to share the Seller's login credentials.

**NS-SEL-140 — Team Membership Records**

The system shall maintain records of team membership, invitations, acceptance and removal.

**NS-SEL-141 — Team Permissions**

The system shall support controlled assignment of permissions to team members.

**NS-SEL-142 — Team Access Revocation**

An authorised Seller administrator shall be able to revoke a team member's access.

**NS-SEL-143 — Team Activity Audit**

The system shall record relevant team-member actions performed on behalf of the Seller.

**NS-SEL-144 — Team Seat Availability**

The system shall display the Seller's total team-seat allowance and the number of seats currently occupied.

**NS-SEL-145 — Team Access Enforcement**

The system shall prevent team members from accessing Seller resources or performing actions outside their assigned permissions.

### **6.16.4 Business Rules**

1. Only the Growth Plus plan includes team-member seats.  
2. Growth Plus supports a maximum of five team-member seats.  
3. Each team member uses their own NairaScout identity.  
4. Team access shall not require credential sharing.  
5. Team-member permissions shall be controlled by authorised Seller account administrators.  
6. Team membership shall not transfer ownership of the Seller Account.  
7. Removing a team member shall revoke their future access but shall not delete historical actions they performed.  
8. Team access shall be subject to the Seller's current subscription entitlements.  
9. If a Seller downgrades from Growth Plus, team access shall be adjusted according to the new plan's entitlements.  
10. The precise treatment of existing team members following downgrade shall be communicated before the downgrade takes effect.

### **6.16.5 Implementation Considerations**

The following details shall be finalised in the relevant UX, technical design and access-control modules:

* Exact team-member roles.  
* Default team permissions.  
* Whether team members can publish or edit listings.  
* Whether team members can access financial information.  
* Whether team members can manage subscription settings.  
* Whether a Seller can designate more than one team administrator.  
* Invitation expiry and resending rules.

The implementation shall preserve individual accountability and must not treat team members as a shared login identity.

---

## **6.17 Seller Account Suspension**

### **6.17.1 Purpose**

This section defines how Seller capabilities may be suspended or restricted when necessary to protect Buyers, Scouts, Sellers and the integrity of the NairaScout marketplace.

Seller Account suspension is distinct from ordinary subscription expiry, subscription cancellation and verification rejection.

### **6.17.2 Functional Requirements**

**NS-SEL-146 — Seller Suspension Capability**

The system shall support authorised suspension of Seller capabilities.

**NS-SEL-147 — Suspension Reasons**

The system shall support recording an appropriate reason or reason category for Seller suspension.

**NS-SEL-148 — Suspension Authority**

Only authorised personnel or approved automated enforcement processes shall be able to impose Seller suspension.

**NS-SEL-149 — Suspension Scope**

The system shall support restrictions affecting:

* Seller account access.  
* Product publication.  
* Listing management.  
* Seller team access.  
* Other Seller capabilities.

**NS-SEL-150 — Suspension Status**

The system shall maintain an identifiable Seller suspension status.

**NS-SEL-151 — Suspension Notification**

The system shall communicate relevant suspension information to the Seller, subject to legitimate investigation and security restrictions.

**NS-SEL-152 — Suspension Enforcement**

The system shall enforce Seller suspension on the server side across all applicable interfaces and APIs.

**NS-SEL-153 — Suspension History**

The system shall preserve suspension decisions, relevant reasons, dates, responsible authorities and subsequent review outcomes.

**NS-SEL-154 — Suspension Review**

The system shall support authorised review of Seller suspension decisions.

**NS-SEL-155 — Suspension Removal**

The system shall restore Seller capabilities when an authorised decision lifts the suspension, subject to any remaining restrictions.

**NS-SEL-156 — Suspension and Subscription Separation**

The system shall maintain Seller suspension status separately from subscription status.

**NS-SEL-157 — Suspension and Financial Record Preservation**

Seller suspension shall not automatically erase or invalidate existing orders, referrals, commissions, refunds, payment records or financial obligations.

**NS-SEL-158 — Buyer and Scout Protection**

The system shall support appropriate restrictions on new Seller activity while preserving access to information and processes necessary to resolve existing Buyer orders, returns, refunds and disputes.

### **6.17.3 Business Rules**

1. Seller suspension shall be distinct from subscription expiry.  
2. Seller suspension shall be distinct from verification rejection or revocation.  
3. Suspension may affect specific Seller capabilities or the entire Seller role.  
4. Suspension shall not automatically suspend unrelated Scout functionality unless a separate authorised restriction applies.  
5. Suspension shall not automatically cancel valid Buyer claims, existing orders or outstanding financial obligations.  
6. The platform shall preserve relevant records for investigation, dispute resolution, audit and legal compliance.  
7. The platform shall communicate appropriate review or appeal routes where permitted.  
8. Only authorised decisions may restore suspended Seller capabilities.

---

# **6.18 Module-Wide Requirements and Implementation Considerations**

## **6.18.1 Cross-Module Dependencies**

Module 6 depends on the following modules:

| Related Module | Dependency |
| ----- | ----- |
| Module 1 | PRD governance, traceability and change management |
| Module 2 | Product overview and functional scope |
| Module 3 | User roles, permissions and account statuses |
| Module 4 | Registration, authentication and account management |
| Module 5 | Scout and shared user-account management |
| Module 7 | Seller Dashboard and business management |
| Module 8 | Product listing management and listing entitlements |
| Module 14 | Payment processing |
| Module 17 | Commission calculation |
| Module 19 | Seller financial management and accounting |
| Module 20 | Notifications and communication |
| Module 21 | Trust, Safety, fraud prevention and moderation |
| Module 22 | Disputes, complaints and customer support |
| Module 24 | Platform administration and operational management |
| Module 25 | External integrations and APIs |
| Module 26 | Security, privacy and access control |
| Module 27 | Non-functional requirements |
| Module 28 | Background jobs and automated processes |

## **6.18.2 Authoritative Data Ownership**

The implementation shall maintain clear ownership of Seller and subscription records.

| Information | Authoritative Module |
| ----- | ----- |
| User identity and authentication | Module 4 |
| Scout Account and Scout Profile | Module 5 |
| Seller capability status | Module 6 |
| Seller registration information | Module 6 |
| Seller business profile | Module 6 |
| Seller verification records | Module 6 |
| Verification workflow and decisions | Module 6 |
| Subscription plans and entitlements | Module 6 |
| Subscription payments and renewal records | Module 6, integrated with Module 14 |
| Seller business operations | Module 7 |
| Product listings and publication allowances | Module 8 |
| Seller financial records | Module 19 |
| Notifications | Module 20 |
| Suspension and moderation decisions | Modules 21 and 24 |
| Permissions and access enforcement | Modules 3 and 26 |

## **6.18.3 General Security Requirements**

1. Seller verification documents shall be stored securely.  
2. Verification documents shall not be publicly accessible.  
3. Seller account permissions shall be enforced server-side.  
4. Team-member actions shall be attributable to the individual team member.  
5. Subscription payment status shall be confirmed through authoritative payment records.  
6. Subscription entitlements shall not be granted solely through client-side state.  
7. Verification and suspension decisions shall be auditable.  
8. Sensitive Seller account changes shall require appropriate authorisation.  
9. Seller financial information shall only be accessible to authorised users and personnel.  
10. Seller account and subscription records shall remain available for applicable audit, legal and financial obligations.

## **6.18.4 Background Processes**

The system shall support background processing for relevant Seller and subscription operations, including:

* Subscription renewal checks.  
* Renewal payment processing where supported.  
* Subscription expiry detection.  
* Seven-day grace-period tracking.  
* Scheduled downgrade activation.  
* Entitlement recalculation after plan changes.  
* Subscription notifications.  
* Verification workflow notifications.  
* Verification review reminders where implemented.  
* Team invitation expiry and access management.  
* Suspension expiry or review reminders where applicable.

All background processes affecting subscription status, entitlements or Seller access shall be auditable and designed to avoid duplicate or conflicting execution.

## **6.18.5 Items Requiring Technical Design or Further Policy Confirmation**

The following details are not newly approved business rules and shall be resolved through the appropriate technical design or controlled policy process:

1. Exact mandatory registration fields for individual and business Sellers.  
2. Exact identity and business verification documents required for each Seller classification.  
3. Whether verification uses external identity-verification providers in addition to manual review.  
4. Verification review service-level targets.  
5. Exact rules for verification resubmission and appeal limits.  
6. Whether Seller subscription payments support automatic recurring charges or require manual renewal in the initial release.  
7. Subscription proration and credit calculation for upgrades.  
8. Exact cancellation effective-date and prepaid-period treatment.  
9. Exact subscription-expiry restrictions during and after the seven-day grace period.  
10. The order in which excess listings are suspended following a downgrade.  
11. The exact monthly publication allowance reset date and calculation method.  
12. The precise definition of a listing publication event for entitlement consumption.  
13. The detailed permissions available to Seller team members.  
14. The treatment of existing team members following a Growth Plus downgrade.  
15. The exact interaction between Seller suspension, active listings and existing orders.

These matters shall be resolved without contradicting the approved Blueprint. Where a decision materially changes an approved business rule, the change-management process in Module 1 shall apply.

We resolve Module 6.18.5 through a combination of **specific operational policies and configurable implementation rules**. The objective should be to make Seller onboarding, verification and subscription management predictable without introducing unnecessary friction or contradicting the approved Blueprint.

Below are our decisions for all 15 items.

# **Resolutions for Module 6.18.5**

## **1\. Mandatory registration fields for individual and business Sellers**

We’ll separate mandatory registration information from information required later for verification and payout.

### **Individual Seller**

Mandatory fields:

* Legal first and last names.  
* Email address.  
* Phone number.  
* Country.  
* State.  
* Local Government Area.  
* Business or operating address.  
* Seller display/business name, if different from legal name.  
* Seller classification: Individual.

### **Business Seller**

Mandatory fields:

* Registered business name.  
* Business type: Business Name, Limited Liability Company, or other approved legal classification.  
* Country of registration.  
* State and business address.  
* Business email address.  
* Business phone number.  
* Name and contact details of the authorised representative.  
* Seller classification: Business.

**Decision:** Collect only information necessary to establish the Seller profile at registration. Collect identity documents, corporate documents and other verification evidence through the separate verification workflow.

**Priority:** MVP.

## **2\. Identity and business verification documents**

We’ll go with a proportionate document matrix rather than requiring every Seller to submit the same documents.

### **Individual Sellers**

Accept one government-issued identity document from an approved list:

* National Identification Number (NIN) evidence.  
* International passport.  
* Nigerian driver's licence.  
* Permanent Voter's Card, where acceptable under the verification process.

Additional evidence may include:

* A recent photograph or selfie.  
* A liveness check, where supported.  
* Proof of address, only where reasonably required.

### **Business Name Sellers**

Require:

* CAC Business Name Registration Certificate.  
* Evidence of the proprietor's identity.  
* Evidence that the applicant is the proprietor or authorised representative.  
* Additional business-address evidence where necessary.

### **Limited Liability Company Sellers**

Require:

* CAC Certificate of Incorporation.  
* Relevant CAC company-status or registration information.  
* Evidence of the authorised representative's authority.  
* Identity evidence for the authorised representative.  
* Beneficial ownership or director information where required by the applicable verification process.

**Important safeguards:**

* Do not require every director to complete the entire verification process unless a legal, risk or provider requirement justifies it.  
* Do not make bank account details a substitute for identity verification.  
* Keep verification documents private and inaccessible to ordinary Sellers and their team members.  
* Establish appropriate retention and deletion rules for identity documents.

**Decision:** Implement a configurable document matrix by Seller classification. This allows requirements to change without redesigning the entire verification system.

**Priority:** MVP.

## **3\. External identity-verification providers**

We’ll go with a **hybrid verification model**:

1. Automated document and information checks where supported.  
2. External identity verification for identity matching and other supported checks.  
3. Manual review for exceptions, inconsistencies, higher-risk applications and cases requiring human judgement.

The platform should not depend exclusively on an external provider. Provider outages or unavailable services must not make manual verification impossible.

The verification system should also support:

* Provider response tracking.  
* Verification evidence and timestamps.  
* Failed verification reasons.  
* Manual overrides by authorised reviewers.  
* Audit logs for every verification decision.

Do not select a provider solely on the basis of its advertised API. Evaluate Nigerian coverage, supported documents, data protection, pricing, reliability and integration requirements.

**Decision:** Design the integration layer to be provider-neutral, then select and approve a provider before commercial launch. Manual verification should remain available.

**Priority:** MVP hybrid workflow; provider integration subject to selection and approval.

## **4\. Verification review service-level targets**

We’ve decided to go with the following operational targets:

| Activity | Target |
| ----- | ----- |
| Submission acknowledgement | Immediate |
| Initial review | Within 2 business days |
| Request for additional information | Within 2 business days of review |
| Review after additional information is supplied | Within 2 business days |
| Escalated review | Within 5 business days |
| Notification of final decision | Immediately after decision |

These should be service targets rather than unconditional guarantees.

The review clock should start when the Seller submits a complete application. It should pause while the platform is waiting for information or action from the Seller or an external provider.

**Decision:** Adopt these targets and display the verification status and any outstanding action in the Seller Dashboard.

**Priority:** MVP.

## **5\. Verification resubmission and appeal limits**

We’ve decided:

* A rejected Seller may correct deficiencies and resubmit.  
* Allow up to three resubmissions for the same application before requiring administrative review.  
* A Seller may appeal a rejection within 14 calendar days of receiving the decision.  
* Allow one formal appeal per rejection.  
* Appeals should be reviewed by an authorised person who did not make the original decision, where operationally possible.  
* A new application may be required where the Seller's legal identity or business classification materially changes.

The system should distinguish:

* Rejected — correctable.  
* Rejected — prohibited or ineligible.  
* More information required.  
* Suspended pending investigation.  
* Verification revoked.

A Seller must not be allowed to bypass a rejection by creating multiple accounts or repeatedly submitting substantially identical applications.

**Decision:** Adopt three resubmissions and one appeal within 14 calendar days, subject to authorised administrative escalation.

**Priority:** MVP.

## **6\. Automatic recurring charges or manual subscription renewal**

**Manual renewal for the initial release**, with automatic recurring billing deferred.

Reasons:

* It avoids making the initial subscription system dependent on recurring-payment functionality that may not yet be available or approved through Bachs Connect.  
* It gives Sellers control over renewal.  
* It simplifies failed-payment handling.  
* It reduces the risk of unintended charges.

The initial system should support:

* Renewal reminders.  
* A clear renewal date.  
* Manual payment initiation.  
* Server-side payment confirmation.  
* Subscription activation only after confirmed successful payment.  
* A record of renewal attempts and outcomes.

Automatic recurring billing can be introduced later if Bachs supports the required functionality and the applicable terms, authorisations and cancellation controls have been approved.

**Priority:** Manual renewal MVP; automatic recurring billing Post-MVP.

## **7\. Subscription proration and upgrade credit**

The Blueprint approves immediate upgrades following successful payment. I recommend prorating the price difference for the unused portion of the existing subscription period.

Example:

A Seller has Traction at ₦4,500 per month and upgrades to Growth at ₦35,000 with 15 days remaining in a 30-day billing period.

The upgrade charge is:

₦35,000 − ₦4,500 \= ₦30,500.

Prorated charge:

₦30,500 × 15 ÷ 30 \= **₦15,250**.

Recommended rules:

* Calculate the difference between the new and existing plan prices.  
* Apply the unused-period proportion.  
* Use calendar-day proration based on the actual billing period.  
* Round the final amount to the nearest kobo.  
* Activate upgraded entitlements only after successful payment.  
* Preserve the existing subscription renewal date.  
* Record the calculation and payment as auditable subscription transactions.

We do not issue cash refunds or wallet credits for ordinary subscription upgrades.

**Priority:** MVP.

## **8\. Subscription cancellation and prepaid-period treatment**

The cancellation stops future renewal but does not immediately terminate an already-paid subscription.

Rules:

* A Seller may cancel renewal at any time.  
* Cancellation becomes effective at the end of the current paid subscription period.  
* Existing plan entitlements remain available until that date.  
* No automatic refund is issued for unused prepaid time.  
* The Seller can continue using Scout functionality independently of Seller subscription cancellation.  
* The Seller may reactivate or renew before the paid period ends.  
* Cancellation does not cancel existing orders, returns, disputes, refunds or financial obligations.

Exceptions for erroneous charges, duplicate payments, platform errors or mandatory legal requirements should follow the applicable refund policy.

**Priority:** MVP.

## **9\. Subscription-expiry restrictions during and after the seven-day grace period**

The Blueprint approves a seven-calendar-day grace period. I recommend the following precise treatment.

### **During the seven-day grace period**

* Existing plan entitlements remain temporarily available.  
* Existing published listings remain active if otherwise eligible.  
* Sellers may manage existing listings and orders.  
* Sellers may fulfil orders and respond to Buyer complaints.  
* Sellers receive renewal reminders.  
* No new plan entitlements are granted merely because the grace period exists.  
* Renewal restores the normal paid subscription status after payment confirmation.

### **After the grace period**

If payment remains unsuccessful:

* The Seller transitions to the Starter plan.  
* The Starter plan's entitlement limits apply.  
* Excess active listings are suspended according to the downgrade rules.  
* Publication allowance is limited to the Starter entitlement.  
* Team-member access is disabled if the Seller no longer has a plan with team seats.  
* Existing orders and financial obligations remain unaffected.  
* The Seller retains Scout functionality.

This is preferable to suspending the entire Seller account because subscription expiry is a commercial entitlement issue, not necessarily a trust or safety issue.

**Priority:** MVP.

## **10\. Order in which excess listings are suspended after downgrade**

We’ve decided to go with a Seller-controlled selection process.

When a downgrade would leave the Seller with more active listings than the new plan permits:

1. Notify the Seller before the downgrade takes effect.  
2. Allow the Seller to select which listings to retain.  
3. Suspend the remaining listings when the downgrade becomes effective.  
4. If the Seller makes no selection by the effective date, retain the most recently published eligible listings up to the new plan limit.  
5. Suspend the older excess listings.

For example, if a Seller downgrades from Growth (five active listings) to Traction (three active listings), the Seller can choose three listings to retain.

The other two are suspended, not deleted.

Suspended listings retain their:

* Listing history.  
* Product information.  
* Referral history.  
* Attribution records.  
* Historical orders.  
* Financial records.

**Priority:** MVP.

This is consistent with the downgrade decision already adopted under Module 8.22.

## **11\. Monthly publication allowance reset**

We’ve decided to go with a calendar-month reset using Africa/Lagos time.

| Plan | Monthly publication allowance |
| ----- | ----- |
| Starter | 3 |
| Traction | 10 |
| Growth | 25 |
| Growth Plus | 100 |

Rules:

* Reset at 00:00 on the first day of each calendar month.  
* Use Africa/Lagos to determine the calendar boundary.  
* Store event timestamps in UTC.  
* Unused publication allowances do not roll over.  
* A successful publication consumes one allowance.  
* Failed publication attempts do not consume allowances.  
* Ordinary listing edits do not consume allowances.  
* Republishing an expired listing consumes another allowance.  
* Withdrawing a published listing does not restore its consumed allowance.

An upgrade should apply the new plan's publication entitlement without creating duplicate allowance grants or unexpectedly resetting the monthly cycle.

**Priority:** MVP.

## **12\. Definition of a listing publication event**

We define a publication event as:

A successful transition of a product listing from an unpublished state into a publicly published and purchasable state, following all applicable entitlement, validation and moderation requirements.

The following should consume an allowance:

* First successful publication of a listing.  
* Successful republication after expiry.

The following should not consume an allowance:

* Saving a draft.  
* Editing a published listing.  
* Changing stock quantity.  
* Changing price.  
* Reordering images.  
* Failed publication attempts.  
* Submission for moderation where publication has not yet been approved.

If a listing is submitted for moderation and approved later, the allowance should be consumed when it actually becomes published, not when it enters the moderation queue.

Every publication event should have a unique identifier and be recorded against the Seller's subscription and monthly allowance period.

**Priority:** MVP.

## **13\. Detailed permissions available to Seller team members**

We’ve decided to go with a role-based permission model with individual user accounts and no shared credentials.

The Business Owner remains the highest authority.

| Permission | Business Owner | Business Admin | Product Manager | Order Manager | Finance Manager | Analyst/Viewer |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| View dashboard | Yes | Yes | Yes | Yes | Yes | Yes |
| Manage business profile | Yes | Yes\* | No | No | No | No |
| Create/edit listings | Yes | Yes | Yes | No | No | No |
| Publish/withdraw listings | Yes | Yes\* | Yes\* | No | No | No |
| Manage inventory | Yes | Yes | Yes | Limited | No | No |
| View orders | Yes | Yes | Limited | Yes | Limited | Aggregate |
| Update fulfilment status | Yes | Yes\* | No | Yes | No | No |
| Respond to order complaints | Yes | Yes\* | No | Yes\* | No | No |
| View referral analytics | Yes | Yes | Aggregate | Aggregate | Aggregate | Aggregate |
| View financial summaries | Yes | Permission-based | No | No | Yes | Aggregate only |
| Manage payouts | Yes | Permission-based | No | No | Permission-based | No |
| Manage team members | Yes | Permission-based | No | No | No | No |
| Manage subscription | Yes | Permission-based | No | No | No | No |
| Suspend Seller account | No | No | No | No | No | No |

\* These permissions should be individually configurable by the Business Owner, subject to platform restrictions.

Additional safeguards:

* Business Owner cannot delegate ownership.  
* Team members cannot access another Seller's data.  
* Financial permissions must be separate from general administrative permissions.  
* Access to payout destinations and sensitive financial operations must be separately authorised.  
* Business Owner can revoke team access immediately.  
* Team access changes must be logged.  
* Sensitive actions should require re-authentication where appropriate.

The final role matrix must be reconciled with Module 3 (User Types, Roles and Permissions), Module 6.16 (Seller Team Accounts) and Module 26 (Security, Privacy and Access Control).

**Priority:** MVP.

## **14\. Existing team members following a Growth Plus downgrade**

The Blueprint grants Growth Plus up to five team-member seats. Other plans do not currently include team-member seats.

We’ve decided:

* The Business Owner's account remains active.  
* When the downgrade becomes effective, all team-member seats become unavailable.  
* Existing team-member accounts are not deleted.  
* Existing invitations are revoked or marked inactive.  
* Team-member sessions and access permissions for that Seller are revoked.  
* The Business Owner retains access to all business records.  
* If the Seller later upgrades to Growth Plus, the Owner may reactivate eligible team members or invite new ones.  
* Historical actions performed by former team members remain in the audit history.

We do not silently select one or more team members to retain after downgrade because the lower plans have no approved team-seat entitlement.

**Priority:** MVP.

## **15\. Interaction between Seller suspension, active listings and existing orders**

This needs a particularly clear distinction between subscription expiry, voluntary Seller controls and platform-imposed suspension.

We’ll go with three separate mechanisms:

### **A. Subscription expiry**

* Apply the grace-period and downgrade rules in Item 9\.  
* Suspend excess listings where necessary.  
* Do not automatically cancel existing orders.  
* Preserve the Seller's obligations.

### **B. Seller-initiated temporary pause**

* Prevent new purchases from the Seller's active listings.  
* Keep existing orders, returns and disputes accessible.  
* Allow the Seller to resume purchases when ready.  
* Do not automatically suspend the Seller's entire account.

### **C. Platform-imposed Seller suspension**

When the platform suspends a Seller for verification, safety, fraud, legal or other authorised reasons:

* Block new purchases from affected listings.  
* Hide or mark listings as unavailable according to the suspension reason.  
* Preserve listing, referral, attribution and order histories.  
* Prevent the Seller from evading the suspension by creating another Seller profile.  
* Maintain access to existing orders to the extent necessary for fulfilment, returns, refunds and dispute resolution.  
* Permit authorised administrators to restrict particular order actions where necessary to protect Buyers or comply with law.  
* Hold or restrict financial disbursements only where authorised by the applicable policy, contractual arrangements or legal requirements.  
* Notify the Seller of the suspension and applicable review or appeal process, except where notification would compromise a legitimate investigation or legal obligation.

**Important:** Suspension must not erase the Seller's existing contractual obligations to Buyers. A Seller should not be able to avoid outstanding fulfilment, return, refund or dispute responsibilities simply because its account has been suspended.

**Priority:** MVP.

---

# **Consolidated resolution**

| No. | Decision | Resolution | Priority |
| ----- | ----- | ----- | ----- |
| 1 | Registration fields | Separate profile registration fields from verification evidence | MVP |
| 2 | Verification documents | Classification-based document matrix | MVP |
| 3 | Verification provider | Hybrid manual and external verification; provider-neutral design | MVP |
| 4 | Review SLA | Initial review within 2 business days | MVP |
| 5 | Resubmissions and appeals | Three resubmissions; one appeal within 14 days | MVP |
| 6 | Subscription renewal | Manual renewal initially | MVP |
| 7 | Upgrade proration | Prorated difference; preserve renewal date | MVP |
| 8 | Cancellation | End of paid period; no ordinary unused-period refund | MVP |
| 9 | Expiry | Seven-day grace, then Starter entitlements | MVP |
| 10 | Excess listings | Seller selection; otherwise retain most recently published | MVP |
| 11 | Allowance reset | First day of each month, 00:00 Africa/Lagos | MVP |
| 12 | Publication event | Consume allowance on successful public publication | MVP |
| 13 | Team permissions | Role-based least privilege and individual accounts | MVP |
| 14 | Growth Plus downgrade | Disable team seats; preserve accounts and audit history | MVP |
| 15 | Seller suspension | Block new purchases while preserving existing obligations | MVP |

---

# **6.19 Module Completion and Review**

Module 6 defines the functional requirements for:

* Seller Capability Activation.  
* Seller Registration.  
* Seller Profile.  
* Seller Verification.  
* Seller Verification Workflow.  
* Seller Approval and Rejection.  
* Seller Subscription Plans.  
* Subscription Purchase.  
* Subscription Renewal.  
* Subscription Upgrade.  
* Subscription Downgrade.  
* Subscription Expiry.  
* Subscription Grace Period.  
* Subscription Cancellation.  
* Plan Entitlement Enforcement.  
* Seller Team Accounts.  
* Seller Account Suspension.

The module preserves the distinction between Seller activation, verification, subscription and suspension. It also establishes the functional foundation for Seller business management and product listing operations covered in subsequent modules.

---

## **Overall decision**

We adopted all 15 decisions, with three implementation safeguards:

1. **Verification and data protection:** Identity-document requirements must be reviewed against applicable Nigerian data-protection requirements and the actual needs of the selected verification provider. Avoid collecting or retaining sensitive information without a defined purpose.  
2. **Payment integration:** Manual subscription renewal should remain the MVP approach unless Bachs explicitly confirms and approves the necessary recurring-payment functionality.  
3. **Permission consistency:** The final Seller team permissions must be reconciled across Modules 3, 6, 7 and 26 so that the same user cannot receive conflicting permissions from different modules.

One additional distinction is important: the review times, appeal limits, document matrix and subscription rules are operational policies. The technical design should make configurable what reasonably needs to change, but configuration must not become a way to bypass approved business rules.