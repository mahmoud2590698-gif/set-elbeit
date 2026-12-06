// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4329));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={138:2,846:1,305:1,12:1};const BAD={138:'abc',846:'abc',305:'abc',12:'abc'};const CH={305:3};
const NVM={'نعم':'لا','لا':'نعم'};const NV=(id,c)=>NVM[c];
const sm=a=>a.reduce((s,v)=>s+v,0);
const DN=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
const EXP=(id,rs,o)=>{
 if(id===138){const av=+SC,rsv=+SC2,R=rs.map(a=>({c:a[0],n:a[1],rem:+a[2]-+a[3]})),g=new Map();for(const v of R)g.set(v.c,(g.get(v.c)||0)+v.rem);const need=sm(R.map(v=>v.rem)),left=av-rsv-need;let ok=true;
  for(const v of R)ok=ok&&o.includes(v.c+'، '+v.n+': الباقي '+MN(v.rem)+'.');for(const [c,n] of g)ok=ok&&o.includes('إجمالي المتبقي لفئة '+c+': '+MN(n)+'.');
  return ok&&o.includes('المتبقي للتجهيز '+MN(need)+'. المال المتاح الآن '+MN(av)+'، بعد حجز طوارئ '+MN(rsv)+' يصبح '+MN(av-rsv)+'.')&&o.includes(left>=0?'فائض بعد التجهيز والاحتياطي '+MN(left)+'.':'عجز بعد التجهيز والاحتياطي '+MN(-left)+'.')&&o.includes('لا يعاد خصم ما دفع سابقًا');}
 if(id===846){const d=+SC,m=+SC2,tp=rs.map(([n,f])=>({n,f:+f})),tot=sm(tp.map(t=>t.f)),rem=new Map(tp.map(t=>[t.n,t.f])),plan=[];let prev='';
  for(let i=0;i<d;i++){const c=[...rem].filter(([k,v])=>v>0&&k!==prev).sort((a,b)=>b[1]-a[1]||tp.findIndex(t=>t.n===a[0])-tp.findIndex(t=>t.n===b[0]))[0];if(!c){plan.push('راحة');prev='';continue;}rem.set(c[0],c[1]-1);plan.push(c[0]);prev=c[0];}
  let ok=o.includes('أسبوع تعلم '+d+' أيام × '+m+'د من مواضيع وتكرار اخترتِه. لا منهج ولا تقييم.');plan.forEach((v,i)=>{ok=ok&&o.includes('اليوم '+(i+1)+': '+(v==='راحة'?'راحة':v+' ('+m+'د)')+'.');});
  const left=[...rem].filter(([,v])=>v>0);return ok&&o.includes(left.length?'لم يتسع: '+left.map(([k,v])=>k+' ×'+v).join('، ')+' بسبب منع التكرار في يومين متتاليين.':'وزعنا '+tot+' حصص، راحة '+plan.filter(v=>v==='راحة').length+'.');}
 if(id===305){const mins=+SC,fl=SC2.trim(),gm=rs.map(([n,m,j,s])=>({n,m:+m,j,s}));let ok=o.includes('خطة لعب حركي في '+mins+' دقيقة من ألعابك'+(fl==='نعم'?'، مع استبعاد القفز لأن تحتك جيران':'')+':')&&o.includes('لا نضمن سلامة أي لعبة ولا رضا الجيران');let t=0;const skip=[];
  for(const g of gm){if(fl==='نعم'&&g.j==='نعم'){skip.push(g.n+' (قفز وجيران تحت)');continue;}if(t+g.m<=mins){t+=g.m;ok=ok&&o.includes(g.n+': '+g.m+' دقيقة، يصل المجموع '+t+'.'+(g.s==='نعم'?' تحتاج مساحة فاضية — أخلي مكانها قبل البدء.':''));}else skip.push(g.n+' (لا تتسع)');}
  ok=ok&&o.includes('المنفذ '+t+' من '+mins+' دقيقة.');if(skip.length)ok=ok&&o.includes('خارج الخطة: '+skip.join('، ')+'.');return ok;}
 const sk=+SC,off=SC2.split(/[،,]/).map(v=>v.trim()).filter(Boolean),ds=rs.map(([n,d,nt])=>({n,d:+d,nt})),okd=ds.filter(d=>d.d<=sk),hard=ds.filter(d=>d.d>sk);
 let ok=o.includes('منيو أسبوع لمن تساعدك، من أكلات كتبتِها وصعوبة تثقين بها (حتى '+sk+'). المنيو لا يقرر شيئًا عنها.');let i=0,prev='';
 for(const d of DN){if(off.includes(d)){ok=ok&&o.includes(d+': إجازتها.');prev='';continue;}let c=okd[i%okd.length];if(c.n===prev){i++;c=okd[i%okd.length];}i++;prev=c.n;ok=ok&&o.includes(d+': '+c.n+(c.nt&&c.nt!=='-'?' ('+c.nt+')':'')+'.');}
 if(hard.length)ok=ok&&o.includes('خارج حدود الصعوبة وليست في الجدول: '+hard.map(h=>h.n).join('، ')+'.');return ok;
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[138,846,305,12]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4329)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
