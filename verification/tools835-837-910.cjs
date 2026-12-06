// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4355));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={};const BAD={};const CH={835:3,910:4};
const NVM={'نعم':'لا','لا':'نعم','تم':'جار','جار':'لم يبدأ','لم يبدأ':'تم'};const NV=(id,c)=>NVM[c];
const sm=a=>a.reduce((s,v)=>s+v,0);
const EXP=(id,rs,o)=>{
 if(id===835){const skill=SC,hours=+SC2,sites=rs.map(([n,step,tried,note])=>({n,step,tried,note})),tried=sites.filter(s=>s.tried==='نعم'),todo=sites.filter(s=>s.tried!=='نعم');
  let ok=o.includes('بحثك عن شغل من البيت في «'+skill+'»: جمعتِ '+sites.length+' منصات، جربتِ '+tried.length+' ('+Math.round(tried.length/sites.length*100)+'٪)، ووقتك المتاح '+hours+' ساعة يوميًا.');
  for(const s of sites)ok=ok&&o.includes(s.n+': أول خطوة عندك «'+s.step+'» — '+(s.tried==='نعم'?'جربتِها':'لسه')+(s.note&&s.note!=='-'?'؛ ملاحظتك: '+s.note:'')+'.');
  return ok&&o.includes(todo.length?'خطوتك الجاية واحدة بس: '+todo[0].n+' — '+todo[0].step+'.':'جربتِ كل اللي جمعتِه؛ ركزي على بناء ملف أعمال');}
 if(id===837){const chore=SC,mins=+SC2,pods=rs.map(([n,topic,ep,hd])=>({n,topic,e:+ep,hd:+hd}));let tot=0;
  let ok=o.includes('خطة سماع أثناء «'+chore+'» ('+mins+' دقيقة يوميًا) من قايمتك أنتِ');
  for(let d=0;d<7;d++){const pp=pods[d%pods.length];if(pp.e<=mins){const f=Math.floor(mins/pp.e);tot+=f;ok=ok&&o.includes('اليوم '+(d+1)+': '+pp.n+' ('+pp.topic+') — '+f+' '+(f===1?'حلقة كاملة':'حلقات كاملة')+' ('+f*pp.e+'د) ويتبقى '+(mins-f*pp.e)+'د من الشغلانة.');}
   else ok=ok&&o.includes('اليوم '+(d+1)+': '+pp.n+' ('+pp.topic+') — الحلقة '+pp.e+'د أطول من الجلسة، كمليها على '+Math.ceil(pp.e/mins)+' جلسات.');}
  return ok&&o.includes('إجمالي الحلقات الكاملة المتوقعة أسبوعيًا بهذا الإيقاع: '+tot+'. وسمعتِ من قايمتك حتى الآن '+sm(pods.map(v=>v.hd))+' حلقة');}
 const pr=SC,it=rs.map(([n,b,dc,s,d])=>({n,b,dc,s,d}));
 let ok=o.includes('ملف تأمينات ومعاشات '+pr+': إجراءات وأوراق');
 for(const s of ['جار','لم يبدأ','تم'])for(const v of it.filter(v=>v.s===s))ok=ok&&o.includes(v.n+' — '+v.b+' ['+v.s+']'+(v.dc&&v.dc!=='-'?'، ورقة: '+v.dc:'')+(v.d&&v.d!=='-'?'، موعد '+v.d:'')+'.');
 const c=s=>it.filter(v=>v.s===s).length,nx=it.find(v=>v.s==='جار')||it.find(v=>v.s==='لم يبدأ');
 ok=ok&&o.includes('تم '+c('تم')+'، جار '+c('جار')+'، لم يبدأ '+c('لم يبدأ')+' من '+it.length+'.');
 if(nx)ok=ok&&o.includes('الإجراء الجاي: '+nx.n+' عند '+nx.b+'.');return ok;
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[835,837,910]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4355)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
