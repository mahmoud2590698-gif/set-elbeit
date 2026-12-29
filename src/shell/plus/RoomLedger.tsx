import React,{useEffect,useRef,useState} from 'react';
import type {ActionProps} from './Household';
import {run} from '../../tool-engine.mjs';
type Event={no:number;rev:number;author:string;subject:string;detail:string};
const split=(s:string)=>(s||'').split('\n').filter(r=>r.trim()).map(r=>r.split('|').map(v=>v.trim()));
const medication=' • متابعة الدواء — ';
export default function RoomLedger({id,values,apply,rows,offline}:Pick<ActionProps,'id'|'values'|'apply'>&{rows:Event[];offline:boolean}){
 const [sync,toggle]=useState(false),[message,say]=useState('');
 const seen=useRef(new Set<string>());
 useEffect(()=>{
  if(id!==59||!sync||offline)return;
  const pending=rows.filter(r=>!seen.current.has(r.no+'/'+r.rev));
  if(!pending.length)return;
  try{
   const updates=split(values.updates);
   for(const r of pending){
    if((r.author+r.subject).includes('|'))throw Error('راجعي اسم المشاركة والصنف. الفاصل العمودي غير مسموح.');
    updates.push([r.author,r.subject,r.detail==='ناقص'?'ناقص':'اشتريت']);
   }
   const next={...values,stock:values.stock?.trim()?values.stock:pending[0].subject+' | '+(pending[0].detail==='ناقص'?'ناقص':'في البيت'),updates:updates.map(r=>r.join(' | ')).join('\n')};
   run(59,next);
   pending.forEach(r=>seen.current.add(r.no+'/'+r.rev));
   apply(next);say('أضفنا '+pending.length+' تحديث للجرد. احفظي المسودة للاحتفاظ بها.');
  }catch{toggle(false);say('تعذر الدمج. راجعي اكتمال الجرد والفواصل وحد ١٠٠ تحديث. لم نغير المدخلات.')}
 },[sync,rows,offline,values,id,apply]);
 if(id===59)return <div data-inventory>
  <label><input type="checkbox" checked={sync} onChange={e=>toggle(e.target.checked)}/>استقبال تحديثات الغرفة في الجرد</label>
  <p>يضيف الموجود ثم الجديد أثناء فتح الصفحة. التعديل يُضاف كتحديث، والحذف من الغرفة لا يمسح السجل المحلي. لإرسال صنف استخدمي نموذج الغرفة.</p>
  <p role="status">{message}</p></div>;
 const visits=split(values.rows);
 function record(index:number,status:string){
  const copy=visits.map(r=>r.slice());
  const row=copy[index];
  if(row.length!==4||!row[3])return say('أكملي بيانات الزيارة أولًا.');
  row[3]=row[3].split(medication)[0]+medication+status;
  const next={...values,rows:copy.map(r=>r.join(' | ')).join('\n')};
  try{run(461,next);apply(next);say('حدّثنا اللوحة المحلية. احفظي المسودة للاحتفاظ بالتحديث.')}
  catch{say('راجعي التواريخ وباقي حقول اللوحة أولًا.')}
 }
 return <div data-visits><h3>ربط حالة الأدوية بلوحتي</h3>
 <p>اختاري الزيارة محليًا لكل رسالة. أسماء الوالدين ومحتوى اللوحة لا تُرسل للغرفة.</p>
 {rows.filter(r=>r.detail.includes('الأدوية')).map(r=><article key={r.no}>
 <p>{r.subject} · {r.detail} · {r.author}</p>
 {visits.map(([name,day],i)=><button type="button" key={i} disabled={offline} onClick={()=>record(i,r.detail)}>تطبيق على {name} · {day}</button>)}
 {!visits.length&&<p>سجّلي زيارة في اللوحة أولًا.</p>}</article>)}
 <p role="status">{message}</p></div>
}
