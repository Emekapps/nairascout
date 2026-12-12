# **NAIRASCOUT BLUEPRINT**

# **PART D — PRODUCT LISTINGS AND MARKETPLACE**

Part D builds on the approved Seller subscription entitlements in Part C. It does not change the approved subscription prices, listing limits, publication allowances or other plan restrictions.

## **D1. Purpose and Scope**

### **D1.1. Purpose**

This part defines the product-listing and marketplace functionality through which Sellers make products available to Buyers and Scouts.

It establishes:

* Product and product-listing concepts.  
* Product listing information and requirements.  
* Listing creation and publication.  
* Product images and videos.  
* Product pricing and availability.  
* Inventory information.  
* Listing lifecycle and expiry.  
* Marketplace product discovery.  
* Product cards and product detail pages.  
* Direct purchasing and product referral entry points.  
* Product availability and listing-status changes.  
* Seller responsibilities concerning product information.  
* Marketplace administration and listing integrity.

### **D1.2. Relationship with Other Parts**

Part D shall operate consistently with:

* Part A — Product Foundation and Strategic Direction.  
* Part B — Users, Accounts, Roles and Permissions.  
* Part C — Seller Plans, Subscriptions and Commercial Entitlements.

The following distinctions are particularly important:

1. A Seller's subscription determines their permitted listing and publication capacity.  
2. A product listing makes a Seller's product available for marketplace discovery.  
3. A product referral distributes a product through a Scout's personal referral network.  
4. A purchase initiated from an original marketplace listing is a direct marketplace purchase.  
5. A purchase initiated through a specific product referral is subject to that referral event's attribution rules.

These activities must remain distinct in the platform's architecture and business logic.

---

## **D2. Product and Listing Concepts**

### **D2.1. Product**

A product represents the actual item or commercial offering a Seller intends to sell.

It may be a physical product or another product category permitted by NairaScout's marketplace policies.

A product record should contain the underlying product information independently of the individual listing publication.

### **D2.2. Product Listing**

A product listing is the Seller's presentation of a product on NairaScout.

It contains the information necessary for prospective Buyers and Scouts to:

* Identify the product.  
* Understand its characteristics.  
* Evaluate its price.  
* Determine whether it is available.  
* Understand applicable delivery arrangements.  
* Review relevant purchase conditions.  
* Decide whether to buy or refer it.

### **D2.3. Listing Publication**

A listing publication is an event through which a product listing becomes publicly available on the marketplace for its permitted duration.

Publication is subject to:

* Seller subscription entitlements.  
* Seller verification requirements.  
* Marketplace listing requirements.  
* Product eligibility.  
* Applicable moderation and approval controls.

### **D2.4. Separation of Records**

The platform shall distinguish the following records:

1. Product record.  
2. Seller product-listing record.  
3. Listing publication record.  
4. Product referral event.  
5. Purchase and order records.

A listing publication shall not create a new product identity.

Similarly, a product referral shall not create a new product listing.

### **D2.5. Product Identity**

The platform should maintain a stable product identifier for each Seller's product record.

Changes to a listing's description, images or other ordinary information should not unnecessarily create a new product record.

Where a Seller materially changes the identity of what is being sold, the platform may require a new product record or listing, subject to marketplace rules.

The exact criteria for material product changes remain to be specified.

---

## **D3. Seller Eligibility and Listing Permissions**

### **D3.1. Seller Account Requirement**

Only users with activated Seller capabilities may create and manage Seller product listings.

A user with only a Scout Account shall not be permitted to publish products as a Seller.

### **D3.2. Seller Verification**

Seller verification is mandatory before a Seller's first product publication.

An unverified Seller may be able to prepare draft listings, but shall not be permitted to publish them.

The verification process shall be governed by the Seller Verification and Trust Management part.

### **D3.3. Seller Subscription Entitlements**

Every listing operation shall respect the Seller's current subscription entitlements.

These include:

* Maximum active listings.  
* Monthly publication allowance.  
* Product category allowance.  
* Image allowance.  
* Video allowance.  
* Video duration limits.  
* Video upload-size limits.

The platform shall enforce these limits at the server or data-access layer, not merely through interface restrictions.

### **D3.4. Seller Account Status**

