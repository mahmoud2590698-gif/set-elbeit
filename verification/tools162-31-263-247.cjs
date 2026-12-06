// e2e for tools 162, 31, 263, 247: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4381));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={162:1};const BAD={162:'abc'};const CH={247:5};
const NV=(id,c)=>({'مجاني':'جزئي','جزئي':'مجاني'}[c]);
const EXP=(id,rs,o)=>{
 if(id===162){const ck=v=>{const [h2,m2]=v.split(':').map(Number);return h2*60+m2;};const r=rs.map(([d,a,b2])=>{let m=ck(b2)-ck(a);if(m<=0)m+=1440;return {d,a,b:b2,m};});
  const h=m=>`${Math.floor(m/60)} س ${m%60} د`,av=Math.round(r.map(v=>v.m).reduce((a2,b2)=>a2+b2,0)/r.length),mx=r.reduce((pp,v)=>v.m>pp.m?v:pp),mn=r.reduce((pp,v)=>v.m<pp.m?v:pp);
  let k=o.includes('مذكرة نوم من تسجيلك أنتِ؛ لا نقارن بأطفال آخرين ولا نحكم أن النمط طبيعي.');
  for(const v of r)k=k&&o.includes(`${v.d}: نام ${v.a} وصحا ${v.b}، المدة ${h(v.m)}.`);
  return k&&o.includes(`${r.length} ليلة: المتوسط ${h(av)}، الأطول ${h(mx.m)} (${mx.d})، الأقصر ${h(mn.m)} (${mn.d}).`);}
 if(id===31){const q=SC,f=rs.filter(v=>v[0].includes(q));
  let k=o.includes('ملاحظاتك أنتِ فقط؛ لا نخترع أسبابًا للوصفات.');
  if(!f.length)return k&&o.includes(`لا ملاحظة عن ${q}.`);
  for(const [p2,c,s2] of f)k=k&&o.includes(`${p2}: السبب المحتمل عندك ${c}؛ الحل الذي جربتيه ${s2}.`);
  return k;}
 if(id===263){const q=SC,f=rs.filter(v=>v[0].includes(q));
  let k=o.includes('عباراتك أنتِ؛ لا نكتب نصائح تربوية من عندنا.');
  if(!f.length)return k&&o.includes(`لا عبارة محفوظة عن ${q}.`);
  for(const [s2,a,b2] of f)k=k&&o.includes(`${s2}: بدل «${a}» قولي «${b2}».`);
  return k;}
 const subject=SC,stage=SC2,sources=rs.map(([name,sub,sta,kind,cost,tried])=>({name,sub,sta,kind,cost,tried}));
 const match=sources.filter(s=>(subject==='-'||s.sub===subject)&&(stage==='-'||s.sta===stage));
 match.sort((a,b2)=>((b2.tried==='نعم')-(a.tried==='نعم'))||((b2.cost==='مجاني')-(a.cost==='مجاني')));
 let k=o.includes(`دليل بدائل مجانية من إدخالك أنتِ${subject==='-'?'':` لمادة ${subject}`}${stage==='-'?'':` لمرحلة ${stage}`}؛ لا تصفح حي ولا تحقق من استمرار أي مصدر.`);
 for(const s of match)k=k&&o.includes(`${s.name} — ${s.kind}، ${s.sub} ${s.sta}، ${s.cost==='مجاني'?'مجاني بحسب إدخالك':'مجاني جزئيًا بحسب إدخالك'}${s.tried==='نعم'?'، جربتِه بنفسك':''}.`);
 if(!match.length)k=k&&o.includes('لا مصدر مطابق في دليلك؛');
 return k&&o.includes(`مطابق ${match.length} من ${sources.length} مصدرًا في دليلك، منها مجاني بالكامل ${match.filter(s=>s.cost==='مجاني').length} ومجرب ${match.filter(s=>s.tried==='نعم').length}.`);
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[162,31,263,247]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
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
