import {inApp} from './tool-browser.mjs';
import {enter} from './from-empty.mjs';
import assert from 'node:assert/strict';
await inApp(async ({page,go,calc,btn,fits})=>{
  await page.clock.install({time:new Date(2026,10,24,11,15)});
  await page.evaluate(()=>{
    window.calls=[];
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
      getVoices:()=>[{localService:true,lang:'ar-EG'}],
      speak:s=>window.calls.push(s.text),cancel:()=>{}
    }});
    Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class { constructor(text){this.text=text} }});
  });
  for(const [id,count] of [[166,2],[444,3],[509,1]]) {
    await go(id); await enter(page,id);await calc.click();
    await page.locator('[data-chart]').first().waitFor();
    assert.equal(await page.locator('[data-chart]').count(),count);
    assert.ok(await page.locator('[data-chart] circle').count()>=count);
    assert.equal(await page.locator('[data-chart] polyline[points*="NaN"]').count(),0);
    await fits();
  }
  await go(842);await enter(page,842);await calc.click();
  await btn('نطق الوجه').click();await btn('نطق الخلف').click();
  assert.deepEqual(await page.evaluate(()=>window.calls),['ت','تاء']);
  await go(218);await enter(page,218);await calc.click();
  const time=()=>page.locator('[data-timer] strong').textContent();
  assert.equal(await time(),'25:00');
  await btn('بدء المؤقت').click();await page.clock.fastForward(61000);
  await btn('إيقاف مؤقت').click();
  const pause=await time();
  assert.match(pause,/^23:5[78-9]$/);
  await page.clock.fastForward(60000);assert.equal(await time(),pause);
  await btn('استئناف المؤقت').click();await page.clock.fastForward(1440000);
  assert.match(await page.locator('[data-timer]').innerText(),/راحة/);
  await btn('إعادة المؤقت').click();assert.equal(await time(),'25:00');
  await fits();
  await go(563);await btn('بدء المؤقت').click();
  await page.clock.fastForward(31000);
  assert.equal(await page.evaluate(()=>window.calls.length),4);
  await page.clock.fastForward(150000);
  await page.getByText('اكتملت الجلسة',{exact:true}).waitFor();
  await go(580);await page.getByLabel('دقائق الاستراحة المتاحة').fill('3');
  await btn('بدء المؤقت').click();await page.clock.fastForward(181000);
  await page.getByText('اكتملت الجلسة',{exact:true}).waitFor();
  await fits();
});
