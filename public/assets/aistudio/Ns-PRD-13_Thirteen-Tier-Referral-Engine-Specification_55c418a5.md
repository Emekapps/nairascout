# **NAIRASCOUT**

## **13-Tier Referral Engine Specification**

### **Part 1: Referral Commission Distribution Framework**

**Status:** Approved  
**Scope:** Financial rules governing the distribution of referral commissions across 13 generations of Scouts.

### **1.1. Purpose**

The purpose of the 13-Tier Referral Commission Distribution Framework is to establish a financially sustainable mechanism for rewarding Scouts who introduce other people to Nairascout, including Scouts several generations removed from the original recruitment relationship.

The framework shall:

1. Reward direct referrals more generously.  
2. Extend earning opportunities to deeper referral generations.  
3. Preserve a predetermined referral commission pool.  
4. Dynamically distribute commissions according to the number of eligible referral ancestors.  
5. Prevent referral commissions from exceeding the allocated pool.  
6. Ensure transparent and auditable commission calculations.

### **1.2. Referral Commission Pool**

The existing referral programme's 20% allocation shall be retained.

For financial clarity, I recommend defining the calculation as follows:

Nairascout's existing marketplace commission structure remains:

| Revenue component | Allocation |
| ----- | ----- |
| Seller's share | 90% |
| Nairascout's gross commission | 10% |
| Referral pool | 20% of Nairascout's eligible commission revenue |

Consequently, the referral pool represents 2% of eligible merchandise revenue.

For example:

Suppose a customer purchases merchandise worth ₦100,000.

* Seller receives: ₦90,000.  
* Nairascout earns: ₦10,000.  
* Referral pool: ₦2,000.

The ₦2,000 becomes the maximum amount available for distribution among eligible referral ancestors.

Delivery charges, separately charged taxes, discounts, refunds and cancelled quantities shall not generate referral commissions.

**Important:** This interpretation preserves the previously established 90:10 marketplace revenue arrangement. The 20% referral allocation is calculated against Nairascout's commission revenue, not the seller's merchandise revenue.

### **1.3. Referral Generation Classification**

The system shall recognise 13 referral generations.

| Generation | Description | Commission priority |
| ----- | ----- | ----- |
| Tier 1 | Direct referrer | Highest |
| Tier 2 | Referrer's referrer | Very high |
| Tier 3 | Third-generation ancestor | High |
| Tier 4 | Fourth-generation ancestor | High |
| Tier 5 | Fifth-generation ancestor | Moderate |
| Tier 6 | Sixth-generation ancestor | Moderate |
| Tier 7 | Seventh-generation ancestor | Moderate |
| Tier 8 | Eighth-generation ancestor | Moderate |
| Tier 9 | Ninth-generation ancestor | Lower |
| Tier 10 | Tenth-generation ancestor | Lower |
| Tier 11 | Eleventh-generation ancestor | Lower |
| Tier 12 | Twelfth-generation ancestor | Lower |
| Tier 13 | Thirteenth-generation ancestor | Lower |

The first four generations receive preferential commission allocations.

Generations 5–13 receive progressively smaller allocations.

---

### **1.4. Dynamic Commission Distribution Schedule**

Retain the previously approved commission fractions for the first four generations and extending the schedule to nine additional generations.

The following fractions represent portions of the referral commission pool, not percentages of the merchandise selling price.

#### **A. When only one ancestor qualifies**

| Tier | Commission fraction | Percentage of pool |
| ----- | ----- | ----- |
| 1 | 1/2 | 50% |

The remaining 50% stays with Nairascout.

#### **B. When two ancestors qualify**

| Tier | Commission fraction | Percentage of pool |
| ----- | ----- | ----- |
| 1 | 1/4 | 25% |
| 2 | 1/5 | 20% |
| **Total** |  | **45%** |

The remaining 55% stays with Nairascout.

#### **C. When three ancestors qualify**

| Tier | Commission fraction | Percentage of pool |
| ----- | ----- | ----- |
| 1 | 1/5 | 20% |
| 2 | 1/6 | 16.67% |
| 3 | 1/10 | 10% |
| **Total** |  | **46.67%** |

The remaining 53.33% stays with Nairascout.

#### **D. When four or more ancestors qualify**

For four or more eligible ancestors, the following distribution applies:

| Tier | Commission fraction | Percentage of pool |
| ----- | ----- | ----- |
| 1 | 1/6 | 16.67% |
| 2 | 1/10 | 10% |
| 3 | 1/20 | 5% |
| 4 | 1/30 | 3.33% |
| 5 | 1/40 | 2.50% |
| 6 | 1/50 | 2.00% |
| 7 | 1/60 | 1.67% |
| 8 | 1/70 | 1.43% |
| 9 | 1/80 | 1.25% |
| 10 | 1/90 | 1.11% |
| 11 | 1/100 | 1.00% |
| 12 | 1/110 | 0.91% |
| 13 | 1/120 | 0.83% |

The fractions for Tiers 1–4 preserve the previously approved four-tier distribution for transactions with at least four eligible ancestors.

The fractions for Tiers 5–13 are proposed extensions.

### **1.5. Distribution Example**

Suppose a transaction generates a referral pool of ₦2,000 and the purchaser has 13 eligible referral ancestors.

The distribution would be:

| Tier | Commission | Amount |
| ----- | ----- | ----- |
| 1 | 1/6 | ₦333.33 |
| 2 | 1/10 | ₦200.00 |
| 3 | 1/20 | ₦100.00 |
| 4 | 1/30 | ₦66.67 |
| 5 | 1/40 | ₦50.00 |
| 6 | 1/50 | ₦40.00 |
| 7 | 1/60 | ₦33.33 |
| 8 | 1/70 | ₦28.57 |
| 9 | 1/80 | ₦25.00 |
| 10 | 1/90 | ₦22.22 |
| 11 | 1/100 | ₦20.00 |
| 12 | 1/110 | ₦18.18 |
| 13 | 1/120 | ₦16.67 |
| **Total distributed** |  | **₦953.97** |
| **Retained by Nairascout** |  | **₦1,046.03** |

*Amounts are rounded to two decimal places.*

This illustrates an important feature of the model: even when all 13 generations qualify, Nairascout does not distribute the entire referral pool.

The undistributed balance remains with Nairascout.

---

### **1.6. Dynamic Eligibility Rules**

The system shall calculate commissions according to the number of eligible referral ancestors associated with the particular qualifying transaction.

The rules are:

1. One eligible ancestor: apply the one-tier schedule.  
2. Two eligible ancestors: apply the two-tier schedule.  
3. Three eligible ancestors: apply the three-tier schedule.  
4. Four or more eligible ancestors: apply the applicable four-to-thirteen-tier schedule.

The system shall never pay more than the amount allocated to the referral pool.

Only the 13 most recent eligible referral ancestors shall qualify.

Ancestors beyond the thirteenth generation shall not receive commissions from that transaction.

### **1.7. Financial Protection Rules**

The following controls shall apply:

**A. No recruitment commissions**

Scouts earn commissions from qualifying commercial transactions, not merely from recruiting people.

**B. No commission on direct purchases**

A customer who purchases directly without qualifying referral attribution shall not generate Scout referral commissions.

**C. No commission on refunded transactions**

Commissions shall be recalculated when transactions are refunded, reversed or cancelled.

**D. No duplicate commissions**

A single qualifying transaction cannot generate duplicate commissions for the same Scout.

**E. Permanent attribution**

Referral ancestry cannot be changed to manipulate commission distribution.

**F. Commission eligibility**

A Scout does not have to remain an active seller to receive commissions from eligible referrals.

**G. Financial traceability**

Every commission calculation must have an auditable record identifying the transaction, referral ancestry, applicable distribution schedule and beneficiaries.

---

### **1.8. Commission Schedule Versioning**

The referral engine shall support version-controlled commission schedules.

This means:

