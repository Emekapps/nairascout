# **PART 3 — PRODUCT CATALOGUE AND MARKETPLACE**

# **MODULE 8 — PRODUCT LISTING MANAGEMENT**

This module defines how Sellers create, describe, price, manage, publish and maintain product listings. It preserves the approved distinction between a product, a product listing and a listing publication, as well as the Seller-plan entitlements and marketplace rules established in the Blueprint.

## **8.1 Product Creation**

### **8.1.1 Purpose**

The system shall enable activated Sellers to create and manage product listings through which their products can be presented to Buyers and Scouts on the NairaScout marketplace.

### **8.1.2 Product and Listing Distinction**

The system shall distinguish between:

* **Product:** The underlying item or offering being sold.  
* **Product Listing:** The Seller-controlled marketplace record containing the information, price, media, availability and commercial terms used to present that product.  
* **Listing Publication:** An authorised publication event that makes a listing available to marketplace users for its permitted duration.

These concepts shall not be treated as interchangeable.

### **8.1.3 Product Creation Requirements**

The system shall allow an authorised Seller to:

1. Start creating a new product listing.  
2. Enter the required product information.  
3. Select an applicable product category.  
4. Add product specifications.  
5. Upload product images and, where permitted, videos.  
6. Set the product price.  
7. Configure available stock.  
8. Provide delivery information.  
9. Specify applicable return and warranty policies.  
10. Save the listing as a draft.  
11. Submit the listing for publication, subject to eligibility and applicable moderation controls.

### **8.1.4 Seller Eligibility**

Only Sellers with an active Seller capability and the necessary permissions shall be allowed to create product listings.

Seller verification shall be mandatory before a Seller can publish their first product listing.

A Seller's subscription plan shall determine the applicable listing and publication entitlements.

### **8.1.5 Product Creation Validation**

The system shall validate required information and applicable plan entitlements before allowing a listing to proceed to publication.

Incomplete listings may be saved as drafts, subject to validation rules applicable to draft records.

---

## **8.2 Product Information**

### **8.2.1 Purpose**

The system shall collect and display sufficient product information to help Buyers understand what is being offered and make informed purchasing decisions.

### **8.2.2 Required Product Information**

Each product listing shall support, as applicable:

* Product name.  
* Product description.  
* Product category.  
* Product brand or manufacturer.  
* Product condition.  
* Product specifications.  
* Product images.  
* Product price.  
* Stock or availability information.  
* Delivery information.  
* Return policy.  
* Warranty information, where applicable.

### **8.2.3 Product Name**

The Seller shall provide a descriptive product name.

The system shall enforce applicable character limits and reject names that violate platform content rules.

### **8.2.4 Product Description**

The Seller shall be able to provide a detailed description covering relevant product features, characteristics, uses, condition and other information necessary for a prospective Buyer.

The description shall not contain prohibited, deceptive, misleading or materially inaccurate claims.

### **8.2.5 Product Condition**

The system shall support the identification of product condition where relevant, including:

* New.  
* Used.  
* Refurbished.

The final condition taxonomy and any additional condition-specific disclosures shall be configurable.

### **8.2.6 Seller Responsibility**

The Seller shall be responsible for the accuracy and completeness of all information supplied in a product listing.

The system shall retain the Seller identity associated with each listing and its relevant changes.

---

## **8.3 Product Categories**

### **8.3.1 Purpose**

The system shall organise product listings into a controlled marketplace category structure to support discovery, browsing, classification and Seller subscription entitlements.

### **8.3.2 Category Structure**

The system shall support:

* Main categories.  
* Subcategories.  
* Category descriptions.  
* Category status.  
* Category-specific configuration where required.

The platform shall control the available category taxonomy.

### **8.3.3 Seller Category Selection**

A Seller shall select an appropriate category when creating a product listing.

The system shall prevent Sellers from assigning products to categories that are unavailable, inactive or otherwise prohibited.

### **8.3.4 Category Entitlements**

The number of categories a Seller may use shall be governed by the Seller's subscription plan.

Approved category entitlements are:

| Seller Plan | Category Entitlement |
| ----- | ----- |
| Starter | 1 |
| Traction | 3 |
| Growth | 10 |
| Growth Plus | All available categories |

The system shall enforce these limits through the subscription entitlement engine.

### **8.3.5 Category Changes**

The system shall allow authorised administrators to create, update, deactivate and reorganise categories.

Category changes shall not silently delete historical product listings, orders, referrals or financial records.

Where a category becomes inactive or is reorganised, affected listings shall be handled through an authorised migration or review process.

### **8.3.6 Category Validation**

The system shall validate that each listing belongs to an eligible category before publication.

The precise treatment of existing listings when a Seller changes plans and exceeds the applicable category entitlement shall follow the approved entitlement and subscription rules, with implementation details documented in technical design.

---

## **8.4 Product Specifications**

### **8.4.1 Purpose**

The system shall allow Sellers to provide structured product specifications that make relevant product attributes easy to understand and compare.

### **8.4.2 Specification Support**

The system shall support structured specification fields, including where relevant:

* Brand.  
* Model.  
* Size.  
* Colour.  
* Material.  
* Weight.  
* Dimensions.  
* Capacity.  
* Technical specifications.  
* Manufacturing information.  
* Other category-specific attributes.

### **8.4.3 Category-Specific Specifications**

The system should support configurable specification fields associated with product categories.

For example, an electronics category may require fields different from those used for clothing or furniture.

### **8.4.4 Optional and Required Fields**

The system shall distinguish between:

* Required specifications.  
* Optional specifications.  
* Category-specific specifications.  
* Custom descriptive attributes, where supported.

The required fields for each category shall be configurable by authorised administrators.

### **8.4.5 Specification Display**

The system shall present available specifications in a structured and readable format on the product detail page.

Missing optional specifications shall not be represented as verified or confirmed product attributes.

---

## **8.5 Product Images**

### **8.5.1 Purpose**

The system shall allow Sellers to upload product images for visual presentation on marketplace listings.

### **8.5.2 Image Entitlement**

Each product listing shall support a maximum of six images.

This limit shall apply consistently across Seller subscription plans.

### **8.5.3 Image Upload**

The system shall allow Sellers to:

1. Upload images from supported devices.  
2. Preview uploaded images.  
3. Remove images before publication.  
4. Replace existing images.  
5. Arrange image display order.  
6. Select a primary product image.

### **8.5.4 Image Validation**

The system shall validate uploaded images for:

* Supported file formats.  
* File size.  
* Image dimensions where applicable.  
* Upload integrity.  
* Content safety requirements.

The permitted file formats, maximum file sizes and image-processing rules shall be configurable.

### **8.5.5 Primary Image**

Each published listing shall have a primary image where images are required by the applicable listing rules.

The primary image shall be used in relevant marketplace cards and product previews.

### **8.5.6 Image Storage**

Product images shall be stored using the platform's approved storage infrastructure.

The system shall retain the relationship between each image and its associated product listing.

### **8.5.7 Image Moderation**

