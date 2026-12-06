// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4297));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={93:2,458:1,642:1,151:1};const BAD={93:'abc',458:'abc',642:'abc',151:'abc'};const CH={93:5};
const NVM={'نعم':'لا','لا':'نعم'};const NV=(id,c)=>NVM[c];
const sm=a=>a.reduce((s,v)=>s+v,0);const r=n=>Math.round(n*100)/100;
const EXP=(id,rs,o)=>{
 if(id===93){const ps=rs.map(v=>({i:v[0],l:v[1],pi:+v[2],pl:+v[3],ok:v[4],q:+v[5]})),good=ps.filter(v=>v.ok==='نعم').sort((a,b)=>(b.pi-b.pl)*b.q-(a.pi-a.pl)*a.q);let ok=o.includes('بدائل من اختيارك أنتِ وحكمك أنها تؤدي نفس الغرض؛ لا نقترح بدائل.');
  for(const v of good){const s=r((v.pi-v.pl)*v.q);ok=ok&&o.includes(v.i+' إلى '+v.l+': '+(s>=0?'توفير '+s:'زيادة '+(-s))+' شهريًا.');}
  ok=ok&&o.includes('إجمالي '+r(sm(good.map(v=>(v.pi-v.pl)*v.q)))+' شهريًا من '+good.length+' بدائل.');
  const no=ps.filter(v=>v.ok==='لا');if(no.length)ok=ok&&o.includes('لم تُحسب لأنها لا تؤدي نفس الغرض عندك: '+no.map(v=>v.i).join('، ')+'.');
  return ok;}
 if(id===458){let ok=o.includes('تكلفة شهرية من أسعارك أنتِ؛ لا نعرف أسعار الأدوية.');for(const [n,p,d] of rs)ok=ok&&o.includes(n+': '+r(+p*30/+d)+' في الشهر (30 يومًا).');return ok&&o.includes('الإجمالي الشهري '+r(sm(rs.map(v=>+v[1]*30/+v[2])))+'.');}
 if(id===642){const R=rs.map(v=>({m:v[0],d:+v[1],p:+v[2]})).sort((p,q)=>p.m.localeCompare(q.m));let cu=0,ok=o.includes('سجل أرقامك أنتِ فقط؛ ليس حكمًا قانونيًا ولا نحسب فوائد.');
  for(const v of R){cu+=v.d-v.p;ok=ok&&o.includes(v.m+': المستحق '+r(v.d)+'، المدفوع '+r(v.p)+'، '+(v.p>=v.d?(v.p>v.d?'زيادة '+r(v.p-v.d):'مكتمل'):'ناقص '+r(v.d-v.p))+'، الرصيد التراكمي '+r(cu)+'.');}
  return ok&&o.includes('إجمالي المستحق '+r(sm(R.map(v=>v.d)))+'، المدفوع '+r(sm(R.map(v=>v.p)))+'، الفرق '+r(sm(R.map(v=>v.d-v.p)))+'.');}
 const amt=+SC,R=rs.map(v=>({n:v[0],r:+v[1],m:+v[2]}));let ok=o.includes('شرح حسابي مبسط: الربح التقريبي = المبلغ × العائد السنوي × (الشهور ÷ 12)، بلا رسوم ولا ضرائب ولا كسر مبكر.')&&o.includes('لا توصية بشراء وعاء بعينه');
 for(const v of [...R].sort((a,b)=>(b.r*b.m)-(a.r*a.m))){const pr=amt*v.r*v.m/1200;ok=ok&&o.includes(v.n+': عائد '+v.r+'% لمدة '+v.m+' شهر → ربح تقريبي '+MN(pr)+'، والإجمالي '+MN(amt+pr)+'.');}
 if(new Set(R.map(v=>v.m)).size>1)ok=ok&&o.includes('تنبيه: المدد مختلفة');
 return ok;
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[93,458,642,151]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4297)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
