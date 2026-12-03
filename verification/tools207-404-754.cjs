// e2e for tools 207, 404, 754: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4224));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const nextOcc=(orig,asof)=>{const [y0,m,d]=orig.split('-').map(Number);let y=Number(asof.slice(0,4));let c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(c<asof){y++;c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}return [c,y-y0]};
let ASOF='';const DI={207:0,404:3,754:3};const BAD={207:'2027-01-01',404:'2027-01-01',754:'2026-13-45'};const CH={};const NVM={};const NV=(id,c)=>NVM[c];
const D=s=>Date.parse(s+'T00:00:00Z');const DD=(x,a)=>Math.round((D(x)-D(a))/864e5);const F=ms=>new Date(ms).toISOString().slice(0,10);
const M=n=>n.toFixed(2);const FM=n=>String(Math.round((n+Number.EPSILON)*100)/100);
const EXP=(id,rs,o)=>{const a=D(ASOF);const dd=(x,y)=>Math.round((x-y)/864e5);
 if(id===207){const m=new Map();for(const [d,k,dn,mi] of rs){const g=m.get(k)||m.set(k,{y:0,n:0,min:0,days:new Set()}).get(k);if(dn==='نعم'){g.y++;g.min+=+mi;g.days.add(D(d));}else g.n++;}
  return [...m].every(([k,g])=>{let s=0,d=a;while(g.days.has(d)){s++;d-=864e5;}return o.includes(k+': '+g.y+' أيام تمت و'+g.n+' لم تتم، '+g.min+'د، متوسط '+(g.y?Math.round(g.min/g.y):0)+'د لليوم المنجز، '+g.y+' نجمة، تتابع حتى اليوم '+s+' أيام.')});}
 if(id===404){const g=new Map();let tot=0;for(const r of rs){const k=r[1]+'|'+r[2];(g.get(k)||g.set(k,[]).get(k)).push(r);}
  const ok=[...g.values()].every(l=>{const c=l.reduce((x,r)=>x+ +r[7],0);tot+=c;const ev=[...l].sort((x,y)=>D(x[3])-D(y[3]));return o.includes(l[0][1]+'، «'+l[0][2]+'»: '+l.length+' بلاغات، مدفوع فعلي '+M(c)+'.'+(l.length>1?' تكرر نفس الوصف الحرفي، لا نستنتج أنه العطل نفسه.':''))&&ev.every(r=>o.includes(r[0]+': ظهر '+r[3]+'، '+r[4]+(r[5]!=='لا'?' '+r[5]+' بعد '+dd(D(r[5]),D(r[3]))+' يومًا':'، مفتوح منذ '+dd(a,D(r[3]))+' يومًا')+'. الفني المسجل '+r[6]+'، مدفوع '+M(+r[7])+'.'))});
  return ok&&o.includes('إجمالي مدفوعات هذه البلاغات '+M(tot)+'،');}
 if(id===754){const g=new Map();let ok=true;for(const [ref,sp,mt,pr,rc,gd,bd,cs] of rs){const k=sp+'|'+mt;const x=g.get(k)||g.set(k,{sp,mt,c:0,on:0,late:0,gd:0,bd:0,cs:0,pe:0,ov:0}).get(k);
   if(rc==='لم يستلم'){x.pe++;const od=D(pr)<a;if(od)x.ov++;ok=ok&&o.includes(ref+': غير مستلم، '+(od?'متأخر عن الموعد المسجل '+dd(a,D(pr))+' يوم':'لم يتجاوز الموعد المسجل'));continue;}
   const dl=Math.max(0,dd(D(rc),D(pr)));x.c++;if(!dl)x.on++;x.late+=dl;x.gd+=+gd;x.bd+=+bd;x.cs+=+cs;ok=ok&&o.includes(ref+': مقبول '+gd+' ومرفوض '+bd+'؛ تأخير '+dl+' يوم عن الموعد المدخل.');}
  for(const x of g.values()){ok=ok&&o.includes(x.sp+' / '+x.mt+': دفعات مستلمة '+x.c+'؛ في الموعد '+x.on+'/'+x.c+'؛ معلقة '+x.pe+' منها متأخر '+x.ov+'.')&&o.includes('مقبول '+x.gd+' ومرفوض '+x.bd+'؛ '+(x.c?'مرفوض من المستلم '+FM(x.bd/(x.gd+x.bd)*100)+'%؛ متوسط أيام التأخير على كل الدفعات '+FM(x.late/x.c):'لا معدل جودة أو تأخير بلا استلام')+'.')&&o.includes('تكلفة الدفعات المستلمة '+M(x.cs)+'؛ '+(x.gd?'تكلفة فعلية لكل وحدة مقبولة '+M(x.cs/x.gd)+' تشمل':'لا تكلفة للوحدة المقبولة'));}
  return ok;}
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[207,404,754]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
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
