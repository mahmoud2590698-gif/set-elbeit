// e2e for tools 589, 474, 479, 239, 222, 176, 731, 161: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(4214);
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const nextOcc=(orig,asof)=>{const [y0,m,d]=orig.split('-').map(Number);let y=Number(asof.slice(0,4));let c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(c<asof){y++;c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}return [c,y-y0]};
const DI={474:0,176:0,731:0,161:0,222:0,239:2,479:2};const BAD={222:'abc',239:'abc',479:'abc'};const CH={};const NV=()=>'';
const EXP=(id,rs,o)=>{
 const sm=a=>a.reduce((x,y)=>x+Number(y),0);const r2=n=>Math.round(n*100)/100;
 if(id===589)return rs.every(r=>o.includes(r[0]+': '+r[1].split(/[,،]/).map(x=>x.trim()).filter(Boolean).length+' صوت'));
 if(id===474)return o.includes('أرشيف حكاياتك: '+rs.length+' حكاية')&&rs.every(r=>o.includes(r[0]+': '+r[1]+' - '+r[2]));
 if(id===479){const g=new Map();for(const r of rs)g.set(r[0],(g.get(r[0])||0)+Number(r[2]));return [...g].every(([w,h])=>o.includes(w+': '+r2(h)+' ساعة'))&&o.includes('الإجمالي '+r2(sm(rs.map(r=>r[2])))+' ساعة أسبوعيًا')}
 if(id===239)return rs.every(r=>o.includes(r[0]+': '+r2(r[1]*r[2])+' في الأسبوع'))&&o.includes('المجموع '+r2(sm(rs.map(r=>r[1]*r[2])))+' في الأسبوع');
 if(id===222)return rs.every(r=>o.includes(r[0]+': مدرسة '+r2(r[1])+' / أكل '+r2(r[2])));
 if(id===176)return o.includes(rs.length+' لحظة في ألبومك')&&rs.every(r=>o.includes(r[0]+' ('+r[1]+' شهر): '+r[2]));
 if(id===731)return o.includes('أرشيف '+rs.length+' رأي')&&rs.every(r=>o.includes(r[0]+' '+r[1]+': '+r[2]));
 if(id===161){const ds=[...new Set(rs.map(r=>r[0]))];return ds.every(dt=>{const a=rs.filter(r=>r[0]===dt);return o.includes(dt+': '+a.length+' رضعة')&&o.includes('- '+sm(a.map(r=>r[2]))+' دقيقة')})}
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[589,474,479,239,222,176,731,161]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:4214/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
