// e2e for tools 882, 99, 756, 741: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4375));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={882:1,99:2,756:3,741:1};const BAD={882:'abc',99:'abc',756:'abc',741:'abc'};const CH={99:4,756:3};
const NVM={'لازم الآن':'اختياري','اختياري':'لازم الآن','تم التسليم':'مخطط','مخطط':'تم التسليم'};const NV=(id,c)=>NVM[c];
const sm=a=>a.reduce((s,v)=>s+v,0);const cents=v=>Math.round(+v*100);
const EXP=(id,rs,o)=>{
 if(id===882){const budget=+SC,limit=+SC2,rows=rs.map(([name,f,w,t,p])=>({name,fee:+f,time:(+w)+(+t)+(+p)}));let k=true;const valid=rows.filter(r=>r.fee<=budget&&r.time<=limit);
  for(const r of rows){const dom=rows.filter(q=>q!==r&&q.fee<=r.fee&&q.time<=r.time&&(q.fee<r.fee||q.time<r.time));
   k=k&&o.includes(r.name+': '+MN(r.fee)+'، '+MN(r.time)+' دقيقة باب لباب. '+(r.fee>budget||r.time>limit?'خارج حدك'+(r.fee>budget?' المالي':'')+(r.time>limit?' الزمني':'')+'.':'داخل الحدين.')+(dom.length?' يوجد أقل أو مساو في المال والوقت وأفضل في أحدهما: '+dom.map(v=>v.name).join('، ')+'.':' لا بديل أفضل منه في المعيارين معًا داخل هذه البيانات.'));}
  if(valid.length){const ch=Math.min(...valid.map(r=>r.fee)),fa=Math.min(...valid.map(r=>r.time));k=k&&o.includes('ضمن الحدين، الأقل أجرة: '+valid.filter(r=>r.fee===ch).map(r=>r.name).join('، ')+'. الأقل زمنًا: '+valid.filter(r=>r.time===fa).map(r=>r.name).join('، ')+'.');}else k=k&&o.includes('لا بديل يحقق الحدين معًا');return k;}
 if(id===99){const budget=+SC,bc=cents(budget),rows=rs.map(([name,c,u,kind,pt],index)=>({name,q:+c,cost:cents(u)*(+c),m:kind==='لازم الآن',pts:+pt,index})),mand=rows.filter(v=>v.m),opt=rows.filter(v=>!v.m),req=sm(mand.map(v=>v.cost));
  let k=o.includes('أساسيات تختارينها '+mand.length+' بنود، تكلفتها '+MN(req/100)+' مقابل ميزانية '+MN(budget)+'.');
  if(req>bc)return k&&o.includes('الأساسيات وحدها تتجاوز المتاح بمبلغ '+MN((req-bc)/100)+'.');
  const avail=bc-req;let best={points:-1,cost:0,mask:0};const search=(i,cost,points,mask)=>{if(cost>avail)return;if(i===opt.length){if(points>best.points||(points===best.points&&cost<best.cost))best={points,cost,mask};return;}search(i+1,cost,points,mask);search(i+1,cost+opt[i].cost,points+opt[i].pts,mask|(1<<i));};search(0,0,0,0);
  const sel=new Set(opt.filter((_,i)=>best.mask&(1<<i)).map(v=>v.name));
  for(const it of rows)k=k&&o.includes((it.m||sel.has(it.name)?'☑ ضمن الخطة':'☐ مؤجل')+' '+it.name+'، '+it.q+' وحدات، '+MN(it.cost/100)+(it.m?'، لازم الآن.':'، '+it.pts+' نقاط.'));
  return k&&o.includes('إجمالي الخطة '+MN((req+best.cost)/100)+'، متبق '+MN((bc-req-best.cost)/100)+'. نقاط الاختياري المختار '+best.points+'.');}
 if(id===756){const limit=cents(SC),tot={done:{cash:0,labor:0,retail:0,units:0},plan:{cash:0,labor:0,retail:0,units:0}};let canc=0,k=true;
  for(const [ref,occ,status,mat,del,mins,hr,price,units] of rs){const cash=cents(mat)+cents(del),labor=Math.round((+mins)*cents(hr)/60),retail=(+units)*cents(price),qty=+units;
   if(status==='ألغي'){canc++;k=k&&o.includes(ref+': ألغي، خارج حساب هدايا مسلمة ومخططة.');continue;}
   const g=tot[status==='تم التسليم'?'done':'plan'];g.cash+=cash;g.labor+=labor;g.retail+=retail;g.units+=qty;
   k=k&&o.includes(ref+' / '+occ+' / '+status+': وحدات '+qty+'؛ تكلفة نقدية '+MN(cash/100)+'؛ وقت مقيم '+MN(labor/100)+'؛ تكلفة موسعة '+MN((cash+labor)/100)+'؛ قيمة بيع افتراضية '+MN(retail/100)+' ليست');}
  for(const [key,label] of [['done','مسلم'],['plan','مخطط']]){const g=tot[key];k=k&&o.includes(label+': وحدات '+g.units+'؛ نقدي '+MN(g.cash/100)+'؛ وقت مقيم '+MN(g.labor/100)+'؛ موسع '+MN((g.cash+g.labor)/100)+'؛ بيع افتراضي '+MN(g.retail/100)+'.');}
  const com=tot.done.cash+tot.done.labor,proj=com+tot.plan.cash+tot.plan.labor;
  return k&&o.includes('حد مختار للتكلفة الموسعة '+MN(limit/100)+'؛ '+(com>limit?'تجاوز المسلم '+MN((com-limit)/100):'متبق بعد المسلم '+MN((limit-com)/100))+'؛ '+(proj>limit?'المسلم والمخطط يتجاوزان '+MN((proj-limit)/100):'متبق بعد المسلم والمخطط '+MN((limit-proj)/100))+'؛ ملغى مستبعد '+canc+'.');}
 const hour=cents(SC),tot={base:0,discount:0,product:0,subsidy:0,gift:0,labor:0,surplus:0};let k=true;
 for(const [ref,price,disc,prod,paid,ship,gift,mins] of rs){const [b,d,p,pd,sh,fr]=[price,disc,prod,paid,ship,gift].map(cents),m=+mins,margin=b-p,sub=Math.max(0,sh-pd),sur=Math.max(0,pd-sh),labor=Math.round(hour*m/60),leaks=d+sub+fr+labor,adj=margin-leaks+sur;
  tot.base+=b;tot.product+=p;tot.discount+=d;tot.subsidy+=sub;tot.gift+=fr;tot.labor+=labor;tot.surplus+=sur;
  k=k&&o.includes(ref+': هامش مبسط قبل البنود '+MN(margin/100)+' = سعر '+MN(b/100)+' ناقص تكلفة منتج '+MN(p/100)+'.')&&o.includes('خصم '+MN(d/100)+'؛ دعم توصيل '+MN(sub/100)+'؛ هدية '+MN(fr/100)+'؛ وقت إضافي مقيم '+MN(labor/100)+'؛ زيادة توصيل محصلة فوق تكلفته '+MN(sur/100)+'.')&&o.includes(ref+': مساهمة بعد البنود '+MN(adj/100)+(adj<0?' سالبة':' غير سالبة')+'؛ مجموع استقطاعات '+MN(leaks/100)+'.');}
 const margin=tot.base-tot.product,cat=[['خصومات',tot.discount],['دعم توصيل',tot.subsidy],['هدايا',tot.gift],['وقت إضافي مقيم',tot.labor]],leaks=sm(cat.map(v=>v[1])),adj=margin-leaks+tot.surplus,max=Math.max(...cat.map(v=>v[1]));
 return k&&o.includes('إجمالي هامش مبسط '+MN(margin/100)+'؛ استقطاعات '+MN(leaks/100)+'؛ زيادة توصيل '+MN(tot.surplus/100)+'؛ مساهمة بعد البنود '+MN(adj/100)+'.')&&o.includes(max?'أكبر استقطاع مدخل مع التعادلات: '+cat.filter(v=>v[1]===max).map(v=>v[0]).join('، ')+' بقيمة '+MN(max/100)+'.':'لا استقطاعات من هذه البنود المدخلة.');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[882,99,756,741]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4375)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
