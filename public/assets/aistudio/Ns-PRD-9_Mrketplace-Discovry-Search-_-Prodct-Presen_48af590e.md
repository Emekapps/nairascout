# **PART 3 — PRODUCT CATALOGUE AND MARKETPLACE**

# **MODULE 9 — MARKETPLACE DISCOVERY, SEARCH AND PRODUCT PRESENTATION**

This module defines how Buyers and Scouts discover products, navigate the marketplace, search and filter listings, evaluate product information and receive relevant recommendations. It also establishes how promotional placements must be distinguished from ordinary marketplace discovery.

## **9.1 Marketplace Home**

### **9.1.1 Purpose**

The system shall provide a central marketplace home through which registered users and eligible visitors can discover products available on NairaScout.

The marketplace home shall serve as the primary entry point for product discovery and navigation.

### **9.1.2 Marketplace Home Components**

The marketplace home shall support relevant components, including:

1. Marketplace search entry point.  
2. Product category navigation.  
3. Featured product sections, where applicable.  
4. Recommended products, where applicable.  
5. Recently added products.  
6. Popular or trending products, where supported by reliable activity data.  
7. Promotional product placements, where authorised.  
8. Relevant product collections.  
9. Product cards linking to product detail pages.

The exact arrangement and visibility of components may vary by device, screen size, user state and approved UX design.

### **9.1.3 Marketplace Accessibility**

The marketplace shall be accessible to registered users.

Where public browsing is enabled, visitors who are not logged in may also discover and view eligible product listings.

Actions requiring an authenticated account, including purchasing, managing referrals or accessing private Scout functionality, shall require appropriate authentication.

### **9.1.4 Marketplace Content**

The marketplace shall display eligible published product listings.

The system shall exclude listings that are:

* Drafts.  
* Expired.  
* Suspended.  
* Withdrawn.  
* Otherwise ineligible for public discovery.

Out-of-stock listings may remain visible, provided their unavailable status is clearly communicated and purchasing is disabled.

### **9.1.5 Marketplace Navigation**

The marketplace home shall provide clear navigation to relevant product categories, search results, product detail pages and other approved marketplace sections.

Navigation shall be consistent with the platform's approved information architecture.

---

## **9.2 Product Discovery**

### **9.2.1 Purpose**

The system shall enable users to discover products through browsing, category navigation, search, recommendations and other approved discovery mechanisms.

### **9.2.2 Discovery Sources**

Product discovery may occur through:

* Marketplace home.  
* Product categories.  
* Search results.  
* Recommended products.  
* Featured products.  
* Promotional placements.  
* Product collections.  
* Other approved marketplace entry points.

### **9.2.3 Discovery Eligibility**

Only product listings eligible for public discovery shall be included in ordinary marketplace discovery results.

The system shall apply listing publication, availability, moderation and Seller eligibility rules before presenting products.

### **9.2.4 Discovery Consistency**

A product's discovery eligibility shall be consistent across marketplace home, search results, category pages, recommendations and promotional placements.

A product shall not become purchasable merely because it appears in a discovery component.

### **9.2.5 Product Discovery Navigation**

Users shall be able to move from a discovery component to the relevant product detail page.

Where a discovery component represents a product referral rather than an ordinary marketplace listing, the system shall preserve the referral-specific context and applicable attribution rules.

### **9.2.6 Discovery and User Roles**

The marketplace shall support product discovery for Buyers and Scouts without requiring users to become Sellers.

Seller participation shall remain optional and shall not be a prerequisite for ordinary product discovery.

---

## **9.3 Product Categories**

### **9.3.1 Purpose**

The system shall provide category-based navigation to help users discover products within relevant product groupings.

### **9.3.2 Category Source**

The marketplace shall use the central category structure managed under Module 8\.

The discovery interface shall not create an independent category taxonomy that conflicts with the product listing category records.

### **9.3.3 Category Presentation**

The system shall support:

* Main category listings.  
* Subcategory navigation.  
* Category descriptions.  
* Category-specific product collections.  
* Product counts, where supported by accurate data.

### **9.3.4 Category Selection**

Users shall be able to select a category to view eligible product listings assigned to that category.

### **9.3.5 Category Filtering**

The system shall support category and subcategory filters in marketplace search and browsing.

### **9.3.6 Inactive Categories**

Inactive categories shall not be presented as available destinations for new product discovery unless an authorised migration or presentation rule permits it.

Existing product listings associated with inactive or reorganised categories shall be handled according to Module 8 and applicable administrative decisions.

### **9.3.7 Category Navigation**

Users shall be able to navigate between categories, subcategories and relevant product results without losing the context of their current browsing session unnecessarily.

---

## **9.4 Product Search**

### **9.4.1 Purpose**

The system shall provide product search functionality that enables users to find relevant products using descriptive search terms.

### **9.4.2 Search Entry Points**

Search shall be accessible from the marketplace home and other approved marketplace locations.

### **9.4.3 Searchable Information**

The search engine shall support searching relevant listing information, including:

* Product name.  
* Product description.  
* Brand or manufacturer.  
* Product category.  
* Product specifications.  
* Other approved searchable attributes.

### **9.4.4 Search Query Handling**

The system shall accept user-entered search terms and process them against eligible product listings.

The search interface should support:

* Partial text matching.  
* Relevant word matching.  
* Case-insensitive matching.  
* Reasonable tolerance for common typing variations, where supported.  
* Multiple search terms.

### **9.4.5 Search Results**

Search results shall display eligible listings relevant to the user's query.

Each result shall provide a route to the corresponding product detail page.

### **9.4.6 Search Result Accuracy**

The system shall avoid returning listings that are not eligible for public discovery.

Search results shall reflect relevant changes to listing publication status, suspension, withdrawal and availability.

### **9.4.7 Empty Search Results**

Where no relevant products are found, the system shall display an appropriate empty state.

The interface may suggest:

* Checking the spelling of the search query.  
* Using different search terms.  
* Removing restrictive filters.  
* Browsing related categories.

### **9.4.8 Search Suggestions**

The system may provide search suggestions or autocomplete results based on available product and category information.

Suggestions shall not expose private Seller information or private user activity.

### **9.4.9 Search History**

Search history may be supported as an optional user convenience feature.

Where implemented, users shall have appropriate control over their personal search history, subject to applicable retention and privacy requirements.

Search history shall not be made publicly accessible.

---

## **9.5 Search Filters**

### **9.5.1 Purpose**

The system shall enable users to narrow marketplace search and browsing results using relevant product attributes.

### **9.5.2 Supported Filters**

The system shall support appropriate filters, including:

* Product category.  
* Subcategory.  
* Price range.  
* Brand or manufacturer.  
* Product condition.  
* Product availability.  
* Relevant product specifications.  
* Other category-specific attributes where supported.

### **9.5.3 Price Range**

Users shall be able to specify minimum and maximum product prices in Nigerian Naira.

The system shall validate filter inputs and return products within the selected price range.

### **9.5.4 Availability Filter**

Users may filter products according to availability.

Where supported, availability filtering shall distinguish between products available for purchase and products that remain visible but are out of stock.

### **9.5.5 Category-Specific Filters**

The system should support dynamic filters based on the selected product category.

For example, clothing filters may differ from electronics or furniture filters.

### **9.5.6 Multiple Filters**

The system shall allow users to apply multiple compatible filters simultaneously.

The results shall satisfy the combined filter conditions.

### **9.5.7 Filter Management**

Users shall be able to:

* Apply filters.  
* Remove individual filters.  
* Clear all filters.  
* Modify selected filter values.

### **9.5.8 Filter Result Counts**

Where supported, the interface may display the number of matching products for selected filters.

Counts shall reflect the applicable discovery eligibility rules.

### **9.5.9 Filter Persistence**

The system may preserve selected filters during relevant browsing navigation.

Where practical, search and filter state should be recoverable through appropriate page navigation or shareable URLs without exposing private user information.

---

## **9.6 Product Sorting**

### **9.6.1 Purpose**

The system shall allow users to change the order in which eligible product listings appear.

### **9.6.2 Supported Sorting Options**

The marketplace should support sorting by:

* Relevance.  
* Newest first.  
* Price: lowest to highest.  
* Price: highest to lowest.

Additional sorting options may be introduced where reliable data and a clear user benefit justify them.

### **9.6.3 Default Sorting**

The default result order shall be determined by the applicable marketplace discovery and relevance-ranking rules.

The default ranking shall not be assumed to be chronological or price-based.

### **9.6.4 Sorting Consistency**

Sorting shall operate on the eligible result set after applicable publication, moderation, availability and filter conditions have been applied.

### **9.6.5 Sorting and Promotional Placements**

Paid or otherwise commercially promoted products shall not be presented as ordinary organic ranking results without appropriate disclosure.

Any interaction between promotional placement and ordinary sorting shall follow the approved promotional placement rules.

### **9.6.6 Sorting State**

The system should preserve the user's selected sorting preference during relevant search and browsing navigation.

---

## **9.7 Product Recommendations**

### **9.7.1 Purpose**

The system shall support product recommendations to help users discover products that may be relevant to their interests or shopping needs.

### **9.7.2 Recommendation Sources**

Recommendations may be generated using relevant information, including:

* Product category.  
* Product specifications.  
* Product popularity.  
* Product availability.  
* Recent product discovery activity.  
* Relevant interactions with products.  
* Previous purchases, where appropriate and permitted.  
* Other approved recommendation signals.

### **9.7.3 Recommendation Types**

The system may support recommendation sections such as:

* Recommended for you.  
* Similar products.  
* Related products.  
* Popular products.  
* Recently added products.  
* Products from relevant categories.

### **9.7.4 Recommendation Eligibility**

Recommendations shall include only listings eligible for the relevant discovery context.

Expired, suspended, withdrawn or otherwise ineligible listings shall not be recommended as purchasable products.

Out-of-stock listings may appear only where the recommendation context clearly communicates their availability status.

### **9.7.5 Recommendation Transparency**

Recommendations shall not falsely imply that a product has been independently verified, endorsed or quality-certified by NairaScout.

### **9.7.6 Recommendation Privacy**

Recommendation functionality shall comply with the platform's privacy and access-control requirements.

The system shall not expose:

* Private Scouts List relationships.  
* Private referral histories.  
* Individual downstream referral network details.  
* Other users' private purchase information.

### **9.7.7 Recommendation Personalisation**

Where recommendations are personalised, the system shall use permitted data and apply appropriate privacy controls.

Personalisation shall not create unauthorised access to private account information.

