import React,{useState} from 'react';
import type {ActionProps} from './Household';
import type {Fields} from './mediaStore';
import {localDay} from './shelf.mjs';
import {checked,clinic,letters,partners,procedures,travelCheck,paperwork} from './paperwork.mjs';

const link=(label:string,href:string)=><a href={href} rel="noopener noreferrer" target="_blank">{label}</a>;
function toggle(list:string[],key:string){
  return list.includes(key)?list.filter(x=>x!==key):[...list,key];
}
export default function Paperwork({id,values:v,apply}:ActionProps){
  const guides=procedures[id as keyof typeof procedures]||[];
  const [msg,say]=useState(''),[code,select]=useState(v.procedure||''),[index,pick]=useState(0);
  const [who,rename]=useState(v.name||''),[detail,further]=useState(''),[date,stamp]=useState(v.date||localDay());
  const [person,assign]=useState(v.person||'الأم');
  const [prior,before]=useState<string[]>([]),[foreign,country]=useState<string[]>([]);
  const [start,arrive]=useState(v.travel||''),[end,leave]=useState(v.ukReturn||''),[expiry,expires]=useState('');
  const g=guides.find(a=>a.code===code)||guides[0],form=letters[index];
  const marked=(v.ukDocs||'').split(',').filter(Boolean);
  const field=(label:string,value:string,change:(s:string)=>void,type='text')=>
    <label className="set-field">{label}<input type={type} value={value} maxLength={120} onChange={e=>{change(e.target.value);say('')}}/></label>;
  function transfer(make:()=>Fields){
    try{apply(make());say('القائمة جاهزة تحت الدليل. عدّلي التفاصيل وتابعي الإنجاز من الجدول.')}
    catch(e){say((e as Error).message)}
  }
  return <section className="seb-plus" data-paperwork={id}>
    {id===904?<><h2>اختاري صيغة وخصّصيها</h2>
      <p>مسودة محلية تقدري تعدّلي كل سطر فيها قبل النسخ. لا تحل محل نموذج الجهة ولا تُرسل تلقائيًا.</p>
      <label className="set-field">نوع الطلب<select value={index} onChange={e=>{pick(Number(e.target.value));further('');say('')}}>
        {letters.map(([title],i)=><option key={i} value={i}>{title}</option>)}</select></label>
      <div className="seb-plus-grid">{field('اسم مقدمة الطلب',who,rename)}{field(form[2],detail,further)}{field('تاريخ الطلب',date,stamp,'date')}</div>
      <p>{form[1]} • {form[3]}{detail||'…'}</p>
    </>:<>
      <h2>{id===916?'ملف زيارة مع الأطفال':'قبل المشوار'}</h2>
      {guides.length>1&&<label className="set-field">اختاري المعاملة أو المشكلة<select value={g.code} onChange={e=>{select(e.target.value);say('')}}>
        {guides.map(a=><option key={a.code} value={a.code}>{a.name}</option>)}</select></label>}
      <h3>{g.name}</h3><p>{g.agency} • مراجعة الروابط والمعلومات <bdi>{checked}</bdi></p>
      <p>{g.note}</p>
      <ul>{g.refs.map(([label,url]:string[])=><li key={url}>{link(label,url)}</li>)}</ul>
      <h3>بالترتيب</h3>
      <ol>{g.steps.map(([action,place]:string[])=><li key={action}>{action} • {place}</li>)}</ol>
      {id===916?<><h3>راجعي لكل فرد</h3>
        {g.docs.map((d:string,i:number)=><p key={d}><label><input type="checkbox" checked={marked.includes(String(i))} onChange={()=>apply({...v,ukDocs:toggle(marked,String(i)).join(',')})}/> {d}</label></p>)}
        <p aria-live="polite">راجعتِ {marked.length} من {g.docs.length}. استخدمي رمزًا مختلفًا لكل فرد دون أرقام الجوازات.</p>
        <div className="seb-plus-grid">{field('دخول بريطانيا',start,arrive,'date')}{field('مغادرة بريطانيا',end,leave,'date')}
          {field('رمز المسافر',who,rename)}{field('انتهاء جوازه',expiry,expires,'date')}</div>
        {v.ukReturn&&<p>تاريخ المغادرة المستخدم <bdi>{v.ukReturn}</bdi>. إذا غيّرتِ التواريخ أو عدد الأيام يدويًا في الجدول، يكون الفحص حسب إدخالك هناك.</p>}
        <button type="button" className="seb-btn" onClick={()=>transfer(()=>travelCheck(v,start,end,who,expiry))}>إضافة جواز وفحص الصلاحية</button>
      </>:<>
        <details><summary>راجعي الأوراق {id===919?'لكل طرف':''} قبل الإضافة</summary>
          <ul>{g.docs.map((d:string)=><li key={d}>{d}</li>)}</ul>
        </details>
        {id===901&&<p>مراجعة المتطلبات لدى الجوازات. مالك تحديث القائمة المحلية هو مسؤولة ملف الأسرة، تقدري تحددي شخصًا آخر في الجدول.</p>}
        {id===903&&<p>خانة الرسوم الفارغة تعني أنها غير محددة. اسألي الجهة عن المبلغ قبل المشوار.</p>}
        {id===910&&<label className="set-field">الملف يخص<select disabled={!!v.person} value={v.person||person} onChange={e=>assign(e.target.value)}>{Array.from(new Set(['الأم','الأب',v.person].filter(Boolean))).map(s=><option key={s}>{s}</option>)}</select></label>}
        {id===919&&<>
          <p>مع كل طرف أوراقه، ومع الشاهدين أصول إثبات الشخصية. اختاري الحالات التي تنطبق لإضافة مستنداتها قبل تجهيز الملف.</p>
          <div className="seb-plus-grid">{partners.map(p=><article key={p}><strong>{p}</strong>
            <p><label><input type="checkbox" checked={prior.includes(p)} onChange={()=>before(toggle(prior,p))}/> سبق له الزواج</label></p>
            <label><input type="checkbox" checked={foreign.includes(p)} onChange={()=>country(toggle(foreign,p))}/> طرف أجنبي</label>
          </article>)}</div>
          <details><summary>الفحص داخل مصر</summary><p>بحسب {link('إعلان وزارة الصحة عن المبادرة',clinic)} يُنصح بإجراء الفحص قبل الزواج بأسبوعين على الأقل، وتستمر صلاحية الشهادة ستة أشهر من إصدارها. راجعي المأذون أو جهة التوثيق المحلية لمتطلبات العقد داخل مصر. القائمة أعلاه تخص البعثات في الخارج.</p></details>
        </>}
        <p>راجعي أحدث الشروط والرسوم مع الجهة. لا تكتبي أرقام هوية أو بيانات حساسة هنا.</p>
        {v.procedure&&v.procedure!==g.code&&<p>الجدول الحالي يخص {guides.find(a=>a.code===v.procedure)?.name||'معاملة سابقة'}. الاختيار الجديد للمعاينة فقط.</p>}
      </>}
    </>}
    {id!==916&&<button type="button" className="seb-btn" onClick={()=>transfer(()=>paperwork(id,v,g,{person,prior,foreign,who,index,date,detail}))}>{id===904?'تجهيز مسودة الطلب':'تجهيز قائمتي من الدليل'}</button>}
    {msg&&<p role="status">{msg}</p>}
  </section>
}
