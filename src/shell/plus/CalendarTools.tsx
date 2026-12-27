import React,{useState} from 'react';
import {getDraft} from '../store';
import {run} from '../../tool-engine.mjs';
import type {ActionProps} from './Household';
import {anniversaries,fastCalendar,hijri,toSolar} from './lunar.mjs';
import {authority,cityCalendar,egypt,formatTimes,importRamadan,prayers,sampleDate,shortList,surveyTable,zoneDay} from './timetables.mjs';
import {num,rows} from './household.mjs';
import {stamp} from './schedules.mjs';
type StagedImport={table:string;zone:string;place:string;method:string;date:string};
const sourceTime=()=>zoneDay(new Date(),'Africa/Cairo');

function City({id,values:v,apply}:ActionProps){
  const ramadan=id===74,[city,pick]=useState('القاهرة'),[country,locate]=useState('مصر');
  const [text,paste]=useState(''),[result,review]=useState<StagedImport>(),[message,say]=useState(''),[busy,wait]=useState(false);
  const today=sourceTime().date;
  const [year,setYear]=useState(()=>{try{const h=hijri(today);return String(h.y+(h.m>9?1:0))}catch{return ''}});
  function stage(data:StagedImport){review(data);say('')}
  const zone='Africa/Cairo';
  function read(){
    review(undefined);
    try{
      if(!city.trim())throw Error('حددي اسم المدينة.');
      if(ramadan)stage({table:importRamadan(text),place:city,zone:Intl.DateTimeFormat().resolvedOptions().timeZone,method:'جدول منقول بتوقيت الجهاز',date:year});
      else{
        const line=surveyTable(text).find(x=>x.place===city.trim()&&x.date===today);
        if(!line)throw Error('لم أجد المدينة لهذا اليوم في الجدول. استخدمي نفس الاسم المكتوب فيه.');
        stage({place:city,table:line.times,date:today,zone,method:'منقول من جدول الهيئة'});
      }
    }catch(e:any){say(e.message)}
  }
  async function request(){
    say('');review(undefined);wait(true);
    try{
      const date=ramadan?year:stamp(new Date()).slice(0,10);
      const result=await cityCalendar(city,country,date,ramadan);
      if(!ramadan&&result.today.date!==date)throw Error('يختلف تاريخ المدينة عن تاريخ جهازك. تحققي من فرق التوقيت واستخدمي جدول المدينة.');
      stage({...result,date,place:city+'، '+country});
    }catch{say('تعذر تحميل جدول مطابق. راجعي البلد والمدينة والسنة أو استوردي جدولًا من مصدر منطقتك.')}
    finally{wait(false)}
  }
  function accept(){
    if(!result)return;
    try{
      const {table,method,date,zone,place}=result,now=zoneDay(new Date(),zone);
      if(!ramadan&&date!==now.date)throw Error('تغيّر اليوم. حدّثي جدول المواقيت.');
      const fields={...v,region:place,sourceLabel:method,sourceDay:date,sourceZone:zone,sourceTable:table,
        ...(ramadan?{rows:table,lead:v.lead||'60'}:{now:now.now,times:table,alert:v.alert||'10'})};
      run(id,fields);
      if((ramadan?v.rows:v.times)&&!confirm('استبدال الجدول الحالي بعد المراجعة؟'))return;
      apply(fields);say('أُدخلت المواقيت. راجعيها وفعّلي المواعيد المناسبة أدناه.');review(undefined);
    }catch(e:any){say(e.message)}
  }
  const matching=v.sourceTable&&v.sourceTable===(ramadan?v.rows:v.times);
  return <>
    <h2>{ramadan?'إمساكية حسب المدينة':'اختيار توقيت المدينة'}</h2>
    <p>راجعي <a href={ramadan?'https://www.esa.gov.eg/Emskaya.aspx':authority} target="_blank" rel="noreferrer">جدول هيئة المساحة المصرية</a> أو الجهة الرسمية في بلدك. توقيتات المدن قد تختلف عن حسابات التطبيقات، والتنبيه يعرض بتوقيت جهازك.</p>
    <fieldset disabled={busy} style={{border:0,padding:0}}>
      <div className="seb-plus-grid">
        <label className="set-field">المدينة<input list="egypt-cities" maxLength={80} value={city} onChange={e=>{pick(e.target.value);review(undefined)}}/></label>
        <datalist id="egypt-cities">{Object.keys(egypt).map(n=><option key={n}>{n}</option>)}</datalist>
        <label className="set-field">الدولة<input value={country} maxLength={80} onChange={e=>{locate(e.target.value);review(undefined)}}/></label>
        {ramadan&&<label className="set-field">سنة رمضان الهجرية<input type="number" value={year} onChange={e=>{setYear(e.target.value);review(undefined)}}/></label>}
      </div>
      {!ramadan&&today===sampleDate&&country==='مصر'&&Object.prototype.hasOwnProperty.call(egypt,city)&&<button type="button" className="seb-btn" onClick={()=>stage({table:formatTimes(egypt[city]),date:today,zone,place:city,method:'هيئة المساحة المصرية'})}>عرض جدول اليوم من الهيئة</button>}
      <p>زر الجلب يرسل المدينة والدولة والتاريخ فقط من مدخلاتك إلى <a href="https://aladhan.com/prayer-times-api" target="_blank" rel="noreferrer">AlAdhan</a> لعرض توقيت محسوب للمراجعة. {ramadan&&'موعد الإمساك حقل مستقل من الجدول، وراجعي بداية الشهر محليًا.'}</p>
      <button type="button" className="seb-btn" onClick={request}>{busy?'جارٍ الجلب…':'جلب جدول المدينة'}</button>
      <details><summary>استيراد جدول دون اتصال</summary>
        <label className="set-field">{ramadan?'سطر لكل يوم بتوقيت جهازك، تاريخ ميلادي | إفطار | إمساك':'انسخي صف المدينة من جدول الهيئة بمصر بتوقيت القاهرة لهذا اليوم، من الاسم حتى العشاء.'}
          <textarea value={text} maxLength={45000} onChange={e=>{paste(e.target.value);review(undefined)}}/>
        </label>
        <button type="button" className="seb-btn" onClick={read}>قراءة الجدول</button>
      </details>
    </fieldset>
    {result&&<article data-city-preview>
      <h3>{result.place} · {result.date}</h3><p>{result.zone} · {result.method}</p>
      <p style={{whiteSpace:'pre-line',maxHeight:270,overflow:'auto'}}>{result.table}</p>
      <button type="button" className="seb-btn primary" onClick={accept}>اعتماد الجدول بعد مراجعته</button>
    </article>}
    {matching&&<p>{v.region} · {v.sourceDay} · {v.sourceLabel} · {v.sourceZone}</p>}
    {matching&&!ramadan&&v.sourceDay!==sourceTime().date&&v.sourceZone===zone&&<p role="alert">الجدول محفوظ ليوم سابق. حدّثيه قبل الاستخدام.</p>}
    {v.sourceTable&&!matching&&<p>عُدّلت المواعيد يدويًا. تأكدي من مطابقتها لتوقيت جهازك.</p>}
    <p role="status">{message}</p>
  </>;
}
function Anniversary({values:v,apply}:ActionProps){
  const [message,say]=useState('');
  const set=(k:string,x:string)=>{say('');apply({...v,[k]:x})};
  const input=(key:string,label:string,type='number')=><label className="set-field">{label}<input type={type} value={v[key]||''} onChange={e=>set(key,e.target.value)} maxLength={80}/></label>;
  const calendar=v.annType||'hijri';
  function add(){
    try{
      const start=calendar==='hijri'?toSolar(num(v.hYear),num(v.hMonth),num(v.hDay)):v.sDate;
      const name=v.asset?.trim(),asof=v.asof||stamp(new Date()).slice(0,10);
      if(!name||name.includes('|')||rows(v.rows).some(([n])=>n===name))throw Error('اكتبي اسمًا مستعارًا فريدًا للأصل دون فاصل.');
      const [end]=anniversaries(start,calendar,start,1);
      const line=[name,start,Math.round((Date.parse(end)-Date.parse(start))/864e5)].join(' | ');
      const fields={...v,asof,rows:[v.rows,line].filter(Boolean).join('\n'),['annual-'+name]:calendar,asset:''};
      run(762,fields);apply(fields);
    }catch(e:any){say(e.message)}
  }
  return <>
    <h2>ذكرى سنوية للمراجعة</h2>
    <p>اختاري تقويمك. نحتسب خمس ذكريات قادمة في أم القرى أو الميلادي، كل منها تنبيه مستقل. عند غياب اليوم يُستخدم آخر يوم في الشهر للتذكير فقط. لا تقرر الأداة موعد استحقاق أو مبلغًا. راجعي التقويم والجهة المختصة محليًا.</p>
    <div className="seb-plus-grid">{input('asset','اسم مستعار للأصل','text')}
      <label className="set-field">تقويم البداية<select value={calendar} onChange={e=>set('annType',e.target.value)}><option value="hijri">هجري</option><option value="solar">ميلادي</option></select></label>
      {calendar==='hijri'?<>{input('hYear','السنة الهجرية')}{input('hMonth','رقم الشهر الهجري')}{input('hDay','اليوم الهجري')}</>:input('sDate','تاريخ بداية الأصل','date')}
    </div>
    <button type="button" className="seb-btn" onClick={add}>إضافة أصل بتقويم سنوي</button>
    <p role="status">{message}</p>
    {rows(v.rows).map(([name,start],i)=>{
      const mode=v['annual-'+name];if(!mode)return null;
      try{
        const dates=anniversaries(start,mode,v.asof||stamp(new Date()).slice(0,10));
        return <article data-anniversary key={i}><h3>{name} · {mode==='hijri'?'هجري':'ميلادي'}</h3>
          <p>عدد الأيام في السجل يخص السنة الأولى فقط. المواعيد التالية تتبع تقويم الذكرى المختار.</p>
          {dates.map(date=><p key={date}>{date} · {hijri(date).label}</p>)}
          <button type="button" className="seb-btn" onClick={()=>set('annual-'+name,'')}>الرجوع لعدد الأيام لهذا الأصل</button>
        </article>;
      }catch{return <p key={i}>راجعي تاريخ البداية وتاريخ المراجعة.</p>}
    })}
  </>;
}
function Fasting({values:v,apply}:ActionProps){
  const month=v.fastMonth||stamp(new Date()).slice(0,7);
  let dates;
  try{dates=fastCalendar(month,num(v.adjust))}catch{}
  return <>
    <h2>تقويم الإثنين والخميس والأيام البيض</h2>
    <p>مواعيد للتذكير حسب أم القرى في جهازك. راجعي إعلان بلدك قبل الاعتماد. نستبعد رمضان ويوم الفطر و١٠ إلى ١٣ ذي الحجة من الاقتراحات. اختاري فرق يوم عند اختلاف بداية الشهر.</p>
    <p><a href="https://binbaz.org.sa/fatwas/14896/الايام-التي-يستحب-فيها-الصيام" target="_blank" rel="noreferrer">مرجع الأيام</a> · <a href="https://www.dar-alifta.org/ar/fatwa/details/11109/حكم-صيام-الثالث-عشر-من-شهر-ذي-الحجة" target="_blank" rel="noreferrer">أيام التشريق</a></p>
    <label className="set-field">شهر العرض<input type="month" min="2000-01" max="2076-12" value={month} onChange={e=>apply({...v,fastMonth:e.target.value})}/></label>
    <label className="set-field">تصحيح التاريخ الهجري<select value={v.adjust||'0'} onChange={e=>apply({...v,adjust:e.target.value})}>
      <option value="0">دون تصحيح</option><option value="1">زيادة يوم</option><option value="-1">نقص يوم</option>
    </select></label>
    <p>التنبيه المقترح في الثامنة مساء اليوم السابق، وفعّليه بنفسك من قسم التذكير.</p>
    {!dates?<p role="alert">تحققي من الشهر ودعم أم القرى في جهازك.</p>:<div className="seb-plus-grid">{dates.filter(d=>d.labels.length).map(d=>
      <article data-day key={d.date}><h3>{d.day} · {d.date}</h3><p>{d.lunar} · {d.labels.join(' و')}</p>
        <span>{rows(v.rows).find(r=>r[0]===d.date)?.[1]==='نعم'?'مسجل في أيام الصوم':''}</span></article>)}</div>}
    {dates&&!dates.some(d=>d.labels.length)&&<p>لا توجد أيام مقترحة في هذا الشهر.</p>}
  </>;
}
function PrayerList({values:v,apply}:ActionProps){
  const [message,say]=useState('');
  function load(){
    try{
      const saved=getDraft(781)?.inputs;
      if(!saved)throw Error('احفظي جدول الصلاة في 781 لهذا اليوم أولًا.');
      run(781,saved);
      const selected=rows(saved.times).filter(r=>prayers.includes(r[0])&&r[0]!=='الشروق');
      if(new Set(selected.map(r=>r[0])).size!==5||selected.length!==5)throw Error('راجعي أسماء الصلوات الخمس في الجدول.');
      const zone=saved.sourceTable===saved.times?saved.sourceZone:'';
      const date=zoneDay(new Date(),zone||undefined).date;
      if(saved.sourceDay&&saved.sourceDay!==date)throw Error('حدّثي جدول 781 ليومك أولًا.');
      const fields={...v,prayer:v.prayer||'الفجر',adhkar:v.adhkar?.trim()?v.adhkar:shortList,
        prayerDay:date,prayerZone:zone||'',prayerTimes:selected.map(r=>r.join(' | ')).join('\n'),prayerDelay:v.prayerDelay||'15'};
      run(790,fields);apply(fields);say('راجعي الأوقات ثم اختاري تفعيل المواعيد القادمة. استوردي جدولًا جديدًا كل يوم.');
    }catch(e:any){say(e.message)}
  }
  return <>
    <h2>مراجعة الأذكار بعد الصلوات الخمس</h2>
    <p>استيراد توقيتات اليوم من <a href="#/tool/781">781</a> مع إبقاء قائمتك. عند تركها فارغة نضيف استغفارًا ودعاءً من <a target="_blank" rel="noreferrer" href="https://binbaz.org.sa/fatwas/9408/اذكار-عقب-الصلوات">أذكار عقب الصلوات</a>. راجعي وقت كل صلاة قبل تفعيل التذكير.</p>
    <button className="seb-btn" onClick={load}>استيراد الصلوات الخمس لهذا اليوم</button>
    <p role="status">{message}</p>
    {v.prayerTimes&&<>
      <p>{v.prayerDay} · {v.prayerZone||'توقيت الجهاز'}</p>
      <p style={{whiteSpace:'pre-line'}}>{v.prayerTimes}</p>
      <label className="set-field">دقائق بعد وقت كل صلاة<input type="number" min="0" max="120" value={v.prayerDelay} onChange={e=>apply({...v,prayerDelay:e.target.value})}/></label>
      <p>مع تفعيل مواعيد اليوم تظهر القائمة هنا تلقائيًا عندما تكون الأداة مفتوحة. في بقية الصفحات تظهر الصيغة المختصرة إن اختيرت، ولا نخزّن نصوصك الشخصية ضمن التذكير.</p>
      <button className="seb-btn" onClick={()=>apply({...v,prayerTimes:''})}>إلغاء الربط لهذا الجدول</button>
    </>}
  </>;
}
export default function CalendarTools(props:ActionProps){
  return <section className="seb-plus" data-calendar={props.id}>
    {props.id===787?<Fasting {...props}/>:props.id===762?<Anniversary {...props}/>:props.id===790?<PrayerList {...props}/>:<City {...props}/>}
  </section>;
}
