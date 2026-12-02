# **PART 2 — ACCOUNT MANAGEMENT AND USER EXPERIENCES**

# **MODULE 7 — SELLER DASHBOARD AND BUSINESS MANAGEMENT**

This module defines the Seller's operational workspace, bringing together business information, product listings, orders, sales performance, referral performance, financial summaries, subscription information and Seller settings.

It will preserve the distinction between dashboard summaries and the authoritative records maintained by the relevant specialised modules.

## **7.1 Seller Dashboard**

### **7.1.1 Purpose**

The Seller Dashboard provides a central operational interface through which Sellers manage and monitor their business activities on NairaScout.

It serves as the Seller's primary workspace, bringing together relevant information about product listings, orders, sales, referral-generated purchases, financial performance, subscriptions and notifications.

The dashboard shall help Sellers understand their current business position and identify activities requiring attention.

### **7.1.2 Functional Requirements**

**NS-BIZ-001 — Seller Dashboard Availability**

The system shall provide a dedicated Seller Dashboard to users with eligible Seller capabilities.

**NS-BIZ-002 — Dashboard Access Control**

The system shall restrict Seller Dashboard access to the Seller account holder and authorised team members with appropriate permissions.

**NS-BIZ-003 — Dashboard Summary**

The dashboard shall display relevant summaries of:

* Seller business information.  
* Product listings.  
* Orders.  
* Sales performance.  
* Referral-generated sales performance.  
* Financial position.  
* Subscription status.  
* Notifications and outstanding actions.

**NS-BIZ-004 — Dashboard Navigation**

The dashboard shall provide navigation to the relevant Seller business-management interfaces, including:

* Business Profile.  
* Product Listings.  
* Orders.  
* Sales Performance.  
* Referral Performance.  
* Financial Management.  
* Subscription Management.  
* Notifications.  
* Seller Settings.  
* Team Management, where applicable.

**NS-BIZ-005 — Dashboard Data Accuracy**

Dashboard information shall be obtained from the authoritative records maintained by the relevant platform modules.

The dashboard shall not independently create or modify authoritative product, order, referral, financial or subscription records.

**NS-BIZ-006 — Dashboard Data Freshness**

The system shall update dashboard information according to the applicable event-processing and data-refresh requirements.

**NS-BIZ-007 — Dashboard Reporting Period**

The dashboard shall support an appropriate reporting period selector for time-dependent business information.

Supported periods should include:

* Today.  
* Last seven days.  
* Last 30 days.  
* This month.  
* Previous month.  
* Custom date range, where supported.

**NS-BIZ-008 — Dashboard Empty States**

The system shall provide appropriate empty states for newly activated Sellers who have not yet published products or received orders.

**NS-BIZ-009 — Dashboard Action Alerts**

The system shall highlight relevant actions requiring Seller attention, which may include:

* Products awaiting publication or requiring correction.  
* Listings approaching expiry.  
* Out-of-stock products.  
* Orders awaiting fulfilment.  
* Buyer complaints or return requests.  
* Subscription renewal requirements.  
* Verification or account notices.  
* Other operational alerts.

**NS-BIZ-010 — Dashboard Responsive Presentation**

The Seller Dashboard shall provide an appropriate responsive experience across supported mobile and desktop devices.

**NS-BIZ-011 — Dashboard Permission Enforcement**

The system shall ensure that dashboard information and available actions reflect the authenticated user's Seller permissions and account restrictions.

### **7.1.3 Business Rules**

1. The Seller Dashboard is the central operational interface for Seller activities.  
2. Dashboard summaries shall reflect authoritative records.  
3. Dashboard information shall not override the underlying status of products, orders, payments or subscriptions.  
4. Team members shall only access information permitted by their assigned roles.  
5. A restricted Seller shall not be presented with prohibited actions as available.  
6. The dashboard shall distinguish completed transactions from pending, cancelled, disputed or refunded transactions.

---

## **7.2 Seller Business Overview**

### **7.2.1 Purpose**

The Seller Business Overview provides a summary of the Seller's business identity, marketplace presence and operational status.

It enables Sellers to understand how their business is represented on NairaScout and whether their account is ready to conduct marketplace activities.

### **7.2.2 Functional Requirements**

**NS-BIZ-012 — Business Overview Interface**

The system shall provide a dedicated Business Overview section within the Seller Dashboard.

**NS-BIZ-013 — Business Identity Summary**

The system shall display relevant Seller business information, including:

* Seller or business name.  
* Business description.  
* Business logo or profile image.  
* Business operating location.  
* Relevant business contact information.  
* Seller verification status.  
* Seller capability status.

**NS-BIZ-014 — Business Profile Navigation**

The Business Overview shall provide access to the Seller Profile management interface.

**NS-BIZ-015 — Business Status Display**

The system shall display relevant Seller account statuses, including:

* Seller activation status.  
* Verification status.  
* Subscription status.  
* Suspension or restriction status, where applicable.

**NS-BIZ-016 — Business Readiness Indicators**

The system should display relevant indicators showing whether the Seller has completed the requirements necessary to publish and manage products.

**NS-BIZ-017 — Business Information Updates**

The Seller shall be able to access permitted business profile editing functions.

**NS-BIZ-018 — Business Profile Consistency**

Business information displayed in the overview shall remain consistent with the authoritative Seller Profile.

### **7.2.3 Business Rules**

1. Seller business information shall remain distinct from the user's Scout Profile.  
2. Seller verification status shall not be inferred from subscription status.  
3. A paid subscription shall not automatically imply verification approval.  
4. A Seller's public business presentation shall not expose private verification documents or internal administrative information.  
5. Changes to business identity information may trigger additional verification requirements under Module 6\.

---

## **7.3 Seller Product Summary**

### **7.3.1 Purpose**

The Seller Product Summary provides a consolidated view of the Seller's product listings and their current marketplace status.

It enables Sellers to monitor listing availability, publication activity, inventory-related status and plan entitlement usage.

Detailed listing creation, editing, publication, expiry and inventory-management requirements are governed by Module 8\.

### **7.3.2 Functional Requirements**

**NS-BIZ-019 — Product Summary Interface**

The system shall provide a dedicated Product Summary section within the Seller Dashboard.

**NS-BIZ-020 — Product Listing Count**

