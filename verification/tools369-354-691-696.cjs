// e2e for tools 369, 354, 691, 696: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4378));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={369:2,354:2,691:2,696:6};const BAD={369:'abc',354:'abc',691:'abc',696:'abc'};const CH={369:5,354:5,691:2};
const NVM={'رطب':'جاهز','جاهز':'جمع','جمع':'رطب','لازم':'اختياري','اختياري':'لازم','لكل طلب':'لكل رحلة','لكل رحلة':'لكل طلب','استلام عميل':'لكل طلب'};const NV=(id,c)=>NVM[c];
const EXP=(id,rs,o)=>{
 if(id===369){const capacity=+SC,pins=+SC2,items=rs.map(([ref,dest,slots,pn,state])=>({ref,dest,slots:+slots,pins:+pn,state}));
  const hanging=items.filter(t=>t.state!=='جمع'),ready=items.filter(t=>t.state==='جاهز'),collected=items.filter(t=>t.state==='جمع'),wet=items.filter(t=>t.state==='رطب');
  const sum=(a,key)=>a.reduce((v,t)=>v+t[key],0),used=sum(hanging,'slots'),usedPins=sum(hanging,'pins');
  const group=a=>{const m=new Map();for(const t of a){if(!m.has(t.dest))m.set(t.dest,[]);m.get(t.dest).push(t);}return [...m];};
  let k=o.includes('سجل '+items.length+' قطعة: رطب '+wet.length+'، جاهز للجمع '+ready.length+'، جُمع '+collected.length+'.');
  k=k&&o.includes('المشغول حاليًا '+used+'/'+capacity+' موضع، '+usedPins+'/'+pins+' مشبك. '+(used>capacity||usedPins>pins?'تجاوز في السعة المدخلة؛ الترتيب أدناه ليس اعتماد ملاءمة.':'ضمن الأعداد المدخلة فقط.'));
  k=k&&o.includes('بعد جمع الجاهز فقط: يبقى '+sum(wet,'slots')+' موضع و'+sum(wet,'pins')+' مشبك مشغول. تحرر '+sum(ready,'slots')+' موضع و'+sum(ready,'pins')+' مشبك.');
  const groups=group(hanging);let pos=1;
  for(const [dest,ts] of groups)for(const t of ts){k=k&&o.includes('مواضع '+pos+'-'+(pos+t.slots-1)+': '+t.ref+' / وجهة '+dest+' / '+t.pins+' مشبك.');pos+=t.slots;}
  let runs=0,last=null;for(const t of ready){if(t.dest!==last)runs++;last=t.dest;}
  const readyGroups=group(ready);
  k=k&&o.includes('خطة جمع الجاهز فقط: مجموعات وجهات '+readyGroups.length+' بدل '+runs+' كتلة بالترتيب المدخل؛ تقليل انتقالات بين الوجهات '+Math.max(0,runs-readyGroups.length)+'.');
  for(const [dest,ts] of readyGroups)k=k&&o.includes('اجمعي إلى '+dest+': '+ts.map(t=>t.ref).join('، ')+'.');
  if(!ready.length)k=k&&o.includes('لا قطعة معلّمة جاهزة للجمع.');
  return k;}
 if(id===354){const reserve=+SC,tasks=rs.map(([ref,name,dur,score,kind])=>({ref,name,dur:+dur,score:+score,kind}));
  const mandatory=tasks.filter(t=>t.kind==='لازم'),optional=tasks.filter(t=>t.kind==='اختياري'),required=mandatory.reduce((s,t)=>s+t.dur,0),capacity=60-reserve;
  if(required>capacity)return o.includes('المهام اللازمة '+required+' دقيقة، والمتاح '+capacity+' دقيقة بعد الاحتياط. عجز '+(required-capacity)+' دقيقة.')&&o.includes('لا خطة قابلة للتنفيذ بهذه المدخلات.');
  const dp=Array(capacity-required+1).fill(null);dp[0]={score:0,items:[]};
  for(const task of optional)for(let t=dp.length-1;t>=task.dur;t--){const prev=dp[t-task.dur];if(prev){const next={score:prev.score+task.score,items:[...prev.items,task]};if(!dp[t]||next.score>dp[t].score)dp[t]=next;}}
  let best=dp[0],minutes=0;for(let t=1;t<dp.length;t++)if(dp[t]&&dp[t].score>best.score){best=dp[t];minutes=t;}
  const chosen=new Set([...mandatory,...best.items].map(t=>t.ref));let cursor=0;
  let k=o.includes('خطة ساعة حسب تقديراتك: عمل '+(required+minutes)+' دقيقة، احتياط '+reserve+'، غير مستخدم '+(capacity-required-minutes)+'. مجموع أولوية '+(mandatory.reduce((s,t)=>s+t.score,0)+best.score)+'.');
  for(const task of tasks.filter(t=>chosen.has(t.ref))){k=k&&o.includes('من دقيقة '+cursor+' إلى '+(cursor+task.dur)+': '+task.ref+' / '+task.name+' / '+task.kind+'.');cursor+=task.dur;}
  k=k&&o.includes('احتياط آخر الساعة: من دقيقة '+(60-reserve)+' إلى60.');
  for(const task of tasks.filter(t=>!chosen.has(t.ref)))k=k&&o.includes('خارج الخطة: '+task.ref+' / '+task.name+' / '+task.dur+' دقيقة / أولوية '+task.score+'.');
  return k;}
 if(id===691){const orders=+SC,cent=v=>Math.round(+v*100),collected=cent(SC2),results=[];let k=o.includes('مقارنة حسابية لسيناريو توصيل كامل');
  for(const [ref,type,base,capacity,distance,perKm,minutes,hourly] of rs){const b2=cent(base),cap=+capacity,km=+distance,rate=cent(perKm),mins=+minutes,hour=cent(hourly);
   const units=type==='لكل رحلة'?Math.ceil(orders/cap):orders,cashPer=b2+Math.round(km*rate),cash=cashPer*units,labor=Math.round(mins*units*hour/60),paid=type==='استلام عميل'?0:collected*orders,net=cash-paid,expanded=net+labor;
   results.push({ref,cash,expanded});
   k=k&&o.includes(ref+': وحدات فوترة '+units+' '+(type==='لكل رحلة'?'رحلة':'طلب')+'؛ سعة '+cap+'؛ وقت منك '+mins*units+' دقيقة.');
   k=k&&o.includes('رسوم نقدية '+MN(cash/100)+'؛ وقت مقيم '+MN(labor/100)+'؛ توصيل محصل '+MN(paid/100)+'؛ صافي حمل نقدي '+MN(net/100)+'؛ حمل مع وقت '+MN(expanded/100)+'؛ حمل مع وقت لكل طلب '+MN(expanded/100/orders)+'.');}
  const min=Math.min(...results.map(v=>v.expanded));
  return k&&o.includes('أقل حمل مع وقت حسابيًا بالتعادل: '+results.filter(v=>v.expanded===min).map(v=>v.ref).join('، ')+'.');}
 const start=SC,end=SC2,cent=v=>Math.round(+v*100),products=new Map();let cancelled=0,outside=0,k=o.includes('أصناف مطلوبة من سطور طلبات مكتملة داخل الفترة');
 for(const [order,date,product,status,units,returned,value,refund] of rs){const n=+units,r=+returned,v=cent(value),f=cent(refund);
  if(status==='ملغى'){cancelled++;continue;}
  if(date<start||date>end){outside++;continue;}
  if(!products.has(product))products.set(product,{units:0,returned:0,net:0,orders:0});
  const p=products.get(product);p.units+=n;p.returned+=r;p.net+=v-f;if(n-r>0)p.orders++;}
 const all=[...products].map(([name,v])=>({name,...v,retained:v.units-v.returned})),total=all.reduce((s,v)=>s+v.retained,0);
 for(const p of all.sort((a,b2)=>b2.retained-a.retained||a.name.localeCompare(b2.name)))k=k&&o.includes(p.name+': وحدات مكتملة '+p.units+'؛ مرتجعة '+p.returned+'؛ صافي محتفظ به '+p.retained+'؛ طلبات احتفظت بوحدة على الأقل '+p.orders+'؛ صافي قيمة السطور '+MN(p.net/100)+'؛ حصة وحدات '+(total?Math.round(p.retained/total*10000)/100+'%':'غير معرفة لصافي وحدات صفر')+'.');
 for(const [field,label] of [['retained','صافي الوحدات'],['orders','عدد الطلبات المحتفظة'],['net','صافي قيمة السطور']]){const best=all.length?Math.max(...all.map(v=>v[field])):0;
  k=k&&o.includes(best>0?'الأعلى في '+label+' مع التعادل: '+all.filter(v=>v[field]===best).map(v=>v.name).join('، ')+'.':'لا أعلى موجب في '+label+' ضمن الفترة.');}
 return k&&o.includes('إجمالي صافي وحدات '+total+'؛ سطور ملغاة مستبعدة '+cancelled+'؛ سطور مكتملة خارج الفترة '+outside+'.');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[369,354,691,696]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4378)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
