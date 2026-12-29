import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {enter} from './from-empty.mjs';
import {paths,workSites,podcasts,certifications,adultBooks,childBooks,withinDays} from '../src/shell/plus/catalogData.mjs';
import {prepare} from '../src/shell/plus/shelf.mjs';
const all=[...paths.flatMap(p=>p.courses),...workSites,...podcasts,...certifications,...adultBooks,...childBooks];
for(const r of all){const url=new URL(r.link);assert.equal(url.protocol,'https:');assert.equal(url.username,'')}
assert.equal(new Set(all.map(r=>r.link)).size,all.length-1);
for(const path of paths)prepare(822,{skill:path.name,hours:'3'},'courses',path.courses.map(c=>[c.title,c.level,c.count,0,c.minutes]));
for(let age=1;age<=18;age++)assert.ok(childBooks.some(b=>age>=b.lo&&age<=b.hi));
assert.equal(withinDays(10,10,'').length,0);assert.ok(withinDays(10,11,'').every(b=>b.pages<=110));
await inApp(async({page,width,go,fits,calc,btn})=>{
  const out=page.locator('.seb-output'),p=page.locator('[data-catalog]'),table=page.locator('[data-row]');
  const external=[];page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))external.push(new URL(r.url()).hostname)});
  async function open(id,patch){
    console.log(width,id);await go(id);await p.waitFor();assert.equal(await out.count(),0);
    if(patch)await enter(page,id,patch);
    assert.ok(await p.locator('a[target=_blank][rel*=noreferrer]').count());
  }
  async function result(re){await out.waitFor();assert.match((await out.innerText()).replace(/[\u2066-\u2069]/g,''),re);await fits()}
  await open(822,{courses:'',skill:'',hours:'5'});await p.locator('[data-add-path]').click();
  await result(/HTML.*37 درس/);assert.equal(await table.count(),3);
  await table.first().locator('input').nth(2).fill('5');
  await p.locator('[data-add-path]').click();await calc.click();await result(/أنجزتِ 5 من 37/);
  await p.locator('select').selectOption('1');await p.locator('[data-add-path]').click();assert.match(await p.innerText(),/مسارك الحالي مختلف/);
  await btn('مسح المدخلات من الشاشة').click();await enter(page,822,{skill:'',hours:'2',courses:''});
  await p.locator('select').selectOption('1');await p.locator('[data-add-path]').click();await result(/الجداول الإلكترونية/);assert.equal(await table.count(),4);
  await open(835,{sites:'',skill:'الخط العربي',hours:'2'});await btn('متابعة مستقل').click();await result(/مستقل.*طلب الانضمام/);
  await open(837,{chore:'طي الملابس',minutes:'15',pods:''});await btn('إضافة البرامج الثلاثة').click();await result(/أبجورة.*2 جلسات/);
  assert.match(await out.innerText(),/أخضر.*حلقة كاملة/);
  await open(838);await p.locator('[data-catalog-add]').first().click();await result(/جاهز للبدء بثقة 0/);
  assert.equal(await table.first().locator('select').last().inputValue(),'لا');
  await table.first().locator('select').last().selectOption({label:'نعم'});await calc.click();await result(/جاهز للبدء بثقة 1/);
  await open(862);await p.locator('input').fill('10');assert.equal(await p.locator('article').count(),0);
  await p.locator('input').fill('11');assert.equal(await p.locator('article').count(),2);
  await p.locator('[data-catalog-add]').first().click();await result(/ذكريات طه حسين/);assert.match(await out.innerText(),/اختيارات من الفهرس/);
  await p.locator('[data-catalog-add]').last().click();await result(/ذكريات لا مذكرات/);
  assert.deepEqual(await table.locator('select').evaluateAll(els=>els.map(e=>e.value)),['حالي','لاحق']);
  await open(878,{age:'5',cards:''});assert.ok(await p.locator('article').count()>=2);assert.doesNotMatch(await p.innerText(),/جلفر/);
  await p.locator('article').filter({hasText:'الأرنب الذكي'}).locator('button').click();await result(/محتواه غير مراجع منك/);
  await btn('حفظ على هذا الجهاز').click();await go(3);await go(878);await btn('استعادة المحفوظ').click();await calc.click();await result(/محتواه غير مراجع منك/);
  assert.deepEqual(external,[]);
},process.env.W?[+process.env.W]:undefined);
