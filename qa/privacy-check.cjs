const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
(async()=>{
 const {inApp}=await import('./tool-browser.mjs');
 await inApp(async({page:p,width:w,go,example,calc,btn,fits})=>{
  await p.evaluate(()=>location.hash='#/plan');
  await p.getByText(/5\s*لم تنفذ/).first().waitFor();
  const plan=await p.locator('body').innerText();
  assert.doesNotMatch(plan,/-\d+\s*لم تنفذ/);assert.match(plan,/حفظ اختياري/);
  const saved=()=>p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('seb.autosave')));
  for(const id of [166,124]){
   await go(id);
   await p.locator('[data-notice]').first().waitFor();
   assert.match(await p.locator('body').innerText(),/حدود (صحية|مالية)/);
   assert.ok(await p.getByLabel('أفراد الأسرة',{exact:true}).count());
   await example.click();
   const field=p.locator('.seb-env input[aria-label="'+(id===166?'الوزن كجم':'الالتزام')+'"]').first();
   const marker=id===166?'6.35':'التزام تجريبي';
   await field.fill(marker);await p.waitForTimeout(1200);
   assert.deepEqual(await saved(),[]);
   await btn('حفظ على هذا الجهاز').click();
   assert.deepEqual(await saved(),['seb.autosave.v1.'+id]);
   const [dl]=await Promise.all([p.waitForEvent('download'),btn('تنزيل نسخة JSON').click()]);
   const path=await dl.path(),data=JSON.parse(await fs.readFile(path,'utf8'));
   assert.equal(data.toolId,id);assert.equal(data.schema,'seb.autosave.v1');
   assert.ok(JSON.stringify(data.inputs).includes(marker));
   await p.reload();await btn('استعادة المحفوظ').waitFor();
   assert.ok(!(await field.count())||!await field.inputValue());
   await btn('استعادة المحفوظ').click();assert.equal(await field.inputValue(),marker);
   await btn('حذف المحفوظ').click();assert.deepEqual(await saved(),[]);
   await p.reload();await p.getByLabel('استيراد ملف مدخلات').setInputFiles(path);
   await p.waitForFunction(v=>Array.from(document.querySelectorAll('.seb-env input')).some(x=>x.value===v),marker);
   assert.equal(await field.inputValue(),marker);assert.deepEqual(await saved(),[]);
   if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/after-tool'+id+'-'+w+'.png'});
  }
  await go(967);await example.click();
  const plants=p.getByLabel('النبتة',{exact:true}),n=await plants.count();assert.ok(n>=3);
  assert.equal(await p.locator('textarea[placeholder*="|"]').count(),0);
  await btn('+ نبتة جديدة').click();assert.equal(await plants.count(),n+1);
  await p.locator('.seb-env [data-del]').last().click();assert.equal(await plants.count(),n);
  await calc.click();await p.getByText(/2 من 4 تناسب/).first().waitFor();await fits();
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/after-tool967-'+w+'.png'});
  await go(452);await example.click();
  assert.equal(await p.getByLabel('الوقت',{exact:true}).first().inputValue(),'09:00');
  assert.ok(await p.locator('.seb-env select').count());
 });
})().catch(e=>{console.error(e);process.exitCode=1});
