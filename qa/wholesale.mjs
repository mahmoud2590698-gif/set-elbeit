import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {snap} from './capture-panel.mjs';
import {wholesale,recordMarket,deal} from '../src/shell/plus/wholesale.mjs';
import {run} from '../src/tool-engine.mjs';
const data=['١٠','١٢٠','٢٠','٤','١٥','٢'];
for(const m of wholesale){assert.ok(new URL(m.url).protocol==='https:');assert.match(run(112,recordMarket({},m,'جوافة',data)).join(' '),/١٦٫٨٨/)}
assert.equal(deal(data).delta,25);assert.equal(deal(data).limit,40);
assert.equal(deal([...data.slice(0,4),'40','2']).delta,0);
assert.equal(deal([...data.slice(0,4),'50','2']).delta,-10);
assert.throws(()=>recordMarket({},wholesale[1],'ليمون',[...data.slice(0,5),'10']));
assert.throws(()=>recordMarket({},wholesale[1],'ليمون | مايو',data));
await inApp(async({go,page,width,btn,fits})=>{
  const requests=[];page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))requests.push(r.url())});
  console.log(width,112);await go(112);const p=page.locator('[data-guides="112"]'),out=page.locator('.seb-output'),fields=p.locator('input');
  await p.waitFor();assert.equal(await out.count(),0);const select=p.locator('select');
  for(const [i,m] of wholesale.entries()){
    await select.selectOption(String(i));
    assert.match(await p.innerText(),new RegExp(m.name));const maps=new URL(await p.locator('a').last().getAttribute('href'));
    assert.ok(maps.searchParams.get('query').includes(m.address));await fits();
  }
  await select.selectOption('0');await fields.first().fill('جوافة');
  async function fill(){for(const [i,v] of data.entries())await fields.nth(i+1).fill(v)}
  await fill();const submit=btn('قارني بعد النقل والهالك');
  await fields.last().fill('10');assert.ok(await submit.isDisabled());await fields.last().fill('2');
  await fields.nth(5).fill('50');assert.match(await p.innerText(),/زيادة للعبوة ١٠/);await fields.nth(5).fill('15');
  assert.match(await p.innerText(),/وفر للعبوة ٢٥/);await snap(p,'loss');await submit.click();await out.waitFor();await fits();
  assert.match(await out.innerText(),/سوق العبور/);await submit.click();assert.equal(await page.locator('[data-row]').count(),1);
  await fields.nth(5).fill('20');await submit.click();assert.match(await p.innerText(),/السطر الموجود/);
  await select.selectOption('1');assert.ok(await submit.isDisabled());await fill();await submit.click();
  assert.match(await out.innerText(),/بالسادس/);assert.doesNotMatch(await out.innerText(),/إجمالي الوفر الشهري/);await fits();
  assert.deepEqual(requests,[]);
},process.env.W?[+process.env.W]:undefined);
