import React,{useState} from 'react';
import type {ActionProps} from './Household';
import type {Fields} from './mediaStore';
import {localDay} from './shelf.mjs';
import {checked,months,calendar,matches,transferCrops,marketRefs,inWindow,sales,saleState,supplyUrl,planSales} from './marketYear.mjs';
const ref=(url:string,title:string)=><a target="_blank" rel="noopener noreferrer" href={url}>{title}</a>;
export default function MarketYear({id,values:v,apply}:ActionProps){
  const [msg,say]=useState(''),[kind,setKind]=useState(''),[query,find]=useState('');
  const [month,select]=useState(Number(v.month)||new Date().getMonth()+1),[day,asof]=useState(v.asof||localDay());
  const found=matches(kind,query);
  const visible=(i:number)=>found.filter(c=>inWindow(i,c.start,c.end));
  const produce=visible(month);
  function submit(make:()=>Fields){
    try{apply(make());say('حدّثنا الجدول والنتيجة. احتفظنا بتعديلاتك على البنود المسجلة.')}
    catch(e){say((e as Error).message)}
  }
  return <section className="seb-plus" data-guides={id}>
    {id===105?<><h2>إيه الموجود في موسمه؟</h2>
      <p>تقويم استرشادي لـ{calendar.length} صنفًا في مصر. فترات التوريد الطازج والحصاد للتجميد تختلف حسب المنطقة والطقس، والسعر الفعلي بيتحدد في السوق.</p>
      <div className="seb-choices">{['','خضار','فاكهة'].map(k=><button key={k} type="button" aria-pressed={kind===k}
        onClick={()=>{setKind(k);say('')}}>{k||'الكل'}</button>)}</div>
      <label className="set-field">ابحثي عن صنف<input type="search" value={query} onChange={e=>{find(e.target.value);say('')}}/></label>
      <div className="seb-months">{months.map((m,i)=><button key={m} type="button" aria-pressed={month===i+1}
        onClick={()=>{select(i+1);say('')}}>{m}<span>{visible(i+1).length}</span></button>)}</div>
      <p aria-live="polite"><strong>{months[month-1]} • {produce.length} صنف</strong></p>
      {produce.map(({name,start,end,source,early,late})=><div key={name} className="seb-guide-line">
        <strong>{name}</strong><span>{months[start-1]} – {months[end-1]}</span>
        <small>{source?'حصاد للتجميد':early&&inWindow(month,early,late)?'ذروة التوريد':'توريد طازج'}</small>
      </div>)}
      {!produce.length&&<p>{found.length?'الصنف خارج الفترة في الشهر ده. اختاري شهر فيه نتيجة من التقويم.':'مفيش نتيجة مطابقة. جرّبي اختيار الكل أو اختصري كلمة البحث.'}</p>}
      <div className="seb-actions">
        <button type="button" className="seb-btn" disabled={!produce.length} onClick={()=>submit(()=>transferCrops(v,month,produce))}>إضافة الأصناف الظاهرة</button>
        <button type="button" className="seb-btn" onClick={()=>submit(()=>transferCrops(v,month,calendar))}>إضافة التقويم كاملًا</button>
      </div>
      <p>بنحتفظ بمواعيد الأصناف اللي سجلتيها قبل كده. غيّري الشهر في الجدول لمراجعة قائمتك.</p>
      <ul>{marketRefs.map(([name,url])=><li key={name}>{ref(url,name)}</li>)}</ul>
    </>:<>
      <h2>الأوكازيون المصري • ٢٠٢٦</h2>
      <p>التواريخ تشمل قرارات المد. مشاركة كل محل قد تكون أقصر من الفترة العامة. راجعي سعر نفس القطعة قبل التخفيض وبعده.</p>
      <label className="set-field">تاريخ متابعة التقويم<input type="date" value={day} onChange={e=>{asof(e.target.value);say('')}}/></label>
      <div className="seb-plus-grid">{sales.map(s=><article key={s.title}><h3>{s.title}</h3>
        <p><bdi>{s.from}</bdi> حتى <bdi>{s.until}</bdi></p>
        <strong>{saleState(s,day)} حسب تاريخ المتابعة</strong>
        <p>{ref(supplyUrl+'?p='+s.begin,'قرار البداية')} • {ref(supplyUrl+'?p='+s.extend,'قرار المد')}</p>
      </article>)}</div>
      <p>آخر مراجعة <bdi>{checked}</bdi>. لا نكرّر المواعيد في سنة جديدة تلقائيًا. تابعي {ref(supplyUrl,'إعلانات التموين')} للمواعيد التالية.</p>
      <button type="button" className="seb-btn" onClick={()=>submit(()=>planSales(v,day))}>إضافة الموسمين وخطة الاستعداد</button>
    </>}
    {msg&&<p role="status">{msg}</p>}
  </section>
}
