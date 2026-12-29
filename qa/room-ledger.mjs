import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
await inApp(async({page,go,example,width,btn,fits})=>{
 const guest=await page.context().browser().newPage({locale:'ar-EG',viewport:{width,height:844}});
 const base=new URL(page.url()).origin;
 const bodies=[];
 page.on('request',req=>{if(req.url().endsWith('/api/family-room'))bodies.push(req.postData()||'')});
 try{
  for(const id of [59,461]){
   console.log(width,id);
   await go(id);
   if(id===461)await example.click();
   const room=page.locator('[data-room]');
   await room.locator('summary').click();
   await room.locator('input').first().fill('منى');
   await room.getByText('إنشاء غرفة',{exact:true}).click();
   const code=await room.locator('[data-code]').inputValue();
   await guest.goto(base+'/manifest.webmanifest');
   const post=async args=>guest.evaluate(async body=>{
    const r=await fetch('/api/family-room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    if(!r.ok)throw Error(r.status);return r.json()
   },{code,id,...args});
   const {key}=await post({action:'join',name:'ضيف'});
   const subject=id===59?'تمر':'زيارة 1',detail=id===59?'ناقص':'تمت مراجعة الأدوية';
   const result=await post({action:'put',key,subject,detail});
   await room.locator('[data-spot]').first().waitFor();
   if(id===59){
    assert.equal(await page.locator('[data-row2]').count(),0);
    await room.locator('[data-inventory] input').check();
    await page.getByText(/للشراء: تمر/).first().waitFor();
    const {no,rev}=result.rows[0];
    await post({action:'put',key,subject,detail:'اشتريت',no,rev});
    await page.getByText(/في البيت: تمر/).first().waitFor();
    await page.waitForTimeout(3000);
    assert.equal(await page.locator('[data-row2]').count(),2);
   }else{
    await room.getByText(/تطبيق على أبي/).click();
    await page.getByText(/شرائط سكر • متابعة الدواء — تمت مراجعة الأدوية/).first().waitFor();
    await btn('حفظ على هذا الجهاز').click();
    assert.match(await page.evaluate(()=>localStorage.getItem('seb.autosave.v1.461')),/تمت مراجعة الأدوية/);
    assert.doesNotMatch(bodies.join(' '),/شرائط سكر|أبي|أمي/);
   }
   await fits();await room.getByText('إنهاء الغرفة للجميع').click();
   await room.locator('[data-code]').waitFor({state:'detached'});
  }
 }finally{await guest.close()}
});
