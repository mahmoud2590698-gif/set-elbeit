import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {scalars} from './from-empty.mjs';
import {run} from '../src/tool-engine.mjs';

const sizes={'مل':1,'كوب':240,'جرام':2,'ملعقة كبيرة':15,'ملعقة صغيرة':5};
for(const from of Object.keys(sizes))for(const to of Object.keys(sizes)){
  const values={amount:'٣',from,to,cup:'240',tablespoon:'15',teaspoon:'5',density:'0.5'};
  const expected=new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(3*sizes[from]/sizes[to]);
  assert.ok(run(24,values)[0].startsWith(expected+' '+to+' '));
}
assert.throws(()=>run(24,{amount:'1',from:'جرام',to:'مل'}));
assert.throws(()=>run(24,{amount:'1',from:'مل',to:'مل',original:'2'}));
await inApp(async({page,btn,go,fits})=>{
  await go(24);
  const fields=page.locator('[data-steps] input');
  const result=page.locator('.seb-env [data-out]').first();
  assert.equal(await fields.count(),3);
  await fields.first().fill('٢');
  const choose=(n,unit)=>page.locator('[data-steps] [role=group]').nth(n).getByRole('button',{name:unit,exact:true}).click();
  await choose(0,'كوب');
  await choose(1,'مل');
  assert.equal(await fields.count(),4);
  await fields.last().fill('٢٥٠');
  assert.match(await result.innerText(),/٥٠٠٫٠٠ مل/);
  await choose(1,'جرام');
  assert.equal(await result.count(),0);
  await fields.last().fill('٠٫٦');
  assert.match(await result.innerText(),/٣٠٠٫٠٠ جرام/);
  await btn('تعديل عدد الحصص').click();
  await fields.nth(5).fill('2');
  await fields.nth(6).fill('4');
  assert.match(await result.innerText(),/٦٠٠٫٠٠ جرام/);
  await fits();
  await choose(0,'جرام');
  assert.equal(await fields.count(),5);
  assert.match(await result.innerText(),/٤٫٠٠ جرام/);
  for(const [key,cf] of Object.entries(scalars)){
    if(cf.fields.length<5 || key==='24')continue;
    const id=Number(key);
    await go(id);
    await btn('خلّينا نمشي خطوة خطوة').click();
    for(let i=0;i<cf.fields.length;i++){
      if(i && i%3===0)await btn('الخطوة التالية').click();
      const k=cf.fields[i][0];
      assert.ok(await fields.count()<=3);
      await fields.nth(i%3).fill(cf.ex[k]??'');
      assert.equal(await fields.nth(i%3).inputValue(),cf.ex[k]??"",k);
    }
    await result.waitFor();
    const output=await result.innerText();
    assert.ok(output.includes(run(id,cf.ex)[0].trim()),id+' incorrect result');
    await fits();
    await btn('الخطوة السابقة').click();
    await btn('اعرضي كل الخانات').click();
    assert.equal(await fields.count(),cf.fields.length);
    assert.equal(await result.innerText(),output);
  }
});