### **9.7.8 Recommendation Feedback**

The system may support user feedback such as dismissing or indicating reduced interest in particular recommendations.

Such feedback may be used to improve future recommendation relevance.

### **9.7.9 Recommendation Governance**

The platform shall retain administrative control over recommendation rules and eligibility conditions.

The precise recommendation algorithm, ranking signals and personalisation methodology shall be determined during technical design and subsequent product development.

---

## **9.8 Product Cards**

### **9.8.1 Purpose**

The system shall present products in a consistent card format across relevant marketplace discovery interfaces.

### **9.8.2 Product Card Information**

A product card shall support the display of relevant information, including:

* Primary product image.  
* Product name.  
* Selling price.  
* Seller or business name, where appropriate.  
* Product availability.  
* Promotional label, where applicable.  
* Other relevant product attributes.

### **9.8.3 Product Card Actions**

The product card shall provide the approved primary actions:

* **BUY**  
* **SHARE**

These actions shall remain distinguishable and shall not be merged into one ambiguous action.

### **9.8.4 BUY Action**

Selecting BUY shall initiate the applicable purchasing experience defined in Module 10\.

Where the user is not authenticated, the system shall apply the appropriate authentication requirement before proceeding with account-dependent purchasing actions.

### **9.8.5 SHARE Action**

Selecting SHARE shall open the product referral experience.

The resulting page shall be titled:

**Refer To**

This action shall follow Module 12\.

### **9.8.6 Action Distinction**

The system shall maintain a clear distinction between:

* BUY: An action to purchase a product.  
* SHARE: An action to refer a product to another person.

The SHARE action shall not be treated as an INVITE action.

INVITE relates to adding users to a Scout's List and is governed by Module 11\.

### **9.8.7 Product Card Navigation**

Selecting the product's principal display area shall open the corresponding product detail page.

The BUY and SHARE actions shall remain independently accessible.

### **9.8.8 Product Card Consistency**

Product cards shall display accurate information sourced from the relevant listing records.

The system shall prevent stale or inconsistent product prices and availability information from being presented as current without appropriate validation.

### **9.8.9 Mobile and Desktop Presentation**

Product cards shall adapt to supported mobile and desktop layouts while preserving essential product information and actions.

---

## **9.9 Product Detail Pages**

### **9.9.1 Purpose**

The system shall provide a product detail page containing the information a Buyer or Scout needs to evaluate a product and decide whether to purchase or refer it.

### **9.9.2 Product Detail Information**

The page shall support presentation of:

* Product name.  
* Product description.  
* Product images.  
* Product videos, where available.  
* Product price.  
* Product specifications.  
* Product condition.  
* Product availability.  
* Seller information.  
* Delivery information.  
* Return policy.  
* Warranty information, where applicable.

### **9.9.3 Product Media**

The page shall allow users to view available product images and videos.

The primary image shall be displayed prominently, with access to other approved media.

### **9.9.4 Product Specifications**

Product specifications shall be presented in a structured and readable format.

The system shall not invent or infer missing product specifications.

### **9.9.5 Purchase Action**

The page shall provide the BUY action where the listing is eligible for purchase.

Where the product is unavailable or purchasing is restricted, the system shall communicate the relevant state and prevent an invalid purchase attempt.

### **9.9.6 Referral Action**

The page shall provide the SHARE action where the user is eligible to initiate a product referral.

The action shall open the **Refer To** experience defined in Module 12\.

### **9.9.7 Product Detail Accuracy**

The page shall display current listing information while preserving the integrity of previously established order and referral records.

### **9.9.8 Product Detail Navigation**

Users shall be able to navigate back to the originating marketplace, category, search result or discovery section without unnecessary loss of browsing context.

### **9.9.9 Product Detail Responsiveness**

Product detail pages shall be optimised for supported mobile and desktop devices.

---

## **9.10 Seller Information Display**

### **9.10.1 Purpose**

The system shall provide relevant Seller information on product detail pages to help Buyers understand who is offering the product.

### **9.10.2 Seller Information**

The product detail page shall display appropriate Seller information, including:

* Seller or business display name.  
* Seller profile image or business logo, where available.  
* Seller verification indicator, where applicable.  
* Other approved public business information.

### **9.10.3 Seller Verification Indicator**

Where displayed, the verification indicator shall communicate the Seller's applicable verification status.

The interface shall not imply that Seller verification guarantees:

* Product authenticity.  
* Product quality.  
* Product safety.  
* Successful delivery.  
* Seller reliability in every transaction.

### **9.10.4 Seller Profile Navigation**

Where permitted, users may navigate to the Seller's public business profile to view additional public business information and eligible product listings.

### **9.10.5 Privacy**

The system shall not expose private Seller information, personal contact details or internal verification documents through public marketplace interfaces.

### **9.10.6 Seller Status Changes**

Where a Seller becomes suspended or otherwise ineligible, the marketplace shall apply the corresponding listing and Seller visibility rules.

Historical orders and transactions shall remain accessible through authorised workflows.

---

## **9.11 Product Availability Display**

### **9.11.1 Purpose**

The system shall communicate the current purchasing availability of products throughout marketplace discovery and presentation interfaces.

### **9.11.2 Availability Indicators**

Product cards and detail pages shall support clear availability indicators, including:

* Available.  
* Out of stock.  
* Temporarily unavailable, where supported.  
* Other applicable restricted states.

