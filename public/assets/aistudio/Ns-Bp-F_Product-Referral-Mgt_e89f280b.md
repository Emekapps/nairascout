# **NAIRASCOUT BLUEPRINT**

# **PART F — PRODUCT REFERRAL MANAGEMENT**

### **Purpose**

Part F defines how Scouts distribute products through Nairascout, how product referrals are created and delivered, how recipients interact with them, and how Nairascout preserves the identity and history of each referral event.

It builds on the Scouts List and relationship rules approved in Part E.

An important distinction governs this part:

* **Referral Management** handles the creation, distribution, delivery and lifecycle of product referrals.  
* **Referral Attribution** determines which referral event receives credit when a purchase occurs and which Scouts qualify for commissions.

These are separate platform responsibilities. Part F focuses on Referral Management.

## **F1. Purpose and Scope**

### **F1.1. Purpose**

This part defines the product referral functionality through which Scouts distribute products to potential buyers and expand product distribution through their personal networks.

It establishes:

* Product referral initiation.  
* Recipient selection.  
* Referral event creation.  
* Referral distribution methods.  
* Referral notifications.  
* Referral inbox and history.  
* Recipient interaction with referred products.  
* Referral event lifecycle.  
* Multiple independent referrals for the same product.  
* Duplicate referral prevention.  
* External referral links.  
* Referral eligibility and restrictions.  
* Product availability and listing changes affecting referrals.  
* Referral record integrity.  
* Referral Management security and audit requirements.

### **F1.2. Relationship with Other Parts**

Part F shall operate consistently with:

* Part A — Product Foundation and Strategic Direction.  
* Part B — Users, Accounts, Roles and Permissions.  
* Part C — Seller Plans, Subscriptions and Commercial Entitlements.  
* Part D — Product Listings and Marketplace.  
* Part E — Scouts List, Invitations and Referral Relationships.

Part F shall also provide the operational foundation for subsequent specifications covering:

* Referral Attribution.  
* Checkout and Order Management.  
* Commission Calculation.  
* Scout Wallet and Financial Reconciliation.  
* Fraud Prevention and Trust Management.

### **F1.3. Fundamental Principle**

A product referral is a specific, identifiable distribution event through which a Scout shares a particular product with another person.

Every valid referral event must preserve:

* The product being referred.  
* The Scout who initiated the referral.  
* The intended recipient, where identifiable.  
* The referral event's unique identity.  
* The referral ancestry through which the product reached the recipient.  
* The event's creation time.  
* Its applicable status and history.

A referral event shall never be treated merely as a record that a Scout once shared a product.

It is a distinct commercial event that may later become relevant to purchase attribution and commission eligibility.

---

## **F2. Product Referral Fundamentals**

### **F2.1. Definition**

A product referral occurs when a Scout initiates the distribution of a particular product to another person through an approved Nairascout referral mechanism.

### **F2.2. Referral Initiator**

The Scout who initiates a product referral is the direct referrer for that particular referral event.

The identity of the direct referrer shall be permanently associated with the event.

### **F2.3. Referral Recipient**

The recipient is the person to whom the Scout directs the product referral.

A recipient may be:

* An existing Nairascout user.  
* A person who has not yet registered with Nairascout.

A recipient does not need to be an existing Scouts List contact to open a valid external referral link.

### **F2.4. Product-Specific Nature**

Every referral event must relate to a specific product listing.

A Scout sharing two different products creates two separate referral events.

Similarly, sharing the same product with two different recipients creates separate referral events.

### **F2.5. Referral Event Independence**

Every referral event shall have its own unique identifier.

A referral event shall not be identified solely by:

* The product identifier.  
* The direct referrer's user identifier.  
* The recipient's user identifier.  
* A general referral URL.

The system must be able to distinguish individual referral events even when they concern the same product and involve overlapping users.

### **F2.6. Referral Is Not a Purchase**

Creating or receiving a referral does not constitute:

* A purchase.  
* A completed order.  
* A commission entitlement.  
* A commitment to purchase.  
* A commitment to refer the product further.

A referral only establishes a product-distribution event.

---

## **F3. Initiating a Product Referral**

