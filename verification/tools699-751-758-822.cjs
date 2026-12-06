// e2e for tools 699, 751, 758, 822: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4379));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='',SC3='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={699:2,751:3,758:1,822:2};const BAD={699:'abc',751:'abc',758:'abc',822:'abc'};const CH={699:4,751:3,822:2};const DELERR={758:1};
const NVM={'طلب مكتمل مؤهل':'طلب ملغى','طلب ملغى':'طلب مكتمل مؤهل','استبدال مكافأة':'طلب ملغى','قبض بيع':'صرف مشروع','صرف مشروع':'رد بيع','رد بيع':'ضخ مالك','ضخ مالك':'سحب مالك','سحب مالك':'قبض بيع','مبتدئة':'متوسطة','متوسطة':'متقدمة','متقدمة':'مبتدئة'};const NV=(id,c)=>NVM[c];
const EXP=(id,rs,o)=>{
 if(id===699){const threshold=+SC,customers=new Map();let k=o.includes('سجل ولاء داخلي: كل طلب مكتمل مؤهل بنقطة واحدة');
  const events=rs.map(([eid,customer,date,type,ref])=>({id:eid,customer,date,type,ref})).sort((a,b2)=>a.date<b2.date?-1:a.date>b2.date?1:0);
  for(const e of events){if(!customers.has(e.customer))customers.set(e.customer,{orders:0,used:0,cancelled:0});const c=customers.get(e.customer);
   if(e.type==='طلب مكتمل مؤهل')c.orders++;else if(e.type==='طلب ملغى')c.cancelled++;else c.used++;
   k=k&&o.includes(e.id+' / '+e.customer+' / '+e.date+': '+e.type+(e.type==='طلب ملغى'?'، لا نقاط':'')+'.');}
  for(const [ref,c] of customers){const earned=Math.floor(c.orders/threshold),remaining=c.orders%threshold;
   k=k&&o.includes(ref+': طلبات مؤهلة '+c.orders+'؛ ملغاة '+c.cancelled+'؛ مكافآت مكتسبة '+earned+'؛ مستبدلة '+c.used+'؛ متاحة '+(earned-c.used)+'؛ تقدم الدورة الحالية '+remaining+'/'+threshold+'؛ طلبات مؤهلة للدورة التالية '+(threshold-remaining)+'.');}
  return k;}
 if(id===751){const month=SC,cent=v=>Math.round(+v*100),opening=cent(SC2),counted=SC3==='لم يعد'?null:cent(SC3),days=new Map(),tot={'قبض بيع':0,'رد بيع':0,'صرف مشروع':0,'ضخ مالك':0,'سحب مالك':0};
  let k=o.includes('دفتر حركة نقد لمشروع في '+month+'،');
  for(const [ref,date,type,amount] of rs){const value=cent(amount),incoming=['قبض بيع','ضخ مالك'].includes(type);
   if(!days.has(date))days.set(date,{incoming:0,outgoing:0,count:0});const d=days.get(date);d[incoming?'incoming':'outgoing']+=value;d.count++;tot[type]+=value;}
  let balance=opening,negative=0;
  for(const [date,d] of [...days].sort((a,b2)=>a[0]<b2[0]?-1:a[0]>b2[0]?1:0)){const before=balance;balance+=d.incoming-d.outgoing;if(balance<0)negative++;
   k=k&&o.includes(date+': افتتاح محسوب '+MN(before/100)+'؛ قبض '+MN(d.incoming/100)+'؛ صرف '+MN(d.outgoing/100)+'؛ إقفال محسوب '+MN(balance/100)+'؛ قيود '+d.count+(balance<0?'؛ رصيد سالب يحتاج مراجعة إدخال أو تمويل غير مسجل':'')+'.');}
  const business=tot['قبض بيع']-tot['رد بيع']-tot['صرف مشروع'],owner=tot['ضخ مالك']-tot['سحب مالك'];
  k=k&&o.includes('قبض بيع '+MN(tot['قبض بيع']/100)+'؛ رد بيع '+MN(tot['رد بيع']/100)+'؛ صرف مشروع '+MN(tot['صرف مشروع']/100)+'؛ صافي حركة تشغيل نقدية '+MN(business/100)+'، ليست ربحًا.');
  k=k&&o.includes('ضخ مالك '+MN(tot['ضخ مالك']/100)+'؛ سحب مالك '+MN(tot['سحب مالك']/100)+'؛ صافي تمويل مالك '+MN(owner/100)+'، ليس مبيعات أو مصروف تشغيل.');
  k=k&&o.includes('افتتاح '+MN(opening/100)+' + حركة تشغيل '+MN(business/100)+' + تمويل مالك '+MN(owner/100)+' = ختام محسوب '+MN(balance/100)+'؛ أيام إقفال سالبة '+negative+'.');
  k=k&&o.includes(counted===null?'العد الختامي لم يدخل، لا تطابق مفترض.':'عد فعلي ختامي '+MN(counted/100)+'؛ فرق العد ناقص المحسوب '+MN((counted-balance)/100)+'؛ '+(counted===balance?'متطابق حسابيًا فقط':'فرق يحتاج تسوية بمصدره دون إنشاء قيد تلقائي'));
  return k;}
 if(id===758){const year=+SC,quarter=+SC2,cent=v=>Math.round(+v*100),months=[];
  let k=o.includes('تقرير ربع '+quarter+' من '+year+' لثلاثة أشهر كاملة مدخلة يدويًا');
  for(const [month,sales,returns,cogs,expenses,orders,days] of rs){const [s,r,c,e]=[sales,returns,cogs,expenses].map(cent),n=+orders,work=+days;
   months.push({month,net:s-r,cogs:c,expenses:e,result:s-r-c-e,orders:n,days:work});}
  months.sort((a,b2)=>a.month<b2.month?-1:a.month>b2.month?1:0);
  const total=months.reduce((a,r)=>{for(const key of ['net','cogs','expenses','result','orders','days'])a[key]+=r[key];return a;},{net:0,cogs:0,expenses:0,result:0,orders:0,days:0});
  const pct=(n,d)=>d?String(Math.round(n/d*10000)/100)+'%':'غير معرف لمقام صفر';
  for(let i=0;i<months.length;i++){const r=months[i];
   k=k&&o.includes(r.month+': صافي مبيعات مدخل '+MN(r.net/100)+'؛ ناتج مبسط '+MN(r.result/100)+'؛ هامش ناتج '+pct(r.result,r.net)+'؛ طلبات '+r.orders+'؛ أيام '+r.days+'.');
   if(i){const prev=months[i-1],delta=r.net-prev.net;
    k=k&&o.includes('تغير صافي المبيعات عن الشهر السابق '+MN(delta/100)+'؛ نسبته '+pct(delta,prev.net)+'. تغير الناتج '+MN((r.result-prev.result)/100)+'.');}}
  k=k&&o.includes('الربع: صافي مبيعات '+MN(total.net/100)+'؛ تكلفة مباع '+MN(total.cogs/100)+'؛ مصروفات '+MN(total.expenses/100)+'؛ ناتج مبسط '+MN(total.result/100)+'؛ هامش ربع مرجح '+pct(total.result,total.net)+'.');
  k=k&&o.includes('طلبات '+total.orders+'؛ متوسط صافي قيمة الطلب '+(total.orders?MN(total.net/100/total.orders):'غير معرف لعدم وجود طلبات')+'؛ أيام تشغيل '+total.days+'؛ صافي مبيعات لكل يوم '+(total.days?MN(total.net/100/total.days):'غير معرف لعدم وجود أيام مسجلة')+'.');
  const best=Math.max(...months.map(v=>v.result)),worst=Math.min(...months.map(v=>v.result));
  return k&&o.includes('أعلى ناتج مبسط مع التعادل: '+months.filter(v=>v.result===best).map(v=>v.month).join('، ')+'؛ أقل: '+months.filter(v=>v.result===worst).map(v=>v.month).join('، ')+'؛ شهور ناتجها سالب '+months.filter(v=>v.result<0).length+'/3.');}
 const skill=SC,hours=+SC2,order={'مبتدئة':0,'متوسطة':1,'متقدمة':2};
 const cs=rs.map(([n,lv,total,done,mins])=>({n,lv,t:+total,d:+done,m:+mins,left:+total-+done}));
 const sorted=[...cs].sort((a,b2)=>order[a.lv]-order[b2.lv]),perWeek=hours*60;
 let totLeftMin=0,totWeeks=0,k=o.includes('مسارك في '+skill+' مرتبًا بالمستوى من كورسات جمعتِها أنتِ، بإيقاع '+hours+' ساعة أسبوعيًا:');
 for(const c of sorted){const lm=c.left*c.m,wk=c.left===0?0:Math.ceil(lm/perWeek);totLeftMin+=lm;totWeeks+=wk;
  k=k&&o.includes(c.n+' ('+c.lv+'): أنجزتِ '+c.d+' من '+c.t+' درسًا؛ المتبقي '+c.left+' درسًا = '+lm+' دقيقة'+(c.left===0?' — مخلص بحسب سجلك':' ≈ '+wk+' '+(wk===1?'أسبوع':'أسابيع')+' بإيقاعك')+'.');}
 const totL=cs.reduce((s,c)=>s+c.t,0),doneL=cs.reduce((s,c)=>s+c.d,0),next=sorted.find(c=>c.left>0);
 k=k&&o.includes('تقدمك الكلي: '+doneL+' من '+totL+' درسًا ('+Math.round(doneL/totL*100)+'٪)، والمتبقي '+totLeftMin+' دقيقة ≈ '+totWeeks+' أسابيع بإيقاعك الحالي.');
 return k&&o.includes(next?'خطوتك الجاية: '+next.n+' ('+next.lv+').':'كل كورسات المسار مخلصة بحسب سجلك');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[699,751,758,822]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4379)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 const state=()=>p.$$eval('[data-row]',els=>els.map(e=>[...e.querySelectorAll('input,select')].map(i=>i.value)));
 const inp=(r,k)=>`[data-row]:nth-child(${r}) > :nth-child(${k})`;
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes}`,themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of (themes.length?themes:['default'])){await go();if(t!=='default')await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');{const all=await p.$$('label.set-field input');SC=all.length>0?await all[0].evaluate(e=>e.value):'';SC2=all.length>1?await all[1].evaluate(e=>e.value):'';SC3=all.length>2?await all[2].evaluate(e=>e.value):'';}let o=AR(await p.$eval('[data-out]',e=>e.textContent));
  let rs=await state();
  ck(T+' every example row appears with its own details in engine output',EXP(id,rs,o));
  if(CH[id]){const col=CH[id];const cur=(await state())[0][col-1];const nv=NV(id,cur);
   await p.selectOption(inp(1,col),nv);const after=await state();const o2=AR(await p.$eval('[data-out]',e=>e.textContent));
   ck(T+' choice change updates engine output',EXP(id,after,o2)&&after[0][col-1]===nv);await p.selectOption(inp(1,col),cur);}
  if(id in DI){const di=DI[id]+1;await p.fill(inp(1,di),BAD[id]);ck(T+' bad input rejected',!!(await p.$('[data-err]')));
  await p.fill(inp(1,di),rs[0][DI[id]]);ck(T+' fixed input clears error',!(await p.$('[data-err]')));}
  const n=rs.length;await p.click('[data-add]');ck(T+' blank row: no error',!(await p.$('[data-err]'))&&(await state()).length===n+1);
  await p.click(`[data-row]:nth-child(${n+1}) [data-del]`);ck(T+' delete row',(await state()).length===n);
  await p.click('[data-row]:nth-child(1) [data-del]');
  if(DELERR[id]){ck(T+' delete first row surfaces the engine limit on screen',(await state()).length===n-1&&!!(await p.$('[data-err]')));
   await p.click('[data-ex]');ck(T+' example restores valid output',!(await p.$('[data-err]'))&&!!(await p.$('[data-out]')));}
  else ck(T+' delete first row keeps output for the rest',(await state()).length===n-1&&!!(await p.$('[data-out]')));
  ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
 ck(`${id} ${tag} per-audience heads`,heads.size===Math.max(1,themes.length));ck(`${id} ${tag} no js errors`,errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
