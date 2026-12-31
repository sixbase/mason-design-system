# 05 — Workflows

> Step-by-step processes for building components, adding tokens, running CI, and releasing packages.

---

## Rules for Workflows

1. **Follow the new component checklist exactly.** Steps are ordered for a reason. Skipping ahead (e.g., stories before tests) creates gaps that compound.
2. **Build order is tokens → primitives → components.** Always. Turborepo handles this with `pnpm build`, but if building manually, respect the order.
3. **Every component ships with all its files in the same session.** No "I'll add tests later."
4. **Workbench review before marking any component done.** Phone and Desktop, Light and Dark, Long text and RTL, keyboard, Check accessibility. Stories are the specimens.
5. **CSS variables fail silently.** After renaming or removing any token, `grep -r "old-name" .` is mandatory. `check-css` catches undefined `var()` in component CSS only.
6. **`pnpm lint`, `pnpm typecheck` and `pnpm test` pass** before you call it done. The same checks, plus a phone audit, run on every pull request.

---

## Running the Dev Environment

From the monorepo root:

```bash
pnpm build                        # Once after cloning: the docs read the built packages
pnpm dev                          # Workbench :4321, docs :4322, plus package watchers
```

Or one app on its own:

```bash
pnpm --filter @ds/workbench dev   # http://localhost:4321
pnpm --filter @ds/docs dev        # http://localhost:4322/mason-design-system/docs/
```

### Where to look for which task

| Task | Where |
|------|--------|
| Building or reviewing a component: every state, phone/tablet/desktop, light/dark | Workbench |
| Quick accessibility check | Workbench → *Check accessibility* |
| Token colors, typography, spacing, motion | Workbench → Foundations |
| Consistency across components | Workbench → Consistency line-ups |
| Store pages (Home, Product, Cart…) | Workbench → Store pages |
| How a component is presented to other people | Docs |
| Phone problems across every story | `pnpm --filter @ds/workbench audit:mobile` (with the workbench running) |

### Claude Code preview configuration

`.claude/launch.json` defines `workbench` (the dev server, `:4321`) and `workbench-preview` (the built site, `:4173`).

---

## Build Order

```bash
# Turborepo handles order automatically:
pnpm build

# Manual order (if needed):
pnpm --filter @ds/tokens build       # 1. Tokens first
pnpm --filter @ds/primitives build   # 2. Primitives second
pnpm --filter @ds/components build   # 3. Components last
```

**Why order matters:** `@ds/components` imports from `@ds/tokens`. tsup looks in `packages/tokens/dist/`. If tokens hasn't been built, `dist/` doesn't exist → "module not found." (`@ds/motion` depends only on tokens.)

The workbench compiles component **source**, so you don't need to rebuild `@ds/components` to see a change — only `@ds/tokens` after editing `tokens.json`.

---

## New Component Checklist

Follow this sequence every time. Do not skip steps. Do not reorder.

### Step 1 — Create the folder

```bash
mkdir packages/components/src/{component-name}
```

### Step 2 — Write `{Component}.tsx`

Start with the interface, then the implementation:

```tsx
export interface ComponentProps extends HTMLAttributes<HTMLElement> {
  variant?: 'primary' | 'secondary'
  size?: 'sm' | 'md' | 'lg'
}

export const Component = forwardRef<HTMLElement, ComponentProps>(
  function Component({ variant = 'primary', size = 'md', className, ...props }, ref) {
    const classes = [
      'ds-component',
      `ds-component--${variant}`,
      `ds-component--${size}`,
      className,
    ].filter(Boolean).join(' ')

    return <div ref={ref} className={classes} {...props} />
  }
)
Component.displayName = 'Component'
```

**Checklist before moving to Step 3:**

