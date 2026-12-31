# 01 — Planning

> Goals, scope decisions, and the design mandate for this design system.

---

## Rules for This File

- **When adding or removing a component:** Update the component list below (and the group in `apps/component-groups.json`).
- **When changing the design mandate:** Add a decisions log entry in `06-decisions-log.md` explaining why.

---

## Design Mandate

This is the aesthetic DNA of the entire system. Every visual decision should trace back to these principles.

### Aesthetic Direction

**Premium, warm, editorial.** High-end ecommerce: luxury goods, considered lifestyle brands. Not clinical SaaS blues and greys.

| Dimension | Direction | Specifics |
|-----------|-----------|-----------|
| **Color** | Warm earth tones | Primary palette is `stone` (warm off-white through near-black). Supporting palettes: `brick` (error), `sage` (success), `amber` (warning), `slate` (info). All muted and earthy. |
| **Typography** | A sans that works, a serif that speaks | IBM Plex Sans for everything read, tapped or compared: clear and precise without being cold. Ancizar Serif for headlines only, in the voice of the logo, which is a serif. |
| **Shape** | Restrained radius | Fibonacci-derived. Not pill buttons, not sharp corners — a refined middle ground. |
| **Proportion** | Golden ratio (φ) | Every scale decision — type, spacing, radius, shadows, opacity, timing, layout splits — is derived from φ (1.618), its inverse (0.618), and Fibonacci sequences. |

### The Golden Ratio Governs All Proportions

This is not decorative. It is the generative DNA of the system.

- When choosing between candidate values, **prefer the ratio closer to φ**.
- When defining a new scale, **derive it from φ multiplication**.
- When evaluating whether a value belongs, **check if it fits the existing φ-derived progression**.

See `03-tokens.md` for the complete mathematical reference. See `06-decisions-log.md` for the full φ analysis with current token values and ideal targets.

### Font

| Iteration | Font | Why Changed |
|-----------|------|-------------|
| Default | Inter | Too generic, no personality |
| v2 | EB Garamond | Too ornate and heavy at small UI sizes |
| v3 | Ancizar Serif | Scholarly serif, but reverted for readability |
| v4 | Source Serif 4 | Warm literary serif — replaced in the move to sans |
| v5 | IBM Plex Sans | Humanist sans — clearer at UI sizes, modern product character |
| **Final** | **IBM Plex Sans, with Ancizar Serif for headlines** | v3 failed as small text and was never the problem at large sizes. As an accent it ties headlines to the logo |

IBM Plex Sans is self-hosted (`@ds/tokens/fonts.css`). Designed by IBM (Bold Monday), open source (SIL OFL). One variable file covers every weight; the tokens use Light (300), Regular (400), Medium (500), Semibold (600) and Bold (700), with italics. Headlines use Ancizar Serif (Universidad Nacional de Colombia, SIL OFL) through `--font-family-display`, at Regular only. Numerals (prices, quantities, page numbers) use JetBrains Mono through `--font-family-numeric`. The storefront theme serves its own copy. See `03-tokens.md` → Fonts.

**Do not change the font without a decisions log entry and a full audit of every component for visual regressions.**

---

## Origin Story

This design system was started from an empty GitHub repository with one directive: build something that meets the standards of large engineering organizations — Apple, Meta, Google. That meant:

- A monorepo structure that scales to many teams and many packages
- A token system that makes consistent theming and dark mode non-optional
- Components that are accessible by default (keyboard navigation, screen reader support, WCAG contrast)
- Tests with every component from day one
- A documentation site that consumers can actually use (see "Why Two Apps" below)

The system is built for an **ecommerce context** — the color palette, typography, and component priorities all reflect that use case.

---

## Scope

The build strategy was **primitives-first**: establish the token system and foundational components before anything ecommerce-specific.

### Packages

