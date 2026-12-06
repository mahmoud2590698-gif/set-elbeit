// e2e for tool 697 (three tables: participants, costs, receipts), desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4391));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
const MN=n=>AR(new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
const EXP=(rev,pr,cr,rr,o)=>{
 const cents=v=>Math.round((+v)*100),revenue=cents(rev),people=new Map();let totalUnits=0;
 for(const [ref,units,percent] of pr){people.set(ref,{units:+units,percent:+percent,cost:0,received:0,share:0});totalUnits+=+units;}
 let totalCost=0,received=0,poolCost=0,poolReceived=0;
 for(const [rows,type] of [[cr,'cost'],[rr,'received']])for(const [cid,who,value] of rows){const amount=cents(value);
  if(type==='cost'){totalCost+=amount;if(who==='صندوق')poolCost+=amount;else people.get(who).cost+=amount;}
  else{received+=amount;if(who==='صندوق')poolReceived+=amount;else people.get(who).received+=amount;}}
 const surplus=revenue-totalCost;
 const shares=[...people].map(([ref,p],index)=>({ref,p,index,remainder:surplus*p.percent%100}));let allocated=0;
 for(const r of shares){r.p.share=Math.floor(surplus*r.p.percent/100);allocated+=r.p.share;}
 let remaining=surplus-allocated;
 for(const r of [...shares].sort((a,b2)=>b2.remainder-a.remainder||a.index-b2.index)){if(!remaining)break;r.p.share++;remaining--;}
 let k=o.includes('ورقة تسوية داخلية لطلبية مشتركة: استرداد تكاليف مدفوعة ثم توزيع فائض بنسب تدخلينها.');
 for(const [ref,p] of people){const target=p.cost+p.share,delta=target-p.received;
  k=k&&o.includes(`${ref}: إنتاج مكتمل ${p.units}؛ تكلفة دفعتها ${MN(p.cost/100)}؛ فائض بنسبة ${p.percent}% = ${MN(p.share/100)}؛ مجموع نصيب تسوية ${MN(target/100)}؛ قبض لديها ${MN(p.received/100)}؛ ${delta>=0?'تستقبل حسابيًا '+MN(delta/100):'ترد للصندوق حسابيًا '+MN(-delta/100)}.`);}
 const pool=poolReceived-poolCost;
 return k&&o.includes(`إيراد ${MN(revenue/100)}؛ تكلفة مشتركة ${MN(totalCost/100)}؛ فائض موزع ${MN(surplus/100)}؛ إنتاج إجمالي ${totalUnits}.`)
  &&o.includes(`نقد صندوق بعد تكاليفه ${MN(pool/100)}`);
};
for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4391)+'/#/tool/697');await p.reload();await p.waitForSelector('.seb-env');};
 const st=sel=>p.$$eval(sel,els=>els.map(e=>[...e.querySelectorAll('input,select')].map(i=>i.value)));
 const T=`697 ${tag}`;
 await go();
 ck(T+' housewife-only: no theme buttons',(await p.$$('[data-theme-btn]')).length===0);
 ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
 await p.click('[data-ex]');let o=AR(await p.$eval('[data-out]',e=>e.textContent));
 const rev=await p.$eval('label.set-field input',e=>e.value);
 let pr=await st('[data-row]'),cr=await st('[data-row2]'),rr=await st('[data-row3]');
 ck(T+' engine output matches all three tables',EXP(rev,pr,cr,rr,o));
 await p.fill('[data-row2]:nth-child(1) > :nth-child(3)','abc');ck(T+' bad cost amount rejected',!!(await p.$('[data-err]')));
 await p.fill('[data-row2]:nth-child(1) > :nth-child(3)',cr[0][2]);ck(T+' fixed input clears error',!(await p.$('[data-err]')));
 const n2=cr.length;await p.click('[data-add2]');ck(T+' blank cost row: no error',!(await p.$('[data-err]'))&&(await st('[data-row2]')).length===n2+1);
 await p.click(`[data-row2]:nth-child(${n2+1}) [data-del]`);ck(T+' delete added cost row',(await st('[data-row2]')).length===n2);
 await p.click('[data-row2]:nth-child(1) [data-del]');ck(T+' delete first cost row keeps output',(await st('[data-row2]')).length===n2-1&&!!(await p.$('[data-out]')));
 o=AR(await p.$eval('[data-out]',e=>e.textContent));ck(T+' output still exact after cost delete',EXP(rev,await st('[data-row]'),await st('[data-row2]'),await st('[data-row3]'),o));
 await p.click('[data-row]:nth-child(1) [data-del]');ck(T+' deleting a participant surfaces the percent-sum error',!!(await p.$('[data-err]')));
 await p.click('[data-row3]:nth-child(1) [data-del]');ck(T+' receipts no longer match revenue: engine error',!!(await p.$('[data-err]')));
 ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
 await p.screenshot({path:`/tmp/t697-${tag}.png`});
 ck(T+' no js errors',errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