### **F3.1. SHARE Action**

The platform shall provide a clearly identifiable SHARE action on eligible product listings and product-detail pages.

The SHARE action initiates the product referral process.

### **F3.2. Marketplace Product Card**

As approved in Part D, product cards shall include two primary actions:

* BUY  
* SHARE

Selecting SHARE shall initiate the product-sharing workflow.

### **F3.3. Product Detail Page**

The product-detail page shall also provide an appropriate SHARE action.

A Scout should be able to refer a product without first navigating back to the marketplace feed.

### **F3.4. Refer To Interface**

Selecting SHARE shall open a recipient-selection interface titled:

**Refer To**

The interface shall display the Scout's eligible Scouts List contacts.

### **F3.5. Recipient Selection**

The Scout shall be able to:

* Search their Scouts List.  
* Select one eligible recipient.  
* Initiate the referral.  
* Attach an optional personal message, where supported.

### **F3.6. Multiple Recipients**

A Scout may refer the same product to multiple contacts.

However, each recipient-directed referral must be represented by a distinct referral event.

The system shall not treat a bulk distribution operation as one shared referral event with multiple recipients.

### **F3.7. Recipient Eligibility**

Before creating a referral, the platform shall check whether the intended recipient is eligible to receive it.

The checks shall account for:

* Whether the recipient is an eligible Nairascout user.  
* Whether an active Scouts List relationship exists, where the referral uses the Scouts List.  
* Whether either user has blocked the other.  
* Whether applicable recipient preferences permit the interaction.  
* Whether the product is eligible for referral.  
* Whether the product listing is in a state that permits new referrals.  
* Whether the proposed referral would create a prohibited duplicate or circular path.

### **F3.8. Self-Referral Prevention**

A Scout shall not be permitted to refer a product to themselves.

The system shall enforce this restriction server-side.

### **F3.9. Referral Confirmation**

Following successful referral creation, the platform shall provide confirmation to the initiating Scout.

The confirmation should identify:

* The product.  
* The intended recipient.  
* The referral status.  
* The referral creation time.

---

## **F4. Referral Distribution Methods**

### **F4.1. Supported Distribution Methods**

Nairascout shall support product referral distribution through its internal referral functionality and approved external sharing mechanisms.

### **F4.2. Internal Referral Distribution**

Where the recipient is an existing Nairascout user, the referral shall be delivered through the recipient's Nairascout account.

The platform shall associate the referral event with the recipient's account identity.

### **F4.3. External Referral Links**

Nairascout shall support referral links that allow Scouts to share products with people outside their existing Scouts Lists.

External links may be shared through communication channels outside Nairascout.

### **F4.4. Referral Link Identity**

Every external referral link must resolve to a specific referral event.

The link shall not merely identify the product or the Scout.

It must preserve the relevant referral event identity and ancestry.

### **F4.5. Link Integrity**

The platform shall prevent unauthorised modification of referral-link parameters that could:

* Replace the direct referrer.  
* Rewrite referral ancestry.  
* Change the original referral event.  
* Manufacture additional referral relationships.  
* Redirect attribution to an unrelated Scout.

### **F4.6. Link Reuse**

The platform may allow a valid referral link to be opened more than once.

Repeated link openings shall not automatically create new referral events.

The original referral event shall remain identifiable.

### **F4.7. Link Forwarding**

A recipient may share a referred product further through an approved referral mechanism.

When a valid new referral is created, it shall be recorded as a new event linked to the appropriate upstream referral ancestry.

Simply forwarding an existing referral URL shall not automatically be treated as a new referral event initiated by the person forwarding it.

### **F4.8. External Recipient Registration**

A person who opens a valid external referral link shall be able to proceed through the applicable product discovery, registration and checkout experience.

If registration is required, the platform shall preserve the originating referral event through registration and authentication.

Email OTP onboarding shall not erase or replace valid referral information.

### **F4.9. Unregistered Recipients**

An unregistered recipient shall not be required to create a Scouts List relationship before opening a valid external referral link.

The recipient's subsequent registration shall be handled according to the platform's account and attribution rules.

---

## **F5. Product Referral Creation and Event Records**

### **F5.1. Unique Referral Event**