- [ ] `forwardRef` with correct element type
- [ ] `displayName` set
- [ ] Extends native HTML element attributes
- [ ] Default values for `variant` and `size` in function signature
- [ ] `type="button"` if it's a button element
- [ ] Correct `aria-*` attributes for the component type
- [ ] `role="alert"` on error messages, linked with `aria-describedby` (only to rendered ids)
- [ ] Class assembly uses array + filter pattern (not template literals)
- [ ] Props type exported from `index.ts`; Radix parts wrapped (own `displayName`), never renamed
- [ ] Prices via `internal/format-money`, data-driven links via `internal/safe-url`, overlays via `internal/dialog-opener`, announcements via `internal/use-change-announcement`
- [ ] Misuse that renders but fails silently gets a `devWarning`

### Step 3 — Write `{Component}.css`

Structure: component tokens → base styles → variants → states → reduced motion / forced colors.

```css
/* 1. Component tokens — the "knobs" consumers can turn */
.ds-component {
  --component-radius: var(--radius-md);
  --component-font-weight: var(--font-weight-medium);
}

/* 2. Base styles — reference component tokens */
.ds-component {
  border-radius: var(--component-radius);
  font-weight: var(--component-font-weight);
  font-family: var(--font-family-body);
  transition: background-color var(--transition-fast);
}

/* 3. Variants */
.ds-component--primary { ... }
.ds-component--secondary { ... }

/* 4. Size variants */
.ds-component--sm { height: var(--size-control-sm); }
.ds-component--md { height: var(--size-control-md); }
.ds-component--lg { height: var(--size-control-lg); }

/* 5. Interactive states */
@media (hover: hover) {                       /* hover only where a pointer hovers */
  .ds-component:hover:not(:disabled):not([aria-disabled='true']) { ... }
}
.ds-component:focus-visible {
  box-shadow: var(--focus-ring);
  outline: var(--border-width-lg) solid transparent;   /* shows in forced colors */
}
.ds-component:disabled,
.ds-component[aria-disabled='true'] {
  opacity: var(--opacity-medium);   /* ← 0.382, NOT 0.5; control only, never the hint */
  cursor: not-allowed;
}

/* 6. Only if needed: the global reset in tokens.css already stops transitions
   and animations for reduced motion. Add a block when a looping animation
   would park on a bad final frame, or to swap in a static state. */
@media (prefers-reduced-motion: reduce) { ... }

/* 7. Forced colors: states shown only by a background need a border/outline */
@media (forced-colors: active) { ... }
```

**Checklist before moving to Step 4:**

- [ ] Component tokens declared on root class
- [ ] All values from design tokens — no raw hex, px, or numbers
- [ ] Disabled uses `var(--opacity-medium)` on the control (+ inline label) only
- [ ] Focus uses `var(--focus-ring)` + transparent outline (inset variants where clipped)
- [ ] Every `:hover` inside `@media (hover: hover)`
- [ ] Hit area ≥24px, 44px on touch (pseudo-element, outward)
- [ ] Timing from tokens (`--transition-*`, `--motion-*`)
- [ ] Reduced motion and forced colors checked (see `13`, `14`)
- [ ] Fixed-height control: Button's optical-centering block (see `04`)
- [ ] If component uses Radix Portal, explicit `font-family` on portalled elements
- [ ] `pnpm --filter @ds/components lint` passes (runs `check-css`)

### Step 4 — Write `{Component}.test.tsx`

See `04-components.md` → "Testing Every Component" for the full list.

- [ ] Renders without crashing
- [ ] Correct HTML element rendered
- [ ] `asChild` renders child element (if applicable)
- [ ] Disabled state behavior
- [ ] User interaction (click/keyboard)
- [ ] `axe` no accessibility violations

```bash
pnpm --filter @ds/components test:watch   # Watch mode while writing tests
```

### Step 5 — Write `{Component}.stories.tsx`

One story per meaningful state, in review order. Component Story Format, typed with `Meta`/`StoryObj` from `@storybook/react`.

