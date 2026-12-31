// Use only synthetic data. GitHub job outputs are scoped to this run, never log sessions.
import {chromium} from 'playwright-core';
import {appendFileSync} from 'node:fs';
import {layouts,moderated,entry} from '../../src/shell/plus/room-model.mjs';
const phase=process.argv[2], guest=phase==='guest';
const ids=Object.keys(layouts).map(Number).filter(id=>id!==825);
function check(ok,msg){if(!ok)throw Error(msg)}
check(ids.length===20 && ['guest','host','verify'].includes(phase),'Unexpected coverage');
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'});
try{
 const page=await browser.newPage({viewport:guest?{width:390,height:844}:{width:1280,height:850},isMobile:guest,serviceWorkers:'block'});
 const home='https://mahmoud2590698-gif.github.io/set-elbeit/';
 await page.goto(home,{waitUntil:'domcontentloaded'});
 check(page.url().startsWith(home),'Pages redirect');
 const api=await page.evaluate(async()=> (await (await fetch('./sharing.json',{cache:'no-store'})).json()).apiOrigin);
 check(api==='https://set-elbeit-sharing.mahmoud2590698.workers.dev','Unexpected deployed origin');
 async function call(path,data,expected=200){
  const {status,body,marker}=await page.evaluate(async({api,path,data})=>{
   const headers={},method=data?'POST':'HEAD';
   let payload;
   if(data && path==='album'){
    headers['X-Action']=data.op;
    if(data.key)headers['X-Key']=data.key;
    if(data.op==='upload'){
     const canvas=document.createElement('canvas');
     canvas.width=canvas.height=16;
     payload=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg'));
    }else payload='{}';
   }else if(data){headers['Content-Type']='application/json';payload=JSON.stringify(data)}
   const r=await fetch(api+'/api/'+path,{method,headers,body:payload,redirect:'error',credentials:'omit',signal:AbortSignal.timeout(15000)});
   return {status:r.status,marker:r.headers.get('X-'+path),body:data&&r.ok?await r.json():null};
  },{api,path,data});
  check(status===expected && (data||marker==='1'),path+' '+(data?.action||data?.op||'HEAD')+' status '+status+' expected '+expected);
  return body;
 }
 for(const p of ['family-room','album','menu'])await call(p,null,204);
 const state=JSON.parse(process.env.INVITES||process.env.HOSTS||'{}'),invites={};
 const failures=[];
 // Use only the public offer. Never simulate an entitlement on Pages.
 const ui=phase!=='verify' && Date.now()<Date.parse('2027-01-18T00:00:00+02:00');
 if(ui){
  await page.goto(home+'#/pricing',{waitUntil:'domcontentloaded'});
  await page.locator('.seb-plan-card.is-featured').getByTestId('preview-full').click({timeout:20000});
  await page.getByText('معاينة مؤقتة مفتوحة',{exact:true}).waitFor();
  page.setDefaultTimeout(12000);
  console.log('Room forms: public preview');
 }else console.log('Protocol checks');
 async function useForm(id,s,subject,detail){
  await page.evaluate(n=>location.hash='#/tool/'+n,id);
  const panel=page.locator('[data-room="'+id+'"]');
  await panel.locator('summary').click();
  await panel.locator('input').first().fill(guest?'تجربة ب':'تجربة أ');
  const click=name=>panel.getByRole('button',{name,exact:true}).click();
  if(!guest){
   const [created]=await Promise.all([
    page.waitForResponse(r=>r.url()===api+'/api/family-room'&&r.request().method()==='POST'&&r.request().postDataJSON().action==='create'),
    click('إنشاء غرفة')
   ]);
   check(created.ok(),'Create failed');
   const auth=await created.json();
   check((await panel.locator('[data-code]').inputValue())===auth.code,'Invite mismatch');
   return auth;
  }
  await panel.locator('input').last().fill(s.code);
  await click('دخول الغرفة');
  await panel.locator('[data-subject]').fill(subject);
  const input=panel.locator('[data-detail]');
  if(layouts[id][2].includes('|'))await input.selectOption(detail);
  else await input.fill(detail);
  await click('إرسال للغرفة');
  await panel.locator('article').first().waitFor();
 }

 for(const id of [...ids,632,683]){
  try{
   const s=state[id];
   if(id===683){
    const menu=(op,args,status)=>call('menu',{op,...args},status);
    if(phase==='host'){
     state[id]=await menu('create',{until:Date.now()+1200000,count:2});
     invites[id]={invite:state[id].invite};
    }else if(guest){
     await menu('submit',{...s,items:[2,3]});
     await menu('submit',{...s,items:[2,3]},409);
    }else check(JSON.stringify((await menu('read',s)).items)==='[2,3]','Order missing');
   }else if(id===632){
    const album=(op,key)=>call('album',{op,key});
    if(phase==='host'){
     state[id]=await album('create');
     invites[id]={invite:(await album('list',state[id].owner)).invite};
    }else if(guest)await album('upload',s.invite);
    else try{check((await album('list',s.owner)).ids.length===1,'Image missing')}
    finally{await album('erase',s.owner)}
   }else{
    const room=(action,args,status)=>call('family-room',{id,action,...args},status);
    const subject=id===581?'2027-01-31':id===808?'١٢':'تجربة '+id;
    const detail=[81,551].includes(id)?'٣':layouts[id][2].split('|')[0];
    if(phase==='host'){
     state[id]=ui?await useForm(id):await room('create',{name:'تجربة أ'});
     invites[id]={code:state[id].code};
    }else if(guest&&ui){
     await useForm(id,s,subject,detail);
    }else if(guest){
     const auth=await room('join',{...s,name:'تجربة ب'});
     const view=await room('put',{...auth,subject,detail});
     check(view.people===2 && !view.host && view.rows.length===1,'Guest state');
    }else try{
     const view=await room('read',s),row=view.rows[0],fields=entry(id,subject,detail);
     check(view.host && view.people===2 && view.rows.length===1 && !row.mine && row.author==='تجربة ب' && row.subject===fields.subject && row.detail===fields.detail && row.pending===moderated.includes(id),'Host state');
     if(row.pending)check(!(await room('approve',{...s,no:row.no,rev:row.rev})).rows[0].pending,'Approval failed');
    }finally{await room('leave',s)}
   }
   console.log(phase,id,'PASS');
  }catch(e){failures.push(id);console.error(phase,id,e.message.split('\n')[0].slice(0,110))}
 }
 check(!failures.length,'Failures '+failures.join(','));
 if(phase==='host')for(const [name,value] of Object.entries({invites,hosts:state}))
  appendFileSync(process.env.GITHUB_OUTPUT,name+'='+JSON.stringify(value)+'\n');
}finally{await browser.close()}