Images shall be subject to applicable platform moderation rules.

The system shall support rejection, removal or replacement of images that violate platform policies.

---

## **8.6 Product Videos**

### **8.6.1 Purpose**

The system shall allow eligible Sellers to include product videos to provide additional visual information about their products.

### **8.6.2 Video Entitlements**

The maximum number of videos per listing shall be governed by the Seller's subscription plan.

Approved entitlements are:

| Seller Plan | Maximum Videos Per Listing |
| ----- | ----- |
| Starter | 0 |
| Traction | 1 |
| Growth | 3 |
| Growth Plus | 5 |

### **8.6.3 Video Upload**

Eligible Sellers shall be able to upload supported product videos through the listing management interface.

The system shall validate:

* Video file format.  
* File size.  
* Duration.  
* Upload integrity.  
* Applicable content restrictions.

Exact technical limits shall be configurable and documented in technical design.

### **8.6.4 Video Presentation**

The system shall display approved product videos on the relevant product detail page.

Video presentation shall not prevent Buyers from accessing essential product information, pricing, stock status or purchasing controls.

### **8.6.5 Video Storage and Processing**

The system shall use the approved video-storage and processing arrangements established for the platform.

Video processing, playback and storage operations shall be handled without compromising listing availability or the integrity of the underlying product record.

### **8.6.6 Video Moderation**

Uploaded videos shall be subject to platform moderation.

The system shall support the rejection, removal or replacement of videos that violate platform policies.

---

## **8.7 Product Pricing**

### **8.7.1 Purpose**

The system shall enable Sellers to set and manage the selling price of each product listing.

### **8.7.2 Pricing Currency**

All product prices shall be denominated in Nigerian Naira (NGN).

The system shall use integer kobo values for authoritative monetary calculations and storage where applicable.

### **8.7.3 Listing Price**

Each purchasable product listing shall have a valid selling price.

The system shall validate that the price is greater than zero and satisfies applicable platform rules.

### **8.7.4 Price Display**

The system shall display product prices clearly on:

* Marketplace product cards.  
* Product detail pages.  
* Referral product presentations.  
* Checkout summaries.  
* Relevant order records.

The displayed price shall reflect the applicable price at the relevant transaction stage.

### **8.7.5 Price Changes**

Authorised Sellers shall be able to update product prices, subject to applicable listing and transaction rules.

A price change shall not retrospectively alter the price attached to an already confirmed order.

### **8.7.6 Checkout Price Protection**

Once a Buyer confirms the checkout summary and payment initiation succeeds, the applicable product price shall be locked for that checkout in accordance with the approved checkout rules.

Subsequent listing price changes shall not silently alter the locked checkout price.

### **8.7.7 Discounts and Promotional Pricing**

The system may support authorised discounts or promotional pricing where enabled by the platform.

Any discount shall be reflected transparently in the applicable purchase and financial records.

The implementation of discount types, eligibility and stacking rules shall be specified in the relevant commercial and checkout design.

### **8.7.8 Pricing Responsibility**

The Seller shall be responsible for setting accurate and lawful product prices.

The platform shall reserve the right to review or restrict prices that appear deceptive, manipulative, fraudulent or otherwise contrary to platform policy.

---

## **8.8 Inventory and Stock Management**

### **8.8.1 Purpose**

The system shall enable Sellers to manage product stock and prevent purchases of unavailable products.

### **8.8.2 Stock Management**

Each listing shall support an inventory configuration appropriate to the product being sold.

The system shall support:

* Available stock quantity.  
* Stock updates.  
* Stock reduction following qualifying purchases.  
* Stock reservation during checkout.  
* Stock release following qualifying checkout failure or cancellation.  
* Out-of-stock status.

### **8.8.3 Stock Quantity**

For products managed through quantity-based inventory, the Seller shall provide the available stock quantity.

The system shall prevent negative available stock.

### **8.8.4 Stock Reservation**

Inventory reservation shall follow the approved checkout and payment workflow.

The system shall reserve inventory at the appropriate point after checkout validation when the Buyer proceeds to payment initiation.

The precise reservation duration and release conditions shall be defined in the checkout technical design.

### **8.8.5 Stock Deduction**

The system shall ensure that stock changes are recorded against the relevant purchase and order events.

Stock deduction and release operations shall be protected against duplicate processing.

### **8.8.6 Stock Updates**

Authorised Sellers shall be able to update available stock.

The system shall retain an appropriate history of stock changes, including the relevant source or initiating action.

### **8.8.7 Out-of-Stock Products**

A product listing may remain visible when its stock reaches zero.

However:

* The listing shall clearly indicate that the product is out of stock.  
* The purchasing action shall be disabled.  
* The system shall prevent checkout for unavailable stock.  
* Referral distribution and presentation shall follow applicable availability rules.

An out-of-stock listing shall not automatically be treated as an expired or deleted listing.

### **8.8.8 Inventory Integrity**

The system shall use transaction-safe inventory operations to reduce overselling, duplicate stock deductions and inconsistent stock records.

---

## **8.9 Product Availability**

### **8.9.1 Purpose**

The system shall maintain and communicate the purchasing availability of each product listing.

### **8.9.2 Availability States**

The system shall support availability states including:

* Available.  
* Out of stock.  
* Temporarily unavailable.  
* Suspended.  
* Withdrawn.  
* Expired.

These states shall be distinguishable from one another.

### **8.9.3 Availability Determination**

Product availability shall be determined using relevant information, including:

* Listing publication status.  
* Listing expiry.  
* Stock quantity.  
* Seller status.  
* Moderation or suspension restrictions.  
* Other applicable purchasing restrictions.

### **8.9.4 Availability Display**

The marketplace shall display the appropriate availability state to Buyers and Scouts.

The system shall not display a product as purchasable where its underlying status prevents purchase.

### **8.9.5 Availability and Referrals**

Where a product becomes unavailable after a referral has been created, the referral record shall remain intact.

However, the system shall communicate the product's current availability and prevent an ineligible purchase.

A change in product availability shall not erase referral history or alter previously established attribution records.

### **8.9.6 Availability Reinstatement**

Where a product becomes available again, the system shall allow purchasing to resume once all applicable conditions are satisfied.

---

## **8.10 Product Delivery Information**

### **8.10.1 Purpose**

The system shall allow Sellers to provide delivery information necessary for Buyers to understand the available delivery arrangements before purchasing.

### **8.10.2 Delivery Information**

A product listing shall support relevant delivery information, including:

* Available delivery locations.  
* Delivery coverage or restrictions.  
* Estimated delivery timeframe.  
* Delivery charges or applicable pricing information.  
* Collection or pickup arrangements, where offered.  
* Other relevant delivery conditions.

### **8.10.3 Seller Responsibility**

The Seller shall remain responsible for:

* Product packaging.  
* Dispatch.  
* Delivery coordination.  
* Delivery fulfilment.  
* Delivery-related customer support.  
* Providing required delivery evidence.

NairaScout shall facilitate the marketplace order and fulfilment workflow but shall not automatically assume the Seller's delivery obligations.

