// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4311));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={84:1,62:1,52:1,36:1};const BAD={84:'abc',62:'abc',52:'abc',36:'abc'};const CH={};
const NVM={};const NV=()=>undefined;
const sm=a=>a.reduce((s,v)=>s+v,0);
const EXP=(id,rs,o)=>{
 if(id===84){const cash=+SC,tr=+SC2,a=rs.map(v=>({n:v[0],t:+v[1]*+v[2]})),total=sm(a.map(v=>v.t))+tr;let ok=true;for(const v of a)ok=ok&&o.includes(v.n+': '+MN(v.t)+'.');
  return ok&&o.includes('قيمة المنتجات '+MN(total-tr)+' + انتقال '+MN(tr)+' = '+MN(total)+'.')&&o.includes(cash>=total?'الباقي المتوقع '+MN(cash-total)+'.':'القائمة تتجاوز المتاح '+MN(total-cash)+'.')&&o.includes('تقدير قبل الشراء بأسعارك.');}
 if(id===62){const g=+SC,mg=+SC2;let total=0,ok=o.includes('كميات '+g+' مدعوًا بهامش '+mg+'% من حصص وأسعار أدخلتِها. لا أسعار حية ولا شراء.');
  for(const [n,por,pr,sz] of rs){const need=g*+por*(100+mg)/100,packs=Math.ceil(need/+sz-1e-9),cost=Math.round(packs*+pr*100)/100,left=packs*+sz-need;total+=Math.round(packs*+pr*100);ok=ok&&o.includes(n+': المطلوب '+Math.round(need*100)/100+'، '+packs+' عبوات، الزيادة '+Math.round(left*100)/100+'، التكلفة '+MN(cost)+'.');}
  return ok&&o.includes('إجمالي التكلفة '+MN(total/100)+'، للفرد '+MN(total/100/g)+'.');}
 if(id===52){const need=+SC,cap=+SC2,a=rs.map(v=>{const price=+v[1],size=+v[2],count=Math.ceil(need/size);return {name:v[0],price,size,count,total:count*price,q:count*size};}).sort((x,y)=>x.price/x.size-y.price/y.size),fe=a.filter(v=>v.q<=cap);let ok=true;
  for(const v of a)ok=ok&&o.includes(v.name+': سعر الوحدة '+MN(v.price/v.size)+'. يلزم '+v.count+' عبوة بتكلفة '+MN(v.total)+' وكمية '+MN(v.q)+'، زائد عن الحاجة '+MN(v.q-need)+(v.q>cap?'، يتجاوز سعة التخزين والاستهلاك المدخلة':'')+'.');
  return ok&&o.includes(fe.length?'أقل دفع لتغطية الحاجة ضمن السعة: '+[...fe].sort((x,y)=>x.total-y.total)[0].name+'.':'لا عرض يغطي الحاجة ضمن سعة التخزين المدخلة.')&&o.includes('لا افتراض صلاحية أو خلط بين وحدات.');}
 const pc=+SC,b=+SC2,f=pc/b,r1=n=>Math.round(n*10)/10,tot=sm(rs.map(v=>+v[1]*f));let ok=o.includes('مقادير لـ'+pc+' قطعة بدل '+b+' بالجرام (المعامل '+r1(f)+').');
 for(const [n,g] of rs)ok=ok&&o.includes(n+': '+r1(+g*f)+' جم.');
 return ok&&o.includes('المجموع '+r1(tot)+' جم، تقريبًا '+r1(tot/pc)+' جم للقطعة قبل الطهي.');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[84,62,52,36]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4311)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
