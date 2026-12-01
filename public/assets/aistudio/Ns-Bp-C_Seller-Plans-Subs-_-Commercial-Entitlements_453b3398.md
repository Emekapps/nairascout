# **NAIRASCOUT BLUEPRINT**

# **PART C — SELLER PLANS, SUBSCRIPTIONS AND COMMERCIAL ENTITLEMENTS**

Part C translates the approved Seller commercial model into operational requirements. It preserves the four approved plans and their existing pricing and feature allowances.

## **C1. Purpose and Scope**

### **C1.1. Purpose**

This part defines the commercial subscription structure through which Sellers access NairaScout's product-listing and business-management capabilities.

It establishes:

* Available Seller subscription plans.  
* Subscription prices.  
* Product listing limits.  
* Monthly publication allowances.  
* Product category allowances.  
* Listing duration.  
* Image and video allowances.  
* Seller analytics.  
* Order and inventory management.  
* Promotional placement entitlements.  
* Team-account access.  
* Subscription renewal and expiry.  
* Subscription upgrades and downgrades.  
* The consequences of subscription changes.

### **C1.2. Relationship with Scout Accounts**

Seller subscriptions apply only to Seller capabilities.

A user shall not be required to purchase a Seller subscription to:

* Maintain a Scout Account.  
* Browse the marketplace.  
* Refer products.  
* Receive product referrals.  
* Participate in eligible referral commissions.  
* Purchase products.

A Seller whose subscription expires or is downgraded shall retain their underlying user identity and Scout functionality.

### **C1.3. Subscription Philosophy**

NairaScout shall provide a free entry-level Seller plan and three paid plans.

The plans shall accommodate Sellers at different stages of commercial activity.

The subscription structure shall provide increasing access to:

* Product publication capacity.  
* Product category coverage.  
* Video content.  
* Business analytics.  
* Promotional opportunities.  
* Team collaboration.  
* Advanced reporting.

The plans shall not determine whether a Scout is eligible to earn referral commissions.

---

## **C2. Seller Subscription Plans**

### **C2.1. Approved Plans and Prices**

NairaScout shall offer four Seller subscription plans:

| Plan | Monthly subscription price |
| ----- | ----- |
| Starter | Free |
| Traction | ₦4,500 |
| Growth | ₦35,000 |
| Growth Plus | ₦250,000 |

These are the approved subscription prices.

The Starter plan shall remain available without a recurring subscription payment.

### **C2.2. Plan Structure**

The four plans shall provide progressively greater commercial capabilities.

**Starter** provides basic Seller functionality for individuals and small businesses beginning to sell through NairaScout.

**Traction** provides additional listing capacity and video support for Sellers seeking greater product visibility.

**Growth** provides increased listing and publication allowances, expanded analytics and promotional placement opportunities.

**Growth Plus** provides the highest listing and publication capacity, larger video allowances, advanced reporting and Seller team-account capabilities.

### **C2.3. Plan Independence**

A Seller may select an eligible plan without changing their Scout identity.

Subscription changes shall not:

* Create a new user account.  
* Replace the Seller's identity.  
* Erase existing product records.  
* Erase historical orders.  
* Erase referral ancestry.  
* Erase legitimate accrued commissions.

---

## **C3. Subscription Entitlements**

### **C3.1. Approved Entitlement Matrix**

The following table defines the approved feature allowances for each plan.

| Capability | Starter | Traction | Growth | Growth Plus |
| ----- | ----- | ----- | ----- | ----- |
| Maximum active product listings | 1 | 3 | 5 | 20 |
| Monthly listing publications | 3 | 10 | 25 | 100 |
| Product categories | 1 | 3 | 10 | All |
| Listing duration | 10 days | 10 days | 10 days | 10 days |
| Product images | 6/listing | 6/listing | 6/listing | 6/listing |
| Video allowance | None | 1/listing | 3/listing | 5/listing |
| Video maximum duration | — | 60 seconds | 120 seconds | 180 seconds |
| Video maximum upload size | — | 30 MB | 100 MB each | 1 GB each |
| Automatic video compression | — | Yes | Yes | No |
| Thumbnail generation | — | No | No | Yes |
| Sales analytics | Basic | Basic | Advanced | Advanced |
| Referral analytics | Basic | Basic | Advanced | Advanced |
| Order management | Basic | Basic | Advanced | Advanced |
| Inventory management | Basic | Basic | Advanced | Advanced |
| Promotional placement | No | No | Yes | Yes |
| Seller team accounts | No | No | No | Yes |
| Advanced reporting | No | No | No | Yes |

