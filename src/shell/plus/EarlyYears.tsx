import React,{useState,useEffect} from 'react';
import type {ActionProps} from './Household';
import {visits,milestones,visitDate,weekLinks,weekNotes} from './early-years.mjs';
import {localDay} from './shelf.mjs';
import {western} from './household.mjs';
import {addAlarms,cancelAlarm,readAlarms} from './reminderStore';
import {calendar} from './schedules.mjs';
import {download} from './mediaStore';
const link=(url:string,title:string)=><a target="_blank" rel="noopener noreferrer" href={url}>{title}</a>;
export default function EarlyYears({id,values}:ActionProps){
 const [week,pick]=useState(''),[date,select]=useState(''),[msg,say]=useState('');
 const [saved,refresh]=useState(readAlarms);
 useEffect(()=>{const update=()=>refresh(readAlarms());window.addEventListener('seb-reminders-changed',update);return()=>window.removeEventListener('seb-reminders-changed',update)},[]);
 if(id===481){
  const w=Number(week||western(values.week)||4),index=w-4;
  return <section className="seb-plus" data-early={id}><h2>دليل أسبوع الحمل</h2>
   <label className="set-field">الأسبوع<select value={week} onChange={e=>pick(e.target.value)}>
   <option value="">حسب الدفتر أو بدءًا من الأسبوع الرابع</option>{weekNotes.map((_,i)=><option key={i}>{i+4}</option>)}</select></label>
   {weekNotes[index]?<article data-spot><h3>الأسبوع {w}</h3><p>{weekNotes[index]}</p>{link(weekLinks[index],'دليل NHS للأسبوع '+w)}</article>:<p role="status">الدليل يغطي الأسابيع ٤ إلى ٤١ فقط. راجعي فريق المتابعة خارج هذا النطاق.</p>}
   <small>معلومات عامة من الدليل البريطاني، راجعنا المصادر في ٢٩ ديسمبر ٢٠٢٦. مواعيد المتابعة يحددها فريقك الطبي.</small>
   </section>
 }
 const today=localDay(),birth=id===181?values.birth:date;
 const valid=birth&&birth<=today&&visitDate(birth,0);
 function remind(at:string,file=false){
  try{
   const item={id,at,uid:crypto.randomUUID(),repeat:'once',label:'مراجعة موعد المتابعة'};
   if(file){download(new Blob([calendar([item])],{type:'text/calendar'}),'visit.ics');say('استوردي الموعد في التقويم وتحققي من التنبيه فيه.');return}
   say(addAlarms([item])?'حُفظ تذكير عام على هذا الجهاز.':'التنبيه مؤقت حتى إغلاق الصفحة.');
  }catch(e){say((e as Error).message)}
 }
 return <section className="seb-plus" data-early={id}>
 <h2>مراجعة كارت التطعيم • مصر</h2>
 <p>{link('https://www.cairo.gov.eg/media/huyjine2/tateem.pdf','جدول وزارة الصحة المصرية')} • {link('https://www.unicef.org/egypt/ar/polio-egypt','يونيسف مصر')} • مراجعة المصدر ٢٩ ديسمبر ٢٠٢٦.</p>
 <p>طابقي المواعيد مع الكارت والوحدة الصحية قبل تفعيل التذكير. التاريخ المحسوب للمراجعة فقط، ولا يُثبت أخذ الجرعة. عند تأخر جرعة اسألي الوحدة عن موعد التعويض. انتبهي لجرعة كبدي ب خلال أول ٢٤ ساعة من الولادة.</p>
 {id===163?<label className="set-field">تاريخ الميلاد لحساب المواعيد<input type="date" max={today} value={date} onChange={e=>{select(e.target.value);say('')}}/></label>:<p>أدخلي تاريخ الميلاد في دفتر التطعيمات لحساب المواعيد.</p>}
 {birth&&!valid&&<p role="alert">راجعي تاريخ الميلاد. لا يقبل تاريخًا مستقبليًا.</p>}
 {id===163&&<p>أمثلة المعالم حسب CDC لما يفعله معظم الأطفال عند العمر المذكور. إذا فقد الطفل مهارة أو قلقتِ بشأن نموه فتواصلي مع طبيبه.</p>}
 <small>التنبيه المحلي يتطلب فتح التطبيق. استخدمي ملف التقويم للتذكير خارج التطبيق. تغيير الميلاد لا يحذف المواعيد السابقة تلقائيًا.</small>
 <p role="status">{msg}</p>
 <div className="seb-plus-grid">{visits.map(([m,v,example],i)=>{
  if(!v&&id===181)return null;
  const day=valid?visitDate(birth,m):'',at=day+'T09:00';
  return <article key={m} data-spot><h3>{m?m+' شهر':'الميلاد'} {day&&<bdi>{day}</bdi>}</h3>{v&&<p>{v}</p>}
  {example&&id===163&&<p>{example} {link(milestones[i-1],'مرجع النمو')}</p>}
  {day&&m!==0&&Date.parse(at)>Date.now()&&<div className="seb-actions">
   <button className="seb-btn" type="button" onClick={()=>remind(at)}>تذكير ٩ صباحًا</button>
   <button className="seb-btn" type="button" onClick={()=>remind(at,true)}>ملف تقويم</button>
  </div>}</article>
 })}</div>
 {saved.filter(a=>a.id===id).map(a=><p key={a.uid}><bdi>{a.at}</bdi> <button type="button" className="seb-btn" onClick={()=>{cancelAlarm(a.uid);say('أُلغي التذكير المحلي. احذفي النسخة المستوردة من تقويمك منفصلة.')}}>إلغاء التذكير</button></p>)}
 </section>
}
