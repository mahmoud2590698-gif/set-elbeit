import assert from 'node:assert/strict';
import { inApp } from './tool-browser.mjs';

await inApp(async ({page,go,btn,calc,reset,example,fits})=>{
  for (const [id,suffixes] of [[5,['']],[7,['','2','3']],[25,['','2']],[201,['']],[321,['']],[803,['']],[1005,['2']]]) {
    if (id===25) {
      await page.evaluate(()=>{location.hash='#/tool/25'});
      await page.getByText('هذه الأداة غير معروضة في الإطلاق الحالي').waitFor();
      continue;
    }
    await go(id);
    for (const suffix of suffixes) {
      const row=page.locator('[data-row'+suffix+']');
      await page.locator('[data-add'+suffix+']').click();
      assert.equal(await row.count(),1);
      const input = row.locator('input').first();
      await input.pressSequentially('ست البيت');
      assert.equal(await input.inputValue(),'ست البيت');
      await input.fill('');
      assert.equal(await row.count(),1);
      await row.locator('[data-del]').click();
      assert.equal(await row.count(),0);
    }
    await fits();
  }
  await go(145);
  await example.click();
  assert.equal(await page.locator('[data-out]').count(),0);
  await calc.click();
  const result=async selector=>(await page.locator(selector).innerText()).match(/دور \d+: [A-D]/g);
  const order=await result('.seb-output');
  assert.equal(order.length,4);
  assert.equal(order[0],'دور 1: B');
  for (let n=0;n<12;n++){
    await calc.click();
    assert.deepEqual(await result('[data-out]'),order);
    assert.deepEqual(await result('.seb-output'),order);
  }
  await page.getByLabel(/محضر اتفاق/).fill('اتفق الحاضرون');
  await btn('حفظ على هذا الجهاز').click();
  await btn('استعادة المحفوظ').click();
  assert.deepEqual(await result('.seb-output'),order);
  assert.match(await page.locator('.seb-output').innerText(),/اتفق الحاضرون/);
  page.once('dialog',d=>d.accept());
  await btn('إجراء قرعة جديدة').click();
  assert.equal(await page.getByLabel(/محضر اتفاق/).inputValue(),'');
  assert.deepEqual(await result('[data-out]'),await result('.seb-output'));
  await page.locator('[data-row] input').first().fill('H');
  assert.equal(await page.locator('.seb-output,[data-out]').count(),0);
  await reset.click();
  assert.equal(await page.evaluate(() => localStorage.getItem('seb.autosave.v1.145')), null);
  await go(702);
  for (const button of [page.locator('[data-ex]'),example]) {
    await reset.click();
    await button.click();
    await calc.click();
    assert.equal(await page.locator('.seb-output').count(),1);
    await fits();
  }
});
