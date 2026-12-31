# 04 — Components

> Architecture, patterns, and review standards for every component. Accessibility rules are collected in `14-accessibility.md`; motion rules in `13-motion.md`.

---

## Rules — Non-Negotiable

Read these before building or modifying any component.

1. **4-file rule.** Every component has at least: `{Component}.tsx`, `{Component}.css`, `{Component}.test.tsx`, `{Component}.stories.tsx`, `index.ts` (Icon adds `icons.tsx`, the registry). All built in the same session. No exceptions.
2. **Components own their styles.** All visual styling lives in the component's CSS file. Demo pages and example pages never override component appearance.
3. **If something looks wrong on a page, fix the component — not the page.** The fix must benefit every page that uses the component.
4. **No overrides.** Block components never target a primitive's internal CSS classes. If the primitive doesn't support what you need, update the primitive first. See the No Overrides section below.
5. **No raw values.** Every CSS value references a token. If the token doesn't exist, flag it as a gap.
6. **`forwardRef` on everything.** Every component accepts a ref. Set `displayName`.
7. **Accessibility passes or the component doesn't ship.** Every component passes axe with zero violations. Keyboard navigation works. Focus states are visible. Full list: `14-accessibility.md`.
8. **Always use `<Heading>` and `<Text>`.** Never raw `<h1>`–`<h6>` or `<p>` — not in components, not in demos, not anywhere. **One exception: inside `<RichText>`.** A store's text editor saves plain tags, so RichText styles those. It is only for text the shop writes: policies, product descriptions, articles.
9. **Disabled state uses `opacity: var(--opacity-medium)`.** Never `opacity: 0.5`. Fade the control and the label beside it (checkbox, switch, radio option) — never the field or group label above it, and never the hint, which often explains how to enable it. One fade only: never opacity plus a muted colour. A focusable `aria-disabled` control un-fades while focused, or its focus ring fades too. A *loading* control is working, not disabled: it keeps full strength.
10. **Hover only where a pointer hovers.** Wrap every `:hover` rule in `@media (hover: hover)`; touch screens keep `:hover` after a tap. Exception: `:not(:hover)` keyboard-highlight rules stay ungated. `check-css` enforces it.
11. **Hit areas:** at least 24×24px for every pointer (WCAG 2.5.8), 44px on touch, grown invisibly (pseudo-element) without changing the φ control heights — and grown outward, never over a neighbouring field.
12. **`display: none` on a child component's class = missing API.** Flag it and fix the component. Don't work around it in consumer CSS.
13. **Use the shared helpers** in `src/internal/` (below) — never a second money formatter, a hand-rolled live region, an unchecked data-driven `href`, or `document.activeElement` to find a dialog's opener.
14. **`pnpm lint` and `pnpm typecheck` pass.** Lint runs `check-css` over every component CSS file; typecheck compiles every story.

---

## Common Mistakes

| Mistake | What Happens | Correct Approach |
|---------|-------------|-----------------|
| Styling a component from the page CSS | Same component looks different across pages | Fix the component, create a variant if needed |
| `.parent .ds-accordion__trigger { padding }` | Invisible contract — breaks if primitive refactors | Update the primitive to support the use case |
| `display: none` on child's internal class | Fragile, invisible, breaks on refactor | Add a prop or render slot to the component |
| Forgetting `font-family` on portalled content | Select, Modal, Popover content use the wrong font | Explicitly declare `font-family: var(--font-family-body)` on Radix Portal elements |
| `color-mix(… 8%, transparent)` for badge bg | Fails WCAG contrast — mathematically impossible | Use solid primitive (e.g., `--color-sage-50`) |
| Visual inline `style={{ }}` in stories or workbench sheets | Invisible to search, drifts from tokens | Layout wrappers only, with `var(--token)` values; anything visual belongs in the component |
| Raw `<p>` or `<h2>` in stories or sheets | Doesn't use the design system's own components | Use `<Text>` and `<Heading>` |
| Native `disabled` on a control that disables itself while focused | Focus drops to `<body>` | `aria-disabled="true"` and ignore the click |
| `:hover` outside `@media (hover: hover)` | Hover sticks after a tap on phones | Gate it (`check-css` fails the lint) |
| Hardcoded `opacity: 0.5` | Not φ-derived, inconsistent | `var(--opacity-medium)` — 0.382 |
| Fixed-width component in fluid grid | Phantom gaps, uneven whitespace | Provide a `fluid` variant |

