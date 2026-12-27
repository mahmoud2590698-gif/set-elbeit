import assert from 'node:assert/strict';
import {enter,defaults} from './from-empty.mjs';
import {inApp} from './tool-browser.mjs';
import {extractRecipe,readVideo,youtubeId,mins} from '../src/shell/plus/recipes.mjs';
import {purchasePlan,swap,energy,classifySchool,quizPlan} from '../src/shell/plus/household.mjs';
import {run,educationCosts} from '../src/tool-engine.mjs';
import api from '../deploy/recipe-description/worker.js';

const desc='كيك البرتقال\nالمقادير:\nكوب دقيق\nبيضة\nالطريقة:\n1. نخلط المكونات\n2. نضعها في القالب';
const url='https://youtu.be/abcdefghij1?list=private';
assert.equal(extractRecipe(desc).steps,'نخلط المكونات\nنضعها في القالب');
assert.throws(()=>extractRecipe('المكونات\nكوب دقيق'));
assert.equal(youtubeId(url),'abcdefghij1');
assert.equal(youtubeId('https://youtube.com.example.net/watch?v=abcdefghij1'),null);
assert.equal(mins('PT1H20M10S'),'81');
const ld=JSON.stringify({'@graph':[{recipeIngredient:['واحد','اثنان'],recipeInstructions:[{itemListElement:[{text:'افردي'}]}]}]});
assert.equal(extractRecipe(ld).steps,'افردي');
const orig=globalThis.fetch;
try {
  const env={YOUTUBE_API_KEY:'test-only',APP_ORIGIN:'https://app.invalid'};
  assert.equal((await api.fetch(new Request('https://test.invalid/description'),env)).status,403);
  globalThis.fetch=async address=>{
    const u=new URL(address);
    if(u.host==='test.invalid'){
      assert.deepEqual([...u.searchParams.keys()],['id']);
      return api.fetch(new Request(u,{headers:{origin:env.APP_ORIGIN}}),env);
    }
    assert.equal(u.host,'www.googleapis.com');assert.equal(u.searchParams.get('id'),'abcdefghij1');
    return Response.json({items:[{snippet:{description:desc,title:'وصفة'},contentDetails:{duration:'PT12M'}}]});
  };
  const imported=await readVideo(url,'https://test.invalid/description');
  assert.equal(imported.mins,'12');assert.equal(imported.ings,'كوب دقيق\nبيضة');
} finally {globalThis.fetch=orig}
const base=run(61,defaults(61));
const order=swap('',1,9),swapped=run(61,{...defaults(61),dayOrder:order});
assert.equal(swapped[1].slice(10),base[9].slice(10));
assert.notEqual(swapped[31],base[31]);assert.notEqual(swapped[32],base[32]);
assert.deepEqual(run(61,{...defaults(61),dayOrder:swap(order,1,9)}),base);
assert.throws(()=>swap('',2,2));
assert.ok(purchasePlan({...defaults(44),supplies:'أ | 10000'}).at(-1).includes('خارج'));
assert.throws(()=>energy({devices:'س | 60 | 2 | 3'}));
assert.ok(classifySchool('واجب يوم الخميس ٣/١١')[0].times.includes('3/11'));
assert.ok(quizPlan(defaults(219)).at(-1).includes('فيزياء'));
assert.equal(educationCosts(defaults(228)).summaries.reduce((s,r)=>s+r.paid,0),105000);
assert.ok(run(5,defaults(5)).filter(l=>l.startsWith('•')).reduce((s,l)=>s+Number(l.match(/×(\d+)/)[1]),0)===10);
if(process.env.UNIT_ONLY)process.exit(0);
await inApp(async ({page,go,btn,fits,calc,width})=>{
  const panel=page.locator('[data-household]'), output=page.locator('.seb-output');
  const manual=async(id,patch={})=>{
    console.log(width,id);await go(id);await enter(page,id,patch);await calc.click();await output.waitFor();await fits();
  };
  await manual(5);assert.match(await output.innerText(),/قائمة شراء الأسبوع/);
  await manual(15);assert.match(await output.innerText(),/اقتراح المنيو القادم/);
  await go(25);await enter(page,25,{title:'',link:url,mins:'15',ings:'',steps:''});
  await page.locator('[data-recipe] textarea').fill(desc);
  await btn('استخراج المقادير والخطوات').click();await btn('استخدام الوصفة في الحقول').click();
  await calc.click();await output.waitFor();assert.match(await output.innerText(),/كيك البرتقال/);await fits();
  await manual(44);await panel.locator('textarea').fill('أرز | ١٠٠\nدقيق | ٢٠٠');
  await btn('توزيع المشتريات بعد الحساب').click();assert.match(await panel.innerText(),/الموزعة 300/);
  await manual(61);await panel.locator('select').nth(1).selectOption('9');
  await btn('تبديل الوجبات والمشتريات').click();assert.ok((await output.innerText()).includes(swapped[31]));
  await btn('حفظ على هذا الجهاز').click();await go(3);await go(61);await btn('استعادة المحفوظ').click();await calc.click();
  assert.ok((await output.innerText()).includes(swapped[31]));
  await manual(98);assert.match(await output.innerText(),/مخزون إضافي/);
  await manual(159);assert.match(await panel.innerText(),/★★★★★/);
  await manual(201,{text:'تسليم واجب بكرة الساعة ٨:٠٠\nشكرًا لكم'});assert.match(await panel.innerText(),/مهمة وموعد/);
  await manual(219);await btn('تحديد مواعيد الاختبارات والوحدات').click();assert.match(await panel.innerText(),/فيزياء/);
  await manual(228);await btn('حفظ على هذا الجهاز').click();
  await go(232);await btn('استيراد مدفوعات 228').click();await output.waitFor();
  assert.match(await output.innerText(),/إجمالي الأطفال 1050/);await fits();
  await manual(244);for(const el of (await panel.locator('select').all()).slice(1))await el.selectOption('نعم');
  assert.match(await panel.innerText(),/دعمًا محدد المدة/);
  await go(266);for(const el of (await panel.locator('input').all()).slice(0,5))await el.check();
  await btn('صياغة القواعد المختارة').click();await output.waitFor();assert.match(await output.innerText(),/نختار وقت الشاشة/);
  await go(424);await panel.locator('textarea').fill('إضاءة | ٦٠ | ٧ | ٤');
  await btn('مقارنة الأجهزة').click();assert.match(await panel.innerText(),/5\.4/);await fits();
},process.env.W?process.env.W.split(',').map(Number):[390,320,1280]);
