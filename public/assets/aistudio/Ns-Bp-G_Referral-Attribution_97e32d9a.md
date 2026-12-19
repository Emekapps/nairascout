# **NAIRASCOUT BLUEPRINT**

# **PART G — REFERRAL ATTRIBUTION**

### **Purpose**

Part G defines how Nairascout identifies the referral event responsible for a purchase and determines which referral ancestry must be used when calculating commissions.

This is one of the most commercially important parts of Nairascout because the platform must reliably distinguish purchases generated through referral networks from ordinary marketplace purchases.

A central principle governs this part:

**A purchase must be attributed to the specific valid referral event through which the buyer initiated that purchase, not merely to a Scout who previously shared the product.**

Part G also establishes how attribution survives registration, authentication, checkout interruptions and referral expiry.

## **G1. Purpose and Scope**

### **G1.1. Purpose**

This part defines the rules and mechanisms through which Nairascout identifies and records the referral event responsible for a purchase.

It establishes:

* Referral attribution fundamentals.  
* Attribution eligibility.  
* Referral-event selection.  
* Direct versus referral-generated purchases.  
* Multiple referral paths.  
* Attribution establishment.  
* Attribution preservation.  
* Attribution validity and expiry.  
* Registration and authentication continuity.  
* Checkout attribution.  
* Competing referral events.  
* Abandoned checkout attribution.  
* Attribution after referral expiry.  
* Attribution after listing changes.  
* Attribution records and auditability.  
* Commission eligibility handoff.

### **G1.2. Relationship with Other Parts**

Part G shall operate consistently with:

* Part A — Product Foundation and Strategic Direction.  
* Part B — Users, Accounts, Roles and Permissions.  
* Part C — Seller Plans, Subscriptions and Commercial Entitlements.  
* Part D — Product Listings and Marketplace.  
* Part E — Scouts List, Invitations and Referral Relationships.  
* Part F — Product Referral Management.

Part G shall provide the authoritative attribution information required by:

* Checkout and Order Management.  
* Commission Calculation.  
* Scout Wallet.  
* Financial Reconciliation.  
* Trust and Fraud Prevention.

### **G1.3. Referral Management Versus Referral Attribution**

Referral Management and Referral Attribution are separate platform domains.

**Referral Management** records the creation and distribution of product referrals.

**Referral Attribution** determines whether a particular purchase originated from a valid referral event and preserves the referral ancestry applicable to that purchase.

Creating a referral does not automatically create a purchase attribution.

A valid purchase attribution is established only when the applicable attribution conditions are satisfied.

---

## **G2. Fundamental Attribution Principles**

### **G2.1. Event-Based Attribution**

Nairascout shall use referral-event-based attribution.

Every attributable purchase must be linked to a specific referral event.

Attribution shall not be based solely on:

* The buyer's previous relationship with a Scout.  
* The buyer's presence in a Scout's Scouts List.  
* The buyer's historical receipt of a product referral.  
* The buyer's previous purchases.  
* The general popularity of a product.  
* A Scout's overall referral activity.

### **G2.2. Specific Referral Event**

A referral event has a unique identifier.

Where a buyer initiates a purchase through a specific valid referral event, that event shall determine the applicable referral ancestry for the purchase.

### **G2.3. Referral Ancestry Preservation**

The complete referral ancestry associated with the selected referral event shall be preserved.

The platform shall not reconstruct or substitute a different ancestry merely because another referral for the same product exists.

### **G2.4. No Automatic Attribution**

Receiving, viewing or opening a product referral shall not automatically attribute every subsequent purchase of that product to that referral.

The purchase must satisfy the applicable attribution rules.

### **G2.5. No Universal Last-Click Attribution**

Nairascout shall not blindly apply a universal last-click rule that allows any later product interaction or referral to overwrite an already established purchase attribution.

Attribution must follow the specific referral-event and checkout rules defined in this part.

### **G2.6. Deterministic Attribution**

Given the same valid referral event, checkout initiation and transaction history, the platform should produce the same attribution result.

The system shall not rely on discretionary or inconsistent attribution decisions.

