# Mason Design System

A token-driven, accessible React component library built for premium ecommerce. Golden ratio proportions, warm editorial aesthetic, dark mode, and tests with accessibility checks on every component.

🔗 **Workbench:** https://sixbase.github.io/mason-design-system/ — every component at phone, tablet and desktop, light and dark

📖 **Docs:** https://sixbase.github.io/mason-design-system/docs/ — live examples of each component and foundation, with the code details under "For developers"

## Quick Start

Needs pnpm 9 and Node 22.23.4 or later (the docs site's Astro version sets that floor).

```bash
pnpm install                      # install dependencies
pnpm build                        # build once: the docs site reads the built packages
pnpm dev                          # workbench → :4321, docs → :4322, plus package watchers

pnpm --filter @ds/workbench dev   # or just the workbench
pnpm --filter @ds/docs dev        # or just the docs
```

## Packages

| Package | Description |
|---------|-------------|
| `@ds/tokens` | `tokens.json` source of truth → CSS variables (`@ds/tokens/css`), self-hosted fonts (`@ds/tokens/fonts.css`) and a JS `motion` export |
| `@ds/primitives` | Radix UI wrappers, shared TypeScript types |
| `@ds/components` | Styled, accessible components — 59 plus the LayoutGrid utility |
| `@ds/motion` | Lazy-loaded GSAP choreography (scroll reveals, FLIP, fly-to-cart) + CSS hero/page transitions (`@ds/motion/css`) |

Apps: `apps/workbench` (the visual test bench — renders every `*.stories.tsx`) and `apps/docs` (a page per component, showing its stories live, and one per sample store page). Both publish to one GitHub Pages site when `main` changes, and share their component groups from `apps/component-groups.json`. `packages/dskit` is a separate URL-audit command-line tool, not part of the design system.

## Use it in an app

```ts
import '@ds/tokens/fonts.css';                  // IBM Plex Sans, Ancizar Serif, JetBrains Mono (skip if you serve them yourself)
import '@ds/tokens/css';                        // tokens + page globals — once, before component CSS
import '@ds/components/styles';                 // all component CSS…
// import '@ds/components/styles/button.css';   // …or one file, if you use a single component
import { Button } from '@ds/components';
```

Prices are integer hundredths of the currency unit (6999 = $69.99).

## Checks

```bash
pnpm lint         # ESLint (incl. jsx-a11y) + check-css (tokens only, gated hover, no stray !important)
pnpm typecheck    # every package, the workbench, and every story
pnpm test         # Vitest + axe accessibility scans, all packages
pnpm --filter @ds/components test:watch   # watch mode while working on components
```

The same checks, plus a phone audit of every story and docs page, run on every pull request, and must pass before the site deploys from `main`. To run the phone audit yourself, start the workbench, then `pnpm --filter @ds/workbench audit:mobile`.

## Build

```bash
pnpm build                            # all packages (Turborepo handles the order)
pnpm --filter @ds/tokens build        # tokens only — rerun after editing tokens.json
pnpm --filter @ds/components build    # components only
```

Build order: tokens → primitives → components. The workbench reads component source, so you only need to rebuild tokens to see a change there. The docs site reads the built packages.

## Documentation

- **Playbook:** [`docs/playbook/`](./docs/playbook/README.md) — start with its README: the rules, reading order, every decision and lesson, and the list of open decisions
- **CLAUDE.md:** [`CLAUDE.md`](./CLAUDE.md) — operating instructions for AI agent sessions
- **Workbench:** `http://localhost:4321` — every story at real device widths, light/dark, long text, right-to-left, motion off, an accessibility check, and review notes

## Tech Stack

TypeScript (strict) · React · pnpm workspaces · Turborepo · tsup · Radix UI · GSAP · Vite · Astro · Vitest + jest-axe · Changesets · IBM Plex Sans + Ancizar Serif

## License

Private
