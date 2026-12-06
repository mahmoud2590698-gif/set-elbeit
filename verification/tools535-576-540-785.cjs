// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4228));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='';const DI={535:4,576:1,540:1,785:1};const BAD={535:'abc',576:'abc',540:'abc',785:'abc'};const CH={535:2,576:4};
const NVM={'حبوب':'شاي','شاي':'حقن','حقن':'كريم','كريم':'مشروب','مشروب':'حبوب','نعم':'لا','لا':'نعم'};const NV=(id,c)=>NVM[c];
const EXP=(id,rs,o)=>{
 if(id===535){const R=rs.map(r=>({n:r[0],f:r[1],s:r[2],prom:r[3],pr:+r[4],t:r[5],rv:r[6]}));const r=v=>Math.round(v*100)/100,taken=R.filter(v=>v.t==='نعم'),flags=R.filter(v=>v.t==='نعم'&&v.rv==='لا'),shots=R.filter(v=>v.f==='حقن');
  let ok=o.includes('سجل منتجات التخسيس اللي قابلتيها أو بتستخدميها، من إدخالك فقط؛ لا تقييم طبي ولا ترشيح لأي منتج هنا.');
  for(const v of R)ok=ok&&o.includes(v.n+' ('+v.f+'، من '+v.s+'): وعد معلن «'+v.prom+'»، السعر '+r(v.pr)+'، '+(v.t==='نعم'?'بتاخديه':'لا تاخديه')+'، '+(v.rv==='نعم'?'مراجعة مختص مسجلة':'بلا مراجعة مختص مسجلة')+'.');
  for(const v of flags)ok=ok&&o.includes('تنبيه: '+v.n+' تستخدمينه بلا مراجعة مختص مسجلة — راجعي طبيبًا أو صيدليًا قبل الاستمرار.');
  for(const v of shots)ok=ok&&o.includes('تنبيه: '+v.n+' حقن — لا تُستخدم أبدًا دون إشراف طبي مباشر مهما كان مصدرها.');
  return ok&&o.includes('إجمالي أسعار القايمة '+r(R.reduce((s,v)=>s+v.pr,0))+'، واللي بتاخديه فعليًا '+taken.length+' منتج بـ'+r(taken.reduce((s,v)=>s+v.pr,0))+'.');}
 if(id===576){const R=rs.map(r=>({s:r[0],v:+r[1],r:r[2],q:r[3]}));const avg=Math.round(R.reduce((s,x)=>s+x.v,0)/R.length*10)/10,said=R.filter(v=>v.q==='نعم').length,drafts=R.filter(v=>v.q==='لا'&&v.r!=='-').sort((a,b)=>a.v-b.v),nodraft=R.filter(v=>v.q==='لا'&&v.r==='-').length;
  let ok=o.includes('سجل مواقفك وردودك كما كتبتِها؛ الأداة ترتب مسوداتك فقط ولا تقترح كلامًا من عندها.')&&o.includes('عدد المواقف '+R.length+'، متوسط شدة شعورك '+avg+' من 5، قلتِ ردود '+said+' وبقي '+(R.length-said)+' بلا قول.');
  if(drafts.length){ok=ok&&o.includes('مسودات مكتوبة لم تُقل، مرتبة من الأهدأ (بداية أسهل للكلام):');for(const v of drafts)ok=ok&&o.includes('شدة '+v.v+': «'+v.r+'» (عن: '+v.s+').');}else ok=ok&&o.includes('لا مسودات مكتوبة لمواقف لم تُقل بعد.');
  if(nodraft)ok=ok&&o.includes('مواقف بلا رد مكتوب وبلا قول: '+nodraft+' — كتابة الرد قبل الكلام تهدّئ صياغته.');
  return ok;}
 if(id===540){const R=rs.map(r=>({n:r[0],c:+r[1],a:r[2],ac:r[2]==='-'?null:+r[3]}));const r=v=>Math.round(v*100)/100,before=R.reduce((s,v)=>s+v.c,0),after=R.reduce((s,v)=>s+(v.ac??v.c),0),save=r(before-after);
  let ok=o.includes('وصفتك الأخف من مكوناتك وبدائلك أنتِ؛ السعرات كلها من إدخالك.');
  for(const v of R)if(v.ac!==null){const dd=r(v.c-v.ac);ok=ok&&o.includes(v.n+': من '+r(v.c)+' إلى '+r(v.ac)+' — '+(dd>0?'أقل بـ'+dd:dd<0?'أعلى بـ'+r(-dd):'لا فرق')+'.');}
  const no=R.filter(v=>v.ac===null);if(no.length)ok=ok&&o.includes('بلا بديل مقترح منك: '+no.map(v=>v.n).join('، ')+'.');
  return ok&&o.includes('إجمالي الوصفة: من '+r(before)+' إلى '+r(after)+' سعرة (فرق '+save+'، حوالي '+(before?r(save/before*100):0)+'%).');}
 const R=rs.map(r=>({d:r[0],t:Date.parse(r[0]+'T00:00:00Z'),c:+r[1]})).sort((p,q)=>p.t-q.t);const pos=R.filter(v=>v.c>0);let streak=0;if(pos.length){streak=1;for(let i=pos.length-1;i>0;i--)if(pos[i].t-pos[i-1].t===864e5)streak++;else break;}
 const g=new Map();for(const v of R){const m=v.d.slice(0,7);g.set(m,[...(g.get(m)||[]),v]);}
 let ok=o.includes('سجل شخصي من إدخالك أنتِ؛ لا نص ولا عدد ولا توجيه منا.')&&o.includes('أيام مسجلة '+R.length+'، منها '+pos.length+' يومًا بعدد أكبر من صفر - المجموع '+R.reduce((s,v)=>s+v.c,0)+'.')&&o.includes('أطول سلسلة أيام متتالية تنتهي عند آخر يوم مسجل بعدد: '+streak+'.');
 for(const [m,l] of g)ok=ok&&o.includes(m+': '+l.filter(v=>v.c>0).length+' يوم بعدد - '+l.reduce((s,v)=>s+v.c,0)+'.');
 return ok;
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[535,576,540,785]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4228)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