### **G2.7. Attribution Immutability After Establishment**

Once purchase attribution has been validly established and attached to a checkout session, subsequent referral activity shall not silently replace it.

Any exceptional administrative correction must be authorised, recorded and auditable.

---

## **G3. Direct Purchases Versus Referral-Generated Purchases**

### **G3.1. Two Purchase Categories**

Nairascout shall distinguish between:

1. Direct marketplace purchases.  
2. Referral-generated purchases.

### **G3.2. Direct Marketplace Purchases**

A purchase is a direct marketplace purchase when the buyer discovers the product through the general marketplace and initiates the purchase using BUY on the original marketplace product listing.

### **G3.3. Previous Referral Does Not Automatically Create Attribution**

A buyer may previously have received one or more referrals for a product.

However, if the buyer subsequently navigates to the general marketplace and initiates a purchase through the original marketplace listing, the purchase shall be treated as a direct marketplace purchase.

This rule applies even where:

* The buyer previously received a referral.  
* The buyer opened a referral.  
* The buyer has a Scouts List relationship with the original referrer.  
* The buyer previously considered purchasing through a referral.

### **G3.4. Direct Purchase Commission Treatment**

A direct marketplace purchase shall not generate referral commissions.

Nairascout retains its full 10% transaction commission under the approved commercial model.

### **G3.5. Referral-Generated Purchases**

A purchase is referral-generated when the buyer initiates the purchase through a specific valid referral event and the applicable attribution conditions are satisfied.

### **G3.6. Referral-Generated Purchase Treatment**

For a valid referral-generated purchase:

* The applicable referral event shall be recorded.  
* Its complete referral ancestry shall be preserved.  
* Eligible referrers shall be identified using the approved commission rules.  
* Commission calculations shall use the applicable Nairascout commission pool.

### **G3.7. No Attribution Based Solely on Product Identity**

The fact that a referred purchase and a direct marketplace purchase involve the same product does not make them equivalent.

The purchase initiation path determines which purchase category applies.

---

## **G4. Establishing Purchase Attribution**

### **G4.1. Attribution Entry Point**

A referral attribution process begins when a buyer interacts with a specific valid product referral in a manner that initiates the purchase journey.

### **G4.2. BUY Through a Referral**

When a buyer selects BUY through a specific valid referral event, Nairascout shall identify that referral event as the candidate attribution source.

### **G4.3. Attribution Validation**

Before establishing attribution, the platform shall validate:

* The referral event exists.  
* The referral event is genuine.  
* The referral event relates to the product being purchased.  
* The referral event was valid when the purchase journey was initiated.  
* The referral event has not been invalidated for fraud or another legitimate reason.  
* The referral ancestry is valid.  
* The referral event has not been manipulated.  
* The buyer is not the direct referrer.  
* The transaction is not a prohibited self-referral or artificial purchase.

### **G4.4. Attribution Establishment**

Where all applicable checks succeed, Nairascout shall establish an attribution record linking the checkout session to the originating referral event.

### **G4.5. Attribution Snapshot**

Attribution establishment shall preserve a snapshot of the information required to identify the originating referral and its ancestry.

The snapshot should include:

* Referral event ID.  
* Product ID.  
* Product listing ID.  
* Direct referrer ID.  
* Recipient identity, where available.  
* Complete referral ancestry.  
* Attribution creation timestamp.  
* Attribution validity information.  
* Applicable attribution rule version.  
* Relevant validation result.

### **G4.6. Attribution and Checkout Identity**

The attribution record shall be linked to the applicable checkout session.

The platform shall ensure that the checkout cannot silently become associated with an unrelated referral event.

### **G4.7. Failed Validation**

Where the referral event fails the applicable validation checks, the platform shall not establish referral attribution from that event.

The buyer may still purchase the product through the general marketplace if the product remains eligible for purchase.

### **G4.8. Attribution Confirmation**

The platform should record the successful establishment of attribution internally.

The buyer does not need to be shown private referral ancestry or commission information.

---

## **G5. Multiple Referral Paths**

### **G5.1. Independent Referral Paths**

