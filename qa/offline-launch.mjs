import {preview} from 'vite';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readdir} from 'node:fs/promises';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'});
 const context=await browser.newContext({viewport:{width:390,height:844},locale:'ar-EG'});
 const page=await context.newPage(),url='http://127.0.0.1:'+server.httpServer.address().port+'/';
 page.setDefaultTimeout(12000);
 await page.goto(url+'manifest.webmanifest');
 await page.evaluate(async()=>{await caches.open('unrelated-project-test')});
 await page.goto(url+'#/pricing');
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
 const stored=await page.evaluate(async()=>{
  const names=await caches.keys();
  const key=names.find(x=>x.endsWith('-shell'));
  const shell=await caches.open(key);
  return {names,paths:(await shell.keys()).map(x=>new URL(x.url).pathname)};
 });
 assert.ok(stored.names.includes('unrelated-project-test'));
 const chunks=(await readdir('dist/assets')).filter(p=>/\.(js|css)$/.test(p));
 for(const file of chunks)assert.ok(stored.paths.includes('/assets/'+file),file);
 await page.locator('.seb-plan-card.is-featured').getByText('تفعيل معاينة الباقة',{exact:true}).click();
 await page.getByText('مفعّلة الآن',{exact:true}).waitFor();
 await context.setOffline(true);
 await page.close();
 const offline=await context.newPage();
 offline.on('pageerror',e=>console.log(e.message));offline.on('requestfailed',r=>console.log(r.url().slice(-90)));
 offline.setDefaultTimeout(12000);
 for(const [id,selector] of [[572,'[data-specialists]'],[927,'[data-prices]'],[858,'[data-reading]'],[871,'[data-checkup]']]){
  await offline.goto(url+'#/tool/'+id);await offline.locator(selector).waitFor().catch(async e=>{console.log((await offline.locator('body').innerText()).slice(0,600));throw e});
  console.log('offline',id);
 }
 console.log('offline chunks',chunks.length,'unrelated cache preserved');
}finally{await browser?.close();server.httpServer.closeAllConnections?.();await server.close()}
