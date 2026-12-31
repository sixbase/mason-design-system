# 15 — Storefront Port Plan

> What the Shopify storefront still lacks from the design system. Open items in the design system itself are in [12](./12-audit-2026-09-25.md#still-open).

In September 2026 an audit found 84 gaps. Most have since been fixed in the storefront. This list is what was left when it was checked against the storefront's code on 2026-12-29. The IDs come from that audit, and the full list is in git history.

## Still open

**Do first**

| ID | What |
|----|------|
| T1 | Sync the tokens again. The storefront lacks everything added in December: raised surfaces, crisp shadows (drop the border from anything that takes an `--elevation-*`), pale status borders and the shared scroll fade. |
| — | Port the December component work: [Look and Feel Pass](./06-decisions-log.md#look-and-feel-pass) and [One Scroll Fade](./06-decisions-log.md#one-scroll-fade-for-everything-that-scrolls-sideways). |
| — | Headlines in Ancizar Serif: upload the two Latin files, declare them **with `size-adjust: 117%`**, add `--font-family-display` and its stand-in, and preload the roman. See [Headlines in Ancizar Serif](./06-decisions-log.md#headlines-in-ancizar-serif). |
| — | Tablets: `highlights.css` leaves a third card alone on a row from 640 to 1023px, and `collection-filters.css` puts the sidebar beside very small photos from 768px. See [Tablets](./06-decisions-log.md#tablets-get-their-own-layouts). The cart page already sizes its lines by their own width. |
| — | One section title and one quote, from [SectionHeading and Quote](./06-decisions-log.md#sectionheading-and-quote): each section there still builds its own header, and testimonials are set in the sans. Large photos in `feature-block.css` go from 8px corners to `--radius-3xl`. |
| — | The look of [Reviews and ReviewWall](./06-decisions-log.md#reviews-one-section-to-read-one-wall-to-glance-at). Product pages show the review app's own block, so only its styling can follow (row spacing, bars, name beside the words). The fallback list `product-reviews` and the `testimonials` section can take the whole design. JSON-LD stays as it is: only for real reviews. |
| D6 | Automate the token copy. Today it is by hand, followed by the storefront's drift check. Options: a copy script there, or publishing `@ds/tokens`. |

**Search engines**

| ID | What |
|----|------|
| S-1 | Breadcrumbs are missing on articles, search and the collections list. |
| S-2 | Product data lacks product codes (GTIN, MPN), a price end date, shipping, returns and one offer per variant. |
| S-3 | The site-wide Organization data has no `@id`, so pages cannot refer to it. |
| S-4 | There is no `robots.txt.liquid`, so Shopify's default applies and CLAUDE.md's rules for AI crawlers are not stated. |

**Browsing and forms**

| ID | What |
|----|------|
| B-1 | Ticking a filter reloads the page. The panel and focus now survive, but results could update in place. |
| B-18 | Product cards size themselves by screen, not by their own width, and use left and right rather than start and end. |
| B-19 | The cart count has no "99+" limit. |
| B-20 | Filter groups are not headings, and long ones have no "Show more". |
| K-13 | Alerts still have the old look; the new one needs icons in the markup. |
| K-19 | Buttons have no loading spinner. |

**Motion**

| ID | What |
|----|------|
| M-2 | Scroll animation respects reduced motion, but not Save-Data or `data-motion="off"`. |
| M-4 | The animation library loads on every page. It should load only where it is used. |
| M-6 | Page transitions, the first-screen entrance and fly-to-cart are not ported. |
| D3 | M-2, M-4 and fly-to-cart are easiest with a one-file browser build of `@ds/motion`, which does not exist yet (listed in 12). |

## No longer needed

The classic login, register, address and order pages (K-6, K-12, K-22, and the account part of K-7). The storefront uses Shopify's own customer account pages, which a theme cannot style.

## Differences to keep

Do not "fix" these in the storefront:

- Page frames wider than 1200px on large screens. See [09-layout-grid.md](./09-layout-grid.md).
- Hand-tuned menu and drawer timing, product card spacing, footer columns and breadcrumb shortening.
- Variant choices are links that a script upgrades, so they work without JavaScript.
- The cart drawer is plain JavaScript, not Radix. See [the decision](./06-decisions-log.md#cart-drawer-vanilla-js--section-rendering-api-no-radix).

## After each port

Run the storefront's drift check, then compare the page with the workbench at phone and desktop width, in light and dark.
