# **PART 3 — PRODUCT CATALOGUE AND MARKETPLACE**

# **MODULE 10 — PRODUCT PURCHASING AND BUYER EXPERIENCE**

This module defines the Buyer's journey from selecting a product through purchase, checkout, delivery coordination, order tracking, purchase history and support access.

It will follow the approved Blueprint and the decisions already adopted under Modules 3–9. In particular:

* A Buyer is a participation role, not a separate account type.  
* Anonymous visitors may browse the marketplace, but authentication is required to purchase.  
* Product purchases can originate from either direct marketplace discovery or a specific product referral.  
* Attribution is determined separately for each order item.  
* Multi-Seller checkout provides one Buyer-facing checkout journey while maintaining Seller-specific fulfilment groups.  
* The approved inventory reservation period is 15 minutes.  
* The approved checkout inactivity period is 30 minutes.  
* Financial, attribution, order, notification and dispute records remain authoritative in their respective modules.

## **10.1 Buyer Access and Registration**

### **10.1.1 Purpose**

This section defines how users access Buyer functionality and how authentication and registration requirements apply when a person wishes to purchase products through Nairascout.

### **10.1.2 Buyer Classification**

1. Every registered Nairascout user may participate as a Buyer without creating a separate Buyer account.  
2. Buyer participation must operate under the user's existing Nairascout identity.  
3. A user may simultaneously participate as a Buyer, Scout and Seller, subject to the permissions and capabilities associated with their account.  
4. Buyer participation must not automatically activate Seller capabilities or create additional account identities.  
5. Anonymous visitors may browse publicly accessible marketplace content but must authenticate before completing a purchase.

### **10.1.3 Anonymous Marketplace Access**

Anonymous visitors may:

* View the marketplace homepage.  
* Browse product categories and subcategories.  
* Search for products.  
* Apply available search filters.  
* View product cards.  
* View product detail pages.  
* View publicly available Seller information.  
* View product availability and disclosed delivery information.

Anonymous visitors must not be able to:

* Complete a purchase.  
* Access a personal shopping cart containing account-linked purchase information.  
* Access purchase history.  
* Access a Buyer dashboard.  
* Access private order information.  
* Initiate authenticated referral activities.

### **10.1.4 Authentication Requirement**

1. Authentication is mandatory before a user can proceed with an authenticated purchase.  
2. Users who select BUY while unauthenticated must be directed through the authentication or registration process.  
3. After successful authentication, the platform should return the user to the intended product or purchase journey where the underlying product remains eligible.  
4. Authentication must not automatically establish referral attribution.  
5. The platform must revalidate product availability, pricing, Seller eligibility and applicable referral validity after authentication.

### **10.1.5 Account Creation**

1. New Buyers must use the standard Nairascout registration process defined in Module 4\.  
2. Every newly registered user receives a Scout Account by default.  
3. Buyer participation is available without Seller activation or a paid Seller subscription.  
4. Buyer registration must not require the user to create a separate shopping account.  
5. Existing registered Scouts and Sellers must be able to purchase products using their existing credentials.

### **10.1.6 Purchase Eligibility**

Before allowing a purchase to proceed, the platform must verify:

* The user's account is eligible to purchase.  
* The account is not subject to a restriction preventing purchases.  
* The product listing is published and eligible for purchase.  
* The product is available in the requested quantity.  
* The Seller is permitted to transact.  
* The delivery destination is supported, where delivery is required.  
* Applicable purchase and payment conditions are satisfied.

### **10.1.7 Account Restrictions**

1. Account-level restrictions must be enforced according to Module 3\.  
2. A user whose account is suspended must not be allowed to complete purchases unless an expressly authorised exception applies.  
3. A restriction affecting only Seller capabilities must not automatically prevent unrelated Buyer activity unless the applicable restriction expressly covers Buyer functionality.  
4. The platform must communicate relevant purchase restrictions without exposing confidential investigation details.

---

## **10.2 Buyer Profile**

### **10.2.1 Purpose**

The Buyer Profile contains the information necessary to identify the Buyer, support purchasing activities and coordinate order fulfilment.

It must remain part of the user's existing Nairascout account.

### **10.2.2 Buyer Profile Information**

The Buyer Profile may use the following information:

**A. Account identity**

* User's registered name.  
* Display name.  
* Username.  
* Verified email address.  
* Verified phone number, where available and required.

**B. Purchasing information**

* Saved delivery addresses, where supported.  
* Preferred delivery information.  
* Relevant purchasing preferences, where supported.

**C. Account information**

* Account status.  
* Account creation date.  
* Relevant Buyer account settings.

### **10.2.3 Delivery Addresses**

1. Buyers must be able to provide a delivery address during checkout.  
2. Where supported, authenticated Buyers may save delivery addresses for future purchases.  
3. A Buyer may manage, update or delete saved delivery addresses, subject to applicable outstanding-order and legal requirements.  
4. Saved delivery addresses must not automatically become publicly accessible.  
5. Delivery addresses must be accessible only to authorised platform personnel and the relevant Seller or delivery parties to the extent necessary to fulfil the applicable order.  
6. A saved address must not automatically replace the delivery address for an order without the Buyer's confirmation.

### **10.2.4 Address Information**

The delivery-address form should support the information necessary for the selected delivery method, including where applicable:

* Recipient's name.  
* Recipient's phone number.  
* State.  
* Local Government Area.  
* City, town or locality.  
* Street address.  
* Building or property identification.  
* Additional delivery instructions.  
* Other information reasonably required to complete delivery.

The platform must not require unnecessary personal information.

### **10.2.5 Buyer Privacy**

1. Buyer contact and delivery information must not be publicly displayed.  
2. Sellers must only receive information necessary for their fulfilment responsibilities.  
3. A Seller must not gain access to a Buyer's unrelated purchase history or private account information.  
4. Buyer information must be protected through the access-control requirements in Module 26\.  
5. Historical order records may retain necessary Buyer information subject to applicable retention requirements.

### **10.2.6 Profile Management**

Buyers must be able to update permitted profile information through their existing account settings.

Authentication credentials and security settings remain governed by Module 4\.

Scout profile information remains governed by Module 5\.

---

## **10.3 Product Selection**

### **10.3.1 Purpose**

This section defines how Buyers select products and quantities for potential purchase.

### **10.3.2 Product Discovery Entry Points**

A Buyer may select products through:

* Marketplace homepage.  
* Product category pages.  
* Product search results.  
* Product recommendations.  
* Product detail pages.  
* Product referral cards.  
* Other approved marketplace discovery surfaces.

### **10.3.3 Product Card**

Product cards must present sufficient information to support an initial purchase decision.

Where applicable, a product card must display:

* Primary product image.  
* Product name.  
* Product price.  
* Seller identification.  
* Product availability.  
* Relevant promotional or informational label.  
* BUY action.  
* SHARE action.

The BUY and SHARE actions must remain distinct.

### **10.3.4 Product Detail Page**

The Product Detail Page must provide the information necessary for an informed purchase decision, including:

* Product images and available video.  
* Product name.  
* Product price.  
* Product availability.  
* Product description.  
* Product specifications.  
* Seller information.  
* Delivery information.  
* Return policy.  
* Warranty information, where applicable.  
* Related products, where available.  
* BUY action.  
* SHARE action.

### **10.3.5 Product Selection**

1. Selecting a product must open or retain access to its Product Detail Page.  
2. A Buyer must be able to review the product information before initiating a purchase.  
3. The platform must clearly display the selected product and applicable price.  
4. Where quantity selection is supported, the Buyer must be able to select a quantity subject to available inventory and applicable purchase restrictions.  
5. The platform must validate the requested quantity against authoritative inventory information.  
6. A product must not be purchasable where the requested quantity exceeds available stock.

### **10.3.6 Product Availability**

The platform must recognise the availability states defined in Module 8:

* IN\_STOCK.  
* LOW\_STOCK.  
* OUT\_OF\_STOCK.  
* TEMPORARILY\_UNAVAILABLE.  
* DISCONTINUED.

The Buyer-facing interface must communicate availability clearly.

A product that is out of stock, temporarily unavailable or discontinued must not be purchasable.

The platform must revalidate availability when the Buyer proceeds toward checkout.

