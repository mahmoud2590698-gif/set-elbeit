import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {expenseRows,purchases} from '../src/shell/plus/expenses.mjs';
assert.deepEqual(purchases('اشتريت عيش بخمسة وعشرين جنيه'),[{amount:'25',item:'عيش',category:'أكل'}]);
assert.equal(purchases('تاكسي بمية وخمسة وسبعين جنيه')[0].amount,'175');
assert.equal(purchases('صرفت ١٢٫٥ جنيه على الخبز')[0].amount,'12.5');
assert.equal(purchases('فول بعشرين جنيه ونص')[0].amount,'20.5');
assert.throws(()=>purchases('جبت ٢ كيلو رز ب٥٠'));
assert.throws(()=>purchases('تاكسي -20'));
assert.throws(()=>purchases('تاكسي 20 وبيتزا 50'));
assert.throws(()=>expenseRows([{item:'أ|ب',amount:'2',category:'أكل'}],'2026-11-25'));
await inApp(async({page,btn,go,fits,calc})=>{
  await page.evaluate(()=>{location.hash='#/tool/140'});
  await page.getByText('هذه الأداة غير معروضة في الإطلاق الحالي').waitFor();
  return;
  await go(140);
  const p=page.locator('[data-expenses]'),out=page.locator('.seb-output');
  await page.evaluate(()=>{
    window.SpeechRecognition=class { static async available(){return 'unavailable'} start(){throw Error('unexpected start')} };
  });
  await btn('إملاء مصروف على الجهاز').click();await p.getByText(/الإملاء العربي المحلي غير متاح/).waitFor();
  await p.locator('summary').click();await btn('بدء التسجيل').click();await btn('إيقاف التسجيل').waitFor();await page.waitForTimeout(650);
  await btn('إيقاف التسجيل').click();await p.locator('audio').waitFor();
  assert.ok((await p.locator('audio').getAttribute('src')).startsWith('blob:'));
  await btn('مسح التسجيل المؤقت').click();assert.equal(await p.locator('audio').count(),0);
  await page.evaluate(()=>{
    window.SpeechRecognition=class {
      processLocally=false;
      static async available(opts){return opts.processLocally&&opts.langs[0]==='ar-EG'?'available':'unavailable'}
      start(){
        if(!this.processLocally||this.lang!=='ar-EG')throw Error('Expected on-device Egyptian Arabic');
        this.onresult({results:[[{transcript:'جبت لبن بثلاثين جنيه وكمان مواصلات بخمستاشر'}]]});this.onend();
      }
      abort(){}
    };
  });
  await btn('إملاء مصروف على الجهاز').click();
  await p.locator('[data-review-row]').first().waitFor();assert.equal(await p.locator('[data-review-row]').count(),2);
  assert.equal(await out.count(),0);const fields=p.locator('[data-review-row] input');
  assert.equal(await fields.nth(5).inputValue(),'مواصلات');await fields.nth(1).fill('35');
  await btn('إضافة البنود المراجعة لليومية').click();await out.waitFor();assert.match(await out.innerText(),/المجموع 50/);
  await p.locator('textarea').fill('فول ٢٠ جنيه ونص');await btn('تحليل المصروفات').click();await btn('إضافة البنود المراجعة لليومية').click();
  assert.match(await out.innerText(),/المجموع 70.5/);await fits();
  await btn('حفظ على هذا الجهاز').click();await go(3);await go(140);await btn('استعادة المحفوظ').click();await calc.click();
  assert.match(await out.innerText(),/المجموع 70.5/);
  assert(!await page.evaluate(()=>JSON.stringify(localStorage).includes('جبت لبن')));
});
