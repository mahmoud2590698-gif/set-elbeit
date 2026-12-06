// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4351));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={319:2,617:3};const BAD={319:'abc',617:'abc'};const CH={319:4,617:6};
const NVM={'نعم':'لا','لا':'نعم','مولود':'زيارة','زيارة':'مولود'};const NV=(id,c)=>NVM[c];
const sm=a=>a.reduce((s,v)=>s+v,0);
const EXP=(id,rs,o)=>{
 if(id===319){const w=SC,hrs=+SC2,ac=rs.map(([n,k,m,s])=>({n,k,m:+m,s})),target=hrs*60,fit=ac.filter(a=>(a.k===w||a.k==='الاتنين')&&a.s==='لا'),scr=ac.filter(a=>a.s==='نعم');
  let ok=o.includes('أنشطة '+w+' بلا شاشات من قائمتك لملء '+target+' دقيقة:');let t=0;const rest=[];
  for(const a of fit){if(t+a.m<=target){t+=a.m;ok=ok&&o.includes(a.n+': '+a.m+' دقيقة، يصل المجموع '+t+'.');}else rest.push(a.n);}
  ok=ok&&o.includes('المغطى '+t+' من '+target+' دقيقة'+(t<target?'، ويتبقى '+(target-t)+' دقيقة بلا نشاط من قائمتك':'')+'.');
  if(rest.length)ok=ok&&o.includes('لم تتسع: '+rest.join('، ')+'.');if(scr.length)ok=ok&&o.includes('مستبعدة لأنها بشاشة: '+scr.map(a=>a.n).join('، ')+'.');return ok;}
 const occ=SC,budget=+SC2,rows=rs.map(([n,have,buy,cost,mins,fit])=>({n,have,buy,cost:+cost,mins:+mins,fit})),fit=rows.filter(v=>v.fit===occ),within=fit.filter(v=>v.cost<=budget).sort((a,b)=>a.cost-b.cost||a.mins-b.mins),over=fit.filter(v=>v.cost>budget);
 let ok=o.includes('هدايا تصنعينها بإيدك لمناسبة '+occ+' من قائمتك أنتِ');
 if(within.length){for(const v of within)ok=ok&&o.includes(v.n+': شراء '+MN(v.cost)+'، شغل '+v.mins+' دقيقة، عندك: '+v.have+'، تشتري: '+v.buy+'.');
  ok=ok&&o.includes('إجمالي وقت شغل المناسب داخل ميزانيتك ('+MN(budget)+'): '+sm(within.map(v=>v.mins))+' دقيقة، منها '+within.filter(v=>v.cost===0).length+' بلا أي شراء.');}
 else ok=ok&&o.includes('لا فكرة من قائمتك تناسب المناسبة داخل الميزانية.');
 if(over.length)ok=ok&&o.includes('فوق الميزانية: '+over.map(v=>v.n+' ('+MN(v.cost)+')').join('، ')+'.');return ok;
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[319,617]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4351)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
