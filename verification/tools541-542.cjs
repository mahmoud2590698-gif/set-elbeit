// e2e for tools 541 and 542 (ActivityLog): every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(4196);
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
for(const id of [541,542,557])for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:4196/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes}`,themes.length>=1&&themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of themes){await go();await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');const o=AR(await p.$eval('[data-out]',e=>e.textContent));
  const rowsData=await p.$$eval('[data-row]',els=>els.map(e=>[...e.querySelectorAll('input')].map(i=>i.value)));
  const asofV=await p.$eval('[aria-label="تاريخ اليوم"]',e=>e.value);const day=d=>Date.parse(d+'T00:00:00Z');
  const win=rowsData.filter(r=>day(asofV)-day(r[0])<(id===541?7:7)*864e5&&(id===541||day(asofV)-day(r[0])<=6*864e5));
  const mins=win.reduce((s,r)=>s+Number(r[1]),0),all=rowsData.reduce((s,r)=>s+Number(r[1]),0);
  if(id!==542){ck(T+` example: ${mins} min in ${win.length} days (7d), total ${all}`,new RegExp('آخر 7 أيام: '+mins+' دقيقة في '+win.length+' يوم').test(o)&&new RegExp('الإجمالي: '+all+' دقيقة في '+rowsData.length+' يوم').test(o));}
  else{const km=win.reduce((s,r)=>s+(Number(r[2])||0),0);ck(T+` example: ${mins} min, ${km} km`,o.includes(win.length+' يوم مشي - '+mins+' دقيقة - '+km+' كم'));
   await p.fill('[aria-label="الهدف الأسبوعي"]',String(mins));ck(T+' target = minutes shows done',/تم أو زاد/.test(await p.$eval('[data-out]',e=>e.textContent)));
   await p.fill('[aria-label="الهدف الأسبوعي"]',String(mins+40));ck(T+' target +40 shows 40 left',/باقي 40/.test(AR(await p.$eval('[data-out]',e=>e.textContent))));}
  ck(T+' week strip shows minutes on logged days',(await p.$$eval('.seb-week b',e=>e.map(x=>x.textContent).filter(Boolean))).length>=2);
  await p.fill('[data-row]:nth-child(1) [aria-label="الدقائق"]','700');ck(T+' 700 min rejected',!!(await p.$('[data-err]')));
  await p.fill('[data-row]:nth-child(1) [aria-label="الدقائق"]','٢٠');ck(T+' arabic digits accepted',!(await p.$('[data-err]')));
  await p.fill('[data-row]:nth-child(1) [aria-label="التاريخ"]','2030-01-01');ck(T+' future date rejected',!!(await p.$('[data-err]')));
  if(id!==542){await p.fill('[data-row]:nth-child(1) [aria-label="التاريخ"]',rowsData[1][0]);ck(T+' duplicate date rejected',!!(await p.$('[data-err]')));}
  await p.click('[data-row]:nth-child(1) [data-del]');ck(T+' delete clears error',!(await p.$('[data-err]')));
  await p.fill('[aria-label="تاريخ اليوم"]','2026-11-28');const n=(await p.$$('[data-row]')).length;await p.click('[data-today]');await p.click('[data-today]');ck(T+' today button adds once',(await p.$$('[data-row]')).length===n+1);
  ck(T+' blank minutes row no error',!(await p.$('[data-err]')));
  ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
 ck(`${id} ${tag} per-audience heads`,heads.size===themes.length);ck(`${id} ${tag} no js errors`,errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