### **C3.2. Entitlement Enforcement**

The platform shall enforce subscription entitlements when Sellers:

* Create product listings.  
* Publish products.  
* Republish expired listings.  
* Add product categories.  
* Upload product images.  
* Upload product videos.  
* Access plan-restricted analytics.  
* Use promotional placement functionality.  
* Add business team members.

The user interface shall communicate the relevant plan limit and explain when an action requires an upgrade.

The platform shall not silently permit a Seller to exceed an applicable plan entitlement.

### **C3.3. Plan Entitlement Configuration**

Subscription entitlements should be centrally configurable.

The platform shall not hard-code individual plan limits throughout unrelated application components.

An authorised platform administrator should be able to manage plan entitlements through controlled configuration.

Changes to commercial entitlements shall be auditable and shall not silently alter existing paid subscription commitments.

---

## **C4. Product Listings and Publication Allowances**

### **C4.1. Distinguishing Products, Listings and Publications**

NairaScout shall distinguish three related concepts:

**Product:** The actual item or commercial offering being sold.

**Product Listing:** The Seller's marketplace representation of that product, including its description, price, images, availability and other relevant information.

**Listing Publication:** The act of making a product listing publicly available on the marketplace for its permitted listing duration.

These concepts must remain distinct in the data model and subscription logic.

### **C4.2. Maximum Active Product Listings**

Each Seller plan specifies the maximum number of active product listings that a Seller may maintain simultaneously.

| Plan | Maximum active listings |
| ----- | ----- |
| Starter | 1 |
| Traction | 3 |
| Growth | 5 |
| Growth Plus | 20 |

A Seller shall not be permitted to maintain more active product listings than their current subscription allows.

### **C4.3. Monthly Listing Publications**

Each plan also provides a separate monthly listing publication allowance.

| Plan | Monthly publication allowance |
| ----- | ----- |
| Starter | 3 |
| Traction | 10 |
| Growth | 25 |
| Growth Plus | 100 |

The publication allowance determines how many listing publication events a Seller may use during the applicable monthly allowance period.

The publication allowance is separate from the maximum number of simultaneously active listings.

### **C4.4. Publication Consumption**

Publishing a product listing consumes one publication allowance.

Republishing an expired listing consumes another publication allowance.

Ordinary edits to an existing listing do not consume another publication allowance.

### **C4.5. Ordinary Listing Edits**

A Seller may make ordinary changes to an existing listing without consuming another publication allowance.

Examples include:

* Correcting a description.  
* Updating product specifications.  
* Changing images within the plan's image limit.  
* Correcting minor listing information.  
* Updating other non-material listing details.

The platform shall distinguish ordinary edits from a new publication event.

A listing edit shall not be used to circumvent publication restrictions or materially misrepresent the product.

### **C4.6. Listing Expiry**

Every published product listing shall remain active for 10 calendar days.

This duration applies to all four subscription plans.

At the end of the listing period, the listing shall expire unless the Seller republishes it in accordance with the applicable subscription allowance.

### **C4.7. Republish After Expiry**

A Seller who wishes to make an expired listing active again must republish it.

Republishing:

* Consumes one publication allowance.  
* Starts a new 10-day listing duration.  
* Must comply with the Seller's current active-listing limit.  
* Must comply with current listing and marketplace requirements.

### **C4.8. Active Listing Limit and Publication Allowance Interaction**

The platform shall enforce both limits independently.

For example, a Starter Seller may have three monthly publication allowances but may maintain only one active product listing at a time.

A Seller with an expired listing may use another publication allowance to republish it, subject to the applicable rules.

### **C4.9. Listing Status**

The listing system shall maintain clear lifecycle states.

The detailed listing lifecycle and publication workflow shall be defined in the Product Listing and Marketplace part.

At minimum, the system shall distinguish:

* Draft listings.  
* Published listings.  
* Active listings.  
* Expired listings.  
* Suspended listings.  
* Deleted or withdrawn listings.

---

## **C5. Product Categories**

### **C5.1. Category Allowances**

Each plan specifies the number of product categories in which a Seller may publish listings.

| Plan | Product category allowance |
| ----- | ----- |
| Starter | 1 |
| Traction | 3 |
| Growth | 10 |
| Growth Plus | All |

