// e2e for tools 539, 528, 526, 678, 457, 595, 610, 635: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(4211);
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const nextOcc=(orig,asof)=>{const [y0,m,d]=orig.split('-').map(Number);let y=Number(asof.slice(0,4));let c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(c<asof){y++;c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}return [c,y-y0]};
const DI={539:1,528:0,526:0,678:0,595:0,610:2,635:2};const BAD={539:'abc',610:'abc',635:'abc'};const CH={539:3,528:3,526:3,678:3,610:4,635:2};const NV=(id,c)=>id===635?(c==='لا'?'سيحضر':'لا'):(c==='نعم'?'لا':'نعم');
const EXP=(id,rs,o)=>{
 const cnt=(arr,f)=>arr.filter(f).length;const sm=a=>a.reduce((x,y)=>x+Number(y),0);
 if(id===539)return o.includes('تم شراء '+cnt(rs,r=>r[2]==='نعم')+' من '+rs.length)&&rs.filter(r=>r[2]==='لا').every(r=>o.includes(r[0]+' ('+r[1]+')'));
 if(id===528)return o.includes('طبخ '+cnt(rs,r=>r[2]==='نعم')+' من '+rs.length+' وجبة عائلية')&&rs.filter(r=>r[2]==='لا').every(r=>o.includes('لم تُطبخ '+r[0]+': '+r[1]));
 if(id===526)return o.includes('وجبات جاهزة '+cnt(rs,r=>r[2]==='نعم')+' من '+rs.length)&&rs.filter(r=>r[2]==='لا').every(r=>o.includes('لم تجهز '+r[0]+': '+r[1]));
 if(id===678)return o.includes('كتبتِ '+rs.length+' سطر؛ رد عليها '+cnt(rs,r=>r[2]==='نعم'))&&rs.filter(r=>r[2]==='لا').every(r=>o.includes('بدون رد '+r[0]+': '+r[1]));
 if(id===457){const ws=[...new Set(rs.map(r=>r[1]))];return ws.every(w=>o.includes(w+' ('+cnt(rs,r=>r[1]===w)+' من '+rs.length+')'))&&rs.every(r=>o.includes(r[0]+' ('+r[2]+')'))}
 if(id===595)return rs.every(r=>o.includes(r[0]+' - '+r[1]+': '+r[2]));
 if(id===610)return o.includes('اشتُريت '+cnt(rs,r=>r[3]==='نعم')+' من '+rs.length)&&o.includes('ميزانية الكل '+sm(rs.map(r=>r[2])))&&rs.filter(r=>r[3]==='لا').every(r=>o.includes(r[0]+' - '+r[1]+' ('+r[2]+')'));
 if(id===635){const y=rs.filter(r=>r[1]==='سيحضر');return o.includes('مدعوون '+rs.length+': سيحضر '+y.length+'، لا '+cnt(rs,r=>r[1]==='لا')+'، لم يرد '+cnt(rs,r=>r[1]==='لم يرد'))&&o.includes('عدد الحضور المؤكد مع المرافقين '+(y.length+sm(y.map(r=>r[2]))))}
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[539,528,526,678,457,595,610,635]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:4211/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
