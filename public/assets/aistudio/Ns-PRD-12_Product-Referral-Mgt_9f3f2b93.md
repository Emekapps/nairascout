# **PART 4 — REFERRAL AND NETWORK MANAGEMENT**

# **MODULE 12 — PRODUCT REFERRAL MANAGEMENT**

Module 12 defines how a Scout shares a specific product with other people, how Nairascout records and delivers those referrals, and how recipients interact with them. It must preserve the distinction between a product referral and a Scouts List invitation.

## **12.1 Product Referral Concept**

### **12.1.1 Purpose**

Product Referral Management enables a registered Scout to share a specific product listing with other people through Nairascout.

The module must support the distribution of product recommendations through personal relationships and external communication channels while maintaining reliable records of referral origins, recipients, delivery attempts and subsequent interactions.

### **12.1.2 Definition of a Product Referral**

A product referral is a recorded event in which a Scout initiates the sharing of a specific product listing with one or more intended recipients.

A product referral must identify, directly or through linked records:

* The Scout who initiated the referral.  
* The product listing being referred.  
* The intended recipient or recipients, where identifiable.  
* The referral creation timestamp.  
* The referral delivery method or channel.  
* The referral's current status.  
* The referral's validity period.  
* Any personal message accompanying the referral.  
* The referral event identifier.  
* Relevant delivery and interaction records.

### **12.1.3 Referral Versus Scouts List Invitation**

A product referral is different from a Scouts List invitation.

| Product referral | Scouts List invitation |
| ----- | ----- |
| Shares a specific product listing. | Establishes a reusable Scout relationship. |
| Is associated with a particular product. | Is not associated with a particular product. |
| May be sent to an existing Scout relationship or through an eligible external sharing method. | Establishes a relationship only after explicit acceptance. |
| May become an attribution candidate for a qualifying purchase. | Does not create purchase attribution or commission eligibility. |
| Expires according to the product referral validity period. | Expires according to the invitation validity period. |

The system must never interpret a product referral as automatic acceptance of a Scouts List invitation.

### **12.1.4 Referral Distribution and Commercial Significance**

Product referrals are the starting point of Nairascout's referral-commerce process.

A qualifying purchase may generate commissions for eligible Scouts in the referral ancestry associated with the purchase.

However:

* Sending a referral does not guarantee a purchase.  
* Opening a referral does not guarantee a purchase.  
* A referral does not automatically establish purchase attribution.  
* A referral does not guarantee commission eligibility.  
* A referral does not reserve product inventory.  
* A referral does not guarantee that the product will remain available or retain its original price.

Commission eligibility is determined by the approved attribution and commission rules in Modules 13 and 17\.

---

## **12.2 Referral Initiation**

### **12.2.1 Initiating a Referral**

An authenticated user with an active Scout Account may initiate a product referral from an eligible product listing.

The referral process must begin from a product listing or an interface that retains an unambiguous reference to that listing.

### **12.2.2 Required Referral Information**

The system must capture:

* Initiating Scout ID.  
* Product listing ID.  
* Referral creation timestamp.  
* Referral channel.  
* Recipient information, where applicable.  
* Referral message, where provided.  
* Referral event identifier.  
* Referral expiry timestamp.  
* Referral status.

### **12.2.3 Referral Validation**

Before creating a referral, the system must validate:

1. The initiating user is authenticated.  
2. The initiating user has an active Scout Account.  
3. The user is permitted to initiate referrals.  
4. The product listing exists.  
5. The product listing is eligible for referral distribution.  
6. The referral operation complies with applicable rate limits.  
7. The selected recipients are eligible for the intended referral method.  
8. No applicable blocking or account restriction prevents the operation.

### **12.2.4 Referral Creation**

A successful referral operation must create an authoritative referral record.

The system must not create duplicate referral records merely because the user:

* Refreshes the page.  
* Double-clicks the referral action.  
* Retries a request after a temporary network failure.  
* Resubmits a request whose original result has not yet been confirmed.

Referral creation must support appropriate idempotency controls.

### **12.2.5 Referral Creation and Delivery Are Separate Events**

The system must distinguish:

* Referral initiation.  
* Referral record creation.  
* Delivery attempt.  
* Successful delivery.  
* Recipient notification.  
* Referral viewing.  
* Purchase initiation.  
* Qualifying purchase.

A referral may exist even when a particular delivery attempt fails.

---

## **12.3 SHARE Button**

### **12.3.1 Purpose**

The SHARE button is the primary interface action through which a Scout initiates a product referral.

### **12.3.2 Placement**

The SHARE button must appear on eligible product cards and product detail pages.

The button must remain visually distinct from BUY.

### **12.3.3 Button Behaviour**

When an authenticated Scout selects SHARE, the system must open the Refer To interface.

The product listing reference must be carried into that interface.

The Scout must not be required to search for the same product again.

### **12.3.4 Authentication Requirements**

Anonymous visitors may browse products but must authenticate before initiating a product referral.

Where an anonymous visitor selects SHARE, the system may redirect them to authentication and return them to the original product referral flow after successful authentication.

### **12.3.5 Referral Eligibility**

The system must revalidate referral eligibility when the Scout submits the referral.

A product that has expired, been withdrawn, suspended or otherwise become ineligible must not be distributed through a new referral.

Existing historical referrals must remain preserved even when the underlying listing later becomes unavailable.

---

## **12.4 Refer To Interface**

### **12.4.1 Purpose**

The Refer To interface enables the Scout to select recipients and configure the referral before submitting it.

### **12.4.2 Product Context**

The interface must display a concise summary of the product being referred, including:

* Primary product image.  
* Product name.  
* Current displayed price.  
* Seller name.  
* Availability indicator, where applicable.

The product summary must remain linked to the original listing.

### **12.4.3 Recipient Selection**

The interface must allow the Scout to:

* Select existing Scouts List contacts.  
* Search eligible registered Scouts.  
* Select multiple recipients, subject to the approved recipient limit.  
* Use an eligible external sharing method.

### **12.4.4 Personal Message**

The interface must provide an optional personal message field.

### **12.4.5 Referral Review**

Before submission, the Scout must be able to review:

* Product information.  
* Selected recipients.  
* Referral message.  
* Intended delivery method.

### **12.4.6 Submission**

The interface must provide a clear referral submission action.

After successful submission, the system must provide an appropriate confirmation and identify any recipients whose delivery could not be completed.

The interface must not indicate successful delivery merely because a referral record was created.

---

## **12.5 Recipient Selection**

### **12.5.1 Eligible Recipients**

Recipients may include:

* Registered Scouts with whom the initiating Scout has an active Scouts List relationship.  
* Other eligible recipients reached through supported external referral-sharing methods.

### **12.5.2 Registered Users**

For in-app referrals to registered users, an active Scouts List relationship is required.

A user who is not on the initiating Scout's active Scouts List must not be selectable for direct in-app referral.

### **12.5.3 Recipient Search**

Recipient search must use only permitted public discovery information and the initiating Scout's eligible Scouts List records.

Private email addresses, telephone numbers, private contact-book records and other restricted personal information must not be exposed through recipient search.

### **12.5.4 Blocking and Restrictions**

The system must prevent a Scout from referring a product to a registered user where:

* Either user has blocked the other.  
* The initiating Scout is prohibited from initiating referrals.  
* The recipient's account status prevents receipt of referrals.  
* Another applicable safety or policy restriction prohibits the interaction.

### **12.5.5 Recipient Eligibility Revalidation**

Recipient eligibility must be checked again when the referral is submitted.

A recipient selected earlier in the process must not automatically remain eligible if their account or relationship status changes before submission.

---

## **12.6 Multiple-Recipient Referrals**

### **12.6.1 Multiple-Recipient Support**

A Scout may refer the same product to multiple eligible recipients through one referral operation.

The initial maximum is **20 recipients per referral operation**.

### **12.6.2 Individual Recipient Records**

The system must maintain recipient-specific referral records or equivalent independently identifiable referral-event records.

