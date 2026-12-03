// e2e for tools 4, 26, 243, 252, 255, 330, 337, 15, 744: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4224));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const nextOcc=(orig,asof)=>{const [y0,m,d]=orig.split('-').map(Number);let y=Number(asof.slice(0,4));let c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(c<asof){y++;c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}return [c,y-y0]};
const DI={4:1,243:4,252:2,255:0,330:1,337:2,15:1,744:1};const BAD={4:'40',243:'-1',252:'500',255:'2026-13-45',330:'ab',337:'2000',15:'سليم',744:'2000000'};const CH={26:3,243:3,255:3,330:4,337:4,15:3};const NVM={'نعم':'لا','لا':'نعم','5':'1','4':'1','3':'1','2':'1','1':'5','0':'5','تمت':'لم تتم','جزئي':'تمت','لم تتم':'تمت','مدرسة':'مدرس','مدرس':'مدرسة'};const NV=(id,c)=>NVM[c];
const val=(o,p)=>{const i=o.indexOf(p);if(i<0)return NaN;const m=o.slice(i+p.length).match(/^-?\d+(\.\d+)?/);return m?Number(m[0]):NaN};
const near=(a,b,t=0.011)=>Math.abs(a-b)<=t;
const EXP=(id,rs,o)=>{
 const N=Number;const sm=a=>a.reduce((x,y)=>x+y,0);const R1=n=>Math.round(n*10)/10;
 const at=(n,p)=>{const i=o.indexOf(n);return i<0?NaN:val(o.slice(i),p)};
 if(id===4){const ls=[...o.matchAll(/اليوم (\d+): ([^.]+)\./g)].map(m=>m[2]);const c={};ls.forEach(v=>c[v]=(c[v]||0)+1);return ls.length===sm(rs.map(r=>N(r[1])))&&rs.every(r=>c[r[0]]===N(r[1]))&&ls.every((v,i)=>i===0||v!==ls[i-1]);}
 if(id===26){const dn=rs.filter(r=>r[4]==='نعم'),un=rs.filter(r=>r[4]==='لا');return dn.every(r=>o.includes(r[0]+' ('+r[1]+'): '+r[2]+' من 5'+(r[3]&&r[3]!=='-'?'، تعديلك: '+r[3]:'')+'.'))&&(!un.length||o.includes('لم تُجرب: '+un.map(r=>r[0]).join('، ')+'.'))&&(dn.length?o.includes('متوسط تقييماتك للمجرب '+R1(sm(dn.map(r=>N(r[2])))/dn.length)+'.'):o.includes('لا وصفة مجربة بعد.'));}
 if(id===243){const m={};rs.forEach(r=>{const x=m[r[0]]||(m[r[0]]={n:0,a:0,b:0,pr:0,d:''});x.n++;x.a+=N(r[2]);x.b+=N(r[3]);if(r[1]>=x.d){x.d=r[1];x.pr=N(r[4])}});return Object.keys(m).every(t=>{const x=m[t];return o.includes(t+': '+x.n+' ملاحظات، التزام '+R1(x.a/x.n)+'، تقدم '+R1(x.b/x.n)+'، آخر سعر '+x.pr+' ('+x.d+').')});}
 if(id===252)return rs.every(r=>{const cost=(N(r[1])+N(r[3]))*N(r[2]);const k=r[0]+': '+N(r[2])+' حصة؛ التكلفة الشهرية ';return near(val(o,k),cost)&&near(at(r[0]+': ','الانتقال '),N(r[4])*N(r[2])/60)&&near(at(r[0]+': ','وقت الحصص والانتقال '),(N(r[4])+N(r[5]))*N(r[2])/60)});
 if(id===255){const l=rs.map(r=>({d:Date.parse(r[0]+'T00:00:00Z'),ds:r[0],s:r[1],src:r[2],k:r[3]})).sort((a,b)=>a.d-b.d||a.k.localeCompare(b.k,'ar'));let fl=0;[...new Set(l.map(r=>r.k))].forEach(k=>{const q=l.filter(r=>r.k===k);for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++)if(Math.round((q[j].d-q[i].d)/864e5)<=1)fl++});return l.every(r=>o.includes(r.ds+' '+r.k+': '+r.s+' ('+r.src+').'))&&(fl?o.includes('ازدحام: '+fl+' حالات.'):o.includes('لا ازدحام (نفس اليوم أو متتالي).'));}
 if(id===330){const m=new Map();rs.forEach(r=>{const x=m.get(r[2])||{d:0,p:0,n:0,ms:[]};r[3]==='تمت'?x.d++:r[3]==='جزئي'?(x.p++,x.ms.push(r[0]+' (جزئي)')):(x.n++,x.ms.push(r[0]+' (لم تتم)'));m.set(r[2],x)});return [...m].every(([w,x])=>o.includes(w+': تمت '+x.d+'، جزئي '+x.p+'، لم تتم '+x.n+(x.ms.length?'، المتبقي: '+x.ms.join('، '):'')+'.'))&&o.includes('إجمالي '+rs.length+' مهمة.');}
 if(id===337){const m=new Map();rs.forEach(r=>{const x=m.get(r[1])||{un:0,tot:0,t:[]};x.tot+=N(r[2]);if(r[3]==='لا'){x.un+=N(r[2]);x.t.push(r[0])}m.set(r[1],x)});const l=[...m].sort((a,b)=>b[1].un-a[1].un||a[0].localeCompare(b[0],'ar'));const top=l.find(([,x])=>x.un>0);return l.every(([w,x])=>x.un?o.includes(w+': '+x.un+'د من '+x.tot+'د بدون شكر ('+x.t.join('، ')+').'):o.includes(w+': كل مهامه اتشكرت.'))&&(top?o.includes('الأولى بالشكر هذا الأسبوع: '+top[0]+'.'):o.includes('كل المهام اتشكرت هذا الأسبوع.'));}
 if(id===15){const m=new Map();rs.forEach(r=>{const x=m.get(r[0])||{s:0,n:0,low:[]};x.s+=N(r[2]);x.n++;if(N(r[2])<=2)x.low.push(r[1]);m.set(r[0],x)});const ok=[...m].every(([d,x])=>o.includes(d+': '+R1(x.s/x.n)+' من 5 ('+x.n+' تقييمات)'+(x.low.length?'، لم يحبها: '+x.low.join('، '):'')+'.'));const all=[...m].filter(([,x])=>!x.low.length);return ok&&(all.length?o.includes('أكلات لم يرفضها أحد: '+all.map(([d])=>d).join('، ')+'.'):true);}
 if(id===744)return rs.every(r=>{const u=N(r[1]),p=N(r[2]),c=N(r[3]),f=N(r[4]);const k=r[0]+': مبيعات ';return near(val(o,k),u*p)&&near(at(r[0]+': ','مساهمة قبل الثابت '),u*(p-c))&&near(at(r[0]+': ','ثابت منسوب '),f)&&near(at(r[0]+': ','فائض '),u*(p-c)-f)});
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[4,26,243,252,255,330,337,15,744]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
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
