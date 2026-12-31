import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
await inApp(async({page,go,fits})=>{
 await go(572);
 const p=page.locator('[data-specialists]'),card=p.locator('article').first(),fee=card.locator('input'),q=p.locator('[type=search]');
 await p.waitFor();
 for(const [country,currency] of Object.entries({مصر:'جنيه',السعودية:'ريال سعودي',الأردن:'دينار',الإمارات:'درهم',قطر:'ريال قطري',البحرين:'دينار بحريني',الكويت:'دينار كويتي',عمان:'ريال عماني'})){
  await p.locator('select').first().selectOption(country);
  assert.equal(await p.locator('article').count(),2);
  assert.ok((await p.locator('a').evaluateAll(a=>a.every(e=>e.protocol==='https:'&&e.rel.includes('noreferrer')))));
  assert.equal(await fee.inputValue(),'');
  await p.locator('select').last().selectOption('3');
  await fee.fill('-1');assert.match(await card.innerText(),/موجب/);
  await fee.fill('١٢٫٣٥');assert.ok((await card.innerText()).includes('37.05 '+currency));
  await fee.fill('١٠٫١٢٥');
  const status=await card.locator('[role=status]').innerText();
  if(['الأردن','الكويت','البحرين','عمان'].includes(country))assert.ok(status.includes('30.375 '+currency));
  else assert.match(status,/منزلتين/);
  await fee.fill('10.1251');assert.match(await card.innerText(),/موجب/);
  await fits();await q.fill('zzz');assert.equal(await p.locator('article').count(),0);
 }
 await p.locator('select').first().selectOption('مصر');await q.fill('احمد');assert.equal(await p.locator('article').count(),1);
 assert.equal(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]).includes('١٢٫٣٥')),false);
});
