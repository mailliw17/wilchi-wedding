# Traveloka-Inspired Design System

> **Purpose:** A practical visual and UI/UX reference for building a
> Traveloka-inspired website.
>
> **Reference:** Traveloka Indonesia ---
> https://www.traveloka.com/en-id\
> **Prepared:** December 2026
>
> **Accuracy note:** This document is an independent design reference,
> not an official Traveloka design-system specification. Some colors and
> typography details are observed or independently measured; other
> values (including some spacing, radius, shadows, and responsive
> breakpoints) are practical implementation recommendations. Verify
> against the live site and licensed assets before treating any value as
> exact.

------------------------------------------------------------------------

## 1. Design direction

Traveloka's visual language can be summarized as:

-   Sky-blue brand identity supported by white and light-neutral
    surfaces.
-   Clean, modern sans-serif typography.
-   Modular, card-based content layouts.
-   Generous and consistent spacing.
-   Rounded buttons, inputs, and cards.
-   Functional icons with restrained visual complexity.
-   Subtle borders and shadows rather than heavy elevation.
-   Clear visual hierarchy that makes travel discovery and booking
    actions easy to scan.

**Core principle:** Do not use the brand blue everywhere. Reserve it for
brand identity, active states, links, and important actions. Let white
and neutral gray provide most of the interface surface.

## 2. Color palette

The following values are reference tokens. They should be checked
against the current live site before production use.

### 2.1 Primary and brand colors

  --------------------------------------------------------------------------
  Token                      Hex                     Intended role
  -------------------------- ----------------------- -----------------------
  `--color-primary`          `#0194F3`               Brand blue, links,
                                                     active states

  `--color-primary-action`   `#0A9AF2`               Primary calls to action

  `--color-primary-light`    `#D1F0FF`               Soft blue surfaces,
                                                     secondary actions

  `--color-navy`             `#05285D`               Dark sections, footer,
                                                     strong contrast

  `--color-navy-mid`         `#235D9F`               Secondary dark-blue
                                                     accents
  --------------------------------------------------------------------------

### 2.2 Functional colors

  -----------------------------------------------------------------------
  Token                   Hex                     Intended role
  ----------------------- ----------------------- -----------------------
  `--color-coral`         `#F4555A`               Promotional highlights

  `--color-orange`        `#F96D01`               Price emphasis and
                                                  selected highlights

  `--color-success`       `#05A569`               Positive status and
                                                  success feedback
  -----------------------------------------------------------------------

### 2.3 Neutral colors

  --------------------------------------------------------------------------
  Token                      Hex                     Intended role
  -------------------------- ----------------------- -----------------------
  `--color-white`            `#FFFFFF`               Cards and primary
                                                     surfaces

  `--color-background`       `#F7F9FA`               Main page background

  `--color-text-primary`     `#03121A`               Main headings and body
                                                     text

  `--color-text-secondary`   `#434343`               Supporting body text

  `--color-text-muted`       `#687176`               Secondary information

  `--color-text-faint`       `#8F8F8F`               Captions and
                                                     placeholders

  `--color-border`           `#CDD0D1`               Input borders and
                                                     separators

  `--color-surface-muted`    `#F0F1F2`               Subtle surfaces and
                                                     disabled states
  --------------------------------------------------------------------------

### 2.4 Color usage rules

1.  Use primary blue for the most important interactive elements, links,
    and selected states.
2.  Use navy for dark, high-contrast areas rather than as the default
    page background.
3.  Use white and light gray for most content surfaces.
4.  Use green for positive status, not general decoration.
5.  Use orange and coral sparingly for price or promotional emphasis.
6.  Maintain sufficient text/background contrast, especially for small
    text.

## 3. Typography

### 3.1 Typeface

Traveloka is associated with the proprietary **Godwit** typeface. Use it
only when you have an authorized font file and the right to use it.

Suggested font stack:

``` css
font-family:
  "Godwit",
  "Noto Sans",
  -apple-system,
  BlinkMacSystemFont,
  "Segoe UI",
  Roboto,
  Arial,
  sans-serif;
```

If Godwit is unavailable, **Plus Jakarta Sans** is a practical
substitute for a modern, friendly interface. Noto Sans is another
suitable fallback.

