#!/usr/bin/env node
/**
 * mobile-audit — opens every component state and store page on an emulated
 * phone or tablet (touch pointer, no hover) and measures what a thumb and an eye meet.
 *
 *   pnpm --filter @ds/workbench dev          # in one terminal
 *   pnpm --filter @ds/workbench audit:mobile # in another
 *
 * Fails (exit 1) on:
 *   overflow   the page scrolls sideways
 *   tap        a control's real tap area is under 44px on either side
 *              (found by hit-testing, so invisible ::after areas count and
 *              areas covered by a neighbour don't)
 *   zoom       a text field under 16px — iOS Safari zooms the page on focus
 *   tiny       readable text under 12px
 *   cut        words sliced off by their box, or spilling out of a control
 *   silent     a control that looks the same while it is pressed: a phone has no
 *              hover, so nothing says the tap was felt (first screen size only)
 *   broken     a short word split over two lines: its column is too narrow
 *              (with --text, reported but not failed: nothing is lost)
 *   error      a console error or a crashed story
 *   axe        an accessibility violation (light and dark, with --axe)
 *
 * Reported but not failed: `clip`, text cut off with an ellipsis.
 *
 * Options: --url=<origin> --only=button,modal --json=<file> --axe
 *          --viewports=320x568,390x844,844x390,768x1024 --rtl
 *          --text=200 enlarges text to 200%, as low-vision shoppers do
 *          --docs checks the docs site instead (built into dist/docs), with
 *          its menu and its "For developers" section opened too
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const COMPONENTS = path.resolve(HERE, '../../../packages/components/src');
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, '').split('=');
    return [k, v.join('=') || true];
  }),
);
const URL_BASE = args.url ?? 'http://localhost:4321';
const VIEWPORTS = String(args.viewports ?? '320x568,390x844,844x390,768x1024')
  .split(',')
  .map((v) => v.split('x').map(Number));
const PARALLEL = Number(args.parallel ?? 6);
/** Overlays open on load and would cover each other, so one state at a time */
const SOLO = new Set(['modal', 'drawer', 'cart-drawer', 'cookie-consent', 'toast', 'popover', 'dropdown-menu', 'tooltip', 'select', 'predictive-search']);
const PAGES = ['homepage', 'product-detail', 'collection', 'cart', 'search', 'sale', 'account', 'terms'];

const only = args.only ? new Set(String(args.only).split(',')) : null;
const views = [];
for (const dir of fs.readdirSync(COMPONENTS)) {
  const file = fs.existsSync(path.join(COMPONENTS, dir)) && fs.statSync(path.join(COMPONENTS, dir)).isDirectory()
    ? fs.readdirSync(path.join(COMPONENTS, dir)).find((f) => f.endsWith('.stories.tsx'))
    : null;
  if (!file || (only && !only.has(dir))) continue;
  const stories = fs.readFileSync(path.join(COMPONENTS, dir, file), 'utf8').split(/^export const (?=\w)/m).slice(1);
  const names = stories.filter((s) => SOLO.has(dir) || /\bsolo: true/.test(s)).map((s) => s.match(/\w+/)[0]);
  for (const story of SOLO.has(dir) ? names : ['all', ...names]) views.push({ kind: 'component', id: dir, story });
}
for (const id of PAGES) if (!only || only.has(id)) views.push({ kind: 'page', id, story: 'all' });
if (args.docs) {
  const DOCS = path.resolve(HERE, '../../docs/dist');
  const ids = fs.readdirSync(DOCS, { recursive: true }).filter((f) => f.endsWith('index.html')).map((f) => path.dirname(f));
  views.splice(0, Infinity, ...ids.filter((id) => !only || only.has(path.basename(id))).map((id) => ({ kind: 'docs', id, story: 'all' })));
}