A multi-recipient operation must not become one undifferentiated referral record that prevents the system from identifying individual recipients and their interactions.

### **12.6.3 Independent Referral Statuses**

Each recipient's referral must have an independently maintained status.

For example:

* Delivered.  
* Delivery failed.  
* Viewed.  
* Expired.  
* Withdrawn.  
* Restricted.

The exact status model must distinguish referral lifecycle states from delivery and interaction events.

### **12.6.4 Independent Attribution**

A purchase initiated through a recipient's qualifying referral event must be attributable to the appropriate event.

A purchase by one recipient must not automatically affect another recipient's referral record.

### **12.6.5 Partial Delivery Success**

If a referral operation targets multiple recipients and delivery succeeds for some but fails for others:

* Successful deliveries must remain recorded.  
* Failed deliveries must remain identifiable.  
* The system must not discard successful referral records.  
* Retry actions must apply only to eligible failed deliveries.  
* The Scout must receive a clear summary of the operation's outcome.

### **12.6.6 Recipient Limit Enforcement**

The maximum of 20 recipients must be enforced server-side.

The system must not rely exclusively on interface restrictions.

---

## **12.7 Personal Referral Messages**

### **12.7.1 Optional Messages**

A Scout may include a personal message when referring a product.

A personal message is optional. The referral must remain valid without one.

### **12.7.2 Message Length**

The maximum personal referral message length is **250 Unicode characters**.

The interface must display a character counter.

Leading and trailing whitespace must be trimmed.

Whitespace-only messages must be rejected or treated as empty.

### **12.7.3 Message Content**

Messages must support ordinary text and appropriate Unicode characters.

The system must sanitise unsafe markup, scripts and executable content.

### **12.7.4 Prohibited Content**

Personal referral messages must not be used to distribute:

* Threats or harassment.  
* Impersonation or deceptive claims.  
* Malicious links.  
* Spam or repetitive unsolicited content.  
* Prohibited or unlawful material.  
* Misleading claims about product availability, pricing or guaranteed outcomes.

### **12.7.5 Moderation**

The system must apply appropriate automated content checks and risk-based moderation.

Routine manual moderation of every ordinary personal message is not required.

Reported or suspicious messages may be referred to Trust and Safety under Module 21\.

### **12.7.6 Message Preservation**

The message associated with a referral must be preserved as part of the referral record or an appropriately linked immutable history record.

Subsequent changes to a Scout's profile must not rewrite historical referral messages.

---

## **12.8 In-App Referrals**

### **12.8.1 Purpose**

In-app referrals allow a Scout to share a product directly with registered Nairascout users through the platform.

### **12.8.2 Eligibility**

An in-app referral to a registered user requires an active Scouts List relationship between the initiating Scout and recipient.

### **12.8.3 Referral Delivery**

The system must create the referral record and make it available to the intended recipient through the recipient's referral inbox.

Where configured, the system must also generate an in-app notification and an email notification.

### **12.8.4 Recipient Identification**

The referral must be associated with the intended recipient's user account.

A referral must not be exposed to another user merely because that user knows or guesses a referral identifier.

### **12.8.5 Relationship Changes After Delivery**

If the Scouts List relationship is subsequently removed:

* The historical referral record must remain preserved.  
* Existing attribution and financial records must remain intact.  
* Future referrals between the two users must follow the updated relationship rules.  
* The removal must not automatically erase a referral already received.

### **12.8.6 Blocking After Delivery**

If either party blocks the other after delivery, the platform must apply the approved blocking restrictions.

The system must preserve existing referral and commercial records while preventing prohibited future interactions.

---

## **12.9 External Referral Links**

### **12.9.1 Purpose**

External referral links enable Scouts to share products with people who are not registered Nairascout users or with people who are not on their Scouts List.

### **12.9.2 Supported Sharing Methods**

The platform must support user-initiated sharing through available device or browser sharing mechanisms.

Potential destinations include:

* WhatsApp.  
* SMS.  
* Email.  
* Other supported messaging or social applications.  
* Copy link.

The platform does not need to maintain direct integrations with every external sharing service.

### **12.9.3 Referral Link Generation**

The system must generate a unique, secure referral link associated with the appropriate Scout and product referral context.

Referral tokens must be unpredictable and must not expose internal database identifiers or sensitive user information.

### **12.9.4 Referral Link Contents**

A referral link must resolve to the relevant Nairascout product experience.

It must preserve the referral context necessary for subsequent eligibility and attribution checks.

### **12.9.5 Authentication**

An external recipient may view publicly accessible product information without creating an account.

Authentication or registration is required before completing a purchase or accessing authenticated Buyer functionality.

Where authentication is required, the referral context must be preserved through the authentication process, subject to validity and attribution rules.

### **12.9.6 Referral Link Expiry**

External referral links must cease to be eligible for new referral interactions after the associated referral validity period expires.

The system must not allow an expired link to create fresh referral eligibility merely because someone opens or forwards it.

### **12.9.7 Link Security**

The platform must:

* Use secure token generation.  
* Prevent predictable referral identifiers.  
* Support revocation where permitted.  
* Validate expiry and restrictions server-side.  
* Avoid exposing private Scout information in the URL.  
* Prevent tampering with the originating Scout or product identity.

### **12.9.8 External Sharing Is Not a Scouts List Relationship**

Sharing an external referral link does not create a Scouts List relationship between the initiating Scout and recipient.

The recipient must separately receive and accept a Scouts List invitation if a reusable Scout relationship is desired.

---

## **12.10 Referral Delivery**

### **12.10.1 Delivery Channels**

The platform must support:

* In-app referral delivery.  
* External referral link sharing initiated by the Scout.  
* In-app notifications.  
* Email notifications where applicable and configured.

### **12.10.2 Delivery Records**

The system must maintain delivery records separately from referral records.

A delivery record should identify:

* Referral event.  
* Recipient, where identifiable.  
* Delivery channel.  
* Attempt timestamp.  
* Delivery result.  
* Failure reason, where available.  
* Retry status.

### **12.10.3 Delivery Statuses**

The system must distinguish at least:

* Pending delivery.  
* Delivered.  
* Delivery failed.  
* Delivery cancelled.  
* Delivery not applicable.

The exact delivery status model must not be confused with referral viewing or purchase attribution.

### **12.10.4 Delivery Retries**

For eligible transient delivery failures, the platform must support up to three delivery attempts over a maximum period of 24 hours.

The proposed retry intervals are:

1. Initial attempt.  
2. First retry after approximately 30 minutes.  
3. Second retry after approximately six hours.

Retries must be idempotent and must not create duplicate referral events.

A successful in-app delivery must remain valid even if an associated email notification fails.

### **12.10.5 Delivery Does Not Extend Validity**

A delivery retry must not extend the original referral validity period.

### **12.10.6 Notification and Delivery Distinction**

The system must distinguish:

* Making a referral available in the recipient's inbox.  
* Sending a notification that a referral is available.  
* Successfully delivering an email.  
* The recipient opening the referral.

These events must not be treated as interchangeable.

---

## **12.11 Referral Inbox**

### **12.11.1 Purpose**

The Referral Inbox provides a central location where a Scout can view product referrals received from other Scouts.

### **12.11.2 Access**

The Referral Inbox is available to authenticated users with an active Scout Account.

### **12.11.3 Referral Presentation**

Each referral item should display:

* Product image.  
* Product name.  
* Current product price, where available.  
* Referring Scout's permitted public identity.  
* Personal referral message, if provided.  
* Referral received timestamp.  
* Referral status.  
* Expiry information.  
* Relevant product availability information.

### **12.11.4 Inbox Organisation**

The Referral Inbox must support practical organisation of referral records, including:

* New or unviewed referrals.  
* Viewed referrals.  
* Archived referrals.  
* Expired referrals.

The exact presentation may group these statuses into a simpler user interface.

### **12.11.5 Referral Sorting**

The default inbox order should display the most recently received referrals first.

### **12.11.6 Pagination**

