# **PART 4 — SCOUTS LIST AND REFERRAL MANAGEMENT**

# **MODULE 11 — SCOUTS LIST AND INVITATIONS**

Module 11 follows the approved Blueprint and preserves the important distinction between inviting someone to become a Scout connection and referring a specific product to someone.

## **11.1 Scouts List**

### **11.1.1 Purpose**

The Scouts List is a private, reusable network of people with whom a Nairascout user has established a reciprocal Scout relationship.

It enables users to maintain connections for future product referrals without having to identify and invite the same people repeatedly.

### **11.1.2 Scouts List Ownership**

1. Every registered user may maintain a personal Scouts List.  
2. A Scouts List belongs to the individual user's Nairascout account.  
3. Each user's Scouts List is private by default.  
4. A user may only view and manage their own Scouts List.  
5. A user's Scouts List must not be exposed to other users merely because they share a Scout relationship.  
6. Seller team members must not automatically gain access to the personal Scouts Lists of the Seller account owner or other team members.

### **11.1.3 Scouts List Membership**

A user becomes a member of another user's Scouts List relationship only after accepting a valid Scouts List invitation.

An accepted invitation establishes a reciprocal relationship between the two users.

For example:

* User A invites User B.  
* User B accepts.  
* User A and User B become connected Scouts.  
* Both users can identify the other as an established Scout connection.  
* Either user can subsequently refer eligible products to the other, subject to the platform's referral rules.

### **11.1.4 Scouts List and Referral Separation**

The Scouts List and product referral systems must remain separate.

The following distinctions are mandatory:

| Activity | Result |
| ----- | ----- |
| Sending a Scouts List invitation | Requests a reusable Scout relationship |
| Accepting a Scouts List invitation | Establishes a reciprocal Scout relationship |
| Rejecting a Scouts List invitation | Declines the requested relationship |
| Sending a product referral | Creates a product-specific referral event |
| Accepting a Scouts List invitation | Does not create a product referral |
| Adding someone to a Scouts List | Does not create referral ancestry |
| Establishing a Scout relationship | Does not automatically create commission eligibility |

An accepted Scouts List invitation must never be treated as a product referral or a qualifying commercial event.

### **11.1.5 Scouts List Information**

Each Scouts List entry should display the minimum information necessary to identify and manage the relationship.

Recommended information includes:

* Scout's display name.  
* Username.  
* Profile photograph, where available.  
* Date the relationship was established.  
* Relationship status.  
* Relevant relationship-management actions.

The Scouts List must not display private information belonging to the connected Scout, including their email address, phone number, private contact details, wallet information or private referral-network history.

### **11.1.6 Scouts List Organisation**

The MVP should support:

* Viewing the complete Scouts List.  
* Searching within the list.  
* Opening a Scout's permitted public profile.  
* Starting an eligible product referral.  
* Muting a Scout.  
* Removing a Scout.  
* Blocking a Scout.  
* Reporting a Scout.

Advanced organisation features such as custom groups, labels and manually created Scout categories may be considered after the MVP.

---

## **11.2 Scout Discovery and Search**

### **11.2.1 Purpose**

Scout Discovery allows users to identify other registered Nairascout users whom they may wish to invite into their Scouts List.

It must support discovery without unnecessarily exposing private user information or contact networks.

### **11.2.2 Discovery Methods**

The MVP should support discovery using:

1. Exact username search.  
2. Display-name search.  
3. Search using another supported public identifier, where approved.  
4. Suggestions from eligible existing platform interactions, where permitted by privacy settings.

Search results must only expose information approved for public or discovery use.

### **11.2.3 Search Results**

A Scout search result may display:

* Display name.  
* Username.  
* Profile photograph, where available.  
* Public profile information.  
* Current relationship status.  
* An appropriate invitation or relationship-management action.

The system must not expose:

* Private email addresses.  
* Private phone numbers.  
* Private delivery addresses.  
* Private Scouts List membership.  
* Referral ancestry.  
* Wallet balances or financial information.  
* Private transaction history.

### **11.2.4 Existing Relationship Detection**

Before displaying an invitation action, the system must determine whether a relationship or outstanding invitation already exists.

Possible outcomes include:

* No existing relationship: show the invitation action.  
* Invitation already sent: show pending invitation status.  
* Incoming invitation exists: provide an appropriate acceptance or rejection action.  
* Existing Scouts List relationship: show connected status.  
* Relationship removed: permit a new invitation where no restriction prevents it.  
* User blocked: prevent prohibited interaction.  
* Account unavailable or restricted: enforce applicable account restrictions.

The platform must prevent duplicate active invitations for the same pair of users.

### **11.2.5 Search Restrictions**

1. Users must not be able to bypass privacy restrictions through search.  
2. Users must not be able to search private contact information unless a separately approved discovery mechanism permits it.  
3. Search results must respect account status and blocking restrictions.  
4. Search requests must be rate-limited to prevent scraping and abuse.  
5. Search results must not reveal whether a user has been blocked by another person through an explicit disclosure of the blocking user's identity.

### **11.2.6 Search Performance**

Scout search should use the approved platform search architecture.

For the MVP:

* Search should use Supabase/PostgreSQL.  
* Search results should be paginated.  
* Search should return only the minimum required profile information.  
* Search should support case-insensitive matching.  
* Search performance should be monitored.  
* A separate search provider should not be introduced unless PostgreSQL proves insufficient.

---

## **11.3 Invitation Creation**

### **11.3.1 Purpose**

Invitation Creation enables a registered Nairascout user to request that another eligible registered user establish a reciprocal Scouts List relationship.

### **11.3.2 Invitation Eligibility**

A user may create a Scouts List invitation only where:

1. The sender has an eligible active Nairascout account.  
2. The recipient is identifiable through an approved discovery or invitation mechanism.  
3. The recipient is not already in the sender's Scouts List.  
4. There is no existing active invitation for the same relationship.  
5. Neither account is subject to a restriction that prohibits the invitation.  
6. The recipient has not blocked the sender.  
7. The sender has not blocked the recipient.

### **11.3.3 Invitation Creation Process**

The invitation process should follow these steps:

1. The sender identifies the intended recipient.  
2. The sender selects the invitation action.  
3. The system checks relationship status and invitation eligibility.  
4. The system presents an invitation confirmation.  
5. The sender confirms the invitation.  
6. The platform creates an invitation record.  
7. The invitation is assigned a unique identifier.  
8. The platform records the sender, recipient, creation timestamp and expiry timestamp.  
9. The invitation is made available to the recipient through the approved delivery channels.  
10. The sender receives confirmation that the invitation was created.

### **11.3.4 Invitation Message**

The MVP should use a standard system-generated invitation message.

Where permitted, the sender may add a short optional personal message.

The system should:

* Apply a configurable message-length limit.  
* Sanitise user-supplied content.  
* Prevent scripts and unsafe markup.  
* Apply moderation and abuse controls.  
* Avoid allowing invitation messages to contain prohibited content.

An invitation message must not be interpreted as a product referral.

### **11.3.5 Invitation Uniqueness**

The system must prevent multiple simultaneous active invitations between the same two users.

If an invitation is already pending:

* The sender should be informed.  
* A second active invitation must not be created.  
* The sender may be directed to the existing invitation status.

The platform must preserve historical invitation records even after rejection, withdrawal, expiry or relationship removal.

