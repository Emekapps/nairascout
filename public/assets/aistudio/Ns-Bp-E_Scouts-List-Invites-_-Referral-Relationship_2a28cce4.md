# **NAIRASCOUT BLUEPRINT**

# **PART E — SCOUTS LIST, INVITATIONS AND REFERRAL RELATIONSHIPS**

Part E establishes the relationship infrastructure that enables Nairascout's referral economy. It distinguishes between having someone in your Scouts List and sending that person a particular product.

## **E1. Purpose and Scope**

### **E1.1. Purpose**

This part defines the Scouts List and the relationship-management functionality that allows Scouts to build and maintain their personal networks on Nairascout.

It establishes:

* The purpose and structure of a Scouts List.  
* The distinction between inviting someone and referring a product.  
* Sending and receiving Scouts List invitations.  
* Invitation acceptance and rejection.  
* Withdrawal of pending invitations.  
* Invitation expiry.  
* Managing existing Scouts List contacts.  
* Removing contacts.  
* Blocking and reporting users.  
* Controls over invitation receipt.  
* Controls over unwanted product referrals.  
* Privacy and visibility of referral relationships.  
* The relationship between Scouts Lists and product referral events.

### **E1.2. Relationship with Other Parts**

Part E shall operate consistently with:

* Part A — Product Foundation and Strategic Direction.  
* Part B — Users, Accounts, Roles and Permissions.  
* Part C — Seller Plans, Subscriptions and Commercial Entitlements.  
* Part D — Product Listings and Marketplace.

Part E defines the personal relationship infrastructure through which Scouts may distribute products.

The actual product referral event, referral ancestry, attribution and commission rules shall be governed by the Referral Management and Referral Attribution parts.

### **E1.3. Fundamental Principle**

A Scouts List is a personal network of Nairascout users whom a Scout may wish to share products with.

Membership in someone's Scouts List does not automatically mean that the person has received, accepted or participated in a product referral.

A Scouts List relationship and a product referral event are separate records with separate purposes.

---

## **E2. The Scouts List**

### **E2.1. Definition**

Every Scout shall have a personal Scouts List.

The Scouts List contains Nairascout users with whom the Scout has established an accepted contact relationship.

It serves as the Scout's personal network for product referrals.

### **E2.2. Purpose**

The Scouts List enables a Scout to:

* Identify people they may wish to share products with.  
* Select recipients when referring products.  
* Manage their referral contacts.  
* Discover relevant products to share with their contacts.  
* Maintain an organised network of potential product recipients.

### **E2.3. Personal Ownership**

Each Scout's Scouts List shall be associated with that Scout's user identity.

The list shall not be treated as a public directory of the Scout's personal relationships.

### **E2.4. Contact Independence**

A Scouts List contact is an independent Nairascout user.

Adding someone to a Scouts List shall not:

* Make that person a subordinate.  
* Give the inviting Scout control over that person's account.  
* Grant access to the person's private information.  
* Grant access to their Scouts List.  
* Grant access to their private referral history.  
* Create an employment, agency or business relationship.  
* Guarantee that the person will accept future product referrals.

### **E2.5. Multiple Scouts Lists**

A Nairascout user may appear in the Scouts Lists of multiple other users.

A user's appearance in one Scout's list shall not automatically establish a relationship with another Scout.

### **E2.6. Relationship Direction**

The platform shall preserve the identity of the user who initiated an invitation and the user who accepted it.

The detailed treatment of reciprocal contact relationships shall be finalised separately where necessary.

---

## **E3. Distinction Between INVITE and SHARE**

### **E3.1. Fundamental Distinction**

Nairascout shall maintain two distinct actions:

**INVITE** — Add someone to your Scouts List.

**SHARE** — Send a specific product to someone.

These actions shall not be used interchangeably.

### **E3.2. INVITE**

The INVITE action initiates a Scouts List invitation.

Its purpose is to establish a reusable contact relationship.

An invitation does not relate to any particular product.

### **E3.3. SHARE**

The SHARE action initiates a product-specific referral.

It allows a Scout to select a product and send it to an eligible recipient.

A product referral creates a referral event with its own identity and referral ancestry.

### **E3.4. Invitation Acceptance**

Accepting a Scouts List invitation establishes a reusable contact relationship.

It does not:

* Create a product referral.  
* Establish referral ancestry for a product.  
* Generate commission eligibility.  
* Constitute a purchase.  
* Require the recipient to refer products.  
* Require the recipient to buy products.

