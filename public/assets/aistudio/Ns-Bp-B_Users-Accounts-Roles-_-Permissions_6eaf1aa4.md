# **NAIRASCOUT BLUEPRINT**

# **PART B — USERS, ACCOUNTS, ROLES AND PERMISSIONS**

**Status:** Submitted for Review and Approval

This part builds on the approved principle that every registered user starts with a Scout Account and can activate Seller capabilities without creating a second, unrelated user identity.

It also incorporates the approved Scouts List controls, Seller verification requirement and account-closure protections.

## **B1. Account Architecture**

### **B1.1. One User, One Primary Identity**

NairaScout shall use a unified user identity architecture.

Every registered individual shall have one primary user identity, under which the platform provides Scout functionality and, where activated, Seller functionality.

The architecture shall follow this principle:

**One User Identity → Scout Capabilities \+ Optional Seller Capabilities**

A user shall not be required to create a second unrelated account to become a Seller.

### **B1.2. Default Account Type**

Every newly registered user shall start with a Scout Account.

Scout functionality is the foundation of participation in NairaScout.

A user does not need to activate Seller capabilities or subscribe to a Seller plan to:

* Browse the marketplace.  
* Purchase products.  
* Maintain a Scouts List.  
* Receive product referrals.  
* Refer products to other Scouts.  
* Participate in eligible referral commissions.  
* Manage their Scout wallet.

### **B1.3. Seller Account Activation**

A Scout may activate Seller capabilities by completing the Seller registration and onboarding process.

Upon successful activation, the user retains all Scout capabilities and gains access to Seller functionalities.

The user's profile shall display an appropriate Seller badge.

The Seller badge indicates that the user has activated Seller capabilities. It must not, by itself, imply that every product, transaction or business activity has been independently verified.

### **B1.4. Account Identity Separation**

The platform shall distinguish between:

1. The user's authentication identity.  
2. The user's Scout profile.  
3. The user's Seller profile, where applicable.  
4. The user's financial records.  
5. The user's verification records.  
6. The user's referral and commercial activity records.

These records may be associated with one user identity but must retain their separate purposes and access controls.

### **B1.5. Account Relationship**

The following conceptual relationship shall guide the architecture:

| Record | Purpose |
| ----- | ----- |
| User Account | Represents the user's primary identity and authentication credentials. |
| Scout Profile | Holds information and preferences relevant to Scout activities. |
| Seller Profile | Holds commercial information relevant to selling activities. |
| Verification Record | Records identity, business and other required verification checks. |
| Wallet | Records the user's eligible commission balances and financial transactions. |
| Referral Records | Preserve the user's referral activity and referral ancestry. |
| Notification Preferences | Store the user's communication and notification choices. |
| Security Records | Record authentication, security and relevant account-access events. |

A Seller profile shall not replace or duplicate the underlying Scout identity.

---

## **B2. Scout Account**

### **B2.1. Purpose**

The Scout Account is the standard account available to every registered NairaScout user.

It provides access to the consumer and referral-marketing functionalities of the platform.

### **B2.2. Scout Capabilities**

A Scout shall be able to:

1. Browse the product marketplace.  
2. Discover relevant product listings.  
3. Select preferred product categories.  
4. Configure referral preferences.  
5. Maintain a personal Scouts List.  
6. Search for other registered Scouts.  
7. Invite users to join their Scouts List.  
8. Accept or reject Scouts List invitations.  
9. Refer products to eligible contacts.  
10. Receive product referrals.  
11. View products received in the Referrals Inbox.  
12. Purchase products directly.  
13. Purchase products through referral cards.  
14. Share external product referral links.  
15. Monitor personal referral activities.  
16. Monitor eligible downstream referral activities through permitted aggregate statistics.  
17. Earn qualifying referral commissions.  
18. View pending commissions.  
19. View available commission balances.  
20. Request withdrawals, subject to applicable requirements.  
21. Review commission transaction histories.  
22. Manage delivery addresses.  
23. Manage personal profile information.  
24. Configure notification preferences.  
25. Control unwanted referrals and invitations.  
26. Report abusive users or referral activity.

