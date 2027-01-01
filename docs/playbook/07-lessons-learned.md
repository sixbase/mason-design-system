# 07 — Lessons Learned

> Bugs we hit and the rule each one left behind, by topic. Dates and full stories are in git history; decisions are in [06-decisions-log.md](./06-decisions-log.md). The how-to chapters (`03`, `04`, `05`, `09`, `13`, `14`) state the same rules in context.

## Adding a lesson

Put it under its topic as one line: the rule in bold, then the reason in a sentence or two. No rule, no lesson. Keep the `<a id>` at the start, because other chapters link to it. If a lesson led to a decision, link the entry.

**Topics:** [Packages and builds](#packages-and-builds) · [Tokens and colour](#tokens-and-colour) · [CSS and layout](#css-and-layout) · [Motion and speed](#motion-and-speed) · [Components](#components) · [Accessibility](#accessibility) · [Testing and review](#testing-and-review) · [Workbench, stories and docs](#workbench-stories-and-docs) · [Shopify and Liquid](#shopify-and-liquid)


## Packages and builds

- <a id="types-export-order"></a>**`types` comes first in every `exports` condition in package.json.** TypeScript reads conditions in order; if `import` is first it finds the `.mjs` file and no types.
- <a id="tsup-extensions"></a>**Package exports must name the files tsup really writes: `.mjs` for ESM, `.js` for CJS.** There is no `.cjs`.
- <a id="tsup-clean"></a>**tsup with `splitting` needs `clean: true`.** Old hashed chunks piled up in `dist` (10MB, 184 files) and would have been published.
- <a id="radix-duplicates"></a>**Update all `@radix-ui/*` packages together, and check the lockfile for duplicates.** Two copies of the layer package mean two separate "top layer" stacks: a menu inside a dialog cannot be clicked, and Escape closes both. Check the lockfile, not `node_modules/.pnpm`, which keeps stale folders.
- <a id="pnpm-update"></a>**Never run `pnpm update -r` to patch one indirect package.** It raised every minimum version and pulled React 19 into the test tools. Add temporary `pnpm.overrides`, install, remove them, install again: the lockfile keeps the patch and nothing else moves.
- <a id="tokens-two-builds"></a>**A token change needs the full tokens build: `pnpm --filter @ds/tokens build`.** The dev script builds the CSS once, then watches only TypeScript.
- <a id="token-build-fails-silently"></a>**A script that generates CSS must stop on any reference that does not exist.** The token build once wrote `--color-info-foreground: undefined;`, which CSS accepts without an error. References now go through a lookup that throws.
- <a id="tokens-json-not-importable"></a>**Read token values in components from the CSS variable at runtime, with a documented fallback.** `@ds/components` cannot import `@ds/tokens/json`: its TypeScript config has no `resolveJsonModule`.
- <a id="workbench-source"></a>**Component edits show at once in the workbench, but need a library build anywhere else.** The workbench reads component source. The docs site and other consumers read `dist/`.
- <a id="check-the-build"></a>**Check the build that ships, not only the dev server.** The published workbench once lost the Container, Icon and LayoutGrid styles while `pnpm dev` looked perfect. CI now audits `vite preview`.
- <a id="lightning-css-scroll-animation"></a>**An app that ships our CSS through Lightning CSS (the Vite 8 default) must set `build.cssMinify: false`.** It rewrites a scroll animation's automatic duration as `0s`, and every fully visible Carousel slide disappears. No test or console error reports it; look at a Carousel in the production build.
- <a id="css-import-per-module"></a>**Every file that renders a component imports the stylesheet it needs.** Ready-made icons relied on `Icon.tsx` having loaded `Icon.css`; used alone, they drew at zero size.
- <a id="ci-time-limits"></a>**Every CI job gets a time limit, and no step installs system packages it does not need.** A stalled `apt-get` held a merge for over ten minutes; GitHub's own limit is six hours.
- <a id="app-reset-hides-gaps"></a>**Test components on a bare page, not only in our apps.** Both apps set `box-sizing: border-box` themselves, which hid that the shipped CSS never did: on a page without it, Checkout ran off the screen.
- <a id="parallel-collisions"></a>**After several people or agents edit in parallel, review the combined diff component by component.** Seven parallel passes produced rules that fought each other: a hover outranked a press, a child undid its parent's width cap.

## Tokens and colour

- <a id="color-rename-bug"></a>**Never give a CSS variable a hardcoded fallback, and search the whole repo after renaming a token.** Missing variables fail silently, and fallbacks hid the breakage after `gray` became `stone`. The same goes for new names: check they exist in `tokens.json`. `check-css` now rejects undefined ones.
- <a id="composite-tokens"></a>**Give a value with a meaning a token name.** The modal overlay used a bare `40%`; it is now `--color-overlay`.
- <a id="composite-tokens-nested-theme"></a>**Declare any token built from semantic colours in every mode block, not only on `:root`.** A nested `.dark` region inherits the value already computed in light. `compositeBlock()` in `build-css.mjs` does this.
- <a id="color-mix-contrast"></a>**Use `color-mix(…, transparent)` only for decoration, never for text, borders or fills that need contrast.** At low percentages it cannot reach 3:1 or 4.5:1. Use solid tokens.
- <a id="translucent-hairline"></a>**A line that must look the same on several backgrounds is a translucent mix of the foreground, not a lighter solid step.** A solid step fell to 1.03:1 on tinted panels. Opacity multiplies too: check the product before fading an already faint token.
- <a id="edge-inside-elevation"></a>**An edge beside a shadow is see-through, and part of the shadow.** Our solid beige border was lighter than the shadow touching it, so every raised surface looked smudged. A see-through *border* is not enough: on a standard screen, Safari's engine leaves out the shadow under it. As the shadow's first layer (`0 0 0 1px`) both engines agree.
- <a id="dark-shadows-black"></a>**Dark mode needs its own shadows, in pure black.** Ours used stone-950, the exact color of the dark page, so they were there and could not be seen.
- <a id="shadow-direction"></a>**A bar at the bottom of the screen casts its shadow up.** Two of them cast it down, off the screen, and had no visible lift.
- <a id="see-through-overlap"></a>**Two see-through lines may touch but not overlap.** The Popover arrow's edge crossed the panel's and left a dark dot at each joint.
- <a id="semantic-token-gap"></a>**Run an accessibility audit on every component before calling the colour tokens finished.** That is how the missing step between `foreground-subtle` and `foreground` was found.
- <a id="subtle-equals-surface"></a>**Icon-button hover is `--color-secondary`, never `--color-background-subtle`.** In dark mode that fill is no lighter than the panel behind it. Also keep error fields out of generic `:hover` rules, which outrank the error class.
- <a id="print-dark-filters"></a>**Dark-mode image filters apply to screens only.** Print always uses light tokens, so an inverted logo printed white on white.
- <a id="svg-logo-dark"></a>**A one-colour logo loaded as `<img>` needs `filter: invert(1)` in dark mode; a multi-colour one must be inline SVG.** An `<img>` cannot use `currentColor`.
- <a id="edge-from-own-color"></a>**An edge that must show on any color is worked out from that color: `oklab(from var(--swatch-color) min(l, 0.63) a b)`.** Not `oklch`: Chrome treats the hue of a near-gray as missing, and cream's edge came out pink. One gray for all outlined cream correctly and put a dirty rim on brown. Capping the lightness changes only colors close to a light page; on a dark one use `max()`.
- <a id="ring-inside"></a>**Draw a selection ring inside the control's box.** Outside, it breaks the line with the label above and closes the gap to its neighbor. Once the ring is there, drop the control's own edge: two outlines read as a mistake.
- <a id="tap-before-ready"></a>**A control far down a docs page loads with `client:idle`, not `client:visible`.** `client:visible` starts loading its script when the control scrolls into view, so a quick tap on a slow phone lands on a button that does nothing yet.

## CSS and layout

- <a id="center-with-margins"></a>**Center a fixed panel with `inset: 0; margin: auto`, not `translate(-50%, -50%)`.** A transform can leave the panel between two pixels, and the browser then blurs every edge and letter. With margins it draws on whole pixels. Measured on a standard screen, Modal's edge went from three in-between shades to one clean step.
- <a id="css-media-vars"></a>**Write the breakpoint's pixel value in `@media`, with a comment naming the token.** CSS variables do not work there. `check-css` rejects any other width.
- <a id="flex-overflow"></a>**When an ellipsis does not appear, look for the first ancestor without `min-width: 0`.** Every flex or grid parent up the chain needs it.
- <a id="grid-needs-a-column"></a>**A `display: grid` that only sets a `gap` still needs `grid-template-columns: minmax(0, 1fr)`.** The column it makes by itself is as wide as its widest child, so one row of links widened a 320px page by 60px.
- <a id="centred-column-overflow"></a>**In a centred flex column, cap children at `max-width: min(100%, …)`.** A child is as wide as its longest word, and one long word pushed a 320px page 230px sideways. `.ds-text` and `.ds-heading` do this; wrapper boxes need it too.
- <a id="icon-button-flex-shrink"></a>**An icon button beside something that can grow needs `flex-shrink: 0`.** Otherwise its declared width is ignored.
- <a id="fixed-width-card-grid"></a>**A component that may sit in a fluid grid needs a `fluid` option.** A 220px card in a `1fr` column leaves phantom gaps.
- <a id="fixed-intrinsic-320"></a>**Check layouts at 320px, not 375px.** A quantity selector beside a fixed image column pushed Remove off the screen.
- <a id="gap-escalation"></a>**Grids use at most two gap sizes (phone and desktop), the same for rows and columns.** Three steps read as noise.
- <a id="fixed-height-antipattern"></a>**Before adding a fixed height and a scroll bar, ask whether the box could just be taller.**
- <a id="safe-area-per-breakpoint"></a>**Repeat the safe-area `max()` in every breakpoint that sets that padding again.** A later shorthand wipes it.
- <a id="css-vs-js-responsive"></a>**Render everything and let CSS decide what shows at each width.** JavaScript locks in one breakpoint at render time.
- <a id="collection-filters-single-render"></a>**A component that handles phone and desktop itself is rendered once.** Rendering CollectionFilters twice duplicated its live regions and inputs.
- <a id="form-font-inheritance"></a>**Form elements do not inherit fonts; the global reset in `tokens.css` handles it.**
- <a id="global-css-safety-nets"></a>**Check the global layer in `tokens.css` before adding focus, motion or font rules to a component.** An audit once "found" 20 missing rules that the global layer already covered.
- <a id="where-base"></a>**Base styles that other components restyle belong in `:where()`.** `.ds-icon` had the same weight as the header's hidden theme icon, so load order decided whether sun and moon both showed.
- <a id="reset-beats-where"></a>**Styles for plain tags must be two tags strong: `html :where(.ds-rich-text) ul`.** Fully inside `:where()` they lost to the page's own reset, and every list lost its bullets. One class would be too strong: it restyled the components placed in the text.
- <a id="typography-specificity"></a>**A component that styles a `<Text>` or `<Heading>` child needs a two-class selector: `.ds-block .ds-block__el`.** One class ties with `.ds-text`, and import order picks the winner.
- <a id="redundant-declarations"></a>**Delete a declaration that repeats what the inner component already sets.** It is a hidden override that breaks when the inner component changes.
- <a id="dead-css-classes"></a>**Every class name has a style, or it goes.** A class with no CSS is either dead code or a missing style.
- <a id="dead-rule"></a>**When a fix makes a rule run for the first time, compare every view before and after.** Correcting `text-box-trim` switched it on in 26 files. Lint, types and 1,435 tests passed while every input cut the tails off its letters; only screenshots showed it.
- <a id="text-box-trim-invalid"></a><a id="font-vertical-centering"></a>**Optical centring is `text-box-trim: trim-both`, never `both`, and never on native inputs or table cells.** `both` is invalid, so it was ignored for months while a fallback ran everywhere. Test that a new CSS property applies with `CSS.supports()`. It has no effect on a flex root with direct text. After a font change, check badges and tags first.
- <a id="heading-text-wrap-balance"></a>**Never shape line breaks with `&nbsp;` or `<br>` in heading text.** `.ds-heading` balances its own lines. Use a non-breaking space only for things that belong together, such as "10 kg".
- <a id="safari-scrollbars"></a>**Do not style Safari's scroll bars.** Safari can show a coloured bar or an auto-hiding one, never both. The standard `scrollbar-*` properties colour the others and leave Safari's alone. A permanent bar may just be the macOS setting.
- <a id="scrollbar-hover"></a>**To quiet a scroll bar, hide it and fade the edges; do not reveal it on hover.** Chromium keeps painting the old state. Headless Chromium also hides scroll bars unless started with `ignoreDefaultArgs: ['--hide-scrollbars']`.
- <a id="scroll-shadow-standard"></a>**Rows that scroll sideways use the shared `.ds-scroll-fade`.** Three hand-made versions drifted apart.
- <a id="mask-cuts-reach"></a>**A mask cuts off everything outside its box, taps included.** With `.ds-scroll-fade` on a row that no longer scrolls, 44px tap areas shrank to the row's height and focus rings lost their edges. Turn the mask off at the width where the row stops scrolling.
- <a id="hidden-scale-overflow"></a>**A hidden child at `scale(1.02)` still makes its parent "scrollable".** `scrollWidth > clientWidth` then says there is a row to swipe when there isn't. Compare with something only a real row can reach.
- <a id="line-clamp-names"></a>**Never cut a product name to one line.** The end of the name is the phone model: "18 Pro" and "18 Pro Max" became the same words in the cart, the search list and the add-to-bag bar.
- <a id="sticky-cell-borders"></a>**A table with sticky cells needs `border-collapse: separate`, with the lines on the cells.** Collapsed borders belong to the table, so they scroll away from under a cell that stays.
- <a id="view-timeline-rtl"></a>**Limit per-item scroll animations to `:dir(ltr)`, and look at right-to-left screenshots.** Chromium reports every slide of a right-to-left row as not yet entered. The whole row was invisible and all tests passed.
- <a id="size-adjust-second-face"></a>**Fit a second typeface once, with `size-adjust` in its `@font-face`, not by raising sizes.** Two faces at one `font-size` rarely look the same size: compare their x-heights. Scaled at the source, every size token keeps working for both.
- <a id="number-and-unit"></a>**Put a no-break space (U+00A0) between a number and its unit.** `text-wrap: balance` moves line ends anywhere it likes, and split "22 g" over two lines. The sample texts use it; it looks like a normal space in the source, so copy it with care.
- <a id="hanging-marks"></a>**A quotation mark needs its own box.** As plain text beside a letter it is kerned with it: Ancizar pulls “ into E and T, and ” over the full stop. An `inline-flex` box with `inline-size: 0` stops that and takes no room on the line. An absolutely positioned mark with no `inset` lands in a different place in Safari and in Chrome, so pin it.
- <a id="pretty-and-generated-content"></a>**`text-wrap: pretty` stops guarding the last line when something inline follows the words,** such as a closing mark from `::after`. Measured: a last line 15% full where it was 32% without the mark. Join the last two words with a no-break space.
- <a id="hanging-needs-room"></a>**Anything that hangs outside its box needs space kept for it.** The quote marks took no room, so on a phone they stood 4–8px from the screen's edge, and no check saw it: nothing overflowed. Measure from what people see, not from the box.
- <a id="liquid-escape-append"></a>**Shopify escapes text added to an already escaped string.** `| escape | append: '&nbsp;'` shows "&nbsp;" as letters on the page. Join first, with a real no-break space, then escape. Local Liquid engines don't do this, so look at the draft page after every Liquid change.
- <a id="real-length-samples"></a>**Test with text as long as the real thing.** The wall looked finished with one-line samples; the shop's own quotes are three times longer and needed another font.
- <a id="fit-content-long-word"></a>**A `fit-content(100%)` column still grows to its longest word,** unless its children have `min-width: 0`.
- <a id="wrap-by-row-width"></a>**To make a flex row wrap at a set width, and not when its text runs out of room, give the first item `flex: 1 1 calc((width - 100%) * 999)`.** Side by side, one long name otherwise drops its stars a line below its neighbours'.
- <a id="ask-the-column"></a>**A component that can sit in a column asks its own width, not the screen's.** The cart line went wide from a 640px screen, but a tablet's cart column is 460px. Use `container: name / inline-size` on the root and lay out an inner element; an element cannot query itself.
- <a id="anywhere-shrinks"></a>**`overflow-wrap: anywhere` lets a table column or grid track shrink to one letter.** `break-word` breaks only when a word really does not fit. Use `anywhere` for codes and links, and give words that must stay whole `break-word`.

## Motion and speed

- <a id="lcp-opacity-zero"></a>**Anything visible at first paint starts its fade at `--opacity-ghost`, never 0.** The browser does not count an element at opacity 0 as painted: homepage LCP went from 0.62s to 1.25s on a slow phone.
- <a id="reveal-hide-after-load"></a>**Hide content for a reveal only after the animation library has loaded, and only below the fold.** Otherwise a slow script means blank sections, and a failed one means they stay blank.
- <a id="reduced-motion-delays"></a>**The reduced-motion reset must zero delays as well as durations.**
- <a id="reset-kills-fallback"></a>**A gentle animation that must survive reduced motion carries `.ds-motion-safe`.** The global `!important` reset froze Spinner as a closed ring. The element must then handle reduced motion and `data-motion="off"` itself.
- <a id="reduced-motion-off-screen"></a>**A looping animation needs its own still state for reduced motion.** The reset parks it on its last frame, which may be off-screen or half-way.
- <a id="measure-then-animate"></a>**Turn a transition on with the state it needs, not with a class that arrives with the first change.** The Tabs underline jumped on the first switch, because the class allowing it to slide landed after the move. Sample the value frame by frame: a screenshot of the end looks right either way.
- <a id="reset-makes-transitions"></a>**The reduced-motion reset gives every element a (very short) transition, including ones that had none.** Radix hides a tooltip's tail with `visibility` until it is measured; the reset turned that into a transition, and the tail came in after the bubble. Where a library flips a property by script, set `transition-property: none`.
- <a id="stretched-line"></a>**Slide a marker with `left` and `width`, not by stretching a 1px box with `scaleX`.** Safari draws the box first and stretches the picture, so the tab underline went soft and its ends wobbled. One 2px line costs nothing to lay out.
- <a id="skeleton-shimmer"></a>**Move a layer with `transform`; do not animate a gradient's position.** The second repaints every frame.
- <a id="beats-then-still"></a>**Decoration that moves stops within five seconds** (WCAG 2.2.2). The stock dot pulsed for as long as the page was open; now it beats twice. Loops are for real waiting: Spinner, Skeleton, an unknown-length ProgressBar.
- <a id="pause-offscreen"></a>**Stop timers for things nobody can see.** Countdown pauses while off-screen.
- <a id="animate-behind-dialog"></a>**Do not animate content behind a dialog.** Filter taps took a median 204ms because the grid was animating behind the drawer; now 124ms. Compare builds by alternating them, since one run varies by half.
- <a id="io-over-scrolltrigger"></a>**Use IntersectionObserver to decide when, GSAP to decide how.** ScrollTrigger is 18KB and works on the main thread; keep it for effects tied to scroll position.
- <a id="scrolltrigger-snap"></a>**Set up parallax only on images not yet in view.** Creating it applies the start state at once, so a visible image jumps.
- <a id="stagger-per-child"></a>**Reveal each child of a group as it enters, not the whole group.** On phones the lower cards played off-screen. Pair a negative bottom margin with a "fully visible" check, or short content at the end of a page never appears.
- <a id="flip-react-exit"></a>**To fade out an item React removed, clone it, pin the clone in place and mark it `aria-hidden` and `inert`.** Never put the original back; React no longer owns it.
- <a id="flip-simple"></a>**Pass `simple: true` to `Flip.getState`.** Without it each item costs a layout: 48 cards took over 50ms.
- <a id="splittext-revert"></a>**Keep `data-motion="split"` for text that does not change.** GSAP's own `revert()` rebuilds the text and React stops updating it; `@ds/motion` restores the original nodes instead.
- <a id="first-format-cost"></a>**Expect the first price formatted on a page to cost about 42ms on a slow phone.** Caching fixes every later one. The Liquid storefront formats on the server.

## Components

- <a id="radix-slot-aschild"></a>**With `asChild`, pass exactly one child.** Guard extra elements such as spinners behind `!asChild`.
- <a id="radix-select-aria"></a>**Name Radix triggers with `aria-labelledby`, not `htmlFor`.**
- <a id="radix-portal"></a><a id="radix-portal-gotchas"></a>**Content rendered in a portal sets its own `font-family` and takes its variants as props.** It leaves the page tree, so ancestor styles never reach it. Set `aria-controls` only while it is open, and pass `aria-describedby={undefined}` when there is no description.
- <a id="display-none-override"></a>**Hiding part of a component from outside means the component is missing an option. Add it.**
- <a id="raw-html-in-components"></a><a id="footer-raw-tags"></a><a id="raw-html-in-demos"></a>**Use `<Heading>` and `<Text>` everywhere: components, stories, sheets and docs.** People copy demos. When adding tests to an old component, check it against today's rules too.
- <a id="heading-level-prop"></a><a id="heading-level-prop-bug"></a>**Heading takes `as="h1"` to `as="h4"`; there is no `level` prop.** `level={1}` silently rendered an `<h2>`, and two pages had no `<h1>`. Type-checking stories and sheets now catches it.
- <a id="heading-style-leak"></a>**A component with headings inside must hold up against a site's own `h3` styles.** Radix Accordion renders a real `<h3>`.
- <a id="no-results-timing"></a>**Say "No results" only when the results belong to the current query.** PredictiveSearch said it while still waiting to search.
- <a id="gallery-picture"></a>**After a variant change, a gallery follows the picture, not the position.** Slot 2 became the new colour's back photo.
- <a id="price-display-collapse"></a>**PriceDisplay sizes its own text, so never add a `.ds-text--{size}` class inside it.** The two tie, and the wrong one may win. A sale price turns red by itself when `comparePrice` is set.
- <a id="hidden-needs-a-way-back"></a>**Anything hidden to save space needs a way back.** A "…" that was only text hid two levels of a breadcrumb from every phone.
- <a id="container-not-screen"></a>**Ask how wide the component is, in `rem`, not how wide the screen is.** `@container (max-width: 18rem)` also answers for a sidebar and for doubled text; `@media` in px misses both.
- <a id="fold-then-remove"></a>**Something above the page folds before it is removed.** Taken out at once, it throws everything under it up. Animate its `height` to 0 with the content held at the bottom, and it leaves like something scrolled away.
- <a id="radix-waits-for-animations"></a>**Radix removes a closing panel at once unless a CSS *animation* is running; it does not wait for transitions.** Give the closed state an animation as long as the transition (`internal/leave.css`). Its Collapsible also switches transitions off on its own element while it measures, so put them on a child.
- <a id="slow-start-is-lag"></a>**A closing curve that starts flat reads as lag.** `cubic-bezier(0.618, 0, …)` had moved 2% after 100ms, so × seemed not to work. Record the first frames, not just the whole.
- <a id="ios-active"></a>**Turning off the tap flash (`-webkit-tap-highlight-color`) means every control needs its own `:active`.** And on an iPhone `:active` does nothing on a page without a touch listener.
- <a id="crossfade-gap"></a>**Fading one picture out while the next fades in shows the background half-way.** Keep the old one solid underneath until the new one covers it.
- <a id="hold-the-longest"></a>**Give text that changes the room of its longest version.** Put every version in one grid cell and show one: hidden copies in `data-` attributes and `::after` stay out of the accessibility tree and out of copied text. A width in pixels breaks with the next translation. Let the hidden copies wrap (`white-space: normal`): they still ask for a full line, but no longer insist on it at double text size.
- <a id="solo-stories"></a>**A story that opens over the page sets `parameters: { solo: true }`.** The workbench then leaves it off the page of all states, and the phone audit checks it alone.

## Accessibility

- <a id="combobox-focus-pattern"></a>**In a combobox, focus stays on the input; point to the active option with `aria-activedescendant`.** Moving focus stops people typing. Hide Safari's own clear button on `type="search"` when you draw one.
- <a id="aria-disabled-focus"></a>**A control that can disable itself while focused uses `aria-disabled`, not `disabled`.** A disabled button drops focus to the top of the page.
- <a id="safari-click-focus"></a>**Overlays return focus through `internal/dialog-opener.ts`.** Safari does not focus the button you click, so "whatever had focus" is the page body.
- <a id="live-region-first"></a>**A live region exists empty first, then fills when something changes.** One inserted with its text is often skipped. Do not copy one into a dialog, or it announces twice.
- <a id="alert-hidden"></a>**Give every `role="alert"` an explicit `aria-live`.** Without it, an open dialog silences it.
- <a id="aria-label-no-role"></a>**Put `aria-label` only on an element with a role.** On a plain `<span>` it is ignored; use visually hidden text.
- <a id="heading-name"></a>**Keep controls beside a heading, not inside it.** Everything inside becomes its name. CSS content counts too: write a required star as `content: ' *' / ''`.
- <a id="inset-outline"></a><a id="focus-ring-inset-overflow"></a><a id="scroll-outline"></a>**Where a focus ring can be clipped or covered, draw it inside (`--focus-ring-inset`, or `outline` with a negative offset) or with an overlay.** A box-shadow ring disappears under `overflow: hidden` and under the next slide. A link around a card shows its ring on the card.
- <a id="forced-colors"></a>**Never show a state with only a background or shadow.** Windows High Contrast removes both. Add a transparent outline or border, which that mode turns visible.
- <a id="opacity-ring"></a>**Remove a disabled control's fade while it has focus.** Opacity fades the ring too: 1.9:1.
- <a id="sticky-focus"></a><a id="scroll-padding-sticky"></a>**Offset `scroll-padding` and sticky elements by the header height, but exempt focus inside the sticky bar itself.** Without the first, focus hides under the header. Without the second, closing a drawer jumped the page 408px; return focus with `preventScroll` when the opener is visible.
- <a id="radix-highlight"></a>**Highlight Radix list items with `[data-highlighted]:not(:hover)`, not `:focus-visible` alone.** Radix moves focus on hover, so `:focus-visible` matches for mouse users too. Select adds `:focus-visible` as well: opened by touch, its first row is highlighted without anyone choosing it.
- <a id="hit-area-selection"></a>**Pick the tap-area method by what is next to the control.** Alone: a centred `::after` of `max(100%, var(--size-hit-area))`. Beside others: the same, only for touch, with wider gaps. Full-width rows: `min-height: var(--size-hit-area)`. Links inside text: grow the height only.
- <a id="hit-test"></a>**Two tap areas must meet, not overlap: `gap = hit area − visible size`.** Where they overlap, the later control wins and the earlier one shrinks. Check with `elementFromPoint`, not by reading CSS.
- <a id="field-hit-area"></a>**Text fields need a real `min-height` of 44px on touch.** An `<input>` has no `::after`. Controls beside it must grow with it.
- <a id="tap-room-outside"></a>**Grow a tap area on the outside of the block, not between its parts.** Checkbox rows grew to 44px between the label and its hint, so on a phone each hint sat closer to the next option than to its own.
- <a id="frame-not-overlay"></a>**Draw a field's box on the wrapper, not the input.** Icons and units laid over an input covered long values, and only one width of icon ever fitted. Give the inner input a negative margin of one border, or its tap area is 42px inside a 44px box.
- <a id="autofill-inset"></a>**Only an inset shadow covers the browser's autofill colour.** `background-color` is ignored; set `-webkit-text-fill-color` too, or saved text turns black in dark mode.
- <a id="jest-dom-switch"></a>**`toBeRequired()` does not know `role="switch"`.** Check `aria-required` directly.
- <a id="ios-zoom-fluid-base"></a>**Form controls pin their text to 16px on touch.** iOS zooms the page when a focused field is smaller.

## Testing and review

- <a id="jest-axe-setup"></a>**axe needs `expect.extend(toHaveNoViolations)` in the setup file.**
- <a id="configure-axe"></a>**Test overlays with axe on `baseElement`, and set axe options through `globalOptions`.** `configureAxe()` returns a new function nobody was using, and nine tests scanned an empty box.
- <a id="axe-half-truth"></a>**When axe is wrong, test the thing it cannot see; do not switch the rule off.** An open Select hides the page and holds Tab in its list. axe sees only the hiding, so the phone audit now presses Tab and drops the finding only if focus stays put.
- <a id="node-localstorage-stub"></a>**Browser shims live in `packages/components/vitest.setup.ts`, not in individual tests.** Node 22 and later ship a broken `localStorage` that hides jsdom's.
- <a id="mutation"></a>**Plant bugs to find tests that prove nothing.** 24% of 163 planted bugs survived the suite; 4% after the fixes. Test money with values like 19.99.
- <a id="stub-shape"></a>**A stub has the same shape as the real thing.** A plain object standing in for `document.fonts` broke later tests.
- <a id="gsap-vars-mutated"></a>**Copy the options before checking what was passed to GSAP.** GSAP writes its defaults into your object.
- <a id="visual-pass"></a><a id="icon-audit-render-check"></a>**Look at the rendered result; tests cannot see layout.** Screenshots found about 60 bugs that 1,177 tests had passed. Three code reviews called an invisible icon correct because its path was.
- <a id="full-page-shots"></a>**Do not judge pop-ups in a full-page screenshot.** Taking one resizes the page, and an open menu jumps or closes. Scroll to it and take the visible screen.
- <a id="whole-pages"></a>**Read whole store pages at phone width, as a shopper.** Four rounds on single components missed a footer taller than the screen and a missing Add to Bag. Use realistic pictures: nobody judges a grey box.
- <a id="mid-swipe"></a>**Judge scrolling half-way through a swipe, in both themes.** Resting screenshots looked right while every swipe showed a hard cut.
- <a id="sample-motion"></a>**Judge animation by numbers sampled every frame, not by screenshots.** That is how an L-shaped flight path was found.
- <a id="shift-audit"></a>**Look for movement by measuring every box before and after a click.** 1,600 controls in two widths took minutes and found faults no still picture shows: a row of page numbers that changed length, a button that grew while it loaded. `pnpm --filter @ds/workbench audit:shift` prints the list.
- <a id="shift-live"></a>**Look for movement on the real shop too, with something in the bag.** Buttons drawn by someone else (Shop Pay, reviews) are missing from saved pages and stories. The browser's own `layout-shift` report names what moved. Check the stand-in font first: on a machine without Arial, every page seems to shift as it loads.
- <a id="total-room"></a>**Room for the next number, not only the next line.** In the storefront's cart table the stepper slid left under the pointer as the total went from "$69.99" to "$139.98", because that column was as wide as its text. A column of money beside a control needs a `min-width` for a total or two larger.
- <a id="text-200"></a>**Check at double text size: `pnpm audit:mobile --text=200`.** Type grows and boxes do not. Look at the screenshots too; a needless "…" passes the check. The audit waits for the page to stop growing first; without that, a slow machine measured a link while the pinned bar still covered it.
- <a id="measure-fixed-bars"></a>**A bar fixed over the page measures itself and publishes its height.** Room reserved from tokens was too small once text was enlarged, and the bar covered the last footer link. CookieConsent and StickyAddToCart both do this.

- <a id="test-mid-scroll"></a>**Test anything tied to scrolling at several speeds, with stops and a bounce, not only at rest.** The browser's bar was right after every jump to the top and wrong after a slow scroll: iPhone Safari looks once, and while a finger moves the page it does not lay out sticky boxes again. Desktop engines do both, so they never show it; imitate the phone's rule in the test ([`09`](./09-layout-grid.md#the-top-edge)).
- <a id="be-the-page"></a>**A simulation proves nothing until it reproduces what the real device showed.** Three rounds of the color behind the clock passed our own iPhone imitation, and the third shipped a light strip. The imitation only checked the rule we had assumed. The one that worked was first made to fail on the two versions the owner had seen fail ([`09`](./09-layout-grid.md#the-top-edge)).
- <a id="webkit-here"></a>**Check Safari's engine without a Mac:** `apt-get install webkit2gtk-driver xvfb`, then drive `WebKitWebDriver` over HTTP. It is the current Safari engine, not an iPhone: no touch, no toolbar, and it rounds letter widths, so compare layout, not single pixels.
- <a id="measure-the-fallback"></a>**Test a fallback in a browser that needs it.** Strip the modern property from the built CSS and take the same pictures. The centering fallback had made older browsers worse since the day it was added.
- <a id="mobile-emulation-overflow"></a>**In phone emulation, compare the page's `scrollWidth` with the width you asked for, not `innerWidth`.** Chromium widens `innerWidth` to fit an overflowing page, so the check always passed.
- <a id="audit-hung-tab"></a>**Give every step of an unattended check its own time limit.** One browser tab stopped answering and the docs-site check sat silent for the ten minutes CI allows. `mobile-audit.mjs` now gives a view one minute, tries a new tab, then reports it.

## Workbench, stories and docs

- <a id="story-order"></a>**Write stories in the order you want to review them.** Module exports are alphabetical, so the workbench reads the order from the source text.
- <a id="docs-example-parity"></a><a id="docs-token-drift"></a><a id="gallery-inline-styles"></a><a id="docs-audit-gap"></a><a id="shared-doc-utilities"></a>**Stories, sheets and docs compose real components and follow the same token rules as components.** They are the most copied code. Share a style or helper once it repeats, and check parity state by state, not page by page.
- <a id="page-level-demo-pattern"></a>**Build a page layout in the workbench before porting it to the storefront.** With only separate components to copy, the storefront invented its own collection page and nobody could say which side was right.
- <a id="workbench-storage"></a>**Check everything read from saved browser state, field by field.** One `null` blanked the whole workbench.
- <a id="compose-once"></a>**Call `composeStories()` once per file and keep the result.** Repeating it grew memory by about 17MB a pass.
- <a id="one-example"></a>**Write each example once.** The docs kept 5,139 lines of examples beside the stories. They drifted into other products, wrong specs and missing states, and nobody noticed because the stories were right.
- <a id="sample-catalogue"></a>**Sample products come from one shared list that matches the shop.** Mugs, dresses and tote bags made it impossible to judge a phone-case shop.
- <a id="overlay-specimens"></a>**Show an overlay open, on a whole screen.** A page of buttons that open things looks like a page of identical buttons.
- <a id="embedded-frames"></a>**Keep an embedded frame `inert` until someone points at it.** Otherwise whatever opens inside takes focus and scrolls the page. Radix menus also close when their window loses focus, which an embedded one always has.
- <a id="frames-take-the-keyboard"></a>**A frame whose menu opens on load takes the keyboard, `inert` or not.** The page looked fine, but Page Down and Tab did nothing until a click. Check `document.activeElement` after loading, and `blur()` a frame nobody chose.
- <a id="percent-max-width"></a>**In a grid, `max-width: 100%` needs a `minmax(0, 1fr)` column.** An `auto` column grows to the content first, so 100% is already too wide.
- <a id="offscreen-slide"></a>**Something that slides in from beyond the edge needs a clipping parent.** `position: fixed` doesn't help: a phone still widens the page to fit it.
- <a id="nested-round"></a>**A round button inside a round end needs the same gap on every side.** Measure all of them with the hover shape showing: at rest only the icon is visible, so the fault hides.
- <a id="hover-only-demo"></a>**Anything that comes alive on hover needs a way in by touch.** The docs' whole-screen examples were pictures on a phone, and nobody noticed on a computer.
- <a id="phone-keyboard"></a>**A phone's keyboard is invisible to CSS.** `100dvh` and `bottom: 0` still reach under it. Only `window.visualViewport` knows; compare it with a full-screen fixed element, not with `innerHeight`, which differs between browsers.
- <a id="focus-on-open"></a>**Focusing the first field when a dialog opens is a keyboard habit.** By touch it throws the phone's keyboard over a form nobody has read.
- <a id="fake-affordance"></a>**Never draw a handle that doesn't drag.** People try it.
- <a id="fixed-strip-clicks"></a>**A fixed full-width wrapper blocks clicks beside the card inside it.** Give the wrapper `pointer-events: none` and the card `auto`.
- <a id="zero-in-calc"></a>**The "nothing there" default of a length variable is `var(--spacing-0)`, not `0`.** A bare `0` inside `calc()` or `max()` voids the whole declaration.
- <a id="iframe-flash"></a>**Keep a new iframe hidden until it has loaded.** Dark frames flashed white.
- <a id="fixed-toolbar-rows"></a>**A toolbar above a preview keeps a fixed height.** Wrapping moved every frame by 46px.

## Shopify and Liquid

- <a id="shopify-theme-dev-cwd"></a>**Run `shopify theme dev` from the storefront repo root, nowhere else.** It makes the remote theme match the current folder, so the wrong folder deletes files. If you see `Failed to delete file "layout/theme.liquid"`, stop: delete the development theme (never the live one) and start again.
- <a id="shopify-settings-schema-validation"></a>**In `settings_schema.json`, `theme_documentation_url` is required, with exactly one of `theme_support_email` or `theme_support_url`.** An empty string is not a valid URL.
- <a id="shopify-cli-ssl"></a>**Retry a Shopify CLI SSL error before investigating it.**
- <a id="theme-port-text-drift"></a><a id="theme-port-audit-trail"></a><a id="theme-port-token-gaps"></a>**A port matches the React component's tag, classes and text size, not just its look.** Start from `git log -- packages/components/src/{component}/` and port that diff. If a token or component is missing, fix it here first.
- <a id="span-wrap-liquid-render"></a>**Never put a component snippet inside a `<span>`.** Most render a block element, so the browser closes the span early and its styles are lost.
- <a id="output-to-input"></a>**When a port swaps `<output>` for `<input>`, set both `width` and `min-width`.** An input has a built-in width of about 20 characters.
- <a id="liquid-empty-vs-blank"></a>**Test for "nothing here" in Liquid with `== blank`, not `== empty`.** An unset metafield is `nil`, and `nil == empty` is false.
- <a id="figure-default-margin"></a>**Reset `margin: 0` on any `<figure>` used as a box.** Browsers add `1em 40px`.
- <a id="container-needs-width"></a>**Give a size container `width: 100%`.** `container-type: inline-size` ignores its own content, so inside a flex parent it shrinks to nothing and text stacks letter by letter. It looks fine in a block or a grid.
- <a id="column-margin-safari"></a>**Space items in CSS `columns` with padding, not margins.** Chrome drops a margin at the end of a column; Safari puts it at the top of the next one, so the columns start at different heights. With few items, choose the breaks too (`break-before: column`): left alone, seven cards became 3, 3 and 1.
- <a id="negative-margin-max-width"></a>**A negative margin on something with `max-width: 100%` makes it wrap.** The 100% is the column without the margin, so a ghost button nudged to the edge broke "Helpful (14)" in two. Put the margin on a wrapper.
- <a id="line-clamp-between-paragraphs"></a>**`line-clamp` can end on a blank line,** and then "…" stands alone. For text with paragraphs, cap the height and fade the end with a mask.
- <a id="inline-svg-sizing"></a>**An inline SVG needs `ds-icon ds-icon--{size}` or a width and height.** Without them it can be invisible or 300×150.
- <a id="shopify-focal-point"></a>**Pass Shopify's `image.presentation.focal_point` to `object-position` on cropped images.**

## For the next build

1. Choose the colour palette last, but fix token names before writing components.
2. Test one full build, export and import before writing ten components.
3. Start with Button. It exercises almost every pattern.
4. Write stories and tests in the same session as the component.
5. Add the guards on day one: a CSS check for undefined variables, raw values and ungated `:hover`; type-checked stories; a token build that stops on bad references. Each caught real bugs that had been there for months.
6. Look at every state at 320px, in dark mode and with a keyboard, early.
7. Build a review bench on your stories. It shows phone beside desktop and light beside dark, which a docs site cannot. Keep docs for how to use a component.

Open questions live in [12-audit-2026-09-25.md](./12-audit-2026-09-25.md#still-open).
