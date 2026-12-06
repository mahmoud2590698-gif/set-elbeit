// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4365));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={153:1,30:2,171:1,1013:2};const BAD={153:'abc',30:'abc',171:'abc',1013:'abc'};const CH={};
const NV=()=>'';
const sm=a=>a.reduce((s,v)=>s+v,0);
const clock=v=>(+v.slice(0,2))*60+(+v.slice(3)),fmt=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const EXP=(id,rs,o)=>{
 if(id===153){const q=rs.map(([n,u,a])=>({n,u:+u,a:+a})),d=sm(q.map(v=>v.u-v.a));let k=o.includes('تقرير قرارات '+SC+'.');
  for(const v of q)k=k&&o.includes(v.n+': معتاد '+MN(v.u)+'، فعلي '+MN(v.a)+'، فرق '+MN(v.u-v.a)+'.');
  return k&&o.includes('صافي الفرق '+MN(d)+'. '+(d>0?'توفير تقديري من قرارات منفذة بحسب المقارنة المدخلة.':d===0?'لا فرق إجمالي.':'الفعلي أعلى من المعتاد، لا نصفه بالادخار.'));}
 if(id===30){const now=clock(SC);let late=0,k=true;for(const [n,sv,h,c] of rs){const serve=clock(sv),mar=Math.round(+h*60),cook=+c,sM=serve-cook-mar,sC=serve-cook;
   if(sM<now){late++;k=k&&o.includes(n+': لا يتسع التتبيل الكامل؛ كان يلزم البدء '+(sM<0?'قبل منتصف الليل':fmt(sM))+' والوقت الآن '+fmt(now)+'، الناقص '+(now-sM)+'د.');}
   else k=k&&o.includes(n+': تتبيل '+fmt(sM)+'، طهي '+fmt(sC)+'، تقديم '+fmt(serve)+'.');}
  return k&&o.includes('أطباق مناسبة '+(rs.length-late)+'، لا تتسع '+late+'.');}
 if(id===171){const mine=SC,q=rs.map(([n,m,i])=>({n,m,i})),same=q.filter(v=>v.m===mine),other=q.filter(v=>v.m!==mine),by=new Map();for(const v of other)by.set(v.m,(by.get(v.m)||0)+1);
  let k=o.includes('دائرتك من أمهات تعرفينهن أصلًا، مولودات أطفالهن في '+mine+' زي طفلك.');
  if(same.length){for(const v of same)k=k&&o.includes(v.n+(v.i&&v.i!=='-'?' — اهتمام مشترك: '+v.i:'')+'.');k=k&&o.includes('عدد دائرة نفس الشهر: '+same.length+'.');}else k=k&&o.includes('لا واحدة في قايمتك من نفس الشهر بعد.');
  if(other.length)k=k&&o.includes('شهور أخرى في قايمتك: '+[...by].map(([m,c])=>m+' ('+c+')').join('، ')+'.');return k;}
 const q=rs.map(([t,p,e])=>({t,p,e:+e})),g=new Map();for(const v of q){if(!g.has(v.p))g.set(v.p,[]);g.get(v.p).push(v);}
 const tot=[...g].map(([p,l])=>({p,n:l.length,s:sm(l.map(v=>v.e)),l}));tot.sort((a,b)=>b.s-a.s);let k=true;
 for(const v of tot)k=k&&o.includes(v.p+': '+v.n+' مهمة، مجموع الجهد '+v.s+' ('+v.l.map(z=>z.t+' '+z.e).join('، ')+').');
 if(tot.length>1){const mx=tot[0],mn=tot[tot.length-1];k=k&&o.includes('الفرق بين الأعلى ('+mx.p+') والأدنى ('+mn.p+'): '+(mx.s-mn.s)+'.');}return k;
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[153,30,171,1013]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4365)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
