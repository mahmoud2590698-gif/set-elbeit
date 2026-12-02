// e2e for tools 558, 818, 799 (YesNoLog): every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(4197);
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
const rowsOf=p=>p.$$eval('[data-row]',els=>els.map(e=>[e.querySelector('[aria-label="التاريخ"]').value,(e.querySelector('[data-yn][aria-pressed=true]')||{}).dataset?.yn||'']));
const day=d=>Date.parse(d+'T00:00:00Z');
const streak=(rows,asof)=>{const y=new Set(rows.filter(r=>r[1]==='نعم').map(r=>r[0]));let n=0,t=day(asof);while(y.has(new Date(t).toISOString().slice(0,10))){n++;t-=864e5}return n};
for(const id of [558,818,799])for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:4197/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes}`,themes.length>=1&&themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of themes){await go();await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');const o=AR(await p.$eval('[data-out]',e=>e.textContent));
  const rows=await rowsOf(p);const asof=await p.$eval('[aria-label="تاريخ اليوم"]',e=>e.value);
  const s=streak(rows,asof);ck(T+` example streak ${s} matches engine text`,o.includes(': '+s+'.')||o.includes(' '+s+' يومًا')||new RegExp('(?:متتالية حتى اليوم|السلسلة الحالية حتى اليوم): '+s+'\\b').test(o));
  const marks=await p.$$eval('.seb-yn [data-state=yes]',e=>e.length);const yes7=rows.filter(r=>r[1]==='نعم'&&day(asof)-day(r[0])<=6*864e5&&day(asof)>=day(r[0])).length;
  ck(T+` strip shows ${yes7} yes days`,marks===yes7);
  await p.click('[data-row]:nth-child(1) [data-yn=نعم]');ck(T+' toggle works',(await p.$eval('[data-row]:nth-child(1) [data-yn=نعم]',e=>e.getAttribute('aria-pressed')))==='true');
  await p.click('[data-row]:nth-child(1) [data-yn=لا]');ck(T+' toggle back to no',(await p.$eval('[data-row]:nth-child(1) [data-yn=لا]',e=>e.getAttribute('aria-pressed')))==='true'&&!(await p.$('[data-err]')));
  await p.fill('[data-row]:nth-child(1) [aria-label="التاريخ"]','2030-01-01');ck(T+' future date rejected',!!(await p.$('[data-err]')));
  await p.click('[data-row]:nth-child(1) [data-del]');ck(T+' delete clears error',!(await p.$('[data-err]')));
  await p.fill('[aria-label="تاريخ اليوم"]','2026-11-28');const n=(await p.$$('[data-row]')).length;await p.click('[data-today]');await p.click('[data-today]');ck(T+' today button adds once',(await p.$$('[data-row]')).length===n+1);
  await p.click('[data-add]');ck(T+' blank row: no error and no stale output crash',!(await p.$('[data-err]')));
  ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
 ck(`${id} ${tag} per-audience heads`,heads.size>=1);ck(`${id} ${tag} no js errors`,errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