The same recipient may receive the same product through multiple valid referral paths.

Each path shall retain its own referral event identity and ancestry.

### **G5.2. Example**

Assume:

* Scout A refers Product X to Scout B.  
* Scout B refers Product X to Scout D.  
* Separately, Scout C refers Product X to Scout D.

Scout D has received Product X through:

**Path 1:** A → B → D

**Path 2:** C → D

Both referral paths remain independently valid, subject to their individual expiry and eligibility conditions.

### **G5.3. Selection of a Referral Path**

If Scout D selects BUY through Path 1, the resulting purchase shall use Path 1's referral event and ancestry.

If Scout D selects BUY through Path 2, the resulting purchase shall use Path 2's referral event and ancestry.

### **G5.4. No Automatic Preference for Earlier Referrals**

An earlier referral shall not automatically receive attribution merely because it was created first.

### **G5.5. No Automatic Preference for Later Referrals**

A later referral shall not automatically receive attribution merely because it was created more recently.

### **G5.6. Explicit Referral-Event Selection**

Where multiple valid referrals exist, the referral event through which the buyer actually initiates the purchase shall determine the applicable attribution.

### **G5.7. Marketplace Navigation**

If the buyer leaves the referral experience and subsequently initiates a purchase through the original general marketplace listing, the purchase shall be treated as direct.

### **G5.8. Attribution Isolation**

A referral event selected for one checkout shall not affect another checkout associated with a different valid referral event.

---

## **G6. Attribution Preservation During Registration and Authentication**

### **G6.1. Unregistered Buyers**

A person who opens a valid external referral link may not yet have a Nairascout account.

The platform shall support preservation of the referral attribution context for such users.

### **G6.2. Registration Continuity**

Where registration is required during the purchase journey, the originating referral event shall remain associated with the buyer's purchase journey.

### **G6.3. Email OTP**

Email OTP verification shall not erase or replace valid referral attribution.

### **G6.4. Authentication Continuity**

Logging in, logging out and completing authentication shall not silently substitute another referral event for an attribution already established for an active checkout.

### **G6.5. Account Association**

Once the buyer is authenticated, the platform shall associate the applicable attribution with the correct user identity and checkout session.

### **G6.6. Attribution Integrity**

The system shall prevent a buyer from manipulating registration or authentication steps to:

* Replace the direct referrer.  
* Rewrite referral ancestry.  
* Manufacture another referral event.  
* Claim an unrelated referral path.

### **G6.7. Failed Registration**

If a person abandons registration before completing the required process, the referral context shall be handled according to the applicable session and retention rules.

The exact treatment of unauthenticated referral attribution shall be specified in the technical implementation.

---

## **G7. Attribution Validity and Expiry**

### **G7.1. Separate Validity Periods**

Nairascout shall maintain separate validity periods for:

1. Scouts List invitations.  
2. Product referral invitations.  
3. Product referral attribution.  
4. Checkout sessions.  
5. Abandoned checkout attribution retention.

These periods shall not be treated as interchangeable.

### **G7.2. Scouts List Invitation Validity**

The approved default Scouts List invitation expiry is 30 calendar days.

This period governs the reusable contact invitation, not product purchase attribution.

### **G7.3. Product Referral Invitation Validity**

The approved default product referral invitation validity is 30 calendar days.

A referral that has expired shall no longer be actionable as a new referral-based purchase entry point.

### **G7.4. Product Referral Attribution Validity**

Product referral attribution validity shall determine the period during which a referral event can generate an attributable purchase.

The precise default attribution period remains to be finalised.

It shall be independently configurable.

### **G7.5. Checkout Session Inactivity**

The approved checkout session inactivity period is:

**30 minutes.**

### **G7.6. Abandoned Checkout Attribution Retention**

The approved abandoned checkout attribution retention period is:

**7 calendar days.**

### **G7.7. Referral Valid When Checkout Begins**

Where a buyer begins a valid checkout while the originating referral remains valid, the resulting attribution shall be protected against subsequent expiry of that referral.

### **G7.8. Referral Expiry After Checkout Initiation**

