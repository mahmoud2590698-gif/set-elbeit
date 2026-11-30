// notebook-check.mjs — "لا تكرريها": typed note, voice note (fake mic), review date, due state,
// persistence across reload, ICS download, delete (incl. audio), no JS errors, no overflow.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const BASE = 'http://127.0.0.1:4599/';
const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
for (const w of [320, 390, 1280]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, locale: 'ar', permissions: ['microphone'], acceptDownloads: true });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(BASE + '#/notebook', { waitUntil: 'networkidle' });
  ok(await page.locator('h1', { hasText: 'لا تكرريها' }).count() === 1, `${w}: page title`);
  ok(await page.locator('[data-note]').count() === 0, `${w}: starts empty`);
  // 1. typed note due today (custom date)
  await page.locator('textarea').nth(0).fill('نسيت موعد الفاتورة');
  await page.locator('textarea').nth(1).fill('أضع تذكيرًا قبلها بيومين');
  await page.locator('select').selectOption('custom');
  const today = await page.evaluate(() => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; });
  await page.locator('input[type=date]').fill(today);
  await page.getByRole('button', { name: 'حفظ الملاحظة' }).click();
  ok(await page.locator('[data-note]').count() === 1, `${w}: typed note saved`);
  ok(await page.getByText('حان موعد المراجعة').count() >= 1, `${w}: due-today note flagged`);
  // 2. voice note
  await page.getByRole('button', { name: /سجلي ملاحظة صوتية/ }).click();
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: /إيقاف التسجيل/ }).click();
  await page.waitForSelector('audio[aria-label="معاينة التسجيل"]');
  ok(true, `${w}: voice recorded, preview shown`);
  await page.locator('select').selectOption('3');
  await page.getByRole('button', { name: 'حفظ الملاحظة' }).click();
  await page.waitForTimeout(400);
  ok(await page.locator('[data-note]').count() === 2, `${w}: voice note saved (2 notes)`);
  // persistence
  await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(400);
  ok(await page.locator('[data-note]').count() === 2, `${w}: both notes survive reload`);
  const aud = page.locator('audio[aria-label="الملاحظة الصوتية"]');
  await aud.first().waitFor({ timeout: 4000 });
  const bytes = await page.evaluate(() => new Promise(r => { const q = indexedDB.open('seb-notebook'); q.onsuccess = () => { const g = q.result.transaction('audio').objectStore('audio').getAllKeys(); g.onsuccess = () => r(g.result.length); }; }));
  ok(bytes === 1, `${w}: 1 audio blob in IndexedDB after reload (got ${bytes})`);
  // ics
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'تذكير في تقويمي' }).first().click()]);
  const ics = readFileSync(await dl.path(), 'utf8');
  ok(/BEGIN:VEVENT/.test(ics) && /DTSTART;VALUE=DATE:\d{8}/.test(ics), `${w}: ICS downloads with a dated event`);
  // home shows due count
  await page.goto(BASE + '#/', { waitUntil: 'networkidle' });
  ok(await page.getByText(/ملاحظة حان موعد مراجعتها/).count() === 1, `${w}: home shows due reminder`);
  await page.goto(BASE + '#/notebook', { waitUntil: 'networkidle' });
  if (w === 390) await page.screenshot({ path: '/downloads/notebook-390.png', fullPage: true });
  ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), `${w}: no horizontal overflow`);
  // mark reviewed then delete both
  await page.getByRole('button', { name: 'راجعتها' }).first().click();
  ok(await page.getByText('تمت مراجعتها').count() === 1, `${w}: mark reviewed`);
  while (await page.getByRole('button', { name: 'حذف', exact: true }).count()) { await page.getByRole('button', { name: 'حذف', exact: true }).first().click(); await page.waitForTimeout(250); }
  const left = await page.evaluate(() => new Promise(r => { const q = indexedDB.open('seb-notebook'); q.onsuccess = () => { const g = q.result.transaction('audio').objectStore('audio').getAllKeys(); g.onsuccess = () => r(g.result.length); }; }));
  ok(await page.locator('[data-note]').count() === 0 && left === 0, `${w}: delete removes notes and audio (audio left ${left})`);
  ok(errs.length === 0, `${w}: 0 JS errors (${errs.length}) ${errs[0] || ''}`);
  await ctx.close();
}
await browser.close(); console.log(fail ? 'NOTEBOOK-CHECK FAILED' : 'NOTEBOOK-CHECK ALL PASS'); process.exit(fail ? 1 : 0);
