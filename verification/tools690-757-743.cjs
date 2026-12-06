// e2e for tools 690, 757, 743: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4389));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={690:1,757:1,743:3};const BAD={690:'abc',757:'abc',743:'abc'};const CH={690:8,743:8};const DELERR={757:1};
const NVM={'ملاءمة استخدام راجعتها':'لم تراجع','لم تراجع':'ملاءمة استخدام راجعتها','قابل للمقارنة':'غير قابل للمقارنة','غير قابل للمقارنة':'قابل للمقارنة'};const NV=(id,c)=>NVM[c];
const EXP=(id,rs,sv,o)=>{
 if(id===690){const item=sv[0].split('|').map(x=>+x.trim()),clearance=+sv[1],orders=+sv[2],budget=Math.round((+sv[3])*100);
  const needed=item.map(v=>v+2*clearance),orientations=[[0,1,2],[1,0,2]];
  let k=o.includes('مقارنة تغليف لمنتج واحد لكل عبوة، بأبعاد داخلية تدخلينها.');
  const results=[];
  for(const [ref,l,w,h,pack,price,extra,review,note] of rs){
   const box=[+l,+w,+h],size=+pack,value=Math.round((+price)*100),accessory=Math.round((+extra)*100);
   const fit=orientations.find(or=>or.every((axis,i)=>needed[axis]<=box[i]+1e-9)),packs=Math.ceil(orders/size),left=packs*size-orders,total=packs*value+orders*accessory,per=total/orders;
   results.push({ref,total,eligible:Boolean(fit)&&review==='ملاءمة استخدام راجعتها'&&per<=budget});
   k=k&&o.includes(`${ref} / ${note}: ${fit?'يتسع حسابيًا مع فراغ الجوانب وبقاء الارتفاع':'لا يتسع حسابيًا مع الفراغ المطلوب'}؛ ${review}.`);
   k=k&&o.includes(`شراء ${packs} حزمة؛ عبوات متبقية ${left}؛ دفع حزم وإضافات ${MN(total/100)}؛ تكلفة دفع موزعة على الطلبات الحالية ${MN(per/100)}؛ ${per<=budget?'داخل حد تكلفة الطلب':'فوق حد تكلفة الطلب'}.`);}
  const valid=results.filter(v=>v.eligible),min=valid.length?Math.min(...valid.map(v=>v.total)):null;
  k=k&&o.includes(min===null?'لا خيار يستوفي الحساب الهندسي والمراجعة اليدوية وحد التكلفة.':`الأقل دفعًا ضمن البوابات المدخلة مع التعادل: ${valid.filter(v=>v.total===min).map(v=>v.ref).join('، ')}. لا توصية بمادة آمنة أو جودة فعلية.`);
  return k&&o.includes('تكلفة دفع');}
 if(id===757){const cents=v=>Math.round((+v)*100),profit=cents(sv[0]),loss=cents(sv[1]),cash=cents(sv[2]),due=cents(sv[3]);
  const buckets=rs.map(([label,percent],index)=>({label,percent:+percent,index}));
  const net=Math.max(0,profit-loss),liquid=Math.max(0,cash-due),amount=Math.min(net,liquid);let floors=0;
  for(const r of buckets){const product=amount*r.percent;r.cents=Math.floor(product/100);r.remainder=product%100;floors+=r.cents;}
  let remaining=amount-floors;
  for(const r of [...buckets].sort((a,b2)=>b2.remainder-a.remainder||a.index-b2.index)){if(!remaining)break;r.cents++;remaining--;}
  let k=o.includes('خطة تخصيص فقط بنسب تختارينها، لا نصيحة استثمار أو سحب فعلي.')
   &&o.includes(`ربح مدخل ${MN(profit/100)} ناقص خسائر تريدين تغطيتها ${MN(loss/100)}؛ ربح بعد التغطية بحد أدنى صفر ${MN(net/100)}؛ خسائر لم تغط ${MN(Math.max(0,loss-profit)/100)}.`)
   &&o.includes(`سيولة ${MN(cash/100)} ناقص التزامات محجوزة ${MN(due/100)}؛ متاح نقدي بحد أدنى صفر ${MN(liquid/100)}؛ عجز التزامات ${MN(Math.max(0,due-cash)/100)}.`)
   &&o.includes(`حد التخصيص الأصغر بين الربح بعد التغطية والمتاح النقدي ${MN(amount/100)}؛ ربح بعد التغطية غير مخصص لعدم توافر نقد ${MN((net-amount)/100)}؛ سيولة بعد الحجز خارج هذا التخصيص ${MN((liquid-amount)/100)} ليست ربحًا إضافيًا مفترضًا.`);
  for(const r of buckets)k=k&&o.includes(`${r.label}: ${r.percent}% = ${MN(r.cents/100)}.`);
  return k&&o.includes(`مجموع مخصص ${MN(buckets.reduce((a2,b2)=>a2+b2.cents,0)/100)} مطابق لحد التخصيص.`);}
 const asof=Date.parse(sv[0]+'T00:00:00Z'),age=+sv[1],mine=+sv[2],spec=sv[3];
 let k=o.includes('أسعار أدخلتِها يدويًا، لا جلب سوق أو تحقق مصدر أو ادعاء سعر محدث.');
 const values=[];
 for(const [ref,code,date,quantity,price,shipping,note,comparable] of rs){
  const d=Date.parse(date+'T00:00:00Z'),q=+quantity,p2=+price,s2=+shipping,days=(asof-d)/86400000,unit=p2/q;
  const reasons=[];if(code!==spec)reasons.push('رمز مواصفة مختلف');if(comparable!=='قابل للمقارنة')reasons.push('غير قابل للمقارنة حسب اختيارك');if(days>age)reasons.push('أقدم من الحد '+days+' يوم');
  k=k&&o.includes(`${ref}: سعر المنتج للوحدة ${MN(unit)}؛ شامل توصيل العبوة موزعًا على وحداتها ${MN((p2+s2)/q)}؛ فرق موصوف: ${note}. ${reasons.length?'مستبعد: '+reasons.join('؛ '):'داخل عينة المقارنة المدخلة'}.`);
  if(!reasons.length)values.push(unit);}
 if(values.length){values.sort((a,b2)=>a-b2);const n=values.length,median=n%2?values[Math.floor(n/2)]:(values[n/2-1]+values[n/2])/2,delta=mine-median;
  k=k&&o.includes(`عينة قابلة للمقارنة ${n} عرض؛ أقل سعر وحدة ${MN(values[0])}؛ وسيط ${MN(median)}؛ أعلى ${MN(values[values.length-1])}.`);
  k=k&&o.includes(`سعرك ${MN(mine)} مقابل وسيط قبل التوصيل: فرق ${MN(delta)}؛ ${median?'نسبة فرق '+(Math.round(delta/median*10000)/100)+'%':'نسبة فرق غير معرفة لأن الوسيط صفر'}.`);}
 else k=k&&o.includes('لا عينة تستوفي رمز المواصفة والقابلية وعمر السعر، لا مقارنة أو وسيط مفترض.');
 return k&&o.includes('العينة ليست ممثلة للسوق');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[690,757,743]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4389)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 const state=()=>p.$$eval('[data-row]',els=>els.map(e=>[...e.querySelectorAll('input,select')].map(i=>i.value)));
 const svals=()=>p.$$eval('label.set-field input',els=>els.map(e=>e.value));
 const inp=(r,k)=>`[data-row]:nth-child(${r}) > :nth-child(${k})`;
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes}`,themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of (themes.length?themes:['default'])){await go();if(t!=='default')await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');let o=AR(await p.$eval('[data-out]',e=>e.textContent));
  let rs=await state();const sv=await svals();
  ck(T+' every example row appears with its own details in engine output',EXP(id,rs,sv,o));
  if(CH[id]){const col=CH[id];const cur=(await state())[0][col-1];const nv=NV(id,cur);
   await p.selectOption(inp(1,col),nv);const after=await state();const o2=AR(await p.$eval('[data-out]',e=>e.textContent));
   ck(T+' choice change updates engine output',EXP(id,after,sv,o2)&&after[0][col-1]===nv);await p.selectOption(inp(1,col),cur);}
  if(id in DI){const di=DI[id]+1;await p.fill(inp(1,di),BAD[id]);ck(T+' bad input rejected',!!(await p.$('[data-err]')));
  await p.fill(inp(1,di),rs[0][DI[id]]);ck(T+' fixed input clears error',!(await p.$('[data-err]')));}
  const n=rs.length;await p.click('[data-add]');ck(T+' blank row: no error',!(await p.$('[data-err]'))&&(await state()).length===n+1);
  await p.click(`[data-row]:nth-child(${n+1}) [data-del]`);ck(T+' delete row',(await state()).length===n);
  await p.click('[data-row]:nth-child(1) [data-del]');
  if(DELERR[id]){ck(T+' delete first row surfaces the engine limit on screen',(await state()).length===n-1&&!!(await p.$('[data-err]')));}
  else ck(T+' delete first row keeps output for the rest',(await state()).length===n-1&&!!(await p.$('[data-out]')));
  ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
 ck(`${id} ${tag} per-audience heads`,heads.size===Math.max(1,themes.length));ck(`${id} ${tag} no js errors`,errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