If the originating referral expires after a valid checkout has begun, the expiry shall not automatically invalidate the attribution already established for that checkout.

### **G7.9. Attribution Expiry Before Checkout**

If the referral attribution validity period has expired before the buyer initiates a qualifying checkout, the referral shall not generate a new attributable purchase.

### **G7.10. Protected Checkout Attribution**

An attribution established through a valid checkout shall remain protected for the applicable checkout and abandoned-checkout retention period, subject to the approved rules.

### **G7.11. No Indefinite Protection**

The protection provided by checkout initiation shall not create indefinite attribution.

The applicable checkout and abandoned-checkout retention periods shall govern the continued protection.

---

## **G8. Checkout Attribution**

### **G8.1. Attribution Attachment**

Every checkout shall have an identifiable purchase-origin classification.

Where a checkout is referral-generated, it shall be associated with the originating referral event.

Where a checkout is direct, it shall be classified as a direct marketplace purchase.

### **G8.2. One Attribution Source Per Order Item**

Each purchased product line item shall have one authoritative purchase-origin classification.

A product line item shall not simultaneously be treated as both a direct purchase and a referral-generated purchase.

### **G8.3. Checkout Attribution Lock**

Once attribution has been validly established and attached to a checkout session, the attribution shall be locked for that checkout.

### **G8.4. Later Referrals**

A later referral for the same product shall not overwrite the attribution already locked to an existing checkout.

### **G8.5. Other Referral Interactions**

Opening another referral while an existing checkout remains active shall not silently change the existing checkout's attribution.

### **G8.6. Checkout Resumption**

When a buyer resumes a valid abandoned checkout, the original protected attribution shall be restored.

### **G8.7. Checkout Cancellation**

If a buyer cancels a checkout, the associated attribution shall be handled according to the checkout cancellation and retention rules.

Cancellation shall not erase the historical attribution record.

### **G8.8. New Checkout After Cancellation**

A new checkout may be initiated after the previous checkout has been cancelled, subject to the applicable referral validity and attribution rules.

### **G8.9. One Active or Unexpired Abandoned Checkout**

An unexpired abandoned checkout must be resumed or cancelled before another checkout for the same product is initiated.

This rule prevents simultaneous competing checkout sessions from creating inconsistent purchase attribution.

### **G8.10. Checkout Expiry**

Where a checkout session expires because of inactivity, its attribution shall be handled according to the approved seven-calendar-day abandoned checkout attribution retention period.

---

## **G9. Competing and Conflicting Attribution Events**

### **G9.1. General Principle**

Nairascout shall not resolve competing attribution claims using an arbitrary last-click rule.

Attribution shall follow the specific valid referral event used to initiate the applicable checkout.

### **G9.2. Multiple Referrals Before Checkout**

Where a buyer receives multiple valid referrals before initiating checkout, the referral event through which the buyer selects BUY shall determine the candidate attribution.

### **G9.3. Multiple Referrals During an Active Checkout**

Where a buyer receives another referral after beginning a checkout, the new referral shall not replace the existing checkout attribution.

### **G9.4. Marketplace Purchase After Referral Receipt**

Where the buyer subsequently initiates a purchase through the general marketplace listing, the purchase shall be treated as direct.

### **G9.5. Multiple Checkouts**

The system shall prevent an unexpired abandoned checkout for a product from being bypassed by creating another competing checkout for the same product.

### **G9.6. Conflicting Attribution Records**

Where system errors, duplicated requests or other technical problems create conflicting attribution records, the platform shall apply the authoritative checkout attribution record.

Any correction shall be recorded in the audit history.

### **G9.7. Administrative Corrections**

Authorised administrators may correct an attribution record only through a controlled and auditable process.

Corrections shall require:

* A valid reason.  
* An authorised actor.  
* The original attribution record.  
* The corrected attribution record.  
* A timestamp.  
* Supporting evidence, where applicable.

Ordinary administrative access shall not permit silent rewriting of referral ancestry.

---

## **G10. Referral Expiry and Existing Attribution**

### **G10.1. Referral Expiry**

