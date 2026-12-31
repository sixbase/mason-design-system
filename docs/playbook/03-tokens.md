# 03 — Design Tokens

> The most important part of the system. Everything else builds on top of this.

---

## Rules — Non-Negotiable

1. **Every visual value must come from a token.** No hex codes, no pixel values, no raw numbers in component or page CSS. If the token doesn't exist, flag it as a gap — do not invent a value.
2. **All scales derive from the golden ratio (φ).** When adding a new token or scale, derive it from φ, 1/φ, fractional powers of φ, or the Fibonacci sequence. See the math reference below.
3. **Semantic tokens are what components use.** Components never reference primitives directly except in documented edge cases (see Known Gaps below). If a semantic token doesn't exist for your need, add one — don't reach for the primitive.
4. **Token renames require a full codebase grep.** CSS variables fail silently. `var(--old-name)` resolves to `initial` with no error. Always `grep -r "old-name" .` before and after renaming. `check-css` (in `pnpm lint`) catches undefined `var()` in component CSS only — not in workbench or storefront CSS.
5. **Two spacing scales, two scopes.** Standard 4px grid (`--spacing-*`) is the default for all spacing: component internals, element-to-element gaps, section rhythm, and any "I need some space here" situation. Section rhythm uses `--spacing-16` (64px) via `.ds-section`. Phi scale (`--spacing-phi-*`) is reserved for proportional layout relationships where the mathematical relationship to φ is the actual design intent — sidebar-to-content ratios, aspect ratio approximations, layout split proportions. Never mix scales within the same component. See "Phi vs Standard Spacing" below for detailed rules.
6. **Never use `color-mix(… %, transparent)` for elements that need WCAG contrast.** The math makes it impossible to reach 3:1 or 4.5:1 at low percentages. Use solid primitive references (typically 50-shade for backgrounds, 600+ for borders/text). See Common Mistakes below.
7. **Disabled states use `opacity: var(--opacity-medium)`.** Never hardcode `opacity: 0.5`.
8. **Timing uses tokens.** Write `var(--transition-fast)` (or a `--transition-duration-*` + `--transition-easing-*` pair), never raw `100ms cubic-bezier(…)`. `check-css` enforces it.

---

## Common Mistakes — Read Before Working With Tokens

| Mistake | What Happens | Correct Approach |
|---------|-------------|-----------------|
| Raw hex/px in CSS | Inconsistency, dark mode breaks, no single source of truth | Always `var(--token-name)` |
| `color-mix(… 8%, transparent)` for badge backgrounds | Near-invisible, fails WCAG contrast | Use solid primitive (e.g., `--color-sage-50`) |
| `color-mix(… %, transparent)` for borders | Can't reach 3:1 non-text contrast | Use 600-shade semantic or primitive token |
| Reaching for primitive in component CSS | Dark mode breaks unless you add manual `.dark` override | Use semantic token; extend semantic layer if gap exists |
| Renaming token without grep | Silent failure — `var(--old-name)` resolves to `initial` | `grep -r "old-name" .` before AND after rename |
| Hardcoding `opacity: 0.5` for disabled | Doesn't use φ-derived value, inconsistent | `opacity: var(--opacity-medium)` (0.382) |
| Writing raw duration + easing | Inconsistent timing, not φ-derived | `var(--transition-fast)` / `normal` / `slow` |
| Using `--spacing-phi-*` for "I need some space" | Phi tokens are for proportional relationships, not general spacing | Use `--spacing-*` for all general spacing; phi only for proportional layout math |

---

## Golden Ratio Foundation

Every numeric scale is derived from **φ = 1.618** and its inverse **1/φ = 0.618**. This is not ornamental — it encodes a mathematical relationship that appears at every level: within a component, between components, between sections, and across the full page.

### Why φ?

The human eye perceives proportions close to φ as balanced without being static. Equal ratios feel rigid; random ratios feel chaotic; φ-ratios feel resolved. For an editorial, premium ecommerce system the governing proportion needs to feel unhurried and considered.

### Math Reference Table

| Constant | Value | Role | Where Used |
|----------|-------|------|-----------|
| φ | 1.618 | Step ratio | Display type scale, transition timing multiplier |
| √φ | 1.272 | Step ratio | Default type scale, control height progression |
| φ^(1/3) | 1.175 | Step ratio | Tight type scale |
| 1/φ | 0.618 | Contraction | Opacity "high", layout minor column |
| (1/φ)² | 0.382 | Contraction | Opacity "medium", layout minor split, disabled state |
| (1/φ)³ | 0.236 | Contraction | Opacity "low" |
| (1/φ)⁴ | 0.146 | Contraction | Opacity "subtle" |
| (1/φ)⁵ | 0.09 | Contraction | Opacity "ghost" |
| Fibonacci | 1,1,2,3,5,8,13,21,34,55,89 | Integer φ | Radius, spacing (phi scale), shadow blur, control heights |

### Decision Rule

When choosing between candidate values for any new token:
1. **Check if a Fibonacci number fits.** If yes, use it.
2. **Check if φ × the previous step fits.** If yes, use it.
3. **If neither fits cleanly, prefer the value closer to φ** and document the deviation.

### Fractal Coherence Principle

The same ratio appears at every scale level simultaneously:
- Inner padding × φ ≈ outer margin
- Component gap × φ ≈ section gap
- Section gap × φ ≈ page gap
- Minor column (38.2%) × φ ≈ major column (61.8%)

This creates layouts where the eye moves naturally from detail to structure to page without abrupt visual transitions.

---

## What Are Design Tokens?

Design tokens are named values for every visual decision. Instead of `color: #342F2A`, write `color: var(--color-primary)`. The hex lives in one place and flows everywhere.

The source of truth is: **`packages/tokens/src/tokens.json`**

---

## The 3-Tier Architecture

```
Tier 1: Primitive tokens   →  raw named values    (the paint store)
Tier 2: Semantic tokens    →  intent-mapped        (the design spec)
Tier 3: Component tokens   →  scoped overrides     (the sticky note)
```

### When to use which tier

| Situation | Use This Tier | Example |
|-----------|--------------|---------|
| Building a component's styles | **Semantic** (Tier 2) | `color: var(--color-primary)` |
| Defining a component-scoped default | **Component** (Tier 3) | `--button-radius: var(--radius-md)` |
| Consumer wants to override one component | **Component** (Tier 3) | `.my-app .ds-button { --button-radius: var(--radius-full) }` |
| Semantic token doesn't exist for your need | **Add a semantic token** | Don't reach for a primitive — extend the semantic layer |
| Edge case: a11y requires a specific shade | **Primitive** (Tier 1) with documented reason + dark mode override | `color: var(--color-stone-600)` + `.dark` block |

### Tier 1: Primitive Tokens

Raw values named by **scale**, not intent.

