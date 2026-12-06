// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4359));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={1006:1,1008:2,1016:1};const BAD={1006:'abc',1008:'abc',1016:'abc'};const CH={};
const NV=()=>'';
const sm=a=>a.reduce((s,v)=>s+v,0);const r2=n=>Math.round(n*100)/100;const AL=(a,b)=>a.localeCompare(b,'ar');
const EXP=(id,rs,o)=>{
 if(id===283){const h=new Set(SC.split(/[،,]/).map(v=>v.trim()).filter(Boolean)),mn=+SC2,ac=rs.map(([n,m,nd])=>({n,m:+m,nd:nd.split(/[،,]/).map(v=>v.trim()).filter(Boolean)})),ok=ac.filter(a=>a.m<=mn&&a.nd.every(v=>h.has(v))).sort((a,b)=>b.m-a.m||AL(a.n,b.n)),no=ac.filter(a=>!ok.includes(a));
  let k=o.includes('بدائل للشاشة خلال '+mn+'د من الموجود في بيتك، من أنشطة كتبتِها.');if(!ok.length)k=k&&o.includes('لا نشاط يناسب الوقت والموجود');
  for(const a of ok.slice(0,3))k=k&&o.includes(a.n+': '+a.m+'د، يحتاج '+(a.nd.join('، ')||'لا شيء')+'.');
  if(no.length)k=k&&o.includes('مستبعد: '+no.map(a=>a.n).join('، ')+' (ناقص أو أطول من الوقت).');return k;}
 if(id===1006){const bl=rs.map(([m,h,b])=>({m,h:+h,b:+b})),base=+SC,pl=+SC2,per=bl.map(v=>({...v,c:(v.b-base)/(v.h*30)})),avg=sm(per.map(v=>v.c))/per.length;
  let k=true;for(const v of per)k=k&&o.includes(v.m+': '+v.h+' ساعات يوميًا، زيادة '+r2(v.b-base)+' عن الأساس، '+r2(v.c)+' لكل ساعة تكييف (شهر من 30 يومًا).');
  return k&&o.includes('متوسط '+r2(avg)+' لكل ساعة تكييف.')&&o.includes('لو شغلتِ '+pl+' ساعات يوميًا: تقدير '+r2(base+avg*pl*30)+' (الأساس '+base+').');}
 if(id===1008){const b=+SC,it=rs.map(([c,n,p])=>({c,n,p:+p})),g=new Map();for(const v of it){if(!g.has(v.c))g.set(v.c,[]);g.get(v.c).push(v);}
  let k=o.includes('ميزانية العودة للمدرسة لكل طفل '+b+' من أرقامك أنتِ');
  for(const [c,l] of g){const t=sm(l.map(v=>v.p));k=k&&o.includes(c+': صرفتِ '+r2(t)+'، '+(t<=b?'باقي '+r2(b-t):'تجاوزتِ بـ'+r2(t-b))+'؛ '+l.map(v=>v.n+' '+(v.p===0?'(من العام الماضي)':v.p)).join('، ')+'.');}
  return k&&o.includes(g.size+' أطفال، الإجمالي '+r2(sm(it.map(v=>v.p)))+'.');}
 const inc=+SC,q=rs.map(([n,m])=>({n,m:+m})),T=sm(q.map(v=>v.m)),s=[...q].sort((a,b)=>b.m-a.m);
 let k=true;s.forEach((v,i)=>{k=k&&o.includes((i+1)+'. '+v.n+': '+r2(v.m)+' ('+r2(v.m/inc*100)+'% من الدخل)');});
 return k&&o.includes('مجموع المصاريف '+r2(T)+'.')&&o.includes(T<=inc?'المتبقي من الدخل '+r2(inc-T)+'.':'المصاريف أكثر من الدخل بمقدار '+r2(T-inc)+'.');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[283,1006,1008,1016]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4359)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
