import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {cityCalendar} from '../src/shell/plus/timetables.mjs';

const live=await cityCalendar('القاهرة','مصر','1448',true);
assert.equal(live.zone,'Africa/Cairo');
assert.ok(live.method);
const days=live.table.split('\n');
assert.ok(days.length===29||days.length===30);
assert.match(days[0],/^2027-02-0[78] \| \d\d:\d\d \| \d\d:\d\d$/);
assert.ok(days.every(line=>/^\d{4}-\d\d-\d\d \| \d\d:\d\d \| \d\d:\d\d$/.test(line)));

await inApp(async({page,go,btn,fits,width})=>{
  await go(74);
  const p=page.locator('[data-calendar]');
  await p.getByLabel('سنة رمضان الهجرية',{exact:true}).fill('1448');
  await btn('جلب جدول المدينة').click();
  await p.locator('[data-city-preview]').waitFor({timeout:20000});
  const preview=await p.locator('[data-city-preview]').innerText();
  assert.match(preview,/القاهرة/);
  assert.match(preview,/2027-02-/);
  await btn('اعتماد الجدول بعد مراجعته').click();
  await page.locator('.seb-output').waitFor();
  assert.match(await page.locator('.seb-output').innerText(),/2027-02-/);
  await fits();
  console.log(width,74,days.length);
}, process.env.W?[+process.env.W]:[390]);
