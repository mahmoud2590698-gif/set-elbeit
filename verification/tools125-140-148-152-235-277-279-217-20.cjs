// e2e for tools 125, 140, 148, 152, 235, 277, 279, 217, 20: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4224));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const nextOcc=(orig,asof)=>{const [y0,m,d]=orig.split('-').map(Number);let y=Number(asof.slice(0,4));let c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(c<asof){y++;c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}return [c,y-y0]};
const DI={125:2,140:2,148:3,152:1,235:3,279:1,217:1,20:0};const BAD={125:'9999',140:'-5',148:'2.5',152:'0',235:'400',279:'1800',217:'9999',20:'2026-13-45'};const CH={20:3};const NVM={'نعم':'لا','لا':'نعم'};const NV=(id,c)=>NVM[c];
const val=(o,p)=>{const i=o.indexOf(p);if(i<0)return NaN;const m=o.slice(i+p.length).match(/^-?\d+(\.\d+)?/);return m?Number(m[0]):NaN};
const near=(a,b,t=0.011)=>Math.abs(a-b)<=t;
const EXP=(id,rs,o)=>{
 const N=Number;const sm=a=>a.reduce((x,y)=>x+y,0);const R=n=>Math.round(n*100)/100;
 const at=(n,p)=>{const i=o.indexOf(n);return i<0?NaN:val(o.slice(i),p)};
 if(id===125)return rs.every(r=>near(val(o,r[0]+': استلم '),N(r[1]))&&near(at(r[0]+': استلم ','صرف '),N(r[2]))&&near(at(r[0]+': استلم ','ادخار مقصود '),N(r[3]))&&near(at(r[0]+': استلم ','متاح آخر '),N(r[1])-N(r[2])-N(r[3])));
 if(id===140){const d={},c={};rs.forEach(r=>{d[r[0]]=(d[r[0]]||0)+N(r[2]);c[r[3]]=(c[r[3]]||0)+N(r[2])});return Object.keys(d).every(k=>o.includes(k+': '+R(d[k])+'.'))&&Object.keys(c).every(k=>o.includes(k+': '+R(c[k])+'.'))&&o.includes('المجموع '+R(sm(rs.map(r=>N(r[2]))))+' في '+Object.keys(d).length+' أيام.');}
 if(id===148){const a=rs.map(r=>({n:r[0],v:(N(r[1])-N(r[2]))*N(r[3])}));return a.every(v=>o.includes(v.n+': '+(v.v>=0?'وفر محتمل':'تكلفة إضافية')+' ')&&near(val(o,v.n+': '+(v.v>=0?'وفر محتمل':'تكلفة إضافية')+' '),Math.abs(v.v)));}
 if(id===152)return rs.every(r=>near(val(o,r[0]+': '),N(r[1]))&&near(at(r[0]+': ','المدفوع '),N(r[2]))&&near(at(r[0]+': ','متوسط تكلفة الجرام لهذه القطعة '),N(r[2])/N(r[1])))&&near(val(o,'إجمالي الوزن الوصفي '),sm(rs.map(r=>N(r[1]))))&&near(val(o,'وإجمالي المدفوع '),sm(rs.map(r=>N(r[2]))));
 if(id===235){const t={};rs.forEach(r=>t[r[0]]=(t[r[0]]||0)+N(r[2])*N(r[3]));return rs.every(r=>o.includes(r[0]+'، '+r[1]+': ')&&o.includes('× '+N(r[3])+' = '))&&Object.keys(t).every(k=>near(val(o,'إجمالي '+k+': '),t[k]));}
 if(id===277)return rs.every((r,i)=>o.includes((i+1)+'. '+r[0]+': '+r[1]+' (وافق: '+r[2]+').'));
 if(id===279){const g={};rs.forEach(r=>(g[r[0]]=g[r[0]]||[]).push(r));return Object.keys(g).every(k=>o.includes(k+': '+g[k].slice().sort((a,b)=>N(a[1])-N(b[1])).map(v=>N(v[1])+' '+v[2]).join(' ثم ')+'.'));}
 if(id===217){const S=sm(rs.map(r=>N(r[1]))),M=sm(rs.map(r=>N(r[2])));return rs.every(r=>near(val(o,r[0]+': '),N(r[1]))&&near(at(r[0]+': ',' من '),N(r[2])))&&near(val(o,'المجموع '),S)&&near(val(o,'النسبة من مجموع الدرجات '),S/M*100)&&near(val(o,'المتوسط البسيط لنسب المواد '),sm(rs.map(r=>N(r[1])/N(r[2])*100))/rs.length);}
 if(id===20){const m={};rs.forEach(r=>{const x=m[r[1]]||(m[r[1]]={k:0,l:0,c:0});x.k++;if(r[2]==='نعم')x.l++;if(r[3]==='نعم')x.c++});return Object.keys(m).every(n=>o.includes(n+': قُدمت '+m[n].k+' مرات، عجبتهم '+m[n].l+'، مكلفة '+m[n].c+'.'));}
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[125,140,148,152,235,277,279,217,20]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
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