### **10.3.7 Product Price**

1. The price displayed on the Product Detail Page must be obtained from the authoritative listing information.  
2. The platform must not permit a Buyer to modify a Seller's listed product price.  
3. Applicable discounts must be presented clearly.  
4. Delivery charges and other separately charged amounts must not be silently incorporated into the merchandise price.  
5. Any price change before the applicable price-lock point must be disclosed to the Buyer.

### **10.3.8 Seller Information**

The Buyer must be able to view the publicly approved Seller information associated with the product.

The platform must not expose private Seller information, verification documents, residential addresses or internal account information.

---

## **10.4 Direct Product Purchase**

### **10.4.1 Purpose**

This section defines purchases initiated through ordinary marketplace discovery rather than through a specific product referral.

### **10.4.2 Direct Purchase Initiation**

1. A Buyer may initiate a direct purchase by selecting BUY from an eligible product card or Product Detail Page.  
2. The platform must identify the purchase origin as direct marketplace discovery.  
3. A direct purchase must not automatically become referral-generated merely because the Buyer previously received, viewed or opened a product referral.  
4. The platform must not assign referral attribution based solely on the existence of an earlier referral relationship.  
5. The platform must create the appropriate purchase-origin record for the selected order item.

### **10.4.3 Direct Purchase Attribution**

1. Direct purchases must be classified as direct purchases under the approved attribution rules in Module 13\.  
2. No Scout referral commission is payable solely because the Buyer previously interacted with an unrelated product referral.  
3. Nairascout's approved transaction commission allocation applies to direct purchases.  
4. The direct-purchase classification must be retained in the order and financial records.

### **10.4.4 Purchase Eligibility**

Before a direct purchase proceeds, the platform must validate:

* Listing status.  
* Product availability.  
* Requested quantity.  
* Seller transaction eligibility.  
* Current price.  
* Applicable delivery conditions.  
* Buyer's purchase eligibility.

### **10.4.5 Purchase Origin Preservation**

The platform must preserve the direct-purchase origin associated with the relevant order item.

A later referral received by the Buyer must not overwrite the origin of a purchase already initiated through the direct marketplace route.

---

## **10.5 Purchase Through Product Referral**

### **10.5.1 Purpose**

This section defines the Buyer experience when a product purchase originates from a specific product referral.

### **10.5.2 Referral Entry Points**

A Buyer may access a product through:

* An in-app product referral.  
* An approved referral link.  
* An externally shared product referral URL.  
* Another approved referral presentation surface.

### **10.5.3 Referral Product Presentation**

The referral destination must display the relevant product information and allow the Buyer to understand the product being recommended.

Where appropriate, the referral presentation should identify the referring Scout without exposing private downstream referral information.

### **10.5.4 Referral Validity**

1. The platform must validate the referral event against the approved referral rules in Module 12\.  
2. The approved default referral-attribution validity period is 30 calendar days from referral creation.  
3. An expired or otherwise invalid referral must not establish new referral attribution.  
4. The platform must not assume that opening an old referral makes it valid again.  
5. The Buyer may still purchase an eligible product through the ordinary marketplace route where the referral is invalid, but the purchase must be classified according to the applicable attribution rules.

### **10.5.5 Referral-Based Purchase Initiation**

1. When a Buyer selects BUY through a specific valid referral presentation, the platform must identify that referral event as the attribution candidate.  
2. The referral event must be associated with the relevant purchase journey.  
3. The platform must preserve the referral event identifier through the checkout process.  
4. The platform must not replace the established attribution candidate merely because another referral is subsequently received.  
5. The platform must apply the approved checkout-attribution protection rules in Module 13\.

### **10.5.6 Referral Attribution Protection**

The platform must implement the approved attribution rules:

* Attribution is event-based.  
* Attribution is associated with the specific referral event through which the Buyer initiated the purchase.  
* A valid checkout initiated while the referral remains valid may receive the approved attribution protection.  
* The approved abandoned-checkout attribution retention period is seven calendar days.  
* After seven calendar days without purchase, protected attribution is released.  
* A subsequent purchase then requires a fresh valid referral or is classified as direct.  
* Cross-device attribution must be preserved through authenticated account and checkout-session records, not cookies alone.

### **10.5.7 Mixed-Origin Shopping**

Where a shopping cart contains products originating from different sources:

1. The platform must preserve the purchase origin separately for each order item.  
2. A direct-origin item must not inherit the referral attribution of another item.  
3. A referral-origin item must retain its own valid referral attribution.  
4. Each item must be independently evaluated under Module 13\.  
5. Commission eligibility must be calculated using the authoritative attribution records.

### **10.5.8 Invalid or Unavailable Referral**

Where a referral is invalid, expired, withdrawn or otherwise ineligible:

* The platform must not create new referral attribution from it.  
* The Buyer may continue through an ordinary marketplace purchase route if the product remains eligible.  
* The platform must clearly distinguish the ordinary purchase journey from the invalid referral route.  
* The platform must not silently promise a referral commission that the attribution engine cannot recognise.

---

## **10.6 Shopping Cart**

### **10.6.1 Purpose**

The Shopping Cart allows an authenticated Buyer to collect eligible products for a potential purchase before initiating checkout.

### **10.6.2 Cart Creation**

1. An authenticated Buyer may add eligible products to their Shopping Cart.  
2. The cart must be associated with the Buyer's authenticated Nairascout account.  
3. The cart must support products from one or more Sellers, subject to applicable checkout and delivery constraints.  
4. Each cart item must retain its product, Seller, selected quantity and purchase-origin information.  
5. Anonymous visitors may browse products but must authenticate before using an account-linked Shopping Cart.

### **10.6.3 Cart Item Information**

Each cart item should display:

* Product image.  
* Product name.  
* Seller.  
* Unit price.  
* Selected quantity.  
* Current availability.  
* Applicable item subtotal.  
* Purchase-origin classification, where relevant.  
* Available item actions.

### **10.6.4 Adding Products**

When a Buyer adds a product:

1. The platform must validate that the listing is eligible for purchase.  
2. The platform must validate the requested quantity.  
3. The platform must associate the item with the correct product and Seller.  
4. The platform must preserve any applicable referral-origin information.  
5. The platform must communicate whether the product was successfully added.

Adding a product to the cart does not reserve inventory.

### **10.6.5 Cart Modification**

Buyers must be able to:

* Increase or decrease product quantities, subject to available stock.  
* Remove individual products.  
* Review updated prices.  
* Review updated availability.  
* Return to the Product Detail Page.  
* Proceed to checkout.

The platform must revalidate the affected item when the Buyer changes its quantity.

### **10.6.6 Cart Price and Availability Changes**

1. Cart prices are indicative until the approved price-lock point.  
2. If a Seller changes a product price before checkout confirmation, the platform must display the updated price.  
3. If inventory becomes insufficient, the platform must notify the Buyer and prevent checkout of the unavailable quantity.  
4. If a listing expires, is withdrawn, suspended or becomes otherwise ineligible, the affected cart item must be marked unavailable.  
5. The platform must not silently substitute another product or Seller.

### **10.6.7 Multi-Seller Cart**

The cart must support products belonging to different Sellers.

However:

1. The Buyer must receive one consolidated checkout journey where the approved multi-Seller checkout model applies.  
2. The platform must retain Seller-specific product and fulfilment information.  
3. Seller-specific fulfilment groups or suborders must be created according to Module 14 and Module 15\.  
4. Delivery charges and delivery conditions must be evaluated for the relevant Seller or fulfilment group.  
5. The platform must not treat the multi-Seller cart as one Seller's fulfilment responsibility.

### **10.6.8 Cart Persistence**

The cart should remain available to the authenticated Buyer across supported sessions and devices.

The technical implementation must ensure that cart persistence does not cause:

* Duplicate cart items where the same item is unintentionally added repeatedly.  
* Loss of referral-origin information.  
* Use of stale prices or inventory as authoritative checkout information.  
* Unauthorised access by another user.

### **10.6.9 Cart and Inventory Reservation**

Adding a product to the Shopping Cart does not reserve stock.

Inventory reservation occurs only after checkout validation when the Buyer proceeds to payment initiation, according to the approved inventory rules in Module 8 and payment workflow in Module 14\.

---