### **B2.3. Scout Account Cost**

A Scout Account shall be free.

A user shall not be required to purchase a Seller subscription or pay a membership fee to access ordinary Scout functionality.

### **B2.4. Scout Account Independence**

A Scout's participation in referral marketing shall not depend on whether they also operate a Seller Account.

A Scout may earn eligible commissions regardless of whether they have activated Seller capabilities.

---

## **B3. Seller Account**

### **B3.1. Purpose**

The Seller Account provides commercial selling capabilities to users who wish to publish products and conduct business through NairaScout.

It is an extension of the existing user identity, not an independent authentication identity.

### **B3.2. Seller Capabilities**

A user with an active Seller Account shall retain all Scout capabilities and additionally be able to:

1. Create product listings.  
2. Edit product listings.  
3. Publish product listings, subject to subscription allowances.  
4. Republish expired listings, subject to publication allowances.  
5. Manage product prices.  
6. Manage product availability.  
7. Manage inventory.  
8. Upload product images and permitted videos.  
9. Manage product categories.  
10. Manage Seller information.  
11. Manage customer orders.  
12. Accept and process orders.  
13. Update fulfilment status.  
14. Manage delivery information.  
15. Monitor direct marketplace purchases.  
16. Monitor referral-generated purchases.  
17. Monitor product referral activity.  
18. Review sales analytics.  
19. Review referral analytics.  
20. Monitor commission expenses.  
21. Monitor Seller proceeds and settlement records.  
22. Manage Seller subscriptions.  
23. Manage Seller account settings.

The precise capabilities available under each subscription plan shall be governed by Part C.

### **B3.3. Seller Badge**

A user who successfully activates Seller capabilities shall receive a Seller badge.

The badge shall be displayed in appropriate public-facing areas, including:

* Product cards.  
* Product detail pages.  
* Seller profiles.  
* Relevant referral cards.  
* Other marketplace interfaces where Seller identification is useful.

The badge shall be governed by the Seller account's current status.

The interface must distinguish Seller activation from verification status. A badge must not misrepresent the extent of verification completed.

### **B3.4. Seller Onboarding**

Seller onboarding shall collect the information necessary to establish the Seller profile and determine eligibility to use selling capabilities.

The onboarding process shall include:

1. Seller profile creation.  
2. Seller type selection, where applicable.  
3. Required personal or business information.  
4. Required contact information.  
5. Relevant identity and business verification information.  
6. Subscription plan selection, where applicable.  
7. Acceptance of applicable Seller terms.  
8. Review of the Seller application.  
9. Seller activation or rejection.

### **B3.5. Seller Verification Before First Publication**

Seller verification is mandatory before the first product listing can be published.

The platform shall collect appropriate business and identity information, subject to applicable legal requirements.

The system shall distinguish:

* Verification information submitted.  
* Verification in progress.  
* Verification approved.  
* Verification rejected.  
* Additional information requested.  
* Verification suspended or requiring review.

A Seller who has not satisfied the applicable verification requirements shall not be permitted to publish products.

A user may be permitted to prepare draft listings before verification is completed, provided that unpublished drafts cannot be purchased or distributed as active listings.

### **B3.6. Seller Subscription Independence**

Seller subscription status shall be separate from Scout eligibility.

A Seller whose subscription expires or is downgraded shall not automatically lose their Scout Account.

Any restrictions resulting from subscription expiry or downgrade shall apply to Seller capabilities according to Part C.

---

## **B4. Individual Sellers and Business Sellers**

### **B4.1. Seller Categories**

The platform should accommodate:

1. Individuals selling products in their own capacity.  
2. Registered businesses selling products through authorised representatives.

The Seller onboarding process should identify the relevant Seller category.

### **B4.2. Individual Seller**

An individual Seller shall operate through their own user identity and associated Seller profile.

The platform shall collect the information required for identity verification and Seller operations.

### **B4.3. Business Seller**

Where a business operates on NairaScout, the platform should distinguish the business entity from the individual user or representative administering it.

A business Seller may require:

* Business identity information.  
* Business contact information.  
* Registration information, where applicable.  
* Ownership or authorised-representative information.  
* Business verification records.  
* Settlement information.  
* Authorised user membership.

### **B4.4. Business Ownership and Representation**

A business account must have an identifiable authorised owner or administrator.

The system should preserve the distinction between:

* The business entity.  
* Its legal or beneficial owners, where required.  
* Its authorised representatives.  
* Its operational team members.

The exact ownership-transfer and business-account administration procedures remain to be specified in the implementation requirements.

### **B4.5. Business Team Accounts**

The Sprawl subscription includes Seller team-account capabilities.

The platform shall therefore support multiple authorised users working under an eligible Seller business.

Team membership shall not create unrelated ownership of the business's products, orders or financial records.

Team access shall be governed by assigned permissions.

The detailed team-role structure and permission matrix remain to be finalised.

---

## **B5. User Profiles**

### **B5.1. Scout Profile**

Each Scout shall have a profile containing the information necessary for identification and participation.

The Scout profile may include:

* Profile photograph.  
* Display name.  
* Username.  
* Short biography, where supported.  
* Location information, where voluntarily supplied and relevant.  
* Preferred product categories.  
* Referral preferences.  
* Scouts List information.  
* Applicable public activity indicators.  
* Seller badge, where applicable.

### **B5.2. Username**

Each Scout shall have a unique username.

The username shall be usable for profile discovery and other authorised user-identification functions.

The platform should prevent unauthorised users from changing their identity in ways that facilitate impersonation or misrepresentation.

### **B5.3. Profile Visibility**

The platform shall distinguish between information intended for public display and information intended only for the account owner or authorised platform personnel.

Public profile information should be limited to information necessary for identification and legitimate platform participation.

Private account information must not become publicly accessible merely because a user participates in referral marketing.

### **B5.4. Seller Profile**

A Seller profile shall contain relevant commercial information, which may include:

* Seller or business name.  
* Seller description.  
* Business category.  
* Business location, where appropriate.  
* Business contact information.  
* Verification status.  
* Product listings.  
* Relevant commercial policies.  
* Other information necessary for marketplace transactions.

### **B5.5. Information Classification**

The system shall classify profile and account information into appropriate access categories.

| Information category | Intended access |
| ----- | ----- |
| Public profile information | Other users, subject to profile visibility rules. |
| Public Seller information | Marketplace users and prospective buyers. |
| Private personal information | Account owner and specifically authorised systems or personnel. |
| Financial information | Account owner and authorised financial operations personnel. |
| Verification evidence | Authorised verification personnel and permitted service providers. |
| Security information | Account owner and authorised security personnel. |
| Internal risk and fraud information | Restricted platform personnel and authorised systems. |

Sensitive verification evidence shall not be exposed through public profiles, product listings or ordinary user search results.

---

## **B6. User Roles and Platform Permissions**

### **B6.1. Role Separation**

NairaScout shall distinguish between:

1. Account capabilities.  
2. Operational roles.  
3. Administrative permissions.

A person may be a Scout and Seller simultaneously without necessarily holding any platform administrative role.

### **B6.2. User Roles**

The following roles establish the initial account structure:

| Role | Description |
| ----- | ----- |
| Scout | Standard registered user participating in shopping and referral activities. |
| Individual Seller | Scout with activated individual selling capabilities. |
| Business Owner | Authorised owner of a business Seller account. |
| Business Administrator | User authorised to administer an eligible business account. |
| Team Member | User granted specific business-operational permissions. |
| Platform Administrator | Authorised NairaScout staff member responsible for platform administration. |

The Business Administrator and Team Member roles are proposed functional roles; their precise implementation will depend on the final Sprawl team-account design.

### **B6.3. Least-Privilege Principle**

The platform shall grant each role only the permissions necessary to perform its authorised activities.

Users shall not gain access to financial, identity, verification or administrative information merely because they have access to another part of the platform.

### **B6.4. Server-Side Permission Enforcement**

Permissions must be enforced at the server/API and data-access layers.