A Seller whose account is suspended or otherwise restricted may lose the ability to publish new listings.

Existing listings may be suspended or otherwise restricted according to the reason for the account restriction and applicable marketplace rules.

### **D3.5. Seller Responsibility**

The Seller is responsible for ensuring that information submitted in a product listing is accurate, complete and not misleading.

The Seller remains responsible for:

* Product authenticity.  
* Product quality.  
* Product sourcing.  
* Accurate product descriptions.  
* Correct pricing.  
* Stock availability.  
* Packaging.  
* Delivery and fulfilment.  
* Applicable warranties.  
* Returns and product support.

NairaScout provides the marketplace and referral infrastructure; it does not become the manufacturer or physical supplier of listed products merely by hosting their listings.

---

## **D4. Product Listing Information**

### **D4.1. Required Listing Information**

A product listing shall contain the information necessary to identify and evaluate the product.

The listing structure shall support the following information:

| Field | Description |
| ----- | ----- |
| Product name | Name or title of the product. |
| Product description | Explanation of the product and its relevant characteristics. |
| Product category | Approved marketplace category. |
| Product images | Visual representations of the product. |
| Product videos | Optional video demonstrations, subject to plan entitlements. |
| Price | Current selling price. |
| Available quantity | Quantity available for sale, where inventory is quantity-based. |
| Specifications | Relevant product characteristics and technical details. |
| Delivery information | Applicable delivery arrangements and information. |
| Return policy | Seller's applicable return conditions. |
| Warranty information | Warranty details, where applicable. |
| Availability | Whether the product is currently available for purchase. |
| Seller identity | Identity and applicable public Seller information. |

The platform may require additional fields for particular product categories.

### **D4.2. Product Name**

The product name shall clearly identify the item being offered.

Sellers shall not use misleading product names or unrelated keywords merely to manipulate marketplace discovery.

### **D4.3. Product Description**

The description shall provide useful information about the product.

It should explain relevant characteristics, intended use, features, limitations and other details that may affect a Buyer's purchasing decision.

Descriptions shall not contain:

* False claims.  
* Misleading product representations.  
* Unrelated promotional material.  
* Prohibited content.  
* Information designed to misrepresent product availability or pricing.

### **D4.4. Product Specifications**

The listing shall support product-specific specifications.

Examples may include:

* Size.  
* Weight.  
* Colour.  
* Material.  
* Model.  
* Dimensions.  
* Technical characteristics.  
* Compatibility.  
* Other category-specific attributes.

The exact specification fields may vary by product category.

### **D4.5. Product Category**

Every published listing shall belong to an approved NairaScout product category.

A Seller's permitted category selection shall be determined by their current subscription plan.

The platform shall use product categories to support:

* Marketplace navigation.  
* Product discovery.  
* Scout preferences.  
* Product filtering.  
* Marketplace reporting.  
* Category-specific listing requirements.

### **D4.6. Product Media**

A Seller shall be able to attach images and, where permitted by their plan, videos.

The approved media limits are defined in Part C.

The platform shall validate uploaded media before accepting it.

### **D4.7. Seller Identity**

A product listing shall display the relevant Seller identity.

The listing shall distinguish between:

* The Seller's public identity.  
* The Seller's verification status.  
* The Seller's subscription plan, where the platform chooses to display it.

A paid Seller badge shall not be represented as proof of product quality, product authenticity or guaranteed transaction safety.

### **D4.8. Listing Information Integrity**

The platform shall retain a record of material listing changes where necessary for:

* Purchase disputes.  
* Product misrepresentation investigations.  
* Price-change investigations.  
* Marketplace moderation.  
* Seller accountability.

The exact change-history retention and display rules shall be defined in the technical and trust-management specifications.

---

## **D5. Product Images and Videos**

### **D5.1. Product Images**

Every plan permits a maximum of six images per listing.

The platform shall allow Sellers to:

* Upload product images.  
* Preview uploaded images.  
* Select a primary image.  
* Reorder images.  
* Replace images.  
* Remove images.

The primary image shall be used as the principal visual representation of the product in marketplace listings and product cards.

### **D5.2. Image Quality and Integrity**

The platform shall implement appropriate image validation and processing.

It should prevent:

* Unsupported file formats.  
* Corrupt uploads.  
* Unreasonably large image files.  
* Malicious files.  
* Images that violate marketplace content policies.

The platform may implement image optimisation and standardised display dimensions.

### **D5.3. Product Videos**

Product videos shall be available according to the Seller's subscription plan.

The approved limits are:

| Plan | Videos per listing | Maximum duration | Maximum upload size |
| ----- | ----- | ----- | ----- |
| Starter | None | — | — |
| Traction | 1 | 60 seconds | 30 MB |
| Growth | 3 | 120 seconds | 100 MB each |
| Growth Plus | 5 | 180 seconds | 1 GB each |

### **D5.4. Video Processing**

Video processing shall follow the entitlements established in Part C.

* Traction: automatic compression.  
* Growth: automatic compression.  
* Growth Plus: no automatic compression entitlement; thumbnail generation is included.

The platform shall reject uploads that exceed the applicable plan limits.

### **D5.5. Video Presentation**

Where a listing contains videos, the product detail page shall present them alongside the product's other media.

The platform shall support appropriate video playback without requiring Buyers or Scouts to download the original upload.

### **D5.6. Media Storage and Lifecycle**

Product media shall be associated with the relevant product listing and managed according to the platform's media-storage architecture.

The system shall not delete media merely because a listing expires.

The exact media-retention and deletion policy shall be specified in the Technical Architecture and Data Management parts.

---

## **D6. Product Pricing**

### **D6.1. Selling Price**

Every published listing shall display a clear product selling price.

The price shall be the amount the Seller is offering the product for, excluding separately identified delivery charges and applicable taxes.

### **D6.2. Price Currency**

The initial marketplace pricing and transaction model shall use Nigerian naira (₦).

The architecture should avoid assumptions that would prevent additional currencies from being introduced in the future.

### **D6.3. Price Changes**

Sellers shall be able to update product prices.

Ordinary price updates shall not automatically consume another monthly publication allowance.

The platform shall ensure that a Buyer sees the applicable current price before confirming a purchase.

### **D6.4. Price Transparency**

The marketplace shall distinguish:

* Merchandise price.  
* Discounts, where applicable.  
* Delivery charges.  
* Separately charged taxes, where applicable.  
* Total amount payable.

The platform shall not present delivery charges or other additional costs as though they were included in the merchandise price unless they genuinely are.

### **D6.5. Price Changes Affecting Existing Referrals**

Where a Seller changes a product price, outstanding product referrals shall reflect the applicable current product information.

A referral recipient shall not be led to believe that an outdated price is still guaranteed.

Where a checkout has already been initiated, the checkout and purchase rules shall determine which price applies.

The detailed price-locking rules shall be specified in the Checkout and Purchase Management part.

### **D6.6. Pricing Manipulation**

The platform shall be able to investigate suspicious pricing behaviour, including:

* Artificial price inflation.  
* Misleading discount claims.  
* Repeated price changes intended to deceive Buyers.  
* Product listings with materially inconsistent pricing information.

---

## **D7. Product Availability and Inventory**

### **D7.1. Product Availability**

Every listing shall communicate whether the product is currently available for purchase.

The platform shall distinguish product availability from listing publication status.

For example, a listing may remain published while the product is temporarily unavailable.

### **D7.2. Inventory Quantity**

Where a product is quantity-based, the Seller shall be able to specify available stock.

The platform shall maintain an inventory record or equivalent availability representation.

### **D7.3. Inventory Management Entitlements**

Basic inventory management is available under all Seller plans.

Advanced inventory management is available under Growth and Growth Plus.

The exact differences between Basic and Advanced inventory functionality shall be defined in the Seller Dashboard and Order Management specifications.

### **D7.4. Stock Updates**

Sellers shall be able to update product stock information.

The platform shall reflect material stock changes in the marketplace and in outstanding product referrals.

### **D7.5. Out-of-Stock Products**

Where the available quantity reaches zero, the product shall no longer be presented as available for new purchases.

The listing may remain visible with an appropriate unavailable or out-of-stock indication, subject to marketplace rules.

The platform shall not allow new purchases to exceed available stock through ordinary checkout operations.

### **D7.6. Temporarily Unavailable Products**

A Seller may mark a product temporarily unavailable.