* Every qualifying transaction is associated with a specific commission schedule version.  
* Changes to future commission rates do not retrospectively alter previously attributed transactions.  
* Existing pending commissions retain their original calculation rules.  
* Every adjustment must be traceable to the original transaction and schedule version.

This is important because Nairascout may eventually introduce additional referral generations or modify commission allocations.

### **1.9. Future Scalability**

Although the initial implementation supports 13 generations, the underlying engine should not be hard-coded to a maximum of 13\.

The system should support configurable referral depth and commission schedules.

Increasing the referral depth in the future should require configuration changes rather than a fundamental architectural redesign.

---

## **1.10. Approved Decisions**

| No. | Decision | Status |
| ----- | ----- | ----- |
| 1 | Preserve the existing 90:10 seller/Nairascout revenue arrangement | Approved |
| 2 | Referral pool equals 20% of Nairascout's eligible commission revenue | Approved |
| 3 | Preserve existing one-, two-, three- and four-tier commission fractions | Approved |
| 4 | Introduce the proposed Tier 5–13 fractions | Approved |
| 5 | Apply dynamic distribution according to eligible ancestry | Approved |
| 6 | Retain undistributed commissions with Nairascout | Previously agreed |
| 7 | Maximum of 13 eligible ancestors per transaction | Approved |
| 8 | Introduce version-controlled commission schedules | Approved |

### **Decision**

Retain the proposed Tier 5–13 fractions rather than distributing the referral pool more aggressively.

This gives Nairascout three benefits:

* A sustainable referral expenditure.  
* Meaningful rewards for deeper generations.  
* A substantial retained portion of the referral pool.

**One distinction needs your approval:** The 20% referral pool calculation above treats the 20% as a share of Nairascout's 10% marketplace commission, rather than 20% of the entire merchandise transaction value.

That distinction is important to the financial sustainability of the platform.

PART 1: REFERRAL COMMISSION DISTRIBUTION FRAMEWORK

Approval checklist:

1. Preserve the existing 90:10 seller/Nairascout marketplace revenue arrangement.  
2. Allocate 20% of Nairascout's eligible commission revenue to the referral pool.  
3. Retain the existing commission fractions for Tiers 1–4.  
4. Adopt the proposed commission fractions for Tiers 5–13.  
5. Apply dynamic distribution based on the number of eligible referral ancestors.  
6. Retain undistributed referral commissions with Nairascout.  
7. Limit qualifying ancestors to 13 generations per transaction.  
8. Implement commission schedule versioning and transaction-level auditability.

### **Part 2: Referral Ancestry and Network Management**

### **2.1. Purpose**

This module establishes how Nairascout creates, records, maintains, retrieves and manages referral relationships across its 13-generation referral network.

Its primary responsibility is to ensure that every Scout has a traceable referral ancestry, allowing the referral engine to identify the appropriate beneficiaries whenever a qualifying commercial transaction occurs.

The system must guarantee:

* Every Scout has no more than one permanent direct referrer.  
* Every referral relationship is accurately recorded.  
* Referral ancestry extends through a maximum of 13 generations for commission purposes.  
* Referral relationships cannot be manipulated to redirect commissions.  
* Referral ancestry remains traceable even when accounts become inactive, suspended or closed.  
* Every commission calculation can be traced back to the original referral relationships.

### **2.2. Referral Network Terminology**

The system shall use the following terminology.

| Term | Definition |
| ----- | ----- |
| Scout | A registered Nairascout user participating in the referral programme. |
| Referrer | A Scout who introduces another person to Nairascout. |
| Referred Scout | A person who joins Nairascout through another Scout's referral. |
| Direct Referral | A Scout personally recruited by another Scout. |
| Upline | The chain of ancestors above a particular Scout. |
| Downline | All Scouts recruited directly or indirectly by a particular Scout. |
| Referral Ancestor | Any Scout appearing in another Scout's referral ancestry. |
| Referral Generation | The distance between a Scout and an ancestor in the referral network. |
| Referral Tree | The hierarchical structure connecting Scouts through their referral relationships. |
| Referral Depth | The number of generations separating two Scouts. |

### **2.3. Referral Generation Identification**

Every referral relationship shall have a clearly defined generation number.

Consider this example:

## **Illustrative 13-generation referral tree**

Each Scout recruits the Scout immediately below them.

**1**

Tier 1 — Direct referrer

Directly recruited the purchasing Scout

**2**

Tier 2 — Second-generation ancestor

Separated by 2 referral relationships

**3**

Tier 3 — Third-generation ancestor

Separated by 3 referral relationships

**4**

Tier 4 — Fourth-generation ancestor

Separated by 4 referral relationships

**5**

Tier 5 — Fifth-generation ancestor

Separated by 5 referral relationships

**6**

Tier 6 — Sixth-generation ancestor

Separated by 6 referral relationships

**7**

Tier 7 — Seventh-generation ancestor

Separated by 7 referral relationships

**8**

Tier 8 — Eighth-generation ancestor

Separated by 8 referral relationships

**9**

Tier 9 — Ninth-generation ancestor

Separated by 9 referral relationships

**10**

Tier 10 — Tenth-generation ancestor

Separated by 10 referral relationships

**11**

Tier 11 — Eleventh-generation ancestor

Separated by 11 referral relationships

**12**

Tier 12 — Twelfth-generation ancestor

Separated by 12 referral relationships

**13**

Tier 13 — Thirteenth-generation ancestor

Separated by 13 referral relationships

Illustration: the purchasing Scout is below Tier 1 and is not counted as a referral ancestor.

The generation numbering shall always follow these rules:

* Tier 1 is the purchasing Scout's direct referrer.  
* Tier 2 is Tier 1's direct referrer.  
* Tier 3 is Tier 2's direct referrer.  
* This continues until Tier 13\.

The purchasing Scout is not counted as a referral ancestor.

### **2.4. Referral Relationship Creation**

A referral relationship shall be established when a new person registers through a valid referral invitation.

The platform shall support the following referral acquisition methods:

**A. Personal referral link**

Every Scout receives a unique referral URL that can be shared through messaging applications, social media, email and other channels.

**B. Referral code**

Every Scout receives a unique referral code that a prospective Scout can enter during registration.

**C. Referral invitation**

Scouts may invite prospective users through the platform's invitation interface.

**D. Other approved acquisition channels**

The architecture may support future referral acquisition channels, provided that the original referring Scout can be reliably identified and attribution rules are respected.

### **2.5. Referral Attribution and Registration**

The following rules shall govern referral attribution.

7. A prospective Scout arriving through a referral link shall have the referral source captured.  
8. The referral source shall be preserved throughout the registration process.  
9. The system shall associate the new account with the identified referrer after successful registration.  
10. Referral codes must be valid and belong to an existing Scout.  
11. A Scout cannot refer themselves.  
12. A referral relationship must not be created twice for the same Scout.  
13. Referral attribution must be recorded before the account becomes eligible to generate referral commissions.

A referral relationship shall become permanent once registration and attribution have been successfully completed.

### **2.6. Permanent Referral Attribution**

This is one of the most important governance rules.

**A Scout's original referrer cannot be replaced.**

Once the referral relationship is established:

* The referred Scout cannot select another referrer.  
* The original referrer cannot transfer the Scout to another person.  
* Administrators cannot casually change referral ownership.  
* Closing an account does not automatically erase its historical referral relationships.  
* A Scout's change of business activity or account status does not alter their referral ancestry.

Any exceptional correction of an attribution error must follow a formally authorised, auditable administrative process.

Such corrections must not be used to manipulate previously earned or pending commissions.

### **2.7. Referral Ancestry Construction**

When a new Scout joins, the system shall automatically construct their referral ancestry.

For example:

Suppose Scout A recruits Scout B.

Scout B recruits Scout C.

Scout C recruits Scout D.

Scout D recruits Scout E.

When Scout E joins, the system shall identify:

