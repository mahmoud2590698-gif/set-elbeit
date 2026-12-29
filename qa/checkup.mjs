import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {enter} from './from-empty.mjs';
import {checkRecord} from '../src/shell/plus/checkup.mjs';
import {proposals} from '../src/shell/plus/schedules.mjs';
const day='2026-02-28',v={rows:day+' | 55.25'};
for(const [lo,hi,msg] of [[55.25,56,'ضمن'],[53,55.25,'ضمن'],[56,60,'أقل'],[51,55,'أعلى'],[60,50,'بالترتيب']])assert.ok(checkRecord(485,v,day,'',lo,hi,day).includes(msg));
assert.match(checkRecord(485,{rows:v.rows+'\n'+v.rows},day,'',40,50,day),/واحد/);
assert.match(checkRecord(165,{},day,'بول',1,2,day),/لا توجد/);
for(const id of [503,510])for(const y of [2027,2028]){
 const a=proposals(id,{[id===503?'rows':'checks']:'x | '+y+'-01-31 | 1'},[])[0];
 assert.equal(a.at,y+'-02-'+(y===2027?'28':'29')+'T09:00');
}
await inApp(async({page,go,btn,calc,fits,width})=>{
 for(const id of [165,485,189,871,503,510,772]){
  console.log(width,id);
  if(id===189||id===772){
   await page.evaluate(n=>{location.hash='#/tool/'+n},id);
   await page.getByText('هذه الأداة غير معروضة في الإطلاق الحالي').waitFor();
   continue;
  }
  await go(id);const p=page.locator('[data-checkup="'+id+'"]'),inputs=p.locator('input');
  await p.waitFor();await fits();
  if([165,485].includes(id)){
    await enter(page,id);await inputs.first().fill(id===165?'2026-11-23':'2026-09-01');
    await inputs.nth(1).fill('٣');await inputs.nth(2).fill('٥');
    assert.match(await p.locator('[role=alert]').innerText(),id===165?/أقل/:/أعلى/);
    await inputs.nth(1).fill(id===165?'1':'3');await inputs.nth(2).fill(id===165?'1':'67');
    assert.match(await p.locator('[role=status]').innerText(),/ضمن/);
    await inputs.first().fill('2026-01-01');assert.equal(await inputs.last().inputValue(),'');
  }
  if(id===189){await p.locator('select').selectOption({index:1});assert.match(await p.innerText(),/تعليمات/)}
  if(id===871){
   assert.equal(await p.locator('article').count(),12);await inputs.fill('hba1c');assert.match(await p.innerText(),/التراكمي/);
   await inputs.fill('zzzz');assert.equal(await p.locator('article').count(),0);await inputs.fill('الدرقية');
  }
  if(id===503||id===510){
   await inputs.fill('٥٠');assert.equal(await p.locator('article').count(),4);await inputs.fill('71');assert.equal(await p.locator('article').count(),2);
   await enter(page,id);await calc.click();await page.locator('[data-suggestions]').waitFor();
   await btn('تفعيل التذكير').click();await page.locator('[data-active-alarm]').waitFor();await btn('إلغاء التذكير').click();
  }
  assert.ok(await p.locator('a').evaluateAll(a=>a.length>0&&a.every(x=>x.protocol==='https:')));await fits();
 }
});