The inbox must support server-side pagination.

The initial page size should be 20 referral records.

The system must preserve the user's current inbox context when opening a referral and returning to the inbox.

### **12.11.7 Privacy**

A recipient must only see referrals addressed to their account or made accessible through an authorised external referral link.

A Scout must not be able to browse another user's private Referral Inbox.

---

## **12.12 Referral Viewing**

### **12.12.1 Referral Detail View**

Selecting a referral must open the associated product experience while preserving the referral context.

The recipient should be able to view:

* Product information.  
* Current product price.  
* Product availability.  
* Seller information.  
* Delivery information.  
* Return and warranty information.  
* Referring Scout's permitted identity.  
* Personal referral message, if provided.

### **12.12.2 Referral View Events**

The system must record referral-view events.

A view event should identify:

* Referral event.  
* Viewer account, where authenticated.  
* Viewing timestamp.  
* Relevant session or interaction reference.  
* Whether the event qualifies as a distinct view under the analytics rules.

### **12.12.3 Repeated Views**

Repeatedly opening the same referral must not create unlimited artificial referral engagement.

The system must distinguish individual viewing events from distinct viewers and qualifying unique views.

### **12.12.4 Anonymous Viewing**

Where public product access is permitted, an external recipient may view the product before registration.

Anonymous views may be recorded as aggregate engagement events, subject to privacy and data minimisation requirements.

Anonymous viewing alone must not establish a registered Scout relationship or commission eligibility.

### **12.12.5 Current Product Information**

The product detail page must use current authoritative listing information.

The system should make clear that product prices, availability and delivery terms may have changed since the referral was created.

### **12.12.6 Historical Referral Information**

The platform must preserve the original referral context and associated historical information needed for attribution, disputes and audit.

Displaying current product information must not overwrite the historical referral record.

---

## **12.13 Referral Acceptance and Interaction**

### **12.13.1 No Formal Acceptance Requirement**

A product referral does not require the recipient to formally accept it.

Opening, viewing or interacting with a product referral is sufficient to record the relevant engagement event.

### **12.13.2 Available Recipient Actions**

Depending on the user's account status and the product's current eligibility, the recipient may:

* View product details.  
* Purchase the product.  
* Save or bookmark the product, where supported.  
* Share the product through an eligible sharing mechanism.  
* Navigate to the Seller's public profile.  
* Report inappropriate referral content.

### **12.13.3 Purchase Through a Referral**

Where a recipient initiates checkout through a valid referral, the system must preserve the referral event as a potential attribution source.

The referral event must be linked to the resulting checkout and relevant order item where the attribution rules confirm eligibility.

### **12.13.4 Direct Purchase Distinction**

A later general marketplace purchase must not automatically be attributed to a previously received referral.

A purchase made through the general marketplace BUY action is a direct purchase unless the approved attribution rules establish a valid referral origin.

### **12.13.5 No Automatic Scouts List Relationship**

Viewing or purchasing through a referral must not automatically add the referring Scout to the recipient's Scouts List.

### **12.13.6 No Automatic Commission Guarantee**

The referral interaction itself must not generate a commission.

Commission eligibility is determined only after the relevant purchase and financial conditions are satisfied under Modules 13 and 17\.

---

## **12.14 Referral Forwarding**

### **12.14.1 Purpose**

A recipient may share an existing product referral with another person where the platform's sharing controls permit it.

### **12.14.2 Preservation of Original Referral Origin**

Forwarding an existing referral link must not automatically create a new referral event attributed to the person forwarding it.

The original referral origin must remain identifiable.

### **12.14.3 No Automatic New Referral Ancestry**

Forwarding must not silently insert the forwarding user into the original referral ancestry.

A person who forwards a referral does not automatically become a new upstream referrer.

### **12.14.4 Existing Link Preservation**

Where a referral link is forwarded:

* The original referral context must remain intact.  
* The link's validity must remain subject to its original expiry.  
* The original initiating Scout must not be replaced.  
* The forwarding action must not reset the expiry period.  
* The link must not become valid again after withdrawal or expiry.

### **12.14.5 Forwarding Restrictions**

The platform may restrict forwarding where:

* The referral has expired.  
* The referral has been withdrawn.  
* The original listing is no longer eligible.  
* The initiating Scout's account is restricted.  
* The recipient or forwarding user is subject to applicable blocking restrictions.  
* Abuse or fraud controls require restriction.

### **12.14.6 Forwarding Analytics**

Where technically available, the platform may record referral-link forwarding or sharing activity separately from referral creation.

Forwarding analytics must not be misrepresented as newly created referral events.

---

## **12.15 Further Referral Distribution**

### **12.15.1 Purpose**

Further referral distribution enables a Scout who discovers a product through the platform to initiate their own referral to eligible recipients.

This supports the growth of referral networks.

### **12.15.2 New Referral Initiation**

A recipient who wishes to promote the same product may independently select SHARE and initiate a new referral.

The new referral must identify that Scout as its initiating Scout.

### **12.15.3 Original Referral Preservation**

Creating a new referral must not overwrite or modify the original referral event.

Both records must remain independently identifiable.

### **12.15.4 Referral Ancestry**

Where the system can establish a valid referral ancestry relationship, the relevant referral records must preserve the relationship needed by the approved attribution and commission rules.

However, merely receiving, opening or forwarding a referral must not automatically establish a new referral ancestry relationship.

### **12.15.5 No Automatic Commission Entitlement**

A Scout's position in a referral distribution chain does not by itself guarantee a commission.

Eligibility remains subject to:

* Valid referral ancestry.  
* Approved attribution rules.  
* The four-level commission eligibility limit.  
* Qualifying purchase conditions.  
* Applicable account and transaction restrictions.

### **12.15.6 Referral Network Privacy**

A Scout must not receive unrestricted access to the identities, contact details, individual referral histories or transaction details of downstream Scouts.

Any referral ancestry information exposed to a user must comply with the approved privacy rules.

---

## **12.16 Referral Expiry**

### **12.16.1 Validity Period**

A product referral has a default validity period of **30 calendar days** from its creation timestamp.

### **12.16.2 Expiry Timestamp**

The system must calculate and store the referral expiry timestamp.

The operational timezone is Africa/Lagos, with timestamps stored in UTC.

### **12.16.3 Expiry Behaviour**

After expiry:

* The referral must no longer establish new referral eligibility.  
* Expired external referral links must not create new qualifying referral interactions.  
* The referral must be displayed as expired where appropriate.  
* The referral must remain in historical records.  
* Existing orders, attribution records and financial records must not be deleted.

### **12.16.4 Expiry Reminders**

The platform may issue one reminder approximately 72 hours before expiry where the referral remains valid and outstanding.

A reminder must not extend the referral validity period.

### **12.16.5 Referral Expiry and Checkout Protection**

Referral expiry must follow the approved attribution protection rules.

Where a valid checkout is initiated while a referral remains valid, the applicable attribution protection period must be respected.

The system must not automatically invalidate an already protected checkout merely because the original referral expires.

### **12.16.6 Expiry and Product Availability**

Referral expiry and product listing expiry are separate events.

A referral may expire while its underlying listing remains active.

A product listing may expire or become unavailable before its associated referral reaches its expiry timestamp.

In either case, purchase eligibility must be revalidated against the authoritative product listing and inventory records.

---

## **12.17 Referral Archiving**

### **12.17.1 Purpose**

Archiving allows a recipient to remove a referral from their active inbox presentation without deleting the referral record.

### **12.17.2 Archive Action**

A recipient may archive an eligible received referral.

The archive action must be available from the Referral Inbox and, where appropriate, the referral detail view.

### **12.17.3 Archive Behaviour**

Archiving must:

* Remove the referral from the default active inbox view.  
* Preserve the underlying referral record.  
* Preserve delivery and viewing history.  
* Preserve referral attribution and ancestry.  
* Preserve relevant order and commission records.  
* Allow access through an archived-referrals view.

### **12.17.4 Archive Does Not Mean Rejection**