### **9.11.3 Availability Consistency**

Availability information shall be sourced from the authoritative product listing and inventory records defined in Module 8\.

### **9.11.4 Out-of-Stock Presentation**

Out-of-stock products may remain visible in the marketplace.

The interface shall:

* Clearly identify the product as out of stock.  
* Prevent the BUY action from initiating an invalid purchase.  
* Avoid presenting the product as currently purchasable.  
* Preserve access to its relevant product information where appropriate.

### **9.11.5 Availability Changes**

Where a product becomes unavailable while a user is viewing it, the system shall update or revalidate its availability before allowing purchase.

### **9.11.6 Referral Context**

Where a product is reached through a referral, the system shall preserve the applicable referral context while communicating current availability.

An unavailable product shall not be treated as purchasable merely because the user accessed it through a valid referral.

### **9.11.7 Stale Availability Protection**

The system shall not rely solely on cached availability information when validating a purchase.

Final purchasing eligibility shall be verified against authoritative records during the checkout process.

---

## **9.12 Promotional Product Placement**

### **9.12.1 Purpose**

The system shall support controlled promotional product placements within approved marketplace discovery locations.

Promotional placements may provide Sellers or other authorised commercial partners with additional product visibility, subject to the platform's approved commercial model.

### **9.12.2 Promotional Placement Locations**

The system may support promotional product placements in designated areas such as:

* Marketplace home.  
* Featured product sections.  
* Category pages.  
* Search results, where specifically authorised.  
* Other approved discovery locations.

### **9.12.3 Promotional Identification**

Promotional products shall be clearly identified using appropriate labels such as:

* Sponsored.  
* Promoted.  
* Featured, where the commercial or editorial meaning is clear.

The label shall not mislead users about the nature of the placement.

### **9.12.4 Separation from Organic Discovery**

The system shall distinguish promotional placements from ordinary organic product discovery and ranking.

Promotional status shall not automatically imply higher product quality, authenticity or platform endorsement.

### **9.12.5 Promotional Eligibility**

A product shall satisfy applicable publication, Seller, moderation and availability requirements before it can receive a promotional placement.

A promotional arrangement shall not override a suspension, withdrawal, expiry or other restriction that makes the product ineligible for public discovery or purchase.

### **9.12.6 Promotional Placement Management**

The system should support authorised management of promotional placements, including:

* Selecting eligible products.  
* Selecting permitted placement locations.  
* Setting campaign start and end dates.  
* Controlling placement status.  
* Recording applicable commercial arrangements.  
* Monitoring placement delivery and performance.

### **9.12.7 Promotional Reporting**

Where promotional placements are enabled, the system should support relevant reporting, including:

* Impressions.  
* Product-detail visits.  
* Clicks.  
* Referral actions, where relevant.  
* Purchases attributed through applicable tracking rules.

Metrics shall distinguish views and clicks from confirmed purchases.

### **9.12.8 Promotional Commercial Rules**

The commercial model for paid marketplace product placements, including pricing, eligibility, campaign limits and performance guarantees, is not established by this module.

These rules shall require separate approval before commercial implementation.

### **9.12.9 Relationship with Product Referrals**

Promotional placement shall not independently create a referral relationship or make a purchase referral-generated.

Any referral attribution shall continue to follow the approved event-based attribution rules in Module 13\.

### **9.12.10 Relationship with Existing Monetisation Rules**

Promotional marketplace placements shall not silently change the approved Seller transaction allocation, NairaScout commission or Scout commission distribution model.

Any additional monetisation mechanism shall be documented and approved separately.

---

## **9.13 Marketplace Personalisation**

### **9.13.1 Purpose**

The system shall support appropriate marketplace personalisation to improve product discovery and relevance.

### **9.13.2 Personalisation Inputs**

Where enabled, personalisation may use permitted information such as:

* User-selected product interests.  
* Selected categories.  
* Search activity.  
* Product browsing activity.  
* Relevant product interactions.  
* Previous purchases, where appropriate.  
* Other approved discovery signals.

### **9.13.3 Personalised Marketplace Sections**

The marketplace may display personalised sections such as:

* Recommended for you.  
* Products related to your interests.  
* Recently viewed products.  
* Similar products.  
* Relevant category suggestions.

### **9.13.4 Personalisation and User Control**

Where practical, users should be able to manage relevant personalisation preferences.

The system shall not require users to disclose unnecessary personal information merely to access ordinary marketplace discovery.

### **9.13.5 Privacy Restrictions**

Personalisation shall comply with the platform's privacy and access-control requirements.

In particular, the system shall not use private Scouts List relationships or expose individual downstream referral network information to other users.

### **9.13.6 Personalisation Boundaries**

Personalisation shall not:

* Override product eligibility rules.  
* Make unavailable products purchasable.  
* Bypass moderation restrictions.  
* Misrepresent promotional placements as organic recommendations.  
* Change referral attribution.  
* Reveal another user's private purchasing or referral activity.

### **9.13.7 Non-Personalised Discovery**

The platform shall continue to provide ordinary category browsing and search functionality without requiring personalised recommendations.

### **9.13.8 Personalisation Governance**

The recommendation and personalisation methodology shall be documented and subject to review.

Any use of new categories of personal data or materially different personalisation practices shall undergo appropriate privacy and product review.

---

