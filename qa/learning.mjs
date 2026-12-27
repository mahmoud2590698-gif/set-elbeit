import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {enter} from './from-empty.mjs';
import {lessons,languageGames,readings,dayIndex,terms,exercises} from '../src/shell/plus/learningData.mjs';
for(const list of Object.values(lessons)){
  assert.equal(list.length,7);for(const row of list){assert.equal(row[4].length,3);assert.ok(row[4][row[5]]&&row[2].length>50)}
}
for(let age=2;age<=10;age++)assert.ok(languageGames.some(([a,b])=>a<=age&&b>=age));
assert.equal(terms.length,28);assert.equal(new Set(terms.map(r=>r[0])).size,28);
assert.deepEqual(new Set(exercises.map(r=>r[1])),new Set(['قبضة','تآزر','قوة أصابع']));
assert.equal(readings.length,7);assert.equal(new Set(readings.map(r=>r[0])).size,7);
assert.throws(()=>dayIndex('2025-02-29',7));
await inApp(async({page,go,fits,width,btn,calc})=>{
  const panel=page.locator('[data-learn]'),out=page.locator('.seb-output'),select=panel.locator('select');
  const start=async(id,patch)=>{console.log(width,id);await go(id);await panel.waitFor();assert.equal(await out.count(),0);if(patch)await enter(page,id,patch)};
  await start(821);
  const finish=btn('أنهيت التدريب، سجلي الوقت');
  for(const skill of Object.keys(lessons)){
    await select.first().selectOption(skill);await select.nth(1).selectOption('0');
    const options=panel.locator('[data-lesson] button'),answer=lessons[skill][0][5];
    assert.equal(await finish.isDisabled(),true);
    await options.nth((answer+1)%3).click();assert.ok(await finish.isDisabled());
    await options.nth(answer).click();assert.ok(await finish.isEnabled());assert.equal(await out.count(),0);
  }
  await panel.locator('input').fill('٨');await finish.click();await out.waitFor();assert.match(await out.innerText(),/التصميم: 8 دقيقة/);await fits();
  await start(843,{age:'5',minutes:'4',games:''});await select.selectOption('ألوان حولنا');
  await btn('أخضر').click();assert.match(await panel.innerText(),/جرّبا/);
  await btn('أحمر').click();assert.match(await panel.innerText(),/أحسنتما/);
  await btn('الكلمة التالية').click();assert.equal(await panel.locator('[lang=en]').innerText(),'blue');
  await btn('تجهيز أسبوع بالألعاب المناسبة').click();await out.waitFor();assert.match(await out.innerText(),/red/);assert.doesNotMatch(await out.innerText(),/المفقودات/);await fits();
  await start(856,{weeks:'2',exs:''});await btn('إضافة التمرين إلى الخطة').click();await out.waitFor();
  assert.match(await out.innerText(),/الأسبوع 2: رسم كبير على الورق 2د/);const svg=panel.locator('[data-trace]');await svg.scrollIntoViewIfNeeded();
  const box=await svg.boundingBox();await page.mouse.move(box.x+box.width*0.8,box.y+box.height/2);await page.mouse.down();
  await page.mouse.move(box.x+box.width*0.3,box.y+box.height/3,{steps:6});await page.mouse.up();
  assert.equal(await svg.locator('path').count(),2);assert.match(await svg.locator('path').last().getAttribute('d'),/ L/);
  await btn('تراجع عن آخر خط').click();assert.equal(await svg.locator('path').count(),1);await select.last().selectOption('2');await fits();
  await start(865,{date:'2026-11-30',cards:''});
  const title=panel.locator('[data-article] h3');
  assert.equal(await title.innerText(),readings[dayIndex('2026-11-30',7)][0]);const first=await title.innerText();
  await btn('ضم المكتبة وتعليم هذا المقال كمقروء').click();await out.waitFor();assert.match(await out.innerText(),/قرأتِ 1 من 7/);
  await page.locator('[data-row]').first().locator('input').last().fill('ملاحظتي الخاصة');
  await page.locator('.seb-env input').first().fill('2026-12-01');assert.notEqual(await title.innerText(),first);
  await btn('ضم المكتبة وتعليم هذا المقال كمقروء').click();await out.waitFor();assert.match(await out.innerText(),/قرأتِ 2 من 7/);
  assert.equal(await page.locator('[data-row]').first().locator('input').last().inputValue(),'ملاحظتي الخاصة');await fits();
  await start(875,{query:'afk',cards:''});assert.equal(await panel.locator('details').count(),1);
  await panel.locator('summary').click();assert.match(await panel.innerText(),/المشارك ترك جهازه/);
  await btn('إضافة المعروض إلى معجمي').click();await out.waitFor();assert.match(await out.innerText(),/AFK/);
  await page.locator('.seb-env input').first().fill('-');await select.selectOption('مدرسة');
  await btn('إضافة المعروض إلى معجمي').click();await out.waitFor();assert.match(await out.innerText(),/معايير التقييم/);
  await btn('حفظ على هذا الجهاز').click();await go(3);await go(875);await btn('استعادة المحفوظ').click();await calc.click();
  assert.match(await out.innerText(),/AFK/);await fits();
},process.env.W?[+process.env.W]:undefined);