### **E3.5. Product Referral Acceptance**

Receiving a product referral shall not automatically add the sender to the recipient's Scouts List.

Likewise, receiving a product referral shall not obligate the recipient to refer the product further.

The product referral process shall remain separate from the Scouts List invitation process.

### **E3.6. Interface Terminology**

The platform shall use the following terminology consistently:

| Action | Label | Purpose |
| ----- | ----- | ----- |
| Establish a reusable contact relationship | INVITE | Add someone to your Scouts List. |
| Distribute a product | SHARE | Send a product to someone. |

The interface shall not use INVITE as a substitute for SHARE or vice versa.

---

## **E4. Sending Scouts List Invitations**

### **E4.1. Invitation Initiation**

A Scout shall be able to initiate an invitation to another eligible Nairascout user.

The invitation process shall identify:

* The inviting Scout.  
* The intended recipient.  
* The invitation creation time.  
* The invitation status.  
* The applicable expiry information.

### **E4.2. Invitation Notification**

The recipient shall receive an appropriate notification that another Nairascout user wishes to add them to their Scouts List.

The notification shall identify the inviting user using the platform's permitted public identity information.

### **E4.3. Pending Invitations**

An invitation that has been sent but not yet accepted or rejected shall have a pending status.

Pending invitations shall be visible in the appropriate invitation-management interface.

### **E4.4. Duplicate Invitations**

The platform shall prevent unnecessary duplicate pending invitations between the same two users.

Where a pending invitation already exists, the system should communicate its current status instead of creating another equivalent pending invitation.

### **E4.5. Invitation Withdrawal**

The inviting Scout shall be able to withdraw an invitation that remains pending.

Once withdrawn, the invitation shall no longer be available for acceptance.

### **E4.6. Invitation Limits**

The platform should implement reasonable invitation-rate controls to prevent:

* Automated invitation abuse.  
* Excessive unsolicited invitations.  
* Spam.  
* Harassment.  
* Attempts to circumvent recipient preferences.

Exact numerical limits remain to be specified.

---

## **E5. Receiving and Responding to Invitations**

### **E5.1. Invitation Inbox**

Each Scout shall have access to an invitation-management interface showing received Scouts List invitations.

The interface shall distinguish:

* Pending invitations.  
* Accepted invitations.  
* Rejected invitations.  
* Withdrawn invitations.  
* Expired invitations.

Historical invitation records shall be handled according to the platform's data-retention policy.

### **E5.2. Invitation Acceptance**

The recipient may accept a pending invitation.

Acceptance shall establish the reusable Scouts List contact relationship defined in this part.

The system shall record:

* Inviting user.  
* Accepting user.  
* Invitation identifier.  
* Acceptance timestamp.  
* Resulting relationship status.

### **E5.3. Invitation Rejection**

The recipient may reject a pending invitation.

Rejection shall prevent that invitation from establishing a Scouts List relationship.

The platform shall record the rejection event.

The inviting Scout shall not receive unnecessary private information about the recipient's reasons for rejection.

### **E5.4. No Automatic Acceptance**

An invitation shall not be treated as accepted merely because:

* The recipient viewed the notification.  
* The recipient opened the invitation.  
* The recipient viewed the inviting Scout's profile.  
* The recipient received a product referral from the inviting Scout.  
* The recipient interacted with another feature of Nairascout.

Explicit acceptance shall be required.

### **E5.5. No Obligation to Accept**

A recipient shall not be required to accept any invitation.

The recipient may ignore, reject or otherwise manage invitations according to the available controls.

### **E5.6. Invitation Expiry**

Pending invitations shall be subject to an expiry mechanism.

The exact invitation expiry period shall be configurable.

The default expiry duration remains to be determined.

Once an invitation expires, it shall no longer be accepted as an active pending invitation.

### **E5.7. Reinvitation**

The platform shall distinguish a new invitation from a previously withdrawn, rejected or expired invitation.

Any reinvitation rules shall respect recipient preferences, invitation-rate limits and anti-harassment controls.

Repeated invitations shall not be used to circumvent a recipient's refusal or restrictions.

---

## **E6. Managing Scouts List Contacts**

### **E6.1. Scouts List Interface**

Each Scout shall have a Scouts List interface.

It shall provide a manageable view of accepted contacts.

At minimum, it should display:

