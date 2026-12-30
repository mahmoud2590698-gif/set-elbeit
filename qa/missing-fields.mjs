import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {enter} from './from-empty.mjs';

await inApp(async({page,go,btn,fits})=>{
  const missing=page.locator('.missing-field');
  const result=page.locator('.seb-env [data-out]').first();
  const add=page.locator('[data-add]');
  const cells=page.locator('[data-row]').last().locator('input');
  const focus=async selector=>{
    await missing.click();
    assert.ok(await page.locator(selector).evaluate(el=>document.activeElement===el),selector);
  };
  await go(241);
  await btn('احسبي من غير دخل الأسرة').click();
  await focus('[data-add]');
  await add.click();
  await cells.nth(0).fill('نور');
  await cells.nth(1).fill('علوم');
  await btn('4 حصص في الشهر').click();
  await btn('9 شهور').click();
  await focus('[data-row] [data-col="2"] input');
  await cells.nth(2).fill('١٠٠');
  assert.match(await result.innerText(),/3600/);
  await add.click();
  await btn('دروس نور').click();
  assert.equal(await cells.first().inputValue(),'نور');
  await focus('[data-row]:nth-child(2) [data-col="1"] input');
  await fits();
  await go(301);
  await btn('عندي 30 دقيقة').click();
  await add.click();
  await btn('لعبة كلمات · 15 دقيقة').click();
  assert.match(await result.innerText(),/المجموع 15/);
  await go(967);
  await btn('مساحة واسعة').click();
  await focus('[data-scalar="light"]');
  await btn('إضاءة قوية').click();
  await add.click();
  await cells.first().fill('نبتتي');
  await result.waitFor();
  await go(281);
  await add.click();
  await cells.first().fill('نور');
  await cells.last().fill('120');
  await focus('[data-add2]');
  await page.locator('[data-add2]').click();
  await btn('نور').click();
  await btn('الأحد').click();
  await focus('[data-row2] [data-col="2"] input');
  await page.locator('[data-row2] input').last().fill('60');
  await result.waitFor();
  await fits();
  for(const id of [124,379,584,587,394]){
    await go(id);
    await enter(page,id);
    assert.equal(await missing.count(),0);
    await result.waitFor();
    if(id===394){
      await page.locator('[data-row4]').first().locator('input').last().fill('');
      await focus('[data-row4]:first-child [data-col="4"] input');
    }
    await fits();
  }
});