The platform shall prevent new purchases while the product is unavailable.

The Seller may restore availability when the product becomes available again.

### **D7.7. Inventory Reservation**

The platform shall account for inventory during checkout to reduce the risk of multiple Buyers purchasing the same limited stock.

The exact inventory reservation mechanism, reservation duration and release conditions shall be defined in the Checkout and Order Management parts.

### **D7.8. Existing Orders**

A subsequent product availability change shall not erase or invalidate an already accepted order.

The Seller remains responsible for fulfilling existing order obligations or resolving the applicable cancellation and refund process.

---

## **D8. Listing Creation and Publication**

### **D8.1. Listing Creation**

An eligible Seller shall be able to create a product listing through the Seller interface.

The listing creation process shall collect the required product information and media.

### **D8.2. Draft Listings**

The platform shall support draft listings.

A draft shall allow the Seller to prepare and review product information before publication.

A draft shall not be publicly discoverable as an active marketplace listing.

### **D8.3. Publication Requirements**

Before publication, the platform shall validate:

1. Seller account eligibility.  
2. Seller verification status.  
3. Seller subscription status.  
4. Active-listing capacity.  
5. Remaining monthly publication allowance.  
6. Product category entitlement.  
7. Required listing information.  
8. Image and video limits.  
9. Product eligibility.  
10. Applicable moderation requirements.

### **D8.4. Publication Allowance Consumption**

Publishing a listing consumes one publication allowance.

The allowance shall be deducted only when the publication event is successfully completed.

An unsuccessful publication attempt shall not consume an allowance.

### **D8.5. Publication Duration**

Every published listing shall have a duration of 10 calendar days.

This duration is identical across Starter, Traction, Growth and Growth Plus.

### **D8.6. Publication Confirmation**

Following successful publication, the platform shall:

* Make the listing available for marketplace discovery.  
* Record the publication event.  
* Record the publication start and expiry timestamps.  
* Update the Seller's active-listing count.  
* Update the Seller's publication allowance usage.  
* Make the listing eligible for applicable marketplace distribution.

### **D8.7. Listing Publication History**

The platform shall maintain publication history.

This shall enable the system to determine:

* When a listing was published.  
* When it expires.  
* Whether it was republished.  
* Which subscription allowance was consumed.  
* Which Seller account initiated the publication.

### **D8.8. Republishing**

An expired listing may be republished if the Seller:

* Has sufficient publication allowance.  
* Has sufficient active-listing capacity.  
* Meets current subscription requirements.  
* Meets applicable marketplace requirements.

Republishing consumes another publication allowance and begins a new 10-day publication period.

### **D8.9. Ordinary Listing Edits**

Ordinary edits shall not consume another publication allowance.

The platform shall distinguish ordinary edits from republishing.

### **D8.10. Material Listing Changes**

The platform may require additional review where a change materially alters:

* Product identity.  
* Product category.  
* Product authenticity representation.  
* Product safety information.  
* Other material purchase conditions.

The precise criteria and approval workflow remain to be specified.

---

## **D9. Listing Lifecycle and Status**

### **D9.1. Listing Statuses**

The listing system shall support distinct states.

At minimum:

| Status | Meaning |
| ----- | ----- |
| Draft | Prepared but not published. |
| Published | Successfully made available on the marketplace. |
| Active | Currently published and eligible for applicable marketplace activity. |
| Expired | Publication duration has ended. |
| Suspended | Temporarily restricted by Seller action or platform intervention. |
| Withdrawn | Removed from active marketplace availability by the Seller. |
| Rejected | Publication or continued availability denied through an applicable review process. |

The final technical status model shall avoid contradictory or overlapping states.

### **D9.2. Publication Expiry**

A listing automatically reaches its expiry time after 10 calendar days.

The system shall prevent an expired listing from being treated as a newly published active listing without a valid republishing event.

### **D9.3. Seller Withdrawal**

A Seller may withdraw a listing from marketplace availability, subject to existing order obligations.

Withdrawing a listing shall not erase:

* Existing orders.  
* Purchase records.  
* Referral ancestry.  
* Financial records.  
* Historical listing information required for accountability.

### **D9.4. Platform Suspension**

NairaScout may suspend a listing where necessary for:

