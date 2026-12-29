import assert from 'node:assert/strict';
import fs from 'node:fs';
import {inApp} from './tool-browser.mjs';
import {HIDDEN_FOR_LAUNCH} from '../src/hidden-launch.mjs';
import {enter,defaults} from './from-empty.mjs';
import {calendar,nextTime,proposals,reminderIds,stamp} from '../src/shell/plus/schedules.mjs';
import {run} from '../src/tool-engine.mjs';
const now=new Date(2026,10,23,10,10);
assert.equal(nextTime('2024-02-29T11:30','yearly',now),'2028-02-29T11:30');
assert.equal(nextTime('2026-01-31T11:30','monthly',new Date(2026,1,2)),'2026-03-31T11:30');
assert.equal(nextTime('2024-02-29T11:30','once',now),'');
const c=calendar([{at:'2027-02-01T11:00',repeat:'daily',uid:'a',label:'الاسم,;\nBEGIN:VEVENT'+'ة'.repeat(100)}]);
assert.ok(c.split('\r\n').every(l=>Buffer.byteLength(l)<=75));
assert.equal(c.split('\r\nBEGIN:VEVENT').length,2);
assert.ok(c.includes('RRULE:FREQ=DAILY'));
function propose(id,patch={}){
  const v={...defaults(id),remindAt:'12:00',...patch};
  return proposals(id,v,run(id,v),now);
}
for (const id of reminderIds) {
  const alarms=propose(id);
  assert.ok(alarms.length,'No proposals '+id);
  assert.ok(alarms.every(a=>!a.label.includes('undefined')&&Number.isFinite(Date.parse(a.at))));
  assert.equal(calendar(alarms.map((a,i)=>({...a,uid:'x'+i}))).split('BEGIN:VALARM').length-1,alarms.length);
}
assert.equal(propose(103,{current:'105'}).length,0);
assert.equal(propose(74)[0].at,'2027-02-10T16:52');
assert.equal(propose(200)[0].at,'2026-12-07T09:00');
assert.equal(propose(588)[0].at,'2026-11-28T09:00');
assert.equal(propose(921)[0].at,'2026-11-25T09:00');
assert.equal(propose(236).length,2);
assert.equal(propose(441).length,4);
assert.equal(propose(789)[0].repeat,'weekly');
assert.equal(propose(789)[0].at,'2026-11-27T09:00');
assert.equal(propose(902)[1].at,'2026-11-15T09:00');
if(process.env.UNIT_ONLY)process.exit(0);
await inApp(async({page,go,width,fits,btn,calc})=>{
  await page.clock.setFixedTime('2026-11-23T10:10:00');
  await page.evaluate(()=>{
    window.__alerts=[];
    const Fake=class {static permission='granted';constructor(title,options){window.__alerts.push({title,options})}};
    Object.defineProperty(window,'Notification',{configurable:true,value:Fake});
    if(navigator.serviceWorker)Object.defineProperty(navigator.serviceWorker,'getRegistration',{configurable:true,value:async()=>undefined});
  });
  for(const id of reminderIds.filter(id=>!(id in HIDDEN_FOR_LAUNCH)).filter(id=>process.env.SET?process.env.SET.split(',').map(Number).includes(id):width===390||[46,176,441,442,583,902].includes(id))){
    console.log(width,id);
    await go(id);
    if(id===612){
      await page.locator('[data-tool="612"]').getByLabel('تاريخ اليوم',{exact:true}).fill('2026-11-25');
      await page.locator('[data-add]').click();
      const inputs=page.locator('[data-row] input');
      for(const [index,value] of ['جار أ','مولود','2026-11-28'].entries())await inputs.nth(index).fill(value);
    }else await enter(page,id);
    if(id===790)await page.locator('[data-reminders] input[type=time]').fill('12:00');
    await calc.click();
    await page.locator('.seb-output').waitFor();
    await page.locator('[data-suggestions]').waitFor();
    const picker=page.locator('[data-alarm-time]');
    assert.ok(await picker.inputValue());
    await picker.fill('2027-03-02T11:00');
    await btn('تفعيل التذكير').click();
    await page.locator('[data-active-alarm]').first().waitFor();
    await btn('تفعيل التذكير').click();
    assert.equal(await page.locator('[data-active-alarm]').count(),1);
    const file=page.waitForEvent('download');
    await btn('تنزيل موعد بمنبّه').click();
    const ics=fs.readFileSync(await (await file).path(),'utf8');
    assert.ok(ics.includes('BEGIN:VALARM')&&ics.includes('DTSTART:20270302T110000'));
    assert.ok(ics.includes('SUMMARY:تذكير الأداة '+id));
    await fits();
    await btn('إلغاء التذكير').click();
    assert.equal(await page.locator('[data-active-alarm]').count(),0);
  }
  await go(46);
  await page.locator('[data-alarm-time]').fill('2026-11-22T10:11');
  await btn('تفعيل التذكير').click();
  await page.getByText('اختاري موعدًا مستقبليًا صالحًا.').waitFor();
  await page.locator('[data-alarm-time]').fill('2026-11-23T10:11');
  await btn('تفعيل التذكير').click();
  await go(3);
  await page.clock.setFixedTime('2026-11-23T10:11:02');
  await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await page.locator('.seb-reminder-banner').waitFor();
  assert.equal(await page.evaluate(()=>window.__alerts.length),1);
  assert.equal(await page.evaluate(()=>window.__alerts[0].options.body),'لديكِ تذكير. افتحي الأداة للمراجعة.');
  assert.equal(await page.evaluate(()=>localStorage.getItem('seb.reminders.v1')),null);
  await fits();
},process.env.W?process.env.W.split(',').map(Number):[390,320,1280]);
