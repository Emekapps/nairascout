# **PART 2 — ACCOUNT MANAGEMENT AND USER EXPERIENCES**

# **MODULE 4 — REGISTRATION, AUTHENTICATION AND ACCOUNT MANAGEMENT**

**Document:** NairaScout Product Requirements Document  
**Module:** 4 of 31  
**Title:** Registration, Authentication and Account Management  
**Status:** Submitted for Review and Approval  
**Authority:** Approved NairaScout Blueprint, Parts A–S  
**Related Modules:**

* Module 1 — PRD Overview and Document Governance  
* Module 2 — Product Overview and Functional Scope  
* Module 3 — User Types, Roles and Permissions  
* Module 5 — Scout Profiles and Scout Account Management  
* Module 6 — Seller Activation, Verification and Subscription Management

---

## **4.1 User Registration**

### **4.1.1 Registration Objective**

NairaScout must provide a straightforward registration process through which a new user can create one platform account and gain access to the permitted features of the platform.

Registration must establish the user's identity within NairaScout without requiring the user to register separately as a Scout, Buyer and Seller.

Every successfully registered user receives a free Scout Account by default.

Seller capabilities are optional and must be activated separately.

### **4.1.2 Registration Eligibility**

A person may register if they:

1. Meet the platform's applicable eligibility requirements.  
2. Provide the information required for registration.  
3. Agree to the applicable Terms of Service.  
4. Acknowledge the applicable Privacy Notice.  
5. Complete the required verification steps.  
6. Are not prohibited from registering under applicable platform policies or legal requirements.

The platform must not permit registration by users who are legally or otherwise ineligible under its approved policies.

### **4.1.3 Registration Methods**

The initial registration experience must support account creation using an email address.

The platform must:

* Accept a valid email address.  
* Check whether the email address is already associated with an account.  
* Collect the required registration information.  
* Establish the user's authentication credentials.  
* Initiate email verification.  
* Record acceptance of applicable terms and policies.

Additional registration identifiers or methods, including phone-number-based registration and third-party social login, may be introduced through approved product changes.

### **4.1.4 Registration Information**

The initial registration form should collect only information necessary to create and secure the account.

Required information should include:

* Full name.  
* Email address.  
* Password.  
* Acceptance of Terms of Service.  
* Acknowledgement of the Privacy Notice.

Other information, such as phone number, profile image, location or additional personal details, should be collected only where necessary for an approved feature or operational requirement.

The platform must avoid collecting unnecessary personal information during initial registration.

### **4.1.5 Unique Email Address**

An email address used as an account identifier must be unique within the platform.

If an email address is already associated with an account, the registration process must not create a duplicate identity.

The user should receive an appropriate message explaining that the email address is already registered and be directed to the login or account-recovery process.

The system must not expose sensitive information about the existing account.

### **4.1.6 Registration Validation**

Before accepting registration, the platform must validate:

* Email address format.  
* Required fields.  
* Password requirements.  
* Terms acceptance.  
* Email uniqueness.  
* Applicable registration restrictions.  
* Required anti-abuse controls.

Invalid submissions must be rejected with understandable error messages.

### **4.1.7 Registration Abuse Prevention**

The platform must implement reasonable safeguards against:

* Automated account creation.  
* Registration spam.  
* Repeated verification requests.  
* Email enumeration.  
* Credential stuffing.  
* Malicious registration attempts.

Safeguards may include rate limiting, abuse detection, CAPTCHA or equivalent challenges where justified.

Such controls must not unnecessarily prevent legitimate users from registering.

### **4.1.8 Referral-Linked Registration**

Where a person enters NairaScout through an invitation or referral-related link, the platform may preserve the relevant referral or invitation context during registration.

However, registration must not automatically:

* Establish a Scouts List relationship without the required acceptance.  
* Create a product referral event where none exists.  
* Assign product purchase attribution merely because the user registered through a link.  
* Create commission eligibility.

The platform must preserve the distinction between account registration, Scouts List invitations and product referrals.

---

## **4.2 Account Creation**

### **4.2.1 Account Creation Principle**

Account creation must establish one unique NairaScout user identity.

The account must serve as the foundation for all permitted platform participation.

The user must not need separate credentials for Scout, Buyer and Seller activities.

### **4.2.2 Account Creation Process**

The account creation process must follow this general sequence:

1. User submits registration information.  
2. Platform validates the submitted information.  
3. Platform checks email uniqueness.  
4. Platform establishes the authentication identity.  
5. Platform creates the corresponding NairaScout user record.  
6. Platform creates the user's default Scout Account.  
7. Platform records applicable policy acceptance.  
8. Platform initiates email verification.  
9. Platform assigns the appropriate initial account status.  
10. Platform provides confirmation and the next required action.

The implementation must ensure that incomplete or failed registration operations do not leave inconsistent account records.

### **4.2.3 Default Scout Account Creation**

Every successfully created NairaScout account must have a corresponding Scout Account.

The default Scout Account:

* Is free.  
* Does not require a Seller subscription.  
* Does not require the user to publish products.  
* Does not require the user to have a public audience.  
* Provides access to permitted Scout functionality once applicable activation conditions are met.

Seller activation must not be a prerequisite for ordinary Scout participation.

### **4.2.4 User Identity**

The platform must assign every account a unique, stable internal user identifier.

This identifier must:

* Remain stable throughout the account lifecycle.  
* Be independent of the user's email address.  
* Be used to associate the user with relevant platform records.  
* Not be reassigned to another user after account closure.

Email addresses may change through an authorised account-management process, but the underlying user identity must remain unchanged.

### **4.2.5 Initial Account Status**

Following registration, the account must receive the appropriate initial status.

The system must support the account statuses established in Module 3:

* PENDING\_ACTIVATION.  
* ACTIVE.  
* RESTRICTED.  
* SUSPENDED.  
* CLOSURE\_PENDING.  
* CLOSED.

A newly registered account must not be treated as fully activated merely because its database record exists.

The platform must evaluate the required activation and verification conditions before granting access to protected functionality.

### **4.2.6 Account Creation Integrity**

Account creation must be protected against:

* Duplicate accounts arising from repeated submissions.  
* Inconsistent user and authentication records.  
* Duplicate default Scout Accounts.  
* Incomplete role assignment.  
* Missing policy-acceptance records.  
* Unverified authentication identifiers being treated as verified.

Repeated submission of the same registration request must not create multiple accounts.

### **4.2.7 Registration Confirmation**

After successful account creation, the user must receive an appropriate confirmation.

The platform must communicate:

* That the account creation process has been received or completed.  
* Whether email verification is required.  
* What action the user should take next.  
* Where the user can obtain assistance if verification fails.

The confirmation must not imply that Seller capabilities have been activated.

---

## **4.3 Authentication**

### **4.3.1 Authentication Objective**

Authentication establishes that a person attempting to access NairaScout is the legitimate holder of the relevant account credentials or approved authentication factors.

The platform must authenticate users before granting access to protected account information or functionality.

### **4.3.2 Initial Authentication Method**

The initial authentication system must support:

* Email address.  
* Password.

The platform must provide secure password-based authentication through an appropriately managed authentication service.

Email OTP verification is an additional identity-confirmation mechanism and must not be confused with ordinary password authentication.

### **4.3.3 Authentication Requirements**

The system must:

1. Validate submitted credentials.  
2. Prevent unauthorised access.  
3. Apply appropriate login rate limits.  
4. Protect against credential-stuffing attacks.  
5. Avoid exposing whether an email address is registered through inappropriate error messages.  
6. Establish a secure authenticated session following successful authentication.  
7. Check account status before granting protected access.  
8. Apply applicable role and permission restrictions.  
9. Record relevant authentication events.

### **4.3.4 Authentication Versus Authorisation**

Authentication and authorisation must remain separate.

Authentication determines who the user is.

Authorisation determines what that authenticated user may do.

A successful login must not automatically grant access to:

* Suspended account functionality.  
* Unverified Seller publication.  
* Expired paid subscription entitlements.  
* Another user's private records.  
* Administrative functions.  
* Restricted financial operations.

### **4.3.5 Failed Authentication**

Where authentication fails, the platform must:

* Deny access.  
* Provide an appropriate error message.  
* Avoid revealing sensitive account information.  
* Record relevant security events.  
* Apply reasonable rate limits.  
* Provide an account-recovery route where appropriate.

### **4.3.6 Authentication Service**

The authentication system should use the approved Supabase Auth infrastructure.

The application must not independently store plaintext passwords or implement an insecure parallel password-management system.

Authentication-provider identifiers must be associated reliably with the corresponding NairaScout user identity.

---

## **4.4 Email Verification and OTP**

### **4.4.1 Verification Objective**

Email verification confirms that a user has access to the email address supplied during registration.

The platform must use a verification mechanism that demonstrates control of the registered email address.

### **4.4.2 Email Verification Process**

Following registration, the platform must initiate an email verification process.

The process must:

1. Generate or request a secure verification credential.  
2. Send the verification message to the submitted email address.  
3. Provide the user with an appropriate verification action.  
4. Validate the verification credential.  
5. Mark the email address as verified following successful validation.  
6. Record the verification event.  
7. Update the applicable account activation state.

### **4.4.3 OTP Verification**

Where OTP is used, the platform must support secure one-time verification codes.

OTP requirements include:

* Codes must be generated securely.  
* Codes must be unpredictable.  
* Codes must have a limited validity period.  
* Codes must not be reusable after successful verification.  
* Codes must be invalidated after expiry.  
* Repeated failed attempts must be rate-limited.  
* Resending a code must not create unlimited active verification credentials.  
* Verification outcomes must be recorded.

### **4.4.4 OTP Delivery**

The initial OTP delivery channel is email.

The platform must use an approved email-delivery service or the approved authentication provider's email-verification capability.

The system must record delivery outcomes where supported.

An email delivery failure must not be treated as successful verification.

### **4.4.5 OTP Expiry and Resending**

The system must enforce an expiry period for OTPs and verification links.

The exact OTP validity period and resend interval must be configurable.

The implementation must prevent abuse through:

* Excessive OTP requests.  
* Repeated verification attempts.  
* Automated guessing.  
* Reuse of expired codes.  
* Reuse of successfully consumed codes.

### **4.4.6 Unverified Email Accounts**

An account with an unverified email address must not be treated as having a verified email identity.

The platform may allow limited access to registration-related functionality while verification is pending.

However, access to protected activities must remain subject to the approved account-activation requirements.

### **4.4.7 Email Address Change Verification**

When a user changes their registered email address, the new email address must undergo verification.

The system must not mark the new address as verified merely because the user is authenticated through the previous address.

The platform must preserve appropriate account-security controls during the change.

### **4.4.8 Verification Audit Records**

The platform must record relevant verification events, including:

* Verification request.  
* Verification delivery attempt.  
* Verification success.  
* Verification failure.  
* OTP expiry.  
* Resend request.  
* Email address change.  
* Verification-related security restrictions.

---

## **4.5 Login and Logout**

### **4.5.1 Login**

The platform must provide a login interface through which registered users can authenticate using their approved credentials.

The login process must support:

* Email address.  
* Password.  
* Appropriate validation.  
* Failed-login handling.  
* Rate limiting.  
* Account-status checks.  
* Secure session creation.