| Package | What It Contains | Depends On |
|---------|-----------------|------------|
| `@ds/tokens` | `tokens.json` source of truth → CSS variables (`@ds/tokens/css`), web fonts (`@ds/tokens/fonts.css`) + a JS `motion` export | Nothing |
| `@ds/primitives` | Radix UI wrappers, shared TypeScript types | Radix (label, slot, visually-hidden) |
| `@ds/components` | Styled, accessible components; all CSS at `@ds/components/styles` or, for a page using a single component, `@ds/components/styles/<name>.css` | `@ds/tokens`, `@ds/primitives`, Radix |
| `@ds/motion` | GSAP choreography layer — scroll reveals, FLIP, fly-to-cart; hero + page-transition CSS at `@ds/motion/css`. Lazy-loads GSAP; off for reduced motion / Save-Data / 2G. See `13-motion.md` | `@ds/tokens`, `gsap` (React optional) |

`packages/dskit` is a separate URL-audit command-line tool (runs on Bun). It is not part of the design system and nothing depends on it.

**Build order:** tokens → primitives → components (motion needs only tokens). Turborepo handles it. See `05-workflows.md`.

### Components (65 folders: 64 components + LayoutGrid)

Grouped as in the workbench and docs sidebars (`apps/component-groups.json`). Each component's props are documented in JSDoc in its `.tsx`; its stories show every state.

| Group | Components |
|-------|-----------|
| Basics | Typography (Heading, Text, Caption, Code), RichText (text the store writes), Button, Badge, Tag, Avatar, Icon (+ internal icon registry `icon/icons.tsx`), Divider, Spinner, Skeleton, ColorSwatch (+ ColorRamp, one color family) |
| Forms | Input, Textarea, Select, Checkbox, RadioGroup, Switch, Slider, SegmentedControl, QuantitySelector, ColorPicker, VariantSelector |
| Layout | SectionHeading, Container, Grid (product grid), LayoutGrid (PageContainer, Section, LayoutGrid, LayoutGridItem — see `09`), Card, Accordion, Tabs, Table |
| Overlays | Modal, Drawer, Popover, Tooltip, DropdownMenu, Toast, CookieConsent |
| Feedback | Alert, EmptyState, ProgressBar, StockIndicator, Countdown |
| Commerce | ProductCard, PriceDisplay, AddToCartButton, StickyAddToCart, CartLineItem, CartDrawer, CollectionFilters, ImageGallery, Carousel, FeatureBlock, Highlights, PredictiveSearch |
| Reviews | Reviews (+ Review, one of them), ReviewWall, StarRating, Quote |
| Navigation | Header, Footer, AnnouncementBar, Breadcrumb, Pagination, Stepper, SkipLink |

Removed: SidebarNav and an empty `mega-menu/` (2026-07-01, never finished — see the decisions log).

### Store pages (8, in the workbench)

Home, Product, Collection, Cart, Search, Sale, Account, Terms — in `apps/workbench/src/specimens/pages/`, each wrapped by `PageChrome` (real Header + `main.ds-page-container` + Footer). Specs for five of them are in `08-page-templates.md`.

No components are currently deferred. Open design decisions live in `12-audit-2026-09-25.md` → "Still open".

---

## Why Two Apps (Workbench and Docs)?

They answer different questions, and publish together to GitHub Pages from `main`:

- **`apps/docs`** (`:4322` locally, `/docs/` hosted) — *what is it?* One page per component, showing its stories live, and one per sample store page; code, props and accessibility notes sit in a closed "For developers" section.
- **`apps/workbench`** (`:4321` locally, the root hosted) — *does it look right?* Renders the stories directly: every state at real device widths, light/dark, stress modes, an on-demand axe check, and review verdicts.

There is no Storybook app (removed 2026-09-27); stories stay in Component Story Format. The docs site was retired in September and restored in December 2026. See `06-decisions-log.md`.

---

## Infrastructure

### Checks and publishing

Build, lint (incl. `check-css`), typecheck (incl. every story), tests (incl. axe) and a phone audit run on every pull request. The workbench and docs deploy from `main`. The workflows are in `.github/workflows/`. There is no release workflow, and no automated visual regression test.

### Branch protection on `main`

Off (checked 2026-12-29), although the decisions log ("CI/CD & Code Quality") chose it. See `05` → "Checks and Publishing".

### Three "from day one" disciplines

1. **Checks from day one** — automated checks before any components.
2. **Testing from day one** — every component ships with its test file. If axe fails, the test fails.
3. **Stories from day one** — every component ships with stories in the same session; the workbench renders them, so a component with stories is reviewable immediately.
