import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {enter} from './from-empty.mjs';

await inApp(async ({page,width,go,btn,fits})=>{
  await page.clock.setFixedTime(new Date('2026-12-30T12:00:00'));
  const add=async (suffix='')=>{
    await page.locator('[data-add'+suffix+']').click();
    return page.locator('[data-row'+suffix+']').last();
  };
  const input=(row,n)=>row.locator('input').nth(n);
  const fill=async (row,...values)=>{
    for(const [i,v] of values.entries()) if(v) await input(row,i).fill(v);
  };
  const check=async pattern=>{
    const result=page.locator('.seb-env [data-out]').first();
    await result.waitFor();
    assert.match(await result.innerText(),pattern);
    await fits();
  };
  await go(201);
  let row=await add();
  await fill(row,'موعد سابق');
  row=await add();
  await input(row,0).evaluate(el=>{
    const clipboardData=new DataTransfer();
    clipboardData.setData('text/plain','الاجتماع يوم 2027-01-02\r\n\r\nالرجاء إحضار الكراسة');
    el.dispatchEvent(new ClipboardEvent('paste',{clipboardData,bubbles:true,cancelable:true}));
  });
  assert.deepEqual(await page.locator('[data-row] input').evaluateAll(a=>a.map(el=>el.value)),
    ['موعد سابق','الاجتماع يوم 2027-01-02','الرجاء إحضار الكراسة']);
  await check(/2027-01-02/);
  await go(41);
  await btn('أسبوع').click();
  row=await add();
  await fill(row,'لبن');
  for(const text of ['تلاجة','الصلاحية مش مسجلة','قطعة واحدة']) await btn(text).click();
  assert.equal(await btn('فريزر').count(),0);
  await check(/غير مسجلة.*لبن/);
  await go(9);
  await fill(await add(),'كشري','بقالة','عدس','1','كوب');
  row=await add();
  await fits();
  for(const text of ['وجبة كشري','بقالة','كوب']) await row.getByRole('button',{name:text,exact:true}).click();
  await fill(row,null,null,'عدس','2');
  await check(/عدس.*٣/);
  await go(421);
  await fill(await add(),'W1','متر مكعب');
  await fill(await add('2'),'W1','2026-12-01','150');
  row=await add('2');
  await btn('عداد W1').click();
  await btn('قراءة النهارده').click();
  assert.equal(await input(row,1).inputValue(),'2026-12-30');
  await input(row,2).fill('175');
  await check(/25|٢٥/);
  for(const [id,name,date] of [[143,'النهارده','2026-12-30'],[581,'النهارده','2026-12-30'],[222,'الشهر الحالي','2026-12'],[847,'بند 1','بند 1']]){
    await go(id);
    row=await add();
    await btn(name).click();
    assert.equal(await input(row,id===581?1:0).inputValue(),date);
    await fits();
  }
  for(const id of [363,61,602]){
    await go(id);
    await enter(page,id);
    const controls=page.locator('.seb-rec-row :is(input,select)');
    assert.ok(await controls.count());
    assert.ok(await controls.evaluateAll(a=>a.every(el=>el.labels[0]?.firstElementChild.innerText.trim())));
    assert.ok(await page.locator('.seb-rec-row').evaluateAll(a=>a.every(el=>el.scrollWidth<=el.clientWidth+1)),id+' overflow at '+width);
    await fits();
  }
});
