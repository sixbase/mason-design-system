/**
 * Generates tokens.css from tokens.json.
 * Outputs:
 *   - dist/tokens.css  (full CSS variable sheet, light + dark)
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const tokens = JSON.parse(readFileSync(join(root, 'src/tokens.json'), 'utf8'));

const p = tokens.primitive;

function lines(...parts) {
  return parts.flat().join('\n');
}

/**
 * Resolve a semantic $value. `{primitive.color.stone.500}` references are
 * looked up in tokens.json; anything else (e.g. color-mix() expressions)
 * passes through verbatim. An unresolvable reference FAILS the build —
 * CSS custom properties fail silently at runtime, so catch it here.
 */
function resolveValue(name, raw) {
  const ref = raw.match(/^\{(.+)\}$/);
  if (!ref) return raw;
  const value = ref[1].split('.').reduce((node, key) => node?.[key], tokens);
  if (typeof value !== 'string') {
    throw new Error(`Token "${name}" references "${raw}" which does not exist in tokens.json`);
  }
  return value;
}

/**
 * Guards the build adds on top of resolveValue():
 *  - Light and dark must define the same semantic names in the same order.
 *    A token defined in one mode only would silently keep the other mode's
 *    value inside a nested theme region.
 *  - var(--color-*) inside pass-through values (the color-mix() tokens) must
 *    name a primitive shade or a semantic token that exists — resolveValue()
 *    only checks {primitive.*} references.
 */
{
  const light = Object.keys(tokens.semantic.color.light);
  const dark = Object.keys(tokens.semantic.color.dark);
  if (light.join() !== dark.join()) {
    const only = (a, b) => a.filter((k) => !b.includes(k));
    throw new Error(
      `Semantic colour modes differ — light only: [${only(light, dark)}], dark only: [${only(dark, light)}]` +
        (only(light, dark).length || only(dark, light).length ? '' : ' (same names, different order)')
    );
  }
  for (const mode of ['light', 'dark']) {
    for (const [name, { $value }] of Object.entries(tokens.semantic.color[mode])) {
      for (const [, ref] of $value.matchAll(/var\(--color-([a-z0-9-]+)\)/g)) {
        const shade = ref.match(/^([a-z]+)-(\d+)$/);
        const ok = shade ? p.color[shade[1]]?.[shade[2]] !== undefined : ref in tokens.semantic.color[mode];
        if (!ok) throw new Error(`Token "${name}" (${mode}) uses var(--color-${ref}), which is not defined`);
      }
    }
  }
}

/**
 * color-mix() is worked out here and shipped as a plain colour. Safari below
 * 16.2 can't read it, and an unreadable custom property doesn't fall back to
 * the previous line: every hairline turned into a solid black border and every
 * backdrop vanished. Write "A 38.2%, B" or "A 38.2%, transparent", in srgb.
 */