## **10.7 Checkout Initiation**

### **10.7.1 Purpose**

This section defines the transition from Shopping Cart to checkout.

### **10.7.2 Checkout Entry**

An authenticated Buyer may initiate checkout from the Shopping Cart or an approved direct-purchase flow.

The platform must identify the intended purchase items and create the appropriate checkout session.

### **10.7.3 Checkout Validation**

Before payment initiation, the platform must validate:

* Buyer eligibility.  
* Product listing status.  
* Product availability.  
* Requested quantities.  
* Current product prices.  
* Seller eligibility.  
* Delivery coverage.  
* Applicable delivery charges.  
* Referral validity and attribution information.  
* Any other mandatory purchase conditions.

### **10.7.4 Inventory Reservation**

1. Inventory reservation begins after successful checkout validation when the Buyer proceeds to payment initiation.  
2. The approved reservation duration is 15 minutes.  
3. Reserved quantities must be reflected in authoritative inventory calculations.  
4. The platform must prevent concurrent purchases from overselling available inventory.  
5. A successful payment converts the relevant reserved quantities into sold quantities.  
6. Failed or expired checkout releases the relevant reservations.  
7. Repeated page refreshes must not indefinitely extend the reservation.  
8. Late payment confirmations following reservation expiry must be handled through controlled payment and inventory reconciliation.

### **10.7.5 Checkout Inactivity**

1. The approved checkout inactivity period is 30 minutes.  
2. The platform must identify inactive checkout sessions.  
3. Expired or abandoned sessions must be handled according to Module 14\.  
4. Inventory reservations must follow the separately approved 15-minute reservation rule.  
5. The 30-minute checkout inactivity period must not be interpreted as permission to extend an expired inventory reservation.

### **10.7.6 Checkout Session**

A checkout session is not an order.

The platform must distinguish:

* Shopping Cart.  
* Checkout Session.  
* Payment Initiation.  
* Confirmed Payment.  
* Order Creation.  
* Seller-specific fulfilment groups or suborders.

A confirmed order must not be created merely because a Buyer opened checkout or reached a payment page.

### **10.7.7 Checkout Session Continuity**

Where a Buyer leaves checkout temporarily:

* The platform should preserve the checkout context within the approved validity period.  
* The Buyer should be able to return to the checkout where it remains valid.  
* The platform must revalidate relevant purchase conditions before payment initiation.  
* The platform must not restore expired inventory reservations automatically.  
* Referral attribution protection must follow Module 13\.

### **10.7.8 Payment Processing**

Payment processing requirements are defined in Module 14\.

This module requires the Buyer interface to:

* Present available approved payment methods.  
* Clearly communicate the payment amount.  
* Direct the Buyer through the approved payment process.  
* Display payment-pending status where applicable.  
* Communicate confirmed success or failure.  
* Avoid treating a browser redirect alone as proof of successful payment.

Payment confirmation must be verified server-side.

---

## **10.8 Price and Order Summary**

### **10.8.1 Purpose**

The Price and Order Summary presents the financial and product information the Buyer must review before initiating payment.

### **10.8.2 Summary Information**

The summary must display, where applicable:

* Product name.  
* Product image.  
* Seller.  
* Quantity.  
* Unit price.  
* Item subtotal.  
* Applicable discounts.  
* Delivery charge.  
* Separately charged taxes, where applicable.  
* Other disclosed mandatory charges.  
* Total amount payable.

### **10.8.3 Multi-Item Summary**

Where the cart contains multiple products, the platform must display:

* Individual item summaries.  
* Seller-specific item groupings.  
* Item subtotals.  
* Seller-specific delivery charges where applicable.  
* Consolidated merchandise subtotal.  
* Total discounts.  
* Separately charged taxes, where applicable.  
* Total payable amount.

### **10.8.4 Multi-Seller Summary**

For multi-Seller checkout:

1. The Buyer must receive one consolidated payment summary.  
2. Products must remain grouped by their respective Sellers.  
3. Seller-specific delivery and fulfilment charges must be identifiable.  
4. The Buyer must be able to understand the total amount payable before payment initiation.  
5. The platform must retain the underlying Seller-specific fulfilment and financial breakdowns.

### **10.8.5 Price Changes**

If the price changes before the approved price-lock point:

* The platform must update the summary.  
* The Buyer must be informed of the change.  
* The Buyer must be required to review the revised amount before proceeding.

The approved price-lock point is after the Buyer confirms the checkout summary and payment initiation succeeds.

### **10.8.6 Price Lock**

1. The platform must lock the applicable purchase price after the Buyer confirms the checkout summary and payment initiation succeeds.  
2. The locked price must be retained in the relevant checkout and order records.  
3. Subsequent changes to the Seller's listing price must not alter the locked price for that purchase.  
4. Any adjustment after price lock must follow an authorised cancellation, refund or correction process.  
5. The price-lock event must be auditable.

### **10.8.7 Financial Calculation Authority**

The Buyer-facing summary must use authoritative calculation services.

The platform must not independently calculate or alter:

* Seller proceeds.  
* Nairascout transaction commission.  
* Scout commission allocations.  
* Refund amounts.  
* Financial settlement amounts.

Those calculations remain governed by Modules 17, 18 and 19\.

### **10.8.8 Eligible Merchandise Revenue**

The platform must distinguish the merchandise amount from delivery charges and separately charged taxes.

The approved eligible merchandise revenue definition must be applied:

Eligible merchandise revenue equals merchandise amount paid less applicable discounts and refunds, excluding delivery, separately charged taxes, refunded merchandise and cancelled quantities.

This definition governs the relevant financial calculations and must not be confused with the Buyer's total amount payable.

---

## **10.9 Delivery Information**

### **10.9.1 Purpose**

This section defines how Buyers provide and review delivery information during purchasing.

### **10.9.2 Delivery Options**

The Buyer must be presented with delivery options supported by the Seller's approved listing information.

These may include:

* Seller-arranged delivery.  
* Approved third-party delivery arrangements.  
* Buyer pickup, where the Seller offers it.  
* Other approved fulfilment methods.

The platform must not present a delivery method as available when the Seller or destination is ineligible for it.

### **10.9.3 Delivery Coverage**

1. Delivery coverage must be based on the Seller's configured coverage information.  
2. The platform must validate the Buyer's destination against the Seller's delivery coverage.  
3. A Buyer must be informed when the requested destination is outside the Seller's supported delivery area.  
4. The platform must not silently accept an unsupported delivery address.

### **10.9.4 Delivery Address**

The Buyer must provide or select the delivery address required for fulfilment.

The platform must:

* Validate mandatory address fields.  
* Permit the Buyer to correct address information before order confirmation.  
* Preserve the confirmed delivery address with the relevant order.  
* Protect address information from unauthorised disclosure.

### **10.9.5 Delivery Charges**

1. Delivery charges must be disclosed before payment initiation.  
2. The calculation method must follow the Seller's approved delivery configuration.  
3. Where multiple Sellers are involved, delivery charges must be calculated and presented for the applicable Seller-specific fulfilment groups.  
4. The platform must not treat delivery charges as merchandise revenue for the approved Seller and Scout commission calculations.

### **10.9.6 Estimated Delivery**

Where the Seller provides estimated delivery information, the platform must display it to the Buyer before purchase.

The estimate must be presented as an estimate, not an unconditional delivery guarantee, unless the applicable service terms expressly provide otherwise.

### **10.9.7 Pickup**

Where pickup is available:

* The platform must display the applicable pickup option.  
* The general pickup area or approved pickup information may be displayed.  
* Exact private residential addresses must not be publicly exposed.  
* Additional pickup instructions may be provided through authorised order-related communication.

### **10.9.8 Multi-Seller Delivery**

A multi-Seller order may result in separate fulfilment arrangements.

The platform must:

1. Preserve the delivery method associated with each relevant fulfilment group.  
2. Present Seller-specific delivery expectations.  
3. Communicate separate fulfilment progress where applicable.  
4. Avoid suggesting that all items will necessarily arrive together.  
5. Preserve the Buyer's consolidated order view.

### **10.9.9 Delivery Information Changes**

Changes to delivery information after order confirmation must follow the applicable order-management rules.