### **C5.2. Category Selection**

Sellers shall select from NairaScout's approved product category catalogue.

The platform shall govern the category catalogue.

Sellers shall not create unrestricted custom categories that undermine marketplace classification and product discovery.

### **C5.3. Category Enforcement**

The platform shall prevent a Seller from publishing listings in more categories than their current plan permits.

The interface shall clearly communicate category usage and the remaining category allowance.

### **C5.4. Category Changes**

The platform shall support changes to a Seller's selected categories, subject to plan limits and listing requirements.

The exact treatment of existing listings when a Seller changes categories or downgrades their subscription shall follow the subscription transition rules in this part.

---

## **C6. Product Images**

### **C6.1. Image Allowance**

Every Seller plan permits a maximum of six product images per listing.

| Plan | Maximum images per listing |
| ----- | ----- |
| Starter | 6 |
| Traction | 6 |
| Growth | 6 |
| Growth Plus | 6 |

### **C6.2. Image Management**

Sellers shall be able to upload and manage product images within their plan allowance.

The platform shall enforce the image limit during listing creation and editing.

### **C6.3. Image Processing**

The technical image-processing requirements, including accepted file formats, maximum image dimensions, file-size limits and image optimisation, shall be defined in the Technical Architecture and Product Listing parts.

No additional plan-specific image allowance is introduced by this part.

---

## **C7. Product Video**

### **C7.1. Video Availability**

Video support is available only on the paid plans.

Starter Sellers shall not have product-video upload functionality.

### **C7.2. Video Allowances**

| Plan | Maximum videos per listing |
| ----- | ----- |
| Starter | None |
| Traction | 1 |
| Growth | 3 |
| Growth Plus | 5 |

### **C7.3. Maximum Video Duration**

| Plan | Maximum duration per video |
| ----- | ----- |
| Starter | Not available |
| Traction | 60 seconds |
| Growth | 120 seconds |
| Growth Plus | 180 seconds |

### **C7.4. Maximum Video Upload Size**

| Plan | Maximum upload size per video |
| ----- | ----- |
| Starter | Not available |
| Traction | 30 MB |
| Growth | 100 MB |
| Growth Plus | 1 GB |

### **C7.5. Automatic Compression**

Traction and Growth plans shall receive automatic video compression.

Growth Plus shall not use the plan's automatic compression entitlement.

The absence of automatic compression under Growth Plus does not remove the platform's responsibility to enforce applicable upload, storage, playback and technical safety requirements.

### **C7.6. Thumbnail Generation**

Automatic thumbnail generation is available under Growth Plus.

It is not included in Traction or Growth.

The platform may use other standard video-processing mechanisms where technically necessary, but shall not represent them as the Growth Plus thumbnail-generation entitlement.

### **C7.7. Video Entitlement Enforcement**

The platform shall validate:

* Number of uploaded videos.  
* Video duration.  
* Upload file size.  
* Applicable compression entitlement.  
* Applicable thumbnail-generation entitlement.

An upload that exceeds the Seller's plan allowance shall be rejected with a clear explanation.

### **C7.8. Video Infrastructure**

The video infrastructure and processing architecture shall be defined in the Technical Architecture part.

The subscription entitlement system shall remain independent of the specific video-processing provider.

---

## **C8. Sales, Referral, Order and Inventory Analytics**

### **C8.1. Analytics Entitlements**

Each Seller plan provides access to sales analytics and referral analytics.

The level of detail depends on the subscription plan.

| Plan | Sales analytics | Referral analytics |
| ----- | ----- | ----- |
| Starter | Basic | Basic |
| Traction | Basic | Basic |
| Growth | Advanced | Advanced |
| Growth Plus | Advanced | Advanced |

### **C8.2. Basic Analytics**

Basic analytics shall provide the essential information required for Sellers to monitor their marketplace activity.

The detailed metrics shall be defined in the Seller Dashboard part.

### **C8.3. Advanced Analytics**

Growth and Growth Plus Sellers shall receive advanced analytics.

Advanced analytics shall provide more detailed insight into commercial performance and product referral activity.

The exact additional metrics, reporting dimensions and date-range capabilities shall be defined in the Seller Dashboard part.

### **C8.4. Order Management**

Every Seller plan includes order-management functionality.

