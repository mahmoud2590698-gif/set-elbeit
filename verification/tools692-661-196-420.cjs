// e2e for tools 692, 661, 196, 420: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4377));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={692:3,661:2,196:3,420:5};const BAD={692:'abc',661:'abc',196:'abc',420:'abc'};const CH={692:8,661:6,196:5};
const NVM={'نعم':'لم يتحقق','لم يتحقق':'نعم','أكد':'لم يؤكد','لم يؤكد':'أكد','لم يسأل':'متابعة','متابعة':'أجيب','أجيب':'لم يسأل'};const NV=(id,c)=>NVM[c];
const EXP=(id,rs,o)=>{
 if(id===692){const goal=+SC,budget=+SC2,items=[];let k=o.includes('خطة تجربة لاكتساب أول عميلات');
  for(const [cid,label,hours,cost,leads,rate,capacity,permission] of rs){const h=+hours,l=+leads,r=+rate,cap=+capacity;
   if(permission!=='نعم'){k=k&&o.includes(cid+': خارج الاختيار لأن إذن القناة لم يتحقق.');continue;}
   items.push({id:cid,label,h,c:Math.round(+cost*100),expected:Math.min(cap,l*r/100)});}
  let best=null;
  for(let mask=0;mask<2**items.length;mask++){let cost=0,h=0,e=0;const chosen=[];
   for(let i=0;i<items.length;i++)if(mask&(1<<i)){const t=items[i];cost+=t.c;h+=t.h;e+=t.expected;chosen.push(t);}
   if(cost>Math.floor(budget*100+1e-6))continue;const score=Math.min(goal,e);
   if(!best||score>best.score+1e-9||Math.abs(score-best.score)<1e-9&&(cost<best.cost||cost===best.cost&&h<best.h))best={chosen,cost,h,e,score};}
  for(const t of best.chosen)k=k&&o.includes(t.id+' / '+t.label+': تكلفة تجربة '+MN(t.c/100)+'، جهد '+MN(t.h)+' ساعة، تحول حسابي مقيد بالسعة '+MN(t.expected)+'.');
  k=k&&o.includes('ميزانية تجربة مختارة '+MN(best.cost/100)+' من '+MN(budget)+'، ساعات '+MN(best.h)+'، مجموع تحولات افتراضي قبل إزالة التكرار '+MN(best.e)+'، هدفك '+goal+'.');
  k=k&&o.includes(best.e>=goal?'يصل مجموع الافتراضات إلى الهدف حسابيًا فقط':'لا يبلغ مجموع الافتراضات الهدف ضمن الخيارات والسقف');
  return k;}
 if(id===661){const duration=+SC,care=SC2,sets=Array.from({length:7},()=>({'أ':[],'ب':[],'رعاية':[]}));let unconfirmed=0,k=o.includes('اقتراح وقت أسبوعي من فترات أكدتِها في السجل');
  const clock=v=>Number(v.slice(0,2))*60+Number(v.slice(3)),fmt=v=>String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0');
  for(const [cid,day,from,to,who,status] of rs){const a=clock(from),b2=clock(to);
   if(status==='أكد')sets[+day][who].push([a,b2]);else unconfirmed++;}
  const merge=rows=>{const out=[];for(const r of [...rows].sort((a2,b2)=>a2[0]-b2[0])){const last=out.at(-1);if(last&&r[0]<=last[1])last[1]=Math.max(last[1],r[1]);else out.push([...r]);}return out;};
  const intersect=(a2,b2)=>{const out=[];for(const x of a2)for(const y of b2){const left=Math.max(x[0],y[0]),right=Math.min(x[1],y[1]);if(right>left)out.push([left,right]);}return merge(out);};
  let count=0;
  for(let d=0;d<7;d++){let common=intersect(merge(sets[d]['أ']),merge(sets[d]['ب']));if(care==='نعم')common=intersect(common,merge(sets[d]['رعاية']));
   for(const [a2,b2] of common)if(b2-a2>=duration){count++;k=k&&o.includes('خيار '+count+': يوم '+d+'، نافذة مشتركة '+fmt(a2)+' إلى '+fmt(b2)+'، اقتراح بداية '+fmt(a2)+' ونهاية '+fmt(a2+duration)+' لمدة '+duration+' دقيقة.');}}
  k=k&&o.includes('خيارات نوافذ كافية '+count+'، فترات غير مؤكدة مستبعدة '+unconfirmed+'.');
  if(!count)k=k&&o.includes('لا نافذة تكفي المدة بشروط التأكيد والرعاية المدخلة');
  return k;}
 if(id===196){const visit=SC,budget=+SC2;let k=o.includes('بطاقة أسئلتك لموعد '+visit+'،'),used=0,cut=false;
  const rows=rs.map(([qid,question,priority,minutes,status,answer],index)=>({id:qid,question,p:+priority,m:+minutes,status,answer,index}));
  rows.sort((a2,b2)=>a2.p-b2.p||a2.index-b2.index);
  const later=[],answered=[];
  for(const q of rows){if(q.status==='أجيب'){answered.push(q);continue;}
   if(cut||used+q.m>budget){cut=true;later.push(q);continue;}
   used+=q.m;k=k&&o.includes(q.id+' / أولوية '+q.p+' / '+q.m+' دقائق / '+q.status+': '+q.question+(q.status==='متابعة'?' / ملاحظتك السابقة: '+q.answer:'')+'.');}
  k=k&&o.includes('خطة المناقشة '+used+' من '+budget+' دقيقة بتقديرك.');
  for(const q of later)k=k&&o.includes('لم يتسع تقديريًا '+q.id+': '+q.question+'.');
  for(const q of answered)k=k&&o.includes('مرجع أجيب '+q.id+': '+q.question+' / نص سجلته بنفسك: '+q.answer+'.');
  return k;}
 const month=v=>Number(v.slice(0,4))*12+Number(v.slice(5))-1,fmtM=v=>String(Math.floor(v/12)).padStart(4,'0')+'-'+String(v%12+1).padStart(2,'0'),now=month(SC),cents=v=>Math.round(+v*100);
 let targetTotal=0,k=o.includes('سيناريو صندوق استبدال');
 for(const [did,label,bought,early,late,price,saved,monthly] of rs){const start=month(bought),a=+early,b2=+late,cost=cents(price),fund=cents(saved),deposit=cents(monthly);
  const age=now-start,short=Math.max(0,cost-fund),first=start+a,last=start+b2;
  k=k&&o.includes(did+' / '+label+': عمر تقويمي '+age+' شهرًا، نافذة استبدال مفترضة '+fmtM(first)+' إلى '+fmtM(last)+'، ليست صلاحية أو ضمانًا.');
  for(const [name,end] of [['المبكر',first],['المتأخر',last]]){const left=Math.max(0,end-now),need=left?Math.ceil(short/left):0,projected=fund+deposit*left,gap=Math.max(0,cost-projected);
   if(name==='المبكر')targetTotal+=need;
   k=k&&o.includes(did+' / '+name+': '+(left?'أشهر إيداع آخر كل شهر '+left:'الهدف في شهر المراجعة أو مضى، لا أشهر تمويل مستقبلية')+'، فجوة حالية '+MN(short/100)+'، '+(left?'هدف شهري مقرب لأعلى '+MN(need/100):'مبلغ يحتاج قرار تمويل الآن '+MN(short/100))+'، نقص عند الهدف بخطتك '+MN(gap/100)+'.');}}
 return k&&o.includes('مجموع أهداف الشهر للسيناريو المبكر ذي الأشهر المستقبلية '+MN(targetTotal/100)+'.');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[692,661,196,420]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4377)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