The Buyer must not be able to unilaterally change confirmed delivery details in a way that bypasses Seller fulfilment controls or compromises delivery evidence.

---

## **10.10 Buyer Notifications**

### **10.10.1 Purpose**

This section defines the Buyer-facing notification requirements associated with purchasing and order management.

Notification generation, delivery channels, preferences and notification records remain governed by Module 20\.

### **10.10.2 Notification Events**

The Buyer may receive notifications for:

**A. Account and Security**

* Relevant account-security events.  
* Important authentication or account restrictions.

**B. Checkout and Payment**

* Payment initiation.  
* Payment pending.  
* Payment confirmation.  
* Payment failure.  
* Checkout expiry where applicable.

**C. Orders**

* Order confirmation.  
* Seller acknowledgement or relevant order updates.  
* Order preparation.  
* Dispatch.  
* Delivery updates.  
* Order completion.

**D. Returns and Refunds**

* Return request received.  
* Return request decision.  
* Refund approval.  
* Refund processing.  
* Refund completion or failure.

**E. Complaints and Disputes**

* Complaint acknowledgement.  
* Dispute updates.  
* Requests for additional information.  
* Resolution decisions.

### **10.10.3 Notification Channels**

Buyer notifications must follow the approved channel requirements in Module 20\.

These include:

* In-app notifications.  
* Email notifications.  
* Push notifications where supported.  
* SMS for selected high-priority events where approved.

### **10.10.4 Notification Presentation**

1. Notifications must clearly identify the relevant order or purchase where permitted.  
2. Notifications should provide a link to the relevant order or transaction page.  
3. Financial notifications must accurately distinguish pending, successful and failed events.  
4. Repeated non-critical notifications may be grouped according to Module 20\.  
5. Distinct financial events must retain separate underlying records.  
6. Essential financial, security and time-sensitive notifications must not be suppressed by ordinary notification preferences.

### **10.10.5 Privacy**

Notification previews must not expose unnecessary personal, payment or delivery information.

---

## **10.11 Purchase History**

### **10.11.1 Purpose**

Purchase History provides Buyers with a record of their historical and current purchases.

### **10.11.2 Purchase History Contents**

Each purchase-history entry should display:

* Order reference.  
* Purchase date.  
* Product information.  
* Seller information.  
* Quantity.  
* Purchase amount.  
* Payment status.  
* Order status.  
* Fulfilment status.  
* Relevant delivery information.  
* Return or dispute status, where applicable.

### **10.11.3 Multi-Seller Purchase History**

Where one checkout creates multiple Seller-specific fulfilment groups:

1. The Buyer must see the consolidated purchase.  
2. The Buyer must also be able to inspect the relevant Seller-specific fulfilment groups.  
3. Each group must display its own fulfilment and delivery progress.  
4. A problem with one fulfilment group must not incorrectly change the status of unrelated completed groups.  
5. The underlying order and financial records must remain separately identifiable.

### **10.11.4 Purchase-Origin Information**

Where appropriate, the Buyer-facing history may distinguish:

* Direct marketplace purchase.  
* Purchase through product referral.

The platform must not disclose private referral ancestry or other Scouts' individual financial information.

### **10.11.5 Purchase Details**

Selecting a purchase-history entry must open an order-detail view showing the information the Buyer is authorised to access.

The view should include:

* Products purchased.  
* Relevant prices and charges.  
* Payment information and reference.  
* Delivery details.  
* Seller-specific fulfilment information.  
* Applicable return and warranty information.  
* Relevant order events.  
* Available support actions.

### **10.11.6 Historical Accuracy**

1. Historical purchase information must reflect the terms and product information applicable to the confirmed purchase.  
2. Later listing edits must not silently alter the historical order record.  
3. The return and warranty policy presented at purchase must remain associated with the relevant order.  
4. Historical order information must not be deleted merely because a product listing expires, is withdrawn or is suspended.  
5. Historical information must remain consistent with Modules 14, 15, 16, 17, 18 and 19\.

### **10.11.7 Purchase History Pagination and Filtering**

The interface should support:

* Chronological ordering, newest first.  
* Pagination or progressive loading.  
* Filtering by order status.  
* Filtering by date range.  
* Search by order reference or product name where supported.

The exact pagination and search implementation remains subject to technical design.

---

## **10.12 Buyer Order Dashboard**

### **10.12.1 Purpose**

The Buyer Order Dashboard provides an operational view of the Buyer's current orders, purchase activity and available order-related actions.

### **10.12.2 Dashboard Overview**

The dashboard should provide summaries of:

* Active orders.  
* Orders awaiting Seller action.  
* Orders being prepared.  
* Dispatched orders.  
* Delivered orders awaiting Buyer confirmation.  
* Completed orders.  
* Orders with open return requests.  
* Orders with open complaints or disputes.

### **10.12.3 Order Categories**

The dashboard must distinguish the relevant order lifecycle states established by Modules 14 and 15\.

The Buyer-facing labels must be understandable and must not expose internal implementation statuses unnecessarily.

### **10.12.4 Order Detail Access**

From the dashboard, the Buyer must be able to:

* Open an order.  
* View product details.  
* View Seller-specific fulfilment groups.  
* View payment information.  
* View delivery information.  
* Track fulfilment progress.  
* Access applicable return procedures.  
* Access complaints and dispute workflows.  
* Contact the appropriate support channel.

### **10.12.5 Buyer Confirmation**

Where the approved order process requires Buyer confirmation after delivery:

1. The dashboard must identify orders awaiting confirmation.  
2. The Buyer must be able to confirm receipt through the approved workflow.  
3. The platform must communicate the applicable confirmation period.  
4. The approved confirmation period is 72 hours after the Seller marks the order delivered with the required evidence.  
5. Where the Buyer does not act within the approved period, automatic confirmation may occur subject to the approved risk checks.  
6. Automatic confirmation must not waive applicable statutory consumer rights.

### **10.12.6 Return and Dispute Visibility**

The dashboard must clearly identify orders with:

* Pending return requests.  
* Approved returns.  
* Rejected return requests.  
* Pending refunds.  
* Open complaints.  
* Open disputes.  
* Resolved disputes.

The Buyer must be able to access the relevant details and permitted next actions.

### **10.12.7 Dashboard Data Authority**

The Buyer Order Dashboard is a presentation layer.

It must derive order, payment, refund, delivery and dispute information from their authoritative modules.

It must not independently:

* Create orders.  
* Modify payments.  
* Calculate financial allocations.  
* Approve refunds.  
* Change Seller fulfilment statuses.  
* Alter referral attribution.

### **10.12.8 Responsive Layout**

The dashboard must support mobile and desktop use.

Mobile presentation should prioritise:

* Active orders.  
* Orders requiring Buyer action.  
* Delivery updates.  
* Return and dispute actions.

Desktop may use a more detailed multi-section layout.

---

## **10.13 Buyer Support Access**

### **10.13.1 Purpose**

This section defines how Buyers access support relating to purchases, orders, payments, delivery, returns, refunds and disputes.

### **10.13.2 Support Entry Points**

Buyers should be able to access support through:

* Order Detail Page.  
* Buyer Order Dashboard.  
* Purchase History.  
* Relevant notification links.  
* General platform support access.

### **10.13.3 Order-Related Support**

Where a Buyer selects support from an order, the platform should automatically associate the request with the relevant:

* Buyer account.  
* Order.  
* Order item or Seller-specific fulfilment group, where applicable.  
* Seller.  
* Payment reference, where relevant.  
* Existing complaint or dispute record, where applicable.

The Buyer should not need to manually re-enter information already available to the platform.

### **10.13.4 Support Categories**

Support should accommodate:

* Payment problems.  
* Order confirmation problems.  
* Seller non-fulfilment.  
* Delivery problems.  
* Missing or incomplete products.  
* Damaged or defective products.  
* Incorrect products.  
* Product misrepresentation.  
* Return requests.  
* Refund problems.  
* Seller communication problems.  
* Other purchase-related complaints.

### **10.13.5 Buyer-Seller Communication**

1. The platform may provide structured Buyer-Seller communication associated with a specific order.  
2. Communication must remain related to the relevant purchase or fulfilment activity.  
3. Unrestricted private messaging is not an initial requirement.  
4. Communication records must be retained according to applicable operational, dispute and legal requirements.  
5. Communication access must respect account restrictions and privacy permissions.

