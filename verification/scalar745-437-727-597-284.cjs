// e2e for scalar tools 745, 437, 727, 597, 284: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4387));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
const DI={745:0,437:0,727:1,597:0,284:1};const BAD={745:'abc',437:'abc',727:'موقوف',597:'2026-12-31',284:'abc'};
const MENU=[['مشي هادئ في المكان',0],['سكوات بطيء',0],['رفع ركبة واقف بالتناوب ببطء',0],['خطوات جانبية بطيئة',1],['جسر أرداف على الأرض',0],['بلانك على الركب',0],['وقوف على أطراف الأصابع وإنزال بطيء',0],['إطالة جانبية واقفة',0]];
const EXP=(id,v,o)=>{
 if(id===745){const price=+v[0],cost=+v[1],fee=+v[2],fixed=+v[3],target=+v[4];
  const floor=(cost+fixed+target)/(1-fee/100),minimum=Math.ceil(floor*100-1e-8)/100,profit=price*(1-fee/100)-cost-fixed;
  let k=o.includes(`الربح عند السعر الحالي ${MN(profit)} للوحدة بعد الرسوم المدخلة، قبل تكاليف عامة وضرائب غير مدخلة.`)
   &&o.includes(`أقل سعر يحافظ على ربحك المدخل ${MN(minimum)} للوحدة، مقرب للأعلى إلى0.01.`);
  if(minimum>price)k=k&&o.includes(`لا مساحة خصم تحقق هدفك. يلزم رفع السعر الحالي بمقدار ${MN(minimum-price)} على الأقل أو مراجعة التكاليف والهدف.`);
  else{const max=price-minimum;k=k&&o.includes(`أقصى خصم مبلغ ${MN(max)} من السعر الحالي، يعادل ${MN(max/price*100)}٪ تقريبًا.`);}
  return k&&o.includes('ليس نشر عرض أو اعتماد سعر أو شراء.');}
 if(id===437){const bill=+v[0],quote=+v[1],cover=+v[2],years=+v[3];
  const monthlySave=bill*cover/100,annual=monthlySave*12,payback=quote/annual,total=annual*years,net=total-quote,r=n=>Math.round(n*100)/100;
  return o.includes(`جدوى الطاقة الشمسية بأرقامك أنتِ: فاتورة ${MN(bill)} شهريًا وتغطية متوقعة ${cover}%.`)
   &&o.includes(`الوفر الشهري التقريبي ${MN(r(monthlySave))}، والسنوي ${MN(r(annual))}.`)
   &&o.includes(`استرداد عرض السعر ${MN(quote)} بعد حوالي ${Math.round(payback*10)/10} سنة من الوفر وحده.`)
   &&o.includes(`على ${years} سنة: وفر إجمالي ${MN(r(total))}، والصافي بعد استرداد التكلفة ${net>=0?MN(r(net))+' لصالحك':'لسه ناقص '+MN(r(-net))}.`)
   &&o.includes('الجدوى النهائية بدراسة شركة متخصصة تزور السطح');}
 if(id===727)return o.includes(`حالة الطلب ${v[0]}: ${v[1]}.${v[2]?' '+v[2]:''} راجعي النص قبل الإرسال.`);
 if(id===597){const hs=v[2].split(/[،,]/).map(x=>x.trim()).filter(Boolean),m=+v[1];
  let k=o.includes('لمة شهرية في نفس اليوم والاستضافة بالدور من أسماء أدخلتِها؛ لا تذكير تلقائي.');
  for(let ix=0;ix<m;ix++){const d=new Date(v[0]+'T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+ix);
   k=k&&o.includes(`${d.toISOString().slice(0,10)}: عند ${hs[ix%hs.length]}.`);}
  return k;}
 const ch=v[0],sd=+v[1],wd=+v[2],we=+v[3],al=v[4].split(/[،,]/).map(x=>x.trim()).filter(Boolean),nv=v[5].split(/[،,]/).map(x=>x.trim()).filter(Boolean),pn=v[6];
 const wk=sd*wd+(7-sd)*we;
 return o.includes(`اتفاق شاشة مكتوب لـ${ch}، يراجعه الجميع ويوافقون عليه قبل البدء. ليس نصيحة صحية.`)
  &&o.includes(`يوم دراسة: ${wd}د. يوم إجازة: ${we}د. الأسبوع: ${wk}د (${Math.round(wk/6)/10} ساعة).`)
  &&o.includes(`المسموح: ${al.join('، ')}.`)
  &&o.includes(`بلا شاشة: ${nv.length?nv.join('، '):'لم تحدد'}.`)
  &&o.includes(`الجزاء عند الكسر: ${pn}.`)
  &&o.includes(`المراجعة: ${v[7]}.`)
  &&o.includes('توقيعات: ____ (الطفل)   ____ (الأم)   ____ (الأب).');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[745,437,727,597,284]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4387)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
