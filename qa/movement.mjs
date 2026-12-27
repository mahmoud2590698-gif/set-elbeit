import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {routine,atStep,resources,classes,games,activityRecord} from '../src/shell/plus/movement.mjs';
import {run} from '../src/tool-engine.mjs';
for(const url of [...Object.values(resources),...classes.map(c=>c.link)])assert.equal(new URL(url).protocol,'https:');
for(const mid of [false,true]){
  const steps=routine(mid);
  assert.equal(steps.reduce((s,a)=>s+a.sec,0),900);
  for(const [sec,n] of [[0,0],[179,0],[180,1],[360,4],[899,7],[900,8]])assert.equal(atStep(steps,sec).index,n);
}
assert.throws(()=>activityRecord(541,{},'2027-01-01','1','2026-12-31'));
for(const c of classes)run(559,{sport:c.sport,level:c.level==='الكل'?'متقدمة':c.level,days:'3',channels:[c.name,c.sport,c.level,c.minutes,1].join('|')});
for(const [name] of games)run(545,{rows:'2026-12-01 | '+name+' | أ، ب'});
await inApp(async({page,width,go,btn,fits,calc})=>{
  await page.clock.install({time:new Date(2026,10,24,11,15)});
  const p=page.locator('[data-movement]'),out=page.locator('.seb-output'),done=page.locator('[data-done]'),log=btn('تسجيل ما أنجزناه');
  const external=[];page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))external.push(new URL(r.url()).hostname)});
  async function open(id){
    console.log(width,id);await go(id);await p.waitFor();assert.equal(await out.count(),0);
    assert.ok(await p.locator('a[target=_blank][rel*=noreferrer]').count());
  }
  async function result(re){await out.waitFor();assert.match((await out.innerText()).replace(/[\u2066-\u2069]/g,''),re);await fits()}
  await open(541);await p.locator('select').selectOption('mid');
  await btn('ابدئي المؤقت').click();await page.clock.fastForward(184000);await btn('إيقاف مؤقت').click();
  const tick=p.locator('[data-tick]'),current=p.locator('[data-current-exercise]');
  assert.match(await current.innerText(),/تقديم الكعب/);
  const time=await tick.innerText();await page.clock.fastForward(65000);assert.equal(await tick.innerText(),time);
  await btn('استكمال الحركة').click();await page.clock.fastForward(185000);assert.match(await current.innerText(),/دفع الحائط/);
  await page.clock.fastForward(540000);assert.match(await current.innerText(),/انتهى الوقت/);assert.equal(await out.count(),0);
  await btn('تصفير المؤقت').click();await p.locator('select').selectOption('easy');await p.locator('summary').click();
  assert.match(await p.innerText(),/مشي مريح/);await done.fill('١٢');await log.click();await result(/الإجمالي.*12 دقيقة/);
  await log.click();assert.match(await p.innerText(),/مسجل بالفعل/);
  await open(545);await p.locator('select').selectOption('3');await p.locator('[data-members]').fill('أنا، أنا');
  await log.click();assert.equal(await out.count(),0);
  await p.locator('[data-members]').fill('أنا، مريم');await log.click();await result(/تمرير الكرة.*مريم/);
  await open(554);assert.equal(await p.locator('article').count(),4);await done.fill('2');await log.click();await result(/حققتِ الهدف/);
  await open(557);await done.fill('5');await log.click();await result(/الإجمالي.*5 دقيقة/);
  await btn('حفظ على هذا الجهاز').click();await go(3);await go(557);await btn('استعادة المحفوظ').click();await calc.click();await result(/الإجمالي.*5 دقيقة/);
  await open(559);await p.locator('select').last().selectOption({label:'متوسطة'});await p.locator('article button').first().click();await result(/شدانا يوغا/);
  await p.locator('select').first().selectOption({label:'بيلاتس'});assert.match(await p.innerText(),/لم نجد/);
  await p.locator('select').last().selectOption({label:'مبتدئة'});await p.locator('article button').first().click();await result(/ضحى درغام/);
  assert.equal(await page.locator('[data-row]').count(),2);assert.deepEqual(external,[]);
},process.env.W?[+process.env.W]:undefined);
