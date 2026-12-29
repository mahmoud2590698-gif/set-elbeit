import {inApp} from './tool-browser.mjs';
import assert from 'node:assert/strict';
await inApp(async({page,go,btn,fits})=>{
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
 await page.context().setOffline(true);
 await go(169);
 await page.getByLabel('مؤقت النوم بالدقائق',{exact:true}).fill('١');
 await page.locator('[data-tune]').selectOption('both');
 const audio=page.locator('[data-media="169"] audio').first();
 const play=()=>btn('تشغيل بالمؤقت').click();
 const playing=part=>page.waitForFunction(part=>{
  const a=document.querySelector('[data-media="169"] audio');
  return a.dataset.playing===part&&Math.abs(a.duration-(part==='0'?24:22))<0.5&&!a.paused&&a.currentTime>0.05&&a.duration>20;
 },part);
 await play();await playing('0');
 for(const next of ['1','0']){
  await audio.evaluate(a=>a.currentTime=a.duration-0.25);await playing(next);
 }
 await fits();
 await page.evaluate(()=>{const now=Date.now();Date.now=()=>now+61000});
 await btn('تشغيل بالمؤقت').waitFor();
 assert.ok(await audio.evaluate(a=>a.paused));
 await play();await playing('0');
 const el=await audio.elementHandle();
 await go(59);await page.waitForTimeout(500);
 assert.ok(await el.evaluate(a=>a.paused));
});
