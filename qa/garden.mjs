import assert from 'node:assert/strict';
import {defaults,enter} from './from-empty.mjs';
import {inApp} from './tool-browser.mjs';
import {growWeeks,profiles,seasons,inspectEvery,problems,potSchedule,pots,safeGuide} from '../src/shell/plus/garden.mjs';
import {proposals} from '../src/shell/plus/schedules.mjs';
const plant=profiles[2].name;
assert.equal(inspectEvery(plant,11,seasons[0]),2);
assert.equal(inspectEvery(plant,32,seasons[3]),6);
assert.throws(()=>inspectEvery(plant,0,seasons[2]));
assert.throws(()=>pots({pots:'[{"name":"خطأ"}]'}));
assert.ok(problems('ذبول','مبللة')[0].includes('الجذور'));
assert.ok(problems('عرض مختلف')[0].includes('خارج نطاق'));
assert.ok(problems('خيوط كالعنكبوت')[0].includes('الأكاروس'));
assert.equal(growWeeks(defaults(968))[0].list.at(-1).start,'2026-11-24');
assert.equal(safeGuide.filter(r=>r[2]==='آمنة').length,2);
const v={pots:JSON.stringify([{name:'أ',kind:plant,season:seasons[0],last:'2026-12-29',size:10,every:2}]),watchStart:'2026-12-30'};
assert.deepEqual(potSchedule(v).filter(s=>s.names.length).map(s=>s.date),['2026-12-31','2027-01-02','2027-01-04']);
assert.equal(proposals(966,v,[]).length,3);
await inApp(async({page,width,go,btn,calc,fits})=>{
  const p=page.locator('[data-garden]'),out=page.locator('.seb-output');
  const field=n=>p.getByLabel(n);
  const manual=async(id,extra={})=>{console.log(width,id);await go(id);await enter(page,id,extra);await calc.click();await out.waitFor();await fits()};
  await page.clock.setFixedTime('2026-12-27T08:00:00');
  for(const n of [966,980]){
    console.log(width,n);await go(n);
    await field('نوع النبات').selectOption(plant);await field('قطر الأصيص بالسنتيمتر').fill('11');
    await field('بداية أسبوع الفحص').fill('2026-12-30');await field('آخر ري للأصيص').fill('2026-12-29');
    assert.equal(await field('فاصل الفحص بالأيام').getAttribute('placeholder'),'2');
    await btn('إضافة الأصيص للأسبوع').click();await p.locator('[data-pot]').waitFor();
    assert.match(await p.locator('[data-week]').innerText(),/2027-01-02 · صبار/);
    await field('الفصل والظروف').selectOption(seasons[3]);await field('اسم الأصيص').fill('الأصيص الكبير');
    await field('قطر الأصيص بالسنتيمتر').fill('32');await btn('إضافة الأصيص للأسبوع').click();assert.equal(await p.locator('[data-pot]').count(),2);
    assert.match(await p.locator('[data-week]').innerText(),/2027-01-04 · صبار.*الأصيص الكبير/);await fits();
    if(n===966){
      assert.equal(await page.locator('[data-suggestions] option').count(),4);
      await btn('تفعيل التذكير').click();await page.locator('[data-active-alarm]').waitFor();await btn('إلغاء التذكير').click();
    }
    await btn('حفظ على هذا الجهاز').click();await go(3);await go(n);await btn('استعادة المحفوظ').click();
    assert.equal(await p.locator('[data-pot]').count(),2);await btn('إزالة الأصيص الكبير من الخطة').click();
    assert.equal(await p.locator('[data-pot]').count(),1);
  }
  await manual(968);await p.locator('summary').first().click();assert.equal(await p.locator('details').first().locator('input').count(),6);
  await p.locator('input').first().check();await fits();
  await manual(969);assert.equal(await p.locator('[data-observation]').count(),3);await p.locator('select').first().selectOption('جافة');
  assert.match(await p.innerText(),/الجفاف/);await fits();
  await go(971);await enter(page,971,{plants:''});await btn('إضافة البوتس الذهبي').click();await out.waitFor();
  assert.match(await out.innerText(),/البوتس الذهبي/);await field('مكان النبتة عند إضافتها').selectOption('بعيد');await btn('إضافة سرخس بوسطن').click();
  assert.match(await out.innerText(),/سرخس بوسطن/);assert.equal(await p.locator('a').count(),8);await fits();
  await manual(976);await field('التربة عند الفحص').selectOption('مبللة');assert.match(await p.innerText(),/تعفن/);await fits();
  await manual(979);await field('الشهر الميلادي').selectOption('10');assert.match(await p.locator('[data-crops]').innerText(),/بسلة/);
  await field('ظروف الموسم').selectOption('دافئ بلا صقيع');assert.match(await p.locator('[data-crops]').innerText(),/لا يضم/);
  await field('الشهر الميلادي').selectOption('8');assert.match(await p.locator('[data-crops]').innerText(),/لوبيا/);await fits();
},process.env.W?[+process.env.W]:undefined);
