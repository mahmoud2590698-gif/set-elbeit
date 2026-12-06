// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4289));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={495:1,158:2,159:2,994:1};const BAD={495:'abc',158:'abc',159:'abc',994:'abc'};const CH={};
const NVM={};const NV=()=>undefined;
const sm=a=>a.reduce((s,v)=>s+v,0);const r=n=>Math.round(n*100)/100;
const EXP=(id,rs,o)=>{
 if(id===495){const b=+SC,R=rs.map(v=>({n:v[0],e:+v[1],p:+v[2]})),te=sm(R.map(v=>v.e)),tp=sm(R.map(v=>v.p));let ok=o.includes('جمع تقديراتك أنتِ؛ لا نعرف أسعار أي مستشفى أو دكتور.');
  for(const v of R)ok=ok&&o.includes(v.n+': تقديرك '+r(v.e)+'، دفعتِ '+r(v.p)+'، باقي '+r(v.e-v.p)+(v.p>v.e?' (دفعتِ أكثر من التقدير)':'')+'.');
  return ok&&o.includes('إجمالي التقدير '+r(te)+' مقابل الميزانية '+r(b)+': '+(te<=b?'داخلها وباقي '+r(b-te):'فوقها بـ'+r(te-b))+'.')&&o.includes('دفعتِ '+r(tp)+'، المتبقي '+r(te-tp)+'.');}
 if(id===158){const b=+SC,day=b/7,R=rs.map(v=>({d:+v[0],n:v[1],c:+v[2]})),tot=sm(R.map(v=>v.c)),base=day*R.length;let ok=o.includes('تحدي أكل بيتي رخيص: المعتاد '+r(day)+' في اليوم من أرقامك.');
  for(const v of R)ok=ok&&o.includes('اليوم '+v.d+': '+v.n+' بـ'+v.c+' ('+(v.c<=day?'وفر '+r(day-v.c):'زيادة '+r(v.c-day))+').');
  return ok&&o.includes(R.length+' أيام: صرفتِ '+r(tot)+' مقابل '+r(base)+' معتادة، '+(tot<=base?'وفرتِ '+r(base-tot):'زدتِ '+r(tot-base))+'.');}
 if(id===159){const wk=+SC;let ok=o.includes('حصالات الأولاد بإيداع '+wk+' أسبوعيًا من أرقامك.');
  for(const [n,g,p,s] of rs){const l=+p-+s;ok=ok&&o.includes(l===0?n+': وصل لهدفه ('+g+').':n+': '+g+'، المدخر '+(+s)+' من '+(+p)+' ('+r(+s/+p*100)+'%)، يتبقى '+r(l)+'، حوالي '+Math.ceil(l/wk)+' أسابيع.');}
  return ok;}
 const sv=+SC,tot=sm(rs.map(v=>+v[1]*+v[2]));let ok=o.includes('حساب من أرقامك أنتِ؛ لا نعرف الأسعار الحالية.');
 for(const [n,c,p] of rs)ok=ok&&o.includes(n+': '+(+c)+' × '+(+p)+' = '+r(+c*+p));
 return ok&&o.includes('الإجمالي '+r(tot)+'، المدخر '+r(sv)+'، '+(sv>=tot?'زيادة '+r(sv-tot):'الباقي '+r(tot-sv))+'.');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[495,158,159,994]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4289)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