| Scout E's ancestry | Relationship |
| ----- | ----- |
| Scout D | Tier 1 |
| Scout C | Tier 2 |
| Scout B | Tier 3 |
| Scout A | Tier 4 |

If Scout A has an ancestor, that person becomes Scout E's Tier 5 ancestor.

This process continues up to Tier 13\.

The system shall perform this ancestry construction automatically without requiring users or administrators to enter the hierarchy manually.

### **2.8. Referral Network Integrity**

The referral engine must prevent structural manipulation.

The following controls shall apply:

**A. Self-referral prevention**

A Scout cannot use their own referral link or code to register another account under their own referral identity.

**B. Circular relationship prevention**

The system must prevent referral relationships that create circular ancestry.

For example, Scout A cannot be placed under Scout B if Scout B is already a descendant of Scout A.

**C. Duplicate identity detection**

The system shall use appropriate identity and account-verification controls to detect attempts to create multiple accounts for referral manipulation.

**D. Referral ownership protection**

Referral relationships shall not be editable through ordinary user-facing account settings.

**E. Administrative audit trail**

Every authorised intervention affecting referral attribution must record the administrator, reason, timestamp, previous value and new value.

### **2.9. Referral Ancestor Status Management**

The referral network must remain structurally intact regardless of changes to individual account status.

| Account status | Referral relationship |
| ----- | ----- |
| Active | Preserved |
| Temporarily inactive | Preserved |
| Suspended | Preserved |
| Under investigation | Preserved |
| Deactivated | Preserved |
| Closed | Historical relationship preserved |

Preserving ancestry does not automatically mean that a particular account remains eligible to receive commissions.

Commission eligibility shall be determined by the separate Commission Eligibility and Qualification Rules in Part 3\.

### **2.10. Referral Network Visibility**

Scouts should have access to information about their own referral networks.

Their dashboards should provide:

* Total direct referrals.  
* Total downline membership.  
* Number of direct referrals who have completed registration.  
* Referral activity summaries.  
* Generation-by-generation network statistics.  
* Qualifying referral transactions.  
* Available referral commissions.  
* Pending commissions.  
* Paid commissions.

However, personal information belonging to other Scouts must remain protected.

A Scout's referral dashboard must not expose another person's sensitive identity information, financial details, KYC documents or private account information.

### **2.11. Referral Ancestry Records**

The system shall maintain permanent records of referral relationships.

At minimum, each referral relationship record shall contain:

| Field | Description |
| ----- | ----- |
| Referral ID | Unique relationship identifier |
| Referrer ID | Scout who made the referral |
| Referred Scout ID | Scout who joined |
| Referral code | Code used during registration |
| Referral source | Link, code or invitation |
| Generation relationship | Direct relationship, always Tier 1 |
| Created timestamp | Date and time relationship was established |
| Attribution status | Confirmed, disputed or corrected |
| Attribution version | Record version for audit purposes |

The system should also maintain an ancestry lookup structure to make it efficient to retrieve the first 13 ancestors of any Scout.

**Important architectural distinction:** The permanent referral relationship is the source of truth. The ancestry lookup structure is a derived representation that can be reconstructed and verified against the original relationships.

### **2.12. Transaction-Level Ancestry Snapshot**

This is particularly important for financial integrity.

Whenever a qualifying commercial transaction occurs, Nairascout shall create a transaction-specific referral ancestry snapshot.

The snapshot shall capture:

* The purchasing Scout's ID.  
* The transaction ID.  
* The identities of the 13 possible ancestors.  
* Their respective generation numbers.  
* The referral ancestry version.  
* The applicable commission schedule version.  
* The timestamp of the snapshot.

Why is this necessary?

Imagine that Scout A recruits Scout B, and Scout B recruits Scout C.

Scout C makes a qualifying purchase.

The referral engine identifies Scout B as Tier 1 and Scout A as Tier 2\.

Even if an authorised administrator later corrects a referral relationship because of a proven registration error, the original transaction must retain its historical ancestry and calculation records, subject to any formally authorised financial correction.

This prevents subsequent changes from silently rewriting commission histories.

### **2.13. Missing Referral Ancestors**

The system must accommodate Scouts whose referral ancestry does not extend through all 13 generations.

For example, a newly registered Scout may have only one identifiable ancestor.

In that situation:

* The system records the one available ancestor.  
* It does not invent missing ancestors.  
* It does not assign commissions to nonexistent accounts.  
* It calculates distributions using the applicable approved commission rules.  
* The undistributed balance remains with Nairascout.

The same principle applies when the referral tree contains fewer than 13 generations.

### **2.14. Referral Network Reporting**

The referral management module shall support the following reports.

| Report | Purpose |
| ----- | ----- |
| Direct Referrals Report | Lists Scouts personally recruited by a Scout |
| Downline Network Report | Summarises the entire descendant network |
| Generation Report | Breaks down network membership by generation |
| Referral Growth Report | Tracks new registrations over time |
| Referral Activity Report | Shows qualifying commercial activity |
| Referral Integrity Report | Identifies suspicious relationships and anomalies |
| Attribution Correction Report | Records authorised referral corrections |

These reports should be available to authorised administrative personnel and, in appropriately restricted form, to individual Scouts.

### **2.15. Referral Network Technical Architecture**

The referral system shall be implemented using the approved Nairascout technology architecture.

* Next.js and TypeScript for the application.  
* Supabase as the canonical data store.  
* PostgreSQL for referral relationships and ancestry records.  
* Drizzle ORM for typed database operations and schema management.  
* TanStack Query for server-state fetching.  
* TanStack Table for administrative referral reports.

The referral system should use a hierarchical relationship model rather than creating separate hard-coded fields for Tier 1, Tier 2, Tier 3 and so on.

This ensures that referral depth can be increased through configuration.

**Recommended database structures:**

| Table | Responsibility |
| ----- | ----- |
| `scout_referrals` | Stores permanent direct referral relationships |
| `scout_referral_ancestors` | Stores or indexes ancestor-to-descendant relationships and generation depth |
| `scout_referral_codes` | Stores unique referral codes |
| `scout_referral_attributions` | Stores referral attribution evidence and history |
| `scout_referral_corrections` | Stores authorised attribution corrections |
| `referral_ancestry_snapshots` | Stores transaction-level ancestry snapshots |

These structures should be linked to the existing Scout accounts and financial transaction records.

### **2.16. Database Integrity and Security**

The following technical safeguards are required:

9. Each referred Scout can have only one permanent direct referrer.  
10. Referral relationships must reference valid Scout records.  
11. Database constraints must prevent duplicate referral relationships.  
12. Circular referral relationships must be rejected.  
13. Ordinary users must not be able to modify referral ownership.  
14. Administrative corrections must require appropriate privileges.  
15. All sensitive administrative operations must be audited.  
16. Referral records must be protected by appropriate Supabase Row Level Security policies.  
17. Ancestry snapshots must be immutable after financial processing, except through controlled correction procedures.  
18. Referral ancestry calculations must be performed and validated server-side, never trusted to client-submitted values.

### **2.17. Important Policy Decision: Ineligible Ancestors**

We need to settle one issue before finalising the relationship between Parts 2 and 3\.

Suppose the ancestry is:

| Actual generation | Scout | Status |
| ----- | ----- | ----- |
| Tier 1 | Scout A | Ineligible |
| Tier 2 | Scout B | Eligible |
| Tier 3 | Scout C | Eligible |
| Tier 4 | Scout D | Eligible |

There are two possible approaches.

**Option A: Preserve Original Generation Positions**

Scout B remains Tier 2, Scout C remains Tier 3 and Scout D remains Tier 4\. Scout A receives nothing.

**Option B: Compress Eligible Generations**

Scout B moves into the first eligible commission position, Scout C into the second, and Scout D into the third.

My recommendation  
**Option A.**

It preserves the integrity of the referral hierarchy. A Scout should not receive a higher commission merely because someone above them becomes ineligible.

