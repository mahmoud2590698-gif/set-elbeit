import {inApp} from './tool-browser.mjs';
import assert from 'node:assert/strict';
await inApp(async({page,go,example,calc,fits,width})=>{
 for(const id of [29,110,468,543,544]){
  console.log(width,id);
  await page.evaluate(n=>{location.hash='#/tool/'+n},id);
  await page.getByText('هذه الأداة غير معروضة في الإطلاق الحالي').waitFor();
  continue;
  await go(id);await example.click();await calc.click();
  const card=page.locator('[data-care="'+id+'"]');
  await card.waitFor();
  const select=card.locator('select');
  if(id===29){
   await select.selectOption('لاكتوز');assert.ok(!(await card.innerText()).includes('معتمدة خالية'));
   await select.selectOption('الاتنين');assert.match(await card.innerText(),/معتمدة خالية/);
  }else if(id===110){
   const check=card.locator('input').first();await check.check();assert.match(await card.innerText(),/راجعتها يوم/);
   await select.selectOption('sa');assert.ok(!await check.isChecked());assert.match(await card.innerText(),/ريال/);
   assert.equal(new URL(await card.locator('a').getAttribute('href')).hostname,'sfda.gov.sa');
  }else if(id===468){
   await card.locator('button').first().click();await card.getByText('مضافة للقائمة').waitFor();
   assert.ok(await card.locator('button').first().isDisabled());
  }else if(id===543){
   const field=card.locator('textarea');
   await field.fill('٥ | -\n٨ | ٠٫٤');assert.match(await card.innerText(),/فرق الدقائق 3/);
   await field.fill('٥ | -1');assert.equal(await card.locator('li').count(),0);await card.getByRole('alert').waitFor();
  }else await card.getByText(/زاد الألم بمقدار 6/).waitFor();
  await fits();
 }
});