* Policy violations.  
* Suspected fraud.  
* Misrepresentation.  
* Product safety concerns.  
* Seller account restrictions.  
* Legal or regulatory requirements.  
* Other legitimate marketplace-integrity reasons.

### **D9.5. Rejection**

A listing that fails applicable publication or moderation requirements may be rejected.

The Seller should receive an appropriate explanation and, where permitted, an opportunity to correct the issue.

### **D9.6. Expiry and Existing Referrals**

Listing expiry shall stop the listing from being treated as an active marketplace publication.

However, expiry shall not automatically invalidate a referral event or purchase attribution that was validly established before expiry.

Referral invitation validity, attribution validity and checkout protection shall follow the separate rules in the Referral Management and Referral Attribution parts.

### **D9.7. Expiry and Existing Orders**

Listing expiry shall not cancel accepted orders.

Existing order obligations shall continue to be managed through the Order Management system.

---

## **D10. Marketplace Discovery and Product Distribution**

### **D10.1. Marketplace Purpose**

The marketplace shall provide a central environment through which Buyers and Scouts discover products offered by eligible Sellers.

It shall support both:

* Direct product discovery and purchasing.  
* Product discovery followed by referral distribution.

### **D10.2. Marketplace Feed**

The marketplace shall present eligible published products through an organised discovery interface.

Products shall be displayed using product cards.

### **D10.3. Product Distribution**

NairaScout shall support product distribution based on relevant discovery and matching criteria.

These may include:

* Product categories.  
* Geographic location.  
* Price range.  
* Preferred brands.  
* Product characteristics.  
* Delivery availability.  
* Other relevant product and user preferences.

### **D10.4. Scout Product Discovery**

Scouts shall be able to discover products that may be relevant to their personal interests and referral networks.

Discovery shall not require a Scout to operate as a public influencer or maintain a large public audience.

### **D10.5. Buyer Product Discovery**

Buyers shall be able to browse and discover products without being required to become Sellers or participate in referral marketing.

### **D10.6. Product Search**

The marketplace shall support product search.

Search shall enable users to locate relevant products using appropriate product information, including names, categories and other searchable attributes.

### **D10.7. Product Filtering**

The marketplace should support relevant product filters, including:

* Category.  
* Price range.  
* Availability.  
* Location or delivery coverage.  
* Other relevant product characteristics.

The precise filter set shall be defined during the marketplace interface and search-engine design.

### **D10.8. Product Sorting**

The marketplace should support useful product sorting options.

The exact ranking and sorting mechanisms remain to be specified.

### **D10.9. Marketplace Ranking Integrity**

Marketplace discovery shall distinguish ordinary organic product distribution from paid or designated promotional placement.

The platform shall not misrepresent paid placement as organic ranking.

Promotional placement eligibility is governed by Part C and the applicable promotional-placement rules.

### **D10.10. Product Availability in Discovery**

Products that are unavailable, expired, suspended or otherwise ineligible shall not be presented as available for new purchases.

The platform may continue to display certain unavailable products with clear status information where doing so is useful and permitted.

---

## **D11. Product Cards**

### **D11.1. Purpose**

Product cards shall provide a concise presentation of products in marketplace feeds, search results and other discovery surfaces.

### **D11.2. Required Product Card Information**

A product card shall display:

1. Product image.  
2. Product name.  
3. Product price.  
4. Seller name.  
5. Seller badge, where applicable.  
6. Brief product description.  
7. Product availability.  
8. BUY action.  
9. REFER action.

### **D11.3. Product Card Navigation**

Tapping the product card outside the BUY and REFER action areas shall open the product detail page.

### **D11.4. BUY Action**

The BUY button on an original marketplace product card shall initiate a direct purchase journey.

This is a direct marketplace purchase and shall not create referral commission eligibility merely because the Buyer may previously have received a referral for the same product.

The applicable checkout and purchase attribution rules shall determine the transaction's classification.

### **D11.5. REFER Action**

The REFER button shall initiate the product referral process.

It shall open a page titled **Refer To**.

The page shall display the Scout's Scouts List and allow the Scout to select an eligible recipient.

The referral process shall create a product-specific referral event.

### **D11.6. Seller Badge**

The Seller badge shall indicate that the Seller has activated Seller capabilities.

