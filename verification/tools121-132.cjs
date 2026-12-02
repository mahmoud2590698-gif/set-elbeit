// e2e for tools 121 and 132 (EnvelopeBoard): three themes each, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(4198);
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
for(const id of [121,132])for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:4198/#/tool/'+id);await p.waitForSelector('.seb-env');
 const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));ck(`${id} ${tag} themes college,bride,housewife`,themes.join()==='college,bride,housewife');
 const heads=new Set(),chips=new Set();
 for(const t of themes){await p.goto('http://127.0.0.1:4198/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));chips.add(await p.$eval('[data-chip]',e=>e.textContent));
  const T=`${id} ${tag} ${t}`;
  await p.fill('.seb-env input[inputmode=decimal]','10000');
  ck(T+' no rows no error',!(await p.$('[data-err]')));
  await p.click('[data-chip]');ck(T+' chip adds a row',(await p.$$('[data-row]')).length===1);
  ck(T+' blank amount row no error',!(await p.$('[data-err]')));
  await p.fill('[data-row]:nth-child(1) input[aria-label=المبلغ]','3000');
  await p.click('[data-add]');await p.fill('[data-row]:nth-child(2) input[aria-label="اسم البند"]','فواتير');await p.fill('[data-row]:nth-child(2) input[aria-label=المبلغ]','1200');
  const txt=AR(await p.$eval('[data-out]',e=>e.textContent));
  if(id===121){ck(T+' total 4200',/إجمالي المخصص: 4200\.00/.test(txt));ck(T+' undistributed 5800',/غير موزع: 5800\.00/.test(txt));}
  else{ck(T+' spent 4200',/إجمالي المصروف: 4200\.00/.test(txt));ck(T+' left 5800 + no transfer note',/المتبقي: 5800\.00/.test(txt)&&/لم يتم تحويل/.test(txt));}
  ck(T+' bar 42%',(await p.$eval('.seb-env-bar',e=>e.getAttribute('aria-label'))).startsWith('42'));
  await p.fill('[data-row]:nth-child(2) input[aria-label=المبلغ]','٩٠٠٠');
  const t2=AR(await p.$eval('[data-out]',e=>e.textContent));
  ck(T+' deficit shown (arabic digits)',/عجز/.test(t2));ck(T+' bar over class',!!(await p.$('.seb-env-bar.over')));
  await p.fill('[data-row]:nth-child(2) input[aria-label=المبلغ]','abc');ck(T+' bad amount error',!!(await p.$('[data-err]')));
  await p.click('[data-row]:nth-child(2) [data-del]');ck(T+' delete row',(await p.$$('[data-row]')).length===1&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');ck(T+' example fills',(await p.$$('[data-row]')).length>=2&&!!(await p.$('[data-out]')));
  await p.fill('.seb-env input[inputmode=decimal]','');ck(T+' empty income error',!!(await p.$('[data-err]')));
  ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
 ck(`${id} ${tag} per-audience heads+chips`,heads.size===3&&chips.size===3);ck(`${id} ${tag} no js errors`,errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
