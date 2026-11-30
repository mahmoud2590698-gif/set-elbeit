// privacy-check.cjs — optional save, sensitive notice, plan count, row forms. Env: SHOTS=dir
const {chromium}=require('playwright-core'),{spawn}=require('child_process'),fs=require('fs');
const PORT='4602',B=`http://127.0.0.1:${PORT}/#/`;let fail=0;
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++;};
(async()=>{
 const srv=spawn('node',['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port',PORT]);
 await new Promise(r=>setTimeout(r,3000));
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const w of [320,390,1280]){
  const c=await b.newContext({viewport:{width:w,height:844},locale:'ar',acceptDownloads:true});const p=await c.newPage();const errs=[];
  p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto(B+'plan',{waitUntil:'networkidle'});
  let t=await p.locator('body').innerText();
  ok(!/-\d+\s*لم تنفذ/.test(t)&&/5\s*لم تنفذ/.test(t),`${w} plan: remaining count is 5, not negative`);
  ok(!/124 و ?133|بقية الأدوات مؤقتة/.test(t.replace(/[١٢٣]/g,x=>'٠١٢٣'.indexOf(x)))&&/حفظ اختياري/.test(t),`${w} plan: save text updated`);
  for(const id of [166,124]){
   await p.goto(B+'tool/'+id,{waitUntil:'networkidle'});await p.evaluate(()=>localStorage.clear());
   t=await p.locator('body').innerText();
   ok(/حدود (صحية|مالية)/.test(t),`${w} tool ${id}: sensitive notice shown`);
   ok(await p.locator('text=ربط').count()+await p.locator('text=ملف الأسرة').count()>0||await p.locator('text=أدوات مرتبطة').count()>0||/مرتبط/.test(t),`${w} tool ${id}: linking panel present`);
   await p.locator('textarea, input[type=text]').first().fill('تجربة 123');
   await p.waitForTimeout(1200);
   ok((await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('seb.autosave')))).length===0,`${w} tool ${id}: typing does NOT save`);
   await p.getByRole('button',{name:'حفظ على هذا الجهاز'}).click();
   ok((await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('seb.autosave')))).length===1,`${w} tool ${id}: save button saves`);
   const [dl]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'تنزيل نسخة JSON'}).click()]);
   const path=await dl.path();const js=JSON.parse(fs.readFileSync(path,'utf8'));
   ok(js.toolId===id&&js.schema==='seb.autosave.v1','${w} export JSON valid'.replace('${w}',w));
   await p.reload({waitUntil:'networkidle'});
   ok(!(await p.locator('textarea, input[type=text]').first().inputValue()),`${w} tool ${id}: reload does not auto-fill`);
   await p.getByRole('button',{name:'استعادة المحفوظ'}).click();await p.waitForTimeout(300);
   ok((await p.locator('textarea, input[type=text]').first().inputValue()).includes('تجربة'),`${w} tool ${id}: restore works`);
   await p.getByRole('button',{name:'حذف المحفوظ'}).click();
   ok((await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('seb.autosave')))).length===0,`${w} tool ${id}: delete works`);
   await p.reload({waitUntil:'networkidle'});
   await p.getByLabel('استيراد ملف مدخلات').setInputFiles(path);
   await p.waitForTimeout(300);
   ok((await p.locator('textarea, input[type=text]').first().inputValue()).includes('تجربة'),`${w} tool ${id}: import works, no autosave (${(await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('seb.autosave')))).length} keys)`);
   if(id===166)await p.screenshot({path:(process.env.SHOTS||'/tmp/shots')+`/after-tool166-${w}.png`});
  }
  await p.goto(B+'tool/967',{waitUntil:'networkidle'});
  ok((await p.locator('textarea').evaluateAll(e=>e.filter(x=>(x.placeholder||'').includes('|')).length))===0&&await p.locator('.seb-row').count()>=1,`${w} tool 967: row form, no pipe textarea`);
  await p.getByRole('button',{name:'تجربة بمثال جاهز'}).click();await p.waitForTimeout(300);
  const nrows=await p.locator('.seb-row').count();ok(nrows>=3,`${w} tool 967: example fills rows (${nrows})`);
  await p.getByRole('button',{name:'＋ سطر جديد'}).click();await p.waitForTimeout(200);ok(await p.locator('.seb-row').count()===nrows+1,`${w} tool 967: add row`);
  await p.getByRole('button',{name:'حذف سطر '+(nrows+1)}).click();ok(await p.locator('.seb-row').count()===nrows,`${w} tool 967: delete row`);
  await p.getByRole('button',{name:'احسبي أو جهزي النص'}).click();await p.waitForTimeout(300);
  ok(await p.locator('.seb-output').count()===1,`${w} tool 967: result computed from row form`);
  const ov=await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1);ok(!ov,`${w} tool 967: no horizontal overflow`);
  await p.screenshot({path:(process.env.SHOTS||'/tmp/shots')+`/after-tool967-${w}.png`});
  await p.goto(B+'tool/452',{waitUntil:'networkidle'});
  ok(await p.locator('input[type=date]').count()>0&&await p.locator('input[type=time]').count()>0||await p.locator('select').count()>0,`${w} tool 452: date/time/yes-no inputs`);
  await p.getByRole('button',{name:'تحرير كنص'}).first().click();ok(await p.locator('textarea').count()>=1,`${w} tool 452: text mode available`);
  ok(errs.length===0,`${w}: 0 JS errors (${errs.length})`);
  await c.close();
 }
 await b.close();srv.kill();console.log(fail?`PRIVACY-CHECK ${fail} FAIL`:'PRIVACY-CHECK ALL PASS');process.exit(fail?1:0);
})();