### **4.5.2 Login Outcomes**

Following successful authentication, the platform must evaluate the account's current state.

Possible outcomes include:

**A. Active account**

The user is granted access to permitted functionality.

**B. Pending activation**

The user is directed to complete the required activation steps.

**C. Restricted account**

The user may access only functionality that remains permitted.

**D. Suspended account**

The user is denied suspended functionality and shown an appropriate account-status message.

**E. Closure pending**

The user is directed to the applicable closure or account-recovery information, subject to permitted access.

**F. Closed account**

Ordinary authenticated access is denied.

### **4.5.3 Login Notifications**

The platform should notify users of important security events, particularly suspicious or unusual authentication activity.

Notifications must be proportionate and must not expose sensitive authentication information.

### **4.5.4 Logout**

Users must be able to log out of their account.

Logout must:

* Terminate or invalidate the applicable authenticated session.  
* Clear relevant local authentication state.  
* Prevent subsequent use of the terminated session.  
* Redirect the user to an appropriate public or unauthenticated page.

### **4.5.5 Logout From Other Sessions**

Where a user suspects unauthorised access, the platform should provide an option to terminate other active sessions.

The system must ensure that revoked sessions cannot continue accessing protected functionality.

### **4.5.6 Automatic Logout**

The platform may terminate sessions automatically because of:

* Session expiry.  
* Security events.  
* Credential changes.  
* Account suspension.  
* Account closure.  
* Explicit session revocation.

Users should receive an appropriate explanation when their session is terminated for security or account-status reasons.

---

## **4.6 Password Management**

### **4.6.1 Password Creation**

During registration, users must create a password that satisfies the platform's approved password policy.

The password policy must prioritise security and usability.

It should:

* Require a minimum password length.  
* Reject commonly compromised passwords where supported.  
* Avoid unnecessarily restrictive composition rules.  
* Permit the use of password managers.  
* Permit secure password-generation tools.  
* Avoid requiring arbitrary periodic password changes without a security reason.

### **4.6.2 Password Storage**

Passwords must never be stored in plaintext.

Password storage and verification must be handled by the approved authentication infrastructure using appropriate secure password-hashing practices.

The application must not expose password values through:

* Logs.  
* Analytics.  
* Error messages.  
* Database query outputs.  
* Administrative dashboards.  
* API responses.

### **4.6.3 Password Change**

An authenticated user must be able to change their password.

The process should require:

1. A valid authenticated session.  
2. Re-authentication or equivalent confirmation where appropriate.  
3. Submission of a new valid password.  
4. Successful password update.  
5. Appropriate session-security handling.  
6. Confirmation to the user.

### **4.6.4 Password Reset**

A user who cannot remember their password must be able to initiate a password-reset process.

The platform must:

* Accept the account email address.  
* Send a secure password-reset link or verification credential.  
* Validate the reset credential.  
* Enforce expiry.  
* Prevent reuse after successful completion.  
* Apply rate limits.  
* Allow the user to create a new password.  
* Record the reset event.

### **4.6.5 Password Reset Security**

The reset process must not reveal whether an email address belongs to a registered account.

Password-reset credentials must be:

* Securely generated.  
* Time-limited.  
* Single-use.  
* Protected against interception and replay.  
* Invalidated after successful use or expiry.

### **4.6.6 Password Change Notifications**

The platform should notify the account holder when a password is changed or reset.

The notification must not include the new password or other authentication secrets.

### **4.6.7 Password Compromise**

Where the platform detects or receives a credible indication that a password has been compromised, it must support appropriate protective actions, including:

* Requiring a password reset.  
* Revoking active sessions.  
* Applying temporary account restrictions where justified.  
* Notifying the user.  
* Recording the security incident.

---

## **4.7 Account Recovery**

### **4.7.1 Recovery Objective**

Account recovery allows a legitimate user to regain access when they lose access to their password, email-based authentication or authenticated sessions.

Recovery must balance accessibility with protection against account takeover.

### **4.7.2 Password-Based Recovery**

The initial account-recovery process must support password reset through the registered email address.

The system must verify possession of the registered email address before permitting a password reset.

### **4.7.3 Lost Access to Email**

Where a user can no longer access their registered email address, the platform must provide a controlled support-assisted recovery process.

The process must require appropriate identity and ownership checks before changing the registered email address or restoring access.

The platform must not permit an unauthenticated requester to replace another user's email address merely by supplying their name or other publicly available information.

### **4.7.4 Recovery Evidence**

Depending on the nature and risk of the recovery request, the platform may require:

* Existing authenticated session.  
* Confirmation through a previously verified contact method.  
* Additional identity evidence.  
* Support-assisted verification.  
* Other approved evidence.

The required evidence must be proportionate to the account and the requested action.

### **4.7.5 High-Risk Account Recovery**

Additional safeguards must apply where an account has:

* Seller capabilities.  
* Financial balances.  
* Pending withdrawals.  
* Significant transaction history.  
* Administrative privileges.  
* Active security investigations.

High-risk recovery must not automatically grant unrestricted access immediately after a single weak verification step.

### **4.7.6 Recovery Restrictions**

During a high-risk recovery process, the platform may temporarily restrict sensitive activities such as:

* Changing payout details.  
* Requesting withdrawals.  
* Changing primary account identifiers.  
* Assigning administrative roles.  
* Modifying critical security settings.

Any temporary restriction must be proportionate and recorded.

### **4.7.7 Recovery Audit Trail**

The platform must record:

* Recovery request.  
* Recovery method.  
* Verification evidence references.  
* Review decisions.  
* Identity changes.  
* Session revocations.  
* Recovery completion.  
* Rejection or escalation reasons.

### **4.7.8 Recovery Notifications**