Expiry of a product referral shall prevent new qualifying purchase journeys from being initiated through that expired referral, subject to the applicable attribution validity rules.

### **G10.2. Existing Attribution**

Expiry shall not automatically invalidate attribution already established through a valid checkout.

### **G10.3. Abandoned Checkout**

An abandoned checkout shall retain its protected attribution during the approved seven-calendar-day retention period.

### **G10.4. Existing Orders**

Expiry of a referral shall not invalidate an order that has already been validly created.

### **G10.5. Historical Commission Records**

Referral expiry shall not erase:

* Completed attribution records.  
* Historical referral ancestry.  
* Legitimate accrued commissions.  
* Financial reconciliation records.  
* Dispute and audit records.

### **G10.6. Attribution After Account Closure**

Closure of a Scout's account shall not automatically erase previously established referral attribution or legitimate accrued commission entitlements.

Applicable account restrictions, fraud controls and financial rules shall continue to apply.

---

## **G11. Attribution and Product Listing Changes**

### **G11.1. Product Identity**

Attribution shall remain linked to the product and referral event that initiated the purchase.

### **G11.2. Listing Expiry**

Expiry of the original listing shall not automatically erase an already established attribution record.

### **G11.3. Listing Withdrawal**

Withdrawal of a listing shall not automatically rewrite existing attribution.

### **G11.4. Listing Suspension**

Where a listing is suspended, the platform shall prevent purchases where required and preserve existing attribution records for legitimate audit and dispute purposes.

### **G11.5. Price Changes**

A price change shall not automatically replace the originating referral event.

The applicable purchase price shall be governed by the checkout pricing rules.

### **G11.6. Stock Changes**

Changes in inventory availability shall not rewrite referral ancestry or purchase-origin records.

### **G11.7. Existing Orders**

Changes in listing status or product availability shall not erase valid existing orders or their associated attribution records.

---

## **G12. Attribution and Commission Eligibility**

### **G12.1. Attribution Does Not Equal Commission**

A valid referral attribution does not automatically guarantee that every Scout in the referral ancestry receives a commission.

Attribution identifies the purchase's referral origin.

Commission eligibility is a separate determination.

### **G12.2. Eligible Referrers**

The platform shall evaluate the preserved referral ancestry to identify eligible referrers for commission distribution.

### **G12.3. Thirteen-Tier Commission Limit**

The approved commission model limits distribution to no more than the four most recent eligible referrers in the purchase's referral ancestry.

### **G12.4. Complete Ancestry Preservation**

The platform shall preserve the complete referral ancestry even when it contains more than four eligible referrers.

The ancestry shall not be truncated merely because the commission model limits payouts to four participants.

### **G12.5. Earlier Referrers**

Referrers earlier in the ancestry than the four most recent eligible referrers shall be excluded from commission distribution for that purchase.

### **G12.6. Commission Calculation**

The commission pool shall be calculated from Nairascout's approved 10% transaction commission on eligible merchandise revenue.

It shall not be calculated from the full product price or the total amount paid by the buyer where delivery charges or other excluded amounts are present.

### **G12.7. Direct Purchases**

Direct marketplace purchases shall not generate referral commissions.

### **G12.8. Reversed Transactions**

Where an order or order item is cancelled, refunded or reversed, the associated commission treatment shall follow the approved financial and commission rules.

### **G12.9. Partial Refunds**

Partial refunds shall trigger proportional recalculation of commission allocations against the retained eligible merchandise value.

### **G12.10. Attribution and Financial Records**

Every commission transaction shall be traceable to:

* The order.  
* The order item.  
* The originating referral event.  
* The preserved referral ancestry.  
* The applicable attribution record.  
* The applicable commission rule version.  
* The beneficiary.  
* The commission amount.

---

## **G13. Attribution and Fraud Prevention**

### **G13.1. Attribution Integrity**

The platform shall protect attribution from manipulation.

### **G13.2. Prohibited Activities**

The system shall detect and prevent, as appropriate:

