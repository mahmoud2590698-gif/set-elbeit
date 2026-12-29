import React,{useState} from 'react';
import type {ActionProps} from './Household';
import {guides,planFor} from './official-guides.mjs';
const headings:Record<number,string>={641:'من أين أبدأ ملف الأسرة؟',654:'العمل والسكن بعد الانفصال',693:'قبل بيع الطعام',752:'مستندات البيع والضرائب',918:'اختاري جهة المشوار',936:'قبل زيارة الطبيب'};
export default function OfficialGuides({id}:ActionProps){
 const [country,choose]=useState('مصر'),[checks,mark]=useState<Record<string,boolean>>({});
 const start=country==='مصر'?0:2;
 const done=[0,1].map(i=>!!checks[country+i]);
 function download(){
   const blob=new Blob(['\uFEFF',planFor(id,country,done)],{type:'text/plain;charset=utf-8'});
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='guide-'+id+'-'+(start?'sa':'eg')+'.txt';
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }
 return <section className="seb-plus" data-official={id}><h2>{headings[id]}</h2>
 <label className="set-field">بلد الإجراء<select value={country} onChange={e=>choose(e.target.value)}><option>مصر</option><option>السعودية</option></select></label>
 <p>مراجعة المصادر في ٢٨ ديسمبر ٢٠٢٦. اختاري المسار المناسب وراجعي الجهة قبل اتخاذ قرار. قد تختلف الشروط حسب النشاط والمدينة والحالة.</p>
 <div className="seb-plus-grid">{guides[id].slice(start,start+2).map(([title,body,step,url]:string[],i:number)=>
  <article data-spot key={title}><h3>{title}</h3><p>{body}</p>
  <a href={url} target="_blank" rel="noopener noreferrer">المصدر الرسمي • <bdi style={{overflowWrap:'anywhere'}}>{new URL(url).hostname}</bdi></a>
  <p data-state>{step}</p><label><input type="checkbox" checked={done[i]} onChange={e=>mark({...checks,[country+i]:e.target.checked})}/> راجعت هذا البند</label>
  </article>)}</div>
 <p role="status">راجعتِ {done.filter(Boolean).length} من 2 • العلامات مؤقتة ولا تعني تقديم الطلب أو صدور موافقة.</p>
 <button className="seb-btn" type="button" onClick={download}>تنزيل قائمة البلد بالمراجع</button>
 </section>
}
