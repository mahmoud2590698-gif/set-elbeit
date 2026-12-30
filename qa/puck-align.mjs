import {inApp} from './tool-browser.mjs';
import assert from 'node:assert/strict';

async function boxes(page, selector) {
  return page.evaluate(sel => {
    const bar = document.querySelector(sel);
    const tab = bar?.querySelector(':scope > :is(.active,.on,[aria-pressed=true],[aria-selected=true])');
    const mark = bar?.querySelector('.seb-sliding-mark');
    if (!bar || !tab || !mark) return null;
    const t = tab.getBoundingClientRect(), m = mark.getBoundingClientRect();
    return {
      label: bar.getAttribute('aria-label'),
      dx: Math.abs(t.x - m.x),
      dy: Math.abs(t.y - m.y),
      dw: Math.abs(t.width - m.width),
      dh: Math.abs(t.height - m.height),
      tabH: t.height,
    };
  }, selector);
}

function assertAligned(box, name) {
  assert.ok(box, name + ' missing');
  for (const key of ['dx', 'dy', 'dw', 'dh']) {
    assert.ok(box[key] <= 1, `${name} ${key}=${box[key]}`);
  }
}

await inApp(async ({ page, width }) => {
  // Headless overlay scrollbars hide the RTL gutter bug. A classic bar exposes it.
  await page.addStyleTag({
    content: '.seb-track[aria-label="الأقسام"]{scrollbar-width:auto}.seb-track[aria-label="الأقسام"]::-webkit-scrollbar{width:16px;display:block}',
  });

  if (width >= 1000) {
    await page.evaluate(() => { location.hash = '#/tools?cat=25'; });
    const list = page.locator('.seb-track[aria-label="الأقسام"]');
    await list.waitFor();
    await page.waitForTimeout(450);
    assert.equal(await list.evaluate(el => getComputedStyle(el).flexDirection), 'column');
    assertAligned(await boxes(page, '.seb-track[aria-label="الأقسام"]'), 'vertical category ' + width);

    await list.locator('button').filter({ hasText: 'العلاقة الزوجية' }).click();
    await page.waitForTimeout(450);
    const wrapped = await boxes(page, '.seb-track[aria-label="الأقسام"]');
    assertAligned(wrapped, 'vertical wrapped category ' + width);
    assert.ok(wrapped.tabH >= 44, 'wrapped category height ' + wrapped.tabH);
  }

  if (width <= 390) {
    await page.evaluate(() => { location.hash = '#/'; });
    await page.locator('.seb-bottomnav .seb-sliding-mark').waitFor();
    await page.waitForTimeout(450);
    assertAligned(await boxes(page, '.seb-bottomnav'), 'bottom nav ' + width);

    await page.evaluate(() => { location.hash = '#/tools?cat=25'; });
    await page.locator('.seb-track[aria-label="الأقسام"]').waitFor();
    await page.waitForTimeout(450);
    assert.notEqual(await page.locator('.seb-track[aria-label="الأقسام"]').evaluate(el => getComputedStyle(el).flexDirection), 'column');
    assertAligned(await boxes(page, '.seb-track[aria-label="الأقسام"]'), 'horizontal category ' + width);
    assertAligned(await boxes(page, '.seb-track[aria-label="تصفية"]'), 'horizontal filter ' + width);
    assertAligned(await boxes(page, '.seb-track[aria-label="لمن الأداة"]'), 'horizontal audience ' + width);
  }
}, [390, 1280]);