### **10.13.6 Return and Refund Support**

The Buyer must be able to initiate applicable return or refund workflows through the approved Module 16 processes.

The platform must distinguish:

* Change-of-mind returns.  
* Defective or damaged products.  
* Incorrect products.  
* Materially misdescribed products.  
* Other applicable statutory or platform-approved return grounds.

The Buyer-facing interface must not imply that statutory consumer rights are removed merely because a voluntary return period has expired.

### **10.13.7 Complaints and Disputes**

1. Buyers must be able to submit complaints and disputes through the approved workflows.  
2. The platform must acknowledge complaint and dispute submissions.  
3. The Buyer must be able to view the status of their submissions.  
4. Requests for additional information must be communicated clearly.  
5. Relevant resolution decisions must be accessible to the Buyer.  
6. Appeal rights and applicable deadlines must be communicated where relevant.

### **10.13.8 Support Permissions**

1. Buyers must only access their own support cases and associated authorised records.  
2. Sellers must only access support cases relevant to their own orders and responsibilities.  
3. Support personnel must receive access according to their assigned permissions.  
4. Financial or identity information must not be exposed unnecessarily during support handling.  
5. Sensitive support actions must be audited.

### **10.13.9 Support Service Levels**

Support service levels and escalation procedures remain governed by Module 22\.

The Buyer interface should communicate applicable acknowledgement, response and resolution expectations without promising outcomes outside approved service commitments.

---

## **10.14 Items Requiring Technical Design or Further Policy Confirmation**

The following details remain subject to technical design or controlled policy confirmation.

They must not be treated as newly approved business rules.

1. Exact Shopping Cart persistence duration and behaviour following account logout, session expiry or account closure.  
2. Whether cart items are automatically merged across multiple authenticated devices and how conflicting updates are resolved.  
3. Exact rules for duplicate products from the same Seller in a cart.  
4. Whether Buyers may purchase multiple units of the same product in one order, subject to inventory and Seller restrictions.  
5. Whether mixed-origin cart items can always proceed through one checkout or whether specific attribution or fulfilment conditions require separate checkout sessions.  
6. Exact handling of partial checkout eligibility where some cart items become unavailable while others remain eligible.  
7. Whether a Buyer may remove an unavailable item and continue checkout without restarting the entire shopping journey.  
8. Exact checkout-session persistence and recovery behaviour across devices.  
9. Exact user-facing presentation of the 15-minute inventory reservation and 30-minute checkout inactivity periods.  
10. Exact rules for handling late payment confirmation after inventory reservation expiry.  
11. Exact delivery-address validation requirements and any supported address-verification services.  
12. Whether saved delivery addresses are included in MVP and the maximum number of addresses permitted.  
13. Exact rules for changing delivery addresses after order confirmation.  
14. Exact calculation and presentation of delivery charges where multiple Sellers or fulfilment groups are involved.  
15. Exact handling of payment failure, duplicate payment and payment-pending scenarios in the Buyer interface.  
16. Exact order-summary presentation where discounts, partial refunds or other adjustments apply.  
17. Exact Buyer-facing order-status labels and status-transition presentation.  
18. Exact dashboard widgets, reporting periods, pagination and filtering behaviour.  
19. Exact purchase-history retention and display behaviour for closed accounts, subject to applicable legal requirements.  
20. Exact support-request form fields, attachment limits and communication presentation.  
21. Exact handling of Buyer access to order records following account suspension or closure.  
22. Exact notification grouping and Buyer notification preferences, consistent with Module 20\.

Any decision that materially changes an approved Blueprint or PRD business rule must follow the change-management process in Module 1\.

# **Decisions for Module 10.14**

We will now resolve the 22 items using a combination of firm MVP rules, simple technical behaviour and safeguards that preserve the approved Blueprint. The guiding principle should be:

**Make purchasing convenient without compromising inventory accuracy, referral attribution, payment integrity, Seller fulfilment or the preservation of financial records.**

I have kept the decisions below consistent with the existing decisions in the Blueprint and Modules 1–9.

## **10.14.1 Shopping Cart Persistence**

**Decision:**

1. Store the authenticated Buyer's cart on the server, associated with their Nairascout account.  
2. Preserve cart items for **30 calendar days after the Buyer's last cart activity**.  
3. Logging out must not delete the cart.  
4. Session expiry must not delete the cart.  
5. When the Buyer logs in again, restore their unexpired cart.  
6. Expired, withdrawn, suspended or discontinued listings should remain identifiable in the cart but be marked unavailable and excluded from checkout.  
7. Account closure should trigger cart deletion after the closure process has been authorised, subject to any necessary fraud or audit preservation.  
8. Cart contents must never be treated as inventory reservations.

**Why:** Buyers should not lose their shopping selections simply because they log out or change devices. However, retaining abandoned carts indefinitely creates unnecessary data and operational overhead.

**Classification:** MVP.

## **10.14.2 Cart Synchronisation Across Devices**

**Decision:**

Use a single server-side cart as the authoritative cart for each authenticated Buyer.

1. When a Buyer accesses Nairascout from another authenticated device, retrieve the existing cart.  
2. Synchronise cart changes automatically.  
3. Use server-side timestamps and version numbers to manage concurrent changes.  
4. Where two devices update the same cart item, apply the most recent valid update.  
5. If the updates conflict materially, such as one device removing an item while another changes its quantity, resolve the conflict using the latest confirmed server-side operation and refresh the affected device.  
6. Display a brief notification when an item changes or disappears because of activity on another device.

**Why:** A central cart is simpler and more reliable than maintaining separate device-specific carts and attempting to reconcile them at checkout.

**Classification:** MVP.

## **10.14.3 Duplicate Products from the Same Seller**

**Decision:**

The same product listing should appear only once in a cart.

If a Buyer selects the same product again:

* Increase the quantity of the existing cart line.  
* Do not create a second independent cart line.  
* Preserve the original purchase-origin information.  
* If the new selection comes through a different referral, do not overwrite the original attribution.

If the same Seller has two genuinely different product listings, they may appear as separate cart lines.

**Why:** This prevents duplicate cart entries while protecting the event-based attribution rules in Module 13\.

**Classification:** MVP.

## **10.14.4 Multiple Units of the Same Product**

**Decision:**

Allow Buyers to purchase multiple units of a product, subject to:

1. Available inventory.  
2. Seller-defined maximum purchase quantity, where applicable.  
3. Any applicable legal or product-specific restrictions.  
4. The quantity being supported by the inventory reservation and checkout processes.

The default maximum should be the available purchasable quantity if the Seller has not specified a lower limit.

The cart and checkout should prevent Buyers from selecting quantities above the permitted maximum.

**Why:** Restricting every Buyer to one unit would unnecessarily limit ordinary commerce. Quantity restrictions should be configurable where there is a legitimate commercial or regulatory reason.

**Classification:** MVP.

## **10.14.5 Mixed-Origin Cart Items and Checkout**

**Decision:**

Allow direct-purchase and referral-generated cart items to proceed through one consolidated checkout, provided all items independently pass checkout validation.

The system must:

* Preserve the purchase origin of every cart item.  
* Preserve the specific referral event associated with each referral-generated item.  
* Avoid transferring referral attribution from one item to another.  
* Calculate commission eligibility independently for each eligible order item.  
* Create Seller-specific fulfilment groups where multiple Sellers are involved.  
* Maintain one consolidated Buyer-facing payment journey.

A mixed-origin cart must not be split merely because some items are direct purchases and others are referral-generated purchases.

Separate checkout sessions should only be required where a genuine payment, legal, technical or fulfilment constraint makes consolidation impossible.

**Why:** This preserves the convenient multi-Seller checkout model without compromising referral attribution.

**Classification:** MVP.

## **10.14.6 Partial Checkout Eligibility**

**Decision:**

Allow partial checkout when some cart items become unavailable but others remain eligible.

For example:

* Product A remains available.  
* Product B has become out of stock.  
* Product C's listing has expired.

The system should:

1. Identify the affected products.  
2. Explain why each cannot be purchased.  
3. Exclude unavailable products from the checkout calculation.  
4. Allow the Buyer to proceed with the remaining eligible products.  
5. Require the Buyer to review the revised order summary before payment.