## **9.14 Marketplace Search Performance**

### **9.14.1 Purpose**

The system shall provide responsive, reliable and scalable search and discovery functionality.

### **9.14.2 Search Technology**

The initial search implementation shall use the approved Supabase/PostgreSQL infrastructure.

The architecture shall permit future optimisation or replacement of the underlying search mechanism without requiring a fundamental redesign of product listing management.

### **9.14.3 Search Response Time**

The initial performance target shall be:

* Typical search responses: within 1 second under normal operating conditions.  
* 95th-percentile search response time: within 2 seconds under the defined normal operating load.

These targets shall be validated through performance testing and may be refined using measured production behaviour.

### **9.14.4 Search Result Pagination**

Search and category results shall support pagination or an equivalent progressive-loading mechanism.

The system shall avoid loading unnecessarily large product result sets in a single request.

### **9.14.5 Indexing**

The system shall maintain appropriate search indexes for commonly searched product fields.

Relevant listing changes shall be reflected in search results within an acceptable operational period.

### **9.14.6 Search Availability**

Search functionality shall degrade gracefully where non-essential recommendation or personalisation services are unavailable.

A temporary recommendation failure shall not unnecessarily prevent ordinary product search or category browsing.

### **9.14.7 Search Security**

Search queries shall respect listing visibility, Seller permissions and applicable access-control rules.

The search interface shall not expose private or restricted records.

### **9.14.8 Search Monitoring**

The system should monitor relevant search performance indicators, including:

* Search response time.  
* Search request volume.  
* Search error rate.  
* Empty-result frequency.  
* Search result relevance indicators, where measurable.  
* Search service availability.

### **9.14.9 Search Analytics**

The platform may analyse aggregate search behaviour to identify:

* Frequently searched terms.  
* Searches producing no results.  
* Popular categories.  
* Search-to-product-detail engagement.  
* Search-to-purchase conversion.

Such analysis shall comply with applicable privacy and data-retention requirements.

### **9.14.10 Search Optimisation**

The search implementation shall support future improvements such as:

* Better relevance ranking.  
* Typographical tolerance.  
* Search suggestions.  
* Synonym handling.  
* Improved category-specific search.  
* More advanced discovery algorithms.

Such improvements shall be introduced without compromising product eligibility, privacy or attribution integrity.

---

# **9.15 Module Dependencies and Integration Requirements**

Module 9 shall integrate with the following modules:

| Module | Dependency |
| ----- | ----- |
| Module 3 — User Types, Roles and Permissions | Determines which marketplace actions require authentication and appropriate permissions. |
| Module 5 — Scout Profiles and Scout Account Management | Supplies permitted Scout-facing profile and personalisation context. |
| Module 7 — Seller Dashboard and Business Management | Provides relevant Seller business information and listing-management context. |
| Module 8 — Product Listing Management | Supplies authoritative product information, categories, media, prices, availability and publication status. |
| Module 10 — Product Purchasing and Buyer Experience | Receives BUY actions and supports the Buyer purchasing journey. |
| Module 11 — Scouts List and Invitations | Maintains the distinction between product referrals and Scout invitations. |
| Module 12 — Product Referral Management | Receives SHARE actions and preserves product referral context. |
| Module 13 — Referral Attribution Engine | Preserves referral-event attribution and prevents ordinary discovery from creating referral attribution. |
| Module 14 — Checkout and Payment Processing | Revalidates product price, stock and purchase eligibility during checkout. |
| Module 20 — Notifications and Communication | Supports relevant marketplace and promotional communications where authorised. |
| Module 21 — Trust, Safety, Fraud Prevention and Moderation | Supplies product and Seller restrictions affecting discovery eligibility. |
| Module 23 — Analytics, Dashboards and Reporting | Receives permitted aggregate marketplace search and discovery analytics. |
| Module 24 — Platform Administration and Operational Management | Manages marketplace categories, discovery configuration and promotional placement controls. |
| Module 26 — Security, Privacy and Access Control | Enforces access restrictions and personalisation privacy requirements. |
| Module 27 — Non-Functional Requirements | Defines broader performance, reliability and usability standards. |

# **9.16 Outstanding Implementation and Configuration Decisions**

The following matters require technical design, UX design, operational configuration or separate commercial approval:

1. Exact marketplace home layout and ordering of discovery sections.  
2. Whether public marketplace browsing is enabled for visitors without accounts.  
3. Default organic relevance-ranking signals and weighting.  
4. Exact search fields, matching behaviour and ranking implementation.  
5. Search autocomplete and suggestion behaviour.  
6. Final filter set for each product category.  
7. Additional sorting options beyond the initial approved options.  
8. Recommendation algorithm and permitted ranking signals.  
9. Whether personalised recommendations are included in the first MVP release or introduced later.  
10. User controls for recommendation and personalisation preferences.  
11. Exact product card and product detail page layouts.  
12. Public Seller information fields and Seller profile navigation.  
13. Promotional placement commercial model, pricing, campaign limits and eligibility.  
14. Whether promotional placements are part of the initial MVP.  
15. Promotional reporting and campaign measurement requirements.  
16. Search index update frequency and acceptable indexing delay.  
17. Search pagination or progressive-loading implementation.  
18. Performance-test dataset, concurrency assumptions and final production capacity targets.

These matters shall be resolved without changing the approved product referral, attribution, Seller entitlement, product availability or financial rules.

