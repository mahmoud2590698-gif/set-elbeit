import {inApp} from './tool-browser.mjs';
import assert from 'node:assert/strict';

await inApp(async({page,width,go,fits})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.evaluate(()=>location.hash='#/');
  await page.locator('.seb-hero').waitFor();
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(350);
  async function aligned(){
    await page.waitForTimeout(420);
    const errors=await page.evaluate(()=>{
      const bad=[];
      for(const bar of document.querySelectorAll('.seb-track')){
        if(!bar.offsetWidth)continue;
        const tab=bar.querySelector(':scope > :is(.active,.on,[aria-pressed=true],[aria-selected=true])');
        if(!tab?.offsetWidth)continue;
        const mark=bar.querySelector('.seb-sliding-mark');
        const r=tab.getBoundingClientRect(), m=mark.getBoundingClientRect();
        if(['x','y','width','height'].some(k=>Math.abs(r[k]-m[k])>1.8))bad.push([bar.getAttribute('aria-label'),r.toJSON(),m.toJSON()]);
      }
      return bad;
    });
    assert.deepEqual(errors,[]);
    await fits();
  }
  await aligned();
  const nav=page.locator('nav.seb-track:visible');
  const link=path=>nav.locator('a[href="#/'+path+'"]');
  const group=label=>page.locator('.seb-track[aria-label="'+label+'"]');
  // Capture the real animation even if the route remounts the entire shell.
  await page.evaluate(()=>{
    const animate=Element.prototype.animate;
    window.moves=[];
    Element.prototype.animate=function(frames,options){
      if(this.matches('nav .seb-sliding-mark'))window.moves.push(frames);
      return animate.call(this,frames,options);
    };
  });
  await link('tools').click();
  await group('تصفية').waitFor();
  await aligned();
  assert.ok(await page.evaluate(()=>window.moves.some(([a,b])=>a.transform!==b.transform)));
  await group('تصفية').locator('button').nth(1).click();
  await aligned();
  await group('لمن الأداة').locator('button').last().click();
  await aligned();
  await group('الأقسام').locator('button').nth(24).click();
  await aligned();
  await link('planner').click();
  await page.getByRole('button',{name:/ابدئي بخطة/}).click();
  await page.locator('.seb-planner-tabs').waitFor();
  await page.locator('.seb-planner-tabs button').last().click();
  await aligned();
  await page.goBack();
  await group('الأقسام').waitFor();
  await aligned();
  await go(123);
  await page.locator('[data-theme-btn]').last().click();
  await aligned();
  await page.emulateMedia({reducedMotion:'reduce'});
  const before=await page.evaluate(()=>window.moves.length);
  await link('pricing').click();
  await group('العملة').locator('button').last().click();
  await aligned();
  assert.equal(await page.evaluate(()=>window.moves.length),before);
  await page.setViewportSize({width:width>=1000?390:1280,height:844});
  await aligned();
});
