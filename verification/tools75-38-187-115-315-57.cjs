// e2e for tools 75, 38, 187, 115, 315, 57: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4224));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const nextOcc=(orig,asof)=>{const [y0,m,d]=orig.split('-').map(Number);let y=Number(asof.slice(0,4));let c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(c<asof){y++;c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}return [c,y-y0]};
let ASOF='';const DI={75:1,38:1,187:2,115:4,315:2,57:1};const BAD={75:'2026-13-45',38:'2027-01-01',187:'2027-01-01',115:'999',315:'99',57:'2027-01-01'};const CH={};const NVM={};const NV=(id,c)=>NVM[c];
const D=s=>Date.parse(s+'T00:00:00Z');const DD=(x,a)=>Math.round((D(x)-D(a))/864e5);const F=ms=>new Date(ms).toISOString().slice(0,10);
const EXP=(id,rs,o)=>{
 const N=Number;const sm=a=>a.reduce((x,y)=>x+y,0);const a=ASOF;const R=n=>Math.round(n*100)/100;
 if(id===75){const ev=rs.map(r=>({n:r[0],d:r[1],day:D(r[1]),t:r[2].split(/[،,]/).map(v=>v.trim()).filter(Boolean)})).sort((p,q)=>p.day-q.day);let near=null;const ok=ev.every(e=>{const left=DD(e.d,a);if(left>=0&&near===null)near=e;return o.includes(e.n+' ('+e.d+'): '+(left>0?'باقي '+left+' يومًا':left===0?'اليوم':'عدت من '+(-left)+' يومًا')+'، '+e.t.length+' تجهيزات: '+e.t.join('، ')+'.')});return ok&&(!near||o.includes('الأقرب الجاي: '+near.n+'.'));}
 if(id===38){const r2=rs.map(r=>({n:r[0],t:r[1]==='لا'?null:r[1]}));const days=v=>v.t===null?Infinity:DD(a,v.t)*-1*-1;const dd=v=>v.t===null?Infinity:Math.round((D(a)-D(v.t))/864e5);const s=[...r2].sort((p,q)=>dd(q)-dd(p)||p.n.localeCompare(q.n,'ar'));return s.slice(0,3).every(v=>o.includes(v.n+': '+(v.t===null?'لم تُطبخ بعد':'آخر مرة قبل '+dd(v)+' يومًا')+'.'))&&o.includes(r2.filter(v=>v.t===null).length+' من '+r2.length+' لم تُطبخ بعد.');}
 if(id===187){const g=new Map();[...rs].sort((p,q)=>D(p[2])-D(q[2])).forEach(r=>{(g.get(r[0])||g.set(r[0],[]).get(r[0])).push(r)});return [...g].every(([c,l])=>o.includes(c+': '+l.map(v=>v[1]+' '+v[2]).join('، ')+'؛ آخر تسجيل قبل '+Math.round((D(a)-D(l[l.length-1][2]))/864e5)+' يومًا.'));}
 if(id===115){const ok=o.includes(rs.length+' فواتير من إدخالك، المجموع '+R(sm(rs.map(r=>N(r[2]))))+'.');return ok&&rs.every(r=>{const w=N(r[4]);if(w===0)return o.includes(r[3]+' ('+r[1]+'، '+r[0]+'): '+N(r[2])+'، بلا ضمان مسجل.');const e=new Date(D(r[0]));e.setUTCMonth(e.getUTCMonth()+w);const days=Math.round((e.getTime()-D(a))/864e5);return o.includes(r[3]+' ('+r[1]+'، '+r[0]+'): '+N(r[2])+'، الضمان حتى '+F(e.getTime())+' '+(days<0?'(انتهى)':'(باقي '+days+' يومًا)')+'.')});}
 if(id===315)return rs.every(r=>{const days=DD(a,r[1])*-1*-1;const age=Math.round((D(a)-D(r[1]))/864e5),nx=D(r[3])+N(r[2])*864e5,dd=Math.round((nx-D(a))/864e5);return o.includes(r[0]+': عمرها '+age+' يومًا، آخر سقي '+r[3]+'، '+(dd<0?'السقي متأخر '+(-dd)+' يومًا':dd===0?'السقي اليوم':'السقي بعد '+dd+' يومًا ('+F(nx)+')')+'.')});
 if(id===57)return rs.every(r=>{const d=r[1].split(',').map(v=>v.trim()).map(D).sort((x,y)=>x-y);if(d.length<2)return o.includes(r[0]+': تاريخ واحد فقط');const iv=d.slice(1).map((v,i)=>(v-d[i])/864e5),avg=Math.round(sm(iv)/iv.length),next=d.at(-1)+avg*864e5,left=(next-D(a))/864e5;return o.includes(r[0]+': '+iv.length+' فترات ('+iv.join('، ')+'يوم)، متوسط '+avg+'يومًا، أقصر '+Math.min(...iv)+' وأطول '+Math.max(...iv)+'. آخر مرة '+F(d.at(-1))+'، المتوقع '+F(next)+'، '+(left>=0?'بعد '+left+'يومًا':'تجاوز المتوقع بـ'+(-left)+'يومًا')+((D(a)-d.at(-1))/864e5>Math.max(...iv)?'، وأطول من أطول فترة سجلتها':'')+'.')});
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[75,38,187,115,315,57]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4224)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 const state=()=>p.$$eval('[data-row]',els=>els.map(e=>[...e.querySelectorAll('input,select')].map(i=>i.value)));
 const inp=(r,k)=>`[data-row]:nth-child(${r}) > :nth-child(${k})`;
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes} (0 = single audience, default copy)`,themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of (themes.length?themes:['default'])){await go();if(t!=='default')await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');ASOF=await p.$eval('[aria-label="تاريخ اليوم"]',e=>e.value);let o=AR(await p.$eval('[data-out]',e=>e.textContent));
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