* Contact's public profile information.  
* Contact's profile image, where available.  
* Contact's relevant public identity details.  
* Relationship status.  
* Available relationship-management actions.

### **E6.2. Contact Search**

A Scout should be able to search their Scouts List.

Search shall enable the Scout to locate a contact when selecting recipients for product referrals.

### **E6.3. Contact Removal**

A Scout shall be able to remove an existing contact from their Scouts List.

Removal shall terminate the active reusable contact relationship for the user initiating the removal.

### **E6.4. Consequences of Removal**

Following removal:

* The removed contact shall no longer appear as an active contact in the removing Scout's Scouts List.  
* The removing Scout shall not be able to initiate new product referrals to that person through the removed relationship.  
* The historical relationship record shall be preserved where required for auditability.  
* Existing referral events shall not be erased.  
* Existing referral ancestry shall not be rewritten.  
* Legitimate accrued commissions shall not be erased.  
* Existing orders shall not be invalidated.

### **E6.5. Removal and Reciprocal Relationships**

The platform shall preserve the distinction between the relationship maintained by one Scout and any relationship maintained independently by the other Scout.

The exact treatment of reciprocal Scouts List relationships following removal shall be specified in the final relationship model.

### **E6.6. Re-establishing a Removed Relationship**

A removed contact relationship shall not automatically become active again.

A new invitation and acceptance shall be required where the applicable relationship rules permit re-establishment.

---

## **E7. Invitation Receipt Preferences**

### **E7.1. Recipient Control**

Every Scout shall have control over whether they receive Scouts List invitations.

### **E7.2. Invitation Preferences**

The platform shall provide a setting through which a Scout can control invitation receipt.

At minimum, the platform shall support:

* Receiving invitations.  
* Restricting or disabling new Scouts List invitations.

### **E7.3. Effect of Disabling Invitations**

Where a Scout disables invitation receipt, the platform shall prevent new invitations from being initiated or delivered to that user, subject to any narrowly defined administrative or safety exceptions.

### **E7.4. Existing Pending Invitations**

The treatment of invitations already pending when a recipient changes their invitation preferences shall be clearly defined by the platform.

The system shall not silently treat a pending invitation as accepted.

### **E7.5. Preference Enforcement**

Invitation preferences shall be enforced server-side.

A user shall not be able to bypass another user's invitation preferences through alternative interface routes or direct API requests.

---

## **E8. Product Referral Receipt Controls**

### **E8.1. Separate from Invitation Preferences**

Scouts List invitation preferences and product referral receipt preferences shall be separate controls.

A Scout may wish to:

* Receive Scouts List invitations but limit product referrals.  
* Receive product referrals but disable new Scouts List invitations.  
* Mute referrals from particular users.  
* Block particular users.

### **E8.2. Referral Receipt Preferences**

The platform shall support controls that allow a Scout to manage unwanted product referrals.

At minimum, a Scout shall be able to mute product referrals from a particular user.

### **E8.3. Muting a Scout**

When a Scout mutes another user:

* Product referral notifications from the muted user shall be suppressed according to the applicable mute settings.  
* The muted user shall not be automatically notified that they have been muted.  
* The mute shall not rewrite historical referral records.  
* The mute shall not erase existing referral ancestry.  
* The mute shall not reverse legitimate financial entitlements.

The exact distinction between suppressing notifications and preventing delivery of new referrals shall be defined in the referral-management implementation.

### **E8.4. Referral Communication Controls**

The platform shall support reasonable controls against unwanted referral communication.

These controls shall be designed to prevent:

* Repeated unsolicited product referrals.  
* Referral spam.  
* Harassment.  
* Automated referral abuse.  
* Attempts to evade recipient preferences.

### **E8.5. Optional Personal Message**

Where permitted, a Scout may attach a personal message to a product referral.

The message shall remain associated with that particular referral event.

It shall not be treated as a separate Scouts List invitation.

---

## **E9. Blocking and Reporting**

### **E9.1. Blocking**

A Scout shall be able to block another user.

Blocking shall provide a stronger relationship restriction than muting.

### **E9.2. Purpose of Blocking**

Blocking shall help users protect themselves from:

* Harassment.  
* Unwanted contact.  
* Persistent unsolicited referrals.  
* Abuse.  
* Other inappropriate interactions.

### **E9.3. Minimum Blocking Requirement**

