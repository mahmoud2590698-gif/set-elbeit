import React,{useState} from 'react';
import {CopyButton} from '../../ui';
import {stamp} from './schedules.mjs';
import {num,rows} from './household.mjs';
import {profiles,seasons,inspectEvery,pots,potSchedule,growWeeks,problems,localCrops,safeGuide} from './garden.mjs';
import {run} from '../../tool-engine.mjs';
import type {ActionProps} from './Household';

function Water({values:v,apply}:ActionProps){
  const [msg,say]=useState('');
  const set=(k:string,x:string)=>{say('');apply({...v,[k]:x,...(['kind','potSize','season'].includes(k)?{customInterval:''}:{})})};
  const kind=v.kind||profiles[0].name,season=v.season||seasons[0],source=profiles.find(p=>p.name===kind)||profiles[0];
  const today=stamp(new Date()).slice(0,10),start=v.watchStart||v.start||v.asof||today;
  let every=0,plants=[],week=[];
  try{every=inspectEvery(kind,v.potSize,season)}catch{}
  try{plants=pots(v);week=potSchedule(v)}catch{return <p role="alert">راجعي تاريخ بداية الأسبوع وملف الأصص.</p>}
  const save=(list:any[])=>apply({...v,pots:JSON.stringify(list),watchStart:start});
  function add(){
    try{
      const name=(v.potName||kind).trim(),size=num(v.potSize),last=v.lastWater;
      if(!name||plants.some(p=>p.name===name))throw Error('اختاري اسمًا مميزًا لكل أصيص.');
      if(!last||!start||last>start)throw Error('اختاري تاريخ آخر ري قبل بداية الأسبوع أو في نفس اليوم.');
      const n=v.customInterval?num(v.customInterval):inspectEvery(kind,size,season);
      if(!Number.isInteger(n)||n<1||n>31)throw Error('الفاصل من يوم إلى 31 يومًا.');
      const next={...v,watchStart:start,pots:JSON.stringify([...plants,{name,kind,season,size,last,every:n}]),potName:'',customInterval:''};
      pots(next);potSchedule(next);apply(next);say('أُضيف الأصيص. راجعي الأيام ثم افحصي التربة قبل قرار الري.');
    }catch(e:any){say(e.message)}
  }
  return <>
    <h2>خطة أسبوع لفحص التربة</h2>
    <p>يمكنكِ إعداد خطة مستقلة عن سجل الري أعلاه. الفاصل المقترح لتنظيم الفحص فقط، ويمكنك تغييره. التربة قد تجف أسرع في الأصيص الصغير والحر، وتبقى رطبة أطول مع ضعف الضوء.</p>
    <div className="seb-plus-grid">
      <label className="set-field">نوع النبات<select value={kind} onChange={e=>set('kind',e.target.value)}>{profiles.map(p=><option key={p.name}>{p.name}</option>)}</select></label>
      <label className="set-field">اسم الأصيص<input maxLength={60} value={v.potName||''} placeholder={kind} onChange={e=>set('potName',e.target.value)}/></label>
      <label className="set-field">الفصل والظروف<select value={season} onChange={e=>set('season',e.target.value)}>{seasons.map(p=><option key={p}>{p}</option>)}</select></label>
      <label className="set-field">قطر الأصيص بالسنتيمتر<input type="number" min="5" max="100" value={v.potSize||''} onChange={e=>set('potSize',e.target.value)}/></label>
      <label className="set-field">بداية أسبوع الفحص<input type="date" value={start} onChange={e=>set('watchStart',e.target.value)}/></label>
      <label className="set-field">آخر ري للأصيص<input type="date" value={v.lastWater||''} onChange={e=>set('lastWater',e.target.value)}/></label>
    </div>
    <p>{source.rule} <a target="_blank" rel="noreferrer" href={source.link}>مرجع {source.name}</a></p>
    <details><summary>كيف نحدد فاصل الفحص؟</summary>
      <p>القيم التنظيمية في هذه الأداة هي يوم للسرخس، ويومان للبوتس، وأربعة للعصاريات. نخصم يومًا عند الحر ويومًا لقطر 12 سم فأقل، ونضيف يومًا شتاءً عند قلة الضوء ويومًا لقطر 30 سم فأكثر، بحد أدنى يوم. هذه تقديرات قابلة للتعديل وليست فواصل ري موصى بها من المراجع.</p>
      <a href="https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/watering-houseplants" target="_blank" rel="noreferrer">مرجع فحص رطوبة التربة</a>
    </details>
    {every>0&&<label className="set-field">فاصل الفحص بالأيام<input type="number" min="1" max="31" value={v.customInterval??String(every)} placeholder={String(every)} onChange={e=>set('customInterval',e.target.value)}/><small>المقترح {every} يوم</small></label>}
    <button className="seb-btn" onClick={add}>إضافة الأصيص للأسبوع</button>
    <p role="status">{msg}</p>
    {plants.map((p,i)=><article key={p.name} data-pot>
      <h3>{p.name}</h3>
      <p>{p.kind} · {p.size} سم · {p.season} · آخر ري {p.last} · مراجعة كل {p.every} يوم</p>
      <p>{profiles.find(x=>x.name===p.kind)?.rule}</p>
      <button className="seb-btn" onClick={()=>save(plants.filter((_,j)=>j!==i))}>إزالة {p.name} من الخطة</button>
    </article>)}
    {plants.length>0&&<article data-week><h3>الأسبوع من {start}</h3>
      {week.map(w=><p key={w.date}>{w.date} · {w.names.join('، ')||'لا فحص مجدول'}</p>)}
      <CopyButton text={week.map(w=>w.date+' · '+(w.names.join('، ')||'لا فحص مجدول')).join('\n')} label="نسخ أسبوع الفحص"/>
    </article>}
  </>;
}
function Inventory({values:v,apply}:ActionProps){
  const [message,say]=useState('');
  function add(name:string,state:string){
    try{
      if(rows(v.plants).some(r=>r[0]===name))throw Error('موجودة في السجل. راجعي التصنيف والموقع هناك.');
      const plants=[v.plants,[name,state,v.position||'في متناول'].join(' | ')].filter(Boolean).join('\n');
      const next={...v,plants};run(971,next);apply(next);say('أضيفت النبتة. تحققي من مطابقة الاسم العلمي لنبتتك.');
    }catch(e:any){say(e.message)}
  }
  return <>
    <h2>دليل محدود لأربع نباتات منزلية</h2>
    <p>اختاري من بالبيت في النموذج أولًا. اعتمدي على الاسم العلمي المطابق. تعني «آمنة» هنا أنها مدرجة ضمن غير السامة في المرجعين، ويظل المضغ أو الابتلاع غير آمن. أبعدي النباتات عن المتناول. عند الاشتباه في تناول نبتة تواصلي فورًا مع مركز السموم المحلي للطفل أو البيطري للقطة.</p>
    <label className="set-field">مكان النبتة عند إضافتها<select value={v.position||'في متناول'} onChange={e=>apply({...v,position:e.target.value})}><option>في متناول</option><option>بعيد</option></select></label>
    <div className="seb-plus-grid">{safeGuide.map(([name,latin,state,child,cat])=><article key={name}>
      <h3>{name}</h3><bdi>{latin}</bdi>
      <p>{state==='سامة'?'ضارة عند المضغ أو الابتلاع. بديلان غير سامين من الدليل هما سرخس بوسطن ونبتة العنكبوت.':'بديل مصنف غير سام للأطفال والقطط في المصادر المذكورة.'}</p>
      <p><a href={child} target="_blank" rel="noreferrer">مرجع الطفل</a> · <a href={cat} target="_blank" rel="noreferrer">مرجع القطط</a></p>
      <button className="seb-btn" onClick={()=>add(name,state)}>إضافة {name}</button>
    </article>)}</div>
    <p role="status">{message}</p>
  </>;
}
export default function Garden(props:ActionProps){
  const {id,values:v,apply,output}=props;
  const observations=id===969?rows(v.log).map(([date,plant,symptom,,note])=>[plant+' · '+date,symptom+' '+note]):[[v.plant,v.symptom]];
  const month=num(v.growMonth||v.asof?.slice(5,7)||new Date().getMonth()+1),climate=v.climate||'كل الظروف';
  const matching=localCrops.filter(c=>c.months.includes(month)&&(climate==='كل الظروف'||climate===c.climate));
  return <section data-garden={id} className="seb-plus">
    {(id===966||id===980)&&<Water {...props}/>}
    {id===971&&<Inventory {...props}/>}
    {(id===969||id===976)&&<>
      <h2>ما الذي يستحق الفحص؟</h2>
      <p>بعد الحساب تظهر احتمالات من وصف الأعراض لا تكفي وحدها لتشخيص. سجلي الرطوبة الآن قبل إجراء أي تغيير.</p>
      {output.length>0&&observations.map(([title,symptom],i)=>{
        const field='moist-'+title;
        return <article key={i} data-observation><h3>{title} · {symptom}</h3>
          <label className="set-field">التربة عند الفحص<select value={v[field]||''} onChange={e=>apply({...v,[field]:e.target.value})}><option value="">غير معروف</option><option>مبللة</option><option>جافة</option></select></label>
          <ul>{problems(symptom,v[field]).map(s=><li key={s}>{s}</li>)}</ul></article>;
      })}
      <a href="https://extension.umd.edu/resource/diagnose-indoor-plant-problems" target="_blank" rel="noreferrer">دليل جامعة ماريلاند للأعراض</a> · <a href="https://extension.umd.edu/resource/overwatered-indoor-plants" target="_blank" rel="noreferrer">الري الزائد</a>
    </>}
    {id===968&&<>
      <h2>من البذور إلى القطف على الشباك</h2>
      <p>اختاري أعشابًا مناسبة للضوء المتاح. أضيفي تاريخ الزراعة والأسابيع من العبوة في السجل ثم احسبي. غيّري ترتيب المهام حسب نمو النبتة.</p>
      {output.length>0&&growWeeks(v).map(({name,current,list},i)=><details key={i}>
        <summary>{name} · {current>list.length?'مراجعة النضج':'الأسبوع '+current}</summary>
        {list.map(({index,start,step})=>{
          const k='grow-'+name+'-'+start;
          return <label key={k} style={{display:'block',marginBlock:12}}><input type="checkbox" checked={v[k]==='نعم'} onChange={e=>apply({...v,[k]:e.target.checked?'نعم':'لا'})}/> {index} · {start} · {step}</label>;
        })}
      </details>)}
      <a href="https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-herbs" target="_blank" rel="noreferrer">دليل الأعشاب المنزلية</a>
    </>}
    {id===979&&<>
      <h2>مواسم البقوليات في مصر</h2>
      <p>تقويم لأربعة محاصيل في الحقل المكشوف. تحققي من الصنف ومناخ منطقتك قبل البذر. أضيفي الزراعة الفعلية لسجل الحصاد منفصلة.</p>
      <label className="set-field">الشهر الميلادي<select value={month} onChange={e=>apply({...v,growMonth:e.target.value})}>{Array.from({length:12},(_,i)=><option key={i}>{i+1}</option>)}</select></label>
      <label className="set-field">ظروف الموسم<select value={climate} onChange={e=>apply({...v,climate:e.target.value})}>{Array.from(new Set(['كل الظروف',...localCrops.map(c=>c.climate)])).map(s=><option key={s}>{s}</option>)}</select></label>
      <div data-crops>{matching.length?matching.map(c=><p key={c.name}><strong>{c.name}</strong> · {c.time} · {c.climate}</p>):<p>لا يضم هذا الدليل محصولًا للشهر والظروف المختارة.</p>}</div>
      <a href="https://agri.sohag-univ.edu.eg/main/wp-content/uploads/2020/04/إنتاج-خضر-م8.pdf#page=3" target="_blank" rel="noreferrer">مرجع إنتاج الخضر بجامعة سوهاج</a>
    </>}
  </section>;
}
