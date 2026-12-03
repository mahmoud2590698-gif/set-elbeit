// e2e for tools 190, 197, 444, 441, 464, 476, 665: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(4223);
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const nextOcc=(orig,asof)=>{const [y0,m,d]=orig.split('-').map(Number);let y=Number(asof.slice(0,4));let c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(c<asof){y++;c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}return [c,y-y0]};
const DI={190:3,197:0,444:3,441:3,464:2,476:2,665:3};const BAD={190:'2026-13-45',197:'2026-13-45',444:'abc',441:'25:00',464:'2026-13-45',476:'-5',665:'-5'};const CH={464:2,476:4,665:2};const NVM={'مرض':'دواء','دواء':'مرض','نعم':'لا','لا':'نعم','دخل':'التزام','التزام':'دخل'};const NV=(id,c)=>NVM[c];
const EXP=(id,rs,o)=>{
 const sm=a=>a.reduce((x,y)=>x+y,0);const R=n=>Math.round(n*100)/100;const uq=a=>[...new Set(a)];const N=Number;
 if(id===190)return rs.every(r=>o.includes(r[0]+': '+r[1]+' | فعلتِ: '+r[2]+' | العودة '+r[3]+' ('+Math.round((Date.parse(r[3])-Date.parse(r[0]))/864e5)+' يوم)'));
 if(id===197)return uq(rs.map(r=>r[1])).every(n=>{const l=rs.filter(r=>r[1]===n).sort((p,q)=>p[0]<q[0]?-1:1);return o.includes(n+':')&&l.every((v,i)=>{const a=N(l[i-1]&&l[i-1][2]),bb=N(v[2]);const dif=i&&l[i-1][2]!==''&&v[2]!==''&&Number.isFinite(a)&&Number.isFinite(bb)?'، الفرق عن السابق '+Math.round((bb-a)*1000)/1000:'';return o.includes(v[0]+': '+v[2]+dif)});});
 if(id===444)return ['ضغط','سكر'].every(k=>{const l=rs.filter(r=>r[2]===k).sort((p,q)=>(p[0]+p[1])<(q[0]+q[1])?-1:1);return !l.length||o.includes(k+' ('+l.length+'): '+l.map(r=>r[0]+' '+r[1]+' = '+r[3]).join('؛ ')+'.')});
 if(id===441)return rs.every(r=>r[3].split(/[،,]/).map(t=>t.trim()).every(t=>o.includes(t+' '+r[1]+' ('+r[2]+')')));
 if(id===464)return uq(rs.map(r=>r[0])).every(p=>o.includes(p+' ('+rs.filter(r=>r[0]===p).length+'):'))&&rs.every(r=>o.includes(r[2]+' '+r[3]));
 if(id===476){const inc=sm(rs.filter(r=>r[1]==='دخل').map(r=>N(r[2]))),ob=sm(rs.filter(r=>r[1]==='التزام').map(r=>N(r[2]))),un=rs.filter(r=>r[3]==='لا');return o.includes('الدخل '+R(inc)+'، الالتزامات '+R(ob)+'، الفرق '+R(inc-ob)+'.')&&o.includes('بنود لم يوافق عليها الوالد بعد ('+un.length+'): '+(un.map(r=>r[0]+' '+N(r[2])).join('، ')||'لا شيء')+'.');}
 if(id===665){let ti=0,to=0;const ok=uq(rs.map(r=>r[0])).every(p=>{const l=rs.filter(r=>r[0]===p),i=sm(l.filter(r=>r[1]==='دخل').map(r=>N(r[3]))),ob=sm(l.filter(r=>r[1]==='التزام').map(r=>N(r[3])));ti+=i;to+=ob;return o.includes(p+': دخل '+R(i)+'، التزامات '+R(ob))});return ok&&o.includes('المجموع: دخل '+R(ti)+'، التزامات '+R(to)+'، الباقي '+R(ti-to)+'.');}
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[190,197,444,441,464,476,665]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:4223/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
