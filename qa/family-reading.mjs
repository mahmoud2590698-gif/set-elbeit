import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {enter} from './from-empty.mjs';
import {tales,parenting,sources,advice,gifts,sameName,familyNews,newsStart} from '../src/shell/plus/familyReading.mjs';
import {run} from '../src/tool-engine.mjs';
for(const row of [...tales,...parenting,...sources,...advice,...gifts.slice(1),...familyNews])assert.equal(new URL(row.link).protocol,'https:');
for(const a of tales){assert.ok(a.text.length>140&&a.ask&&a.lesson);assert.equal(new URL(a.link).hostname,'quran.com')}
for(const n of familyNews)assert.ok(n.date>=newsStart&&n.date<='2026-12-27');
assert.throws(()=>run(873,{referenceSource:'873',week:newsStart,items:'2026-12-28 | تعليم | خبر | مصدر | -'}));
assert.ok(sameName('أُم سارة','ام سارة'));
await inApp(async({page,width,go,btn,fits,calc})=>{
  const p=page.locator('[data-family-reading]'),out=page.locator('.seb-output'),table=page.locator('[data-row]');
  const external=[];page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))external.push(new URL(r.url()).hostname)});
  async function open(id,patch){
    console.log(width,id);await go(id);await p.waitFor();assert.equal(await out.count(),0);
    if(patch)await enter(page,id,patch);assert.ok(await p.locator('a[target=_blank][rel*=noreferrer]').count());
  }
  const choose=i=>p.locator('select').selectOption(String(i));
  async function result(re){await out.waitFor();assert.match((await out.innerText()).replace(/[\u2066-\u2069]/g,''),re);await fits()}
  await open(607);const who=p.locator('[data-recipient]');
  await who.fill('أم سارة');await p.locator('[data-budget]').fill('٢٠٠');assert.equal(await p.locator('article').count(),3);
  const add=p.locator('article button').last();await add.click();await result(/أم سارة.*أربع فوط/);
  await who.fill('ام  سارة');assert.ok(await add.isDisabled());await who.fill('أسرة ثانية');await add.click();await result(/لم تُشترَ 2/);
  await open(629);const include=btn('إضافة النصائح ومتابعة تجربتي');await include.click();await result(/يشمل المتوسط المدد المذكورة فقط/);
  assert.doesNotMatch(await out.innerText(),/NaN|بعد 0 شهور/);await choose('فرح');await include.click();await result(/المدد غير متاحة/);
  await include.click();assert.equal(await table.count(),5);
  await open(805,{stories:'',age:'4'});assert.equal(await p.locator('article').count(),3);await p.locator('summary').last().click();
  assert.match(await p.locator('[data-tale]').last().innerText(),/ماء مدين/);await p.locator('article button').last().click();await result(/موسى.*3 دقيقة/);
  await open(863);await choose(2);const steps=btn('إضافة الخطوتين وعرض الموضوع');await steps.click();await result(/التأديب دون دراما/);
  await table.first().locator('select').last().selectOption({label:'نعم'});await steps.click();await result(/طبقتِ 1/);assert.equal(await table.count(),2);
  await open(864);await choose('قانون');await btn('إضافة المصادر المعروضة').click();await result(/المتحقق منها 0/);assert.equal(await table.count(),2);
  await table.first().locator('select').last().selectOption({label:'نعم'});await calc.click();await result(/المتحقق منها 1/);
  await open(873);const digest=btn('تجميع أخبار الأسبوع');await digest.click();await result(/2026-12-21.*5 خبر/);
  await digest.click();assert.equal(await table.count(),5);await page.locator('.seb-env input').first().fill('2026-12-01');
  await digest.click();assert.match(await p.innerText(),/أسبوعًا آخر/);assert.equal(await table.count(),5);assert.deepEqual(external,[]);
},process.env.W?[+process.env.W]:undefined);