The commission engine should calculate actual generation positions and apply the corresponding approved allocation rules.

This will require reconciling the dynamic distribution schedules proposed in Part 1 before final financial implementation.

## **2.18. Part 2 Approval Record**

Awaiting approval

The following decisions are submitted for approval:

5. Every Scout has one permanent direct referrer.  
6. Referral relationships are established during registration.  
7. Referral attribution is permanent, subject to controlled correction of genuine errors.  
8. Referral ancestry is automatically constructed.  
9. Referral depth supports at least 13 generations.  
10. Self-referrals and circular relationships are prohibited.  
11. Account suspension, inactivity or closure does not automatically erase referral ancestry.  
12. Transaction-level ancestry snapshots are mandatory.  
13. Missing ancestors are not invented.  
14. Referral network visibility is subject to privacy restrictions.  
15. Referral ancestry is maintained using a configurable hierarchical architecture.  
16. Administrative corrections must be authorised and audited.  
17. Ineligible ancestors do not cause deeper generations to move into higher commission positions.

### **Decision checklist**

**Part 2 decisions**

12/12

1. One permanent direct referrer per Scout  
2. Referral attribution established during registration  
3. Permanent referral attribution with controlled corrections  
4. Automatic construction of 13-generation ancestry  
5. Self-referral and circular relationship prevention  
6. Preservation of ancestry across account-status changes  
7. Transaction-level ancestry snapshots  
8. No invented or fabricated ancestors  
9. Privacy-controlled referral network visibility  
10. Configurable hierarchical database architecture  
11. Audited administrative corrections  
12. Preservation of original generation positions when an ancestor is ineligible

### **Part 3: Commission Eligibility and Qualification Rules**

### **3.1. Purpose**

This module establishes the conditions under which a Scout becomes eligible to earn referral commissions, the commercial activities that generate commissions, and the circumstances under which commissions may be withheld, suspended, reversed or permanently forfeited.

The objective is to ensure that Nairascout rewards genuine commercial activity rather than artificial recruitment, account creation or transaction manipulation.

The system shall distinguish between three separate concepts:

14. **Referral relationship eligibility:** Whether a Scout is properly connected to the referral network.  
15. **Commission eligibility:** Whether a Scout qualifies to earn a commission from a particular transaction.  
16. **Payout eligibility:** Whether an earned commission can be released to the Scout.

These three concepts must never be treated as interchangeable.

A Scout may have a valid referral relationship but be temporarily ineligible to earn commissions. A Scout may also have earned commissions that cannot yet be paid because KYC or payout requirements remain incomplete.

### **3.2. General Commission Eligibility Principles**

The following principles shall govern the referral commission system:

1. Only genuine, qualifying commercial transactions can generate referral commissions.  
2. Referral commissions are earned from Nairascout's eligible marketplace commission revenue.  
3. A Scout does not earn commissions merely by recruiting another person.  
4. Referral ancestry must be valid and verifiable.  
5. Each generation must independently satisfy the applicable commission eligibility requirements.  
6. An ineligible ancestor shall not cause deeper generations to move into a higher commission position.  
7. A Scout's eligibility shall be assessed independently for each commission-generating transaction.  
8. Commission eligibility does not automatically confer immediate withdrawal rights.  
9. No commission may be created beyond the approved referral pool.  
10. All commission decisions must be recorded in an auditable financial ledger.

### **3.3. Scout Eligibility Requirements**

A Scout must satisfy the following requirements to qualify for referral commissions.

| Requirement | Rule |
| ----- | ----- |
| Registration | Must have a valid Nairascout account |
| Referral identity | Must have a valid referral relationship or qualifying direct referral status |
| Account integrity | Account must not be fraudulent or impersonated |
| Age | Must satisfy Nairascout's applicable minimum-age requirement |
| Account standing | Must not be permanently disqualified from the referral programme |
| Programme acceptance | Must accept the applicable referral programme terms |
| KYC | Required for payout, subject to applicable verification rules |

A Scout does not need to operate a shop, list products, or maintain an active seller subscription merely to qualify for referral commissions.

This preserves the principle that the referral programme rewards network-building independently of selling activity.

### **3.4. Qualifying Commercial Transactions**

A referral commission shall arise only when Nairascout earns eligible marketplace commission revenue from a qualifying transaction.

The following conditions must be satisfied:

1. A genuine commercial transaction must have occurred.  
2. The transaction must involve an actual marketplace sale or another explicitly approved commission-generating commercial activity.  
3. Nairascout must have earned or become contractually entitled to earn its marketplace commission.  
4. The transaction must not be fraudulent, cancelled or otherwise disqualified.  
5. The transaction must have a traceable transaction identifier.  
6. The referral ancestry associated with the transaction must be established.  
7. The applicable referral commission schedule must be identifiable.

**Recommended transaction attribution rule**

For marketplace sales, the default commission-generating Scout should be the seller whose sale generated Nairascout's marketplace commission.

This avoids paying two separate referral networks on the same marketplace commission simply because both the buyer and seller happen to be Scouts.

Where Nairascout introduces other monetised activities in the future, each activity must have its own approved commission attribution rule.

### **3.5. Transactions That Qualify**

Subject to the general eligibility conditions, the following may generate referral commissions:

| Activity | Commission eligibility |
| ----- | ----- |
| Completed merchandise sale | Eligible |
| Completed sale by a referred Scout | Eligible |
| Repeat sale by a referred Scout | Eligible |
| Sale to a first-time customer | Eligible |
| Sale to a returning customer | Eligible |
| Sale involving a discounted product | Eligible on the qualifying net commission |
| Sale involving multiple products | Eligible on the qualifying commission from each product |
| Cancelled transaction | Not eligible |
| Fully refunded transaction | Not eligible |
| Partially refunded transaction | Eligible only on the retained qualifying commission |
| Fraudulent transaction | Not eligible |

The same rules shall apply regardless of whether the sale was generated through the Scout's personal marketing efforts, organic discovery, advertising or another legitimate marketplace channel.

### **3.6. Non-Qualifying Activities**

The following activities shall not generate referral commissions:

1. Registering new accounts without genuine commercial activity.  
2. Recruiting people into the referral programme.  
3. Purchasing referral packages, where no such qualifying marketplace transaction exists.  
4. Artificially creating orders to generate commissions.  
5. Transactions between related accounts designed to manipulate the commission system.  
6. Cancelled or fully reversed transactions.  
7. Transactions funded through fraudulent payment instruments.  
8. Transactions that violate Nairascout's marketplace integrity rules.  
9. Transactions for which Nairascout earns no eligible marketplace commission.  
10. Transactions deliberately structured to bypass commission eligibility restrictions.

Nairascout shall not reward recruitment alone. The commercial activity must be genuine.

### **3.7. Eligibility of Referral Ancestors**

Each of the 13 referral generations must be assessed independently.

The system shall not assume that every ancestor is eligible simply because the underlying referral relationship is valid.

For example:

| Generation | Scout | Referral relationship | Commission eligibility |
| ----- | ----- | ----- | ----- |
| Tier 1 | Scout A | Valid | Eligible |
| Tier 2 | Scout B | Valid | Ineligible |
| Tier 3 | Scout C | Valid | Eligible |
| Tier 4 | Scout D | Valid | Eligible |
| Tier 5 | Scout E | Valid | Eligible |

In this example:

* Scout A occupies Tier 1\.  
* Scout B occupies Tier 2 but receives no commission.  
* Scout C remains Tier 3\.  
* Scout D remains Tier 4\.  
* Scout E remains Tier 5\.

Scout C does not inherit Scout B's Tier 2 commission position.

The system shall apply the approved commission schedule to the actual generation positions, subject to the applicable dynamic distribution rules.

**Eligibility assessment criteria**

An ancestor may be ineligible where:

