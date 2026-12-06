// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4353));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={629:2,878:1,891:2};const BAD={629:'abc',878:'abc',891:'abc'};const CH={629:4,878:6};
const NVM={'نعم':'لا','لا':'نعم'};const NV=(id,c)=>NVM[c];
const sm=a=>a.reduce((s,v)=>s+v,0);const rr=n=>Math.round(n*10)/10;
const EXP=(id,rs,o)=>{
 if(id===629){const stage=SC,rows=rs.map(([t,s,m,q])=>({t,s,m:+m,q})),f=rows.filter(v=>stage==='-'||v.s===stage).sort((a,b)=>a.m-b.m),tried=f.filter(v=>v.q==='نعم').length;
  let ok=o.includes('نصائح عرايس قبلك جمعتِها أنتِ'+(stage==='-'?'':' لمرحلة '+stage)+'، مرتبة من أحدث تجربة زمنيًا');
  for(const v of f)ok=ok&&o.includes(v.t+' — ('+v.s+'، صاحبتها بعد '+v.m+' شهور من فرحها، '+(v.q==='نعم'?'جربتِها':'لسه ما جربتِهاش')+').');
  if(!f.length)return ok&&o.includes('لا نصائح مسجلة لهذه المرحلة بعد.');
  return ok&&o.includes('المعروض '+f.length+' نصيحة، جربتِ منها '+tried)&&o.includes('عن فرحهم '+rr(sm(f.map(v=>v.m))/f.length)+' شهور.');}
 if(id===878){const age=+SC,cards=rs.map(([t,from,to,kind,val,rev])=>({t,f:+from,tt:+to,kind,val,rev})),inR=cards.filter(c=>age>=c.f&&age<=c.tt),ok1=inR.filter(c=>c.rev==='نعم'),held=inR.filter(c=>c.rev!=='نعم'),outside=cards.filter(c=>!(age>=c.f&&age<=c.tt));
  let ok=o.includes('كتب طفل '+age+' سنين من قايمتك أنتِ: مناسبة وراجعتيها '+ok1.length+'، ومناسبة ولسه ما راجعتيش محتواها '+held.length+'، وخارج عمره الآن '+outside.length+'.');
  for(const c of ok1)ok=ok&&o.includes(c.t+' ('+c.kind+'، '+c.f+'-'+c.tt+' سنين)'+(c.val&&c.val!=='-'?' — قيمته عندك: '+c.val:'')+'.');
  for(const c of held)ok=ok&&o.includes(c.t+' ('+c.kind+'): يناسب العمر لكن محتواه غير مراجع منك بعد');
  if(outside.length)ok=ok&&o.includes('خارج العمر الآن: '+outside.map(c=>c.t+' ('+c.f+'-'+c.tt+')').join('، ')+'.');return ok;}
 const from=SC,to=SC2,log=rs.map(([f,t,fare,mins,note])=>({f,t,fa:+fare,m:+mins})),match=log.filter(r=>(r.f===from&&r.t===to)||(r.f===to&&r.t===from));
 let ok=o.includes('تقدير مشوار '+from+' ←→ '+to+' من سجل مشاويرك أنتِ');
 if(match.length){const fares=match.map(v=>v.fa),avg=sm(fares)/fares.length,avgm=sm(match.map(v=>v.m))/match.length;
  ok=ok&&o.includes('سافرتِه '+match.length+' '+(match.length===1?'مرة':'مرات')+': الأجرة بين '+MN(Math.min(...fares))+' و'+MN(Math.max(...fares))+'، والمتوسط '+MN(rr(avg))+'، ومتوسط الوقت '+rr(avgm)+' دقيقة.')&&o.includes('خدي معاكي حوالي '+MN(Math.ceil(avg/10)*10)+' تحسبًا');}
 else{ok=ok&&o.includes('لا سجل لهذا المشوار بعينه في دفترك بعد');const near=log.filter(r=>r.f===from||r.t===from);if(near.length)ok=ok&&o.includes('مشاوير مسجلة من نفس المنطقة: '+near.map(v=>v.f+' إلى '+v.t+' بـ'+MN(v.fa)).join('، ')+'.');}
 return ok;
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[629,878,891]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4353)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
