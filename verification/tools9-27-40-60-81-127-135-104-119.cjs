// e2e for tools 9, 27, 40, 60, 81, 127, 135, 104, 119: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4224));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const nextOcc=(orig,asof)=>{const [y0,m,d]=orig.split('-').map(Number);let y=Number(asof.slice(0,4));let c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(c<asof){y++;c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}return [c,y-y0]};
const DI={9:3,60:1,81:2,127:2,135:2,104:2,119:1,27:1};const BAD={9:'-1',60:'abc',81:'0',127:'abc',135:'999',104:'0',119:'0',27:'بيض،،ملح'};const CH={104:4};const NVM={'جم':'كجم','كجم':'جم','مل':'لتر','لتر':'مل'};const NV=(id,c)=>NVM[c];
const val=(o,p)=>{const i=o.indexOf(p);if(i<0)return NaN;const m=o.slice(i+p.length).match(/^-?\d+(\.\d+)?/);return m?Number(m[0]):NaN};
const near=(a,b,t=0.011)=>Math.abs(a-b)<=t;
const EXP=(id,rs,o)=>{
 const N=Number;const sm=a=>a.reduce((x,y)=>x+y,0);
 if(id===9){const g={};rs.forEach(r=>{const k=r[1]+'، '+r[2]+'|'+r[4];g[k]=(g[k]||0)+N(r[3])});return Object.keys(g).every(k=>{const [h,u]=k.split('|');return near(val(o,h+': '),g[k])&&o.includes(' '+u+'.')});}
 if(id===27){const ac=rs.filter(r=>r[1].split(/[،,]/).length<=5);return ac.every(r=>o.includes(r[0]+' ('+r[1].split(/[،,]/).length+' مكونات): '+r[1].split(/[،,]/).map(v=>v.trim()).join('، ')+'. خطواتك: '+r[2]))&&rs.filter(r=>r[1].split(/[،,]/).length>5).every(r=>!o.includes(r[0]+' ('))&&o.includes('عُرض '+ac.length+' واستُبعد '+(rs.length-ac.length)+'.');}
 if(id===40){const nt=rs.filter(r=>!r[3]||r[3]==='-').length;return rs.every(r=>o.includes(r[0]+' (من '+r[4]+'):')&&o.includes('المكونات كما قالتها: '+r[1]+'.')&&o.includes('الخطوات: '+r[2]+'.')&&(r[3]==='-'?true:o.includes('حكمة: '+r[3]+'.')))&&o.includes(rs.length+' وصفات، '+nt+' بلا حكمة مسجلة.');}
 if(id===60){const t=sm(rs.map(r=>N(r[1])*N(r[2])));return near(val(o,'تكلفة الهدر في الفترة التي سجلتيها '),t)&&rs.every(r=>near(val(o,r[0]+': '),N(r[1])*N(r[2])));}
 if(id===81){const m={};rs.forEach(r=>{(m[r[1]]=m[r[1]]||{q:0,w:[]});m[r[1]].q+=N(r[2]);if(!m[r[1]].w.includes(r[0]))m[r[1]].w.push(r[0])});return Object.keys(m).every(n=>o.includes(n+': '+Math.round(m[n].q*100)/100+' (طلبها '+m[n].w.join('، ')+').'))&&o.includes(Object.keys(m).length+' أصناف من '+rs.length+' طلبًا.');}
 if(id===127){const g={};rs.forEach(r=>g[r[0]]=(g[r[0]]||0)+N(r[2]));const t=sm(rs.map(r=>N(r[2])));return Object.keys(g).every(p=>near(val(o,p+': '),g[p]))&&near(val(o,'الإجمالي '),t);}
 if(id===135){const t=sm(rs.map(r=>N(r[1])/N(r[2])));return rs.every(r=>near(val(o,r[0]+': متوسط شهري '),N(r[1])/N(r[2])))&&near(val(o,'إجمالي المتوسط الشهري '),t,0.03);}
 if(id===104){const F={'جم':['وزن',0.001],'كجم':['وزن',1],'مل':['حجم',0.001],'لتر':['حجم',1]};const a=rs.map(r=>({n:r[0],k:F[r[3]][0],p:N(r[1])/(N(r[2])*F[r[3]][1])}));const ok=a.every(v=>near(val(o,v.n+': '),v.p,Math.max(0.011,v.p*1e-6))&&o.includes(' لكل '+(v.k==='وزن'?'كجم':'لتر')+'.'));return ok&&['وزن','حجم'].every(k=>{const l=a.filter(v=>v.k===k).sort((x,y)=>x.p-y.p);return !l.length||o.includes('أقل سعر وحدة في هذه المجموعة: '+l[0].n+'.')});}
 if(id===119){const B=sm(rs.map(r=>N(r[1])*N(r[2]))),W=sm(rs.map(r=>N(r[1])*N(r[3])));return rs.every(r=>{const i=o.indexOf(r[0]+': أساس ');return i>=0&&near(val(o,r[0]+': أساس '),N(r[1])*N(r[2]))&&near(val(o.slice(i),'الآن '),N(r[1])*N(r[3]))})&&near(val(o,'إجمالي السلة الثابتة: أساس '),B)&&near(val(o,'مؤشرك الشخصي '),W/B*100);}
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[9,27,40,60,81,127,135,104,119]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4224)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
