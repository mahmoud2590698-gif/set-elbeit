// e2e for tools 827, 857: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4224));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const nextOcc=(orig,asof)=>{const [y0,m,d]=orig.split('-').map(Number);let y=Number(asof.slice(0,4));let c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(c<asof){y++;c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}return [c,y-y0]};
let SC='';let ASOF='';const DI={827:2,857:2};const BAD={827:'abc',857:'abc'};const CH={827:2,857:4};const NVM={'حسابات':'كتابة','جدولة':'كتابة','كتابة':'حسابات','قليلة':'كثيرة','متوسطة':'كثيرة','كثيرة':'قليلة'};const NV=(id,c)=>NVM[c];
const D=s=>Date.parse(s+'T00:00:00Z');const DD=(x,a)=>Math.round((D(x)-D(a))/864e5);const F=ms=>new Date(ms).toISOString().slice(0,10);
const M=n=>n.toFixed(2);const FM=n=>String(Math.round((n+Number.EPSILON)*100)/100);
const R2=n=>Math.round(n*100)/100;const MN=n=>new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n);
const AR2=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
const MN2=n=>AR2(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const EXP=(id,rs,o)=>{
 if(id===827){const days=+SC,prog={'حسابات':'إكسل','جدولة':'إكسل','كتابة':'وورد'},names=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];const T=rs.map(r=>({n:r[0],k:r[1],m:+r[2],p:prog[r[1]]})),per=Array.from({length:days},()=>[]);T.forEach((t,i)=>per[i%days].push(t));const sm=l=>l.reduce((x,t)=>x+t.m,0);
  return per.every((l,i)=>o.includes(names[i]+': '+(l.length?l.map(t=>t.n+' ('+t.p+' — '+t.k+'، '+t.m+' دقيقة)').join('، ')+' — مجموع '+sm(l)+' دقيقة':'راحة')+'.'))&&['إكسل','وورد'].every(pr=>{const ts=T.filter(t=>t.p===pr);return !ts.length||o.includes(pr+': '+ts.length+' '+(ts.length===1?'مهمة':'مهام')+' ('+ts.map(t=>t.n).join('، ')+') بمجموع '+sm(ts)+' دقيقة أسبوعيًا.')})&&o.includes('إجمالي التطبيق الأسبوعي: '+sm(T)+' دقيقة.');}
 const mins=+SC,rank={'قليلة':0,'متوسطة':1,'كثيرة':2};const A=rs.map(r=>({n:r[0],mt:r[1],m:+r[2],ms:r[3],pl:r[4]})).sort((a,b)=>rank[a.ms]-rank[b.ms]);let t=0;const used=[],left=[];for(const a of A){if(t+a.m<=mins){t+=a.m;used.push(a);}else left.push(a);}
 return o.includes('جلسة لعب حسي '+mins+' دقيقة')&&(used.length?used.every((a,i)=>o.includes((i+1)+'. '+a.n+' ('+a.mt+'، '+a.pl+'): '+a.m+'د، يصل المجموع '+used.slice(0,i+1).reduce((s,v)=>s+v.m,0)+'د.')):o.includes('لا نشاط يتسع في الجلسة.'))&&o.includes('المنفذ '+t+'د من '+mins+'د.')&&(!left.length||o.includes('لم يتسع ويُرحّل لجلسة أخرى: '+left.map(a=>a.n+' ('+a.m+'د)').join('، ')+'.'))&&(!used.length||o.includes('خامات الجلسة: '+[...new Set(used.map(a=>a.mt))].join('، ')+'.'));
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[827,857]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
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
