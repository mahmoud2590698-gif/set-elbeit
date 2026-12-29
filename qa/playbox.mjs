import assert from 'node:assert/strict';
import {box,filterBox} from '../src/shell/plus/playBox.mjs';
import {prepare} from '../src/shell/plus/shelf.mjs';
import {inApp} from './tool-browser.mjs';
assert.equal(box.length,100);
for(const field of ['name','how'])assert.equal(new Set(box.map(r=>r[field])).size,100);
for(const r of box){
  assert.ok(r.materials&&r.how.length>30&&r.low>=3&&r.high<=17&&r.low<r.high&&r.minutes>0);
  assert.ok(filterBox(r.low,r.minutes,r.name).includes(r));
  assert.ok(filterBox(r.high,r.minutes,r.name).includes(r));
  assert.ok(!filterBox(r.low-1,r.minutes,r.name).includes(r));
  assert.ok(!filterBox(r.high+1,r.minutes,r.name).includes(r));
  assert.ok(!filterBox(r.high,r.minutes-1).includes(r));
}
for(let age=3;age<=17;age++)assert.ok(filterBox(age,5).length>0);
prepare(301,{minutes:'1440'},'rows',box.map(r=>[r.name,r.minutes,'نعم']));
await inApp(async({page,go,btn,calc,fits})=>{
  await go(301);
  const panel=page.locator('[data-playbox]'),matches=panel.locator('[data-matches]'),age=panel.locator('select');
  const cards=panel.locator('[data-play-card]'),search=panel.locator('input'),out=page.locator('.seb-output');
  await panel.waitFor();assert.match(await matches.innerText(),/100 من 100/);assert.equal(await cards.count(),6);
  await btn('عرض أنشطة أخرى').click();assert.equal(await cards.count(),18);await fits();
  await age.selectOption('3');await page.locator('.seb-env input').first().fill('5');
  assert.equal(await cards.count(),Math.min(6,filterBox(3,5).length));
  await search.fill('جوارب');assert.equal(await cards.count(),1);await btn('جاهز، أضيفيه للخطة').click();
  await out.waitFor();assert.match(await out.innerText(),/توأم الجوارب.*المجموع 5/);
  await age.selectOption('17');await search.fill('أولوية');await btn('أضيفيه بخامات ناقصة').click();
  assert.match(await out.innerText(),/خاماتها غير جاهزة: أولوية/);assert.equal(await page.locator('[data-row]').count(),2);
  await search.fill('غيرموجود');assert.equal(await cards.count(),0);
  await page.locator('.seb-env input').first().fill('0');assert.match(await matches.innerText(),/مدة صحيحة/);
  await page.locator('.seb-env input').first().fill('10');await calc.click();
  await btn('حفظ على هذا الجهاز').click();await go(3);await go(301);
  await btn('استعادة المحفوظ').click();await calc.click();assert.match(await out.innerText(),/المجموع 5/);await fits();
});
