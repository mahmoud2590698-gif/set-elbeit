import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {letters,verses,prayers,readingIndex} from '../src/shell/plus/readings.mjs';
assert.equal(letters.map(a=>a[0]).join(''),'ابتثجحخدذرزسشصضطظعغفقكلمنهوي');
for(const [letter,word,ref] of letters){assert.ok(word.includes(letter));assert.match(ref,/^\d+:\d+$/)}
for(const list of [prayers,verses]){
 assert.equal(new Set(list.map(a=>a[0])).size,7);
 for(let i=0;i<365;i++){
  const day=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
  assert.equal(readingIndex(day,7),(readingIndex('2026-01-01',7)+i)%7);
 }
}
await inApp(async({page,go,btn,fits,width})=>{
 for(const id of [774,775,783,786,794,797,799,809,858]){
  console.log(width,id);await go(id);const p=page.locator('[data-reading="'+id+'"]'),sel=p.locator('select'),out=page.locator('.seb-output');
  await p.waitFor();await fits();
  if(id===774){
   for(let j=0;j<4;j++){await sel.selectOption(String(j));assert.match(await p.locator('a').getAttribute('href'),/^https:/)}
   await btn('إضافة الجهة لدليلي').click();await out.waitFor();assert.match(await out.innerText(),/الإمارات/);
  }
  if(id===775)assert.equal(await p.locator('a').count(),3);
  if(id===783||id===799||id===797){
   const c=p.locator('article').first(),b=c.locator('button').first();
   await b.click();await c.locator('button').last().click();assert.match(await c.innerText(),/0 من/);
   await b.evaluate(async(el,n)=>{for(let i=0;i<n+1;i++){el.click();await Promise.resolve()}},id===799?33:100);
   assert.ok(await b.isDisabled());
   if(id===783){await btn('تسجيل إتمام المائة').click();await out.waitFor();await sel.selectOption('1');assert.match(await p.innerText(),/0 من/);assert.ok(await btn('تسجيل إتمام المائة').isDisabled())}
   if(id===799)assert.match(await p.locator('article').last().innerText(),/0 من 34/);
  }
  if(id===786||id===809){
   const first=await p.locator('a').getAttribute('href'),links=new Set();
   for(let i=0;i<7;i++){links.add(await p.locator('a').getAttribute('href'));await btn('البطاقة التالية').click()}
   assert.equal(links.size,7);assert.equal(await p.locator('a').getAttribute('href'),first);
  }
  if(id===794){const b=btn('ابدئي جدول المناسك');await b.click();await out.waitFor();await b.click();assert.equal(await page.locator('[data-row]').count(),4)}
  if(id===858){
   for(const [j,[letter,,ref]] of letters.entries()){
    await sel.selectOption(String(j));assert.equal(await p.locator('mark').first().innerText(),letter);
    assert.equal(await p.locator('a').getAttribute('href'),'https://quran.com/'+ref.replace(':','/'));
   }
   await btn('أضيفي الحرف للتدريب').click();await out.waitFor();
  }
  assert.ok(await p.locator('a').evaluateAll(a=>a.length&&a.every(x=>x.protocol==='https:'&&x.rel.includes('noreferrer'))));await fits();
 }
});