The system shall display relevant product listing counts, including:

* Active listings.  
* Draft listings.  
* Expired listings.  
* Suspended listings.  
* Other relevant listing statuses.

**NS-BIZ-021 — Active Listing Utilisation**

The system shall display the number of active listings currently in use against the Seller's subscription-plan allowance.

**NS-BIZ-022 — Publication Allowance Utilisation**

The system shall display the Seller's listing publication allowance and the number of publications consumed during the applicable monthly allowance period.

**NS-BIZ-023 — Listing Status Summary**

The system shall provide a summary of listing statuses, including:

* Published.  
* Expired.  
* Withdrawn.  
* Suspended.  
* Out of stock.  
* Other applicable statuses.

**NS-BIZ-024 — Listing Expiry Alerts**

The dashboard shall identify listings approaching expiry.

**NS-BIZ-025 — Inventory Alerts**

The dashboard shall highlight products that are out of stock or otherwise unavailable for purchase.

**NS-BIZ-026 — Product Management Navigation**

The Product Summary shall provide access to the detailed product listing management interface.

**NS-BIZ-027 — Listing Action Navigation**

Where permitted, the Seller shall be able to initiate relevant listing actions from the summary interface, including opening a listing for editing, viewing or other supported management actions.

**NS-BIZ-028 — Entitlement Restrictions**

The system shall communicate when the Seller has reached an applicable plan limit and explain the available next steps.

**NS-BIZ-029 — Product Summary Accuracy**

Product counts and statuses shall be derived from authoritative listing records.

### **7.3.3 Business Rules**

1. The maximum active listing allowance shall be determined by the Seller's current subscription plan.  
2. Monthly publication allowance shall be calculated according to the approved plan entitlements.  
3. Each listing has a duration of ten calendar days.  
4. Republishing an expired listing consumes another publication allowance.  
5. Ordinary listing edits do not consume another publication allowance.  
6. An out-of-stock listing may remain visible, but purchasing shall be blocked while stock remains unavailable.  
7. Suspended listings shall retain their underlying records.  
8. Subscription downgrade-related listing suspensions shall not delete historical listing, referral or order records.

---

## **7.4 Seller Order Summary**

### **7.4.1 Purpose**

The Seller Order Summary provides a consolidated view of customer orders and fulfilment activities associated with the Seller.

It enables Sellers to identify orders requiring action, monitor fulfilment progress and respond to relevant Buyer requests.

Detailed checkout, payment, order, fulfilment, return, refund and dispute requirements are governed by Modules 14, 15 and 16\.

### **7.4.2 Functional Requirements**

**NS-BIZ-030 — Order Summary Interface**

The system shall provide a dedicated Order Summary section within the Seller Dashboard.

**NS-BIZ-031 — Seller Order Counts**

The system shall display relevant order counts, including:

* New orders.  
* Orders awaiting Seller action.  
* Orders being prepared.  
* Orders dispatched.  
* Orders marked as delivered.  
* Completed orders.  
* Cancelled orders.  
* Orders with active return or dispute requests.

**NS-BIZ-032 — Order Status Summary**

The system shall present the current status of relevant Seller orders.

**NS-BIZ-033 — Pending Order Alerts**

The system shall highlight orders requiring Seller action, particularly orders awaiting fulfilment.

**NS-BIZ-034 — Fulfilment Deadline Indicators**

The system shall communicate applicable fulfilment deadlines and identify orders approaching their fulfilment deadlines.

**NS-BIZ-035 — Buyer Request Alerts**

The system shall highlight relevant Buyer requests, including:

* Return requests.  
* Complaints.  
* Delivery-related issues.  
* Other order-related requests requiring Seller attention.

**NS-BIZ-036 — Order Detail Navigation**

The system shall allow authorised Sellers to open individual order records and access the applicable order-management interface.

**NS-BIZ-037 — Order Filtering**

The system shall support filtering orders by relevant statuses and reporting periods.

**NS-BIZ-038 — Order Search**

The system should support searching Seller orders using appropriate order references and other permitted search criteria.

**NS-BIZ-039 — Order Summary Accuracy**

Order counts and status summaries shall be derived from authoritative order records.

**NS-BIZ-040 — Multi-Seller Order Separation**

Where a Buyer places a multi-Seller order through a single checkout, the Seller shall only access the order and fulfilment information belonging to their Seller-specific fulfilment group or suborder.

### **7.4.3 Business Rules**

1. Sellers shall only access orders associated with their business.  
2. A multi-Seller checkout may produce separate Seller-specific fulfilment groups or suborders.  
3. Seller order summaries shall not expose other Sellers' private order information.  
4. Sellers shall fulfil orders within the approved ten-calendar-day fulfilment deadline.  
5. Delivery confirmation shall follow the approved evidence and Buyer confirmation processes.  
6. Disputes shall affect the relevant order item or fulfilment group rather than automatically blocking unrelated completed items.  
7. Cancelled, returned, refunded and disputed orders shall be represented accurately.

---

## **7.5 Seller Sales Performance**

### **7.5.1 Purpose**

Seller Sales Performance provides information about the commercial performance of a Seller's products on NairaScout.

It helps Sellers understand sales activity, purchase outcomes and trends over selected reporting periods.

The system shall distinguish gross sales activity from eligible merchandise revenue, refunds and other financial adjustments.

### **7.5.2 Functional Requirements**

**NS-BIZ-041 — Sales Performance Interface**

The system shall provide a dedicated Sales Performance section within the Seller Dashboard.

**NS-BIZ-042 — Sales Volume**

The system shall display the number of relevant purchases associated with the Seller's products.

**NS-BIZ-043 — Sales Value**

The system shall display relevant merchandise sales values for selected reporting periods.

**NS-BIZ-044 — Sales Period Selection**

The system shall allow Sellers to examine sales performance over supported reporting periods.

**NS-BIZ-045 — Product-Level Sales Performance**

The system should provide product-level sales performance information.

**NS-BIZ-046 — Sales Trend Presentation**

The system should present appropriate sales trends over time.

**NS-BIZ-047 — Sales Outcome Classification**

The system shall distinguish relevant sales outcomes, including:

* Successful purchases.  
* Pending orders.  
* Cancelled purchases.  
* Refunded purchases.  
* Partially refunded purchases.  
* Other applicable transaction outcomes.

