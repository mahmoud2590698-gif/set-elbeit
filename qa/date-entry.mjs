import {inApp} from './tool-browser.mjs';
import assert from 'node:assert/strict';
await inApp(async({go,page,fits,btn})=>{
  for(const [id,checks] of [
    [518,[[0,'date','2028-02-29'],[1,'time','22:15'],[2,'time','06:15']]],
    [420,[[2,'month','2026-02']]],
    [124,[[4,'date','2027-01-31']]],
    [41,[[2,'date','2027-01-15']]]
  ]){
    await go(id);
    await page.locator('[data-add]').click();
    for(const [index,type,value] of checks){
      const cell=page.locator('[data-row] .rec-field').nth(index);
      const input=cell.locator('input');
      const toggle=cell.locator('.entry-mode');
      await toggle.click();
      await page.keyboard.press('Escape');
      assert.equal(await input.getAttribute('type'),type);
      await input.fill(value);
      await fits();
      assert.ok(await cell.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await toggle.click();
      assert.equal(await input.inputValue(),value);
      assert.equal(await input.getAttribute('type'),'text');
    }
    if(id===518) await page.locator('.seb-env [data-out]').waitFor();
    if(id===41){
      const input=page.locator('[data-row] input').nth(2);
      await input.fill('');
      await btn('الصلاحية مش مسجلة').click();
      assert.equal(await input.inputValue(),'غير مسجل');
      assert.equal(await page.locator('[data-row] .entry-mode').count(),0);
    }
  }
});