### **8.10.4 Delivery Information Accuracy**

The Seller shall be responsible for ensuring that published delivery information is accurate and current.

Material delivery restrictions shall be communicated before the Buyer confirms an order.

### **8.10.5 Delivery Charges**

Delivery charges shall be distinguishable from merchandise prices.

Delivery charges shall not be included in the eligible merchandise revenue used for the approved transaction commission calculation.

### **8.10.6 Delivery Information Changes**

A Seller may update delivery information, subject to applicable platform rules.

Changes shall not retrospectively alter delivery terms already confirmed for an existing order.

---

## **8.11 Return and Warranty Policies**

### **8.11.1 Purpose**

The system shall allow Sellers to disclose product-specific return and warranty information before a Buyer purchases a product.

### **8.11.2 Return Policy Information**

A product listing shall support disclosure of applicable return conditions, including:

* Whether ordinary change-of-mind returns are accepted.  
* Applicable return period.  
* Product condition requirements.  
* Applicable exclusions.  
* Return procedure.  
* Responsibility for return logistics.  
* Other material return conditions.

### **8.11.3 Warranty Information**

Where applicable, a listing shall support:

* Whether a warranty is provided.  
* Warranty duration.  
* Warranty coverage.  
* Warranty exclusions.  
* Warranty provider.  
* Claim procedure.

### **8.11.4 Seller Responsibility**

The Seller shall be responsible for honouring disclosed product-specific return and warranty commitments, subject to applicable law and platform policy.

### **8.11.5 Platform Return Rules**

Seller-disclosed policies shall operate within the platform's approved return and refund framework.

In particular:

* The ordinary change-of-mind return window is seven calendar days after confirmed delivery, subject to applicable conditions and disclosed policy.  
* Defective, damaged, unsafe, incorrect or materially misrepresented products remain subject to applicable statutory consumer remedies.  
* A Seller's policy shall not remove or unlawfully restrict statutory consumer rights.  
* For change-of-mind returns, the Buyer bears return logistics costs under the approved framework.  
* For defective or incorrect products, the Seller bears reasonable return logistics costs under the approved framework.

### **8.11.6 Policy Display**

Relevant return and warranty information shall be accessible to Buyers before purchase.

The system shall preserve the applicable policy information associated with the order so that later changes to a listing do not silently rewrite the terms presented at the time of purchase.

### **8.11.7 Policy Changes**

Sellers may update return and warranty information for future purchases, subject to platform rules.

Changes shall not retrospectively remove applicable rights or obligations attached to existing orders.

---

## **8.12 Draft Listings**

### **8.12.1 Purpose**

The system shall allow Sellers to save incomplete or unpublished product listings as drafts.

### **8.12.2 Draft Creation**

A Seller shall be able to create a draft listing without immediately publishing it.

### **8.12.3 Draft Information**

Drafts may contain incomplete product information, including partially completed descriptions, specifications, pricing, media and delivery details.

### **8.12.4 Draft Management**

Authorised Sellers shall be able to:

* View their draft listings.  
* Open and edit drafts.  
* Save changes.  
* Delete drafts, subject to applicable record-retention rules.  
* Submit completed drafts for publication.

### **8.12.5 Draft Visibility**

Draft listings shall not appear in the public marketplace.

Drafts shall not be available for ordinary Buyer purchases or public product referral distribution.

### **8.12.6 Draft Entitlement Treatment**

Saving or editing a draft shall not, by itself, consume a monthly listing publication allowance.

A draft shall not count as an active published listing merely because it exists.

### **8.12.7 Draft Validation**

The system shall validate required fields and applicable entitlements before allowing a draft to proceed to publication.

### **8.12.8 Draft Ownership**

A draft shall remain associated with its creating Seller account and shall only be accessible to users with the appropriate Seller permissions.

---

## **8.13 Product Publication**

### **8.13.1 Purpose**

The system shall allow eligible Sellers to publish completed product listings to the NairaScout marketplace.

### **8.13.2 Publication Eligibility**

Before publication, the system shall verify that:

1. The Seller's Seller capability is active.  
2. The Seller has completed mandatory verification.  
3. The Seller is not subject to a restriction preventing publication.  
4. The Seller's subscription entitlements permit publication.  
5. The active listing limit has not been exceeded.  
6. A monthly publication allowance is available.  
7. The listing contains the required information.  
8. The selected category is eligible.  
9. Image and video entitlements are satisfied.  
10. Applicable moderation and platform requirements are satisfied.

### **8.13.3 Publication Action**

An authorised Seller shall be able to initiate publication from a completed draft or eligible unpublished listing.

### **8.13.4 Publication Validation**

The system shall perform server-side validation before confirming publication.

A publication request that fails any mandatory eligibility condition shall be rejected with an appropriate explanation.

### **8.13.5 Publication Confirmation**

On successful publication, the system shall:

* Change the listing to its applicable published status.  
* Record the publication event.  
* Record the publication timestamp.  
* Calculate the listing expiry date.  
* Associate the publication with the applicable Seller subscription and allowance.  
* Make the listing available through eligible marketplace discovery channels.  
* Enable relevant purchasing and referral functionality, subject to other applicable rules.

### **8.13.6 Publication Timestamp**

The system shall retain the authoritative publication timestamp.

Operational dates shall follow the Africa/Lagos time zone, while stored timestamps shall use UTC.

### **8.13.7 Moderation Dependency**

Publication shall remain subject to platform moderation controls.

The exact balance between automated checks, immediate publication and manual pre-publication review shall be configurable under the platform's moderation policy.

### **8.13.8 Publication Failure**

Where publication fails, the system shall not record a successful publication or consume an allowance unless the publication operation has actually been committed.

The system shall protect against duplicate allowance consumption caused by repeated requests or network failures.

---

## **8.14 Listing Publication Allowances**

### **8.14.1 Purpose**

The system shall enforce the monthly listing publication allowances attached to Seller subscription plans.

### **8.14.2 Approved Publication Allowances**

| Seller Plan | Monthly Listing Publications |
| ----- | ----- |
| Starter | 3 |
| Traction | 10 |
| Growth | 25 |
| Growth Plus | 100 |

### **8.14.3 Allowance Consumption**

A successful new listing publication shall consume one publication allowance.

The allowance shall be consumed only after the publication operation succeeds.

### **8.14.4 Draft Treatment**

Creating, saving or editing an unpublished draft shall not consume a publication allowance.

### **8.14.5 Ordinary Editing**

Ordinary edits to an existing published listing shall not consume another publication allowance.

### **8.14.6 Republishing**

Republishing an expired listing shall consume another publication allowance.

### **8.14.7 Allowance Period**

The system shall track publication usage against the applicable monthly subscription allowance period.

The exact allowance reset and subscription-period alignment rules shall follow the subscription management implementation in Module 6\.

### **8.14.8 Allowance Display**

The Seller dashboard shall display:

* Total publication allowance.  
* Publications used.  
* Remaining allowance.  
* Relevant allowance period.

### **8.14.9 Allowance Enforcement**

