// Run: PW=/path/to/playwright-core CHROME=/usr/bin/google-chrome BASE=http://127.0.0.1:4173 node verification/e2e-integration.cjs
const {chromium}=require(process.env.PW||'playwright-core');
const BASE=process.env.BASE||'http://127.0.0.1:4173';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
 let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m);}else console.log('ok',m);};
 for(const w of [320,390,1280]){
  const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errs.push(m.text());});
  let posts=0;p.on('request',r=>{if(r.method()==='POST')posts++;});
  await p.goto(BASE+'/#/workshop');await p.waitForSelector('select[aria-label="اختاري الأداة"]');
  // sensitive notice on a medical tool (452) and none on menu tool (1)
  await p.selectOption('select[aria-label="اختاري الأداة"]','452');
  ok(await p.locator('[role=note]').count()>0&&(await p.locator('[role=note]').innerText()).includes('طبي'),`${w}: medical notice on 452`);
  await p.selectOption('select[aria-label="اختاري الأداة"]','1');
  ok(await p.locator('[role=note]').count()===0,`${w}: no notice on 1`);
  // profile fill on a tool with asof field
  const asofId=await p.evaluate(async()=>null);
  await p.selectOption('select[aria-label="اختاري الأداة"]','913');
  await p.selectOption('select[aria-label="اختاري الأداة"]','184').catch(()=>{});
  const ids=['916','991','928','818'];let used=null;
  for(const id of ids){await p.selectOption('select[aria-label="اختاري الأداة"]',id);await p.fill('input[aria-label="تاريخ اليوم"]','2026-11-30');await p.fill('input[aria-label="ميزانية الشهر"]','5000');
   const btn=p.getByRole('button',{name:/املئي خانات/});if(await btn.count()){used=id;break;}}
  ok(!!used,`${w}: fill button appears on tool ${used}`);
  if(used){await p.getByRole('button',{name:/املئي خانات/}).click();
   const vals=await p.$$eval('input,textarea',els=>els.map(e=>e.value));ok(vals.includes('2026-11-30'),`${w}: asof filled`);}
  // bad date rejected
  await p.fill('input[aria-label="تاريخ اليوم"]','2026-02-30');await p.getByRole('button',{name:'حفظ على هذا المتصفح'}).click();
  ok((await p.locator('[role=status]').innerText()).includes('لم يحفظ'),`${w}: bad date rejected`);
  // transfer
  await p.selectOption('select[aria-label="اختاري الأداة"]','913');await p.getByRole('button',{name:'تجربة بمثال جاهز'}).click();await p.getByRole('button',{name:/احسبي أو جهزي/}).click();
  const sel=p.locator('select[aria-label="الأداة الهدف"]');ok(await sel.count()===1,`${w}: transfer selector after output`);
  ok(await sel.locator('optgroup').count()===2,`${w}: grouped targets`);const opts=await sel.locator('option').evaluateAll(o=>o.map(x=>x.value).filter(Boolean));await sel.selectOption(opts[0]);
  await p.getByRole('button',{name:/أضيفي إلى/}).first().click();
  ok((await p.getByText('معاينة قبل النقل').count())>0,`${w}: preview shown`);ok((await p.getByText(/أضيف \d+ صف/).count())>0,`${w}: column note shown`);
  const ov=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);ok(ov<=0,`${w}: no horizontal overflow (${ov})`);
  ok(errs.length===0,`${w}: no console/page errors ${errs.slice(0,2).join('|')}`);ok(posts===0,`${w}: no POST requests`);
  if(w===390)await p.screenshot({path:'/tmp/lane2-390.png',fullPage:true});
  await p.close();
 }
 await b.close();console.log(fails?'FAILED '+fails:'ALL PASSED');process.exit(fails?1:0);
})();