Every successfully created referral shall receive a unique referral event identifier.

### **F5.2. Minimum Referral Event Information**

A referral event shall contain, at minimum:

| Field | Purpose |
| ----- | ----- |
| Referral event ID | Unique identity of the referral event. |
| Product listing ID | Identifies the referred listing. |
| Product ID | Identifies the underlying product, where separately modelled. |
| Direct referrer ID | Identifies the Scout who initiated the referral. |
| Recipient ID | Identifies the registered recipient, where known. |
| Upstream referral event ID | Links the event to its immediate upstream referral event, where applicable. |
| Referral ancestry | Preserves the complete valid upstream referral path. |
| Creation timestamp | Records when the event was created. |
| Referral channel | Identifies the distribution mechanism. |
| Personal message | Stores an optional message, where provided. |
| Referral status | Identifies the event's current operational status. |
| Expiry information | Records applicable referral validity information. |

Additional fields may be introduced for security, moderation, analytics, attribution and reconciliation.

### **F5.3. Immutable Referral Identity**

Once created, the referral event's unique identity shall not change.

### **F5.4. Referral Ancestry**

Every referral event shall preserve the complete applicable referral ancestry.

The ancestry shall identify the sequence of valid referral events through which the product reached the current recipient.

### **F5.5. Ancestry Preservation**

Referral ancestry shall not be rewritten merely because:

* A Scout removes another Scout from their Scouts List.  
* A user blocks another user.  
* A Scouts List relationship expires or is terminated.  
* A product listing expires.  
* A Scout closes their account.  
* A Scout changes their profile information.

Any legitimate historical referral ancestry must remain available for applicable attribution, financial reconciliation, dispute resolution and fraud investigation.

### **F5.6. Referral Event Versus Relationship**

A referral event shall not be treated as an extension of the Scouts List relationship record.

The two records serve different purposes and shall remain independent.

### **F5.7. Historical Records**

Referral events shall not be physically deleted merely because they become expired, withdrawn, invalidated or otherwise inactive.

Where necessary, their status shall be updated while preserving the historical event record.

---

## **F6. Independent Referral Paths**

### **F6.1. Multiple Paths to the Same Recipient**

The same person may receive the same product through different Scouts and different referral paths.

These paths shall be treated as independent referral events.

### **F6.2. Example**

Assume the following:

* Scout A refers Product X to Scout B.  
* Scout B refers Product X to Scout D.  
* Separately, Scout C refers Product X to Scout D.

Scout D has received the same product through two different referral paths:

**Path 1:** A → B → D

**Path 2:** C → D

Both paths shall remain independently identifiable.

### **F6.3. No Universal Product Referral Tree**

Nairascout shall not assume that every referral for a particular product belongs to one universal referral tree.

Referral ancestry is event-specific.

### **F6.4. Independent Referral Records**

The platform shall preserve separate records for each valid path.

One path shall not overwrite another merely because:

* The product is the same.  
* The recipient is the same.  
* The direct referrer is the same.  
* The referral events occur close together.

### **F6.5. Referral Path Selection**

Where a recipient receives the same product through multiple valid referral paths, the platform shall preserve the identity of each referral.

The particular referral event used to initiate a purchase shall be handled by the Referral Attribution rules.

Part F shall not independently choose a winning referral path.

---

## **F7. Duplicate and Circular Referral Prevention**

### **F7.1. Duplicate Referral Prevention**

The platform shall prevent repeated referrals through the same ancestry from being used to manufacture artificial referral relationships.

### **F7.2. Duplicate Definition**

A repeated referral of the same product to the same recipient through the same direct referrer and the same referral ancestry shall be treated as a duplicate for referral-event creation purposes.

### **F7.3. Different Ancestry**

A referral involving a different legitimate upstream ancestry may create a distinct referral event, even where:

* The product is identical.  
* The recipient is identical.  
* The direct referrer is identical.

### **F7.4. Circular Referral Prevention**

The platform shall prevent circular referral paths.

A user shall not be permitted to create a referral that causes them to reappear in an existing ancestry in a manner that creates a prohibited cycle.

### **F7.5. Self-Referral Prevention**

