// e2e for tools 535, 576, 540, 785: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4373));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
let SC='',SC2='';const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
const DI={748:2,749:2,755:1};const BAD={748:'abc',749:'abc',755:'abc'};const CH={749:2};
const NVM={'ثابت':'مختلط','مختلط':'ثابت'};const NV=(id,c)=>NVM[c];
const sm=a=>a.reduce((s,v)=>s+v,0);
const EXP=(id,rs,o)=>{
 if(id===748){const fixed=+SC,cap=+SC2,q=rs.map(([name,c,p,co])=>({name,u:+c,p:+p,c:+co})),contr=sm(q.map(v=>v.u*(v.p-v.c))),rev=sm(q.map(v=>v.u*v.p));let k=true;
  for(const v of q)k=k&&o.includes(v.name+': هامش مساهمة الوحدة '+MN(v.p-v.c)+'، '+v.u+' وحدات بكل دفعة مزيج.');
  k=k&&o.includes('دفعة المزيج: إيراد '+MN(rev)+'، هامش مساهمة '+MN(contr)+' قبل الثابت.');
  if(contr<=0)return k&&o.includes('لا نقطة تعادل إنتاج موجبة بهذا المزيج');
  const b=Math.ceil(Math.max(0,fixed/contr-1e-10));k=k&&o.includes('التعادل يحتاج '+b+' دفعات مزيج كاملة: '+q.map(v=>v.name+' '+v.u*b+' وحدات').join('؛ ')+'.')&&o.includes('إيراد التعادل بالمزيج '+MN(rev*b)+'، فائض بعد الثابت '+MN(contr*b-fixed)+'.');
  if(cap)k=k&&o.includes(b>cap?'يتجاوز السعة المدخلة '+cap+' دفعات بمقدار '+(b-cap)+' دفعات، التعادل غير قابل للتنفيذ ضمنها.':'ضمن السعة المدخلة '+cap+' دفعات.');return k;}
 if(id===755){const need=+SC,storage=+SC2,cents=v=>Math.round(+v*100);let k=true;const offers=[];
  for(const [ref,pack,price,minimum,delivery] of rs){const size=+pack,min=+minimum,unit=cents(price),ship=cents(delivery),count=Math.max(min,Math.ceil(need/size)),qty=count*size,total=count*unit+ship,extra=qty-need,feas=qty<=storage;offers.push({ref,total,feas});
   k=k&&o.includes(ref+': عبوات '+count+' × '+size+' = '+qty+' وحدة؛ استهلاك '+need+'؛ فائض '+extra+' قبل نهاية الصلاحية.')&&o.includes('دفع كلي '+MN(total/100)+'؛ تكلفة كل وحدة مشتراة '+MN(total/100/qty)+'؛ تكلفة لكل وحدة متوقعة الاستخدام '+MN(total/100/need)+' إذا لم ينتفع بالفائض.')
    &&o.includes(ref+': '+(feas?'داخل سعة التخزين المدخلة':'يتجاوز سعة التخزين بمقدار '+(qty-storage)+' وحدة، مستبعد من الأقل دفعًا'));}
  const valid=offers.filter(v=>v.feas),least=valid.length?Math.min(...valid.map(v=>v.total)):null;
  return k&&o.includes(least===null?'لا عرض يفي بالاستهلاك داخل سعة التخزين المدخلة.':'الأقل دفعًا حسابيًا داخل السعة فقط: '+valid.filter(v=>v.total===least).map(v=>v.ref).join('، ')+'؛ '+MN(least/100)+'.');}
 const base=+SC,target=+SC2,cents=v=>Math.round(+v*100);let fixed=0,variable=0,uF=0,uV=0,unk=0,k=true;
 for(const [ref,type,a,b] of rs){const f=cents(a),v=cents(b);if(type==='لم يصنف'){unk++;uF+=f;uV+=v;k=k&&o.includes(ref+': لم يصنف؛ قيم مدخلة غير معتمدة '+MN(f/100)+' ثابت و'+MN(v/100)+' لكل وحدة، خارج الإجمالي المصنف.');continue;}
  fixed+=f;variable+=v;k=k&&o.includes(ref+': '+type+'؛ عند '+base+' وحدة '+MN((f+v*base)/100)+'، وعند '+target+' وحدة '+MN((f+v*target)/100)+'.');}
 k=k&&o.includes('مصنف: ثابت للفترة '+MN(fixed/100)+'؛ متغير لكل وحدة '+MN(variable/100)+'.');
 for(const [label,qty] of [['مرجع',base],['بديل',target]]){const total=fixed+variable*qty;k=k&&o.includes(label+' '+qty+' وحدة: إجمالي مصنف '+MN(total/100)+'؛ '+(qty?'متوسط لكل وحدة '+MN(total/100/qty):'لا متوسط للوحدة عند إنتاج صفر')+'؛ الزيادة الحسابية لوحدة واحدة '+MN(variable/100)+' ضمن النموذج الخطي فقط.');}
 return k&&o.includes('تغير إجمالي مصنف من المرجع إلى البديل '+MN(variable*(target-base)/100)+'، والثابت لا يتغير هنا.')&&o.includes('بنود لم تصنف '+unk+'؛ قيمها الحسابية خارج المصنف عند المرجع '+MN((uF+uV*base)/100)+' وعند البديل '+MN((uF+uV*target)/100)+'.');
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[748,749,755]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4373)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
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