### **11.3.6 Invitation Validity**

A Scouts List invitation has a default validity period of **30 calendar days** from its creation.

The expiry timestamp must be calculated and stored accurately.

The invitation must not be accepted after expiry.

---

## **11.4 Invitation Delivery**

### **11.4.1 Purpose**

Invitation Delivery ensures that a valid Scouts List invitation is made available to its intended recipient.

### **11.4.2 Delivery Channels**

The MVP should support:

1. In-app notification.  
2. Email notification.

Push notifications may be supported where available.

SMS should not be required for ordinary Scouts List invitations.

### **11.4.3 In-App Delivery**

Where the recipient has an active Nairascout account:

* The invitation should appear in the recipient's invitation or notification interface.  
* The recipient should be able to open the invitation.  
* The invitation should display the sender's permitted public profile information.  
* The recipient should be able to accept or reject the invitation.

### **11.4.4 Email Delivery**

Where email delivery is enabled:

* Send a notification to the recipient's registered email address.  
* Identify the sender using permitted public profile information.  
* Explain that the recipient has received a Scouts List invitation.  
* Provide a secure route to access the invitation.  
* Avoid exposing unnecessary personal information.

Email delivery must not itself establish a relationship.

### **11.4.5 Delivery Status**

The system must distinguish:

* Invitation created.  
* Delivery attempted.  
* Delivery accepted by the relevant communication provider, where supported.  
* Delivery failed.  
* Invitation viewed, where the platform can reliably establish this.

A delivery attempt is not proof that the recipient read or accepted the invitation.

### **11.4.6 Delivery Failure**

Where delivery fails:

1. Preserve the invitation record.  
2. Record the failed delivery attempt.  
3. Apply appropriate retry rules.  
4. Avoid creating duplicate invitations during retries.  
5. Keep the invitation subject to its original validity period unless an authorised process changes it.

### **11.4.7 Notification Controls**

Invitation notifications must respect applicable notification preferences.

However, muting an existing Scout must not automatically suppress all relationship-management or account-security communications.

---

## **11.5 Invitation Acceptance**

### **11.5.1 Purpose**

Invitation Acceptance allows the intended recipient to approve a valid invitation and establish a reciprocal Scouts List relationship.

### **11.5.2 Acceptance Eligibility**

An invitation may be accepted only when:

1. The invitation exists.  
2. The invitation belongs to the authenticated recipient.  
3. The invitation remains valid.  
4. The invitation has not already been accepted.  
5. The invitation has not been rejected or withdrawn.  
6. Neither account is subject to a restriction preventing the relationship.  
7. Neither user has blocked the other.  
8. The relationship does not already exist.

### **11.5.3 Acceptance Process**

The acceptance process should:

1. Authenticate the recipient.  
2. Retrieve the invitation.  
3. Verify recipient ownership.  
4. Check invitation status and expiry.  
5. Check account and relationship restrictions.  
6. Confirm the recipient's acceptance.  
7. Create the reciprocal Scouts List relationship.  
8. Update the invitation status to `ACCEPTED`.  
9. Record the acceptance timestamp.  
10. Notify the sender.  
11. Make the relationship available to both users.

### **11.5.4 Reciprocal Relationship Creation**

Acceptance must establish the relationship for both users through one controlled application operation.

The system must prevent a situation where one user's Scouts List shows an active relationship while the other user's Scouts List does not.

### **11.5.5 Acceptance Consequences**

Acceptance:

* Adds the users to each other's Scouts List.  
* Establishes a reusable relationship.  
* Makes eligible in-app product referrals between them possible.  
* Allows the relationship to be managed through the approved removal, mute and block functions.

Acceptance does not:

* Create a product referral.  
* Create referral ancestry.  
* Create a purchase attribution event.  
* Guarantee future product purchases.  
* Create commission eligibility.  
* Grant access to private profile, financial or referral-network information.

### **11.5.6 Acceptance Confirmation**

Both users should receive an appropriate confirmation that the reciprocal relationship has been established.

The confirmation must not imply that any product has been referred or that any commercial relationship has been created.

---

## **11.6 Invitation Rejection**

### **11.6.1 Purpose**

Invitation Rejection allows a recipient to decline a Scouts List invitation without establishing a relationship.

### **11.6.2 Rejection Process**

The recipient should be able to reject an incoming invitation through the invitation interface.

The system must:

1. Authenticate the recipient.  
2. Confirm that the invitation belongs to the recipient.  
3. Confirm that the invitation remains pending.  
4. Record the rejection.  
5. Update the invitation status to `REJECTED`.  
6. Record the rejection timestamp.  
7. Preserve the invitation history.

### **11.6.3 Rejection Consequences**

Rejection:

* Does not establish a Scouts List relationship.  
* Does not create a product referral.  
* Does not create referral ancestry.  
* Does not create commission eligibility.  
* Prevents acceptance of that rejected invitation.

A new invitation may be permitted later, subject to applicable restrictions, invitation controls and abuse-prevention rules.

### **11.6.4 Rejection Privacy**

The recipient should not be required to provide a reason for rejecting an invitation.

The sender may receive a simple rejection status, subject to the approved notification and privacy policy.

The system must not disclose unnecessary information about the recipient's decision-making.

---

## **11.7 Invitation Withdrawal**

### **11.7.1 Purpose**

Invitation Withdrawal allows a sender to cancel an invitation that has not yet been accepted, rejected or expired.

### **11.7.2 Withdrawal Eligibility**

A sender may withdraw an invitation where:

* The invitation belongs to the sender.  
* The invitation is still pending.  
* The invitation has not expired.  
* The invitation has not already been accepted or rejected.

### **11.7.3 Withdrawal Process**

The system must:

1. Authenticate the sender.  
2. Verify ownership of the invitation.  
3. Confirm that the invitation remains pending.  
4. Process the withdrawal.  
5. Update the invitation status to `WITHDRAWN`.  
6. Record the withdrawal timestamp.  
7. Preserve the invitation record.

### **11.7.4 Withdrawal Consequences**

Withdrawal:

* Cancels the outstanding invitation.  
* Prevents subsequent acceptance.  
* Does not establish a relationship.  
* Does not delete the invitation history.  
* Does not create a product referral.

### **11.7.5 Recipient Notification**

Where appropriate, the recipient should be informed that the invitation is no longer available.

The recipient must not be able to accept a withdrawn invitation through an old notification, email link or cached interface.

---

## **11.8 Invitation Expiry**

### **11.8.1 Purpose**

Invitation Expiry automatically closes invitations that remain unanswered beyond their permitted validity period.

### **11.8.2 Expiry Period**

The default Scouts List invitation validity period is **30 calendar days** from creation.

The expiry timestamp must be stored in UTC and displayed using the appropriate local time.

### **11.8.3 Expiry Conditions**

An invitation expires when:

* Its expiry timestamp has been reached.  
* It remains in the `PENDING` state.  
* It has not already been accepted, rejected or withdrawn.

### **11.8.4 Expiry Processing**

The platform must:

1. Identify pending invitations whose expiry timestamps have passed.  
2. Update their status to `EXPIRED`.  
3. Record the expiry timestamp.  
4. Preserve the invitation history.  
5. Prevent subsequent acceptance.  
6. Update the sender's invitation interface.  
7. Apply any appropriate recipient-facing notification.

Expiry processing should run through a controlled background job.

