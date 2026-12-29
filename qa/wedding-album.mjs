import {inApp} from './tool-browser.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {unzipSync} from 'fflate';
import jpeg from 'jpeg-js';
import {albumService} from '../deploy/rooms/album.mjs';
const photo=n=>jpeg.encode({data:Buffer.alloc(16*16*4,n),width:16,height:16},90).data;
let now=0;
const srv=createServer(albumService(()=>now));
await new Promise(done=>srv.listen(0,'127.0.0.1',done));
const origin='http://127.0.0.1:'+srv.address().port;
async function post(action,key='',body,status=200){
 const r=await fetch(origin+'/api/album',{method:'POST',headers:{origin,'x-key':key,'x-action':action,'content-type':'image/jpeg'},body});
 assert.equal(r.status,status);return r.json();
}
try{
 const {owner}=await post('create'),{invite}=await post('list',owner);
 assert.notEqual(invite,owner);
 for(const op of ['list','erase','remove','download','photo','close'])await post(op,invite,null,410);
 await post('upload',invite,Buffer.from('broken'),400);
 await post('upload',invite,photo(17));assert.ok((await post('upload',invite,photo(17))).duplicate);
 await post('close',owner);await post('upload',invite,photo(18),410);
 assert.equal((await post('list',owner)).ids.length,1);
 now=3600001;await post('list',owner,null,410);
}finally{srv.closeAllConnections();srv.close()}
await inApp(async({page,go,width,fits})=>{
 await go(632);const panel=page.locator('[data-album]');
 const btn=(name)=>panel.getByRole('button',{name,exact:true});
 await btn('إنشاء رابط للضيوف').click();
 const invite=await panel.locator('[data-invite]').inputValue();
 assert.match(invite,/#\/album\/[a-f0-9]{48}$/);
 const guest=await page.context().browser().newPage({viewport:{width,height:800}});
 guest.setDefaultTimeout(10000);
 try{
 await guest.goto(invite);const g=guest.locator('[data-guest]');
 const input=g.locator('[type=file]'),send=g.locator('button');
 const imgs=[35,148,148].map((v,i)=>({name:'private-'+i+'.jpg',mimeType:'image/jpeg',buffer:photo(v)}));
 await input.setInputFiles(imgs);assert.ok(await send.isDisabled());
 await g.locator('[type=checkbox]').check();await send.click();
 await g.getByText(/وصلت 2 صورة جديدة. المكررة 1/).waitFor();
 assert.equal(await guest.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
 assert.equal(await guest.locator('[data-album]').count(),0);
 await btn('تحديث الصور').click();await btn('عرض الصورة 1').click();
 await panel.locator('img').waitFor();await fits();
 const down=page.waitForEvent('download');await btn('تنزيل الكل ZIP').click();
 const file=await down,zip=unzipSync(await readFile(await file.path()));await file.delete();
 assert.deepEqual(Object.keys(zip),['photo-1.jpg','photo-2.jpg']);
 for(const img of Object.values(zip))assert.equal(jpeg.decode(img).width,16);
 page.on('dialog',d=>d.accept());await btn('حذف الصورة 1').click();
 await panel.getByText(/1 صورة •/).waitFor();
 await btn('إيقاف استقبال الصور').click();await panel.getByText(/أُغلق الرفع/).waitFor();
 await input.setInputFiles(imgs[0]);await g.locator('input[type=checkbox]').check();await send.click();await g.getByText(/انتهت الجلسة/).waitFor();
 await btn('مسح الألبوم').click();await btn('إنشاء رابط للضيوف').waitFor();
 }finally{await guest.close()}
});