**NS-BIZ-048 — Eligible Revenue Presentation**

The system shall distinguish merchandise sales value from eligible merchandise revenue after applicable discounts and refunds.

**NS-BIZ-049 — Sales Source Classification**

Where supported by authoritative attribution records, the system shall distinguish:

* Direct purchases.  
* Referral-generated purchases.

**NS-BIZ-050 — Sales Performance Filtering**

The system should support filtering sales information by product, date range and relevant transaction outcomes.

**NS-BIZ-051 — Sales Performance Accuracy**

Sales performance figures shall be calculated from authoritative order, attribution and financial records.

**NS-BIZ-052 — Sales Data Export**

Where authorised and supported by the reporting module, the Seller shall be able to export relevant sales performance information.

### **7.5.3 Business Rules**

1. Sales performance shall be based on actual purchase records.  
2. A checkout initiation shall not count as a completed sale.  
3. Cancelled purchases shall not be represented as completed retained sales.  
4. Refunds shall be reflected in the relevant sales and revenue calculations.  
5. Partial refunds shall be reflected at the appropriate order-item level.  
6. Delivery fees and separately charged taxes shall not be represented as eligible merchandise revenue.  
7. Sales reporting shall distinguish gross transaction activity from eligible merchandise revenue.  
8. The Seller's 90% allocation and NairaScout's 10% transaction commission shall be reflected in the authoritative financial records rather than independently recalculated by the dashboard.

---

## **7.6 Seller Referral Performance**

### **7.6.1 Purpose**

Seller Referral Performance provides information about how Scouts help distribute the Seller's products and generate qualifying purchases through their referral networks.

It enables Sellers to understand the contribution of referral marketing to product discovery and sales.

The system shall provide meaningful aggregate performance information without unnecessarily exposing private Scout relationships, downstream network identities or individual financial information.

### **7.6.2 Functional Requirements**

**NS-BIZ-053 — Referral Performance Interface**

The system shall provide a dedicated Referral Performance section within the Seller Dashboard.

**NS-BIZ-054 — Referral Activity Summary**

The system shall display relevant referral activity associated with the Seller's products, including referral volume where reliable records are available.

**NS-BIZ-055 — Referral Engagement Summary**

The system may display supported engagement measures associated with product referrals.

**NS-BIZ-056 — Referral-Generated Purchase Summary**

The system shall display the number of qualifying purchases attributed to product referrals.

**NS-BIZ-057 — Referral-Generated Sales Value**

The system shall display eligible merchandise sales value associated with referral-generated purchases.

**NS-BIZ-058 — Direct and Referral Sales Comparison**

The system should provide a comparison between direct purchases and referral-generated purchases.

**NS-BIZ-059 — Product-Level Referral Performance**

The system shall support referral performance breakdowns by product.

**NS-BIZ-060 — Referral Performance Periods**

The system shall support appropriate reporting periods for referral performance.

**NS-BIZ-061 — Referral Conversion Measures**

Where sufficient reliable data exists, the system may display referral conversion measures.

The calculation method and denominator shall be clearly defined.

**NS-BIZ-062 — Referral Performance Accuracy**

Referral performance figures shall be derived from authoritative referral attribution, order and financial records.

**NS-BIZ-063 — Referral Network Privacy**

The system shall not expose private downstream referral relationships, Scout contact lists or individual Scout referral histories.

**NS-BIZ-064 — Scout Information Disclosure**

Where the platform permits identification of a Scout associated with a Seller's product referral, such disclosure shall be limited to information authorised for that purpose.

The system shall not expose private Scout contact information or confidential network information.

**NS-BIZ-065 — Referral Performance Export**

Where supported by the reporting module, the system shall allow authorised Sellers to export relevant aggregate referral performance information.

### **7.6.3 Business Rules**

1. A referral sent does not automatically constitute a successful purchase.  
2. Referral engagement does not automatically constitute a qualifying transaction.  
3. Only purchases confirmed by the authoritative attribution engine shall count as referral-generated purchases.  
4. General marketplace purchases shall not be classified as referral-generated merely because a Buyer previously received a referral.  
5. Cancelled and refunded transactions shall be reflected appropriately.  
6. Referral performance shall not provide Sellers with unrestricted access to Scout identities or downstream network information.  
7. Scout commissions shall be calculated independently according to the approved commission distribution model.  
8. Seller referral performance reporting shall not imply that the Seller directly pays Scout commissions outside NairaScout's approved financial model.

---

## **7.7 Seller Financial Summary**

### **7.7.1 Purpose**

The Seller Financial Summary provides an overview of the Seller's financial position arising from transactions conducted through NairaScout.

It enables Sellers to monitor their transaction-related financial allocations, payment position and relevant financial activity.

The summary is a presentation layer. Authoritative financial calculations, Seller balances, transfers, reconciliations and accounting records are governed by Module 19\.

### **7.7.2 Functional Requirements**

**NS-BIZ-066 — Financial Summary Interface**

The system shall provide a dedicated Financial Summary section within the Seller Dashboard.

**NS-BIZ-067 — Seller Financial Overview**

The system shall display relevant Seller financial information, including:

* Eligible merchandise revenue.  
* Seller allocation.  
* Pending Seller proceeds.  
* Available or payable Seller proceeds, where applicable.  
* Completed Seller payouts or transfers.  
* Relevant financial adjustments.

**NS-BIZ-068 — Transaction Commission Visibility**

The system shall provide appropriate visibility into the platform transaction commission applied to eligible merchandise transactions.

**NS-BIZ-069 — Seller Allocation Presentation**

The system shall communicate the approved Seller allocation of 90% of eligible merchandise revenue.

**NS-BIZ-070 — Platform Commission Presentation**

The system shall communicate the approved NairaScout transaction commission of 10% of eligible merchandise revenue.

**NS-BIZ-071 — Financial Period Selection**

The system shall support relevant financial reporting periods.

**NS-BIZ-072 — Financial Transaction Summary**

The system shall provide access to relevant Seller transaction and financial activity records.

**NS-BIZ-073 — Financial Status Presentation**

The system shall distinguish relevant financial statuses, including pending, payable, transferred, adjusted or otherwise applicable states.

**NS-BIZ-074 — Refund and Return Adjustments**