The application must also validate expiry during acceptance rather than relying exclusively on the scheduled background job.

### **11.8.5 Expired Invitations**

An expired invitation does not establish a relationship.

The sender may issue a new invitation where permitted.

The platform must retain the historical record of the expired invitation.

---

## **11.9 Reciprocal Relationships**

### **11.9.1 Purpose**

Reciprocal Relationships define how two users become and remain connected through the Scouts List.

### **11.9.2 Relationship Establishment**

A reciprocal relationship is established only through successful acceptance of a valid invitation or another explicitly authorised relationship-establishment process.

For the initial release, acceptance of a valid invitation is the approved relationship-establishment mechanism.

### **11.9.3 Relationship Properties**

Each active relationship must have:

* A unique relationship identifier.  
* The two participating user identifiers.  
* The originating invitation reference.  
* Relationship creation timestamp.  
* Current relationship status.  
* Relevant status-transition history.

### **11.9.4 Relationship Reciprocity**

An active relationship must be recognised by both participants.

The system must ensure:

* Both users can identify the other as an established Scout connection.  
* Both users can initiate eligible product referrals to each other.  
* Neither user can independently alter the other user's relationship records.  
* Removal, blocking and other relationship changes are consistently applied.

### **11.9.5 Relationship Independence from Referral Activity**

The relationship exists independently of product referrals.

The following must remain separate:

* Relationship establishment.  
* Product referral creation.  
* Referral delivery.  
* Referral opening.  
* Purchase attribution.  
* Commission calculation.

A Scout relationship must not automatically generate any of these commercial events.

### **11.9.6 Relationship History**

The system must preserve relationship history even when the active relationship ends.

Historical relationships must not be recreated automatically from old invitations or referral events.

---

## **11.10 Contact Removal**

### **11.10.1 Purpose**

Contact Removal allows a user to end an existing reciprocal Scouts List relationship.

### **11.10.2 Removal Initiation**

Either participant may initiate removal of the relationship.

The system should provide a clear confirmation before processing the removal.

### **11.10.3 Removal Process**

The system must:

1. Authenticate the initiating user.  
2. Confirm that an active relationship exists.  
3. Record the removal request.  
4. End the active reciprocal relationship.  
5. Update the relationship status.  
6. Record who initiated the removal.  
7. Record the removal timestamp.  
8. Update both users' active Scouts Lists.  
9. Preserve historical relationship records.

### **11.10.4 Removal Consequences**

Removal:

* Ends the reusable Scouts List relationship for both participants.  
* Removes the users from each other's active Scouts Lists.  
* Prevents new in-app product referrals that require an active Scouts List relationship.  
* Does not delete historical product referrals.  
* Does not delete referral ancestry.  
* Does not reverse valid purchase attribution.  
* Does not cancel existing orders.  
* Does not reverse earned or pending financial entitlements.

### **11.10.5 Re-establishing a Removed Relationship**

A removed relationship may be re-established through a new valid invitation and acceptance.

The previous relationship record must remain in history.

The new relationship must have its own identifier and establishment timestamp.

### **11.10.6 Removal and Existing Referrals**

Removal must not invalidate an already-created referral merely because the relationship subsequently ended.

Existing referrals remain subject to their own validity, attribution, moderation and eligibility rules.

---

## **11.11 Muting**

### **11.11.1 Purpose**

Muting allows a user to reduce or suppress notifications associated with another Scout without ending the relationship.

### **11.11.2 Muting Behaviour**

A user may mute an existing Scout.

Muting is unilateral and applies only to the user who initiated it.

For example:

* User A mutes User B.  
* User A's applicable notifications from User B are suppressed.  
* User B is not automatically notified that User A has muted them.  
* The Scouts List relationship remains active.

### **11.11.3 Muting Consequences**

Muting:

* Does not remove the Scout from the user's Scouts List.  
* Does not remove the user from the other Scout's Scouts List.  
* Does not prevent eligible product referrals from being created or delivered.  
* Does not change referral attribution.  
* Does not alter referral ancestry.  
* Does not cancel existing transactions.  
* Does not prevent essential security or financial communications where those communications are required.

### **11.11.4 Muting Controls**

The user should be able to:

* Mute a Scout.  
* Unmute a Scout.  
* View their muted Scouts through an appropriate private settings interface.

Muting status must be stored separately from relationship status.

### **11.11.5 Notification Behaviour**

Where a Scout is muted:

* Nonessential notifications associated with that Scout should be suppressed.  
* Referral notifications should follow the user's approved muting preferences.  
* Essential transactional, security and financial notifications must not be suppressed where doing so would compromise the user's rights or platform obligations.

Muting must not silently cancel or invalidate a referral event.

---

## **11.12 Blocking**

### **11.12.1 Purpose**

Blocking provides stronger protection than muting by preventing further unwanted interaction between two users.

### **11.12.2 Blocking Initiation**

Either user may block the other.

Blocking must be available through appropriate user-profile, Scouts List and relationship-management interfaces.

### **11.12.3 Blocking Behaviour**

Blocking is bilateral in its interaction effects, even though it is initiated by one user.

When User A blocks User B:

1. The active Scouts List relationship between them ends.  
2. Both users are removed from each other's active Scouts Lists.  
3. New Scouts List invitations between them are prohibited.  
4. New in-app product referrals between them are prohibited.  
5. Applicable direct interaction features are restricted.  
6. Existing relationship history is preserved.  
7. Existing referral and financial records remain intact.

### **11.12.4 Blocking and Referral History**

Blocking must not:

* Delete existing product referrals.  
* Erase referral ancestry.  
* Change historical attribution.  
* Reverse valid commissions.  
* Delete order records.  
* Automatically cancel existing purchases or refunds.

Any separate action affecting an existing referral, order or transaction must follow its own authorised workflow.

### **11.12.5 Blocking and Privacy**

The platform should not disclose the blocking user's identity or private reason to the blocked user.

The blocked user should receive only the appropriate outcome when attempting a prohibited interaction.

The system must avoid revealing private profile information through alternative routes after blocking.

### **11.12.6 Unblocking**

A user may unblock someone they previously blocked, subject to applicable platform restrictions.

Unblocking must not automatically restore the previous Scouts List relationship.

A new invitation and acceptance are required to re-establish the relationship.

### **11.12.7 Blocking Audit**

The platform must record:

* Blocking user.  
* Blocked user.  
* Blocking timestamp.  
* Current block status.  
* Unblocking timestamp, where applicable.  
* Relevant administrative action where the block is imposed or modified through an authorised process.

Blocking records must be protected from unauthorised access.

---

## **11.13 Reporting**

### **11.13.1 Purpose**

Reporting allows users to notify Nairascout about suspected abuse, harassment, impersonation, fraud or other conduct that may violate platform rules.

### **11.13.2 Reporting Access**

A user should be able to report another Scout through appropriate profile and relationship-management interfaces.

Reporting should remain available even where the reporter has already muted, removed or blocked the reported user, where a valid reporting route exists.

### **11.13.3 Report Categories**

The MVP should support categories such as:

* Harassment or intimidation.  
* Spam or unwanted invitations.  
* Impersonation.  
* Fraud or suspected scam.  
* Abusive or threatening behaviour.  
* Misleading profile information.  
* Unauthorised or suspicious activity.  
* Other policy violation.

### **11.13.4 Report Submission**

A report should capture:

* Reporter identifier.  
* Reported user identifier.  
* Report category.  
* Description of the concern.  
* Relevant relationship or invitation reference, where applicable.  
* Supporting evidence, where available.  
* Submission timestamp.

### **11.13.5 Report Handling**

Reports must be routed to the authorised Trust and Safety function.

The platform must:

1. Create a unique report reference.  
2. Record the report.  
3. Apply appropriate risk classification.  
4. Restrict access to authorised personnel.  
5. Preserve relevant evidence.  
6. Record investigation actions and outcomes.  
7. Apply proportionate restrictions where justified.  
8. Preserve an audit trail.

### **11.13.6 Reporting and Blocking**

Reporting and blocking must remain separate functions.

Submitting a report must not automatically block the reported user unless an authorised safety process or user-selected action establishes a block.

Similarly, blocking must not automatically create a report.

### **11.13.7 Confidentiality**

The reported user must not receive unnecessary information identifying the reporter or exposing the reporter's private evidence.

Report information must not be visible through ordinary Scouts List interfaces.

---

## **11.14 Invitation Preferences**

### **11.14.1 Purpose**

Invitation Preferences allow users to control how they receive and manage Scouts List invitations.

### **11.14.2 Initial Preferences**

The MVP should support:

* Receiving in-app invitation notifications.  
* Receiving email invitation notifications, subject to essential communication requirements.  
* Controlling optional invitation-related notifications where supported.  
* Viewing pending incoming invitations.  
* Viewing pending outgoing invitations.

### **11.14.3 Invitation Acceptance Controls**

The platform should not automatically accept Scouts List invitations.

Every relationship must require an affirmative acceptance action from the intended recipient.

### **11.14.4 Invitation Frequency Controls**

The platform should apply server-side rate limits to invitation creation.

Rate limits must help prevent:

* Bulk unsolicited invitations.  
* Repeated invitations to the same user.  
* Automated invitation abuse.  
* Attempts to circumvent rejected, withdrawn or expired invitations.

Exact rate limits should be configurable and determined through technical design and abuse monitoring.

### **11.14.5 Invitation Repetition**

Where a previous invitation has been rejected, withdrawn or expired, a new invitation may be allowed subject to configurable restrictions.

The platform should prevent repeated invitations from becoming a harassment mechanism.

### **11.14.6 Account Restrictions**

Invitation preferences do not override account restrictions, blocking or other platform-level controls.

A user must not be able to enable a preference that permits an interaction prohibited by a security or safety restriction.

---

## **11.15 Scouts List Privacy**

### **11.15.1 Privacy Principle**

The Scouts List is private by default.

A user's Scouts List must not be publicly browsable or searchable by other users.

### **11.15.2 Relationship Visibility**

A user may view their own active Scouts List.

A connected Scout may know that a reciprocal relationship exists, but must not automatically receive access to the other user's complete Scouts List.

### **11.15.3 Private Network Protection**

The platform must not expose:

* Complete Scouts List membership.  
* The identity of a user's other Scout connections.  
* Private invitation history.  
* Private relationship-removal history.  
* Muting status.  
* Blocking reasons.  
* Private reports.  
* Referral ancestry or private downstream network information.

### **11.15.4 Public Profile Separation**

A public Scout profile, where available, must remain separate from the private Scouts List.

Viewing a public profile must not reveal the user's private connections.

### **11.15.5 Seller and Team Access**

Seller account owners and team members must not gain access to personal Scouts Lists merely because they share a Seller business account.

Business-level analytics may use permitted aggregate information but must not expose individual private contact networks.

### **11.15.6 Administrative Access**

Administrative access to relationship records must be limited to authorised personnel and legitimate operational purposes.

Trust and Safety investigations may require access to specific relationship or invitation records.

Such access must be:

* Permission-controlled.  
* Purpose-limited.  
* Auditable.  
* Restricted to necessary information.

### **11.15.7 Data Protection**

The platform must apply appropriate technical safeguards, including:

* Server-side authorisation.  
* Supabase Row-Level Security where appropriate.  
* Controlled application-service access.  
* Protection against enumeration and scraping.  
* Audit logging for sensitive administrative access.  
* Secure handling of relationship and invitation records.

---

## **11.16 Relationship History**

### **11.16.1 Purpose**

Relationship History preserves an auditable record of the creation and lifecycle of Scouts List relationships.

It supports user transparency, platform operations, abuse investigation and the integrity of referral-related records.

### **11.16.2 Events to Preserve**

The system should preserve relevant events including:

* Invitation created.  
* Invitation delivery attempted.  
* Invitation delivered, where confirmed.  
* Invitation viewed, where reliably established.  
* Invitation accepted.  
* Invitation rejected.  
* Invitation withdrawn.  
* Invitation expired.  
* Reciprocal relationship established.  
* Relationship removed.  
* Relationship blocked.  
* Relationship unblocked.  
* Relevant authorised administrative intervention.

### **11.16.3 Historical Record Integrity**

Relationship history must be append-oriented and auditable.

Ordinary users must not be able to edit or delete historical relationship events.

Corrections must be performed through authorised, traceable processes.

### **11.16.4 Relationship History Presentation**

A user may view appropriate information about their own relationship history.

For example:

* When a Scout relationship was established.  
* Whether a relationship is currently active.  
* When the relationship ended, where disclosure is appropriate.  
* Whether an invitation is pending, rejected, withdrawn or expired.

The interface must not expose unnecessary private information about the other participant.

### **11.16.5 Relationship History and Financial Records**

Relationship History must remain distinct from:

* Product referral records.  
* Referral ancestry.  
* Purchase attribution.  
* Commission records.  
* Wallet transactions.  
* Orders and payments.

Ending a relationship must not automatically delete or modify those records.

### **11.16.6 Retention**

Relationship and invitation records should be retained for as long as necessary for:

* Platform integrity.  
* Referral and attribution traceability.  
* Fraud and abuse investigations.  
* Dispute resolution.  
* Legal and regulatory obligations.  
* Appropriate audit purposes.

Personal information that is no longer necessary should be deleted or anonymised in accordance with Module 26 and applicable legal requirements.

---

## **11.17 Items Requiring Technical Design or Further Policy Confirmation**

The following items require further technical design or controlled policy confirmation. They must not be treated as newly approved business rules.

1. Exact Scout Discovery search fields, including whether email or phone-based discovery will be supported.  
2. Whether Scout Discovery will include suggested users and the criteria governing those suggestions.  
3. Whether contact-book matching or contact synchronisation will be supported in the initial release.  
4. Exact invitation message length and content-moderation rules.  
5. Whether invitations may be sent through external channels or only through Nairascout's approved invitation interface.  
6. Exact invitation creation rate limits, daily limits and anti-spam thresholds.  
7. Whether a rejected invitation can be followed by a new invitation immediately or only after a configurable waiting period.  
8. Exact controls for repeated invitations following rejection, withdrawal or expiry.  
9. Whether invitation expiry reminders should be sent and, if so, their timing.  
10. Exact delivery retry rules and notification-provider failure handling.  
11. Exact Scout search pagination and performance thresholds.  
12. Whether users may create private Scout groups or labels after the MVP.  
13. Exact user-facing relationship-history visibility and retention periods.  
14. Whether a blocked user may still view limited public profile information.  
15. Exact handling of pending invitations when either user blocks the other.  
16. Exact handling of outstanding invitations when an account is suspended, restricted or closed.  
17. Exact handling of active relationships when one participant's account is closed.  
18. Exact notification preferences and grouping, consistent with Module 20\.  
19. Exact attachment limits and evidence formats for user reports.  
20. Exact retention and access controls for reports and blocking records.  
21. Exact administrative procedures for exceptional relationship restoration or correction.  
22. Exact handling of simultaneous invitation acceptance, withdrawal, rejection or blocking requests.  
23. Whether an invitation may be resent after an account restriction is lifted.  
24. Whether an invitation can be accepted from an email link without requiring the recipient to navigate through the normal in-app invitation interface.