Do not assume a locally available font file is licensed for
redistribution.

### 3.2 Type scale

These are recommended reference sizes, not guaranteed values for every
live Traveloka component.

  Role                Font size     Weight   Line height
  ----------------- ----------- ---------- -------------
  Display / hero       32--48px        700     1.2--1.25
  Large heading            26px        600          32px
  Section heading          24px        700      28--32px
  Subheading               20px        600          28px
  Body                     16px        400          24px
  Card title               16px        600      20--24px
  Button                   16px        600          20px
  Supporting text          14px   400--500          20px
  Caption                  12px        400          16px
  Small label              10px        500          12px

### 3.3 Typography rules

-   Use bold or semibold weights for headings and important values.
-   Use regular weight for paragraphs and descriptions.
-   Use muted neutral colors for secondary information.
-   Use blue for interactive text links.
-   Avoid using large display typography for ordinary content.
-   Keep line lengths comfortable, particularly on desktop.

## 4. Spacing system

Use a **4px base spacing scale** for consistent layout rhythm.

  Token            Value Typical use
  -------------- ------- ---------------------------
  `--space-1`        4px Icon/text gap
  `--space-2`        8px Compact component spacing
  `--space-3`       12px Input and compact padding
  `--space-4`       16px Standard content gap
  `--space-5`       20px Card internal spacing
  `--space-6`       24px Related content groups
  `--space-8`       32px Larger separation
  `--space-10`      40px Major section spacing
  `--space-12`      48px Large layout spacing
  `--space-16`      64px Section separation

Recommended defaults: - 16px for standard content gaps. - 24px between
related blocks. - 40--48px between major sections. - Use consistent
horizontal page gutters and reduce them on mobile.

## 5. Border radius and shapes

The visual direction uses rounded shapes, but should avoid making every
element excessively pill-shaped.

  Token               Value Typical use
  ----------------- ------- --------------------------
  `--radius-xs`         2px Small decorative details
  `--radius-sm`         5px Compact elements
  `--radius-md`         8px Inputs and small cards
  `--radius-card`      12px Standard cards
  `--radius-lg`        16px Larger containers
  `--radius-xl`        20px Large visual surfaces
  `--radius-2xl`       24px Special containers
  `--radius-pill`     999px Pill buttons and badges

Usage: - Buttons: pill shape. - Inputs: moderately rounded. - Cards:
rounded but restrained. - Large feature surfaces: larger corner radii
where appropriate.

## 6. Buttons and interactive controls

### 6.1 Button hierarchy

**Primary** - Blue background (`#0A9AF2` or primary blue). - White
semibold text. - Pill-shaped corners. - Used for the most important
action in a section.

**Secondary** - Pale-blue background (`#D1F0FF`). - Dark-blue text. -
Used for lower-priority actions.

**Text action** - Blue text without a filled background. - Used for
links and tertiary actions.

**Disabled** - Muted gray background and text. - Must look inactive and
should not appear clickable.

### 6.2 Button sizing

A practical starting point is a 44--48px minimum height for standard
buttons. Use adequate horizontal padding and preserve a comfortable
touch target on mobile.

### 6.3 Interaction states

Define consistent states for: - Default - Hover - Focus-visible - Active
/ pressed - Disabled - Loading

Do not rely on color alone to communicate state. Use focus indicators
and clear disabled behavior.

## 7. Icons and illustrations

### 7.1 Icon direction

Use icons that are: - Simple and recognizable. - Consistent in stroke
weight and visual style. - Compact and aligned with text. - Neutral gray
by default, with blue for active or emphasized states. - Filled or
otherwise emphasized only when a selected state needs stronger
distinction.

Common icon categories: - Navigation: home, menu, profile. - Travel:
plane, hotel, train, bus. - Location: map pin, globe. - Booking:
calendar, ticket. - User: person, passengers. - Actions: search, filter,
sort. - Status: check, warning, information.

### 7.2 Suggested icon libraries

These are implementation recommendations, not claims about Traveloka's
internal icon implementation:

1.  **Lucide** --- recommended for clean, consistent line icons.
2.  **Material Symbols** --- useful for familiar travel and booking
    metaphors.
3.  **Font Awesome** --- useful when a broad icon catalog is needed.