Archiving must not be treated as:

* Rejecting a referral.  
* Withdrawing a referral.  
* Blocking the initiating Scout.  
* Removing a Scouts List relationship.  
* Cancelling an order.  
* Reversing an attribution event.

### **12.17.5 Archive Restoration**

Where supported, a recipient may restore an archived referral to the active inbox presentation.

Restoration must not extend referral validity or alter the original referral event.

---

## **12.18 Referral Withdrawal and Restrictions**

### **12.18.1 Withdrawal by Initiating Scout**

A Scout may withdraw an eligible referral before it expires, subject to applicable system restrictions.

### **12.18.2 Withdrawal Behaviour**

Withdrawal must:

* Prevent new qualifying interactions through the withdrawn referral.  
* Invalidate associated external referral links for new referral use.  
* Update the referral's status.  
* Preserve the original referral record.  
* Preserve delivery and interaction history.  
* Preserve any existing valid attribution or financial records that must remain intact.

### **12.18.3 Withdrawal After Checkout Initiation**

Withdrawal must not automatically erase an attribution record already protected by a valid checkout under Module 13\.

Any withdrawal-related effect on an existing checkout must follow the approved attribution rules and be recorded.

### **12.18.4 Listing Restrictions**

If the underlying product listing is suspended, withdrawn, expired or otherwise becomes ineligible:

* New purchases through the referral must be blocked.  
* The referral must display the appropriate product availability or listing-status information.  
* Historical referral information must remain accessible where appropriate.  
* Existing orders and financial records must remain intact.

### **12.18.5 Account Restrictions**

If the initiating Scout becomes restricted, suspended or closed, the platform must apply the relevant account and referral restrictions.

Historical referrals must not be erased.

### **12.18.6 Recipient Restrictions**

Where a recipient becomes suspended, blocked or otherwise ineligible, the platform must prevent prohibited interactions while preserving historical referral records.

### **12.18.7 Blocking**

Blocking between two Scouts must follow Module 11 and the approved Blueprint.

Blocking must not:

* Delete previously created referrals.  
* Erase historical referral ancestry.  
* Reverse valid attribution automatically.  
* Delete completed transaction or commission records.

### **12.18.8 Administrative Restrictions**

Authorised platform personnel may restrict a referral where required for:

* Fraud prevention.  
* Abuse prevention.  
* Prohibited content.  
* Legal compliance.  
* Product or Seller restrictions.  
* Security investigations.

Administrative actions must be authorised, recorded and auditable.

---

## **12.19 Referral History**

### **12.19.1 Purpose**

Referral History provides Scouts with an accessible record of product referrals they have initiated and referrals they have received.

### **12.19.2 Sent Referrals**

A Scout must be able to view their own sent referral history, including:

* Product referred.  
* Recipient, where identifiable and permitted.  
* Referral creation date.  
* Delivery method.  
* Delivery outcome.  
* Referral status.  
* Expiry date.  
* Withdrawal status.  
* Relevant interaction summaries.

### **12.19.3 Received Referrals**

A Scout must be able to view their own received referral history, including:

* Product referred.  
* Referring Scout's permitted public identity.  
* Date received.  
* Personal message, if provided.  
* Viewing status.  
* Expiry status.  
* Archive status.

### **12.19.4 Historical Preservation**

Referral records must remain preserved for as long as required for:

* Purchase attribution.  
* Referral ancestry.  
* Commission calculation.  
* Order and payment reconciliation.  
* Refunds and returns.  
* Disputes and appeals.  
* Fraud prevention.  
* Security investigations.  
* Legal and regulatory obligations.

### **12.19.5 Account Closure**

Account closure must not automatically erase referral records required for legitimate commercial, financial, legal or audit purposes.

Personal information that is no longer necessary must be deleted or anonymised in accordance with Module 26 and applicable law.

### **12.19.6 Privacy Restrictions**

A Scout may view their own referral records but must not receive unrestricted access to another Scout's private referral history.

### **12.19.7 Historical Status**

A referral's current status must not overwrite its historical event sequence.

The system must preserve the relevant status changes and timestamps.

---

## **12.20 Referral Analytics**

### **12.20.1 Purpose**

Referral Analytics provides Scouts with meaningful information about the activity and performance of their product referrals.

### **12.20.2 Core Metrics**

The initial analytics model should support:

* Total referral events created.  
* Number of distinct recipients reached.  
* Successful referral deliveries.  
* Failed referral deliveries.  
* Referral events viewed.  
* Distinct viewers.  
* Referral open rate.  
* Referral-generated purchases.  
* Referral purchase conversion rate.  
* Referral-generated eligible merchandise sales value.  
* Pending and confirmed referral-related commission summaries, where available from authoritative financial records.

### **12.20.3 Metric Definitions**

The system must distinguish:

**Referral events created:** Number of independently recorded product referral events initiated by the Scout.

**Distinct recipients reached:** Number of unique identifiable recipients who successfully received at least one referral from the Scout within the selected period.

**Successful deliveries:** Number of referral deliveries successfully made available to the intended recipients.

**Viewed referral events:** Number of distinct referral events opened by their intended recipients, subject to the platform's view qualification rules.

**Referral open rate:**

Distinct opened referral events ÷ successfully delivered referral events × 100\.

**Referral-generated purchases:** Number of qualifying purchases attributed to valid referral events initiated by the Scout, as determined by Module 13\.

**Referral purchase conversion rate:**

Qualifying referral-generated purchases ÷ successfully delivered referral events × 100\.

**Referral-generated eligible merchandise sales value:** Eligible merchandise value attributable to the Scout's referral events, calculated under the approved order and attribution rules.

### **12.20.4 Metric Separation**

The system must not treat:

* Notification attempts as referral events.  
* Delivery attempts as successful deliveries.  
* Recipients as referral events.  
* Repeated views as distinct viewers.  
* General marketplace purchases as referral-generated purchases.  
* Forwarding as a newly created referral.  
* Gross merchandise value as eligible merchandise sales value.

### **12.20.5 Analytics Periods**

The initial analytics interface should support:

* Today.  
* Last seven days.  
* Last 30 days.  
* This month.  
* Previous month.  
* Custom date range, where supported.

Africa/Lagos must be used for user-facing reporting periods.

### **12.20.6 Privacy**

Referral analytics must use aggregation and privacy safeguards.

Scouts must not be shown private contact details, private downstream referral histories or individual transaction details belonging to other users.

### **12.20.7 Financial Data Authority**

Commission figures must be sourced from the authoritative commission and wallet records.

Referral Analytics must not independently calculate or modify payable commissions.

### **12.20.8 Analytics Refresh**

Operational referral statuses should update promptly.

Aggregated analytics may use controlled caching, provided the interface identifies the last update time and does not present stale information as real-time financial data.

---

## **12.21 Items Requiring Technical Design or Further Policy Confirmation**

The following matters require confirmation or detailed technical design before implementation is finalised.

### **12.21.1 External Referral Link Recipient Model**

The technical design must establish how external referral links identify and distinguish recipients.

It must address:

* Whether one referral link may be accessed by multiple recipients.  
* How individual recipient interactions are recorded.  
* Whether a recipient-specific claim or delivery record is created after authentication.  
* How forwarded links retain the original referral origin.  
* How attribution remains unambiguous when multiple people access the same shared link.  
* How link reuse and abuse are controlled.

### **12.21.2 External Referral Link Reuse**

The platform must define whether external links:

* Remain shareable by multiple people during their validity period.  
* Are restricted after a first authenticated recipient interaction.  
* Support separate recipient-specific links generated from one referral operation.

The selected design must preserve the approved rule that forwarding an existing referral URL does not automatically create a new referral event for the forwarding user.

### **12.21.3 Referral Event and Recipient Data Model**

Technical design must establish the relationship between:

* Referral operation.  
* Referral event.  
* Referral recipient.  
* Referral delivery.  
* Referral view.  
* Referral forwarding.  
* Referral attribution.