The user must receive appropriate notifications about material account-recovery actions.

Where possible, security notifications should also be sent to previously verified contact channels.

---

## **4.8 Session Management**

### **4.8.1 Session Objective**

The platform must manage authenticated sessions securely throughout the user's interaction with NairaScout.

A session represents an authenticated period of access associated with a user identity.

### **4.8.2 Session Creation**

A session may be created following successful authentication.

The system must associate each session with:

* The authenticated user.  
* Session identifier.  
* Creation time.  
* Expiry information.  
* Relevant security metadata.  
* Current session status.

Sensitive session credentials must not be exposed to unauthorised client-side code or third parties.

### **4.8.3 Session Security**

The platform must:

* Use secure transport.  
* Protect session credentials.  
* Prevent session fixation.  
* Apply appropriate cookie security attributes where cookies are used.  
* Protect against cross-site request forgery where relevant.  
* Prevent unauthorised session reuse.  
* Support session revocation.  
* Avoid exposing session tokens in URLs or logs.

### **4.8.4 Session Expiry**

Sessions must have configurable expiry policies.

The system should support:

* Idle timeout.  
* Absolute session lifetime.  
* Refresh-token expiry.  
* Re-authentication for sensitive actions.

Exact session durations should be established during technical design and security configuration.

### **4.8.5 Multiple Sessions**

The platform may permit users to remain logged in on multiple devices.

Where multiple sessions are supported, the system must be able to identify and revoke individual sessions.

Users should have access to an appropriate session-management facility.

### **4.8.6 Session Revocation**

Sessions must be revocable following:

* User logout.  
* Password reset.  
* Security compromise.  
* Account suspension.  
* Account closure.  
* Administrative revocation.  
* Material permission changes where immediate revocation is required.

### **4.8.7 Session Activity**

The platform should maintain sufficient session information for security monitoring without collecting unnecessary device or location information.

Security signals must be used proportionately.

A shared device, IP address or network must not automatically be treated as proof of fraud or multiple-account abuse.

### **4.8.8 Sensitive Actions**

The platform may require re-authentication or additional confirmation before sensitive actions, including:

* Changing the registered email address.  
* Changing password.  
* Changing payout details.  
* Initiating sensitive financial actions.  
* Changing important security settings.  
* Performing high-risk administrative operations.

---

## **4.9 Profile Management**

### **4.9.1 Profile Objective**

The platform must allow users to maintain the profile information associated with their NairaScout identity.

Profile management must be distinct from authentication and account-security management.

### **4.9.2 Basic User Profile**

The user must be able to view and manage permitted profile information.

The initial profile should support:

* Full name.  
* Profile image.  
* Email address display.  
* Relevant contact information where collected.  
* Other approved profile fields.

The profile interface must distinguish verified contact information from unverified information.

### **4.9.3 Profile Editing**

An authenticated user must be able to update permitted profile fields.

The platform must:

* Validate submitted information.  
* Enforce field-specific rules.  
* Save changes securely.  
* Record material changes where appropriate.  
* Prevent users from modifying system-controlled fields.

### **4.9.4 Protected Profile Fields**

Certain fields must require additional verification or controlled processes before modification.

These include:

* Registered email address.  
* Account identity identifiers.  
* Security-related information.  
* Other fields used for financial or regulatory purposes.

A normal profile-editing action must not bypass the applicable security requirements.

### **4.9.5 Profile Visibility**

The platform must distinguish between information visible to:

* The account holder.  
* Other permitted users.  
* Scouts List contacts.  
* Sellers.  
* Buyers.  
* Authorised administrators.  
* Operational personnel.

Private account and financial information must not become publicly visible merely because a user has a Scout profile.

### **4.9.6 Profile and Seller Information**

A user's general profile must remain distinct from their Seller business profile.

Seller business information, verification evidence and business-management settings will be handled through the Seller-specific functionality defined in Module 6 and subsequent Seller modules.

### **4.9.7 Profile Deactivation and Account Status**

Profile visibility must respect the user's account status and applicable restrictions.

A suspended or closed account must not continue presenting itself as an ordinarily active account where doing so would mislead other users.

Historical records must retain the necessary identity references for financial, legal and audit purposes.

---

## **4.10 Account Security**

### **4.10.1 Security Objective**

NairaScout must protect user accounts against unauthorised access, credential compromise, account takeover and misuse of authenticated sessions.

Security must be incorporated into registration, authentication, recovery, profile management and account administration.

### **4.10.2 Password Security**

The platform must enforce secure password handling through the approved authentication infrastructure.

It must not:

* Store plaintext passwords.  
* Expose passwords to administrators.  
* Log passwords.  
* Return passwords through APIs.  
* Use predictable password-reset credentials.

### **4.10.3 Authentication Rate Limiting**

The platform must apply appropriate rate limits to:

* Login attempts.  
* Password-reset requests.  
* OTP requests.  
* OTP verification attempts.  
* Email-change verification.  
* Account-recovery requests.

Rate limits must be configurable and must balance abuse prevention with legitimate access.

### **4.10.4 Suspicious Activity Detection**

The platform should monitor relevant indicators of suspicious account activity, including:

* Repeated failed authentication attempts.  
* Unusual credential-reset activity.  
* Repeated OTP failures.  
* Unusual session patterns.  
* Unexpected security-setting changes.  
* Attempts to bypass account restrictions.

Security signals should support investigation and proportionate protective action.

No single weak signal should automatically establish fraud.

### **4.10.5 Account Protection Notifications**

Users should receive appropriate notifications about significant account-security events, including:

* Successful password changes.  
* Password resets.  
* Registered email changes.  
* New or unusual login activity where supported.  
* Session revocation.  
* Account suspension.  
* Important recovery actions.

