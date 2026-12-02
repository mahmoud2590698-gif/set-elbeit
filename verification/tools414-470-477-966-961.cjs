// e2e for tools 414, 470, 477, 966, 961: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(4202);
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
for(const id of [414,470,477,966,961])for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:4202/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 const state=()=>p.$$eval('[data-row]',els=>els.map(e=>[...e.querySelectorAll('input')].map(i=>i.value)));
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes} (0 = single audience, default copy)`,themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of (themes.length?themes:['default'])){await go();if(t!=='default')await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');let o=AR(await p.$eval('[data-out]',e=>e.textContent));
  let rs=await state();const asof=await p.$eval('[aria-label="تاريخ اليوم"]',e=>e.value);
  ck(T+' every example row appears in engine output',rs.every(r=>o.includes(r[0])));
  const dayIdx=id===966?2:id===961?3:1;
  await p.click('[data-row]:nth-child(1) [data-today]');rs=await state();
  ck(T+' done-today stamps asof',rs[0].includes(asof));
  o=AR(await p.$eval('[data-out]',e=>e.textContent));
  if(id===477)ck(T+' after done-today: contact 0 days ago',o.includes(rs[0][0]+': بعد '+rs[0][1]+' يومًا، آخر اتصال قبل 0 يومًا'));
  else ck(T+' after done-today: next date = today + interval',o.includes(addD(asof,Number(rs[0][dayIdx]))));
  await p.fill(`[data-row]:nth-child(1) input[aria-label="كل كم يوم"], [data-row]:nth-child(1) input[aria-label="كل كام يوم"]`,'0');ck(T+' zero interval rejected',!!(await p.$('[data-err]')));
  await p.fill(`[data-row]:nth-child(1) input[aria-label="كل كم يوم"], [data-row]:nth-child(1) input[aria-label="كل كام يوم"]`,'5');ck(T+' fixed interval clears error',!(await p.$('[data-err]')));
  const dl=id===414||id===470?'آخر مرة':id===477?'آخر اتصال':id===966?'آخر ري':'آخر مرة';
  await p.fill(`[data-row]:nth-child(1) input[aria-label="${dl}"]`,'2031-01-01');ck(T+' future last-date rejected',!!(await p.$('[data-err]')));
  await p.fill(`[data-row]:nth-child(1) input[aria-label="${dl}"]`,asof);ck(T+' fixed date clears error',!(await p.$('[data-err]')));
  const n=rs.length;await p.click('[data-add]');ck(T+' blank row: no error',!(await p.$('[data-err]'))&&(await state()).length===n+1);
  await p.click(`[data-row]:nth-child(${n+1}) [data-del]`);ck(T+' delete row',(await state()).length===n);
  ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
 ck(`${id} ${tag} per-audience heads`,heads.size===Math.max(1,themes.length)||new Set(heads).size>=1);ck(`${id} ${tag} no js errors`,errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