The data model must support independent recipient statuses and purchase attribution without duplicating or corrupting referral ancestry.

### **12.21.4 Referral Status Model**

The technical design must establish a formal status model that separates:

1. Referral lifecycle status.  
2. Delivery status.  
3. Viewing status.  
4. Attribution status.  
5. Purchase status.

A single status field must not be used to represent all five concepts.

### **12.21.5 Referral Eligibility for Out-of-Stock Products**

The platform must confirm whether a published product that is temporarily out of stock may still be referred.

If permitted, the interface must clearly display current availability and must not imply that a referral guarantees future stock.

### **12.21.6 Referral Withdrawal Permissions**

The technical design must define which referral states permit withdrawal and the consequences of withdrawal where:

* The referral has already been viewed.  
* The referral has been forwarded.  
* A checkout has already started.  
* A qualifying purchase has already occurred.

Existing protected attribution and financial records must not be silently erased.

### **12.21.7 Referral Analytics Qualification**

Technical design must define:

* What constitutes a distinct referral view.  
* How repeated views are deduplicated.  
* How anonymous views are aggregated.  
* How bots and automated link previews are excluded.  
* How referral open rates are calculated when delivery is partial or recipient identity is unavailable.  
* How delayed attribution and refunds affect reported conversion and sales figures.

### **12.21.8 Referral Message Moderation**

The technical design must define content-checking mechanisms, abuse thresholds, reporting workflows and escalation to Trust and Safety.

### **12.21.9 Delivery Retry and Failure Handling**

The implementation must define the delivery queue, retry scheduling, idempotency keys, failure classification and monitoring.

The adopted maximum of three attempts over 24 hours must be configurable rather than hard-coded.

### **12.21.10 Retention and Data Protection**

Referral, delivery, view, forwarding and analytics retention must align with Module 26\.

The system must retain records necessary for attribution, commissions, disputes, fraud prevention and legal obligations while minimising unnecessary personal data retention.

---

## **12.22 Module Dependencies**

Module 12 depends on the following modules:

| Module | Dependency |
| ----- | ----- |
| Module 3 — User Types, Roles and Permissions | Scout eligibility, account restrictions and permissions. |
| Module 4 — Registration, Authentication and Account Management | Authentication, account identity and session handling. |
| Module 5 — Scout Profiles and Scout Account Management | Scout identity and account functionality. |
| Module 8 — Product Listing Management | Product listing status, publication, availability and expiry. |
| Module 9 — Marketplace Discovery, Search and Product Presentation | Product cards, product detail pages and marketplace presentation. |
| Module 10 — Product Purchasing and Buyer Experience | BUY actions, cart, checkout initiation and purchase origin preservation. |
| Module 11 — Scouts List and Invitations | Recipient relationships, invitations, blocking, muting and privacy. |
| Module 13 — Referral Attribution Engine | Attribution eligibility, referral ancestry and protected checkout rules. |
| Module 17 — Commission Calculation Engine | Commission eligibility and distribution. |
| Module 20 — Notifications and Communication | Referral notifications and delivery communications. |
| Module 21 — Trust, Safety, Fraud Prevention and Moderation | Abuse detection, content moderation, reporting and restrictions. |
| Module 22 — Disputes, Complaints and Customer Support | Referral-related complaints and disputes. |
| Module 23 — Analytics, Dashboards and Reporting | Detailed reporting and analytics. |
| Module 26 — Security, Privacy and Access Control | Referral-link security, permissions, data protection and retention. |
| Module 28 — Background Jobs and Automated Processes | Expiry, reminders, delivery retries and analytics processing. |

---

## **12.23 Module-Level Business Rules and Acceptance Principles**

The implementation must satisfy the following principles:

1. Every product referral must have an identifiable originating Scout and product listing.  
2. Product referrals and Scouts List invitations must remain separate processes.  
3. In-app referrals to registered users require an active Scouts List relationship.  
4. External referral links may be shared outside the Scouts List.  
5. A referral operation may target a maximum of 20 recipients.  
6. Multi-recipient referrals must preserve independently identifiable recipient records and outcomes.  
7. Personal referral messages are optional and limited to 250 Unicode characters.  
8. Referral validity is 30 calendar days from creation.  
9. Referral delivery, notification, viewing and purchase attribution must be separately recorded.  
10. Delivery failures must not automatically invalidate successfully created referral records.  
11. Delivery retries must not create duplicate referral events or extend validity.  
12. Opening a referral does not formally establish a Scouts List relationship.  
13. A referral does not reserve product inventory.  
14. A referral does not guarantee product availability, price or commission.  
15. Forwarding an existing referral link does not automatically create a new referral event attributed to the forwarding user.  
16. A Scout who independently refers a product must generate a new referral event identifying that Scout as its origin.  
17. Historical referral records must remain preserved when a product listing expires, is withdrawn or becomes unavailable.  
18. Referral expiry must respect valid attribution protection established through an eligible checkout.  
19. Archiving must not delete or invalidate the underlying referral.  
20. Withdrawal must not silently erase existing protected attribution or financial records.  
21. Referral ancestry and downstream network information must remain subject to the approved privacy restrictions.  
22. Commission calculations must be handled by Module 17 using authoritative attribution records from Module 13\.  
23. Referral analytics must distinguish events, recipients, deliveries, views, purchases and financial outcomes.  
24. Referral-link tokens must be secure, unpredictable and validated server-side.  
25. All material referral status changes and administrative interventions must be auditable.

---

## **Review focus**

Before approving Module 12, pay particular attention to five areas:

1. **External referral links:** How one link behaves when shared with several people, and how each person's activity is recorded without changing the original referrer.  
2. **Referral ancestry:** How a Scout independently creates a new referral after receiving a product referral, without automatically becoming part of the original referral event.  
3. **Forwarding:** Preserving the original referral origin when recipients forward a link.  
4. **Attribution protection:** Ensuring referral withdrawal or expiry does not improperly invalidate a checkout already protected under Module 13\.  
5. **Analytics:** Ensuring referral views, unique recipients, deliveries and qualifying purchases are measured separately.

Adopt the following decisions for all ten outstanding items under **Module 12.21**. The central design principle is that Nairascout should preserve the identity of the original Scout who initiated a referral, even when the referral link is shared repeatedly or accessed by multiple people.

The decisions also distinguish the referral itself from its delivery, recipient interactions, attribution and eventual financial consequences.

# **Decisions for Module 12.21**

## **12.21.1 External Referral Link Recipient Model**

**Decision: Allow one external referral link to be accessed by multiple recipients, while creating recipient-specific interaction records after each person is identified.**

We'll go with a two-level model:

**A. Original referral record**

When a Scout initiates an external referral, Nairascout creates the original referral record containing:

* Originating Scout ID.  
* Product listing ID.  
* Referral event ID.  
* Creation timestamp.  
* Expiry timestamp.  
* Original referral message, if any.  
* Referral channel.  
* Referral status.

This record permanently identifies the original Scout as the referral originator.

**B. Recipient-specific records**

When someone accesses the external link:

1. Nairascout records an anonymous referral visit where appropriate.  
2. If the visitor authenticates or registers, the system identifies the recipient.  
3. It creates or updates a recipient-specific claim/interaction record linked to the original referral.  
4. Subsequent interactions by that recipient are associated with the same recipient record.  
5. A qualifying checkout can reference that recipient's interaction record and the original referral event.

This means one original referral can have several identifiable recipients without creating several independent originating referrals.

**Important safeguards:**

* The original Scout remains the originator.  
* A recipient does not become the originator merely by opening or forwarding the link.  
* One recipient's activity must not overwrite another recipient's activity.  
* Anonymous visits must not automatically become identified recipients.  
* The same authenticated user accessing the link repeatedly must not create duplicate recipient records.  
* Recipient records must not expose other recipients' identities.

**Decision: Adopt this model for MVP.**

## **12.21.2 External Referral Link Reuse**

**Decision: Permit link reuse during its original validity period, but create recipient-specific tracking for authenticated users.**