19. Their account is under a commission-related suspension.  
20. They have been permanently disqualified from the referral programme.  
21. Their account has been confirmed as fraudulent.  
22. Their referral programme participation has been terminated.  
23. They have failed an applicable legal or regulatory eligibility requirement.

An ancestor shall not automatically become ineligible merely because they have stopped selling, stopped recruiting or become temporarily inactive.

### **3.8. Account Status and Commission Eligibility**

The system shall distinguish ordinary account status from referral programme status.

| Account condition | Commission treatment |
| ----- | ----- |
| Active account | Eligible, subject to other requirements |
| Inactive account | Remains eligible |
| No recent sales | Remains eligible |
| No recent recruitment | Remains eligible |
| Temporarily suspended for unrelated reasons | Requires case-specific review |
| Suspended from referral programme | Ineligible during suspension |
| Under referral fraud investigation | Subject to controlled withholding |
| Permanently removed from referral programme | Ineligible |
| Account closed voluntarily | Subject to applicable closure and outstanding-earnings rules |

This distinction prevents Nairascout from arbitrarily denying referral earnings because a Scout is not continuously active.

### **3.9. Commission Earning and Recognition**

A commission must pass through defined financial states.

We’ll go with the following lifecycle:

18. **Generated**  
    A qualifying transaction occurs and a potential referral commission is calculated.  
19. **Pending**  
    The commission is recorded but remains subject to transaction settlement, refund and integrity checks.  
20. **Available**  
    The commission has satisfied all applicable earning and verification conditions and is eligible for payout.  
21. **Paid**  
    The commission has been successfully disbursed to the Scout.  
22. **Reversed or withheld**  
    A commission is adjusted, cancelled or temporarily withheld following a qualifying event or investigation.

A commission must never be marked Available merely because an order was placed.

The earning event should be tied to a completed and financially settled commercial transaction, subject to the applicable refund and dispute rules.

The precise settlement and pending periods should be coordinated with Nairascout's payment and refund policies.

### **3.10. Commission Qualification and Payment Thresholds**

The existing payout policy shall remain applicable.

| Requirement | Rule |
| ----- | ----- |
| Minimum payout | ₦5,000 |
| Payout frequency | Monthly |
| Scheduled payout date | 15th of each month |
| Non-business day | Next Nigerian business day |
| Eligible earnings period | Commissions that became Available during the preceding calendar month |
| KYC | Mandatory before payout |
| Payout currency | Nigerian naira |

A Scout whose available commission balance is below ₦5,000 shall retain the balance in their referral earnings account until the minimum threshold is reached.

The minimum payout threshold does not affect whether a commission has been earned.

**Example:**

A Scout has:

* Available earnings: ₦3,500.  
* New available earnings next month: ₦2,000.

Their balance becomes ₦5,500, making them eligible for the next applicable payout cycle, subject to KYC and other payout requirements.

### **3.11. KYC and Identity Verification**

A Scout may accumulate eligible referral commissions before completing KYC, but cannot receive a payout until the required verification has been completed.

The existing approved verification requirements shall apply:

1. NIN or BVN verification.  
2. Live selfie verification.  
3. Facial comparison.  
4. Liveness detection.  
5. Payout bank-account name verification.

The system shall ensure that verified identity information is appropriately protected and accessible only to authorised personnel and approved verification providers.

KYC failure must not automatically erase legitimately earned commissions.

Where identity verification fails or raises a legitimate concern, payouts may be withheld pending resolution.

### **3.12. Referral Fraud and Commission Manipulation**

The referral engine shall actively protect the programme against artificial commission generation.

The following activities shall trigger fraud detection or investigation:

**A. Multiple account creation**

Creating several accounts controlled by one person to artificially expand referral ancestry.

**B. Circular referrals**

Arranging accounts to create artificial or circular referral relationships.

**C. Related-account transactions**

Creating transactions between controlled or associated accounts primarily to generate commissions.

**D. Artificial sales**

Creating orders that do not represent genuine commercial demand.

**E. Transaction manipulation**

Repeatedly cancelling, refunding or modifying transactions to manipulate referral earnings.

**F. Identity manipulation**

Using another person's identity or verification credentials to obtain referral commissions.

**G. Referral attribution manipulation**

Attempting to alter established referral ancestry to redirect commissions.

**H. Collusion**

Coordinating with other Scouts, sellers or customers to manufacture qualifying transactions.

The system shall support automated detection, risk scoring, investigation workflows and administrative intervention.

Importantly, an unusual transaction pattern should trigger review rather than automatically establish guilt.

### **3.13. Commission Withholding and Suspension**

Nairascout shall be able to temporarily withhold commissions where there is a legitimate reason to investigate their validity.

Examples include:

* Suspected fraudulent sales.  
* Payment reversals.  
* Chargebacks.  
* Identity discrepancies.  
* Referral manipulation.  
* Unresolved marketplace disputes.

The system shall distinguish between:

1. A commission that has not yet qualified.  
2. A commission temporarily withheld.  
3. A commission permanently disqualified.  
4. A commission reversed following a refund or transaction adjustment.

Every withholding decision must include a reason, timestamp, responsible system process or administrator, and an audit record.

Where possible, an investigation should affect only the disputed commissions rather than freezing all of a Scout's legitimate earnings.

### **3.14. Refunds, Reversals and Partial Transactions**

Referral commissions must reflect the actual marketplace revenue retained by Nairascout.

Consider the following example:

A product sells for ₦100,000.

* Nairascout's marketplace commission: ₦10,000.  
* Referral pool: ₦2,000.

If the entire transaction is refunded and Nairascout reverses its marketplace commission, the corresponding referral commissions must also be reversed.

If only 40% of the merchandise value is refunded, and the marketplace commission is adjusted proportionately, the referral commission pool must be recalculated against the retained commission.

The system must never allow a Scout to retain commissions generated by revenue that Nairascout has subsequently returned or reversed.

Where the commission has already been paid, recovery shall follow the approved financial adjustment and recovery procedures rather than silently creating negative wallet balances.

### **3.15. No Recruitment or Activity Quotas**

Expressly prohibit the introduction of compulsory recruitment quotas as a condition for earning referral commissions.

A Scout should not be required to:

* Recruit a minimum number of people.  
* Maintain a minimum number of active downline members.  
* Purchase products to remain commission-eligible.  
* Pay a membership renewal fee solely to preserve referral earnings.  
* Generate personal sales to qualify for commissions earned from legitimate referrals.

This keeps the programme focused on genuine commercial activity rather than recruitment pressure.

It also helps distinguish Nairascout's referral programme from recruitment-driven compensation schemes.

### **3.16. Commission Eligibility Audit Trail**

Every eligibility decision must be recorded.

The audit record should include:

| Field | Purpose |
| ----- | ----- |
| Commission ID | Unique commission reference |
| Transaction ID | Underlying qualifying transaction |
| Beneficiary Scout ID | Scout being assessed |
| Actual generation | Original referral generation |
| Eligibility result | Eligible or ineligible |
| Decision reason | Explanation for the outcome |
| Rule version | Applicable eligibility policy |
| Decision timestamp | When the assessment occurred |
| Review reference | Investigation or appeal reference, where applicable |

Eligibility decisions must be reproducible.

An administrator should be able to retrieve a historical commission and establish exactly why a Scout received or did not receive it.

### **3.17. Appeals and Eligibility Disputes**

Scouts shall have the right to challenge commission eligibility decisions.

The system shall provide a mechanism for:

1. Submitting a commission dispute.  
2. Identifying the disputed transaction or commission.  
3. Providing supporting information.  
4. Tracking the dispute status.  
5. Receiving an administrative decision.  
6. Recording the outcome and any resulting financial adjustment.

A commission dispute shall not automatically affect unrelated earnings.

Where an eligibility decision is overturned, the system shall recalculate the affected commission using the original transaction ancestry and applicable commission schedule.

## **3.18. Technical Implementation Requirements**

The eligibility engine shall be implemented as a server-side service integrated with the referral, marketplace, payment and financial ledger systems.