Choose one icon family and use it consistently. Avoid mixing unrelated
outline and filled styles without a clear state-based reason.

## 8. Borders, shadows, and elevation

The overall style should remain relatively flat. Use borders and subtle
shadows to establish hierarchy without making every card appear to
float.

Suggested CSS values:

``` css
:root {
  --border-default: #CDD0D1;

  --shadow-card:
    0 2px 8px rgba(3, 18, 26, 0.08);

  --shadow-dropdown:
    0 4px 16px rgba(3, 18, 26, 0.12);

  --shadow-modal:
    0 8px 32px rgba(3, 18, 26, 0.16);
}
```

These shadow values are suggested implementation tokens, not verified
production CSS.

Recommended treatment:

  Element      Treatment
  ------------ ---------------------------------------
  Input        1px light-gray border
  Card         Subtle border or soft shadow
  Dropdown     Soft shadow
  Navigation   Minimal shadow or border
  Modal        More noticeable shadow
  Main page    Mostly flat white/light-gray surfaces

## 9. Page structure and layout patterns

A Traveloka-inspired homepage can be organized into the following
sections.

### 9.1 Header and navigation

Possible structure: 1. Brand logo. 2. Deals and app-related links. 3.
Business and support navigation. 4. Booking history. 5. Login and
registration actions. 6. Main service navigation.

Travel service categories may include hotels, flights, trains, bus and
travel, airport transfers, car rental, attractions, cruises, and travel
planning.

Keep the navigation hierarchy clear. On smaller screens, collapse
secondary navigation rather than squeezing every link into one row.

### 9.2 Hero and primary search

The hero is the primary conversion area. It may contain: - Main
headline. - Travel-service selector. - Destination input. - Date
selection. - Guest and room selection. - Primary search action.

The key UX principle is to make the main user action immediately
understandable and accessible.

### 9.3 Product discovery sections

Use repeatable content sections for: - Flight deals. - Hotel deals. -
Things to do. - Travel inspiration. - Popular destinations.

A typical section contains: - Section heading. - Optional category
filters or tabs. - Repeated product cards. - A view-more action when
relevant.

### 9.4 Product cards

A travel product card may include: - Destination or product image. -
Product name. - Location. - Rating and review count. - Original price,
where applicable. - Discounted price. - Promotional label.

Keep card layouts consistent. Make price hierarchy clear and avoid
crowding the image with too many labels.

### 9.5 Footer

Use a darker navy treatment if a strong visual close is desired.
Organize footer content into readable groups such as: - Company
information. - Help and support. - Popular destinations. -
Travel-related resources. - Legal and policy links.

## 10. Responsive design

Suggested implementation breakpoints:

  Range              Suggested layout
  ------------------ ---------------------------------
  0--767px           Mobile, primarily single-column
  768--1023px        Tablet, often two-column
  1024px and above   Desktop, multi-column

These are recommended project breakpoints, not verified Traveloka CSS
breakpoints.

### Desktop

-   Horizontal navigation.
-   Wider content containers.
-   Multi-column product cards.
-   More information visible simultaneously.

### Tablet

-   Condense navigation.
-   Reduce grid columns where necessary.
-   Preserve comfortable card widths and spacing.

### Mobile

-   Compact or collapsed navigation.
-   Stack search fields vertically.
-   Use single-column content where appropriate.
-   Allow horizontal scrolling for suitable card collections.
-   Keep buttons and inputs touch-friendly.
-   Avoid horizontal page overflow.

Use a mobile-first implementation and test real content at narrow
widths.

## 11. Consolidated CSS starter tokens

The following starter stylesheet gathers the reference tokens in one
place. Adjust values as the implementation is compared with the live
reference.

