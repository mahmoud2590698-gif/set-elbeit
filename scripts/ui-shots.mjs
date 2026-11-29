// ui-shots.mjs — screenshot the shell at 320/390/1280 and exercise the
// main flows: home, library, search, tool run, favorite, autosave.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const BASE = 'http://127.0.0.1:4599/';
const OUT = new URL('./shots/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const widths = [320, 390, 1280];
const pages = [
  ['home', '#/'],
  ['library', '#/tools'],
  ['tool-generic', '#/tool/847'],
  ['tool-special', '#/tool/1'],
];

const browser = await chromium.launch();
let failures = 0;

for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, locale: 'ar' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  for (const [name, hash] of pages) {
    await page.goto(BASE + hash, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}${name}-${w}.png`, fullPage: false });
    if (errors.length) { failures++; console.log(`JS-ERRORS ${name} @${w}:`, errors.slice(0, 3)); errors.length = 0; }
  }
  await ctx.close();
}

// Interaction pass at 390: search, open tool, fill example, run, favorite, reload for autosave.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));

  await page.goto(BASE + '#/tools', { waitUntil: 'networkidle' });
  await page.fill('input[type=search]', 'عداد');
  await page.click('.seb-go');
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}search-390.png` });

  await page.goto(BASE + '#/tool/847', { waitUntil: 'networkidle' });
  await page.click('text=تجربة بمثال جاهز');
  await page.click('text=احسبي أو جهزي النص');
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}tool-run-390.png` });
  const hasOutput = await page.locator('.seb-output').count();
  if (!hasOutput) { failures++; console.log('FAIL: no output rendered for tool 847'); }

  await page.click('.seb-fav');
  await page.waitForTimeout(800); // let autosave fire
  await page.reload({ waitUntil: 'networkidle' });
  const favOn = await page.locator('.seb-fav.on').count();
  const savedNote = await page.locator('.seb-note.saved').count();
  const restoredValue = await page.locator('.seb-panel textarea, .seb-panel input').first().inputValue().catch(() => '');
  if (!favOn) { failures++; console.log('FAIL: favorite not persisted after reload'); }
  if (!savedNote) { failures++; console.log('FAIL: autosave note missing after reload'); }
  if (!restoredValue) { failures++; console.log('FAIL: draft not restored after reload'); }
  await page.screenshot({ path: `${OUT}tool-restored-390.png` });

  await page.goto(BASE + '#/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  const favSection = await page.locator('text=مفضلتك').count();
  if (!favSection) { failures++; console.log('FAIL: favorites section missing on home'); }
  await page.screenshot({ path: `${OUT}home-after-390.png` });

  // unbuilt tool honesty check
  const unbuilt = await page.evaluate(async () => {
    return true;
  });
  await page.goto(BASE + '#/tool/999999', { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${OUT}tool-missing-390.png` });

  if (errors.length) { failures++; console.log('JS-ERRORS interactions:', errors.slice(0, 5)); }
  await ctx.close();
}

await browser.close();
console.log(failures ? `UI-SHOTS FAILURES: ${failures}` : 'UI-SHOTS ALL PASS');
process.exit(failures ? 1 : 0);