```json
// packages/tokens/src/tokens.json → primitive.color
"stone": {
  "0":   "#FFFFFF",
  "50":  "#FAF9F7",   // warm parchment
  "100": "#F2F0EB",
  "200": "#E3DED6",
  "300": "#C8C2B8",
  "400": "#A59E94",
  "500": "#847D73",   // mid-grey
  "600": "#675F56",
  "700": "#4E473F",
  "800": "#342F2A",   // primary button (light mode)
  "850": "#2C2823",   // dark mode: menus, popovers, toasts
  "875": "#25211D",   // dark mode: cards, panels, dialogs
  "900": "#1F1C18",
  "950": "#131010"    // near-black
}
```

**Complete palettes:**

| Palette | Personality | Used For | Semantic Mapping |
|---------|-------------|----------|-----------------|
| `stone` | Warm neutral greys | Primary, backgrounds, text, borders | `--color-primary`, `--color-background`, `--color-foreground`, `--color-border` |
| `brick` | Muted terracotta red | Destructive / error states | `--color-destructive` |
| `sage` | Earthy green | Success states | `--color-success` |
| `amber` | Warm yellow-gold | Warning states | `--color-warning` |
| `slate` | Cool blue-grey | Info / informational states | `--color-info` |

**Why named palettes instead of `gray`?** Personality (stone = warm, gray = nothing), avoids Tailwind naming collisions, easier to find the right value.

**Ramp structure:** All five palettes carry the same 12 steps: `0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950`. Stone has two more, `850` and `875`, for raised surfaces in dark mode. The accent ramps' original 6 anchors (50, 100, 400, 500, 600, 700) are the brand values and are unchanged; the other 6 steps per accent were derived in OKLCH against stone's lightness curve as the tonal spine, so any accent step sits at the same perceived depth as the same stone step. Hue is held constant within each ramp; chroma tapers toward both ends so ramps converge on the stone backgrounds — step 0 is a barely-tinted wash one breath off white, and the 900/950 steps are quiet tinted near-blacks that sit beside `stone.950` in dark mode. The generator is `packages/tokens/scripts/generate-ramps.mjs`. Guaranteed properties: monotonic lightness per ramp; `600` on white ≥ 4.5:1; `300` on `stone.950` ≥ 9:1 (dark-mode text headroom).

### Tier 2: Semantic Tokens

Map primitives to **purpose**. Components use this layer. Dark mode swaps this layer without touching components.

```json
"primary":              { "$value": "{primitive.color.stone.800}" },
"primary-hover":        { "$value": "{primitive.color.stone.900}" },
"primary-foreground":   { "$value": "{primitive.color.stone.0}" },
"background":           { "$value": "{primitive.color.stone.50}" },
"foreground":           { "$value": "{primitive.color.stone.950}" }
```

**Naming contract:** Semantic tokens come in pairs where applicable:
- `--color-primary` = background/fill color
- `--color-primary-foreground` = text color on top of primary

Both sides of the contrast pair are defined together — illegible text is impossible if you follow this pattern.

