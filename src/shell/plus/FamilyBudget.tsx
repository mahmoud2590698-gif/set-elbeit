import React,{useState} from 'react';
import type {ActionProps} from './Household';
import {download,Fields} from './mediaStore';
import {rows} from './household.mjs';
import {reviewDay,savings,compareSavings,changeAmount,babyRefs,filterRefs,indexRefs,schoolRefs,snacks,canteen,addWeek,money,savedWeek} from './familyBudget.mjs';
const ref=(url:string,title:string)=><a target="_blank" rel="noopener noreferrer" href={url}>{title}</a>;
export default function FamilyBudget({id,values:v,apply}:ActionProps){
  const [msg,say]=useState(''),[kind,setKind]=useState(''),[query,find]=useState('');
  const [index,pick]=useState(0),[rate,pct]=useState(''),[period,term]=useState(''),[change,move]=useState(-10);
  const [amount,principal]=useState(v.amount||''),[limit,cap]=useState(v.schoolLimit||''),[days,length]=useState('5');
  const [prices,quote]=useState<string[]>([]),[choices,swap]=useState<number[]>([]);
  const list=filterRefs(kind,query),fund=savings[index],newValue=changeAmount(amount,change);
  const plan=canteen(v,limit,days,prices,choices),previous=savedWeek(v);
  const control=(title:string,value:string,set:(s:string)=>void,type='decimal')=><label className="set-field">{title}
    <input value={value} type={type==='search'?'search':'text'} inputMode={type==='decimal'?'decimal':undefined} maxLength={60} onChange={e=>{set(e.target.value);swap([]);say('')}}/></label>;
  function submit(make:()=>Fields,feedback='راجعي الإضافات والنتيجة في الجدول.'){
    try{apply(make());say(feedback)}catch(e){say((e as Error).message)}
  }
  return <section className="seb-plus" data-guides={id}>
    {id===151&&<>
      <h2>قارني بعد ما تفهمي الشروط</h2>
      <div className="seb-choices">{savings.map((s,i)=><button type="button" key={s.name} aria-pressed={i===index}
        onClick={()=>{pick(i);pct('');term('');say('')}}>{s.name}</button>)}</div>
      <article className="seb-insight"><p>{fund.about}</p><strong>{fund.ask}</strong><p>{ref(fund.url,fund.source)}</p></article>
      <p>للتجربة فقط. اكتبي افتراضًا سنويًا غير سالب لكل وعاء. الحسبة بسيطة بافتراض ثبات النسبة والرصيد، وتستبعد الرسوم والضرائب وإعادة الاستثمار. لا تتنبأ بعائد الصناديق أو الخسائر.</p>
      <div className="seb-plus-grid">{control('مبلغ واحد لكل البدائل',amount,principal)}
        {control('النسبة السنوية المفترضة ٪',rate,pct)}{control('فترة المقارنة بالشهور',period,term)}</div>
      {index===3&&<div className="seb-insight">
        <label className="set-field">جرّبي تغير قيمة استثمارك مرة واحدة <bdi>{change}%</bdi>
          <input type="range" min="-100" max="100" value={change} onChange={e=>move(Number(e.target.value))}/></label>
        <p aria-live="polite">{newValue===null?'أدخلي مبلغًا موجبًا للتجربة.':'القيمة بعد التغيّر '+newValue.toLocaleString('ar-EG')+' ج'}</p>
        <small>التجربة تشمل احتمال انخفاض القيمة، وهي مستقلة عن حاسبة العائد السنوي أدناه.</small></div>}
      <button type="button" className="seb-btn" onClick={()=>submit(()=>compareSavings(v,index,amount,rate,period))}>أضيفي للمقارنة</button>
      {!!v.options&&<p>اختاري وعاءً آخر للمقارنة. تعديل المبلغ يطبّق على كل السطور.</p>}
    </>}
    {id===167&&<>
      <h2>مراجع عربية حسب الموضوع</h2>
      <p>اضغطي عنوان الصفحة لفتح الجهة مباشرة. آخر مراجعة للدليل <bdi>{reviewDay}</bdi>. لا تكتبي بيانات طفلك هنا.</p>
      <div className="seb-choices">{['',...new Set(babyRefs.map(x=>x.topic))].map(k=><button key={k} type="button" aria-pressed={kind===k}
        onClick={()=>{setKind(k);say('')}}>{k||'الكل'}</button>)}</div>
      {control('ابحثي في العنوان والمصدر',query,find,'search')}
      <div className="seb-plus-grid">{list.map(x=><article key={x.url}>
        <small>{x.source}</small><h3>{ref(x.url,x.title)}</h3>
        {rows(v.rows).some(a=>a[2]===x.url)?<span>في قائمتك</span>:<button type="button" className="seb-btn" onClick={()=>submit(()=>indexRefs(v,[x]))}>إضافة المرجع</button>}
      </article>)}</div>
      {list.length?<button type="button" className="seb-btn" onClick={()=>submit(()=>indexRefs(v,list))}>إضافة النتائج للفهرس</button>:<p>مفيش نتيجة مطابقة. اختاري الكل أو اختصري كلمة البحث.</p>}
      <p>اختاري مرجع بلدك للمواعيد المحلية، وراجعي طبيب الطفل لأي قرار يخص حالته.</p>
    </>}
    {id===239&&<>
      <h2>مصروف الكانتين الأسبوعي</h2>
      <p>اكتبي سعر كل بديل متاح في المدرسة. سيبي غير المتاح أو غير المناسب للحساسية والعمر فاضي. راجعي المكونات وسلامة التبريد مع المدرسة قبل الاختيار.</p>
      <div className="seb-plus-grid">{control('الميزانية الأسبوعية بالجنيه',limit,cap)}{control('أيام الشراء',days,length)}</div>
      <div className="seb-school-prices">{snacks.map((s,i)=><article key={i}><label><span><strong>{s.name}</strong><small>{s.swap}</small></span><input aria-label={s.name} inputMode="decimal" placeholder="السعر" value={prices[i]||''} maxLength={10} onChange={e=>{
        const copy=prices.slice();copy[i]=e.target.value;quote(copy);swap([]);say('');
      }}/></label></article>)}</div>
      {previous&&<div className="seb-insight" data-week><h3>توزيع آخر خطة أضفتِها</h3>
        {previous.split('\n').map((s:string)=><p key={s}>{s}</p>)}
        <button type="button" className="seb-btn" onClick={()=>download(new Blob(['\uFEFF'+previous],{type:'text/plain;charset=utf-8'}),'school-week.txt')}>تنزيل قائمة الطفل</button></div>}
      <div aria-live="polite" className="seb-insight" data-planning>
        {plan.error?<p>{plan.error}</p>:<>
          <p>المسجل {money(plan.spent)} ج • {plan.remaining<0?'تجاوز الميزانية':'المتبقي'} {money(Math.abs(plan.remaining))} ج</p>
          {plan.remaining>0&&<strong>السقف اليومي للإضافات {money(plan.daily)} ج</strong>}
          {!!plan.week?.length?<><p>اختيارات للفسحة من الأسعار المتاحة، صنف واحد على الأكثر من كل مجموعة في اليوم. تقدري تبدّلي أي يوم من نفس الميزانية.</p>
            {plan.week.map((entry,i)=><div className="seb-guide-line" key={i}><strong>يوم {i+1}</strong>
              <span>{entry.group.map(s=>s.name).join(' + ')}</span><b>{money(entry.cost)} ج</b>
              {plan.plans.length>1&&<button type="button" className="seb-btn" aria-label={'تبديل اليوم '+(i+1)}
                onClick={()=>{const copy=choices.slice();copy[i]=(plan.plans.indexOf(entry)+1)%plan.plans.length;swap(copy);say('')}}>بدّلي</button>}</div>)}
            <p>الخطة {money(plan.cost)} ج • الباقي بعدها {money(plan.remaining-plan.cost)} ج</p>
          </>:<p>{!plan.available?.length?'سجّلي سعر بديل واحد على الأقل.':'المتبقي لا يغطّي بديلًا كل يوم بالأسعار المسجلة.'}</p>}
        </>}
      </div>
      <button type="button" disabled={!plan.week?.length} className="seb-btn" onClick={()=>submit(()=>addWeek(v,limit,days,prices,choices),'اتضافت الخطة. أي اقتراح جديد يستخدم المبلغ المتبقي فقط.')}>أضيفي خطة الأسبوع</button>
      <details><summary>مصادر اختيار البدائل وحفظ الطعام</summary><ul>{schoolRefs.map(([name,url])=><li key={url}>{ref(url,name)}</li>)}</ul></details>
    </>}
    {msg&&<p role="status">{msg}</p>}
  </section>
}
