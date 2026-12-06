// e2e for tools 973, 936, 637: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4226));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='';const DI={973:4,637:2};const BAD={973:'abc',637:'abc'};const CH={973:2,936:3,637:2};
const NVM={'عنده':'عايز','عايز':'عنده','نعم':'لا','لا':'نعم','جهاز':'قاعة','قاعة':'شبكة','شبكة':'مهر','مهر':'قائمة','قائمة':'سكن','سكن':'جهاز'};const NV=(id,c)=>NVM[c];
const EXP=(id,rs,o)=>{
 if(id===973){const R=rs.map(r=>({who:r[0],side:r[1],plant:r[2],form:r[3],price:+r[4]}));const offers=R.filter(r=>r.side==='عنده'),wants=R.filter(r=>r.side==='عايز');const used=new Set(),matches=[];for(const w of wants){const of=offers.find(x=>!used.has(x)&&x.plant===w.plant&&x.form===w.form);if(of){used.add(of);matches.push([w,of]);}}
  let ok=o.includes('لوحة تبادل نباتات بين جيران تعرفينهم: '+offers.length+' عرض و'+wants.length+' طلب، و'+matches.length+' تطابق ممكن على نفس النبتة والشكل.');
  for(const [w,of] of matches)ok=ok&&o.includes('تطابق: '+of.who+' عنده '+of.plant+' ('+of.form+')'+(of.price===0?' — تبادل مجاني':' بـ'+MN(of.price))+'، و'+w.who+' عايزها.');
  const uw=wants.filter(w=>!matches.some(m=>m[0]===w));if(uw.length)ok=ok&&o.includes('طلبات بلا عرض مقابل لسه: '+uw.map(w=>w.plant+' ('+w.form+') لـ'+w.who).join('، ')+'.');
  const uo=offers.filter(of=>!used.has(of));if(uo.length)ok=ok&&o.includes('عروض لسه بلا طالب: '+uo.map(of=>of.plant+' ('+of.form+') عند '+of.who+(of.price===0?' مجانًا':' بـ'+MN(of.price))).join('، ')+'.');
  return ok&&o.includes('عروض مجانية للتبادل: '+offers.filter(of=>of.price===0).length+' من '+offers.length+'، ومجموع أسعار العروض المدفوعة '+MN(offers.reduce((s,x)=>s+x.price,0))+'.');}
 if(id===936){const R=rs.map(r=>({r:r[0],s:r[1],a:r[2]}));
  let ok=o.includes('حقوقك عند الدكتور كما عرفتِها وسجلتِها بمصادرها؛ ورقة تحضير لزيارتك الجاية.');
  for(const c of R)ok=ok&&o.includes(c.r+(c.s&&c.s!=='-'?' — مصدره كما كتبتِه: '+c.s:' — بلا مصدر مسجل')+' ['+(c.a==='نعم'?'طلبتِه قبل كده':'لسه ما طلبتِهوش')+'].');
  const todo=R.filter(c=>c.a==='لا');if(todo.length)ok=ok&&o.includes('اطلبي دول المرة الجاية: '+todo.map(c=>c.r).join('، ')+'.');
  return ok&&o.includes('سجلتِ '+R.length+' حقًا، طلبتِ '+R.filter(c=>c.a==='نعم').length+' منها قبل كده.');}
 const R=rs.map(r=>({s:r[0],tp:r[1],v:+r[2],q:r[3],sol:r[4]}));const by=new Map();for(const v of R){const l=by.get(v.tp)||[];l.push(v);by.set(v.tp,l);}const un=R.filter(v=>v.q==='لا').sort((a,b)=>b.v-a.v),solved=R.filter(v=>v.q==='نعم'&&v.sol!=='-');
 let ok=o.includes('سجل خلافات التجهيز بينكم كما كتبتِه؛ الأداة تجمع الأنماط وحلولكم السابقة فقط، بلا وساطة ولا حكم لطرف.');
 for(const [tp,l] of by)ok=ok&&o.includes(tp+': '+l.length+' مواقف، متوسط حدة '+(Math.round(l.reduce((s,v)=>s+v.v,0)/l.length*10)/10)+'، اتحل منها '+l.filter(v=>v.q==='نعم').length+'.');
 if(un.length){ok=ok&&o.includes('المعلق مرتبًا بالأحدّ:');for(const v of un)ok=ok&&o.includes('حدة '+v.v+': '+v.s+' ('+v.tp+').');}else ok=ok&&o.includes('لا مواقف معلقة في سجلك.');
 if(solved.length){ok=ok&&o.includes('حلول نجحت عندكم من قبل:');for(const v of solved)ok=ok&&o.includes(v.tp+' — '+v.sol+'.');}
 return ok;
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[973,936,637]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4226)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
