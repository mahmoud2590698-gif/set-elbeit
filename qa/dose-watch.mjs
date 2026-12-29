import {inApp} from './tool-browser.mjs';
import {roomService} from '../deploy/rooms/service.mjs';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';

const late=new Date(2026,11,29,9,1).getTime();
let now=late;
const server=createServer(roomService(()=>now));
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
async function api(id,action,body={},status=200){
 const res=await fetch(origin+'/api/family-room',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({action,id,...body})});
 assert.equal(res.status,status,id+' '+action);return res.json();
}
try{
 for(const id of [325,446]){
  const host=await api(id,'create',{name:'منى'}),guest=await api(id,'join',{code:host.code,name:'سلمى'});
  await api(id,'watch',{...host,person:'سلمى',deadline:'09:00'});
  assert.equal((await api(id,'read',guest)).watch.missed,true);
  await api(id,'put',{...guest,subject:id===446?'جرعة 1':'مهمة 1',detail:'تم'});
  assert.equal((await api(id,'read',host)).watch.checked,true);
  assert.equal((await api(id,'read',host)).watch.missed,false);
 }
}finally{server.closeAllConnections();server.close()}

if(process.env.UNIT_ONLY)process.exit(0);
await inApp(async({page,go,fits,width})=>{
 const guest=await page.context().browser().newPage({viewport:{width,height:844},locale:'ar-EG'});
 guest.setDefaultTimeout(9000);
 try{
  await guest.goto(page.url().split('#')[0]+'#/pricing');
  await guest.locator('.seb-plan-card.is-featured').getByText('تفعيل معاينة الباقة',{exact:true}).click();
  await guest.getByText('مفعّلة الآن',{exact:true}).waitFor();
  for(const id of width===390?[325,446]:[446]){
   await go(id); await guest.evaluate(n=>location.hash='#/tool/'+n,id);
   const host=page.locator('[data-room="'+id+'"]'), peer=guest.locator('[data-room="'+id+'"]');
   await host.locator('summary').click(); await peer.locator('summary').click();
   await host.locator('input').first().fill('منى'); await host.getByText('إنشاء غرفة',{exact:true}).click();
   const code=await host.locator('[data-code]').inputValue();
   await peer.locator('input').first().fill('سلمى'); await peer.locator('input').last().fill(code); await peer.getByText('دخول الغرفة',{exact:true}).click();
   const now=new Date(), clock=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
   await host.locator('[data-watch-person]').fill('سلمى');
   await host.locator('[data-watch-deadline]').fill(clock);
   await host.getByText('حفظ موعد المتابعة',{exact:true}).click();
   await peer.locator('[data-absence]').waitFor();
   await peer.locator('[data-subject]').fill(id===446?'جرعة 1':'مهمة 1');
   await peer.locator('[data-detail]').selectOption('تم');
   await peer.getByText('إرسال للغرفة',{exact:true}).click();
   await peer.locator('[data-absence]').waitFor({state:'hidden'});
   await fits();
   await host.getByText('إنهاء الغرفة للجميع',{exact:true}).click();
   console.log(width,id);
  }
 }finally{await guest.close()}
});
