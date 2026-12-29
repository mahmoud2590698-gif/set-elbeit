import React,{useState} from 'react';
import type {ActionProps} from './Household';
import {mapsUrl,wholesale,carInputs,deal,recordMarket} from './wholesale.mjs';
const fmt=(n:number)=>n.toLocaleString('ar-EG',{maximumFractionDigits:2});
export default function Wholesale({values,apply}:ActionProps){
  const [code,choose]=useState(0),[name,item]=useState(''),[inputs,fill]=useState(['','','','','0','0']),[msg,say]=useState('');
  const m=wholesale[code],q=deal(inputs),path=mapsUrl([m.name,m.address,'مصر'].join('، '));
  function add(){
    try{apply(recordMarket(values,m,name,inputs));say('أضفنا الوزن الصافي والتكلفة بالنقل. راجعي المقارنة تحت الدليل.')}
    catch(e){say((e as Error).message)}
  }
  return <section className="seb-plus" data-guides={112}>
    <h2>الجملة تستاهل المشوار؟</h2>
    <p>اختاري أقرب منطقة لكِ من ست مناطق مصرية. الدليل للخضار والفاكهة. تأكدي من مدخل السوق وإتاحة الشراء للأفراد وأقل كمية قبل التحرك.</p>
    <label className="set-field">منطقة الشراء<select value={code} onChange={e=>{choose(Number(e.target.value));fill(['','','','','0','0']);say('')}}>
      {wholesale.map((s,i)=><option key={s.area} value={i}>{s.area}</option>)}</select></label>
    <article className="seb-insight"><h3>{m.name}</h3><p>{m.address}</p>
      <a href={m.url} target="_blank" rel="noopener noreferrer">{m.source}</a> • <a href={path} target="_blank" rel="noopener noreferrer">ابحثي عن السوق على الخريطة</a></article>
    <p>آخر مراجعة للدليل ٢٨ ديسمبر ٢٠٢٦. الاختيار حسب المنطقة دون تتبع موقعك. لو السعر بيتغيّر، قارني نفس الصنف والجودة في نفس اليوم.</p>
    <label className="set-field">الصنف<input value={name} maxLength={80} onChange={e=>{item(e.target.value);say('')}}/></label>
    <div className="seb-school-prices">{carInputs.map((label,i)=><label key={label}>{label}
      <input inputMode="decimal" maxLength={10} value={inputs[i]} onChange={e=>{const next=inputs.slice();next[i]=e.target.value;fill(next);say('')}}/></label>)}</div>
    <p>وزّعي مصاريف المشوار على العبوات مرة واحدة. لو هتقسّمي الكمية بين بيوت، اكتبي وزن حصتك وتكلفتها فقط.</p>
    <div className="seb-insight" aria-live="polite" data-net>
      {q.error?q.error:<>
        <strong>{q.delta===0?'نفس تكلفة التجزئة':(q.delta>0?'وفر للعبوة ':'زيادة للعبوة ')+fmt(Math.abs(q.delta))+' ج'}</strong>
        <p>صافي {fmt(q.net)} كجم • الإجمالي {fmt(q.total)} ج • الكيلو الفعلي {fmt(q.unit)} ج</p>
        <p>{q.limit<=0?'تكلفة العبوة وحدها تساوي التجزئة أو تتجاوزها.':'عند نقل بقيمة '+fmt(q.limit)+' ج للعبوة تتساوى التكلفتان.'}</p>
        <p>كمية تكفي نحو {fmt(q.months)} شهر باستهلاكك. ده تقدير للكمية فقط. راجعي قابلية التخزين قبل الشراء.</p>
      </>}
    </div>
    <button type="button" className="seb-btn" disabled={!!q.error||!name.trim()} onClick={add}>قارني بعد النقل والهالك</button>
    {msg&&<p role="status">{msg}</p>}
  </section>
}
