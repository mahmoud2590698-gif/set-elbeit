import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {enter,lists} from './from-empty.mjs';
import {run} from '../src/tool-engine.mjs';

await inApp(async({page,go,fits})=>{
  async function add(table,text){
    const box=page.locator('[data-names="'+table+'"]');
    if(!await box.evaluate(el=>el.open))await box.locator('summary').click();
    await box.locator('textarea').fill(text);
    await box.locator('button').click();
    return box;
  }
  await go(101);
  await add(1,'أرز مصري، فول\nعدس');
  const rows=page.locator('[data-row]');
  assert.equal(await rows.count(),3);
  const duplicate=await add(1,'زيت، فول');
  await duplicate.locator('[role=alert]').waitFor();
  assert.equal(await rows.count(),3);
  await page.locator('[data-add2]').click();
  const second=page.locator('[data-row2]').first();
  await second.getByRole('button',{name:'أرز مصري · A1'}).click();
  assert.equal(await second.locator('input').nth(1).inputValue(),'A1');
  await rows.first().locator('[data-del]').click();
  await add(1,'زيت');
  assert.equal(await rows.last().locator('input').first().inputValue(),'A4');
  await fits();
  for(const id of [640,631,666,965]){
    await go(id);
    const cf=lists[id];
    const first=cf.ex.rows3[0];
    const values=await enter(page,id,{[cf.f3]:first});
    await page.locator('[data-pairs]').click();
    const ratings=page.locator('[data-row3]');
    assert.equal(await ratings.count(),cf.ex.rows.length*cf.ex.rows2.length);
    const actual=await ratings.evaluateAll(els=>els.map(el=>Array.from(el.querySelectorAll('input,select'),el=>el.value)));
    assert.equal(actual[0].join(' | '),first);
    assert.ok(actual.slice(1).every(r=>r[2]==='مجهول'));
    const expected=run(id,{...values,[cf.f3]:actual.map(r=>r.join(' | ')).join('\n')});
    const result=page.locator('.seb-env [data-out]').first();
    assert.ok((await result.textContent()).includes(expected[0]));
    assert.equal(await page.locator('[data-pairs]').count(),0);
    assert.equal(await ratings.first().locator('.reference-note').count(),2);
    await fits();
  }
  await go(621);
  await add(1,'غسالة، بوتاجاز');
  assert.equal(await rows.first().locator('select').inputValue(),'');
  assert.equal(await rows.last().locator('input').nth(1).inputValue(),'بوتاجاز');
  await fits();
});

// Include every table with bulk entry, in a fresh session.
await inApp(async({page,go,fits})=>{
  const tools=[91,97,101,108,160,237,343,387,389,391,392,393,394,395,398,401,406,410,417,420,605,608,615,620,622,626,725,999,329,332,342,366,623,828,311,621,631,640,666,965];
  let checked=0;
  for(const id of tools){
    await go(id);
    const panels=page.locator('[data-names]');
    await panels.first().waitFor();
    for(const box of await panels.all()){
      const table=await box.getAttribute('data-names');
      await box.locator('summary').click();
      await box.locator('textarea').fill('أول\nثاني');
      await box.locator('button').click();
      const rows=page.locator(table==='1'?'[data-row]':'[data-row2]');
      assert.equal(await rows.count(),2,'rows for '+id);
      const cells=await rows.evaluateAll(a=>a.map(r=>Array.from(r.querySelectorAll('input,select'),el=>el.value)));
      assert.notEqual(cells[0][0],cells[1][0]);
      assert.deepEqual(cells.map(r=>r.slice(1).filter(Boolean)),[['أول'],['ثاني']]);
      await fits();
      checked++;
    }
  }
  assert.equal(checked,51);
},[390]);
