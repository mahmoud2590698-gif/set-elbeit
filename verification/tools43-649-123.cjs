// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4283));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={43:1,649:1,123:1};const BAD={43:'abc',649:'abc',123:'abc'};const CH={};
const NVM={};const NV=()=>undefined;
const sm=a=>a.reduce((s,v)=>s+v,0);const r2=n=>Math.round(n*100)/100;
const EXP=(id,rs,o)=>{
 if(id===43){const mem=+SC;let tot=0,buy=0,ok=o.includes('مونة شهر لـ'+mem+' أفراد من معدلات أدخلتِها. السعر مدخل وليس سعرًا حيًا.');
  for(const [n,r,h,p] of rs){const need=Math.round(mem*+r*1000)/1000,have=+h,gap=Math.max(0,Math.round((need-have)*1000)/1000),cost=Math.round(gap*Math.round(+p*100));tot+=cost;if(gap)buy++;ok=ok&&o.includes(n+': المطلوب '+need+'، الموجود '+have+'، '+(gap?'اشتري '+gap+'، تقريبًا '+MN(cost/100):'يكفي')+'.');}
  return ok&&o.includes('أصناف للشراء '+buy+' من '+rs.length+'، التكلفة '+MN(tot/100)+'.');}
 if(id===649){const inc=+SC,T=sm(rs.map(v=>+v[1]));let ok=o.includes('حساب من أرقامك أنتِ؛ لا نصائح قانونية ولا مالية.');
  for(const [n,m] of rs)ok=ok&&o.includes(n+': '+r2(+m));
  return ok&&o.includes('مجموع البنود '+r2(T)+' من دخل '+r2(inc)+'.')&&o.includes(T<=inc?'المتبقي '+r2(inc-T)+'.':'البنود أكثر من الدخل بمقدار '+r2(T-inc)+'.');}
 const inc=+SC,tot=sm(rs.map(v=>+v[1]));let ok=o.includes('ميزانية الشهر من أرقامك: الدخل '+inc+'، المخطط '+r2(tot)+'.');
 for(const [n,v] of rs)ok=ok&&o.includes(n+': '+(+v)+' ('+r2(+v/inc*100)+'% من الدخل).');
 return ok&&o.includes(tot>inc?'المخطط يزيد عن الدخل بـ'+r2(tot-inc)+'.':'المتبقي بعد المخطط '+r2(inc-tot)+' ('+r2((inc-tot)/inc*100)+'%).');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[43,649,123]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4283)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
