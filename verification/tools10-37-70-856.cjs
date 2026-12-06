// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4303));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={10:2,37:1,70:1,856:2};const BAD={10:'abc',37:'abc',70:'abc',856:'abc'};const CH={37:4,856:2};
const NVM={'مهروس':'قطع لينة','قوة أصابع':'قبضة'};const NV=(id,c)=>NVM[c];
const sm=a=>a.reduce((s,v)=>s+v,0);const AL=(a,b)=>a.localeCompare(b,'ar');
const EXP=(id,rs,o)=>{
 if(id===10){const days=+SC,R=rs.map(v=>({n:v[0],t:v[1],c:+v[2]})),by={};for(const t of ['خضار','فاكهة','بروتين'])by[t]=R.filter(r=>r.t===t).sort((a,b)=>a.c-b.c||AL(a.n,b.n));
  let tot=0,ok=o.includes('منيو موسمي من الأصناف التي رأيتِها فعلًا في سوقك وبأسعارك أنتِ؛ الأرخص في كل نوع يدور أكثر.');
  for(let d=0;d<days;d++){const v=by['خضار'][d%by['خضار'].length],f=by['فاكهة'][d%by['فاكهة'].length],pr=by['بروتين'][d%by['بروتين'].length],cost=pr.c+v.c+f.c;tot+=cost;ok=ok&&o.includes('اليوم '+(d+1)+': '+pr.n+' + '+v.n+' + '+f.n+' = '+MN(cost)+'.');}
  return ok&&o.includes('أرخص ما رصدتِه: خضار '+by['خضار'][0].n+' ('+MN(by['خضار'][0].c)+')، فاكهة '+by['فاكهة'][0].n+' ('+MN(by['فاكهة'][0].c)+')، بروتين '+by['بروتين'][0].n+' ('+MN(by['بروتين'][0].c)+').')&&o.includes('إجمالي سلة المنيو التقديري لوحداتك أنتِ: '+MN(tot)+'.');}
 if(id===37){const age=+SC,rc=rs.map(v=>({n:v[0],from:+v[1],ig:v[2],q:v[3]})),ok_=rc.filter(r=>r.from<=age).sort((a,b)=>a.from-b.from||AL(a.n,b.n)),next=rc.filter(r=>r.from>age).sort((a,b)=>a.from-b.from);
  let ok=o.includes('بنك وصفاتك لعمر '+age+' شهرًا؛ الأعمار المكتوبة بجانب كل وصفة من تحديدك أو تعليمات طبيبك، لا من عندنا.')&&o.includes('لا تحدد الأداة متى يبدأ أي طفل الأكل ولا أمان أي صنف لطفلك؛ راجعي طبيب الأطفال قبل أي صنف جديد');
  for(const r of ok_)ok=ok&&o.includes(r.n+' (من '+r.from+' شهرًا، '+r.q+'): '+r.ig+'.');
  if(!ok_.length)ok=ok&&o.includes('لا وصفة في بنكك تبدأ عند هذا العمر أو قبله.');
  for(const r of next)ok=ok&&o.includes('لسه بدري: '+r.n+' من '+r.from+' شهرًا (بعد '+(r.from-age)+' شهر).');
  return ok;}
 if(id===70){const count=+SC,R=rs.map(v=>({n:v[0],s:+v[1],h:+v[2]})),sat=[...R].sort((a,b)=>b.s-a.s||b.h-a.h||AL(a.n,b.n)),hyd=[...R].sort((a,b)=>b.h-a.h||b.s-a.s||AL(a.n,b.n));
  let ok=o.includes('تركيبات سحور من مكونات بيتك وتقديراتك أنتِ للشبع والترطيب؛ كل تركيبة تجمع الأعلى شبعًا مع الأعلى ترطيبًا بالتناوب.');
  for(let i=0;i<count;i++){const a=sat[i%sat.length];let b=hyd[i%hyd.length];if(b.n===a.n)b=hyd[(i+1)%hyd.length];ok=ok&&o.includes('سحور '+(i+1)+': '+a.n+' (شبع '+a.s+') + '+b.n+' (ترطيب '+b.h+').');}
  return ok&&o.includes('الأعلى شبعًا عندك: '+sat[0].n+' ('+sat[0].s+' من 5)، والأعلى ترطيبًا: '+hyd[0].n+' ('+hyd[0].h+' من 5).')&&o.includes('وليست نصيحة طبية أو غذائية');}
 const wk=+SC,ex=rs.map(v=>({n:v[0],s:v[1],m:+v[2]}));let ok=o.includes('خطة تجهيز يد من تمارينك على '+wk+' أسابيع، تزيد دقيقتين كل أسبوع بحد أقصى 6 دقائق زيادة.')&&o.includes('الحدود: التصاعد حسابي من دقائقك وتمارينك فقط');
 for(let w=1;w<=wk;w++){const add=Math.min(6,(w-1)*2),l=ex.map(e=>({n:e.n,m:e.m+add}));ok=ok&&o.includes('الأسبوع '+w+': '+l.map(e=>e.n+' '+e.m+'د').join('، ')+' — المجموع '+sm(l.map(e=>e.m))+'د.');}
 for(const s of ['قبضة','قوة أصابع','تآزر']){const l=ex.filter(e=>e.s===s);ok=ok&&o.includes(l.length?s+': '+l.length+' تمارين ('+l.map(e=>e.n).join('، ')+').':s+': لا تمرين في قائمتك.');}
 return ok;
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[10,37,70,856]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4303)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
  await p.click('[data-row]:nth-child(1) [data-del]');ck(T+' delete first row keeps output for the rest',(await state()).length===n-1&&(id===10?!!(await p.$('[data-err]')):!!(await p.$('[data-out]'))));
  ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
 ck(`${id} ${tag} per-audience heads`,heads.size===Math.max(1,themes.length));ck(`${id} ${tag} no js errors`,errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
