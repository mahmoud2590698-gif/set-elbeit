import {inApp} from './tool-browser.mjs';
import {localDay} from '../src/shell/plus/shelf.mjs';
import {weekLinks,weekNotes,visitDate} from '../src/shell/plus/early-years.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
assert.equal(weekNotes.length,38);
assert.equal(visitDate('2024-02-29',12),'2025-02-28');
assert.equal(visitDate('2026-12-31',2),'2027-02-28');
assert.equal(visitDate('2025-02-29',2),'');
await inApp(async({page,go,btn,fits,width})=>{
 for(const id of [163,181,481]){
  console.log(width,id);
  if(id===181||id===481){
   await page.evaluate(n=>{location.hash='#/tool/'+n},id);
   await page.getByText('هذه الأداة غير معروضة في الإطلاق الحالي').waitFor();
   continue;
  }
  await go(id);
  const p=page.locator('[data-early="'+id+'"]');await p.waitFor();
  if(id===481){
   for(let w=4;w<=41;w++){
    await p.locator('select').selectOption(String(w));
    assert.ok(weekLinks[w-4].endsWith('/week-'+w+'/'));
    assert.equal(await p.locator('a').getAttribute('href'),weekLinks[w-4]);
    assert.ok((await p.innerText()).includes(weekNotes[w-4]));
   }
  }else{
   assert.equal(await p.locator('article').count(),id===163?8:7);
   const birth=id===163?p.locator('input'):page.getByLabel(/تاريخ ميلاد الطفل YYYY-MM-DD/).first();
   await birth.fill('2099-01-01');await p.getByRole('alert').waitFor();
   await birth.fill(localDay());const b=btn('تذكير ٩ صباحًا').first();
   await b.click();await b.click();assert.equal(await btn('إلغاء التذكير').count(),1);
   const down=page.waitForEvent('download');await btn('ملف تقويم').first().click();
   const d=await down,s=await readFile(await d.path(),'utf8');await d.delete();
   assert.match(s,/BEGIN:VALARM/);assert.ok(s.includes(visitDate(localDay(),2).replaceAll('-','')+'T090000'));
   await btn('إلغاء التذكير').click();assert.equal(await btn('إلغاء التذكير').count(),0);
   assert.equal(await page.locator('[data-row]').count(),0);
  }
  await fits();
 }
});