**Complete semantic color set** (defined per mode in `tokens.json` under `semantic.color.light` / `semantic.color.dark` — 40 tokens each. The build fails if the two modes list different names, or if a `color-mix()` names a `--color-*` token that doesn't exist — always add both):
```
--color-background           --color-background-subtle      --color-background-surface     --color-background-raised
--color-foreground           --color-foreground-secondary   --color-foreground-subtle    --color-foreground-muted
--color-border-subtle        --color-border                 --color-border-strong        --color-border-control
--color-border-raised        --color-{success,warning,destructive,info}-border
--color-primary              --color-primary-hover          --color-primary-active       --color-primary-foreground
--color-secondary            --color-secondary-hover        --color-secondary-active     --color-secondary-foreground
--color-destructive          --color-destructive-hover      --color-destructive-active   --color-destructive-foreground   --color-destructive-subtle
--color-success              --color-success-subtle         --color-success-foreground
--color-warning              --color-warning-subtle         --color-warning-foreground
--color-info                 --color-info-subtle            --color-info-foreground
--color-focus-ring
--color-overlay              (composite, not in the 40: stone-950 at 38.2% light / 61.8% dark)
```

**Text tone roles — the contrast contract (light mode, on stone.50):**

| Token | Value | Contrast | Permitted use |
|-------|-------|----------|---------------|
| `--color-foreground` | stone.950 | 17.99:1 | Primary text |
| `--color-foreground-secondary` | stone.600 | 5.96:1 | **The floor for any normal-size readable text** — hints, captions, placeholders, meta, supporting copy |
| `--color-foreground-subtle` | stone.500 | 3.87:1 | Large text (≥24px, or ≥18.7px bold) and non-text UI glyphs (chevrons, separators) only — passes 3:1, fails 4.5:1 |
| `--color-foreground-muted` | stone.400 | 2.52:1 | Disabled and decorative elements only (WCAG-exempt) — never readable text, never state-bearing glyphs |

Dark mode (on stone.950): foreground stone.50 (17.99:1) · secondary stone.300 (10.70:1) · subtle stone.500 (4.65:1; 3.93 on surface, 3.60 on raised) · muted stone.600 (3.02:1).

**Surface roles:** `--color-background` is the page, `-subtle` a tinted area, `-surface` cards, panels and dialogs, `-raised` menus, popovers and toasts. In light mode surface and raised are both white and shadows separate them; in dark mode each is a step lighter (stone.950 → 875 → 850), because a shadow alone barely shows on a near-black page.

**Boundary roles — the non-text contract (WCAG 1.4.11 needs 3:1):**

| Token | Light | Dark | Permitted use |
|-------|-------|------|---------------|
| `--color-border-subtle` | stone.950 at 5.57% (φ⁻⁶), translucent — 1.12:1 on bg, subtle and surface alike | stone.50 at 5.57% — 1.13:1 on bg, 1.17 on surface | Dividers — rules *between* content: the Divider component, list rows, header/footer and section rules, table rows, menu separators, the tabs baseline. Translucent so one line keeps the same weight on every background. Decorative only |
| `--color-border` | stone.200 (1.3:1) | stone.800 | Decorative edges of boxes — cards, popovers, menu and select panels, modals, drawers, pills, swatches — tracks, and scroll edges (a pinned footer that content scrolls beneath). Rules between content use `--color-border-subtle`. **Never the only boundary of a form control** |
| `--color-border-strong` | stone.300 (1.7:1) | stone.700 | Emphasis dividers, hover borders |
| `--color-border-raised` | stone.800 at 14.6% (φ⁻⁴), translucent | stone.200 at 23.6% (φ⁻³) | The edge inside every `--elevation-*`. Do not use it as a border: the elevation already draws it |
| `--color-border-control` | 38.2% stone.400 + 61.8% stone.500 = `#918A80` (3.24:1 on bg, 3.00 on subtle, 3.41 on surface) | 61.8% stone.500 + 38.2% stone.600 (3.98:1 on bg, 3.36 on surface, 3.08 on raised) | The resting boundary of Input, Textarea, Select, Checkbox, Radio, Switch-off track — anything a user must find to operate |
| `--color-{status}-border` | the 200 step (1.3–1.5:1) | the 800 step | The pale edge of a status badge or tint. Decorative: the label carries the meaning |

### Tier 3: Component Tokens

Scoped to the component's root class. Lets consumers override without touching globals.

```css
/* Component defines defaults */
.ds-button {
  --button-radius:      var(--radius-md);
  --button-font-weight: var(--font-weight-medium);
}

/* Consumer overrides cleanly — no !important, no specificity wars */
.my-app .ds-button {
  --button-radius: var(--radius-full);
}
```

---

## Known Semantic Token Gaps

Owner decisions on these are tracked in `12-audit-2026-09-25.md` → "Still open".

| Gap | Where it bites | Recommendation |
|-----|---------------|----------------|
| No ambient durations above 686ms | Skeleton, StockIndicator, ProgressBar and Spinner each multiply `--transition-duration-slowest` by hand | `--transition-duration-ambient: 1110ms` (686 × φ), `ambient-slow: 1796ms` |
| No compact measures | Popover 42, Tooltip 36, Tabs 22 characters (each `calc(n * var(--measure-character))`) | `--measure-compact`: 40 characters (65/φ), `--measure-label`: 25 (65/φ²) |
| `-foreground` means two things | "text on the solid fill" for destructive, "text on the tint" for success/warning/info | Rename in a major version: `*-on-solid` / `*-text` |

**Rule:** When you find a new gap, add it here AND add a decisions log entry. Don't silently use a primitive — document why the semantic layer doesn't cover it.

---

## Dark Mode

Implemented by overriding semantic tokens under `.dark` on `<html>`:

```css
:root, [data-theme="light"] {
  color-scheme: light;
  --color-background:  #FAF9F7;   /* stone.50 */
  --color-foreground:  #131010;   /* stone.950 */
  --color-primary:     #342F2A;   /* stone.800 */
}

.dark, [data-theme="dark"] {
  color-scheme: dark;
  --color-background:  #131010;
  --color-foreground:  #FAF9F7;
  --color-primary:     #E3DED6;
}
```

**To enable:** Add `class="dark"` (or `data-theme="dark"`) to `<html>` — or to any element, for a dark region. Components need zero dark-mode-specific code. The Header's theme toggle (`showThemeToggle`) flips `.dark` on `<html>` and remembers the choice in `localStorage` (`ds-theme`).

**In the workbench:** the toolbar's Theme control sets it per frame.

**Two more automatic modes:** `@media print` forces the light tokens on every theme; `@media (prefers-contrast: more)` strengthens every decorative border (status borders take the full status colour) and moves subtle and muted text up, one step in light and two in dark. Components need no changes.

**Dark mode + `color-mix`:** Mixing against `transparent` produces unpredictable results in dark mode. Mixing against `var(--color-background-subtle)` (an opaque dark color) works because both sides are opaque. The one deliberate exception is `--color-border-subtle`: a decorative hairline whose translucency is the point — it has to read the same over every surface.

**Composite tokens are emitted per mode.** `--focus-ring*` and `--color-overlay` are built from semantic colors, so `build-css.mjs` (`compositeBlock()`) writes them inside *both* the light and dark blocks. A custom property's `var()` references resolve where it is declared — declared once on `:root`, a nested `.dark` region (a dark promo band, a workbench frame) inherited the light ring. Each mode block also sets `color-scheme`, so native scrollbars and form widgets match the theme.

**Focus ring:** solid 2px `--color-focus-ring` outside a 2px gap in `--color-background` (8.7:1 light, 7.1:1 dark). Components pair `box-shadow: var(--focus-ring)` with `outline: var(--border-width-lg) solid transparent` so Windows High Contrast still paints a ring. **Boxes you type in** (Input, Textarea, Select, search, quantity) use `--focus-ring-field` instead, with `border-color: var(--color-primary)`: one solid 2px edge, because the outside ring made three lines around a box that already has a border. `--focus-ring-field-error` is the same in red. Full focus rules: `14-accessibility.md`.

**Overlay:** `--color-overlay` always darkens (stone-950 at 38.2% light / 61.8% dark). Don't build it from `--color-foreground`: that is near-white in dark mode and *lightens* the page behind a dialog.

---

## CSS Variable Naming Convention

```
--{category}-{subcategory?}-{modifier?}

--color-primary                  category: color, modifier: primary
--color-primary-hover            with state modifier
--color-primary-foreground       paired foreground
--font-size-sm                   category: font, subcategory: size, scale: sm
--spacing-4                      category: spacing, scale: 4 = 16px
--spacing-phi-13                 category: spacing, phi scale: Fib(13) × 2 = 26px
--shadow-md                      category: shadow, scale: md
--transition-fast                category: transition, shorthand
--radius-lg                      category: radius, scale: lg
--z-index-modal                  category: z-index, context: modal
--size-control-md                category: size, subcategory: control, scale: md
--size-content-xl                category: size, subcategory: content, scale: xl
--opacity-medium                 category: opacity, scale: medium (φ-derived)
--spacing-fluid-md               category: spacing, fluid scale: clamp() 26px→42px
--aspect-golden                  category: aspect, ratio: φ:1
--elevation-card                 category: elevation, surface: card (→ edge + var(--shadow-md))
--safe-area-bottom               category: safe-area, edge: bottom (env() inset)
--scale-press                    category: scale, interaction: pressed state
--measure-reading                category: measure, context: body-text line length
```

---

## All Token Scales — Complete Reference

### Type Scales

Three scales, each using a different fractional power of φ:

| Scale | CSS Prefix | Step Ratio | Use Case |
|-------|-----------|-----------|----------|
| **Tight** | `--font-size-tight-*` | φ^(1/3) ≈ 1.175 | Component UI text (see mapping below) |
| **Default** | `--font-size-*` | √φ ≈ 1.272 | Page content (see mapping below) |
| **Display** | `--font-size-display-*` | φ ≈ 1.618 | Marketing / editorial (see mapping below) |

**Default scale** (base 16px, √φ step):
```
xs   = 12px (0.75rem)    sm   = 14px (0.875rem)   base = 16px (1rem)
lg   = 20px (1.25rem)    xl   = 26px (1.625rem)    2xl  = 33px (2.0625rem)
3xl  = 42px (2.625rem)   4xl  = 54px (3.375rem)    5xl  = 68px (4.25rem)
```
Note: xs and sm anchored at 12px/14px (not strict φ values 10px/13px) for accessibility at small sizes.

**Body text is 16px on every screen.** `xs`, `sm` and `base` are fixed. `lg` to `5xl` are *fluid*: the
sizes above are what a 1200px screen gets, and they shrink smoothly, with no breakpoints, to these on a 375px phone:

| Token | Phone | Desktop | Emitted value |
|-------|-------|---------|---------------|
| `--font-size-lg` | 19px | 20px | `clamp(1.1875rem, 1.1591rem + 0.12vw, 1.25rem)` |
| `--font-size-xl` | 22px | 26px | `clamp(1.375rem, 1.2614rem + 0.48vw, 1.625rem)` |
| `--font-size-2xl` | 26px | 33px | `clamp(1.625rem, 1.4261rem + 0.85vw, 2.0625rem)` |
| `--font-size-3xl` | 30px | 42px | `clamp(1.875rem, 1.5341rem + 1.45vw, 2.625rem)` |
| `--font-size-4xl` | 36px | 54px | `clamp(2.25rem, 1.7386rem + 2.18vw, 3.375rem)` |
| `--font-size-5xl` | 42px | 68px | `clamp(2.625rem, 1.8864rem + 3.15vw, 4.25rem)` |

The phone sizes are the tight scale's own steps (19, 22, 26, 30, 36), so a phone reads as one family of
sizes. Components consume these tokens, so do not re-declare `font-size` at breakpoints.

**Tight scale** (base 16px, φ^(1/3) step):
```
tight-2xs = 10px   tight-xs = 12px    tight-sm = 14px    tight-base = 16px
tight-lg  = 19px   tight-xl = 22px    tight-2xl = 26px   tight-3xl = 30px   tight-4xl = 36px
```

**Display scale** (base 16px, φ step):
```
display-xs = 10px    display-sm = 16px
display-md = 26px    display-lg = 42px   display-xl = 68px   display-2xl = 110px
```

**Display scale is fluid too**, over the same 375–1200px range. `display-xs` and `display-sm` stay fixed.
A phone gets a gentler step between sizes than a computer: a headline has to fit two or three words on a line.

| Token | Phone | Desktop | Emitted value |
|-------|-------|---------|---------------|
| `--font-size-display-md` | 22px | 26px | `clamp(1.375rem, 1.2614rem + 0.48vw, 1.625rem)` |
| `--font-size-display-lg` | 28px | 42px | `clamp(1.75rem, 1.3523rem + 1.70vw, 2.625rem)` |
| `--font-size-display-xl` | 36px | 68px | `clamp(2.25rem, 1.3409rem + 3.88vw, 4.25rem)` |
| `--font-size-display-2xl` | 46px | 110px | `clamp(2.875rem, 1.0568rem + 7.76vw, 6.875rem)` |

Clamp math, for every fluid type and spacing token: `slope = (max − min) / (1200 − 375)`,
vw coefficient = slope × 100, intercept = min − slope × 375, both converted to rem (÷16).

### Type Scale Context Mapping

Use this table to determine which scale applies in a given context. When in doubt, use the Default scale.

| Context | Scale | Examples |
|---------|-------|----------|
| **Component UI text** | **Tight** | Form labels, input text, table cells, badge text, caption text, breadcrumb text, select options, checkbox labels, tooltip text |
| **Page content** | **Default** | Body paragraphs, headings inside a page, card titles, product names, prices, accordion triggers, modal titles, navigation links |
| **Headlines** | **Display** | Page and section titles, hero headings, quotes, empty states |

**Decision rule for ambiguous cases:**
- If the text lives *inside* a reusable component → **Tight**
- If the text is part of *page content* that a user reads → **Default**
- If the text is designed to *make an impression* before being read → **Display**

**PDP example:** The product title and a section heading ("A Closer Look") are headlines, so they use **Display**. A product card's name and price use **Default**: they are content people compare. The breadcrumb above them uses **Tight** (component UI).

### Typography

```
Font families:   body (IBM Plex Sans), display (Ancizar Serif, headlines only),
                 code (JetBrains Mono), numeric (JetBrains Mono)
                 Named by role, not classification — see 06-decisions-log.md
                 numeric = numerals/amounts (prices, quantities, page numbers, %),
                 monospace for tabular alignment. Applied via --font-family-numeric.
Font weights:    light (300) → normal (400) → medium (500) → semibold (600) → bold (700)
Line heights:    none (1) → tight (1.15) → snug (1.382) → normal (1.5) → relaxed (1.618=φ) → loose (2)
                 φ derivations: tight=1.15 (visual override, see decisions log)
                                snug=1+1/φ²=1.382, normal=1.5 (conventional, see decisions log)
                                relaxed=φ=1.618, loose=2×1 (double-space)
Letter spacing:  tighter → tight → normal → wide → wider
```

Nothing readable goes below 12px on a phone; the phone audit fails on it.

### Which Face Goes Where

| Ancizar Serif (`<Heading display>`) | IBM Plex Sans (everything else) |
|---|---|
| The title of a page or a section | Form, card, dialog, drawer and policy headings |
| FeatureBlock and EmptyState titles | Product names in cards, prices, buttons, labels |
| The full-screen phone menu | Body text, hints, tables |
| Quotes, in italic | |

- **22px and up, always.** It was the body font once and was dropped because it was hard to read small.
- **Regular weight, always.** Size carries the emphasis. Light goes thin on a phone; bold loses the elegance.
- **Never mix the two inside one line.**
- Section titles come from `SectionHeading` and customer words from `Quote`; both set the serif themselves.

### Fonts

`@ds/tokens/fonts.css` declares IBM Plex Sans and Ancizar Serif (roman and italic) and JetBrains Mono as self-hosted variable woff2 files, from `packages/tokens/fonts/`. It is separate from `tokens.css` so a consumer that already serves the fonts (the storefront) doesn't load them twice. The browser downloads italics, the serif and the latin-ext files only when a page uses them.

**Ancizar Serif carries `size-adjust: 117%`.** Its lowercase is 15% shorter than Plex's (x-height 0.453 to 0.531), so at one `font-size` it looked a size smaller. Scaled in the font declaration, one token looks the same size in both faces, and a headline is as wide as it was in Plex Semibold. A consumer that serves its own fonts needs the same line. Safari before 17 ignores it and shows headlines a little smaller.

### Border Width

`--border-width-sm` (1px) → `md` (1.5px) → `lg` (2px, focus rings) → `xl` (3px)

### Spacing

**Two scales — different scopes. Never mix within the same component.**

| Scale | Tokens | Base | Use For |
|-------|--------|------|---------|
| **Standard (4px grid)** | `--spacing-0` through `--spacing-24` | 4px | Default for everything: component internals, element-to-element gaps, section rhythm |
| **Phi (Fibonacci × 2)** | `--spacing-phi-1` through `--spacing-phi-89` | 2px | Proportional layout relationships: sidebar-to-content ratios, layout split proportions |

**Standard scale values:**
```
0=0  1=4px  2=8px  3=12px  4=16px  5=20px  6=24px  8=32px  10=40px  12=48px  16=64px  20=80px  24=96px
```

**Phi scale values:**
```
phi-1=2px  phi-2=4px  phi-3=6px  phi-5=10px  phi-8=16px  phi-13=26px  phi-21=42px  phi-34=68px  phi-55=110px  phi-89=178px
```

**Layout grid section rhythm:** `--spacing-16` (64px) for gaps between major page sections. See `09-layout-grid.md`.

### Fluid Spacing

Four clamp-based steps for **section/layout rhythm** that scales continuously with the
viewport — no breakpoints. Each step interpolates between two adjacent phi-scale values
(min at a 375px viewport, max at 1200px), using the same rem + vw `clamp()` technique
as the fluid type scale. Because the endpoints are consecutive phi steps, each token is
its floor value on mobile and grows by ×φ by desktop — the φ relationship holds at both
ends of the range.

| Token | Min (375px) | Max (1200px) | Phi endpoints | Emitted value |
|-------|-------------|--------------|---------------|---------------|
| `--spacing-fluid-sm` | 16px | 26px | phi-8 → phi-13 | `clamp(1rem, 0.7159rem + 1.21vw, 1.625rem)` |
| `--spacing-fluid-md` | 26px | 42px | phi-13 → phi-21 | `clamp(1.625rem, 1.1705rem + 1.94vw, 2.625rem)` |
| `--spacing-fluid-lg` | 42px | 68px | phi-21 → phi-34 | `clamp(2.625rem, 1.8864rem + 3.15vw, 4.25rem)` |
| `--spacing-fluid-xl` | 68px | 110px | phi-34 → phi-55 | `clamp(4.25rem, 3.0568rem + 5.09vw, 6.875rem)` |

**Scope:** section/page-level rhythm only (hero padding, section gaps that should breathe
with the viewport). Component internals keep the fixed standard scale — fluid values inside
components would break their fixed-height/optical-centering math.

Derivation per token: `slope = (max − min) / (1200 − 375)`; vw coefficient = slope × 100;
rem intercept = (min − slope × 375) / 16. Example (`fluid-md`): slope = 16 / 825 = 0.0194 →
`1.94vw`; intercept = 26 − 7.27 = 18.73px = `1.1705rem`.

### Phi vs Standard Spacing — When to Use Which

**Standard scale (`--spacing-*`) is the default for everything.** Use it for:
- Component internals (padding, margins, gaps between elements)
- Space between a heading and its following paragraph → `--spacing-3` or `--spacing-4`
- Space between a form label and its input → `--spacing-1` or `--spacing-2`
- Space between a breadcrumb and the page heading below it → `--spacing-4` or `--spacing-6`
- Space between an accordion group and the next content section → `--spacing-6` or `--spacing-8`
- Section rhythm → `--spacing-16` (64px) via `.ds-section`
- Any time you're thinking "I need some space here"

**Phi scale (`--spacing-phi-*`) is only for proportional layout relationships.** Use it when:
- The mathematical relationship to φ is the actual design intent
- Establishing sidebar-to-content width ratios (e.g., a secondary column sized at `--spacing-phi-*` relative to the primary)
- Aspect ratio approximations in layout calculations
- Any case where the Fibonacci progression itself — not just "a spacing value" — drives the decision

**Never use phi scale for:**
- Section rhythm (use `--spacing-16` / `.ds-section`)
- Vertical spacing between page sections
- Component padding or margins
- Element-to-element gaps

**Test: "Would any standard scale value work just as well here?"** If yes, use the standard scale. Phi is only appropriate when the proportional relationship matters more than the absolute value.

### Radius

Fibonacci sequence: `none` (0) → `xs` (1px) → `sm` (2px) → `md` (5px) → `lg` (8px) → `xl` (13px) → `2xl` (21px) → `3xl` (34px) → `full` (9999px)

### Shadows

Every layer follows one rule, three neighbours in the Fibonacci sequence: **offset** n, **blur** the next number up, **spread** minus the one before. The blur then spends itself below the surface instead of leaking out at the sides, so edges stay sharp. A 1 / 1px contact layer sits under all of them.

| Token | Layers after the contact (offset / blur / spread) |
|---|---|
| `--shadow-sm` | none |
| `--shadow-md` | 3 / 5 / −2px |
| `--shadow-lg` | 3 / 5 / −2px, 13 / 21 / −8px |
| `--shadow-xl` | 8 / 13 / −5px, 34 / 55 / −21px |
| `--shadow-2xl` | 5 / 8 / −3px, 21 / 34 / −13px |
| `--shadow-up` | −5 / 8 / −3px, for bars at the bottom of the screen |

Light mode is tinted with stone-950 at 6–31%, not black: black reads grey and dirty on the warm page. Dark mode has its own set (`primitive.shadowDark`) in pure black at 24–76%, because stone-950 *is* the dark page and would not show.

### Opacity

φ-derived: successive powers of 1/φ:
```
full = 1.0    high = 0.618    medium = 0.382    low = 0.236    subtle = 0.146    ghost = 0.09
```

**`--opacity-medium` (0.382) is used for all disabled states.** Never hardcode `0.5`.

### Transitions

φ-derived durations with shared easing:
```
--transition-fast:   100ms cubic-bezier(0.4, 0, 0.2, 1)
--transition-normal: 162ms cubic-bezier(0.4, 0, 0.2, 1)    ← 100 × φ
--transition-slow:   262ms cubic-bezier(0.4, 0, 0.2, 1)    ← 162 × φ
```

A press has its own pair: `--transition-press` (100ms, `emphasized`) on `:active`, and `--transition-release` (424ms, `bounce`) at rest, so a button goes down at once and springs back.

**A tap always answers.** A phone has no hover and the browser's own tap flash is off, so every control changes on `:active`, with no delay in and a soft way back. One of three ways:
- **Links, tabs, rows of text:** dim to `--opacity-high` (`transition-duration: 0s` on `:active`, `opacity var(--transition-slow)` at rest).
- **Rows of a list or menu:** the same tint the mouse gives them.
- **Buttons, round icon buttons, chips:** the press and release pair, usually with a tint.

`audit:mobile` fails a control that looks the same while pressed. On an iPhone `:active` only works on a page that listens for touches: React does, a plain page needs `addEventListener('touchstart', () => {}, { passive: true })`.

Two further duration steps exist for animation loops (no shorthand — pair with an easing explicitly):
```
--transition-duration-slower:  424ms    ← 262 × φ
--transition-duration-slowest: 686ms    ← 424 × φ  (e.g. Button spinner rotation)
```
Ambient motion slower than this scale (Skeleton's sweep, StockIndicator's two beats, ≈1.8s) multiplies `--transition-duration-slowest` by φ in a component token — they are status breathing, not interaction feedback.

**Easing.** `default`, `in`, `out` and `in-out` are the Material-standard curves. Four expressive curves take their control points from φ powers (0.146 = φ⁻⁴, 0.382 = φ⁻², 0.618 = φ⁻¹, 1.618 = φ):

| Token | Value | Role |
|-------|-------|------|
| `--transition-easing-emphasized` | `cubic-bezier(0.146, 1, 0.382, 1)` | Arrivals — reveals, hero, overlays opening. ≈ expo-out |
| `--transition-easing-emphasized-in` | `cubic-bezier(0.382, 0.236, 0.854, 0.618)` | Exits — moves on the first frame, then speeds up |
| `--transition-easing-glide` | `cubic-bezier(0.618, 0, 0.382, 1)` | Moves between two resting places — FLIP, sliding indicators |
| `--transition-easing-spring` | `cubic-bezier(0.382, 1.618, 0.618, 1)` | Small confirmations and the tooltip — overshoots ~10%, then settles. Never on large surfaces |
| `--transition-easing-bounce` | `cubic-bezier(0.382, 2.618, 0.618, 1)` | Letting go of a press, and nothing else. It overshoots far, so it only suits a move of a few percent |

**Motion primitives.** Stagger continues the ×φ duration series downward; distance reuses the φ spacing steps:
```
--motion-stagger-tight:  38ms   ← 100 ÷ φ²
--motion-stagger-normal: 62ms   ← 100 ÷ φ
--motion-stagger-loose:  100ms
--motion-distance-sm: 10px   md: 16px   lg: 26px   xl: 42px   (phi-5 … phi-21)
```

**JS export.** `@ds/tokens` exports `motion` (durations/staggers in ms, distances in px, easings as bezier tuples) for GSAP. It reads `src/motion.json`, a subset that `build-css.mjs` generates from `tokens.json` — edit `tokens.json`, never `motion.json`. `@ds/motion` registers every easing token as a GSAP ease named `ds.<token>` (e.g. `ds.emphasized`) with its own cubic-bezier solver, so CSS and GSAP run identical curves. See `13-motion.md` and the workbench's Foundations → Motion sheet.

```css
/* ✅ Do this */
transition: background-color var(--transition-fast);

/* ❌ Don't do this */
transition: background-color 100ms cubic-bezier(0.4, 0, 0.2, 1);
```

### Size: Control Heights

| Token | Value | Derivation | Used By |
|-------|-------|-----------|---------|
| `--size-control-sm` | 34px | Fibonacci | Small buttons, inputs, selects |
| `--size-control-md` | 42px | Fib × 2 (phi-21) | Default buttons, inputs, selects |
| `--size-control-lg` | 55px | Fibonacci | Large buttons, inputs, selects |
| `--size-checkbox-sm` | 13px | Fibonacci | Small checkbox |
| `--size-checkbox-md` | 21px | Fibonacci (13 × φ ≈ 21) | Default checkbox |
| `--size-icon` | 16px | Base font size | Standard icon dimension (legacy, prefer sized variants) |
| `--size-icon-sm` | 16px | 4px grid | Small icon (inline, dense UI) |
| `--size-icon-md` | 20px | 4px grid | Default icon (buttons, nav) |
| `--size-icon-lg` | 24px | 4px grid | Large icon (standalone, hero) |

Note: 34→42→55 approximates √φ step ratio (42/34=1.235, 55/42=1.310, avg≈1.272=√φ).

### Size: Content Widths

| Token | Value | Use Case |
|-------|-------|----------|
| `--size-content-sm` | 640px | Cookie consent, bottom sheets, narrow overlays |
| `--size-content-md` | 768px | Medium content areas, form containers, settings panels |
| `--size-content-lg` | 960px | Wide content areas, feature sections |
| `--size-content-xl` | 1280px | Container component `xl` size |
| `--size-container` | 1200px | THE page container in the design system — `.ds-page-container`, Header/Footer inner width |
| `--size-container-wide` | 1396px | Wide-screen page frame: the STOREFRONT's page container, header, footer, and announcement bar (1300px visible + 48px padding each side). The DS AnnouncementBar also uses it — unlike Header/Footer; open item in `12` |
| `--size-container-ultra` | 1680px | Storefront only: its frame from 1600px up (see `09`) |
| `--size-modal-sm` / `md` / `lg` | 400 / 520 / 680px | Modal and Drawer widths |

**⚠️ Page content max-width: always use `.ds-page-container` (which references `--size-container`, 1200px).** The 1200px value was chosen for cleaner 12-column grid math (see `09-layout-grid.md`). Header, Footer and the layout grid all reference `--size-container`.

**Storefront exception:** the Shopify storefront runs its whole page frame at `--size-container-wide` (1300px visible) on wide screens — a deliberate storefront-side decision that must NOT be ported back into the DS. See `09-layout-grid.md` → "Storefront divergence" and the decisions log.

### Aspect Ratios

`--aspect-*`: two φ ratios plus the practical media
ratios components use — always `aspect-ratio: var(--aspect-*)`, never a raw ratio:

| Token | Value | Use Case |
|-------|-------|----------|
| `--aspect-square` | 1 / 1 | Avatars, thumbnails, cart line images, icon tiles |
| `--aspect-portrait` | 4 / 5 | Product cards, gallery images (editorial standard) |
| `--aspect-landscape` | 4 / 3 | Default card image — `--card-image-ratio` references this shape |
| `--aspect-video` | 16 / 9 | Embedded video, wide media banners |
| `--aspect-golden` | 1.618 / 1 | φ landscape — banners, hero images |
| `--aspect-golden-portrait` | 1 / 1.618 | φ portrait — editorial/campaign imagery |

Note: 4/5 (= 0.8) is the practical neighbor of 1/√φ ≈ 0.786 — the standard product
ratio chosen with the storefront; the golden pair carries the exact φ proportion for
editorial moments.

### Elevation (Semantic Shadow Layer)

Components say what the surface *is*; the shadow scale decides how it looks. Each elevation is **a sharp 1px edge plus a shadow**: `0 0 0 var(--border-width-sm) var(--color-border-raised), var(--shadow-*)`. The edge is see-through, so it always comes out darker than the shadow beside it (lighter, in dark mode). Everything is a reference, so retuning a shadow flows through.

| Token | Shadow | Used For |
|-------|---------|----------|
| `--elevation-card` | `var(--shadow-md)` | Resting cards, tiles |
| `--elevation-dropdown` | `var(--shadow-lg)` | Select and dropdown menus, popovers, search results |
| `--elevation-sticky` | `var(--shadow-md)` | Sticky Header |
| `--elevation-docked` | `var(--shadow-up)` | Bars and sheets fixed to the bottom: StickyAddToCart, bottom Drawer |
| `--elevation-modal` | `var(--shadow-xl)` | Modal, side Drawer, CookieConsent |
| `--elevation-toast` | `var(--shadow-2xl)` | Toasts |

Rule: components reference `--elevation-*` (intent), not `--shadow-*` (scale), the same
way color works — semantic over primitive. The exception is `--shadow-sm`, the slight lift
on buttons and the slider thumb, which has no elevation name.

**No second edge.** A surface with an elevation keeps a `transparent` border at most (Windows
High Contrast drops shadows and paints that border instead). `check-css` rejects a coloured one.

### Safe Area

Device inset tokens (notch, home indicator, curved corners) with a `0px` fallback so
they're inert on desktop:

```
--safe-area-top     env(safe-area-inset-top, 0px)
--safe-area-right   env(safe-area-inset-right, 0px)
--safe-area-bottom  env(safe-area-inset-bottom, 0px)
--safe-area-left    env(safe-area-inset-left, 0px)
```

Use in fixed/sticky chrome: `padding-bottom: calc(var(--spacing-4) + var(--safe-area-bottom))`
on bottom bars, drawers, and toasts. Requires `viewport-fit=cover` in the page's viewport
meta to take effect on notched devices.

### Interaction

| Token | Value | Purpose |
|-------|-------|---------|
| `--scale-press` | 0.98 | Pressed state of anything wide: cards, full-width buttons |
| `--scale-press-deep` | 0.95 | Pressed state of buttons, option chips, carousel arrows and close buttons. Pair with `--transition-press` and `--transition-release` |
| `--scale-enter` | 0.96 | Starting scale for surfaces that grow in — Modal, Popover, DropdownMenu, Select |
| `--scale-bubble` | 0.854 (1 − φ⁻⁴) | Where a Tooltip starts growing from, and how far a stepper's + and − shrink when pressed |
| `--scale-zoom` | 1.03 | Hover zoom of a photo inside its frame (Card image). Hover-gated (`@media (hover: hover)`) |
| `--scale-pop` | 0.382 (1/φ²) | Starting scale for small glyphs that spring in — the AddToCart check, the radio dot. Pair with `--transition-easing-spring`; never on large surfaces |
| `--size-hit-area` | 44px | Minimum touch **hit zone** (invisible) — the Apple HIG size (WCAG 2.5.8 itself asks for 24px). Distinct from `--size-touch-target` (36px), which is the *visual* icon-button size; extend the hit area with padding or a pseudo-element, not by growing the visual |
| `--size-swipe-threshold` | 50px | Minimum drag distance to register a swipe (ImageGallery, Toast) |

Note: `--size-touch-target-lg` (44px) predates `--size-hit-area` and shares its value;
`hit-area` is the semantic name for "invisible minimum hit zone" — prefer it in new code.

### Measures

```
--measure-character: 0.6em     one character of IBM Plex Sans (the width of its "0")
--measure-reading:   39em      65 characters — the optimal line length for body text
```

`--measure-reading` is the value behind the "reading width" rule; components reference the
token. Any other character count is `calc(n * var(--measure-character))` (Tabs' 22-character
label cap, Tooltip's 36, Popover's 42, VariantSelector's 12 and 16, Footer's 16).

**Never `ch`** (`check-css` rejects it). `1ch` is the width of "0" in
whichever font is *showing*. Before the web font arrives that is the stand-in font, whose
"0" is a different width, so every `ch`-sized box changed width when IBM Plex Sans landed
and the text inside re-wrapped. Plex's "0" is exactly 0.6em at every weight (measured,
300–700), so `0.6em` gives the same box with either font showing. Never a px measure
either — the measure must follow the text size.