It shall not automatically imply:

* Product authenticity.  
* Product quality.  
* Guaranteed delivery.  
* Endorsement by NairaScout.  
* A guarantee against fraud.

Seller verification status shall be represented separately where appropriate.

### **D11.7. Product Card Accuracy**

Product cards shall display current and accurate product information.

Where material product information changes, the platform shall update the relevant marketplace presentation.

---

## **D12. Product Detail Page**

### **D12.1. Purpose**

The product detail page shall provide a more complete presentation of the product.

It shall enable Buyers and Scouts to evaluate the product before deciding to purchase or refer it.

### **D12.2. Product Information**

The page shall present relevant listing information, including:

* Product name.  
* Product description.  
* Category.  
* Images.  
* Videos, where available.  
* Price.  
* Specifications.  
* Availability.  
* Delivery information.  
* Return policy.  
* Warranty information, where applicable.  
* Seller identity.  
* Applicable Seller verification information.

### **D12.3. Purchase and Referral Actions**

The product detail page shall provide the appropriate BUY and REFER actions.

The actions shall preserve the distinction between direct marketplace purchasing and product referral.

### **D12.4. Product Media Presentation**

The product detail page shall provide a suitable media-viewing experience.

Images should be viewable in sufficient detail.

Videos should be playable through the platform's supported video infrastructure.

### **D12.5. Seller Information**

The product detail page shall provide access to relevant public Seller information.

It shall not expose private Seller records or administrative information.

### **D12.6. Product Availability**

The page shall communicate the current availability of the product.

Where a product is unavailable, the platform shall disable or appropriately restrict the purchase action.

### **D12.7. Product Reviews**

The platform's review architecture shall anticipate verified-purchase reviews.

Reviews shall be associated with qualifying purchase records.

The full review and rating system shall be specified in the Trust, Reviews and Marketplace Integrity part.

---

## **D13. Direct Purchasing and Referral Separation**

### **D13.1. Direct Marketplace Purchase**

A Buyer who selects BUY from an original marketplace listing enters a direct purchase journey.

The purchase shall not automatically be attributed to an earlier product referral.

### **D13.2. Referral-Based Purchase**

A recipient who selects BUY through a specific product referral enters a referral-attributed purchase journey.

The specific referral event shall determine the relevant attribution ancestry, subject to the Referral Attribution rules.

### **D13.3. No Implicit Attribution**

The platform shall not attribute a direct marketplace purchase to a Scout merely because:

* The Buyer previously received a referral for the product.  
* The Buyer is on a Scout's Scouts List.  
* The Buyer has previously interacted with the product.  
* The Buyer has previously purchased the same product through a referral.

### **D13.4. Referral Event Independence**

Different referrals for the same product may have different referral ancestries.

A product listing shall not be used as a substitute for a referral-event identifier.

### **D13.5. Checkout Attribution Preservation**

Where a Buyer initiates checkout through a valid referral, the applicable referral identifier and ancestry shall be preserved through the checkout process.

Registration, authentication or other onboarding steps shall not silently erase valid referral attribution.

The detailed attribution and checkout-retention rules are defined in the Referral Attribution and Checkout parts.

---

## **D14. Product Information Changes and Outstanding Referrals**

### **D14.1. General Rule**

Material changes to a product listing shall be reflected in outstanding product referrals.

This is necessary to prevent referral recipients from relying on stale or misleading product information.

### **D14.2. Price Changes**

Where the Seller changes a product price, outstanding referrals shall reflect the current applicable product price.

### **D14.3. Stock Changes**

Where stock levels change, outstanding referrals shall reflect the current availability of the product.

### **D14.4. Product Unavailability**

Where a product becomes unavailable, outstanding referrals shall communicate that the product cannot currently be purchased.

### **D14.5. Listing Suspension**

Where a listing is suspended, the platform shall prevent new purchases through that listing or its referrals, subject to applicable existing checkout and order obligations.

### **D14.6. Listing Expiry**

Listing expiry shall not erase valid referral ancestry.

Any existing checkout protection or purchase attribution shall follow the applicable Referral Attribution and Checkout rules.

### **D14.7. Seller Identity or Material Product Changes**

