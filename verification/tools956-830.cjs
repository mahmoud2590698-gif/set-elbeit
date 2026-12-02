// e2e for tools 956, 830: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(4198);
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const day=d=>Date.parse(d+'T00:00:00Z');
for(const id of [956,830])for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:4198/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes}`,themes.length>=1&&themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of themes){await go();await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');const o=AR(await p.$eval('[data-out]',e=>e.textContent));
  const asof=await p.$eval('[aria-label="تاريخ اليوم"]',e=>e.value);
  if(id===956){
   const rows=await p.$$eval('[data-row]',els=>els.map(e=>[e.querySelector('[aria-label="التاريخ"]').value,e.querySelector('[aria-label="العادة"]').value,(e.querySelector('[data-yn][aria-pressed=true]')||{}).dataset?.yn||'']));
   const habits=[...new Set(rows.map(r=>r[1]))];
   ck(T+' per-habit yes counts match rows',habits.every(h=>o.includes(h+': '+rows.filter(r=>r[1]===h&&r[2]==='نعم').length+' يومًا مسجلًا بنعم')));
   await p.fill('[data-row]:nth-child(1) [aria-label="التاريخ"]','2030-01-01');ck(T+' future date rejected',!!(await p.$('[data-err]')));
   await p.click('[data-row]:nth-child(1) [data-del]');ck(T+' delete clears error',!(await p.$('[data-err]')));
   await p.click('[data-add]');ck(T+' blank row no error',!(await p.$('[data-err]')));
   await p.fill('[aria-label="تاريخ اليوم"]','2026-11-28');const n=(await p.$$('[data-row]')).length;await p.click('[data-today]');await p.click('[data-today]');ck(T+' today button adds once',(await p.$$('[data-row]')).length===n+1);
  } else {
   const start=await p.$eval('[aria-label="أول يوم"]',e=>e.value);
   const past=(day(asof)-day(start))/864e5+1;
   const yes=await p.$$eval('[data-cell][data-state=yes]',e=>e.length);
   ck(T+` example: ${yes} of ${past} days from grid`,o.includes('فعلتِها '+yes+' من '+past+' يومًا مضت'));
   ck(T+' 30 cells',(await p.$$('[data-cell]')).length===30);
   ck(T+' future cells disabled',(await p.$$eval('[data-cell]',e=>e.filter(x=>x.disabled).length))===30-past);
   await p.click('[data-cell="2026-11-04"]');ck(T+' tap 1 = yes',(await p.$eval('[data-cell="2026-11-04"]',e=>e.dataset.state))==='yes'&&AR(await p.$eval('[data-out]',e=>e.textContent)).includes('فعلتِها '+(yes+1)+' من'));
   await p.click('[data-cell="2026-11-04"]');ck(T+' tap 2 = no',(await p.$eval('[data-cell="2026-11-04"]',e=>e.dataset.state))==='no');
   await p.click('[data-cell="2026-11-04"]');ck(T+' tap 3 = cleared',(await p.$eval('[data-cell="2026-11-04"]',e=>e.dataset.state))==='');
   await p.fill('[aria-label="أول يوم"]','2026-11-10');ck(T+' start moved: grid re-dated',(await p.$eval('[data-cell]:first-child',e=>e.dataset.cell))==='2026-11-10');
   await p.click('[data-clear]');ck(T+' clear removes output',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  }
  ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
 ck(`${id} ${tag} per-audience heads`,heads.size===themes.length);ck(`${id} ${tag} no js errors`,errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