The system shall prevent publication or republishing when the Seller has exhausted the applicable allowance.

The Seller shall be informed of the restriction and the relevant available options under the subscription rules.

### **8.14.10 Allowance Integrity**

Publication allowance consumption shall be recorded and auditable.

Duplicate publication requests shall not consume multiple allowances for one successful publication event.

---

## **8.15 Listing Duration and Expiry**

### **8.15.1 Purpose**

The system shall control the period during which a published listing remains active on the marketplace.

### **8.15.2 Listing Duration**

Every successful listing publication shall have a duration of ten calendar days.

### **8.15.3 Expiry Calculation**

The system shall calculate the listing expiry from its authoritative publication timestamp.

The exact expiry boundary and date-handling rules shall be consistently implemented using the platform's operational time zone.

### **8.15.4 Expiry Behaviour**

When a listing reaches its expiry:

* It shall cease to be an active published listing.  
* It shall no longer be available for new purchases.  
* Its public marketplace visibility shall be updated accordingly.  
* Its existing referral, order and financial history shall be preserved.  
* The Seller shall be able to review the expired listing and its history.  
* The Seller may republish it if eligible and if a publication allowance is available.

### **8.15.5 Expiry Notifications**

The platform shall notify Sellers about upcoming listing expiry.

The approved notification schedule shall include:

* A reminder 48 hours before expiry.  
* A notification when the listing expires.

Notifications shall follow Module 20\.

### **8.15.6 Expiry and Existing Orders**

Listing expiry shall not cancel or invalidate orders already created.

Existing orders shall continue through their applicable fulfilment, return, refund and dispute processes.

### **8.15.7 Expiry and Referral History**

Listing expiry shall not delete existing referral records or automatically invalidate historical attribution records.

Any new purchasing action shall nevertheless require a currently eligible product listing and valid purchasing conditions.

---

## **8.16 Listing Renewal and Republishing**

### **8.16.1 Purpose**

The system shall allow Sellers to make expired listings available on the marketplace again through an authorised republishing process.

### **8.16.2 Republishing Eligibility**

A Seller may republish an expired listing where:

* The Seller remains eligible to publish.  
* Mandatory verification requirements remain satisfied.  
* The Seller has an active applicable subscription status.  
* The active listing limit permits another active listing.  
* A monthly publication allowance remains available.  
* The listing satisfies current product and moderation requirements.

### **8.16.3 Republishing Allowance**

Each successful republishing operation shall consume one additional monthly listing publication allowance.

### **8.16.4 New Publication Period**

A successfully republished listing shall receive a new ten-calendar-day publication period.

The system shall record the new publication event and expiry information.

### **8.16.5 Republishing Validation**

The system shall revalidate relevant listing information before republishing.

Where the product information, price, stock, category or policies have become outdated or ineligible, the Seller shall be required to correct the affected information before publication.

### **8.16.6 Republishing and Historical Records**

Republishing shall not erase previous publication history, referral events, orders, transactions or financial records associated with the listing.

### **8.16.7 Failed Republishing**

An unsuccessful republishing attempt shall not consume an allowance or create a successful publication event.

---

## **8.17 Listing Editing**

### **8.17.1 Purpose**

The system shall allow authorised Sellers to update product listing information while maintaining the integrity of existing marketplace, referral, order and financial records.

### **8.17.2 Editable Information**

Subject to applicable permissions and validation rules, Sellers shall be able to edit:

* Product name.  
* Product description.  
* Product specifications.  
* Product category, where permitted.  
* Product images.  
* Product videos, subject to plan entitlements.  
* Product price.  
* Stock quantity.  
* Availability information.  
* Delivery information.  
* Return policy.  
* Warranty information.

### **8.17.3 Editing Published Listings**

Sellers may edit published listings without automatically creating a new publication event.

Ordinary listing edits shall not consume another monthly publication allowance.

### **8.17.4 Validation**

The system shall validate edited information against applicable platform, subscription, content and product rules.

### **8.17.5 Changes Affecting Existing Orders**

Changes to a listing shall not retrospectively alter:

* Confirmed order prices.  
* Confirmed order quantities.  
* Previously confirmed delivery terms.  
* Applicable return or warranty commitments attached to existing orders.  
* Historical financial calculations.

### **8.17.6 Changes Affecting Existing Referrals**

The system shall preserve historical referral records and attribution information.

A listing edit shall not silently replace the product or referral event associated with an existing referral.

### **8.17.7 Material Changes**

The platform shall be able to identify material changes that may require additional validation or moderation.

The exact material-change classification and review triggers shall be configurable.

### **8.17.8 Edit History**

The system shall maintain an appropriate history of listing changes, including the actor, timestamp and affected information.

---

## **8.18 Listing Suspension and Withdrawal**

### **8.18.1 Purpose**

The system shall support temporary suspension and voluntary or administrative withdrawal of product listings.

### **8.18.2 Seller-Initiated Withdrawal**

An authorised Seller shall be able to withdraw an eligible listing from the marketplace, subject to restrictions arising from existing orders or other outstanding obligations.

### **8.18.3 Administrative Suspension**

Authorised administrators shall be able to suspend a listing where necessary for:

* Policy enforcement.  
* Product safety concerns.  
* Suspected fraud.  
* Misleading product information.  
* Intellectual property complaints.  
* Seller verification or account issues.  
* Regulatory or legal requirements.  
* Other legitimate platform-protection reasons.

### **8.18.4 Suspension Effects**

A suspended listing shall:

* Cease to be available for new purchases.  
* Be removed from ordinary eligible marketplace discovery.  
* Be unavailable for new product referral distribution where applicable.  
* Retain its historical records.  
* Remain visible to authorised users for review and administration.

### **8.18.5 Withdrawal Effects**

A withdrawn listing shall cease to be available for new purchases.

Withdrawal shall not automatically erase:

* Existing referral events.  
* Existing attribution records.  
* Existing orders.  
* Existing financial records.  
* Historical moderation or administrative actions.

### **8.18.6 Existing Orders**

Suspension or withdrawal shall not automatically cancel existing orders.

Any action affecting an existing order shall follow the applicable order, cancellation, return, refund and dispute procedures.

### **8.18.7 Reinstatement**

An authorised administrator may reinstate a suspended listing after the relevant issue has been resolved and the listing satisfies applicable requirements.

### **8.18.8 Audit Trail**

The system shall record:

* The listing affected.  
* The action taken.  
* The initiating actor.  
* The reason or reason code.  
* The action timestamp.  
* Relevant review or reinstatement decisions.

---

## **8.19 Product Moderation**

### **8.19.1 Purpose**

The system shall provide product moderation controls to help ensure that marketplace listings comply with platform rules, applicable laws and consumer-protection requirements.

### **8.19.2 Moderation Coverage**

Moderation shall cover relevant listing content, including:

* Product names.  
* Product descriptions.  
* Product categories.  
* Product specifications.  
* Product prices.  
* Product images.  
* Product videos.  
* Delivery information.  
* Return and warranty disclosures.  
* Other information presented to marketplace users.