* Self-referral.  
* Artificial referral chains.  
* Circular referral paths.  
* Duplicate referral manipulation.  
* Referral ancestry manipulation.  
* Coordinated artificial purchases.  
* Seller and Scout collusion.  
* Attempts to replace another Scout's attribution.  
* Attempts to exploit checkout expiry.  
* Attempts to manufacture multiple commission claims for one purchase.

### **G13.3. Attribution Validation**

Attribution validation shall include appropriate checks against:

* Referral-event authenticity.  
* Referral ancestry integrity.  
* Product identity.  
* Buyer identity.  
* Checkout identity.  
* Transaction identity.  
* Applicable referral validity.  
* Fraud and risk indicators.

### **G13.4. Risk-Based Holds**

Where suspicious activity is detected, Nairascout may place affected attribution or commission records under review.

A risk hold shall not silently rewrite the underlying referral event.

### **G13.5. Rejected Attribution**

Where an attribution claim is determined to be fraudulent or invalid, the platform shall record the decision and its reason.

The original historical records shall remain available for audit purposes.

### **G13.6. Dispute Resolution**

Attribution disputes shall be handled through a controlled review process.

The platform shall preserve the relevant referral, checkout, order and transaction records required to investigate a dispute.

---

## **G14. Attribution Records and Auditability**

### **G14.1. Authoritative Attribution Record**

Every attributable purchase shall have an authoritative attribution record.

### **G14.2. Minimum Attribution Fields**

The attribution record shall contain, at minimum:

| Field | Purpose |
| ----- | ----- |
| Attribution ID | Unique attribution identifier. |
| Order ID | Identifies the resulting order, when created. |
| Order item ID | Identifies the specific purchased product line item. |
| Checkout session ID | Identifies the originating checkout session. |
| Referral event ID | Identifies the specific referral event. |
| Product ID | Identifies the purchased product. |
| Product listing ID | Identifies the listing involved. |
| Buyer ID | Identifies the authenticated buyer, where available. |
| Direct referrer ID | Identifies the direct referrer. |
| Referral ancestry snapshot | Preserves the complete applicable ancestry. |
| Purchase-origin type | Direct or referral-generated. |
| Attribution timestamp | Records when attribution was established. |
| Attribution validity | Records applicable validity information. |
| Rule version | Identifies the attribution rules applied. |
| Attribution status | Records the current attribution state. |

Additional fields may be introduced for payment references, fraud assessments, administrative corrections and reconciliation.

### **G14.3. Immutable Historical Record**

The original attribution record shall be preserved.

Where a correction is required, the system shall record the correction as a separate auditable event.

### **G14.4. Rule Versioning**

Attribution decisions shall identify the applicable rule version.

Changes to attribution rules shall not silently rewrite previously established attribution records.

### **G14.5. Audit Trail**

The platform shall record:

* Attribution establishment.  
* Attribution validation.  
* Attribution protection.  
* Attribution expiry.  
* Attribution invalidation.  
* Attribution correction.  
* Administrative intervention.  
* Attribution-related disputes.  
* Attribution-to-order association.

### **G14.6. Reconciliation**

Attribution records shall be reconcilable against:

* Checkout sessions.  
* Orders.  
* Order items.  
* Payment transactions.  
* Commission records.  
* Refunds and reversals.

---

## **G15. Technical and Architectural Requirements**

### **G15.1. Separate Attribution Domain**

Referral Attribution shall be implemented as a distinct application domain from Referral Management.

### **G15.2. Canonical Data Store**

Supabase shall remain the canonical data store for attribution records and related financial references.

### **G15.3. Attribution Service**

The application shall implement a dedicated attribution service responsible for:

* Validating referral events.  
* Establishing attribution.  
* Preserving attribution.  
* Enforcing attribution validity.  
* Attaching attribution to checkout sessions.  
* Resolving applicable attribution records.  
* Providing verified attribution information to commission calculation.

### **G15.4. Checkout Integration**

The attribution service shall integrate with Checkout and Order Management.

The checkout process shall not independently invent or modify referral ancestry.

### **G15.5. Idempotency**

Attribution establishment and order association shall use appropriate idempotency controls.