Hiding a button or restricting a screen in the user interface shall not be considered sufficient access control.

Unauthorised requests must be rejected even when initiated outside the normal interface.

### **B6.5. Permission Changes**

Changes to business membership, user roles or administrative permissions shall be recorded.

The audit record should identify:

* The actor making the change.  
* The affected account.  
* The permission or role changed.  
* The previous and new values.  
* The date and time.  
* The outcome.

Revoked permissions must cease to authorise new actions once the change takes effect.

---

## **B7. Scouts List Invitations and Contact Controls**

### **B7.1. Invitation and Referral Are Separate Operations**

The platform shall preserve the distinction between:

**INVITE:** Add another user to your Scouts List.

**REFER:** Send a particular product to someone on your Scouts List.

Accepting a Scouts List invitation shall not automatically establish a product referral relationship.

Similarly, referring a product to someone shall not create an obligation for that recipient to refer the product further.

### **B7.2. Invitation Acceptance**

A user receiving a Scouts List invitation shall be able to:

* Accept the invitation.  
* Reject the invitation.

An accepted invitation establishes a reusable contact relationship for permitted referral activities.

It does not automatically establish a referral chain for every product.

### **B7.3. Invitation Expiry**

Pending invitations shall have an expiry mechanism.

The invitation expiry period shall be configurable.

An expired invitation shall no longer be actionable as an active pending invitation.

### **B7.4. Invitation Withdrawal**

The sender shall be able to withdraw a pending invitation before acceptance.

A withdrawn invitation shall not establish a Scouts List relationship.

### **B7.5. Contact Removal**

A Scout shall be able to remove an existing contact from their Scouts List.

Removing a contact shall prevent the removed relationship from being used for new referral actions that require an active Scouts List relationship.

Removal shall not erase historical referral events or legitimate financial records.

### **B7.6. Invitation Preferences**

A user shall be able to control whether other users can send them Scouts List invitations.

The system shall respect the recipient's applicable invitation preferences.

### **B7.7. Blocking**

A user shall be able to block another user.

Blocking shall prevent the blocked user from initiating prohibited contact and referral interactions with the blocking user.

The platform shall define the exact treatment of existing contacts, outstanding referrals and notifications under the blocking rules.

### **B7.8. Reporting**

Users shall be able to report abusive users, unwanted solicitation and inappropriate referral activity.

Reports shall be available to authorised moderation personnel for review.

### **B7.9. Referral Communication Controls**

A Scout shall be able to:

* Mute product referrals.  
* Control referral notifications.  
* Block individual Scouts.  
* Report abusive referrals.  
* Limit unwanted solicitation.

These controls shall operate independently of the Scout's ability to participate in ordinary marketplace shopping.

The platform shall also apply notification rate limits to reduce excessive or abusive referral communications.

---

## **B8. Account Verification**

### **B8.1. Verification Categories**

NairaScout shall distinguish between different verification purposes.

These may include:

1. Contact verification.  
2. Identity verification.  
3. Business verification.  
4. Seller verification.  
5. Financial or payout-related verification.

Completion of one verification category shall not automatically imply completion of another.

### **B8.2. Scout Verification**

The general Scout registration process shall support appropriate account authentication and contact verification.

Additional identity checks may be required where necessary for specific activities, including financial withdrawals, risk management or legal compliance.

The exact requirements for Scout identity verification and withdrawal eligibility remain subject to the selected verification and payment-provider arrangements.

### **B8.3. Seller Verification**

Seller verification is mandatory before the first product publication.

The platform shall maintain a record of the verification process and its outcome.

### **B8.4. Verification Status**

The system shall support, at minimum, the following verification states:

| Status | Meaning |
| ----- | ----- |
| NOT\_SUBMITTED | Required verification information has not been submitted. |
| PENDING | Submitted information is awaiting review or processing. |
| APPROVED | The relevant verification requirements have been satisfied. |
| REJECTED | Verification has not been approved. |
| ACTION\_REQUIRED | Additional information or correction is required. |
| SUSPENDED | A previously approved verification status has been suspended pending review. |

