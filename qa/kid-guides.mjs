import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {enter,defaults} from './from-empty.mjs';
import {prepare} from '../src/shell/plus/shelf.mjs';
import {available,guides,matchIngredients} from '../src/shell/plus/kidGuides.mjs';
for(const [k,g] of Object.entries(guides)){
  const id=Number(k);
  const rows=g.items.map(([r])=>r);
  assert.equal(new Set(rows.map(r=>r[0])).size,rows.length);
  for(const [r,how,source] of g.items){
    assert.ok(how.length>28);if(k==='303')assert.ok(source.startsWith('https://')&&r[2]==='لا');
    if(k==='305')assert.equal(r[2],'لا');
    if(k==='324')assert.equal(r[3],'لا');
  }
  prepare(id,{...defaults(id),[g.key]:''},g.key,rows);
}
for(let age=3;age<=17;age++){
  assert.ok(available(298,{age,players:2,minutes:15}).length);
  assert.ok(available(304,{age}).length);assert.ok(available(324,{kids:'طفل | '+age}).length);
}
assert.equal(available(298,{age:3,players:8,minutes:5}).length,0);
assert.equal(matchIngredients({have:'ميه، الزيت'},guides[303].items[1][0]).missing.length,0);
const inputs={
  298:[{age:'7',players:'2',minutes:'5',games:''},/شبكة الثلاثة/],
  303:[{have:'ميه، زيت نباتي',exps:''},/1 من 4 تجارب جاهزة/],
  304:[{age:'15',projects:''},/نسيج المربعات/],
  305:[{minutes:'10',floor:'نعم',games:''},/المنفذ 10 من 10/],
  319:[{weather:'حر',hours:'1',acts:''},/المغطى 60 من 60/],
  324:[{kids:'سلمى | 3\nيوسف | 15',care_age:'16',chores:''},/يوسف.*تنسيق توزيع/]
};
await inApp(async({page,go,fits,btn,width})=>{
  for(const [k,[patch,re]] of Object.entries(inputs)){
    console.log(width,k);
    const id=Number(k);await go(id);await enter(page,id,patch);
    const panel=page.locator('[data-guides]'),out=page.locator('.seb-output');
    await panel.waitFor();
    assert.equal(await panel.locator('article').count(),available(id,patch).length);
    if(id===303){
      assert.equal(await panel.locator('a').count(),4);await btn('إضافة طبقتان في كوب').click();
      await out.waitFor();assert.match(await out.innerText(),/1 من 1 تجارب جاهزة/);
    }
    if(id===319)assert.doesNotMatch(await panel.innerText(),/قصة مظلة/);
    if(id===304)assert.doesNotMatch(await panel.innerText(),/شمس بخطوط/);
    const add=panel.locator('[data-add-guide]');await add.click();await out.waitFor();
    const result=(await out.innerText()).replace(/[\u2066-\u2069]/g,'');
    assert.match(result,re);assert.ok(await add.isDisabled());
    assert.equal(await page.locator(id===324?'[data-row2]':'[data-row]').count(),available(id,patch).length);
    if(id===324)assert.doesNotMatch(result.split('\n').find(s=>s.startsWith('سلمى')),/تنسيق توزيع/);
    await fits();
  }
},process.env.W?[+process.env.W]:undefined);
