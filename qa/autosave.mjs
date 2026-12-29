// Autosave must survive reload, ignore examples, clear with the form, and delete.
import { preview } from 'vite';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: 'ar-EG' });
page.setDefaultTimeout(12000);
let passed = 0;
const check = (name, ok) => { assert.ok(ok, name); passed++; console.log('ok', name); };

try {
  await page.goto(base + '#/pricing');
  await page.locator('.seb-plan-card.is-featured').getByTestId('preview-full').click();
  await page.getByText('معاينة مؤقتة مفتوحة', { exact: true }).waitFor();

  await page.goto(base + '#/tool/166');
  await page.locator('[data-tool="166"]').waitFor();
  await page.locator('[data-add]').click();
  const row = page.locator('[data-tool="166"] [data-row]').last();
  await row.locator('input').nth(0).fill('2026-12-01');
  await row.locator('input').nth(1).fill('6.35');
  await row.locator('input').nth(2).fill('62');
  await page.waitForFunction(() => {
    const raw = localStorage.getItem('seb.autosave.v1.166');
    return !!raw && raw.includes('6.35');
  });
  check('autosave wrote 6.35', true);
  check('delete enabled after autosave', await page.getByTestId('delete-saved').isEnabled());

  await page.reload();
  await page.locator('[data-tool="166"]').waitFor();
  check('reload restored 6.35', (await page.locator('[data-tool="166"]').innerText()).includes('6.35'));

  await page.getByTestId('load-example').click();
  await page.getByTestId('example-note').waitFor();
  const savedAfterExample = await page.evaluate(() => localStorage.getItem('seb.autosave.v1.166') || '');
  check('example did not overwrite saved 6.35', savedAfterExample.includes('6.35') && !savedAfterExample.includes('6.2'));
  await page.reload();
  await page.locator('[data-tool="166"]').waitFor();
  const afterExampleReload = await page.locator('[data-tool="166"]').innerText();
  check('reload after example still shows saved 6.35', afterExampleReload.includes('6.35') && !afterExampleReload.includes('6.2'));

  await page.getByTestId('clear-inputs').click();
  await page.waitForFunction(() => localStorage.getItem('seb.autosave.v1.166') === null);
  await page.reload();
  await page.locator('[data-tool="166"]').waitFor();
  check('clear then reload stays clear', !(await page.locator('[data-tool="166"]').innerText()).includes('6.35'));

  await page.locator('[data-add]').click();
  const again = page.locator('[data-tool="166"] [data-row]').last();
  await again.locator('input').nth(0).fill('2026-12-02');
  await again.locator('input').nth(1).fill('6.4');
  await again.locator('input').nth(2).fill('63');
  await page.waitForFunction(() => (localStorage.getItem('seb.autosave.v1.166') || '').includes('6.4'));
  await page.getByTestId('delete-saved').click();
  await page.waitForFunction(() => localStorage.getItem('seb.autosave.v1.166') === null);
  await page.reload();
  await page.locator('[data-tool="166"]').waitFor();
  check('delete removes saved draft', !(await page.locator('[data-tool="166"]').innerText()).includes('6.4'));

  await page.goto(base + '#/planner');
  await page.getByRole('button', { name: 'ابدئي بخطة جاهزة' }).click();
  await page.locator('.seb-planner-tabs').waitFor();
  await page.waitForFunction(() => !!localStorage.getItem('seb.planner.v1'));
  await page.reload();
  await page.locator('.seb-planner-tabs').waitFor();
  check('planner reload keeps saved plan', await page.locator('.seb-planner-tabs').isVisible());
  await page.getByRole('tab', { name: 'الحفظ' }).click();
  await page.getByRole('button', { name: 'حذف المحفوظ وإيقاف الحفظ' }).click();
  await page.getByRole('button', { name: 'نعم، احذفي النسخة المحفوظة' }).click();
  await page.waitForFunction(() => localStorage.getItem('seb.planner.v1') === null);
  await page.reload();
  await page.getByRole('button', { name: 'ابدئي بخطة جاهزة' }).waitFor();
  check('planner delete stays cleared after reload', await page.getByRole('button', { name: 'ابدئي بخطة جاهزة' }).isVisible());

  console.log(JSON.stringify({ autosaveTests: passed, failed: 0 }));
} finally {
  await browser.close();
  server.httpServer.closeAllConnections?.();
  await server.close();
}
