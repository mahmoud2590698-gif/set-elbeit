const {chromium}=require('playwright-core'),{spawn}=require('child_process'),path=require('path');
const ROOT='/tmp/set-elbeit';
(async()=>{
  const server=spawn('node',[path.join(ROOT,'node_modules','vite','bin','vite.js'),'preview','--host','127.0.0.1','--port','4185'],{cwd:ROOT});
  try{
    await new Promise((r,j)=>{server.stdout.on('data',d=>{if(String(d).includes('4185'))r()});setTimeout(()=>j(new Error('server timeout')),30000)});
    const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
    try{
      const p=await b.newPage({viewport:{width:390,height:844}});
      const errors=[];p.on('pageerror',e=>errors.push(e.message));
      await p.goto('http://127.0.0.1:4185/#/tool/9',{waitUntil:'networkidle'});
      const checks={};
      checks.title=await p.locator('h1,h2').first().innerText().catch(()=>null);
      const body=await p.locator('body').innerText();
      checks.minisaasLogText=body.includes('سجل MiniSaaS بمفتاح خاص بهذه الأداة');
      checks.logTextTail=body.includes('لا حساب ولا مزامنة');
      checks.btnExample=await p.getByRole('button',{name:'تجربة بمثال جاهز'}).count();
      checks.btnCalc=await p.getByRole('button',{name:'احسبي أو جهزي النص'}).count();
      checks.draftSection=body.includes('مسودة السجل على جهازك');
      // exercise the flow: example -> calc -> draft saved?
      await p.getByRole('button',{name:'تجربة بمثال جاهز'}).click();
      await p.getByRole('button',{name:'احسبي أو جهزي النص'}).click();
      await p.waitForTimeout(500);
      const body2=await p.locator('body').innerText();
      checks.draftHasContent=/مسودة السجل على جهازك[\s\S]{0,400}(\d{4}-\d{2}-\d{2}|نتيجة|محفوظ)/.test(body2);
      checks.overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
      checks.consoleErrors=errors;
      await p.screenshot({path:'/tmp/set-elbeit/qa/output/tool9-verify-390.png',fullPage:true});
      console.log(JSON.stringify(checks,null,2));
    }finally{await b.close()}
  }finally{server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