Never silently remove products or change the total payable amount without informing the Buyer.

**Why:** One unavailable product should not unnecessarily prevent the Buyer from purchasing other eligible products.

**Classification:** MVP.

## **10.14.7 Removing Unavailable Products During Checkout**

**Decision:**

Allow the Buyer to remove unavailable products and continue checkout without restarting the entire shopping journey.

The checkout interface should provide:

* A clear unavailable-product notice.  
* A remove action.  
* An updated order summary.  
* Updated delivery charges where applicable.  
* Updated inventory reservations for the remaining eligible items.

If the Buyer removes an item, its referral attribution must not be transferred to another item.

**Why:** This reduces unnecessary checkout abandonment.

**Classification:** MVP.

## **10.14.8 Checkout-Session Persistence and Recovery**

**Decision:**

1. Store checkout sessions server-side and associate them with the authenticated Buyer.  
2. Allow the Buyer to resume an existing valid checkout session from another authenticated device.  
3. Set checkout inactivity expiry at **30 minutes**, consistent with the approved Blueprint.  
4. Do not extend the inventory reservation merely because the Buyer opens the checkout on another device.  
5. On resumption, revalidate the checkout session, item eligibility, pricing, inventory reservation and payment state.  
6. If the session has expired, return the Buyer to the cart with the affected items and their availability clearly displayed.  
7. Do not create an order simply because a checkout session was created or resumed.

**Why:** Checkout recovery should improve convenience without creating indefinite inventory reservations.

**Classification:** MVP.

## **10.14.9 Presentation of Reservation and Checkout Inactivity Periods**

**Decision:**

Display the two time limits separately because they serve different purposes.

**Inventory reservation: 15 minutes**

* Display a visible countdown once the reservation begins.  
* Explain that the reservation temporarily holds the selected inventory.  
* Notify the Buyer when the reservation is approaching expiry.  
* Clearly state when the reservation expires.

**Checkout inactivity: 30 minutes**

* Display a separate inactivity warning where appropriate.  
* Warn the Buyer before session expiry.  
* Explain that checkout expiry does not necessarily mean a payment has failed or succeeded.  
* Do not imply that the 30-minute period extends the 15-minute inventory reservation.

The interface must never suggest that inventory is guaranteed beyond the actual reservation expiry.

**Why:** Buyers should understand precisely how long their selected inventory is being held.

**Classification:** MVP.

## **10.14.10 Late Payment Confirmation After Reservation Expiry**

This is one of the most important decisions in Module 10\.

**Decision:**

A successful payment confirmation received after inventory reservation expiry must enter a controlled reconciliation process.

The system should:

1. Verify the payment directly with the payment provider.  
2. Check whether the inventory is still available.  
3. If sufficient inventory remains available, attempt a new controlled reservation and proceed through the normal order-creation process.  
4. If the inventory is no longer available, do not silently oversell or create an ordinary confirmed order.  
5. Record the payment as received but unresolved.  
6. Initiate the applicable refund process if fulfilment cannot be completed.  
7. Notify the Buyer about the payment outcome and next steps.  
8. Preserve the payment, reservation, reconciliation and refund records.

The system must not assume that a payment failed simply because the Buyer did not receive a successful browser redirect.

**Why:** Payment confirmation and inventory reservation are separate events. Their timing cannot always be guaranteed to align.

**Classification:** MVP.

**Important:** This recommendation should be implemented with Module 14's payment-processing rules and Module 19's financial reconciliation controls.

---

## **10.14.11 Delivery-Address Validation**

**Decision:**

For the MVP, use structured address validation rather than depending on a paid external address-verification service.

Require the following fields where applicable:

| Field | Decision |
| ----- | ----- |
| Recipient's name | Required |
| Recipient's phone number | Required |
| State | Required |
| LGA | Required |
| Town/locality | Required |
| Street address | Required |
| Building/house description | Required where applicable |
| Delivery instructions | Optional |
| Postal code | Optional |

Additional rules:

* Validate Nigerian phone-number formats.  
* Ensure the selected LGA belongs to the selected state using a centrally managed location dataset.  
* Allow reasonable variations in locality and street descriptions.  
* Require additional directions where an address is insufficient for practical delivery.  
* Do not expose private delivery addresses publicly.  
* Do not require GPS coordinates for ordinary purchases.

External address-verification or geocoding services can be considered later if operational evidence demonstrates a need.

**Why:** Nigerian addresses do not always follow a uniform street-number and postal-code format. The system should accommodate real delivery conditions.

**Classification:** MVP.

## **10.14.12 Saved Delivery Addresses**

**Decision:**

Include saved delivery addresses in the MVP.

Allow each Buyer to save a maximum of **five delivery addresses**.

Provide:

* Add address.  
* Edit address.  
* Delete address.  
* Set default address.  
* Select an existing address during checkout.  
* Enter a new address during checkout.

Important safeguards:

1. Changes to a saved address must not alter the delivery address already attached to a confirmed order.  
2. Deleting an address must not delete historical order-delivery information.  
3. Saved addresses must remain private and accessible only to authorised parties.  
4. Do not expose saved addresses to Sellers unless required for the relevant fulfilment.

**Why:** Requiring Buyers to re-enter their delivery details for every purchase creates unnecessary friction.

**Classification:** MVP.

## **10.14.13 Changing Delivery Addresses After Order Confirmation**

**Decision:**

A Buyer should not be allowed to directly overwrite the delivery address of a confirmed order.

Instead:

1. The Buyer submits an address-change request through the order interface.  
2. The system checks whether the Seller has dispatched the order.  
3. If the order has not been dispatched, the request is sent to the Seller for approval.  
4. If approved, update the fulfilment destination through a controlled order-management action.  
5. Preserve the original address and the complete change history.  
6. Recalculate delivery charges if necessary and obtain Buyer confirmation for any additional amount.  
7. If the order has already been dispatched, the Buyer must contact the Seller or support through the appropriate fulfilment process.

A Seller must not silently change the Buyer's confirmed delivery destination.

**Why:** Address changes can affect delivery cost, delivery responsibility and evidence of fulfilment.

**Classification:** MVP.

## **10.14.14 Delivery Charges in Multi-Seller Checkout**

**Decision:**

Calculate delivery charges separately for each Seller-specific fulfilment group.

The Buyer should see:

* Seller name.  
* Products covered by that delivery group.  
* Delivery method.  
* Delivery charge.  
* Estimated delivery period.  
* Any applicable delivery conditions.

The consolidated checkout summary should show the sum of all Seller-specific delivery charges.

For example:

| Item | Amount |
| ----- | ----- |
| Seller A delivery | ₦2,000 |
| Seller B delivery | ₦3,000 |
| Seller C delivery | ₦1,500 |
| **Total delivery charges** | **₦6,500** |

The system should not assume that multiple Sellers can combine their deliveries simply because their products are purchased in one checkout.

Delivery charges must be disclosed before payment and must not be silently increased after the Buyer confirms the order summary.

**Why:** Each Seller may use a different delivery provider, fulfilment location or delivery pricing arrangement.

**Classification:** MVP.

## **10.14.15 Payment Failure, Duplicate Payment and Payment-Pending Scenarios**

**Decision:**

Use clear Buyer-facing payment states.

| Payment state | Buyer-facing presentation | Expected action |
| ----- | ----- | ----- |
| `PENDING` | Payment confirmation pending | Wait for verification; do not pay again immediately |
| `SUCCESSFUL` | Payment successful | Display order confirmation |
| `FAILED` | Payment unsuccessful | Allow another payment attempt where appropriate |
| `EXPIRED` | Payment session expired | Allow checkout to be restarted |
| `DUPLICATE_REVIEW` | Payment requires review | Notify Buyer and initiate reconciliation |

Additional rules:

1. Payment success must be verified server-side.  
2. Browser redirects must not independently establish payment success.  
3. Repeated payment callbacks must be idempotently processed.  
4. A Buyer must not be charged twice for the same order because of repeated payment initiation or callback processing.  
5. If two payments are genuinely received for one intended purchase, identify the duplicate and initiate reconciliation and the appropriate refund.  
6. Where payment remains pending, do not tell the Buyer that the order is confirmed.  
7. Provide a clear reference number for payment-related support.