### **8.19.3 Moderation Controls**

The system shall support a combination of automated checks and authorised human review.

Automated checks may identify:

* Prohibited product categories.  
* Potentially misleading claims.  
* Suspicious or prohibited content.  
* Inappropriate images or videos.  
* Duplicate or suspicious listings.  
* Other policy violations.

### **8.19.4 Moderation Actions**

Authorised moderation personnel shall be able to:

* Approve a listing or affected content.  
* Reject a listing or affected content.  
* Request additional information.  
* Require corrections.  
* Restrict publication.  
* Suspend an existing listing.  
* Escalate a listing for further review.

### **8.19.5 Moderation Status**

The system shall maintain moderation status separately from publication, availability, Seller verification and subscription status.

A listing's moderation status shall not be inferred solely from its publication status.

### **8.19.6 Moderation Reasons**

Where a listing or its content is rejected, restricted or suspended, the system shall retain an appropriate reason or reason code.

The Seller shall receive an appropriate notification, subject to security, legal and investigative restrictions.

### **8.19.7 Moderation Appeals**

Where applicable, Sellers shall be able to challenge moderation decisions through the platform's approved complaint and appeal process.

### **8.19.8 Moderation Records**

The system shall preserve moderation actions and relevant review history for audit, enforcement and dispute-resolution purposes.

### **8.19.9 Product Safety and Legal Compliance**

The platform shall support the restriction or removal of products prohibited by law or platform policy.

Sellers remain responsible for ensuring that products offered for sale comply with applicable legal, regulatory, safety and consumer-protection requirements.

---

## **8.20 Product Listing History**

### **8.20.1 Purpose**

The system shall maintain a historical record of product listing creation, publication, editing, suspension, withdrawal, expiry and republishing.

### **8.20.2 Historical Events**

The system shall retain relevant events, including:

* Listing creation.  
* Draft saving.  
* Publication.  
* Republishing.  
* Expiry.  
* Listing edits.  
* Price changes.  
* Stock changes.  
* Availability changes.  
* Moderation decisions.  
* Suspension.  
* Withdrawal.  
* Reinstatement.  
* Deletion where legally and operationally permitted.

### **8.20.3 Historical Information**

For relevant listing events, the system shall retain:

* Listing identifier.  
* Seller identifier.  
* Event type.  
* Event timestamp.  
* Initiating actor.  
* Relevant before-and-after values where appropriate.  
* Reason or reason code where applicable.  
* Related moderation or administrative reference.

### **8.20.4 Publication History**

The system shall preserve each successful publication and republishing event as a distinct historical event.

This shall allow the platform to determine:

* When a listing was published.  
* When a listing expired.  
* How many publication allowances were consumed.  
* Which subscription entitlement applied.  
* Whether a listing was republished.

### **8.20.5 Historical Order and Referral Integrity**

Listing history shall not replace or overwrite authoritative order, referral, attribution, commission or financial records.

Historical records shall remain linked to the relevant listing and transaction identifiers.

### **8.20.6 Access Control**

Sellers shall be able to view appropriate histories for their own listings.

Authorised administrators shall have access to the additional historical information necessary for platform operations, moderation, investigations and audit.

### **8.20.7 Record Retention**

Listing history shall be retained in accordance with the platform's approved retention, privacy, legal and regulatory requirements.

Deletion or anonymisation of personal information shall not unnecessarily destroy records that must lawfully be retained for financial, contractual, dispute-resolution or audit purposes.

---

# **8.21 Module Dependencies and Integration Requirements**

Module 8 shall integrate with the following modules:

| Module | Dependency |
| ----- | ----- |
| Module 3 — User Types, Roles and Permissions | Determines who may create, edit, publish, withdraw or moderate listings. |
| Module 6 — Seller Activation, Verification and Subscription Management | Supplies Seller eligibility, verification status, subscription status and plan entitlements. |
| Module 7 — Seller Dashboard and Business Management | Presents listing summaries, status information, allowances and expiry alerts. |
| Module 9 — Marketplace Discovery, Search and Product Presentation | Consumes published and eligible listing information for marketplace discovery and presentation. |
| Module 10 — Product Purchasing and Buyer Experience | Uses listing information, prices and availability during product selection and purchasing. |
| Module 11 — Scouts List and Invitations | Supports relevant Scout relationships without changing listing ownership or publication rules. |
| Module 12 — Product Referral Management | Uses eligible listing information for product referral creation and presentation. |
| Module 13 — Referral Attribution Engine | Preserves the relationship between referral events and their underlying product listings. |
| Module 14 — Checkout and Payment Processing | Uses applicable product prices, stock and delivery information during checkout. |
| Module 15 — Order Management and Fulfilment | Preserves listing and product information relevant to existing orders and fulfilment. |
| Module 16 — Returns, Refunds and Dispute Management | Uses applicable product, return and warranty information. |
| Module 20 — Notifications and Communication | Delivers listing expiry, moderation and other relevant notifications. |
| Module 21 — Trust, Safety, Fraud Prevention and Moderation | Provides moderation policies, enforcement controls and safety restrictions. |
| Module 24 — Platform Administration and Operational Management | Provides administrative management of listings, categories and moderation operations. |
| Module 26 — Security, Privacy and Access Control | Enforces listing permissions, data protection and secure access. |
| Module 28 — Background Jobs and Automated Processes | Supports expiry processing, scheduled notifications and other automated listing operations. |

# **8.22 Outstanding Implementation and Configuration Decisions**

The following details require technical design, operational configuration or policy finalisation. They do not change the approved Blueprint decisions.

1. Exact product name and description character limits.  
2. Category taxonomy and category-specific required specification fields.  
3. Supported image formats, maximum file size, image dimensions and image-processing rules.  
4. Supported video formats, maximum file size, duration and processing limits.  
5. Whether particular product categories require additional Seller disclosures or verification.  
6. Whether quantity-based inventory is mandatory for every product category or alternative stock-management modes are required.  
7. Exact inventory reservation duration and release rules, to be finalised with Module 14\.  
8. Exact product availability states and permitted transitions.  
9. Delivery-information fields and the degree of delivery-location granularity.  
10. Standardised return and warranty disclosure templates.  
11. The exact publication expiry boundary and treatment of partial calendar days.  
12. The precise subscription allowance reset and subscription-period alignment rules, consistent with Module 6\.  
13. The moderation rules that trigger immediate publication, automated restriction or manual pre-publication review.  
14. The material-edit classification and which changes trigger renewed moderation.  
15. The listing-history retention period, subject to applicable law and the platform's retention policy.  
16. The precise behaviour of existing listings when a Seller's subscription downgrade reduces active listing, category, image or video entitlements.

These details shall be resolved without silently changing approved commercial entitlements, listing duration, publication allowance rules or the distinction between product, listing and publication.

# **Resolutions for Module 8.22 — Outstanding Decisions**

## **8.22.1 Product Name and Description Limits**

**Resolution**

Adopt the following initial limits:

