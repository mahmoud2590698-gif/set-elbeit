// e2e for tools 536, 794, 969: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4225));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='';const DI={536:2,969:3};const BAD={536:'abc',969:'abc'};const CH={536:2,794:2,969:3};
const NVM={'بروتين':'خضار','خضار':'نشويات','نشويات':'ألبان','ألبان':'دهون','دهون':'فاكهة','فاكهة':'بروتين','نعم':'لا','لا':'نعم','اصفرار':'ذبول','ذبول':'تساقط','تساقط':'بقع','بقع':'غيره','غيره':'اصفرار'};const NV=(id,c)=>NVM[c];
const EXP=(id,rs,o)=>{
 if(id===536){const R=rs.map(r=>({n:r[0],k:r[1],s:+r[2]}));const r=v=>Math.round(v*10)/10,tot=R.reduce((x,v)=>x+v.s,0),g=k=>R.filter(v=>v.k===k).reduce((x,v)=>x+v.s,0),vf=g('خضار')+g('فاكهة'),pc=v=>r(v/tot*100),judge=(v,lo,hi,word)=>v<lo?'أقل من '+word:v>hi?'أكثر من '+word:'حول '+word;
  return o.includes('تقسيم صحنك من أصنافك وحصصك، مقابل تقسيم إرشادي عام: نصف الصحن خضار وفاكهة، وربعه بروتين، وربعه نشويات.')&&o.includes('إجمالي الحصص '+r(tot)+'.')&&o.includes('خضار وفاكهة: '+r(vf)+' حصة ('+pc(vf)+'%) — '+judge(pc(vf),45,55,'النصف الإرشادي')+'.')&&o.includes('بروتين: '+r(g('بروتين'))+' حصة ('+pc(g('بروتين'))+'%) — '+judge(pc(g('بروتين')),20,30,'الربع الإرشادي')+'.')&&o.includes('نشويات: '+r(g('نشويات'))+' حصة ('+pc(g('نشويات'))+'%) — '+judge(pc(g('نشويات')),20,30,'الربع الإرشادي')+'.')&&((g('ألبان')||g('دهون'))?o.includes('إضافات جانبية خارج أنصبة الصحن: ألبان '+r(g('ألبان'))+' حصة، دهون '+r(g('دهون'))+' حصة.'):true);}
 if(id===794){const R=rs.map(r=>({n:r[0],d:r[1],note:r[2]}));const done=R.filter(v=>v.d==='نعم'),next=R.find(v=>v.d==='لا'),duas=R.filter(v=>v.note&&v.note!=='-').length;
  return o.includes('تتبع مناسك العمرة من دليلك أنتِ: أنجزتِ '+done.length+' من '+R.length+' خطوة ('+Math.round(done.length/R.length*100)+'٪).')&&R.every((v,i)=>o.includes((i+1)+'. '+v.n+': '+(v.d==='نعم'?'تمت':'لسه')+(v.note&&v.note!=='-'?' — '+v.note:'')+'.'))&&(next?o.includes('الخطوة الجاية: '+next.n+'.'):o.includes('كل الخطوات المدخلة تمت بحسب تسجيلك.'))&&o.includes('أدعية أو ملاحظات كتبتِها بنفسك: '+duas+'.');}
 const R=rs.map(r=>({d:r[0],plant:r[1],sym:r[2],g:+r[3],note:r[4]})).sort((a,b)=>Date.parse(a.d+'T00:00:00Z')-Date.parse(b.d+'T00:00:00Z'));const bySym=new Map(),byPlant=new Map();for(const r of R){bySym.set(r.sym,(bySym.get(r.sym)||0)+1);byPlant.set(r.plant,(byPlant.get(r.plant)||0)+1);}const rep=[...byPlant].filter(([,v])=>v>=2);
 let ok=o.includes('سجل مشاكل نباتاتك: '+R.length+' ملاحظة من '+R[0].d+' إلى '+R[R.length-1].d+' على '+byPlant.size+' نبتة.')&&o.includes('الأعراض المسجلة: '+[...bySym].map(([k,v])=>k+' '+v).join('، ')+'.')&&(rep.length?o.includes('نباتات تكررت ملاحظاتها وتستحق متابعة أقرب: '+rep.map(([k,v])=>k+' ('+v+' مرات)').join('، ')+'.'):o.includes('لا نبتة تكررت ملاحظاتها بعد.'));
 for(const r of R.filter(r=>r.g>=10))ok=ok&&o.includes(r.plant+' ('+r.d+'): آخر سقي قبل '+r.g+' يوم — فجوة طويلة في سجلك تستحق مراجعة جدول السقي.');
 for(const r of R.filter(r=>r.g<=1))ok=ok&&o.includes(r.plant+' ('+r.d+'): سقيتِ قبل '+(r.g===0?'النهارده':'يوم واحد')+' — سقي متقارب مسجل عندك.');
 return ok;
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[536,794,969]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4225)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 const state=()=>p.$$eval('[data-row]',els=>els.map(e=>[...e.querySelectorAll('input,select')].map(i=>i.value)));
 const inp=(r,k)=>`[data-row]:nth-child(${r}) > :nth-child(${k})`;
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes}`,themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of (themes.length?themes:['default'])){await go();if(t!=='default')await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');const sf=await p.$('label.set-field input');SC=sf?await sf.evaluate(e=>e.value):'';let o=AR(await p.$eval('[data-out]',e=>e.textContent));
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
