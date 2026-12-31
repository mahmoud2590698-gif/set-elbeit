import {openPlan} from './plan-fixture.mjs';
import {inApp} from './tool-browser.mjs';
import {layouts,moderated,entry} from '../src/shell/plus/room-model.mjs';
import {roomService} from '../deploy/rooms/service.mjs';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';
let now=0;
const server=createServer(roomService(()=>now));
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
async function api(id,action,body={},status=200){
 const res=await fetch(origin+'/api/family-room',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({action,id,...body})});
 assert.equal(res.status,status,id+' '+action);return res.json();
}
try{
 for(const [k,l] of Object.entries(layouts)){
  const id=+k,h=await api(id,'create',{name:'أ'}),g=await api(id,'join',{code:h.code,name:'ب'}),c=await api(id,'join',{code:h.code,name:'ج'});
  const subject=id===581?'2027-01-31':id===808?'١٢':'المهمة',detail=[81,551].includes(id)?'٣':l[2].split('|')[0];
  await api(id,'put',{...g,subject,detail});const target={no:1,rev:1};
  await api(id,'approve',{...g,...target},403);
  if(moderated.includes(id)){
    assert.equal((await api(id,'read',c)).rows.length,0);
    await api(id,'approve',{...h,...target});target.rev++;
  }
  const result=await api(id,'read',c);assert.equal(result.rows.length,1);assert.equal(result.rows[0].author,'ب');
  assert.ok(!JSON.stringify(result).includes(g.key));
  await api(id,'remove',{...c,...target},403);
  await api(id,'put',{...g,...target,subject,detail});
  await api(id,'put',{...g,...target,subject,detail},409);
  await api(id,'read',{...h,key:'x'},403);
  await api(id,'read',{...h,id:id===81?59:81},404);
  if(id===81)now+=3600000;else await api(id,'leave',h);
  await api(id,'read',g,404);
 }
 for(const args of [[581,'2027-02-29','حفل'],[81,'a','-1'],[551,'a','101'],[808,'31','تمت القراءة']])assert.throws(()=>entry(...args));
}finally{server.closeAllConnections();server.close()}
await inApp(async({page,go,btn,width,fits})=>{
 const guest=await page.context().browser().newPage({viewport:{width,height:844},locale:'ar-EG',reducedMotion:'reduce'});
 guest.setDefaultTimeout(9000);
 try{
 await guest.goto(page.url().split('#')[0]+'#/pricing');await openPlan(guest);
 const click=(p,name)=>p.getByRole('button',{name,exact:true}).click();
 for(const id of (width===390?[81,584,564,581]:[81])){
  console.log(width,id);await go(id);await guest.evaluate(n=>location.hash='#/tool/'+n,id);
  const panel=p=>p.locator('[data-room="'+id+'"]'),h=panel(page),g=panel(guest);
  await h.locator('summary').click();await g.locator('summary').click();
  await h.locator('input').first().fill('منى');await click(h,'إنشاء غرفة');
  const code=await h.locator('[data-code]').inputValue();
  await g.locator('input').first().fill('سارة');await g.locator('input').last().fill(code);await click(g,'دخول الغرفة');
  await g.locator('[data-subject]').fill(id===581?'2027-02-01':'كتاب');await g.locator('[data-detail]').fill(id===81?'٢':'مشاركة جديدة');
  await click(g,'إرسال للغرفة');await h.locator('article').waitFor();
  assert.match(await h.locator('article').innerText(),/سارة/);
  if(id===564){await click(h,'اعتماد');await g.getByText(/بانتظار المراجعة/).waitFor({state:'hidden'})}
  if(id===584){await click(h,'تعديل المشاركة');await h.locator('[data-detail]').fill('تم');await click(h,'حفظ التعديل');await g.getByText('تم',{exact:true}).waitFor()}
  if(id===81)assert.match(await h.locator('[data-sums]').innerText(),/كتاب × 2/);
  await fits();await click(h,'إنهاء الغرفة للجميع');await g.getByText(/الغرفة غير موجودة/).waitFor();
 }
 if(width===390){
  for(const k of Object.keys(layouts)){
   if(+k===825) continue;
   await go(+k);
   const panel=page.locator('[data-room="'+k+'"]');
   await panel.locator('summary').click();
   await panel.locator('input').first().waitFor();
   await fits();
   assert.equal(await panel.locator('input').count(),2);
  }
 }
 let probes=0;
 await page.route('**/api/family-room',async route=>{
   assert.equal(route.request().method(),'HEAD');probes++;
   await route.fulfill({status:200,contentType:'text/html',body:''});
 });
 await go(59);
 for(let i=0;i<40&&!probes;i++)await page.waitForTimeout(100);
 assert.ok(probes);
 await page.locator('[data-room-local]').waitFor();
 assert.equal(await page.locator('[data-room]').count(),0);
 await page.unroute('**/api/family-room');
 await click(page,'إعادة فحص الاتصال بالغرف');
 await page.locator('[data-room="59"] summary').waitFor();
 assert.equal(await page.locator('[data-room-local]').count(),0);
 await fits();
 }finally{await guest.close()}
});
