const {chromium}=require('playwright-core'),{spawn}=require('child_process'),path=require('path');
const ROOT='/tmp/set-elbeit';
(async()=>{
  const server=spawn('node',[path.join(ROOT,'node_modules','vite','bin','vite.js'),'preview','--host','127.0.0.1','--port','4186'],{cwd:ROOT});
  try{
    await new Promise((r,j)=>{server.stdout.on('data',d=>{if(String(d).includes('4186'))r()});setTimeout(()=>j(new Error('to')),30000)});
    const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
    try{
      const p=await b.newPage({viewport:{width:390,height:844}});
      await p.goto('http://127.0.0.1:4186/#/tool/9',{waitUntil:'networkidle'});
      const body=await p.locator('body').innerText();
      const i=body.indexOf('لا حساب ولا مزامنة');
      console.log('--- log text context:');
      console.log(JSON.stringify(body.slice(Math.max(0,i-260),i+60)));
      const j=body.indexOf('مسودة السجل على جهازك');
      console.log('--- draft section before run:');
      console.log(JSON.stringify(body.slice(j,j+200)));
      await p.getByRole('button',{name:'تجربة بمثال جاهز'}).click();
      await p.getByRole('button',{name:'احسبي أو جهزي النص'}).click();
      await p.waitForTimeout(800);
      const body2=await p.locator('body').innerText();
      const k=body2.indexOf('مسودة السجل على جهازك');
      console.log('--- draft section after example+calc:');
      console.log(JSON.stringify(body2.slice(k,k+260)));
    }finally{await b.close()}
  }finally{server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