Any decision that materially changes an approved Blueprint or PRD business rule must follow the change-management process in Module 1\.

Adopt a privacy-first, abuse-resistant Scouts List system that is straightforward to implement in the MVP but can support more sophisticated discovery and relationship management later.

The most important distinction is that **Nairascout should help users find and connect with people without requiring them to expose their private contact books or reveal their wider referral networks.**

Below are my decisions for all 24 outstanding items.

# **Module 11.17 — Decisions**

## **11.17.1 Scout Discovery Search Fields**

**Decision: Support username and display-name searches in the MVP. Do not support direct email-address or phone-number searches initially.**

Proposed search fields:

| Field | MVP support | Visibility |
| ----- | ----- | ----- |
| Exact username | Yes | Public identifier |
| Partial username | Yes | Public identifier |
| Display name | Yes | Public profile information |
| Email address | No | Private |
| Phone number | No | Private |
| Internal user ID | No | Never exposed as a discovery field |

Additional rules:

1. Search must be case-insensitive.  
2. Username searches should support exact and partial matching.  
3. Display-name searches should support partial matching.  
4. Search results should display only approved public profile information.  
5. Search must not reveal whether an email address or phone number belongs to a registered user.  
6. Search must be rate-limited to prevent enumeration and scraping.

**Why:** Username and display-name searches provide adequate initial discoverability without exposing personal contact information.

**Classification:** MVP.

## **11.17.2 Suggested Scouts**

**Decision: Include a basic suggested-Scouts feature, but defer algorithmic recommendations.**

MVP suggestions should be based on limited, explainable criteria:

* Recently active public Scout profiles, where available.  
* Users who share a publicly disclosed interest or category, if the platform supports such preferences.  
* Other eligible users surfaced through approved platform discovery mechanisms.

Do not initially recommend people based on:

* Private contact books.  
* Private Scouts List membership.  
* Private downstream referral networks.  
* Individual financial transactions.  
* Sensitive personal characteristics.  
* Undisclosed behavioural profiling.

Users should be able to dismiss a suggested Scout.

Suggestions must not automatically send invitations or establish relationships.

**Why:** Suggestions can improve discovery, but they should not become a mechanism for exposing private social connections.

**Classification:** Basic suggestions MVP; advanced recommendations Post-MVP.

## **11.17.3 Contact-Book Matching and Synchronisation**

**Decision: Do not include contact-book matching or contact synchronisation in the MVP.**

Defer both features.

Reasons:

1. Access to a user's phone contacts introduces additional privacy obligations.  
2. Contact-book matching can reveal who is registered on Nairascout.  
3. Uploading contact lists creates unnecessary personal-data handling.  
4. Matching phone numbers and email addresses requires careful consent, security and retention controls.  
5. The core Scouts List functionality can operate without contact synchronisation.

If introduced later, require:

* Explicit opt-in.  
* Clear explanation of data use.  
* Data minimisation.  
* Secure matching.  
* A defined deletion process.  
* No public exposure of matched contacts.  
* Appropriate privacy and legal review.

**Classification:** Post-MVP.

## **11.17.4 Invitation Message Length and Moderation**

**Decision: Allow an optional personal invitation message with a maximum of 250 characters.**

Rules:

* Standard system-generated invitation message remains mandatory.  
* Personal message is optional.  
* Maximum 250 characters.  
* Support Unicode characters.  
* Trim unnecessary whitespace.  
* Reject empty or whitespace-only messages.  
* Sanitise unsafe markup and scripts.  
* Apply basic prohibited-content and abuse checks.  
* Permit recipients to report inappropriate invitation messages.

The platform should not allow invitation messages to contain:

* Malicious links.  
* Threats or harassment.  
* Impersonation attempts.  
* Spam or deceptive promotional content.  
* Prohibited material.

Do not require manual review of every ordinary invitation message. Apply automated checks and risk-based escalation.

**Classification:** MVP.

## **11.17.5 External Invitation Channels**

**Decision: Support both in-app invitations and user-initiated external sharing of invitation links.**

The distinction is important.

### **In-app invitation**

* Sender selects an existing Nairascout user.  
* Platform creates a formal invitation record.  
* Recipient receives an in-app invitation and, where enabled, an email notification.

### **External invitation link**

* Sender generates a unique invitation link.  
* Sender may share it through WhatsApp, SMS, email or another external communication service.  
* Recipient opens the link.  
* Recipient authenticates or registers.  
* Recipient reviews the invitation.  
* Recipient explicitly accepts or rejects it.

External sharing must not automatically establish a relationship.

The invitation link must:

* Be unique.  
* Be difficult to guess.  
* Be revocable.  
* Have a defined expiry.  
* Be associated with the intended invitation.  
* Not expose private account information.

Where an invitation is addressed to a specific registered user, another user must not be able to accept it merely by obtaining its URL.

**Why:** External sharing makes it easier to invite people who are not already using Nairascout, without confusing an invitation with an established relationship.

**Classification:** MVP.

## **11.17.6 Invitation Rate Limits**

**Decision: Use configurable hourly and daily limits.**

Suggested initial limits:

| Control | Limit |
| ----- | ----- |
| Invitations created per hour | 5 |
| Invitations created per day | 20 |
| Simultaneous pending invitations per sender | 100 |
| Active invitations to the same recipient | 1 |

Additional rules:

1. Limits apply across all invitation channels.  
2. Creating an invitation through an external link must count towards the applicable limit.  
3. Repeated attempts must not bypass limits by switching devices or sessions.  
4. Suspicious patterns should trigger additional controls.  
5. Limits should be configurable by authorised administrators.  
6. Administrative overrides must be justified and audited.

The platform should distinguish ordinary rate-limit enforcement from account suspension. Reaching a limit should ordinarily prevent further invitations temporarily, not automatically suspend the account.

**Classification:** MVP.

## **11.17.7 Reinviting After Rejection**

**Decision: Require a 30-calendar-day waiting period after rejection before the same sender can invite the same recipient again.**

Rules:

* Rejection does not establish a relationship.  
* The sender cannot immediately resend the invitation.  
* The waiting period applies to both in-app and externally shared invitations.  
* The recipient may independently initiate an invitation to the original sender during that period, provided no block or restriction exists.

**Why:** Repeated invitations immediately after rejection can become unwanted contact.

**Classification:** MVP.

## **11.17.8 Repeated Invitations After Rejection, Withdrawal or Expiry**

**Decision: Use different waiting periods according to the reason the previous invitation ended.**

| Previous outcome | Waiting period before same sender can invite same recipient again |
| ----- | ----- |
| Rejected | 30 calendar days |
| Withdrawn by sender | 7 calendar days |
| Expired without response | 7 calendar days |
| Cancelled because of blocking | Prohibited while block remains active |
| Cancelled because of account closure | Prohibited for the closed account |