/** Runs in the page. */
async function measure() {
  const out = [];
  const story = (el) => el.closest('[data-wb-story]')?.dataset.wbStory ?? '';
  const describe = (el) => {
    const cls = [...el.classList].filter((c) => !/^wb-/.test(c)).slice(0, 2).join('.');
    const name = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || '').trim().replace(/\s+/g, ' ').slice(0, 32);
    return `${el.tagName.toLowerCase()}${cls ? '.' + cls : ''} “${name}”`;
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1 && el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  };
  const de = document.documentElement;
  // Not clientWidth: a phone browser zooms out to fit, which widens it too
  if (de.scrollWidth > screen.width + 1) {
    const worst = [...document.body.querySelectorAll('*')]
      .filter((e) => visible(e) && e.getBoundingClientRect().right > screen.width + 1)
      .slice(-1)[0];
    out.push({ rule: 'overflow', story: worst ? story(worst) : '', what: worst ? describe(worst) : 'page', value: `${de.scrollWidth - screen.width}px` });
  }

  const CONTROL = 'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=radio], [role=checkbox], [role=switch], [role=slider], [role=menuitem], [role=option], [role=combobox]';
  for (const el of document.querySelectorAll(CONTROL)) {
    if (!visible(el) || el.closest('[aria-hidden=true], [inert]')) continue;
    if (el.matches(':disabled, [aria-disabled=true], [data-disabled]')) continue;
    const cs = getComputedStyle(el);
    if (cs.clipPath !== 'none' || cs.pointerEvents === 'none') continue;
    if (el.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, select') && parseFloat(cs.fontSize) < 16)
      out.push({ rule: 'zoom', story: story(el), what: describe(el), value: cs.fontSize });
    // WCAG's inline exception: a link inside a sentence keeps the line height
    if (el.tagName === 'A' && cs.display.startsWith('inline') && !cs.display.includes('flex')) {
      const own = el.textContent.trim().length;
      if ((el.parentElement?.textContent.trim().length ?? 0) > own + 3) continue;
    }
    el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    // An open tooltip or menu follows its trigger a frame after the scroll
    if (document.querySelector('[data-radix-popper-content-wrapper]')) await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const label = el.closest('label') ?? (el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`) : null);
    const hits = (x, y) => {
      const t = document.elementFromPoint(x, y);
      return Boolean(t && (t === el || el.contains(t) || (label && label.contains(t))));
    };
    if (!hits(cx, cy)) continue; // covered (an open overlay, a clipped slide)
    const reach = (dx, dy) => {
      let n = 0;
      while (n < 60 && hits(cx + dx * (n + 1), cy + dy * (n + 1))) n += 1;
      return n;
    };
    const w = reach(-1, 0) + reach(1, 0) + 1;
    const h = reach(0, -1) + reach(0, 1) + 1;
    // The screen edge cuts the measurement, not the tap: allow it
    const edgeX = cx - w / 2 <= 1 || cx + w / 2 >= innerWidth - 1;
    const edgeY = cy - h / 2 <= 1 || cy + h / 2 >= innerHeight - 1;
    if ((w < 43 && !edgeX) || (h < 43 && !edgeY))
      out.push({ rule: 'tap', story: story(el), what: describe(el), value: `${w}×${h}`, min: Math.min(w, h) });
  }

  const BOX = 'button, [role=button], [role=tab], [role=radio], a[class], input, .ds-badge, .ds-tag';
  const cut = (node, el) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    const lines = [...range.getClientRects()].filter((r) => r.width > 1);
    if (!lines.length) return null;
    const t = { l: Math.min(...lines.map((r) => r.left)), r: Math.max(...lines.map((r) => r.right)) };
    // Letters fill about the middle 70% of a line box; the rest is leading
    const size = parseFloat(getComputedStyle(el).fontSize);
    const mid = (r) => (r.top + r.bottom) / 2;
    t.t = Math.min(...lines.map((r) => mid(r) - size * 0.36));
    t.b = Math.max(...lines.map((r) => mid(r) + size * 0.36));
    for (let a = el; a && a !== document.body; a = a.parentElement) {
      const cs = getComputedStyle(a);
      if (cs.display === 'inline' || cs.display === 'contents') continue;
      if (cs.textOverflow === 'ellipsis' || cs.webkitLineClamp !== 'none') return null;
      if (cs.maskImage !== 'none' && a.nextElementSibling?.matches('[aria-expanded=false]')) return null; // fades into its "Read more"
      const b = a.getBoundingClientRect();
      if (b.width <= 1 || b.height <= 1) return null; // screen-reader-only
      const box = a.matches(BOX);
      const over = { x: Math.max(b.left - t.l, t.r - b.right), y: Math.max(b.top - t.t, t.b - b.bottom) };
      const clipX = cs.overflowX === 'hidden' || cs.overflowX === 'clip';
      const clipY = cs.overflowY === 'hidden' || cs.overflowY === 'clip';
      if ((box || clipX) && over.x > 1.5) return `${Math.round(over.x)}px past the side of ${a.className || a.tagName}`;
      if ((box || clipY) && over.y > 1.5) return `${Math.round(over.y)}px past the top/bottom of ${a.className || a.tagName}`;
      if (cs.position === 'fixed' || /auto|scroll/.test(cs.overflowX + cs.overflowY)) return null;
    }
    return null;
  };
  /** A word of 2 to 14 letters with its end on the next line */
  const broken = (node) => {
    const range = document.createRange();
    for (const m of node.nodeValue.matchAll(/(?<![\p{L}\p{N}])[\p{L}\p{N}]{2,14}(?![\p{L}\p{N}])/gu)) {
      if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(m[0])) continue; // breaks anywhere
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const lines = [...range.getClientRects()].filter((r) => r.width > 1);
      if (lines.some((r) => r.top > lines[0].bottom - 2)) return m[0];
    }
    return null;
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!n.nodeValue.trim() || !el || seen.has(el) || el.closest('.wb-story__label, script, style') || !visible(el)) continue;
    seen.add(el);
    const cs = getComputedStyle(el);
    if (cs.clipPath !== 'none' || el.closest('[aria-hidden=true]')) continue;
    if (parseFloat(cs.fontSize) < 11.9) out.push({ rule: 'tiny', story: story(el), what: describe(el), value: cs.fontSize });
    const b = el.closest('code, .ds-code') ? null : [...el.childNodes].map((c) => c.nodeType === 3 && broken(c)).find(Boolean);
    if (b) out.push({ rule: 'broken', story: story(el), what: describe(el), value: `“${b}”` });
    // Off-screen carousel slides are cut on purpose
    const c = el.closest('[class*="carousel"], .ds-announcement-bar') ? null : cut(n, el);
    if (c) out.push({ rule: 'cut', story: story(el), what: describe(el), value: c });
    if (cs.textOverflow === 'ellipsis' && cs.overflow !== 'visible' && el.scrollWidth > el.clientWidth + 1)
      out.push({ rule: 'clip', story: story(el), what: describe(el), value: `${el.scrollWidth - el.clientWidth}px hidden` });
  }
  return out;
}

const axeSource = args.axe ? fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8') : '';
const frame = await fetch(`${URL_BASE}/frame.html`).then((r) => (r.ok ? r.text() : ''), () => '');
if (!frame.includes('Workbench frame')) {
  console.error(`No workbench at ${URL_BASE}/frame.html — start it with \`pnpm dev\`, or pass --url=`);
  process.exit(2);
}
const browser = await chromium.launch();
const findings = [];

/* On a slow machine the text grows first, and the room kept for a pinned bar a
   moment later: measured in between, a link was still half under the bar.
   Wait for ten frames in which the page keeps its height. */
const settled = () =>
  new Promise((done) => {
    let height = 0;
    let same = 0;
    const look = () => {
      const now = document.documentElement.scrollHeight;
      same = now === height ? same + 1 : 0;
      height = now;
      if (same < 10) requestAnimationFrame(look);
      else done();
    };
    look();
  });

async function look(page, view, theme, [width, height]) {
  const found = [];
  const docs = view.kind === 'docs';
  const where = { view: `${view.kind}/${view.id}${view.story === 'all' ? '' : `:${view.story}`}`, theme, viewport: `${width}x${height}` };
  const add = (list) => found.push(...list.map((f) => ({ ...where, ...f })));
  page.on('pageerror', (e) => add([{ rule: 'error', what: e.message.slice(0, 200), value: '' }]));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) add([{ rule: 'error', what: m.text().slice(0, 200), value: '' }]);
  });
  try {
    if (docs) {
      await page.goto(`${URL_BASE}/docs/${view.id}/`);
      // Examples come alive as they scroll into view
      await page.evaluate(async (dark) => {
        document.documentElement.classList.toggle('dark', dark);
        document.querySelector('.code')?.setAttribute('open', '');
        for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) {
          scrollTo({ top: y, behavior: 'instant' });
          await new Promise((r) => setTimeout(r, 30));
        }
      }, theme === 'dark');
    } else await page.goto(`${URL_BASE}/frame.html#/${view.kind}/${view.id}?story=${view.story}&theme=${theme}&motion=0&rtl=${args.rtl ? 1 : 0}`);
    if (!docs) await page.waitForFunction(() => document.querySelector('.wb-frame') && !document.querySelector('[data-wb-loading]'), null, { timeout: 30000 });
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    if (args.text) await page.addStyleTag({ content: `:root { font-size: ${args.text}% }` });
    await page.waitForTimeout(150);
    await page.evaluate(settled);
    if (theme === 'light') add(await page.evaluate(measure));
    if (theme === 'light' && width === VIEWPORTS[0][0]) add(await silent(page));
    if (theme === 'light' && docs) {
      await page.click('#nav-toggle');
      await page.waitForTimeout(100);
      add(await page.evaluate(measure));
      await page.click('#nav-close');
    }
    if (axeSource) {
      await page.evaluate(axeSource);
      const v = await page.evaluate(async () => {
        const off = ['region', 'landmark-one-main', 'page-has-heading-one', 'landmark-unique', 'landmark-no-duplicate-banner', 'landmark-no-duplicate-contentinfo'];
        const res = await window.axe.run(document.body, { resultTypes: ['violations'], rules: Object.fromEntries(off.map((k) => [k, { enabled: false }])) });
        const disabled = '[class*="--disabled"], [data-disabled], [aria-disabled="true"], :disabled';
        return res.violations.flatMap((x) =>
          x.nodes
            .filter((n) => x.id !== 'color-contrast' || !document.querySelector(String(n.target.at(-1)))?.closest(disabled))
            .map((n) => ({ rule: 'axe', what: `${x.id}: ${n.target.join(' ').slice(0, 120)}`, value: x.impact })),
        );
      });
      // An open Select hides the page behind it and holds Tab inside its list.
      // axe sees the first half only, so press Tab and look before believing it.
      const inList = () => page.evaluate(() => !!document.activeElement?.closest('[role="listbox"][data-state="open"]'));
      let held = v.some((f) => f.what.startsWith('aria-hidden-focus')) && (await inList());
      for (const key of held ? ['Tab', 'Tab', 'Shift+Tab'] : []) {
        await page.keyboard.press(key);
        held &&= await inList();
      }
      add(v.filter((f) => !held || !f.what.startsWith('aria-hidden-focus')));
    }
  } catch (e) {
    add([{ rule: 'error', what: String(e).slice(0, 200), value: '' }]);
  }
  return found;
}