| Field | Limit |
| ----- | ----- |
| Product name | 120 characters |
| Short description | 300 characters |
| Full description | 5,000 characters |
| Brand/manufacturer | 100 characters |
| Model number | 100 characters |

Additional requirements:

* Trim unnecessary leading and trailing spaces.  
* Reject submissions containing only whitespace.  
* Support ordinary punctuation and Unicode characters.  
* Sanitise submitted text to prevent malicious scripts and unsafe markup.  
* Display character counters where appropriate.

**Reason:** These limits provide enough space for meaningful product information without encouraging unnecessarily long or difficult-to-read listings.

**Classification:** MVP.

---

## **8.22.2 Category Taxonomy and Required Specifications**

**Resolution**

Use a centrally managed, hierarchical product category system.

Adopt:

* Main categories.  
* Subcategories.  
* Category-specific structured specifications.  
* Optional general specifications.  
* Category-specific required fields.

For example, an electronics listing might require:

* Brand.  
* Model.  
* Condition.  
* Storage capacity, where applicable.  
* Warranty information, where applicable.

A clothing listing might require:

* Size.  
* Colour.  
* Material, where applicable.  
* Condition.

The platform administrator should be able to:

* Create and edit categories.  
* Create and edit subcategories.  
* Define required and optional specifications.  
* Disable categories without deleting historical listing information.  
* Reassign listings following an authorised category change.

Category changes must not silently invalidate historical orders or alter the terms of an already-confirmed purchase.

**Reason:** A structured taxonomy improves search, filtering, product comparison and marketplace organisation.

**Classification:** Core taxonomy and specifications in MVP; advanced category-specific attributes can be expanded progressively.

---

## **8.22.3 Image Formats, Size, Dimensions and Processing**

**Resolution**

Adopt:

| Requirement | Rule |
| ----- | ----- |
| Maximum images | 6 per listing |
| Accepted formats | JPEG, PNG and WebP |
| Maximum upload size | 10 MB per image |
| Minimum resolution | 600 × 600 pixels |
| Recommended resolution | 1,200 × 1,200 pixels or higher |
| Maximum processing dimension | 2,000 pixels on the longest side |

Additional requirements:

* Automatically generate optimised display versions.  
* Preserve the original uploaded image for controlled administrative purposes where necessary.  
* Generate thumbnails for product cards.  
* Allow Sellers to select the primary image.  
* Allow Sellers to reorder images.  
* Reject unsupported or corrupted files.  
* Strip unnecessary metadata, particularly GPS location metadata.  
* Do not permit animated images in the initial release.

**Reason:** This balances product presentation, storage consumption, upload reliability and mobile performance.

**Classification:** MVP.

---

## **8.22.4 Video Formats, Size, Duration and Processing**

**Resolution**

Adopt:

| Requirement | Recommended rule |
| ----- | ----- |
| Accepted formats | MP4 and MOV |
| Maximum upload size | 100 MB per video |
| Maximum duration | 60 seconds |
| Maximum resolution | 1080p |
| Recommended format | MP4, H.264 video, AAC audio |

Retain the already-approved plan entitlements:

| Plan | Maximum videos per listing |
| ----- | ----- |
| Starter | 0 |
| Traction | 1 |
| Growth | 3 |
| Growth Plus | 5 |

Additional requirements:

* Validate video format, size and duration before accepting publication.  
* Process videos into playback-optimised versions.  
* Generate video thumbnails.  
* Support video playback on mobile and desktop.  
* Prevent publication of videos that fail processing or moderation.  
* Use the approved video-processing and storage architecture without making the Seller responsible for technical transcoding.

**Reason:** A 60-second limit is sufficient for product demonstrations while controlling storage, bandwidth and processing costs.

**Classification:** MVP.

---

## **8.22.5 Category Disclosures and Verification**

**Resolution**

Require category-specific disclosures where they materially affect a Buyer's purchasing decision or legal compliance.

Examples include:

* Product condition: new, used or refurbished.  
* Warranty availability.  
* Expiry date for applicable products.  
* Relevant safety or regulatory information.  
* Authenticity or provenance declarations where appropriate.  
* Applicable restrictions on the sale of particular products.

The platform should maintain a configurable category disclosure framework.

Where a product category requires additional evidence, the Seller should submit the required information before publication.

The platform must distinguish:

1. Seller verification.  
2. Product-specific evidence.  
3. Product listing moderation.  
4. Regulatory or legal eligibility to sell a particular product.

Seller verification must not automatically be treated as proof that every product listed by that Seller is authentic, safe or compliant.

**Reason:** A single general listing form cannot adequately address the different disclosure and compliance requirements of every product category.

**Classification:** Basic disclosures and moderation in MVP; more advanced category-specific evidence workflows can follow.

---

## **8.22.6 Inventory Quantity and Stock Management**

**Resolution**

Adopt quantity-based inventory management as the initial model.

Each listing should support:

* Available stock quantity.  
* Reserved stock quantity.  
* Sold quantity.  
* Out-of-stock status.

The system should calculate available stock from authoritative inventory records rather than relying solely on a manually displayed quantity.

For the initial release:

* Sellers enter stock quantities.  
* Sellers can update stock quantities.  
* Successful purchases reduce available stock.  
* Cancelled orders and approved returns follow defined inventory-restoration rules.  
* The system prevents purchases exceeding available stock.  
* Inventory changes are recorded in an auditable history.

Do not introduce complex inventory variants, warehouse management or multi-location inventory in the MVP.

**Reason:** Quantity-based inventory is sufficient for the initial marketplace and provides a reliable foundation for checkout and order management.

**Classification:** MVP.

---

## **8.22.7 Inventory Reservation Duration and Release**

**Resolution**

Adopt a reservation period of **15 minutes**.

When a Buyer successfully initiates checkout and proceeds to payment:

1. The system validates current stock.  
2. The required quantity is reserved.  
3. The reservation receives an expiry timestamp.  
4. The Buyer proceeds to payment.  
5. Successful payment converts reserved inventory into sold inventory.  
6. Expired or failed checkout reservations are released automatically.

Additional requirements:

* A reservation must not exceed available inventory.  
* Multiple Buyers must not reserve the same stock quantity.  
* A reservation must not be extended indefinitely by repeated page refreshes.  
* The system must safely handle delayed payment confirmations.  
* Payment confirmation received after reservation expiry must trigger a controlled inventory and payment reconciliation process rather than silently creating an oversold order.

**Reason:** Fifteen minutes provides a reasonable payment window without allowing Buyers to block scarce inventory for too long.

**Classification:** MVP.

---

## **8.22.8 Product Availability States and Transitions**

**Resolution**

Use the following availability states:

| State | Meaning |
| ----- | ----- |
| IN\_STOCK | At least one unit is available for purchase. |
| LOW\_STOCK | Available quantity is at or below a configurable threshold. |
| OUT\_OF\_STOCK | No units are currently available for purchase. |
| TEMPORARILY\_UNAVAILABLE | Seller or authorised administrator has temporarily disabled purchasing. |
| DISCONTINUED | Seller has indicated that the product is no longer being offered. |

