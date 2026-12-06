// e2e for scalar tools 87, 118, 224, 142, 149: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4384));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
const DI={47:1,50:1,107:0,553:0,87:0,118:0,224:0,142:0,149:0};const BAD={47:'abc',50:'abc',107:'abc',553:'3',87:'abc',118:'abc',224:'abc',142:'abc',149:'abc'};
const MENU=[['مشي هادئ في المكان',0],['سكوات بطيء',0],['رفع ركبة واقف بالتناوب ببطء',0],['خطوات جانبية بطيئة',1],['جسر أرداف على الأرض',0],['بلانك على الركب',0],['وقوف على أطراف الأصابع وإنزال بطيء',0],['إطالة جانبية واقفة',0]];
const EXP=(id,v,o)=>{
 if(id===47){const q=+v[0],daily=+v[1],days=+v[2],need=daily*days;
  return o.includes(`استهلاك الأسرة المدخل ${MN(daily)} في اليوم. يكفي المخزون ${MN(q/daily)} يومًا.`)
   &&o.includes(`لفترة ${days} يومًا تحتاجين ${MN(need)}. ${q>=need?`فائض تقديري ${MN(q-need)}`:`نقص تقديري ${MN(need-q)}`}.`)
   &&o.includes('كل الكميات بنفس الوحدة. المعدل مقاس لأسرتك لا تقدير احتياجات غذائية بحسب عدد الأفراد.');}
 if(id===50){const q=+v[0],used=+v[1],period=+v[2],rate=used/period;
  return o.includes(`معدل الاستهلاك المسجل ${MN(rate)} وحدة في اليوم.`)
   &&o.includes(`المتبقي يكفي نحو ${MN(q/rate)} يومًا عند استمرار المعدل نفسه.`)
   &&o.includes('هذا توقع نفاد من بياناتك، وليس تاريخ صلاحية أو إشعارًا أو ضمانًا.');}
 if(id===107){const before=+v[0],shown=+v[1],offer=+v[2];
  const verdict=offer<before?'العرض أقل من سعرك السابق بالأرقام المدخلة.':offer===before?'السعر يساوي سعرك السابق، رغم أي نسبة في الإعلان.':'السعر أعلى من سعرك السابق.';
  return o.includes(`التخفيض مقابل السعر المشطوب ${MN((shown-offer)/shown*100)}٪.`)
   &&o.includes(`الفرق عن سعرك السابق ${MN(before-offer)}، ${MN((before-offer)/before*100)}٪.`)
   &&o.includes(verdict)&&o.includes('هذه مقارنة لا إثبات تلاعب أو حكم قانوني.');}
 if(id===87){const price=+v[0],count=+v[1],bundle=+v[2],charged=+v[3],percent=+v[4];
  const groups=Math.floor(count/bundle),loose=count%bundle,bogo=(groups*charged+loose)*price,discount=count*price*(1-percent/100);
  let k=o.includes(`شراء ${count} وحدة فقط. مجموعات كاملة ${groups} ووحدات خارجها ${loose}.`)
   &&o.includes(`عرض ${bundle} بسعر ${charged}: ${MN(bogo)}.`)&&o.includes(`خصم ${MN(percent)}٪: ${MN(discount)}.`);
  k=k&&o.includes(bogo===discount?'العرضان متساويان حسابيًا.':`${bogo<discount?'عرض المجموعة':'الخصم المئوي'} أقل بمقدار ${MN(Math.abs(bogo-discount))}.`);
  return k&&o.includes('يفترض أن الوحدات المنفردة بسعرها الكامل، ولا جمع بين العرضين.');}
 if(id===118){const a=(+v[0])+(+v[1])-(+v[2]),b2=(+v[3])+(+v[4]);
  let k=o.includes(`الأونلاين النهائي المدخل ${MN(a)}.`)&&o.includes(`المحل مع المشوار ${MN(b2)}.`);
  k=k&&o.includes(a===b2?'متساويان حسابيًا.':`${a<b2?'الأونلاين':'المحل مع المشوار'} أقل بمقدار ${MN(Math.abs(a-b2))}.`);
  return k&&o.includes('وقتك وجهدك غير مسعرين هنا.');}
 if(id===224){const amount=+v[0],ps=[+v[1],+v[2],+v[3]],q=+v[4];
  const total=Math.round(amount/q),raw=ps.map(x=>total*x/100),counts=raw.map(Math.floor);
  let remaining=total-counts.reduce((a2,b2)=>a2+b2,0);
  const order=[0,1,2].sort((a2,b2)=>(raw[b2]-counts[b2])-(raw[a2]-counts[a2])||a2-b2);
  for(let i=0;i<remaining;i++)counts[order[i%3]]++;
  let k=true;['صرف','ادخار','صدقة'].forEach((w,i)=>{k=k&&o.includes(`${w}: ${MN(counts[i]*q)} (${counts[i]} وحدة نقدية بمقدار ${MN(q)}).`);});
  return k&&o.includes(`المجموع الموزع ${MN(counts.reduce((a2,b2)=>a2+b2,0)*q)}، بلا زيادة أو نقص عن المستلم.`)&&o.includes('تقريب بأكبر باقي');}
 if(id===142){const step=+v[0],done=+v[1],goal=step*52*53/2,saved=step*done*(done+1)/2;
  let k=o.includes(`هدف التحدي: ${MN(goal)} خلال 52 أسبوعًا.`)
   &&o.includes(`بحسب الأسابيع المنتهية: ${MN(saved)}، والمتبقي ${MN(goal-saved)}.`)
   &&o.includes(done===52?'اكتمل الجدول المدخل.':`الأسبوع التالي ${done+1}: ${MN(step*(done+1))}. آخر أسبوع يحتاج ${MN(step*52)}`);
  for(let i=0;i<52;i++)k=k&&o.includes(`الأسبوع ${i+1}: ${MN(step*(i+1))}${i<done?'، مؤشّر كمنتهٍ':''}`);
  return k;}
 if(id===149){const essential=+v[0],saved=+v[1],monthly=+v[2],target=essential*3,left=Math.max(target-saved,0);
  let k=o.includes(`هدف ثلاثة شهور من الضروريات ${MN(target)}. الرصيد ${MN(saved)} يغطي ${MN(saved/essential)} شهر.`)
   &&o.includes(`المتبقي ${MN(left)}. ${left?`يلزم ${Math.ceil(left/monthly)} شهرًا بخطوة ${MN(monthly)} شهريًا دون عائد.`:'الهدف مغطى.'}`);
  for(const n of [1,2,3])k=k&&o.includes(`مرحلة ${n} شهر من المصروف: ${MN(essential*n)}، ${saved>=essential*n?'مغطاة بالأرقام المدخلة':`ينقصها ${MN(essential*n-saved)}`}.`);
  return k&&o.includes('خطة حسابية وليست توصية مالية أو ضمان أمان.');}
 const mins=+v[0],space=v[1],menu=MENU.filter(x=>space==='واسعة'||!x[1]),n=menu.length,base=Math.floor(mins/n),rem=mins-base*n;
 let k=o.includes(`جلسة ${mins} دقيقة بلا قفز وبلا صوت، لمساحة ${space}؛ كل الحركات منخفضة الأثر ولا إنزال أثقال فيها.`),t=0;
 menu.forEach((x,i)=>{const d=base+(i<rem?1:0);k=k&&o.includes(`من الدقيقة ${t} إلى ${t+d}: ${x[0]} (${d} د).`);t+=d;});
 return k&&o.includes('نفذي على سجادة وبقدم ثابتة، وتوقفي عند ألم أو دوخة');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[87,118,224,142,149]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4384)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 const vals=()=>p.$$eval('label.set-field input',els=>els.map(e=>e.value));
 const inp=k=>`label.set-field:nth-of-type(${k+1}) input`;
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes}`,themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of (themes.length?themes:['default'])){await go();if(t!=='default')await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');const o=AR(await p.$eval('[data-out]',e=>e.textContent));const v=await vals();
  ck(T+' engine output matches every entered field',EXP(id,v,o));
  const di=DI[id];await p.fill(inp(di),BAD[id]);ck(T+' bad input rejected',!!(await p.$('[data-err]')));
  await p.fill(inp(di),v[di]);ck(T+' fixed input clears error',!(await p.$('[data-err]')));
  ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
 ck(`${id} ${tag} per-audience heads`,heads.size===Math.max(1,themes.length));ck(`${id} ${tag} no js errors`,errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