**Why:** Payment uncertainty is a major source of Buyer anxiety and customer-support disputes.

**Classification:** MVP.

## **10.14.16 Order-Summary Presentation for Discounts and Adjustments**

**Decision:**

Present the order summary using separate, clearly labelled financial components.

| Component | Presentation |
| ----- | ----- |
| Merchandise subtotal | Total product value before discounts |
| Discounts | Total applicable discounts |
| Merchandise amount payable | Merchandise subtotal less discounts |
| Delivery charges | Sum of applicable Seller delivery charges |
| Separately charged taxes | Where applicable |
| Other mandatory charges | Only where disclosed and lawful |
| **Total payable** | **Final amount due** |

For subsequent refunds or adjustments:

* Preserve the original confirmed order summary.  
* Display refunds as separate financial events.  
* Show partial refunds against the relevant product or order item.  
* Show the remaining net amount paid.  
* Do not rewrite the original order amount as though the Buyer originally paid a different amount.  
* Distinguish payment refunds from wallet credits or other adjustments.

**Why:** The Buyer must be able to understand both what was originally purchased and what subsequently happened financially.

**Classification:** MVP.

## **10.14.17 Buyer-Facing Order Status Labels**

**Decision:**

Use simple, understandable labels in the interface while retaining the authoritative backend status codes from the order-management module.

Suggested presentation:

| Buyer-facing label | Meaning |
| ----- | ----- |
| Payment Pending | Payment has not yet been confirmed |
| Order Confirmed | Payment confirmed and order created |
| Awaiting Seller Action | Seller has not yet begun fulfilment |
| Preparing Order | Seller is preparing the product |
| Dispatched | Product handed over for delivery |
| Delivered | Seller has recorded delivery with required evidence |
| Awaiting Your Confirmation | Buyer confirmation period is active |
| Completed | Order completed |
| Cancelled | Order cancelled |
| Return Requested | Buyer has submitted a return request |
| Return in Progress | Return is being processed |
| Refund Processing | Refund has been approved and is being processed |
| Refunded | Applicable refund completed |
| Under Review | A complaint, dispute or exceptional issue is being reviewed |

Additional rules:

* Do not expose internal administrative status codes unnecessarily.  
* Display the date and time of important status changes.  
* Explain the next action required from the Buyer.  
* Where a status affects a deadline, display the deadline.  
* Do not label a payment as successful until server-side verification succeeds.

**Why:** The Buyer should understand the practical state of the order without needing to understand Nairascout's internal workflow.

**Classification:** MVP.

## **10.14.18 Buyer Order Dashboard**

**Decision:**

Use an action-oriented dashboard rather than a complex analytics dashboard.

Suggested sections:

1. **Active Orders** — orders still being fulfilled.  
2. **Awaiting Your Action** — delivery confirmations, additional information and other required Buyer actions.  
3. **Returns and Disputes** — open return requests, complaints and disputes.  
4. **Recent Purchases** — recently completed and cancelled purchases.  
5. **Payment Issues** — unresolved or pending payment matters, where applicable.

Default presentation:

* Active orders appear first.  
* Urgent Buyer actions are prominently displayed.  
* Completed orders appear in a separate history view.  
* Each order links to its full detail page.  
* A consolidated order may contain multiple Seller-specific fulfilment groups.

**Reporting periods:** Do not apply analytics reporting periods to active operational orders. For purchase history, use a default period of the **last 30 days**, with filters for:

* Today.  
* Last seven days.  
* Last 30 days.  
* This month.  
* Previous month.  
* Custom date range.

**Pagination:** Use cursor-based pagination, displaying 20 orders per page or loading batch.

**Filters:**

* Order status.  
* Purchase date.  
* Seller.  
* Product name.  
* Order reference.  
* Return/dispute status.

**Why:** Buyers primarily need to know what they purchased, what is happening and whether they need to act.

**Classification:** MVP.

## **10.14.19 Purchase-History Retention After Account Closure**

**Decision:**

Preserve purchase-history and associated financial records for as long as required to fulfil legal, financial, dispute-resolution, fraud-prevention and audit obligations.

Specifically preserve, where applicable:

* Order references.  
* Order items and quantities.  
* Confirmed prices and discounts.  
* Payment records.  
* Refund records.  
* Delivery and fulfilment evidence.  
* Return and dispute records.  
* Seller-specific fulfilment information.  
* Referral attribution relevant to the purchase.  
* Related financial ledger entries.

However:

1. Do not retain personal data indefinitely merely because the account was closed.  
2. Delete or anonymise personal information that is no longer necessary, subject to legal retention requirements.  
3. Preserve the minimum information necessary to maintain the integrity of financial and transactional records.  
4. Do not automatically delete an order simply because the Buyer closes their account.  
5. Apply the retention schedule established under Module 26 and relevant Nigerian legal requirements.

**Why:** Account closure and transaction-record deletion are not the same thing.

**Classification:** MVP.

## **10.14.20 Buyer Support-Request Form and Communication**

**Decision:**

Provide structured support requests from the relevant order or purchase-history page.

Suggested fields:

| Field | Requirement |
| ----- | ----- |
| Issue category | Required |
| Related order | Automatically populated where applicable |
| Related product/order item | Required where relevant |
| Issue description | Required |
| Preferred contact channel | Optional |
| Supporting evidence | Optional |
| Contact details | Retrieved from account, editable where permitted |

Suggested issue categories:

* Payment issue.  
* Order confirmation.  
* Seller non-fulfilment.  
* Delivery delay.  
* Missing or incomplete product.  
* Damaged or defective product.  
* Incorrect product.  
* Product misrepresentation.  
* Return request.  
* Refund issue.  
* Seller communication.  
* Other.

**Attachment limits:**

* Maximum five attachments per request.  
* Maximum 10 MB per attachment.  
* Accepted formats: JPEG, PNG, WebP and PDF.  
* Validate actual file type, not merely filename extension.  
* Scan attachments for malicious content.  
* Do not permit executable files.

Communication rules:

* Every request receives a reference number.  
* Buyers can view request status.  
* Relevant support messages are displayed chronologically.  
* Buyers receive notifications when a response or decision is available.  
* Structured Buyer-Seller order communication remains distinct from unrestricted private messaging.

**Why:** Structured support improves case classification, resolution and auditability.

**Classification:** MVP.

## **10.14.21 Buyer Access Following Suspension or Closure**

**Decision:**

Distinguish account suspension from account closure.

**Suspended accounts:**

Where the account is suspended:

* Block purchasing and other restricted activities.  
* Permit access to relevant existing order information where doing so does not undermine an investigation or safety measure.  
* Preserve access to relevant return, refund, dispute and support processes.  
* Permit the Buyer to respond to outstanding requests and provide evidence where appropriate.  
* Do not automatically cancel existing orders or erase financial history.

Any restriction on access to particular records must be justified, proportionate and audited.

**Closed accounts:**

Following full account closure:

* Normal authenticated Buyer access ends.  
* The platform retains records required for legal, financial and operational purposes.  
* The former Buyer may contact support through an appropriate identity-verification process to request access to information they are legally entitled to receive.  
* Account closure does not automatically reopen the account.  
* Where reactivation is permitted, it follows the appropriate account-recovery or reactivation process.

**Why:** Buyers must not lose their ability to address outstanding transactions merely because their accounts are restricted.

**Classification:** MVP.

## **10.14.22 Buyer Notification Grouping and Preferences**

**Decision:**

Group Buyer notifications into these categories:

1. **Account and Security**  
2. **Payments**  
3. **Orders and Delivery**  
4. **Returns and Refunds**  
5. **Complaints and Disputes**  
6. **Referrals and Scout Activity**  
7. **Promotions and Platform Updates**

Notification behaviour:

* In-app and email are mandatory initial channels.  
* Push notifications may be supported where available.  
* SMS is reserved for selected high-priority communications.  
* Buyers may configure preferences for optional promotional notifications.  
* Buyers should be able to control nonessential notification channels where supported.  
* Essential security, payment, order, refund and dispute notifications must not be disabled entirely.  
* Repeated noncritical notifications may be grouped.  
* Distinct financial events must remain individually accessible.  
* Notifications should link to the relevant order, payment, return or support case.  
* Sensitive information should not be unnecessarily exposed in notification previews.

