import {strict as assert} from 'node:assert';
import {pathToFileURL} from 'node:url';
import {mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {inApp} from './tool-browser.mjs';
import {incidents} from '../src/trip-safety.mjs';
import {run} from '../src/tool-engine.mjs';
import {care,costCheck,pack,ages,travelModes,monthDate,trackTrip,addNumbers,tripCard} from '../src/shell/plus/homeTrips.mjs';
for(const stage of ages)for(const mode of travelModes)assert.equal(pack({},'طفل',stage,mode).rows.split('\n').length,5);
for(const g of care)assert.match(run(950,costCheck({},g,'٢٠٠','٢','٥٠')).join(' '),/٣٥٠/);
assert.match(run(950,costCheck({},care[1],'50','1','70')).join(' '),/زيادة شهرية ٢٠/);
assert.throws(()=>costCheck({},care[0],'٢٠٠','٢',''));
assert.equal(monthDate('2027-12-22',1),'2028-01-01');
assert.equal(monthDate('2027-12-22',12),'2027-12-22');
assert.throws(()=>trackTrip({asof:'2027-12-22'},0,'2027-12-21','١'));
assert.throws(()=>addNumbers({rows:'طفل مفقود في مصر | شرطة النجدة | 000000 | -'},incidents[0]));
assert.throws(()=>run(997,{rows:'ط | أ | 999 | -'}));
assert.doesNotMatch(tripCard(incidents,'س | <img src=x> | 000000 | <script>'),/<img|<script/);
for(const g of incidents) {
  assert.ok(run(997,addNumbers({},g)).includes('1. '+g.steps[0]));
  for(const [,url] of g.refs)assert.equal(new URL(url).protocol,'https:');
}
await inApp(async({width,page,btn,fits,go,calc})=>{
  const p=page.locator('[data-trip]'),out=page.locator('.seb-output'),table=page.locator('[data-row]'),input=p.locator('input');
  const external=[];page.on('request',req=>{if(/^https?:/.test(req.url())&&!req.url().startsWith('http://127.0.0.1:'))external.push(req.url())});
  async function open(n){console.log(width,n);await go(n);await p.waitFor();assert.equal(await out.count(),0);await fits()}
  async function result(re){await out.waitFor();assert.match((await out.innerText()).replace(/[\u2066-\u2069]/g,''),re);await fits()}
  const choose=(index,pos=0)=>p.locator('select').nth(pos).selectOption(String(index));
  async function snap(locator,filename){
    if(!process.env.EVIDENCE||width!==390)return;
    const tab=locator.page(),size=tab.viewportSize();
    try{
      await tab.setViewportSize({width,height:Math.ceil((await locator.boundingBox()).height)+300});
      await locator.evaluate(async el=>{
        await document.fonts.ready;
        el.scrollIntoView({block:'center',behavior:'instant'});
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      });
      await locator.screenshot({path:process.env.EVIDENCE+'/'+filename+'.png',animations:'disabled'});
    }finally{await tab.setViewportSize(size)}
  }
  await open(950);await input.first().check();await choose(1);assert.match(await p.innerText(),/أنجزتِ 0/);await choose(0);assert.match(await p.innerText(),/أنجزتِ 1/);
  await input.nth(3).fill('٢٠٠');await input.nth(4).fill('٢');const compare=btn('قارني تكلفة الشهر والسنة');
  await compare.click();assert.match(await p.innerText(),/اكتبي التكلفتين/);await input.nth(5).fill('٥٠');
  await compare.click();await result(/٣٥٠.*٤٬٢٠٠/);await compare.click();assert.equal(await table.count(),1);
  await open(990);const packButton=btn('أضيفي تجهيزات الطفل');await input.fill('أ');await packButton.click();
  await result(/أ: جاهز 0 من 5/);await table.first().locator('select').last().selectOption({label:'نعم'});await packButton.click();
  await result(/أ: جاهز 1 من 5/);await choose(2);await choose(1,1);await input.fill('ب');
  assert.match(await p.innerText(),/شكل في السحاب/);assert.doesNotMatch(await p.innerText(),/حفاضات/);
  await packButton.click();await result(/ب: جاهز 0 من 5/);await result(/وثائق الطفل/);assert.equal(await table.count(),10);
  assert.equal(await p.locator('progress').first().getAttribute('value'),'1');await snap(p,'family-trip');
  await open(991);const calendar=p.locator('.seb-season button');assert.equal(await calendar.count(),12);
  await choose(2);await calendar.nth(6).click();assert.equal(await calendar.nth(6).getAttribute('aria-pressed'),'true');
  await p.locator('[type=date]').fill('2030-07-10');await p.locator('[inputmode]').fill('٨');
  const follow=btn('حددي موعد متابعة الأسعار');await follow.click();await result(/طلب على الشواطئ.*2030-05-15/);
  await choose(3);await follow.click();await result(/دبي.*عروض صيفية/);await follow.click();assert.equal(await table.count(),2);await snap(p,'calendar');
  await p.locator('[inputmode]').fill('7');await follow.click();assert.match(await p.innerText(),/مسجّلة بالفعل/);assert.equal(await table.count(),2);
  await open(997);const add=btn('إضافة الموقف للدفتر');await add.click();await result(/أبلغي الشرطة/);await result(/122/);
  await choose(1);await add.click();await result(/15301/);await choose(2);await add.click();await add.click();
  await result(/أضواء التحذير/);assert.equal(await table.count(),6);await snap(p,'travel-guide');
  await btn('+ رقم جديد').click();
  const extra=table.last().locator('input');for(const [i,value] of ['خاصة','أسرة <صديق>','00000000','<i>نص</i>'].entries())await extra.nth(i).fill(value);
  await calc.click();await result(/00000000/);
  async function checkCard(personal){
    const got=page.waitForEvent('download');await btn('تنزيل بطاقة الطوارئ').click();const file=await got;
    assert.equal(file.suggestedFilename(),'set-elbeit-emergency-eg.html');
    const offline=await page.context().browser().newContext({offline:true,viewport:{width,height:844}});
    const folder=await mkdtemp(join(tmpdir(),'set-elbeit-card-'));
    try{
      const path=join(folder,file.suggestedFilename());
      await file.saveAs(path);
      const viewer=await offline.newPage(),attempts=[];
      viewer.on('request',r=>{if(!r.url().startsWith('file:'))attempts.push(r.url())});
      await viewer.goto(pathToFileURL(path).href);
      assert.equal(await viewer.locator('article').count(),personal?5:4);
      const body=await viewer.locator('body').innerText();
      assert.match(body,/أبلغي الشرطة/);assert.match(body,/15301/);assert.match(body,/أضواء التحذير/);
      assert.equal(body.includes('00000000'),personal);assert.equal(body.includes('<i>نص</i>'),personal);
      assert.equal(await viewer.locator('script,img,i').count(),0);
      assert.equal(await viewer.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);assert.deepEqual(attempts,[]);
      if(!personal)await snap(viewer.locator('body'),'offline-egypt');
    }finally{await offline.close();await rm(folder,{recursive:true,force:true})}
  }
  await checkCard(false);await input.check();await checkCard(true);assert.equal(await input.isChecked(),false);assert.deepEqual(external,[]);
},process.env.W?[+process.env.W]:undefined);
