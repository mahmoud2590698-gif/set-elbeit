// seg-check.mjs — audience segments: each shows on home, filters the library, no JS errors.
import { chromium } from 'playwright';
const BASE = 'http://127.0.0.1:4599/';
const browser = await chromium.launch();
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
for (const w of [320, 390, 1280]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, locale: 'ar' });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(BASE + '#/', { waitUntil: 'networkidle' });
  const cards = await page.locator('a.seb-cat[href*="aud="]').count();
  ok(cards === 5, `${w}: 5 segment cards on home (got ${cards})`);
  for (const k of ['prep', 'secondary', 'college', 'bride', 'housewife']) {
    await page.goto(BASE + `#/tools?aud=${k}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(150);
    const n = await page.locator('.seb-toolgrid > *').count();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    if (w === 390) console.log(`  ${k}: ${n} tools`);
    ok(n > 0 && !overflow, `${w} ${k}: ${n} tools, no horizontal overflow`);
  }
  if (w === 390) {
    await page.goto(BASE + '#/', { waitUntil: 'networkidle' });
    await page.locator('[aria-label="لمن؟"]').scrollIntoViewIfNeeded();
    await page.screenshot({ path: '/downloads/seg-home-390.png' });
    await page.goto(BASE + '#/tools?aud=bride', { waitUntil: 'networkidle' });
    await page.screenshot({ path: '/downloads/seg-bride-390.png' });
  }
  ok(errs.length === 0, `${w}: 0 JS errors (${errs.length})`);
  await ctx.close();
}
await browser.close(); console.log(fail ? 'SEG-CHECK FAILED' : 'SEG-CHECK ALL PASS'); process.exit(fail ? 1 : 0);