### Stand-in Fonts

```
--font-family-body:    'IBM Plex Sans', 'IBM Plex Sans Fallback', ui-sans-serif, system-ui, …
--font-family-display: 'Ancizar Serif', 'Ancizar Serif Fallback', ui-serif, Georgia, serif
--font-family-numeric: 'JetBrains Mono', 'JetBrains Mono Fallback', ui-monospace, …
```

`tokens.css` also carries `@font-face` rules for the three `… Fallback` families, generated
from `font.fallback` in `tokens.json`. Each wraps a font the device already has and scales
it (`size-adjust`) so the same words take the same room as in the web font; when the web
font lands, lines keep their breaks and the page does not hop.

| Weight | Local font | size-adjust | How it was measured |
|--------|-----------|-------------|---------------------|
| 300 | Arial | 98.69% | width of real storefront copy in Plex ÷ in Arial |
| 400 | Arial | 100.56% | 18,951 characters; 80% of longer lines within −1.4% / +1.8% |
| 500 | Arial | 102.17% | Arial Bold would be 4.5% too wide |
| 600 | Arial Bold | 96.53% | |
| 700 | Arial Bold | 97.69% | |
| serif, all | Georgia | 109.36% | 10,571 characters of the workbench's own copy at 400, after the 117%; 80% of strings within ±2.5%. Measured against Gelasio, which has Georgia's widths |
| serif italic | Georgia Italic | 93.68% | same; within ±2.7% |
| mono, all | Menlo | 99.66% | JetBrains Mono's digit is 0.6em, Menlo's 0.6022em |

