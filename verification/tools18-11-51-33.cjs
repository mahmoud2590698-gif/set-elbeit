// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4317));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={18:1,11:1,51:1,33:1};const BAD={18:'abc',11:'abc',51:'abc',33:'abc'};const CH={11:3};
const NVM={'نعم':'لا','لا':'نعم'};const NV=(id,c)=>NVM[c];
const sm=a=>a.reduce((s,v)=>s+v,0);const r2=n=>Math.round(n*100)/100;
const EXP=(id,rs,o)=>{
 if(id===18){const base=+SC,people=+SC2,f=people/base;let ok=o.includes('معامل المقادير '+MN(f)+' من '+base+' إلى '+people+' فردًا.')&&o.includes('تكبير خطي للمقادير المدخلة فقط.');
  for(const [n,q,u] of rs)ok=ok&&o.includes(n+': '+MN(+q*f)+' '+u+'.');return ok;}
 if(id===11){const pe=+SC,lim=+SC2;let before=0,same=0,kg=0,ok=o.includes('كميات وتحضير لـ'+pe+' فردًا من جرامات ودقائق أدخلتِها.');
  for(const [n,g,pre,m] of rs){const grams=pe*+g,mins=Math.ceil(+m*pe/10-1e-9);kg+=grams;if(pre==='نعم')before+=mins;else same+=mins;ok=ok&&o.includes(n+': '+Math.round(grams/10)/100+'كجم، تحضير '+mins+'د، '+(pre==='نعم'?'اليوم السابق':'يوم المناسبة')+'.');}
  ok=ok&&o.includes('إجمالي '+Math.round(kg/10)/100+'كجم، تحضير اليوم السابق '+before+'د، يوم المناسبة '+same+'د.');
  return ok&&o.includes(before>lim||same>lim?'تنبيه: '+(before>lim?'اليوم السابق':'يوم المناسبة')+' يتجاوز حد '+lim+'د؛':'التوزيع داخل حدك اليومي.');}
 if(id===51){const b=+SC,t=+SC2,f=t/b;let ok=o.includes('تحويل وصفة من ناتج '+b+' إلى '+t+' بمعامل '+Math.round(f*1000)/1000+'. التحويل خطي بسيط.');
  for(const [n,q,u] of rs)ok=ok&&o.includes(n+': '+r2(+q*f)+' '+u+'.');
  return ok&&o.includes(f>3||f<1/3?'المعامل كبير أو صغير؛':'اضبطي التوابل والتسوية بالتذوق، فالتناسب الخطي تقريبي.');}
 const t=+SC,b=+SC2,f=t/b;let ok=o.includes('وصفة لـ'+t+' بدل '+b+': المعامل '+r2(f)+'.')&&o.includes('التوابل والملح والتسوية لا تكبر دائمًا بنفس المعامل؛ ابدئي بأقل وذوقي.');
 for(const [n,q,u] of rs)ok=ok&&o.includes(n+': '+r2(+q*f)+' '+u+'.');return ok;
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[18,11,51,33]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4317)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