These are proposed internal status labels and may be refined during technical specification.

### **B8.5. Verification Evidence**

Verification evidence shall be accessible only to authorised personnel and systems.

The platform shall record material verification events, including:

* Submission.  
* Review.  
* Approval.  
* Rejection.  
* Requests for additional information.  
* Changes to verification status.

### **B8.6. Verification Reassessment**

Material changes to Seller identity, ownership or business information may trigger additional verification.

The platform shall be able to restrict relevant Seller activities while a required reassessment remains unresolved.

---

## **B9. Account Status and Restrictions**

### **B9.1. Account Lifecycle**

The platform should maintain an explicit account lifecycle.

Proposed account statuses include:

| Status | Meaning |
| ----- | ----- |
| PENDING\_VERIFICATION | Account creation or required verification is incomplete. |
| ACTIVE | Account is authorised to use permitted platform functionality. |
| RESTRICTED | Specific activities have been temporarily or permanently limited. |
| SUSPENDED | Account access or selected activities have been suspended pending review or enforcement. |
| CLOSED | Account has been closed by the user or through an authorised platform process. |

The final status model shall distinguish account-level restrictions from Seller-specific restrictions and verification status.

### **B9.2. Active Account**

An active account may use the functionalities permitted by its account type, subscription status, verification status and applicable platform rules.

### **B9.3. Restricted Account**

A restricted account may retain access to some functionalities while selected activities are disabled.

For example:

* A Seller with an expired subscription may be unable to publish new listings.  
* A user undergoing a financial risk review may be temporarily unable to withdraw affected funds.  
* A user whose referral activity is under investigation may have selected referral functions restricted.

Restrictions shall be proportionate to the underlying issue.

### **B9.4. Suspended Account**

A suspended account shall not be allowed to perform activities prohibited by the suspension.

The platform shall communicate the relevant restriction to the affected user where doing so is appropriate and does not compromise an investigation or security control.

### **B9.5. Seller-Specific Suspension**

Where possible, a Seller-specific suspension should not automatically disable unrelated Scout functionality.

For example, a Seller whose selling privileges have been suspended may retain permission to access permitted shopping functions.

This separation is subject to the reason for suspension and any wider platform safety or fraud concerns.

### **B9.6. Fraud-Related Suspension**

Fraud-related suspension may affect pending commissions associated with the suspected activity.

The platform shall be able to place affected pending commissions on hold while the relevant review is conducted.

A fraud-related suspension shall not automatically erase legitimate accrued commissions or historical referral records.

---

## **B10. Account Closure and Historical Record Preservation**

### **B10.1. Voluntary Account Closure**

A user shall be able to request account closure through the applicable account-management process.

The platform shall provide appropriate information about the consequences of closure, including the treatment of:

* Active listings.  
* Outstanding orders.  
* Pending commissions.  
* Available commission balances.  
* Withdrawal requests.  
* Referral relationships.  
* Financial and transaction records.

### **B10.2. Preservation of Referral Ancestry**

Voluntary account closure shall not erase historical referral ancestry.

Referral events that were validly created before closure shall remain part of the historical record.

This is necessary to preserve the integrity of purchase attribution and commission calculations.

### **B10.3. Preservation of Legitimate Accrued Commissions**

Voluntary account closure shall not automatically erase legitimate accrued commissions.

The platform shall preserve the relevant financial entitlement and its associated ledger records.

Payment of any remaining available balance shall remain subject to applicable identity, payout, legal and financial requirements.

### **B10.4. Pending Transactions**

Closing an account shall not automatically cancel outstanding commercial obligations.

For example:

* An existing paid order may still require Seller fulfilment.  
* A buyer may still need to receive a refund or remedy.  
* A commission may still need to be finalised or reversed.  
* An outstanding dispute may still require resolution.

The platform shall retain the records necessary to complete these obligations.

### **B10.5. Historical Financial Records**

Financial records shall not be deleted merely because a user closes their account.

Reversals shall be represented by separate ledger entries rather than by deleting or overwriting original financial transactions.

### **B10.6. Account Reopening**

