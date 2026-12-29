import React,{useState} from 'react';
import {run} from '../../tool-engine.mjs';
import {incidents} from '../../trip-safety.mjs';
import {care,costCheck,ages,travelModes,roadPlay,pack,places,months,monthDate,season,trackTrip,addNumbers,tripCard} from './homeTrips.mjs';
import {localDay} from './shelf.mjs';
import {rows} from './household.mjs';
import {download,Fields} from './mediaStore';
import type {ActionProps} from './Household';

const ref=(url:string,label:string)=><a href={url} target="_blank" rel="noopener noreferrer">{label}</a>;
export default function HomeTrips({id,values:v,apply}:ActionProps){
  const [msg,say]=useState(''),[choice,pick]=useState(0),[mode,ride]=useState(0);
  const [price,rate]=useState(''),[count,times]=useState('1'),[alternative,spend]=useState('');
  const [child,name]=useState(''),[date,visit]=useState(''),[weeks,lead]=useState('8'),[include,personal]=useState(false);
  const [done,finish]=useState<string[]>([]);
  const select=(label:string,list:{name:string}[],value=choice,set=pick)=><label className="set-field">{label}
    <select value={value} onChange={e=>{set(Number(e.target.value));say('')}}>
      {list.map((a,i)=><option value={i} key={i}>{a.name}</option>)}</select></label>;
  const number=(label:string,value:string,set:(s:string)=>void)=><label className="set-field">{label}
    <input inputMode="decimal" maxLength={10} value={value} onChange={e=>{set(e.target.value);say('')}}/></label>;
  function useList(make:()=>Fields){
    try{apply(make());say('حدّثنا الجدول والنتيجة. راجعي البنود في الأسفل.')}
    catch(e){say((e as Error).message)}
  }
  function exportCard(){
    try{
      if(include&&v.rows?.trim())run(997,v);
      const card=tripCard(incidents,include?v.rows:'');
      download(new Blob([card],{type:'text/html;charset=utf-8'}),'set-elbeit-emergency-eg.html');
      personal(false);
      say('افتحي الملف في المتصفح دون اتصال، وممكن تطبعيه قبل الرحلة.')
    }catch(e){say((e as Error).message)}
  }
  const asof=v.asof||localDay(),day=Number(date.slice(5,7));
  const stage=ages[choice],vehicle=travelModes[mode],routine=care[choice],g=incidents[choice],place=places[choice];
  const doneForChoice=done.filter(k=>k.startsWith(choice+'-')).length;
  return <section className="seb-plus" data-trip={id}>
    {id===950&&<>
      <h2>بديل بسيط في البيت</h2>
      {select('العناية المطلوبة',care)}
      <h3>{routine.alternative}</h3>
      {routine.steps.map((s,i)=>{
        const k=choice+'-'+i;
        return <p key={k}><label><input type="checkbox" checked={done.includes(k)}
          onChange={()=>finish(done.includes(k)?done.filter(t=>t!==k):[...done,k])}/> {s}</label></p>
      })}
      <p>أنجزتِ {doneForChoice} من {routine.steps.length} في الجلسة الحالية. {ref(routine.link,'خطوات الأكاديمية الأمريكية للأمراض الجلدية')}</p>
      <p>للعناية الروتينية. توقفي عند الألم أو التهيّج واستشيري مختصًا عند وجود إصابة أو التهاب. لا تجرّبي إجراءات كيميائية أو أجهزة في البيت.</p>
      <div className="seb-plus-grid">{number('سعر المرة في الصالون',price,rate)}{number('مرات الزيارة في الشهر',count,times)}
        {number('إجمالي تكلفة البديل في الشهر',alternative,spend)}</div>
      <button type="button" className="seb-btn" onClick={()=>useList(()=>costCheck(v,routine,price,count,alternative))}>قارني تكلفة الشهر والسنة</button>
    </>}
    {id===990&&<>
      <h2>شنطة كل طفل ووقت الطريق</h2>
      <div className="seb-plus-grid"><label className="set-field">اسم مختصر للطفل<input value={child} maxLength={60} onChange={e=>{name(e.target.value);say('')}}/></label>
        {select('العمر',ages)}{select('وسيلة السفر',travelModes,mode,ride)}</div>
      <p>{vehicle.tip}</p>
      <div className="seb-plus-grid">
        <article><h3>خدي معاكي</h3><ul>{[...stage.items,...vehicle.items].map(i=><li key={i}>{i}</li>)}</ul></article>
        <article><h3>نشاط مع المرافق</h3>{stage.play.map(s=><p key={s}>{s}</p>)}<small>المرافق يلعب مع الطفل وهو مثبّت بأمان، والسائق يركّز على الطريق.</small></article>
      </div>
      <p>{ref(vehicle.url,'إرشادات أطباء الأطفال للرحلة')} • {ref(roadPlay,'أفكار للعب في الطريق')}</p>
      <button className="seb-btn" type="button" onClick={()=>useList(()=>pack(v,child,stage,vehicle))}>أضيفي تجهيزات الطفل</button>
      {!!v.rows&&<div aria-live="polite">{Array.from(new Set(rows(v.rows).map(([c])=>c))).map(c=>{
        const items=rows(v.rows).filter(([name])=>name===c),ready=items.filter(r=>r[2]==='نعم').length;
        return <p key={c}>{c} • {ready} من {items.length} <progress aria-label={'تجهيز '+c} value={ready} max={items.length}/></p>
      })}</div>}
    </>}
    {id===991&&<>
      <h2>اختاري شهر الرحلة</h2>
      {select('الوجهة',places)}
      <p>{place.note} {ref(place.url,'مرجع الموسم')}</p>
      <div className="seb-season" aria-label="تقويم السفر">
        {months.map((m,i)=><button key={i} type="button" aria-pressed={i+1===day} data-season={/ذروة|مرتفع|طلب/.test(season(choice,i+1))?'peak':/عروض صيفية|أوفر/.test(season(choice,i+1))?'low':'compare'} onClick={()=>{visit(monthDate(asof,i+1));say('')}}>
          <strong>{m}</strong><span>{season(choice,i+1)}</span></button>)}
      </div>
      <p>اختاري الشهر، وبعدها عدّلي يوم السفر. الإجازات والأعياد تغيّر الأسعار. المقارنة موسمية ولا تعرض توافرًا أو سعرًا مباشرًا.</p>
      <div className="seb-plus-grid"><label className="set-field">يوم السفر<input type="date" min={asof} value={date} onChange={e=>{visit(e.target.value);say('')}}/></label>
        {number('قبل السفر بكام أسبوع تبدأ المقارنة؟',weeks,lead)}</div>
      <p>٨ أسابيع بداية مقترحة للتنظيم، غيّريها حسب خطتك. راقبي المواعيد أبكر في الأعياد والمواسم المزدحمة.</p>
      {date&&<p className="seb-trip-preview" aria-live="polite">{place.name} • {Number(date.slice(8))} {months[day-1]} {date.slice(0,4)} • {season(choice,day)}</p>}
      <button type="button" className="seb-btn" onClick={()=>useList(()=>trackTrip(v,choice,date,weeks))}>حددي موعد متابعة الأسعار</button>
    </>}
    {id===997&&<>
      <h2>دليل طوارئ السفر داخل مصر</h2><div className="seb-trip-banner"><span>النجدة <bdi>122</bdi></span><span>الإسعاف <bdi>123</bdi></span></div>
      <p>لو فيه خطر اتصلي فورًا بالجهة المناسبة. الأداة لا تجري أي مكالمة. خارج مصر استخدمي أرقام بلد الوجهة.</p>
      {select('الموقف',incidents)}
      <div className="seb-plus-grid seb-contacts">{g.contacts.map(([label,phone,reason])=><article key={label}><bdi className="seb-trip-number">{phone}</bdi><strong>{label}</strong><small>{reason}</small></article>)}</div>
      <ol>{g.steps.map(s=><li key={s}>{s}</li>)}</ol>
      <details><summary>المراجع • ٢٧ ديسمبر ٢٠٢٦</summary><ul>{g.refs.map(([name,url])=><li key={url}>{ref(url,name)}</li>)}</ul></details>
      <div className="seb-actions"><button type="button" className="seb-btn" onClick={()=>useList(()=>addNumbers(v,g))}>إضافة الموقف للدفتر</button></div>
      <h3>نسخة تفتح بدون إنترنت</h3>
      <p>تحتوي البطاقة على المواقف الأربعة وأرقامها وخطواتها. يُستبعد سجلّك الشخصي تلقائيًا.</p>
      {!!v.rows&&<p><label><input type="checkbox" checked={include} onChange={e=>personal(e.target.checked)}/> تضمين أرقامي وملاحظاتي في الملف على جهازي</label></p>}
      <button type="button" className="seb-btn" onClick={exportCard}>تنزيل بطاقة الطوارئ</button>
    </>}
    {msg&&<p role="status">{msg}</p>}
  </section>
}