Database structures:

| Table | Responsibility |
| ----- | ----- |
| `referral_eligibility_rules` | Stores eligibility requirements and policy versions |
| `referral_commission_assessments` | Records individual eligibility decisions |
| `referral_commission_holds` | Records temporary commission withholding |
| `referral_commission_disqualifications` | Records permanent disqualification decisions |
| `referral_commission_appeals` | Stores disputes and appeal outcomes |
| `referral_eligibility_audit_logs` | Maintains historical eligibility records |

The system shall use:

* Next.js and TypeScript.  
* Supabase as the canonical data store.  
* PostgreSQL.  
* Drizzle ORM.  
* TanStack Query.  
* TanStack Table.

All eligibility assessments must be server-side.

The client application must never be allowed to determine or modify commission eligibility independently.

### **3.19. Module Integration**

Part 3 shall integrate with the following Nairascout modules:

| Module | Integration |
| ----- | ----- |
| Scout Accounts | Establishes Scout identity and account status |
| Referral Ancestry | Identifies the 13 possible ancestors |
| Marketplace Transactions | Supplies qualifying commercial transactions |
| Payment Infrastructure | Confirms transaction settlement |
| Commission Distribution Engine | Calculates individual commissions |
| Financial Ledger | Records commission liabilities and adjustments |
| KYC System | Determines payout verification status |
| Fraud Prevention | Identifies suspicious activities |
| Payout System | Releases eligible commission balances |
| Dispute Management | Handles commission eligibility disputes |

## **3.20. Decisions Submitted for Approval**

The following are my rules for Part 3\.

| No. | Decision | Decision |
| ----- | ----- | ----- |
| 1 | Separate referral, commission and payout eligibility | Adopt |
| 2 | Reward genuine commercial activity, not recruitment | Adopt |
| 3 | Use the seller Scout as the default transaction attribution anchor | Adopt |
| 4 | Permit repeat sales to generate referral commissions | Adopt |
| 5 | Assess every ancestor independently | Adopt |
| 6 | Preserve original generation positions when ancestors are ineligible | Adopt |
| 7 | Do not require continuous selling or recruiting activity | Adopt |
| 8 | Require KYC before payout, not necessarily before earning | Adopt |
| 9 | Retain the ₦5,000 minimum payout | Adopt |
| 10 | Retain monthly payouts on the 15th | Adopt |
| 11 | Reverse commissions proportionately following refunds | Adopt |
| 12 | Introduce transaction-level fraud detection and investigation | Adopt |
| 13 | Permit controlled withholding of disputed commissions | Adopt |
| 14 | Introduce an eligibility appeal mechanism | Adopt |
| 15 | Prohibit recruitment quotas and compulsory personal purchases | Adopt |
| 16 | Maintain complete commission eligibility audit trails | Adopt |

### **3.21. Two implementation matters requiring particular attention**

**A. Transaction attribution**

My decision is that the seller's referral ancestry determines the commission beneficiaries because the seller's transaction generates Nairascout's marketplace commission.

If both the buyer and seller are Scouts, the same marketplace commission must not generate two separate referral pools.

**B. Dynamic distribution with ineligible ancestors**

Part 1 and Part 2 must be reconciled into one deterministic calculation rule.

My decision is:

* Determine the actual generation positions first.  
* Determine which ancestors are eligible.  
* Apply the applicable commission schedule without promoting deeper ancestors.  
* Retain amounts that cannot be distributed.  
* Never exceed the transaction's allocated referral pool.

The final calculation specification must explicitly resolve how the schedule is selected when eligible ancestors are separated by ineligible generations.

## **Part 3 Decision checklist**

16/16

1. Separate referral, commission and payout eligibility  
2. Reward genuine commercial transactions, not recruitment  
3. Use the seller Scout as the default transaction attribution anchor  
4. Allow repeat qualifying sales to generate commissions  
5. Assess each ancestor independently  
6. Preserve original generation positions when ancestors are ineligible  
7. No compulsory selling or recruitment activity  
8. KYC required before payout, not before earning  
9. Retain ₦5,000 minimum payout and monthly payout on the 15th  
10. Proportionate commission reversals for refunds  
11. Fraud detection and investigation controls  
12. Controlled withholding of disputed commissions  
13. Commission eligibility appeals  
14. No recruitment quotas or compulsory purchases  
15. Complete eligibility audit trails  
16. Reconcile dynamic distribution with ineligible generation gaps before implementation

### **Part 4: Dynamic Commission Calculation Engine**

### **4.1. Purpose**

This module establishes the mathematical and computational rules governing how Nairascout calculates, allocates, records and adjusts referral commissions across the 13-generation referral network.

It translates the previously approved commercial decisions into an executable calculation framework.

The engine must:

1. Identify the commission-generating transaction.  
2. Determine Nairascout's eligible marketplace commission revenue.  
3. Calculate the referral commission pool.  
4. Retrieve the transaction's referral ancestry snapshot.  
5. Determine the applicable commission schedule.  
6. Assess the eligibility of each ancestor.  
7. Calculate individual commissions.  
8. Apply monetary precision and rounding rules.  
9. Ensure that allocations never exceed the referral pool.  
10. Record all calculations in the financial ledger.

### **4.2. Fundamental Calculation Principle**

The referral commission engine shall operate on Nairascout's actual eligible marketplace commission revenue, not the seller's total sales revenue.

The calculation shall follow this sequence:

**Qualifying commercial transaction**

Completed and financially settled sale

**Nairascout marketplace commission**

Eligible revenue retained by Nairascout

**20% referral commission pool**

Maximum referral expenditure

**13-generation ancestry and eligibility assessment**

**Individual commission calculations**

**Financial ledger entries and reconciliation**

### **4.3. Calculation Variables**

The engine shall use the following variables:

| Variable | Meaning |
| ----- | ----- |
| `T` | Qualifying transaction value |
| `M` | Eligible marketplace commission revenue |
| `P` | Referral commission pool |
| `R` | Referral pool rate (20%) |
| `G` | Referral generation |
| `F(G)` | Commission fraction for generation G |
| `E(G)` | Eligibility status of ancestor at generation G |
| `C(G)` | Commission payable to ancestor at generation G |
| `U` | Undistributed referral pool balance |

### **4.4. Referral Pool Calculation**

The referral pool shall equal 20% of Nairascout's eligible marketplace commission revenue.

\\\[ P=M\\times 20\\% \\\]

Where Nairascout retains a 10% marketplace commission:

\\\[ M=T\\times 10\\% \\\]

Therefore:

\\\[ P=T\\times 10\\%\\times20\\% \\\]

Or:

\\\[ \\boxed{P=T\\times2\\%} \\\]

This means the referral pool is equivalent to 2% of the eligible merchandise transaction value, assuming the 10% marketplace commission applies in full.

**Example:**

| Item | Amount |
| ----- | ----- |
| Eligible merchandise sale | ₦100,000 |
| Seller's share (90%) | ₦90,000 |
| Nairascout's commission (10%) | ₦10,000 |
| Referral pool (20% of ₦10,000) | ₦2,000 |
| Nairascout's retained commission after full referral-pool allocation | ₦8,000 |

Nairascout may retain more than ₦8,000 when part of the referral pool remains undistributed.

### **4.5. Applicable Commission Schedules**

The engine shall support the previously approved distribution schedules.

| Actual referral ancestry depth | Applicable schedule |
| ----- | ----- |
| 1 generation | One-generation schedule |
| 2 generations | Two-generation schedule |
| 3 generations | Three-generation schedule |
| 4–13 generations | Extended 13-tier schedule |

The applicable schedule must be determined from the actual referral ancestry snapshot, not by counting only eligible ancestors.

This distinction is necessary to preserve the approved rule that an ineligible ancestor does not promote deeper ancestors into higher commission positions.

