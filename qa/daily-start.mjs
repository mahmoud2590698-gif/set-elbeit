import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';

await inApp(async ({page,go,fits,btn})=>{
  await page.evaluate(()=>location.hash='#/');
  const links=page.locator('.daily-links a');
  await links.first().waitFor();
  assert.deepEqual(await links.evaluateAll(links=>links.map(a=>a.hash)),[1,82,341,122,123,321].map(id=>'#/tool/'+id));
  await fits();
  await links.first().click();
  const quick=page.locator('.daily-start');
  for(const [id,pattern] of [[1,/السبت: كشري/],[82,/طماطم/],[341,/من 45د/],[123,/المتبقي بعد المخطط 300/],[321,/سارة/]]){
    if(id!==1) await go(id);
    await quick.locator('summary').click();
    const inputs=quick.locator('input');
    if(id===1) await btn('غيّري ترتيب الأكلات').click();
    if(id===82){
      await btn('طماطم').click();
      await btn('لبن').click();
      await btn('لبن').click();
    }
    if(id===341) await btn('45 دقيقة').click();
    if(id===123){
      await inputs.first().fill('١٠٠٠');
      await inputs.last().fill('٧٠٠');
    }
    if(id===321) await inputs.first().fill('منى، سارة');
    const preview=quick.locator('[aria-live] p');
    await preview.first().waitFor();
    const lines=await preview.allTextContents();
    assert.match(lines.join(' '),pattern);
    if(id===82) assert.doesNotMatch(lines.join(' '),/لبن/);
    await fits();
    await quick.locator('button.primary').click();
    await page.locator('.seb-output').waitFor();
    const result=await page.locator('.seb-output').textContent();
    for(const line of lines) assert.ok(result.includes(line),line);
    assert.equal(await quick.count(),0);
    await fits();
  }
  await go(122);
  await page.clock.setFixedTime(new Date('2028-02-28T12:00:00'));
  const form=page.locator('[data-tool="122"].seb-allow');
  await form.locator('input').first().fill('١٠٠');
  await btn('احسبي الأيام لآخر الشهر شامل النهارده').click();
  assert.equal(await form.locator('input').last().inputValue(),'2');
  assert.match(await form.locator('[data-daily]').innerText(),/٥٠/);
  await fits();
  await go(1);
  assert.equal(await page.getByLabel('أكلة السبت',{exact:true}).inputValue(),'كشري');
  assert.equal(await quick.count(),0);
});