Repeated requests shall not create multiple conflicting attribution records for the same checkout and order item.

### **G15.6. Server-Side Enforcement**

Attribution validation and assignment shall be enforced server-side.

The browser or mobile client shall not be trusted to determine the authoritative referral source.

### **G15.7. Concurrency**

The system shall protect against simultaneous checkout requests, repeated referral interactions and competing attribution updates.

### **G15.8. Privacy**

Attribution data shall be accessible only to authorised platform processes and users.

A Scout shall not be granted access to private buyer identities or complete downstream referral histories merely because they appear in a referral ancestry.

### **G15.9. Financial Integrity**

Attribution records shall remain consistent with the authoritative financial ledger.

No commission shall be finalised solely on the basis of a frontend referral event or an unverified client-side attribution claim.

---

## **G16. Part G Business Rules**

| Reference | Business rule |
| ----- | ----- |
| G16.1 | Every referral-generated purchase must be linked to a specific referral event. |
| G16.2 | Attribution is event-based, not merely Scout-based. |
| G16.3 | Receiving or opening a referral does not automatically attribute every subsequent purchase. |
| G16.4 | BUY through a specific valid referral event identifies the candidate attribution source. |
| G16.5 | The selected referral event's complete ancestry must be preserved. |
| G16.6 | Direct marketplace purchases remain direct even if the buyer previously received referrals for the product. |
| G16.7 | Direct marketplace purchases do not generate referral commissions. |
| G16.8 | The specific referral event used to initiate a purchase determines its applicable referral ancestry. |
| G16.9 | Different referral paths remain independent. |
| G16.10 | An earlier referral does not automatically override a later explicitly selected referral event. |
| G16.11 | A later referral does not overwrite an attribution already locked to a checkout. |
| G16.12 | Valid referral attribution must survive applicable registration and authentication steps. |
| G16.13 | Email OTP shall not erase or replace valid referral attribution. |
| G16.14 | Product referral invitation validity and attribution validity are separate. |
| G16.15 | Product referral invitation validity defaults to 30 calendar days. |
| G16.16 | Product referral attribution validity is independently configurable; its default remains open. |
| G16.17 | Checkout session inactivity is 30 minutes. |
| G16.18 | Abandoned checkout attribution retention is seven calendar days. |
| G16.19 | Attribution established through a valid checkout is protected against subsequent referral expiry during the applicable protection period. |
| G16.20 | An unexpired abandoned checkout must be resumed or cancelled before another checkout for the same product is initiated. |
| G16.21 | Each purchased product line item shall have one authoritative purchase-origin classification. |
| G16.22 | Attribution corrections must be authorised and auditable. |
| G16.23 | Listing changes shall not silently rewrite existing attribution. |
| G16.24 | Valid attribution does not automatically guarantee commission eligibility. |
| G16.25 | Commission distribution is limited to the four most recent eligible referrers. |
| G16.26 | Complete referral ancestry is retained regardless of the four-referrer commission limit. |
| G16.27 | Commission calculations use Nairascout's approved 10% transaction commission pool. |
| G16.28 | Refunds, cancellations and reversals follow the approved financial rules. |
| G16.29 | Attribution validation and assignment are enforced server-side. |
| G16.30 | Attribution records are preserved and auditable. |

---

## **G17. Matters Requiring Further Specification**

The following matters remain open and shall not be treated as approved decisions until resolved.

| Matter | Current position |
| ----- | ----- |
| Default referral attribution validity | Not yet determined. Must be independently configurable. |
| Whether attribution validity begins at referral creation, first valid opening or another defined event | To be finalzed. |
| Treatment of unauthenticated visitors who open a referral but do not register immediately | To be specified. |
| Technical method for preserving attribution across devices | To be determined. |
| Treatment of multiple products in one checkout where products originate from different referral events | To be specified. |
| Whether an order can contain line items with different attribution sources | Recommended: yes, with attribution recorded separately per order item. Approval required. |
| Exact treatment of a cancelled checkout followed by a new referral | To be specified. |
| Exact attribution treatment after the seven-day abandoned checkout retention period | To be finalized. |
| Treatment of invalid or expired referral links | To be specified. |
| Attribution correction approval permissions | To be specified. |
| Attribution dispute submission and resolution deadlines | To be specified. |
| Exact attribution status model | To be finalised in the technical design. |
| Technical implementation of attribution snapshots and ancestry retrieval | To be specified. |
| Detailed device, session and fraud signals | To be specified in Trust and Fraud Prevention. |