### **4.10.6 Multi-Factor Authentication**

The platform should support multi-factor authentication for high-risk accounts and privileged users.

At minimum, MFA should be required for platform administrators and personnel with production infrastructure access.

The platform may extend MFA to ordinary users through an approved implementation.

MFA methods and recovery procedures must be selected through security design and must not weaken account recovery.

### **4.10.7 Administrative Account Security**

Administrative accounts must receive stronger protection than ordinary accounts.

Requirements include:

* MFA.  
* Strong authentication.  
* Least-privilege access.  
* Session controls.  
* Role-based permissions.  
* Audit logging.  
* Prompt removal of revoked privileges.  
* Secure recovery procedures.

### **4.10.8 Security Incident Handling**

The platform must support account-security incident handling.

Possible actions include:

* Session revocation.  
* Password-reset enforcement.  
* Temporary restriction.  
* Account suspension.  
* User notification.  
* Investigation.  
* Reinstatement.  
* Incident documentation.

### **4.10.9 Personal Data Protection**

Account-security functionality must comply with the platform's privacy and data-protection obligations.

The system must not collect or retain unnecessary authentication or device information.

Sensitive information must be protected in storage, transmission, logs and administrative interfaces.

---

## **4.11 Account Closure**

### **4.11.1 Closure Objective**

A user must be able to request closure of their NairaScout account through an accessible and controlled process.

Account closure must follow the principles established in Module 3\.

### **4.11.2 Closure Request**

The user must be able to initiate account closure from an authenticated account-management interface.

The process must:

1. Explain the consequences of closure.  
2. Require appropriate confirmation.  
3. Verify that the request is authorised.  
4. Identify relevant outstanding obligations.  
5. Record the request.  
6. Initiate the closure workflow.  
7. Notify the user of the outcome.

### **4.11.3 Closure Eligibility Checks**

Before completing closure, the platform must assess relevant outstanding matters, including:

* Uncompleted orders.  
* Outstanding fulfilment obligations.  
* Open return requests.  
* Unresolved disputes.  
* Pending refunds.  
* Pending Scout commissions.  
* Available wallet balances.  
* Outstanding withdrawal requests.  
* Seller payout obligations.  
* Active Seller subscriptions.  
* Active Seller listings.  
* Team-member access.

The presence of an outstanding item must trigger the applicable handling process rather than automatic deletion.

### **4.11.4 Closure Processing**

The platform must transition the account through the appropriate status lifecycle.

The closure workflow must support:

* CLOSURE\_PENDING.  
* Applicable restrictions during processing.  
* Completion of required financial and operational checks.  
* Revocation of active sessions.  
* Removal of applicable access privileges.  
* Final transition to CLOSED.

### **4.11.5 Seller and Scout Consequences**

Closing a general NairaScout account must also address the user's associated Scout and Seller capabilities.

However, the platform must distinguish between:

* Closing the entire user account.  
* Closing Seller capabilities only.  
* Restricting Scout capabilities only.

A user who wishes to stop selling must not be forced to close their entire NairaScout account.

### **4.11.6 Financial Records**

Account closure must not automatically eliminate:

* Pending financial obligations.  
* Valid available commissions.  
* Seller proceeds.  
* Refund obligations.  
* Historical transactions.  
* Financial ledger records.  
* Dispute-related financial evidence.

The platform must follow the approved procedures for outstanding balances and financial records.

### **4.11.7 Referral Records**

Account closure must not erase referral ancestry or historical referral records required to preserve attribution and financial integrity.

Where personal data is no longer required for legitimate purposes, the applicable privacy and retention rules must be followed.

### **4.11.8 Data Retention and Deletion**

The platform must apply approved data-retention and deletion rules.

It must distinguish between data that can be deleted, data that must be retained and data that may need to be anonymised or otherwise restricted.

Account closure must not be represented as immediate deletion of every associated record.

### **4.11.9 Closure Confirmation**

After closure is completed, the platform must notify the user.

The notification should explain:

* That account closure has been completed.  
* Any relevant limitations on future access.  
* How applicable outstanding matters were handled.  
* Where the user may seek assistance concerning retained records or unresolved obligations.

### **4.11.10 Closure Reversal**

Where closure has not been completed, the platform may permit an authorised withdrawal of the closure request.

Once an account is CLOSED, ordinary login must not silently reactivate it.

Any permitted restoration must follow a controlled process.

---

## **4.12 Account Restrictions**

### **4.12.1 Restriction Objective**

The platform must support restrictions that limit specific account activities without unnecessarily disabling unrelated functionality.

This section implements the restriction principles approved in Module 3\.

### **4.12.2 Restriction Types**

The system must support:

**A. Account-level restrictions**

Restrictions affecting broad access to the account.

**B. Role-level restrictions**

Restrictions affecting Scout, Buyer or Seller participation independently.

**C. Capability-level restrictions**

Restrictions affecting individual actions, such as:

* Creating referrals.  
* Publishing listings.  
* Initiating purchases.  
* Requesting withdrawals.  
* Managing Seller team members.  
* Changing sensitive account information.

**D. Resource-level restrictions**

Restrictions affecting particular resources, such as:

* Product listings.  
* Orders.  
* Referrals.  
* Withdrawal requests.  
* Verification submissions.

### **4.12.3 Restriction Reasons**

Restrictions may be applied because of:

* Suspected account compromise.  
* Referral abuse.  
* Fraud indicators.  
* Policy violations.  
* Financial irregularities.  
* Security incidents.  
* Legal or compliance requirements.  
* Other authorised platform-protection reasons.

### **4.12.4 Restriction Authorisation**

Restrictions must be applied by:

