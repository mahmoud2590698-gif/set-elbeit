import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {combine,sample,stats} from '../src/shell/plus/samples.mjs';
const make=(value,id=116)=>({id,key:crypto.randomUUID(),version:1,area:'الجيزة',item:'أرز كيلو',date:'2025-01-01',time:'10:00',value});
const a=make(20);
assert.throws(()=>combine(116,[],[a,{...a,value:99}]));
for(const bad of [{item:'a|b'},{date:'2025-02-29'},{value:'-3'},{id:915},{date:'2099-01-01'}])assert.throws(()=>sample(116,{...a,...bad}));
assert.equal(stats(915,[10,15,80,90].map(v=>sample(915,make(v,915))))[0].median,47.5);
assert.equal(stats(116,[10.12,10.13].map(v=>make(v)))[0].average,10.13);
await inApp(async({page,go,btn,fits,width})=>{
 for(const id of [116,915]){
  await go(id);console.log(width,id);
  const p=page.locator('[data-samples="'+id+'"]'),inputs=p.locator('input'),file=p.locator('[type=file]'),result=p.locator('[data-summary]');
  await inputs.first().fill('الجيزة');await inputs.nth(1).fill(id===116?'أرز كيلو':'خدمة');
  await inputs.nth(2).fill('2025-01-01');if(id===915)await inputs.nth(3).fill('10:00');
  await inputs.nth(id===915?4:3).fill('٢٠');await btn('أضيفي مشاركة').click();
  await result.waitFor();await fits();
  const down=page.waitForEvent('download');await btn('تنزيل هذه المشاركة').click();
  const d=await down,path=await d.path();
  await go(112);await go(id);await p.waitFor();
  const part=value=>({name:value+'.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...make(value,id),item:id===116?'أرز كيلو':'خدمة'}))});
  await file.setInputFiles(path);await btn('اعتماد المشاركات').waitFor();assert.equal(await result.count(),0);
  await btn('اعتماد المشاركات').click();await file.setInputFiles(path);await p.getByText(/موجودة بالفعل/).waitFor();
  await file.setInputFiles([part(40),part(90)]);await btn('اعتماد المشاركات').click();
  assert.match(await result.innerText(),id===116?/المتوسط 50/:/الوسيط 40/);
  await file.setInputFiles([part(10),part(-5)]);await p.getByText(/تعذر استيراد/).waitFor();assert.match(await result.innerText(),/3 مشاركات/);
  await p.locator('input[type=date]').nth(1).fill('2025-01-02');await p.getByText(/لا توجد مشاهدات/).waitFor();
  await fits();await d.delete();
 }
});