A user shall not be able to create a referral event in which they are both the direct referrer and recipient.

### **F7.6. Server-Side Validation**

Duplicate and circular referral checks shall be performed server-side.

Frontend checks alone shall not be sufficient.

### **F7.7. Fraud Controls**

Referral creation and subsequent referral activity shall be subject to the platform's fraud-prevention controls.

The system shall be designed to detect patterns suggesting:

* Artificial referral chains.  
* Coordinated referral manipulation.  
* Automated referral creation.  
* Self-referral attempts.  
* Duplicate referral farming.  
* Collusion.

Detailed detection rules shall be specified in the Trust, Safety and Fraud Prevention part.

---

## **F8. Receiving Product Referrals**

### **F8.1. Referral Inbox**

Every registered Scout shall have access to a product referral inbox.

The inbox shall provide a central place to view products referred to the Scout.

### **F8.2. Referral Information**

Each referral entry should display:

* Product image.  
* Product name.  
* Current displayed price.  
* Seller identity.  
* Referral sender's permitted public identity information.  
* Referral date.  
* Optional personal message.  
* Current product availability.  
* Relevant referral status.

### **F8.3. Referral Detail**

Selecting a referral shall open an appropriate product-detail experience.

The recipient should be able to understand:

* What the product is.  
* Its current price.  
* Its relevant specifications.  
* Its availability.  
* The Seller's applicable information.  
* Delivery and return information.  
* The applicable purchase options.

### **F8.4. Recipient Choices**

Receiving a product referral shall not force the recipient to take any action.

The recipient may:

* View the product.  
* Buy the product.  
* Refer the product further, where eligible.  
* Ignore the referral.  
* Manage notifications.  
* Report inappropriate referral behaviour.

### **F8.5. No Purchase Obligation**

A recipient shall not be required to buy a referred product.

### **F8.6. No Further Referral Obligation**

A recipient shall not be required to refer a product further.

### **F8.7. Referral Sender Visibility**

The recipient may see the identity of the Scout who directly referred the product, subject to applicable privacy and account restrictions.

The recipient shall not automatically gain access to the complete upstream referral ancestry.

---

## **F9. Referral Inbox Management**

### **F9.1. Inbox Organisation**

The referral inbox should distinguish between:

* Active referrals.  
* Expired referrals.  
* Unavailable products.  
* Other inactive or historical referrals.

### **F9.2. Referral History**

The platform should retain an appropriate referral history for the recipient.

Historical referrals shall not be presented as currently actionable where their validity has ended.

### **F9.3. Referral Dismissal**

The recipient may be provided with an option to dismiss or archive referrals from their active inbox.

Dismissing a referral shall not:

* Delete the referral event.  
* Rewrite its ancestry.  
* Cancel an existing order.  
* Reverse a legitimate commission.  
* Automatically invalidate an existing checkout session.

### **F9.4. Referral Notifications**

The platform shall provide in-app product referral notifications.

Configurable email notifications shall also be supported.

### **F9.5. Muted Senders**

Where a recipient has muted a Scout, referral notifications from that Scout shall be suppressed according to the approved Part E rules.

Muting shall not automatically prevent referral delivery.

### **F9.6. Blocked Senders**

A blocked user shall not be able to initiate new product referrals to the blocking user.

Blocking shall not erase previously established referral events or their historical ancestry.

### **F9.7. Notification Preferences**

Referral notifications shall be configurable separately from Scouts List invitation notifications and other platform notifications.

---

## **F10. Referral Validity and Lifecycle**

### **F10.1. Separate Validity Concepts**

Nairascout shall distinguish between:

1. Product referral invitation validity.  
2. Product referral attribution validity.  
3. Checkout session validity.  
4. Abandoned checkout attribution retention.

These are separate concepts and shall not be treated as one universal expiry period.

### **F10.2. Referral Invitation Validity**

Referral invitation validity determines how long a product referral remains actionable for its intended recipient.

Its expiry period shall be configurable.

The exact default duration remains to be determined.

### **F10.3. Referral Attribution Validity**

Referral attribution validity determines how long a referral event may generate an attributable purchase.

It shall be configured independently of referral invitation validity.