The platform may support account reactivation or reopening, subject to security, verification and policy requirements.

The treatment of previous restrictions and verification results shall be determined by the reason for closure and the circumstances of reactivation.

---

## **B11. Account Security and Recovery**

### **B11.1. Authentication**

The platform shall support secure user registration and authentication through the approved authentication approach.

The authentication method shall be defined in the Technical Architecture part.

### **B11.2. Email OTP for External Buyers**

External recipients who access product referral links shall be able to proceed through a low-friction checkout onboarding process.

The approved approach includes email OTP verification.

The platform shall preserve the original referral attribution throughout:

* Email submission.  
* OTP verification.  
* Account creation or authentication.  
* Checkout continuation.  
* Payment completion.

Authentication shall not erase or replace valid referral attribution.

### **B11.3. Account Recovery**

The platform shall provide a secure account recovery process.

Recovery procedures shall not disclose credentials or private account information to unauthorised parties.

### **B11.4. Session and Access Management**

The platform should support:

* Secure session management.  
* Session expiry.  
* Revocation of access following appropriate security events.  
* Protection against unauthorised account access.  
* Appropriate controls for compromised accounts.

### **B11.5. Sensitive Account Changes**

Material changes to account identity, contact information, financial destinations or business ownership should be subject to appropriate verification and security checks.

---

## **B12. Privacy and Data Access Boundaries**

### **B12.1. General Principle**

A user's participation in NairaScout shall not grant other users unrestricted access to their personal information or private commercial activities.

### **B12.2. Scouts List Privacy**

Scouts List relationships shall be governed by the applicable invitation and contact rules.

The existence of a referral relationship shall not automatically grant access to private conversations or unrelated account information.

### **B12.3. Aggregate Referral Statistics**

Scout search results may display aggregate indicators such as:

* Working with: Number of distinct product referral chains in which the Scout has participated.  
* Total sold: Units from completed, non-reversed purchases attributable to those chains in which the Scout qualified for commission.

These statistics shall not expose:

* Downstream buyer names.  
* Private contact details.  
* Individual referral conversations.  
* Private referral histories.  
* Individual transaction details.

A purchase shall not be counted multiple times merely because several eligible Scouts can see it in their aggregate statistics.

### **B12.4. Financial Privacy**

A Scout shall have access to their own wallet and commission records, subject to appropriate account security.

A Scout shall not have unrestricted access to another Scout's financial records.

### **B12.5. Verification Privacy**

Verification documents and evidence shall be accessible only to authorised verification personnel and permitted service providers.

### **B12.6. Administrative Access**

Platform administrative access shall be controlled according to operational responsibility and least-privilege principles.

Not every administrator should automatically have access to every user's financial, identity or private account information.

---

## **B13. Account Audit and Activity Records**

### **B13.1. Auditable Events**

The platform shall maintain appropriate audit records for material account activities, including:

1. Account registration.  
2. Authentication and security events.  
3. Account recovery.  
4. Profile changes.  
5. Seller activation.  
6. Verification submissions and decisions.  
7. Subscription changes.  
8. Business membership changes.  
9. Role assignments and revocations.  
10. Account restrictions.  
11. Suspensions.  
12. Account closure.  
13. Reactivation.  
14. Financial destination changes.  
15. Material administrative actions.

### **B13.2. Audit Record Contents**

An audit record should contain, as applicable:

* Event identifier.  
* Affected account.  
* Actor responsible.  
* Action performed.  
* Relevant previous and new values.  
* Event timestamp.  
* Outcome.  
* Reason or authorisation reference.  
* Related record identifier.

### **B13.3. Audit Integrity**

Material audit records shall be protected against unauthorised modification or deletion.

Access to audit records shall itself be controlled and auditable.

---

## **B14. Part B Business Rules**

The following rules summarise the requirements established in this part.

