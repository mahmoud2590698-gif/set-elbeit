import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {enter} from './from-empty.mjs';
import {run} from '../src/tool-engine.mjs';
import {repairServices} from '../src/repair-references.mjs';
import {referenceAge,life,supplies,care,prevent,lifeSource} from '../src/shell/plus/homeCare.mjs';
import {proposals} from '../src/shell/plus/schedules.mjs';
for(const url of [lifeSource,...[...repairServices,...supplies,...care,...prevent].map(v=>v.link)])assert.equal(new URL(url).protocol,'https:');
for(const [i,r] of life.entries()){
  const plan=referenceAge(i,'2026-12','2020-12','١٢');
  assert.equal(plan.left,r.years*12-72);assert.equal(plan.late-plan.early,12);
  assert.throws(()=>referenceAge(i,'2026-12','2027-01',0));
  assert.throws(()=>referenceAge(i,'2026-12','2026-12',r.years*12));
}
for(const {code,device,fault,amount} of repairServices){
  const fields={device,fault,quote:String(amount),repairCode:code};
  assert.match(run(402,fields)[2],/يساوي/);
  assert.match(run(402,{...fields,quote:String(amount-10)})[2],/أقل/);
  assert.throws(()=>run(402,{...fields,fault:'أي عطل'}));
  assert.throws(()=>run(402,{...fields,quote:'1.555'}));
}
for(const id of [353,414])assert.equal(proposals(id,{[id===353?'items':'rows']:'س | 7 | 2026-12-27'},[])[0].at,'2027-01-03T09:00');
await inApp(async({page,width,go,btn,fits,calc})=>{
  const p=page.locator('[data-home-care]'),out=page.locator('.seb-output'),table=page.locator('[data-row]');
  const external=[];page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))external.push(new URL(r.url()).hostname)});
  const choose=i=>p.locator('select').selectOption(String(i)),put=(k,t)=>p.locator('[data-house-field='+k+']').fill(t);
  async function open(id,patch){
    console.log(width,id);await go(id);await p.waitFor();assert.equal(await out.count(),0);
    await enter(page,id,patch);assert.ok(await p.locator('a[target=_blank][rel*=noreferrer]').count());
  }
  async function result(re){await out.waitFor();assert.match((await out.innerText()).replace(/[\u2066-\u2069]/g,''),re);await fits()}
  await open(349,{budget:'100',items:''});await choose(2);await put('price','٢٥');
  await btn('إضافة الخامة للميزانية').click();await result(/يتبقى 75/);
  await choose(3);await put('price','80');await btn('إضافة الخامة للميزانية').click();await result(/وخارجها.*خل أبيض/);
  await open(353,{asof:'2026-11-24',items:''});await choose(3);await put('last','2026-11-20');
  await btn('إضافة إلى جدول المواعيد').click();await result(/التكييف.*بعد 10/);
  assert.match(await p.locator('[data-next]').innerText(),/2026-12-04/);
  assert.match(await page.locator('[data-out]').innerText(),/خطوات الموديل/);
  await put('last','2026-11-18');await btn('تحديث الموعد').click();assert.match(await p.innerText(),/أحدث/);
  await put('last','2026-11-22');await btn('تحديث الموعد').click();await result(/بعد 12/);assert.equal(await table.count(),1);
  await open(402,{device:'',fault:'',jobs:'',quote:'350'});
  const compare=btn('مقارنة ببند الخدمة المنشور');assert.ok(await compare.isDisabled());
  await p.locator('[type=checkbox]').check();await compare.click();
  await result(/أعلى.*١٥٠/);assert.equal(await table.count(),0);
  await page.locator('.seb-env input').nth(1).fill('عطل آخر');await calc.click();assert.equal(await out.count(),0);
  await choose(2);await p.locator('[type=checkbox]').check();await compare.click();await result(/أعلى.*٥٠/);
  await btn('العودة لسجل إصلاحاتي').click();await enter(page,402);await calc.click();await result(/بسجل إصلاحاتك/);
  await open(414,{asof:'2026-12-10',rows:''});await put('last','2026-12-01');await btn('إضافة إلى جدول المواعيد').click();await result(/المياه الراكدة.*2026-12-08/);
  await open(420,{asof:'2026-12',devices:''});await choose(2);await put('bought','2027-01');await put('cost','18000');
  const add=btn('إضافة الجهاز وحساب الادخار');await add.click();assert.match(await p.innerText(),/شهر الشراء بعد/);
  await put('bought','2020-12');assert.match(await p.locator('[data-estimate]').innerText(),/المتوسط 72/);
  await add.click();await result(/2031-12 إلى 2032-12/);
  await choose(4);await put('bought','2000-02');await put('cost','10000');await add.click();await result(/لا أشهر تمويل/);assert.equal(await table.count(),2);
  await btn('حفظ على هذا الجهاز').click();await go(3);await go(420);await btn('استعادة المحفوظ').click();await calc.click();await result(/2031-12/);
  assert.deepEqual(external,[]);
},process.env.W?[+process.env.W]:undefined);
