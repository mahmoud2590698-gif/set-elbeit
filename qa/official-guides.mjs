import {inApp} from './tool-browser.mjs';
import {guides,planFor} from '../src/shell/plus/official-guides.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
assert.equal(Object.keys(guides).length,6);
await inApp(async({page,go,btn,fits,width})=>{
 for(const [id,items] of Object.entries(guides)){
  await go(+id);const p=page.locator('[data-official="'+id+'"]');await p.waitFor();
  const select=p.locator('select'),box=p.locator('input').first();
  for(const [j,country] of ['مصر','السعودية'].entries()){
    await select.selectOption(country);assert.equal(await box.isChecked(),false);
    assert.equal(await p.locator('article').count(),2);
    const urls=await p.locator('a').evaluateAll(a=>a.map(x=>x.href));
    for(const url of urls)assert.ok(url.startsWith('https://')&&(new URL(url).hostname.endsWith(j?'.gov.sa':'.gov.eg')||(j===1&&new URL(url).hostname==='www.ejar.sa')),url);
    await box.check();await fits();
    const download=page.waitForEvent('download',{timeout:20000});await btn('تنزيل قائمة البلد بالمراجع').click();
    const d=await download;const text=(await fs.readFile(await d.path(),'utf8')).replace(/^\uFEFF/,'');
    assert.equal(text,planFor(id,country,[true,false]));assert.ok(text.includes('تمت المراجعة')&&text.includes('للمراجعة'));
    assert.ok(!text.includes(items[j?0:2][0]));await d.delete();
  }
  await select.selectOption('مصر');assert.equal(await box.isChecked(),true);console.log(width,id);
 }
});
