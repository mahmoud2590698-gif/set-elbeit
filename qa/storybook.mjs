import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {tales,byReader} from '../src/shell/plus/stories.mjs';
assert.equal(new Set(tales.map(t=>t.title)).size,8);
for(let i=3;i<=17;i++)assert.ok(byReader(i,'').length);
await inApp(async({page,go,btn,calc,fits})=>{
  await go(307);
  const p=page.locator('[data-storybook]'),read=p.locator('article'),filters=p.locator('select'),out=page.locator('.seb-output');
  await p.waitFor();
  for(const t of tales){
    await p.locator('[data-tale]').selectOption(t.title);assert.equal(await read.locator('h3').innerText(),t.title);
    const text=await read.locator('p').allTextContents();
    assert.ok(text.length>=4&&text.join(' ').split(' ').length>60);assert.deepEqual(text,t.text);
  }
  await filters.first().selectOption('3');await filters.nth(1).selectOption('الأمانة');assert.equal(await read.count(),0);
  await filters.nth(1).selectOption('المشاركة');await read.waitFor();
  assert.equal(await p.locator('[data-tale] option').count(),1);assert.match(await read.innerText(),/نافذة للقمر/);
  const px=()=>read.locator('p').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
  const before=await px();await btn('تكبير النص').click();await btn('حجم النص المعتاد').waitFor();
  await page.waitForFunction(base=>parseFloat(getComputedStyle(document.querySelector('[data-reading] p')).fontSize)>base,before);
  assert.ok(await px()>before);await fits();
  const record=btn('تسجيل الحكاية في جدول الليالي');
  await record.click();assert.match(await p.locator('[role=status]').innerText(),/اسم الطفل/);
  await p.locator('input').first().fill('نور');await p.locator('input[type=date]').fill('2026-12-01');await record.click();
  await out.waitFor();assert.match(await out.innerText(),/نور.*نافذة للقمر/);
  await record.click();assert.match(await p.locator('[role=status]').innerText(),/سبق تسجيل/);
  await p.locator('input[type=date]').fill('2026-12-02');await record.click();
  assert.equal(await page.locator('[data-row]').count(),2);
  await btn('حفظ على هذا الجهاز').click();await go(3);await go(307);await btn('استعادة المحفوظ').click();await calc.click();
  assert.match(await out.innerText(),/2 ليلة/);await fits();
});
