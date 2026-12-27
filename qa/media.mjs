import { inApp } from './tool-browser.mjs';
import { enter, defaults } from './from-empty.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const ids=[8,21,36,49,71,89,97,115,169,176,197,203,211,250,279,363,381,400,405,417,421,435,442,474,499,520,625,645,702,707,807,867,926,992];
const audio=[169,279,442,474,807,867];
// A short silent PCM file, generated for testing the media container.
const wav=Buffer.alloc(32044);
wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);
wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);
wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(wav.length-44,40);
await inApp(async({page,width,go,btn,calc,fits})=>{
  const image=Buffer.from(await page.evaluate(()=>{
    const c=document.createElement('canvas');c.width=240;c.height=200;
    const g=c.getContext('2d');g.fillStyle='#eef3e6';g.fillRect(0,0,240,200);
    g.fillStyle='#924d39';g.beginPath();g.ellipse(120,74,37,45,0,0,Math.PI*2);g.fill();
    g.fillStyle='#c0744a';g.fillRect(55,66,130,109);return c.toDataURL().split(',')[1];
  }),'base64');
  const photo={name:'sample.png',mimeType:'image/png',buffer:image};
  const record={name:'sample.wav',mimeType:'audio/wav',buffer:wav};
  for(const id of ids.filter(n=>process.env.SET?process.env.SET.split(',').map(Number).includes(n):width===390||[49,169,211,381,405,702,807].includes(n))) {
    console.log('tool',width,id);
    await go(id);
    const native=[381,405,702].includes(id);
    if(id===405) {
      for(const [key,v] of Object.entries(defaults(id)))if(!key.endsWith('Photo'))await page.locator('.seb-panel .set-field input').nth(Object.keys(defaults(id)).indexOf(key)).fill(v);
    }else if(id===381)await page.getByLabel('فئة البحث').fill('الكل');
    else await enter(page,id);
    const input=native?page.locator('.seb-panel input[accept^="image/"]').first():page.locator('[data-media-file]');
    await input.setInputFiles(audio.includes(id)?record:photo);
    const media=page.locator(native?'.seb-panel img[src^="blob:"]':'[data-attachment]');
    await media.first().waitFor();
    if(id===807){
      await page.getByLabel('نوع الملف').selectOption('تلاوة مرجعية');
      await input.setInputFiles(record);
      await media.nth(1).waitFor();
    }
    if(id===442) {
      await page.locator('[data-media] input[type=checkbox]').check();
      await page.evaluate(()=>{
        window.audioAttempted=0;
        const play=HTMLAudioElement.prototype.play;
        HTMLAudioElement.prototype.play=function(){window.audioAttempted++;return play.call(this)};
        const when=new Date();when.setHours(8,0,0,0);
        if(when.getTime()<Date.now())when.setDate(when.getDate()+1);
        window.__testAt=when.toISOString();
      });
      const date=await page.evaluate(()=>window.__testAt);
      await page.clock.setFixedTime(new Date(date));
      await page.evaluate(()=>{const d=new Date();window.dispatchEvent(new CustomEvent('seb-due',{detail:[{id:442,at:new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}]}))});
      assert.equal(await page.evaluate(()=>window.audioAttempted),1);
    }
    if(id===169) {
      await btn('تشغيل بالمؤقت').click();
      await btn('إيقاف القائمة').click();
    }
    if(id===867&&width===390) {
      await btn('بدء التسجيل').click();await btn('إيقاف التسجيل').waitFor();
      await page.waitForTimeout(650);await btn('إيقاف التسجيل').click();await media.nth(1).waitFor();
    }
    const count=await media.count();
    await fits();
    await btn('حفظ الألبوم مع البيانات').click();
    await page.getByText('تم حفظ الألبوم مع بياناته في هذا المتصفح.').waitFor();
    await go(3);await go(id);
    assert.equal(await media.count(),0);
    await btn('استعادة الألبوم').click();
    await media.first().waitFor();
    assert.equal(await media.count(),count);
    if(audio.includes(id)){
      const sound=page.locator('[data-attachment] audio').first();
      await sound.evaluate(async el=>{await el.play();el.pause()});
    }
    await calc.click();
    await page.locator('.seb-output').waitFor();
    await fits();
    if(id===702||id===211) {
      const dl=page.waitForEvent('download');
      await btn(id===702?'تنزيل الكتالوج المصوّر':'تنزيل ألبوم الصور الظاهرة').click();
      const bytes=fs.readFileSync(await (await dl).path());
      assert.equal(bytes.readUInt32BE(16),1080);
      assert.equal(bytes.readUInt32BE(20),634);
      if(process.env.SHOTS)fs.writeFileSync(process.env.SHOTS+'/'+id+'-album.png',bytes);
    }
    if(id===49) {
      const filter=page.getByLabel('بحث في الألبوم');
      await filter.fill('xxxx');assert.equal(await media.count(),0);
      await filter.fill('فراخ');assert.equal(await media.count(),1);
    }
    page.once('dialog',d=>d.accept());
    await btn('حذف الألبوم المحفوظ').click();
    await page.getByText('حُذفت النسخة المحلية من الألبوم.').waitFor();
    await go(3);await go(id);await btn('استعادة الألبوم').click();
    await page.getByText('لا يوجد ألبوم محفوظ لهذه الأداة.').waitFor();
    assert.equal(await media.count(),0);
  }
},process.env.W?process.env.W.split(',').map(Number):[390,320,1280]);