Additional safeguards:

* A new invitation must not be used to bypass a recipient's rejection.  
* Multiple invitations through different channels must be treated as invitations between the same user pair.  
* Repeated attempts to circumvent waiting periods should trigger abuse monitoring.  
* An authorised Trust and Safety Officer may impose a longer restriction where justified.

**Why:** Rejection deserves stronger protection than ordinary withdrawal or expiry.

**Classification:** MVP.

## **11.17.9 Invitation Expiry Reminders**

**Decision: Send one reminder approximately 72 hours before invitation expiry.**

Rules:

1. Reminder is sent only if the invitation remains pending.  
2. Do not send reminders for accepted, rejected, withdrawn or expired invitations.  
3. Send through the recipient's enabled notification channels.  
4. Do not send repeated reminders for the same invitation.  
5. Reminder delivery must not extend the invitation's original expiry timestamp.

**Why:** One reminder is sufficient to make recipients aware of outstanding invitations without creating notification fatigue.

**Classification:** MVP.

## **11.17.10 Delivery Retry and Provider Failure Handling**

**Decision: Use controlled retry logic with three attempts over a maximum 24-hour period.**

Suggested schedule:

| Attempt | Timing |
| ----- | ----- |
| First | Immediately after invitation creation |
| Second | Approximately 30 minutes after first failure |
| Third | Approximately 6 hours after second failure |

The retry system should:

* Retry only failed or transiently unsuccessful delivery attempts.  
* Use idempotency controls to prevent duplicate notifications.  
* Record provider responses.  
* Distinguish permanent delivery failure from temporary failure.  
* Stop retrying after three unsuccessful attempts or 24 hours, whichever occurs first.  
* Preserve the invitation record regardless of delivery failure.  
* Never extend the invitation validity period because of delivery retries.

If email delivery fails but in-app delivery succeeds, the invitation remains valid and available in the recipient's account.

**Why:** Communication-provider failure should not corrupt the relationship-management system.

**Classification:** MVP.

## **11.17.11 Scout Search Pagination and Performance**

**Decision:**

Use cursor-based pagination.

| Requirement | Decision |
| ----- | ----- |
| Initial results | 20 Scouts |
| Subsequent results | 20 Scouts per page |
| Search performance target | Typical response under 1 second |
| P95 response time | Under 2 seconds |
| Search index | PostgreSQL |
| Search result fields | Minimum approved public profile fields |

Additional requirements:

* Avoid exposing total registered-user counts unnecessarily.  
* Do not return unrestricted bulk results.  
* Support progressive loading.  
* Preserve search query and pagination context when opening a Scout profile and returning to results.  
* Apply server-side search restrictions and rate limits.  
* Monitor search performance as the platform grows.

**Classification:** MVP.

## **11.17.12 Private Scout Groups and Labels**

**Decision: Defer private Scout groups and labels until after the MVP.**

Initially, a user's Scouts List should be a single manageable list.

Post-MVP possibilities include:

* Family.  
* Friends.  
* Colleagues.  
* Business contacts.  
* Other custom labels.

If introduced:

1. Groups must be private to the user who created them.  
2. Group membership must not create new Scouts List relationships.  
3. Group membership must not create referral ancestry.  
4. Groups must not affect commission eligibility.  
5. A Scout must not automatically know which private group another user placed them in.

**Why:** The MVP should first establish reliable relationship creation and management before introducing another layer of organisation.

**Classification:** Post-MVP.

## **11.17.13 Relationship-History Visibility and Retention**

**Decision: Give users access to their own relationship history, with restricted information about other participants.**

A user may view:

* Active relationships.  
* Date a relationship was established.  
* Pending invitations sent and received.  
* Accepted, rejected, withdrawn and expired invitation outcomes.  
* Relationships previously removed.  
* Their own blocking and unblocking actions, through appropriate private controls.

A user must not automatically see:

* Another user's complete relationship history.  
* Other Scouts List members.  
* Private blocking reasons.  
* Private reports.  
* Administrative investigation details.

### **Retention**

Preserve relationship and invitation records while necessary for:

* Referral attribution.  
* Financial and transaction integrity.  
* Fraud investigations.  
* Dispute resolution.  
* Audit requirements.  
* Applicable legal obligations.

Do not establish indefinite retention of all associated personal information.

Module 26 shall define the exact retention schedule, including separate rules for ordinary relationship events, financial dependencies, reports and security records.

**Classification:** MVP.

## **11.17.14 Public Profile Visibility After Blocking**

**Decision: Hide the blocking user's public profile from the blocked user through normal discovery and navigation.**

When User A blocks User B:

* User B should not find User A through Scout search.  
* User B should not be able to initiate a new relationship with User A.  
* User B should not be able to access User A's ordinary public profile through normal platform navigation.  
* Direct profile links should not bypass the restriction.  
* Previously cached profile information should not reveal updated private information.

However, blocking should not erase historical transactional information that must remain available for legitimate order, dispute or legal purposes.

**Why:** Allowing unrestricted profile access after blocking could undermine the purpose of the safety control.

**Classification:** MVP.

## **11.17.15 Pending Invitations When Either User Blocks the Other**

**Decision: Automatically cancel all pending invitations between the two users when a block is established.**

This must apply regardless of who initiated the invitation.

For example:

* A has invited B; B blocks A.  
* A's pending invitation is cancelled.  
* B has invited A; A blocks B.  
* B's pending invitation is cancelled.  
* Both directions are checked.

Additional rules:

1. Cancelled invitations cannot be accepted.  
2. Old email links and external invitation links must stop working.  
3. Invitation history remains preserved.  
4. The block prevents new invitations in either direction.  
5. Unblocking does not restore cancelled invitations.

**Why:** A block must take effect consistently across all outstanding invitation routes.

**Classification:** MVP.

## **11.17.16 Pending Invitations During Account Suspension, Restriction or Closure**

**Decision: Apply different treatment according to the account action.**

| Account condition | Treatment |
| ----- | ----- |
| Active | Invitations operate normally |
| Restricted from invitations | Prevent new invitations; preserve eligible existing records |
| Suspended | Cancel pending invitations involving the suspended account |
| Closure pending | Prevent new invitations; cancel pending invitations |
| Closed | Cancel outstanding invitations; preserve historical records |

Additional rules:

* A restricted account must not be able to circumvent its restriction through external invitation links.  
* A suspended recipient must not be able to accept an invitation while suspension prohibits that activity.  
* Invitation cancellation must be recorded with an appropriate system-generated reason.  
* Restoration of an account must not automatically recreate cancelled invitations.  
* Existing active relationships should be treated separately from pending invitations.

**Why:** Account restrictions should have predictable consequences and should not be bypassed through invitation links.

**Classification:** MVP.

## **11.17.17 Active Relationships When an Account Is Closed**

**Decision: End active Scouts List relationships involving a fully closed account, but preserve their historical records.**

When a user's account is fully closed:

1. The user is removed from all active Scouts List relationships.  
2. The other participants' active Scouts Lists are updated.  
3. The affected relationships receive an appropriate closure-related termination reason.  
4. Pending invitations involving the closed account are cancelled.  
5. Historical relationship records remain available for legitimate platform purposes.  
6. Existing product referrals, ancestry, attribution and financial records remain intact.  
7. The closed user cannot continue initiating new product referrals or invitations.

