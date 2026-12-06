// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4367));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={259:1,1001:2};const BAD={259:'abc',1001:'abc'};const CH={1001:4};
const NVM={'نعم':'لا','لا':'نعم'};const NV=(id,c)=>NVM[c];
const sm=a=>a.reduce((s,v)=>s+v,0);const r2=n=>Math.round(n*100)/100;const AL=(a,b)=>a.localeCompare(b,'ar');
const clock=v=>(+v.slice(0,2))*60+(+v.slice(3)),fmt=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const EXP=(id,rs,o)=>{
 if(id===259){const nd=SC.split(/[،,]/).map(v=>v.trim()).filter(Boolean),pl=rs.map(([n,p,mo,s])=>({n,p:+p,mo:+mo,s:s.split(/[،,]/).map(v=>v.trim()).filter(Boolean)}));let k=o.includes('مقارنة من أسعار وموادّ كتبتِها أنتِ');
  for(const v of [...pl].sort((a,b)=>a.p/a.mo-b.p/b.mo)){const miss=nd.filter(q=>!v.s.includes(q));k=k&&o.includes(v.n+': '+r2(v.p/v.mo)+' شهريًا ('+v.p+' لـ'+v.mo+' أشهر)، '+(miss.length?'ينقص '+miss.join('، '):'تغطي كل المطلوب')+'.');}
  const full=pl.filter(v=>nd.every(q=>v.s.includes(q))).sort((a,b)=>a.p/a.mo-b.p/b.mo)[0];return k&&o.includes(full?'الأرخص شهريًا مع تغطية كاملة: '+full.n+'.':'لا منصة تغطي كل المواد.');}
 if(id===1001){const a=clock(SC),z=clock(SC2),sb=rs.map(([n,d,m,s])=>({n,d:+d,m:+m,s}));let k=o.includes('توقف ثابت '+fmt(z)+'.');let t=a;const fav=sb.find(s=>s.s==='نعم');
  if(fav&&t+5<=z){k=k&&o.includes(fmt(t)+' إلى '+fmt(t+5)+': إحماء بلا ضغط ('+fav.n+').');t+=5;}const left=[];
  for(const v of [...sb].sort((p,q)=>q.d-p.d||q.m-p.m||AL(p.n,q.n))){if(t+v.m<=z){k=k&&o.includes(fmt(t)+' إلى '+fmt(t+v.m)+': '+v.n+' (صعوبة '+v.d+').');t+=v.m;}else left.push(v);}
  k=k&&o.includes('التوقف '+fmt(z)+(t<z?'، متبقي '+(z-t)+'د حرة':'')+'.');return k&&o.includes(left.length?'لم يتسع اليوم: '+left.map(v=>v.n).join('، ')+'.':'كل المواد دخلت قبل وقت التوقف.');}
 const m=rs.find(r=>r[0]===SC);if(!m)return false;
 return o.includes(m[1].split('{الاسم}').join(SC2))&&o.includes(id===722?'الرد من قالبك أنتِ بعد وضع الاسم؛ لا يرسل شيء:':'الرسالة من قالبك أنتِ بعد وضع الاسم؛ لا ترسل:');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[259,1001,722,210]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4367)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 const state=()=>p.$$eval('[data-row]',els=>els.map(e=>[...e.querySelectorAll('input,select')].map(i=>i.value)));
 const inp=(r,k)=>`[data-row]:nth-child(${r}) > :nth-child(${k})`;
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes}`,themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of (themes.length?themes:['default'])){await go();if(t!=='default')await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');const sf=await p.$('label.set-field input');SC=sf?await sf.evaluate(e=>e.value):'';{const all=await p.$$('label.set-field input');SC2=all.length>1?await all[1].evaluate(e=>e.value):'';}let o=AR(await p.$eval('[data-out]',e=>e.textContent));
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