```tsx
const meta: Meta<typeof Component> = {
  title: 'Components/ComponentName',
  component: Component,
  parameters: { docs: { description: { component: 'One-line description.' } } },
}
export default meta

export const Default: Story = { args: { variant: 'primary', children: 'Label' } }
export const Secondary: Story = { args: { variant: 'secondary', children: 'Label' } }
export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--spacing-3)' }}>
      <Component size="sm">Small</Component>
      <Component size="md">Medium</Component>
      <Component size="lg">Large</Component>
    </div>
  ),
}
```

**Verify in the workbench:**

- [ ] All stories render, with no error in any frame
- [ ] *Check accessibility* shows no violations
- [ ] Dark mode looks correct (toolbar Theme control)

**Note:** Inline styles in stories are layout only and use token references (`gap: 'var(--spacing-3)'`, `maxWidth: 'var(--size-content-sm)'`), never raw pixels. Add `parameters.docs.description.component` — a one-line description the workbench shows under the title. Then run `pnpm --filter @ds/workbench typecheck` (it compiles every story).

### Step 6 — Create `index.ts`

```ts
export { Component } from './Component'
export type { ComponentProps } from './Component'
```

Import the CSS from the `.tsx` (`import './Component.css'`) — tsup extracts it into `dist/index.css` and `dist/{component}/index.css`; the built JS never imports CSS.

### Step 7 — Export from package index

Add to `packages/components/src/index.ts`:

```ts
export * from './component-name'
```

### Step 8 — Place it in the workbench and the docs

1. Add its folder name to the right group in `apps/component-groups.json`. Both sidebars read this file. Without it, the workbench lists the component under "Other" and the docs leave it out.
2. **Workbench:** nothing else to write; it renders the stories. If a story opens an overlay on mount, add the id to `SOLO` in `apps/workbench/src/lib/catalog.ts`.
3. **Docs:** copy a small page such as `apps/docs/src/pages/components/badge.astro`, named after the new component, for its props and accessibility notes. The examples are the stories and appear by themselves. Add a small specimen to `THUMBS` in `apps/docs/src/components/Thumbs.tsx` for the overview. If people could pick the wrong component, add a line to `apps/docs/src/lib/alternatives.ts` ("When to use something else"). "See it in the shop" fills itself from the store pages. The sidebar link and one-line description appear by themselves.

### Step 9 — Build and verify

```bash
pnpm --filter @ds/components build
# dist/ gets index.mjs/.js/.css/.d.ts/.d.mts plus {component}/index.mjs/.js/.css
```

The workbench renders component source and needs no build; the docs site does. Check the new page with `pnpm --filter @ds/docs build`.

### Step 10 — Workbench review (mandatory)

Open the component in the workbench (`:4321`). Check every state at Phone and Desktop, in Light and Dark, then with *Long text* and *RTL*. Run *Check accessibility*. Fix anything off before moving on, then mark it *Looks good*.

### Step 11 — Update the playbook

- [ ] Add the component to the list in `01-planning.md`
- [ ] Add a decisions log entry in `06-decisions-log.md` if any non-obvious design decisions were made
- [ ] If it introduces a new pattern or rule, add it to `04` (or `13`/`14`)

### Done means (mirrors the Section Launch Checklist in `CLAUDE.md`)

- [ ] Tokens only — `pnpm lint` clean (check-css: no raw values, no undefined `var()`, no stray `!important`, hover gated)
- [ ] No page-level component styling; variants live in the component
- [ ] Semantic HTML, correct heading level via `<Heading as>`; `<Heading>`/`<Text>` only
- [ ] Reading width via `--measure-reading`
- [ ] Contrast roles respected (`03` text/boundary tables); forced colors checked
- [ ] Keyboard, focus visible (not under a sticky header), hit areas, disabled rules (`14`)
- [ ] Announcements via `useChangeAnnouncement`; overlays return focus via `dialog-opener`
- [ ] Can fill the top of a phone screen? `<BrowserEdge />` first inside it (`09`, The Top Edge)
- [ ] Reduced motion and `data-motion="off"` honoured (`13`)
- [ ] Tests with axe pass; regression test for every bug fixed
- [ ] Stories: one per meaningful state, type-check clean
- [ ] Workbench review done (Phone/Desktop, Light/Dark, Long text, RTL, Check accessibility) and marked *Looks good*
- [ ] Phone audit passes (`audit:mobile --only=<name>`)
- [ ] Docs page added, and the component is in `apps/component-groups.json`
- [ ] Playbook updated