**Why:** Buyers need control over routine communication, but the platform must still communicate essential transactional information.

**Classification:** MVP.

---

# **Consolidated decision register**

For ease of review, here is the complete recommended position.

| No. | Item | Decision | Scope |
| ----- | ----- | ----- | ----- |
| 1 | Cart persistence | 30 days after last activity; logout does not delete | MVP |
| 2 | Multi-device cart | One server-side cart; synchronise automatically | MVP |
| 3 | Duplicate products | One line per listing; increase quantity | MVP |
| 4 | Multiple units | Allowed, subject to inventory and restrictions | MVP |
| 5 | Mixed-origin checkout | One checkout; preserve attribution per item | MVP |
| 6 | Partial checkout | Allow eligible items to proceed | MVP |
| 7 | Remove unavailable items | Remove and continue without restarting | MVP |
| 8 | Checkout recovery | Server-side session; 30-minute inactivity expiry | MVP |
| 9 | Time-limit presentation | Separate 15-minute reservation and 30-minute inactivity countdowns | MVP |
| 10 | Late payment confirmation | Controlled reconciliation; no silent overselling | MVP |
| 11 | Address validation | Structured Nigerian address fields; no external service initially | MVP |
| 12 | Saved addresses | Include; maximum five | MVP |
| 13 | Address changes | Controlled request and approval after order confirmation | MVP |
| 14 | Delivery charges | Calculate and display per Seller fulfilment group | MVP |
| 15 | Payment scenarios | Explicit payment states and idempotent reconciliation | MVP |
| 16 | Order summary | Separate merchandise, discounts, delivery, taxes and adjustments | MVP |
| 17 | Order statuses | Simple Buyer-facing labels mapped to authoritative statuses | MVP |
| 18 | Buyer dashboard | Action-oriented widgets, 20 orders per page, practical filters | MVP |
| 19 | Closed-account history | Preserve necessary records; delete/anonymise unnecessary personal data | MVP |
| 20 | Support requests | Structured form; five attachments, 10 MB each | MVP |
| 21 | Suspended/closed Buyers | Preserve proportionate access to outstanding transaction processes | MVP |
| 22 | Notifications | Seven groups; essential notifications cannot be disabled | MVP |

# **Three important cross-module safeguards**

Give particular attention to these because they affect more than Module 10\.

### **1\. Purchase origin must remain immutable**

A cart item should retain its purchase-origin classification and referral-event reference from the moment it is added through to the resulting order item.

Changing the quantity, synchronising the cart, removing another item or resuming checkout must not accidentally change attribution.

This is particularly important because Nairascout does not use universal last-click attribution.

### **2\. Payment success must not depend on inventory reservation success alone**

A payment can be successful even when the inventory reservation has expired. These are separate events requiring controlled reconciliation.

The platform must never:

* Create an order for unavailable inventory without an authorised resolution.  
* Treat a genuine payment as failed merely because a browser session expired.  
* Lose a payment record because an order could not be created.  
* Refund a payment without recording the associated financial event.

### **3\. Buyer experience must not become a second source of truth**

Module 10 should present information and initiate authorised actions, but the authoritative records remain in their respective modules:

* Module 13: Referral attribution.  
* Module 14: Checkout and payment processing.  
* Module 15: Order management and fulfilment.  
* Module 16: Returns, refunds and disputes.  
* Module 17: Commission calculation.  
* Module 18: Scout wallet.  
* Module 19: Seller financial management and platform accounting.  
* Module 20: Notifications.  
* Module 22: Customer support.

This boundary is important for maintaining consistency as Nairascout grows.

---

## **Overall resolution**

Adopt all 22 decisions as proposed, subject to one important qualification: **the late-payment-confirmation process and the delivery-address-change process should receive explicit technical design and acceptance testing before implementation.** They are particularly sensitive to financial integrity and fulfilment disputes.

The proposed decisions do not appear to require reopening the approved Blueprint. They primarily specify how its existing business rules should be implemented in the Buyer experience.

---

## **10.15 Module Dependencies**

Module 10 depends on and must remain consistent with the following modules:

| Module | Dependency |
| ----- | ----- |
| Module 3 | User classification, account statuses, roles and permission enforcement |
| Module 4 | Registration, authentication, account security and account recovery |
| Module 5 | Scout profile and account presentation where Buyer and Scout capabilities overlap |
| Module 6 | Seller activation, verification and subscription eligibility |
| Module 7 | Seller operational capabilities and fulfilment-related business management |
| Module 8 | Product information, pricing, inventory, availability, listing publication and expiry |
| Module 9 | Marketplace discovery, product cards, product detail pages and search |
| Module 11 | Scouts List and invitations, where Buyer and Scout interactions overlap |
| Module 12 | Product referral creation, delivery and referral validity |
| Module 13 | Referral attribution, attribution protection and purchase-origin classification |
| Module 14 | Checkout, payment processing, price locking and order creation |
| Module 15 | Order management and Seller fulfilment |
| Module 16 | Returns, refunds and dispute management |
| Module 17 | Commission calculation and allocation |
| Module 18 | Wallet and financial presentation where relevant |
| Module 19 | Seller financial management and platform accounting |
| Module 20 | Notifications and communication |
| Module 21 | Trust, safety, fraud prevention and moderation |
| Module 22 | Complaints, disputes and customer support |
| Module 26 | Security, privacy and access control |
| Module 27 | Non-functional requirements |
| Module 28 | Background jobs and automated processes |

## **Important review points**

There are five areas we should pay particular attention to when reviewing this module:

1. **Shopping Cart behaviour:** The Blueprint establishes multi-Seller checkout, but several practical cart rules remain unresolved. In particular, we should decide whether the same product can appear more than once and whether mixed-origin items can always share one checkout.

2. **Purchase origin:** This is particularly important to Nairascout's referral business model. Direct purchases and referral-generated purchases must remain distinct, including when different products in one cart have different origins.

3. **Inventory reservation versus checkout inactivity:** The 15-minute reservation and 30-minute inactivity rules are different controls. The implementation must never treat an active checkout screen as an automatic extension of an expired inventory reservation.

4. **Buyer information privacy:** Sellers should receive only the information needed to fulfil their own orders. A multi-Seller checkout must not expose one Seller's Buyer information or fulfilment records to another Seller.

5. **Module boundaries:** Module 10 specifies the Buyer experience. Modules 13–19 remain authoritative for attribution, payments, orders, refunds, commissions and financial accounting.

---

## **10.16 Module-Level Business Rules and Acceptance Principles**

The following principles must be preserved during design, implementation and testing:

1. Buyer participation uses the user's existing Nairascout identity.  
2. Anonymous visitors may browse but must authenticate before purchasing.  
3. Buyer profile information remains private except where disclosure is necessary and authorised for fulfilment.  
4. Direct marketplace purchases must remain distinguishable from referral-generated purchases.  
5. Referral attribution must be tied to the specific valid referral event that initiated the purchase journey.  
6. Receiving or viewing a referral must not automatically attribute a later direct marketplace purchase.  
7. Purchase-origin information must be preserved separately for each order item.  
8. A Shopping Cart must not reserve inventory.  
9. Inventory reservation begins at the approved checkout payment-initiation stage and lasts 15 minutes.  
10. The approved checkout inactivity period is 30 minutes and must remain distinct from inventory reservation.  
11. A checkout session is not an order.  
12. Multi-Seller checkout must preserve one Buyer-facing checkout journey while maintaining Seller-specific fulfilment groups.  
13. The Buyer must review the applicable price and order summary before payment initiation.  
14. The approved price-lock point must be enforced.  
15. Delivery charges and separately charged taxes must remain distinguishable from merchandise revenue.  
16. Payment success must be verified server-side.  
17. Purchase History and the Buyer Order Dashboard must derive information from authoritative business records.  
18. Historical order, referral, attribution and financial records must not be deleted merely because a listing expires or an account closes.  
19. Buyer support must be associated with the relevant order and governed by the approved support and dispute processes.  
20. All Buyer-facing capabilities must respect account status, role permissions, privacy rules and applicable restrictions.