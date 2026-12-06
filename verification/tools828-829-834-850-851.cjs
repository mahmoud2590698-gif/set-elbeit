// e2e for tools 828, 829, 834, 850, 851 (two-table checklists): exact engine comparison, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4421));
const IDS = [828, 829, 834, 850, 851];
const KEYS = { 828: ['start', 'heavy'], 829: ['asof', 'month'], 834: ['asof'], 850: ['asof', 'learner'], 851: ['age'] };
const FK = { 828: 'windows', 829: 'goals', 834: 'windows', 850: 'targets', 851: 'acts' };
const FK2 = { 828: 'tasks', 829: 'observations', 834: 'channels', 850: 'observations', 851: 'flags' };
const THEMES = { 828: 5, 829: 5, 834: 5, 850: 2, 851: 3 };
const DI = { 828: 2, 829: 2, 834: 1, 850: 1, 851: 1 };
const BAD = { 828: 'boop', 829: 'boop', 834: 'boop', 850: 'boop', 851: 'boop' };
const RE = { 828: /مهمة|فترة|طاقة/, 829: /هدف|فئة|مستهدف/, 834: /نافذة|إشعارات|فئة/, 850: /هدف|قراءة|كتابة/, 851: /نشاط|علامة|مختص/ };
(async()=>{
const {run}=await import(path.join(__dirname,'..','src','tool-engine.mjs'));
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
for(const id of IDS){
  const errs=[];
  for(const device of ['mobile','desktop']){
    const page=await b.newPage({viewport:device==='mobile'?{width:390,height:844}:{width:1440,height:900}});
    page.on('pageerror',e=>errs.push(String(e)));
    await page.goto('http://127.0.0.1:'+(process.env.PORT||4421)+'/#/tool/'+id);await page.reload();await page.waitForSelector('.seb-env');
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