The financial summary shall reflect relevant financial effects of cancellations, returns, refunds and other authorised adjustments.

**NS-BIZ-075 — Financial Reconciliation Visibility**

The system shall provide appropriate visibility into the status of Seller payouts and transfers.

**NS-BIZ-076 — Financial Record Navigation**

The Seller shall be able to access the dedicated financial-management interface for more detailed records.

**NS-BIZ-077 — Financial Data Accuracy**

All financial summaries shall be derived from authoritative financial ledger and reconciliation records.

**NS-BIZ-078 — Financial Data Privacy**

Financial information shall only be accessible to the Seller and authorised team members or platform personnel.

### **7.7.3 Business Rules**

1. The Seller receives 90% of eligible merchandise revenue.  
2. NairaScout retains a 10% transaction commission.  
3. Eligible merchandise revenue excludes delivery charges, separately charged taxes, refunded merchandise and applicable discounts.  
4. Financial calculations shall use integer kobo as the authoritative monetary unit.  
5. Referral commissions are distributed from NairaScout's 10% transaction commission pool.  
6. The Seller Financial Summary shall not treat the Scout commission allocation as an additional deduction from the Seller's 90% allocation.  
7. Pending proceeds shall not be represented as completed payouts.  
8. A successful order shall not automatically imply that the Seller's payout has been completed.  
9. Refunds, returns, disputes and other financial adjustments shall be reflected according to the authoritative financial records.  
10. The dashboard shall not independently initiate, reverse or modify Seller financial transactions.

---

## **7.8 Seller Subscription Information**

### **7.8.1 Purpose**

This section provides Sellers with an overview of their current subscription plan, associated entitlements and subscription-related activities.

Detailed plan definitions, payment processing, renewal, upgrade, downgrade, expiry, grace-period and cancellation requirements are governed by Module 6\.

### **7.8.2 Functional Requirements**

**NS-BIZ-079 — Subscription Overview**

The system shall provide a dedicated Subscription Information section within the Seller Dashboard.

**NS-BIZ-080 — Current Plan Display**

The system shall display the Seller's current subscription plan.

**NS-BIZ-081 — Subscription Status Display**

The system shall display the applicable subscription status, including:

* Free Starter.  
* Active paid subscription.  
* Renewal pending or unsuccessful, where applicable.  
* Grace period.  
* Expired.  
* Cancellation scheduled.  
* Other applicable subscription states.

**NS-BIZ-082 — Subscription Period**

The system shall display the applicable subscription start date and next renewal or expiry date.

**NS-BIZ-083 — Plan Entitlement Summary**

The system shall display the Seller's current plan entitlements, including:

* Maximum active listings.  
* Monthly publication allowance.  
* Category allowance.  
* Image allowance.  
* Video allowance.  
* Team-member seats, where applicable.

**NS-BIZ-084 — Entitlement Utilisation**

The system shall display relevant entitlement utilisation, such as active listings used and monthly publications consumed.

**NS-BIZ-085 — Subscription History**

The system shall provide access to relevant subscription purchase, renewal and plan-change history.

**NS-BIZ-086 — Subscription Management Navigation**

The system shall provide navigation to the subscription management interface.

**NS-BIZ-087 — Subscription Alerts**

The system shall highlight relevant subscription events, including upcoming renewal, failed payment, grace-period commencement and scheduled downgrade.

**NS-BIZ-088 — Subscription Upgrade Prompt**

Where appropriate, the system may recommend a higher plan when the Seller approaches or reaches a relevant entitlement limit.

### **7.8.3 Business Rules**

1. Subscription prices and entitlements shall follow the approved Module 6 plan definitions.  
2. Subscription status shall be derived from authoritative subscription records.  
3. The Seller Dashboard shall not independently activate or renew a subscription.  
4. The approved seven-calendar-day grace period shall be represented accurately.  
5. Downgrades shall take effect at the end of the current paid period.  
6. Upgrades shall take effect immediately after successful payment.  
7. Subscription expiry shall not automatically close the Seller Account.  
8. Subscription status shall remain distinct from Seller verification and suspension status.

---

## **7.9 Seller Notifications**

### **7.9.1 Purpose**

The Seller Notifications interface provides access to communications and alerts relevant to the Seller's business operations.

It helps Sellers monitor important events and respond promptly to activities requiring attention.

The platform-wide notification infrastructure and delivery rules are governed by Module 20\.

### **7.9.2 Functional Requirements**

**NS-BIZ-089 — Seller Notification Interface**

The system shall provide a dedicated notification interface for Sellers.

**NS-BIZ-090 — Seller-Relevant Notifications**

The system shall display relevant notifications, including:

* New order notifications.  
* Order fulfilment reminders.  
* Delivery-related updates.  
* Buyer complaints and return requests.  
* Product listing expiry reminders.  
* Product publication and moderation outcomes.  
* Out-of-stock alerts.  
* Subscription renewal reminders.  
* Subscription payment outcomes.  
* Verification updates.  
* Seller account restrictions or suspension notices.  
* Financial and payout updates.  
* Relevant platform announcements.

**NS-BIZ-091 — Notification Status**

The system shall distinguish read and unread notifications.

**NS-BIZ-092 — Notification Navigation**

Where a notification relates to an identifiable business record, the system shall provide an appropriate route to that record.

**NS-BIZ-093 — Notification History**

The system shall allow Sellers to access their available notification history.

**NS-BIZ-094 — Notification Preferences**

The system shall provide access to supported Seller notification preferences.

**NS-BIZ-095 — Essential Notifications**

The system shall preserve delivery of essential financial, security, order-related and account-status communications according to Module 20\.

**NS-BIZ-096 — Team Notification Permissions**

Where team accounts are enabled, notification access shall respect the permissions assigned to each team member.

**NS-BIZ-097 — Notification Privacy**

The system shall prevent notifications from exposing confidential information or business records to unauthorised users.

### **7.9.3 Business Rules**

1. Notifications shall not replace authoritative business records.  
2. Reading or archiving a notification shall not alter the underlying order, payment, listing or subscription status.  
3. Notification delivery failure shall not invalidate an otherwise valid transaction or business event.  
4. Essential communications shall not be disabled through ordinary optional notification preferences.  
5. Team members shall only access notifications permitted by their assigned roles.

