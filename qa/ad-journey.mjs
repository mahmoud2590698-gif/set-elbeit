import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {appServer} from '../deploy/server.mjs';
import {offer} from '../src/shell/campaign.mjs';

const server=appServer();
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true});
try{
 for(const [code,width] of [['SA-IG-S-A',320],['EG-FB-M-B',390],['KW-TT-D-A',1280],['EG-IG-R-B',360]]){
  const page=await browser.newPage({viewport:{width,height:844}});
  page.setDefaultTimeout(12000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const ad=offer(code),url=base+'#/try/'+code;
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('seb.invite.v1')));
  await page.goto(url+'?preview=1');
  await page.locator('.ad-start').waitFor();
  assert.equal(await page.locator('.ad-page input').count(),0);
  await page.locator('.ad-start').click();
  await page.locator('.pilot-bar').waitFor();
  assert.equal(await state(),null);
  await page.goto(url);
  await page.locator('.ad-page img').evaluate(img=>img.decode());
  assert.equal(await page.locator('.ad-page h1').innerText(),ad.head);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const consent=page.locator('.ad-page input');
  assert.equal(await consent.isChecked(),false);
  await consent.check();
  assert.equal(await state(),null);
  await page.locator('.ad-start').click();
  await page.locator('.invite-summary').waitFor();
  assert.ok(page.url().endsWith(ad.route));
  assert.equal((await state()).id,code);
  if(code.includes('-R-'))await page.getByRole('button',{name:'فراخ وبطاطس',exact:true}).click();
  else if(code.includes('-D-'))await page.locator('[data-tool="122"] [data-ex]').first().click();
  else{
   await page.getByTestId('load-example').click();
   await page.getByRole('button',{name:'احسبي أو جهزي النص',exact:true}).click();
  }
  await page.locator('[data-invite-done]').click();
  assert.equal((await state()).step,4);
  await page.reload();
  await page.locator('.invite-summary summary').click();
  assert.equal((await state()).back,false);
  await page.getByRole('button',{name:/وقّفي قياس الدعوة/}).click();
  assert.equal(await state(),null);
  assert.deepEqual(errors,[]);
  console.log(code,width,'passed');
  await page.close();
 }
}finally{await browser.close();server.close()}

