import React,{useState} from 'react';
import type {ActionProps} from './Household';
import {cards} from './health-shelf.mjs';
import {download} from './mediaStore';
type Card=[string,string,string];
export default function HealthShelf({id}:ActionProps){
 const all:Card[]=cards[id],speech=id===851||id===855;
 const [choice,select]=useState(-1),[saved,keep]=useState<number[]>([]);
 const title=id===866?'ادعاءات محددة وردود موثقة':speech?'محطات اللغة والتواصل':id===37?'وصفات من دليل التغذية':'أسئلة ومراجع للمتابعة';
 function save(){
  const text=[title,'مراجعة المصادر في ٢٨ ديسمبر ٢٠٢٦ • معلومات عامة لمناقشتها مع مختص',...saved.map(i=>all[i].join('\n'))].join('\n\n');
  download(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}),'notes-'+id+'.txt');
 }
 return <section className="seb-plus" data-health={id}>
  <h2>{title}</h2>
  {id===491&&<p className="seb-insight">عند خطر فوري اطلبي الطوارئ المحلية الآن ولا تنتظري تعبئة السجل.</p>}
  <p>معلومات عامة من مصادر صحية، روجعت الروابط والمعلومات المتاحة في ٢٨ ديسمبر ٢٠٢٦. راجعي مختصًا بشأن حالتك.</p>
  {id===866&&<p>ينطبق الرد على نص الادعاء المعروض فقط. عند اختلاف الرسالة اطلبي مراجعة مختص قبل تداولها.</p>}
  {speech&&<p>هذه أمثلة لما يفعله معظم الأطفال عند العمر المذكور. إذا فقد طفلك مهارة أو قلقتِ بشأن تطوره، ناقشي ذلك مع طبيبه دون انتظار المرحلة التالية.</p>}
  {id===519&&<p>بعد حساب الجدول اختاري تفعيل التذكير أو تنزيل الموعد للتقويم. يتكرر الموعد شهريًا حتى إلغائه.</p>}
  <label className="set-field">{speech?'العمر':'الموضوع'}<select style={{maxWidth:'100%'}} value={choice} onChange={e=>select(+e.target.value)}>
   <option value={-1}>عرض الكل</option>{all.map(([t],i)=><option key={t} value={i}>{t}</option>)}</select></label>
  <div className="seb-plus-grid">{all.map(([t,body,url],i)=>choice!==-1&&choice!==i?null:
   <article key={t} data-spot><h3>{t}</h3><p>{body}</p>
   <a href={url} target="_blank" rel="noopener noreferrer">راجعي المصدر • {url.includes('cdc.gov')?'CDC':url.includes('nih.gov')?'NIH':'NHS'}</a>
   <p><label><input type="checkbox" checked={saved.includes(i)} onChange={e=>keep(e.target.checked?[...saved,i]:saved.filter(k=>k!==i))}/> ضمّي البطاقة لورقة المراجعة</label></p>
   </article>)}</div>
  <button type="button" className="seb-btn" disabled={!saved.length} onClick={save}>تنزيل المختار ({saved.length})</button>
  <small>الملف يتضمن البطاقات ومصادرها فقط، دون بيانات الدفتر. راعي خصوصية الموضوع عند حفظه.</small>
 </section>
}
