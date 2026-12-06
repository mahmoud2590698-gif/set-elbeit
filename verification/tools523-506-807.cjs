// e2e for tools 523, 506, 807: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4227));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='';const DI={523:1,506:2,807:2};const BAD={523:'abc',506:'abc',807:'abc'};const CH={};
const EXP=(id,rs,o)=>{
 if(id===523){const R=rs.map(r=>({n:r[0],old:+r[1],mod:r[2],nw:+r[3],fr:+r[4]})).map(v=>({...v,save:v.old-v.nw,wk:(v.old-v.nw)*v.fr}));const sorted=[...R].sort((p,q)=>q.wk-p.wk);
  let ok=o.includes('بدائلك الخفيفة من أرقامك وتعديلاتك أنتِ، مرتبة بحسب وفر الأسبوع.');
  for(const r of sorted){if(r.save>0)ok=ok&&o.includes(r.n+': من '+r.old+' إلى '+r.nw+' سعرة (وفر '+r.save+'، '+(Math.round(r.save/r.old*1000)/10)+'٪) بتعديلك: '+r.mod+'؛ ومع '+r.fr+' مرة أسبوعيًا الوفر '+r.wk+'.');else ok=ok&&o.includes(r.n+': بحسب أرقامك لا وفر هنا (من '+r.old+' إلى '+r.nw+')؛ راجعي تقديرك.');}
  const wkTot=R.reduce((s,v)=>s+Math.max(0,v.wk),0);
  return ok&&o.includes('مجموع الوفر الأسبوعي '+wkTot+' سعرة، وتقريب أربعة أسابيع '+wkTot*4+' — حساب على تقديراتك لا وعد بنزول وزن.');}
 if(id===506){const R=rs.map(r=>({d:r[0],s:r[1],sv:+r[2],n:r[3]})).sort((a,b)=>Date.parse(a.d+'T00:00:00Z')-Date.parse(b.d+'T00:00:00Z'));const by=new Map();for(const v of R){const x=by.get(v.s)||{c:0,tot:0};x.c++;x.tot+=v.sv;by.set(v.s,x);}
  let ok=o.includes('سجل ملاحظاتك: '+R.length+' تسجيلًا من '+R[0].d+' إلى '+R[R.length-1].d+'.');
  for(const [s,x] of [...by].sort((a,b)=>b[1].c-a[1].c))ok=ok&&o.includes(s+': '+x.c+' مرة، متوسط الشدة كما سجلتِها '+(Math.round(x.tot/x.c*10)/10)+' من 5.');
  const last=R[R.length-1];
  return ok&&o.includes('آخر تسجيل: '+last.d+' — '+last.s+' (شدة '+last.sv+')'+(last.n&&last.n!=='-'?'، '+last.n:'')+'.');}
 const R=rs.map(r=>({d:r[0],s:r[1],from:+r[2],to:+r[3],e:+r[4],m:+r[5]})).map(v=>({...v,verses:v.to-v.from+1}));const tv=R.reduce((s,v)=>s+v.verses,0),te=R.reduce((s,v)=>s+v.e,0),tm=R.reduce((s,v)=>s+v.m,0);const by=new Map();for(const v of R){const x=by.get(v.s)||{verses:0,errors:0,sessions:0};x.verses+=v.verses;x.errors+=v.e;x.sessions++;by.set(v.s,x);}
 let ok=o.includes('تسميع بلا شيخ من سجل مقارنتك أنتِ: '+R.length+' جلسة، '+tv+' آية، '+te+' خطأ لاحظتِه، '+tm+' دقيقة.');
 for(const [s,v] of by)ok=ok&&o.includes(s+': '+v.verses+' آية في '+v.sessions+' جلسة، أخطاء ملاحظة '+v.errors+'.');
 const best=[...R].sort((a,b)=>a.e-b.e||b.verses-a.verses)[0];
 ok=ok&&o.includes('أقل جلسة أخطاء: '+best.d+' ('+best.s+' من '+best.from+' إلى '+best.to+') بـ'+best.e+' خطأ.');
 return ok&&o.includes('معدل الأخطاء الملاحظة: '+(Math.round(te/tv*100)/10)+' خطأ لكل 10 آيات — رقم من ملاحظتك أنتِ لا تقييم تجويد.');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[523,506,807]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4227)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
  if(CH[id]){const col=CH[id];const cur=(await state())[0][col-1];
   await p.selectOption(inp(1,col),cur==='نعم'?'لا':'نعم');const after=await state();const o2=AR(await p.$eval('[data-out]',e=>e.textContent));
   ck(T+' choice change updates engine output',EXP(id,after,o2)&&after[0][col-1]!==cur);await p.selectOption(inp(1,col),cur);}
  if(id in DI){const di=DI[id]+1;await p.fill(inp(1,di),BAD[id]);ck(T+' bad input rejected',!!(await p.$('[data-err]')));
  await p.fill(inp(1,di),rs[0][DI[id]]);ck(T+' fixed input clears error',!(await p.$('[data-err]')));}
  const n=rs.length;await p.click('[data-add]');ck(T+' blank row: no error',!(await p.$('[data-err]'))&&(await state()).length===n+1);
  await p.click(`[data-row]:nth-child(${n+1}) [data-del]`);ck(T+' delete row',(await state()).length===n);
  await p.click('[data-row]:nth-child(1) [data-del]');ck(T+' delete first row keeps output for the rest',(await state()).length===n-1&&!!(await p.$('[data-out]')));
  ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
 ck(`${id} ${tag} per-audience heads`,heads.size===Math.max(1,themes.length));ck(`${id} ${tag} no js errors`,errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