``` css
:root {
  /* Brand and functional colors */
  --color-primary: #0194F3;
  --color-primary-action: #0A9AF2;
  --color-primary-light: #D1F0FF;
  --color-navy: #05285D;
  --color-navy-mid: #235D9F;
  --color-coral: #F4555A;
  --color-orange: #F96D01;
  --color-success: #05A569;

  /* Neutral colors */
  --color-white: #FFFFFF;
  --color-background: #F7F9FA;
  --color-text-primary: #03121A;
  --color-text-secondary: #434343;
  --color-text-muted: #687176;
  --color-text-faint: #8F8F8F;
  --color-border: #CDD0D1;
  --color-surface-muted: #F0F1F2;

  /* Typography */
  --font-family:
    "Godwit",
    "Noto Sans",
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    Roboto,
    Arial,
    sans-serif;

  --text-xs: 10px;
  --text-sm: 12px;
  --text-caption: 14px;
  --text-body: 16px;
  --text-subheading: 20px;
  --text-heading: 24px;
  --text-large: 32px;
  --text-display: 48px;

  /* Spacing: 4px base */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;

  /* Radius */
  --radius-xs: 2px;
  --radius-sm: 5px;
  --radius-md: 8px;
  --radius-card: 12px;
  --radius-lg: 16px;
  --radius-xl: 20px;
  --radius-2xl: 24px;
  --radius-pill: 999px;

  /* Elevation */
  --shadow-card: 0 2px 8px rgba(3, 18, 26, 0.08);
  --shadow-dropdown: 0 4px 16px rgba(3, 18, 26, 0.12);
  --shadow-modal: 0 8px 32px rgba(3, 18, 26, 0.16);

  /* Layout */
  --content-max-width: 1200px;
  --page-gutter: 24px;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: var(--font-family);
  color: var(--color-text-primary);
  background: var(--color-background);
}

.container {
  width: min(
    calc(100% - 2 * var(--page-gutter)),
    var(--content-max-width)
  );
  margin-inline: auto;
}

.button-primary {
  min-height: 48px;
  padding: 0 24px;
  border: 0;
  border-radius: var(--radius-pill);
  color: var(--color-white);
  background: var(--color-primary-action);
  font: 600 var(--text-body) / 20px var(--font-family);
  cursor: pointer;
}

.button-secondary {
  min-height: 48px;
  padding: 0 24px;
  border: 0;
  border-radius: var(--radius-pill);
  color: var(--color-navy);
  background: var(--color-primary-light);
  font: 600 var(--text-body) / 20px var(--font-family);
  cursor: pointer;
}

.card {
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-white);
}

@media (max-width: 767px) {
  :root {
    --page-gutter: 16px;
  }
}
```

## 12. Design implementation checklist

Use this checklist when building or reviewing a page against this
reference.

### Foundations

-   [ ] Use the defined color roles consistently.
-   [ ] Use Godwit only if an authorized font file is available;
    otherwise use a suitable fallback.
-   [ ] Follow the 4px spacing scale.
-   [ ] Apply consistent radius tokens.
-   [ ] Keep shadows subtle.

### Components

-   [ ] Primary, secondary, and text buttons have distinct hierarchy.
-   [ ] Inputs have consistent height, border, and radius.
-   [ ] Cards use consistent image ratios and internal spacing.
-   [ ] Icons come from one consistent family.
-   [ ] Hover, focus, active, disabled, and loading states are defined.

### Layout

-   [ ] Header hierarchy is clear.
-   [ ] Primary action is easy to find.
-   [ ] Content sections follow a repeatable pattern.
-   [ ] Product cards have readable information hierarchy.
-   [ ] Footer content is grouped logically.

### Responsive and accessibility

-   [ ] Layout works on mobile, tablet, and desktop.
-   [ ] No horizontal overflow on mobile.
-   [ ] Interactive targets are comfortably sized.
-   [ ] Focus states are visible.
-   [ ] Text and controls have sufficient contrast.
-   [ ] Icons do not replace necessary text labels.

## 13. Reference and limitations

-   Official reference: https://www.traveloka.com/en-id
-   The typeface name Godwit is identified in independent design
    analysis; availability and licensing must be checked separately.
-   The color, spacing, radius, and typography values in this document
    are a practical reference and should not be represented as
    Traveloka's official internal tokens.
-   The icon libraries and responsive breakpoints are recommendations
    for implementation, not verified details of Traveloka's production
    stack.
-   Re-check the live website before making pixel-accurate claims,
    because production UI can change by region, viewport, experiment,
    and time.

------------------------------------------------------------------------

**Usage note for developers:** Treat this file as a visual direction and
shared implementation baseline. Build reusable design tokens and
components first, then apply them consistently across pages. Do not copy
Traveloka logos, proprietary assets, or fonts unless you have permission
to use them.
