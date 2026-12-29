import RoomLedger from './RoomLedger';
import React,{useEffect,useState,useRef} from 'react';
import type {ActionProps} from './Household';
import {layouts,moderated,entry} from './room-model.mjs';
type Row={subject:string;detail:string;author:string;pending:boolean;mine:boolean;no:number;rev:number};
type State={host:boolean;people:number;until:number;rows:Row[]};
type Auth={key:string;code:string};
const messages:Record<number,string>={400:'راجعي المدخلات ورمز الغرفة.',403:'لا تملكين صلاحية هذا الإجراء.',404:'الغرفة غير موجودة أو انتهت. راجعي رقم الأداة والرمز.',409:'اسم مستخدم أو تعديل متزامن. ألغِي التعديل وراجعي أحدث نسخة.',429:'بلغت الغرفة أو الطلبات حد السعة.'};
export default function FamilyRoom({id,values,apply}:ActionProps){
 const [title,one,two]=layouts[id],options=two.split('|'),supervised=moderated.includes(id);
 const [alias,name]=useState(''),[invite,code]=useState(''),[auth,session]=useState<Auth|null>(null),[view,set]=useState<State|null>(null);
 const [subject,first]=useState(''),[detail,second]=useState(''),[draft,edit]=useState<Row|null>(null);
 const [err,warn]=useState(''),[busy,lock]=useState(false),[offline,network]=useState(false);
 const sequence=useRef(0);
 const [supported,enable]=useState(false);
 useEffect(()=>{
  if(location.hostname.endsWith('.github.io'))return;
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),4500);
  fetch('/api/family-room',{method:'HEAD',credentials:'omit',cache:'no-store',redirect:'error',signal:controller.signal})
   .then(r=>{if(r.status===204&&r.headers.get('X-Family-Room')==='1')enable(true)})
   .catch(()=>{}).finally(()=>clearTimeout(timer));
  return ()=>{controller.abort();clearTimeout(timer)};
 },[]);
 function clear(){first('');second('');edit(null)}
 function close(){session(null);set(null);clear();code('');warn('');network(false)}
 async function request(action:string,extra:Record<string,unknown>={}){
  const read=action==='read';
  if(busy&&!read)return;
  if(!read){lock(true);warn('')}
  const n=++sequence.current;
  try{
   if(action==='put')entry(id,subject,detail);
   const response=await fetch('/api/family-room',{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,action,...auth,...extra}),signal:AbortSignal.timeout(8000)});
   if(n!==sequence.current)return;
   if(!response.headers.get('content-type')?.includes('application/json'))throw Error('خدمة الغرف غير مفعلة على هذه الاستضافة. يظل الدفتر المحلي متاحًا.');
   if(!response.ok){
    if(read&&(response.status===404||response.status===403))close();
    throw Error(messages[response.status]||'تعذر إتمام الطلب.');
   }
   const data=await response.json();if(n!==sequence.current)return;
   network(false);
   if(action==='create'||action==='join'){session(data);code('')}
   else if(action==='leave')close();
   else{set(data);if(action==='put')clear()}
  }catch(e){
   if(n!==sequence.current)return;
   if(read)network(true);
   const message=(e as Error).message;
   if(!read||/[\u0600-\u06ff]/.test(message))warn(/[\u0600-\u06ff]/.test(message)?message:'تعذر الاتصال بخدمة الغرف. تحققي من الشبكة والاستضافة.');
  }finally{if(!read)lock(false)}
 }
 useEffect(()=>{
  if(!auth||busy)return;
  let stopped=false,timer:number;
  async function refresh(){if(!document.hidden)await request('read');if(!stopped)timer=window.setTimeout(refresh,2500)}
  void refresh();return ()=>{stopped=true;clearTimeout(timer)};
 },[auth,busy]);
 useEffect(()=>()=>{sequence.current++},[]);
 const button=(text:string,fn:()=>void,disabled=false)=><button type="button" className="seb-btn" disabled={busy||disabled} onClick={fn}>{text}</button>;
 if(!supported)return null;
 const rows=view?.rows.slice()||[];
 if(id===581)rows.sort((a,b)=>a.subject.localeCompare(b.subject));
 if(id===551)rows.sort((a,b)=>+b.detail-+a.detail);
 if(id===808)rows.sort((a,b)=>+a.subject-+b.subject);
 return <details className="seb-plus" data-room={id} style={{overflowWrap:'anywhere'}}><summary>غرفة مؤقتة • {title}</summary>
 <p>تعمل على استضافة تدعم الغرف. المحتوى في ذاكرة الخادم لمدة ساعة كحد أقصى. لا نرسل دفتر الأداة. كل من لديه الرمز يمكنه الدخول وقراءة المنشور. شاركيه مع أشخاص موثوقين فقط.</p>
 <p>استخدمي اسمًا مستعارًا وتجنبي بيانات الاتصال والصحة والمال. الأسماء غير موثّقة. {supervised?'تراجع صاحبة الغرفة مشاركات الأعضاء قبل عرضها.':'يرى الأعضاء المشاركات مباشرة.'} التحديث أثناء فتح الصفحة، دون ضمان وصول التنبيه أو الاستجابة في الطوارئ.</p>
 {!auth?<><label className="set-field">اسم مستعار<input value={alias} maxLength={24} onChange={e=>name(e.target.value)}/></label>
 {button('إنشاء غرفة',()=>request('create',{name:alias}),!alias.trim())}
 <label className="set-field">أو أدخلي رمز صاحبة الغرفة<input dir="ltr" autoComplete="off" value={invite} onChange={e=>code(e.target.value.trim())}/></label>
 {button('دخول الغرفة',()=>request('join',{name:alias,code:invite}),!alias.trim()||!invite)}</>:<>
 {view?.host&&<label className="set-field">رمز خاص • أرسليه لمن تختارين داخل نفس الأداة<input data-code readOnly dir="ltr" onFocus={e=>e.target.select()} value={auth.code}/></label>}
 {view&&<p data-people>{view.people} عضويات • تنتهي {new Date(view.until).toLocaleTimeString('ar-EG')}</p>}
 {offline&&<p role="alert">الاتصال منقطع، آخر عرض قديم.</p>}
 <div className="seb-plus-grid"><label className="set-field">{one}<input data-subject disabled={busy} type={id===581?'date':'text'} maxLength={80} value={subject} onChange={e=>first(e.target.value)}/></label>
 <label className="set-field">{options.length>1?'الحالة':two}{options.length>1?<select data-detail disabled={busy} value={detail} onChange={e=>second(e.target.value)}><option value="">اختاري</option>{options.map((s:string)=><option key={s}>{s}</option>)}</select>:<input data-detail disabled={busy} maxLength={480} value={detail} onChange={e=>second(e.target.value)}/>}</label></div>
 <div className="seb-actions">{button(draft?'حفظ التعديل':'إرسال للغرفة',()=>request('put',{subject,detail,no:draft?.no,rev:draft?.rev}),!view||offline)}
 {draft&&button('إلغاء التعديل',clear)}
 {button(view?.host?'إنهاء الغرفة للجميع':'مغادرة الغرفة',()=>request('leave'))}</div>
 {(id===59||id===461)&&<RoomLedger id={id} values={values} apply={apply} rows={rows} offline={offline}/>}
 {id===81&&<p data-sums>{Array.from(new Set(rows.map(r=>r.subject))).map(k=>k+' × '+Math.round(rows.filter(r=>r.subject===k).reduce((v,x)=>v+Number(x.detail),0)*1000)/1000).join(' • ')}</p>}
 {rows.map(r=><article data-spot key={r.no} style={id===581?{borderInlineStart:'5px solid hsl('+r.author.split('').reduce((s,c)=>s+c.charCodeAt(0),0)%360+' 55% 43%)',paddingInlineStart:10}:undefined}>
  <h3>{r.subject}</h3><p>{r.detail}</p><small>{r.author}{r.pending?' • بانتظار المراجعة':''}</small>
  <div className="seb-actions">
   {r.pending&&view?.host&&button('اعتماد',()=>request('approve',{no:r.no,rev:r.rev}))}
   {(r.mine||id===584)&&button('تعديل المشاركة',()=>{edit(r);first(r.subject);second(r.detail)})}
   {(view?.host||r.mine)&&button('حذف المشاركة',()=>request('remove',{no:r.no,rev:r.rev}))}
  </div></article>)}
 </>}
 <p role="status">{err}</p>
 </details>
}