---

## Adding, Renaming or Extending a Token

Step by step in `03-tokens.md` ("How to Add a New Token", "How to Rename a Token", "How to Extend a Scale"). The one to remember: ⚠️ **CSS variables fail silently.** After a rename, search the whole repo and the storefront for the old name.

---

## Checks and Publishing

Every pull request installs with a frozen lockfile, then builds, lints (ESLint + `check-css`), type-checks (including every story), tests (unit + axe) and runs the phone audit. The workbench and docs deploy from `main` to GitHub Pages. The workflows are in `.github/workflows/`.

### Branch protection on `main`

Off (checked 2026-12-29): anyone with write access can push straight to `main`. The deploy workflow still runs every check on a direct push and publishes only if they pass. Turning protection on is a GitHub setting for the owner.

There is **no release workflow** (it was removed as unconfigured — see `02` → Changesets), so nothing is versioned or published automatically.

---

## Release Process (Changesets)

```bash
pnpm changeset              # Interactive: which packages? major/minor/patch? describe.
git add .changeset/*.md     # Commit changeset alongside code
git commit -m "feat: add Badge component"
```

Configuration, and what is missing before anything can be published, is in `02` → Changesets.

---

## Adding a Workbench Sheet (foundation, line-up, or store page)

1. Write the sheet as a React component in `apps/workbench/src/specimens/` (store pages in `specimens/pages/`, wrapped by `PageChrome`).
2. Register it in `apps/workbench/src/specimens/index.ts` under `foundation/<id>` or `page/<id>` (a store page also goes in `PAGE_SPECIMENS` in `specimens/pages/index.tsx`).
3. Add an entry to `FOUNDATIONS` or `PAGES` in `apps/workbench/src/lib/catalog.ts` (and a one-line description in `STATIC_DESCRIPTIONS` in `shell/App.tsx`).

---

## When Things Go Wrong

| Symptom | Likely Cause | Fix |
|---------|-------------|-----|
| "Module not found" for `@ds/tokens` | Tokens not built, or built after components | `pnpm --filter @ds/tokens build` first |
| TypeScript can't find declarations | `types` not first in package.json exports | Move `types` above `import` |
| Token change didn't take effect | `pnpm dev` only built `tokens.css` once | Run `pnpm --filter @ds/tokens build` |
| Renamed token, component now invisible/broken | CSS variable resolves to `initial` silently | `pnpm lint` (component CSS) + `grep -r "var(--old-name)" .` everywhere else |
| Component change missing from the docs site | Docs read the built packages | `pnpm --filter @ds/components build` |
| New component missing from the docs sidebar | No page, or not in `apps/component-groups.json` | See Step 8 |
| `check-css` fails on a value you need | Raw value, or a knob nothing reads | Use or add a token; genuine one-offs go in its `FILE_ALLOW` with a reason |
| Workbench typecheck fails in a story | Stories are type-checked through `apps/workbench/tsconfig.stories.json` | Fix the story's props — a wrong prop there is a wrong prop for consumers too |
| Menu/popover inside a Modal can't be clicked, Escape closes both | Two versions of a Radix internal | `pnpm update -r "@radix-ui/*"`, check the lockfile |
| Hover colour stuck after tapping on a phone | `:hover` not gated | Wrap in `@media (hover: hover)` |
| Focus lands on `<body>` after closing an overlay (Safari) | Opener read from `document.activeElement` | Use `internal/dialog-opener.ts` |
| Dark mode colors wrong | Using hardcoded hex or primitive directly | Use semantic token; add one if it doesn't exist |
| Font wrong in Select dropdown / Modal | Radix Portal renders outside DOM tree | Add explicit `font-family: var(--font-family-body)` |