Where a Seller changes material product information, the platform shall preserve sufficient history to investigate any resulting disputes or allegations of misrepresentation.

---

## **D15. Marketplace Administration and Governance**

### **D15.1. Marketplace Administration**

Authorised administrators shall be able to manage marketplace listing integrity.

Administrative capabilities should include:

* Viewing published listings.  
* Reviewing reported listings.  
* Suspending listings.  
* Rejecting listings.  
* Restoring eligible listings.  
* Reviewing Seller listing history.  
* Investigating suspected misrepresentation.  
* Reviewing material listing changes.

### **D15.2. Administrative Permissions**

Administrative access shall follow least-privilege principles.

Not every administrator shall automatically have unrestricted access to all Seller records, financial records or private user information.

### **D15.3. Audit Records**

Material listing-related administrative actions shall be recorded.

Audit records should identify:

* Action performed.  
* Listing affected.  
* Administrator or system process responsible.  
* Date and time.  
* Reason or applicable rule.  
* Relevant previous and resulting states.

### **D15.4. Seller Notifications**

Sellers shall receive appropriate notifications when:

* A listing is successfully published.  
* A listing is approaching expiry, where reminders are implemented.  
* A listing expires.  
* A listing is suspended.  
* A listing is rejected.  
* A listing is restored.  
* A listing requires correction.

### **D15.5. Buyer and Scout Notifications**

Where relevant, Buyers and Scouts should receive updated product information when a material change affects a product they have saved, received or are otherwise actively interacting with.

Notification frequency and delivery rules shall follow the Notification and Communication part.

---

## **D16. Data and Technical Requirements**

### **D16.1. Canonical Product Records**

Supabase shall serve as the canonical data store for product and listing records.

The platform shall use typed database operations and schema management consistent with the approved technical architecture.

### **D16.2. Separation of Functional Domains**

The implementation shall maintain clear boundaries between:

* Product Management.  
* Listing Management.  
* Listing Publication.  
* Marketplace Discovery.  
* Product Referral Management.  
* Referral Attribution.  
* Checkout and Order Management.  
* Inventory Management.  
* Financial Reconciliation.

### **D16.3. Server-Side Enforcement**

Subscription entitlements, listing publication permissions, Seller eligibility and product availability shall be enforced through trusted server-side operations.

The user interface shall not be treated as the sole enforcement mechanism.

### **D16.4. Listing History**

The system shall retain the necessary historical records to support:

* Publication history.  
* Listing status changes.  
* Product information changes.  
* Seller accountability.  
* Order disputes.  
* Referral attribution investigations.

### **D16.5. Concurrent Operations**

The system shall account for concurrent operations that could result in:

* Exceeding active-listing limits.  
* Consuming the same publication allowance more than once.  
* Overselling limited inventory.  
* Publishing a listing that has become ineligible.  
* Accepting purchases for unavailable products.

### **D16.6. Auditability**

Important listing and marketplace operations shall be traceable to their initiating user, administrator or system process.

---

## **D17. Part D Business Rules**

| Reference | Business rule |
| ----- | ----- |
| D17.1 | Only activated Seller Accounts may create and manage Seller product listings. |
| D17.2 | Seller verification is mandatory before first product publication. |
| D17.3 | Product, product listing and listing publication are separate concepts. |
| D17.4 | Every listing must contain the required product information. |
| D17.5 | Every published listing must belong to an approved product category. |
| D17.6 | Product images and videos must comply with the Seller's subscription entitlements. |
| D17.7 | Every plan permits a maximum of six product images per listing. |
| D17.8 | Product video limits are determined by Part C. |
| D17.9 | Every published listing has a 10-calendar-day duration. |
| D17.10 | Successful publication consumes one monthly publication allowance. |
| D17.11 | Unsuccessful publication attempts do not consume publication allowances. |
| D17.12 | Republishing an expired listing consumes another publication allowance. |
| D17.13 | Ordinary listing edits do not consume another publication allowance. |
| D17.14 | Product pricing must be presented transparently. |
| D17.15 | Product availability must be accurately represented. |
| D17.16 | Unavailable products cannot accept new purchases. |
| D17.17 | Existing orders survive subsequent listing expiry, withdrawal or availability changes. |
| D17.18 | Material product changes must be reflected in outstanding referrals. |
| D17.19 | Product cards must distinguish BUY and REFER actions. |
| D17.20 | BUY from an original marketplace listing initiates a direct purchase. |
| D17.21 | REFER initiates a product-specific referral event. |
| D17.22 | Direct marketplace purchases do not automatically inherit earlier referral attribution. |
| D17.23 | Valid referral attribution must survive applicable registration and checkout steps. |
| D17.24 | Listing expiry does not automatically erase valid referral ancestry. |
| D17.25 | Seller badges do not constitute guarantees of product quality or authenticity. |
| D17.26 | Material listing and administrative actions must be auditable. |
| D17.27 | Listing entitlements and availability must be enforced server-side. |

