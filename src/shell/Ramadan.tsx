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
export function Ramadan(){
  const [chosen,choose]=React.useState<number[]>([]);
  const [have,stock]=React.useState<string[]>([]);
  const [extra,setExtra]=React.useState('');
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
        <p>انسخيها قبل ما تخرجي من الصفحة.</p>
        <button className="seb-btn" onClick={()=>{choose([]);stock([]);setExtra('')}}>ابدئي من جديد</button></>}
    </section>
    <section className="seb-section"><h2>كمّلي تجهيزاتك</h2><div className="seb-actions">
      <a className="seb-btn" href="#/tool/123"><SebIcon name="wallet"/>ميزانية الشهر</a>
      <a className="seb-btn" href="#/tool/341"><SebIcon name="homeClean"/>تنظيف البيت</a>
      <a className="seb-btn" href="#/tool/1"><SebIcon name="meal"/>منيو الأسبوع</a></div></section>
  </Shell>
}