We'll go with three sharing arrangements:

| Sharing method | Behaviour |
| ----- | ----- |
| Direct in-app referral | One independently identified recipient per referral event. |
| External sharing to a specific person | Generate a recipient-specific link where practical. |
| Copy link/general external sharing | Generate a reusable link that can be accessed by multiple people. |

### **Reusable links**

A reusable external link must:

* Remain valid for the original 30-calendar-day referral period.  
* Preserve the original Scout and product listing.  
* Support multiple recipients.  
* Create separate recipient interaction records after authentication.  
* Preserve the original referral event through forwarding.  
* Stop creating new qualifying referral interactions after expiry or withdrawal.

### **Recipient-specific links**

Where the Scout shares with a known person through a supported mechanism, Nairascout may generate a recipient-specific link.

Such a link should be bound to its intended recipient where the platform has sufficient recipient information.

Forwarding it must not transfer the original referral to the forwarding user.

### **Link restrictions**

Do not make every external referral link single-use.

That would undermine the intended distribution model and make ordinary sharing unnecessarily restrictive.

Instead, control abuse through:

* Secure, unpredictable tokens.  
* Rate limits.  
* Recipient-level deduplication.  
* Expiry enforcement.  
* Abuse detection.  
* Withdrawal and blocking controls.

**Decision: Adopt reusable external links with recipient-specific tracking, supported by recipient-specific links where appropriate.**

## **12.21.3 Referral Event and Recipient Data Model**

**Decision: Use a parent-child referral data model with independently recorded interaction events.**

We'll go with the following conceptual structure:

| Record | Purpose |
| ----- | ----- |
| Referral Operation | Records one action by a Scout to distribute a product referral to one or more recipients. |
| Referral Event | Identifies the originating Scout, product and original referral context. |
| Referral Recipient | Identifies an intended or subsequently identified recipient. |
| Referral Delivery | Records each delivery attempt and its outcome. |
| Referral View | Records qualifying referral-view interactions. |
| Referral Forwarding Event | Records forwarding or sharing activity where detectable. |
| Referral Attribution | Links a qualifying purchase origin to the applicable referral event and recipient context. |

### **Important relationships**

1. One referral operation may contain multiple recipient-specific referral events.  
2. Each referral event must retain its original Scout and product listing.  
3. One referral event may have multiple delivery attempts.  
4. One referral event may have multiple view records.  
5. An external reusable link may have multiple recipient-specific interaction records.  
6. A recipient may interact with the same referral repeatedly without generating duplicate recipient identities.  
7. An attribution record must reference the applicable original referral event.  
8. Forwarding must not automatically create a new originating referral event for the forwarding user.

### **Database design decision**

Use separate PostgreSQL tables or equivalent clearly separated entities for:

* `referral_operations`  
* `referral_events`  
* `referral_recipients`  
* `referral_deliveries`  
* `referral_views`  
* `referral_forwarding_events`  
* `referral_attributions`

These are proposed names, not mandatory final database identifiers.

Use foreign keys, unique constraints, transaction boundaries and idempotency controls to prevent duplicate records and inconsistent relationships.

**Important:** Module 13 must define the final attribution relationship and checkout references. Module 12 should preserve the necessary referral records without independently deciding the final commission outcome.

**Decision: Adopt the parent-child model and keep the conceptual records separate.**

## **12.21.4 Referral Status Model**

**Decision: Use five independent status dimensions rather than one combined referral status.**

A single status field would become difficult to maintain because a referral can be delivered, viewed, attributed to a checkout and eventually result in a completed purchase at different times.

We'll go with the following:

### **A. Referral lifecycle status**

| Status | Meaning |
| ----- | ----- |
| `ACTIVE` | Referral is valid and available for eligible interactions. |
| `WITHDRAWN` | Initiating Scout has withdrawn the referral. |
| `EXPIRED` | Referral validity period has ended. |
| `RESTRICTED` | Referral has been restricted by an authorised platform process. |

### **B. Delivery status**

| Status | Meaning |
| ----- | ----- |
| `PENDING` | Delivery is awaiting processing. |
| `DELIVERED` | Successfully made available through the intended channel. |
| `FAILED` | Delivery failed after applicable attempts. |
| `CANCELLED` | Delivery was cancelled because of withdrawal or another valid restriction. |
| `NOT_APPLICABLE` | No platform delivery is required, such as a user copying an external link. |

Delivery attempts should also retain their individual outcomes.

### **C. Viewing status**

| Status | Meaning |
| ----- | ----- |
| `NOT_VIEWED` | No qualifying view recorded. |
| `VIEWED` | At least one qualifying view recorded. |

The underlying view events must retain their own timestamps and viewer references.

### **D. Attribution status**

| Status | Meaning |
| ----- | ----- |
| `NOT_ESTABLISHED` | No purchase attribution has been established. |
| `CANDIDATE` | Referral is associated with a potential purchase origin awaiting validation. |
| `PROTECTED` | Attribution is protected by an eligible checkout. |
| `CONFIRMED` | Attribution has been confirmed against a qualifying purchase. |
| `RELEASED` | A previously protected attribution has been released under the approved rules. |
| `INVALIDATED` | Attribution was rejected or invalidated through an authorised process. |

### **E. Purchase status**

This should be sourced from the relevant order and payment records rather than maintained as an independent authoritative referral status.

The referral interface may display derived labels such as:

* No purchase.  
* Checkout initiated.  
* Payment pending.  
* Purchase confirmed.  
* Purchase cancelled.  
* Refunded.  
* Partially refunded.

**Important distinction:** A referral can remain `ACTIVE` while its delivery status is `DELIVERED`, its viewing status is `VIEWED`, and its attribution status is `NOT_ESTABLISHED`.

The five dimensions must not overwrite one another.

**Decision: Adopt these independent status dimensions.**

## **12.21.5 Referral Eligibility for Out-of-Stock Products**

**Decision: Permit referrals for published products that are temporarily out of stock, provided the listing remains otherwise eligible.**

This is commercially useful because a Scout may still recommend a product that is temporarily unavailable.

However, the platform must distinguish between:

* A published product that is temporarily out of stock.  
* A temporarily unavailable listing.  
* A suspended listing.  
* An expired listing.  
* A withdrawn listing.  
* A discontinued product.

### **Rules**

1. A published `OUT_OF_STOCK` product may be referred.  
2. The referral interface must display an out-of-stock indicator.  
3. The product detail page must clearly communicate that the product cannot currently be purchased.  
4. The BUY action must be disabled while stock is unavailable.  
5. A referral must not reserve inventory.  
6. A referral must not guarantee future stock availability.  
7. If the product becomes available again before referral expiry, the recipient may purchase it subject to normal eligibility checks.  
8. A suspended, withdrawn, expired or discontinued listing must not be eligible for new referrals.  
9. Existing referral records must remain preserved when product availability changes.

**Decision: Adopt.**

## **12.21.6 Referral Withdrawal Permissions**

**Decision: Allow the initiating Scout to withdraw an eligible referral, but do not allow withdrawal to erase an established commercial event.**

### **A. Withdrawal permissions**

The initiating Scout may withdraw a referral while it is active.

The recipient must not be able to withdraw another Scout's original referral.

Administrators may restrict referrals under authorised Trust and Safety or operational procedures.

### **B. Withdrawal consequences**

| Referral condition | Withdrawal behaviour |
| ----- | ----- |
| Created but not delivered | Cancel pending delivery and withdraw referral. |
| Delivered but not viewed | Withdraw referral and invalidate its link for new qualifying interactions. |
| Viewed | Withdraw referral; preserve view history. |
| Forwarded | Withdraw original referral; forwarded links become ineligible for new interactions. |
| Checkout initiated, attribution not yet protected | Apply Module 13's checkout and attribution validation rules. |
| Checkout has protected attribution | Preserve the applicable protection; withdrawal must not silently erase it. |
| Purchase confirmed | Preserve attribution, order and commission records. |
| Purchase refunded | Preserve the original attribution and purchase history alongside the refund record. |

