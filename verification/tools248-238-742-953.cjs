// e2e for scalar tools 248, 238, 742, 953: every audience theme the tool serves, desktop and mobile.
// Output lines must equal the engine's own lines for the entered values (exact comparison).
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4399));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{
 const {run}=await import('../src/tool-engine.mjs');
 const KEYS={248:['teacher','price','sessions','start','pay','cancel'],238:['start','college','years','annual','inflation','opening','monthly'],742:['target','buffer','days','daily','admin','other','minutes'],953:['base','scheme','lightness','saturation']};
 const DI={248:1,238:0,742:0,953:0};const BAD={248:'abc',238:'xx',742:'abc',953:'zzz'};
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
 for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[248,238,742,953]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
  const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4399)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
  const vals=()=>p.$$eval('label.set-field input',els=>els.map(e=>e.value));
  const inp=k=>`label.set-field:nth-of-type(${k+1}) input`;
  await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
  ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes}`,themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
  const heads=new Set();
  for(const t of (themes.length?themes:['default'])){await go();if(t!=='default')await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
   ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
   await p.click('[data-ex]');const lines=await p.$$eval('[data-out] p',els=>els.map(e=>e.textContent));const v=await vals();
   const want=run(id,Object.fromEntries(KEYS[id].map((k,i)=>[k,v[i]])));
   ck(T+' output equals engine lines for entered values',JSON.stringify(lines)===JSON.stringify(want));
   ck(T+' limits line on screen',lines.some(l=>l.includes('لا ')||l.includes('ليس')||l.includes('وليس')));
   const di=DI[id];await p.fill(inp(di),BAD[id]);ck(T+' bad input rejected',!!(await p.$('[data-err]')));
   await p.fill(inp(di),v[di]);ck(T+' fixed input clears error',!(await p.$('[data-err]')));
   ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
   await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
  ck(`${id} ${tag} per-audience heads`,heads.size===Math.max(1,themes.length));ck(`${id} ${tag} no js errors`,errs.length===0);
  await p.close();}
 await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