---

## **7.10 Seller Settings**

### **7.10.1 Purpose**

Seller Settings provides a central interface through which Sellers manage their business-related preferences and account configuration.

It shall allow Sellers to control permitted business settings without confusing these settings with general user authentication, Scout Account settings or platform-wide administrative controls.

### **7.10.2 Functional Requirements**

**NS-BIZ-098 — Seller Settings Interface**

The system shall provide a dedicated Seller Settings interface.

**NS-BIZ-099 — Business Profile Settings**

The Seller shall be able to access and update permitted business profile settings.

**NS-BIZ-100 — Business Contact Settings**

The system shall support management of permitted business contact information.

**NS-BIZ-101 — Business Notification Preferences**

The Seller shall be able to manage supported business notification preferences.

**NS-BIZ-102 — Business Operating Preferences**

The system may support relevant Seller operating preferences, subject to the approved business rules and available platform capabilities.

**NS-BIZ-103 — Team Management Settings**

Where the Seller's plan includes team-member seats, authorised Seller administrators shall be able to access team-management settings.

**NS-BIZ-104 — Subscription Settings**

The Seller shall be able to access relevant subscription-management settings.

**NS-BIZ-105 — Financial Settings Access**

The Seller shall be able to access permitted financial account and payout configuration interfaces.

Sensitive financial changes shall require appropriate authentication and verification.

**NS-BIZ-106 — Settings Validation**

The system shall validate Seller setting changes before saving them.

**NS-BIZ-107 — Settings Persistence**

The system shall persist accepted changes and apply them consistently across relevant Seller interfaces.

**NS-BIZ-108 — Settings Auditability**

The system shall record relevant sensitive Seller setting changes for audit and accountability.

**NS-BIZ-109 — Settings Permission Enforcement**

The system shall restrict access to Seller settings according to the user's assigned Seller permissions.

**NS-BIZ-110 — Seller Account Closure Navigation**

Where permitted, the system shall provide access to the applicable Seller account closure or deactivation process.

Seller capability closure shall remain distinct from closure of the user's entire NairaScout identity.

### **7.10.3 Business Rules**

1. Seller Settings shall not override general account security requirements.  
2. General authentication settings remain governed by Module 4\.  
3. Scout-specific preferences remain governed by Module 5\.  
4. Seller business settings shall remain separate from platform administrative settings.  
5. Sensitive financial and account changes shall require appropriate authorisation.  
6. Team members shall only manage settings within their assigned permissions.  
7. Seller capability closure shall not automatically close the user's Scout Account.  
8. Seller account closure shall account for outstanding orders, returns, disputes, refunds, subscriptions and financial obligations.  
9. Historical business and financial records shall be preserved according to applicable retention requirements.

---

# **7.11 Module-Wide Requirements and Implementation Considerations**

## **7.11.1 Cross-Module Dependencies**

Module 7 depends on the following modules:

| Related Module | Dependency |
| ----- | ----- |
| Module 1 | PRD governance, traceability and change management |
| Module 2 | Product overview and functional scope |
| Module 3 | User roles, permissions and account statuses |
| Module 4 | Authentication and account management |
| Module 5 | Scout Account and shared user identity |
| Module 6 | Seller activation, verification and subscription management |
| Module 8 | Product listing management |
| Module 9 | Marketplace discovery and product presentation |
| Module 11 | Scouts List and invitations |
| Module 12 | Product referral management |
| Module 13 | Referral attribution |
| Module 14 | Checkout and payment processing |
| Module 15 | Order management and fulfilment |
| Module 16 | Returns, refunds and dispute management |
| Module 17 | Commission calculation |
| Module 19 | Seller financial management and platform accounting |
| Module 20 | Notifications and communication |
| Module 21 | Trust, Safety, fraud prevention and moderation |
| Module 22 | Disputes, complaints and customer support |
| Module 23 | Analytics, dashboards and reporting |
| Module 24 | Platform administration and operational management |
| Module 26 | Security, privacy and access control |
| Module 27 | Non-functional requirements |
| Module 28 | Background jobs and automated processes |

## **7.11.2 Authoritative Data Ownership**

The Seller Dashboard shall retrieve information from the appropriate authoritative records.

| Information | Authoritative Module |
| ----- | ----- |
| User identity | Module 4 |
| Seller capability and verification status | Module 6 |
| Seller business profile | Module 6 |
| Seller subscription and entitlements | Module 6 |
| Product listing records | Module 8 |
| Marketplace product visibility | Module 9 |
| Product referral records | Module 12 |
| Referral attribution records | Module 13 |
| Payment records | Module 14 |
| Order and fulfilment records | Module 15 |
| Return and refund records | Module 16 |
| Commission records | Module 17 |
| Seller financial records | Module 19 |
| Notifications | Module 20 |
| Seller restrictions and moderation records | Modules 21 and 24 |
| Reporting and analytics infrastructure | Module 23 |
| Team-member permissions | Modules 3, 6 and 26 |

## **7.11.3 General Data Integrity Requirements**

1. Dashboard summaries shall be generated from authoritative platform records.  
2. Financial summaries shall not independently calculate or modify authoritative ledger balances.  
3. Sales summaries shall distinguish gross transaction activity from eligible merchandise revenue.  
4. Referral summaries shall follow the approved event-based attribution model.  
5. Product summaries shall reflect authoritative listing statuses and subscription entitlements.  
6. Order summaries shall reflect Seller-specific order and fulfilment records.  
7. Dashboard figures shall not expose confidential information belonging to other Sellers, Buyers or Scouts.  
8. Historical dashboard reporting shall remain consistent with the underlying historical records and applicable metric definitions.

## **7.11.4 Performance and Presentation Requirements**

1. Dashboard interfaces shall load efficiently on supported mobile and desktop devices.  
2. Large historical datasets shall use appropriate pagination or incremental loading.  
3. Summary metrics should use appropriately indexed database queries or controlled aggregation mechanisms.  
4. Frequently accessed summaries may use caching, provided that financial and operational accuracy is maintained.  
5. Cached information shall be refreshed or invalidated when relevant authoritative records change.  
6. The system shall communicate when information is delayed or still processing rather than presenting unconfirmed information as final.  
7. Dashboard navigation shall provide clear routes to the detailed management interfaces.

