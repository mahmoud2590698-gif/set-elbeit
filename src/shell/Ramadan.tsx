import React from 'react';
import {Shell} from './chrome';
import {SebIcon} from './Icons';

const meals=[
  ['فطار','فراخ وبطاطس',['فراخ','بطاطس','بصل','طماطم']],
  ['فطار','كفتة ورز',['لحمة مفرومة','بصل','رز','بقدونس']],
  ['فطار','شوربة عدس',['عدس أصفر','بصل','جزر','عيش']],
  ['فطار','مكرونة بالصلصة',['مكرونة','طماطم','ثوم']],
  ['سحور','فول وسلطة',['فول','طماطم','خيار','ليمون','عيش']],
  ['سحور','بيض وجبنة',['بيض','جبنة','خيار','عيش']],
  ['سحور','زبادي وشوفان',['زبادي','شوفان','موز']],
] as const;
const toggle=<T,>(xs:T[],x:T)=>xs.includes(x)?xs.filter(i=>i!==x):[...xs,x];
const key='seb.ramadan.v1';
function readDraft(){
  try{
    const d=JSON.parse(localStorage.getItem(key)||'null');
    if(d && Array.isArray(d.chosen) && d.chosen.every((i:number)=>Number.isInteger(i)&&i>=0&&i<meals.length)
      && Array.isArray(d.have) && d.have.every((s:unknown)=>typeof s==='string') && typeof d.extra==='string')return d;
  }catch{}
  return null;
}
export function Ramadan(){
  const [draft]=React.useState(readDraft);
  const [save,setSave]=React.useState(Boolean(draft));
  const [warning,warn]=React.useState('');
  const [chosen,choose]=React.useState<number[]>(draft?.chosen??[]);
  const [have,stock]=React.useState<string[]>(draft?.have??[]);
  const [extra,setExtra]=React.useState<string>(draft?.extra??'');
  function forget(){
    setSave(false);
    try{localStorage.removeItem(key);warn('')}
    catch{warn('تعذّر مسح النسخة المحفوظة. راجعي إعدادات المتصفح.')}
  }
  React.useEffect(()=>{
    if(!save)return;
    try{localStorage.setItem(key,JSON.stringify({chosen,have,extra}));warn('')}
    catch{warn('تعذّر الحفظ على الجهاز. انسخي القايمة قبل الخروج.')}
  },[chosen,have,extra,save]);
  const [status,setStatus]=React.useState('');
  const items=[...new Set([...chosen.flatMap(i=>[...meals[i][2]]),...extra.split(/[،,\n]/).map(s=>s.trim()).filter(Boolean)])];
  const needed=items.filter(x=>!have.includes(x));
  const list=['قايمة رمضان',...needed.map(x=>'• '+x)].join('\n');
  React.useEffect(()=>setStatus(''),[chosen,have,extra]);
  return <Shell active="home">
    <section className="seb-hero"><a href="#/">الرئيسية</a>
      <h1>تجهيزات رمضان</h1><p>اختاري أكلة أو أكتر، وهنجمع المشتريات من غير تكرار. الكميات حسب عددكم.</p>
    </section>
    <section className="seb-section pilot-card" data-ramadan>
      <label><input type="checkbox" checked={save} onChange={e=>e.target.checked?setSave(true):forget()}/> احفظي اختياراتي على الجهاز ده</label>
      <p role="status">{warning||(save?'القائمة محفوظة في المتصفح ده. ألغِي الاختيار لمسح النسخة المحفوظة.':'انسخي القايمة قبل الخروج لو مش هتحفظيها.')}</p>
      {['فطار','سحور'].map(kind=><fieldset key={kind}><legend>{kind}</legend>
        <div className="seb-actions">{meals.map(([k,name],i)=>k===kind&&<button className="seb-btn" key={name}
          aria-pressed={chosen.includes(i)} onClick={()=>choose(toggle(chosen,i))}>{name}</button>)}</div></fieldset>)}
      <label>حاجات تانية (اختياري)<input placeholder="تمر، لبن، زيت" value={extra} onChange={e=>setExtra(e.target.value)}/></label>
      {items.length>0&&<><h2>إيه الموجود عندك؟</h2>
        <p>علّمي عليه عشان نشيله من القايمة.</p>
        <div className="seb-actions">{items.map(x=><button key={x} className="seb-btn" aria-pressed={have.includes(x)} onClick={()=>stock(toggle(have,x))}>{x}</button>)}</div>
        <h2 data-pilot-result aria-live="polite">ناقصك {needed.length.toLocaleString('ar-EG')} صنف</h2>
        {needed.length?<><textarea readOnly aria-label="قايمة رمضان" rows={6} value={list} onFocus={e=>e.target.select()}/>
          <button className="seb-btn primary" onClick={async()=>{try{await navigator.clipboard.writeText(list);setStatus('اتنسخت القايمة')}catch{setStatus('اضغطي على القايمة وانسخيها يدويًا')}}}>انسخي القايمة</button>
          <p role="status">{status}</p></>:<p>كل المطلوب موجود عندك.</p>}

        <button className="seb-btn" onClick={()=>{forget();choose([]);stock([]);setExtra('')}}>ابدئي من جديد</button></>}
    </section>
    <section className="seb-section"><h2>كمّلي تجهيزاتك</h2><div className="seb-actions">
      <a className="seb-btn" href="#/tool/123"><SebIcon name="wallet"/>ميزانية الشهر</a>
      <a className="seb-btn" href="#/tool/341"><SebIcon name="homeClean"/>تنظيف البيت</a>
      <a className="seb-btn" href="#/tool/1"><SebIcon name="meal"/>منيو الأسبوع</a></div></section>
  </Shell>
}
