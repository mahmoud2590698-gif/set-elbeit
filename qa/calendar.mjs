import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {hijri,toSolar,anniversaries,fastCalendar,voluntary} from '../src/shell/plus/lunar.mjs';
import {day} from '../src/shell/plus/household.mjs';
import {prayers,localEvent,surveyTable,formatTimes,egypt,importRamadan,minutes,zoneDay} from '../src/shell/plus/timetables.mjs';
import {proposals} from '../src/shell/plus/schedules.mjs';
const stamp='2026-12-27';
assert.equal(toSolar(1448,7,18),stamp);assert.equal(hijri(stamp).label,'18 رجب 1448');
for(let i=0;i<365*3;i+=9){
  const d=day(stamp,i),h=hijri(d);assert.equal(toSolar(h.y,h.m,h.d),d);
}
assert.deepEqual(anniversaries('2024-02-29','solar','2024-12-01',4),['2025-02-28','2026-02-28','2027-02-28','2028-02-29']);
assert.deepEqual(anniversaries(stamp,'hijri',stamp,2),['2027-12-16','2028-12-05']);
for(const d of [10,11,12,13])assert.equal(voluntary(toSolar(1448,12,d)).labels.length,0);
assert.equal(voluntary(toSolar(1448,10,1)).labels.length,0);
assert.equal(voluntary(toSolar(1448,9,14)).labels.length,0);
assert.ok(voluntary(toSolar(1448,8,14)).labels.includes('الأيام البيض'));
assert.throws(()=>toSolar(1448,13,1));assert.equal(fastCalendar('2028-02').length,29);
const example='القاهرة | 2026-12-27 | 18 رجب 1448 | 5:17 ص | 6:49 ص | 11:56 ص | 2:44 م | 5:3 م | 6:26 م';
assert.equal(surveyTable(example)[0].times,formatTimes(egypt['القاهرة']));
assert.equal(minutes('١٢:٠٥ ص'),5);assert.equal(minutes('12:05 م'),725);assert.equal(minutes('5:3 م'),1023);
assert.throws(()=>importRamadan('2027-02-01|18:00|18:01'));
assert.throws(()=>importRamadan('2027-02-01|18:00|05:01\n2027-02-01|18:00|05:02'));
assert.equal(zoneDay(new Date('2026-12-27T22:35:00Z'),'Africa/Cairo').date,'2026-12-28');
assert.equal(new Date(Object.values(localEvent('2026-12-28','00:35','Africa/Cairo')).join('T')).toISOString(),'2026-12-27T22:35:00.000Z');
const fixed=new Date('2026-12-27T01:00:00Z'),times=formatTimes(egypt['القاهرة']);
const slots=proposals(781,{sourceTable:times,times,sourceZone:'Africa/Cairo',alert:'10',sourceDay:stamp},[],fixed);
assert.equal(new Date(slots[0].at).toISOString(),'2026-12-27T03:07:00.000Z');
const ramadan=Array.from({length:29},(_,i)=>({
  date:{gregorian:{date:day('2027-02-08',i).split('-').reverse().join('-')},hijri:{year:'1448',month:{number:9},day:String(i+1)}},
  meta:{timezone:'Africa/Cairo',method:{name:'اختبار توقيت'}},timings:{Maghrib:'17:45 (EET)',Imsak:'05:02 (EET)'}
}));
if(process.env.UNIT_ONLY)process.exit(0);
await inApp(async({page,go,btn,fits,width})=>{
  const p=page.locator('[data-calendar]'),output=page.locator('.seb-output'),options=page.locator('[data-suggestions] option');
  const put=(n,v)=>p.getByLabel(n,{exact:true}).fill(v);
  await page.clock.setFixedTime(fixed);
  console.log(width,74);
  let requests=0;
  await page.route('https://api.aladhan.com/**',async route=>{
    requests++;
    const url=new URL(route.request().url());assert.equal(url.pathname,'/v1/hijriCalendarByCity/1448/9');
    assert.deepEqual([...url.searchParams.keys()],['city','country']);assert.equal(url.searchParams.get('city'),'القاهرة');
    await route.fulfill({json:{data:ramadan},headers:{'access-control-allow-origin':'*'}});
  });
  await go(74);assert.equal(requests,0);await btn('جلب جدول المدينة').click();await btn('اعتماد الجدول بعد مراجعته').click();
  await output.waitFor();assert.equal(requests,1);assert.match(await output.innerText(),/16:45/);assert.equal(await options.count(),30);await fits();
  console.log(width,762);
  await go(762);await put('اسم مستعار للأصل','ادخار');await put('السنة الهجرية','1448');
  await put('رقم الشهر الهجري','7');await put('اليوم الهجري','18');await btn('إضافة أصل بتقويم سنوي').click();
  await output.waitFor();assert.match(await p.innerText(),/2027-12-16/);assert.equal(await options.count(),6);
  await p.getByLabel('تقويم البداية').selectOption('solar');await put('اسم مستعار للأصل','مصروف');await put('تاريخ بداية الأصل','2026-11-01');await btn('إضافة أصل بتقويم سنوي').click();
  assert.equal(await options.count(),11);assert.match(await p.innerText(),/2027-11-01/);await fits();
  console.log(width,787);
  await go(787);await p.locator('input[type=month]').fill('2027-01');
  assert.equal(await p.locator('[data-day]').count(),10);assert.equal(await options.count(),11);assert.match(await p.innerText(),/الأيام البيض/);
  await p.locator('select').selectOption('1');assert.equal(await p.locator('[data-day]').count(),fastCalendar('2027-01',1).filter(d=>d.labels.length).length);await fits();
  console.log(width,781);
  await go(781);await btn('عرض جدول اليوم من الهيئة').click();assert.match(await p.innerText(),/17:03/);
  await btn('اعتماد الجدول بعد مراجعته').click();await output.waitFor();assert.equal(await options.count(),7);
  await btn('حفظ على هذا الجهاز').click();await fits();
  console.log(width,790);
  await go(790);await btn('استيراد الصلوات الخمس لهذا اليوم').click();await output.waitFor();
  assert.match(await output.innerText(),/أستغفر الله/);assert.equal(await options.count(),6);assert.doesNotMatch(await p.innerText(),/الشروق/);
  await page.locator('[data-reminders] summary').click();await btn('تفعيل المواعيد القادمة').click();assert.equal(await page.locator('[data-active-alarm]').count(),5);
  await page.clock.setFixedTime(new Date('2026-12-27T03:32:02Z'));await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await page.locator('[data-short-dhikr]').waitFor();await page.locator('[data-due-prayer]').waitFor();await fits();
  await btn('إغلاق التذكيرات').click();await page.clock.setFixedTime(new Date('2026-12-27T10:11:02Z'));await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await page.locator('[data-due-prayer]').getByText(/صلاة الظهر/).waitFor();
  await page.clock.setFixedTime(new Date('2026-12-28T01:00:00Z'));await go(781);
  assert.equal(await btn('عرض جدول اليوم من الهيئة').count(),0);
  await p.locator('summary').click();await p.locator('textarea').fill(example);await btn('قراءة الجدول').click();assert.match(await p.innerText(),/لم أجد المدينة/);
  await p.locator('textarea').fill(example.replace(stamp,'2026-12-28'));await btn('قراءة الجدول').click();await btn('اعتماد الجدول بعد مراجعته').click();
  await page.getByText(/مواقيت اليوم كما أدخلتِها/).waitFor();
},process.env.W?[+process.env.W]:undefined);
