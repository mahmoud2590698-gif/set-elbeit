import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {enter} from './from-empty.mjs';
await inApp(async({page,go,btn,calc,fits,width})=>{
  const out=page.locator('.seb-output');
  await go(36);
  const panel=page.locator('[data-desserts]'),photos=panel.locator('img'),use=btn('استخدام هذه المقادير في الحاسبة');
  await panel.waitFor();assert.equal(await out.count(),0);
  await enter(page,36,{pieces:'24',base:'',ingredients:''});
  assert.match(await panel.locator('[data-measures]').innerText(),/النوى: 360 جم/);
  await use.click();await out.waitFor();
  assert.notEqual(await btn('مسح المدخلات من الشاشة').evaluate(b=>getComputedStyle(b.parentElement).position),'sticky');
  assert.equal(await page.locator('[data-row]').count(),3);
  assert.match(await out.innerText(),/المجموع 480 جم/);
  for(const name of ['كرات التمر بالسمسم','كرات جوز الهند بالفانيليا']){
    await btn(name).click();assert.equal(await photos.count(),3);
    await photos.evaluateAll(els=>Promise.all(els.map(img=>img.decode())));
    assert.ok(await photos.evaluateAll(els=>els.every(img=>img.naturalWidth>=1024&&img.offsetWidth>=img.parentNode.offsetWidth*1.98)));
    await fits();
    if(process.env.SHOTS&&width===390)await panel.screenshot({path:process.env.SHOTS+'-'+name.slice(5,7)+(name.includes('التمر')?'a':'b')+'.png'});
  }
  page.once('dialog',d=>d.dismiss());await use.click();
  assert.match(await out.innerText(),/المجموع 480 جم/);
  page.once('dialog',d=>d.accept());await use.click();
  assert.match(await out.innerText(),/محلى: 170 جم/);
  assert.equal(await page.locator('[data-row]').count(),4);
  await btn('حفظ على هذا الجهاز').click();await go(707);await go(36);
  await btn('استعادة المحفوظ').click();await calc.click();
  assert.match(await panel.locator('h3').innerText(),/جوز الهند/);
  assert.match(await out.innerText(),/للتغطية: 48 جم/);
  await go(707);const p=page.locator('[data-stitches]');
  for(const [name,loops] of [['سلسلة',[1,1,1]],['حشو',[1,2,2,1]],['نص عمود',[2,3,3,1]],['عمود بلفة',[2,3,3,2,1]],['عمود بلفتين',[3,4,4,3,2,1]]]){
    await p.getByRole('button',{name,exact:true}).click();await out.waitFor();assert.ok((await out.innerText()).includes('«'+name+'»'));
    assert.deepEqual(await p.locator('svg').evaluateAll(svgs=>svgs.map(s=>s.querySelectorAll('path[stroke-width="6"]').length)),loops);await fits();
    if(process.env.SHOTS&&width===1280&&name==='عمود بلفتين')await p.screenshot({path:process.env.SHOTS+'-hook.png'});
  }
});
