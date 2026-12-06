// e2e for tools 778, 720, 657, 836: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4380));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={778:1,720:2,657:2};const BAD={778:'abc',720:'abc',657:'abc'};const CH={778:3,657:4};
const NVM={'18':'21','21':'24','24':'18','نعم':'لا','لا':'نعم'};const NV=(id,c)=>NVM[c];
const BANK={'تحية وبيت':[['Good morning','صباح الخير'],['How are you today?','إزيك النهاردة؟'],['Please sit down','اتفضلي اقعدي'],['Thank you so much','شكرًا جدًا'],['You are welcome','العفو'],['See you later','أشوفك بعدين']],'مطبخ وأكل':[['Wash your hands first','اغسلي إيدك الأول'],['Breakfast is ready','الفطار جاهز'],['Eat slowly','كلي على مهلك'],['Do you want more?','عايزة تاني؟'],['Drink your milk','اشربي اللبن'],['The food is hot','الأكل سخن']],'مدرسة وواجب':[['Open your book','افتحي كتابك'],['Read it again','اقرئيها تاني'],['Well done','برافو عليكي'],['Try one more time','حاولي مرة كمان'],['Put your bag here','حطي شنطتك هنا'],['Time for homework','وقت الواجب']],'دكتور وصحة':[['Where does it hurt?','بيوجعك فين؟'],['Open your mouth','افتحي بوقك'],['Take a deep breath','خدي نفس عميق'],['You will be fine','هتبقي كويسة'],['Time for your medicine','وقت الدوا'],['Rest now','ارتاحي دلوقتي']],'شراء وفلوس':[['How much is this?','ده بكام؟'],['That is too expensive','ده غالي قوي'],['Do you have a smaller one?','عندك أصغر من ده؟'],['I will take it','هاخده'],['Keep the change','خلي الباقي'],['Let us go home','يلا نروح البيت']]};
const EXP=(id,rs,o)=>{
 if(id===778){const price=+SC,deduction=+SC2;let pure=0,k=true;
  for(const [name,weight,karat] of rs){const w=+weight,kk=+karat,p=w*kk/24;pure+=p;
   k=k&&o.includes(name+': '+MN(w)+' جرام عيار'+kk+'، مكافئ ذهب خالص '+MN(p)+' جرام، قيمة معدن '+MN(p*price)+'.');}
  const value=pure*price;
  return k&&o.includes('إجمالي الذهب الخالص المكافئ '+MN(pure)+' جرام؛ قيمة معدن '+MN(value)+'. بعد خصمك الافتراضي '+MN(deduction)+'٪: '+MN(value*(1-deduction/100))+'.');}
 if(id===720){const groups=new Map();let k=true;
  for(const [line,pid,revenue,cost,production,admin] of rs){const r=+revenue,c=+cost,pp=+production,a=+admin;
   if(!groups.has(line))groups.set(line,{n:0,revenue:0,cost:0,production:0,admin:0});
   const g=groups.get(line);g.n++;g.revenue+=r;g.cost+=c;g.production+=pp;g.admin+=a;}
  for(const [line,g] of groups){const contribution=g.revenue-g.cost,hours=(g.production+g.admin)/60;
   k=k&&o.includes(line+': '+g.n+' قطع، إيراد '+MN(g.revenue)+' − تكاليف مباشرة '+MN(g.cost)+' = متاح قبل أجرك والمصاريف العامة '+MN(contribution)+'.');
   k=k&&o.includes('وقت إنتاج '+MN(g.production/60)+' ساعة + بيع وإدارة '+MN(g.admin/60)+' = '+MN(hours)+' ساعة. العائد الفعلي لكل ساعة محسوبة '+MN(contribution/hours)+(contribution<0?'، قيمة سالبة تعني خسارة مباشرة حتى قبل أجرك.':'.'));}
  return k;}
 if(id===657){const energy=+SC,weeks=+SC2,acts=rs.map(([n,k2,m,tried])=>({n,k:k2,mins:+m,tried:tried==='نعم'}));
  const anchors=acts.filter(a=>a.tried),steps=acts.filter(a=>!a.tried).sort((a,b2)=>a.mins-b2.mins||a.n.localeCompare(b2.n,'ar'));
  let k=o.includes('خطة عودة اجتماعية تدريجية على '+weeks+' أسبوعًا بخطوة جديدة واحدة كل أسبوع، مرتبة من الأقصر للأطول، وطاقتك الحالية '+energy+' من 5');
  if(anchors.length)k=k&&o.includes('ثوابت جربتِها وتنفعك: '+anchors.map(a=>a.n+' ('+a.k+'، '+a.mins+' دقيقة)').join('، ')+' — خليها مستمرة جنب الخطوات.');
  for(let w=0;w<weeks;w++)k=k&&o.includes(steps[w]?'الأسبوع '+(w+1)+': خطوة جديدة — '+steps[w].n+' ('+steps[w].k+'، '+steps[w].mins+' دقيقة).':'الأسبوع '+(w+1)+': تثبيت — كرري أنسب خطوة جربتِها حتى الآن بلا إضافة جديدة.');
  if(steps.length>weeks)k=k&&o.includes('خطوات باقية بعد الخطة: '+steps.slice(weeks).map(a=>a.n+' ('+a.mins+' دقيقة)').join('، ')+'.');
  return k&&o.includes('مجموع دقائق الخطوات الجديدة داخل الخطة: '+steps.slice(0,weeks).reduce((s,a)=>s+a.mins,0)+' دقيقة.');}
 const sit=SC,per=+SC2,bank=BANK[sit],mine=rs.map(([en,ar])=>({en,ar})),all=[...bank.map(([en,ar])=>({en,ar})),...mine],days=Math.ceil(all.length/per);
 let k=o.includes('إنجليزي موقف «'+sit+'»: '+all.length+' جملة ('+bank.length+' من بنك عام ثابت و'+mine.length+' من جملك)، بـ'+per+' جمل جديدة يوميًا تخلص في '+days+' '+(days===1?'يوم':'أيام')+' ثم تدور للمراجعة.');
 for(let d=0;d<days;d++){const set=all.slice(d*per,(d+1)*per);
  k=k&&o.includes('اليوم '+(d+1)+': '+set.map(pp=>pp.en+' = '+pp.ar).join('؛ ')+'.');}
 return k;
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[778,720,657,836]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4380)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