The system should derive IN\_STOCK and OUT\_OF\_STOCK from inventory records.

LOW\_STOCK should be configurable, with a sensible initial default of five units.

TEMPORARILY\_UNAVAILABLE and DISCONTINUED should require an authorised action and an audit record.

Important distinction:

**Product availability must remain separate from listing status.**

For example:

* A listing may be PUBLISHED while its product is OUT\_OF\_STOCK.  
* An expired listing cannot become purchasable merely because stock is available.  
* A suspended listing cannot become purchasable merely because its stock is available.  
* A published listing with stock may still be temporarily unavailable.

**Reason:** This avoids mixing inventory conditions with publication, moderation and listing lifecycle conditions.

**Classification:** MVP.

---

## **8.22.9 Delivery Information and Location Granularity**

**Resolution**

Require Sellers to provide delivery information appropriate to the product and the areas they serve.

Recommended fields:

* Delivery availability.  
* States or geographical areas served.  
* Estimated delivery period.  
* Delivery fee or fee calculation method.  
* Whether pickup is available.  
* Pickup location or general pickup area, where applicable.  
* Special delivery conditions.

For privacy and safety:

* Do not publicly expose a Seller's residential address.  
* Do not require exact residential coordinates for public listing display.  
* Show general delivery coverage to Buyers.  
* Reveal necessary fulfilment information only at the appropriate stage of an order.

For the initial release, support delivery coverage by state and selected locality, with a more precise delivery address collected during checkout where necessary.

**Reason:** Buyers need to know whether a product can be delivered to them and what delivery may cost, without unnecessarily exposing Seller addresses.

**Classification:** MVP.

---

## **8.22.10 Return and Warranty Policy Templates**

**Resolution**

Provide standard platform-managed templates that Sellers can select and supplement.

For returns, the templates should distinguish:

* Change-of-mind returns.  
* Defective or damaged products.  
* Incorrect products.  
* Products materially different from their descriptions.  
* Other circumstances covered by applicable consumer-protection requirements.

For warranties, support:

* No additional Seller warranty.  
* Manufacturer warranty.  
* Seller-provided warranty.  
* Other disclosed warranty arrangements.

Sellers should provide relevant details, including duration, conditions and applicable exclusions.

However:

* Sellers must not use their policies to remove statutory consumer rights.  
* Platform minimum protections remain applicable.  
* A Seller cannot override the platform's approved return and dispute procedures with an individual listing policy.  
* The policy shown to the Buyer at purchase must be preserved with the order record.

**Reason:** Standardised templates improve transparency and reduce disputes arising from unclear or contradictory policies.

**Classification:** MVP.

---

## **8.22.11 Listing Expiry Boundary and Partial Days**

**Resolution**

Adopt an exact timestamp-based expiry rule.

A listing published successfully receives an expiry timestamp exactly ten calendar days after its publication timestamp, using Africa/Lagos as the operational timezone.

For example:

If a listing is published at 3:30 p.m. on 1 November, it expires at 3:30 p.m. on 11 November.

The system should:

* Store timestamps in UTC.  
* Calculate the expiry using the Africa/Lagos timezone.  
* Display expiry information in the user's local interface.  
* Stop new purchases at the expiry timestamp.  
* Process expiry automatically.  
* Preserve all historical listing, referral, order and financial records.

A listing must not receive an additional day merely because it was published late in the evening or close to midnight.

**Reason:** Timestamp-based expiry removes ambiguity about partial days and ensures consistent treatment of all Sellers.

**Classification:** MVP.

---

## **8.22.12 Monthly Publication Allowance Reset**

**Resolution**

Use the calendar month in Africa/Lagos as the publication allowance period.

The allowance resets at 12:00 a.m. on the first day of each calendar month.

Retain the approved allowances:

| Plan | Monthly publication allowance |
| ----- | ----- |
| Starter | 3 |
| Traction | 10 |
| Growth | 25 |
| Growth Plus | 100 |

Additional rules:

* Unused publication allowances do not roll over.  
* A successful publication consumes one allowance.  
* An unsuccessful publication attempt does not consume an allowance.  
* Ordinary edits do not consume an allowance.  
* Republishing an expired listing consumes another allowance.  
* A listing withdrawn by the Seller does not automatically restore the consumed allowance.  
* Allowance usage and remaining balance must be visible on the Seller Dashboard.

For a plan upgrade, the upgraded plan's entitlement should apply immediately after successful payment, but the system must prevent duplicate or unintended allowance grants during the same calendar month.

**Reason:** A common calendar-month reset is easier for Sellers to understand and easier for the platform to administer than different monthly allowance dates for every Seller.

**Classification:** MVP.

---

## **8.22.13 Moderation and Publication Review Triggers**

**Resolution**

Adopt a hybrid moderation model combining automated checks and human review.

Every new listing should undergo automated validation before publication.

Human review should be triggered by:

* High-risk or restricted product categories.  
* Suspected counterfeit or misleading products.  
* Potentially prohibited products.  
* Suspected intellectual-property infringement.  
* Suspicious or misleading product images or videos.  
* Reports from Buyers or other users.  
* Material inconsistencies in listing information.  
* Other risk indicators established by the moderation policy.

For low-risk listings that pass automated checks, publication may proceed without waiting for manual review, subject to the approved moderation controls.

For listings requiring human review:

* Status should clearly indicate pending moderation.  
* The Seller should be informed that publication is awaiting review.  
* The listing must not become purchasable before approval.  
* Rejection should include an appropriate reason.  
* Sellers should be able to correct and resubmit eligible listings.

**Reason:** Reviewing every listing manually would create unnecessary operational overhead, while relying entirely on automated moderation would expose the platform to avoidable risks.

**Classification:** MVP, with more advanced automated moderation introduced progressively.

---

## **8.22.14 Material Edits and Re-moderation**

**Resolution**

Classify listing edits into two categories.

**A. Non-material edits**

Examples:

* Correcting typographical errors.  
* Updating minor descriptive wording without changing product claims.  
* Reordering images.  
* Updating non-critical specifications.

These should not automatically require full moderation.

**B. Material edits**

Examples:

* Changing the product name in a way that changes product identity.  
* Changing the product category.  
* Changing the product condition.  
* Changing the product's essential specifications.  
* Changing product images in a way that materially changes its representation.  
* Changing warranty or return conditions.  
* Introducing claims that could affect product safety, authenticity or legal eligibility.

Material edits should trigger the appropriate revalidation or moderation process.

Where the change creates a meaningful risk:

* The system may temporarily prevent new purchases until review is complete.  
* Existing confirmed orders must retain the information applicable when the Buyer purchased.  
* Historical referral and attribution records must not be rewritten.

Ordinary price and stock updates should follow their own controlled processes and should not automatically require full moderation, unless risk rules indicate otherwise.

**Reason:** Not every edit deserves the same level of scrutiny. This approach protects Buyers without making routine Seller maintenance unnecessarily difficult.

**Classification:** MVP.

---

