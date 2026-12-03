// e2e for tools 950, 120, 926, 937, 682: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(4221);
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const nextOcc=(orig,asof)=>{const [y0,m,d]=orig.split('-').map(Number);let y=Number(asof.slice(0,4));let c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(c<asof){y++;c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}return [c,y-y0]};
const DI={950:2,120:1,926:1,937:1,682:2};const BAD={950:'99',120:'0',926:'2026-13-45',937:'2026-13-45',682:'2026-13-45'};const CH={682:6};const NVM={'نعم':'لا','لا':'نعم'};const NV=(id,c)=>NVM[c];
const EXP=(id,rs,o)=>{
 const sm=a=>a.reduce((x,y)=>x+y,0);const R=n=>Math.round(n*100)/100;const uq=a=>[...new Set(a)];
 if(id===950)return rs.every(r=>o.includes(r[0]+': الصالون')&&(r[3]!=='-'?o.includes('بديلك البيتي «'+r[3]+'»'):o.includes(r[0]+': الصالون')&&o.includes('لسه بلا بديل')))&&o.includes('إجمالي الصالون');
 if(id===120)return rs.every(r=>o.includes(r[0]+': من '))&&o.includes('إجمالي الأثر الشهري على بيتك');
 if(id===926)return uq(rs.map(r=>r[0])).every(p=>o.includes(p+' ('+rs.filter(r=>r[0]===p).length+'):'))&&rs.every(r=>o.includes(r[1]+' '+r[2]+' ['+r[3]+']'));
 if(id===937){const ev=[];for(const r of rs)for(let i=0;i<Number(r[3]);i++)ev.push(addD(r[1],i*Number(r[2]))+': '+r[0]+' ('+(i+1)+' من '+r[3]+')');return ev.every(e=>o.includes(e));}
 if(id===682){const op=rs.filter(r=>r[5]==='لا');return o.includes('لم تُسلّم ('+op.length+'):')&&op.every(r=>o.includes(r[2]+' '+r[0]+': '+r[1]+'، باقي '+R(Number(r[3])-Number(r[4]))))&&o.includes('إجمالي المتفق '+R(sm(rs.map(r=>Number(r[3]))))+'، المدفوع '+R(sm(rs.map(r=>Number(r[4]))))+'، المتبقي '+R(sm(rs.map(r=>Number(r[3])-Number(r[4]))))+'.');}
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[950,120,926,937,682]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:4221/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
