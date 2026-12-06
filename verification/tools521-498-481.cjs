// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4257));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='';const DI={521:2,498:1,481:0};const BAD={521:'abc',498:'abc',481:'abc'};const CH={521:2,498:4,481:4};
const NVM={'فطار':'غدا','غدا':'عشا','عشا':'سناك','سناك':'فطار','نعم':'لا','لا':'نعم'};const NV=(id,c)=>NVM[c];
const EXP=(id,rs,o)=>{
 if(id===521){const budget=+SC,R=rs.map(r=>({n:r[0],t:r[1],c:+r[2]})),by=t=>R.filter(v=>v.t===t);let best=null;
  for(const b of by('فطار'))for(const l of by('غدا'))for(const d of by('عشا'))for(const s of [null,...by('سناك')]){const tot=b.c+l.c+d.c+(s?s.c:0);if(tot<=budget&&(!best||tot>best.tot))best={tot,pick:[b,l,d,...(s?[s]:[])]};}
  let ok=o.includes('خطة يوم من أكلات بيتك وأرقام سعراتك أنتِ؛ اخترنا أعلى مجموع لا يتجاوز ميزانيتك.')&&o.includes('السعرات تقديراتك أنتِ ولا نضمن إنقاص وزن؛ وعند أي حالة صحية راجعي طبيبتك أو أخصائية تغذية.');
  if(best){for(const p of best.pick)ok=ok&&o.includes(p.t+': '+p.n+' ('+p.c+' سعرة).');ok=ok&&o.includes('المجموع '+best.tot+' من '+budget+'، ويتبقى '+(budget-best.tot)+'.');}
  else{const m=['فطار','غدا','عشا'].map(t=>Math.min(...by(t).map(v=>v.c)));ok=ok&&o.includes('حتى أخف تركيبة من الوجبات الأساسية ('+m.reduce((a,c)=>a+c,0)+' سعرة) تتجاوز ميزانيتك');}
  return ok;}
 if(id===498){const mo=+SC,R=rs.map(r=>({n:r[0],f:+r[1],t:+r[2],ok:r[3],m:+r[4]}));const plan=R.filter(v=>v.ok==='نعم'&&v.f<=mo&&mo<=v.t),no=R.filter(v=>v.ok!=='نعم'),later=R.filter(v=>v.ok==='نعم'&&(mo<v.f||mo>v.t));
  let ok=o.includes('خطة شهرك '+mo+' من تمارين وافق عليها طبيبك كما سجلتِها: '+plan.length+' تمرينًا بمجموع '+plan.reduce((a,v)=>a+v.m,0)+' دقيقة.')&&o.includes('لا نقترح تمارين ولا نعدل موافقة؛ ما هنا من قائمتك وموافقة طبيبك كما كتبتِها، وتوقفي عند أي ألم أو دوخة وراجعي طبيبك. لا حفظ.');
  for(const v of plan)ok=ok&&o.includes(v.n+': '+v.m+' دقيقة (من شهر '+v.f+' إلى '+v.t+').');
  if(no.length)ok=ok&&o.includes('خارج الخطة لعدم موافقة مسجلة: '+no.map(v=>v.n).join('، ')+'.');
  if(later.length)ok=ok&&o.includes('موافق عليها لكن خارج شهرك: '+later.map(v=>v.n+' (شهر '+v.f+'-'+v.t+')').join('، ')+'.');
  return ok;}
 const week=+SC,R=rs.map(r=>({wk:+r[0],topic:r[1],src:r[2],rev:r[3],upd:r[4]})),shown=R.filter(v=>v.wk===week&&v.rev==='نعم'),hidden=R.filter(v=>v.rev==='لا');
 let ok=o.includes('محتوى أسبوعك '+week+' من بطاقات جمعتِها بنفسك؛ لا يظهر هنا إلا ما علّمتِه «راجعها مختص»، ولا محتوى طبي من عندنا.')&&o.includes('بطاقات مراجعة من مختص: '+R.filter(v=>v.rev==='نعم').length+' من '+R.length+'.')&&o.includes('أرشيف تنظيمي فقط');
 for(const v of shown)ok=ok&&o.includes('أسبوع '+v.wk+' — '+v.topic+' (مصدر: '+v.src+'، آخر تحديث '+v.upd+'): بطاقة مراجعة من مختص بحسب تعليمك أنتِ.');
 if(!shown.length)ok=ok&&o.includes('لا بطاقة مراجعة لمختص لأسبوع '+week+' في قائمتك؛ لا نعرض بديلًا من عندنا.');
 for(const v of hidden)ok=ok&&o.includes('بطاقة محجوبة حتى مراجعة مختص: أسبوع '+v.wk+' — '+v.topic+' (مصدر: '+v.src+').');
 return ok;
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[521,498,481]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4257)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
