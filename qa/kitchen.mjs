import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {enter} from './from-empty.mjs';
import {run} from '../src/tool-engine.mjs';
import {inSeason,alternatives,pantry,marinades,fixes,freezer,dishes,holidays,cuts,localPairs} from '../src/shell/plus/kitchenData.mjs';
for(let i=1;i<=12;i++){
  const [veg,fruit]=inSeason(i);assert.ok(veg.length&&fruit.length);
  run(10,{items:[veg[0]+' | خضار | 7',fruit[0]+' | فاكهة | 2','عدس | بروتين | 12'].join('\n'),days:'2'});
}
assert.ok(inSeason(1)[0].includes('فاصوليا خضراء'));assert.ok(!inSeason(7)[0].includes('فاصوليا خضراء'));
assert.throws(()=>inSeason(13));
for(const r of alternatives)run(22,{missing:r[0],qty:'50',table:r.join(' | ')});
for(const [name,hours,temp,ingredients] of marinades){
  assert.ok(ingredients.length>=4&&[63,74].includes(temp));
  run(30,{now:'09:00',items:[name,'18:00',hours,45].join(' | ')});
}
for(const r of fixes)run(31,{symptom:r[0],notes:r.join(' | ')});
for(const [name,months] of freezer)run(35,{asof:'2026-11-30',items:[name,months?'نعم':'لا','2026-09-01',months||'-'].join(' | ')});
for(const [name,,steps] of [...cuts,...dishes])assert.ok(steps.length>60,name);
for(const r of holidays)assert.ok(r[2].split('، ').length>=4);
for(const r of pantry)assert.ok(r[4].length>70&&r[5]);
for(const r of localPairs)assert.ok(r[2].length>15);
for(const kg of ['1','2','10.345','9','49.99']){
  const result=run(76,{asof:'2026-12-31',kg,bag:'1',months:'2',shares:'أ | 33.333333\nب | 33.333333\nج | 33.333334'});
  const grams=result.slice(1,4).reduce((n,s)=>n+Math.round(+s.match(/= ([\d.]+)كجم/)[1]*1000),0);
  assert.equal(grams,Math.round(+kg*1000));assert.match(result.at(-1),/2027-02-28/);
}
await inApp(async({go,page,btn,calc,fits,width})=>{
  const root=page.locator('[data-kitchen]'),submit=root.locator('[data-prepare]'),out=page.locator('.seb-output');
  const start=async(id,patch)=>{console.log(width,id);await go(id);await root.waitFor();assert.equal(await out.count(),0);if(patch)await enter(page,id,patch)};
  const pick=i=>root.locator('[data-recipe]').selectOption(String(i));
  const set=async f=>{for(const [key,value] of Object.entries(f)){
    const el=root.locator('[data-kit="'+key+'"]');
    if(await el.evaluate(e=>e.tagName)==='SELECT')await el.selectOption(value);else await el.fill(value);
  }};
  const text=async()=> (await out.innerText()).replace(/[\u2066-\u2069]/g,'');
  const confirm=async re=>{
    await submit.click();
    if(!await out.count())console.log(await root.locator('[role=status]').innerText());
    await out.waitFor();assert.match(await text(),re);await fits();
  };
  await start(10);await set({month:'1'});assert.doesNotMatch(await root.locator('[data-season]').innerText(),/مانجو/);
  await set({month:'7',veg:'طماطم',fruit:'مانجو',vegPrice:'١٠',fruitPrice:'30',proteinPrice:'20'});
  await confirm(/اليوم 7: عدس \+ طماطم \+ مانجو/);
  await start(22,{missing:'',qty:'100',table:''});await pick(5);await confirm(/سمن: 80/);
  await start(30,{now:'09:00',items:''});await pick(4);await set({weight:'٠٫٥',serve:'17:00',cook:'30'});
  assert.match(await root.locator('[data-scaled]').innerText(),/ليمون · 15/);await confirm(/تتبيل 16:15، طهي 16:30/);
  await start(31);await pick(3);await confirm(/المكرونة عجنت.*اقتراح/);assert.doesNotMatch(await text(),/جربتيه/);
  await start(35,{asof:'2026-02-28',items:''});await set({frozen:'2025-12-31'});await confirm(/2026-02-28/);
  await pick(8);await confirm(/سلطة مكرونة: لم تُختَر للتجميد/);
  await start(38);await pick(1);assert.match(await root.locator('[data-method]').innerText(),/الفول/);await confirm(/بصارة بالخضرة/);
  await start(51,{base:'1',target:'3',items:'ورق عنب | 4 | كجم'});await pick(1);page.once('dialog',d=>d.dismiss());await submit.click();
  assert.equal(await out.count(),0);assert.equal(await page.locator('[data-row] input').first().inputValue(),'ورق عنب');
  page.once('dialog',d=>d.accept());await confirm(/بامية: 1500 جم/);
  await start(75,{asof:'2026-02-01',events:''});await pick(2);await set({day:'2026-04-13'});await confirm(/شم النسيم/);assert.match(await text(),/تلوين/);
  await start(76,{kg:'30',bag:'1',months:'3',shares:''});await pick(7);
  assert.match(await root.locator('[data-method]').innerText(),/كفتة/);await confirm(/إجمالي الأكياس 30/);
  await start(93);await set({foreign:'80',home:'55',quantity:'3'});await submit.click();assert.match(await root.innerText(),/حددي أولًا/);
  await set({same:'نعم'});await confirm(/توفير 75/);await pick(1);await set({same:'لا'});await confirm(/لم تُحسب/);
  await btn('حفظ على هذا الجهاز').click();await go(3);await go(93);await btn('استعادة المحفوظ').click();await calc.click();
  assert.match(await text(),/توفير 75/);await fits();
},process.env.W?[+process.env.W]:undefined);
