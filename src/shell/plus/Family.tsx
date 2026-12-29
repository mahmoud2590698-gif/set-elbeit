import React,{useState} from 'react';
import type {ActionProps} from './Household';
import {letters,phrases,projects,replies,weeks,nights} from './familyData.mjs';
import {localDay,prepare,cell} from './shelf.mjs';
import {rows} from './household.mjs';

export default function Family({id,values:v,apply}:ActionProps){
  const [message,say]=useState(''),[person,name]=useState(''),[due,by]=useState('');
  const [index,select]=useState(0),[stage,setStage]=useState('الابتدائية');
  const options=id===210?letters:id===263?phrases:id===270?weeks:id===297?Object.keys(replies).map(key=>[key]):[];
  const option=options[index];
  const chooser=<label className="set-field">{id===270?'مجموعة الأسئلة':id===297?'نبرة المجموعة':'الموقف في المكتبة'}
    <select data-choice value={index} onChange={e=>{select(+e.target.value);say('')}}>{options.map(([label],i)=><option key={label} value={i}>{label}</option>)}</select>
  </label>;
  function add(project=''){
    try{
      let result;
      if(id===210)result=prepare(id,v,'rows',[option],{name:cell(v.name,'اسم المعلمة أعلى الصفحة'),q:option[0]},true);
      if(id===263)result=prepare(id,v,'phrases',[option],{situation:option[0]});
      if(id===270){
        if(rows(v.members).length<2)throw Error('أدخلي فردين على الأقل في جدول أفراد السفرة بالأعلى.');
        result=prepare(id,v,'questions',option.slice(1),{start:v.start||localDay()});
      }
      if(id===286)result=prepare(id,v,'ideas',nights,{start:v.start||localDay(),weeks:v.weeks||'8'});
      if(id===297){
        const tone=option[0];
        if(v.lines?.trim()&&v.tone&&v.tone!==tone)throw Error('نبرة ردودك مختلفة. راجعي الردود السابقة وعدّلي النبرة بالأعلى قبل الجمع.');
        result=prepare(id,v,'lines',replies[tone],{who:cell(v.who,'اسم القريب أعلى الصفحة'),tone});
      }
      if(id===215){
        const child=cell(person,'اسم الطفل');
        if(!due)throw Error('اختاري موعد التسليم.');
        if(rows(v.rows).some(([p,c,d])=>p===project&&c===child&&d===due))throw Error('هذا المشروع مسجّل بالفعل لهذا الطفل والموعد.');
        result=prepare(id,v,'rows',[[project,child,due,'لا']],{asof:v.asof||localDay()});
      }
      apply(result);say('تم تحديث الجدول والنتيجة. يمكنكِ تعديل السطور قبل حفظها.');
    }catch(e){say((e as Error).message)}
  }
  const action=(label:string,project='')=><button type="button" className="seb-btn" onClick={()=>add(project)}>{label}</button>;
  return <section className="seb-plus" data-family={id}>
    {id===210&&<><h2>رسالة للمدرسة</h2>{chooser}
      <p>{option[1].replace('{الاسم}',()=>v.name?.trim()||'…')}</p>
      <p>اكتبي اسم المعلمة أعلى الصفحة واختاري النص للمراجعة. لا تُرسل الرسالة تلقائيًا.</p>{action('تجهيز الرسالة')}</>}
    {id===263&&<><h2>عبارة بديلة للموقف</h2>{chooser}<p>بدل «{option[1]}»</p><p><b>{option[2]}</b></p>{action('إضافة العبارة وعرض الموقف')}</>}
    {id===215&&<><h2>مشروع بخطوات تنفيذ</h2>
      <label className="set-field">المرحلة الدراسية<select value={stage} onChange={e=>{setStage(e.target.value);say('')}}>{[...new Set(projects.map(r=>r[0]))].map(s=><option key={s}>{s}</option>)}</select></label>
      <div className="seb-plus-grid">
        <label className="set-field">صاحب المشروع<input maxLength={100} value={person} onChange={e=>name(e.target.value)}/></label>
        <label className="set-field">موعد تسليم المشروع<input type="date" value={due} onChange={e=>by(e.target.value)}/></label>
      </div>
      <div className="seb-plus-grid">{projects.filter(([s])=>s===stage).map(([,title,how])=><article key={title}><h3>{title}</h3>
        <ol>{how.split('. ').map(t=><li key={t}>{t}</li>)}</ol>{action('تسجيل '+title,title)}</article>)}</div></>}
    {id===270&&<><h2>أربعة أسابيع من الأسئلة</h2>{chooser}
      <ol>{option.slice(1).map(q=><li key={q}>{q}</li>)}</ol>
      <p>اختاري فردين أو أكثر في الجدول. يبدأ الترتيب من تاريخك أو من اليوم، بأولوية للأسئلة السابقة.</p>{action('ضم الأسئلة لجدول الأسبوع')}</>}
    {id===286&&<><h2>ثماني سهرات بلا شاشات</h2>
      <ol>{nights.map(q=><li key={q}>{q}</li>)}</ol>
      <p>لو تركتِ الحقول فارغة نبدأ من اليوم لثمانية أسابيع. تسبق أفكارك هذه المجموعة.</p>{action('إضافة السهرات للخطة')}</>}
    {id===297&&<><h2>اختاري أسلوب الرد</h2>{chooser}
      <ul>{replies[option[0]].map((q:string)=><li key={q}>{q}</li>)}</ul>
      <p>اكتبي صلة القرابة في الحقل الأول وراجعي الردود قبل استخدامها.</p>{action('إضافة الردود وترتيبها')}</>}
    <p role="status">{message}</p>
  </section>
}
