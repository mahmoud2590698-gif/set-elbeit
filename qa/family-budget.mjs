import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {inApp} from './tool-browser.mjs';
import {snap} from './capture-panel.mjs';
import {run} from '../src/tool-engine.mjs';
import {canteen,snacks,addWeek,savedWeek,babyRefs,indexRefs,filterRefs,changeAmount,savings,compareSavings} from '../src/shell/plus/familyBudget.mjs';
for(const a of [...babyRefs,...savings])assert.equal(new URL(a.url).protocol,'https:');
assert.equal(filterRefs('مغص وبكاء','الرضع').length,1);
assert.equal(filterRefs('تغذية','ادخال').length,1);
assert.throws(()=>indexRefs({asof:'2025-01-01'},babyRefs));
const once=indexRefs({asof:'2027-09-01'},babyRefs);
assert.equal(indexRefs(once,babyRefs).rows,once.rows);
assert.match(run(167,once).join(' '),/يحتاج إعادة تحقق/);
assert.equal(changeAmount('١٠٠٠',-100),0);assert.equal(changeAmount('٢٠٠٠',-10),1800);
assert.throws(()=>compareSavings({},0,'1000','120','12'));
const old={rows:'دفتر | 5 | 2'};
const priced=['6.24','4.10','١٫٨٠','9','','25'];
const p=canteen(old,'100','5',priced);assert.equal(p.remaining,9000);assert.equal(p.daily,1800);
assert.equal(canteen(old,'9.99','5',priced).week.length,0);
assert.equal(canteen({},'0.14','5',['0.03']).week.length,0);
assert.equal(canteen({},'0.15','5',['0.03']).cost,15);
assert.throws(()=>addWeek({},'10','5',['0']));
let scenarios=0;
for(let d=1;d<=7;d++)for(let mask=0;mask<64;mask++)for(const limit of ['4.01','11.99','36','100','180.25']){
  const prices=snacks.map((_,i)=>mask&(1<<i)?String((i+1)*1.25):'');
  const q=canteen(old,limit,String(d),prices);
  assert.ok(!q.error);
  if(q.week.length){
    assert.equal(q.week.length,d);assert.ok(q.cost+1000<=Math.round(Number(limit)*100));
    for(const entry of q.week){
      assert.ok(entry.cost<=q.daily);
      assert.equal(new Set(entry.group.map(i=>i.group)).size,entry.group.length);
      for(const item of entry.group)assert.ok(prices[snacks.findIndex(s=>s.name===item.name)]);
    }
    const plan=addWeek(old,limit,String(d),prices,[]);
    const cents=plan.rows.split('\n').reduce((s,r)=>{const [,amount,count]=r.split('|');return s+Math.round(100*Number(amount))*Number(count)},0);
    assert.equal(cents,q.cost+1000);
    assert.equal(savedWeek(plan).split('\n').length,d);
  }
  scenarios++;
}
console.log('weekly scenarios',scenarios);
await inApp(async({page,width,btn,go,fits,calc})=>{
  const p=page.locator('[data-guides]'),out=page.locator('.seb-output'),table=page.locator('[data-row]'),input=p.locator('input');
  const external=[];page.on('request',req=>{if(/^https?:/.test(req.url())&&!req.url().startsWith('http://127.0.0.1:'))external.push(req.url())});
  async function open(n){console.log(width,n);await go(n);await p.waitFor();assert.equal(await out.count(),0);await fits()}
  async function result(re){await out.waitFor();assert.match((await out.innerText()).replace(/[\u2066-\u2069]/g,''),re);await fits()}
  await open(151);await input.nth(0).fill('٢٠٠٠');await input.nth(1).fill('٥');await input.nth(2).fill('١٢');
  const compare=btn('أضيفي للمقارنة');await compare.click();await result(/ربح تقريبي ١٠٠/);
  await btn('وثيقة صندوق استثمار').click();assert.match(await p.innerText(),/١٬٨٠٠/);
  await input.last().fill('-100');assert.match(await p.innerText(),/التغيّر ٠ ج/);
  await input.last().fill('-10');await input.nth(1).fill('7');await input.nth(2).fill('6');
  await snap(p,'sensitivity');await compare.click();await result(/المدد مختلفة/);await compare.click();assert.equal(await table.count(),2);
  await open(167);await btn('مغص وبكاء').click();await input.fill('الرضع');
  assert.equal(await p.locator('a').count(),1);await btn('إضافة المرجع').click();await result(/وزارة الصحة السعودية/);
  await input.fill('');await btn('تغذية').click();await snap(p,'baby-sources');const all=btn('إضافة النتائج للفهرس');await all.click();await all.click();assert.equal(await table.count(),4);
  await btn('الكل').click();await all.click();await result(/تطعيمات/);assert.equal(await table.count(),9);
  await open(239);const week=btn('أضيفي خطة الأسبوع');
  await input.first().fill('١٠٠');assert.ok(await week.isDisabled());
  for(const [i,value] of ['٦','٤','٥','١٠','','٢٥'].entries())await input.nth(i+2).fill(value);
  const preview=p.locator('[data-planning]'),lines=preview.locator('.seb-guide-line');
  assert.equal(await lines.count(),5);
  const day2=await lines.nth(1).innerText();await btn('تبديل اليوم 1').click();assert.equal(await lines.nth(1).innerText(),day2);
  assert.match(await lines.first().innerText(),/فاكهة موسمية/);assert.match(await preview.innerText(),/الخطة ٦١ ج/);
  await snap(p,'canteen');await week.click();await result(/المجموع 61 في الأسبوع/);
  assert.match(await preview.innerText(),/المتبقي ٣٩ ج/);assert.equal(await table.count(),4);
  const file=page.waitForEvent('download');await btn('تنزيل قائمة الطفل').click();
  const content=await readFile(await (await file).path(),'utf8');
  assert.equal(content.split('\n').length,5);assert.match(content,/يوم 1 • ثمرة/);assert.doesNotMatch(content,/زبادي|ساندوتش/);
  await week.click();assert.equal(await table.count(),4);assert.match(await p.innerText(),/مسجلة بالفعل/);
  await table.first().locator('input').nth(1).fill('20');assert.equal(await p.locator('[data-week]').count(),0);
  await calc.click();await result(/المجموع 103 في الأسبوع/);assert.match(await preview.innerText(),/تجاوز الميزانية/);assert.ok(await week.isDisabled());
  assert.deepEqual(external,[]);
},process.env.W?[+process.env.W]:undefined);