The exact default attribution period shall be specified in the Referral Attribution part.

### **F10.4. Checkout Session Inactivity**

The approved checkout session inactivity period is:

**30 minutes.**

A checkout session that exceeds this period without qualifying activity shall be treated according to the checkout lifecycle rules.

### **F10.5. Abandoned Checkout Attribution Retention**

The approved abandoned checkout attribution retention period is:

**7 calendar days.**

This period protects an eligible abandoned checkout's original referral attribution according to the applicable rules.

### **F10.6. Checkout Started While Referral Is Valid**

If a valid checkout begins while the originating referral is still valid, subsequent expiry of that referral shall not automatically invalidate the purchase attribution already established for that checkout.

### **F10.7. Existing Abandoned Checkout**

An unexpired abandoned checkout must be resumed or cancelled before another checkout for the same product is initiated, according to the approved checkout rules.

### **F10.8. Referral Expiry**

Referral expiry shall not:

* Delete the referral event.  
* Rewrite referral ancestry.  
* Invalidate an already protected checkout attribution.  
* Cancel an existing order.  
* Erase legitimate accrued commissions.

### **F10.9. Expiry Notifications**

The platform may provide configurable reminders before a referral expires.

The exact reminder schedule remains open.

### **F10.10. Expired Referral Interaction**

An expired referral shall no longer initiate a new purchase attribution through that expired referral event, subject to any protected checkout or attribution rules.

The recipient may still discover the product through the general marketplace if the listing remains active and available.

---

## **F11. Product Listing Changes and Referral Impact**

### **F11.1. Product Information Changes**

The Seller may update product information in accordance with Part D.

Material changes shall be reflected in outstanding product referrals.

### **F11.2. Material Changes**

Changes requiring appropriate updates to outstanding referrals include:

* Product price.  
* Available quantity.  
* Stock status.  
* Product availability.  
* Listing publication status.  
* Other material product information.

### **F11.3. Price Changes**

A product referral shall not be interpreted as a guarantee that the original displayed price will remain unchanged.

The recipient shall be shown the applicable current price before purchase.

Checkout price-locking shall be governed by the Checkout and Order Management part.

### **F11.4. Stock Changes**

Where stock becomes unavailable, outstanding referrals shall reflect the updated availability.

The platform shall prevent new purchases where the product is out of stock.

### **F11.5. Listing Expiry**

Expiry of a product listing shall not automatically erase the referral event.

The platform shall communicate the applicable product availability and listing status to the recipient.

### **F11.6. Listing Withdrawal or Suspension**

Where a Seller withdraws or the platform suspends a listing:

* New purchases shall be prevented as applicable.  
* Outstanding referrals shall reflect the changed listing status.  
* Existing orders shall remain subject to their established obligations.  
* Historical referral events shall be preserved.

### **F11.7. Product Deletion**

Deleting or archiving a product listing shall not result in the destruction of historical referral records, order records or financial records.

The underlying data-retention rules shall govern any eventual archival or deletion of non-essential product information.

---

## **F12. Direct Marketplace Purchases Versus Referred Purchases**

### **F12.1. Distinction**

Nairascout shall preserve the distinction between a direct marketplace purchase and a purchase initiated through a specific product referral.

### **F12.2. Direct Marketplace Purchase**

Where a buyer discovers a product through the general marketplace and selects BUY on the original marketplace listing, the purchase shall be treated as a direct marketplace purchase.

This remains the case even if the buyer previously received referrals for that product.

### **F12.3. Referred Purchase**

Where a buyer selects BUY through a specific valid referral event, the purchase shall be associated with that referral event for subsequent attribution processing.

### **F12.4. No Automatic Attribution**

Simply receiving, viewing, opening or previously interacting with a product referral shall not automatically make every subsequent purchase of that product a referred purchase.

### **F12.5. Attribution Separation**

The definitive rules for:

* Selecting the applicable referral event.  
* Preserving attribution across checkout.  
* Handling multiple referral paths.  
* Resolving competing referral events.  
* Applying referral attribution expiry.  
* Determining commission eligibility.

shall be specified in the Referral Attribution part.

---

## **F13. Referral Communication and User Experience**

