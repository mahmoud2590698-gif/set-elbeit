// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4263));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='';const M=JSON.parse(fs.readFileSync(__dirname+'/tools363-368.maps.json','utf8'));const MAP363=eval('('+M.m363+')'),REF=eval('('+M.m368+')');
const DI={};const BAD={};const CH={363:1,368:2};
const NVM={'W30':'W40','نعم':'لا','لا':'نعم'};const NV=(id,c)=>NVM[c];
const EXP=(id,rs,o)=>{
 if(id===363){const codes=rs.map(r=>r[0]),has=f=>codes.some(f),conf=[];
  if(codes.includes('WX')&&has(c=>['W30','W40','W60','W95','WH'].includes(c)))conf.push('تعارض: رمز يمنع الغسيل بالماء مع رمز');
  if(codes.includes('WH')&&has(c=>['W30','W40','W60','W95'].includes(c)))conf.push('تعارض: غسيل يدوي مع غسيل غسالة.');
  if(codes.includes('BX')&&codes.includes('B'))conf.push('تعارض: منع تبييض مع سماح به.');
  if(codes.includes('DX')&&has(c=>['D','DL'].includes(c)))conf.push('تعارض: منع تجفيف آلي مع سماح به.');
  if(codes.includes('IX')&&has(c=>['I110','I150','I200'].includes(c)))conf.push('تعارض: منع كوي مع درجة كوي.');
  if(codes.includes('PX')&&codes.includes('P'))conf.push('تعارض: منع تنظيف جاف مع سماح به.');
  let ok=o.includes('ترجمة رموز كتبتِها من قائمة ثابتة؛ لا قراءة صورة ولا تخمين رمز غير مدرج.')&&o.includes('عند أي تعارض أو رمز غير مفهوم، الأمان في اتباع الليبل الورقي نفسه أو سؤال محل تنظيف. لا حفظ.');
  for(const c of codes)ok=ok&&o.includes(c+' ('+MAP363[c][0]+'): '+MAP363[c][1]);
  for(const c of conf)ok=ok&&o.includes(c);
  if(!conf.length)ok=ok&&!o.includes('تعارض:');
  return ok;}
 let yes=0,ok=o.includes('تشخيص من إجاباتك على قائمة عادات ثابتة؛ لا فحص لقطعة بعينها.')&&o.includes('القائمة ثابتة ومختصرة؛ لا تشخيص كامل ولا بديل عن قراءة ليبل كل قطعة. لا حفظ.');
 for(const [h,a] of rs)if(a==='نعم'){yes++;ok=ok&&o.includes(h+': '+REF[h][0]+' التصحيح: '+REF[h][1]);}
 return ok&&(yes?o.includes('عندك '+yes+' من العادات المؤثرة'):o.includes('لا سبب ظاهر من هذه القائمة'));
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[363,368]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4263)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 const state=()=>p.$$eval('[data-row]',els=>els.map(e=>[...e.querySelectorAll('input,select')].map(i=>i.value)));
 const inp=(r,k)=>`[data-row]:nth-child(${r}) > :nth-child(${k})`;
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes}`,themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of (themes.length?themes:['default'])){await go();if(t!=='default')await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');const sf=await p.$('label.set-field input');SC=sf?await sf.evaluate(e=>e.value):'';let o=AR(await p.$eval('[data-out]',e=>e.textContent));
  let rs=await state();
  ck(T+' every example row appears with its own details in engine output',EXP(id,rs,o));
  if(CH[id]){const col=CH[id];const cur=(await state())[0][col-1];const nv=NV(id,cur);
   await p.selectOption(inp(1,col),nv);const after=await state();const o2=AR(await p.$eval('[data-out]',e=>e.textContent));
   ck(T+' choice change updates engine output',EXP(id,after,o2)&&after[0][col-1]===nv);await p.selectOption(inp(1,col),cur);}
  if(id in DI){const di=DI[id]+1;await p.fill(inp(1,di),BAD[id]);ck(T+' bad input rejected',!!(await p.$('[data-err]')));
  await p.fill(inp(1,di),rs[0][DI[id]]);ck(T+' fixed input clears error',!(await p.$('[data-err]')));}
  const n=rs.length;await p.click('[data-add]');if(id===368)ck(T+' duplicate habit row rejected',!!(await p.$('[data-err]'))&&(await state()).length===n+1);else ck(T+' blank row: no error',!(await p.$('[data-err]'))&&(await state()).length===n+1);
  await p.click(`[data-row]:nth-child(${n+1}) [data-del]`);ck(T+' delete row',(await state()).length===n&&!(await p.$('[data-err]')));
  await p.click('[data-row]:nth-child(1) [data-del]');ck(T+' delete first row keeps output for the rest',(await state()).length===n-1&&!!(await p.$('[data-out]')));
  ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
 ck(`${id} ${tag} per-audience heads`,heads.size===Math.max(1,themes.length));ck(`${id} ${tag} no js errors`,errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
