import { inApp } from './tool-browser.mjs';
import assert from 'node:assert/strict';
import { enter } from './from-empty.mjs';
await inApp(async({page,go,fits})=>{
  for(const [id,table] of [[281,2],[101,2],[401,2],[621,2],[228,3],[394,4]]){
    await go(id);
    await enter(page,id);
    const first=page.locator('[data-row]').first().locator('input').first();
    const name=await first.inputValue();
    const add=page.locator('[data-add]');
    assert.ok(await add.evaluate(el=>el.compareDocumentPosition(document.querySelector('[data-add2]')) & Node.DOCUMENT_POSITION_FOLLOWING));
    await page.locator('[data-add'+table+']').click();
    const last=page.locator('[data-row'+table+']').last();
    const options=last.locator('.rec-options');
    await options.first().waitFor();
    assert.equal(await options.count(),id===394?2:1);
    await fits();
    const button=options.first().locator('button').first();
    const text=await page.locator(id===228?'[data-row2]':'[data-row]').first().locator('input').first().inputValue();
    assert.ok((await button.innerText()).endsWith(text));
    const field=options.first().locator('..').locator('input');
    const column=await field.getAttribute('aria-label');
    await button.click();
    const filled=last.getByLabel(column,{exact:true});
    assert.equal(await filled.inputValue(),text);
    if(id===281){
      assert.equal(text,name);
      await first.fill('اسم جديد');
      assert.equal(await filled.inputValue(),name);
      await filled.fill('');
      assert.equal(await button.innerText(),'اسم جديد');
      await page.locator('[data-row] [data-del]').first().click();
      assert.ok(!(await options.allTextContents()).join('').includes('اسم جديد'));
    }
    await fits();
  }
});