---

## The 4-File Rule

Every component lives in its own folder:

```
packages/components/src/{component}/
├── {Component}.tsx          ← React implementation
├── {Component}.css          ← Styles (component tokens + all variants)
├── {Component}.test.tsx     ← Vitest + Testing Library + axe
├── {Component}.stories.tsx  ← Stories (one per variant/state; rendered by the workbench)
└── index.ts                 ← Re-exports
```

---

## TypeScript Patterns

### Required on every component

```tsx
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button({ variant = 'primary', size = 'md', ...props }, ref) {
    return <button ref={ref} type="button" {...props} />
  }
)
Button.displayName = 'Button'
```

`Variant` and `Size` unions shared across components live in `@ds/primitives`.

| Requirement | Why |
|------------|-----|
| `forwardRef` with correct element type | Consumers need ref for focus, animation, 3rd-party libs |
| `displayName` | Without it, React DevTools shows "ForwardRef" |
| Extends native HTML attributes | Consumers get `onClick`, `disabled`, `aria-*` for free |
| Default `variant` and `size` in signature | Most common usage needs zero props |
| `type="button"` on buttons | Prevents accidental form submission |
| String literal unions, not enums | Enums generate runtime code. Unions are zero-cost. |

### Props interface pattern

```tsx
// Extends all native <button> attributes
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive'
  size?: 'sm' | 'md' | 'lg'
  asChild?: boolean
  loading?: boolean
}

// When native prop conflicts with ours — Omit it
export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: 'sm' | 'md' | 'lg'
  label?: string
  error?: string
}
```

### Component API conventions

| Convention | Example | Why |
|------------|---------|-----|
| Every variant prop has a default | `variant = 'primary'` (Button), `'default'` (Badge, Tag, Table) | Most common, no prop required |
| Default size is `'md'` | `size = 'md'` | Middle of scale |
| Boolean props false by default | `loading = false` | Opt-in |
| Polymorphic via `asChild` | `asChild?: boolean` | Radix Slot — the correct way |
| Loading blocks activation, keeps focus | `aria-disabled` + `aria-busy`, click swallowed — never native `disabled` | Prevents double-submit without dropping focus to `<body>` |
| Icons are `ReactNode` | `leadingIcon?: ReactNode` | Accepts any icon library |
| Error strings, not booleans | `error?: string` | Text is both indicator and message |
| Prices are integer hundredths | `price={4800}` + `currency`/`locale` props | See "Internal Helpers" → `format-money` |
| Every prop set is exported | `export type { ButtonProps }` from `index.ts` | Consumers can wrap and extend |
| Wrap Radix parts, never rename them | `forwardRef` wrapper with its own `displayName` | Renaming the Radix object renames it for every user on the page |

---

## The `asChild` / Slot Pattern

The correct way to make polymorphic components. **Do not use `as={Link}` prop patterns — they break type safety.**

```tsx
import { Slot } from '@ds/primitives'

const Comp = asChild ? Slot : 'button'
return <Comp className={classes} {...props}>{children}</Comp>
```

```tsx
// The <a> gets all Button styles and aria attributes
<Button asChild>
  <a href="/checkout">Proceed to checkout</a>
</Button>
```

Used in: Button, plus the trigger/close parts that wrap Radix (Modal, Popover, Tooltip, DropdownMenu). Typography does **not** use `asChild` — `Heading` and `Text` take `as` (the element to render).

---

## Internal Helpers (`packages/components/src/internal/`)

Shared, not exported from the package. Use them — each exists because the hand-rolled version broke.