| Plan | Order management |
| ----- | ----- |
| Starter | Basic |
| Traction | Basic |
| Growth | Advanced |
| Growth Plus | Advanced |

Basic order management shall remain available to Starter and Traction Sellers.

A Seller shall not need to upgrade merely to view and process ordinary customer orders.

### **C8.5. Inventory Management**

Every Seller plan includes inventory-management functionality.

| Plan | Inventory management |
| ----- | ----- |
| Starter | Basic |
| Traction | Basic |
| Growth | Advanced |
| Growth Plus | Advanced |

Basic inventory management shall remain available to Starter and Traction Sellers.

The platform shall not make ordinary stock and availability management exclusive to higher-priced plans.

### **C8.6. Feature Definitions**

The exact distinction between Basic and Advanced analytics, order management and inventory management shall be specified in the relevant functional parts.

The subscription structure establishes entitlement levels but does not, by itself, define every screen, metric or workflow.

---

## **C9. Promotional Placement**

### **C9.1. Availability**

Promotional placement opportunities shall be available to Growth and Growth Plus Sellers.

| Plan | Promotional placement |
| ----- | ----- |
| Starter | Not available |
| Traction | Not available |
| Growth | Available |
| Growth Plus | Available |

### **C9.2. Purpose**

Promotional placement shall provide eligible Sellers with additional opportunities to increase the visibility of their products within designated marketplace promotional areas.

### **C9.3. Separate Commercial Treatment**

Promotional placement is a plan entitlement, not an automatic guarantee of a particular number of impressions, clicks, purchases or sales.

The actual promotional-placement arrangements, available formats, pricing and ranking rules shall be defined separately.

### **C9.4. Eligibility**

Access to promotional placement shall remain subject to:

* Seller account standing.  
* Applicable subscription status.  
* Product eligibility.  
* Marketplace content rules.  
* Any applicable promotional review requirements.

### **C9.5. Promotional Placement Rules**

The platform shall distinguish ordinary marketplace distribution from paid or otherwise designated promotional placement.

The platform shall not misrepresent paid promotional visibility as ordinary organic product discovery.

---

## **C10. Seller Team Accounts**

### **C10.1. Availability**

Seller team-account functionality shall be exclusive to the Growth Plus plan.

| Plan | Seller team accounts |
| ----- | ----- |
| Starter | Not available |
| Traction | Not available |
| Growth | Not available |
| Growth Plus | Available |

### **C10.2. Purpose**

Team accounts shall allow eligible business Sellers to authorise multiple individuals to participate in managing their Seller operations.

### **C10.3. Team Membership**

Team membership shall be associated with the relevant business Seller account.

A team member shall use their own user identity to access authorised business functions.

Team membership shall not require sharing the business owner's authentication credentials.

### **C10.4. Permission Control**

Business owners or authorised administrators shall be able to assign and revoke team access according to the approved permission structure.

The platform shall support least-privilege access.

### **C10.5. Financial and Administrative Restrictions**

Team membership shall not automatically grant access to all business financial records, settlement information, verification evidence or ownership controls.

Access to sensitive functions shall depend on the member's assigned permissions.

### **C10.6. Detailed Team Structure**

The exact number of permitted team members, team-role definitions, permission matrix and any additional team-account limits remain to be specified.

These details shall not be assumed from the general availability of team accounts under Growth Plus.

---

## **C11. Subscription Activation and Renewal**

### **C11.1. Subscription Selection**

A Seller shall be able to select an available subscription plan through the Seller account interface.

The platform shall display:

* Plan name.  
* Subscription price.  
* Billing period.  
* Feature allowances.  
* Applicable restrictions.  
* Renewal information.

### **C11.2. Subscription Activation**

For paid plans, activation shall follow successful completion of the applicable subscription payment process.

For Starter, activation shall not require a recurring payment.

### **C11.3. Subscription Period**

Paid plans shall operate on a monthly subscription basis.

The precise billing-cycle calculation, including the treatment of calendar-month boundaries and dates that do not exist in subsequent months, shall be defined in the subscription implementation specification.

### **C11.4. Automatic Renewal**

The subscription system shall support the approved renewal arrangement.

The exact payment authorisation and recurring-payment mechanism shall be specified in the payment architecture.

### **C11.5. Renewal Notifications**

The platform should notify Sellers about:

* Upcoming subscription renewal.  
* Successful renewal.  
* Failed renewal.  
* Subscription expiry.  
* Available actions following failed payment.

