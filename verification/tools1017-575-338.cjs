// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4361));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={575:1,338:1};const BAD={575:'abc',338:'abc'};const CH={1017:1};
const NVM={'السبت':'الأحد','الأحد':'السبت'};const NV=(id,c)=>NVM[c];
const sm=a=>a.reduce((s,v)=>s+v,0);
const EXP=(id,rs,o)=>{
 if(id===1017){const av=+SC,D=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'],q=rs.map(([d,t,m])=>({d,t,m:+m}));let k=o.includes('توزيع مهامك على أيام الأسبوع من أرقامك أنتِ');
  for(const d of D){const l=q.filter(v=>v.d===d);if(!l.length)continue;const T=sm(l.map(v=>v.m));k=k&&o.includes(d+': '+l.map(v=>v.t+' ('+v.m+')').join('، ')+' = '+T+' دقيقة '+(T<=av?'(يتبقى '+(av-T)+')':'(أكثر من وقتك بـ'+(T-av)+')'));}
  return k&&o.includes('المجموع الأسبوعي '+sm(q.map(v=>v.m))+' دقيقة.');}
 if(id===575){const m=+SC,q=rs.map(([n,d])=>({n,d:+d})),T=sm(q.map(v=>v.d));let k=o.includes('روتينك أنتِ بأوقاتك.');
  for(const v of q)k=k&&o.includes(v.n+': '+v.d+' دقيقة');return k&&o.includes('المجموع '+T+' من '+m+' دقيقة.')&&o.includes(T<=m?'يتبقى '+(m-T)+' دقيقة.':'زيادة '+(T-m)+' دقيقة عن وقتك.');}
 const n=+SC2;let y=+SC.slice(0,4),mo=+SC.slice(5);const lab=[];for(let i=0;i<n;i++){lab.push(y+'-'+String(mo).padStart(2,'0'));mo++;if(mo>12){mo=1;y++;}}
 let k=o.includes('مهارة جديدة لكل طفل كل شهر، بأقل سن كتبتِه أنتِ لكل مهارة.');
 for(const [kid,ag,sk] of rs){const age=+ag,sl=sk.split(/[،,]/).map(v=>v.trim()).filter(Boolean).map(v=>{const [nm,mn]=v.split(':');return {nm:nm.trim(),mn:+mn};}),ok=sl.filter(v=>v.mn<=age),held=sl.filter(v=>v.mn>age);
  k=k&&o.includes(kid+' ('+age+' سنة):');lab.forEach((l,i)=>{k=k&&o.includes(l+': '+(ok[i]?ok[i].nm:'تثبيت ما تعلمه')+'.');});
  if(held.length)k=k&&o.includes('مؤجل لسن أكبر: '+held.map(v=>v.nm+' (من '+v.mn+')').join('، ')+'.');}
 return k;
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[1017,575,338]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4361)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
