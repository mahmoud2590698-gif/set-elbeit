import {strict as assert} from 'node:assert';
import {inApp} from './tool-browser.mjs';
import {snap} from './capture-panel.mjs';
import {pharmacies,hospitals,readPoint,nearest,storeContact,confirmation,distance} from '../src/shell/plus/nearby.mjs';
assert.equal(pharmacies.length,59);assert.equal(hospitals.length,4);
for(const sites of [pharmacies,hospitals]){
  assert.equal(new Set(sites.map(s=>s.name)).size,sites.length);
  for(const point of sites){
    for(const url of [point.contact,point.pointRef])assert.equal(new URL(url).protocol,'https:');
    assert.match(point.phone,/^\d{5}$/);
    const sorted=nearest(sites,readPoint(point.lat,point.lng));
    assert.equal(sorted[0].name,point.name);assert.equal(sorted[0].km,0);
    for(const [i,s] of sorted.entries()){
      assert.equal(s.km,distance(point,s));assert.equal(s.km,distance(s,point));if(i)assert.ok(s.km>=sorted[i-1].km);
    }
  }
}
assert.ok(Math.abs(distance({lat:30,lng:31},{lat:31,lng:31})-111.195)<.005);
assert.equal(confirmation({at:10,until:20,available:true},20),'غير مؤكدة');
assert.equal(confirmation({at:10,until:20,available:true},9),'غير مؤكدة');
assert.throws(()=>readPoint('','30'));assert.throws(()=>readPoint('0','0'));
assert.throws(()=>storeContact(896,{rows:pharmacies[0].name+' | 000000 | نعم | -'},pharmacies[0]));
await inApp(async({page,width,btn,go,fits})=>{
  const p=page.locator('[data-guides]'),out=page.locator('.seb-output'),spots=p.locator('[data-spot]'),first=spots.first();
  const status=p.locator('[role=status]').first(),geo=btn('استخدام موقعي مرة واحدة'),clear=btn('مسح نقطة البحث');
  const attempted=[];page.on('request',req=>{if(/^https?:/.test(req.url())&&!req.url().startsWith('http://127.0.0.1:'))attempted.push(req.url())});
  const privatePoint={latitude:29.98267175,longitude:31.23113718,accuracy:60};
  await page.context().setGeolocation(privatePoint);
  await page.context().grantPermissions([]);
  async function open(n){
    console.log(width,n);await go(n);await p.waitFor();assert.equal(await out.count(),0);
    assert.equal(await p.locator('.seb-distance').count(),0);await fits()
  }
  async function privacy(){
    const storage=await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage,location.href]));
    const recorded=await page.locator('.seb-env input').evaluateAll(a=>a.map(i=>i.value));
    const links=await p.locator('a').evaluateAll(a=>a.map(i=>i.href));
    assert.doesNotMatch(JSON.stringify([storage,recorded,links,await out.innerText()]),/29\.98267175|31\.23113718/);
    assert.deepEqual(attempted,[]);
  }
  await open(896);await geo.click();await status.getByText(/تعذّر/).waitFor();
  await p.locator('select').last().selectOption('سيف');assert.equal(await spots.count(),2);
  const search=p.locator('[type=search]');await search.fill('المقطم');assert.equal(await spots.count(),1);
  await p.locator('summary').first().click();const coords=p.locator('[inputmode=decimal]');
  await coords.first().fill('٠');await coords.last().fill('٣١');await btn('رتّبي حسب المسافة').click();assert.match(await status.innerText(),/خارج نطاق/);
  await coords.first().fill('٣٠٫٠٤٥٩٢');await coords.last().fill('٣١٫٣٤٧٩٨');await btn('رتّبي حسب المسافة').click();
  assert.match(await first.innerText(),/ذاكر حسين/);assert.equal(await coords.first().inputValue(),'');
  await first.locator('summary').click();await btn('متاحة').click();await p.locator('[type=checkbox]').check();assert.equal(await spots.count(),1);
  await first.getByText('إضافة للدفتر',{exact:true}).click();await out.waitFor();assert.match(await out.innerText(),/19600/);
  assert.match(await out.innerText(),/غير معروف/);
  await clear.click();assert.equal(await p.locator('.seb-distance').count(),0);assert.equal(await p.locator('[type=checkbox]').isChecked(),false);
  await page.context().grantPermissions(['geolocation']);await geo.click();await first.locator('.seb-distance').waitFor();
  await first.getByText('إضافة للدفتر',{exact:true}).click();await privacy();await fits();
  await p.locator('summary').first().click();await snap(first,'pharmacy');
  assert.equal(await first.locator('a[href^="tel:"]').getAttribute('href'),'tel:'+nearest(pharmacies,readPoint(privatePoint.latitude,privatePoint.longitude))[0].phone);
  await open(933);await geo.click();await first.locator('.seb-distance').waitFor();assert.match(await first.innerText(),/النيل بدراوي/);
  assert.match(await first.innerText(),/غير مؤكدة/);await snap(first,'hospital');
  await first.locator('summary').click();await btn('غير متاحة').click();
  await p.locator('[type=checkbox]').check();assert.equal(await spots.count(),0);await p.locator('[type=checkbox]').uncheck();
  const save=first.getByText('إضافة للدفتر',{exact:true});await save.click();await out.waitFor();await save.click();assert.equal(await page.locator('[data-row]').count(),1);
  assert.match(await out.innerText(),/دون تأكيد مناوبة/);await privacy();await fits();
  await clear.click();await geo.click();await first.locator('.seb-distance').waitFor();assert.match(await first.innerText(),/غير مؤكدة/);
  await first.locator('summary').evaluate(el=>{el.parentElement.open=true});
  await first.getByRole('button',{name:'متاحة',exact:true}).click();
  await p.locator('[type=checkbox]').check();assert.equal(await spots.count(),1);
  await page.evaluate(()=>{
    const now=Date.now;window.restoreTime=()=>{Date.now=now};
    Date.now=()=>now()+900001;document.dispatchEvent(new Event('visibilitychange'));
  });
  await spots.first().waitFor({state:'detached'});
  await p.locator('[type=checkbox]').uncheck();
  assert.match(await first.locator('[data-state]').innerText(),/غير مؤكدة/);
  await page.evaluate(()=>window.restoreTime());
  await page.context().setGeolocation({latitude:24,longitude:32});await geo.click();await p.getByRole('alert').waitFor();await fits();
  await page.evaluate(()=>{navigator.geolocation.getCurrentPosition=success=>{window.late=success}});
  await geo.click();await btn('تجاهل طلب الموقع').click();
  await page.evaluate(async coords=>{window.late({coords});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},privatePoint);
  assert.equal(await p.locator('.seb-distance').count(),0);await privacy();
},process.env.W?[+process.env.W]:undefined);
