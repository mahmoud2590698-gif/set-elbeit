// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4309));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={242:4,814:2,304:2,1020:2};const BAD={242:'abc',814:'abc',304:'abc',1020:'abc'};const CH={242:3,814:2,304:2};
const NVM={'السبت':'الأحد','ورق':'كرتون'};const NV=(id,c)=>NVM[c];
const AL=(a,b)=>a.localeCompare(b,'ar');const R2=n=>Math.round(n*100)/100;
const DN=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
const EXP=(id,rs,o)=>{
 if(id===242){const fmt=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'),L=rs.map(([k,s,d,t,m,tr,dr])=>{const st=+t.slice(0,2)*60+ +t.slice(3);return {k,s,d,st,from:st-+tr,to:st+ +m+ +tr,dr};}),cl=[];
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.d!==b.d||!(a.from<b.to&&b.from<a.to))continue;if(a.k===b.k)cl.push(a.d+': '+a.k+' عنده '+a.s+' '+fmt(a.st)+' و'+b.s+' '+fmt(b.st)+' يتداخلان مع المشوار.');else if(a.dr==='نعم'&&b.dr==='نعم')cl.push(a.d+': توصيل '+a.k+' ('+a.s+' '+fmt(a.st)+') و'+b.k+' ('+b.s+' '+fmt(b.st)+') يتداخلان وكلاهما يحتاج توصيلك.');}
  let ok=o.includes('فحص تعارض دروس من أوقات ودقائق مشوار أدخلتِها. التعارض يحسب المشوار قبل الدرس وبعده.')&&o.includes('دروس '+L.length+'، تعارضات '+cl.length+'.');
  if(cl.length){for(const c of cl)ok=ok&&o.includes(c);}else ok=ok&&o.includes('لا تعارضات بحسب إدخالك.');
  return ok;}
 if(id===814){const R=rs.map(([a,d,h,n])=>({a,d,h,i:DN.indexOf(d),m:+h.slice(0,2)*60+ +h.slice(3),n})).sort((p,q)=>p.i-q.i||p.m-q.m);let ok=o.includes('مواعيد الحلقات كما كتبتِها؛ لا نتحقق من الجهة.');
  let pos=-1;for(const v of R){const line=v.d+' '+v.h+': '+v.a+(v.n==='-'?'':' - '+v.n),k=o.indexOf(line);ok=ok&&k>pos;pos=k;}return ok;}
 if(id===304){const age=+SC,pr=rs.map(([n,mat,f,t,m])=>({n,mat,f:+f,t:+t,m:+m})),ok_=pr.filter(v=>age>=v.f&&age<=v.t).sort((a,b)=>a.m-b.m||AL(a.n,b.n));
  let ok=o.includes('مشروعات من قائمتك تناسب عمر '+age+' سنين، الأسرع أولًا:')&&o.includes('المشروعات ونطاقات الأعمار من إدخالك؛');
  if(ok_.length){for(const v of ok_)ok=ok&&o.includes(v.n+' ('+v.mat+'): من '+v.f+' إلى '+v.t+' سنين، حوالي '+v.m+' دقيقة.');const by={};for(const v of ok_)by[v.mat]=(by[v.mat]||0)+1;ok=ok&&o.includes('المتاح بخاماته: '+Object.entries(by).map(([k,v])=>k+' '+v).join('، ')+'.');}else ok=ok&&o.includes('لا مشروع في قائمتك يناسب هذا العمر.');
  return ok;}
 const g=new Map();for(const [i,s,p,q] of rs)g.set(i,[...(g.get(i)||[]),{s,p:+p,q:+q,u:+p/+q}]);let ok=o.includes('سعر الوحدة من أرقامك أنتِ فقط؛ لا نجلب أسعارًا ولا نقيّم الجودة أو الحاجة.');
 for(const [i,a] of g){const s=[...a].sort((p,q)=>p.u-q.u);ok=ok&&o.includes(i+': '+s.map(v=>v.s+' '+R2(v.u)+' للوحدة ('+v.p+' لـ'+v.q+')').join('، ')+' - الأقل رقميًا '+s[0].s);}
 return ok;
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[242,814,304,1020]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4309)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 const state=()=>p.$$eval('[data-row]',els=>els.map(e=>[...e.querySelectorAll('input,select')].map(i=>i.value)));
 const inp=(r,k)=>`[data-row]:nth-child(${r}) > :nth-child(${k})`;
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes}`,themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of (themes.length?themes:['default'])){await go();if(t!=='default')await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');const sf=await p.$('label.set-field input');SC=sf?await sf.evaluate(e=>e.value):'';let o=AR(await p.$eval('[data-out]',e=>e.textContent));
  let rs=await state();
  ck(T+' every example row appears with its own details in engine output',EXP(id,rs,o));
  if(CH[id]){const col=CH[id];const cur=(await state())[0][col-1];const nv=NV(id,cur);
   await p.selectOption(inp(1,col),nv);const after=await state();const o2=AR(await p.$eval('[data-out]',e=>e.textContent));
   ck(T+' choice change updates engine output',EXP(id,after,o2)&&after[0][col-1]===nv);await p.selectOption(inp(1,col),cur);}
  if(id in DI){const di=DI[id]+1;await p.fill(inp(1,di),BAD[id]);ck(T+' bad input rejected',!!(await p.$('[data-err]')));
  await p.fill(inp(1,di),rs[0][DI[id]]);ck(T+' fixed input clears error',!(await p.$('[data-err]')));}
  const n=rs.length;await p.click('[data-add]');ck(T+' blank row: no error',!(await p.$('[data-err]'))&&(await state()).length===n+1);
  await p.click(`[data-row]:nth-child(${n+1}) [data-del]`);ck(T+' delete row',(await state()).length===n);
  await p.click('[data-row]:nth-child(1) [data-del]');ck(T+' delete first row keeps output for the rest',(await state()).length===n-1&&!!(await p.$('[data-out]')));
  ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
 ck(`${id} ${tag} per-audience heads`,heads.size===Math.max(1,themes.length));ck(`${id} ${tag} no js errors`,errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
