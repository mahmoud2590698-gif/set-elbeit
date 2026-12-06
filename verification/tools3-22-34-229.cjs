// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4323));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={3:1,22:2,34:1,229:1};const BAD={3:'abc',22:'abc',34:'abc',229:'abc'};const CH={};
const NVM={};const NV=()=>undefined;
const sm=a=>a.reduce((s,v)=>s+v,0);const r2=n=>Math.round(n*100)/100;const r1=n=>Math.round(n*10)/10;
const EXP=(id,rs,o)=>{
 if(id===3){const b=Math.round(+SC*100),k=+SC2,rows=rs.map(([n,c,p])=>({n,c:Math.round(+c*100),p:+p}));let best=null;const pick=[],rec=i=>{if(pick.length===k){const c=sm(pick.map(j=>rows[j].c)),pr=sm(pick.map(j=>rows[j].p));if(c<=b&&(!best||pr>best.pr||pr===best.pr&&c<best.c))best={pick:[...pick],c,pr};return;}if(i>=rows.length||rows.length-i<k-pick.length)return;pick.push(i);rec(i+1);pick.pop();rec(i+1);};rec(0);
  const m=v=>MN(v/100);let ok=o.includes('اختيار '+k+' أكلات مختلفة داخل '+m(b)+' بأعلى تفضيل من أرقامك. التكاليف أرقام أدخلتِها لا أسعار حية.');
  if(!best){const cheap=[...rows].sort((a,b2)=>a.c-b2.c).slice(0,k);return ok&&o.includes('لا توجد '+k+' أكلات مختلفة ضمن الميزانية. أرخص '+k+': '+cheap.map(r=>r.n).join('، ')+' بتكلفة '+m(sm(cheap.map(r=>r.c)))+'، أي أعلى من الميزانية بـ'+m(sm(cheap.map(r=>r.c))-b)+'.');}
  for(const j of best.pick)ok=ok&&o.includes(rows[j].n+': '+m(rows[j].c)+'، تفضيل '+rows[j].p+'.');
  return ok&&o.includes('الإجمالي '+m(best.c)+'، المتبقي '+m(b-best.c)+'، مجموع التفضيل '+best.pr+'. عند التعادل اخترنا الأقل تكلفة.');}
 if(id===22){const miss=SC.trim(),q=+SC2,m=rs.filter(r=>r[0]===miss);let ok=o.includes('بدائل '+miss+' من جدولك أنتِ فقط، بنسب أدخلتِها. لا نعرف نجاح البديل في الوصفة.');
  if(!m.length)return ok&&o.includes('لا بديل لـ'+miss+' في جدولك.');
  for(const [,s,r,n] of m)ok=ok&&o.includes(s+': '+r2(q*+r)+' (نسبة '+(+r)+' لكل 1)، ملاحظتك: '+(n||'لا ملاحظة')+'.');
  return ok&&o.includes(m.length+' بدائل مسجلة.');}
 if(id===34){const pc=+SC,dr=+SC2;let ok=o.includes('تحويل بنسبة '+pc+'% و'+dr+' درجة من تجربتك أنتِ؛ ليست مواعيد مضمونة.')&&o.includes('الفحص المبكر قاعدة أمان في الأداة، لا تأكيد نضج.');
  for(const [n,m,tp] of rs){const t=r1(+m*pc/100);ok=ok&&o.includes(n+': ابدئي بـ'+t+'د على '+(+tp-dr)+'°، وافحصي عند '+r1(t*0.75)+'د.');}return ok;}
 const d=+SC,bg=+SC2,it=rs.map(([n,c])=>({n,c:+c}));let tot=0,ok=o.includes('لانش بوكس '+d+' يوم من أصناف وتكاليف كتبتِها؛ الترتيب بالدور فلا يتكرر صنف قبل '+it.length+' أيام.');
 for(let i=0;i<d;i++){const x2=it[i%it.length];tot+=x2.c;ok=ok&&o.includes('اليوم '+(i+1)+': '+x2.n+' ('+x2.c+').');}
 tot=r2(tot);return ok&&o.includes('الإجمالي '+tot+'، المتوسط '+r2(tot/d)+' يوميًا.')&&o.includes(tot/d>bg?'المتوسط أعلى من ميزانيتك '+bg+' بـ'+r2(tot/d-bg)+' يوميًا؛':'داخل ميزانيتك '+bg+' يوميًا.');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[3,22,34,229]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4323)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
