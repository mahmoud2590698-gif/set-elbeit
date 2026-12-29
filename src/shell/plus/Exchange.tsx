import {sharingFetch} from './sharing';
import {Delivery,SendOrder,boxFor} from './MenuInbox';
import React,{useState} from 'react';
import {CopyButton,useHashQuery} from '../../ui';
import {num,round} from './household.mjs';
import {encode,decode,issue,namesFor,safeTicket,reply,review,inbox,titles} from './exchange.mjs';
import type {ActionProps} from './Household';

function Card({t}:{t:any}){
  return <article data-invitation className="seb-invitation" dir="rtl">
    <span>{titles[t.tool]}</span>
    <h2>{t.title||t.to}</h2>
    {t.tool===635&&<>
      <p>إلى {t.to}</p><p>نسعد بمشاركتكم فرحتنا</p>
      <strong><bdi>{t.when.replace('T',' · ')}</bdi></strong><p>{t.place}</p>
    </>}
    {t.tool===582&&<strong>{t.zone}</strong>}
    {t.tool===683&&<><p>{t.to} · استلام الطلبات حتى <bdi>{t.when.replace('T',' ')}</bdi> بتوقيت {t.zone}</p>
      <p>الطلب للمراجعة ويحتاج تأكيد صاحبة المنيو. لا دفع هنا.</p></>}
    {t.order&&<p>مرجع الطلب · {t.order}</p>}
  </article>;
}