### **C. Withdrawal after purchase**

Once a qualifying purchase has been confirmed, the initiating Scout must not be able to erase the referral's commercial history by withdrawing it.

Withdrawal must not:

* Delete a confirmed purchase.  
* Reverse a valid attribution automatically.  
* Cancel a completed order.  
* Remove earned commissions without an authorised financial adjustment.  
* Alter the original referral ancestry.

### **D. Administrative withdrawal**

An administrator may restrict or withdraw a referral for legitimate reasons such as fraud, abuse, prohibited content or legal compliance.

The action must include:

* Reason.  
* Authorised actor.  
* Timestamp.  
* Relevant evidence or case reference.  
* Audit history.

Any effect on existing attribution or financial records must follow the appropriate controlled process.

**Decision: Adopt these withdrawal rules.**

## **12.21.7 Referral Analytics Qualification**

**Decision: Adopt event-based analytics with explicit definitions and deduplication rules.**

This is important because referral activity can otherwise be overstated by repeated page openings, automated link previews or delivery retries.

### **A. Qualifying referral view**

A qualifying view should occur when a human visitor actually opens the referral's product experience.

The system should exclude:

* Automated email security scanners.  
* Messaging-app link previews.  
* Search-engine crawlers.  
* Known bots.  
* Automated monitoring requests.  
* Background requests that do not represent a human viewing the referral.

### **B. Distinct views**

For authenticated users:

* Count a referral event as opened when the user first qualifies as having viewed it.  
* Repeated views by the same user must not increase the distinct opened-referral-event count.  
* Preserve individual view events where needed for audit and behavioural analysis.

For anonymous visitors:

* Use privacy-preserving session identifiers where permitted.  
* Deduplicate repeated views within a defined session window.  
* Do not treat anonymous sessions as verified unique individuals.  
* Do not expose anonymous visitor identity to Scouts.

### **C. Recommended deduplication window**

For aggregate view analytics, use a **30-minute inactivity-based session window**.

Repeated requests within the same active session should not create additional distinct views.

A new qualifying session may be counted after 30 minutes of inactivity, but the same authenticated user must still count only once as a distinct viewer for the same referral event.

### **D. Referral open rate**

Retain the already approved definition:

**Distinct opened referral events ÷ successfully delivered referral events × 100\.**

For reusable external links, count a referral event as opened when at least one qualifying human view is recorded.

Do not count every person who receives or opens a shared link as a separate originating referral event.

### **E. Referral purchase conversion rate**

Retain:

**Qualifying referral-generated purchases ÷ successfully delivered referral events × 100\.**

For external links, the denominator must not be inflated by counting anonymous link visits as separate successful deliveries.

Where recipient-level delivery cannot be established, the system must label the metric appropriately rather than presenting an invented recipient count.

### **F. Purchase and refund reporting**

Analytics must distinguish:

* Gross referral-generated merchandise sales.  
* Eligible merchandise sales value.  
* Confirmed purchases.  
* Cancelled purchases.  
* Fully refunded purchases.  
* Partially refunded purchases.  
* Net eligible merchandise sales after refunds.

Commission reporting must use authoritative Module 17 records.

### **G. Delayed attribution**

A purchase may be confirmed after the original referral has been delivered or viewed.

Analytics must therefore support historical updates when attribution is confirmed later.

Such updates must not create duplicate purchases or duplicate commissions.

**Decision: Adopt these definitions and the 30-minute analytics session window.**

## **12.21.8 Referral Message Moderation**

**Decision: Use automated checks for all messages, supplemented by risk-based human moderation.**

Every personal referral message should pass basic automated validation before delivery.

### **A. Automated checks**

Check for:

* Prohibited or unlawful content.  
* Threats and harassment.  
* Impersonation.  
* Deceptive or materially misleading claims.  
* Malicious URLs.  
* Repetitive spam.  
* Attempts to evade platform restrictions.  
* Suspicious content patterns.

### **B. Moderation outcomes**

We'll go with four possible outcomes:

| Outcome | Behaviour |
| ----- | ----- |
| `APPROVED` | Message may be delivered. |
| `BLOCKED` | Message is rejected and cannot be delivered. |
| `REVIEW_REQUIRED` | Referral message is held for human review. |
| `REDACTED` | Prohibited content is removed where the remaining message can safely be delivered. |

### **C. Human review triggers**

Refer messages for review where there are credible indicators of:

* Harassment or threats.  
* Fraudulent claims.  
* Impersonation.  
* Malicious links.  
* Repeated abuse.  
* Coordinated spam.  
* Serious policy violations.

Routine manual review of every message is unnecessary.

### **D. Reporting**

Recipients must be able to report inappropriate referral messages.

Reports must be handled through Module 21, with appropriate confidentiality and access restrictions.

### **E. Repeated abuse**

Repeated violations may result in:

* Message restrictions.  
* Temporary referral restrictions.  
* Account-level restrictions.  
* Suspension where justified by the severity or repetition of violations.

Actions must be proportionate, documented and appealable where applicable.

**Decision: Adopt.**

## **12.21.9 Delivery Retry and Failure Handling**

**Decision: Use a persistent asynchronous delivery queue with idempotent processing.**

Delivery must not depend on the user's browser remaining open after a referral has been successfully submitted.

### **A. Delivery processing**

The system should:

1. Create the referral record.  
2. Create the applicable delivery task.  
3. Commit the records transactionally.  
4. Process the delivery task asynchronously.  
5. Record the result.  
6. Schedule an eligible retry where necessary.  
7. Update the relevant delivery status.

### **B. Retry policy**

Retain the adopted maximum of three attempts over 24 hours:

| Attempt | Timing |
| ----- | ----- |
| Initial attempt | Immediately or as soon as processing permits. |
| First retry | Approximately 30 minutes later. |
| Second retry | Approximately 6 hours after the first retry. |

The intervals must be configurable.

### **C. Failure classification**

Distinguish:

**Transient failures**

* Temporary provider outage.  
* Network interruption.  
* Temporary service unavailability.  
* Rate limiting.

These may be retried.

**Permanent failures**

* Invalid destination.  
* Rejected recipient address.  
* Invalid or revoked delivery credentials.  
* Unsupported delivery method.  
* Permanently rejected message.

These should not be retried indefinitely.

### **D. Idempotency**

Each delivery operation must have a unique idempotency key.

A repeated task execution must not create:

* Duplicate referral events.  
* Duplicate recipient records.  
* Duplicate notifications.  
* Multiple successful delivery records for one logical delivery.

### **E. Monitoring**

Operations must be able to monitor:

* Pending delivery tasks.  
* Failed deliveries.  
* Retry counts.  
* Queue delays.  
* Provider errors.  
* Permanently failed tasks.  
* Delivery success rates.

### **F. In-app delivery**

In-app referral availability should be treated independently from email notification success.

An email failure must not undo a referral already successfully made available in the recipient's in-app inbox.

**Decision: Adopt.**

## **12.21.10 Retention and Data Protection**

**Decision: Apply differentiated retention based on the purpose and legal significance of each record. Do not apply one universal retention period to all referral data.**

Referral records can have financial and legal significance. At the same time, raw viewing and delivery logs may contain information that should not be retained indefinitely.

I recommend the following approach:

| Record category | Retention approach |
| ----- | ----- |
| Original referral events | Preserve while required for referral ancestry, attribution, financial, dispute, fraud and legal purposes. |
| Recipient records | Preserve while required for attribution, relationship history, dispute and audit purposes; minimise personal data. |
| Delivery records | Retain for operational monitoring, complaints, abuse investigation and audit. |
| Referral view events | Retain detailed events for a limited operational period; retain aggregated metrics where appropriate. |
| Forwarding events | Retain while necessary for attribution integrity, abuse investigation and analytics. |
| Attribution records | Preserve for as long as required by associated order, commission, refund, dispute and financial records. |
| Referral messages | Retain while necessary for referral history, complaints, moderation and disputes; apply deletion/anonymisation rules thereafter. |
| Security and moderation records | Retain according to investigation, appeal, fraud prevention and legal requirements. |

