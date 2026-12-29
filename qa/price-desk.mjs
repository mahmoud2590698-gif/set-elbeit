import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {compareLabs,compareBasket,labs,changes} from '../src/shell/plus/price-data.mjs';
assert.equal(labs.flatMap(l=>Object.values(l.prices)).length,49);
for(let mask=1;mask<32;mask++){
 const codes=['cbc','ferritin','vitamin-d','tsh','hba1c'].filter((_,i)=>mask&(1<<i));
 const list=compareLabs(codes,Object.fromEntries(labs.map(l=>[l.name,'١٫٢٥'])));
 for(const l of labs){
  const expected=codes.reduce((s,k)=>s+l.prices[k],0);
  assert.equal(list.find(x=>x.name===l.name).total,Number.isNaN(expected)?null:expected*100+125);
 }
}
assert.equal(changes.length,7);
for(let i=1;i<=99;i++)assert.deepEqual(compareBasket({0:i},['1.25','0'],{'0-0':'0.01','0-1':'2'}),[125+i,200*i]);
await inApp(async({page,go,btn,fits})=>{
 const panel=page.locator('[data-prices]'),inputs=panel.locator('input'),status=panel.locator('[role=status]');
 await page.evaluate(()=>{location.hash='#/tool/927'});
 await page.getByText('هذه الأداة غير معروضة في الإطلاق الحالي').waitFor();
 await page.evaluate(()=>{location.hash='#/tool/92'});
 await page.getByText('هذه الأداة غير معروضة في الإطلاق الحالي').waitFor();
 await page.evaluate(()=>{location.hash='#/tool/120'});
 await page.getByText('هذه الأداة غير معروضة في الإطلاق الحالي').waitFor();
 return;
 await go(927);await inputs.first().check();const cards=panel.locator('article');
 assert.equal(await cards.count(),10);assert.match(await cards.first().innerText(),/84.00/);
 await cards.nth(1).locator('input').fill('٥');assert.match(await cards.first().innerText(),/129.00/);
 await inputs.nth(4).check();assert.match(await status.innerText(),/^0 /);assert.match(await cards.last().innerText(),/غير مكتمل/);await fits();
 await go(92);await panel.waitFor();await inputs.first().fill('٢');
 await inputs.nth(12).fill('0');await inputs.nth(13).fill('0');assert.match(await status.innerText(),/كارفور.*3\.00/);
 await inputs.nth(12).fill('٥');assert.match(await status.innerText(),/طلبات.*2\.00/);
 await inputs.nth(1).fill('');assert.match(await status.innerText(),/أكملي/);await fits();
 await go(120);await inputs.nth(1).fill('٤٠');const add=btn('أضيفي استهلاكي لحساب الأثر');
 await add.click();await page.locator('.seb-output').waitFor();assert.match(await page.locator('.seb-output').innerText(),/زيادة ١٢٠٫٠٠/);
 await add.click();assert.equal(await page.locator('[data-row]').count(),1);
 await inputs.nth(1).fill('20');await add.click();assert.match(await status.innerText(),/موجود/);await fits();
});
