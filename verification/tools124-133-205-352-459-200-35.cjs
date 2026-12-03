// e2e for tools 124, 133, 205, 352, 459, 200, 35: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4224));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const nextOcc=(orig,asof)=>{const [y0,m,d]=orig.split('-').map(Number);let y=Number(asof.slice(0,4));let c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(c<asof){y++;c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}return [c,y-y0]};
let ASOF='';const DI={124:2,133:3,205:1,352:3,459:3,200:2,35:3};const BAD={124:'99',133:'9999',205:'2026-13-45',352:'13',459:'1000',200:'0',35:'99'};const CH={133:2,459:2,35:2};const NVM={'نعم':'لا','لا':'نعم','لي':'علي','علي':'لي','إسعافات جروح':'عناية جلد','عناية جلد':'إسعافات جروح'};const NV=(id,c)=>NVM[c];
const val=(o,p)=>{const i=o.indexOf(p);if(i<0)return NaN;const m=o.slice(i+p.length).match(/^-?\d+(\.\d+)?/);return m?Number(m[0]):NaN};
const near=(a,b,t=0.011)=>Math.abs(a-b)<=t;
const D=s=>Date.parse(s+'T00:00:00Z');const DD=(x,a)=>Math.round((D(x)-D(a))/864e5);const F=ms=>new Date(ms).toISOString().slice(0,10);
const EXP=(id,rs,o)=>{
 const N=Number;const sm=a=>a.reduce((x,y)=>x+y,0);const a=ASOF;
 const at=(n,p)=>{const i=o.indexOf(n);return i<0?NaN:val(o.slice(i),p)};
 if(id===124){const r2=rs.map(r=>({n:r[0],left:N(r[1])-N(r[2]),pay:N(r[3]),due:r[4]}));const ok=r2.every(v=>{const dd=DD(v.due,a);return v.left===0?o.includes(v.n+': مكتمل.'):(near(val(o,v.n+': باقي '+v.left+' قسط بقيمة '),v.pay*v.left)&&o.includes('التالي '+v.due+(dd<0?'، موعد مضى ولم يسجل سداده':dd===0?'، مستحق في تاريخ المراجعة':'')))});return ok&&near(val(o,'إجمالي الأقساط الباقية '),sm(r2.map(v=>v.pay*v.left)))&&near(val(o,'مجموع قسط واحد لكل التزام نشط '),sm(r2.filter(v=>v.left>0).map(v=>v.pay)));}
 if(id===133){const r2=rs.map(r=>({n:r[0],d:r[1],left:N(r[2])-N(r[3]),due:r[4]}));const ok=r2.every(v=>{const dd=DD(v.due,a);const i=o.indexOf(v.n+': '+v.d+' ');if(i<0||!near(val(o,v.n+': '+v.d+' '),v.left))return false;const seg=o.slice(i,i+120);return v.left===0?seg.includes('مسدد بالكامل.'):seg.includes('الموعد '+v.due+(dd<0?'، مضى بحسب تاريخ المراجعة':dd===0?'، في تاريخ المراجعة':'')+'.')});const m=o.match(/لي (\d+(\.\d+)?)\. علي (\d+(\.\d+)?)\./);return ok&&!!m&&near(N(m[1]),sm(r2.filter(v=>v.d==='لي').map(v=>v.left)))&&near(N(m[3]),sm(r2.filter(v=>v.d==='علي').map(v=>v.left)));}
 if(id===205){return rs.every(r=>{const rem=DD(r[1],a),un=r[2].split(/[،,]/).map(v=>v.trim());if(rem<0)return o.includes(r[0]+': الامتحان '+r[1]+' مضى قبل تاريخ البدء');if(rem===0)return o.includes(r[0]+': الامتحان اليوم '+r[1]);if(!o.includes(r[0]+': '+rem+' أيام متاحة من تاريخ البدء حتى اليوم السابق للامتحان '+r[1]+'.'))return false;const days=Math.min(rem,un.length);for(let i=0;i<days;i++){const x=Math.floor(i*un.length/days),y=Math.floor((i+1)*un.length/days);if(!o.includes(F(D(a)+i*864e5)+'، '+r[0]+': '+un.slice(x,y).join('، ')+'.'))return false}return true});}
 if(id===352)return rs.every(r=>{const iv=N(r[1]),l=D(r[2]),mo=r[3].split('-').map(Number),due=l+iv*864e5,asof=D(a);let t=Math.max(due,asof),k=0;while(!mo.includes(new Date(t).getUTCMonth()+1)&&k<400){t+=864e5;k++}const base=Math.max(due,asof);return o.includes(r[0]+': المستحق '+F(due)+(due<asof?' (متأخر '+(asof-due)/864e5+'يومًا)':'')+'، الموعد المقترح '+F(t)+'، بعد '+(t-asof)/864e5+'يومًا'+(t>base?'، تأجل '+(t-base)/864e5+'يومًا لشهر مناسب':'')+'.')});
 if(id===459){const cats=['إسعافات جروح','حرارة وألم','هضم','حساسية','أدوات قياس','عناية جلد'];const r2=rs.map(r=>({n:r[0],c:r[1],days:DD(r[2],a)}));return o.includes(rs.length+' بند، وتواريخ')&&r2.filter(v=>v.days<0).every(v=>o.includes(v.n+' ('+v.c+'): منتهي الصلاحية من '+(-v.days)+' يوم'))&&r2.filter(v=>v.days>=0&&v.days<=60).every(v=>o.includes(v.n+' ('+v.c+'): ينتهي بعد '+v.days+' يوم'))&&o.includes('بنود سليمة التاريخ لأكثر من 60 يومًا: '+r2.filter(v=>v.days>60).length+'.')&&cats.every(c=>{const n=r2.filter(v=>v.c===c).length;return n?o.includes(c+': '+n+' بند.'):o.includes(c+': لا بند عندك')});}
 if(id===200)return rs.every(r=>{const days=Math.floor(N(r[1])/N(r[2])),e=F(D(a)+days*864e5);return o.includes(r[0]+': يكفي '+days+' يومًا، حتى '+e+(days<=N(r[3])?'، حان وقت الشراء (تنبيهك '+N(r[3])+' أيام)':'')+'.')});
 if(id===35){const add=(ms,k)=>{const d=new Date(ms),y=d.getUTCFullYear(),mo=d.getUTCMonth()+k,l=new Date(Date.UTC(y,mo+1,0)).getUTCDate();return Date.UTC(y,mo,Math.min(d.getUTCDate(),l))};let ex=0,so=0,ok=0;const g=rs.every(r=>{if(r[1]==='لا')return o.includes(r[0]+': لا تتجمد بحسب إدخالك.');if(r[1]==='مجهول')return o.includes(r[0]+': لا نعرف إن كانت تتجمد');if(r[2]==='-')return o.includes(r[0]+': تتجمد ولم تجمد بعد.');const m=N(r[3]),end=add(D(r[2]),m),left=(end-D(a))/864e5;if(left<0){ex++;return o.includes(r[0]+': تجاوزت مدتك المحددة '+m+' أشهر في '+F(end)+'، منذ '+(-left)+'يومًا.')}if(left<=30){so++;return o.includes(r[0]+': تنتهي مدتك في '+F(end)+'، بعد '+left+'يومًا؛ استخدميها قريبًا.')}ok++;return o.includes(r[0]+': ضمن مدتك حتى '+F(end)+'، بعد '+left+'يومًا.')});return g&&o.includes('تجاوزت '+ex+'، قريبة '+so+'، ضمن المدة '+ok+'.');}
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[124,133,205,352,459,200,35]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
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