For example, if a transaction has five actual referral generations but only three eligible ancestors, the five-generation ancestry structure remains intact. The engine must not pretend that the transaction has only three generations.

This is an important clarification to the earlier description of dynamic distribution: eligibility determines who receives a commission; actual ancestry depth determines the schedule and generation position.

### **4.6. Approved Commission Fractions**

#### **Schedule A: One-generation ancestry**

| Generation | Fraction |
| ----- | ----- |
| Tier 1 | 1/2 |

Total allocation: 50% of the referral pool.

#### **Schedule B: Two-generation ancestry**

| Generation | Fraction |
| ----- | ----- |
| Tier 1 | 1/4 |
| Tier 2 | 1/5 |

Total allocation: 45% of the referral pool.

#### **Schedule C: Three-generation ancestry**

| Generation | Fraction |
| ----- | ----- |
| Tier 1 | 1/5 |
| Tier 2 | 1/6 |
| Tier 3 | 1/10 |

Total allocation: approximately 46.67% of the referral pool.

#### **Schedule D: Four-to-thirteen-generation ancestry**

| Generation | Fraction | Pool allocation |
| ----- | ----- | ----- |
| Tier 1 | 1/6 | 16.6667% |
| Tier 2 | 1/10 | 10.0000% |
| Tier 3 | 1/20 | 5.0000% |
| Tier 4 | 1/30 | 3.3333% |
| Tier 5 | 1/40 | 2.5000% |
| Tier 6 | 1/50 | 2.0000% |
| Tier 7 | 1/60 | 1.6667% |
| Tier 8 | 1/70 | 1.4286% |
| Tier 9 | 1/80 | 1.2500% |
| Tier 10 | 1/90 | 1.1111% |
| Tier 11 | 1/100 | 1.0000% |
| Tier 12 | 1/110 | 0.9091% |
| Tier 13 | 1/120 | 0.8333% |

Percentages are rounded for display. The underlying calculation must use the exact fractions.

### **4.7. Individual Commission Calculation**

For each eligible ancestor:

\\\[ C(G)=P\\times F(G) \\\]

If an ancestor is ineligible:

\\\[ C(G)=0 \\\]

The generation position must remain unchanged.

**Example:**

A qualifying transaction generates a referral pool of ₦2,000.

The ancestry extends through five generations.

| Generation | Eligibility | Calculation | Commission |
| ----- | ----- | ----- | ----- |
| Tier 1 | Eligible | ₦2,000 × 1/6 | ₦333.33 |
| Tier 2 | Ineligible | ₦0 | ₦0 |
| Tier 3 | Eligible | ₦2,000 × 1/20 | ₦100 |
| Tier 4 | Eligible | ₦2,000 × 1/30 | ₦66.67 |
| Tier 5 | Eligible | ₦2,000 × 1/40 | ₦50 |

Tier 3 remains Tier 3, not Tier 2\.

The undistributed portion of the pool remains with Nairascout.

### **4.8. Treatment of Missing and Ineligible Ancestors**

The engine shall distinguish between two situations.

**Situation A: Missing ancestors**

If a Scout has only two actual referral ancestors, the system shall use the two-generation schedule.

It shall not invent additional ancestors.

**Situation B: Ineligible ancestors**

If a Scout has 13 actual referral ancestors but nine are ineligible, the system shall retain all 13 original generation positions.

Only eligible ancestors receive their corresponding allocations.

The following rule shall apply:

\\\[ \\text{Payable Commission} \= \\text{Pool}\\times\\text{Original Tier Fraction} \\\]

An ineligible ancestor receives zero, and their allocation is not transferred to another generation.

### **4.9. Maximum Pool Allocation**

The engine must calculate the total commissions payable before posting them to individual ledgers.

\\\[ D=\\sum\_{G=1}^{13} C(G) \\\]

Where:

* \\(D\\) \= total distributed commissions.  
* \\(C(G)\\) \= commission payable to each ancestor.

The undistributed amount is:

\\\[ \\boxed{U=P-D} \\\]

The following invariant must always hold:

\\\[ \\boxed{D+U=P} \\\]

And:

\\\[ D\\leq P \\\]

This is a fundamental financial safety requirement.

### **4.10. Undistributed Commission Treatment**

Any portion of the referral pool that is not distributed shall remain with Nairascout.

This includes:

24. Commissions belonging to ineligible ancestors.  
25. Allocations for generations that do not exist.  
26. Allocations beyond the thirteenth generation.  
27. Unallocated fractions under the applicable schedule.  
28. Amounts remaining after monetary rounding.

Undistributed commissions shall not automatically be redistributed among eligible ancestors.

They shall be recorded separately for financial reporting and reconciliation.

### **4.11. Monetary Precision and Rounding**

Nairascout shall use Nigerian naira and kobo as its financial denomination.

The calculation engine shall:

1. Store monetary values as integer kobo wherever practical.  
2. Use exact rational arithmetic or sufficiently precise decimal arithmetic for commission fractions.  
3. Avoid binary floating-point arithmetic for financial calculations.  
4. Calculate each beneficiary's commission independently.  
5. Round each payable commission to the nearest whole kobo using a consistent, documented rounding method.  
6. Retain all residual amounts with Nairascout.  
7. Ensure that rounded allocations never exceed the referral pool.

**Example:**

Suppose a referral pool is ₦2,000.

Tier 1's allocation is:

\\\[ ₦2,000\\times\\frac{1}{6} \=₦333.3333\\ldots \\\]

The payable amount becomes ₦333.33.

The remaining fraction of a kobo is not paid or transferred to another Scout.

The rounding policy must be identical across the application, backend calculations and financial reports.

### **4.12. Transaction-Level Calculation Example**

Consider a merchandise sale of ₦250,000.

Assume:

* Nairascout's marketplace commission is 10%.  
* Referral pool is 20% of Nairascout's commission.  
* The seller has 13 actual referral ancestors.  
* All 13 ancestors are eligible.

Referral pool generated

# **₦5,000.00**

Merchandise transaction

**₦250,000**

Nairascout commission

**₦25,000**

Referral allocation rate

**20%**

Total distributed to 13 ancestors

**₦2,384.92**

Retained referral pool

**₦2,615.08**

The individual commission calculations are:

| Tier | Commission |
| ----- | ----- |
| 1 | ₦833.33 |
| 2 | ₦500.00 |
| 3 | ₦250.00 |
| 4 | ₦166.67 |
| 5 | ₦125.00 |
| 6 | ₦100.00 |
| 7 | ₦83.33 |
| 8 | ₦71.43 |
| 9 | ₦62.50 |
| 10 | ₦55.56 |
| 11 | ₦50.00 |
| 12 | ₦45.45 |
| 13 | ₦41.67 |

Illustrative amounts, rounded to two decimal places. The final implementation must reconcile the exact kobo totals.

### **4.13. Calculation Execution Sequence**

The engine shall follow a deterministic calculation procedure.

START

1\. Receive qualifying transaction event.

2\. Verify transaction status.

3\. Identify seller Scout.

4\. Retrieve eligible marketplace commission revenue.

5\. Calculate referral pool \= 20% of eligible commission.

6\. Retrieve transaction ancestry snapshot.

7\. Determine actual ancestry depth.

8\. Select applicable commission schedule.

9\. Retrieve each ancestor's eligibility status.

10\. For each actual generation:  
    a. Preserve original generation number.  
    b. Check commission eligibility.  
    c. If eligible, calculate commission.  
    d. If ineligible, assign zero.

11\. Apply monetary rounding.

12\. Verify total commissions do not exceed referral pool.

13\. Calculate undistributed balance.

14\. Create individual commission ledger entries.

15\. Record calculation details and schedule version.

16\. Mark commissions as Pending, subject to  
    settlement and other qualification conditions.

17\. Reconcile transaction-level financial totals.

END

### **4.14. Duplicate Calculation Prevention**

The system must prevent the same commercial transaction from generating referral commissions more than once.