Each rule carries the web font's own `unicode-range` (the union of Google's subsets), so
the stand-in covers exactly the characters the web font will. Characters Plex is not
served for — arrows, check marks, symbols — still fall through to the system font, as
they always did; without the range they moved to Arial permanently and one line with a
"→" in it wrapped differently even after Plex had loaded.

Vertical metrics are overridden to the web font's own (Plex: ascent 1.025, descent 0.275,
no line gap), divided by the size-adjust because Chromium and Firefox multiply them by it.
Safari ignores the overrides — harmless while `line-height` is set.

Measured 2026-10-07 in Chromium and WebKit (identical to four decimals) against the
storefront's own text, with the storefront repo's `scripts/fonts/measure-widths.mjs`.
Re-measure if the typeface, its version, or the weights in use change. Arial exists on Apple devices and Windows; Android has none, skips the family, and
shows Roboto as before (0.3% narrower than Plex at 400 — already a near match). Capitals
alone run 6% wide and digits 8% narrow in the stand-in: one number per weight cannot fit
every string, so a line that only just fits can still re-wrap.

### Z-Index

```
base (0) → raised (10) → sticky (50) → overlay (100) → modal (200) → popover (250) → toast (300) → tooltip (400)
```
`popover` sits above `modal` so a Select, Popover or DropdownMenu opened inside a Modal or Drawer renders in front of it.

