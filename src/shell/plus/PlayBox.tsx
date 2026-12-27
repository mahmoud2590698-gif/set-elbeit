import React,{useState} from 'react';
import {box,filterBox} from './playBox.mjs';
import {prepare} from './shelf.mjs';
import {num,rows} from './household.mjs';
import type {ActionProps} from './Household';

export default function PlayBox({values:v,apply}:ActionProps){
  const [age,setAge]=useState(v.boxAge||''),[find,search]=useState(''),[more,show]=useState({key:'',count:6});
  const [message,say]=useState('');
  const minutes=num(v.minutes),badTime=!!v.minutes?.trim()&&(!Number.isInteger(minutes)||minutes<1||minutes>1440);
  const results=badTime?[]:filterBox(num(age),minutes,find);
  const key=JSON.stringify([age,find,v.minutes]),limit=more.key===key?more.count:6;
  const names=new Set(rows(v.rows).map(([name])=>name));
  function add(r:typeof box[number],ready:string){
    try{
      const fields=prepare(301,v,'rows',[[r.name,r.minutes,ready]],{boxAge:age,minutes:v.minutes||String(r.minutes)},true);
      apply(fields);
      say('أُضيف نشاط «'+r.name+'». '+(ready==='نعم'?'راجعي توزيع الوقت في النتيجة.':'عدّلي حالة الخامات في الجدول عندما تجهز.'));
    }catch(e){say((e as Error).message)}
  }
  return <section className="seb-plus" data-playbox>
    <h2>صندوق فيه ١٠٠ نشاط</h2>
    <p>اكتبي الدقائق المتاحة في أعلى الصفحة لتصفية المكتبة. إذا تركتِها فارغة نبدأ بمدة أول اختيار. الأعمار والأوقات تقريبية، اختاري ما يلائم طفلك وشاركيه التنفيذ.</p>
    <div className="seb-plus-grid">
      <label className="set-field">السن بالسنوات<select value={age} onChange={e=>{setAge(e.target.value);say('')}}>
      <option value="">كل الأعمار</option>{Array.from({length:15},(_,i)=><option key={i+3} value={i+3}>{i+3}</option>)}</select></label>
      <label className="set-field">ابحثي باسم أو خامة<input type="search" value={find} placeholder="مثلاً جوارب" onChange={e=>{search(e.target.value);say('')}}/></label>
    </div>
    <p aria-live="polite" data-matches>{badTime?'اكتبي مدة صحيحة من دقيقة إلى ١٤٤٠ دقيقة.':results.length?results.length+' من '+box.length+' نشاط يطابق الاختيار':'لا يوجد تطابق. جرّبي وقتًا أطول أو امسحي البحث.'}</p>
    <p role="status">{message}</p>
    <div className="seb-plus-grid">{results.slice(0,limit).map(r=><article key={r.name} data-play-card>
      <h3>{r.name}</h3><p>من {r.low} إلى {r.high} سنة · {r.minutes} د</p>
      <p><b>المطلوب</b> {r.materials}</p><p>{r.how}</p>
      {names.has(r.name)?<p>موجود في الجدول. يمكنك تعديل جاهزيته بالأعلى.</p>:<div className="seb-actions">
        <button type="button" className="seb-btn" onClick={()=>add(r,'نعم')}>جاهز، أضيفيه للخطة</button>
        <button type="button" className="seb-btn" onClick={()=>add(r,'لا')}>أضيفيه بخامات ناقصة</button>
      </div>}
    </article>)}</div>
    {limit<results.length&&<button className="seb-btn" type="button" onClick={()=>show({key,count:limit+12})}>عرض أنشطة أخرى</button>}
  </section>
}