* An authorised administrator.  
* An authorised operational role.  
* An approved automated system process operating within defined rules.

Automated restrictions must have defined triggers and must be auditable.

High-impact restrictions should receive human review where appropriate.

### **4.12.5 Restriction Records**

Each restriction must record:

* Affected account or resource.  
* Restriction category.  
* Restricted capability.  
* Reason.  
* Initiating actor or system process.  
* Effective date and time.  
* Duration or review condition, where applicable.  
* Supporting evidence references.  
* Notification status.  
* Review or appeal status.  
* Final outcome.

### **4.12.6 Restriction Enforcement**

Restrictions must be enforced server-side and must not depend on whether the user interface displays or hides a particular action.

A restricted user must not be able to bypass the restriction by calling an API directly or manipulating client-side data.

### **4.12.7 Restriction Notifications**

Where appropriate, users must be notified of restrictions affecting their accounts.

Notifications should explain:

* What has been restricted.  
* The general reason.  
* Whether the restriction is temporary or ongoing.  
* What actions remain available.  
* Whether review or appeal is possible.

### **4.12.8 Review and Appeal**

The platform must support appropriate review and appeal processes for restrictions.

The relevant appeal deadlines and resolution targets must follow the approved Trust and Safety and dispute-resolution requirements.

### **4.12.9 Restriction Removal**

Restrictions may be removed, modified or allowed to expire through an authorised process.

The platform must preserve the original restriction record and the subsequent decision.

### **4.12.10 Restrictions and Financial Obligations**

A restriction must not automatically cancel valid financial obligations.

Where financial activity must be limited for security, fraud or legal reasons, the system must apply the specific restriction and preserve the associated records.

A restriction on referral creation, for example, must not automatically erase commissions already earned or completed orders.

---

# **MODULE 4 — COMPLETION CRITERIA**

Module 4 is complete when:

1. Registration requirements are defined.  
2. Account creation and default Scout Account creation are established.  
3. Authentication requirements are defined.  
4. Email verification and OTP requirements are documented.  
5. Login and logout processes are established.  
6. Password creation, change and reset processes are defined.  
7. Account recovery procedures are documented.  
8. Session creation, management and revocation requirements are established.  
9. Profile-management boundaries are defined.  
10. Account-security requirements are documented.  
11. Account closure workflows are established.  
12. Account restriction mechanisms are defined.  
13. Registration, authentication and account-management processes are consistent with Module 3's role and status model.  
14. Security, privacy and financial integrity requirements are preserved.  
15. The module remains consistent with the approved Blueprint and Modules 1–3.

---

# **MODULE 4 — APPROVAL STATUS**

**Current status:** Submitted for Review and Approval.

### **Items requiring particular review**

The following implementation details have deliberately been left configurable or subject to technical design:

1. Exact OTP validity period and resend interval.  
2. Exact password minimum length and compromised-password checking mechanism.  
3. Session idle timeout and absolute lifetime.  
4. Whether phone-number-based registration will be introduced in the initial release.  
5. Whether MFA will be extended to ordinary users at initial launch or introduced subsequently.  
6. Exact evidence requirements for support-assisted account recovery.  
7. Exact retention periods for account and authentication records, subject to applicable legal requirements.

These details must be resolved before the relevant functionality is implemented, but they do not prevent approval of the module's functional requirements.

Upon approval, Module 4 becomes the authoritative PRD reference for registration, authentication and account management, subject to Module 1 change control.

**Review note:** The draft uses email and password as the initial registration and authentication method, with email verification and OTP support. Phone-based registration, social login and ordinary-user MFA have not been assumed as approved MVP features.

We have resolved these seven items using a **security-first but usability-conscious approach**. NairaScout handles personal accounts, referrals, commissions, wallets and Seller operations, so authentication should protect sensitive actions without making ordinary account access unnecessarily difficult.

Our decisions draw on current authentication guidance from NIST and OWASP, alongside the Nigerian data-protection framework.

# **Decisions for Module 4 — Items Requiring Particular Review**

## **1\. Exact OTP validity period and resend interval**

We will go with the following initial configuration:

| Setting | Recommended value |
| ----- | ----- |
| OTP format | 6-digit numeric code |
| OTP validity | 10 minutes |
| Resend waiting period | 60 seconds |
| Maximum verification attempts per OTP | 5 |
| Maximum OTP resends | 5 per hour per account |
| Successful verification | Immediately invalidate OTP |
| New OTP generated | Previous OTP immediately invalidated |

Additional safeguards:

* OTPs must be generated using a cryptographically secure random generator.  
* OTPs must be single-use.  
* OTP values must never appear in application logs.  
* OTPs must not be stored in long-term plaintext form.  
* Rate limiting should consider account, IP address and other appropriate abuse signals.  
* Repeated failures should trigger progressive delays or temporary restrictions.  
* Resending an OTP must invalidate the previous code.  
* The interface should not reveal whether an email address belongs to an existing account.

We would retain email as the initial OTP delivery channel, consistent with Module 4's approved registration approach.

OWASP specifically recommends short OTP lifetimes, single-use codes, attempt limits and invalidation after successful verification.

**Decision:** Adopt a 10-minute validity period, 60-second resend interval and five verification attempts per OTP.

**Priority:** MVP.

## **2\. Exact password minimum length and compromised-password checking**

We would go with a minimum password length of **15 characters**.

This is consistent with NIST SP 800-63B-4's recommendation for passwords used as single-factor authentication. NIST also recommends allowing passwords of at least 64 characters and checking proposed passwords against commonly used or compromised-password blocklists.

### **Recommended password rules**