Every commission calculation shall have a unique transaction-level calculation identifier.

The engine shall implement:

* Unique transaction and calculation references.  
* Idempotency keys.  
* Database-level uniqueness constraints.  
* Transactional database writes.  
* Duplicate event detection.  
* Reconciliation checks.

If the payment provider sends the same transaction notification several times, the engine must recognise that the transaction has already been processed.

It must not create duplicate commissions.

### **4.15. Partial Transactions and Multiple Products**

Where an order contains several products, the system shall calculate referral commissions on the actual eligible marketplace commission attributable to each qualifying sale.

For example:

An order contains:

| Product | Selling price |
| ----- | ----- |
| Product A | ₦50,000 |
| Product B | ₦30,000 |
| Product C | ₦20,000 |
| **Total** | **₦100,000** |

Where all three sales are attributable to the same seller Scout and share the same referral ancestry, the system may aggregate their eligible marketplace commissions for calculation, provided that it retains product-level transaction traceability.

Where different sellers are involved, their respective referral ancestries must be assessed separately.

A partial refund or cancellation must adjust only the affected qualifying commission amounts.

### **4.16. Refund and Reversal Calculation**

When a refund occurs, the system shall recalculate the referral commission pool based on the revised eligible marketplace commission revenue.

Example:

| Item | Original | After 40% refund |
| ----- | ----- | ----- |
| Eligible sale | ₦100,000 | ₦60,000 |
| Marketplace commission | ₦10,000 | ₦6,000 |
| Referral pool | ₦2,000 | ₦1,200 |

The commission reversal shall be allocated proportionately across the original beneficiaries, using the original transaction ancestry and commission schedule.

The system shall maintain:

23. Original commission.  
24. Revised commission.  
25. Amount reversed.  
26. Reason for reversal.  
27. Reference to the original transaction.  
28. Reference to the refund transaction.

No reversal should overwrite the original commission record.

### **4.17. Commission Calculation Versioning**

Every calculation must identify the versions of the rules used.

The following versions must be captured:

* Referral commission schedule version.  
* Referral eligibility rules version.  
* Referral ancestry snapshot version.  
* Marketplace commission policy version.  
* Calculation engine version.

This ensures that historical commissions can be independently reproduced.

Changes to future commission policies must not silently rewrite existing commission calculations.

### **4.18. Concurrency and Financial Consistency**

The calculation engine must support multiple transactions occurring simultaneously.

For example, if hundreds of Scouts generate qualifying sales at the same time, the system must process all transactions without:

17. Duplicate commission entries.  
18. Lost financial records.  
19. Double allocation.  
20. Incorrect referral ancestry.  
21. Overpayment of commission pools.

The calculation and ledger posting process should use PostgreSQL database transactions, appropriate locking or concurrency controls, and reliable event processing.

Financial records must remain consistent even if an application process fails midway through a calculation.

### **4.19. Commission Calculation Audit Trail**

Each calculation shall produce a complete record containing:

| Field | Description |
| ----- | ----- |
| Calculation ID | Unique calculation reference |
| Transaction ID | Qualifying commercial transaction |
| Seller Scout ID | Transaction attribution anchor |
| Eligible marketplace commission | Revenue used for calculation |
| Referral pool | Calculated 20% allocation |
| Ancestry snapshot ID | Referral hierarchy used |
| Schedule version | Applicable commission schedule |
| Beneficiary generation | Original generation number |
| Beneficiary Scout ID | Commission recipient |
| Commission fraction | Applicable tier fraction |
| Gross calculated amount | Amount before rounding |
| Payable amount | Final amount in kobo |
| Undistributed balance | Amount retained by Nairascout |
| Calculation timestamp | Date and time |
| Processing status | Calculation and posting status |

All financial calculations must be reproducible from these records.

### **4.20. Recommended Database Structures**

The calculation engine shall integrate with the previously approved referral database architecture.

Additional structures:

| Table | Responsibility |
| ----- | ----- |
| `referral_commission_schedules` | Stores approved commission schedules |
| `referral_commission_schedule_tiers` | Stores individual generation fractions |
| `referral_commission_calculations` | Stores transaction-level calculations |
| `referral_commission_allocations` | Stores individual beneficiary allocations |
| `referral_commission_reversals` | Stores refund-related adjustments |
| `referral_commission_reconciliations` | Stores financial reconciliation results |
| `referral_commission_events` | Records calculation and processing events |

The calculation engine shall integrate with the existing financial ledger rather than maintain an independent, conflicting wallet balance.

### **4.21. Financial Reconciliation Rules**

At the end of each calculation, the system must reconcile:

* Eligible marketplace commission revenue.  
* Referral pool generated.  
* Commissions allocated.  
* Commissions pending.  
* Commissions made available.  
* Commissions paid.  
* Commissions reversed.  
* Undistributed referral pool.

The system must also support daily, monthly and transaction-level reconciliation reports.

Any discrepancy must generate an identifiable exception for investigation.

### **4.22. Important Mathematical Clarification**

There is one precision issue worth documenting.

The total commission distributed should be calculated by summing the individually rounded beneficiary allocations, not by rounding the combined theoretical percentage only once.

For the ₦5,000 example in Section 4.12, the listed individual allocations sum to **₦2,384.94**, rather than ₦2,384.92.

Consequently, the retained balance is ₦2,615.06.

The final implementation shall use the sum of individual kobo-denominated ledger entries as the authoritative distributed amount.

This prevents discrepancies between beneficiary balances and financial reports.

## **4.23. Approval Decisions**

The following recommendations are submitted for approval.

| No. | Decision | Status |
| ----- | ----- | ----- |
| 1 | Calculate the referral pool as 20% of eligible marketplace commission revenue | Proposed |
| 2 | Use actual referral ancestry depth to select the schedule | Proposed clarification |
| 3 | Preserve original generation positions | Previously approved |
| 4 | Never promote deeper ancestors when an ancestor is ineligible | Previously approved |
| 5 | Apply exact tier fractions | Proposed |
| 6 | Retain undistributed commissions with Nairascout | Previously approved |
| 7 | Use integer kobo and exact financial arithmetic | Proposed |
| 8 | Round individual allocations to the nearest kobo | Proposed |
| 9 | Use the sum of rounded allocations for reconciliation | Proposed |
| 10 | Implement transaction-level idempotency | Proposed |
| 11 | Support partial transactions and proportionate refunds | Proposed |
| 12 | Preserve original calculations during reversals | Proposed |
| 13 | Implement version-controlled commission schedules | Previously approved |
| 14 | Use atomic database transactions and concurrency controls | Proposed |
| 15 | Maintain complete calculation audit trails | Previously approved |
| 16 | Implement automated financial reconciliation | Proposed |

### **Resolution**

Adopt all 16 decisions.

One particularly important decision is using actual ancestry depth rather than the number of eligible ancestors to select the schedule. This gives us a mathematically consistent way to preserve the original generation positions.

It also prevents an ineligible Scout from inadvertently increasing another Scout's commission.

## **Part 4 Decision Checklist**

16/16

1. Referral pool equals 20% of eligible Nairascout marketplace commission revenue  
2. Actual ancestry depth determines the applicable commission schedule  
3. Original generation positions are preserved  
4. Ineligible ancestors do not promote deeper generations  
5. Exact approved tier fractions are used  
6. Undistributed amounts remain with Nairascout  
7. Financial calculations use integer kobo and exact arithmetic  
8. Individual commissions are rounded to the nearest kobo  
9. Reconciliation uses the sum of rounded beneficiary allocations  
10. Duplicate transaction processing is prevented  
11. Multiple sellers and multiple products are handled independently where necessary  
12. Partial refunds produce proportionate commission reversals  
13. Original financial records are preserved during reversals  
14. Commission schedules and calculation rules are version-controlled  
15. Database transactions and concurrency safeguards are implemented  
16. Complete calculation audit trails and automated reconciliation are mandatory

