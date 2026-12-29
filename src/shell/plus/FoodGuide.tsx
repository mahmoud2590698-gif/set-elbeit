import React,{useState} from 'react';
import {run} from '../../tool-engine.mjs';
import {shelfRows,prepare,localDay} from './shelf.mjs';
import {num,round,rows} from './household.mjs';
import {foodSources,portions,logPortion,lighter,swaps,replacement,suppers,matchedSwaps} from './foodGuide.mjs';
import type {ActionProps} from './Household';
import type {Fields} from './mediaStore';
const link=(href:string,t:string)=><a href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
export default function FoodGuide({id,values:v,apply}:ActionProps){
  const [choice,setChoice]=useState(0),[qty,amount]=useState('1'),[weight,weigh]=useState(false),[msg,say]=useState('');
  const [date,onDate]=useState(localDay()),[time,setTime]=useState('');
  const titles=id===522?portions.map(p=>p.food):id===523?lighter.map(r=>r.name):id===531?suppers.map(r=>r[0]):swaps.map(s=>s.name);
  const p=portions[choice],recipe=lighter[choice],swap=swaps[choice],meal=suppers[choice];
  function put(make:()=>Fields){
    try{const fields=make();run(id,fields);apply(fields);say('تحدّثت النتيجة. احتفظي بها بالحفظ على هذا الجهاز.')}
    catch(e){say((e as Error).message)}
  }
  function addLog(){
    put(()=>{
      if(!date||date>localDay())throw Error('راجعي تاريخ التسجيل حتى اليوم.');
      const row=logPortion(v,p,date,qty,weight);
      return prepare(id,v,'log',[row.log],{ref:shelfRows(v.ref,[row.ref],true)})
    })
  }
  function dinner(){
    put(()=>{
      if(!date||!time||date>localDay())throw Error('أدخلي تاريخًا حتى اليوم ووقت العشاء الفعلي.');
      const current=rows(v.rows);
      if(current.some(([d])=>d===date))throw Error('العشاء مسجل لهذا اليوم. عدلي الوقت في سطر اليوم بدل تكرار التاريخ.');
      return prepare(id,v,'rows',[[date,time]],{['supper'+date]:meal[0]},true)
    })
  }
  const totals=()=>{try{return replacement(swap,qty)}catch{return null}};
  const preview=id===540?totals():null;
  const panel=id===522?'الحصص المصرية':id===523?'وصفات بتعديلات بسيطة':id===540?'بديل حسب المكون':'العشاء وموعد النوم';
  return <section className="seb-plus" data-food-guide={id}>
    <h2>{panel}</h2>
    {id===531&&<>
      <p>الوجبات الكبيرة قرب موعد النوم قد لا تساعد على الراحة. إذا شعرتِ بالجوع يمكن اختيار وجبة صغيرة. عند وجود أعراض ارتجاع ليلية، قد يساعد ترك ثلاث ساعات على الأقل قبل الاستلقاء. هذا التوقيت مرتبط بالأعراض ويختلف حسب حالتك.</p>
      <p>{link(foodSources.sleep,'عادات النوم من NHLBI')} · {link(foodSources.reflux,'الأكل وأعراض الارتجاع من NIDDK')}</p>
    </>}
    <label className="set-field">{id===540?'مكوّن الوصفة':'اختاري من الدليل'}
      <select value={choice} onChange={e=>{setChoice(+e.target.value);say('');amount('1');weigh(false)}}>
        {titles.map((title,i)=><option key={title} value={i}>{title}</option>)}
      </select>
    </label>
    {id===522&&<>
      <p>الحصة هنا {p.unit} بوزن {p.g} جم، تقديرها {p.kcal} سعرة. استخدمي وزن الطعام بعد التحضير، وأضيفي الإضافات غير المذكورة منفصلة.</p>
      <label><input type="checkbox" checked={weight} onChange={e=>{weigh(e.target.checked);amount(e.target.checked?String(p.g):'1');say('')}}/> حساب بالجرامات</label>
    </>}
    {id===523&&<>
      <h3>{recipe.name}</h3>
      <p>قبل التعديل · {recipe.base}</p><p>{recipe.change}</p><p>{recipe.steps}</p>
      <p>{recipe.old} سعرة تقريبًا قبل التعديل و{recipe.next} بعده للمقادير الموضحة. عدد المرات أدناه لوصف عادتك فقط.</p>
    </>}
    {id===540&&<>
      {matchedSwaps(v.items).map(({swap:s,i,kcal,revised})=><article key={i} data-matched>
        <h3>في وصفتك · {s.name}</h3>
        <p>{s.alt} لنفس الكمية، حوالي {revised} بدل {kcal} سعرة، بتطبيق نسبة الدليل {s.after} إلى {s.before} لكل {s.unit}. راجعي تطابق النوع والملصق قبل الإضافة.</p>
        <button type="button" className="seb-btn" onClick={()=>put(()=>{
          const items=rows(v.items);
          items[i]=[String(s.name),kcal,String(s.alt),String(revised)];
          return {...v,items:items.map(r=>r.join(' | ')).join('\n'),referenceSource:'540'}
        })}>تطبيق البديل في نفس السطر</button>
      </article>)}
      <h3>{swap.alt}</h3><p>لكل {swap.unit} · من {swap.before} إلى {swap.after} سعرة تقريبًا. {swap.why}</p>
      <p>اختاري عدد المقادير نفسها في كامل الوصفة. إذا كان المكون مسجلًا يدويًا، عدّلي سطره حتى لا تجمعيه مرتين.</p>
    </>}
    {id===531&&<p>{meal[1]}</p>}
    {(id===522||id===531)&&<label className="set-field">التاريخ الفعلي<input type="date" max={localDay()} value={date} onChange={e=>{onDate(e.target.value);say('')}}/></label>}
    {id===531?<label className="set-field">موعد العشاء<input type="time" value={time} onChange={e=>setTime(e.target.value)}/></label>:
      <label className="set-field">{id===523?'مرات في الأسبوع':id===540?'عدد المقادير':weight?'وزن الكمية بالجرام':'عدد الحصص'}
        <input data-qty inputMode="decimal" value={qty} onChange={e=>{amount(e.target.value);say('')}}/>
      </label>}
    {id===522&&num(qty)>0&&num(qty)<=10000&&<p data-preview>تقدير الكمية {round(p.kcal*(weight?num(qty)/p.g:num(qty)))} سعرة.</p>}
    {preview&&<p data-preview>الفرق التقريبي {round(Number(preview[1])-Number(preview[3]))} سعرة لهذه الكمية.</p>}
    {id===522&&<button type="button" className="seb-btn" onClick={addLog}>إضافة الحصة لليوم</button>}
    {id===523&&<button type="button" className="seb-btn" onClick={()=>put(()=>{
      if(!Number.isInteger(num(qty))||num(qty)<1||num(qty)>21)throw Error('أدخلي من مرة إلى ٢١ مرة أسبوعيًا.');
      return prepare(id,v,'rows',[[recipe.name,recipe.old,recipe.change,recipe.next,num(qty)]],{},true)
    })}>مقارنة النسختين</button>}
    {id===540&&<button type="button" className="seb-btn" onClick={()=>put(()=>{
      if(rows(v.items).some(([n])=>n===swap.name||n.startsWith(swap.name+' (')))throw Error('المكون مسجل. راجعي سطره قبل إدراجه من جديد.');
      return prepare(id,v,'items',[replacement(swap,qty)],{},true)
    })}>إضافة البديل للوصفة</button>}
    {id===531&&<>
      <button className="seb-btn" type="button" onClick={dinner}>تسجيل العشاء وموعده</button>
      {rows(v.rows).map(([d,t])=>v['supper'+d]&&<p key={d} data-meal><bdi>{d} · {t}</bdi> · {v['supper'+d]}</p>)}
    </>}
    <p role="status">{msg}</p>
    {id!==531&&<><p>هذه فروق للطعام وليست أهدافًا للسعرات أو توقعات لتغيّر الوزن. افحصي المكوّنات ومسببات الحساسية، واستعيني بأخصائي تغذية لاحتياجاتك الخاصة.</p>
      <p>{link(foodSources.egypt,'تقديرات الأطعمة المصرية من لا روز')}
        {(id===523||id===540)&&<> · {link(foodSources.milk,'جدول الألبان الكندي')}</>}
        {id===540&&<> · {link(foodSources.fats,'جدول الدهون والصلصات الكندي')}</>}
      </p></>}
    <small>تفتح المراجع باختيارك. آخر مراجعة في ٢٧ ديسمبر ٢٠٢٦.</small>
  </section>;
}
