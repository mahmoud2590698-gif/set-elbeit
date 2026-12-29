import assert from 'node:assert/strict';
import {cards} from '../src/shell/plus/health-shelf.mjs';
import {inApp} from './tool-browser.mjs';
import {downloadFromButton} from './download.mjs';
import {proposals,calendar} from '../src/shell/plus/schedules.mjs';
import {enter} from './from-empty.mjs';
import fs from 'node:fs/promises';
for(const [id,rows] of Object.entries(cards)){
 assert.ok(rows.length>=2,id);
 for(const [title,body,url] of rows){
  assert.ok(title&&body.length>30);
  assert.match(url,/^https:\/\/(?:[\w.-]+\.)?(nhs\.uk|cdc\.gov|nih\.gov)\//);
 }
}
for(let day=1;day<=28;day++){
 const a=proposals(519,{day},[],new Date(2026,11,30))[0];
 assert.equal(a.at,'2027-01-'+String(day).padStart(2,'0')+'T09:00');assert.equal(a.repeat,'monthly');
 assert.match(calendar([{...a,uid:'t'}]),/RRULE:FREQ=MONTHLY/);
}
await inApp(async({page,width,go,btn,calc,fits})=>{
 for(const [id,rows] of Object.entries(cards)){
  if([188,851,866].includes(+id)){
   await page.evaluate(n=>{location.hash='#/tool/'+n},+id);
   await page.getByText('هذه الأداة غير معروضة في الإطلاق الحالي').waitFor();
   continue;
  }
  await go(+id);const p=page.locator('[data-health="'+id+'"]');await p.waitFor();await fits();
  assert.equal(await p.locator('article').count(),rows.length);
  await p.locator('select').selectOption('1');
  assert.equal(await p.locator('a').getAttribute('href'),rows[1][2]);
  await p.locator('input').check();await p.locator('select').selectOption('0');
  assert.equal(await p.locator('input').isChecked(),false);
  if(width===390){
    const d=await downloadFromButton(page, btn('تنزيل المختار (1)'));
    const content=await fs.readFile(await d.path(),'utf8');await d.delete();
    assert.ok(content.includes(rows[1][1])&&content.includes(rows[1][2])&&!content.includes(rows[0][1]));
  }
  if(id==='519'){
   await enter(page,519);await calc.click();await page.locator('[data-suggestions]').waitFor();
   assert.equal(await page.locator('[data-reminders] select').last().inputValue(),'monthly');
   await btn('تفعيل التذكير').click();await page.locator('[data-active-alarm]').waitFor();
   await btn('إلغاء التذكير').click();await page.locator('[data-active-alarm]').waitFor({state:'detached'});
  }
  console.log(width,id);
 }
});