## **7.11.5 Items Requiring Technical Design**

The following implementation details remain subject to technical design:

1. Exact Seller Dashboard layout and widget arrangement.  
2. Default dashboard reporting period.  
3. Exact calculation definitions for individual sales-performance indicators.  
4. Exact definitions and denominators for referral conversion metrics.  
5. Dashboard refresh frequency and caching strategy.  
6. Whether the dashboard supports downloadable reports directly or routes users to Module 23\.  
7. The level of product-level and transaction-level detail available to Seller team members.  
8. Exact notification grouping and presentation rules.  
9. The precise financial summary presentation and access permissions for team members.  
10. Whether business operating preferences include temporary order or listing controls and, if so, the applicable approved rules.

These details shall be finalised without changing the approved Blueprint's commercial, referral, financial or operational decisions.

---

We’ve resolved all ten items in Module 7.11.5 now. The guiding principle should be that the Seller Dashboard is an operational and reporting interface, not an independent source of business, referral, order or financial records.

The decisions below preserve the approved Blueprint and Modules 1–8. They do not change Seller entitlements, the 90% Seller / 10% NairaScout transaction allocation, referral commission rules or existing order and fulfilment obligations.

# **Decisions for Module 7.11.5 — Items Requiring Technical Design**

## **7.11.5.1 Exact Seller Dashboard Layout and Widget Arrangement**

**Decision: Use a modular, responsive dashboard with a consistent information hierarchy.**

We’ll go with the following arrangement.

### **A. Dashboard header**

Display:

* Welcome message and Seller/business name.  
* Current Seller account status.  
* Verification status.  
* Subscription plan and status.  
* Reporting period selector.  
* Notification indicator.

### **B. Business performance summary**

Display key summary cards:

1. Total completed sales.  
2. Eligible merchandise sales value.  
3. Seller proceeds.  
4. Orders requiring attention.  
5. Active product listings.  
6. Remaining monthly publication allowance.

### **C. Operational attention section**

Display actionable alerts:

* Orders awaiting Seller action.  
* Orders approaching fulfilment deadlines.  
* Low-stock products.  
* Out-of-stock products.  
* Listings approaching expiry.  
* Listings awaiting moderation or correction.  
* Subscription renewal or expiry warnings.  
* Outstanding Buyer complaints or return requests.

### **D. Sales and referral performance**

Display:

* Sales performance chart.  
* Direct versus referral-generated sales.  
* Referral activity summary.  
* Product performance highlights.

### **E. Financial summary**

Display:

* Pending Seller proceeds.  
* Available/payable Seller proceeds.  
* Transferred proceeds.  
* Relevant adjustments and refunds.

### **F. Quick navigation**

Provide access to:

* Products.  
* Orders.  
* Inventory.  
* Referrals.  
* Analytics.  
* Financial management.  
* Subscription.  
* Store profile.  
* Settings.

**Responsive behaviour**

On mobile, prioritise summary cards, urgent alerts and frequently used actions. On desktop, use a wider multi-column layout.

The arrangement should be configurable at the design-system level, but users should not initially be allowed to construct completely personalised dashboards.

**Reason:** A consistent layout makes the dashboard easier to learn, maintain and support, while still accommodating different screen sizes.

**Classification:** MVP.

---

## **7.11.5.2 Default Dashboard Reporting Period**

**Decision: Default to the last 30 days.**

Provide these reporting options:

| Option | Reporting period |
| ----- | ----- |
| Today | Current calendar day |
| Last 7 days | Previous seven calendar days |
| Last 30 days | Previous 30 calendar days |
| This month | Current calendar month |
| Previous month | Immediately preceding calendar month |
| Custom range | User-selected dates |

Additional rules:

* Use Africa/Lagos as the reporting timezone.  
* Make the selected reporting period visible.  
* Apply the selected period consistently to all compatible dashboard widgets.  
* Operational alerts, current inventory and subscription status should show their current state rather than being restricted by the historical reporting period.  
* Clearly distinguish calendar-month reporting from rolling 30-day reporting.

**Reason:** Last 30 days provides a useful overview for both new and established Sellers without making the dashboard excessively dependent on the current calendar month.

**Classification:** MVP.

---

## **7.11.5.3 Exact Calculation Definitions for Sales-Performance Indicators**

**Decision: Define each metric centrally and calculate it from authoritative order and financial records.**

We’ll go with the following definitions.

| Indicator | Calculation |
| ----- | ----- |
| Total orders | Number of distinct Seller-specific fulfilment groups/orders created within the selected period. |
| Completed orders | Number of Seller-specific fulfilment groups reaching completed status within the selected period. |
| Cancelled orders | Number of Seller-specific fulfilment groups cancelled within the selected period. |
| Gross merchandise sales | Merchandise value before discounts and refunds. |
| Eligible merchandise sales value | Merchandise amount paid less applicable discounts and refunds, excluding delivery charges and separately charged taxes. |
| Direct sales value | Eligible merchandise sales value attributable to direct purchases. |
| Referral-generated sales value | Eligible merchandise sales value attributable to qualifying referral-generated purchases. |
| Seller proceeds | Seller's 90% allocation of eligible merchandise revenue, adjusted for applicable financial events. |
| Average order value | Eligible merchandise sales value divided by the number of qualifying completed purchase transactions. |

Important implementation rules:

1. Cancelled orders must not be counted as completed sales.  
2. Refunds must reduce the relevant sales value.  
3. Partial refunds must be reflected proportionately.  
4. Delivery charges and separately charged taxes must not be included in eligible merchandise sales value.  
5. Direct and referral-generated sales must remain distinguishable.  
6. Seller proceeds must not be confused with total merchandise sales.  
7. Scout commissions must not be deducted from the Seller's 90% allocation.  
8. Every metric must use a consistent reporting-period boundary and clearly defined event date.

We’ll show the distinction between:

* Orders created during the period.  
* Orders completed during the period.  
* Financial transactions recorded during the period.

These are different measurements and should not be combined into one misleading figure.

**Reason:** Sellers need commercially meaningful figures that reconcile with their actual financial records.

**Classification:** MVP.

---

## **7.11.5.4 Exact Definitions and Denominators for Referral Conversion Metrics**

