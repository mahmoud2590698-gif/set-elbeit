// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4343));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={32:1,79:2};const BAD={32:'abc',79:'abc'};const CH={};
const NVM={};const NV=()=>undefined;
const AL=(a,b)=>a.localeCompare(b,'ar');const SP=v=>String(v).split(/[،,]/).map(x=>x.trim()).filter(Boolean);
const EXP=(id,rs,o)=>{
 if(id===8){const lf=new Set(SP(SC)),idl=rs.map(([n,s])=>({n,s:SP(s)})),full=idl.filter(i=>i.s.every(v=>lf.has(v))),near=idl.filter(i=>!full.includes(i)&&i.s.filter(v=>!lf.has(v)).length===1);let ok=o.includes('أفكار من البواقي التي كتبتِها وقائمة أفكارك أنتِ؛ لا نخترع وصفات.');
  if(full.length){for(const i of full)ok=ok&&o.includes('تكفي الآن: '+i.n+' ('+i.s.join('، ')+').');}else ok=ok&&o.includes('لا فكرة تكتمل من البواقي.');
  for(const i of near)ok=ok&&o.includes('ينقصها صنف واحد: '+i.n+' (ينقص '+i.s.find(v=>!lf.has(v))+').');
  const used=new Set(full.flatMap(i=>i.s)),un=[...lf].filter(v=>!used.has(v));if(un.length)ok=ok&&o.includes('بواقي بلا فكرة: '+un.join('، ')+'.');return ok;}
 if(id===2){const pa=new Set(SP(SC)),ds=rs.map(([n,i])=>({n,i:SP(i)})),sc=ds.map(v=>({...v,miss:v.i.filter(q=>!pa.has(q))})).filter(v=>v.miss.length<=1).sort((a,b)=>a.miss.length-b.miss.length||AL(a.n,b.n)).slice(0,3);let ok=o.includes('أكلات من قايمتك أنتِ بما في بيتك؛ لا نخترع وصفات.');
  if(sc.length){for(const v of sc)ok=ok&&o.includes(v.miss.length?v.n+': ينقصها '+v.miss[0]+'.':v.n+': كل مكوناتها موجودة.');}else ok=ok&&o.includes('لا أكلة في قايمتك ينقصها أقل من صنف.');return ok;}
 if(id===32){const mp=+SC,ds=rs.map(([n,p,m,w])=>({n,p:+p,m:+m,w:+w})),okd=ds.filter(d=>d.p<=mp).sort((a,b)=>a.p-b.p||a.m-b.m||a.w-b.w||AL(a.n,b.n)),no=ds.filter(d=>d.p>mp);let ok=o.includes('أكلات بـ'+mp+' حلة أو أقل من قايمتك، الأقل حللًا ثم الأسرع.');
  if(okd.length){for(const d of okd)ok=ok&&o.includes(d.n+': '+d.p+' حلة، '+d.m+'د، '+d.w+' أطباق للغسيل.');}else ok=ok&&o.includes('لا أكلة بهذا العدد.');
  if(no.length)ok=ok&&o.includes('أكثر من '+mp+': '+no.map(d=>d.n).join('، ')+'.');return ok;}
 const mn=+SC,ts=rs.map(([n,pl,m,pr])=>({n,pl,m:+m,pr:+pr}));let t=0,ok=o.includes('ترتيب المهام قبل الضيوف في '+mn+' دقيقة، الأهم أولًا ثم الأقصر.');const skip=[];
 for(const v of [...ts].sort((a,b)=>a.pr-b.pr||a.m-b.m||AL(a.n,b.n))){if(t+v.m<=mn){t+=v.m;ok=ok&&o.includes(v.n+' ('+v.pl+'): '+v.m+'د، يصل المجموع '+t+'د.');}else skip.push(v);}
 ok=ok&&o.includes('المنفذ '+t+'د من '+mn+'د.');if(skip.length)ok=ok&&o.includes('لا يتسع: '+skip.map(v=>v.n+' ('+v.m+'د)').join('، ')+'.');return ok;
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[8,2,32,79]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4343)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
