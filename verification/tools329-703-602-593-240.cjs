// e2e for tools 329, 703, 602, 593, 240 (three- and four-table lists): exact engine comparison, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4468));
const IDS = [329, 703, 602, 593, 240];
const KEYS = { 329: ['asof', 'start'], 703: [], 602: ['person', 'budget'], 593: ['start'], 240: ['start'] };
const FK = { 329: 'people', 703: 'stock', 602: 'likes', 593: 'adults', 240: 'children' };
const FK2 = { 329: 'planned', 703: 'priority', 602: 'sizes', 593: 'shifts', 240: 'adults' };
const FK3 = { 329: 'done', 703: 'needs', 602: 'past', 593: 'needs', 240: 'required' };
const FK4 = { 602: 'ideas', 593: 'care', 240: 'rides' };
const THEMES = { 329: 1, 703: 5, 602: 2, 593: 1, 240: 1 };
const DI = { 329: 1, 703: 1, 602: 2, 593: 1, 240: 1 };
const BAD = { 329: 'boop', 703: null, 602: 'boop', 593: 'boop', 240: 'boop' };
const RE = { 329: /مهمة|مشارك|أسبوع/, 703: /خامة|طلب|تخصيص/, 602: /هدية|اهتمام|مقاس/, 593: /بالغ|شيفت|رعاية/, 240: /مشوار|طفل|بالغ/ };
(async()=>{
const {run}=await import(path.join(__dirname,'..','src','tool-engine.mjs'));
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
for(const id of IDS){
  const errs=[];
  for(const device of ['mobile','desktop']){
    const page=await b.newPage({viewport:device==='mobile'?{width:390,height:844}:{width:1440,height:900}});
    page.on('pageerror',e=>errs.push(String(e)));
    await page.goto('http://127.0.0.1:'+(process.env.PORT||4468)+'/#/tool/'+id);await page.reload();await page.waitForSelector('.seb-env');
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
    if(FK2[id]){const rows2=await page.locator('[data-row2]').evaluateAll(rl=>rl.map(r=>Array.from(r.querySelectorAll('input,select')).map(e=>e.value)));inp[FK2[id]]=rows2.map(r=>r.join(' | ')).join('\n');}
    if(FK3[id]){const rows3=await page.locator('[data-row3]').evaluateAll(rl=>rl.map(r=>Array.from(r.querySelectorAll('input,select')).map(e=>e.value)));inp[FK3[id]]=rows3.map(r=>r.join(' | ')).join('\n');}
    if(FK4[id]){const rows4=await page.locator('[data-row4]').evaluateAll(rl=>rl.map(r=>Array.from(r.querySelectorAll('input,select')).map(e=>e.value)));inp[FK4[id]]=rows4.map(r=>r.join(' | ')).join('\n');}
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
    await page.locator('[data-row] [data-del]').last().click();await page.waitForTimeout(300);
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
