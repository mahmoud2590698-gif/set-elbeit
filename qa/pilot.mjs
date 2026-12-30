import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {appServer} from '../deploy/server.mjs';
const server=appServer();
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base=process.env.PILOT_URL||'http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true});
try{
 for(const width of [320,390,1280]){
  const page=await browser.newPage({locale:'ar-EG',hasTouch:true,isMobile:width<1000,viewport:{width,height:844}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),page.url());
  const click=async name=>page.getByRole('button',{name,exact:true}).tap();
  await page.goto(base);
  await page.locator('.season-link').waitFor();
  await page.evaluate(()=>document.fonts.ready);
  await fits();
  console.log(width,await page.locator('script[type=module]').getAttribute('src'));
  if(process.env.PILOT_SHOTS)await page.screenshot({path:'/tmp/home'+width+'.png'});
  await page.locator('.season-link').tap();
  await click('فراخ وبطاطس');
  await click('فول وسلطة');
  const list=page.getByLabel('قايمة رمضان');
  assert.equal((await list.inputValue()).match(/طماطم/g)?.length,1);
  await click('طماطم');
  await page.getByPlaceholder('تمر، لبن، زيت').fill('تمر، لبن، تمر');
  assert.doesNotMatch(await list.inputValue(),/طماطم/);
  assert.equal((await list.inputValue()).match(/تمر/g)?.length,1);
  await fits();
  await click('ابدئي من جديد');
  assert.equal(await list.count(),0);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('Passed',width);
 }
}finally{await browser.close();server.closeAllConnections();server.close()}