| Requirement | Recommendation |
| ----- | ----- |
| Minimum length | 15 characters |
| Maximum length | At least 64 characters |
| Uppercase requirement | No mandatory requirement |
| Lowercase requirement | No mandatory requirement |
| Number requirement | No mandatory requirement |
| Special character requirement | No mandatory requirement |
| Spaces | Allowed |
| Unicode characters | Supported where technically practical |
| Common-password checking | Mandatory |
| Compromised-password checking | Mandatory |
| Periodic password changes | Not required unless compromise is suspected |

We have decided against arbitrary composition requirements such as requiring at least one uppercase letter, one number and one special character.

Instead, the system should:

* Reject common and easily guessed passwords.  
* Reject passwords found in known compromised-password datasets.  
* Prevent passwords containing obvious account-specific information where practical.  
* Provide a password-strength indicator.  
* Use secure password hashing through the approved authentication infrastructure.  
* Never store plaintext passwords.

For compromised-password checking, NairaScout can use a privacy-preserving breach-checking mechanism or a locally maintained compromised-password dataset.

**Decision:** Adopt a 15-character minimum, 64-character minimum supported maximum, and mandatory common/compromised-password checks.

**Priority:** MVP.

## **3\. Session idle timeout and absolute lifetime**

We would distinguish ordinary session continuity from the additional authentication required for sensitive operations.

### **Proposed session limits**

| Setting | Recommended value |
| ----- | ----- |
| Idle timeout | 30 minutes |
| Absolute session lifetime | 7 days |
| Session renewal | Controlled renewal following successful authentication |
| Logout | Immediate session invalidation |
| Password change | Revoke other active sessions |
| Password reset | Revoke existing sessions |
| Account suspension | Revoke or invalidate affected sessions |

The 30-minute idle timeout is a reasonable initial balance between security and usability. The seven-day absolute lifetime prevents a continuously active session from remaining authenticated indefinitely.

These are proposed NairaScout product settings, not universal requirements. OWASP recommends both idle and absolute session expiration, enforced server-side.

### **Sensitive-action reauthentication**

Also, fresh authentication would be required before certain sensitive actions, even where the ordinary session remains valid.

Examples:

* Changing the registered email address.  
* Changing the registered phone number.  
* Changing the password.  
* Initiating or changing a withdrawal destination.  
* Initiating a withdrawal.  
* Disabling MFA.  
* Other security-sensitive account changes.

The platform should distinguish ordinary session validity from the freshness of authentication required for sensitive actions.

**Decision:** Adopt a 30-minute idle timeout, seven-day absolute lifetime and risk-based reauthentication for sensitive actions.

**Priority:** MVP.

## **4\. Whether phone-number-based registration should be introduced initially**

We would **defer phone-number-based registration beyond MVP**.

The approved initial registration approach already supports email address and password, with email verification.

Adding phone-number registration immediately would introduce additional requirements:

* SMS OTP delivery and associated costs.  
* Phone-number ownership verification.  
* Phone-number changes and recovery.  
* SIM-swap and number-reassignment risks.  
* Additional rate limiting and abuse controls.  
* Duplicate-account detection across email and phone identities.

These complications are not necessary to validate the initial NairaScout product.

### **MVP approach**

* Email address and password remain the registration credentials.  
* Email verification is mandatory.  
* Users may optionally provide a phone number where required for Seller operations or other approved platform functions.  
* A phone number collected for those purposes must not automatically become an authentication credential.  
* Phone-number verification may be introduced where a specific operational requirement justifies it.

Phone-based registration can be considered after the initial platform has established its registration and account-recovery workflows.

**Decision:** Keep email-and-password registration for MVP; defer phone-based registration.

**Priority:** MVP decision; phone registration Post-MVP.

## **5\. Whether MFA should be extended to ordinary users at initial launch**

We would adopt a phased approach.

### **Mandatory MFA at MVP**

Require MFA for:

* Platform administrators.  
* Users with privileged administrative access.  
* Personnel with production infrastructure access.  
* Other accounts capable of changing critical platform configurations or accessing highly sensitive operational information.

### **Ordinary Scouts and Sellers**

For ordinary users:

* Do not make MFA mandatory at initial launch.  
* Introduce optional MFA using an authenticator application (TOTP) if it can be implemented reliably within the initial authentication scope.  
* Make MFA enrolment and recovery straightforward.  
* Require stronger authentication for sensitive operations where appropriate.

### **Later expansion**

After launch, NairaScout can consider:

* Mandatory MFA for high-risk accounts.  
* Risk-based MFA following suspicious authentication activity.  
* Passkeys and other phishing-resistant authentication methods.  
* Additional protection for accounts with substantial financial activity.

OWASP recommends MFA generally and specifically emphasises MFA for administrative and privileged accounts. It also recommends secure MFA recovery procedures.

**Decision:** Mandatory MFA for privileged users at MVP; optional MFA for ordinary users if implementation capacity permits, otherwise introduce it shortly after launch.

**Priority:** Privileged MFA MVP; broader rollout Post-MVP.

## **6\. Exact evidence requirements for support-assisted account recovery**

This is particularly important because an attacker who can persuade support personnel to transfer an account may bypass otherwise strong authentication.

We would adopt a **tiered account-recovery process**.

### **A. User still controls their registered email**

Where the user can access their registered email:

* Send a password-reset or recovery link to the verified email.  
* Apply short expiry and single-use restrictions.  
* Notify the user after the recovery event.  
* Revoke existing sessions where appropriate.

This should be the normal self-service recovery route.

### **B. User has lost access to their registered email**

Where the user cannot access their registered email, support-assisted recovery should require stronger evidence.

Required evidence may include:

1. Account username or other identifying account information.  
2. Evidence of ownership of the account's previously registered contact information, where available.  
3. Government-issued identity evidence matching the identity information already held, where applicable.  
4. Additional account-specific evidence where justified by risk.  
5. Human review by an authorised support or security officer.