## **8.22.15 Listing History Retention**

**Resolution**

Retain the complete historical listing record for as long as it is reasonably required for:

* Order history.  
* Referral attribution.  
* Commission calculation.  
* Refunds and returns.  
* Dispute resolution.  
* Financial reconciliation.  
* Fraud investigation.  
* Legal and regulatory obligations.

Do not permanently delete historical listing versions simply because:

* A listing expires.  
* A Seller withdraws it.  
* A Seller is suspended.  
* A product becomes discontinued.  
* A Seller subscription expires.

For listings without financial or legal dependencies, adopt a configurable retention policy, subject to applicable data-protection requirements.

Historical versions should preserve relevant changes, including:

* Product details.  
* Price changes.  
* Stock changes.  
* Images and media references.  
* Publication and expiry events.  
* Moderation decisions.  
* Suspension and reinstatement events.

Personal information should not be retained indefinitely merely because a listing history exists.

**Reason:** Listing history is important evidence for financial, referral and dispute processes, but retention must remain proportionate and legally compliant.

**Classification:** MVP.

---

## **8.22.16 Downgrade Effects on Existing Listings and Entitlements**

This is particularly important because Module 6 already establishes that excess listings following a downgrade are suspended rather than deleted.

**Resolution**

Apply the following rules when a Seller's subscription downgrade takes effect:

### **A. Active listing limits**

If the Seller has more active listings than the downgraded plan permits:

* The Seller must select which listings to retain as active.  
* Listings exceeding the new limit are suspended.  
* If the Seller does not make a selection by the effective date, the system should retain the most recently published eligible listings up to the permitted limit and suspend the remainder.  
* Suspended listings are not deleted.  
* Sellers may edit suspended listings but cannot republish them until they satisfy the new plan's entitlements.

Retain the most recently published listings by default because they are more likely to represent the Seller's current commercial priorities.

### **B. Category limits**

If the Seller's active listings span more categories than the downgraded plan permits:

* The Seller selects the categories to retain.  
* Listings in categories outside the permitted selection are suspended.  
* The system must not silently change a listing's category.

### **C. Image limits**

The six-image maximum remains unchanged across all plans.

### **D. Video limits**

If a Seller's existing published listing contains more videos than the downgraded plan permits:

* Existing published videos should remain available until that listing expires.  
* The Seller cannot add or replace videos in a way that would exceed the new plan's video entitlement.  
* Republishing after expiry requires compliance with the downgraded plan's video limit.  
* Media should not be automatically deleted merely because the Seller downgraded.

### **E. Publication allowance**

The new plan's monthly publication allowance applies from the effective downgrade date, with allowance accounting controlled to prevent duplicate grants or accidental resets.

### **F. Historical records**

A downgrade must not alter:

* Previously confirmed orders.  
* Existing referral records.  
* Attribution records.  
* Earned commissions.  
* Seller financial records.  
* Historical listing versions.

**Reason:** This protects the Seller's existing business records and avoids unnecessarily destroying content while ensuring that continued commercial activity complies with the newly selected plan.

**Classification:** MVP.

---

# **Consolidated resolution register**

| No. | Outstanding decision | My resolution |
| ----- | ----- | ----- |
| 1 | Product name and description limits | 120-character name; 300-character short description; 5,000-character full description |
| 2 | Category taxonomy and specifications | Hierarchical, centrally managed categories with configurable required specifications |
| 3 | Image requirements | JPEG, PNG, WebP; 10 MB per image; six images maximum |
| 4 | Video requirements | MP4/MOV; 100 MB; 60 seconds; retain plan-based video entitlements |
| 5 | Category disclosures | Configurable category-specific disclosures and evidence requirements |
| 6 | Inventory model | Quantity-based inventory |
| 7 | Reservation duration | 15 minutes |
| 8 | Availability states | IN\_STOCK, LOW\_STOCK, OUT\_OF\_STOCK, TEMPORARILY\_UNAVAILABLE, DISCONTINUED |
| 9 | Delivery information | State/locality coverage, estimated delivery, fees and pickup options; protect private addresses |
| 10 | Return and warranty policies | Standard platform-managed templates with statutory rights preserved |
| 11 | Listing expiry | Exact timestamp, ten calendar days after publication |
| 12 | Publication allowance reset | First day of each calendar month, Africa/Lagos; no rollover |
| 13 | Moderation | Automated validation plus risk-based human review |
| 14 | Material edits | Re-moderation for material changes, not ordinary edits |
| 15 | Listing history | Retain records for financial, referral, order, dispute and legal requirements |
| 16 | Downgrade effects | Suspend excess listings; preserve historical data and existing published media until expiry, subject to the new plan's rules for future publication |

## **My overall resolution**

Adopt all 16 proposals, with one important distinction: some are product-policy decisions, while others are technical configuration values. We should approve the intended behaviour now and leave implementation details such as exact database fields, storage configuration, media-processing infrastructure and scheduled-job mechanics to the Technical Design.

---

# **8.23 Module Acceptance Criteria**

Module 8 shall be considered implemented and ready for sign-off when the following conditions are satisfied:

1. Eligible Sellers can create product listings.  
2. Product records, listings and publication events are distinguishable.  
3. Required product information and category validation work correctly.  
4. Category entitlements are enforced according to Seller plans.  
5. Product specifications can be captured and displayed appropriately.  
6. Image upload and the six-image-per-listing limit work correctly.  
7. Video upload and plan-specific video limits work correctly.  
8. Product prices are stored and displayed in NGN using appropriate monetary precision.  
9. Confirmed checkout prices are protected from subsequent listing edits.  
10. Inventory updates, reservations, deductions and releases preserve stock integrity.  
11. Out-of-stock products remain distinguishable from expired, suspended and withdrawn listings, and cannot be purchased.  
12. Delivery information is displayed appropriately and remains consistent with confirmed orders.  
13. Return and warranty disclosures are available before purchase and cannot unlawfully remove statutory rights.  
14. Sellers can create and manage unpublished drafts without consuming publication allowances.  
15. Publication eligibility is validated server-side.  
16. Seller plan publication allowances are enforced correctly.  
17. Ordinary listing edits do not consume publication allowances.  
18. New publications and successful republishes each consume the appropriate allowance.  
19. Published listings expire after ten calendar days.  
20. Expired listings cannot receive new purchases.  
21. Republishing requires eligibility validation and a new publication allowance.  
22. Listing suspension and withdrawal prevent new purchases without destroying historical records.  
23. Moderation actions are permission-controlled, recorded and auditable.  
24. Listing history preserves relevant publication, editing, expiry, suspension and withdrawal events.  
25. Existing referral, attribution, order and financial records remain intact when listing information or status changes.  
26. Listing management integrates correctly with Seller entitlements, marketplace discovery, referral management, checkout, order management and platform administration.  
27. Automated tests cover critical publication, allowance, inventory, pricing and expiry rules.  
28. Acceptance testing confirms that duplicate requests, concurrent stock updates and failed publication attempts cannot create inconsistent records or duplicate allowance consumption.

