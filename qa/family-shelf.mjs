import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {enter} from './from-empty.mjs';
import {schoolSources,subjectsAt,stages,channels,privacy,snackCards,outings,foodLinks} from '../src/shell/plus/familyShelf.mjs';
import {proposals} from '../src/shell/plus/schedules.mjs';
import {prepare} from '../src/shell/plus/shelf.mjs';
for(const url of [...schoolSources,...channels,...privacy,...outings].map(s=>s.link).concat(outings.map(s=>s.review),foodLinks.map(r=>r[1])))assert.equal(new URL(url).protocol,'https:');
stages.forEach((stage,i)=>{
  assert.ok(subjectsAt(i).length>=3);
  for(const subject of subjectsAt(i))prepare(247,{stage,subject},'sources',schoolSources.filter(c=>c.subjects[i].includes(subject)).map(c=>[c.name,subject,stage,c.kind,'مجاني','لا']));
});
for(let age=2;age<=17;age++)prepare(314,{age:String(age)},'recipes',snackCards.filter(c=>age>=c.min).map(c=>[c.name,c.min,c.heat?'نعم':'لا',c.blade?'نعم':'لا']));
const now=new Date(2026,11,26,12);
assert.equal(proposals(282,{},[],now)[0].at,'2027-01-01T09:00');
assert.equal(proposals(299,{apps:'لعبة | 2026-12-01',interval:'31'},[],now)[0].at,'2027-01-01T09:00');
await inApp(async({page,width,go,fits,calc,btn})=>{
  const p=page.locator('[data-family-shelf]'),out=page.locator('.seb-output'),table=page.locator('[data-row]');
  const external=[];page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))external.push(new URL(r.url()).hostname)});
  async function open(id,patch){
    console.log(width,id);await go(id);await p.waitFor();assert.equal(await out.count(),0);
    if(patch)await enter(page,id,patch);
    assert.ok(await p.locator('a[target=_blank][rel*=noreferrer]').count());
  }
  async function result(re){await out.waitFor();assert.match((await out.innerText()).replace(/[\u2066-\u2069]/g,''),re);await fits()}
  await open(247);const add=btn('إضافة المصادر وعرض المطابق');
  await add.click();await result(/مطابق 2 من 2/);
  await table.first().locator('select').last().selectOption({label:'نعم'});await add.click();await result(/ومجرب 1/);
  await p.locator('select').first().selectOption('3');await p.locator('select').nth(1).selectOption({label:'فيزياء'});await add.click();
  await result(/فيزياء.*ثانوي/);assert.equal(await table.count(),4);
  await open(282);await p.locator('article button').first().click();await result(/ينقصها.*مناسب للسن/);
  await page.locator('[data-suggestions]').waitFor();
  await table.first().locator('input').last().fill('محتوى بالعربية، هدف تعليمي، موجه للأطفال، مناسب للسن');
  await calc.click();await result(/1 قناة حققت/);assert.ok(await p.locator('article button').first().isDisabled());
  await open(299,{asof:'2026-12-01',interval:'31',apps:''});
  const log=btn('تسجيل المراجعة وحساب الموعد');
  for(let i=0;i<privacy.length;i++){
    await p.locator('select').selectOption(String(i));assert.ok(await log.isDisabled());
    assert.equal(await p.locator('svg').count(),4);
    if(i===4)await p.locator('input[maxlength]').fill('لعبة الاختبار');
    await p.locator('input[type=date]').fill('2026-11-01');
    for(const box of await p.locator('[type=checkbox]').all())await box.check();
    await log.click();await result(/قيد الفترة/);
    assert.ok(await log.isDisabled());assert.equal(await table.count(),i+1);
  }
  assert.match(await p.locator('[data-due]').last().innerText(),/2026-12-02/);
  await p.locator('input[type=date]').fill('2026-12-01');
  for(const box of await p.locator('[type=checkbox]').all())await box.check();
  await log.click();assert.equal(await table.count(),5);
  assert.match(await p.locator('[data-due]').last().innerText(),/2027-01-01/);
  await btn('حفظ على هذا الجهاز').click();await go(3);await go(299);await btn('استعادة المحفوظ').click();await calc.click();await result(/لعبة الاختبار/);
  await open(313,{budget:'500',rows:''});
  const fee=k=>p.locator('[data-fee='+k+']'),trip=btn('إضافة الزيارة للميزانية');
  await fee('adults').fill('٢');await fee('students').fill('-1');assert.ok(await trip.isDisabled());
  await fee('students').fill('١');await fee('extras').fill('50');await trip.click();await result(/يتبقى 380/);
  await trip.click();assert.equal(await table.count(),1);assert.match(await p.innerText(),/مسجل لهذا اليوم/);
  await p.locator('select').selectOption('1');await fee('adult').fill('65');await trip.click();await result(/يتبقى 170/);
  await p.locator('select').selectOption('2');assert.equal(await fee('adult').inputValue(),'90');await trip.click();await result(/زيادة 105/);
  await open(314,{age:'6',recipes:''});assert.equal(await p.locator('article').count(),4);
  assert.ok(await p.locator('button').first().isDisabled());
  await p.locator('[type=checkbox]').check();await p.locator('article button').last().click();await result(/يتولى البالغ الأدوات الحادة/);
  await p.locator('article button').first().click();await result(/الموز.*إشرافك/);assert.deepEqual(external,[]);
},process.env.W?[+process.env.W]:undefined);
