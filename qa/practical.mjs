import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {enter} from './from-empty.mjs';
import {amount,capacity,comparison,shortlist,answers} from '../src/shell/plus/practical.mjs';
import {prepare} from '../src/shell/plus/shelf.mjs';
const sample={place:'أسفل السرير',width:'90',depth:'40',height:'26',boxWidth:'38',boxDepth:'30',boxHeight:'25'};
assert.equal(capacity(sample).total,3);assert.equal(capacity(sample).turn,true);
assert.equal(capacity({...sample,place:'وحدة رأسية',shelves:'3'}).total,9);
assert.equal(capacity({...sample,boxHeight:27}).total,0);
assert.throws(()=>capacity({...sample,boxHeight:0}));
assert.throws(()=>amount('-1','x'));assert.throws(()=>amount('٤،٨','x'));assert.equal(amount('٣٫٢','x'),3.2);
assert.equal(comparison({prices:'٢٨٠،٣٠٠،٣٥٠،١٥٠٠',repair:'20'}).price,305);
assert.throws(()=>comparison({prices:'300,300'}));assert.throws(()=>comparison({prices:'20,30,10',repair:'30'}));
assert.deepEqual(shortlist([{name:'أ',cost:'125',km:'5'},{name:'ب',cost:'0',km:'5'},{name:'ج',cost:'1',km:'6'}],'125','5').map(o=>o.name),['ب','أ']);
assert.throws(()=>shortlist([{name:'أ',cost:'10',km:''}],'20','5'));
for(const row of answers)prepare(722,{q:row[0],name:'أماني'},'rows',[row]);
await inApp(async({page,go,btn,fits,calc,width})=>{
  const root=page.locator('[data-practical]'),out=page.locator('.seb-output');
  const open=async id=>{console.log(width,id);await go(id);await root.waitFor();assert.equal(await out.count(),0)};
  const set=async values=>{for(const [k,v] of Object.entries(values)){
    const el=root.locator('[data-param="'+k+'"]');
    if(await el.evaluate(e=>e.tagName)==='SELECT')await el.selectOption(v);else await el.fill(v);
  }};
  const value=async re=>{
    await out.waitFor();assert.match((await out.innerText()).replace(/[\u2066-\u2069]/g,''),re);await fits()
  };
  const add=async re=>{await root.locator('[data-insert]').first().click();await value(re)};
  const choose=async n=>root.locator('[data-options]').selectOption(String(n));
  await open(385);await set(sample);assert.match(await root.innerText(),/ربع دورة/);
  await set({height:'20'});assert.equal(await root.locator('[data-insert]').count(),0);
  await set({height:'26',thing:'مفروشات'});await add(/أسفل السرير.*3 قطعة/);
  await open(396);await set({kind:'جهاز',prices:'٣٥٠، ٢٨٠، ٣٠٠',repair:'30'});
  assert.match(await root.innerText(),/الوسيط 300/);
  await set({item:'مروحة',buy:'450',fee:'10'});await add(/الصافي 243/);
  await open(589);const inputs=root.locator('input');
  for(const [i,x] of ['400','10','7','350','3','500','15','100','حديقة قريبة','1','50'].entries())await inputs.nth(i).fill(x);
  const result=await root.locator('[data-shortlist]').innerText();
  assert.match(result,/حديقة قريبة[\s\S]*المتحف المصري/);assert.doesNotMatch(result,/الحضارة|الفن الإسلامي/);
  await btn('إضافة الأماكن المناسبة للتصويت').click();await value(/لم تُسجّل أصوات/);assert.equal(await page.locator('[data-row]').count(),2);
  await page.locator('[data-row]').first().locator('input').last().fill('عمر، زين');await calc.click();await value(/الأعلى أصواتًا: حديقة قريبة/);
  await open(610);await choose(1);await set({teacher:'منى',price:'30'});await add(/منى - فاصل كتاب مرسوم/);
  await open(619);await set({tie:'أقارب مقرّبون',occasion:'احتفال نهاري',norm:'600',limit:'400',event:'فرح سمر',day:'2027-02-12'});
  assert.match(await root.innerText(),/ترتيب مشترك/);await add(/فرح سمر - 400/);
  await open(636);await choose(2);await set({first:'17000',second:'11500'});await add(/ب أقل بمقدار 5500/);
  await open(670);await enter(page,670,{ideas:'',budget:'30',count:'4'});await choose(4);await add(/مسابقة رسم/);
  await btn('إضافة باقي الأفكار المجانية').click();await value(/8 فكرة/);assert.equal(await page.locator('[data-row]').count(),8);
  await open(722);await enter(page,722,{q:'',name:'حنان',rows:''});await choose(1);await add(/أهلًا حنان، يكفيني اسم المنطقة/);
  await btn('حفظ على هذا الجهاز').click();await go(3);await go(722);await btn('استعادة المحفوظ').click();await calc.click();await value(/أهلًا حنان/);
},process.env.W?[+process.env.W]:undefined);
