// e2e for tool 122: every audience theme, desktop and mobile. Run: npm run build && node verification/tool122.cjs (serves dist itself)
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(4199);
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace('٫','.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:4199/#/tool/122');await p.waitForSelector('.seb-allow');
 const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));ck(tag+' themes = college,bride,housewife',themes.join()==='college,bride,housewife');
 const heads=new Set();
 for(const t of themes){await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-allow h2',e=>e.textContent));
  await p.fill('.seb-allow input[aria-label*="المتبقي"]','2100');await p.fill('.seb-allow input[inputmode=numeric]','14');
  const d=AR(await p.$eval('[data-daily]',e=>e.textContent));ck(`${tag} ${t} 2100/14 = 150.00`,d==='150.00');
  ck(`${tag} ${t} 14 day dots`,(await p.$$('.seb-allow-days i')).length===14);
  await p.fill('.seb-allow input[inputmode=numeric]','0');ck(`${tag} ${t} zero days shows error`,!!(await p.$('[data-err]')));
  await p.fill('.seb-allow input[inputmode=numeric]','٣');await p.fill('.seb-allow input[aria-label*="المتبقي"]','١٠٠٫٥');
  ck(`${tag} ${t} arabic digits 100.5/3 = 33.50`,AR(await p.$eval('[data-daily]',e=>e.textContent))==='33.50');
  await p.fill('.seb-allow input[aria-label*="المتبقي"]','abc');ck(`${tag} ${t} bad amount error`,!!(await p.$('[data-err]')));
  await p.click('[data-ex]');ck(`${tag} ${t} example fills`,(await p.$eval('[data-daily]',e=>e.textContent)).length>0);
  ck(`${tag} ${t} no horizontal overflow`,!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t122-${tag}-${t}.png`});}
 ck(tag+' copy differs per audience',heads.size===3);ck(tag+' no js errors',errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
