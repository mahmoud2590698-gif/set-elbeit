// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4337));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={249:1,290:1,624:1,356:1};const BAD={249:'abc',290:'abc',624:'abc',356:'abc'};const CH={249:3,290:3,356:3};
const NVM={'نعم':'لا','لا':'نعم','غير شاشة':'شاشة','شاشة':'غير شاشة','قبل':'بعد'};const NV=(id,c)=>NVM[c];
const sm=a=>a.reduce((s,v)=>s+v,0);
const clock=s=>+s.slice(0,2)*60+ +s.slice(3),fmt=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const EXP=(id,rs,o)=>{
 if(id===249){const st=clock(SC),en=clock(SC2),kids=rs.map(([n,m,p])=>({n,m:+m,p}));let t=st,over=0,ok=o.includes('توزيع وقت مذاكرة إخوة. من يحتاجك يأخذ وقتك واحدًا بعد الآخر، ومن لا يحتاجك يبدأ مع البداية. لا نقيم مستواهم.');
  for(const k of kids.filter(v=>v.p==='نعم')){const s=t,e=t+k.m;t=e;if(e>en)over++;ok=ok&&o.includes(k.n+': '+fmt(s)+' إلى '+fmt(e)+' معك'+(e>en?'، يتجاوز النهاية بـ'+(e-en)+'د':'')+'.');}
  for(const k of kids.filter(v=>v.p==='لا')){const e=st+k.m;if(e>en)over++;ok=ok&&o.includes(k.n+': '+fmt(st)+' إلى '+fmt(e)+' باستقلال'+(e>en?'، يتجاوز النهاية بـ'+(e-en)+'د':'')+'.');}
  return ok&&o.includes('وقتك المطلوب '+(t-st)+'د من '+(en-st)+'د المتاحة، '+(over?over+' يتجاوزون النهاية':'الكل داخل النافذة')+'.');}
 if(id===290){const cap=+SC2,bl=rs.map(([n,m,k])=>({n,m:+m,k}));let t=clock(SC),sc=0,ns=0,ok=o.includes('جدول يوم إجازة من أنشطة كتبتِها. حد الشاشة رقم اخترتِه أنتِ، لا توصية صحية.');
  for(const b of bl){ok=ok&&o.includes(fmt(t)+' إلى '+fmt(t+b.m)+': '+b.n+(b.k==='شاشة'?' (شاشة)':'')+'.');t+=b.m;if(b.k==='شاشة')sc+=b.m;else ns+=b.m;}
  return ok&&o.includes('شاشة '+sc+'د، غير شاشة '+ns+'د، ينتهي '+fmt(t)+'.')&&o.includes(sc>cap?'الشاشة تزيد عن حدك '+cap+'د بـ'+(sc-cap)+'د؛':'الشاشة داخل حدك '+cap+'د (متبقي '+(cap-sc)+'د).');}
 if(id===624){const buf=+SC2;let t=clock(SC),wait=0,work=0,ok=o.includes('خطة يوم نقل مرتبة من خطوات وأزمنة أدخلتها، بتنفيذ واحدة بعد الأخرى.')&&o.includes('لا نعرف حركة المرور أو جاهزية العمال.');
  for(const [n,m,nb] of rs){const mins=+m,real=Math.ceil(mins*(100+buf)/100);let gap=0;if(nb!=='-'){const nbm=clock(nb);if(nbm>t){gap=nbm-t;t=nbm;}}wait+=gap;work+=real;const s=t;t+=real;ok=ok&&o.includes(fmt(s)+' إلى '+fmt(t)+': '+n+'، '+mins+'د + هامش = '+real+'د'+(gap?'، انتظار قبلها '+gap+'د حتى وقت البدء المسجل':'')+'.');}
  return ok&&o.includes('ينتهي '+fmt(t)+'، عمل بهامش '+work+'د، انتظار '+wait+'د، '+rs.length+' خطوات.');}
 const bf=+SC,af=+SC2,ts=rs.map(([n,m,w])=>({n,m:+m,w})),slot={قبل:{left:bf,l:[]},بعد:{left:af,l:[]}},over=[];
 for(const v of [...ts].sort((a,b)=>(a.w==='أي'?1:0)-(b.w==='أي'?1:0)||b.m-a.m)){const pick=v.w==='أي'?['قبل','بعد'].sort((p,q)=>slot[q].left-slot[p].left)[0]:v.w;if(slot[pick].left>=v.m){slot[pick].left-=v.m;slot[pick].l.push(v);}else over.push(v);}
 let ok=o.includes('توزيع شغل رمضان على وقتين تحددينهما أنتِ؛ لا مواعيد صلاة أو إفطار من عندنا.');
 for(const k of ['قبل','بعد'])ok=ok&&o.includes(k+' الإفطار ('+(slot[k].l.length?slot[k].l.map(v=>v.n+' '+v.m+'د').join('، '):'لا مهام')+'): باقي '+slot[k].left+'د.');
 return ok&&o.includes(over.length?'لا يتسع: '+over.map(v=>v.n).join('، ')+'.':'كل المهام اتسعت.');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[249,290,624,356]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4337)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
