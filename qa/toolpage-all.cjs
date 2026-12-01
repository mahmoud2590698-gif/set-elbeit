// toolpage-all.cjs — every tool on #/tool/:id: example -> compute -> result, no overflow, no JS errors, nothing auto-saved.
// Env: WIDTHS (JSON, default [390]), PAR (parallel pages, default 4), OUT (json report path)
const {chromium}=require('playwright-core'),{spawn,execFileSync}=require('child_process'),fs=require('fs');
const PORT='4604',WIDTHS=JSON.parse(process.env.WIDTHS||'[390]'),PAR=+(process.env.PAR||4);
(async()=>{
 const srv=spawn('node',['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port',PORT]);await new Promise(r=>setTimeout(r,3000));
 let ids=JSON.parse(execFileSync('node',['--input-type=module','-e',`import {definitions} from '${process.cwd()}/src/tool-engine.mjs'; console.log(JSON.stringify(definitions.map(d=>d.id)))`],{encoding:'utf8'}));
 if(process.env.START)ids=ids.slice(+process.env.START);if(process.env.LIMIT)ids=ids.slice(0,+process.env.LIMIT);
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const errors=[];let checks=0,q=[];for(const w of WIDTHS)for(const id of ids)q.push([w,id]);
 async function worker(){
  const ctxs={};
  while(q.length){const [w,id]=q.shift();
   if(!ctxs[w]){const c=await b.newContext({viewport:{width:w,height:800},locale:'ar'});ctxs[w]=[c,null,[]];}
   const c=ctxs[w][0],errs=[];const p=await c.newPage();p.on('pageerror',e=>errs.push(String(e)));checks++;if(process.env.TRACE)console.error('id',id);if(checks%50===0)console.error('progress',checks,'errors',errors.length);
   try{
    await p.goto(`http://127.0.0.1:${PORT}/#/tool/${id}`,{waitUntil:'domcontentloaded'});
    await p.getByRole('button',{name:'تجربة بمثال جاهز'}).click({timeout:8000});
    await p.getByRole('button',{name:'احسبي أو جهزي النص'}).click();
    await p.waitForSelector('.seb-output,[role=alert]',{timeout:8000});
    const alert=await p.locator('[role=alert]').count();
    const ov=await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1);
    const saved=await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('seb.autosave')).length);
    const piped=await p.locator('textarea').evaluateAll(e=>e.filter(x=>(x.placeholder||'').split('\n')[0].split('|').length>1).length);
    if(alert)errors.push({w,id,err:'example gave error alert'});
    if(ov)errors.push({w,id,err:'horizontal overflow'});
    if(saved)errors.push({w,id,err:'autosaved without click'});
    if(piped)errors.push({w,id,err:'pipe textarea still shown'});
    if(errs.length)errors.push({w,id,err:'js: '+errs[0].slice(0,120)});
   }catch(e){errors.push({w,id,err:String(e).slice(0,120)+(errs[0]?' | js: '+errs[0].slice(0,120):'')});}
   await p.close().catch(()=>{});
  }
  for(const k in ctxs)await ctxs[k][0].close();
 }
 await Promise.all(Array.from({length:PAR},worker));
 await b.close();srv.kill();
 const rep={tools:ids.length,widths:WIDTHS,checks,errorCount:errors.length,errors:errors.slice(0,40)};
 fs.writeFileSync(process.env.OUT||'qa/output/toolpage.json',JSON.stringify(rep));console.log(JSON.stringify(rep));
})();
