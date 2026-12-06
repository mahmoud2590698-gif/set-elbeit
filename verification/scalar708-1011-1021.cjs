// e2e for scalar tools 708, 1011, 1021: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4388));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
const DI={708:0,1011:2,1021:0};const BAD={708:'abc',1011:'abc',1021:'abc'};
const MENU=[['مشي هادئ في المكان',0],['سكوات بطيء',0],['رفع ركبة واقف بالتناوب ببطء',0],['خطوات جانبية بطيئة',1],['جسر أرداف على الأرض',0],['بلانك على الركب',0],['وقوف على أطراف الأصابع وإنزال بطيء',0],['إطالة جانبية واقفة',0]];
const EXP=(id,v,o)=>{
 if(id===708){const w=+v[0],h=+v[1],a=+v[2],f=+v[3],ov=+v[4],fabric=+v[5];
  const fw=w+2*a,fh=h+2*a,bw=(w+ov)/2+a+2*f,backRows=2*bw<=fabric?1:2,total=(1+backRows)*fh;
  return o.includes('باترون حسابي لغلاف وسادة مستطيل بظهر ظرف من قطعتين')
   &&o.includes(`الوجه النهائي ${w} × ${h} سم، سماح خارجي ${a} سم، تداخل نهائي ${ov} سم.`)
   &&o.includes(`قصي وجهًا واحدًا: ${fw.toFixed(2)} × ${fh.toFixed(2)} سم.`)
   &&o.includes(`قصي ظهرين متساويين، كل منهما: ${bw.toFixed(2)} × ${fh.toFixed(2)} سم. العرض الأول أفقي والارتفاع ثانٍ، مع ثنية مزدوجة ${f} سم لحافة الفتحة الرأسية لكل ظهر.`)
   &&o.includes(`بعد طي الحافة مرتين يصبح العرض حتى خط الخياطة الخارجي ${(bw-2*f-a).toFixed(2)} سم لكل ظهر، فيكون التداخل ${ov.toFixed(2)} سم.`)
   &&o.includes(`تخطيط صفوف محافظ بلا تدوير: صف للوجه و${backRows} للظهرين على عرض ${fabric} سم. طول هندسي أدنى لهذا التخطيط ${total.toFixed(2)} سم`)
   &&o.includes('اختبري المقاس على ورق أو قماش تجريبي قبل قص الخامة.');}
 if(id===1011){const f2=v[0],g=v[1],ck=x=>{const [h2,m2]=x.split(':').map(Number);return h2*60+m2;};
  const a=ck(v[2]);let m=ck(v[3]),e=ck(v[4]);if(m<=a)m+=1440;if(e<=m)e+=1440;
  const h=n=>`${Math.floor(n/60)} س ${n%60} د`,t=n=>{n%=1440;return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');};
  return o.includes('فترات ليل بأوقات تحددينها أنتِ؛ لا نقترح عدد ساعات مناسبًا ولا ننصح بنظام نوم.')
   &&o.includes(`${f2}: يتولى الطفل من ${t(a)} إلى ${t(m)} (${h(m-a)})، وينام من ${t(m)} إلى ${t(e)} (${h(e-m)}) متصلة إن لم يُطلب.`)
   &&o.includes(`${g}: يتولى الطفل من ${t(m)} إلى ${t(e)} (${h(e-m)})، وينام من ${t(a)} إلى ${t(m)} (${h(m-a)}) متصلة إن لم يُطلب.`)
   &&o.includes(`إجمالي الليل ${h(e-a)}.`);}
 const m=+v[0],n=+v[1],k=+v[2],[y,mo]=v[3].split('-').map(Number);
 const at=ix=>{const t=y*12+(mo-1)+ix;return `${Math.floor(t/12)}-${String(t%12+1).padStart(2,'0')}`;},R=x=>Math.round(x*100)/100;
 return o.includes('حساب من أرقامك أنتِ للجمعية؛ نفترض قسطًا ثابتًا لكل الأعضاء وشهرًا واحدًا لكل دور، ولا نقيّم القرار.')
  &&o.includes(`شهر قبضك: ${at(k-1)} (الدور ${k} من ${n}).`)
  &&o.includes(`المبلغ الذي تقبضينه: ${R(m*n)}.`)
  &&o.includes(`أقساط قبل شهر القبض: ${k-1} = ${R(m*(k-1))}.`)
  &&o.includes(`أقساط بعد شهر القبض: ${n-k} = ${R(m*(n-k))}${n-k?` (آخر قسط ${at(n-1)})`:''}.`)
  &&o.includes(`آخر شهر في الجمعية: ${at(n-1)}.`);
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[708,1011,1021]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4388)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
