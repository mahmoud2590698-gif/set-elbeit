// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4277));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={96:2,58:1,28:1,334:1};const BAD={96:'abc',58:'abc',28:'abc',334:'abc'};const CH={96:4};
const NVM={'تم':'باق','باق':'تم'};const NV=(id,c)=>NVM[c];
const sm=a=>a.reduce((s,v)=>s+v,0);
const EXP=(id,rs,o)=>{
 if(id===96){const budget=+SC,a=rs.map(v=>({name:v[0],cost:+v[1]*+v[2],done:v[3]==='تم'})),paid=sm(a.filter(v=>v.done).map(v=>v.cost)),pending=sm(a.filter(v=>!v.done).map(v=>v.cost));
  let ok=true;for(const v of a)ok=ok&&o.includes((v.done?'تم':'باق')+'، '+v.name+': '+MN(v.cost)+'.');
  return ok&&o.includes('المعلّم تم '+MN(paid)+'. المتبقي من السقف الآن '+MN(budget-paid)+'.')&&o.includes('باقي القائمة '+MN(pending)+'. بعد إكمالها يصبح المتبقي '+MN(budget-paid-pending)+'.')&&o.includes(budget<paid+pending?'تنبيه: القائمة كاملة تتجاوز السقف المدخل.':'القائمة ضمن السقف المدخل.')&&o.includes('التعليم يدوي وليس دفعًا أو قراءة فاتورة.');}
 if(id===58){const b=Math.round(+SC*100),mm=v=>MN(v/100);let cum=0,over=0,tot=0,ok=o.includes('متابعة مبلغ المونة منفصلًا عن المصروف اليومي، من أرقام شهرية أدخلتِها.');
  for(const [mo,a] of rs){const c=Math.round(+a*100);tot+=c;const d=c-b;cum+=d;if(d>0)over++;ok=ok&&o.includes(mo+': '+mm(c)+'، '+(d>0?'فوق الميزانية بـ'+mm(d):d<0?'تحت الميزانية بـ'+mm(-d):'مطابق')+'، التراكمي '+(cum>0?'زيادة '+mm(cum):cum<0?'وفر '+mm(-cum):'صفر')+'.');}
  return ok&&o.includes('متوسط الفعلي '+mm(Math.round(tot/rs.length))+'، شهور فوق الميزانية '+over+' من '+rs.length+'.')&&o.includes('الوفر والزيادة حسابيان على ما سجلتِه ولا ينتقلان لحساب فعلي.');}
 if(id===28){const sv=+SC;let a=0,b=0,ok=o.includes('مقارنة نسختين لـ'+sv+' حصص من أرقامك.');
  for(const [n,q1,p1,q2,p2] of rs){const A=Math.round(+q1*+p1*100),B=Math.round(+q2*+p2*100);a+=A;b+=B;ok=ok&&o.includes(n+': فخمة '+MN(A/100)+'، اقتصادية '+MN(B/100)+'، الفرق '+(A>B?'-':A<B?'+':'')+MN(Math.abs(A-B)/100)+'.');}
  return ok&&o.includes('الإجمالي: فخمة '+MN(a/100)+'، اقتصادية '+MN(b/100)+'، للحصة '+MN(a/100/sv)+' مقابل '+MN(b/100/sv)+'.')&&o.includes('الاقتصادية '+(b<=a?'أقل':'أعلى')+' بـ'+MN(Math.abs(a-b)/100)+' ('+Math.round(Math.abs(a-b)/a*1000)/10+'% من الفخمة).');}
 const g=new Map();for(const [n,p,a] of rs){if(!g.has(n))g.set(n,[]);g.get(n).push({p:+p,a:+a});}
 let pA=0,aA=0,ok=o.includes('الوسيط من سجلك بداية للمراجعة وليس معيار سرعة أو تقييم فرد.');
 for(const [n,l] of g){const p=sm(l.map(v=>v.p)),a=sm(l.map(v=>v.a)),s=l.map(v=>v.a).sort((x,y)=>x-y),k=s.length,med=k%2?s[(k-1)/2]:(s[k/2-1]+s[k/2])/2;pA+=p;aA+=a;
  ok=ok&&o.includes(n+': '+k+' تنفيذات، تقدير مجموع '+MN(p)+' دقيقة وفعلي '+MN(a)+'؛ فرق '+MN(a-p)+' دقيقة. وسيط الزمن '+MN(med)+' ومتوسطه '+MN(a/k)+' دقيقة. معامل الفعلي إلى المقدر '+MN(a/p)+'.');}
 return ok&&o.includes('الإجمالي: مقدر '+MN(pA)+' وفعلي '+MN(aA)+' دقيقة، فرق '+MN(aA-pA)+'.');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[96,58,28,334]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4277)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 const state=()=>p.$$eval('[data-row]',els=>els.map(e=>[...e.querySelectorAll('input,select')].map(i=>i.value)));
 const inp=(r,k)=>`[data-row]:nth-child(${r}) > :nth-child(${k})`;
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes}`,themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of (themes.length?themes:['default'])){await go();if(t!=='default')await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');const sf=await p.$('label.set-field input');SC=sf?await sf.evaluate(e=>e.value):'';let o=AR(await p.$eval('[data-out]',e=>e.textContent));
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
