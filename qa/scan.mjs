import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {applyScanned,codes,ingredients,lessons} from '../src/shell/plus/photoText.mjs';
import {run} from '../src/tool-engine.mjs';
assert.deepEqual(codes('W40 DO NOT BLEACH DO NOT IRON'),['W40','BX','IX']);
assert.deepEqual(ingredients('دجاج خبز'),['دجاج','خبز']);
assert.match(lessons('الاثنين ١٠:٣٠ رياضيات علوم','08:00','45').schedule,/علوم \| 11:15/);
assert.throws(()=>lessons('الأحد الاثنين عربي','08:00','45'));
assert.match(run(8,applyScanned(8,{},['دجاج','خبز'])).join(' '),/ساندوتش دجاج/);
if(process.env.UNIT_ONLY)process.exit(0);
await inApp(async({page,width,go,btn,fits})=>{
  await page.clock.setFixedTime('2026-12-26T07:00:00');
  const outside=[],seen=[];
  page.on('request',r=>{if(r.url().startsWith('http')&&!r.url().startsWith(new URL(page.url()).origin+'/'))outside.push(r.url());if(r.url().includes('/ocr-v7'))seen.push(r.url())});
  page.on('console',e=>{if(['warning','error'].includes(e.type()))console.log(e.text().slice(0,170))});
  for(const id of [203,8,363]){
    await go(id);console.log(width,id);
    // Render a clean, printed test card in the browser. No OCR callbacks are mocked.
    const image=await page.evaluate(async id=>{
      const lines=id===203?['الأحد رياضيات علوم','الاثنين علوم']:id===8?['دجاج','خبز']:['MACHINE WASH 40','DO NOT BLEACH'];
      const latin=id===363;
      await document.fonts.load('400 56px Cairo','الأحد رياضيات علوم');
      const c=document.createElement('canvas');c.width=960;c.height=90*lines.length+80;
      const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#000';
      g.font=latin?'bold 56px sans-serif':'400 56px Cairo';g.textAlign=latin?'left':'right';g.direction=latin?'ltr':'rtl';
      lines.forEach((s,i)=>g.fillText(s,latin?48:900,98+i*90));
      return c.toDataURL('image/png').split(',')[1];
    },id);
    await page.locator('[data-media-file]').setInputFiles({name:'print.png',mimeType:'image/png',buffer:Buffer.from(image,'base64')});
    const p=page.locator('[data-photo-reader]');
    await p.locator('[data-read-photo]').click();
    await p.locator('[data-read-photo]').waitFor({state:'attached',timeout:70000});
    const text=await p.locator('[data-read-text]').inputValue();
    console.log(text,await p.locator('[role=status]').innerText());assert.ok(text.trim().length);
    if(id===8){
      // Short isolated Arabic words can be dropped. The engine must never
      // infer a missing ingredient without the user confirming it.
      assert.equal(await p.locator('input[value="دجاج"]').isChecked(),true);
      assert.equal(await p.locator('input[value="جبنة"]').isChecked(),false);
      const bread=p.locator('input[value="خبز"]');
      if(!await bread.isChecked()){
        if(text.split('\n').length>1)assert.match(await p.innerText(),/لم أتعرف|راجعي الأسماء المكتوبة/);
        await bread.check();
      }
    }
    if(id===203){
      const value=await p.locator('[data-schedule]').inputValue();
      assert.match(value,/الأحد \| رياضيات/);assert.match(value,/الاثنين \| علوم/);
    }
    await btn('إدراج بعد المراجعة').click();const output=page.locator('.seb-output');await output.waitFor();
    if(id===203){assert.match(await output.innerText(),/كتاب رياضيات/);await page.locator('[data-suggestions]').waitFor()}
    if(id===8)assert.match(await output.innerText(),/تكفي الآن: ساندوتش دجاج/);
    if(id===363){assert.match(await output.innerText(),/W40/);assert.match(await output.innerText(),/BX/)}
    await fits();
  }
  assert.ok(seen.length>=3);
  assert.deepEqual(outside,[]);
},process.env.W?[+process.env.W]:undefined);
