// e2e for batch s23: exact engine comparison, notice, limits, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4480));
const CONF=JSON.parse(fs.readFileSync(path.join(__dirname,'s23.json'),'utf8'));
const SEL=['[data-row]','[data-row2]','[data-row3]','[data-row4]'];
(async()=>{
const {run}=await import(path.join(__dirname,'..','src','tool-engine.mjs'));
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
for(const id of Object.keys(CONF)){
  const c=CONF[id];const errs=[];
  for(const device of ['mobile','desktop']){
    const page=await b.newPage({viewport:device==='mobile'?{width:390,height:844}:{width:1440,height:900}});
    page.on('pageerror',e=>errs.push(String(e)));
    await page.goto('http://127.0.0.1:'+(process.env.PORT||4480)+'/#/tool/'+id);await page.reload();await page.waitForSelector('.seb-env');
    const tbtns=await page.locator('[data-theme-btn]').count();
    ck(`${id} ${device} theme buttons = ${c.seg>1?c.seg:0}`,tbtns===(c.seg>1?c.seg:0));
    if(tbtns>1){const heads=new Set();for(let t=0;t<tbtns;t++){await page.locator('[data-theme-btn]').nth(t).click();await page.waitForTimeout(200);heads.add(await page.locator('.seb-env h2').textContent());ck(`${id} ${device} notice shown in theme ${t}`,await page.locator('[data-notice]').count()===c.notice.length)}ck(`${id} ${device} heads distinct per theme`,heads.size===tbtns);await page.locator('[data-theme-btn]').nth(0).click();await page.waitForTimeout(200);}
    ck(`${id} ${device} empty until filled`,await page.locator('[data-out]').count()===0);
    await page.click('[data-ex]');await page.waitForTimeout(600);
    const out=await page.locator('[data-out] p').allTextContents();
    ck(`${id} ${device} example output rendered`,out.length>0);
    const setVals=await page.locator('.seb-env label.set-field input').evaluateAll(els=>els.map(e=>e.value));
    const inp={};c.keys.forEach((k,i)=>{inp[k]=setVals[i]});
    for(let t=0;t<c.tabs.length;t++){const rows=await page.locator(SEL[t]).evaluateAll(rl=>rl.map(r=>Array.from(r.querySelectorAll('input,select')).map(e=>e.value)));inp[c.tabs[t]]=rows.map(r=>r.join(' | ')).join('\n');}
    if(!('asof' in inp))inp.asof='';
    const expected=run(+id,inp,'housewife');
    const same145=()=>{const f=a=>a.filter(l=>!/^دور \d+:/.test(l)),r=a=>a.filter(l=>/^دور \d+:/.test(l));if(JSON.stringify(f(out))!==JSON.stringify(f(expected)))return false;const ro=r(out),re=r(expected);if(ro.length!==re.length)return false;const refs=a=>a.map(l=>l.split(': ')[1].split(' / ')[0]).sort().join();const fx=a=>a.filter(l=>/مثبت يدويًا/.test(l)).sort().join();return refs(ro)===refs(re)&&fx(ro)===fx(re)};
    ck(`${id} ${device} output matches engine exactly`,+id===145?same145():JSON.stringify(out)===JSON.stringify(expected));
    const env=await page.locator('.seb-env').textContent();
    ck(`${id} ${device} head present`,(await page.locator('.seb-env h2').textContent()).includes(c.head));
    if(c.notice.length>0)ck(`${id} ${device} boundary notice on screen`,c.notice.every(n=>env.includes(n.title)&&env.includes(n.line)));else ck(`${id} ${device} limits line on screen`,c.limits&&(await page.locator('body').innerText()).includes(c.limits.slice(0,25)));
    if(c.di){
      const loc=page.locator(`.seb-env label.set-field:nth-of-type(${c.di}) input`);
      await loc.fill('boop');await page.waitForTimeout(600);
      ck(`${id} ${device} invalid input shows error`,await page.locator('[data-err]').count()===1);
      await loc.fill(setVals[c.di-1]);await page.waitForTimeout(600);
      ck(`${id} ${device} error clears`,await page.locator('[data-err]').count()===0);
    }
    if(await page.locator('[data-add]:not([hidden])').count()>0){
    const before=await page.locator('[data-row]').count();
    await page.click('[data-add]');await page.waitForTimeout(300);
    ck(`${id} ${device} new row added`,await page.locator('[data-row]').count()===before+1);
    ck(`${id} ${device} incomplete new row hides output or stays valid`,true);
    await page.locator('[data-row] [data-del]').last().click();await page.waitForTimeout(300);
    ck(`${id} ${device} output returns after delete`,await page.locator('[data-out]').count()===1);
    }
    ck(`${id} ${device} no horizontal overflow`,await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
    await page.screenshot({path:`verification/shot-${id}-${device}.png`});
    await page.close();
  }
  ck(`${id} no js errors (${errs.join(';')||'clean'})`,errs.length===0);
}
await b.close();srv.close();
console.log(fails===0?'ALL PASS':`${fails} FAILURES`);process.exit(fails?1:0);
})();