const rgbOf = (value, mode) => {
  const ref = value.match(/^var\(--color-([a-z0-9-]+)\)$/);
  if (!ref) return [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
  const shade = ref[1].match(/^([a-z]+)-(\d+)$/);
  const raw = shade ? p.color[shade[1]][shade[2]] : resolveValue(ref[1], tokens.semantic.color[mode][ref[1]].$value);
  return rgbOf(raw, mode);
};
function flatten(value, mode) {
  if (!value.includes('color-mix(')) return value;
  const mix = value.match(/^color-mix\(in srgb, (var\(--color-[a-z0-9-]+\)) ([\d.]+)%, (var\(--color-[a-z0-9-]+\)|transparent)\)$/);
  if (!mix) throw new Error(`Can't work out "${value}"; see flatten() in build-css.mjs`);
  const [, a, percent, b] = mix;
  const part = percent / 100;
  if (b === 'transparent') return `rgb(${rgbOf(a, mode).join(' ')} / ${+part.toFixed(4)})`;
  const under = rgbOf(b, mode);
  return '#' + rgbOf(a, mode).map((n, i) => Math.round(n * part + under[i] * (1 - part)).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function semanticBlock(mode) {
  return Object.entries(tokens.semantic.color[mode]).map(
    ([name, { $value }]) => `  --color-${name}: ${flatten(resolveValue(name, $value), mode)};`
  );
}

/** Per mode: stone-950 shadows are the colour of the dark page, so dark uses black. */
const shadowBlock = (scale) => Object.entries(scale).map(([k, v]) => `  --shadow-${k}: ${v};`);

/**
 * Composite tokens — built from semantic colors, so they are emitted inside
 * EACH mode block rather than once on :root. A custom property's var()
 * references resolve where it is declared: declared only on :root, a
 * nested `.dark` region (a docs preview, a dark promo band) would inherit
 * the light-mode ring and overlay. Re-declaring per mode re-resolves them.
 *
 * Focus ring: a solid 2px ring in --color-focus-ring, separated from the
 * control by a 2px gap in the page background. The old 3px ring at 20%
 * alpha measured 1.4:1 against the page — invisible to many keyboard users
 * (WCAG 1.4.11 / 2.4.13 need 3:1). The solid ring is 8.7:1 light, 7.1:1 dark.
 *
 * Field ring: a box you type in shows its focus the whole time it is in use,
 * touch included, so the gapped ring (three lines around one box, touching the
 * label and hint) was too much. The field's own 1px edge turns primary and
 * this adds 1px outside it: one solid 2px edge.
 *
 * Overlay: scrim for Modal/Drawer backdrops. Always darkens (stone-950) —
 * the old foreground-based mix turned light in dark mode and *lightened*
 * the page behind a dialog. Denser in dark mode (61.8% vs 38.2%, φ pair)
 * because a dark page needs more scrim to read as dimmed.
 *
 * Elevation: a 1px see-through edge, then the shadow. The edge belongs to the
 * shadow, not to a border: it darkens whatever is behind it, so it is always
 * the sharpest line there. A solid border was lighter than the shadow touching
 * it, and Safari leaves the shadow out from under a see-through border on 1x
 * screens. Components keep a transparent border for forced colors only.
 */
function compositeBlock(mode) {
  const ring = 'var(--border-width-lg)';
  const ringOuter = `calc(${ring} * 2)`;
  return [
    `  /* composites — see compositeBlock() in build-css.mjs */`,
    `  --color-overlay: ${flatten(`color-mix(in srgb, var(--color-stone-950) ${mode === 'dark' ? '61.8%' : '38.2%'}, transparent)`, mode)};`,
    `  --focus-ring-color: var(--color-focus-ring);`,
    `  --focus-ring: 0 0 0 ${ring} var(--color-background), 0 0 0 ${ringOuter} var(--color-focus-ring);`,
    `  --focus-ring-inset: inset 0 0 0 ${ring} var(--color-focus-ring);`,
    `  --focus-ring-error: 0 0 0 ${ring} var(--color-background), 0 0 0 ${ringOuter} var(--color-destructive);`,
    `  --focus-ring-field: 0 0 0 var(--border-width-sm) var(--color-primary);`,
    `  --focus-ring-field-error: 0 0 0 var(--border-width-sm) var(--color-destructive);`,
    ...Object.entries(tokens.semantic.elevation).map(
      ([k, { $value }]) => `  --elevation-${k}: 0 0 0 var(--border-width-sm) var(--color-border-raised), ${$value};`
    ),
  ];
}

const css = lines(
  `/* Auto-generated by build-css.mjs — do not edit directly */`,
  `/* Edit packages/tokens/src/tokens.json instead */`,
  ``,
  `/* ─── Primitive tokens ──────────────────────────────── */`,
  `:root {`,
  // colors
  ...Object.entries(p.color).flatMap(([name, shades]) =>
    Object.entries(shades).map(([shade, val]) => `  --color-${name}-${shade}: ${val};`)
  ),
  // spacing — includes fluid steps (--spacing-fluid-*): clamp() between adjacent
  // phi-scale values (16→26, 26→42, 42→68, 68→110px), interpolated linearly
  // across 375px→1200px viewports, same technique as the fluid type scale.
  ...Object.entries(p.spacing).map(([k, v]) => `  --spacing-${k}: ${v};`),
  // aspect ratios — φ-derived (golden = φ:1) plus practical media ratios
  ...Object.entries(p.aspect).map(([k, v]) => `  --aspect-${k}: ${v};`),
  // measures — character-count widths, written in em. `ch` is the width of
  // "0" in whichever font is SHOWING, so a ch-sized box changes width when
  // the web font swaps in and the text inside re-wraps. IBM Plex Sans's "0"
  // is exactly 0.6em at every weight: --measure-character is that, and
  // --measure-reading is 65 of them (the 65-character line length).
  ...Object.entries(p.measure).map(([k, v]) => `  --measure-${k}: ${v};`),
  // interaction scale — pressed-state transform shared by all pressable components
  ...Object.entries(p.scale).map(([k, v]) => `  --scale-${k}: ${v};`),
  // safe area — device notch/home-indicator insets, 0px fallback on desktop
  ...Object.entries(p.safeArea).map(([k, v]) => `  --safe-area-${k}: ${v};`),
  // size (control heights, checkbox dimensions — φ/Fibonacci-derived)
  ...Object.entries(p.size).map(([k, v]) => `  --size-${k}: ${v};`),
  // radius
  ...Object.entries(p.radius).map(([k, v]) => `  --radius-${k}: ${v};`),
  // border width
  ...Object.entries(p.borderWidth).map(([k, v]) => `  --border-width-${k}: ${v};`),
  // font family
  ...Object.entries(p.font.family).map(([k, v]) => `  --font-family-${k}: ${v};`),
  // font size
  ...Object.entries(p.font.size).map(([k, v]) => `  --font-size-${k}: ${v};`),
  // font weight
  ...Object.entries(p.font.weight).map(([k, v]) => `  --font-weight-${k}: ${v};`),
  // line height
  ...Object.entries(p.font.lineHeight).map(([k, v]) => `  --line-height-${k}: ${v};`),
  // letter spacing
  ...Object.entries(p.font.letterSpacing).map(([k, v]) => `  --letter-spacing-${k}: ${v};`),
  // transitions
  ...Object.entries(p.transition.duration).map(([k, v]) => `  --transition-duration-${k}: ${v};`),
  ...Object.entries(p.transition.easing).map(([k, v]) => `  --transition-easing-${k}: ${v};`),
  // shorthand transition helpers
  `  --transition-fast:   ${p.transition.duration.fast} ${p.transition.easing.default};`,
  `  --transition-normal: ${p.transition.duration.normal} ${p.transition.easing.default};`,
  `  --transition-slow:   ${p.transition.duration.slow} ${p.transition.easing.default};`,
  // a button under a finger: down at once, so even a quick tap goes all the way, then it springs back
  `  --transition-press:   ${p.transition.duration.fast} ${p.transition.easing.emphasized};`,
  `  --transition-release: ${p.transition.duration.slower} ${p.transition.easing.bounce};`,
  // motion — choreography primitives. Stagger continues the ×φ duration
  // series downward (100/φ = 62, 100/φ² = 38); distance reuses the
  // phi spacing steps so reveal travel sits on the same scale as layout.
  ...Object.entries(p.motion.stagger).map(([k, v]) => `  --motion-stagger-${k}: ${v};`),
  ...Object.entries(p.motion.distance).map(([k, v]) => `  --motion-distance-${k}: ${v};`),
  // opacity (successive powers of 1/φ ≈ 0.618)
  ...Object.entries(p.opacity).map(([k, v]) => `  --opacity-${k}: ${v};`),
  // z-index
  ...Object.entries(p.zIndex).map(([k, v]) => `  --z-index-${k}: ${v};`),
  // breakpoints (for JS access; use raw values in @media queries)
  ...Object.entries(p.breakpoint).map(([k, v]) => `  --breakpoint-${k}: ${v};`),
  `}`,
  ``,
  `/* ─── Semantic tokens — light mode ─────────────────── */`,
  `:root, [data-theme="light"] {`,
  `  color-scheme: light;`,
  semanticBlock('light'),
  shadowBlock(p.shadow),
  compositeBlock('light'),
  `}`,
  ``,
  `/* ─── Semantic tokens — dark mode ──────────────────── */`,
  `.dark, [data-theme="dark"] {`,
  `  color-scheme: dark;`,
  semanticBlock('dark'),
  shadowBlock(p.shadowDark),
  compositeBlock('dark'),
  `}`,
);

/**
 * Adaptive modes — both are token swaps only; no component needs to know.
 *
 * Print: paper is white. A page printed from dark mode would otherwise
 * come out as light text on white (backgrounds are dropped by default),
 * so every theme prints with the light semantic tokens.
 *
 * prefers-contrast: more (macOS "Increase contrast", Windows contrast
 * themes without forced colors): decorative borders and dividers take the
 * 3:1 control edge, and the two faintest text roles step up — one rung
 * in light, two in dark (so dark subtle lands on stone-300, the same as
 * secondary).
 * border-strong moves too (to stone-500: 3.9:1 light, 4.7:1 dark) — left
 * alone it sat BELOW the raised --color-border, so hover borders
 * (CollectionFilters pill, ColorPicker ring) got fainter on hover.
 *
 * Order matters: print comes AFTER contrast. Printing with "Increase
 * contrast" on used to apply the dark contrast overrides (stone-300 text)
 * on top of print's light tokens — light grey on white paper. Print then
 * re-applies the light contrast overrides itself.
 */
const moreContrast = {
  light: [
    `--color-border-subtle: var(--color-border-control);`,
    `--color-border: var(--color-border-control);`,
    `--color-border-strong: var(--color-stone-500);`,
    `--color-border-raised: var(--color-border-control);`,
    `--color-success-border: var(--color-success);`,
    `--color-warning-border: var(--color-warning);`,
    `--color-destructive-border: var(--color-destructive);`,
    `--color-info-border: var(--color-info);`,
    `--color-foreground-subtle: var(--color-stone-600);`,
    `--color-foreground-muted: var(--color-stone-500);`,
  ],
  dark: [
    `--color-border-subtle: var(--color-border-control);`,
    `--color-border: var(--color-border-control);`,
    `--color-border-strong: var(--color-stone-500);`,
    `--color-border-raised: var(--color-border-control);`,
    `--color-success-border: var(--color-success);`,
    `--color-warning-border: var(--color-warning);`,
    `--color-destructive-border: var(--color-destructive);`,
    `--color-info-border: var(--color-info);`,
    `--color-foreground-subtle: var(--color-stone-300);`,
    `--color-foreground-muted: var(--color-stone-400);`,
  ],
};
const indent = (n, arr) => arr.map((l) => ' '.repeat(n) + l);

const adaptive = lines(
  ``,
  `/* ─── More contrast (OS setting) ──────────────────── */`,
  `@media (prefers-contrast: more) {`,
  `  :root, [data-theme="light"] {`,
  indent(4, moreContrast.light),
  `  }`,
  `  .dark, [data-theme="dark"] {`,
  indent(4, moreContrast.dark),
  `  }`,
  `}`,
  ``,
  `/* ─── Print: always the light theme ────────────────── */`,
  `@media print {`,
  `  :root, .dark, [data-theme="dark"] {`,
  `    color-scheme: light;`,
  semanticBlock('light').map((l) => '  ' + l),
  shadowBlock(p.shadow).map((l) => '  ' + l),
  compositeBlock('light').map((l) => '  ' + l),
  `  }`,
  `}`,
  `@media print and (prefers-contrast: more) {`,
  `  :root, .dark, [data-theme="dark"] {`,
  indent(4, moreContrast.light),
  `  }`,
  `}`,
);

/**
 * .ds-scroll-fade: content dissolves at an edge that has more to scroll to.
 * The ramp is an ease sampled at 11 points: it leaves full strength with no
 * visible line (a plain two-stop gradient has one, and reads as a grey
 * smudge) and reaches zero only at the very edge, so the next item stays
 * recognisable. A symmetric S-curve left the last third blank. Each side grows
 * over its own first/last stretch of scrolling, so it follows the finger at
 * the same rate however long the row is. With nothing to scroll the timeline
 * is inactive and both sides stay at zero. A mask reads only opacity.
 */
const FADE_STOPS = Array.from({ length: 11 }, (_, i) => i / 10);
const ease = (t) => Math.sin((t * Math.PI) / 2) ** 1.5;
const fadeStop = (t, at) => `rgb(0 0 0 / ${Math.round(ease(t) * 1000) / 1000}) ${at}`;
const fadeMask = (cut) => [
  ...FADE_STOPS.map((t) => fadeStop(t, `calc(${cut ? 'var(--ds-scroll-cut-start) + ' : ''}var(--ds-scroll-fade-start) * ${t})`)),
  ...[...FADE_STOPS].reverse().map((t) => fadeStop(t, `calc(100% - ${cut ? 'var(--ds-scroll-cut-end) - ' : ''}var(--ds-scroll-fade-end) * ${t})`)),
].join(', ');
const maskRule = (cut) => [`-webkit-mask-image`, `mask-image`].map((prop) => `    ${prop}: linear-gradient(var(--scroll-fade-direction), ${fadeMask(cut)});`);
const scrollFade = lines(
  `/* ─── Scroll fade utility ───────────────────────────── */`,
  `/* For a row that scrolls sideways. Set --scroll-fade-size to change its reach. */`,
  ...['start', 'end'].map((side) => `@property --ds-scroll-fade-${side} { syntax: '<length>'; inherits: false; initial-value: 0px; }`),
  ...['start', 'end'].map((side) => `@property --ds-scroll-cut-${side} { syntax: '<length-percentage>'; inherits: false; initial-value: 0px; }`),
  `@keyframes ds-scroll-fade-start { from { --ds-scroll-fade-start: 0px; } to { --ds-scroll-fade-start: var(--scroll-fade-size); } }`,
  `@keyframes ds-scroll-fade-end { from { --ds-scroll-fade-end: var(--scroll-fade-size); } to { --ds-scroll-fade-end: 0px; } }`,
  `:where(.ds-scroll-fade) { --scroll-fade-size: var(--spacing-16); --scroll-fade-direction: to right; }`,
  `:where(.ds-scroll-fade:dir(rtl)) { --scroll-fade-direction: to left; }`,
  `@supports (animation-timeline: scroll()) {`,
  `  .ds-scroll-fade {`,
  ...maskRule(false),
  `    animation: ds-scroll-fade-start linear both, ds-scroll-fade-end linear both;`,
  `    animation-timeline: scroll(self inline);`,
  `    animation-range: 0px var(--scroll-fade-size), calc(100% - var(--scroll-fade-size)) 100%;`,
  `  }`,
  `}`,
  `/* No scroll-driven animation (Safari before 26, Firefox): the components'`,
  `   useScrollFade marks the edges in data-scroll-fade instead. */`,
  `@supports not (animation-timeline: scroll()) {`,
  `  .ds-scroll-fade[data-scroll-fade] {`,
  ...maskRule(false),
  `    transition: --ds-scroll-fade-start var(--transition-normal), --ds-scroll-fade-end var(--transition-normal);`,
  `  }`,
  `  .ds-scroll-fade[data-scroll-fade~='start'] { --ds-scroll-fade-start: var(--scroll-fade-size); }`,
  `  .ds-scroll-fade[data-scroll-fade~='end'] { --ds-scroll-fade-end: var(--scroll-fade-size); }`,
  `}`,
  `/* .ds-scroll-fade--y: the same, for a panel that scrolls up and down. */`,
  `:where(.ds-scroll-fade--y) { --scroll-fade-size: var(--spacing-phi-21); --scroll-fade-direction: to bottom; }`,
  `:where(.ds-scroll-fade--y:dir(rtl)) { --scroll-fade-direction: to bottom; }`,
  `@supports (animation-timeline: scroll()) {`,
  `  .ds-scroll-fade--y { animation-timeline: scroll(self block); }`,
  `}`,
  `/* .ds-scroll-fade-item: for a row of large items (Carousel). Each item`,
  `   dissolves where the row's edge crosses it, on its way in and out, so the`,
  `   items in full view are never dimmed. Its parent sets --scroll-fade-size. */`,
  `@keyframes ds-scroll-cut-end { from { --ds-scroll-cut-end: 100%; } to { --ds-scroll-cut-end: 0px; } }`,
  `@keyframes ds-scroll-cut-start { from { --ds-scroll-cut-start: 0px; } to { --ds-scroll-cut-start: 100%; } }`,
  `:where(.ds-scroll-fade-item) { --scroll-fade-direction: to right; }`,
  `@supports (animation-timeline: view()) {`,
  `  /* Left-to-right only: Chromium reports every item of an RTL row as not`,
  `     yet entered, which hid them all. RTL rows fade as a whole instead. */`,
  `  .ds-scroll-fade-item:dir(ltr) {`,
  ...maskRule(true),
  `    -webkit-mask-clip: no-clip;`,
  `    mask-clip: no-clip;`,
  `    animation: ds-scroll-cut-end linear both, ds-scroll-fade-end linear both, ds-scroll-cut-start linear both, ds-scroll-fade-start linear both;`,
  `    animation-timeline: view(inline);`,
  `    animation-range: entry 0% entry 100%, entry calc(100% - var(--scroll-fade-size)) entry 100%, exit 0% exit 100%, exit 0% exit var(--scroll-fade-size);`,
  `  }`,
  `  /* A mask would clip the ring of whatever has keyboard focus inside */`,
  `  .ds-scroll-fade-item:dir(ltr):has(:focus-visible) {`,
  `    -webkit-mask-image: none;`,
  `    mask-image: none;`,
  `  }`,
  `}`,
);

const globals = lines(
  ``,
  `/* ─── Box sizing ────────────────────────────────────── */`,
  `/* Every component's width math counts padding and border inside the`,
  `   box; without this a full-width button runs off the screen. */`,
  `*, *::before, *::after { box-sizing: border-box; }`,
  ``,
  `/* ─── Scrollbars ────────────────────────────────────── */`,
  `/* Thin, token-colored thumb on an invisible track — recedes`,
  `   into the page instead of announcing itself, and swaps with`,
  `   the theme automatically. Standard properties only: they drive`,
  `   Chromium and Firefox, where the overlay scrollbar stays`,
  `   auto-hiding AND takes the token color. Safari ignores these`,
  `   props and keeps its NATIVE auto-hiding overlay scrollbar`,
  `   (uncolored) — a deliberate choice: styling ::-webkit-scrollbar`,
  `   is the only way to color it in Safari, but doing so forces an`,
  `   always-visible classic bar, which we don't want. Auto-hide`,
  `   wins over color there. See 06-decisions-log.md. */`,
  `* {`,
  `  scrollbar-width: thin;`,
  `  scrollbar-color: var(--color-border-strong) transparent;`,
  `}`,
  ``,
  `/* ─── Scrollbar hiding utility ──────────────────────── */`,
  `.ds-scroll-hidden { scrollbar-width: none; }`,
  `.ds-scroll-hidden::-webkit-scrollbar { display: none; }`,
  ``,
  scrollFade,
  ``,
  `/* ─── Mobile Safari defaults ────────────────────────── */`,
  `/* iOS enlarges text when a phone rotates to landscape; the type scale is`,
  `   already fluid, so keep sizes as authored. The grey tap flash is`,
  `   replaced by each component's own pressed state (--scale-press etc.). */`,
  `html {`,
  `  -webkit-text-size-adjust: 100%;`,
  `  text-size-adjust: 100%;`,
  `  -webkit-tap-highlight-color: transparent;`,
  `}`,
  ``,
  `/* ─── Text at its drawn weight ──────────────────────── */`,
  `/* macOS thickens letters by default, most of all light text on dark. */`,
  `html {`,
  `  -webkit-font-smoothing: antialiased;`,
  `  -moz-osx-font-smoothing: grayscale;`,
  `}`,
  ``,
  `/* ─── No double-tap zoom on controls ────────────────── */`,
  `/* Tapping "+" twice quickly on a quantity zoomed the page in on iOS.`,
  `   manipulation keeps scrolling and pinch-zoom and drops only the`,
  `   double-tap gesture. :where() = zero weight, so a component's own`,
  `   touch-action (Slider, Toast, gallery) always wins. */`,
  `:where(a, button, input, select, textarea, label, summary, [role='button']) {`,
  `  touch-action: manipulation;`,
  `}`,
  ``,
  `/* ─── Brand the browser's own colours ───────────────── */`,
  `/* Selected text and native controls were the browser's default blue —`,
  `   the only blue on the page. */`,
  `::selection {`,
  `  background-color: var(--color-border-strong);`,
  `  color: var(--color-foreground);`,
  `}`,
  `html {`,
  `  accent-color: var(--color-primary);`,
  `}`,
  ``,
  `/* ─── Form element font inheritance ────────────────── */`,
  `/* Browsers don't inherit font on form controls — fix globally */`,
  `button, input, select, textarea {`,
  `  font-family: inherit;`,
  `}`,
  ``,
  `/* ─── Global focus-visible ──────────────────────────── */`,
  `/* Safety-net focus ring for any element not styled by a component */`,
  `*:focus-visible {`,
  `  outline: var(--border-width-lg) solid var(--color-focus-ring);`,
  `  outline-offset: var(--border-width-lg);`,
  `}`,
  ``,
  `/* ─── Reduced motion ────────────────────────────────── */`,
  `/* Respect OS-level "reduce motion", and <html data-motion="off"> (a site`,
  `   "pause animations" switch — @ds/motion honours the same attribute).`,
  `   .ds-motion-safe opts an element out: it promises to handle both`,
  `   conditions itself with a non-moving animation (Spinner's opacity pulse),`,
  `   which the !important reset would otherwise freeze on its first frame. */`,
  `@media (prefers-reduced-motion: reduce) {`,
  `  :not(.ds-motion-safe), :not(.ds-motion-safe)::before, :not(.ds-motion-safe)::after {`,
  `    animation-duration: 0.01ms !important;`,
  `    animation-delay: 0s !important;`,
  `    animation-iteration-count: 1 !important;`,
  `    transition-duration: 0.01ms !important;`,
  `    transition-delay: 0s !important;`,
  `    scroll-behavior: auto !important;`,
  `  }`,
  `}`,
  `:root[data-motion="off"] :not(.ds-motion-safe),`,
  `:root[data-motion="off"] :not(.ds-motion-safe)::before,`,
  `:root[data-motion="off"] :not(.ds-motion-safe)::after {`,
  `  animation-duration: 0.01ms !important;`,
  `  animation-delay: 0s !important;`,
  `  animation-iteration-count: 1 !important;`,
  `  transition-duration: 0.01ms !important;`,
  `  transition-delay: 0s !important;`,
  `  scroll-behavior: auto !important;`,
  `}`,
);

/**
 * Stand-in fonts. Until a web font arrives, text shows in the next family in
 * its stack; when the font lands, every line whose width differs re-wraps
 * and the page hops. These @font-face rules wrap a font the device already
 * has (Arial for IBM Plex Sans, Georgia for Ancizar Serif, Menlo for
 * JetBrains Mono) and scale it so
 * the same words take the same room:
 *
 *   size-adjust  — measured, per weight: width of real storefront copy in
 *                  the web font ÷ its width in the local font (see
 *                  03-tokens.md, "Stand-in fonts", for the numbers).
 *   ascent/descent/line-gap-override — the web font's own vertical metrics,
 *                  so `line-height: normal` and baselines don't move.
 *                  Chromium and Firefox multiply these by size-adjust, hence
 *                  the division. Safari ignores them (no layout effect while
 *                  line-height is set, which it is everywhere).
 *
 *   unicode-range — the characters the web font itself is served for (the
 *                  union of Google's subsets). A stand-in must not cover MORE
 *                  than the font it stands in for: without this line every
 *                  character Plex lacks ("→", "✓", symbols) moved from the
 *                  system font to Arial for good, and a line with an arrow in
 *                  it wrapped differently even with Plex loaded.
 *
 * A device without the local font (Android has no Arial) skips the family
 * and falls through to the rest of the stack, exactly as before.
 */
const pct = (n) => `${Math.round(n * 10000) / 100}%`;
const fallbackFonts = lines(
  ``,
  `/* ─── Stand-in fonts (metric-matched to the web fonts) ─ */`,
  ...Object.entries(p.font.fallback).flatMap(([family, f]) =>
    f.faces.map((face) =>
      [
        `@font-face {`,
        `  font-family: '${family}';`,
        ...(face.style ? [`  font-style: ${face.style};`] : []),
        `  font-weight: ${face.weight};`,
        `  src: ${face.local.map((n) => `local('${n}')`).join(', ')};`,
        `  size-adjust: ${pct(face.sizeAdjust)};`,
        `  ascent-override: ${pct(f.ascent / face.sizeAdjust)};`,
        `  descent-override: ${pct(f.descent / face.sizeAdjust)};`,
        `  line-gap-override: ${pct(f.lineGap / face.sizeAdjust)};`,
        `  unicode-range: ${f.unicodeRange};`,
        `}`,
      ].join('\n'),
    ),
  ),
  ``,
);

/*
 * Self-hosted web fonts → dist/fonts.css. Separate from tokens.css so a
 * consumer that already serves the fonts (the storefront) doesn't load them
 * twice. Variable files: one download covers every weight. latin-ext only
 * downloads when a page uses one of its characters.
 */
const FONT_RANGES = {
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  'latin-ext': 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
};
/*
 * Ancizar Serif draws its lowercase 15% shorter than IBM Plex Sans (x-height
 * 0.453 to 0.531). Scaled here, one font-size token looks the same size in
 * either face and a headline takes the room it took in Plex Semibold. Safari
 * before 17 ignores it and shows headlines a little smaller. A consumer that
 * serves its own fonts needs the same line.
 */
const ANCIZAR_FIT = 1.17;
const webFont = (family, file, weight, style, fit) =>
  Object.entries(FONT_RANGES).map(
    ([subset, range]) => `@font-face {
  font-family: '${family}';
  font-style: ${style};
  font-weight: ${weight};
  font-display: swap;${fit ? `\n  size-adjust: ${pct(fit)};` : ''}
  src: url('./fonts/${file}-${subset}-wght-${style}.woff2') format('woff2');
  unicode-range: ${range};
}`,
  );
const webFonts = [
  ...webFont('IBM Plex Sans', 'ibm-plex-sans', '100 700', 'normal'),
  ...webFont('IBM Plex Sans', 'ibm-plex-sans', '100 700', 'italic'),
  ...webFont('Ancizar Serif', 'ancizar-serif', '100 900', 'normal', ANCIZAR_FIT),
  ...webFont('Ancizar Serif', 'ancizar-serif', '100 900', 'italic', ANCIZAR_FIT),
  ...webFont('JetBrains Mono', 'jetbrains-mono', '100 800', 'normal'),
].join('\n');

mkdirSync(join(root, 'dist/fonts'), { recursive: true });
for (const f of readdirSync(join(root, 'fonts'))) copyFileSync(join(root, 'fonts', f), join(root, 'dist/fonts', f));
writeFileSync(join(root, 'dist/fonts.css'), webFonts + '\n');
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist/tokens.css'), css + adaptive + fallbackFonts + globals + '\n');
console.log('✓ dist/tokens.css written');

// Motion subset for the JS export (src/index.ts → @ds/motion). Written as
// its own small file so JS consumers bundle ~1KB of timing values instead
// of the whole token tree. Generated — edit tokens.json, not this file.
const motionSubset = {
  $comment: 'Generated by scripts/build-css.mjs from tokens.json — do not edit',
  duration: p.transition.duration,
  easing: p.transition.easing,
  stagger: p.motion.stagger,
  distance: p.motion.distance,
};
writeFileSync(join(root, 'src/motion.json'), JSON.stringify(motionSubset, null, 2) + '\n');
console.log('✓ src/motion.json written');