Notifications shall be delivered through the platform's notification service and applicable communication channels.

### **C11.6. Failed Renewal**

Where a paid subscription renewal fails, the platform shall apply the seven-day grace period described in C12.

The platform shall communicate the renewal failure and the steps required to restore the subscription.

---

## **C12. Subscription Expiry and Grace Period**

### **C12.1. Seven-Day Grace Period**

A Seller whose paid subscription renewal fails shall receive a seven-calendar-day grace period.

This period is intended to provide an opportunity to resolve the payment failure without immediate loss of Seller functionality.

### **C12.2. During the Grace Period**

During the grace period, the platform shall preserve the Seller's existing subscription entitlements.

The Seller should be able to resolve the outstanding payment and restore the subscription without having to recreate their listings or Seller profile.

### **C12.3. End of Grace Period**

If the subscription remains unpaid at the end of the grace period, the Seller's subscription shall no longer be treated as active.

The platform shall apply the appropriate expiry or downgrade restrictions.

### **C12.4. Scout Functionality**

Subscription expiry shall not automatically suspend the user's Scout Account.

The user shall retain permitted Scout functionality unless a separate restriction applies.

### **C12.5. Outstanding Orders**

Subscription expiry shall not cancel existing Seller obligations.

Sellers shall remain responsible for fulfilling accepted orders and resolving applicable customer obligations.

The platform shall preserve order-management access necessary to complete these obligations.

---

## **C13. Subscription Upgrades and Downgrades**

### **C13.1. Plan Changes**

The platform shall support Seller subscription upgrades and downgrades.

A Seller may move between available plans subject to the applicable subscription and payment rules.

### **C13.2. Upgrades**

An upgrade increases the Seller's available commercial entitlements.

Following an effective upgrade, the Seller shall receive the applicable higher-plan entitlements.

The exact effective date, payment adjustment and treatment of unused allowances shall be defined in the subscription billing specification.

### **C13.3. Downgrades**

A downgrade reduces the Seller's available commercial entitlements.

If the Seller has more active listings than the new plan permits, the platform shall suspend excess listings rather than delete them.

### **C13.4. Suspended Excess Listings**

Suspended listings shall be preserved in the Seller's account.

They shall not be publicly available for new purchases while suspended.

The Seller shall not be required to recreate the listing merely because the subscription downgrade caused it to exceed the new plan's active-listing limit.

### **C13.5. Reactivating Suspended Listings**

A Seller who upgrades to a plan with sufficient listing capacity may reactivate eligible suspended listings, subject to applicable publication and listing rules.

The exact publication-allowance treatment for reactivation shall be specified in the subscription transition rules.

### **C13.6. Existing Orders and Obligations**

Subscription changes shall not erase or invalidate existing orders, payment records, customer obligations or legitimate financial entitlements.

### **C13.7. Existing Product Media**

A downgrade shall not result in automatic deletion of previously uploaded product images or videos.

The platform shall define how media that exceeds the new plan's allowances is treated when the Seller edits or republishes a listing.

---

## **C14. Subscription Administration**

### **C14.1. Seller Subscription Dashboard**

Each Seller shall have access to a subscription-management interface.

The interface shall display:

* Current plan.  
* Subscription price.  
* Subscription status.  
* Renewal date.  
* Grace-period status, where applicable.  
* Active listing count.  
* Monthly publication allowance.  
* Publications used.  
* Remaining publication allowance.  
* Product category usage.  
* Image and video usage.  
* Available plan upgrades.  
* Available plan downgrades.

### **C14.2. Plan Comparison**

The platform shall provide a plan comparison interface showing the differences between Starter, Traction, Growth and Growth Plus.

The comparison shall clearly communicate the practical effect of upgrading.

### **C14.3. Upgrade Prompts**

Where a Seller attempts an action that exceeds their current plan allowance, the platform may display an upgrade prompt.

The prompt should identify:

* The attempted action.  
* The applicable plan restriction.  
* The relevant higher-plan entitlement.  
* The available upgrade path.

### **C14.4. Administrative Controls**

Authorised platform administrators shall be able to:

* View Seller subscriptions.  
* Review subscription payment status.  
* Investigate failed renewals.  
* Apply authorised subscription adjustments.  
* Review subscription history.  
* Correct subscription records where justified.  
* Configure plan entitlements through controlled procedures.

Material administrative changes shall be recorded in the audit system.