### **F13.1. Referral Sharing Experience**

The referral process shall be simple enough for Scouts to distribute products without navigating through unnecessary steps.

### **F13.2. Product Context**

Every referral should carry sufficient product context for the recipient to understand what is being shared.

### **F13.3. Personal Messages**

A Scout may attach an optional personal message to a referral.

The message shall:

* Be associated with the specific referral event.  
* Be visible to the intended recipient.  
* Be subject to applicable content moderation.  
* Not alter referral ancestry or attribution.

### **F13.4. Referral Confirmation**

Following successful referral creation, the initiating Scout should receive confirmation that the referral was created.

The platform shall distinguish successful referral creation from successful notification delivery.

### **F13.5. Failed Delivery**

If an attempted referral notification cannot be delivered, the underlying referral event and notification delivery status shall be handled separately.

The platform shall avoid creating duplicate referral events merely because a notification delivery attempt failed.

### **F13.6. Communication Abuse**

Referral communication shall be subject to rate limits and moderation controls.

The platform shall not permit the referral feature to become a mechanism for harassment or unsolicited bulk messaging.

---

## **F14. Referral Analytics**

### **F14.1. Referral Activity**

The platform may provide Scouts with appropriate referral activity information.

Such information may include:

* Number of referrals initiated.  
* Number of referrals successfully created.  
* Number of referral recipients.  
* Referral activity over time.  
* Product-level referral activity.

### **F14.2. Aggregate Referral Statistics**

Referral analytics shall respect the privacy rules approved in Parts B and E.

A Scout shall not be able to use analytics to identify private downstream buyers or reconstruct another Scout's private referral relationships.

### **F14.3. Working With**

The approved definition remains:

**Working with** means the number of distinct product referral chains in which a Scout participated.

### **F14.4. Total Sold**

The approved definition remains:

**Total sold** means units from completed, non-reversed purchases attributable to those chains in which the Scout qualified for commission.

### **F14.5. No Double Counting**

A completed sale shall not be counted multiple times merely because several Scouts in the same referral chain can see it in their aggregate statistics.

### **F14.6. Analytics Separation**

Referral activity statistics shall not be confused with:

* Completed orders.  
* Attributed purchases.  
* Commissionable purchases.  
* Commission earnings.  
* Available wallet balances.

These shall remain separately identifiable metrics.

---

## **F15. Security, Fraud Prevention and Data Integrity**

### **F15.1. Server-Side Validation**

Referral creation and distribution operations shall be validated server-side.

### **F15.2. Referral Ownership**

A Scout shall not be able to modify another Scout's referral event or claim ownership of another Scout's referral.

### **F15.3. Referral Identifier Protection**

Referral identifiers and links shall be protected against manipulation.

### **F15.4. Referral Ancestry Protection**

The system shall preserve the ancestry associated with every valid referral event.

Ancestry shall not be modified through ordinary user-facing operations.

### **F15.5. Idempotency**

The referral creation process shall support appropriate idempotency controls.

Repeated requests caused by network failures, retries or accidental double-clicking shall not create unintended duplicate referral events.

### **F15.6. Abuse Detection**

The platform shall monitor suspicious referral activity.

Controls shall cover:

* Self-referral attempts.  
* Circular referrals.  
* Duplicate referral farming.  
* Artificial referral chains.  
* Automated distribution.  
* Coordinated referral manipulation.  
* Referral spam.  
* Attempts to circumvent blocking or recipient preferences.

### **F15.7. Audit Trail**

Important referral events shall be auditable.

These include:

* Referral creation.  
* Referral distribution.  
* Notification delivery attempts.  
* Referral expiry.  
* Referral withdrawal or invalidation.  
* Referral dismissal.  
* Referral moderation.  
* Administrative intervention.

### **F15.8. Historical Integrity**

Referral events shall remain available for legitimate:

* Attribution.  
* Commission calculations.  
* Financial reconciliation.  
* Fraud investigation.  
* Dispute resolution.  
* Audit and accountability.

### **F15.9. Privacy**

Referral Management shall not expose private downstream referral information or private buyer identities to unrelated Scouts.

---

## **F16. Technical and Data Requirements**