The relationship must not automatically reactivate if the person later registers a new account.

**Why:** A closed account should not continue participating in active social relationships, but its historical commercial records must remain traceable.

**Classification:** MVP.

## **11.17.18 Notification Preferences and Grouping**

**Decision: Align with Module 20 using dedicated notification categories.**

For Scouts List-related notifications, use these categories:

* Invitations Received.  
* Invitations Sent and Status Updates.  
* Scout Relationships.  
* Relationship Changes.  
* Safety and Security.

Behaviour:

| Notification | User control |
| ----- | ----- |
| New invitation | Channel preferences, subject to essential delivery |
| Invitation accepted | Channel preferences |
| Invitation rejected | Channel preferences |
| Invitation withdrawn | Channel preferences |
| Invitation expiry reminder | Optional |
| Relationship established | Channel preferences |
| Relationship removed | Channel preferences |
| Blocking/security-related event | Essential controls apply |
| Administrative safety notice | Essential controls apply |

Important:

* Do not group separate invitations so aggressively that users cannot identify individual senders.  
* Preserve distinct invitation records.  
* Muting a Scout should suppress applicable nonessential notifications from that Scout.  
* Essential account and safety notifications must not be suppressed.  
* Notification preferences must not alter relationship or invitation state.

**Classification:** MVP.

## **11.17.19 Report Attachment Limits and Evidence Formats**

**Decision: Support optional evidence attachments in the MVP.**

Proposed limits:

| Requirement | Decision |
| ----- | ----- |
| Maximum attachments per report | 5 |
| Maximum file size | 10 MB each |
| Image formats | JPEG, PNG, WebP |
| Document format | PDF |
| Video evidence | Defer |
| Executable files | Prohibited |

Additional controls:

* Validate actual file content and file type.  
* Scan attachments for malicious content.  
* Strip unnecessary metadata, including GPS metadata from images where appropriate.  
* Restrict access to authorised Trust and Safety personnel.  
* Preserve original evidence securely where necessary.  
* Do not expose submitted evidence to the reported user.  
* Record upload and access events.

**Why:** Images and documents should be sufficient for most ordinary relationship-abuse reports. Video evidence adds storage, moderation and security complexity that can be deferred.

**Classification:** MVP.

## **11.17.20 Report and Blocking Record Retention**

**Decision: Use a controlled retention policy with restricted access and separate treatment of different record types.**

### **Reports**

Preserve report records while needed for:

* Investigation.  
* Appeals.  
* Repeat-offender detection.  
* Legal obligations.  
* Platform safety audits.

### **Blocking records**

Preserve:

* Who initiated the block.  
* Who was blocked.  
* When the block occurred.  
* Whether the block remains active.  
* When unblocking occurred.  
* Any authorised administrative intervention.

Blocking records should not be publicly visible.

### **Retention period**

Module 26 shall establish a default retention period of **24 months after a report is resolved or a blocking record becomes inactive**, subject to:

* Legal retention requirements.  
* Active investigations.  
* Appeals.  
* Disputes.  
* Fraud-prevention needs.  
* Data-minimisation obligations.

Records should be deleted or anonymised when no longer required.

This 24-month period is a operational default, not a claim about a statutory Nigerian retention requirement.

**Classification:** MVP.

## **11.17.21 Exceptional Relationship Restoration or Correction**

**Decision: Require a documented administrative process with maker-checker approval for exceptional changes.**

Examples:

* Incorrectly terminated relationship.  
* Technical failure that created inconsistent relationship records.  
* Incorrect invitation status caused by a system defect.  
* Verified administrative error.

The process should require:

1. A formal support or internal incident reference.  
2. Identification of both affected users.  
3. Evidence supporting the requested correction.  
4. A documented reason.  
5. Initiation by an authorised administrator.  
6. Independent approval by another authorised person.  
7. Execution through a controlled application service.  
8. Audit logging.  
9. Appropriate user notification where justified.

An administrator must not silently restore a relationship simply because one participant requests it.

Restoration must not automatically recreate old referrals, attribution or commissions.

Where a block or safety restriction exists, the restoration process must not bypass it. Any change to a block must follow the separate authorised safety process.

**Classification:** MVP.

## **11.17.22 Simultaneous Invitation and Relationship Actions**

**Decision: Use atomic, server-side operations with a clearly defined conflict-resolution rule.**

Potential conflicts include:

* Recipient accepts while sender withdraws.  
* Recipient accepts while another party blocks.  
* Recipient rejects while sender withdraws.  
* Two users send invitations to each other simultaneously.  
* Two devices attempt to accept the same invitation.

The platform should apply the following rules:

1. Only one terminal invitation transition may succeed.  
2. The first valid transaction committed by the authoritative server determines the outcome, subject to blocking and account restrictions.  
3. Blocking or a relevant account restriction must prevent subsequent acceptance.  
4. A duplicate acceptance request must not create a second relationship.  
5. A simultaneous reciprocal invitation must not create duplicate active relationships.  
6. The platform should reconcile reciprocal invitations into one active relationship when acceptance is valid.  
7. All rejected competing operations should return a clear status.  
8. Every successful state change must be recorded in relationship history.

### **Priority rule**

Where a block has already been successfully committed before an acceptance operation, the acceptance must fail.

Where acceptance has already been successfully committed before a later block, the relationship may briefly exist but must be terminated immediately when the block is processed.

**Why:** This prevents inconsistent relationships and ensures safety actions take effect predictably.

**Classification:** MVP.

## **11.17.23 Resending Invitations After Account Restrictions Are Lifted**

**Decision: Permit new invitations after restrictions are lifted, but do not automatically resend cancelled invitations.**

Rules:

* The account must be restored to an eligible status.  
* The original invitation must remain in its historical state.  
* The sender must create a new invitation.  
* The normal invitation rate limits apply.  
* Any outstanding rejection-based waiting period remains applicable.  
* A block must continue to prevent invitations until it is removed through the appropriate process.  
* The system must not treat the lifting of an account restriction as permission to bypass previous recipient decisions.

**Why:** Restoring account functionality should not erase the recipient's earlier choices or automatically restart unwanted contact.

**Classification:** MVP.

## **11.17.24 Accepting Invitations Through Email Links**

**Decision: Allow email links to open the invitation, but require authentication and an explicit acceptance action.**

The recommended process:

1. Recipient receives an invitation email.  
2. Recipient selects the secure invitation link.  
3. If unauthenticated, the recipient is directed to login or registration.  
4. After authentication, the system verifies that the authenticated user is the intended recipient.  
5. The invitation details are displayed.  
6. The recipient explicitly chooses Accept or Reject.  
7. The system revalidates invitation status, expiry, account restrictions and blocking.  
8. The action is processed through the normal server-side invitation service.

The email link must never automatically accept the invitation.

### **Security requirements**

* Use unpredictable, signed or otherwise securely generated invitation tokens.  
* Avoid exposing internal user IDs.  
* Use a defined token validity period.  
* Make tokens revocable.  
* Prevent token reuse where the token is intended to be single-use.  
* Do not allow an email link to bypass account restrictions.  
* Do not allow a forwarded invitation link to be accepted by an unintended user.  
* Protect against automated email-security scanners inadvertently triggering an acceptance action.

**Why:** Email links reduce friction, but acceptance must remain an intentional action by the correct authenticated recipient.

