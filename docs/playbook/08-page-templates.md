# 08 — Page Templates

> How the store pages are put together from components. The running versions are in the workbench: `apps/workbench/src/specimens/pages/`. The layout classes are explained in [09-layout-grid.md](./09-layout-grid.md).
>
> If this page and a demo disagree, the demo shows what is built; fix the difference.

## Rules

1. **Pages compose, they never restyle.** Page CSS places things and spaces them. If a component looks wrong on a page, fix the component.
2. **Tokens only.** No raw values.
3. **Same shell everywhere.** `PageChrome.tsx` wraps each page: Header, `<main class="ds-page-container">` (1200px), Footer.
4. **One `<h1>` per page**, always through `<Heading>`. Text goes through `<Text>`. The exception is text written in the store admin, styled by `.ds-legal-content`.
5. **A section opens with `SectionHeading`**, straight above its content. It sets the size, the line under it and the space below; never build one by hand.
6. **Prices are in cents.** 4800 is $48.00; components format it.
7. **Product cards are links.** Wrap `ProductCard` in `<a class="ds-unstyled-link">`, and pass `fluid` inside a grid and `priority` to the first four, which load at once.

## Pages

| Page | File | Layout | Main components |
|------|------|--------|-----------------|
| Home | `HomepageDemo.tsx` | Stacked sections, 64px apart | SectionHeading, Carousel, Highlights, ReviewWall, newsletter form |
| Product | `PDPDemo.tsx` | Golden split (7+5), details stay in view | ImageGallery, ColorPicker, Select, QuantitySelector, AddToCartButton, Accordion, FeatureBlock, Reviews, StickyAddToCart |
| Collection | `CollectionDemo.tsx` | Filters 4, products 8; below 1024px a Filters button above the products | Breadcrumb, CollectionFilters, Select, Grid, ProductCard |
| Cart | `CartDemo.tsx` | Golden split (7+5) | CartLineItem, order summary |
| Search | `SearchDemo.tsx` | Full width | Input, Select, Grid, ProductCard |
| Sale | `SaleDemo.tsx` | Full width | Badge, PriceDisplay, Grid, ProductCard |
| Account | `AccountDemo.tsx` | One centred card | Card, Input, Button |
| Terms | `TermsDemo.tsx` | One 768px column, left-aligned | Breadcrumb, Heading, Text |

## Product grids

| Screen | Search and sale | Collection (beside filters) | Gap |
|--------|-----------------|------------------------------|-----|
| Under 768px | 2 | 2 | 16px |
| From 768px | 3 | 3 | 16px |
| From 1024px | 4 | 3 | 24px |

Two gap sizes only, the same for rows and columns ([why](./07-lessons-learned.md#gap-escalation)).

## Collection

- Header row: title and count on the left, sort on the right (`.ds-results-header`, in `specimens.css`).
- `CollectionFilters` is rendered once. It becomes a sidebar from 1024px, and a button with a drawer below that, by itself.
- Cards glide to their new places when filters or sorting change (`useFlip`, see [13](./13-motion.md)).
- No matches: one centred line. For more than that, use `EmptyState`.
- Not in the demo, but available: `Pagination` for long lists and `Skeleton` while loading.

## Search

Like Collection without filters or breadcrumb. The search field (`Input` large, `type="search"`) stays at the top. The `<h1>` is "Results for …", "No results for …" or "Search our store", so there is always exactly one. For suggestions while typing, use `PredictiveSearch`.

## Sale

Search's grid, plus a centred banner on `--color-background-subtle` with `--radius-3xl`. Each card gets a `destructive` Badge, hidden from screen readers because the price already says "Sale price". The old and new prices come through ProductCard's `renderPrice` with `PriceDisplay`. Never hide the default price with CSS.

## Product

- On phones, `StickyAddToCart` shows once the page's own button scrolls away. It wraps a second button with `announce={false}`, or screen readers hear "Added!" twice.
- The flight to the cart starts only after the add succeeds.

## Account

Sign in, register, reset password and "check your email" are four states of one page. Every field sets `autoComplete`; errors go through Input's `error`. Changing state moves focus to the new `<h1>`; a failed submit moves it to the first wrong field.

This page is a design reference only. The storefront uses Shopify's own customer account pages, which a theme cannot style.

## Terms and other text pages

`.ds-legal-content` styles plain HTML from the store admin: headings, paragraphs, lists and links, at `--size-content-md` (768px), aligned left, with `--line-height-relaxed`. Use it for privacy, about and FAQ pages too.

It lives only in `TermsDemo.css`, and the demo's h3s are restyled there because Heading has no size below `xl`. Both are on the [open list](./12-audit-2026-09-25.md#still-open).

## In Shopify

The storefront's own files are the reference ([10](./10-shopify-theme.md)). In short: collection and search pages use Shopify's filter and pagination objects, the sale page is an automated collection (compare-at price above price), and text pages take `page.content` inside `.ds-legal-content`.