Always `var(--z-index-*)`. Never hardcode z-index numbers.

---

## Transparent Color Variants

For semi-transparent versions of CSS variables — only decorative ones, such as `--color-overlay` (the modal backdrop).

```css
/* ✅ Works in dark mode — the variable resolves to the current mode's value first */
--color-overlay: color-mix(in srgb, var(--color-stone-950) 38.2%, transparent);

/* ❌ Breaks in dark mode — a hardcoded colour doesn't respond to .dark */
background: rgba(19, 16, 16, 0.382);
```

Mixing two opaque tokens is fine for contrast work — `--color-border-control` is 38.2% stone-400 + 61.8% stone-500.

### ⚠️ `color-mix` with `transparent` — WCAG limitation

`color-mix(in srgb, var(--color) N%, transparent)` is mathematically incapable of meeting WCAG contrast at low percentages:
- At 8% mix: near-invisible
- At 18% mix: borders can't reach 3:1
- Even at 50%: often insufficient

**Use `color-mix(… %, transparent)` ONLY for purely decorative elements** (overlays, hover glows) — never for focus rings, borders, badge fills or text. For any element that needs WCAG contrast (badge backgrounds, borders, text), use solid primitive references.

**For dark mode `color-mix`:** Mix against `var(--color-background-subtle)` (opaque), not `transparent`. Both sides opaque = predictable result.

