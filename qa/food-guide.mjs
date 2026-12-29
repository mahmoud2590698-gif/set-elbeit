import assert from 'node:assert/strict';
import {enter} from './from-empty.mjs';
import {inApp} from './tool-browser.mjs';
import {foodSources,portions,logPortion,lighter,swaps,replacement} from '../src/shell/plus/foodGuide.mjs';
import {run} from '../src/tool-engine.mjs';
for(const url of Object.values(foodSources))assert.equal(new URL(url).protocol,'https:');
for(const p of portions){
  const {ref,log}=logPortion({},p,'2026-11-12',p.g,true);
  assert.equal(log[2],1);assert.equal(ref[2],p.kcal);
  assert.ok(run(522,{ref:ref.join('|'),log:log.join('|')}).join(' ').includes('الإجمالي '+p.kcal+' سعرة'));
  assert.throws(()=>logPortion({ref:p.name+' | وحدة أخرى | 320'},p,'2026-11-13',1,false));
}
for(const item of lighter)assert.ok(item.old>item.next&&item.next>0);
for(const swap of swaps){
  assert.equal(replacement(swap,'٢')[3],swap.after*2);
  assert.throws(()=>replacement(swap,-1));
}
await inApp(async({page,width,go,btn,fits})=>{
  const p=page.locator('[data-food-guide]'),out=page.locator('.seb-output'),table=page.locator('[data-row]');
  const external=[];page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))external.push(new URL(r.url()).hostname)});
  async function open(id){
    console.log(width,id);await go(id);await p.waitFor();assert.equal(await out.count(),0);assert.equal(await table.count(),0);
    assert.ok(await p.locator('a[target=_blank][rel*=noreferrer]').count());
  }
  const choose=i=>p.locator('select').selectOption(String(i)),qty=p.locator('[data-qty]');
  async function result(re){await out.waitFor();assert.match((await out.innerText()).replace(/[\u2066-\u2069]/g,''),re);await fits()}
  await open(522);await p.locator('[type=checkbox]').check();await qty.fill('١٧٥');
  const add=btn('إضافة الحصة لليوم');await add.click();await result(/الإجمالي 250 سعرة/);
  await add.click();assert.equal(await page.locator('[data-row2]').count(),1);
  await choose(1);await qty.fill('1.5');await add.click();await result(/الإجمالي 415 سعرة/);
  await open(523);await qty.fill('٢');await btn('مقارنة النسختين').click();await result(/الأسبوعي 160 سعرة/);
  await choose(2);await btn('مقارنة النسختين').click();await result(/الأسبوعي 223 سعرة/);
  await open(531);await p.locator('[type=time]').fill('20:10');await choose(1);await btn('تسجيل العشاء وموعده').click();await result(/20:10/);
  await btn('حفظ على هذا الجهاز').click();await go(3);await go(531);await btn('استعادة المحفوظ').click();
  assert.match(await p.locator('[data-meal]').innerText(),/شوربة عدس/);
  await open(540);await qty.fill('2');await btn('إضافة البديل للوصفة').click();await result(/فرق 98/);
  await qty.fill('3');await btn('إضافة البديل للوصفة').click();assert.equal(await table.count(),1);assert.match(await p.innerText(),/المكون مسجل/);
  await choose(1);await btn('إضافة البديل للوصفة').click();await result(/فرق 145/);
  await btn('مسح المدخلات من الشاشة').click();
  await enter(page,540,{items:'مايونيز | 200 | - | -\nزيت | 20 | - | -'});
  await btn('تطبيق البديل في نفس السطر').click();await result(/فرق 98/);
  assert.equal(await table.count(),2);assert.equal(await p.locator('[data-matched]').count(),0);assert.deepEqual(external,[]);
},process.env.W?[+process.env.W]:undefined);
