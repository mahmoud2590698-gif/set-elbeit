// e2e for scalar tools 139, 154, 155, 218, 173: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4386));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
const DI={139:0,154:1,155:0,218:1,173:0};const BAD={139:'abc',154:'abc',155:'abc',218:'abc',173:'abc'};
const MENU=[['مشي هادئ في المكان',0],['سكوات بطيء',0],['رفع ركبة واقف بالتناوب ببطء',0],['خطوات جانبية بطيئة',1],['جسر أرداف على الأرض',0],['بلانك على الركب',0],['وقوف على أطراف الأصابع وإنزال بطيء',0],['إطالة جانبية واقفة',0]];
const EXP=(id,v,o)=>{
 if(id===139){const income=+v[0],fixed=+v[1],price=+v[2],deposit=+v[3],monthly=+v[4],months=+v[5],total=deposit+monthly*months;
  return o.includes(`السعر النقدي يمثل ${MN(price/income*100)}٪ من دخل شهر.`)
   &&o.includes(`إجمالي التقسيط المدخل: ${MN(total)}. الفرق عن النقدي: ${total>=price?'زيادة':'أقل بمقدار'} ${MN(Math.abs(total-price))}.`)
   &&o.includes(`المتبقي شهريًا بعد الالتزامات والقسط: ${MN(income-fixed-monthly)}.`)
   &&o.includes('الحساب لا يشمل رسومًا لم تدخليها ولا يصدر حكمًا بالشراء أو حلال التقسيط.');}
 if(id===154){const ms=v[0].split(/[،,]/).map(x=>x.trim()).filter(Boolean),am=+v[1],mt=/^(\d{4})-(\d{2})$/.exec(v[2]);
  const pot=am*ms.length,r=n=>Math.round(n*100)/100;
  let k=o.includes(`جمعية ${ms.length} أعضاء، المبلغ ${r(am)} شهريًا، القبض ${r(pot)} كل شهر بالترتيب الذي كتبتِه.`);
  ms.forEach((m,ix)=>{const mo=Number(mt[2])-1+ix,y=Number(mt[1])+Math.floor(mo/12);
   k=k&&o.includes(`${y}-${String(mo%12+1).padStart(2,'0')}: يقبض ${m}`);});
  return k&&o.includes('هذا حساب للترتيب فقط؛ لا نتابع الدفع ولا نضمن أحدًا.');}
 if(id===155){const m=+v[0],n=+v[1],k2=+v[2],ra=+v[3],i2=ra/1200,r=x=>Math.round(x*100)/100;
  let dep=0;for(let q=1;q<=n;q++)dep+=m*Math.pow(1+i2,n-q);
  const gm=m*n*Math.pow(1+i2,n-k2);
  return o.includes(`مقارنة بعد ${n} شهرًا بفرض عائد ${ra}% سنويًا من إدخالك، بفائدة شهرية مركبة مبسطة.`)
   &&o.includes(`إيداع القسط كل شهر: ${r(dep)}.`)
   &&o.includes(`الجمعية (تقبضين ${r(m*n)} في الشهر ${k2} وتودعينها): ${r(gm)}.`)
   &&o.includes(gm>dep?`الجمعية أعلى بـ${r(gm-dep)}.`:gm<dep?`الإيداع أعلى بـ${r(dep-gm)}.`:'متساويان.')
   &&o.includes('ولا نتوقع عائدًا حقيقيًا، الرقم افتراضك.');}
 if(id===218){const clock=x=>{const [h2,m2]=x.split(':').map(Number);return h2*60+m2;},fmt=n2=>String(Math.floor(n2/60)).padStart(2,'0')+':'+String(n2%60).padStart(2,'0');
  let left=+v[1],t=clock(v[0]),n=0,studied=0,rests=0;const ses=+v[2],rest=+v[3],la=+v[4],lr=+v[5];
  const lines=[];let note='',stop='';
  while(left>0){const len=Math.min(ses,left);
   if(len<10&&n>0){note=`ملحوظة: باقي ${len}د أقل من 10د، لم نضف جلسة.`;break;}
   n++;lines.push(`${fmt(t)} إلى ${fmt(t+len)}: جلسة ${n}${len<ses?' (قصيرة)':''}.`);t+=len;left-=len;studied+=len;
   if(left<=0)break;
   const r=n%la===0?lr:rest;
   if(left<=r){stop=`باقي ${left}د لا تكفي بعد الراحة؛ توقفي هنا.`;break;}
   lines.push(`${fmt(t)} إلى ${fmt(t+r)}: راحة ${r===lr&&n%la===0?'طويلة':'قصيرة'}.`);t+=r;left-=r;rests+=r;}
  let k=o.includes(`جلسات من ${ses}د وراحة ${rest}د، بحسب أرقامك. لا ندعي نتيجة دراسية.`);
  for(const l of lines)k=k&&o.includes(l);
  if(note)k=k&&o.includes(note);
  if(stop)k=k&&o.includes(stop);
  return k&&o.includes(`مذاكرة ${studied}د في ${n} جلسات، راحة ${rests}د، ينتهي ${fmt(t)}.`);}
 const ck2=x=>{const [h2,m2]=x.split(':').map(Number);return h2*60+m2;},f=m2=>String(Math.floor(m2/60)).padStart(2,'0')+':'+String(m2%60).padStart(2,'0');
 const a=ck2(v[0]),b2=ck2(v[1]),g=+v[2],l=+v[3],sl=[];
 for(let t=a+g;t+l<=b2;t+=g)sl.push(t);
 let k=o.includes('جدول جلسات من فاصل تحددينه أنتِ؛ لا نحدد عدد الجلسات المناسب ولا نقترح فاصلًا طبيًا.');
 if(!sl.length)return k&&o.includes('لا جلسة تتسع داخل ساعات الشغل بهذا الفاصل.');
 sl.forEach((t,ix)=>{k=k&&o.includes(`جلسة ${ix+1}: ${f(t)} حتى ${f(t+l)}.`);});
 return k&&o.includes(`${sl.length} جلسة بين ${f(a)} و${f(b2)}، ${sl.length*l} دقيقة إجمالًا.`);
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[139,154,155,218,173]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4386)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