**Decision: Use event-based referral metrics and distinguish referral activity from actual purchase outcomes.**

We’ll go with the following metrics.

| Metric | Definition |
| ----- | ----- |
| Referral events | Number of distinct product referral events created during the reporting period. |
| Referral deliveries | Number of referral events successfully delivered to their intended recipients. |
| Unique Scouts reached | Number of distinct eligible Scouts who received at least one successfully delivered referral. |
| Referral opens | Number of distinct referral events opened by recipients. |
| Referral open rate | Distinct opened referral events ÷ successfully delivered referral events × 100\. |
| Referral-generated purchases | Number of qualifying purchases attributed to valid referral events. |
| Referral purchase conversion rate | Number of qualifying referral-generated purchases ÷ successfully delivered referral events × 100\. |
| Direct purchases | Number of qualifying purchases classified as direct purchases. |
| Referral-generated sales value | Eligible merchandise sales value from qualifying referral-generated purchases. |

### **Important counting rules**

**A. Count referral events, not notification attempts.**

One referral event may produce multiple delivery or notification attempts. These must not be counted as separate referrals.

**B. Distinguish recipients from referral events.**

A Scout may receive multiple referrals. Unique Scouts reached must count that Scout once within the relevant reporting period.

**C. Do not assume that opening a referral creates a purchase.**

Opening is an engagement event, not a purchase.

**D. Use the approved attribution engine.**

A purchase counts as referral-generated only where the approved attribution rules identify a qualifying referral event.

**E. Protect referral privacy.**

Sellers may see aggregate referral performance, but must not automatically receive:

* Private Scout contact information.  
* Private Scouts List relationships.  
* Identifiable downstream referral histories.  
* Private information about individual Buyers beyond what is authorised for order fulfilment.

**F. Be careful with conversion denominators.**

A referral-generated purchase divided by successfully delivered referral events measures event-based conversion, not unique-recipient conversion.

Use the label **Referral Purchase Conversion Rate** for the event-based metric and documenting its denominator visibly in the analytics interface.

**Reason:** This provides meaningful referral performance reporting without overstating results or violating the approved privacy protections.

**Classification:** MVP.

---

## **7.11.5.5 Dashboard Refresh Frequency and Caching Strategy**

**Decision: Use a hybrid refresh strategy.**

Different information has different urgency. A single refresh interval would either waste resources or make important information stale.

| Dashboard information | Recommended refresh behaviour |
| ----- | ----- |
| Order alerts | Near real-time |
| New order counts | Near real-time |
| Inventory summaries | Near real-time after confirmed changes |
| Listing status and expiry | Update promptly after authoritative changes |
| Subscription status | Refresh after subscription events and on dashboard access |
| Sales performance | Cached, refreshed approximately every 5 minutes |
| Referral analytics | Cached, refreshed approximately every 5 minutes |
| Financial summaries | Refresh after relevant ledger events and on dashboard access |
| Historical charts | Cached, refreshed periodically |

Additional requirements:

* Use server-side caching for suitable aggregate reporting queries.  
* Invalidate affected cached summaries when important underlying records change.  
* Use TanStack Query for client-side server-state fetching, caching and invalidation.  
* Avoid repeated expensive database aggregation on every dashboard interaction.  
* Clearly display the last-updated timestamp for cached analytical information.  
* Never use cached financial information as the authority for initiating or approving financial transactions.  
* Financial operations must always rely on authoritative ledger records.

**Reason:** This provides a responsive dashboard without imposing unnecessary database load.

**Classification:** MVP.

---

## **7.11.5.6 Downloadable Reports or Routing to Module 23**

**Decision: Route comprehensive report downloads through Module 23\.**

The Seller Dashboard should provide:

* Summary figures.  
* Charts.  
* Basic filtering.  
* Links to detailed analytics.  
* Links to downloadable reports.

Module 23 should remain responsible for:

* Detailed report generation.  
* Report filtering and date ranges.  
* CSV exports.  
* XLSX exports.  
* PDF exports.  
* Report permissions.  
* Report generation history where appropriate.

The dashboard may offer quick downloads of simple summaries later, but it should not independently implement a second reporting engine.

**Reason:** A central reporting capability prevents duplicated functionality and inconsistent calculations.

**Classification:** MVP dashboard-to-Module-23 integration. Advanced dashboard-specific exports can be deferred.

---

## **7.11.5.7 Product-Level and Transaction-Level Detail for Seller Team Members**

**Decision: Apply role-based, least-privilege access.**

The dashboard should not automatically grant every Seller team member access to all business records.

We’ll go with the following initial permission structure:

| Role | Product details | Order details | Referral analytics | Financial records |
| ----- | ----- | ----- | ----- | ----- |
| Business Owner | Full | Full | Full aggregate access | Full |
| Business Administrator | Full | Full | Full aggregate access | According to assigned permissions |
| Product Manager | Full product management | Limited order visibility where needed | Aggregate product performance | No |
| Order Manager | Read-only product information | Full authorised order-management access | Limited aggregate information | No |
| Finance Manager | Read-only product information | Relevant financial/order references | Aggregate financial performance | Full authorised access |
| Analyst/Viewer | Read-only | Aggregate information | Aggregate information | Aggregate information only |

### **Additional controls**

* Team members must use their own accounts.  
* No shared credentials.  
* Access must be granted by an authorised Business Owner or Administrator.  
* Sensitive permissions must be separately assignable.  
* Team-member access must be revocable immediately.  
* All sensitive access and permission changes must be auditable.  
* Private Buyer information must be disclosed only where necessary for the team member's authorised responsibility.  
* A Seller team member must not gain access to Scout private network information merely because they can view referral analytics.

**Reason:** This supports business collaboration without exposing unnecessary customer or financial information.

**Classification:** MVP.

---

## **7.11.5.8 Exact Notification Grouping and Presentation Rules**

**Decision: Group notifications by operational purpose, but preserve individual underlying events.**

We’ll go with these dashboard notification groups:

| Group | Examples |
| ----- | ----- |
| Orders | New orders, fulfilment deadlines, delivery updates |
| Products and Inventory | Low stock, out of stock, listing expiry |
| Buyers and Returns | Complaints, return requests, disputes |
| Referrals | Referral activity and relevant performance alerts |
| Finance | Seller proceeds, adjustments and transfers |
| Subscription | Renewal, expiry, upgrade and downgrade events |
| Account and Verification | Verification requests, restrictions and account notices |
| Platform | Important service announcements |