| Reference | Business rule |
| ----- | ----- |
| B14.1 | Every registered user starts with a free Scout Account. |
| B14.2 | Seller functionality is added to the existing user identity. |
| B14.3 | A user does not need a Seller Account to participate in referral marketing. |
| B14.4 | Seller subscription fees are independent of Scout commission eligibility. |
| B14.5 | Seller verification is mandatory before the first product publication. |
| B14.6 | A Seller badge must not imply verification beyond what has actually been completed. |
| B14.7 | Inviting a user to a Scouts List is separate from referring a product. |
| B14.8 | Accepting a Scouts List invitation does not automatically establish a product referral. |
| B14.9 | Users must be able to accept or reject invitations. |
| B14.10 | Users must be able to withdraw pending invitations. |
| B14.11 | Users must be able to remove contacts, block unwanted contacts and report abusive users. |
| B14.12 | Users must be able to control whether they receive Scouts List invitations. |
| B14.13 | Account permissions must be enforced beyond the user interface. |
| B14.14 | Account closure must not erase historical referral ancestry or legitimate accrued commissions. |
| B14.15 | Fraud-related suspension may hold affected pending commissions. |
| B14.16 | Financial and verification information must be protected through restricted access. |
| B14.17 | Material account and permission changes must be auditable. |
| B14.18 | Business team access must be permission-controlled and must not create unrelated ownership of business records. |

---

## **B15. Matters Requiring Further Specification**

The following matters are not yet finalised and should remain open until separately reviewed and approved.

| Matter | Current position |
| ----- | ----- |
| General registration authentication method | To be defined in the Technical Architecture. |
| Scout identity verification requirements | To be established according to applicable activities and legal requirements. |
| Withdrawal-specific verification | Subject to Bachs and verification-provider requirements. |
| Business ownership verification | Detailed procedure to be specified. |
| Sprawl team-account roles | Permission structure to be designed. |
| Invitation expiry period | Configurable period; exact duration remains open. |
| Account suspension appeal process | To be developed in the Trust, Safety and Governance parts. |
| Account reactivation rules | To be developed further. |
| Data retention and deletion periods | To be defined in the Privacy and Security parts. |
| Exact effects of blocking on existing referral records | To be specified in the Referral Management part. |

These matters should not be treated as approved operational rules until they have been separately resolved.

---

## **B16. Part B Acceptance Criteria**

Part B shall be considered complete when the following requirements are satisfied:

1. Every user has one primary identity.  
2. Every newly registered user receives Scout functionality.  
3. Seller capabilities can be activated without creating a second unrelated user identity.  
4. Seller users retain Scout functionality.  
5. Seller verification is enforced before first publication.  
6. Public Seller badges accurately represent Seller status.  
7. Individual and business Seller structures are distinguished.  
8. Seller team access can be permission-controlled.  
9. Profile information is classified according to access requirements.  
10. Scouts List invitations and product referrals remain separate operations.  
11. Invitation acceptance, rejection, expiry and withdrawal are supported.  
12. Contact removal, blocking, reporting and invitation preferences are supported.  
13. Permissions are enforced at the server and data-access layers.  
14. Account restrictions can be applied without unnecessarily disabling unrelated capabilities.  
15. Historical referral ancestry survives voluntary account closure.  
16. Legitimate accrued commissions are preserved following voluntary account closure.  
17. Fraud-related suspension can hold affected pending commissions.  
18. Sensitive financial, identity and verification information is protected.  
19. Material account activities and permission changes are auditable.  
20. Outstanding account and role decisions are explicitly documented.

## **Approved Decisions**

I approve the overall account architecture, particularly these five foundational decisions:

1. **One identity:** A user has one primary identity, with optional Seller capabilities.  
2. **Scout-first participation:** Every user starts as a free Scout, and no Seller subscription is required to earn referral commissions.  
3. **Verification before selling:** Seller verification must be completed before the first product publication.  
4. **Relationship control:** Scouts control invitations, contact relationships and unwanted referrals.  
5. **Historical continuity:** Closing an account does not erase valid referral ancestry or legitimate accrued commissions.

One important design recommendation is to keep **account status, Seller status, verification status and subscription status as separate dimensions**. For example, a user's Scout Account could remain active while their Seller privileges are suspended or their Seller subscription expires. This avoids unnecessarily restricting unrelated activities.

