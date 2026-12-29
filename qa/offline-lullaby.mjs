// Load the site, go offline before the first play, and start a lullaby.
import { preview } from 'vite';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar-EG' });
const page = await context.newPage();
page.setDefaultTimeout(15000);
try {
  await page.goto(url + '#/pricing');
  await page.locator('.seb-plan-card.is-featured').getByTestId('preview-full').click();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.waitForFunction(async () => {
    const names = await caches.keys();
    const key = names.find(name => name.endsWith('-shell'));
    if (!key) return false;
    const cache = await caches.open(key);
    const paths = (await cache.keys()).map(req => new URL(req.url).pathname);
    return paths.some(path => path.endsWith('.mp3'));
  });
  await context.setOffline(true);
  await page.goto(url + '#/tool/169');
  await page.locator('[data-media="169"]').waitFor();
  await page.getByLabel('مؤقت النوم بالدقائق', { exact: true }).fill('1');
  await page.locator('[data-tune]').selectOption('both');
  await page.getByRole('button', { name: 'تشغيل بالمؤقت', exact: true }).click();
  await page.waitForFunction(() => {
    const audio = document.querySelector('[data-media="169"] audio');
    return !!audio && !audio.paused && audio.currentTime > 0.05;
  });
  const playing = await page.locator('[data-media="169"] audio').evaluate(audio => !audio.paused && audio.currentTime > 0);
  assert.equal(playing, true);
  console.log(JSON.stringify({ offlineLullaby: true }));
} finally {
  await browser.close();
  server.httpServer.closeAllConnections?.();
  await server.close();
}