# **Resolutions for 9.16 – Outstanding Implementation and Configuration Decisions**

## **9.16.1 Marketplace Home Layout**

**Resolution: Use a structured, discovery-first marketplace home.**

In the following order:

1. Marketplace search bar.  
2. Product category navigation.  
3. Recommended products, where sufficient personalisation data exists.  
4. Newly added products.  
5. Popular products.  
6. Products from selected categories or curated collections.  
7. Promotional placements, only when introduced and clearly labelled.

The home page should not become a cluttered advertising page. Product discovery should remain its primary purpose.

**MVP:** Search, categories, newly added products and a basic popular-products section.

**Post-MVP:** Personalised recommendations, curated collections and promotional placements.

## **9.16.2 Public Marketplace Browsing**

**Resolution: Allow visitors to browse without registering or logging in.**

I consider this important for growth.

A person receiving a product recommendation should be able to open the product page and understand the offer without first creating an account.

Access rules:

| Action | Login required? |
| ----- | ----- |
| View marketplace home | No |
| Browse categories | No |
| Search products | No |
| View product cards | No |
| View product detail pages | No |
| Create a Scout Account | Yes |
| Purchase a product | Yes |
| Refer a product | Yes |
| Manage Scouts List | Yes |
| Access personal dashboard | Yes |

This reduces friction for first-time visitors while protecting account-dependent functionality.

## **9.16.3 Default Organic Relevance Ranking**

**Resolution: Use a relevance-based ranking system with transparent, controlled signals.**

For the MVP, consider:

1. Search-term relevance.  
2. Product availability.  
3. Listing publication status.  
4. Product recency.  
5. Product completeness.  
6. Genuine marketplace engagement, where reliable data exists.

The ranking system should prioritise relevance rather than simply showing the newest or most expensive products.

Importantly:

* Paid placement must not silently influence organic ranking.  
* Seller subscription tier must not automatically determine organic ranking.  
* Products must not receive artificial ranking advantages from fabricated engagement.  
* Out-of-stock products should not outrank available products when the user is searching for products to purchase.

**MVP:** Rule-based ranking.

**Post-MVP:** More sophisticated ranking based on measured user behaviour.

## **9.16.4 Search Fields and Matching Behaviour**

**Resolution: Search all useful public product attributes, with priority given to product names and brands.**

We'll go with:

| Search field | Recommendation |
| ----- | ----- |
| Product name | Yes |
| Product description | Yes |
| Brand/manufacturer | Yes |
| Main category | Yes |
| Subcategory | Yes |
| Product specifications | Yes, where structured |
| Model number | Yes, where available |
| Seller business name | Optional, particularly if Seller profiles become searchable |

Search should support:

* Case-insensitive matching.  
* Partial matching.  
* Multiple words.  
* Common spelling variations where technically practical.  
* Relevance ranking.  
* Search suggestions.

For the initial release, do not overcomplicate search with AI-based semantic search.

## **9.16.5 Search Autocomplete and Suggestions**

**Resolution: Include basic autocomplete in the MVP.**

As users type, the system should be able to suggest:

* Matching product names.  
* Relevant categories.  
* Matching brands, where available.

Suggestions should be concise and should not overwhelm the user.

Limit the initial suggestion list to approximately five to eight results.

Search suggestions should be generated from public marketplace information, not private user activity.

## **9.16.6 Final Search Filter Set**

**Resolution: Launch with a small but useful set of filters.**

MVP filters:

1. Category.  
2. Subcategory.  
3. Minimum price.  
4. Maximum price.  
5. Brand.  
6. Product condition.  
7. Availability.

Category-specific filters should be supported architecturally, but not every category needs extensive filters at launch.

For example:

* Clothing: size, colour and material.  
* Electronics: brand, model and key technical specifications.  
* Furniture: material, dimensions and colour.

This avoids presenting irrelevant filters to users.

## **9.16.7 Additional Sorting Options**

**Resolution: Keep the four existing options and add one optional popularity-based option when reliable data exists.**

The approved options are:

* Relevance.  
* Newest first.  
* Price: lowest to highest.  
* Price: highest to lowest.

Add:

* Most popular.

However, popularity should be based on meaningful, validated marketplace activity rather than raw impressions or artificial clicks.

**MVP:** The four approved options.

**Post-MVP:** Most popular.

## **9.16.8 Resolution Algorithm**

**Resolution: Begin with a rules-based recommendation engine.**

I would not introduce machine learning into the initial release.

The first recommendation engine can use:

* Product category.  
* Product specifications.  
* Similarity between products.  
* Product availability.  
* Product recency.  
* Aggregate engagement.  
* User-selected interests, where available.

Sections:

| Section | Purpose |
| ----- | ----- |
| Similar Products | Products similar to the one currently viewed |
| Related Products | Products in related categories |
| Newly Added | Recently published products |
| Popular Products | Products with meaningful aggregate engagement |
| Recommended for You | Products selected using permitted user activity and interests |

The system should not recommend unavailable products as though they are purchasable.

**MVP:** Similar products, related products and newly added products.

**Post-MVP:** More sophisticated personalised recommendations.

## **9.16.9 User Personalisation Controls**

**Resolution: Give users basic control without making personalisation complicated.**

Allow users to:

* Select preferred product categories.  
* Update their interests.  
* Dismiss unwanted recommendations.  
* Clear or reset relevant personalisation preferences.

Do not require users to complete a lengthy interest questionnaire before using the marketplace.

A user should be able to enjoy NairaScout without personalisation.

## **9.16.10 Product Card and Product Detail Page Layouts**

**Resolution: Standardise the information architecture, but optimise the actual layouts separately for mobile and desktop.**

### **Product Card**

We’ll go with the following information:

1. Primary product image.  
2. Product name.  
3. Selling price.  
4. Seller/business name.  
5. Availability indicator.  
6. Promotional label, where applicable.  
7. BUY button.  
8. SHARE button.

The BUY and SHARE buttons should be visually distinct.

### **Product Detail Page**

We'll go with this information hierarchy:

1. Product images and videos.  
2. Product name.  
3. Selling price.  
4. Availability.  
5. BUY and SHARE actions.  
6. Product description.  
7. Product specifications.  
8. Seller information.  
9. Delivery information.  
10. Return and warranty policies.  
11. Similar or related products.

On mobile, the purchase and referral actions should remain conveniently accessible without obstructing the product information.

## **9.16.11 Public Seller Information**

**Resolution: Display a limited but useful Seller profile.**

Show:

* Seller/business display name.  
* Business logo or profile image.  
* Verification indicator.  
* Business description, where supplied.  
* General business location, where supplied and appropriate.  
* Other approved public business information.  
* Other active product listings.

I would not display:

* Private telephone numbers.  
* Personal email addresses.  
* Residential addresses.  
* Verification documents.  
* Private account information.

The verification indicator must communicate only that the Seller has completed the applicable platform verification process. It must not imply a guarantee of product quality or transaction success.

## **9.16.12 Promotional Product Placements**

**Resolution: Defer commercial promotional placements beyond the initial MVP.**

This is an important distinction.

The approved NairaScout commercial model already includes:

* Seller subscriptions.  
* A 10% NairaScout transaction commission.  
* Distribution of an approved portion of NairaScout's commission pool to eligible Scouts.

Paid product placement would introduce another monetisation mechanism.

So not add that commercial commitment until the marketplace has enough traffic and the existing commercial model has been validated.

However, the system should be designed to accommodate promotional placements later.

When introduced, I recommend:

* Clearly labelled Sponsored or Promoted products.  
* Defined placement locations.  
* Campaign start and end dates.  
* Eligibility checks.  
* Campaign reporting.  
* Separate promotional and organic ranking logic.

Promotional placement must never override product suspension, expiry, stock restrictions or moderation decisions.

**MVP:** No paid promotional placements.

**Post-MVP:** Introduce after a separate commercial decision and approval.

## **9.16.13 Promotional Reporting**

**Resolution: Establish event tracking from the beginning, even if paid placements are deferred.**

The platform should be able to measure:

| Metric | Meaning |
| ----- | ----- |
| Impressions | Number of times a product was displayed |
| Product-detail visits | Number of visits to the product page |
| BUY clicks | Number of purchase-action selections |
| SHARE clicks | Number of referral-action selections |
| Checkout initiations | Number of checkout processes initiated |
| Confirmed purchases | Number of successfully completed purchases |

These events should be distinguishable.

An impression is not a click. A click is not a purchase.

For future commercial campaigns, this tracking will make it possible to assess campaign performance without rebuilding marketplace analytics.

## **9.16.14 MVP Personalisation**

**Resolution: Include basic personalisation in the MVP, but not an advanced recommendation engine.**

I would include:

* Recently viewed products.  
* Similar products.  
* Related products.  
* User-selected preferred categories, where available.

I would defer behavioural prediction, advanced recommendation algorithms and AI-generated recommendations.

This gives users a more relevant experience without adding significant development complexity.

## **9.16.15 Seller Profile Navigation**

**Resolution: Allow users to open a public Seller profile from a product detail page.**

The public Seller profile should contain:

* Business name and description.  
* Verification indicator.  
* General business information approved for public display.  
* Eligible active product listings.

It should not expose private Seller account information.

This creates a useful discovery path: a Buyer who likes one product can discover other products offered by the same Seller.

## **9.16.16 Search Index Update Frequency**

**Resolution: Target search index updates within 60 seconds for ordinary listing changes, with immediate authoritative eligibility checks for critical restrictions.**

Examples:

| Change | Recommended behaviour |
| ----- | ----- |
| New listing published | Searchable within 60 seconds |
| Product description edited | Updated within 60 seconds |
| Product price changed | Updated within 60 seconds |
| Product category changed | Updated within 60 seconds |
| Listing expired | Immediately excluded from eligible discovery |
| Listing suspended | Immediately excluded from eligible discovery |
| Listing withdrawn | Immediately excluded from eligible discovery |
| Product becomes out of stock | Availability updated promptly; purchase revalidated against authoritative inventory |

The important distinction is that search indexing may be asynchronous, but a stale search result must never allow an ineligible product to be purchased.

## **9.16.17 Search Pagination**

**Resolution: Use cursor-based pagination or an equivalent efficient progressive-loading approach.**

We'll go with:

* Initial page: 20 products.  
* Subsequent pages: 20 products each.  
* Load more as the user scrolls or requests additional results.

The system should preserve:

* Search query.  
* Applied filters.  
* Sorting selection.  
* Current pagination position.