---

## **C15. Subscription Records and Financial Integrity**

### **C15.1. Subscription Records**

The system shall maintain a subscription record for each Seller subscription.

The record should include:

* Subscription identifier.  
* Seller user or business account identifier.  
* Selected plan.  
* Subscription price.  
* Billing period.  
* Start date.  
* Renewal date.  
* Current status.  
* Payment references.  
* Subscription history.  
* Relevant plan entitlement version.

### **C15.2. Historical Subscription Records**

The platform shall preserve historical subscription records.

A Seller changing plans shall not cause the previous subscription history to be overwritten.

### **C15.3. Payment Reconciliation**

Subscription payments shall be reconciled against the applicable payment-provider records.

A subscription shall not be marked as successfully paid merely because the payment interface reports that a payment was initiated.

The system shall rely on verified payment status and reconciliation.

### **C15.4. Subscription Revenue Separation**

Seller subscription revenue shall be accounted for separately from:

* Product transaction commissions.  
* Referral commission liabilities.  
* Seller proceeds.  
* Refunds.  
* Other platform revenue.

This separation is necessary for accurate financial reporting and business-performance analysis.

### **C15.5. Refunds and Subscription Cancellation**

The detailed treatment of subscription refunds, cancellations, chargebacks and payment disputes shall be defined in the financial and payment-management parts.

This part does not establish an automatic refund entitlement or a final subscription refund policy.

---

## **C16. Relationship Between Subscription Revenue and Transaction Commissions**

### **C16.1. Separate Revenue Streams**

NairaScout shall maintain the distinction between:

1. Seller subscription revenue.  
2. Transaction commission revenue.  
3. Other approved commercial revenue opportunities.

### **C16.2. Transaction Commission**

NairaScout's approved transaction commission is 10% of eligible merchandise revenue.

This commission is independent of the Seller's subscription plan.

### **C16.3. Seller Allocation**

The Seller receives 90% of eligible merchandise revenue, subject to the applicable transaction, refund and settlement rules.

### **C16.4. Referral Commission Distribution**

Where a purchase qualifies for referral attribution, eligible Scouts receive the applicable share of NairaScout's 10% commission pool.

The referral commission model shall be governed by the Referral Commission and Financial Management parts.

### **C16.5. No Subscription-Based Referral Discrimination**

A Scout's referral commission eligibility shall not depend on whether the Scout:

* Has a Seller Account.  
* Pays for a Seller subscription.  
* Uses Starter, Traction, Growth or Growth Plus.

The Seller subscription structure shall not be used to restrict ordinary Scout referral earnings.

---

## **C17. Part C Business Rules**

| Reference | Business rule |
| ----- | ----- |
| C17.1 | NairaScout shall provide four Seller plans: Starter, Traction, Growth and Growth Plus. |
| C17.2 | Starter is free. |
| C17.3 | Traction costs ₦4,500 per month. |
| C17.4 | Growth costs ₦35,000 per month. |
| C17.5 | Growth Plus costs ₦250,000 per month. |
| C17.6 | Each plan has a separate maximum active-listing limit. |
| C17.7 | Each plan has a separate monthly publication allowance. |
| C17.8 | Republish after listing expiry consumes another publication allowance. |
| C17.9 | Ordinary listing edits do not consume another publication allowance. |
| C17.10 | Every listing has a 10-day duration. |
| C17.11 | Every plan permits up to six product images per listing. |
| C17.12 | Starter does not include product video uploads. |
| C17.13 | Video allowances and technical limits vary by paid plan. |
| C17.14 | Basic order and inventory management are available on every plan. |
| C17.15 | Advanced analytics, order management and inventory management are available on Growth and Growth Plus. |
| C17.16 | Promotional placement is available on Growth and Growth Plus. |
| C17.17 | Seller team accounts are exclusive to Growth Plus. |
| C17.18 | Failed paid renewals receive a seven-day grace period. |
| C17.19 | Downgrades that exceed the new active-listing limit result in excess listings being suspended, not deleted. |
| C17.20 | Subscription expiry does not automatically remove Scout functionality. |
| C17.21 | Subscription changes do not erase existing orders, referral ancestry or legitimate accrued commissions. |
| C17.22 | Subscription revenue is accounted for separately from transaction commissions and referral liabilities. |

---

## **C18. Matters Requiring Further Specification**

The following matters remain open and should be resolved before the relevant functionality is implemented.

