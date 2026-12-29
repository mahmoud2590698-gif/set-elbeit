import {inApp} from './tool-browser.mjs';
import {enter} from './from-empty.mjs';
import {stamp} from '../src/shell/plus/schedules.mjs';
import {menuService} from '../deploy/rooms/menu.mjs';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';
let now=10000;
const server=createServer(menuService(()=>now));
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
async function api(body,status){
 const r=await fetch(origin+'/api/menu',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(body)});
 assert.equal(r.status,status);return r.json()
}
try{
 const box=await api({op:'create',until:11000,count:2},200);
 await api({op:'read',invite:box.invite},403);
 const req={op:'submit',invite:box.invite,items:[1,3]};
 await api({...req,items:[-1,2]},400);
 await api({...req,items:[0,0]},400);
 await api(req,200);await api(req,409);
 assert.deepEqual((await api({op:'read',...box},200)).items,[1,3]);
 now=11000;await api(req,410);await api({op:'read',...box},410);
}finally{server.close()}
await inApp(async({page,go,btn,fits,width})=>{
 await go(683);
 const p=page.locator('[data-exchange]');
 await p.getByLabel('اسم مستعار للمستلمة').fill('تجربة');
 const now=new Date();
 await enter(page,683,{week:'المنيو',menu:'A | صنف أ | 10 | 4\nB | صنف ب | 12 | 3',cutoff:stamp(new Date(+now+86400000)),orders:'',asof:stamp(now)});
 await btn('إنشاء رابط للمراجعة').click();
 await btn('تفعيل الاستقبال المباشر').click();
 await btn('فحص وصول الطلب').waitFor();
 const link=await p.locator('[data-share-url]').inputValue();
 assert.match(link,/&box=[a-f0-9]{48}$/);
 const guest=await page.context().browser().newPage({viewport:{width,height:844}});
 try{
  await guest.goto(link);
  await guest.locator('[data-guest] input').first().fill('2');
  await guest.getByText('إرسال الطلب مباشرة').click();
  await guest.getByText(/وصل الطلب للخادم/).waitFor({timeout:6000});
  await btn('فحص وصول الطلب').click();
  await page.getByText(/وصلت الكميات/).waitFor();
  await btn('مراجعة الرد').click();await btn('إدراج الرد في السجل').click();
  assert.match(await page.locator('.seb-output').innerText(),/مخصص 2/);await fits();
 }finally{await guest.close()}
});
