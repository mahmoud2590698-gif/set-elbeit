// e2e for scalar tools 24, 44, 156, 157: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4385));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
const DI={24:0,44:2,156:2,157:1};const BAD={24:'abc',44:'abc',156:'abc',157:'abc'};
const MENU=[['مشي هادئ في المكان',0],['سكوات بطيء',0],['رفع ركبة واقف بالتناوب ببطء',0],['خطوات جانبية بطيئة',1],['جسر أرداف على الأرض',0],['بلانك على الركب',0],['وقوف على أطراف الأصابع وإنزال بطيء',0],['إطالة جانبية واقفة',0]];
const EXP=(id,v,o)=>{
 if(id===24){const amount=+v[0],from=v[1],to=v[2],cup=+v[3],tablespoon=+v[4],teaspoon=+v[5],original=+v[7],target=+v[8];
  const units={'كوب':cup,'ملعقة كبيرة':tablespoon,'ملعقة صغيرة':teaspoon,'مل':1,'جرام':null};
  const factor=target/original;let value=amount;
  if(from==='جرام'&&to!=='جرام')value=value/(+v[6])/units[to];
  else if(from!=='جرام'&&to==='جرام')value=value*units[from]*(+v[6]);
  else if(from!=='جرام')value=value*units[from]/units[to];
  let k=o.includes(`لـ${MN(target)} حصص بدل ${MN(original)}: ${MN(value*factor)} ${to}. معامل تكبير الوصفة ${MN(factor)}.`)
   &&o.includes(`الكمية الأصلية ${MN(amount)} ${from}، كوبيتك ${MN(cup)}مل، الملعقة الكبيرة ${MN(tablespoon)}مل والصغيرة ${MN(teaspoon)}مل.`);
  k=k&&o.includes(from==='جرام'||to==='جرام'?(from===to?'تحويل وزن لوزن، الكثافة لا تستخدم.':`كثافة المكون المدخلة ${MN(+v[6])} جرام لكل1مل`):'تحويل حجم لحجم، الكثافة لا تستخدم.');
  return k&&o.includes('النتيجة تقريب حسابي');}
 if(id===44){const asof=Date.parse(v[0]+'T00:00:00Z'),td=Date.parse(v[1]+'T00:00:00Z'),t=Math.round((+v[2])*100),s2=Math.round((+v[3])*100);
  const add=(ms,k2)=>{const d=new Date(ms),y=d.getUTCFullYear(),m=d.getUTCMonth()+k2,last=new Date(Date.UTC(y,m+1,0)).getUTCDate();return Date.UTC(y,m,Math.min(d.getUTCDate(),last));};
  let n=0;while(add(asof,n+1)<=td&&n<600)n++;
  const left=Math.max(0,t-s2),m=x=>MN(x/100);
  let k=o.includes('خطة ادخار لمبلغ وتاريخ حددتِهما. الدفعات في الشهر نفسه كل مرة، دون عائد أو فائدة.');
  if(left===0)return k&&o.includes(`المدخر ${m(s2)} يغطي المستهدف ${m(t)}. لا حاجة لدفعات.`);
  if(n===0)return k&&o.includes(`أقل من شهر كامل لتاريخ الحاجة؛ المطلوب دفعة واحدة ${m(left)}.`);
  const per=Math.ceil(left/n);
  return k&&o.includes(`المتبقي ${m(left)} على ${n} دفعات شهرية، كل دفعة ${m(per)}، آخرها ${new Date(add(asof,n)).toISOString().slice(0,10)}.`)
   &&o.includes(`مجموع الدفعات ${m(per*n)}، زيادة التقريب ${m(per*n-left)}.`);}
 if(id===156){const a=Date.parse(v[0]+'T00:00:00Z'),t=Date.parse(v[1]+'T00:00:00Z'),g=+v[2],sv=+v[3];
  const left=g-sv,days=Math.round((t-a)/864e5),mo=Math.max(1,Math.round(days/30)),wk=Math.max(1,Math.floor(days/7)),r=n2=>Math.round(n2*100)/100;
  let k=o.includes(`هدف المصيف ${g}، المدخر ${sv}، المتبقي ${r(left)}، بعد ${days} يومًا.`)
   &&o.includes(`تقريبًا ${r(left/mo)} شهريًا (${mo} شهر) أو ${r(left/wk)} أسبوعيًا (${wk} أسبوع).`)
   &&o.includes(`نسبة المحقق ${r(sv/g*100)}%.`);
  if(left===0)k=k&&o.includes('وصلتِ للهدف.');
  return k;}
 const rs=v[0],g=+v[1],s2=+v[2],w=+v[3],wt=+v[4],r=n2=>Math.round(n2*100)/100;
 return o.includes(`سبب ادخارك بكلماتك: «${rs}».`)
  &&o.includes(`المدخر ${s2} من ${g} (${r(s2/g*100)}%).`)
  &&o.includes(`لو سحبتِ ${w} يصبح ${r(s2-w)} (${r((s2-w)/g*100)}%) ويبعد الهدف بمقدار ${r(g-(s2-w))}.`)
  &&o.includes(`قاعدتك: انتظري ${wt} أيام قبل قرار السحب.`);
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[24,44,156,157]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4385)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