---

## **D18. Matters Requiring Further Specification**

The following matters remain open and shall be addressed in the relevant functional or technical parts.

| Matter | Current position |
| ----- | ----- |
| Exact product categories and category hierarchy | To be defined. |
| Category-specific listing fields | To be defined. |
| Product eligibility and prohibited product catalogue | To be defined. |
| Product specification templates | To be defined. |
| Minimum and maximum product prices | To be determined, if applicable. |
| Listing approval and moderation workflow | To be specified. |
| Criteria for material listing changes | To be specified. |
| Exact listing status transition model | To be finalised in technical design. |
| Image formats, dimensions and upload-size limits | To be specified. |
| Video infrastructure and processing implementation | To be specified in technical architecture. |
| Product media retention and deletion policy | To be specified. |
| Inventory reservation mechanism | To be specified in checkout design. |
| Treatment of inventory changes during checkout | To be specified. |
| Marketplace search and ranking algorithm | To be specified. |
| Marketplace sorting and filtering options | To be specified. |
| Organic product distribution rules | To be specified. |
| Promotional placement formats and pricing | To be specified separately. |
| Product review and rating system | To be specified in the Trust and Reviews part. |
| Listing expiry reminder schedule | To be determined. |
| Treatment of existing checkouts after listing suspension | To be specified in checkout design. |
| Product price-locking rules during checkout | To be specified in checkout design. |

These open matters shall not be treated as approved business rules until separately resolved.

---

## **D19. Part D Acceptance Criteria**

Part D shall be considered complete when:

1. Sellers can create product records and product listings.  
2. Products, listings and publication events are represented separately.  
3. Seller verification is enforced before first publication.  
4. Required product information is validated.  
5. Product categories are enforced according to Seller subscription entitlements.  
6. Image and video limits are enforced according to Part C.  
7. Sellers can manage product images and videos.  
8. Product pricing is clearly presented.  
9. Product availability and stock information are accurately represented.  
10. Sellers can create draft listings.  
11. Listing publication validates Seller eligibility and subscription entitlements.  
12. Successful publication consumes exactly one publication allowance.  
13. Unsuccessful publication does not consume a publication allowance.  
14. Every published listing expires after 10 calendar days.  
15. Republishing consumes another publication allowance.  
16. Ordinary edits do not consume another publication allowance.  
17. Listing expiry, suspension and withdrawal are handled distinctly.  
18. Existing orders survive listing expiry and withdrawal.  
19. The marketplace supports product discovery.  
20. Product cards display the approved product information and BUY and REFER actions.  
21. BUY and REFER initiate distinct journeys.  
22. Direct marketplace purchases are not automatically attributed to earlier referrals.  
23. Referral-based purchases preserve their specific referral event.  
24. Material product information changes are reflected in outstanding referrals.  
25. Product availability changes prevent inappropriate new purchases.  
26. Listing and administrative actions are auditable.  
27. Subscription entitlements and product availability are enforced through trusted server-side operations.  
28. Unresolved matters are documented for the relevant subsequent parts.

## **Approved Decisions**

The three additional implementation decisions are incorporated:

1. **Listing expiry and referrals:** Expiry ends the listing publication but does not automatically invalidate previously established referral events or their independently governed attribution and checkout protection.

2. **Product unavailability:** Out-of-stock products may remain visible with a clear availability indicator, but new purchases must be blocked.

3. **Inventory reservation during checkout:** Checkout must reserve available stock to prevent overselling. The reservation duration and release conditions will be specified in the Checkout and Order Management part.  
