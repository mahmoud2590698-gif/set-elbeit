// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4357));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={903:3};const BAD={903:'abc'};const CH={903:5,967:2,955:4};
const NVM={'نعم':'لا','لا':'نعم','قوية':'ضعيفة','ضعيفة':'قوية','متوسطة':'قوية'};const NV=(id,c)=>NVM[c];
const sm=a=>a.reduce((s,v)=>s+v,0);
const EXP=(id,rs,o)=>{
 if(id===903){const g=SC,st=rs.map(([n,pl,dc,f,d])=>({n,pl,dc,f:f==='-'?0:+f,d})),done=st.filter(s=>s.d==='نعم'),r=n=>Math.round(n*100)/100,fees=sm(st.map(s=>s.f)),papers=[...new Set(st.filter(s=>s.dc&&s.dc!=='-').map(s=>s.dc))];
  let ok=o.includes('خريطة طريق معاملتك: '+g+'. خطواتها كما جمعتِها أنتِ');
  st.forEach((s,i)=>{ok=ok&&o.includes((i+1)+'. '+s.n+' — '+s.pl+(s.dc&&s.dc!=='-'?'، ورقة: '+s.dc:'')+(s.f?'، رسوم '+r(s.f):'')+' ['+(s.d==='نعم'?'تمت':'لسه')+'].');});
  const nx=st.find(s=>s.d==='لا');ok=ok&&o.includes('التقدم '+done.length+' من '+st.length+' ('+Math.round(done.length/st.length*100)+'%).');
  if(nx)ok=ok&&o.includes('الخطوة الجاية: '+nx.n+' في '+nx.pl+'.');if(papers.length)ok=ok&&o.includes('كل الأوراق المذكورة: '+papers.join('، ')+'.');if(fees)ok=ok&&o.includes('مجموع الرسوم التي كتبتِها '+r(fees)+'.');return ok;}
 if(id===967){const rank={'ضعيفة':1,'متوسطة':2,'قوية':3},L=SC,S=SC2,ps=rs.map(([n,need,size,w])=>({n,need,size,w})),fit=[],nofit=[];
  for(const pl of ps){const why=[];if(rank[pl.need]>rank[L])why.push('محتاجة إضاءة '+pl.need+' وشقتك '+L);if(S==='ضيقة'&&pl.size==='كبير')why.push('حجمها كبير ومساحتك ضيقة');(why.length?nofit:fit).push({pl,why});}
  let ok=o.includes('مطابقة نباتات مرشحة عندك مع شقتك (إضاءة '+L+'، مساحة '+S+'): '+fit.length+' من '+ps.length+' تناسب بحسب الاحتياجات اللي كتبتِها.');
  for(const f of fit)ok=ok&&o.includes(f.pl.n+': تناسب — إضاءة '+f.pl.need+'، حجم '+f.pl.size+'، ري '+f.pl.w+'.');
  for(const f of nofit)ok=ok&&o.includes(f.pl.n+': لا تناسب الآن ('+f.why.join('؛ ')+').');
  if(fit.length)ok=ok&&o.includes('من اللي تناسب: '+fit.filter(f=>f.pl.w==='قليل').length+' ريها قليل');return ok;}
 const name=SC,mins=+SC2,rows=rs.map(([n,w,p,d])=>({n,w,p,d})),hard=rows.filter(r=>r.d==='نعم'),easy=rows.filter(r=>r.d!=='نعم');
 let ok=o.includes('روتين '+name+' الحالي: '+rows.length+' خطوات ('+rows.filter(r=>r.w==='صباح').length+' صباحًا و'+rows.filter(r=>r.w==='مساء').length+' مساءً) ووقتها المتاح '+mins+' دقيقة.');
 for(const w of ['صباح','مساء']){const l=rows.filter(r=>r.w===w);if(l.length)ok=ok&&o.includes(w+': '+l.map(r=>r.n+(r.p&&r.p!=='-'?' ('+r.p+')':'')+(r.d==='نعم'?' — صعبة عليها':'')).join('، ')+'.');}
 return ok&&o.includes(hard.length?'شيلوا أو ادمجوا الـ'+hard.length+' الصعبة ('+hard.map(r=>r.n).join('، ')+') فيبقى '+easy.length+' خطوات أساسية بس.':'كل الخطوات سهلة عليها بحسب إدخالك');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[903,967,955]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4357)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
