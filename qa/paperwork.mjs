import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {procedures,letters,paperwork,travelCheck,marriageDocs} from '../src/shell/plus/paperwork.mjs';
import {run} from '../src/tool-engine.mjs';
for(const [n,arr] of Object.entries(procedures))for(const g of arr){
  for(const [,url] of g.refs)assert.ok(new URL(url).protocol==='https:');
  for(const [task,agency,i] of g.steps)assert.ok(task&&agency&&(i===undefined||g.docs[i]));
  if(n!=='916')assert.ok(run(+n,paperwork(+n,{},g,{person:'الأم'})).length);
}
for(const [index,[subject]] of letters.entries())assert.ok(run(904,paperwork(904,{},null,{index,who:'ندى',detail:'مرفق',date:'2027-03-02'})).join(' ').includes(subject));
assert.throws(()=>travelCheck({},'2027-02-29','2027-03-02','س','2028-03-01'));
assert.equal(travelCheck({},'2028-02-28','2028-03-01','س','2028-03-01').margin,'2');
assert.equal(marriageDocs(['العروسة'],['العريس']).length,14);
await inApp(async({page,go,width,btn,calc,fits})=>{
  const p=page.locator('[data-paperwork]'),out=page.locator('.seb-output'),table=page.locator('[data-row]');
  const submit=btn('تجهيز قائمتي من الدليل'),visa=btn('إضافة جواز وفحص الصلاحية');
  const external=[];page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))external.push(new URL(r.url()).hostname)});
  async function open(id){
    console.log(width,id);await go(id);await p.waitFor();assert.equal(await out.count(),0);
    if(id!==904)assert.ok(await p.locator('a[target="_blank"][rel*=noreferrer]').count());
    await fits();
  }
  async function result(re){await out.waitFor();assert.match((await out.innerText()).replace(/[\u2066-\u2069]/g,''),re);await fits()}
  const sel=(val)=>p.locator('select').first().selectOption(val);
  const mark=async()=>{await table.first().locator('select').last().selectOption({label:'نعم'});await calc.click()};
  await open(901);await submit.click();await result(/الأوراق الجاهزة 0 من 5/);
  await mark();await result(/الأوراق الجاهزة 1 من 5/);await submit.click();assert.match(await p.innerText(),/احتفظنا/);
  await open(903);await submit.click();await result(/شهادة القيد الدراسي/);await mark();await result(/التقدم 1 من 6/);
  await sel('number');await submit.click();assert.match(await p.innerText(),/احتفظنا/);await result(/التقدم 1 من 6/);
  await open(904);await sel('3');const letter=btn('تجهيز مسودة الطلب');await letter.click();assert.match(await p.innerText(),/راجعي الاسم/);
  const input=p.locator('input');await input.first().fill('ريم');await input.nth(1).fill('يناير بسبب فرق القراءة');
  await letter.click();await result(/بخصوص يناير بسبب فرق القراءة/);await result(/مقدمة الطلب: ريم/);
  await open(910);await p.locator('select').last().selectOption('الأب');await submit.click();await result(/معاشات الأب/);await result(/موافقة البنك الجديد/);
  await open(913);await sel('lost');await submit.click();await result(/صورة طلب البدل/);
  await table.first().locator('select').first().selectOption({label:'جاهز'});await calc.click();await result(/جاهز 1 من 3/);
  await open(914);await sel('meter');await submit.click();await result(/جهاز تنظيم الكهرباء/);await mark();await result(/تقدم الخطوات 1 من 4/);
  await open(916);await p.locator('[type=checkbox]').first().check();
  const dates=p.locator('[type=date]'),name=p.locator('[type=text]');await dates.nth(0).fill('2027-03-10');await dates.nth(1).fill('2027-03-09');
  await visa.click();assert.match(await p.innerText(),/بعد الدخول/);await dates.nth(1).fill('2027-03-17');
  await name.fill('أ');await dates.nth(2).fill('2027-03-17');await visa.click();await result(/أ: ينتهي .*يكفي/);
  await name.fill('ب');await dates.nth(2).fill('2027-03-16');await visa.click();await result(/ب: ينتهي .*أقل من المطلوب/);
  assert.match(await p.innerText(),/راجعتِ 1 من 7/);await dates.nth(1).fill('2027-03-18');await visa.click();assert.match(await p.innerText(),/شروط مختلفة/);
  assert.equal(await table.count(),2);
  await open(919);await p.locator('article').first().locator('input').first().check();await p.locator('article').last().locator('input').last().check();
  await p.locator('summary').last().click();await submit.click();await result(/العريس: جاهز 0 من 6/);await result(/العروسة: جاهز 0 من 7/);await result(/خطاب عدم الممانعة/);
  await open(920);await sel('fresh');await submit.click();await result(/جاهز 0 من 4/);await mark();await result(/جاهز 1 من 4/);assert.deepEqual(external,[]);
},process.env.W?[+process.env.W]:undefined);
