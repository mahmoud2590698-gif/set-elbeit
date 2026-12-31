const topics=['مشكلة في الاستخدام','فقدان بيانات','خطأ حسابي','طلب تحويل مشبوه','اقتراح','سؤال عن الباقات'];
const tools=['قايمة السوق','منيو الأسبوع','المصروف','رمضان','أداة أخرى'];
const countries=['بدون تحديد','مصر','السعودية','الإمارات','الكويت','قطر','البحرين','عُمان','بلد آخر'];
const outcomes=['بدون تحديد','توقفت قبل النتيجة','أنجزتها بمساعدة','أنجزتها بنفسي','رجعت واستخدمتها مرة تانية'];
const ttl=30*86400000;
const headers={'cache-control':'private,no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff','x-robots-tag':'noindex','content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"};
const out=(data,status=200)=>Response.json(data,{status,headers});
const error=(msg,status=400)=>out({error:msg},status);
const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
const fields='id,topic,tool,market,experience,state,thread,version,created,updated';
const present=r=>({...r,thread:JSON.parse(r.thread)});
export default {async fetch(req,env){
 try{
 const url=new URL(req.url),path=url.pathname;
 const owner=!!env.DESK_OWNER&&!!req.headers.get('oai-authenticated-user-id')&&req.headers.get('oai-authenticated-user-email')?.toLowerCase()===env.DESK_OWNER;
 if(req.method==='GET'){
  if(path==='/desk'&&!owner){
   if(!req.headers.get('oai-authenticated-user-id'))return Response.redirect(url.origin+'/signin-with-chatgpt?return_to=%2Fdesk',302);
   return error('الدخول لصاحب الموقع فقط',403);
  }
  if(path==='/ui.js')return new Response('('+client.toString()+')('+JSON.stringify([topics,tools,countries,outcomes])+')',{headers:{...headers,'content-type':'text/javascript; charset=utf-8'}});
  if(path!=='/'&&path!=='/desk')return error('غير موجود',404);
  return new Response(html(path==='/desk'),{headers:{...headers,'content-type':'text/html;charset=utf-8'}});
 }
 if(path!=='/api'||req.method!=='POST'||req.headers.get('origin')!==url.origin||req.headers.get('content-type')!=='application/json')return error('طلب غير مسموح',403);
 const reader=req.body?.getReader();if(!reader)return error('طلب ناقص');
 let size=0,str='';const decoder=new TextDecoder();
 while(true){const {done,value}=await reader.read();if(done)break;if((size+=value.length)>6000){await reader.cancel();return error('رسالة طويلة',413)}str+=decoder.decode(value,{stream:true})}
 let b;try{b=JSON.parse(str+decoder.decode())}catch{return error('راجعي الرسالة')}
 const op=b?.op,admin=['list','reply','close','inspect'].includes(op);
 if(admin&&!owner)return error('الدخول لصاحب الموقع فقط',403);
 if(!admin&&(!['open','read','follow','erase'].includes(op)||typeof b.code!=='string'||!/^ST-[A-F0-9]{32}$/.test(b.code)))return error('راجعي رمز المتابعة');
 const db=env.DB,now=Date.now(),since=now-ttl;
 const sql=(q,...args)=>db.prepare(q).bind(...args);
 const proof=admin?'':await digest(b.code);
 const text=typeof b.text==='string'?b.text.trim():'';
 if(['open','reply','follow'].includes(op)&&(!text||text.length>600||/@|https?:|www\.|(?:[0-9٠-٩۰-۹][ .+()-]*){7}/i.test(text)))return error('اكتبي وصفًا قصيرًا بدون روابط أو أرقام تواصل أو بريد.');
 if(op==='list'){
  await sql('DELETE FROM tickets WHERE updated<=?',since).run();
  const rows=(await sql('SELECT id,topic,tool,market,experience,state,version,updated,created FROM tickets WHERE updated>? ORDER BY updated DESC LIMIT 500',since).all()).results;
  return out({rows});
 }
 if(op==='open'){
  if(!topics.includes(b.topic)||!tools.includes(b.tool)||!countries.includes(b.market)||!outcomes.includes(b.experience)||b.consent!==true)return error('راجعي الحقول والموافقة');
  await sql('DELETE FROM tickets WHERE updated<=?',since).run();
  const msg=JSON.stringify([{from:'المستخدمة',text,at:now}]);
  await sql("INSERT OR IGNORE INTO tickets(proof,topic,tool,market,experience,state,thread,created,updated) SELECT ?,?,?,?,?,'جديدة',?,?,? WHERE (SELECT count(*) FROM tickets WHERE created>?)<50 AND (SELECT count(*) FROM tickets)<500",proof,b.topic,b.tool,b.market,b.experience,msg,now,now,now-60000).run();
 }
 if(admin&&!Number.isSafeInteger(b.id))return error('رقم غير صالح');
 const r=await sql('SELECT '+fields+' FROM tickets WHERE '+(admin?'id':'proof')+'=? AND updated>?',admin?b.id:proof,since).first();
 if(!r)return op==='open'?error('الاستقبال مشغول، حاولي لاحقًا',429):error('الرمز غير صحيح أو انتهت مدة التذكرة',404);
 if(['inspect','read','open'].includes(op))return out(present(r));
 if(b.version!==r.version)return error('في تحديث جديد، افتحي التذكرة مرة تانية',409);
 if(op==='erase'){
  const res=await sql('DELETE FROM tickets WHERE id=? AND version=?',r.id,r.version).run();
  return res.meta.changes?out({removed:true}):error('حدّثي التذكرة',409);
 }
 const state=op==='close'?'مغلقة':op==='reply'?'تم الرد':'متابعة';
 const thread=JSON.parse(r.thread);
 if(op!=='close'){
  if(thread.length>=40||(!admin&&thread.length>=39))return error('التذكرة اكتملت، افتحي تذكرة جديدة');
  if(!admin&&thread.slice(-3).filter(m=>m.from==='المستخدمة').length===3)return error('استني رد الدعم قبل إضافة رسالة تانية');
  thread.push({from:admin?'الدعم':'المستخدمة',text,at:now});
 }
 const next=await sql('UPDATE tickets SET thread=?,state=?,updated=?,version=version+1 WHERE id=? AND version=? RETURNING '+fields,JSON.stringify(thread),state,now,r.id,r.version).first();
 return next?out(present(next)):error('حدّثي التذكرة',409);
 }catch{return error('تعذّر الاتصال بالدعم. احتفظي بالرمز وحاولي تاني.',503)}
}};
function html(admin){return `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ست البيت | مركز المساعدة</title><style>
*{box-sizing:border-box}body{margin:auto;max-width:820px;background:#fff5ef;color:#451231;font:17px/1.7 Tahoma,Arial,sans-serif;padding:20px 4% 65px}
header{background:radial-gradient(ellipse at top left,#a71956,transparent 68%),#360d2b;color:white;padding:25px;border-radius:24px}header b{color:#ffbbc7}h1{font-size:1.65rem;margin:6px 0}h2{font-size:1.2rem;margin:0 0 10px}p{margin:8px 0;overflow-wrap:anywhere}
article{background:white;padding:18px;border-radius:20px;box-shadow:0 6px 22px #6b19300d;margin:14px 0}label{display:block;font-weight:bold;margin:12px 0}button,input,select,textarea{font:inherit;color:inherit;max-width:100%;border-radius:12px;border:1px solid #ce9bb0;padding:10px}
input:not([type=checkbox]),select,textarea{width:100%;display:block;background:#fffbf9;font-weight:normal}input[type=checkbox]{width:20px;height:20px;vertical-align:middle}button{cursor:pointer;border:none;background:#f9e1e8;padding:10px 16px;margin:5px 0}button.primary,button[aria-pressed=true]{background:#961447;color:white}button:disabled{opacity:.6}
nav{display:flex;gap:6px;margin-top:15px;background:#f7e1e2;padding:4px;border-radius:18px}nav button{flex:1;margin:0}small{font-size:14px;color:#72304d}#notice{font-weight:bold;color:#921342}#messages p{white-space:pre-wrap;padding:12px;background:#fff4eb;border-radius:14px}#messages p.answer{background:#e5f5ef}#rows button{display:block;text-align:right;width:100%;background:white;border-right:5px solid #ce2863}#rows button.done{border-color:#30786b}#rows button.urgent{border-color:#bf331b;background:#ffede4}
a{color:#8e1041}#secret{font-family:monospace;font-size:14px}#summary{font-weight:bold}details{margin-top:14px}summary{cursor:pointer} [hidden]{display:none!important}
</style><header><b>ست البيت　/　${admin?'إدارة الدعم':'مركز المساعدة'}</b><h1>${admin?'صندوق التذاكر':'نقدر نساعدك في إيه؟'}</h1>${admin?'المؤشرات تخص التذاكر النشطة والمغلقة المتاحة فقط.':'ابعتيلنا المشكلة وارجعي بالرمز عشان تشوفي الرد.'}</header>
${admin?`<article><button id="reload">تحديث الصندوق</button><p id="summary"></p><label>عرض<select id="filter"><option>الكل</option><option>بانتظارنا</option><option>عاجلة</option><option>تم الرد</option><option>مغلقة</option></select></label><label>البلد<select id="region"></select></label><p id="stats"></p></article>`:`<nav><button id="new" aria-pressed="true">تذكرة جديدة</button><button id="track" aria-pressed="false">متابعة الرد</button></nav>
<article id="create"><label>الأداة<select id="tool"></select></label><label>محتاجة إيه؟<select id="topic"></select></label>
<label>وصف المشكلة<textarea id="body" rows="4" maxlength="600" placeholder="مثلاً اخترت الوجبات ولما رجعت ما لقيتش القائمة"></textarea></label>
<small>بدون اسم أو رقم موبايل أو عنوان أو أكواد أو بيانات صحية أو مالية. مش هنطلب منك تحويل فلوس.</small>
<details><summary>ساعدينا نحسّن التجربة (اختياري)</summary><label>البلد<select id="market"></select></label><label>وصلتِ لفين؟<select id="experience"></select></label></details>
<label><input type="checkbox" id="agree"> موافقة على إرسال المدخلات المعروضة لفريق الدعم وتخزينها للرد وتحسين الخدمة.</label>
<p>التذكرة بتنتهي بعد ٣٠ يوم من آخر تحديث. بتتمسح عند أول فتح للصندوق أو إنشاء تذكرة بعدها. تقدري تمسحيها قبل كده بالرمز.</p>
<button class="primary" id="open">إرسال التذكرة</button></article>
<article id="lookup" hidden><label>رمز المتابعة<input dir="ltr" id="secret" autocomplete="off" spellcheck="false" placeholder="ST-…" maxlength="40"></label>
<p>احتفظي بالرمز في مكان خاص. اللي معاه الرمز يقدر يقرأ التذكرة ويرد ويمسحها. لو ضاع مش هنقدر نسترجعه. ارجعي هنا لمراجعة الرد، مفيش إشعار تلقائي.</p>
<button id="copy">نسخ الرمز</button> <button class="primary" id="read">عرض آخر رد</button></article>`}
<p role="status" tabindex="-1" id="notice"></p>
<article id="thread" hidden><h2 id="title"></h2><div id="messages"></div>
<label>${admin?'الرد':'إضافة متابعة'}<textarea maxlength="600" rows="3" id="reply"></textarea></label>
<button class="primary" id="send">إرسال الرد</button> <button id="end">${admin?'إغلاق التذكرة':'مسح التذكرة نهائيًا'}</button></article>
${admin?'<div id="rows"></div>':'<a href="https://mahmoud2590698-gif.github.io/set-elbeit/">الرجوع لست البيت</a>'}
<script src="/ui.js"></script></html>`}
function client([topics,tools,countries,outcomes]){
 const el=id=>document.getElementById(id),admin=!!el('rows'),val=id=>el(id).value;
 const opts=(id,arr)=>arr.forEach(x=>el(id).add(new Option(x,x)));
 const say=s=>{el('notice').textContent=s;if(s)el('notice').focus()};
 const date=n=>new Date(n).toLocaleString('ar-EG');
 let ticket=null,rows=[],busy=false;
 function hide(){ticket=null;el('thread').hidden=true;el('messages').replaceChildren();el('reply').value='';say('')}
 function mode(create){hide();el('create').hidden=!create;el('lookup').hidden=create;el('new').setAttribute('aria-pressed',String(create));el('track').setAttribute('aria-pressed',String(!create))}
 async function api(op,payload={}){
  const resp=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,...payload})});
  const data=await resp.json();if(!resp.ok)throw Error(data.error);return data;
 }
 async function run(fn){
  if(busy)return;busy=true;
  document.querySelectorAll('input,select,textarea,button').forEach(x=>x.disabled=true);
  try{await fn()}catch(e){say(e instanceof SyntaxError||e instanceof TypeError?'تعذّر الاتصال، حاولي تاني.':e.message)}
  finally{busy=false;document.querySelectorAll('input,select,textarea,button').forEach(x=>x.disabled=false)}
 }
 function display(t){
  ticket=t;el('thread').hidden=false;el('title').textContent='#'+t.id+' · '+t.tool+' · '+t.topic+' · '+t.state;
  el('reply').value='';el('messages').replaceChildren();
  for(const m of t.thread){const p=document.createElement('p');p.textContent=m.from+' · '+date(m.at)+'\n'+m.text;if(m.from==='الدعم')p.className='answer';el('messages').append(p)}
  say(admin?'التذكرة المحددة': 'تم فتح التذكرة. احفظي الرمز الخاص بيها.');
 }
 const pending=r=>['جديدة','متابعة'].includes(r.state),urgent=r=>pending(r)&&topics.slice(1,4).includes(r.topic);
 function render(){
  const group=rows.filter(r=>val('region')==='كل البلدان'||r.market===val('region'));
  const shown=group.filter(r=>val('filter')==='الكل'||(val('filter')==='بانتظارنا'?pending(r):val('filter')==='عاجلة'?urgent(r):r.state===val('filter')));
  el('summary').textContent='الإجمالي '+group.length+'　بانتظارنا '+group.filter(pending).length+'　عاجلة '+group.filter(urgent).length;
  el('stats').textContent='بلاغات توقّف قبل النتيجة '+group.filter(r=>r.experience===outcomes[1]).length+'　أسئلة الباقات '+group.filter(r=>r.topic===topics[5]).length;
  el('rows').replaceChildren();
  if(!shown.length)el('rows').textContent='لا توجد تذاكر في الاختيار ده';
  for(const r of shown.sort((a,b)=>Number(urgent(b))-Number(urgent(a))||Number(pending(b))-Number(pending(a))||a.updated-b.updated)){
   const btn=document.createElement('button');btn.textContent=['#'+r.id,r.state,r.topic,r.tool,r.market,r.experience,date(r.updated)].join(' · ');btn.className=urgent(r)?'urgent':pending(r)?'':'done';
   btn.onclick=()=>run(async()=>{hide();display(await api('inspect',{id:r.id}))});el('rows').append(btn)
  }
 }
 async function refresh(){rows=(await api('list')).rows;render()}
 const code=()=>val('secret').trim().toUpperCase();
 if(admin){
  opts('region',['كل البلدان',...countries]);el('region').onchange=el('filter').onchange=()=>{hide();render()};
  el('reload').onclick=()=>run(async()=>{hide();await refresh()});run(refresh)
 }else{
  opts('topic',topics);opts('tool',tools);el('tool').selectedIndex=tools.length-1;opts('market',countries);opts('experience',outcomes);
  el('new').onclick=()=>mode(true);el('track').onclick=()=>mode(false);
  el('secret').oninput=hide;
  el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(code());say('تم نسخ الرمز')}catch{el('secret').select();say('انسخي الرمز المحدد يدويًا')}};
  el('read').onclick=()=>run(async()=>{hide();display(await api('read',{code:code()}))});
  el('open').onclick=()=>run(async()=>{
   if(!val('body').trim()||!el('agree').checked)return say('اكتبي المشكلة وراجعي الموافقة.');
   if(code()&&!confirm('حفظتي الرمز السابق؟ هيظهر مكانه رمز جديد.'))return;
   const key='ST-'+crypto.randomUUID().replaceAll('-','').toUpperCase();
   const data={code:key,text:val('body'),topic:val('topic'),tool:val('tool'),market:val('market'),experience:val('experience'),consent:true};
   let result;
   try{result=await api('open',data)}catch(e){
    if(e instanceof TypeError||e instanceof SyntaxError){mode(false);el('secret').value=key;say('الاتصال انقطع. احفظي الرمز وجربي عرض آخر رد للتأكد من وصول التذكرة.');return}
    throw e
   }
   mode(false);el('secret').value=key;el('body').value='';el('agree').checked=false;el('market').selectedIndex=el('experience').selectedIndex=0;display(result);
   el('lookup').scrollIntoView()
  })
 }
 const target=()=>({version:ticket.version,...(admin?{id:ticket.id}:{code:code()})});
 el('send').onclick=()=>run(async()=>{display(await api(admin?'reply':'follow',{...target(),text:val('reply')}));say('تم إرسال الرد');if(admin)await refresh()});
 el('end').onclick=()=>run(async()=>{
  if(!confirm(admin?'إغلاق التذكرة؟':'مسح التذكرة وكل الردود نهائيًا؟'))return;
  if(admin){display(await api('close',target()));await refresh()}else{await api('erase',target());hide();el('secret').value='';say('تم مسح التذكرة')}
 });
}
