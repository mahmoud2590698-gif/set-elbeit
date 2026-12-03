// e2e for tools 105, 134, 98, 89: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4224));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const nextOcc=(orig,asof)=>{const [y0,m,d]=orig.split('-').map(Number);let y=Number(asof.slice(0,4));let c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(c<asof){y++;c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}return [c,y-y0]};
let SC='';let ASOF='';const DI={98:0,89:0,105:1,134:1};const BAD={98:'2026-13-45',89:'2026-13-45',105:'99',134:'abc'};const CH={};const NVM={};const NV=(id,c)=>NVM[c];
const D=s=>Date.parse(s+'T00:00:00Z');const DD=(x,a)=>Math.round((D(x)-D(a))/864e5);const F=ms=>new Date(ms).toISOString().slice(0,10);
const M=n=>n.toFixed(2);const FM=n=>String(Math.round((n+Number.EPSILON)*100)/100);
const R2=n=>Math.round(n*100)/100;const MN=n=>new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n);
const AR2=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
const EXP=(id,rs,o)=>{
 if(id===105){const m=+SC;const it=rs.map(r=>({n:r[0],a:+r[1],b:+r[2]}));const ins=v=>v.a<=v.b?m>=v.a&&m<=v.b:m>=v.a||m<=v.b;const y=it.filter(ins),n=it.filter(v=>!ins(v));return o.includes('في الشهر '+m+': '+(y.length?y.map(v=>v.n).join('، '):'لا صنف في موسمه حسب تقويمك')+'.')&&(!n.length||o.includes('خارج الموسم عندك: '+n.map(v=>v.n).join('، ')+'.'));}
 if(id===134){const m=+SC;const t=rs.reduce((x,r)=>x+ +r[1],0);return rs.every(r=>o.includes(AR2(r[0]+': ادخري '+MN(+r[1]/m)+' كل شهر لتغطية '+MN(+r[1])+' خلال '+m+' شهرًا.')))&&o.includes(AR2('الإجمالي الشهري المطلوب: '+MN(t/m)+'.'));}
 const lg=rs.filter(r=>r[id===98?1:2]===SC).map(r=>({d:r[0],t:D(r[0]),s:r[1],p:+r[id===98?2:3]})).sort((a,b)=>a.t-b.t);
 if(id===98){const ps=lg.map(v=>v.p),avg=ps.reduce((a,b)=>a+b,0)/ps.length,mn=lg.reduce((a,b)=>b.p<a.p?b:a),l=lg.at(-1);return o.includes(SC+': '+lg.length+' قراءة من سجلك.')&&o.includes('أقل '+R2(mn.p)+' ('+mn.d+') وأعلى '+R2(Math.max(...ps))+'، المتوسط '+R2(avg)+'.')&&o.includes('آخر سعر '+R2(l.p)+' ('+l.d+') '+(l.p<avg?'أقل من':l.p>avg?'أعلى من':'يساوي')+' متوسطك.')&&o.includes(lg.length<3?'قراءات أقل من 3':'هذا سجلك فقط');}
 const f=lg[0],l=lg.at(-1),ch=l.p-f.p;return o.includes('سجل أسعار '+SC+' من إدخالك ('+lg.length+' قراءة).')&&lg.every(v=>o.includes(v.d+': '+v.s+' '+v.p+'.'))&&o.includes(lg.length<2?'قراءة واحدة':'من '+f.d+' إلى '+l.d+': '+(ch>0?'زاد':ch<0?'نقص':'ثابت')+(ch?' '+R2(Math.abs(ch))+' ('+R2(Math.abs(ch)/f.p*100)+'%)':''));
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[105,134,98,89]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4224)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 const state=()=>p.$$eval('[data-row]',els=>els.map(e=>[...e.querySelectorAll('input,select')].map(i=>i.value)));
 const inp=(r,k)=>`[data-row]:nth-child(${r}) > :nth-child(${k})`;
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes} (0 = single audience, default copy)`,themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of (themes.length?themes:['default'])){await go();if(t!=='default')await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');ASOF='';SC=await p.$eval('label.set-field input',e=>e.value);let o=AR(await p.$eval('[data-out]',e=>e.textContent));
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