| Helper | Use it when | Why |
|--------|-------------|-----|
| `format-money.ts` — `formatMoney(cents, currency, locale)`, `currencyDecimals()`, `currencySign()` | Any component shows a price | Amounts are integer hundredths for **every** currency (Shopify's convention: $48.00 = 4800, ¥4,800 = 480000); Intl shows each currency's own decimals. One cached formatter per locale + currency (constructing one costs ~160µs on a phone). Locale is always explicit, so server and browser agree (no hydration mismatch). |
| `use-change-announcement.ts` — `useChangeAnnouncement(message)` | A count or status should be read aloud when it changes | Returns `''` on first render and the new text on change. A live region rendered with its text is skipped or read twice. |
| `dialog-opener.ts` — `trackDialogOpeners()`, `dialogOpener()`, `returnFocus(target)` | An overlay must return focus on close | Safari doesn't focus a clicked button, so `document.activeElement` is `<body>`; this remembers the last pressed control. `returnFocus` puts focus back without scrolling the page. |
| `safe-url.ts` — `safeHref(href)` | Any `href` that comes from store data (menus, breadcrumbs, cart lines, announcement links) | React 18 renders `href="javascript:…"` as given. Returns the href unchanged when safe, `undefined` (an inert link) for `javascript:`, `vbscript:` and `data:`. |
| `dev-warning.ts` — `devWarning(key, message)` | A prop combination is misuse (icon-only button without a name, unnamed popover, controlled value without `onChange`) | One console warning per kind of misuse, development only — dead code in production bundles. Tests call `resetDevWarnings()`. |
| `direction.ts` — `isRtl(el)` | Arrow keys or scroll maths depend on reading direction | One answer for every component; also works in tests. |
| `use-scroll-fade.ts` — `useScrollFade(ref)` | A row scrolls sideways and uses `.ds-scroll-fade` | Marks which edges have more, for browsers without scroll-driven animation. |
| `use-scroll-row.ts` — `useScrollRow()` | A row scrolls on some screens and fits on others | Ref and `overflows`: make the row a tab stop only while it scrolls. Also marks the edges for `.ds-scroll-fade`. |
| `reduced-motion.ts` — `prefersReducedMotion()` | Script moves something (`scrollTo`) | CSS can't stop a scroll that script asks for. |
| `reveal-in-row.ts` — `revealInRow(row, item)` | The chosen item in a scrolling row must come into view | `scrollIntoView` would move the page too. |
| `use-scroll-body.ts` — `useScrollBody()` | The middle of a dialog scrolls | Makes long plain text scrollable from the keyboard, and marks the edges for `.ds-scroll-fade--y`. |
| `dialog-opener.ts` — `focusOnOpen(event)` | A dialog opens (`onOpenAutoFocus`) | Keyboard: first control. Touch: the panel, so the phone keyboard stays down. Mouse: the panel, unless a text field comes first. |
| `use-keyboard-inset.ts` — `useKeyboardInset()` | Something fixed must clear the phone keyboard | Ref for the backdrop. Publishes `--keyboard-top` and `--keyboard-inset` on `<html>`. |
| `browser-edge.tsx` — `<BrowserEdge />` | A component can fill the top edge of the screen | First child. The phone browser's own bar takes the component's color (playbook `09`, The Top Edge). |
| `use-sheet-drag.ts` — `useSheetDrag(onClose)` | A bottom sheet has a handle | Handlers for the header: follows the finger, closes past a quarter or on a flick. |
| `overlay-close.css` — `.ds-overlay-close` | An overlay needs a × | One look and a 44px tap area for Modal, Drawer, Popover, Toast and Alert. |
| `action-button.tsx` — `<ActionButton action>` | A message offers a next step | `{ label, href }` is a link, `{ label, onClick }` a button. Alert and EmptyState share it, so neither can offer a "Clear filters" that is only a link. |
| `use-stable-callback.ts` — `useStableCallback(fn)` | A handler goes to `memo` children | Inline arrows would defeat the memo. |

---

## CSS Patterns

### BEM with `ds-` namespace

```
.ds-{component}                ← root
.ds-{component}--{variant}     ← variant modifier
.ds-{component}--{state}       ← state modifier
.ds-{component}__{part}        ← child element
```

### Class assembly — always this pattern

```tsx
// ✅ Array + filter
const classes = [
  'ds-button',
  `ds-button--${variant}`,
  `ds-button--${size}`,
  loading && 'ds-button--loading',
  className,
].filter(Boolean).join(' ')

// ❌ Never template literals for conditional classes
const classes = `ds-button ds-button--${variant}${loading ? ' ds-button--loading' : ''}`
```

### Component token scoping

Each component declares tokens on its root class — the "knobs" consumers can turn:

```css
.ds-button {
  --button-radius:      var(--radius-md);
  --button-font-weight: var(--font-weight-medium);
  border-radius: var(--button-radius);
  font-weight: var(--button-font-weight);
}
```

### `font-family` inheritance

Declare once on root. Children inherit. **Exception:** Radix Portal content (Select, Modal, Drawer, Popover, Tooltip, DropdownMenu) renders at `document.body` — must declare `font-family` explicitly.

```css
/* Root — declare once */
.ds-input-root { font-family: var(--font-family-body); }

/* Portalled content — must be explicit */
.ds-select-item { font-family: var(--font-family-body); }
```

### Transition shorthand

```css
/* ✅ */  transition: background-color var(--transition-fast);
/* ✅ */  transition: transform var(--transition-duration-slow) var(--transition-easing-emphasized);
/* ❌ */  transition: background-color 100ms cubic-bezier(0.4, 0, 0.2, 1);
```

### Hover, disabled, hit areas

```css
/* Hover only where a pointer hovers — touch keeps :hover after a tap */
@media (hover: hover) {
  .ds-x:hover:not(:disabled):not([aria-disabled='true']) { background-color: var(--color-secondary-hover); }
}

/* One fade, on the control (and its inline label) — never on the hint */
.ds-x:disabled,
.ds-x[aria-disabled='true'] { opacity: var(--opacity-medium); cursor: not-allowed; }

/* Grow the hit zone invisibly, outward; the visible size stays on the φ ladder.
   The element needs position: relative. Isolated control: no media guard.
   Controls with close neighbours: wrap in @media (pointer: coarse). */
.ds-x::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: max(100%, var(--size-hit-area));
  height: max(100%, var(--size-hit-area));
  transform: translate(-50%, -50%);
}
```

Which hit-area pattern fits (isolated, adjacent, flush-stacked, inline) is in `07-lessons-learned.md#hit-area-selection`.

### Where `check-css` draws the line

`packages/components/scripts/check-css.mjs` runs in `pnpm lint` and fails on: undefined `var()`, component tokens nothing reads, raw values (colours, lengths, durations, curves, bare z-index/font-weight/opacity/line-height/scale numbers), `!important` outside reduced-motion, `@media` widths that aren't the breakpoint tokens (640/768/1024/1280, or one less for `max-width`), ungated `:hover`, and `text-box-trim: both` or any trim on a native input. Its header lists the allowed exceptions (0, %, `fr`, `deg`, viewport units, `1em`/`1lh`/`1cap`, the 0.05em optical nudge, the visually-hidden 1px pattern, `@container` lengths, and named per-file one-offs). Media queries can't read custom properties, so write the raw width with a comment: `/* @breakpoint-md = 768px */`.

---

## No Overrides Rule

**Block components must never override a primitive's internal CSS classes.**

### What counts as an override

Any CSS in a composed component that targets a primitive's internal class:

```css
/* ❌ NEVER — reaching into Accordion internals from CookieConsent */
.ds-cookie-consent__preferences .ds-accordion__trigger { padding: var(--spacing-1) 0; }
.ds-cookie-consent__preferences .ds-accordion__item:first-child { border-top: none; }
```

### What to do instead

1. **Identify the gap** — what doesn't the primitive support?
2. **Update the primitive** — add a prop, variant, or smarter default
3. **Use the new API** with zero overrides

| Need | ❌ Override | ✅ Fix primitive |
|------|-----------|-----------------|
| Accordion without outer borders | `.parent .ds-accordion__item:first-child { border-top: none }` | Add `flush` prop |
| Switch at the far end of a settings row | `.parent .ds-switch-root { flex-direction: row-reverse }` | Add a `labelPosition="start"` prop |
| Accordion header leaks h3 styles | `.parent .ds-accordion__header { margin: 0 }` | Add `font-size: inherit` in primitive CSS |

### What IS allowed in block component CSS

- Layout rules for the block's own elements (flex, grid, gap on `.ds-cookie-consent__*`)
- Block-specific styles (typography on block's own class)
- Generic child selectors for layout (`.ds-cookie-consent__actions > *`)
- Responsive rules for the block's own elements

---

## Optical Text Centering

Text in fixed-height controls (buttons, badges, tags, select triggers, tabs) looks slightly high because browsers centre the em box, not the visible letters. The fix, on the element that owns the line of text:

```css
.ds-x {
  text-box-trim: trim-both;          /* not `both`: that is invalid and silently ignored */
  text-box-edge: cap alphabetic;
}
```

- **No fallback nudge.** Older browsers land within half a pixel of this without one; the old `translateY(0.05em)` made them worse ([decision](./06-decisions-log.md#no-nudge-for-browsers-without-text-box-trim)).
- **Never on native inputs** (it clips the tails off y, p and g) **or table cells** (rows lose height). Not on body text.
- It has no effect on a flex container's own box; put it on the text.
- `check-css` rejects `both`, and any trim on an input.

---

## List Divider Convention

**Inner-only dividers — the default for all list-style components.** No border above the first item, no border below the last. Dividers only between siblings.

Applies to: Accordion items, cart line items, and any vertical list with dividers.

```css
.ds-{component}__item { border-bottom: var(--border-width-sm) solid var(--color-border-subtle); }
.ds-{component}__item:last-child { border-bottom: none; }
```

No `border-top` on first item. Use CSS `:last-child`, not JavaScript.

**Rules vs edges:** a line *between* pieces of content — list rows, header/footer and section rules, table rows, menu separators — uses `--color-border-subtle`. The edge of a box (card, popover, menu panel, modal, drawer, pill) uses `--color-border`. So does a **scroll edge** — a pinned header or footer that content scrolls beneath (CartDrawer footer, PredictiveSearch footer): on the quiet hairline, a half-hidden row reads as clipped rather than scrolled. See `03-tokens.md` → Boundary roles.

The `bordered` accordion variant wraps in a panel with its own border + radius — inner dividers nest cleanly inside the container border.

---

## Optimal Reading Width (65 characters)

All body/paragraph text: `max-width: var(--measure-reading)` (65 characters). Typographic sweet spot (Bringhurst 45–75 range). `.ds-text` uses `min(100%, var(--measure-reading))` so a long word can't push a narrow column sideways.

**Applied to:** `.ds-text` (so every `<Text>`), the Alert body, the Footer tagline, and the `.ds-readable-width` utility for anything else.

**NOT applied to:** Headings (run wider), captions, labels, buttons, badges, single-line text.

**Written in `em`, never `ch`** — `--measure-reading` is 65 × `--measure-character` (0.6em, one character of IBM Plex Sans), so it follows the text size but not the font that happens to be showing. `ch` did follow the font, which is why text re-wrapped when the web font arrived (see 03-tokens.md → Measures). Never `px`.

**If body text renders wider than 65 characters anywhere, it's a bug.**

---

## Focus Management

```css
/* ✅ Replace the default outline with the token ring + a transparent outline */
.ds-button { outline: none; }
.ds-button:focus-visible {
  box-shadow: var(--focus-ring);
  /* paints nothing normally; Windows High Contrast drops box-shadow and shows this */
  outline: var(--border-width-lg) solid transparent;
  outline-offset: var(--border-width-lg);
}

/* ❌ Never — keyboard users lose focus visibility */
.ds-button:focus { outline: none; }
```

Use `:focus-visible` not `:focus`. Keyboard users see the ring, mouse users don't. Clipped or overlapped elements, Radix list highlights and sticky headers have their own rules — see `14-accessibility.md` → Focus.

### Focus ring tokens

```css
.ds-button:focus-visible { box-shadow: var(--focus-ring); }
.ds-button--primary:focus-visible { box-shadow: var(--shadow-sm), var(--focus-ring); }
.ds-accordion__trigger:focus-visible { box-shadow: var(--focus-ring-inset); }
.ds-input-wrapper:focus-within { border-color: var(--color-primary); box-shadow: var(--focus-ring-field); } /* boxes you type in */
```

Never write the ring's shadow expression directly — always use the composite token.

`tokens.css` also has a global `*:focus-visible` outline for elements no component styles.

---

## Accessibility Requirements by Component Type

### Button
- `type="button"` by default (pass `type="submit"` explicitly for submit buttons)
- `disabled` → native `disabled`; `loading` → `aria-disabled` + `aria-busy`, stays focusable, full strength (no fade), activation swallowed
- `iconOnly` needs `aria-label` (dev warning otherwise)
- Spinner gets `aria-hidden="true"`

### Form controls (Input, Textarea, Select, Checkbox, RadioGroup, Switch)
- **Label, hint and error come from `internal/field.tsx`.** `fieldLabel(required)` is the label's class, with the red star. `fieldMessage({ id, hint, error, describedBy })` renders the hint, or the error in its place (icon, `role="alert"`), and returns the `aria-describedby` that matches what is on screen. Never write these again in a component.
- `aria-invalid` on the control when there is an error. A visible label is linked with `htmlFor`/`id` (Radix Select: `aria-labelledby`).
- **Checkbox, radio option and switch share `internal/choice.css`.** One grid: control, label, message under the label. The label covers the whole block, hint included, so all of it is one tap area; on touch the block grows to 44px on the outside, which keeps the hint against its own label.
- **On touch, `sm` choices are drawn at `md`.** 13px boxes are too small to see under a thumb.
- **RadioGroup `variant="card"`** for choices that deserve room (shipping, payment), with `detail` for the price. **Switch `labelPosition="start"`** for a list of settings.

### Input
- **The wrapper is the box; the input inside is bare.** Border, background, height and focus edge belong to `.ds-input-wrapper`, so an icon or unit takes its own room and never covers the value. A press on the icon or unit focuses the field.
- `className` and `ref` go to the `<input>`.
- Browser-drawn parts are restyled in one place: autofill colour, number arrows (hidden), date icon, file button.
- Set `type`, `autoComplete` and `inputMode` so the phone shows the right keyboard and offers the saved address (see the "In a delivery form" story).

### Typography
- `Heading` renders `h1`–`h4` via `as` (default `h2`). There is **no `level` prop** — an unknown prop becomes an HTML attribute and you silently get `<h2>`.
- **Semantic level ≠ visual size.** `as` controls the element, `size` (`xl` | `2xl` | `3xl` | `4xl`) the visual scale; `display` makes it a headline: Ancizar Serif on the display scale, for page and section titles (see [Which Face Goes Where](03-tokens.md#which-face-goes-where)). `<Heading as="h1" size="2xl">` is correct for an h1 in a narrow column. There is no size below `xl` yet (open item in `12`).
- Heading supports `weight` (normal, medium, semibold, bold; default semibold), `muted` and `truncate`.
- `Text`: `as` (`p` default, `span`, `div`, `label`, `strong`, `em`), `size` (`xs`–`xl`), `weight`, `muted`, `truncate`/`lineClamp`.

### Typography token mapping

Sizes are the desktop maximum; `base` and up shrink with the screen (`03` → Type Scales).

| Element | Size | Weight | Line Height | Letter Spacing |
|---------|------|--------|-------------|----------------|
| Heading h1 (4xl) | 54px | semibold | tight (1.15) | tight |
| Heading h2 (3xl) | 42px | semibold | tight | tight |
| Heading h3 (2xl) | 33px | semibold | tight | normal |
| Heading h4 (xl) | 26px | semibold | tight | normal |
| Text xl | 26px | normal | snug (1.382) | normal |
| Text lg | 20px | normal | snug (1.382) | normal |
| Text base | 16px | normal | normal (1.5) | normal |
| Text sm | 14px | normal | normal (1.5) | normal |
| Caption | 12px | normal | normal (1.5) | normal |
| Code | 0.9em | normal | inherited | normal |

### Modal (Radix Dialog)
- Focus trapped inside. Lands by how it was opened (`focusOnOpen`), returns to the opener on close (both in `dialog-opener.ts`).
- `role="dialog"`, `aria-labelledby`, `aria-describedby`
- `Escape` closes

### Select (Radix Select)
- `aria-expanded`, `aria-haspopup="listbox"`; named by its label through `aria-labelledby` (or `aria-label` when there's no visible label)
- Arrow keys navigate, Enter/Space select, Escape closes; the highlighted row draws its ring with `[data-highlighted]:focus-visible:not(:hover)`, so a list opened by touch does not look as if its first row were chosen

### Universal
- All icons: `aria-hidden="true"` (decorative) or `aria-label`
- Disabled: `opacity: var(--opacity-medium)` on the control only (see Rule 9)
- Color is never the only state indicator — also use icons, text, or borders

---

## Testing Every Component

Minimum test coverage — no exceptions:

1. Renders without crashing
2. Correct HTML element rendered
3. `asChild` renders child element (if applicable)
4. Disabled state behavior
5. User interaction (click/keyboard)
6. `axe` no accessibility violations
7. Every bug fixed gets a regression test that fails without the fix
8. Dev warnings: assert with a `console.warn` spy, and call `resetDevWarnings()` between tests

```tsx
it('has no accessibility violations', async () => {
  const { container } = render(<Button>Click me</Button>)
  expect(await axe(container)).toHaveNoViolations()
})
```

---

## Story Conventions

- Component Story Format, typed with `Meta`/`StoryObj` from `@storybook/react` (installed in the workbench only — no Storybook app)
- One story per meaningful state, in the order you want to review them (the workbench reads source order)
- Use `render` for complex layouts (multiple components side by side)
- Inline styles in stories are layout only and use token references: `gap: 'var(--spacing-3)'`, `maxWidth: 'var(--size-content-sm)'` — not `'12px'`/`'640px'`
- Stories must type-check: `pnpm --filter @ds/workbench typecheck` compiles every `*.stories.tsx`

---

## Workbench Standards

`apps/workbench` renders every story directly, so **stories are the specimens we review**. The docs site (`apps/docs`) shows the same stories, so a state is written once; see `05-workflows.md` → Step 8.

- **Nothing else moves when a control is used** (see [Nothing Moves Unless You Asked It To](./06-decisions-log.md#nothing-moves-unless-you-asked-it-to)). Text that changes keeps the width of its longest version, a row that comes and goes keeps its height, and a loading button keeps its size. After touching a component, run `pnpm --filter @ds/workbench audit:shift --only=<component>` and read the list.
- **One story per meaningful state, in reading order.** The workbench lists states in file order: default first, then variants, sizes, states (disabled, loading, error), then edge cases.
- **Include the edge cases you'd want to eyeball** — long labels, empty, many items. The workbench's *Long text* and *RTL* modes stress every story automatically; don't write a story just to double a label.
- **Stories that open overlays on mount** (a banner, a toast) are shown one at a time — add the component id to `SOLO` in `apps/workbench/src/lib/catalog.ts`.
- **Give the meta a one-line description** (`parameters.docs.description.component`); the workbench shows it under the title, and the docs site uses it on the overview. Plain language: people who don't write code read it.
- **A comment above a story is shown to visitors** in the docs, under the example's name. Write it in plain words; one with `code` in it goes to "For developers". Use `//` for notes to ourselves.
- **Use the shared catalogue for products**: `PRODUCTS`, `PHOTOS`, `WIDE` and `FEATURES` in `src/story-fixtures.ts`. Names, prices and specs match the shop. The pictures are drawings (`src/story-drawings.ts`), not product photos.
- **`layout`** says how a story sits: `padded` fills the width, `centered` keeps its own size, `fullscreen` touches the edges.
- **Non-story sheets** (foundations, line-ups, store pages) live in `apps/workbench/src/specimens/`, use `<Heading>`/`<Text>`, and never restyle components.

### Review checklist (in the workbench)

Phone first, then Desktop. Light, then Dark (or *Both*). Toggle *Long text* and *RTL*. Tab through with the keyboard. Run *Check accessibility*. Mark *Looks good* or *Needs work* with a note.

### Foundation sheets

The workbench's Foundations group (Colors with live contrast in the frame's theme, Type scale, Space/radius/shadow, Motion) and Consistency line-ups (control sizes, status colors, form states) show tokens visually. When a token category is added, add it to the matching sheet in `apps/workbench/src/specimens/`.

---

## Component List

The current list, grouped the way the workbench shows it, is in `01-planning.md` → "Components". Each component's props are documented in JSDoc in its `.tsx`, and its stories show every state.

---

## Responsive Component Patterns

### CSS-based collapse (Breadcrumb)
All items in DOM, CSS hides/shows at breakpoints: no layout shift. Whatever is hidden needs a way back: the "…" is a button that opens the rest.

### Scroll-snap carousel
Native CSS `scroll-snap-type: x mandatory`. Native touch physics, no gesture library. Edges dissolve with `.ds-scroll-fade` / `.ds-scroll-fade-item` (`03` → Scroll Fade Utility).

### Primary-first button stacking (CookieConsent)
Mobile: buttons stack vertically, primary buttons promoted via `order: -1`. DOM order stays secondary→primary (correct for desktop left-to-right). Generalizes to any action bar.

### CSS order swap (FeatureBlock)
Alternating layouts via the `order` property, from 768px. DOM stays image→text, only the visual order changes.

---

## Cookie Consent — Copy & Structure

**Tone:** Conversational, no legalese.

**Banner:** "We Use Cookies" heading. Three buttons: Manage Preferences (secondary) · Decline All (primary) · Accept All (primary). Declining must look as easy as accepting (`06` → "Cookie Banner: Decline and Accept Are the Same Button").

**Category defaults:** Strictly Necessary is always on, with a disabled toggle. Every optional category starts **off**; a pre-ticked box is not consent in the EU/UK.

Each category has `learnMoreHref` for per-category privacy policy links.

**Mobile:** Decline and Accept share a row, the same width; Manage Preferences goes below.

**Placement:** a card with a gap around it, not a full-width bar. The page beside it stays clickable, and toasts sit above it (`--cookie-consent-height`).

---

## Store Page Conventions (workbench)

The eight store pages in `apps/workbench/src/specimens/pages/` follow these rules:

- **BEM classes:** today `.ds-homepage__hero`, `.ds-pdp__details` (renaming demo classes to a `wb-` prefix, so they can't be mistaken for library classes, is an open item in `12`)
- **Layout grid system:** `.ds-page-container`, `.ds-layout`, `.ds-section` — see `09-layout-grid.md`
- **Section spacing:** `--spacing-16` (64px) between major sections via `.ds-section`
- **Component internals:** Standard 4px grid (`--spacing-1` through `--spacing-8`)
- **Typography:** Always `<Heading>` and `<Text>`, never raw tags
- **Icons:** exported from `@ds/components` (`packages/components/src/icon/icons.tsx`) — no icon library
- **Link-buttons:** `<Button asChild><a href="...">Label</a></Button>`, not `onClick` navigation
- **Prices in cents:** 4800 = $48.00. Pass cents to components (they format internally). The demo data's `formatPrice()` (en-US only) is for page copy, not components.
- **Sample photos:** drawn SVG data URLs via `makeDrawing(name, backdrop, ratio)` — brand tones, nothing loaded from the network
- **Responsive breakpoints:** 640px (sm), 768px (md), 1024px (lg), 1280px (xl)

### Page-level CSS rules

- **Pages handle composition only** — grid placement, section ordering, content arrangement
- **Pages never override component styles** — no page CSS targeting `.ds-button`, `.ds-accordion__trigger`, etc.
- **All values from tokens** — no hardcoded px or hex in page CSS

### Shared data layer

`apps/workbench/src/specimens/data/products.ts` (and `drawings.ts` for `makeDrawing()`):
- `Product` interface with `id`, `name`, `price` (cents), `compareAtPrice`, `image`, `category`, `badge`, `description`
- `PRODUCTS` — mock products with earthy SVG placeholders
- `formatPrice(cents, currency)` — demo-only `Intl.NumberFormat` formatter

---

## Site-Level Layout Components

Store pages in the workbench are wrapped by `PageChrome` (`apps/workbench/src/specimens/pages/PageChrome.tsx`): the real `Header` (sticky) + `main.ds-page-container` + `Footer`. Links inside use in-frame routes (`#/page/examples/cart`) so clicking through the store switches every frame.

### Header
From 1024px: logo, links, search (`searchHref`), theme (`showThemeToggle`), cart. Below that the links are in a menu, a Drawer with the logo at the top; on phones search and theme are at its foot, with `menuLinks` under them. The cart and search are real links; `onCartClick` / `onSearchClick` can call `preventDefault()` and open a panel. The cart carries `data-motion-cart-target`. `sticky` publishes `--sticky-header-height` and `scroll-padding-top` so focus never hides under it. Ships the skip link.

### Footer
Brand block + link columns + bottom bar (copyright, legal links). On phones the brand takes a full row with the link columns two across below it, a last odd column takes the whole row, and the copyright comes last; `2fr` + three columns from 768px, the 12-column grid from 1024px (5–6 columns put the brand on its own row). Headings and text use `<Heading>`/`<Text>`. `newsletter` is a slot for a form; `socialLinks` take their icons from you, since brand marks are not in the icon set.

Dark mode: logo `filter: invert(1)`, all colors via CSS custom properties.
