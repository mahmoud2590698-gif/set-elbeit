import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {appServer} from '../deploy/server.mjs';
import {localPlan} from './plan-fixture.mjs';
const server=appServer();
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'});
const end=Date.parse('2027-01-17T22:00:00Z');
try{
 for(const width of [320,390,1280]){
  const page=await browser.newPage({viewport:{width,height:844},hasTouch:true,locale:'ar-EG',timezoneId:width===320?'America/New_York':'Asia/Riyadh'});
  page.setDefaultTimeout(12000);
  await page.clock.install({time:new Date(end-3600000)});
  await page.clock.pauseAt(new Date(end-65000));
  await page.goto(origin);
  const seconds=async()=>Number(await page.getByRole('timer').getAttribute('data-seconds'));
  assert.equal(await seconds(),65);
  await page.clock.fastForward(4000);
  assert.equal(await seconds(),61);
  await page.reload();
  assert.equal(await seconds(),61);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  if(process.env.SHOTS)await page.screenshot({path:'/tmp/timer'+width+'.png'});
  await page.locator('a.offer-box').click();
  const full=page.locator('.seb-plan-card.is-featured').getByTestId('preview-full');
  await full.click();
  await page.getByText('معاينة مؤقتة مفتوحة',{exact:true}).waitFor();
  await page.clock.fastForward(60000);
  assert.equal(await seconds(),1);
  await page.clock.fastForward(1000);
  await page.locator('.offer-end').waitFor();
  assert.equal(await full.count(),0);
  await page.reload();
  await page.locator('.offer-end').waitFor();
  assert.equal(await full.count(),0);
  await page.evaluate(()=>localStorage.setItem('seb.package.grant.v1',JSON.stringify({all:true,tools:[],sections:[]})));
  await page.goto(origin+'#/tool/14');
  await page.locator('.seb-toolhead').waitFor();
  assert.equal(await page.locator('[data-tool="14"]').count(),0);
  await page.goto(origin+'#/tool/1');
  await page.locator('.daily-start').waitFor();
  await localPlan(page);
  await page.goto(origin+'#/tool/14');
  await page.locator('[data-tool="14"]').waitFor();
  console.log('Deadline passed',width);
  await page.close();
 }
}finally{await browser.close();server.closeAllConnections();server.close()}
