// e2e for multi-audience dedicated screens
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4471));
const SEG={85:2,800:5,88:2,202:3,717:5,710:5,869:5};
const RE={85:/القالب مستقل/,800:/مؤقت لا يحفظ/,88:/الاستيراد يستبدل/,202:/لا إثبات تسليم/,717:/دفتر جلسة مؤقت/,710:/دون تحليل/,869:/لا تفتح الصفحة/};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
for(const id of Object.keys(SEG).map(Number)){
  const errs=[];
  for(const device of ['mobile','desktop']){
    const p=await b.newPage({viewport:device==='mobile'?{width:390,height:844}:{width:1440,height:900}});
    p.on('pageerror',e=>errs.push(String(e)));
    await p.goto('http://127.0.0.1:'+(process.env.PORT||4471)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-toolhead');
    const n=await p.locator('[data-theme-btn]').count();
    ck(`${id} ${device} theme buttons = ${SEG[id]}`,n===SEG[id]);
    const heads=new Set();
    for(let t=0;t<n;t++){await p.locator('[data-theme-btn]').nth(t).click();await p.waitForTimeout(200);heads.add(await p.locator('.seb-env h2').first().textContent());}
    ck(`${id} ${device} heads distinct per theme`,heads.size===n);
    await p.locator('[data-theme-btn]').nth(0).click();await p.waitForTimeout(200);
    const body=await p.locator('body').textContent();
    ck(`${id} ${device} limits line`,RE[id].test(body));
    if(id===800){
      ck(`${id} ${device} religious notice on screen`,await p.locator('[data-notice="religious"]').count()===1);
      await p.getByRole('button',{name:/أضف واحد/}).click();await p.getByRole('button',{name:/أضف واحد/}).click();await p.waitForTimeout(200);
      ck(`${id} ${device} count increments`,/عدد اللمسات الحالي: 2/.test(await p.locator('p[role=status]').first().textContent()));
      await p.getByRole('button',{name:'تراجع عن واحدة'}).click();await p.waitForTimeout(200);
      ck(`${id} ${device} undo works`,/عدد اللمسات الحالي: 1/.test(await p.locator('p[role=status]').first().textContent()));
    }
    if(id===85){
      await p.locator('textarea[aria-label="قائمة الأسبوع الثابتة"]').fill('لبن | 2 | لتر\nأرز | 1 | كجم');
      await p.getByRole('button',{name:'بدء أسبوع جديد من القالب'}).click();await p.waitForTimeout(300);
      ck(`${id} ${device} template copied to 2 items`,(await p.locator('fieldset legend').count())===2);
      await p.locator('input[aria-label="اتشرى"]').first().check().catch(()=>{});
      await p.getByRole('button',{name:'حذف صنف2'}).click();await p.waitForTimeout(200);
      ck(`${id} ${device} delete item`,(await p.locator('fieldset legend').count())===1);
    }
    if(id===202){
      const f0=await p.locator('fieldset').count();
      await p.getByRole('button',{name:'إضافة واجب'}).click();await p.waitForTimeout(300);
      ck(`${id} ${device} homework row added`,(await p.locator('fieldset').count())===f0+1);
      await p.getByRole('button',{name:/حذف واجب/}).last().click();await p.waitForTimeout(300);
      ck(`${id} ${device} homework row deleted`,(await p.locator('fieldset').count())===f0);
    }
    if(id===869){
      await p.getByRole('button',{name:'إضافة رابط تجريبي ثم تعديله'}).click();await p.waitForTimeout(300);
      ck(`${id} ${device} link added`,/عدد الروابط 1/.test(await p.locator('p[role=status]').first().textContent()));
      await p.getByRole('button',{name:/حذف رابط/}).last().click();await p.waitForTimeout(300);
      ck(`${id} ${device} link deleted`,/عدد الروابط 0/.test(await p.locator('p[role=status]').first().textContent()));
    }
    if(id===717){
      await p.getByRole('button',{name:'تجربة بمثال جاهز'}).click();await p.waitForTimeout(500);
      await p.getByRole('button',{name:'إضافة فكرة'}).click({timeout:5000});await p.waitForTimeout(300);
      const vals=await p.locator('input,textarea').evaluateAll(l=>l.map(e=>e.value).join('|'));
      ck(`${id} ${device} idea added`,/فكرة جديدة/.test(vals));
    }
    if(id===88||id===710){
      const btns=await p.locator('.seb-env ~ * button, main button').count();
      ck(`${id} ${device} screen controls present`,btns>0&&(await p.locator('input,textarea,select').count())>0);
    }
    ck(`${id} ${device} no horizontal overflow`,await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
    await p.screenshot({path:`verification/shot-${id}-${device}.png`});
    await p.close();
  }
  ck(`${id} no js errors (${errs.join(';')||'clean'})`,errs.length===0);
}
await b.close();srv.close();
console.log(fails===0?'ALL PASS':`${fails} FAILURES`);process.exit(fails?1:0);
})();
