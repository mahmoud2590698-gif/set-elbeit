// Production UI sweep with per-tool evidence; can target a range or ONLY JSON ids.
// Env: WIDTHS (JSON), PART (1-based), TOTAL_PARTS, OUTDIR, PORT, ONLY (JSON ids),
// FROM_ID, TO_ID, SKIP_IDS (JSON ids), SCREENSHOTS=0 to omit screenshots.
const {chromium}=require('playwright-core'),{spawn}=require('child_process'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..');
const OUT=process.env.OUTDIR||path.join(ROOT,'qa','output');
const PORT=process.env.PORT||'4180';
const CHROME=process.env.CHROME||'/usr/bin/google-chrome';
const excluded=JSON.parse(process.env.SKIP_IDS||'[]').map(Number);
// Tool 512's first field (flags) is optional; verify blank input still recalculates.
const optionalFirstFieldIds=new Set([512]);
const from=Number(process.env.FROM_ID),to=Number(process.env.TO_ID);
const bounded=Number.isFinite(from)&&Number.isFinite(to);
(async()=>{
fs.mkdirSync(OUT,{recursive:true});
const server=spawn('node',[path.join(ROOT,'node_modules','vite','bin','vite.js'),'preview','--host','127.0.0.1','--port',PORT],{cwd:ROOT});
try{
await new Promise((r,j)=>{server.stdout.on('data',d=>{if(String(d).includes(PORT))r()});server.on('error',j);setTimeout(()=>j(new Error('server timeout')),30000)});
const allIds=JSON.parse(require('child_process').execFileSync('node',['--input-type=module','-e',`import {definitions} from '${ROOT}/src/tool-engine.mjs'; console.log(JSON.stringify(definitions.map(d=>d.id)))`],{encoding:'utf8'})).map(Number);
let ids=process.env.ONLY?JSON.parse(process.env.ONLY).map(Number):allIds;
if(bounded)ids=ids.filter(id=>id>=from&&id<=to);
ids=ids.filter(id=>!excluded.includes(id));
const expectedIds=bounded?Array.from({length:Math.max(0,to-from+1)},(_,i)=>from+i):[];
const skippedIds=expectedIds.filter(id=>excluded.includes(id));
const missingIds=expectedIds.filter(id=>!ids.includes(id)&&!skippedIds.includes(id));
const TP=parseInt(process.env.TOTAL_PARTS||'1'),PART=parseInt(process.env.PART||'1');
ids=ids.filter((_,i)=>i%TP===PART-1);
const widths=JSON.parse(process.env.WIDTHS||'[320,390,1280]');
const browser=await chromium.launch({executablePath:CHROME,headless:true,args:['--no-sandbox']});
try{
const page=await browser.newPage({acceptDownloads:true});
const errors=[],outcomes=[];
page.on('pageerror',e=>errors.push({kind:'pageerror',message:e.message}));
for(const width of widths){
await page.setViewportSize({width,height:844});
await page.goto('http://127.0.0.1:'+PORT+'/#/workshop');
for(const id of ids){
const row={id,width,exampleAndCalculation:false,resultVisible:false,exampleAlert:false,overflow:false,staleResultAfterBlank:false,requiredFieldAlert:false,optionalFieldAcceptedWithoutAlert:false,alertGoneAfterReset:false,textFieldsEmptyAfterReset:false,resultHiddenAfterReset:false,passed:false,error:null};
try{
await page.getByRole('combobox',{name:'اختاري الأداة'}).selectOption(String(id));
await page.getByRole('button',{name:'تجربة بمثال جاهز'}).click();
await page.getByRole('button',{name:'احسبي أو جهزي النص'}).click();
const resultButton=page.getByRole('button',{name:'نسخ النتيجة للمراجعة'});
await resultButton.waitFor({timeout:10000});
row.exampleAndCalculation=true;
row.resultVisible=await resultButton.isVisible();
row.exampleAlert=(await page.getByRole('alert').count())>0;
if(row.exampleAlert)errors.push({id,width,kind:'example-alert'});
if(process.env.SCREENSHOTS!=='0')await page.screenshot({path:`${OUT}/${id}-${width}.png`,fullPage:true});
row.overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
if(row.overflow)errors.push({id,width,kind:'horizontal-overflow'});
const first=id===306?page.getByRole('textbox',{name:'بنك الأسئلة JSON',exact:true}):id===869?page.getByRole('textbox',{name:'عنوان الرابط 1',exact:true}):page.locator('input:not([type=file]):visible,textarea:visible').first();
await first.fill('');
row.staleResultAfterBlank=await resultButton.isVisible().catch(()=>false);
if(row.staleResultAfterBlank)errors.push({id,width,kind:'stale-result-after-blank'});
await page.getByRole('button',{name:'احسبي أو جهزي النص'}).click();
const alertAfterBlank=(await page.getByRole('alert').count())>0;
if(optionalFirstFieldIds.has(id)){
row.optionalFieldAcceptedWithoutAlert=!alertAfterBlank&&await resultButton.isVisible().catch(()=>false);
if(!row.optionalFieldAcceptedWithoutAlert)errors.push({id,width,kind:'optional-first-field-did-not-recalculate'});
}else{
row.requiredFieldAlert=alertAfterBlank;
if(!row.requiredFieldAlert)errors.push({id,width,kind:'missing-required-field-alert'});
}
await page.getByRole('button',{name:'مسح المدخلات',exact:true}).click();
row.alertGoneAfterReset=(await page.getByRole('alert').count())===0;
row.textFieldsEmptyAfterReset=await page.locator('input:not([type=file]):not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):visible,textarea:visible').evaluateAll(els=>els.every(el=>el.value===''));
row.resultHiddenAfterReset=!(await resultButton.isVisible().catch(()=>false));
if(!row.alertGoneAfterReset)errors.push({id,width,kind:'alert-remains-after-reset'});
if(!row.textFieldsEmptyAfterReset)errors.push({id,width,kind:'text-fields-not-empty-after-reset'});
if(!row.resultHiddenAfterReset)errors.push({id,width,kind:'result-visible-after-reset'});
const blankFieldCheck=optionalFirstFieldIds.has(id)?row.optionalFieldAcceptedWithoutAlert:row.requiredFieldAlert;
row.passed=row.exampleAndCalculation&&row.resultVisible&&!row.exampleAlert&&!row.overflow&&!row.staleResultAfterBlank&&blankFieldCheck&&row.alertGoneAfterReset&&row.textFieldsEmptyAfterReset&&row.resultHiddenAfterReset;
}catch(e){row.error=String(e.message).slice(0,300);errors.push({id,width,kind:'exception',message:row.error});}
outcomes.push(row);
}
}
const testedIds=[...new Set(outcomes.map(x=>x.id))].sort((a,b)=>a-b);
const failedIds=[...new Set(outcomes.filter(x=>!x.passed).map(x=>x.id))].sort((a,b)=>a-b);
const report={checkedAt:new Date().toISOString(),ref:process.env.GITHUB_SHA||'local',requestedRange:bounded?{from,to}:null,expectedCount:expectedIds.length,skippedIds,missingIds,part:PART,totalParts:TP,widths,tools:ids.length,toolIds:testedIds,checks:outcomes.length,passedChecks:outcomes.filter(x=>x.passed).length,failedToolIds:failedIds,errors,outcomes};
const reportPath=path.join(OUT,`report-part${PART}.json`);
fs.writeFileSync(reportPath,JSON.stringify(report,null,2));
console.log(JSON.stringify({reportPath,tools:ids.length,toolIds:testedIds,checks:outcomes.length,passedChecks:report.passedChecks,failedToolIds:failedIds,missingIds,errorCount:errors.length}));
if(errors.length||missingIds.length)process.exitCode=1;
}finally{await browser.close()}
}finally{server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});