// e2e for tools 989, 702, 427, 843: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4381));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={989:1,702:3,427:1,843:2};const BAD={989:'abc',702:'abc',427:'abc',843:'abc'};const CH={702:5,843:2};
const NVM={'جاهز':'عند الطلب','عند الطلب':'غير متاح','غير متاح':'جاهز','أغنية':'حركة','حركة':'بطاقات','بطاقات':'تمثيل','تمثيل':'أغنية'};const NV=(id,c)=>NVM[c];
const EXP=(id,rs,o)=>{
 if(id===989){const pe=+SC,dy=+SC2,r=n=>Math.round(n*100)/100;let k=o.includes('حساب من كمياتك أنتِ لعدد '+pe+' أفراد و'+dy+' أيام؛ لا نحدد احتياجًا غذائيًا.');
  for(const [n,q,u] of rs)k=k&&o.includes(n+': '+r((+q)*pe*dy)+' '+u);
  return k;}
 if(id===702){let k=o.includes('معرض جلسة محلي: '+SC+'، لا نشر أو إرسال أو رابط عميلة أو حفظ صور.');
  for(const [pid,label,size,price,state] of rs){const cost=price==='لم يحدد'?'السعر لم يحدد':'سعر مدخل '+MN(+price);
   k=k&&o.includes(pid+' / '+label+': '+size+'، '+cost+'، '+state+'، لا صورة فعلية مرتبطة.');}
  return k;}
 if(id===427){const limit=+SC,clock=v=>{const [h,m]=v.split(':').map(Number);return (h*60+m)/15;};
  const jobs=rs.map(([name,watts,duration,from,to],index)=>({name,w:+watts,d:(+duration)/15,a:clock(from),b:clock(to),index}));
  const ordered=[...jobs].sort((a,b2)=>(a.b-a.a-a.d)-(b2.b-b2.a-b2.d)||b2.w-a.w),load=Array(96).fill(0),assigned=Array(jobs.length).fill(null);
  let nodes=0,exhausted=false;
  function solve(i){if(i===ordered.length)return true;const j=ordered[i];
   for(let start=j.a;start+j.d<=j.b;start++){if(++nodes>100000){exhausted=true;return false;}
    let fits=true;for(let t=start;t<start+j.d;t++)if(load[t]+j.w>limit){fits=false;break;}
    if(!fits)continue;for(let t=start;t<start+j.d;t++)load[t]+=j.w;assigned[j.index]=start;
    if(solve(i+1))return true;
    for(let t=start;t<start+j.d;t++)load[t]-=j.w;assigned[j.index]=null;
    if(exhausted)return false;}
   return false;}
  const success=solve(0),fmt=slot=>String(Math.floor(slot/4)).padStart(2,'0')+':'+String(slot%4*15).padStart(2,'0');
  let k=o.includes('تخطيط حسابي ليوم واحد بخطوة15 دقيقة وقدرة ثابتة أثناء كل مهمة.');
  if(!success)return k&&o.includes(exhausted?'بلغ حد البحث100000 محاولة':'لا جدول يحقق كل النوافذ وسقف التخطيط');
  for(const j of jobs)k=k&&o.includes(j.name+': '+fmt(assigned[j.index])+' إلى '+fmt(assigned[j.index]+j.d)+'، '+j.w+' واط، '+j.d*15+' دقيقة.');
  return k&&o.includes('أعلى مجموع قدرة أثناء تزامن المهام المدرجة '+Math.max(...load)+' واط ضمن سقف تخطيط '+limit+'.');}
 const age=+SC,mins=+SC2,games=rs.map(([n,k2,m,words])=>({n,k:k2,m:+m,ws:String(words).split(/[،,]/).map(s2=>s2.trim()).filter(Boolean)}));
 const exposure=new Map();
 let k=o.includes('إنجليزي باللعب لعمر '+age+': '+mins+' دقيقة يوميًا من ألعابك أنتِ، بالتناوب عليها طول الأسبوع:');
 for(let d=0;d<7;d++){let t=0,idx=d%games.length,guard=0;const played=[];
  while(t<mins&&guard<games.length*3){const g=games[idx%games.length];idx++;guard++;
   if(t+g.m<=mins){played.push(g);t+=g.m;for(const w of g.ws)exposure.set(w,(exposure.get(w)||0)+1);}
   else if(!played.length){played.push(g);t=g.m;for(const w of g.ws)exposure.set(w,(exposure.get(w)||0)+1);break;}}
  k=k&&o.includes('اليوم '+(d+1)+': '+played.map(g=>g.n+' ('+g.m+'د)').join(' + ')+' = '+t+'د.');}
 const sorted=[...exposure].sort((a,b2)=>b2[1]-a[1]||a[0].localeCompare(b2[0]));
 k=k&&o.includes('كلمات الأسبوع ومرات تعرض طفلك لها: '+sorted.map(([w,c])=>w+': '+c).join('، ')+'.');
 return k&&o.includes('إجمالي الكلمات المستهدفة '+exposure.size+' كلمة؛');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[989,702,427,843]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4381)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
