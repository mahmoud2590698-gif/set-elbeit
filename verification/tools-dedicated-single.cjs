// e2e for dedicated single-segment screens 1, 269, 306, 360, 381, 405, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4471));
const RE={1:/التبديل يحرك الاختيارين|لا يحذف أكلة/,269:/لا مقارنة أطفال ولا حكم صحي/,306:/المفتاح ظاهر|مؤقتة بلا حفظ/,360:/يفقد المؤقت|لا يعلّم/,381:/محلية في الجلسة|لا تحليل أو رفع/,405:/بلا رفع أو تحليل|إثباتًا قانونيًا/};
const Q306='[{"id":"Q1","prompt":"كم ضلعًا للمثلث؟","options":["2","3","4"],"correct":1,"points":2},{"id":"Q2","prompt":"أي كلمة اسم لون؟","options":["أزرق","باب","قلم"],"correct":0,"points":1}]';
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};
for(const id of [1,269,306,360,381,405]){
  const errs=[];
  for(const device of ['mobile','desktop']){
    const p=await b.newPage({viewport:device==='mobile'?{width:390,height:844}:{width:1440,height:900}});
    p.on('pageerror',e=>errs.push(String(e)));
    await p.goto('http://127.0.0.1:'+(process.env.PORT||4471)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-toolhead');
    ck(`${id} ${device} no theme buttons (single segment)`,await p.locator('[data-theme-btn]').count()===0);
    const body=await p.locator('body').textContent();
    ck(`${id} ${device} limits line`,RE[id].test(body));
    if(id===1){
      await p.locator('textarea[aria-label="أكلات البيت المفضلة"]').fill('مكرونة\nفراخ');
      await p.locator('select[aria-label="أكلة السبت"]').selectOption('مكرونة');
      await p.locator('select[aria-label="أكلة الأحد"]').selectOption('فراخ');
      await p.getByRole('button',{name:'بدّلي اليومين'}).click();await p.waitForTimeout(200);
      ck(`${id} ${device} swap moves the two picks`,(await p.locator('select[aria-label="أكلة السبت"]').inputValue())==='فراخ'&&(await p.locator('select[aria-label="أكلة الأحد"]').inputValue())==='مكرونة');
    }
    if(id===269){
      await p.locator('input[aria-label="العادة الواحدة"]').fill('قراءة');
      await p.locator('input[aria-label="الشهر YYYY-MM"]').fill('2026-12');
      await p.locator('input[aria-label="تاريخ المراجعة YYYY-MM-DD"]').fill('2026-12-06');
      await p.locator('input[aria-label="اليوم 1"]').check();await p.waitForTimeout(200);
      ck(`${id} ${device} day marked`,await p.locator('input[aria-label="اليوم 1"]').isChecked());
      ck(`${id} ${device} future day disabled`,await p.locator('input[aria-label="اليوم 7"]').isDisabled());
      ck(`${id} ${device} days rendered for month`,(await p.locator('.set-habit-days input').count())===31);
    }
    if(id===306){
      await p.locator('textarea[aria-label="بنك الأسئلة JSON"]').fill(Q306);
      await p.locator('input[aria-label="اسم فريق جديد"]').fill('فريق أ');
      await p.getByRole('button',{name:'إضافة فريق'}).click();await p.waitForTimeout(300);
      ck(`${id} ${device} team added`,(await p.locator('fieldset legend').allTextContents()).some(t=>t.includes('فريق أ')));
      await p.locator('select[aria-label="فريق أ Q1"]').selectOption('1');await p.waitForTimeout(200);
      ck(`${id} ${device} answer recorded`,(await p.locator('select[aria-label="فريق أ Q1"]').inputValue())==='1');
      await p.locator('textarea[aria-label="بنك الأسئلة JSON"]').fill('broken');await p.waitForTimeout(300);
      ck(`${id} ${device} invalid bank surfaces error`,/راجعي الإعداد/.test(await p.locator('body').textContent()));
    }
    if(id===360){
      await p.locator('input[aria-label="اسم الغرفة، تغييره يمسح أيامها وعلاماتها"]').fill('غرفة أ');
      await p.locator('input[aria-label="تاريخ اليوم المؤكد YYYY-MM-DD"]').fill('2026-12-06');
      await p.locator('textarea[aria-label="قائمة مراجعتك"]').fill('ترتيب\nتنظيف');
      await p.locator('input[aria-label="بند 1"]').check();
      await p.locator('input[aria-label="بند 2"]').check();
      await p.getByRole('button',{name:'تأكيد إكمال اليوم يدويًا'}).click();await p.waitForTimeout(200);
      ck(`${id} ${device} day recorded`,/أضيف اليوم/.test(await p.locator('p[role=status]').first().textContent()));
      await p.getByRole('button',{name:'تأكيد إكمال اليوم يدويًا'}).click();await p.waitForTimeout(200);
      ck(`${id} ${device} duplicate day rejected`,/مسجل بالفعل/.test(await p.locator('p[role=status]').first().textContent()));
      ck(`${id} ${device} timer shown`,(await p.locator('p[role=timer]').textContent()).trim()==='20:00');
    }
    if(id===381){
      await p.locator('input[aria-label="اختيار صور الملابس"]').setInputFiles('/tmp/tiny.png');await p.waitForTimeout(600);
      ck(`${id} ${device} piece added after upload`,(await p.locator('fieldset legend').allTextContents()).some(t=>t.includes('قطعة 1')));
      await p.locator('input[aria-label="وصف القطعة 1"]').fill('بلوزة');
      ck(`${id} ${device} label editable`,(await p.locator('input[aria-label="وصف القطعة 1"]').inputValue())==='بلوزة');
      await p.getByRole('button',{name:'حذف القطعة 1 وصورتها'}).click();await p.waitForTimeout(300);
      ck(`${id} ${device} piece deleted`,!(await p.locator('fieldset legend').allTextContents()).some(t=>t.includes('قطعة 1')));
    }
    if(id===405){
      await p.locator('input[aria-label="وصف إصلاح عام"]').fill('حنفية');
      await p.locator('input[aria-label="اختيار صورة قبل"]').setInputFiles('/tmp/tiny.png');await p.waitForTimeout(600);
      ck(`${id} ${device} before photo shown`,(await p.locator('img[alt="صورة محلية قبل"]').count())===1);
      await p.getByRole('button',{name:'حذف صورة قبل'}).click();await p.waitForTimeout(300);
      ck(`${id} ${device} before photo removed`,(await p.locator('img[alt="صورة محلية قبل"]').count())===0);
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
