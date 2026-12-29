// A Pages-like static frontend and an independent API, using separate ports.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {appServer} from '../deploy/server.mjs';
import {frontendOrigin} from '../deploy/rooms/origin.mjs';
import {layouts,moderated} from '../src/shell/plus/room-model.mjs';
import jpeg from 'jpeg-js';
const start=async s=>{
 await new Promise(r=>s.listen(0,'127.0.0.1',r));
 return 'http://127.0.0.1:'+s.address().port;
};
for(const bad of ['*','http://example.org','https://foo.bar/path','https://*.example.org','null'])assert.throws(()=>frontendOrigin(bad));
const front=appServer(''),site=await start(front),service=appServer(site),api=await start(service);
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'});
const calls=[];
service.on('request',req=>calls.push([req.method,req.url]));
async function session(){
 const page=await browser.newPage({serviceWorkers:'block',locale:'ar-EG',viewport:{width:390,height:844}});
 page.setDefaultTimeout(10000);
 await page.route('**/sharing.json',route=>route.fulfill({json:{apiOrigin:api}}));
 await page.goto(site+'/#/pricing');
 await page.getByTestId('preview-full').click();
 await page.getByText('معاينة مؤقتة مفتوحة',{exact:true}).waitFor();
 return page;
}
async function call(page,path,data,headers={},raw=false){
 return page.evaluate(async({api,path,data,headers,raw})=>{
  const response=await fetch(api+'/api/'+path,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json',...headers},body:raw?new Uint8Array(data):JSON.stringify(data)});
  if(!response.ok)throw new Error(path+' '+response.status);
  return response.json();
 },{api,path,data,headers,raw});
}
try{
 const a=await session(),b=await session();
 for(const path of ['album','menu','family-room']){
  const bad=await fetch(api+'/api/'+path,{method:'POST',headers:{origin:'https://example.org','content-type':'application/json'},body:'{}'});
  assert.equal(bad.status,403);assert.equal(bad.headers.get('access-control-allow-origin'),null);
 }
 // Exercise the actual app client too, not only the protocol.
 for(const page of [a,b]){
  await page.evaluate(()=>location.hash='#/tool/59');
  await page.locator('[data-room] summary').click();
 }
 const host=a.locator('[data-room]'),guest=b.locator('[data-room]');
 await host.locator('input').first().fill('أ');await host.getByText('إنشاء غرفة').click();
 await guest.locator('input').first().fill('ب');await guest.locator('input').last().fill(await host.locator('[data-code]').inputValue());
 await guest.getByText('دخول الغرفة').click();
 await guest.locator('[data-subject]').fill('سكر');await guest.locator('[data-detail]').selectOption('ناقص');
 await guest.getByText('إرسال للغرفة').click();await host.locator('[data-spot]').getByText('سكر').waitFor();
 assert.ok(calls.some(([method,path])=>method==='POST'&&path==='/api/family-room'));
 let rooms=0;
 for(const [k,layout] of Object.entries(layouts)){
  const id=Number(k);if(id===825)continue; // permanent membership remains out of scope
  const room=(p,action,fields)=>call(p,'family-room',{id,action,...fields});
  const owner=await room(a,'create',{name:'أ'}),member=await room(b,'join',{name:'ب',code:owner.code});
  const subject=id===581?'2027-01-01':id===808?'12':'اختبار',detail=[81,551].includes(id)?'3':layout[2].split('|')[0];
  await room(b,'put',{...member,subject,detail});
  const [row]=(await room(a,'read',owner)).rows;
  assert.equal(row.subject,subject);assert.equal(row.pending,moderated.includes(id));
  await room(a,'leave',owner);rooms++;
 }
 assert.equal(rooms,20);
 const album=(p,action,key='',bytes)=>call(p,'album',bytes||{},{'X-Action':action,'X-Key':key,'X-Photo':'','Content-Type':bytes?'image/jpeg':'application/json'},!!bytes);
 const {owner}=await album(a,'create'),{invite}=await album(a,'list',owner);
 await album(b,'upload',invite,[...jpeg.encode({width:16,height:16,data:Buffer.alloc(1024,80)},90).data]);
 assert.equal((await album(a,'list',owner)).ids.length,1);
 const box=await call(a,'menu',{op:'create',until:Date.now()+60000,count:2});
 await call(b,'menu',{op:'submit',invite:box.invite,items:[2,3]});
 assert.deepEqual((await call(a,'menu',{op:'read',...box})).items,[2,3]);
 console.log('Cross-origin sharing passed', {rooms,album:1,menu:1});
}finally{
 await browser.close();for(const s of [front,service]){s.closeAllConnections();s.close()}
}
