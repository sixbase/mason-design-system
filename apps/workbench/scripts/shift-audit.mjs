#!/usr/bin/env node
/**
 * shift-audit — points at, presses and clicks every control in every story, one
 * at a time from a fresh page, and prints what else on the page moved or changed size.
 *
 *   pnpm --filter @ds/workbench dev         # in one terminal
 *   pnpm --filter @ds/workbench audit:shift # in another
 *
 * A report, not a pass or fail: an accordion pushes the page down on purpose.
 * Read it for the ones that don't: a neighbor that moves because a word got
 * longer, a row that appears, a button that grows while it loads.
 *
 * Options: --url=<origin> --only=button,tabs,page/cart --width=390 --shard=0/3
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const url = args.url ?? 'http://localhost:4321';
const width = Number(args.width ?? 1200);
const [shard, shards] = (args.shard ?? '0/1').split('/').map(Number);
const touch = width < 700;
const groups = JSON.parse(fs.readFileSync(new URL('../../component-groups.json', import.meta.url)));
const queue = (args.only?.split(',') ?? groups.flatMap(([, ids]) => ids)).filter((_, i) => i % shards === shard);

/** Runs in the page: finds the controls, remembers every box, compares. */
function helpers() {
  const CONTROL = 'button:not(:disabled):not([aria-disabled=true]),[role=radio],[role=tab],[role=switch],[role=checkbox],a[href],summary,label,input:not([type=hidden]):not(:disabled),textarea';
  const seen = (e) => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width > 0;
  const stories = () => { const all = [...document.querySelectorAll('.wb-story')]; return all.length ? all : [document.body]; };
  const box = (e) => { const r = e.getBoundingClientRect(); return [r.x + scrollX, r.y + scrollY, r.width, r.height]; };
  const name = (e) => `${e.tagName.toLowerCase()}.${String(e.className.baseVal ?? e.className).split(' ').filter((c) => c.startsWith('ds-')).at(-1) ?? ''}`;
  const floats = (e) => ['absolute', 'fixed'].includes(getComputedStyle(e).position);
  let before;
  window.audit = {
    controls: () => stories().flatMap((s, i) => [...s.querySelectorAll(CONTROL)].filter(seen).map((e) => ({ e, story: i, label: s.querySelector('.wb-story__label')?.textContent ?? '', name: `${name(e)} "${(e.getAttribute('aria-label') ?? e.innerText ?? '').trim().slice(0, 24)}"` }))),
    remember: () => { before = new Map(stories().flatMap((s) => [...s.querySelectorAll('*')]).filter((e) => seen(e) && !e.closest('svg *, .wb-story__label') && !floats(e) && !/^wb-story/.test(e.className)).map((e) => [e, box(e)])); },
    moved: (control) => {
      const bad = new Map();
      for (const [e, was] of before) {
        if (!e.isConnected || !seen(e) || control.contains(e)) continue;
        const by = box(e).map((v, i) => Math.round((v - was[i]) * 10) / 10);
        if (by.some((v) => Math.abs(v) >= 0.6)) bad.set(e, by);
      }
      // Skip what was only carried along by a parent that moved just as far
      const carried = (e, [x, y, w, h]) => { for (let p = e.parentElement; p; p = p.parentElement) { const q = bad.get(p); if (q && q[0] === x && q[1] === y && !w && !h) return true; } return false; };
      return [...new Set([...bad].filter(([e, by]) => !carried(e, by)).map(([e, by]) => `${name(e)}[${by.join(' ')}]`))].slice(0, 5).join(' ');
    },
  };
}

const browser = await chromium.launch({ ignoreDefaultArgs: touch ? [] : ['--hide-scrollbars'] });
const context = await browser.newContext({ viewport: { width, height: 880 }, hasTouch: touch, isMobile: touch });
await context.addInitScript(helpers);
const found = [];
let count = 0;

async function check(id) {
  const page = await context.newPage();
  page.setDefaultTimeout(2500);
  page.setDefaultNavigationTimeout(20_000);
  const load = async () => {
    await page.goto('about:blank');
    await page.goto(`${url}/frame.html#/${id.includes('/') ? id : `component/${id}`}?story=all&theme=light&motion=0`);
    await page.waitForSelector(id.startsWith('page/') ? 'main' : '.wb-story').catch(() => {});
    await page.waitForTimeout(300);
    await page.addStyleTag({ content: 'html { overflow-y: scroll }' }); // so a dialog's scroll lock isn't mistaken for a shift
  };
  await load();
  const controls = await page.evaluate(() => window.audit.controls().map(({ story, label, name }) => ({ story, label, name })));
  const perStory = {};
  for (const [i, { story, label, name }] of controls.entries()) {
    perStory[story] = (perStory[story] ?? 0) + 1;
    if (perStory[story] > (id.startsWith('page/') ? 60 : 9)) continue; // the tenth of a kind behaves like the first
    count += 1;
    try {
      const control = (await page.evaluateHandle((n) => window.audit.controls()[n]?.e, i)).asElement();
      if (!control) continue;
      await control.evaluate((e) => e.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(40);
      await page.evaluate(() => window.audit.remember());
      let moved = '';
      const look = async (when, wait) => {
        await page.waitForTimeout(wait);
        moved ||= await control.evaluate((e) => window.audit.moved(e)).then((what) => what && `${when} → ${what}`, () => '');
      };
      if (touch) await control.tap({ force: true });
      else {
        await control.hover({ force: true });
        await look('hover', 60);
        await page.mouse.down();
        await look('press', 60);
        await page.mouse.up();
      }
      await look('click', 260);
      if (moved) found.push(`${id} · ${label} · ${name} · ${moved}`);
    } catch (error) {
      found.push(`${id} · ${label} · ${name} · could not check: ${String(error.message).split('\n')[0].slice(0, 90)}`);
    }
    await load();
  }
  await page.close();
}

await Promise.all(Array.from({ length: 3 }, async () => { while (queue.length) await check(queue.shift()); }));
await browser.close();
console.log(found.sort().join('\n'));
console.log(`\n${count} controls at ${width}px: ${found.length} moved something else`);