**Tokens never ship a `color-mix()`.** It needs Chrome 111+, Firefox 113+ or Safari 16.2+, and an older browser drops the whole color. `build-css.mjs` works the mix out and writes a plain color, per mode. In component CSS, put a `color-mix()` inside `@supports`, with a token as the fallback (Alert and Toast chips).

---

## The Build Pipeline

`tokens.json` → CSS variables in two steps:

```bash
pnpm --filter @ds/tokens build
# Step 1: node scripts/build-css.mjs → dist/tokens.css (CSS variables), dist/fonts.css + dist/fonts/, src/motion.json (JS motion subset)
# Step 2: tsup → dist/index.mjs + dist/index.js (the `motion` JS export)
```

`build-css.mjs` resolves every `{primitive.*}` reference in `tokens.json` and **throws** on one that doesn't exist — a bad reference fails the build instead of shipping `undefined` (`07` → `#token-build-fails-silently`).

**What `tokens.css` holds:**

| Output | Selector | What |
|--------|----------|------|
| Primitive tokens | `:root` | `--color-stone-50`, `--spacing-4`, etc. |
| Semantic tokens (light) | `:root, [data-theme="light"]` | `--color-primary`, etc. |
| Semantic tokens (dark) | `.dark, [data-theme="dark"]` | Same names, different primitives |
| Transition shorthands | `:root` | `--transition-fast/normal/slow` |
| Composite tokens | inside **each** mode block | `--color-overlay`, `--focus-ring*`; every `--shadow-*` and `--elevation-*` |
| Stand-in fonts | `@font-face` | See "Stand-in Fonts" above |
| Print | `@media print` | Light tokens on every theme |
| More contrast | `@media (prefers-contrast: more)` | Stronger borders and subtle/muted text (before Print, so printing still wins) |
| Page globals | `*`, `html`, form elements | Thin token-coloured scrollbars, `.ds-scroll-hidden`, `.ds-scroll-fade`, iOS text-size and tap-flash, no double-tap zoom on controls, text-selection and accent colours, `font-family: inherit` on form controls |
| Global focus-visible | `*:focus-visible` | Safety net for non-library elements |
| Reduced motion | `@media (prefers-reduced-motion: reduce)` and `:root[data-motion="off"]` | Cuts animations/transitions/delays to ~0 with `!important` (the only sanctioned `!important`); `.ds-motion-safe` opts out — see `13-motion.md` |

