import assert from 'node:assert/strict';
import {inApp} from './tool-browser.mjs';
import {snap} from './capture-panel.mjs';
import {run} from '../src/tool-engine.mjs';
import {calendar,transferCrops,sales,saleState,planSales,inWindow,matches} from '../src/shell/plus/marketYear.mjs';
assert.equal(new Set(calendar.map(s=>s.name)).size,26);
assert.equal(matches('فاكهة','ابو سرة').length,1);
for(let m=1;m<=12;m++){
  const list=run(105,transferCrops({},m,calendar))[1].split(': ')[1].slice(0,-1).split('، ');
  for(const c of calendar){
    const covered=(m-c.start+12)%12<=(c.end-c.start+12)%12;
    assert.equal(covered,list.includes(c.name));assert.equal(inWindow(m,c.start,c.end),covered)
  }
}
const v=transferCrops({items:'مانجو | 8 | 9'},7,calendar);assert.ok(v.items.startsWith('مانجو | 8 | 9\n'));
assert.equal(v.items.split('\n').length,26);assert.equal(transferCrops(v,8,calendar).items,v.items);
assert.throws(()=>planSales({sales:sales[0].title+' | 2026-02-09 | 2026-03-09'},'2026-03-15'));
for(const s of sales){assert.equal(saleState(s,s.from),'جارية');assert.equal(saleState(s,s.until),'جارية');assert.equal(saleState(s,'2027-01-01'),'انتهت')}
await inApp(async({page,width,go,btn,fits})=>{
  const p=page.locator('[data-guides]'),out=page.locator('.seb-output'),table=page.locator('[data-row]'),input=p.locator('input');
  const external=[];page.on('request',req=>{if(/^https?:/.test(req.url())&&!req.url().startsWith('http://127.0.0.1:'))external.push(req.url())});
  async function open(n){console.log(width,n);await go(n);await p.waitFor();assert.equal(await out.count(),0);await fits()}
  async function result(re){await out.waitFor();assert.match((await out.innerText()).replace(/[\u2066-\u2069]/g,''),re);await fits()}
  await open(105);const months=p.locator('.seb-months button');assert.equal(await months.count(),12);
  await p.getByRole('button',{name:'فاكهة'}).click();await input.fill('يوسفي');await months.nth(6).click();
  const add=btn('إضافة الأصناف الظاهرة');assert.ok(await add.isDisabled());await months.first().click();
  assert.match(await p.innerText(),/ذروة التوريد/);await add.click();await result(/في الشهر 1: يوسفي/);
  await add.click();assert.equal(await table.count(),1);await input.fill('');await snap(p,'winter');
  await btn('إضافة التقويم كاملًا').click();await result(/خارج الموسم/);assert.equal(await table.count(),26);
  await open(114);const apply=btn('إضافة الموسمين وخطة الاستعداد');await input.fill('2026-03-19');await apply.click();await result(/جارية الآن.*2026-03-21/);
  await result(/2026-07-20/);await input.fill('2026-09-30');await apply.click();await result(/جارية الآن.*2026-09-30/);await snap(p,'extension');
  await input.fill('2027-08-03');await apply.click();await result(/انتهت في 2026-09-30/);
  assert.doesNotMatch(await out.innerText(),/جارية الآن/);
  assert.equal(await table.count(),2);assert.equal(await page.locator('[data-row2]').count(),3);
  assert.deepEqual(await p.locator('article a').evaluateAll(a=>a.map(v=>v.href.split('=')[1])),['7176','7227','7408','7476']);assert.deepEqual(external,[]);
},process.env.W?[+process.env.W]:undefined);
