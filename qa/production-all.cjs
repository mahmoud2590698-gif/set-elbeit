// All-mode production UI sweep: every implemented tool at 320/390/1280.
// Env: WIDTHS (JSON), PART (1-based), TOTAL_PARTS, OUTDIR, PORT, ONLY (JSON ids)
const {chromium}=require('playwright-core'),{spawn}=require('child_process'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..');
const OUT=process.env.OUTDIR||path.join(ROOT,'qa','output');
const PORT=process.env.PORT||'4180';
const CHROME=process.env.CHROME||'/usr/bin/google-chrome';
(async()=>{
  fs.mkdirSync(OUT,{recursive:true});
  const server=spawn('node',[path.join(ROOT,'node_modules','vite','bin','vite.js'),'preview','--host','127.0.0.1','--port',PORT],{cwd:ROOT});
  try{
    await new Promise((r,j)=>{server.stdout.on('data',d=>{if(String(d).includes(PORT))r()});server.on('error',j);setTimeout(()=>j(new Error('server timeout')),30000)});
    let ids=JSON.parse(require('child_process').execFileSync('node',['--input-type=module','-e',`import {definitions} from '${ROOT}/src/tool-engine.mjs'; console.log(JSON.stringify(definitions.map(d=>d.id)))`],{encoding:'utf8'}));
    if(process.env.ONLY)ids=JSON.parse(process.env.ONLY);
    const TP=parseInt(process.env.TOTAL_PARTS||'1'),PART=parseInt(process.env.PART||'1');
    ids=ids.filter((_,i)=>i%TP===PART-1);
    const browser=await chromium.launch({executablePath:CHROME,headless:true,args:['--no-sandbox']});
    try{
      const page=await browser.newPage({acceptDownloads:true});
      const errors=[],checks=[];
      page.on('pageerror',e=>errors.push('pageerror:'+e.message));
      for(const width of JSON.parse(process.env.WIDTHS||'[320,390,1280]')){
        await page.setViewportSize({width,height:844});
        await page.goto('http://127.0.0.1:'+PORT+'/#/workshop');
        for(const id of ids){
          try{
            await page.getByRole('combobox',{name:'اختاري الأداة'}).selectOption(String(id));
            await page.getByRole('button',{name:'تجربة بمثال جاهز'}).click();
            await page.getByRole('button',{name:'احسبي أو جهزي النص'}).click();
            await page.getByRole('button',{name:'نسخ النتيجة للمراجعة'}).waitFor({timeout:10000});
            if(await page.getByRole('alert').count())errors.push('example:'+id);
            await page.screenshot({path:`${OUT}/${id}-${width}.png`,fullPage:true});
            if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))errors.push('overflow:'+id+':'+width);
            checks.push('example:'+id+':'+width);
            const first=id===306?page.getByRole('textbox',{name:'بنك الأسئلة JSON',exact:true}):id===869?page.getByRole('textbox',{name:'عنوان الرابط 1',exact:true}):page.locator('input:not([type=file]),textarea').first();
            await first.fill('');
            if(await page.getByRole('button',{name:'نسخ النتيجة للمراجعة'}).count())errors.push('stale:'+id);
            await page.getByRole('button',{name:'احسبي أو جهزي النص'}).click();
            if(!await page.getByRole('alert').count())errors.push('missing:'+id);
            await page.getByRole('button',{name:'مسح المدخلات',exact:true}).click();
            if(await page.getByRole('alert').count())errors.push('reset:'+id);
            checks.push('stale-missing-reset:'+id+':'+width);
          }catch(e){errors.push('crash:'+id+':'+width+':'+String(e.message).slice(0,200))}
        }
      }
      const report={checkedAt:new Date().toISOString(),part:PART,totalParts:TP,tools:ids.length,checks:checks.length,errors};
      fs.writeFileSync(`${OUT}/report-part${PART}.json`,JSON.stringify(report,null,2));
      console.log(JSON.stringify({tools:ids.length,checks:checks.length,errorCount:errors.length,errors:errors.slice(0,20)}));
      if(errors.length)process.exitCode=1;
    }finally{await browser.close()}
  }finally{server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
