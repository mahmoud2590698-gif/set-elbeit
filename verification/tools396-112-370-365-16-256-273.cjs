// e2e for tools 396, 112, 370, 365, 16, 256, 273: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4224));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const nextOcc=(orig,asof)=>{const [y0,m,d]=orig.split('-').map(Number);let y=Number(asof.slice(0,4));let c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(c<asof){y++;c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}return [c,y-y0]};
const DI={396:1,112:2,370:3,16:2,256:0,273:1};const BAD={396:'-1',112:'0',370:'abc',16:'xyz',256:'2026-13',273:'-3'};const CH={370:3,365:3,256:3};const NVM={'نعم':'لا','لا':'نعم','يدوي':'غسالة','غسالة':'يدوي','تنظيف جاف':'يدوي','5':'1','4':'1','3':'1','2':'1','1':'5'};const NV=(id,c)=>NVM[c];
const EXP=(id,rs,o)=>{
 const sm=a=>a.reduce((x,y)=>x+y,0);const R=n=>Math.round(n*100)/100;const R1=n=>Math.round(n*10)/10;const N=Number;
 if(id===396){let t=0;const ok=rs.every(r=>{const f=N(r[3]),net=N(r[2])*(1-f/100),d=net-N(r[1]);t+=d;return o.includes(r[0]+': الصافي '+R(net)+' بعد عمولة '+f+'%، '+(d>=0?'فرق لصالحك '+R(d):'أقل من الشراء بـ'+R(-d))+'.')});return ok&&o.includes('المجموع: '+(t>=0?'+'+R(t):R(t))+'.');}
 if(id===112)return rs.every(r=>o.includes(r[0]+' ('+r[1]+'): الكيلو جملة'))&&o.includes('إجمالي الوفر الشهري المحتمل');
 if(id===370){const F={'قطن':0.3,'كتان':0.2,'صناعي':0.6,'صوف':0.5,'حرير':0.4};let now=0,sv=0;const ok=rs.every(r=>{if(r[2]==='لا')return o.includes(r[0]+': لا يُكوى حاليًا.');const m=N(r[3]),s=R1(m*F[r[1]]);now+=m;sv+=s;return o.includes(r[0]+' ('+r[1]+'): كوي حالي '+m+' دقيقة، توفير تقديري '+s+' دقيقة')});sv=R1(sv);return ok&&o.includes('الإجمالي الحالي '+now+' دقيقة، والتوفير التقديري '+sv+' دقيقة');}
 if(id===365){const OK={'حرير':['يدوي','تنظيف جاف'],'صوف':['يدوي','تنظيف جاف'],'عباية مطرزة':['تنظيف جاف','يدوي'],'طرحة شيفون':['يدوي','تنظيف جاف'],'طرحة قطن':['يدوي','غسالة','تنظيف جاف'],'دانتيل':['يدوي','تنظيف جاف'],'مخمل':['تنظيف جاف']};return rs.every(r=>o.includes(r[0]+' ('+r[1]+') بطريقة '+r[2]+': '+(OK[r[1]].includes(r[2])?'متوافقة مع المرجع.':'تحتاج تغيير')));}
 if(id===16)return rs.every(r=>{const fs=r[1].split(/[،,]/).map(v=>v.trim()),i=fs.indexOf(r[2]);return o.includes(r[0]+': اتقدم '+r[2]+'، المرة الجاية '+fs[(i+1)%fs.length])});
 if(id===256){const g={};rs.forEach(r=>{const k=r[1]+'|'+r[0];(g[k]=g[k]||{l:r[1],mo:r[0],s:[0,0,0],c:0});[2,3,4].forEach((j,i)=>g[k].s[i]+=N(r[j]));g[k].c++});return Object.values(g).every(x=>o.includes(x.mo+': فهم '+R1(x.s[0]/x.c)+'، حل '+R1(x.s[1]/x.c)+'، شرح '+R1(x.s[2]/x.c)+' ('+x.c+' إجابات)'));}
 if(id===273){let ag=0;const ok=rs.every(r=>{const a=N(r[1]),b=N(r[2]);if(a===b){ag++;return o.includes(r[0]+': متفقان على '+a+' '+r[3]+'.')}return o.includes(r[0]+': الأهل '+a+' والمراهق '+b+' '+r[3]+'، الفرق '+R(Math.abs(a-b))+'، الوسط '+R((a+b)/2)+'.')});return ok&&o.includes(ag+' من '+rs.length+' بنود متفق عليها.');}
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[396,112,370,365,16,256,273]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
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
