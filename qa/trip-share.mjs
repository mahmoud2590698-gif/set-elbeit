import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
await inApp(async({page,go,fits})=>{
 const sent=[];
 page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:'))sent.push(r.url())});
 await page.evaluate(()=>{
  window.messages=[];
  Object.defineProperty(navigator,'share',{value:async({text})=>{
   if(window.cancelled)throw new DOMException('cancelled','AbortError');
   window.messages.push(text);
  }});
 });
 await page.context().grantPermissions([]);
 await go(598);
 const p=page.locator('[data-trip-share]'),preview=p.locator('textarea'),agree=p.locator('input'),btn=name=>p.getByRole('button',{name,exact:true});
 const locate=btn('إضافة موقعي مرة واحدة'),send=btn('اختيار تطبيق المشاركة');
 await p.waitFor();assert.ok(await send.isDisabled());
 await locate.click();await p.getByText(/تعذّر تحديد/).waitFor();
 await agree.check();await send.click();assert.deepEqual(await page.evaluate(()=>window.messages),['في الطريق']);
 await page.context().setGeolocation({latitude:30.123456,longitude:31.456789,accuracy:8});
 await page.context().grantPermissions(['geolocation']);await locate.click();
 const remove=btn('حذف الموقع من الرسالة');await remove.waitFor();
 assert.match(await preview.inputValue(),/30\.12346,31\.45679/);assert.ok(await send.isDisabled());await fits();
 await agree.check();await p.locator('select').selectOption('وصلت');assert.ok(await send.isDisabled());
 await agree.check();await page.evaluate(()=>window.cancelled=true);await send.click();
 await p.getByText(/أُلغيت المشاركة/).waitFor();assert.ok(await send.isDisabled());
 await page.evaluate(()=>window.cancelled=false);await agree.check();await send.click();
 assert.match((await page.evaluate(()=>window.messages))[1],/^وصلت.*\nhttps:.*30\.12346/);assert.equal(await preview.inputValue(),'وصلت');
 await locate.click();await remove.click();assert.equal(await preview.inputValue(),'وصلت');
 await page.evaluate(()=>{navigator.geolocation.getCurrentPosition=f=>{window.later=f}});
 await locate.click();await btn('إلغاء تحديد الموقع').click();
 await page.evaluate(()=>window.later({timestamp:Date.now(),coords:{latitude:30.123456,longitude:31.456789,accuracy:10}}));
 await page.waitForTimeout(70);assert.equal(await preview.inputValue(),'وصلت');
 await locate.click();await page.evaluate(()=>window.later({timestamp:Date.now()-301000,coords:{latitude:30.123456,longitude:31.456789,accuracy:10}}));
 await p.getByText(/تعذّر تحديد/).waitFor();
 assert.doesNotMatch(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage,location.href])),/30\.1234|31\.4567/);
 assert.deepEqual(sent,[]);await fits();
});