The platform shall prevent a blocked user from using ordinary relationship functionality to initiate prohibited interactions with the blocking user.

Blocking shall be enforced server-side.

### **E9.4. Historical Records**

Blocking shall not:

* Delete historical referral events.  
* Rewrite referral ancestry.  
* Delete completed orders.  
* Erase legitimate accrued commissions.  
* Remove financial audit records.

### **E9.5. Existing Relationships and Referrals**

The precise effect of blocking on:

* Existing Scouts List relationships.  
* Previously received product referrals.  
* Pending product referrals.  
* Existing checkout sessions.  
* Other shared interactions.

shall be defined in the final blocking policy.

The platform must preserve historical and financial integrity regardless of the blocking outcome.

### **E9.6. Reporting**

A Scout shall be able to report another user for inappropriate behaviour.

The reporting mechanism shall support reports concerning:

* Harassment.  
* Spam.  
* Abusive invitations.  
* Unwanted referral solicitation.  
* Fraudulent activity.  
* Impersonation.  
* Other platform-policy violations.

### **E9.7. Report Submission**

A report should capture:

* Reporting user.  
* Reported user.  
* Report category.  
* Relevant description.  
* Related invitation or referral identifier, where applicable.  
* Submission timestamp.  
* Supporting evidence, where available.

### **E9.8. Report Review**

Reports shall be routed to the appropriate moderation or trust-management workflow.

The platform shall support:

* Report review.  
* Investigation.  
* Administrative notes.  
* Decision recording.  
* Appropriate enforcement actions.  
* Audit history.

### **E9.9. Confidentiality**

Reports shall not be publicly visible.

The reported user shall not automatically receive the reporting user's private information merely because a report has been submitted.

---

## **E10. Scouts List Privacy and Relationship Visibility**

### **E10.1. Personal Relationship Privacy**

A Scout's Scouts List shall be treated as private relationship information.

The platform shall not expose a user's complete Scouts List to unrelated users.

### **E10.2. No Automatic Access to Another User's Network**

Being on another Scout's Scouts List shall not grant access to:

* The other Scout's complete contact list.  
* Their private referral relationships.  
* Their private conversations.  
* Their downstream referral network.  
* Their individual transaction records.

### **E10.3. Search Result Privacy**

Search results may display permitted aggregate statistics.

They shall not reveal:

* Downstream buyer names.  
* Private contact details.  
* Private conversations.  
* Individual referral histories.  
* Private transaction details.

### **E10.4. Aggregate Statistics**

The platform may display privacy-preserving aggregate statistics associated with a Scout.

Approved definitions include:

**Working with:** The number of distinct product referral chains in which the Scout participated.

**Total sold:** The number of units from completed, non-reversed purchases attributable to those chains in which the Scout qualified for commission.

### **E10.5. No Double Counting**

A sale shall not be counted multiple times merely because several Scouts in the same referral chain can see it in their respective aggregate statistics.

The underlying transaction shall remain uniquely identifiable.

### **E10.6. Relationship Confidentiality**

A Scout shall not be able to use the Scouts List feature to discover another user's private network or reconstruct private downstream relationships.

---

## **E11. Relationship and Referral Record Integrity**

### **E11.1. Separate Relationship and Referral Records**

The platform shall maintain separate records for:

* Scouts List invitations.  
* Accepted contact relationships.  
* Contact removals.  
* Muting actions.  
* Blocking actions.  
* Reports.  
* Product referral events.

### **E11.2. Invitation Does Not Create Referral Ancestry**

An accepted Scouts List invitation shall not create a referral relationship for any product.

Referral ancestry shall only be established through valid product referral events.

### **E11.3. Product Referral Does Not Require a New Invitation**

A valid product referral shall not require a new Scouts List invitation every time a product is shared with an existing eligible contact.

The accepted contact relationship provides the reusable relationship foundation.

### **E11.4. Independent Referral Paths**

Different product referral paths shall remain independent.

The same recipient may receive the same product through different Scouts and different referral ancestries.

Each valid referral event shall preserve its own ancestry.

### **E11.5. Duplicate Referral Prevention**

Repeated referrals of the same product through the same Scout and the same ancestry shall not create artificial new referral events.

A different upstream ancestry may create a distinct referral event.

### **E11.6. Circular Referral Prevention**

The platform shall reject circular referral paths.

The referral system shall prevent a referral network from being manipulated to create artificial circular relationships.