For Seller accounts, additional business verification may be required if the recovery request would affect Seller ownership or control.

### **C. Additional safeguards**

We would go with:

* No recovery based solely on knowledge of the user's name, email address or public profile.  
* No security questions based on easily discoverable personal information.  
* No recovery based solely on a request from a new email address.  
* Independent approval for particularly sensitive recovery cases.  
* Full audit trail of evidence, reviewers and decisions.  
* Notification to previously registered contact channels where safe and possible.  
* Immediate revocation of existing sessions after a successful high-risk recovery.  
* A 24-hour cooling-off period before changing withdrawal destinations or initiating a first withdrawal after support-assisted recovery, unless an authorised exception is approved.  
* Escalation of suspected impersonation or conflicting identity evidence.

Support personnel must not be able to retrieve or view a user's existing password.

**Decision:** Adopt tiered recovery, with strong identity verification for loss of the registered email and additional controls around financial access.

**Priority:** MVP.

## **7\. Exact retention periods for account and authentication records**

We would go with creating a dedicated retention schedule rather than assigning one retention period to every account-related record.

This is important under the Nigeria Data Protection Act 2023\. Section 24 establishes storage limitation: personal data should not be retained longer than necessary for the lawful purpose for which it was collected. The Act also requires appropriate security measures.

### **Proposed retention schedule**

These are initial product best practices, subject to Nigerian legal and data-protection review.

| Record category | Recommended retention |
| ----- | ----- |
| Active account profile | While account remains active |
| Closed account profile | Delete or anonymise when no longer necessary, subject to outstanding obligations |
| Password-reset tokens | Delete immediately after use or expiry |
| OTP values | Delete immediately after use or expiry |
| OTP verification metadata | 12 months |
| Login and authentication event logs | 12 months |
| Failed login and suspicious-access logs | 12 months, subject to security-incident holds |
| Session tokens | Until expiry or revocation; never retain usable revoked tokens |
| Session audit metadata | 12 months after session termination |
| Password-change and recovery audit records | 12 months, or longer where a security investigation requires it |
| Account restriction and security incident records | For the period necessary to administer the restriction, resolve disputes and meet applicable legal obligations |
| Identity and verification documents | Only for the period necessary for verification, ongoing obligations and applicable legal requirements |

### **Additional requirements**

**A. Financial and commercial records**

Do not automatically delete account-related financial records when an account closes.

Records associated with orders, commissions, refunds, withdrawals, financial reconciliation, disputes and legal obligations should follow the retention requirements established by the relevant financial and operational modules.

**B. Security incidents**

Where a record is relevant to an ongoing security investigation, legal claim or dispute, apply a documented preservation hold rather than deleting it under the ordinary retention schedule.

**C. Data minimisation**

Where the original personal information is no longer necessary, retain only the minimum information required for legitimate historical, financial or legal recordkeeping.

**D. Deletion and anonymisation**

Implement automated deletion or anonymisation where the applicable retention period expires and no legitimate preservation requirement remains.

**E. Privacy transparency**

The retention schedule must be reflected in the platform's privacy notice and made understandable to users.

The NDPC's published guidance also emphasises purpose limitation, data minimisation and storage limitation.

**Decision:** Adopt a record-category-based retention schedule, with the proposed periods used as initial targets pending legal review.

**Priority:** Retention architecture MVP; final legal-approved periods before commercial launch.

---

# **Consolidated recommendation**

| No. | Outstanding decision | Recommended resolution | Priority |
| ----- | ----- | ----- | ----- |
| 1 | OTP validity and resend | 10-minute validity, 60-second resend, five attempts per OTP | MVP |
| 2 | Password requirements | Minimum 15 characters, support at least 64, compromised-password checking | MVP |
| 3 | Session lifetime | 30-minute idle timeout, seven-day absolute lifetime | MVP |
| 4 | Phone registration | Defer phone-based registration; retain email-and-password registration | MVP |
| 5 | MFA | Mandatory for privileged users; optional for ordinary users where feasible | MVP |
| 6 | Support-assisted recovery | Tiered evidence, human review, audit trail and financial cooling-off safeguards | MVP |
| 7 | Data retention | Record-specific retention schedule, subject to legal review | MVP |

## **Three additional safeguards we would adopt**

Although these are not separate items in the outstanding list, we would explicitly carry them into the technical design.

### **1\. Prevent account enumeration**

Registration, login, password recovery and OTP requests should avoid revealing whether a particular email address belongs to an existing NairaScout account.

### **2\. Protect against credential stuffing**

Implement:

* Rate limiting.  
* Suspicious-login detection.  
* Compromised-password checks.  
* Progressive delays.  
* Appropriate bot protection.  
* Security notifications for suspicious account activity.

Do not rely exclusively on IP blocking, since legitimate users may share networks.

### **3\. Keep authentication separate from authorisation**

A successful login must not automatically grant access to Seller capabilities, administrative functions, financial operations or another user's resources.

Authentication establishes identity. Authorisation determines what that identity is permitted to do. Continue enforcing authorisation server-side, consistent with the approved architecture.

---

# **My overall decision**

We would adopt all seven recommendations.

The two decisions we would particularly prioritise are:

* **A 15-character minimum password:** This is a sensible baseline for an account system that may eventually control commercial and financial activity.  
* **A carefully controlled support-assisted recovery process:** Strong passwords and MFA cannot protect users if customer support can be manipulated into handing over their accounts.

**One qualification**: the retention periods should not be treated as statutory Nigerian retention periods. They are suggested operational defaults. Final periods must be validated against NairaScout's actual legal obligations, transaction-record requirements and data-protection responsibilities.