// e2e for tools 908, 883, 386, 736: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4376));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={908:3,883:5,386:3,736:3};const BAD={908:'abc',883:'abc',386:'abc',736:'abc'};const CH={908:3,386:3,736:2};
const NVM={'مؤكد':'تقديري','تقديري':'مؤكد','احتفاظ':'تبرع','تبرع':'مراجعة','مراجعة':'احتفاظ','مشروع':'بيت','بيت':'مشروع'};const NV=(id,c)=>NVM[c];
const EXP=(id,rs,o)=>{
 if(id===908){const av=Math.round(+SC*100);let low=0,high=0,confirmed=0,unknown=0,excluded=0,k=o.includes('تكاليف من إدخالك لا جدول رسوم رسمي');
  for(const [name,qty,status,min,max] of rs){const q=+qty,a=Math.round(+min*100),b=Math.round(+max*100);
   if(status==='مجهول'||status==='غير مطلوب'){if(status==='مجهول')unknown++;else excluded++;k=k&&o.includes(name+': '+status+'، خارج المجموع العددي.');continue;}
   const lo=a*q,hi=b*q;low+=lo;high+=hi;if(status==='مؤكد')confirmed+=lo;
   k=k&&o.includes(name+': '+q+' مرات، '+status+'، '+MN(lo/100)+' إلى '+MN(hi/100)+'.');}
  k=k&&o.includes('رسوم مؤكدة '+MN(confirmed/100)+'، مجموع البنود المعروفة بين '+MN(low/100)+' و'+MN(high/100)+'. مجهول '+unknown+' بنود، غير مطلوب '+excluded+'.');
  if(unknown)k=k&&o.includes('المجموع غير نهائي لوجود رسوم مجهولة');
  else if(av<low)k=k&&o.includes('المخصص أقل من الحد الأدنى المعروف بمقدار '+MN((low-av)/100)+'.');
  else if(av<high)k=k&&o.includes('المخصص يغطي الحد الأدنى لا الأعلى، نقص عن الأعلى '+MN((high-av)/100)+'.');
  else k=k&&o.includes('المخصص يغطي الحد الأعلى المدخل، يتبقى '+MN((av-high)/100)+'، بشرط اكتمال القائمة وصحة أسعارها.');
  return k&&o.includes('القيم تقديرات شخصية لا إثبات رسوم');}
 if(id===883){const month=SC,budget=Math.round(+SC2*100),byMode=new Map(),byPurpose=new Map();let gross=0,received=0,passengers=0,k=o.includes('سجل تكلفة مواصلات الأسرة '+month+'،');
  for(const [rid,date,purpose,mode,riders,paid,refund] of rs){const n=+riders,a=Math.round(+paid*100),r=Math.round(+refund*100);gross+=a;received+=r;passengers+=n;
   for(const [map,key] of [[byMode,mode],[byPurpose,purpose]]){const v=map.get(key)||{count:0,net:0,riders:0};v.count++;v.net+=a-r;v.riders+=n;map.set(key,v);}
   k=k&&o.includes(rid+' / '+date+' / '+purpose+' / '+mode+': '+n+' ركاب، صافي الأسرة '+MN((a-r)/100)+'.');}
  const net=gross-received,remaining=budget-net;
  k=k&&o.includes('رحلات مسجلة '+rs.length+'، رحلات ركاب '+passengers+'، مدفوع '+MN(gross/100)+'، مستلم فعليًا '+MN(received/100)+'، صافي '+MN(net/100)+'.');
  k=k&&o.includes('ميزانية '+MN(budget/100)+'، '+(remaining<0?'تجاوز':'باقي')+' '+MN(Math.abs(remaining)/100)+'، متوسط صافي الرحلة '+MN(net/rs.length/100)+'، ومتوسط صافي رحلة الراكب '+MN(net/passengers/100)+'.');
  for(const [label,map] of [['حسب الوسيلة',byMode],['حسب الغرض',byPurpose]])for(const [key,v] of map)k=k&&o.includes(label+' / '+key+': '+v.count+' رحلات، صافي '+MN(v.net/100)+'، حصة من الصافي '+(net?MN(v.net/net*100)+'٪':'غير محسوبة عند صفر الصافي')+'.');
  return k&&o.includes('لا تسعير حي أو مسار');}
 if(id===386){const season=SC,capacity=+SC2;let available=0,storage=0,wash=0,repair=0,donation=0,review=0,k=o.includes('فرز موسمي كمي من سجل يدوي');
  for(const [ref,itemSeason,decision,total,clean,fix,intersection] of rs){const [n,c,f,i]=[total,clean,fix,intersection].map(Number);
   const ready=c-i,needsWash=n-c,needsBoth=f-i,union=needsWash+f-needsBoth;
   if(decision==='مراجعة'){review+=n;k=k&&o.includes(ref+': '+n+' قطعة قرارها مراجعة، لا نفترض تبرعًا أو تخزينًا أو استخدامًا.');continue;}
   if(decision==='تبرع'){donation+=n;k=k&&o.includes(ref+': '+n+' قطعة لمرشح تبرع يدوي، '+ready+' نظيفة وجافة بلا إصلاح، و'+union+' تحتاج عناية.');continue;}
   const incoming=itemSeason===season||itemSeason==='طوال السنة';
   if(incoming)available+=ready;else storage+=ready;wash+=needsWash;repair+=f;
   k=k&&o.includes(ref+': '+(incoming?'للاستخدام بالموسم الحالي':'للموسم الخارج')+'؛ جاهز '+ready+'؛ تحتاج نظافة/تجفيف '+needsWash+'؛ إصلاح '+f+'؛ تحتاج الاثنين '+needsBoth+'؛ قطع تحتاج عناية دون تكرار '+union+'.');}
  k=k&&o.includes('جاهز للاستخدام الحالي من المحتفظ به '+available+'؛ جاهز حسابيًا لتخزين الموسم الخارج '+storage+'؛ سعة مدخلة '+capacity+'؛ '+(storage>capacity?'زيادة على سعة التخزين '+(storage-capacity)+' قطعة':'متبق سعة '+(capacity-storage)+' قطعة'));
  return k&&o.includes('للمحتفظ به فقط: نظافة/تجفيف '+wash+' وإصلاح '+repair+' مهمتان قد تخصان نفس القطعة. مرشح تبرع '+donation+'؛ قرار مراجعة '+review+'.');}
 const cents=v=>Math.round(+v*100),books=new Map([['مشروع',{opening:cents(SC),income:0,spend:0,inbound:0,outbound:0}],['بيت',{opening:cents(SC2),income:0,spend:0,inbound:0,outbound:0}]]),transfers=new Map();let k=o.includes('دفتران بعملة واحدة');
 for(const [ref,book,kind,value,transfer] of rs){const b=books.get(book),n=cents(value);
  if(kind.startsWith('تحويل')){if(!transfers.has(transfer))transfers.set(transfer,[]);transfers.get(transfer).push({book,kind,n});}
  else if(kind==='دخل')b.income+=n;else b.spend+=n;}
 for(const pair of transfers.values())for(const t of pair){const b=books.get(t.book);if(t.kind==='تحويل داخل')b.inbound+=t.n;else b.outbound+=t.n;}
 const fmt=n=>(n/100).toFixed(2);let initial=0,income=0,spend=0,closing=0;
 for(const [name,bk] of books){const close=bk.opening+bk.income-bk.spend+bk.inbound-bk.outbound;initial+=bk.opening;income+=bk.income;spend+=bk.spend;closing+=close;
  k=k&&o.includes(name+': افتتاح '+fmt(bk.opening)+'، دخل خارجي '+fmt(bk.income)+'، صرف خارجي '+fmt(bk.spend)+'، تحويل داخل '+fmt(bk.inbound)+'، تحويل خارج '+fmt(bk.outbound)+'، إقفال حسابي '+fmt(close)+(close<0?' / رصيد سالب في السجل، راجعيه':'')+'.');
  if(name==='مشروع')k=k&&o.includes('فرق الدخل والصرف المسجل للمشروع '+fmt(bk.income-bk.spend)+' قبل التحويلات، ليس ربحًا محاسبيًا.');}
 return k&&o.includes('مطابقة الدفترين: افتتاح '+fmt(initial)+' + دخل خارجي '+fmt(income)+' - صرف خارجي '+fmt(spend)+' = إقفال '+fmt(closing)+'. التحويلات المتطابقة '+transfers.size+' لا تغير الإجمالي.')&&o.includes('لا نقل أموال أو ربط بنك');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[908,883,386,736]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4376)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
