// e2e for tools 232, 913, 993, 899, 962, 972, 385, 307, 452: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(4215);
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const nextOcc=(orig,asof)=>{const [y0,m,d]=orig.split('-').map(Number);let y=Number(asof.slice(0,4));let c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(c<asof){y++;c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}return [c,y-y0]};
const DI={993:1,899:0,962:0,972:0,307:0,452:0,232:2};const BAD={232:'abc'};const CH={913:2,962:2,899:4,452:3};const NVM={'جاهز':'ناقص','ناقص':'جاهز','أكل':'رمل','رمل':'أكل','تنظيف':'أكل','نعم':'لا','لا':'نعم'};const NV=(id,c)=>NVM[c];
const EXP=(id,rs,o)=>{
 const sm=a=>a.reduce((x,y)=>x+Number(y),0);const r2=n=>Math.round(n*100)/100;const cnt=(arr,f)=>arr.filter(f).length;
 const grp=(ki,vi)=>{const g=new Map();for(const r of rs)g.set(r[ki],(g.get(r[ki])||0)+Number(r[vi]));return g};
 if(id===232)return [...grp(0,2)].every(([k,v])=>o.includes(k+': '+r2(v)))&&o.includes('إجمالي الأطفال '+r2(sm(rs.map(r=>r[2]))));
 if(id===913)return o.includes('جاهز '+cnt(rs,r=>r[1]==='جاهز')+' من '+rs.length)&&rs.filter(r=>r[1]==='ناقص').every(r=>o.includes(r[0]));
 if(id===993)return rs.every(r=>o.includes(r[1]+': '+r[0]+' ← '+r[2]));
 if(id===899)return o.includes('مشاويرك المسجلة '+rs.length+'؛ لم يتأكد وصول '+cnt(rs,r=>r[3]==='لا'))&&rs.filter(r=>r[3]==='لا').every(r=>o.includes(r[0]+': '+r[1]+'؛ شاركتِ مع '+r[2]));
 if(id===962){const ks=['أكل','رمل','تنظيف'];return o.includes('أيام مسجلة: '+new Set(rs.map(r=>r[0])).size)&&ks.every(k=>!cnt(rs,r=>r[1]===k)||o.includes(k+' ('+cnt(rs,r=>r[1]===k)+')'))}
 if(id===972)return [...grp(1,2)].every(([k,v])=>o.includes(k+': '+r2(v)+' كجم'))&&o.includes('الإجمالي '+r2(sm(rs.map(r=>r[2])))+' كجم');
 if(id===385){const g=new Map();for(const r of rs)g.set(r[1],(g.get(r[1])||0)+Number(r[2]));return [...g].every(([k,v])=>o.includes(k+' ('+v+' قطعة)'))&&rs.every(r=>o.includes(r[0]+' ×'+r[2]))}
 if(id===307)return o.includes(new Set(rs.map(r=>r[0])).size+' ليلة مسجلة')&&rs.every(r=>o.includes(r[1]+' ×'));
 if(id===452)return o.includes('تم '+cnt(rs,r=>r[2]==='نعم')+' من '+rs.length);
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[232,913,993,899,962,972,385,307,452]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:4215/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 const state=()=>p.$$eval('[data-row]',els=>els.map(e=>[...e.querySelectorAll('input,select')].map(i=>i.value)));
 const inp=(r,k)=>`[data-row]:nth-child(${r}) > :nth-child(${k})`;
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes} (0 = single audience, default copy)`,themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of (themes.length?themes:['default'])){await go();if(t!=='default')await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');let o=AR(await p.$eval('[data-out]',e=>e.textContent));
  let rs=await state();
  ck(T+' every example row appears with its own details in engine output',EXP(id,rs,o));
  if(CH[id]){const col=CH[id];const cur=(await state())[0][col-1];const nv=NV(id,cur);
   await p.selectOption(inp(1,col),nv);const after=await state();const o2=AR(await p.$eval('[data-out]',e=>e.textContent));
   ck(T+' choice change updates engine count',EXP(id,after,o2)&&after[0][col-1]===nv);await p.selectOption(inp(1,col),cur);}
  if(id in DI){const di=DI[id]+1;await p.fill(inp(1,di),BAD[id]||'2026-13-45');ck(T+' bad input rejected',!!(await p.$('[data-err]')));
  await p.fill(inp(1,di),rs[0][DI[id]]);ck(T+' fixed input clears error',!(await p.$('[data-err]')));}
  const n=rs.length;await p.click('[data-add]');ck(T+' blank row: no error',!(await p.$('[data-err]'))&&(await state()).length===n+1);
  await p.click(`[data-row]:nth-child(${n+1}) [data-del]`);ck(T+' delete row',(await state()).length===n);
  await p.click('[data-row]:nth-child(1) [data-del]');ck(T+' delete first row keeps output for the rest',(await state()).length===n-1&&!!(await p.$('[data-out]')));
  ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
 ck(`${id} ${tag} per-audience heads`,heads.size===Math.max(1,themes.length));ck(`${id} ${tag} no js errors`,errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
