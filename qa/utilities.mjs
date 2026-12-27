import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {enter} from './from-empty.mjs';
import {run} from '../src/tool-engine.mjs';
import {tariffId,homeBill,solarBalance,solarExamples,powerSource} from '../src/egypt-power.mjs';
import {contacts,draftComplaint} from '../src/shell/plus/complaints.mjs';
for(const link of [powerSource,...contacts.map(r=>r.link),...solarExamples.map(r=>r.link)])assert.equal(new URL(link).protocol,'https:');
for(const c of contacts)assert.ok(draftComplaint(c,'','','','2026-12-25','').includes(c.ask));
const edges=[[0,9],[1,1.68],[50,35],[51,36.78],[100,75],[101,101.95],[200,196],[201,202.55],[350,433.5],[351,439.45],[650,1022.5],[651,1392.1],[1000,2125],[1001,2622.58]];
for(const [k,total] of edges){
  assert.equal(homeBill(k).total,total,'kWh '+k);
  const text=run(440,{tariff:tariffId,kwh:String(k)}).join(' ');
  assert.ok(text.includes('التقديري '+total.toFixed(2)+' ج'));
}
for(const k of [-1,0.5,1000001,NaN])assert.throws(()=>homeBill(k));
assert.equal(homeBill(500).total,190+232.5+292.5+15);
assert.equal(solarBalance(1000,50).monthly,2125-730);
assert.throws(()=>run(437,{solarKwh:'1000',bill:'500',cover:'50',years:'10',quote:'100000'}));
assert.doesNotMatch(run(437,{solarKwh:'1',bill:'1.68',cover:'100',years:'5',quote:'80000'}).join(' '),/NaN|Infinity|الاسترداد الحسابي/);
await inApp(async({page,width,go,btn,fits,calc})=>{
  const p=page.locator('[data-utility]'),out=page.locator('.seb-output'),rows=page.locator('[data-row]');
  const external=[];page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))external.push(new URL(r.url()).hostname)});
  async function open(id,patch){
    console.log(width,id);await go(id);await p.waitFor();assert.equal(await out.count(),0);
    if(patch)await enter(page,id,patch);assert.ok(await p.locator('a[target=_blank][rel*=noreferrer]').count());
  }
  async function result(re){await out.waitFor();assert.match((await out.innerText()).replace(/[\u2066-\u2069]/g,''),re);await fits()}
  await open(430);await p.locator('select').first().selectOption('2');
  assert.equal(await p.locator('[data-phone]').innerText(),'125');await p.locator('select').last().selectOption('1');
  assert.equal(await p.locator('[data-phone]').innerText(),'175');
  await p.locator('[data-entry=area]').fill('مدينة نصر');await p.locator('[data-entry=issue]').fill('مشكلة في الصرف');
  assert.match(await p.locator('[data-letter]').innerText(),/مشكلة في الصرف في مدينة نصر/);
  assert.equal(await rows.count(),0);const record=btn('تسجيل رقم المتابعة');
  await record.click();assert.equal(await rows.count(),0);
  await p.locator('[data-entry=receipt]').fill('M-148');await record.click();await result(/صرف صحي.*M-148/);
  await record.click();assert.equal(await rows.count(),1);
  await rows.locator('select').selectOption({label:'مغلقة'});await calc.click();await result(/مفتوحة 0/);
  await open(440,{kwh:'٦٥٠',rows:'يدوي | 5000 | 1'});
  await p.locator('summary').click();assert.equal(await p.locator('article').count(),8);
  await btn('حساب بالتعريفة المصرية').click();await result(/1022\.50/);
  await page.locator('.seb-env input').first().fill('٦٥١');await calc.click();await result(/1392\.10/);
  await btn('حفظ على هذا الجهاز').click();await go(3);await go(440);await btn('استعادة المحفوظ').click();await calc.click();await result(/1392\.10/);
  await btn('استخدام شرائحي اليدوية').click();await result(/يدوي.*651/);
  await open(437,{bill:'',quote:'',cover:'٥٠',years:'10'});
  await p.locator('[data-kwh]').fill('١٠٠٠');assert.match(await p.locator('[data-savings]').innerText(),/1395\.00/);
  await p.locator('[data-price="80000"]').click();await result(/الاسترداد الحسابي نحو 4\.8 سنة/);
  await p.locator('[data-price="200000"]').click();await result(/-32600\.00/);
  await page.locator('.seb-env input').first().fill('2000');await calc.click();await result(/بأرقامك أنتِ/);
  assert.deepEqual(external,[]);
},process.env.W?[+process.env.W]:undefined);
