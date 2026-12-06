// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4369));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={179:0};const BAD={179:'abc'};const CH={303:3};
const NVM={'نعم':'لا','لا':'نعم'};const NV=(id,c)=>NVM[c];
const AL=(a,b)=>a.localeCompare(b,'ar');
const EXP=(id,rs,o)=>{
 if(id===179){const r=rs.map(([t,b,h])=>({t,b,h}));const tally=k=>{const m=new Map();for(const v of r)m.set(v[k],(m.get(v[k])||0)+1);return [...m].sort((p,q)=>q[1]-p[1]||AL(p[0],q[0]));};
  const ts=r.map(v=>v.t).sort();return o.includes('قبل البكاء: '+tally('b').map(([k,n])=>k+' '+n).join('، ')+'.')&&o.includes('ما هدّأ: '+tally('h').map(([k,n])=>k+' '+n).join('، ')+'.')&&o.includes(r.length+' تسجيلة، أولها '+ts[0]+' وآخرها '+ts[ts.length-1]+'.');}
 if(id===303){const have=new Set(SC.split(/[،,]/).map(v=>v.trim()).filter(Boolean));let ready=0,k=o.includes('تجارب مطبخك بمكوناتك؛ الجاهزة هنا بلا نار فقط');
  for(const [n,ing,heat,idea] of rs){const ig=ing.split(/[،,]/).map(v=>v.trim()).filter(Boolean),miss=ig.filter(v=>!have.has(v));
   if(heat==='نعم')k=k&&o.includes(n+': تحتاج نارًا أو فرنًا — للكبار فقط وليست لعب أطفال.');else if(miss.length)k=k&&o.includes(n+': ينقصها '+miss.join('، ')+'.');else{ready++;k=k&&o.includes(n+': جاهزة الآن ('+ig.join('، ')+'). الفكرة ببساطة: '+idea+'.');}}
  return k&&o.includes(ready+' من '+rs.length+' تجارب جاهزة بمكوناتك وبلا نار.');}
 const head=SC,finding=SC2,rows=rs.map(([el,val])=>({el,val})),filled=rows.filter(r=>r.val&&r.val!=='-'),missing=rows.filter(r=>!r.val||r.val==='-');
 let k=o.includes('«الدراسة بتقول إيه فعلًا؟» — ورقة فحصك أنتِ لخبر: «'+head+'».')&&o.includes('عناصر جمعتِها: '+filled.length+' من '+rows.length+'.');
 for(const r of rows)k=k&&o.includes((r.val&&r.val!=='-'?'✓':'…')+' '+r.el+': '+(r.val&&r.val!=='-'?r.val:'لسه ما عرفتيهاش من المصدر')+'.');
 k=k&&o.includes('النتيجة الفعلية كما قرأتِها: '+(finding&&finding!=='-'?finding:'لم تسجليها')); 
 return k&&o.includes(missing.length?'لسه ناقصك: '+missing.map(r=>r.el).join('، ')+' — كل ما زادت':'عناصر فحصك مكتملة بحسب قايمتك');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[179,303,879]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4369)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 const state=()=>p.$$eval('[data-row]',els=>els.map(e=>[...e.querySelectorAll('input,select')].map(i=>i.value)));
 const inp=(r,k)=>`[data-row]:nth-child(${r}) > :nth-child(${k})`;
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes}`,themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of (themes.length?themes:['default'])){await go();if(t!=='default')await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');const sf=await p.$('label.set-field input');SC=sf?await sf.evaluate(e=>e.value):'';{const all=await p.$$('label.set-field input');SC2=all.length>1?await all[1].evaluate(e=>e.value):'';}let o=AR(await p.$eval('[data-out]',e=>e.textContent));
  let rs=await state();
  ck(T+' every example row appears with its own details in engine output',EXP(id,rs,o));
  if(CH[id]){const col=CH[id];const cur=(await state())[0][col-1];const nv=NV(id,cur);
   await p.selectOption(inp(1,col),nv);const after=await state();const o2=AR(await p.$eval('[data-out]',e=>e.textContent));
   ck(T+' choice change updates engine output',EXP(id,after,o2)&&after[0][col-1]===nv);await p.selectOption(inp(1,col),cur);}
  if(id in DI){const di=DI[id]+1;await p.fill(inp(1,di),BAD[id]);ck(T+' bad input rejected',!!(await p.$('[data-err]')));
  await p.fill(inp(1,di),rs[0][DI[id]]);ck(T+' fixed input clears error',!(await p.$('[data-err]')));}
  const n=rs.length;await p.click('[data-add]');ck(T+' blank row: no error',!(await p.$('[data-err]'))&&(await state()).length===n+1);
  await p.click(`[data-row]:nth-child(${n+1}) [data-del]`);ck(T+' delete row',(await state()).length===n);
  await p.click('[data-row]:nth-child(1) [data-del]');ck(T+' delete first row keeps output for the rest',(await state()).length===n-1&&!!(await p.$('[data-out]')));
  ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
 ck(`${id} ${tag} per-audience heads`,heads.size===Math.max(1,themes.length));ck(`${id} ${tag} no js errors`,errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
