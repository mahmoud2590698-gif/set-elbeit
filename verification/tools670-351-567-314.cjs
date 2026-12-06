// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4349));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={670:1,351:1,567:1,314:1};const BAD={670:'abc',351:'abc',567:'abc',314:'abc'};const CH={670:4,351:3,567:3,314:3};
const NVM={'بره':'جوه','نعم':'لا','لا':'نعم'};const NV=(id,c)=>NVM[c];
const AL=(a,b)=>a.localeCompare(b,'ar');const sm=a=>a.reduce((s,v)=>s+v,0);
const EXP=(id,rs,o)=>{
 if(id===670){const budget=+SC,count=+SC2,ideas=rs.map(([n,c,m,w])=>({n,cost:+c,mins:+m,w})),okd=ideas.filter(v=>v.cost<=budget).sort((a,b)=>a.cost-b.cost||a.mins-b.mins||AL(a.n,b.n)),no=ideas.filter(v=>v.cost>budget),free=okd.filter(v=>v.cost===0),plan=[];
  for(let i=0;i<count&&okd.length;i++)plan.push(okd[i%okd.length]);let ok=o.includes('خروجات زوجية اقتصادية من أفكارك أنتِ: '+okd.length+' فكرة داخل ميزانية الخروجة ('+MN(budget)+') من '+ideas.length+'، وخطة الشهر بالتناوب على الأرخص.');
  plan.forEach((v,i)=>{ok=ok&&o.includes('خروجة '+(i+1)+': '+v.n+' ('+v.w+') — '+(v.cost===0?'بلا تكلفة':MN(v.cost))+'، '+v.mins+' دقيقة.');});
  ok=ok&&o.includes('إجمالي خطة الشهر ('+plan.length+' خروجة): '+MN(sm(plan.map(v=>v.cost)))+'.');
  if(free.length)ok=ok&&o.includes('أفكار بلا تكلفة أصلًا في قايمتك: '+free.map(v=>v.n).join('، ')+'.');
  if(no.length)ok=ok&&o.includes('فوق ميزانية الخروجة: '+no.map(v=>v.n+' ('+MN(v.cost)+')').join('، ')+'.');return ok;}
 if(id===351){const area=+SC,ppl=+SC2,zn=rs.map(([n,m,s])=>({n,m:+m,s})),r=n=>Math.round(n*10)/10,tot=sm(zn.map(z=>z.m)),shared=zn.filter(z=>z.s==='نعم'),shm=sm(shared.map(z=>z.m)),ordered=[...shared].sort((a,b)=>b.m-a.m).concat(zn.filter(z=>z.s!=='نعم').sort((a,b)=>b.m-a.m));
  let ok=o.includes('شقتك '+area+' مترًا على '+ppl+' أفراد: '+r(area/ppl)+' متر لكل فرد، وإجمالي التنظيف '+tot+' دقيقة.')&&o.includes('المناطق المشتركة '+shm+' دقيقة ('+Math.round(shm/tot*100)+'٪ من الوقت)');
  let sess=1,acc=0;ok=ok&&o.includes('الجلسة 1 (حتى 30 دقيقة):');
  for(const z of ordered){if(acc+z.m>30&&acc>0){sess++;acc=0;ok=ok&&o.includes('الجلسة '+sess+' (حتى 30 دقيقة):');}acc+=z.m;ok=ok&&o.includes(z.n+': '+z.m+' دقيقة'+(z.s==='نعم'?' (مشتركة)':'')+'، مجموع الجلسة '+acc+'.');}
  return ok&&o.includes('لا نعرف توزيع شقتك');}
 if(id===567){const av=+SC,pe=+SC2;let fixed=0,flex=0;const fl=[];for(const [n,h,f] of rs){const v=+h;if(f==='نعم')fixed+=v;else{flex+=v;fl.push([n,v]);}}const rem=Math.round((av-fixed-flex)*100)/100;
  let ok=o.includes('ميزانية أسبوع '+av+' ساعة من أرقامك: ثابت '+fixed+'، مرن '+flex+'، المتبقي '+rem+'.');
  if(rem>=pe)ok=ok&&o.includes('وقتك لنفسك '+pe+' ساعات يتسع، ويفضل '+Math.round((rem-pe)*100)/100+'.');
  else{const need=Math.round((pe-rem)*100)/100;ok=ok&&o.includes('وقتك لنفسك '+pe+' ساعات لا يتسع؛ ينقص '+need+' ساعة.');const c=fl.sort((a,b)=>b[1]-a[1]);ok=ok&&o.includes(c.length?'البنود المرنة التي يمكنكِ مراجعتها: '+c.map(v=>v[0]+' ('+v[1]+'س)').join('، ')+'. القرار لك.':'لا بنود مرنة؛ كل البنود ثابتة بإدخالك.');}
  if(fixed>av)ok=ok&&o.includes('الثابت وحده أكبر من المتاح؛ راجعي الأرقام.');return ok;}
 const age=+SC,rc=rs.map(([n,f,fire,knife])=>({n,f:+f,fire,knife})),solo=[],help=[],young=[];for(const r of rc){if(age<r.f)young.push(r);else if(r.fire==='نعم'||r.knife==='نعم')help.push(r);else solo.push(r);}
 let ok=o.includes('وصفاتك مرتبة لعمر '+age+' سنين بقاعدتك أنتِ:')&&o.includes('ووجود كبير في المطبخ شرط دائمًا');
 if(solo.length){for(const r of solo)ok=ok&&o.includes(r.n+': بنفسه (من عمر '+r.f+').');}else ok=ok&&o.includes('لا وصفة مستقلة في قائمتك لهذا العمر.');
 for(const r of help)ok=ok&&o.includes(r.n+': بمساعدتك في '+[r.fire==='نعم'?'النار':null,r.knife==='نعم'?'السكين':null].filter(Boolean).join(' و')+' فقط.');
 for(const r of young)ok=ok&&o.includes(r.n+': لسه صغير عليها (من عمر '+r.f+').');return ok;
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[670,351,567,314]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4349)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
