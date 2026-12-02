// e2e for tools 128 and 130 (MonthTools): three themes each, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(4197);
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
for(const id of [128,130])for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:4197/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));ck(`${id} ${tag} themes`,themes.join()==='college,bride,housewife');
 const heads=new Set();
 for(const t of themes){await go();await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  if(id===128){
   ck(T+' nothing shown before input',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
   await p.click('[data-add]');await p.fill('[data-row]:nth-child(2) input[aria-label="اسم البند"]','أكل');await p.fill('[data-row]:nth-child(2) input[aria-label="الشهر السابق"]','3000');await p.fill('[data-row]:nth-child(2) input[aria-label="الشهر الحالي"]','3300');
   await p.click('[data-add]');await p.fill('[data-row]:nth-child(3) input[aria-label="اسم البند"]','فواتير');await p.fill('[data-row]:nth-child(3) input[aria-label="الشهر السابق"]','1000');await p.fill('[data-row]:nth-child(3) input[aria-label="الشهر الحالي"]','900');
   const o=AR(await p.$eval('[data-out]',e=>e.textContent));
   ck(T+' total 4200 up 200',/الإجمالي: 4200\.00، زيادة 200\.00/.test(o));ck(T+' biggest up أكل 300',/أكبر زيادة: أكل بمقدار 300\.00/.test(o));ck(T+' biggest down فواتير 100',/أكبر انخفاض: فواتير بمقدار 100\.00/.test(o));
   ck(T+' row deltas shown',(await p.$$('[data-delta]')).length===2);
   await p.fill('[data-row]:nth-child(3) input[aria-label="الشهر الحالي"]','٩٥٠');ck(T+' arabic digits accepted',!(await p.$('[data-err]')));
   await p.fill('[data-row]:nth-child(3) input[aria-label="الشهر الحالي"]','xx');ck(T+' bad amount error',!!(await p.$('[data-err]')));
   await p.click('[data-row]:nth-child(3) [data-del]');ck(T+' delete clears error',!(await p.$('[data-err]'))&&(await p.$$('[data-row]')).length===1);
   await p.click('[data-ex]');ck(T+' example fills',/الإجمالي/.test(await p.$eval('[data-out]',e=>e.textContent)));
   await p.click('[data-chip]');ck(T+' chip adds blank row without error',!(await p.$('[data-err]')));
  } else {
   await p.click('[data-ex]');const o=AR(await p.$eval('[data-out]',e=>e.textContent));
   ck(T+' example base lowest',/أقل دخل أدخلتيه: (8000|2500|4000)\.00/.test(o));
   ck(T+' lowest month marked',(await p.$$('.seb-base-bar.min')).length===1);
   await p.click('[data-add]');ck(T+' blank month ignored (no error)',!(await p.$('[data-err]')));
   await p.fill('[data-row]:last-child input','1000');ck(T+' new lowest = 1000',/أقل دخل أدخلتيه: 1000\.00/.test(AR(await p.$eval('[data-out]',e=>e.textContent))));
   await p.fill('.seb-env > label input','500');ck(T+' current below base warns',/أقل من الأساس/.test(await p.$eval('[data-out]',e=>e.textContent)));
   await p.fill('[data-row]:last-child input','abc');ck(T+' bad past income error',!!(await p.$('[data-err]')));
   await p.click('[data-row]:last-child [data-del]');ck(T+' delete clears error',!(await p.$('[data-err]')));
   ck(T+' no-guarantee line',/لا ضمان/.test(await p.$eval('[data-out]',e=>e.textContent)));
  }
  ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
 ck(`${id} ${tag} per-audience heads`,heads.size===3);ck(`${id} ${tag} no js errors`,errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