**Classification:** MVP.

---

# **Consolidated Decision Register**

| No. | Outstanding item | Decision | Scope |
| ----- | ----- | ----- | ----- |
| 1 | Discovery fields | Username and display name only | MVP |
| 2 | Suggested Scouts | Basic explainable suggestions | MVP |
| 3 | Contact-book matching | Defer contact matching and sync | Post-MVP |
| 4 | Invitation message | Optional, maximum 250 characters | MVP |
| 5 | External invitations | In-app and secure external invitation links | MVP |
| 6 | Rate limits | 5/hour, 20/day, 100 pending | MVP |
| 7 | Reinvitation after rejection | 30-day waiting period | MVP |
| 8 | Reinvitation after withdrawal/expiry | 7-day waiting period | MVP |
| 9 | Expiry reminders | One reminder 72 hours before expiry | MVP |
| 10 | Delivery retries | Three attempts within 24 hours | MVP |
| 11 | Search pagination | 20 results per page; P95 under 2 seconds | MVP |
| 12 | Private Scout groups | Defer | Post-MVP |
| 13 | Relationship history | Personal history only; controlled retention | MVP |
| 14 | Public profile after blocking | Hide through ordinary discovery/navigation | MVP |
| 15 | Pending invitations after blocking | Cancel invitations in both directions | MVP |
| 16 | Invitations during account restrictions | Cancel on suspension/closure; enforce restrictions | MVP |
| 17 | Relationships after closure | End active relationships; preserve history | MVP |
| 18 | Notifications | Dedicated categories aligned with Module 20 | MVP |
| 19 | Report attachments | Five files, 10 MB each, JPEG/PNG/WebP/PDF | MVP |
| 20 | Report/block retention | Proposed 24-month inactive-record default, subject to law | MVP |
| 21 | Administrative correction | Maker-checker approval and audit | MVP |
| 22 | Simultaneous actions | Atomic processing; first valid committed action, subject to restrictions | MVP |
| 23 | Restrictions lifted | New invitation required; no automatic resend | MVP |
| 24 | Email acceptance | Secure link, authentication and explicit acceptance | MVP |

# **Five Important Decisions**

Although all 24 deserve consideration, pay particular attention to these five:

**1\. Do not expose email addresses or phone numbers through Scout Discovery.**  
Users should be discoverable through public identifiers, not through private contact information.

**2\. Support external invitation links.**  
This is commercially important because users should be able to introduce Nairascout to people who have not registered yet. However, the link must not establish a relationship automatically.

**3\. Make blocking effective across all invitation channels.**  
A user must not be able to bypass a block by generating another invitation link or switching to email.

**4\. Preserve relationship history independently of active relationships.**  
Removal, blocking and account closure must not destroy historical referral or financial records.

**5\. Make relationship-state changes atomic.**  
This is a technical requirement with significant business consequences. A system that creates inconsistent reciprocal relationships will eventually produce disputes and unreliable referral eligibility.

---

## **11.18 Module Dependencies**

Module 11 depends on, and must remain consistent with, the following modules:

| Module | Dependency |
| ----- | ----- |
| Module 3 | User roles, permissions, account statuses, restrictions and account closure |
| Module 4 | Registration, authentication, account identity and session management |
| Module 5 | Scout profiles, Scout account management and Scout dashboard |
| Module 9 | Public profiles and Scout discovery presentation |
| Module 10 | Buyer identity and purchasing experience where relevant |
| Module 12 | Product referral eligibility and referral creation |
| Module 13 | Referral attribution and preservation of referral ancestry |
| Module 20 | In-app, email and other notification channels |
| Module 21 | Trust, safety, blocking, abuse prevention and moderation |
| Module 22 | Reporting, complaints and customer support |
| Module 26 | Security, privacy, access control and data protection |
| Module 27 | Performance, availability and other non-functional requirements |
| Module 28 | Invitation expiry, background processing and automated relationship tasks |

---

## **11.19 Module-Level Business Rules and Acceptance Principles**

The following principles must be satisfied before Module 11 can be accepted for implementation.

1. Every registered user has an individual Scouts List.  
2. Scouts Lists are private by default.  
3. A Scouts List relationship is reciprocal.  
4. A relationship is established only through a valid acceptance process.  
5. Invitation creation does not establish a relationship.  
6. Invitation acceptance does not create a product referral.  
7. A Scouts List relationship does not create referral ancestry or commission eligibility.  
8. Scouts List invitations are distinct from product referrals.  
9. Scouts List invitations have a default validity of 30 calendar days.  
10. A recipient cannot accept an expired, rejected or withdrawn invitation.  
11. Duplicate active invitations between the same pair of users are prevented.  
12. Either participant may remove an active relationship.  
13. Removing a relationship ends the reusable connection for both participants.  
14. A removed relationship may be re-established only through a new valid invitation and acceptance.  
15. Muting is unilateral and does not end the relationship.  
16. Muting does not automatically prevent referral delivery.  
17. Blocking ends the active relationship and prevents new prohibited interactions.  
18. Unblocking does not automatically restore a relationship.  
19. Blocking, muting and removal do not erase referral ancestry or financial records.  
20. Reporting and blocking remain separate functions.  
21. Private Scouts List membership must not be exposed to other users.  
22. Seller team membership does not grant access to personal Scouts Lists.  
23. Invitation and relationship state changes must be authorised and audited.  
24. Historical invitation and relationship records must be preserved appropriately.  
25. Relationship-management actions must be enforced server-side, not solely through frontend controls.  
26. Background expiry processing must not be the only protection against accepting expired invitations.  
27. The system must handle simultaneous relationship-state changes without inconsistent or duplicate relationships.  
28. Administrative access to private relationship records must be limited and audited.

---

## **11.20 Module Approval and Sign-off**

Module 11 is approved.

Approval confirms acceptance of the functional requirements and business rules contained in this module, together with any recommendations subsequently adopted by the user.

Approval does not independently authorise:

* Final database schema implementation.  
* Final API contracts.  
* Final UI designs.  
* Production configuration.  
* Third-party integration activation.  
* Production deployment.

These remain subject to their respective design, security, testing and release-management processes.

---

## **Important design considerations before approval**

There are five areas to examine particularly carefully when reviewing this module:

1. **Discovery and privacy:** Nairascout should make it easy to find people without turning private contact networks into publicly searchable directories.  
2. **Invitation abuse:** Repeated invitations after rejection could become harassment. The platform needs configurable controls rather than relying solely on users blocking one another.  
3. **Removal versus blocking:** Removal should simply end the relationship; blocking should additionally prevent future interaction. Keeping these functions distinct is important.  
4. **Relationship history:** Removing a Scout must never erase existing referrals, attribution or financial entitlements.  
5. **Account closure:** Closing an account should not automatically destroy relationship records needed to preserve historical referral and transaction integrity.

Keep the MVP focused on username/display-name discovery, reciprocal invitations, a private Scouts List, and the four relationship controls: remove, mute, block and report. Defer contact-book synchronisation, automatic contact matching and advanced Scout discovery until the core relationship system has been tested.

---

## **Overall resolution**

Adopt all 24 decisions, including the MVP/Post-MVP distinctions.

One qualification: the 24-month retention default should be finalised through the data-retention policy in Module 26 and legal review before production implementation. Likewise, the proposed invitation rate limits should be configurable rather than hard-coded.

