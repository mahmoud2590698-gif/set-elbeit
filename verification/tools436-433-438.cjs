// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4371));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={436:3,433:2,438:4};const BAD={436:'abc',433:'abc',438:'abc'};const CH={433:6,438:7};
const NVM={'نعم':'لم يتحقق','لم يتحقق':'نعم'};const NV=(id,c)=>NVM[c];
const sm=a=>a.reduce((s,v)=>s+v,0);const AL=(a,b)=>a.localeCompare(b,'ar');
const EXP=(id,rs,o)=>{
 if(id===436){const days=+SC,rate=+SC2,dv=rs.map(([name,c,w,h,p],index)=>{const n=+c;return {name,h:+h,p:+p,index,cur:n*(+w)*(+h)*days/1000,pl:n*(+w)*(+p)*days/1000};});const before=sm(dv.map(v=>v.cur)),after=sm(dv.map(v=>v.pl));
  let k=o.includes('سيناريو '+days+' أيام بسعر ثابت افتراضي '+MN(rate)+' لكل كيلوات ساعة.');
  const s1=[...dv].sort((a,b)=>b.cur-a.cur||a.index-b.index);
  for(const d of s1)k=k&&o.includes(d.name+': حالي '+MN(d.cur)+' كيلوات ساعة، مخطط '+MN(d.pl)+'، فرق '+MN(d.cur-d.pl)+'، وفر حسابي '+MN((d.cur-d.pl)*rate)+'. تخفيض ساعات يومية للجهاز من '+MN(d.h)+' إلى '+MN(d.p)+' باختيارك.');
  k=k&&o.includes('أكبر3 استهلاكًا من الأجهزة المدرجة حاليًا: '+s1.slice(0,3).map(v=>v.name).join('، ')+'.');
  const s2=dv.filter(v=>v.cur>v.pl).sort((a,b)=>(b.cur-b.pl)-(a.cur-a.pl)||a.index-b.index).slice(0,3).map(v=>v.name).join('، ')||'لا تخفيض مسجل';
  return k&&o.includes('أكبر3 فروق موجبة في السيناريو: '+s2+'.')&&o.includes('كل الأجهزة المدرجة: حالي '+MN(before)+'، مخطط '+MN(after)+' كيلوات ساعة، فرق '+MN(before-after)+'، وفر افتراضي '+MN((before-after)*rate)+'.');}
 if(id===433){const days=+SC,price=+SC2;let before=0,after=0,excl=0,k=true;const rank=[];
  for(const [aid,label,ol,nl,times,review] of rs){const a=+ol,b=+nl,n=+times;if(review!=='نعم'){excl++;k=k&&o.includes(aid+' / '+label+': خارج السيناريو، التغيير لم يراجع. لا نفترض وفرًا.');continue;}
   const old=a*n*days,next=b*n*days,diff=old-next;before+=old;after+=next;rank.push({aid,diff});
   k=k&&o.includes(aid+' / '+label+': قبل '+MN(old)+' لتر، بعد '+MN(next)+' لتر، فرق قبل ناقص بعد '+MN(diff)+' لتر، '+(diff<0?'زيادة لا توفير':diff===0?'دون تغير':'خفض حسابي')+'.');}
  rank.sort((a,b)=>b.diff-a.diff||AL(a.aid,b.aid));const saving=before-after;
  return k&&o.includes('مجموع الأنشطة المراجعة فقط: قبل '+MN(before)+' لتر، بعد '+MN(after)+' لتر، الفرق '+MN(saving)+' لتر / '+MN(saving/1000)+' متر مكعب.')&&o.includes('أثر متغير افتراضي بسعرك '+MN(saving/1000*price)+'، '+(saving<0?'زيادة تكلفة افتراضية وليست وفرًا':'ليس خفضًا مضمونًا للفاتورة')+'. أنشطة مستبعدة '+excl+'.')&&o.includes('أكبر خفض موجب بين الأنشطة المدخلة: '+(rank.filter(v=>v.diff>0).map(v=>v.aid+' '+MN(v.diff)+' لتر').join('؛ ')||'لا يوجد')+'.');}
 const days=+SC,tariff=+SC2;let known=0,unknown=0,saved=0,k=true;const sc_=[];
 for(const [aid,label,count,watts,hours,off,review,critical] of rs){if(watts==='مجهول'){unknown++;k=k&&o.includes(aid+' / '+label+': قدرة استعداد مجهولة، خارج مجموع الطاقة والتوفير وليست صفرًا.');continue;}
  const c=+count,w=+watts,h=+hours,of=+off,kwh=c*w*h*days/1000,cut=c*w*of*days/1000;known+=kwh;const el=review==='نعم'&&critical==='لا';if(el){saved+=cut;sc_.push({aid,cut});}
  k=k&&o.includes(aid+' / '+label+': استعداد '+MN(kwh)+' kWh، تكلفة '+MN(kwh*tariff)+'، '+(el?'خفض حسابي مسموح ضمن مراجعتك '+MN(cut)+' kWh':'خارج سيناريو الإيقاف: '+(critical==='نعم'?'خدمة حرجة لا نقترح تعطيلها':'دليل المصنع لم يتحقق'))+'.');}
 sc_.sort((a,b)=>b.cut-a.cut||AL(a.aid,b.aid));
 return k&&o.includes('مجموع استعداد معروف '+MN(known)+' kWh، عدد أجهزة بقدرة مجهولة '+unknown)&&o.includes('خفض حسابي للخيارات المجتازة فقط '+MN(saved)+' kWh، قيمة بسعرك '+MN(saved*tariff)+'.')&&o.includes('ترتيب الخفض الحسابي: '+(sc_.filter(v=>v.cut>0).map(v=>v.aid+' '+MN(v.cut)+' kWh').join('؛ ')||'لا خيارات موجبة مستوفية')+'.');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[436,433,438]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4371)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
