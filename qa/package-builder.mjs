// Browser flow: ready packages, builder prices, live total, and the cap message.
import { preview } from 'vite';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  headless: true,
  args: ['--no-sandbox'],
});

try {
  const page = await browser.newPage({ locale: 'ar-EG', viewport: { width: 390, height: 844 } });
  await page.goto(base + '#/pricing', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'اختاري حزمة جاهزة' }).click();
  await page.locator('[data-ready-packages]').waitFor();
  assert.ok(await page.getByRole('heading', { name: 'المطبخ والأكل' }).isVisible());
  assert.equal(await page.locator('[data-tool-price]').count(), 0);

  await page.getByRole('button', { name: 'ابني حزمتي' }).click();
  await page.locator('[data-builder]').waitFor();
  const section = page.locator('.seb-build-section').filter({ has: page.getByRole('button', { name: '1 · تخطيط الوجبات الأسبوعي' }) });
  await section.getByRole('button', { name: 'اختاري أدوات' }).click();
  const boxes = section.locator('input[type="checkbox"]');
  const count = await boxes.count();
  assert.ok(count >= 10, 'kitchen section should list tools');
  for (let i = 0; i < count; i++) await boxes.nth(i).check();
  await page.locator('[data-tool-price]').first().waitFor();
  assert.ok((await page.locator('[data-builder-count]').innerText()).includes('أداة'));

  await page.getByText('معلش، السعر بقى أكبر من الحزمة...').waitFor();
  await page.getByText('ثواني...').waitFor();
  await page.getByText('مبارك عليكي، تستاهلي! علشانك هنديكي نفس سعر الحزمة 💖').waitFor();
  const total = await page.locator('[data-builder-total]').innerText();
  assert.ok(total.includes('79'), 'capped yearly kitchen price, got ' + total);

  await page.locator('[data-builder-checkout]').click();
  await page.getByText('اتسجل اختيارك على الجهاز').waitFor();
  const saved = await page.evaluate(() => localStorage.getItem('seb.package.choice.v1'));
  assert.ok(saved && saved.includes('"kind":"custom"'));

  await page.goto(base + '#/', { waitUntil: 'networkidle' });
  assert.equal(await page.locator('[data-tool-price]').count(), 0);

  await page.goto(base + '#/pricing', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'رشّحيلي حسب وصفي' }).click();
  await page.getByRole('button', { name: 'في المدرسة' }).click();
  await page.getByRole('button', { name: 'في البيت' }).click();
  await page.getByRole('button', { name: 'لا' }).first().click();
  await page.getByRole('button', { name: 'لا' }).first().click();
  await page.locator('[data-quiz-result]').waitFor();
  assert.ok((await page.locator('[data-quiz-result]').innerText()).includes('الأولاد والمدرسة'));
  console.log('package builder flow passed');
} finally {
  await browser.close();
  await server.close();
}