function ReplyForm({t}:{t:any}){
  const [a,write]=useState<Record<string,string>>({}),[code,setCode]=useState(''),[msg,say]=useState('');
  function put(k:string,s:string){write({...a,[k]:s});setCode('');say('')}
  function prepare(){
    try{
      const response=reply(t,a);setCode('SEB1.'+encode(response));say('');
    }catch(e:any){say(e.message)}
  }
  const picker=(k:string,label:string,options:string[])=><label key={k} className="set-field">{label}
    <select aria-label={label} value={a[k]||''} onChange={e=>put(k,e.target.value)}>
      <option value="">اختاري الرد</option>{options.map(s=><option key={s}>{s}</option>)}
    </select>
  </label>;
  return <main className="seb-shell" dir="rtl"><div className="seb-guest seb-plus" data-guest={t.tool}>
    <Card t={t}/>
    {t.tool===635&&<>
      {picker('answer','تأكيد الحضور',['سيحضر','لا'])}
      {a.answer==='سيحضر'&&<label className="set-field">عدد المرافقين دون صاحب الدعوة
        <input type="number" min={0} max={20} value={a.count??''} onChange={e=>put('count',e.target.value)}/></label>}
    </>}
    {t.tool===582&&t.choices.map(([id,d,b,e],i)=>picker('v'+i,[id,d,b,'إلى',e].join(' · '),['نعم','ربما','لا']))}
    {t.tool===683&&<>
      {t.menu.map(([id,label,price],i)=><label key={id} className="set-field">{label} · سعر الوحدة {price}
        <input type="number" min={0} max={1000} value={a['q'+i]??''} placeholder="0" onChange={e=>put('q'+i,e.target.value||'0')}/>
      </label>)}
      <p>إجمالي الأصناف قبل التأكيد {round(t.menu.reduce((s,r,i)=>s+num(r[2])*num(a['q'+i]),0))}</p>
    </>}
    {t.tool===687&&picker('score','التقييم من خمسة',['1','2','3','4','5'])}
    {t.order&&<label className="set-field">رأيك عن الطلب في سطر واحد<input maxLength={500} value={a.words||''} onChange={e=>put('words',e.target.value)}/></label>}
    <p>استخدمي اسمًا مستعارًا وتجنبي أي بيانات حساسة. في حالة الرد اليدوي انسخي الرمز وأعيديه لمن أرسل لك الرابط في محادثة خاصة.</p>
    {t.tool===683&&<SendOrder ticket={t} fields={a}/>}
    <button className="seb-btn primary" onClick={prepare}>تجهيز الرد</button>
    {code&&<article><label className="set-field">رمز الرد<textarea readOnly data-answer dir="ltr" value={code} onFocus={e=>e.target.select()}/></label>
      <CopyButton text={code} label="نسخ رمز الرد"/>
      <p>الرمز يحمل تفاصيل الرد. أرسليه بنفسك فقط لو لم ترسلي الطلب مباشرة.</p></article>}
    <p role="status">{msg}</p>
  </div></main>;
}
export function Guest(){
  const key=useHashQuery().get('card');
  let ticket;
  try{ticket=safeTicket(decode(key))}catch{return <main className="seb-guest seb-plus" dir="rtl"><h1>الرابط غير صالح أو ناقص</h1><p>اطلبي نسخة كاملة من صاحب الدعوة.</p></main>}
  return <ReplyForm t={ticket} key={key}/>;
}
export default function Exchange({id,values:v,apply}:ActionProps){
  const [msg,say]=useState(''),[code,write]=useState(''),[result,inspect]=useState<{stamp:string;lines:string[]}>(),[current,choose]=useState('');
  const [,refresh]=useState(0);
  const [direct,enable]=useState<boolean|null>(id===683?null:false);
  React.useEffect(()=>{
    if(id!==683)return;
    sharingFetch('/api/menu',{method:'HEAD',cache:'no-store',credentials:'omit',redirect:'error'}).then(r=>enable(r.status===204&&r.headers.get('X-Menu')==='1')).catch(()=>enable(false));
  },[id]);
  const state=JSON.stringify([v,code]);
  const names=namesFor(id,v),who=[582,635].includes(id)?v.receiver:v.sendTo;
  let received;
  try{received=inbox(v)}catch(e:any){return <p role="alert">{e.message}</p>}
  const cards=received.filter(q=>q.ticket.tool===id);
  const t=cards.find(c=>c.ticket.ticket===current&&!c.done)?.ticket;
  const box=t&&id===683?boxFor(t.ticket):null;
  const link=t?location.origin+location.pathname+'#/guest?card='+encode(t)+(box?'&box='+box.invite:''):'';
  function set(k:string,x:string){say('');choose('');apply({...v,[k]:x})}
  const input=(k:string,title:string,type='text')=><label className="set-field">{title}
    <input type={type} value={v[k]||''} maxLength={100} onChange={e=>set(k,e.target.value)}/>
  </label>;
  function make(){
    choose('');say('');
    try{
      const {ticket,values}=issue(id,v,who);apply(values);choose(ticket.ticket);
    }catch(e:any){say(e.message)}
  }
  function receive(confirm:boolean){
    say('');
    try{
      const checked=review(id,v,code);
      if(confirm&&result?.stamp===state&&JSON.stringify(result.lines)===JSON.stringify(checked.summary)){
        apply(checked.values);inspect(undefined);write('');choose('');say('أُضيف الرد إلى النموذج. احفظي السجل المحدّث قبل المغادرة.');
      }else inspect({stamp:state,lines:checked.summary});
    }catch(e:any){inspect(undefined);say(e.message)}
  }
  return <section className="seb-plus" data-exchange={id}>
    <h2>{titles[id]} برابط خاص بالمستلم</h2>
    <p>يُقرأ محتوى الرابط على جهاز من يفتحه. يمكن لأي شخص معه نسخه أو الرد به. تجنبي البيانات الخاصة، وأرسليه بنفسك بعد المراجعة. لا تُضمَّن قائمة الأشخاص أو الردود السابقة.</p>
    {id===635&&<div className="seb-plus-grid">
      {input('partyTitle','عنوان المناسبة')}{input('partyDate','موعد الفرح','datetime-local')}{input('partyPlace','مكان الاحتفال العام')}
    </div>}
    {[582,635].includes(id)?<label className="set-field">المستلم من السجل<select aria-label="المستلم من السجل" value={v.receiver||''} onChange={e=>set('receiver',e.target.value)}>
      <option value="">اختاري بعد إضافة الأسماء</option>{names.map((n,i)=><option key={i}>{n}</option>)}</select></label>:
      input('sendTo','اسم مستعار للمستلمة')}
    {[687,731].includes(id)&&input('orderRef','مرجع الطلب')}
    {id===683&&<p>أدخلي المنيو ووقت القفل أولًا. يراجع التطبيق المهلة عند إنشاء الرد وعند إدخاله. يحدّد وقت الاستلام على جهازك ترتيب التخصيص. السعة والتأكيد عند صاحبة الطلب.</p>}
    {id===683&&direct===null&&<p role="status" data-menu-wait>جارٍ التحقق من خدمة الطلبات…</p>}
    {id===683&&direct===false&&<p role="status" data-menu-local>استقبال طلب العميلة المباشر يحتاج خادمًا مستضافًا، وهو غير متاح على هذه النسخة. رابط المراجعة المحلي يعمل على جهازك.</p>}
    <p>إصدار رابط جديد لنفس المستلم والطلب يلغي قبول الرد بالرابط السابق. استخدمي زر الحفظ المحلي أسفل الأداة قبل المغادرة لتستطيعي استعادة السجل عند وصول الرد.</p>
    <button type="button" className="seb-btn" onClick={make}>إنشاء رابط للمراجعة</button>
    {t&&<>
      <Card t={t}/>
      {t.choices&&<p>{t.choices.map(r=>r.join(' · ')).join('، ')}</p>}
      {t.menu&&<p>{t.menu.map(r=>r.join(' · ')).join('، ')}</p>}
      {id===683&&direct&&<Delivery key={t.ticket} ticket={t} box={box} update={()=>refresh(n=>n+1)} receive={s=>{inspect(undefined);write(s)}}/>}
      <label className="set-field">رابط المستلم<textarea readOnly value={link} data-share-url dir="ltr" rows={3} onFocus={e=>e.target.select()}/></label>
      <div className="seb-actions">
        <CopyButton text={link} label="نسخ رابط المستلم"/>
        <a className="seb-btn" href={link} target="_blank" rel="noreferrer">معاينة صفحة المستلم</a>
      </div>
    </>}
    {!!cards.length&&<details><summary>روابط السجل ({cards.length})</summary>
      {cards.map(({ticket:q,done})=><p key={q.ticket}>{q.to} · {q.order||q.title||q.zone} · {done?'أُدرج الرد':
        <button type="button" className="seb-btn" onClick={()=>choose(q.ticket)}>عرض الرابط</button>}</p>)}
    </details>}
    <h3>استقبال الرد على هذا الجهاز</h3>
    <p>استعيدِي المسودة إن غادرتِ الأداة. راجعي الرد مع صاحبه قبل تسجيله. لا يثبت الرمز هوية المرسل. الرد المحدَّث يحل محل الاختيار السابق لنفس المستلم في الدعوات والاستطلاعات.</p>
    <label className="set-field">الصقي رمز الرد<textarea data-receive dir="ltr" maxLength={8050} value={code} onChange={e=>{inspect(undefined);say('');write(e.target.value)}}/></label>
    <button className="seb-btn" onClick={()=>receive(false)}>مراجعة الرد</button>
    {result?.stamp===state&&<article data-reply-preview>
      {result.lines.map((s,i)=><p key={i}>{s}</p>)}
      <button className="seb-btn primary" onClick={()=>receive(true)}>إدراج الرد في السجل</button>
    </article>}
    <p role="status">{msg}</p>
  </section>;
}