/* Holds each kind of control down (one per class name) and compares what it
   looks like. Labels are left out: pressing one presses its box. */
async function silent(page) {
  const kinds = await page.evaluate(() => {
    const seen = new Map();
    for (const el of document.querySelectorAll('button, a[href], summary, [role^="menuitem"], [role="option"]')) {
      if (el.matches('.ds-skip-link, .skip')) continue; // keyboards only
      if (el.matches(':disabled, [data-disabled], [aria-disabled="true"]') || !el.checkVisibility?.({ visibilityProperty: true })) continue;
      const kind = (el.getAttribute('class') ?? '').split(' ')[0] || `${el.parentElement.closest('[class]')?.classList[0]} ${el.localName}`;
      if (seen.has(kind)) continue;
      el.dataset.press = seen.set(kind, kind).size - 1;
      (el.querySelector(':not(:has(*))') ?? el).dataset.finger = el.dataset.press;
    }
    return [...seen.keys()];
  });
  if (!kinds.length) return [];
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument');
  const found = [];
  for (const [i, kind] of kinds.entries()) {
    const looks = () =>
      page.evaluate((n) => {
        const el = document.querySelector(`[data-press="${n}"]`);
        if (!el) return null;
        const around = el.closest('article, li') ?? el.parentElement; // a card answers for the link inside it
        const props = ['color', 'backgroundColor', 'opacity', 'transform', 'boxShadow', 'borderColor', 'textDecorationColor'];
        return [around, ...around.querySelectorAll('*')]
          .flatMap((e) => ['', '::before', '::after'].map((p) => props.map((k) => getComputedStyle(e, p || null)[k]).join()))
          .join();
      }, i);
    // A finger lands on what is inside, and presses everything around it too
    const sel = `[data-finger="${i}"]`;
    const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: `${sel}, body :has(${sel})` });
    const press = (on) => Promise.all(nodeIds.map((nodeId) => cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: on ? ['active'] : [] })));
    const before = await looks();
    await press(true);
    let same = true;
    for (let wait = 0; same && before && wait < 10; wait++) {
      await page.waitForTimeout(20 * (wait + 1)); // reduced motion still takes a frame to arrive
      same = (await looks()) === before;
    }
    if (same && before) found.push({ rule: 'silent', what: kind, value: '' });
    await press(false);
  }
  await cdp.detach();
  return found;
}

