// e2e for tools 715, 634, 309, 701, 327: exact engine comparison, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4419));
const IDS=[715,634,309,701,327];
const KEYS={715:['item','price','hours','materials','tone'],634:['date','ready','trialdate','trialtime','trialminutes'],309:['child','skill','start','weeks','capacity'],701:['minutes','hour','overhead','margin','offer'],327:['day','start','end','breakstart','breakend']};
const FK={715:'mine',634:'stages',309:'stages',701:'materials',327:'tasks'};
const THEMES={715:5,634:2,309:1,701:5,327:1};
const DI={715:2,634:5,309:4,701:4,327:2};const BAD={715:'abc',634:'abc',309:'abc',701:'abc',327:'abc'};
const RE={715:/سعر|رد|قطعة/,634:/مرحلة|موعد|تجربة|تنسيق/,309:/مهارة|مرحلة|أجازة/,701:/خامة|سعر|هامش/,327:/مهمة|خطة|استراحة/};
(async()=>{
const {run}=await import(path.join(__dirname,'..','src','tool-engine.mjs'));
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
for(const id of IDS){
  const errs=[];
  for(const device of ['mobile','desktop']){
    const page=await b.newPage({viewport:device==='mobile'?{width:390,height:844}:{width:1440,height:900}});
    page.on('pageerror',e=>errs.push(String(e)));
    await page.goto('http://127.0.0.1:'+(process.env.PORT||4419)+'/#/tool/'+id);await page.reload();await page.waitForSelector('.seb-env');
    const tbtns=await page.locator('[data-theme-btn]').count();
    ck(`${id} ${device} theme buttons = ${THEMES[id]>1?THEMES[id]:0}`,tbtns===(THEMES[id]>1?THEMES[id]:0));
    if(tbtns>1){const heads=new Set();for(let t=0;t<tbtns;t++){await page.locator('[data-theme-btn]').nth(t).click();await page.waitForTimeout(200);heads.add(await page.locator('.seb-env h2').textContent())}ck(`${id} ${device} heads distinct per theme`,heads.size===tbtns);await page.locator('[data-theme-btn]').nth(0).click();await page.waitForTimeout(200);}
    ck(`${id} ${device} empty until filled`,await page.locator('[data-out]').count()===0);
    await page.click('[data-ex]');await page.waitForTimeout(600);
    const out=await page.locator('[data-out] p').allTextContents();
    ck(`${id} ${device} example output rendered`,out.length>0);
    const setVals=await page.locator('.seb-env label.set-field input').evaluateAll(els=>els.map(e=>e.value));
    const rows=await page.locator('[data-row]').evaluateAll(rl=>rl.map(r=>Array.from(r.querySelectorAll('input,select')).map(e=>e.value)));
    const inp={asof:KEYS[id][0]==='asof'?setVals[0]:''};
    const off=KEYS[id][0]==='asof'?1:0;
    KEYS[id].slice(off).forEach((k,i)=>{inp[k]=setVals[off+i]});
    inp[FK[id]]=rows.map(r=>r.join(' | ')).join('\n');
    const expected=run(id,inp,'housewife');
    ck(`${id} ${device} output matches engine exactly`,JSON.stringify(out)===JSON.stringify(expected));
    const env=await page.locator('.seb-env').textContent();
    ck(`${id} ${device} limits line`,RE[id].test(env)&&/لا |ليس|وليس/.test(env));
    if(BAD[id]!==null){
      await page.locator(`.seb-env label.set-field:nth-of-type(${DI[id]}) input`).fill(BAD[id]);await page.waitForTimeout(600);
      ck(`${id} ${device} invalid input shows error`,await page.locator('[data-err]').count()===1);
      await page.locator(`.seb-env label.set-field:nth-of-type(${DI[id]}) input`).fill(setVals[DI[id]-1]);await page.waitForTimeout(600);
      ck(`${id} ${device} error clears`,await page.locator('[data-err]').count()===0);
    }
    await page.click('[data-add]');await page.waitForTimeout(300);
    ck(`${id} ${device} incomplete new row hides output`,await page.locator('[data-out]').count()===0);
    await page.locator('[data-del]').last().click();await page.waitForTimeout(300);
    ck(`${id} ${device} output returns after delete`,await page.locator('[data-out]').count()===1);
    ck(`${id} ${device} no horizontal overflow`,await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
    await page.screenshot({path:`verification/shot-${id}-${device}.png`});
    await page.close();
  }
  ck(`${id} no js errors (${errs.join(';')||'clean'})`,errs.length===0);
}
await b.close();srv.close();
console.log(fails===0?'ALL PASS':`${fails} FAILURES`);process.exit(fails?1:0);
})();