---

## **G18. Part G Acceptance Criteria**

Part G shall be considered complete when:

1. Every referral-generated purchase can be traced to a specific referral event.  
2. The system distinguishes direct marketplace purchases from referral-generated purchases.  
3. Direct marketplace purchases do not generate referral commissions.  
4. Multiple independent referral paths are supported.  
5. The specific referral event used to initiate a purchase determines its applicable attribution.  
6. Complete referral ancestry is preserved.  
7. Referral attribution survives applicable registration and authentication steps.  
8. Email OTP does not erase valid referral attribution.  
9. Attribution is attached to the applicable checkout session.  
10. Attribution is locked once validly established for that checkout.  
11. Later referrals cannot silently overwrite an existing checkout attribution.  
12. Direct marketplace navigation and purchase are treated as direct purchases.  
13. Referral invitation validity and attribution validity are separate.  
14. The approved 30-minute checkout inactivity rule is enforced.  
15. The approved seven-calendar-day abandoned checkout attribution retention rule is enforced.  
16. Protected checkout attribution survives subsequent referral expiry during its applicable protection period.  
17. An unexpired abandoned checkout must be resumed or cancelled before another checkout for the same product is initiated.  
18. Each purchased product line item has one authoritative purchase-origin classification.  
19. Attribution records preserve the originating referral event and complete ancestry.  
20. Listing changes do not silently rewrite existing attribution.  
21. Attribution and commission eligibility remain separate determinations.  
22. Commission distribution respects the approved four-most-recent-eligible-referrers rule.  
23. Full ancestry remains available even when it exceeds four commissionable levels.  
24. Refunds, cancellations and reversals are reflected in the applicable financial records.  
25. Attribution corrections are controlled and auditable.  
26. Fraud controls protect attribution from manipulation.  
27. Attribution records reconcile with checkout, order, payment and commission records.  
28. Attribution Management remains a distinct application domain from Referral Management.  
29. Server-side validation and permission enforcement protect all authoritative attribution operations.

## **Approved Decisions**

These five decisions are incorporated as approved decisions.

| \# | Matter | Decision |
| ----- | ----- | ----- |
| 1 | Default attribution validity | 30 calendar days from referral creation, matching the approved referral invitation validity. Keep the two settings independently configurable so they can be changed separately. |
| 2 | Attribution start event | Start attribution validity when the referral is successfully created, not when the recipient first opens it. This prevents indefinitely extending old referrals through repeated opening. |
| 3 | Multiple products in one checkout | Allow different order items to have different attribution sources. Attribution should be recorded per order item, not just at order level. |
| 4 | Cross-device attribution | Preserve attribution through the authenticated Nairascout account and checkout session. Do not rely exclusively on browser cookies or device identifiers. |
| 5 | Attribution after seven-day abandoned checkout retention | Once the seven-day retention period expires without a completed purchase, release the protected attribution. Any subsequent purchase must establish fresh attribution through a currently valid referral or be treated as direct. |

### **One important distinction about attribution validity**

We would keep these three validity periods separate and independently configurable:

| Period | Duration | Purpose |
| ----- | :---- | ----- |
| Product referral invitation validity | 30 days | How long the recipient can act on the referral. |
| Referral attribution validity | 30 days | How long the referral can generate an attributable purchase. |
| Abandoned checkout attribution retention | 7 days | How long an already established checkout attribution remains protected after abandonment. After the seven-day abandoned-checkout retention period expires without purchase, protected attribution is released. A subsequent purchase requires fresh valid referral attribution or is treated as direct. |

This prevents an old referral from generating commissions indefinitely while still giving a genuine buyer reasonable time to complete a purchase.