/* A tab can stop answering without an error; one did, for the whole ten
   minutes CI allows. Each view gets a minute, then one more try in a new tab. */
async function visit(context, view, theme, viewport) {
  for (const tries of [1, 2]) {
    const page = await context.newPage();
    let timer;
    const found = await Promise.race([
      look(page, view, theme, viewport),
      new Promise((r) => (timer = setTimeout(r, 60000))),
    ]);
    clearTimeout(timer);
    page.close().catch(() => {}); // not waited for: a stuck tab may never close
    if (found) return findings.push(...found);
    console.log(`${view.kind}/${view.id} stopped answering (try ${tries})`);
  }
  return findings.push({ view: `${view.kind}/${view.id}`, theme, viewport: viewport.join('x'), rule: 'error', what: 'no answer within a minute, twice', value: '' });
}

for (const vp of VIEWPORTS) {
  const context = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await context.route((u) => !['localhost', '127.0.0.1'].includes(u.hostname), (r) => r.abort());
  // The docs' pictures of whole screens are the views audited without --docs
  if (args.docs) await context.route('**/frame.html*', (r) => r.abort());
  const jobs = views.flatMap((v) => (args.axe ? ['light', 'dark'] : ['light']).map((t) => [v, t]));
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      for (let j = jobs.shift(); j; j = jobs.shift()) await visit(context, j[0], j[1], vp);
    }),
  );
  await Promise.race([context.close(), new Promise((r) => setTimeout(r, 5000))]);
}
await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]);

const FAIL = ['overflow', 'tap', 'silent', 'zoom', 'tiny', 'cut', 'error', 'axe', ...(args.text ? [] : ['broken'])];
const count = (r) => findings.filter((f) => f.rule === r).length;
console.log(`${views.length} views × ${VIEWPORTS.length} screens: ${[...new Set([...FAIL, 'broken', 'clip'])].map((r) => `${r} ${count(r)}`).join(' · ')}`);
if (args.json) fs.writeFileSync(String(args.json), JSON.stringify(findings, null, 1));
const grouped = new Map();
for (const f of findings) {
  const key = `${f.rule} | ${f.view} | ${f.story ?? ''} | ${f.what} | ${f.value}`;
  grouped.set(key, [...(grouped.get(key) ?? []), f.viewport]);
}
for (const [k, vps] of grouped) console.log(`${k} | ${[...new Set(vps)].join(' ')}`);
process.exit(findings.some((f) => FAIL.includes(f.rule)) ? 1 : 0);