| Matter | Current position |
| ----- | ----- |
| Monthly publication allowance reset | Exact reset date and billing-cycle treatment remain open. |
| Subscription billing date | Exact billing-cycle calculation remains open. |
| Upgrade effective date | To be specified. |
| Upgrade payment adjustment | Proration or other treatment remains open. |
| Downgrade effective date | To be specified. |
| Unused publication allowances | Carryover or expiry treatment remains open. |
| Publication allowance on reactivation | To be specified. |
| Media exceeding downgraded plan limits | Exact treatment remains open. |
| Number of Growth Plus team members | To be specified. |
| Growth Plus team roles and permissions | To be specified. |
| Promotional placement pricing | To be defined separately. |
| Promotional placement inventory and formats | To be defined separately. |
| Subscription cancellation and refunds | To be defined in the financial policy. |
| Exact Basic versus Advanced feature definitions | To be specified in the relevant functional parts. |

These matters shall not be treated as approved rules until separately resolved.

---

## **C19. Part C Acceptance Criteria**

Part C shall be considered complete when:

1. The four approved Seller plans are available.  
2. The approved subscription prices are enforced.  
3. Each plan's active-listing limit is enforced.  
4. Each plan's monthly publication allowance is enforced.  
5. Listing publication and product listing are treated as separate concepts.  
6. Republishing an expired listing consumes another publication allowance.  
7. Ordinary listing edits do not consume another publication allowance.  
8. All plans enforce the 10-day listing duration.  
9. Product category limits are enforced.  
10. All plans enforce the six-image limit.  
11. Video availability, duration and upload-size limits are enforced.  
12. Automatic compression and thumbnail entitlements are applied correctly.  
13. Basic order and inventory management remain available on all plans.  
14. Advanced analytics and management entitlements are restricted to eligible plans.  
15. Promotional placement is restricted to Growth and Growth Plus.  
16. Seller team accounts are restricted to Growth Plus.  
17. The seven-day renewal grace period is enforced.  
18. Subscription expiry does not automatically disable Scout functionality.  
19. Excess listings are suspended rather than deleted following a downgrade.  
20. Existing orders and legitimate financial records survive subscription changes.  
21. Subscription revenue is accounted for separately from transaction commissions and referral liabilities.  
22. Unresolved subscription decisions are documented before implementation.

## **Key matters to resolve**

The approved plans and their allowances are preserved above. However, there are several operational decisions that could materially affect the subscription system.

### **1\. Monthly publication allowance reset**

My recommendation is to reset publication allowances at the beginning of each Seller's subscription billing cycle, rather than on the first day of every calendar month.

For example, if a Seller subscribes on the 12th, their next publication allowance should reset on the 12th of the following month.

This makes the allowance period correspond to the period the Seller pays for.

### **2\. Unused publication allowances**

My recommendation is that unused monthly publication allowances should expire at the end of the applicable subscription cycle and should not accumulate.

Otherwise, a Seller could accumulate a large publication balance over several months and publish far beyond the intended monthly capacity.

### **3\. Downgrade effective date**

I recommend that downgrades take effect at the end of the current paid subscription period.

This avoids removing paid entitlements immediately after a Seller has already paid for them.

### **4\. Upgrade effective date**

I recommend that upgrades take effect immediately after successful payment of any applicable upgrade charge.

The Seller should gain the higher plan's entitlements immediately, subject to the billing rules we approve.

### **5\. Growth Plus team accounts**

I recommend establishing a defined team-member limit rather than offering unlimited team accounts.

This provides a clear commercial entitlement and prevents uncontrolled account sharing.

**Resolutions to Open Decisions** 

Part C is now **APPROVED** and final. Parts A, B and C of the NairaScout Blueprint are now approved.

The five additional decisions are incorporated:

| \# | Decision | Approved rule |
| ----- | ----- | ----- |
| 1 | Publication allowance reset | Resets at the beginning of each Seller's subscription billing cycle. |
| 2 | Unused allowances | Expire at the end of the cycle; no carryover. |
| 3 | Downgrades | Take effect at the end of the current paid subscription period. |
| 4 | Upgrades | Take effect immediately after successful payment of any applicable upgrade charge. |
| 5 | Growth Plus team accounts | Maximum of **5 team-member seats**. |

The Growth Plus plan therefore supports five team members, with the detailed role and permission structure to be defined in the appropriate section.

