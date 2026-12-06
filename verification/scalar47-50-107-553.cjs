// e2e for scalar tools 47, 50, 107, 553: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4383));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
const DI={47:1,50:1,107:0,553:0};const BAD={47:'abc',50:'abc',107:'abc',553:'3'};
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
 const mins=+v[0],space=v[1],menu=MENU.filter(x=>space==='واسعة'||!x[1]),n=menu.length,base=Math.floor(mins/n),rem=mins-base*n;
 let k=o.includes(`جلسة ${mins} دقيقة بلا قفز وبلا صوت، لمساحة ${space}؛ كل الحركات منخفضة الأثر ولا إنزال أثقال فيها.`),t=0;
 menu.forEach((x,i)=>{const d=base+(i<rem?1:0);k=k&&o.includes(`من الدقيقة ${t} إلى ${t+d}: ${x[0]} (${d} د).`);t+=d;});
 return k&&o.includes('نفذي على سجادة وبقدم ثابتة، وتوقفي عند ألم أو دوخة');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[47,50,107,553]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4383)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