### **F16.1. Canonical Data Store**

Supabase shall remain the canonical data store for referral-management records.

### **F16.2. Separate Referral Management Domain**

Referral Management shall be implemented as a distinct application domain.

It shall not be merged conceptually or structurally with Referral Attribution.

### **F16.3. Required Data Structures**

The implementation should provide distinct records for:

* Referral events.  
* Referral recipients.  
* Referral ancestry.  
* Referral delivery attempts.  
* Referral notifications.  
* Referral status history.  
* Referral expiry.  
* Referral moderation actions.

### **F16.4. Relationship to Other Domains**

Referral Management shall integrate with:

* User and Account Management.  
* Scouts List and Relationship Management.  
* Product Listings and Marketplace.  
* Notification and Communication.  
* Referral Attribution.  
* Checkout and Order Management.  
* Trust and Fraud Prevention.

### **F16.5. Data Integrity**

The system shall enforce:

* Unique referral event identifiers.  
* Valid product references.  
* Valid initiating Scout identities.  
* Appropriate recipient restrictions.  
* Valid referral ancestry.  
* Duplicate prevention.  
* Circular-path prevention.  
* Historical event preservation.

### **F16.6. Access Control**

Access to referral records shall follow least-privilege principles.

Users shall only access information they are authorised to view.

### **F16.7. Performance**

The referral system shall support growth in:

* Number of registered Scouts.  
* Number of product listings.  
* Number of referral events.  
* Number of referral paths.  
* Number of external referral link visits.  
* Number of referral notifications.

Referral ancestry retrieval and validation shall be designed to remain reliable as the network grows.

---

## **F17. Part F Business Rules**

| Reference | Business rule |
| ----- | ----- |
| F17.1 | A product referral is a distinct event involving a particular product. |
| F17.2 | Every referral event has a unique identifier. |
| F17.3 | A referral event identifies its direct referrer and intended recipient where known. |
| F17.4 | The SHARE action initiates product distribution. |
| F17.5 | The Refer To interface displays eligible Scouts List contacts. |
| F17.6 | A Scout may refer the same product to multiple recipients. |
| F17.7 | Each recipient-directed referral creates a separate event. |
| F17.8 | A Scout cannot refer a product to themselves. |
| F17.9 | External referral links are valid referral entry points. |
| F17.10 | External recipients need not be existing Scouts List contacts. |
| F17.11 | Valid referral ancestry must survive registration and authentication. |
| F17.12 | Each referral event preserves its own ancestry. |
| F17.13 | Different valid referral ancestries remain independent. |
| F17.14 | The same recipient may receive the same product through different valid referral paths. |
| F17.15 | Repeated referrals through the same ancestry shall not manufacture duplicate referral events. |
| F17.16 | A different legitimate upstream ancestry may create a distinct referral event. |
| F17.17 | Circular referral paths shall be rejected. |
| F17.18 | Simply forwarding an existing referral URL does not automatically create a new referral event. |
| F17.19 | Referral recipients are not obligated to buy or refer products further. |
| F17.20 | Receiving a referral does not automatically create a Scouts List relationship. |
| F17.21 | Referral invitation validity and attribution validity are separate. |
| F17.22 | Checkout session inactivity is 30 minutes. |
| F17.23 | Abandoned checkout attribution retention is seven calendar days. |
| F17.24 | Attribution established through a valid checkout shall not automatically be invalidated by subsequent referral expiry. |
| F17.25 | Expiry shall not erase historical referral events or ancestry. |
| F17.26 | Material listing changes shall be reflected in outstanding referrals. |
| F17.27 | Direct marketplace purchases are distinct from purchases initiated through referral events. |
| F17.28 | Referral notification delivery status is separate from referral event creation. |
| F17.29 | Muting suppresses notifications without automatically preventing referral delivery. |
| F17.30 | Blocking prevents new referrals in both directions, subject to approved Part E rules. |
| F17.31 | Referral Management and Referral Attribution shall remain separate platform domains. |
| F17.32 | Referral events and their historical records shall be auditable. |

---

## **F18. Matters Requiring Further Specification**

The following remain open and must not be treated as approved decisions:

| Matter | Current position |
| ----- | ----- |
| Default product referral invitation validity | Configurable; default duration remains open. |
| Product referral attribution validity | To be defined in Referral Attribution. |
| Maximum number of recipients per referral operation | To be determined. |
| Referral creation rate limits | To be determined. |
| Whether a Scout can refer a product to a non-contact directly from the platform without an external link | To be specified. |
| Referral link expiration and regeneration policy | To be specified. |
| Referral inbox retention period | To be determined. |
| Whether recipients can permanently delete or only archive referrals from their interface | To be determined. |
| Referral expiry reminder schedule | To be determined. |
| Detailed treatment of a referral after the Seller's listing is suspended | To be specified. |
| Detailed moderation rules for personal referral messages | To be specified. |
| Detailed referral analytics and dashboard presentation | To be specified. |
| Maximum supported referral ancestry depth | To be determined technically and commercially. |
| Exact referral event status transitions | To be finalised in the technical design. |

---

## **F19. Part F Acceptance Criteria**

Part F shall be considered complete when:

1. Scouts can initiate product referrals through the SHARE action.  
2. The Refer To interface displays eligible Scouts List contacts.  
3. Scouts can search and select referral recipients.  
4. Each recipient-directed referral creates a distinct referral event.  
5. Referral events have unique identifiers.  
6. Referral events preserve their direct referrer and applicable ancestry.  
7. External referral links preserve the identity of their originating referral events.  
8. External recipients can open valid referral links without already being registered.  
9. Referral ancestry survives registration and authentication.  
10. The platform prevents self-referrals.  
11. The platform prevents duplicate referral creation through the same ancestry.  
12. The platform prevents circular referral paths.  
13. Different valid referral paths remain independent.  
14. Recipients can view their product referrals in a referral inbox.  
15. Recipients can view relevant product information and current availability.  
16. Recipients can buy, refer further, ignore or otherwise manage received referrals.  
17. Receiving a referral does not create a Scouts List relationship automatically.  
18. Recipients are not obligated to purchase or refer products.  
19. Referral invitation validity and referral attribution validity are independently configurable.  
20. The approved 30-minute checkout inactivity and seven-calendar-day abandoned checkout attribution retention rules are preserved.  
21. Referral expiry does not erase historical ancestry or protected checkout attribution.  
22. Material product changes are reflected in outstanding referrals.  
23. Direct marketplace purchases remain distinct from referred purchases.  
24. Referral notification delivery is tracked separately from referral creation.  
25. Muting and blocking operate consistently with Part E.  
26. Referral analytics respect approved privacy and aggregate-statistics rules.  
27. Referral Management remains distinct from Referral Attribution.  
28. Referral records are protected by server-side validation and access controls.  
29. Referral events and material changes are auditable.  
30. Historical referral records remain available for legitimate attribution, commission, reconciliation and dispute-resolution purposes.

## **Approved Decisions**

All five decisions are now incorporated into the authoritative Nairascout Blueprint

| \# | Matter | Decision |
| ----- | ----- | ----- |
| 1 | Default product referral validity | 30 calendar days. This gives recipients time to consider a product without leaving old referrals actionable indefinitely. |
| 2 | Maximum recipients per referral operation | 20 recipients per operation initially. This balances convenience with spam prevention. |
| 3 | Referral to non-contacts | Permit external sharing through referral links, but require an established Scouts List relationship for direct in-app referral to a registered user. |
| 4 | Referral inbox management | Allow recipients to archive referrals, rather than permanently delete the underlying records. |
| 5 | Referral ancestry depth | Do not impose an arbitrary commercial depth limit on the referral network. Preserve complete ancestry, while limiting commission eligibility to the thirteen most recent eligible referrers under the approved commission model. |

### **One particularly important architectural distinction**

The referral network may extend beyond thirteen levels, even though commission distribution is limited to the four most recent eligible referrers.

For example, if a purchase originates from a referral chain involving fourty five eligible Scouts, the platform should preserve all fourty five participants in the referral ancestry. Only the thirteen most recent eligible referrers receive commissions for that purchase.

This prevents the commission model from unnecessarily limiting the growth of the referral network.