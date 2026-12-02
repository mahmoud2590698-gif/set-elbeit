// e2e for tools 192, 964, 905, 461, 764, 409, 482: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(4205);
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const nextOcc=(orig,asof)=>{const [y0,m,d]=orig.split('-').map(Number);let y=Number(asof.slice(0,4));let c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(c<asof){y++;c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}return [c,y-y0]};
const DI={192:2,964:2,905:3,461:1,764:3,409:2,482:0};
const EXP={
 192:(r,a)=>r[0]+': '+r[1]+' - آخر مرة '+r[2]+'، '+(r[3]==='-'?'لا موعد مسجل':'القادم '+r[3]),
 964:(r,a)=>r[0]+' - '+r[1]+': آخر مرة '+r[2]+'،',
 905:(r,a)=>r[0]+' - '+r[1]+' رقم '+r[2]+':',
 461:(r,a)=>r[0]+': آخر زيارة قبل',
 764:(r,a)=>r[0]+': '+r[1]+' شهريًا، آخر دفعة '+r[3],
 409:(r,a)=>r[0]+':',
 482:(r,a)=>r[0]+' '+r[1]+' '+r[2]+': '+r[3],
};
for(const id of [192,964,905,461,764,409,482])for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:4205/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 const state=()=>p.$$eval('[data-row]',els=>els.map(e=>[...e.querySelectorAll('input')].map(i=>i.value)));
 const inp=(r,k)=>`[data-row]:nth-child(${r}) input:nth-of-type(${k})`;
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes} (0 = single audience, default copy)`,themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of (themes.length?themes:['default'])){await go();if(t!=='default')await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');let o=AR(await p.$eval('[data-out]',e=>e.textContent));
  let rs=await state();const asof=await p.$eval('[aria-label="تاريخ اليوم"]',e=>e.value);
  ck(T+' every example row appears with its own details in engine output',rs.every(r=>o.includes(EXP[id](r,asof)))&&(id!==764||o.includes('إجمالي الشهري '+rs.reduce((t,r)=>t+Number(r[1]),0))));
  const di=DI[id]+1;await p.fill(inp(1,di),'2026-13-45');ck(T+' bad date rejected',!!(await p.$('[data-err]')));
  await p.fill(inp(1,di),rs[0][DI[id]]);ck(T+' fixed date clears error',!(await p.$('[data-err]')));
  const n=rs.length;await p.click('[data-add]');ck(T+' blank row: no error',!(await p.$('[data-err]'))&&(await state()).length===n+1);
  await p.click(`[data-row]:nth-child(${n+1}) [data-del]`);ck(T+' delete row',(await state()).length===n);
  await p.click('[data-row]:nth-child(1) [data-del]');ck(T+' delete first row keeps output for the rest',(await state()).length===n-1&&!!(await p.$('[data-out]')));
  ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
 ck(`${id} ${tag} per-audience heads`,heads.size===Math.max(1,themes.length));ck(`${id} ${tag} no js errors`,errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
