import assert from 'node:assert/strict';
import fs from 'node:fs';
import {inApp} from './tool-browser.mjs';
import {mapDish,pickLeftovers,foodClasses} from '../src/shell/plus/foodLooks.mjs';
assert.equal(foodClasses.length,101);
assert.equal(mapDish('fried_rice'),'رز');
assert.equal(mapDish('chicken_curry'),'دجاج');
assert.equal(mapDish('french_fries'),'بطاطس');
assert.equal(mapDish('apple_pie'),'');
const scores=Array(101).fill(0); scores[44]=0.88;
assert.deepEqual(pickLeftovers(scores).names,['رز']);
scores[44]=0.2; scores[0]=0.5;
assert.deepEqual(pickLeftovers(scores).names,[]);
if(process.env.UNIT_ONLY)process.exit(0);

const samples=[
  ['rice.jpg','رز'],
  ['chicken.jpg','دجاج'],
  ['fries.jpg','بطاطس'],
  ['spaghetti.jpg','مكرونة'],
  ['salad.jpg','خضار']
];
await inApp(async({page,go,btn,fits,width})=>{
  const outside=[];
  page.on('request',r=>{if(r.url().startsWith('http')&&!r.url().startsWith(new URL(page.url()).origin+'/'))outside.push(r.url())});
  for(const [file,name] of width===390?samples:samples.slice(0,2)){
    await go(3); await go(8);
    const buffer=fs.readFileSync(new URL('./fixtures/food/'+file, import.meta.url));
    await page.locator('[data-media-file]').setInputFiles({name:file,mimeType:'image/jpeg',buffer});
    const p=page.locator('[data-photo-reader]');
    await p.waitFor();
    await p.locator('[data-read-photo]').click();
    await p.getByText(/ظهر طبق|لم أجد|تعذّرت القراءة/).waitFor({timeout:70000});
    assert.equal(await p.locator('input[value="'+name+'"]').isChecked(),true,file+' '+name+' '+await p.locator('[role=status]').innerText());
    await btn('إدراج بعد المراجعة').click();
    await page.locator('.seb-output').waitFor();
    assert.match(await page.locator('.seb-output').innerText(), new RegExp(name));
    await fits();
    console.log(width,file,name);
  }
  assert.deepEqual(outside,[]);
}, process.env.W?[+process.env.W]:undefined);