### ⚠️ Watch mode limitation

`pnpm dev` runs `build-css.mjs` once at start, then only `tsup --watch`. Later edits to `tokens.json` do NOT regenerate `tokens.css` (the workbench reads it from `dist`). Re-run the build:

```bash
pnpm --filter @ds/tokens build
```

---

## How to Add a New Token

1. Add the value to `packages/tokens/src/tokens.json` in the correct tier
2. If it's a composite token (like `--color-overlay`), add it to `compositeBlock()` in `packages/tokens/scripts/build-css.mjs`, so it is emitted in every mode block
3. Run `pnpm --filter @ds/tokens build` to regenerate `dist/tokens.css`
4. The new CSS variable is now available everywhere that imports `@ds/tokens/css` (the workbench picks it up on reload; rebuild `@ds/components` only for its `dist`)
5. Update this document's reference table, and the matching workbench Foundations sheet if it is a new category

A semantic colour needs a light **and** a dark value, in the same order; the build fails otherwise.

## How to Rename a Token

1. `grep -r "old-token-name" .` — find every usage
2. Update the name in `tokens.json` (and `build-css.mjs` if applicable)
3. Update every reference found in step 1
4. Run `pnpm --filter @ds/tokens build`
5. `grep -r "old-token-name" .` again — verify zero results. The storefront repo copies `tokens.css`, so search there too
6. Check: `pnpm lint && pnpm build && pnpm test`
7. Update this document, and add a decisions log entry

**CSS variables fail silently.** There is no build error when a variable doesn't exist. `pnpm lint` (`check-css`) flags undefined `var()` in component CSS; everywhere else (workbench, storefront) only a search finds them.

## How to Extend a Scale

When adding a new step to an existing scale (e.g., a new font size):

1. Calculate the value using the scale's φ derivation (see math reference)
2. Verify it fits the existing progression — the ratio to adjacent steps should be consistent
3. If it deviates from φ, document why (e.g., accessibility minimum)
4. Add to `tokens.json`, rebuild, grep for conflicts
5. Update this document's reference table
6. Add a decisions log entry in `06-decisions-log.md`

---

## Scroll Fade Utility

`.ds-scroll-fade` (in `tokens.css`) dissolves the edge of anything that scrolls sideways, on whichever side has more to show. Add the class to the element with `overflow-x: auto`; set `--scroll-fade-size` to a spacing token to change its reach (default `--spacing-16`). It follows RTL. A mask also clips an outer focus ring: turn it off on `:focus-visible` if the element takes one (see Table).

- **Rows of cards or photos:** add `.ds-scroll-fade-item` to each child as well. Every item then dissolves as it crosses either edge, and the one being looked at is never dimmed. Left-to-right only; RTL rows use the whole-row fade.
- **Panels that scroll up and down:** add `.ds-scroll-fade--y` as well (Modal, Drawer, CookieConsent). Default reach `--spacing-phi-21`.
- **Browsers without scroll-driven animation:** call `useScrollFade(ref)` (`packages/components/src/internal/use-scroll-fade.ts`). It sets `data-scroll-fade`, which the same CSS reads.
