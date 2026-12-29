import {inApp} from './tool-browser.mjs';
import {roomService} from '../deploy/rooms/service.mjs';
import {watchPlan,watchStatus,jam3iyaTurn} from '../src/shell/plus/room-model.mjs';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';

assert.deepEqual(watchPlan('أمي','٠٩:٠٥'),{person:'أمي',deadline:'09:05'});
assert.throws(()=>watchPlan('أمي','9'));
const morning=new Date(2026,11,29,8,50).getTime(),late=new Date(2026,11,29,9,1).getTime();
assert.equal(watchStatus({person:'أمي',deadline:'09:00'},0,morning).missed,false);
assert.equal(watchStatus({person:'أمي',deadline:'09:00'},0,late).missed,true);
assert.equal(watchStatus({person:'أمي',deadline:'09:00'},late,late).checked,true);
assert.equal(jam3iyaTurn('أنا, منى, سارة','2026-12',new Date(2026,11,29)).name,'أنا');
assert.equal(jam3iyaTurn('أنا, منى, سارة','2026-12',new Date(2027,0,2)).name,'منى');
assert.equal(jam3iyaTurn('أنا, منى','2026-12',new Date(2027,2,1)).state,'انتهت الأدوار');

let now=morning;
const server=createServer(roomService(()=>now));
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
async function api(action,body={},status=200){
 const res=await fetch(origin+'/api/family-room',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({action,id:452,...body})});
 assert.equal(res.status,status,action);return res.json();
}
try{
 const host=await api('create',{name:'منى'}),guest=await api('join',{code:host.code,name:'أمي'});
 await api('watch',{...guest,person:'أمي',deadline:'09:00'},403);
 await api('watch',{...host,person:'سارة',deadline:'09:00'},400);
 await api('watch',{...host,person:'أمي',deadline:'09:00'});
 assert.equal((await api('read',host)).watch.missed,false);
 now=late;
 const missed=await api('read',guest);
 assert.equal(missed.watch.missed,true);assert.equal(missed.watch.person,'أمي');
 await api('put',{...guest,subject:'صباح الخير',detail:'بخير'});
 const ok=await api('read',host);
 assert.equal(ok.watch.missed,false);assert.equal(ok.watch.checked,true);
 await api('read',{...host,key:'x'},403);
}finally{server.closeAllConnections();server.close()}

if(process.env.UNIT_ONLY)process.exit(0);
await inApp(async({page,go,btn,fits,width})=>{
 const guest=await page.context().browser().newPage({viewport:{width,height:844},locale:'ar-EG',reducedMotion:'reduce'});
 guest.setDefaultTimeout(9000);
 try{
  await guest.goto(page.url().split('#')[0]+'#/pricing');
  await guest.locator('.seb-plan-card.is-featured').getByText('تفعيل معاينة الباقة',{exact:true}).click();
  await guest.getByText('مفعّلة الآن',{exact:true}).waitFor();
  await guest.evaluate(()=>{
   window.__alerts=[];
   const Fake=class{static permission='granted';constructor(title,options){window.__alerts.push({title,options})}};
   Object.defineProperty(window,'Notification',{configurable:true,value:Fake});
  });
  await go(452);await guest.evaluate(()=>location.hash='#/tool/452');
  const host=page.locator('[data-room="452"]'),peer=guest.locator('[data-room="452"]');
  await host.locator('summary').click();await peer.locator('summary').click();
  await host.locator('input').first().fill('منى');await host.getByText('إنشاء غرفة',{exact:true}).click();
  const code=await host.locator('[data-code]').inputValue();
  await peer.locator('input').first().fill('أمي');await peer.locator('input').last().fill(code);await peer.getByText('دخول الغرفة',{exact:true}).click();
  const now=new Date(),clock=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
  await host.locator('[data-watch-person]').fill('أمي');
  await host.locator('[data-watch-deadline]').fill(clock);
  await host.getByText('حفظ موعد الاطمئنان',{exact:true}).click();
  await peer.locator('[data-absence]').waitFor();
  assert.match(await peer.locator('[data-absence]').innerText(),/أمي/);
  assert.equal(await guest.evaluate(()=>window.__alerts.length),1);
  await peer.locator('[data-subject]').fill('اطمئنان');
  await peer.locator('[data-detail]').selectOption('بخير');
  await peer.getByText('إرسال للغرفة',{exact:true}).click();
  await peer.locator('[data-absence]').waitFor({state:'hidden'});
  await host.getByText(/وصل اطمئنان اليوم/).waitFor();
  const file=page.waitForEvent('download');
  await host.getByText('تنزيل موعد بمنبّه',{exact:true}).click();
  const ics=await (await file).path();
  assert.ok(ics);
  await fits();await guest.evaluate(()=>{});
  await host.getByText('إنهاء الغرفة للجميع',{exact:true}).click();
 }finally{await guest.close()}
});
