import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {enter,defaults} from './from-empty.mjs';
import {encode,decode,safeTicket,reply,review,issue} from '../src/shell/plus/exchange.mjs';
import {run} from '../src/tool-engine.mjs';
const event={rows:'ضيف | لم يرد | 0\nمستلم آخر | سيحضر | 2',partyTitle:'ليلة الفرح',partyDate:'2027-07-01T19:30',partyPlace:'قاعة عامة'};
const issued=issue(635,event,'ضيف');
const code=(t,a)=>'SEB1.'+encode(reply(t,a));
const ok=code(issued.ticket,{answer:'سيحضر',count:'٢'});
assert.throws(()=>review(687,issued.values,ok));
assert.throws(()=>review(635,{...issued.values,partyDate:'2027-07-02T19:30'},ok));
assert.throws(()=>review(635,issue(635,issued.values,'ضيف').values,ok));
assert.throws(()=>review(635,review(635,issued.values,ok).values,ok));
assert.throws(()=>reply(issued.ticket,{answer:'سيحضر',count:'21'}));
assert.equal(reply(issued.ticket,{answer:'لا',count:'9'}).count,0);
assert.throws(()=>safeTicket({...issued.ticket,place:'إضافة\nبيانات'}));
assert.throws(()=>decode('%%%'));
assert.throws(()=>decode('a'.repeat(8100)));
assert.throws(()=>reply(issue(731,{orderRef:'س'},'عميلة').ticket,{words:'صف | آخر'}));
const menu={week:'منيو الشتاء',menu:'A | صنف أ | 10 | 4\nB | صنف ب | 12 | 3',cutoff:'2027-07-04T11:00'};
const before=new Date('2027-07-04T11:00'),after=new Date('2027-07-04T11:01');
const open=issue(683,menu,'طلب أ',before);
assert.throws(()=>reply(open.ticket,{q0:1},after));
const response='SEB1.'+encode(reply(open.ticket,{q0:5},before));
assert.throws(()=>review(683,open.values,response,after));
assert.match(run(683,review(683,open.values,response,before).values).join(' '),/لا تكفي السعة/);
if(process.env.UNIT_ONLY)process.exit(0);

await inApp(async({page,width,go,btn,fits})=>{
  const now='2026-12-27T10:00:00';
  await page.clock.setFixedTime(now);
  const p=page.locator('[data-exchange]'),output=page.locator('.seb-output');
  const fill=(n,value)=>p.getByLabel(n,{exact:true}).fill(value);
  for(const id of [635,582,687,731,683]){
    console.log(width,id);
    await go(id);
    if(id===635){
      await enter(page,id,{rows:event.rows});await fill('عنوان المناسبة',event.partyTitle);await fill('موعد الفرح',event.partyDate);
      await fill('مكان الاحتفال العام',event.partyPlace);await p.locator('select').selectOption('ضيف');
    }else if(id===582){
      await enter(page,id,{votes:''});await p.locator('select').selectOption('أسرة أ');
    }else{
      await fill('اسم مستعار للمستلمة','ضيفة أ');
      if(id===683)await enter(page,id,{...menu,orders:'',asof:'2026-12-27T10:00'});
      else await fill('مرجع الطلب','طلب 111');
    }
    await btn('إنشاء رابط للمراجعة').click();
    await p.locator('[data-share-url]').waitFor();
    const link=await p.locator('[data-share-url]').inputValue();
    const data=JSON.stringify(decode(new URLSearchParams(new URL(link).hash.split('?')[1]).get('card')));
    assert.doesNotMatch(data,/مستلم آخر|أسرة ب|تقييم سابق|لم يرد/);
    assert.equal(new URL(link).search,'');
    await btn('حفظ على هذا الجهاز').click();await fits();await go(3);
    const guest=await page.context().browser().newPage({locale:'ar-EG',viewport:{width,height:844}});
    guest.setDefaultTimeout(7000);await guest.clock.setFixedTime(now);
    const outbound=[];guest.on('request',q=>{if(!q.url().startsWith(new URL(link).origin+'/'))outbound.push(q.url())});
    const errors=[];guest.on('pageerror',e=>errors.push(e.message));
    await guest.goto(link);const g=guest.locator('[data-guest]');await g.waitFor();
    assert.equal(await guest.evaluate(()=>localStorage.getItem('seb.autosave.v1.635')),null);
    assert.doesNotMatch(await g.innerText(),/مستلم آخر|أسرة ب/);
    if(id===635){await g.locator('select').selectOption('سيحضر');await g.locator('input').fill('2')}
    if(id===582){await g.locator('select').first().selectOption('نعم');await g.locator('select').nth(1).selectOption('ربما')}
    if(id===687)await g.locator('select').selectOption('5');
    if(id===731||id===687)await g.locator('input').fill('طلب وصل في الموعد');
    if(id===683)await g.locator('input').first().fill('2');
    await g.getByRole('button',{name:'تجهيز الرد'}).click();
    const answer=await g.locator('[data-answer]').inputValue();
    assert.equal(await guest.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
    assert.deepEqual(outbound,[]);assert.deepEqual(errors,[]);await guest.close();
    await go(id);await btn('استعادة المحفوظ').click();
    await p.locator('[data-receive]').fill(answer);await btn('مراجعة الرد').click();
    await btn('إدراج الرد في السجل').click();await output.waitFor();await fits();
    const out=await output.innerText();
    if(id===635)assert.match(out,/الحضور المؤكد مع المرافقين 6/);
    if(id===582){assert.match(out,/نعم 1/);assert.match(out,/ربما 1/)}
    if(id===687||id===731){assert.match(out,/طلب 111/);assert.match(out,/طلب وصل في الموعد/)}
    if(id===683)assert.match(out,/مخصص 2/);
    await p.locator('[data-receive]').fill(answer);await btn('مراجعة الرد').click();
    assert.match(await p.innerText(),/سبق تسجيل الرد/);await fits();
  }
  await page.goto(page.url().split('#')[0]+'#/guest?card=bad');await page.getByText('الرابط غير صالح أو ناقص').waitFor();
},process.env.W?[+process.env.W]:undefined);
