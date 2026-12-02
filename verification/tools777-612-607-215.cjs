// e2e for tools 714, 533, 677: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(4200);
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

for(const id of [777,612,607,215])for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:4200/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 const state=()=>p.$$eval('[data-row]',els=>els.map(e=>({n:e.querySelector('[aria-label="الاسم"]').value,d:e.querySelector('[aria-label="التاريخ"]').value,y:e.querySelector('[data-check]').getAttribute('aria-checked')==='true'})));
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes} (0 = single audience, default copy)`,themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of (themes.length?themes:['default'])){await go();if(t!=='default')await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');let o=AR(await p.$eval('[data-out]',e=>e.textContent));
  let rs=await state();const n=rs.length,dn=rs.filter(r=>r.y).length;
  const EXP={777:(d,n)=>`جهزتِ ${d} من ${n}`,612:(d,n)=>`لم تتم ${n-d} من ${n}`,607:(d,n)=>`لم تُشترَ ${n-d} من ${n}`,215:(d,n)=>`باقي ${n-d} من ${n}`};const first=EXP[id](dn,n);
  ck(T+` example: ${first}`,o.includes(first));
  const un=rs.find(r=>!r.y);await p.click('[data-row] [data-check]:not(.sel)');
  o=AR(await p.$eval('[data-out]',e=>e.textContent));const d2=dn+1;
  ck(T+' tick updates count',o.includes(EXP[id](d2,n)));
  ck(T+' progress bar shows',(await p.$eval('.seb-steps-bar i',e=>e.dataset.done))===String(d2));
  await p.click('[data-row] [data-check].sel');
  await p.fill('[data-row]:nth-child(1) [aria-label="التاريخ"]','2030-13-45');ck(T+' bad date rejected',!!(await p.$('[data-err]')));
  await p.fill('[data-row]:nth-child(1) [aria-label="التاريخ"]','2026-11-20');ck(T+' fix date clears error',!(await p.$('[data-err]')));
  if(false){const lab=await p.$eval('[data-tool] label:nth-of-type(2) input',e=>e.getAttribute('aria-label'));await p.fill(`[aria-label="${lab}"]`,'bad');ck(T+' bad target date rejected',!!(await p.$('[data-err]')));await p.fill(`[aria-label="${lab}"]`,'2026-12-20');ck(T+' fixed target ok',!(await p.$('[data-err]')));}
  await p.click('[data-add]');ck(T+' new blank step: no error',!(await p.$('[data-err]'))&&(await state()).length===n+1);
  await p.click(`[data-row]:nth-child(${n+1}) [data-del]`);ck(T+' delete step',(await state()).length===n);
  ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
 ck(`${id} ${tag} per-audience heads`,heads.size===Math.max(1,themes.length));ck(`${id} ${tag} no js errors`,errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
