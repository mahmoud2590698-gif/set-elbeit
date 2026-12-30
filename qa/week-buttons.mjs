import {inApp} from './tool-browser.mjs';
import {enter,defaults,lists} from './from-empty.mjs';
import assert from 'node:assert/strict';

await inApp(async({page,go,fits})=>{
  for(const id of [14,203,204,341,358,378,457,583]){
    await go(id);
    const suffix=[341,583].includes(id)?'2':'';
    const key=lists[id]['f'+suffix]||'rows';
    const first=defaults(id)[key].split('\n')[0];
    const day=id===457?2:0;
    const rows=page.locator('[data-row'+suffix+']');
    await enter(page,id,{[key]:first});
    const original=rows.first();
    const read=row=>row.locator('input,select').evaluateAll(els=>els.map(el=>el.value));
    const before=await read(original);
    const field=original.locator('[data-col="'+day+'"] input');
    await field.fill('');
    await original.locator('[data-week]').getByText(before[day],{exact:true}).click();
    const repeat=original.locator('.week-repeat');
    await repeat.locator('summary').click();
    const choose=d=>repeat.getByText(d,{exact:true});
    assert.equal(await choose(before[day]).count(),0);
    await choose('الخميس').click();
    await choose('الجمعة').click();
    await fits();
    await repeat.locator('.primary').click();
    assert.equal(await rows.count(),3);
    assert.deepEqual(await read(original),before);
    for(const [i,d] of ['الخميس','الجمعة'].entries()){
      assert.deepEqual(await read(rows.nth(i+1)),before.map((v,j)=>j===day?d:v));
      assert.equal(await choose(d).count(),0);
    }
    if(id===358)assert.match(await page.locator('.seb-env [data-out]').first().innerText(),/الخميس/);
    if(id===204){
      await page.locator('[data-scalar=day]').fill('');
      await page.locator('[data-week]').getByText('الجمعة',{exact:true}).click();
      assert.match(await page.locator('.seb-env [data-out]').first().innerText(),/كتاب عربي/);
    }
    await rows.nth(1).locator('[data-del]').click();
    assert.equal(await rows.count(),2);
    assert.equal(await choose('الخميس').count(),1);
    if(id===358)assert.doesNotMatch(await page.locator('.seb-env [data-out]').first().innerText(),/الخميس/);
    await fits();
  }
});
