// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4363));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={425:1,241:2,630:1,94:1};const BAD={425:'abc',241:'abc',630:'abc',94:'abc'};const CH={630:3};
const NVM={'مؤكد':'تقدير','تقدير':'مؤكد'};const NV=(id,c)=>NVM[c];
const sm=a=>a.reduce((s,v)=>s+v,0);const r2=n=>Math.round(n*100)/100;
const EXP=(id,rs,o)=>{
 if(id===425){const tariff=+SC,fixed=+SC2,q=rs.map(([name,c,w,h,d])=>({name,kwh:(+c)*(+w)*(+h)*(+d)/1000})).sort((a,b)=>b.kwh-a.kwh),total=sm(q.map(v=>v.kwh));let k=true;
  for(const v of q)k=k&&o.includes(v.name+': '+MN(v.kwh)+' كيلووات ساعة؛ تكلفة طاقة '+MN(v.kwh*tariff)+'؛ '+MN(total?v.kwh/total*100:0)+'٪ من الطاقة المدخلة.');
  return k&&o.includes('الإجمالي '+MN(total)+' كيلووات ساعة؛ طاقة '+MN(total*tariff)+' + رسوم '+MN(fixed)+' = '+MN(total*tariff+fixed)+'.');}
 if(id===241){const inc=+SC,m=new Map();let mo=0,yr=0;for(const [k,s,pr,n,mm] of rs){const a=Math.round(+pr*(+n)*100)/100,b=Math.round(a*(+mm)*100)/100,o2=m.get(k)||{a:0,b:0,s:[]};o2.a+=a;o2.b+=b;o2.s.push(s+' '+a);m.set(k,o2);mo+=a;yr+=b;}
  let k=true;for(const [c,x] of m)k=k&&o.includes(c+': شهريًا '+r2(x.a)+' ('+x.s.join('، ')+')، سنويًا '+r2(x.b)+'.');
  k=k&&o.includes('الإجمالي: شهريًا '+r2(mo)+' في الأشهر الكاملة، سنويًا '+r2(yr)+'.');if(inc>0)k=k&&o.includes('نسبة الشهري من الدخل الذي كتبتِه: '+Math.round(mo/inc*1000)/10+'%.');return k;}
 if(id===630){const c=v=>Math.round(+v*100),budget=c(SC),t={'مؤكد':0,'تقدير':0};let unk=0,paid=0,paidEst=0;const un=[];
  for(const [n,v,st,pd] of rs){const val=c(v),pay=c(pd);if(st==='مجهول'){unk++;un.push(n);continue;}t[st]+=val;paid+=pay;if(st==='تقدير')paidEst+=pay;}
  const known=t['مؤكد']+t['تقدير'],m=x=>MN(x/100);
  let k=o.includes('مؤكد '+m(t['مؤكد'])+'، تقديري '+m(t['تقدير'])+'، المعروف '+m(known)+'، مدفوع '+m(paid)+'، متبقٍ على المعروف '+m(known-paid)+'.');
  k=k&&o.includes((known<=budget?'المعروف تحت الميزانية بـ'+m(budget-known):'المعروف يتجاوز الميزانية بـ'+m(known-budget))+'، وهذا قبل '+unk+' بنود مجهولة'+(unk?': '+un.join('، '):'')+'.');
  if(unk)k=k&&o.includes('لا نقول إن الميزانية تكفي قبل تسعير المجهول.');if(paidEst)k=k&&o.includes('تنبيه: مدفوع '+m(paidEst)+' على بنود ما زالت تقديرًا.');return k;}
 const device=SC,target=+SC2,q=rs.map(([m,pr,sh])=>({m,pr:+pr,sh})).sort((a,b)=>a.m<b.m?-1:1),cheap=q.reduce((a,b)=>b.pr<a.pr?b:a),last=q[q.length-1],first=q[0];
 let k=o.includes('تحليل رصدك أنتِ لأسعار '+device+' في '+q.length+' شهور');
 for(const x of q)k=k&&o.includes(x.m+': '+MN(x.pr)+(x.sh&&x.sh!=='-'?' ('+x.sh+')':'')+'.');
 k=k&&o.includes('الأرخص في رصدك: '+MN(cheap.pr)+' في '+cheap.m+(cheap.sh&&cheap.sh!=='-'?' عند '+cheap.sh:'')+'.');
 k=k&&o.includes('آخر سعر رصدتِه '+MN(last.pr)+' في '+last.m+': '+(last.pr<=target?'وصل لسعرك المستهدف أو أقل':'أعلى من مستهدفك '+MN(target)+' بفارق '+MN(last.pr-target)+'.'));
 const d=Math.abs(last.pr-first.pr);return k&&o.includes('الاتجاه من أول رصد لآخره: '+(last.pr>first.pr?'ارتفاع':last.pr<first.pr?'انخفاض':'ثبات')+' '+MN(d)+' ('+r2(d/first.pr*100)+'٪).');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[425,241,630,94]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4363)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
