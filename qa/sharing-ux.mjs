import {inApp} from './tool-browser.mjs';
import {enter} from './from-empty.mjs';
import {stamp} from '../src/shell/plus/schedules.mjs';
import assert from 'node:assert/strict';

await inApp(async({page,go,btn,width})=>{
  const origin=new URL(page.url()).origin;

  await page.route('**/api/album', async route=>{
    if(route.request().method()==='HEAD') await new Promise(r=>setTimeout(r,900));
    await route.continue();
  });
  await go(632);
  await page.locator('[data-album-wait]').waitFor();
  assert.equal(await page.locator('[data-album-local]').count(),0);
  assert.equal(await page.getByText(/يحتاج خادمًا مستضافًا/).count(),0);
  await page.locator('[data-album]').waitFor();
  await page.unroute('**/api/album');

  const invite='a'.repeat(48);
  await page.goto(origin+'/#/');
  await page.locator('.seb-hero h1').waitFor();
  await page.evaluate(hash=>{location.hash=hash}, '#/album/'+invite);
  await page.locator('[data-guest]').waitFor();
  assert.equal(await page.getByText('الصفحة غير موجودة').count(),0);
  assert.match(await page.locator('h1').innerText(),/شاركي صور الفرح/);

  await page.route('**/api/menu', async route=>{
    if(route.request().method()==='HEAD') await new Promise(r=>setTimeout(r,900));
    await route.continue();
  });
  await go(683);
  await page.locator('[data-menu-wait]').waitFor();
  assert.equal(await page.locator('[data-menu-local]').count(),0);
  await page.locator('[data-exchange="683"]').waitFor();
  await page.locator('[data-menu-wait]').waitFor({state:'detached'});
  assert.equal(await page.locator('[data-menu-local]').count(),0);
  await page.unroute('**/api/menu');

  const panel=page.locator('[data-exchange]');
  await panel.getByLabel('اسم مستعار للمستلمة').fill('تجربة');
  const now=new Date();
  await enter(page,683,{week:'المنيو',menu:'A | صنف أ | 10 | 4\nB | صنف ب | 12 | 3',cutoff:stamp(new Date(+now+86400000)),orders:'',asof:stamp(now)});
  await btn('إنشاء رابط للمراجعة').click();
  await btn('تفعيل الاستقبال المباشر').click();
  await btn('فحص وصول الطلب').waitFor();
  const link=await panel.locator('[data-share-url]').inputValue();
  const guest=await page.context().browser().newPage({viewport:{width,height:844}});
  try{
    await guest.goto(link);
    await guest.locator('[data-guest] input').first().fill('2');
    await guest.getByText('إرسال الطلب مباشرة').click();
    await guest.getByText(/وصل الطلب للخادم/).waitFor({timeout:6000});
    await page.getByText(/وصلت الكميات/).waitFor({timeout:12000});
    assert.equal(await btn('فحص وصول الطلب').count(),1);
  }finally{await guest.close()}
});