### **E11.7. External Referral Links**

Where a product referral is distributed through an external link, the referral event and its ancestry shall be preserved through the applicable registration and checkout process.

An external referral recipient shall not be required to be an existing Scouts List contact before opening a valid referral link.

The detailed external referral process shall be defined in the Referral Management and Referral Attribution parts.

---

## **E12. Notifications and Communication**

### **E12.1. Invitation Notifications**

The platform shall notify users about relevant Scouts List invitation events.

These include:

* New received invitations.  
* Invitation acceptance.  
* Invitation rejection, where applicable.  
* Invitation withdrawal.  
* Invitation expiry, where appropriate.

### **E12.2. Referral Notifications**

Product referral notifications shall be handled separately from Scouts List invitation notifications.

The platform shall support in-app product referral notifications and configurable email notifications.

### **E12.3. Notification Preferences**

Users shall be able to manage applicable communication preferences.

The platform shall distinguish:

* Relationship invitations.  
* Product referrals.  
* General platform notifications.  
* Transactional and security notifications.

### **E12.4. Rate Limiting**

The platform shall apply reasonable notification and invitation-rate limits.

The objective is to prevent notification abuse without unnecessarily restricting legitimate product sharing.

### **E12.5. Notification History**

Relevant invitation and referral notifications should be accessible through an appropriate notification interface.

Notification history shall not substitute for the authoritative invitation or referral records.

---

## **E13. Security and Technical Requirements**

### **E13.1. Canonical Data Store**

Supabase shall remain the canonical data store for Scouts List, invitation and relationship records.

### **E13.2. Data Separation**

The implementation shall maintain distinct data structures for:

* Invitation records.  
* Accepted relationship records.  
* Relationship preferences.  
* Muted-user records.  
* Blocked-user records.  
* Reports.  
* Product referral events.

### **E13.3. Server-Side Permission Enforcement**

All invitation, relationship and blocking operations shall be validated server-side.

The platform shall not rely solely on frontend restrictions.

### **E13.4. Access Control**

A user shall be able to access and manage only the relationship information they are authorised to access.

### **E13.5. Auditability**

Important relationship actions shall be auditable.

These include:

* Invitation creation.  
* Invitation acceptance.  
* Invitation rejection.  
* Invitation withdrawal.  
* Contact removal.  
* Preference changes.  
* Muting.  
* Blocking.  
* Reporting.  
* Administrative enforcement actions.

### **E13.6. Historical Integrity**

The system shall preserve the relationship and referral history required for:

* Referral attribution.  
* Commission calculations.  
* Financial reconciliation.  
* Dispute resolution.  
* Fraud investigation.  
* Platform accountability.

### **E13.7. Account Closure**

Account closure shall not erase legitimate historical referral ancestry or accrued financial entitlements.

The treatment of historical contact relationships and personal data following account closure shall comply with the platform's approved data-retention and privacy policies.

---

## **E14. Part E Business Rules**

| Reference | Business rule |
| ----- | ----- |
| E14.1 | Every Scout has a personal Scouts List. |
| E14.2 | The Scouts List contains accepted Nairascout contact relationships. |
| E14.3 | INVITE means adding someone to your Scouts List. |
| E14.4 | SHARE means sending a specific product to someone. |
| E14.5 | Invitation acceptance creates a reusable contact relationship, not a product referral. |
| E14.6 | A product referral does not automatically create a Scouts List relationship. |
| E14.7 | Scouts List invitations require explicit recipient acceptance. |
| E14.8 | Recipients may accept or reject invitations. |
| E14.9 | Senders may withdraw pending invitations. |
| E14.10 | Pending invitations are subject to configurable expiry. |
| E14.11 | Duplicate pending invitations shall be prevented. |
| E14.12 | Scouts may remove existing contacts. |
| E14.13 | Contact removal prevents new referral actions through the removed relationship. |
| E14.14 | Contact removal does not erase historical referral ancestry or financial records. |
| E14.15 | Scouts control whether they receive new Scouts List invitations. |
| E14.16 | Invitation preferences and product referral preferences are separate. |
| E14.17 | Scouts may mute unwanted product referrals from particular users. |
| E14.18 | Scouts may block other users. |
| E14.19 | Scouts may report inappropriate behaviour. |
| E14.20 | Reports are private and handled through the moderation process. |
| E14.21 | Scouts Lists are private relationship information. |
| E14.22 | Search results may display permitted aggregate statistics but not private downstream relationship information. |
| E14.23 | Independent product referral paths must remain separate. |
| E14.24 | Duplicate referral events through the same ancestry shall be prevented. |
| E14.25 | Circular referral paths shall be rejected. |
| E14.26 | External referral links may be opened by recipients who are not yet registered. |
| E14.27 | Historical referral and financial records must remain auditable. |
| E14.28 | Relationship and invitation controls shall be enforced server-side. |

