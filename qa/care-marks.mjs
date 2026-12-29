import assert from 'node:assert/strict';
import fs from 'node:fs';
import {inApp} from './tool-browser.mjs';
import {careCodes} from '../src/shell/plus/careMarks.mjs';
const source=fs.readFileSync(new URL('../src/shell/plus/careMarks.mjs',import.meta.url),'utf8');

async function draw(page,codes){
 return page.evaluate(async ({source,codes})=>{
  const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
  const {paintMark}=await import(url);
  const c=document.createElement('canvas');c.width=Math.max(180,140*codes.length+40);c.height=180;
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);
  codes.forEach((code,i)=>paintMark(g,code,20+i*140,20,140));
  return c.toDataURL('image/png').split(',')[1];
 },{source,codes});
}

await inApp(async({page,go,btn,fits,width})=>{
 if(width===390){
  const detected=await page.evaluate(async ({source,codes})=>{
   const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
   const {paintMark,readCareMarks}=await import(url);
   const out={};
   for(const code of codes){
    const c=document.createElement('canvas');c.width=c.height=180;
    const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,180,180);paintMark(g,code,20,20,140);
    out[code]=readCareMarks(g.getImageData(0,0,180,180));
   }
   return out;
  },{source,codes:careCodes});
  for(const code of careCodes)assert.deepEqual(detected[code],[code],code+' '+JSON.stringify(detected[code]));
 }
 await go(363);
 const image=await draw(page,['W40','BX']);
 await page.locator('[data-media-file]').setInputFiles({name:'marks.png',mimeType:'image/png',buffer:Buffer.from(image,'base64')});
 const p=page.locator('[data-photo-reader]');
 await p.locator('[data-read-photo]').click();
 await p.locator('[data-read-photo]').waitFor({state:'attached',timeout:70000});
 assert.equal(await p.locator('input[value="W40"]').isChecked(),true);
 assert.equal(await p.locator('input[value="BX"]').isChecked(),true);
 assert.equal(await p.locator('input[value="IX"]').isChecked(),false);
 await btn('إدراج بعد المراجعة').click();
 await page.locator('.seb-output').waitFor();
 assert.match(await page.locator('.seb-output').innerText(),/W40/);
 assert.match(await page.locator('.seb-output').innerText(),/BX/);
 await fits();
 console.log(width,363);
},process.env.W?[+process.env.W]:undefined);

await inApp(async({page,go,fits})=>{
 await go(363);
 await page.locator('[data-media-file]').setInputFiles('qa/fixtures/care-labels/pflegesymbole-etikett.jpg');
 const p=page.locator('[data-photo-reader]');
 await p.locator('[data-read-symbols]').click();
 await p.locator('[data-read-symbols]').waitFor({timeout:60000});
 const actual=await p.locator('input:checked').evaluateAll(xs=>xs.map(x=>x.value).sort());
 assert.deepEqual(actual,['BX','DX','I110','P','WH']);
 await fits();
},[390]);
