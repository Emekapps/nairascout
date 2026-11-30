### **OBJECTIVE: Replace Lucide Icons with Google Material Symbols Rounded Throughout NairaScout**

### Migrate the entire NairaScout platform from Lucide icons to Google's Material Symbols Rounded icon system.

### This is a platform-wide icon system replacement, not a partial implementation.

### **1\. Adopt the New Icon System**

### Use **Google Material Symbols Rounded** as the exclusive icon library throughout NairaScout.

### Official icon reference: https\://fonts.google.com/icons

### Use the following default configuration:

* ### Icon family: Material Symbols Rounded.

* ### Default style: Outlined.

* ### Fill: 0\.

* ### Weight: 400\.

* ### Grade: 0\.

* ### Optical size: 24\.

* ### Default icon dimensions: 24 × 24px.

* ### Default colour: Inherit from the parent element.

* ### Maintain appropriate visual alignment with surrounding text and interface elements.

### The icons should have a clean, lightweight, rounded outline appearance inspired by YouTube's interface.

### **2\. Replace Every Existing Lucide Icon**

### Conduct a comprehensive audit of the entire codebase and identify every instance of Lucide icons currently in use.

### Replace all existing Lucide icons with their closest semantically equivalent Material Symbols Rounded icons.

### This includes icons appearing in:

* ### Main navigation.

* ### Mobile navigation.

* ### Desktop navigation.

* ### Headers and toolbars.

* ### Product listings and product cards.

* ### Product detail pages.

* ### Search bars and search filters.

* ### Buttons and action menus.

* ### Share and referral interfaces.

* ### Scout profiles and Scouts Lists.

* ### Notifications.

* ### Dashboards and analytics.

* ### Forms and input fields.

* ### Dropdown menus.

* ### Dialogs and confirmation windows.

* ### Settings pages.

* ### Empty states.

* ### Loading states.

* ### Error messages.

* ### Administrative interfaces.

* ### All other existing and newly developed platform components.

### Do not leave any Lucide icons behind.

### **3\. Preserve Icon Semantics**

### Do not perform a simplistic one-to-one replacement based solely on icon names.

### Select Material Symbols that communicate the same action, object or meaning as the original Lucide icons.

### For example:

| Existing Lucide Icon | Material Symbols Equivalent |
| ----- | ----- |
| CreditCard | credit\_card |
| Forward | forward |
| CopyPlus | content\_copy or library\_add |
| Search | search |
| Home | home |
| User | person |
| Settings | settings |
| Bell | notifications |
| ShoppingCart | shopping\_cart |
| MapPin | location\_on |
| Filter | filter\_list |
| Share2 | share |
| ChevronDown | keyboard\_arrow\_down |
| ArrowUpRight | north\_east |
| Heart | favorite |
| Bookmark | bookmark |
| Menu | menu |
| X | close |

### Use the most appropriate Material Symbols equivalent where an exact match is unavailable.

### **4\. Establish a Centralised Icon System**

### Create a reusable icon implementation that standardises icon rendering across the application.

### Requirements:

* ### Centralise icon configuration.

* ### Use consistent icon sizing.

* ### Use consistent weight, grade and fill settings.

* ### Support different icon sizes when required.

* ### Allow contextual colour inheritance.

* ### Maintain accessibility through appropriate accessible labels.

* ### Avoid unnecessary duplication of icon configuration.

* ### Make it easy to introduce new Material Symbols without inconsistent styling.

### Where practical, create a reusable icon component or wrapper.

### **5\. Icon Sizing Standards**

### Adopt the following default sizing guidelines:

| Usage | Icon Size |
| ----- | ----- |
| Small inline indicators | 16px |
| Compact actions | 20px |
| Standard interface icons | 24px |
| Prominent actions | 28px |
| Large feature icons | 32px |
| Empty-state illustrations/icons | 40–48px |

### For mobile usability, maintain clickable or touchable areas of at least 40 × 40px, preferably 48 × 48px where appropriate.

### Do not confuse the icon's visual dimensions with its clickable container dimensions.

### **6\. Preserve Existing Functionality and Layout**

### This migration must not:

* ### Change existing button functionality.

* ### Change navigation routes.

* ### Alter application logic.

* ### Modify database structures.

* ### Change existing permissions.

* ### Introduce unnecessary layout changes.

* ### Remove existing interface elements.

* ### Change typography or the established colour palette.

### Only replace and standardise the icon system, making minor alignment adjustments where necessary.

### **7\. Remove Lucide Dependencies**

### After successfully migrating all icons:

* ### Remove unused Lucide imports.

* ### Remove Lucide-specific dependencies if no longer required elsewhere.

* ### Remove obsolete icon components and configurations.

* ### Check for dynamically rendered or indirectly imported Lucide icons.

* ### Ensure no Lucide icons remain in the application.

### Do not remove a dependency until confirming that no remaining functionality depends on it.

### **8\. Quality Assurance**

### After implementation:

1. ### Audit every application route and major interface.

2. ### Verify that all existing Lucide icons have been replaced.

3. ### Confirm that the selected Material Symbols accurately represent their original meanings.

4. ### Check icon sizing, alignment and visual consistency.

5. ### Test desktop and mobile layouts.

6. ### Verify that icons render correctly in light and dark modes.

7. ### Check that no missing glyphs, broken icons or font-loading issues exist.

8. ### Run the project's existing linting, type-checking and build processes.

### **FINAL REQUIREMENT**

### NairaScout must use Google Material Symbols Rounded consistently throughout the entire platform.

### The migration must cover existing components, shared components, reusable components, navigation elements and all other application interfaces.

### Do not stop after updating the most visible pages. Complete the platform-wide migration and provide a summary of the changes, including any icons for which an exact Material Symbols equivalent was unavailable.

### **One additional recommendation**

Use the **Material Symbols variable font**, rather than individually importing hundreds of icon files. This makes it easier to maintain consistent settings for:

* `FILL`  
* `wght`  
* `GRAD`  
* `opsz`

For your preferred appearance, the default should be:

`FILL = 0 | wght = 400 | GRAD = 0 | opsz = 24`

This gives NairaScout a consistent rounded-outline icon language while allowing individual icons to be adjusted when necessary.