---

## **E15. Matters Requiring Further Specification**

The following matters remain open and shall be resolved before the relevant functionality is finalised.

| Matter | Current position |
| ----- | ----- |
| Default invitation expiry period | Configurable; exact duration remains open. |
| Whether accepted Scouts List relationships are reciprocal | To be finalized. |
| Treatment of pending invitations when a recipient disables invitations | To be specified. |
| Reinvitation after rejection or expiry | To be specified, subject to anti-harassment controls. |
| Numerical invitation-rate limits | To be determined. |
| Whether contact removal automatically removes the reciprocal relationship | To be finalized. |
| Exact effect of muting on referral delivery versus notification suppression | To be finalized. |
| Exact effect of blocking on existing contact relationships | To be finalized. |
| Exact effect of blocking on pending and previously received referrals | To be finalized. |
| Exact effect of blocking on existing checkout sessions | To be specified in checkout design. |
| Report categories and moderation workflow | To be specified. |
| Relationship data retention following account closure | To be specified in the privacy and data-retention policy. |
| Whether non-registered contacts can be invited directly into a Scouts List | To be finalized. |

These matters shall not be treated as approved rules until separately resolved.

---

## **E16. Part E Acceptance Criteria**

Part E shall be considered complete when:

1. Every Scout has a personal Scouts List.  
2. Scouts can invite eligible users to join their Scouts Lists.  
3. INVITE and SHARE are clearly distinguished.  
4. Invitation acceptance establishes a reusable contact relationship.  
5. Invitation acceptance does not create a product referral or referral ancestry.  
6. Recipients can accept or reject invitations.  
7. Senders can withdraw pending invitations.  
8. Pending invitations expire according to the configured expiry rule.  
9. Duplicate pending invitations are prevented.  
10. Scouts can view and manage their accepted contacts.  
11. Scouts can remove contacts.  
12. Removing a contact prevents new referrals through that relationship.  
13. Removing a contact does not erase historical referral or financial records.  
14. Scouts can control whether they receive new invitations.  
15. Invitation preferences and product referral preferences are separate.  
16. Scouts can mute unwanted referrals.  
17. Scouts can block and report other users.  
18. Blocking and reporting are enforced through appropriate server-side controls.  
19. Scouts Lists are protected as private relationship information.  
20. Search results do not expose private downstream buyer information or individual referral histories.  
21. Aggregate referral statistics are privacy-preserving and do not double-count sales.  
22. Independent referral paths remain distinct.  
23. Duplicate and circular referral paths are prevented.  
24. External referral links preserve their valid referral ancestry.  
25. Relationship actions and material changes are auditable.  
26. Historical referral ancestry and legitimate accrued commissions survive relationship removal and account restrictions.  
27. Unresolved relationship rules are documented for subsequent specification.

## **Approved Decisions**

All five decisions are incorporated into the approved Blueprint.

| \# | Matter | Decision |
| ----- | ----- | ----- |
| 1 | Reciprocal Scouts List relationships | Treat each accepted relationship as reciprocal: once A accepts B's invitation, both can refer products to each other without another invitation. |
| 2 | Invitation expiry | Use a configurable default of 30 calendar days. |
| 3 | Contact removal | Removal by either party should end the reusable contact relationship for both parties. A fresh invitation and acceptance should be required to restore it. |
| 4 | Muting | Muting should suppress referral notifications from the selected Scout without automatically preventing referral delivery. The recipient can still access the referral if they choose. |
| 5 | Blocking | Blocking should prevent new invitations and product referrals in both directions, terminate the active Scouts List relationship, and restrict new interactions. It should not erase existing referral ancestry, financial records or accrued commissions. Existing orders and checkout sessions should be handled separately so legitimate transactions are not arbitrarily destroyed. |

**Make blocking bilateral and stronger than muting.** Muting manages unwanted notifications; blocking prevents further relationship-based interaction.

Existing orders and checkout sessions will be handled separately.