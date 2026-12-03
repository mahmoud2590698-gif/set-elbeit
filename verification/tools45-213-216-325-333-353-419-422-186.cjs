// e2e for tools 45, 213, 216, 325, 333, 353, 419, 422, 186: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4224));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const nextOcc=(orig,asof)=>{const [y0,m,d]=orig.split('-').map(Number);let y=Number(asof.slice(0,4));let c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(c<asof){y++;c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}return [c,y-y0]};
let ASOF='';const DI={45:1,213:1,216:1,325:2,333:1,353:1,419:3,422:2,186:1};const BAD={45:'abc',213:'2026-13-45',216:'2026-13-45',325:'2026-13-45',333:'13',353:'999',419:'http://x',422:'-5',186:'2027-01-01'};const CH={216:3,325:4,422:4};const NVM={'نعم':'لا','لا':'نعم'};const NV=(id,c)=>NVM[c];
const val=(o,p)=>{const i=o.indexOf(p);if(i<0)return NaN;const m=o.slice(i+p.length).match(/^-?\d+(\.\d+)?/);return m?Number(m[0]):NaN};
const D=s=>Date.parse(s+'T00:00:00Z');const DD=(x,a)=>Math.round((D(x)-D(a))/864e5);
const EXP=(id,rs,o)=>{
 const N=Number;const sm=a=>a.reduce((x,y)=>x+y,0);const a=ASOF;
 if(id===45){const by=new Map(),low=[],exp=[];rs.forEach(r=>{(by.get(r[2])||by.set(r[2],[]).get(r[2])).push(r[0]+' '+N(r[1]));if(N(r[1])<N(r[3]))low.push(r[0]+' ('+N(r[1])+' من '+N(r[3])+')');if(r[4]!=='-'){const dd=DD(r[4],a);if(dd<=30)exp.push(r[0]+': '+(dd<0?'انتهى منذ '+(-dd)+' يومًا':'بعد '+dd+' يومًا'))}});return [...by].every(([k,v])=>o.includes(k+': '+v.join('، ')+'.'))&&(low.length?o.includes('تحت الحد: '+low.join('، ')+'.'):o.includes('لا شيء تحت الحد.'))&&(exp.length?o.includes('صلاحية خلال 30 يومًا أو منتهية: '+exp.join('، ')+'.'):o.includes('لا صلاحية قريبة مسجلة.'))&&o.includes(rs.length+' صنف في '+by.size+' أماكن.');}
 if(id===213)return rs.every(r=>{const dd=DD(r[1],a);return o.includes(r[0]+': '+(dd<0?'انتهى التقديم منذ '+(-dd)+' يومًا':dd===0?'آخر يوم اليوم':'باقي '+dd+' يومًا ('+r[1]+')')+'. الأوراق: '+r[2]+'.')});
 if(id===216)return rs.every(r=>{const dd=DD(r[1],a),rd=r[2]==='نعم',sm_=r[3]==='نعم',done=rd&&sm_;return o.includes(r[0]+' (تسليم '+r[1]+'): '+(done?'اكتمل':(rd?'قُرئ':'لم يُقرأ')+'، '+(sm_?'لُخص':'لم يُلخص'))+(!done?(dd<0?'، متأخر '+(-dd)+' يومًا':'، باقي '+dd+' يومًا'):'')+'.')});
 if(id===325){const m=new Map();rs.forEach(r=>{if(r[3]==='نعم')return;const dd=DD(r[2],a);(m.get(r[1])||m.set(r[1],[]).get(r[1])).push({t:r[0],dd,d:r[2]})});let any=false;const ok=[...m].every(([w,l])=>{const od=l.filter(v=>v.dd<0),to=l.filter(v=>v.dd===0),up=l.filter(v=>v.dd>0&&v.dd<=7);if(!od.length&&!to.length&&!up.length)return true;any=true;const pa=[];if(od.length)pa.push(od.map(v=>v.t).join('، ')+' (موعدها فات)');if(to.length)pa.push(to.map(v=>v.t).join('، ')+' (اليوم)');if(up.length)pa.push(up.map(v=>v.t+' ('+v.d+')').join('، ')+' (خلال أسبوع)');return o.includes('لـ'+w+': أهلًا '+w+'، تذكير بسيط بـ'+pa.join('، و')+'. شكرًا.')});return ok&&any;}
 if(id===333){const cm=new Date(D(a)).getUTCMonth()+1;const L=rs.map(r=>({n:r[0],mo:N(r[1]),ld:r[2]==='-'?null:r[2],ah:(N(r[1])-cm+12)%12}));return L.every(v=>o.includes((v.ah===0?'هذا الشهر':'بعد '+v.ah+' شهر')+': '+v.n+' (شهر '+v.mo+')، '+(v.ld===null?'لم تُسجل مرة':'آخر مرة قبل '+Math.round((D(a)-D(v.ld))/864e5)+' يومًا')+'.'))&&o.includes('هذا الشهر: '+L.filter(v=>v.ah===0).length+' مهام.');}
 if(id===353)return rs.every(r=>{const left=N(r[1])-Math.round((D(a)-D(r[2]))/864e5);return o.includes(left<=0?r[0]+': حان الموعد'+(left<0?' (متأخر '+(-left)+' يومًا)':' اليوم')+'.':r[0]+': بعد '+left+' يومًا.')});
 if(id===419)return rs.every(r=>{const left=DD(r[2],a);return o.includes(r[0]+': '+r[1]+' إلى '+r[2]+'؛ '+(D(r[1])>D(a)?'لم يبدأ بعد':left<0?'انتهى منذ '+(-left)+' يومًا':left===0?'تاريخ الانتهاء اليوم':'تاريخ الانتهاء بعد '+left+' يومًا')+'؛ خدمة: '+r[3]+'.')});
 if(id===422){const un=rs.filter(r=>r[3]==='لا');return un.every(r=>{const dd=DD(r[1],a);return o.includes(r[0]+': '+N(r[2])+'، الاستحقاق '+r[1]+'، '+(dd<0?'متأخرة '+(-dd)+' يومًا':dd===0?'اليوم':'بعد '+dd+' يومًا')+'.')})&&o.includes('غير مدفوع '+un.length+' بإجمالي '+Math.round(sm(un.map(r=>N(r[2])))*100)/100+'، ومدفوع '+(rs.length-un.length)+'.');}
 if(id===186)return rs.every(r=>{const e=new Date(D(r[1]));e.setUTCMonth(e.getUTCMonth()+N(r[2]));const es=e.toISOString().slice(0,10),dd=Math.round((e.getTime()-D(a))/864e5);return o.includes(r[0]+': الموعد التالي '+es+'، '+(dd<0?'متأخر '+(-dd)+' يومًا':dd===0?'اليوم':'بعد '+dd+' يومًا')+'.')});
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[45,213,216,325,333,353,419,422,186]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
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
