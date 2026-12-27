import assert from 'node:assert/strict';
import {pattern,letters} from '../src/shell/plus/paper.mjs';
import {inApp} from './tool-browser.mjs';
import {enter} from './from-empty.mjs';
import {writeFileSync} from 'node:fs';
assert.equal(letters.length,28);
assert.equal(new Set(letters.map(r=>r.letter)).size,28);
assert.ok(letters.every(l=>l.word.startsWith(l.letter)));
const dims={paper:'skirt',finishedWidth:'٦٠',finishedLength:'40',cloth:'150',casing:'3',fold:'2',extra:'1'};
assert.equal(pattern(dims).width,47);assert.equal(pattern(dims).need,48);
assert.throws(()=>pattern({...dims,cloth:'45'}));
assert.equal(pattern({...dims,paper:'curtain',cloth:'110'}).need,96);
await inApp(async({page,width,go,btn,fits,calc})=>{
  const p=page.locator('[data-paper]'),sheet=p.locator('.set-worksheet'),mode=p.locator('select').first();
  const print=async key=>{
    await fits();await page.emulateMedia({media:'print'});
    assert(await sheet.isVisible());
    const pdf=await page.pdf({format:'A4',printBackground:true});
    if(process.env.PROOF_DIR&&width===390)writeFileSync(process.env.PROOF_DIR+'/'+key+'.pdf',pdf);
    const n=pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length;
    assert.equal(n,1,'expected one sheet for '+key+' on '+width);
    await page.emulateMedia({media:'screen'});
  };
  await go(316);await mode.selectOption('letters');assert.equal(await calc.isVisible(),false);
  await p.locator('input').fill('مها');await p.getByLabel('الحرف').selectOption('م');await p.getByLabel('مستوى التدريب').selectOption('تفصيلي');
  assert.match(await sheet.textContent(),/موز/);await print('letters');
  await mode.selectOption('color');for(let i=0;i<3;i++){await p.getByLabel('الرسمة').selectOption({index:i});await print('color'+i)}
  await btn('حفظ على هذا الجهاز').click();await go(3);await go(316);await btn('استعادة المحفوظ').click();assert.equal(await mode.inputValue(),'color');
  await mode.selectOption('');await enter(page,316);await calc.click();await page.locator('.worksheet-grid').waitFor();await fits();
  await go(708);await mode.selectOption('skirt');
  for(const [i,x] of ['60','40','45','3','2','1'].entries())await p.locator('input').nth(i).fill(x);
  assert.match(await p.innerText(),/أكبر من عرض القماش/);assert.equal(await sheet.count(),0);
  await p.locator('input').nth(2).fill('110');assert.match(await sheet.textContent(),/47 سم/);await print('skirt');
  await mode.selectOption('curtain');assert.match(await sheet.textContent(),/96 سم/);await print('curtain');
  await mode.selectOption('');await enter(page,708);await calc.click();await page.locator('.seb-output figure').waitFor();await fits();
},process.env.W?[+process.env.W]:undefined);
