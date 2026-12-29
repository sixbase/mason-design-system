# 10 — Shopify Theme

> How the Shopify storefront uses this design system.
>
> The theme lives in its own private repo, `mason-storefront`, which has its own instructions for running, previewing and publishing it. File paths here are relative to that repo. What is still to port is in [15](./15-storefront-port-plan.md#still-open).

## How it fits together

```
packages/tokens/src/tokens.json
    ↓ build
packages/tokens/dist/tokens.css
    ├── workbench and docs (this repo)
    └── assets/tokens.css (storefront, copied by hand)
```

- The theme is not a second design system. If the two look different, the theme is wrong, except for the [differences we keep](./15-storefront-port-plan.md#differences-to-keep).
- **Tokens** are copied across as one CSS file.
- **Component CSS** is ported: one file per component in `assets/`, with the same `.ds-` class names.
- **React does not run in the theme.** Liquid sections and snippets output the same HTML as the React components, and small plain scripts add behaviour.
- The theme started from Shopify's Dawn with all its CSS, sections and snippets removed ([why](./06-decisions-log.md#shopify-theme-strip-dawn-aggressively)).

## Syncing tokens

1. `pnpm --filter @ds/tokens build` here.
2. Compare `packages/tokens/dist/tokens.css` with the storefront's `assets/tokens.css`. Check for tokens that exist only there before replacing it.
3. In the storefront, run `python3 scripts/twins-check.py`. It lists undefined variables and tokens that exist in only one repo.
4. Compare pages in light and dark.

Automating this is open in [15](./15-storefront-port-plan.md#still-open).

## Porting a component

1. Read the component's source and list its classes. The Liquid output uses the same tags, classes and text sizes.
2. Copy its CSS into `assets/{component}.css`. Do not adjust it there; if it needs changing, change it here first.
3. If the page layout is new, build it in the workbench first ([why](./07-lessons-learned.md#page-level-demo-pattern)).
4. For a later change, port only the diff: `git log -- packages/components/src/{component}/`.
5. Read the [Shopify lessons](./07-lessons-learned.md#shopify-and-liquid).

## Rules for sections

- **Settings hold content, never design.** Text, images, links, and which product or collection. No colours, fonts or spacing.
- **Same setting, same name:** `heading`, `body`, `cta_label`, `cta_url`, `image`, `collection`, `product`, `show_{what}`.
- **File names:** `main-{template}.liquid` for a page's main section, plain names (`header.liquid`) for the rest. CSS has the same name as its section or component.
- **Use the shared snippets** for icons, prices, images and breadcrumbs. Do not write them again inside a section.
- **Prices are in cents**, as in the components.
- **Structured data ships with the section:** Product, collection, article, FAQ and breadcrumbs with their pages; Organization and WebSite once, in the layout.
- **Accessibility rules are the same** as for components ([14](./14-accessibility.md)).

## Files Shopify insists on

- `config/settings_schema.json` needs a real `theme_documentation_url`, and exactly one of `theme_support_email` or `theme_support_url`. Empty strings are rejected.
- `templates/gift_card.liquid` must be Liquid, not JSON.
- Keep all the locale files; Shopify falls back to them.

## Previewing

Follow the storefront repo's instructions. One warning worth repeating: run `shopify theme dev` only from that repo's root. It makes the remote preview match the current folder, so running it here would delete files there.