### **Proposed operational retention defaults**

For planning purposes, I recommend:

* Detailed referral-view and anonymous session logs: **12 months**.  
* Delivery and operational diagnostic logs: **12 months**.  
* Referral message content: retain while the referral is operational and for up to **24 months after expiry or withdrawal**, unless a legitimate legal, financial, dispute or investigation requirement justifies longer retention.  
* Referral event and attribution records: retain as long as necessary to support associated commercial and legal records.

These are proposed platform retention defaults, not claims about statutory Nigerian retention periods.

### **Additional safeguards**

1. Store the minimum personal information necessary.  
2. Do not expose private contact details through referral records.  
3. Restrict administrative access by role and purpose.  
4. Audit access to sensitive referral information.  
5. Apply deletion or anonymisation when detailed personal data is no longer necessary.  
6. Preserve records subject to legal holds, disputes, investigations or financial obligations.  
7. Ensure account closure does not erase records needed for legitimate commercial purposes.  
8. Define final retention periods in Module 26 following legal and privacy review.

**Decision: Adopt the differentiated retention model, with the proposed 12-month and 24-month defaults subject to Module 26 and legal confirmation.**

---

# **Summary of decisions**

| Section | Decision | Proposed scope |
| ----- | ----- | ----- |
| 12.21.1 | Reusable external links with recipient-specific records after identification. | MVP |
| 12.21.2 | Permit link reuse; support recipient-specific links where appropriate. | MVP |
| 12.21.3 | Parent-child referral data model with separate interaction and attribution records. | MVP |
| 12.21.4 | Five independent status dimensions. | MVP |
| 12.21.5 | Permit referrals for published out-of-stock products. | MVP |
| 12.21.6 | Allow withdrawal but preserve protected attribution and commercial history. | MVP |
| 12.21.7 | Event-based analytics, deduplication and bot filtering; 30-minute session window. | MVP |
| 12.21.8 | Automated message checks and risk-based human moderation. | MVP |
| 12.21.9 | Asynchronous delivery queue, three attempts over 24 hours, configurable. | MVP |
| 12.21.10 | Differentiated retention; 12-month operational logs and proposed 24-month message retention, subject to legal review. | MVP, subject to Module 26 |

## **Three architectural decisions to preserve**

**1\. One original referral can reach many people without changing its origin.**

This is fundamental to Nairascout's referral-network model. A forwarded link should preserve the original Scout's identity rather than automatically crediting the person who forwarded it.

**2\. Referral status, recipient status, delivery, viewing and attribution must be separate.**

This prevents inconsistencies when a referral is forwarded, withdrawn, viewed, used to initiate checkout or associated with a purchase.

**3\. Module 13 must own the final attribution decision.**

Module 12 records referral distribution and interactions. Module 13 determines whether a referral qualifies as a purchase origin, whether attribution is protected, and how the referral ancestry is established. Module 17 then calculates commissions.

This separation will prevent the referral-management module from becoming an independent attribution or financial engine.

Are our decisions for Module 12.21 aligned with the five areas in this \#\# Review focus?:

1. External referral links: How one link behaves when shared with several people, and how each person's activity is recorded without changing the original referrer.  
2. Referral ancestry: How a Scout independently creates a new referral after receiving a product referral, without automatically becoming part of the original referral event.  
3. Forwarding: Preserving the original referral origin when recipients forward a link.  
4. Attribution protection: Ensuring referral withdrawal or expiry does not improperly invalidate a checkout already protected under Module 13\.  
5. Analytics: Ensuring referral views, unique recipients, deliveries and qualifying purchases are measured separately.

**Yes, they are aligned with the five focus areas, but I would strengthen two areas before treating the decisions as complete: referral ancestry and the distinction between forwarding an existing referral and independently creating a new referral.**

Here is how the decisions map to your five review areas.

| Review focus | Relevant Module 12.21 sections | Alignment |
| ----- | ----- | ----- |
| 1\. External referral links | 12.21.1, 12.21.2 and 12.21.3 | Fully aligned |
| 2\. Referral ancestry | 12.21.3, with supporting rules in 12.21.4 and 12.21.6 | Partially addressed; needs an explicit rule |
| 3\. Forwarding | 12.21.1, 12.21.2 and 12.21.6 | Fully aligned |
| 4\. Attribution protection | 12.21.4 and 12.21.6 | Fully aligned |
| 5\. Analytics | 12.21.3 and 12.21.7 | Fully aligned |

### **1\. External referral links — Fully aligned**

The decisions establish that:

* One reusable external link can reach multiple people.  
* Each authenticated recipient gets an independent recipient record.  
* Repeated visits by the same authenticated recipient do not create duplicate recipient identities.  
* Anonymous visits are not automatically treated as identified recipients.  
* The original Scout remains the referral originator.

This directly addresses the first review focus.

### **2\. Referral ancestry — Needs one explicit addition**

The decisions establish that forwarding does not automatically make someone a new referrer. However, they should more explicitly distinguish two situations:

**Situation A: Forwarding an existing referral**

Scout A refers a product to Scout B. Scout B forwards A's existing referral link to Scout C.

Scout A remains the original referrer. Scout B does not automatically become a new referrer merely by forwarding the link.

**Situation B: Independently creating a new referral**

Scout A refers a product to Scout B. Scout B opens the product and independently selects SHARE to share it with Scout C.

This creates a new referral event initiated by Scout B.

The system should preserve both referral events and their relationship where applicable.

Add this explicit rule:

A Scout who receives a product referral may independently initiate a new referral for the same product. The new referral must identify that Scout as its originating Scout and must be recorded as a separate referral event. Where the new referral is legitimately derived from an earlier referral, the system must preserve the relevant referral ancestry relationship without treating the new referral as a forwarding event or overwriting the original referral.

This distinction is particularly important to Nairascout's multi-level referral model.

### **3\. Forwarding — Fully aligned**

The decisions preserve the original referral origin when a link is forwarded.

They also ensure that:

* Forwarding does not create a new originating referral event.  
* The original expiry remains applicable.  
* Withdrawal invalidates further eligible use of the original referral.  
* The forwarding Scout does not automatically acquire referral ancestry or commission entitlement.

This is consistent with the approved Blueprint.

### **4\. Attribution protection — Fully aligned**

The decisions explicitly protect checkout attribution already established under Module 13\.

In particular:

* Withdrawal must not silently invalidate protected attribution.  
* Referral expiry must not automatically terminate a protected checkout.  
* Confirmed purchases and their financial records must remain intact.  
* Referral withdrawal cannot be used to erase an existing commercial event.

Module 13 remains authoritative for the final attribution decision.

### **5\. Analytics — Fully aligned**

The decisions separate:

* Referral events.  
* Unique recipients.  
* Successful deliveries.  
* Referral views.  
* Qualifying purchases.  
* Eligible merchandise sales.  
* Commission outcomes.

They also address:

* Repeated views.  
* Anonymous visitors.  
* Automated link previews.  
* Bot filtering.  
* Partial delivery.  
* Delayed attribution.  
* Refunds and cancellations.

This is the correct foundation for reliable referral analytics.

---

## **Final resolution**

Retain all the Module 12.21 decisions, with one additional explicit requirement under **12.21.3 — Referral Event and Recipient Data Model**:

**Independent referral creation must be distinguishable from forwarding.**

The system must recognise three different events:

1. **Original referral:** Scout A initiates a referral.  
2. **Forwarding:** Scout B shares Scout A's existing referral link. Scout A remains the originator.  
3. **Independent referral:** Scout B independently initiates a new referral. Scout B becomes the originator of that new referral, while the relevant earlier referral ancestry is preserved where applicable.

This closes the main conceptual gap.

With that addition, the decisions cover all five review areas and provide a coherent foundation for Module 12 and the subsequent Module 13 — Referral Attribution Engine.