### **Presentation rules**

1. Show unread notification counts.  
2. Display the most urgent notifications prominently.  
3. Allow users to mark notifications as read.  
4. Allow users to open the relevant product, order, transaction or subscription record.  
5. Group repeated non-critical notifications where appropriate.  
6. Do not merge distinct financial events into one notification that conceals their individual details.  
7. Preserve notification history according to Module 20\.  
8. Respect the user's authorised access permissions.  
9. Do not suppress essential security, financial or deadline-related notifications merely because similar notifications have appeared before.

**Reason:** Grouping reduces dashboard clutter while preserving important operational information.

**Classification:** MVP.

---

## **7.11.5.9 Financial Summary Presentation and Team Permissions**

**Decision: Separate the financial summary into four clearly distinguished categories.**

The Seller Dashboard should display:

| Category | Meaning |
| ----- | ----- |
| Pending Seller proceeds | Amounts not yet eligible for transfer. |
| Available/payable Seller proceeds | Amounts eligible for settlement under the approved financial workflow. |
| Transferred proceeds | Amounts successfully transferred to the Seller. |
| Adjustments | Relevant refunds, reversals and other authorised financial adjustments. |

The dashboard should also display:

* Reporting-period sales value.  
* Seller's 90% allocation.  
* Relevant refund deductions.  
* Settlement history.  
* Last updated timestamp.

### **Financial access permissions**

**Business Owner:** Full access to authorised Seller financial information.

**Finance Manager:** Full financial reporting and settlement visibility within assigned permissions.

**Business Administrator:** Access only where separately authorised.

**Other team members:** No access to detailed financial balances, payout destination information or sensitive transaction records unless specifically authorised.

### **Important financial safeguards**

* The dashboard must not independently calculate or modify Seller financial entitlements.  
* It must read from the authoritative financial records in Module 19\.  
* A displayed balance must not be treated as proof that a transfer has succeeded.  
* Only confirmed transfers should appear as successfully transferred.  
* A failed or pending transfer must retain its correct status.  
* Access to payout destination information should be more restricted than access to ordinary sales statistics.

**Reason:** Financial information is sensitive, and inaccurate presentation can create disputes between Sellers and the platform.

**Classification:** MVP.

---

## **7.11.5.10 Business Operating Preferences and Temporary Controls**

**Decision: Include limited temporary operating controls, but do not introduce an unrestricted Seller-controlled suspension mechanism.**

We’ll go with two controls.

### **A. Temporarily pause new purchases**

Allow an authorised Seller to temporarily pause new purchases across their store.

When activated:

* Existing published listings remain visible.  
* Buyers can still inspect product information.  
* New purchases are disabled.  
* Existing orders remain active and must still be fulfilled.  
* Existing return, refund and dispute obligations remain unchanged.  
* The Seller can reactivate purchasing when ready.

The dashboard should clearly display the store's temporary purchasing status.

Allow the Seller to provide an optional reason and an optional expected reopening date.

### **B. Temporarily disable individual listings**

This should use the already-approved Module 8 listing availability and suspension controls.

The Seller may temporarily make a particular listing unavailable without deleting it or affecting historical records.

### **What we would not introduce initially**

* Automatically cancelling existing orders when a Seller pauses purchases.  
* Automatically extending fulfilment deadlines.  
* Allowing Sellers to suspend their financial obligations.  
* Automatically pausing listings because a Seller has not logged in.  
* Unrestricted indefinite store suspension without clear status and reactivation controls.  
* Seller-controlled changes that override moderation or platform restrictions.

### **Additional technical requirement**

A temporary store-level purchase pause must be enforced server-side during checkout. It must not depend only on hiding the BUY button.

The system must also handle the timing of purchases already in progress, so that a pause does not create inconsistent payment and order states.

**Reason:** Sellers occasionally need to stop accepting new orders temporarily, but this must not undermine existing Buyer commitments or financial obligations.

**Classification:** MVP, subject to the technical safeguards described above.

---

# **Consolidated Decision Register**

| No. | Item | Decision |
| ----- | ----- | ----- |
| 1 | Dashboard layout | Modular responsive dashboard with six principal information sections |
| 2 | Default reporting period | Last 30 days |
| 3 | Sales-performance calculations | Centrally defined metrics sourced from authoritative order and financial records |
| 4 | Referral conversion metrics | Event-based metrics with explicit denominators and privacy protections |
| 5 | Refresh and caching | Hybrid refresh, with near-real-time operational information and five-minute analytical refresh |
| 6 | Downloadable reports | Route comprehensive exports through Module 23 |
| 7 | Team-member detail access | Role-based, least-privilege permissions |
| 8 | Notification grouping | Eight operational notification groups |
| 9 | Financial summary and permissions | Four financial categories, with restricted access to sensitive information |
| 10 | Temporary operating controls | Store-level pause on new purchases and existing individual listing controls |

---

# **7.12 Module Completion and Review**

Module 7 defines the functional requirements for:

* Seller Dashboard.  
* Seller Business Overview.  
* Seller Product Summary.  
* Seller Order Summary.  
* Seller Sales Performance.  
* Seller Referral Performance.  
* Seller Financial Summary.  
* Seller Subscription Information.  
* Seller Notifications.  
* Seller Settings.

The module establishes the Seller's central business-management workspace while maintaining clear ownership of the authoritative product, order, referral, attribution, subscription and financial records in their respective modules.

---

# **Overall Decision**

We’ll adopt all ten proposals.

There are three particularly important decisions here:

1. **Dashboard metrics must have central definitions.** The Seller Dashboard, Module 23 and other reporting interfaces should not calculate the same metric differently.

2. **Team permissions must be granular.** A Seller's decision to add a team member must not automatically expose Buyer information, financial records or private referral-network information.

3. **Temporary purchase pauses must not affect existing obligations.** A Seller should be able to stop accepting new purchases without escaping orders already accepted.

These decisions should be incorporated into Module 7.11.5 as approved technical-design direction once you adopt them. The remaining implementation work can then be handled in the Technical Design Specification without reopening the approved product rules.

