// Offline sales desk: exercise the actual HTML, with no social network or customer data.
import {chromium} from 'playwright-core';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import '../launch/test-sales.mjs';
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true});
try {
 for(const width of [320,390,1280]){
  const page=await browser.newPage({viewport:{width,height:844},locale:'ar-EG',acceptDownloads:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(8000);
  await page.goto(new URL('../launch/Sales.html',import.meta.url).href);
  const field=id=>page.locator('#'+id);
  const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'sales overflow '+width);
  await fits();
  await field('country').selectOption('KW');
  await field('channel').selectOption('IG');
  await field('task').selectOption('D');
  assert.match(await field('message').inputValue(),/KWD ٣ خانات/);
  assert.ok(await field('copy').isDisabled());
  for(const id of ['tested','reply','safe'])await field(id).check();
  assert.ok(await field('copy').isEnabled());
  await field('variant').selectOption('B');
  assert.equal(await field('desk').getAttribute('href'),'https://set-elbeit-help.nmahmousamirazhar.chatgpt.site/desk?route=KW-IG-D');
  assert.ok(await field('copy').isDisabled());
  assert.equal(await field('reply').isChecked(),false);
  for(const id of ['cohort','social']){
   const [file]=await Promise.all([page.waitForEvent('download'),field(id).click()]);
   assert.ok(file.suggestedFilename().startsWith('KW-IG-D-B-'));
   const path=await file.path();
   assert.ok((await readFile(path,'utf8')).includes('KW-IG-D-B'));
   if(id==='cohort'){
    await field('file').setInputFiles({name:'cohort.csv',mimeType:'text/csv',buffer:await readFile(path)});
    await field('cards').getByText(/KW-IG-D-B/).waitFor();
   }
  }
  await field('demo').click();
  assert.match(await field('cards').innerText(),/-50\.00 EGP/);
  await fits();
  await field('clear').click();
  assert.equal(await field('cards').innerText(),'');
  assert.deepEqual(errors,[]);
  console.log('Sales desk passed',width);
  await page.close();
 }
}finally{await browser.close()}