Cursor-based pagination is preferable for large or frequently changing product collections because it reduces some inconsistencies associated with offset-based pagination.

## **9.16.18 Search Performance Targets**

**Resolution: Retain the performance targets already proposed in Module 9\.**

| Metric | Target |
| ----- | ----- |
| Typical search response | Within 1 second |
| 95th-percentile search response | Within 2 seconds |
| Initial result page | 20 products |
| Search index update | Within 60 seconds for ordinary changes |
| Critical listing restriction | Immediate authoritative eligibility enforcement |

These targets should be tested under defined normal operating conditions and realistic concurrent-user loads.

For the initial implementation, I recommend PostgreSQL full-text search and appropriate indexes, with PostgreSQL trigram matching where useful for partial and approximate text matching.

There is no need to introduce a separate search infrastructure provider at MVP stage.

---

# **Consolidated Resolutions: MVP vs Post-MVP**

Here is how I would divide the decisions.

| Feature | MVP | Post-MVP |
| ----- | ----- | ----- |
| Public marketplace browsing | Yes | — |
| Marketplace home | Yes | Advanced curated sections |
| Category browsing | Yes | Enhanced category discovery |
| Product search | Yes | Semantic/AI search |
| Search autocomplete | Basic | Advanced |
| Search filters | Core filters | Extensive category-specific filters |
| Product sorting | Four approved options | Popularity-based sorting |
| Product recommendations | Basic rules-based | Advanced personalisation |
| Recently viewed products | Yes, where practical | Enhanced history and discovery |
| Product cards | Yes | — |
| Product detail pages | Yes | — |
| Public Seller profiles | Yes | Enhanced Seller discovery |
| Availability indicators | Yes | — |
| Paid promotional placements | No | Yes, subject to separate approval |
| Promotional analytics | Basic event tracking | Campaign analytics |
| Personalisation controls | Basic | Advanced |
| Search pagination | Yes | — |
| Search performance monitoring | Yes | Advanced optimisation |
| Separate search engine | No | Only if PostgreSQL becomes insufficient |

# **My Overall Resolution**

Adopt all 18 recommendations, with one particularly important strategic decision:

**Do not make NairaScout's marketplace dependent on paid visibility or sophisticated algorithms to be useful.**

The initial marketplace should work exceptionally well through ordinary product discovery, search, categories and referrals.

As the platform grows, it can progressively introduce more sophisticated recommendations, personalisation and promotional placements.

This keeps the MVP manageable while leaving room for future commercial growth.

## **Approved decisions**

1. Public browsing without mandatory registration.  
2. Rules-based organic product ranking.  
3. PostgreSQL-based search for the initial release.  
4. Basic autocomplete and core filters.  
5. Four initial sorting options.  
6. Basic rules-based recommendations.  
7. Public Seller profiles with privacy restrictions.  
8. Deferral of paid promotional placements beyond MVP.  
9. Basic marketplace event tracking from launch.  
10. Search performance targets of 1 second typical response and 2 seconds at the 95th percentile.  
11. Search index updates within 60 seconds for ordinary listing changes.  
12. Twenty products per result page using cursor-based pagination.

These decisions provide a practical foundation for implementing Module 9 without prematurely building a complex marketplace discovery engine.

---

# **9.17 Module Acceptance Criteria**

Module 9 shall be considered implemented and ready for sign-off when the following conditions are satisfied:

1. The marketplace home displays eligible published product listings.  
2. Marketplace navigation supports relevant product categories and discovery sections.  
3. Draft, expired, suspended and withdrawn listings are excluded from ordinary public discovery.  
4. Out-of-stock listings may remain visible but are clearly identified as unavailable.  
5. Users can browse products by category and subcategory.  
6. Product search returns relevant eligible listings.  
7. Search supports the approved searchable product information.  
8. Users can apply, modify and clear supported search filters.  
9. Users can sort product results using the supported sorting options.  
10. Recommendations, where enabled, respect listing eligibility and privacy restrictions.  
11. Product cards display accurate product information and distinguish BUY from SHARE.  
12. Selecting BUY initiates the appropriate purchasing journey.  
13. Selecting SHARE opens the page titled Refer To.  
14. Product detail pages display relevant product descriptions, media, specifications, prices and policies.  
15. Seller information is displayed according to approved public visibility rules.  
16. Seller verification indicators do not imply guarantees beyond the actual verification status.  
17. Product availability is accurately communicated and revalidated before purchase.  
18. Promotional placements, where enabled, are clearly distinguished from organic discovery.  
19. Promotional placement does not independently create referral attribution.  
20. Marketplace personalisation does not expose private Scouts List, referral network or purchase information.  
21. Ordinary marketplace discovery and direct BUY actions do not create referral attribution merely because a user previously received or viewed a product referral.  
22. Search and discovery interfaces respect listing publication, moderation and access-control rules.  
23. Search results support pagination or equivalent progressive loading.  
24. Search meets the initial performance targets under defined normal operating conditions.  
25. Recommendation or personalisation failures do not unnecessarily disable ordinary search and category browsing.  
26. Marketplace discovery integrates correctly with product listing management, purchasing, referral management and attribution.  
27. Automated tests cover search eligibility, filtering, sorting, availability, promotional separation and referral-context preservation.  
28. Acceptance testing confirms that changes to product listing status are reflected appropriately across marketplace discovery interfaces.

