import React,{useEffect,useState} from 'react';
import {run} from '../../tool-engine.mjs';
import {calendar,proposals,stamp} from './schedules.mjs';
import {addAlarms,Alarm,cancelAlarm,readAlarms} from './reminderStore';
import {download,Fields} from './mediaStore';
const names={once:'مرة واحدة',daily:'يوميًا',weekly:'أسبوعيًا',monthly:'شهريًا',yearly:'سنويًا'};
type Suggestion={label:string;at:string;repeat:string};
type Props={id:number;values:Fields;output:string[];change:(key:string,value:string)=>void};

export default function Reminders({id,values,output,change}:Props) {
  const [saved,setSaved]=useState(()=>readAlarms().filter(a=>a.id===id));
  const [msg,say]=useState(''),[details,include]=useState(false),[show,setShow]=useState('');
  const [draft,edit]=useState<Suggestion>({label:'',at:'',repeat:'once'});
  const suggestions:Suggestion[]=React.useMemo(()=>output.length||id===787||(id===966&&values.pots)?proposals(id,values,output):[],[id,values,output]);
  const next=suggestions.filter(a=>new Date(a.at)>new Date());
  const [index,focus]=useState(-1);
  function select(i:number){
    focus(i);
    const s=suggestions[i]||{label:'',at:'',repeat:'once'};
    edit({...s});say('');
  }
  useEffect(()=>{
    select(Math.max(suggestions.findIndex(a=>new Date(a.at)>new Date()),suggestions.length?0:-1));
    setShow('');
  },[suggestions]);
  useEffect(()=>{
    const refresh=()=>setSaved(readAlarms().filter(a=>a.id===id));
    const due=(e:CustomEvent<Alarm[]>)=>{if(id===790){const current=e.detail.find(a=>a.id===790);if(current)setShow(current.prayer||'current')}};
    for(const k of ['storage','seb-reminders-changed'])window.addEventListener(k,refresh);
    window.addEventListener('seb-due',due);
    return ()=>{for(const k of ['storage','seb-reminders-changed'])window.removeEventListener(k,refresh);window.removeEventListener('seb-due',due)};
  },[id]);
  function make(items:Suggestion[]) {
    if(!items.length)throw Error('اختاري موعدًا أولًا.');
    return items.map((e,i)=>{
      if(!e.at||!(new Date(e.at)>new Date())||stamp(new Date(e.at))!==e.at)throw Error('اختاري موعدًا مستقبليًا صالحًا.');
      const label=details&&e.label.trim()?e.label.trim():('تذكير الأداة '+id+' · '+(items.length>1?i+1:Math.max(index+1,1)));
      return {...e,label,id,uid:crypto.randomUUID()};
    });
  }
  function schedule(items:Suggestion[],exportFile=false) {
    try {
      const alarms=make(items);
      if(exportFile){
        const body=calendar(alarms);
        download(new Blob([body],{type:'text/calendar;charset=utf-8'}),'reminders-'+id+'.ics');
        say('استوردي الملف في التقويم وتحققي من تشغيل التنبيهات فيه. لا تُحدَّث النسخة المستوردة تلقائيًا.');
      }else{
        const ok=addAlarms(alarms);
        say(ok?'تم تحديث مواعيد هذه الأداة محليًا. راجعي القائمة أدناه.':'التخزين غير متاح. ستبقى التنبيهات حتى إغلاق الصفحة أو تحديثها.');
      }
    }catch(e:any){say(e.message)}
  }
  async function enable() {
    try{
      if(!('Notification'in window))throw Error();
      const granted=await Notification.requestPermission();
      say(granted==='granted'?'سُمح بتنبيهات عامة دون أسماء على هذا الجهاز.':'يمكن استخدام القائمة داخل التطبيق أو تقويم الجهاز.');
    }catch{say('هذا المتصفح لا يتيح الإشعارات هنا. استخدمي تقويم الجهاز.')}
  }
  let card=output;
  if(id===790&&show&&show!=='current')try{card=run(790,{...values,prayer:show})}catch{}
  const meals=id===441?(values.rows||'').split('\n').map(s=>s.trim()).filter(Boolean):[];
  return <section data-reminders={id} className="seb-plus">
    <h2>تذكير بالمواعيد</h2>
    <p>احسبي أولًا لعرض مقترحات من بياناتك أو أضيفي موعدًا بنفسك. راجعي اليوم والساعة بتوقيت جهازك. تعديل المدخلات لا يغيّر التنبيهات المحفوظة.</p>
    <p className="seb-note">يعمل التنبيه داخل التطبيق ما دامت الصفحة مفتوحة ونشطة، وقد يتأخر في الخلفية. عند إغلاقها استخدمي ملف التقويم وتأكدي من الاستيراد وإعدادات الجهاز.</p>
    {[200,441,442,443,446,447,921,925,964].includes(id)&&<strong>للتنظيم فقط. لا تعتمدي على المتصفح وحده في المواعيد الصحية أو الطارئة.</strong>}
    {id===103&&<p>يُقترح تنبيه عند اكتشاف عرض من السعر الذي أدخلتِه، ولا تجري متابعة المتاجر تلقائيًا.</p>}
    {id===426&&<p>تقدير من آخر رصيد مسجل. لا توجد قراءة حيّة للعداد.</p>}
    {id===790&&!values.prayerTimes&&<label className="set-field">وقت مراجعة القائمة بعد الصلاة<input type="time" value={values.remindAt||''} onChange={e=>change('remindAt',e.target.value)}/></label>}
    {show&&output.length>0&&<article data-due-prayer role="status">{card.map((line,i)=><p key={i}>{line}</p>)}</article>}
    {meals.map((line,i)=>{
      const key='meal-'+line;
      return <label key={i} className="set-field">تعليمات الوجبة كما كُتبت لكِ · {line.split('|').slice(0,2).join(' · ')}
        <input value={values[key]||''} maxLength={100} onChange={e=>change(key,e.target.value)}/>
      </label>;
    })}
    {id===612&&<p>حددي وقتًا مناسبًا مع الجيران أولًا. رتبي الزيارة أو المكالمة، وسجّلي إن تمت حتى لا يتكرر الواجب.</p>}
    {id===675&&<label className="set-field">خطوات التجهيز والميزانية<textarea rows={3} placeholder="تأكيد اليوم، اختيار الهدية، حجز المكان" value={values.prepNotes||''} onChange={e=>change('prepNotes',e.target.value)}/></label>}
    {suggestions.length>0&&<label className="set-field">المواعيد المقترحة ({suggestions.length})
      <select data-suggestions value={index} onChange={e=>select(+e.target.value)}>
        <option value="-1">موعد مخصص</option>
        {suggestions.map((a,i)=><option key={i} value={i}>{a.label} · {a.at.replace('T',' ')}{new Date(a.at)<=new Date()?' · مضى':''}</option>)}
      </select>
    </label>}
    <div className="seb-plus-grid">
      <label className="set-field">التاريخ والوقت<input data-alarm-time type="datetime-local" value={draft.at} onChange={e=>edit({...draft,at:e.target.value})}/></label>
      <label className="set-field">التكرار<select value={draft.repeat} onChange={e=>edit({...draft,repeat:e.target.value})}>
        {Object.entries(names).map(([k,v])=><option key={k} value={k}>{v}</option>)}
      </select></label>
    </div>
    <label><input type="checkbox" checked={details} onChange={e=>include(e.target.checked)}/> تضمين الأسماء والأوصاف في تخزين هذا الجهاز وفي ملف التقويم بدل العناوين العامة</label>
    {details&&<label className="set-field">اسم الموعد<input maxLength={160} value={draft.label} onChange={e=>edit({...draft,label:e.target.value})}/></label>}
    <div className="seb-actions">
      <button type="button" className="seb-btn primary" onClick={()=>schedule([draft])}>تفعيل التذكير</button>
      <button type="button" className="seb-btn" onClick={()=>schedule([draft],true)}>تنزيل موعد بمنبّه</button>
      <button type="button" className="seb-btn" onClick={enable}>السماح بإشعارات الجهاز</button>
    </div>
    {next.length>1&&<details><summary>كل المواعيد القادمة من الحساب ({next.length})</summary>
      <p>تستخدم الأوقات الأصلية المقترحة، دون تعديلات الموعد الفردي.</p>
      <ul>{next.map((a,i)=><li key={i}>{a.label} · <bdi>{a.at.replace('T',' ')}</bdi> · {names[a.repeat]}</li>)}</ul>
      <div className="seb-actions">
        <button type="button" className="seb-btn" onClick={()=>schedule(next)}>تفعيل المواعيد القادمة</button>
        <button type="button" className="seb-btn" onClick={()=>schedule(next,true)}>تنزيل تقويم المواعيد القادمة</button>
      </div>
    </details>}
    <p role="status">{msg}</p>
    {saved.length>0&&<h3>المواعيد المفعلة لهذه الأداة</h3>}
    {saved.slice().sort((a,b)=>a.at.localeCompare(b.at)).map(a=>
      <div key={a.uid} data-active-alarm className="seb-alarm">
        <span>{a.label} · <bdi>{a.at.replace('T',' ')}</bdi> · {names[a.repeat]}</span>
        <button type="button" className="seb-btn" onClick={()=>{cancelAlarm(a.uid);say('أُلغي التذكير المحلي. إن استوردتِه في التقويم فاحذفيه هناك أيضًا.')}}>إلغاء التذكير</button>
      </div>)}
  </section>;
}
