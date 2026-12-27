import React,{useState,useRef} from 'react';
import type {ActionProps} from './Household';
import {lessons,languageGames,exercises,terms,readings,dayIndex} from './learningData.mjs';
import {localDay,prepare} from './shelf.mjs';
import {num,rows} from './household.mjs';
import {run} from '../../tool-engine.mjs';
import {writeRows} from '../../editRows.mjs';
import type {Fields} from './mediaStore';

function useAction({apply}:ActionProps){
  const [message,set]=useState('');
  const save=(make:()=>Fields)=>{
    try{apply(make());set('تم تحديث الجدول والنتيجة. اختاري الحفظ للاحتفاظ بها على هذا الجهاز.')}
    catch(e){set((e as Error).message)}
  };
  return {save,reset:()=>set(''),status:<p role="status">{message}</p>};
}
type Lesson=[string,string,string,string,string[],number,string];
function LessonToday(props:ActionProps){
  const {values:v}=props,{save,reset,status}=useAction(props);
  const [skill,set]=useState<keyof typeof lessons>('إكسل'),[i,pick]=useState(()=>dayIndex(localDay(),7));
  const [guess,check]=useState(-1),[minutes,time]=useState('10');
  const clean=()=>{check(-1);reset()};
  const [title,explain,task,question,choices,answer,why]=lessons[skill][i] as Lesson;
  const today=localDay(),done=rows(v.rows).some(([d,s])=>d===today&&s===skill);
  return <>
    <h2>درس في عشر دقائق</h2>
    <div className="seb-plus-grid">
      <label className="set-field">المسار<select value={skill} onChange={e=>{set(e.target.value as keyof typeof lessons);clean()}}>
        {Object.keys(lessons).map(s=><option key={s}>{s}</option>)}
      </select></label>
      <label className="set-field">جلسة الأسبوع<select value={i} onChange={e=>{pick(+e.target.value);clean()}}>
        {lessons[skill].map((row,n)=><option key={n} value={n}>{String(row[0])}{n===dayIndex(today,7)?' · اليوم':''}</option>)}
      </select></label>
    </div>
    <article data-lesson>
      <h3>{title}</h3><strong>دقيقتان للفكرة</strong><p>{explain}</p>
      <strong>ست دقائق للتطبيق</strong><p>{task}</p>
      <strong>دقيقتان للمراجعة</strong><p>{question}</p>
      <div className="seb-actions">{choices.map((s,n)=><button className="seb-btn" type="button" key={n} aria-pressed={guess===n} onClick={()=>{check(n);reset()}}><bdi>{s}</bdi></button>)}</div>
      <p aria-live="polite">{guess===answer?'صحيح. '+why:guess!==-1?'راجعي المثال وجربي إجابة أخرى.':''}</p>
    </article>
    <p>يُسجّل وقتك الفعلي بعد التدريب مرة لكل مسار يوميًا من هذا الدرس. يمكنكِ إضافة جلسات أخرى يدويًا بالأعلى.</p>
    {done?<p>هذه المهارة مسجلة اليوم.</p>:<><label className="set-field">دقائق التطبيق الفعلية<input inputMode="numeric" value={minutes} onChange={e=>time(e.target.value)}/></label>
      <button className="seb-btn" type="button" disabled={guess!==answer} onClick={()=>save(()=>prepare(821,v,'rows',[[today,skill,minutes]]))}>أنهيت التدريب، سجلي الوقت</button></>}
    {status}
  </>
}
type Game=[number,number,string,string,number,[string,string][],string];
function English(props:ActionProps){
  const {values:v}=props,{save,reset,status}=useAction(props);
  const age=num(v.age),minutes=num(v.minutes);
  const [choice,pick]=useState(''),[question,at]=useState(0),[guess,check]=useState('');
  const available=(languageGames as Game[]).filter(([a,b,,,m])=>(!age||age>=a&&age<=b)&&(!minutes||m<=minutes));
  const g=available.find(r=>r[2]===choice)||available[0];
  if(!g)return <p>لا تتسع المدة للعبة مناسبة. راجعي السن وأضيفي دقائق إذا رغبتِ.</p>;
  const [,,name,,duration,cards,how]=g;
  const [word,correct]=cards[question%cards.length];
  return <>
    <h2>وقت للإنجليزي باللعب</h2><p>املئي السن والدقائق أعلى الصفحة. اختاري اللعبة وجرّبي البطاقة مع الطفل دون تقييمه.</p>
    <label className="set-field">لعبة اليوم<select value={name} onChange={e=>{pick(e.target.value);at(0);check('');reset()}}>
      {available.map(r=><option key={r[2]}>{r[2]}</option>)}
    </select></label>
    <p>{how} · {duration} د</p>
    <div data-word>
      <p>اختاري معنى <bdi lang="en" dir="ltr"><strong>{word}</strong></bdi></p>
      <div className="seb-actions">{[...cards].sort((a,b)=>a[1].localeCompare(b[1],'ar')).map(([,arabic])=>
        <button type="button" key={arabic} className="seb-btn" aria-pressed={guess===arabic} onClick={()=>check(arabic)}>{arabic}</button>)}</div>
      <p aria-live="polite">{guess===correct?'أحسنتما!':guess?'جرّبا مرة أخرى.':''}</p>
      <button type="button" className="seb-btn" onClick={()=>{at((question+1)%cards.length);check('')}}>الكلمة التالية</button>
      <details><summary>الكلمات ومعانيها</summary>{cards.map(([w,m])=><p key={w}><bdi>{w}</bdi> · {m}</p>)}</details>
    </div>
    <button type="button" className="seb-btn" onClick={()=>save(()=>{
      if(!age||!minutes)throw Error('أدخلي عمر الطفل ودقائق اللعب بالأعلى.');
      const existing=new Set(rows(v.games).map(r=>r[0]));
      const add=available.filter(r=>!existing.has(r[2])).map(r=>[r[2],r[3],r[4],r[5].map(t=>t[0]).join(', ')]);
      if(!add.length)throw Error('الألعاب المناسبة موجودة في الجدول.');
      return prepare(843,v,'games',add);
    })}>تجهيز أسبوع بالألعاب المناسبة</button>
    {status}
  </>
}

const patterns=[['خط أفقي','M278 80 H22'],['موجة','M278 80 Q246 -14 214 80 T150 80 T86 80 T22 80'],['دائرة','M150 20 A60 60 0 1 0 150 140 A60 60 0 1 0 150 20'],['مربع','M210 20 H90 V140 H210 Z']];
function Trace(){
  const [pattern,pick]=useState(1),[lines,draw]=useState<string[]>([]);
  const pointer=useRef<number|null>(null);
  function stroke(e:React.PointerEvent<SVGSVGElement>,start=false){
    const svg=e.currentTarget;
    if(!e.isPrimary||!start&&pointer.current!==e.pointerId)return;
    const mat=svg.getScreenCTM();if(!mat)return;
    const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(mat.inverse());
    const pos=Math.round(point.x)+' '+Math.round(point.y);
    if(start){
      pointer.current=e.pointerId;svg.setPointerCapture(e.pointerId);
      draw(prev=>[...prev.slice(-79),'M'+pos]);
    }else draw(prev=>prev.length&&prev.at(-1)!.length<22000?[...prev.slice(0,-1),prev.at(-1)+' L'+pos]:prev);
  }
  return <>
    <label className="set-field">نموذج للتتبّع<select value={pattern} onChange={e=>{pick(+e.target.value);draw([])}}>{patterns.map(([title],i)=><option key={title} value={i}>{title}</option>)}</select></label>
    <p>اتبعي المسار بإصبعك أو انسخيه على ورقة. الرسم مؤقت ويختفي عند تغيير الشكل.</p>
    <svg data-trace viewBox="0 0 300 160" role="img" aria-label={'تمرين رسم '+patterns[pattern][0]} style={{touchAction:'none',width:'100%',maxWidth:'32rem',display:'block',margin:'auto',background:'#fff',border:'1px solid #afcfc4',borderRadius:'14px'}}
      onPointerDown={e=>stroke(e,true)} onPointerMove={e=>stroke(e)} onLostPointerCapture={()=>{pointer.current=null}}
      onPointerUp={()=>{pointer.current=null}} onPointerCancel={()=>{pointer.current=null}}>
      <path d={patterns[pattern][1]} fill="none" stroke="#728389" strokeDasharray="6 6" strokeWidth="4"/>
      {lines.map((d,i)=><path key={i} d={d} fill="none" stroke="#177365" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>)}
    </svg>
    <div className="seb-actions"><button className="seb-btn" type="button" disabled={!lines.length} onClick={()=>draw(a=>a.slice(0,-1))}>تراجع عن آخر خط</button><button className="seb-btn" type="button" onClick={()=>draw([])}>مسح الرسم</button></div>
  </>
}
function Hands(props:ActionProps){
  const {values:v}=props,{save,status}=useAction(props);
  const [index,pick]=useState(0),r=exercises[index];
  return <>
    <h2>قبل كتابة الحروف</h2>
    <p>اختاري ما يلائم الطفل مع إشراف بالغ. الوقت للتنظيم فقط. اتركي له حرية التوقف مع التعب أو الانزعاج. <a href="https://www.somersetft.nhs.uk/children-and-young-peoples-therapy-service/pre-writing-activities/" target="_blank" rel="noopener noreferrer">أنشطة ما قبل الكتابة من فريق علاج الأطفال في سومرست</a></p>
    <label className="set-field">اختاري تمرينًا<select value={index} onChange={e=>pick(+e.target.value)}>
      {exercises.map(([name],i)=><option key={name} value={i}>{name}</option>)}
    </select></label>
    <p>{r[1]} · {r[2]} د · {r[3]}</p><p>{r[4]}</p>
    <button type="button" className="seb-btn" onClick={()=>save(()=>prepare(856,v,'exs',[r.slice(0,4)],{weeks:v.weeks||'1'},true))}>إضافة التمرين إلى الخطة</button>
    {status}
    <Trace/>
  </>
}
function Reading(props:ActionProps){
  const {values:v}=props,{save,status}=useAction(props);
  const date=v.date||localDay();
  const existing=rows(v.cards);
  const add=readings.filter(([name])=>!existing.some(([t])=>t===name)).map(([n,topic])=>[n,topic,'1','لا','-']);
  const combined=[...existing,...add];
  let i=0;
  try{i=dayIndex(date,combined.length)}catch{return <p>راجعي التاريخ في أعلى النموذج.</p>}
  const current=combined[i],article=readings.find(r=>r[0]===current[0]);
  const [extra,choose]=useState('');
  const selected=readings.find(r=>r[0]===extra)??article;
  function update(read=false){
    save(()=>{
      const next=prepare(865,v,'cards',add,{date});
      if(read&&selected){
        const list=rows(next.cards),row=list.find(row=>row[0]===selected[0]);if(!row)throw Error('لم نجد المقال.');
        row[3]='نعم';next.cards=writeRows(list);run(865,next);
      }
      return next;
    });
  }
  return <>
    <h2>دقيقة للقراءة</h2>
    <p>اختيار {date} عند ضم المقالات · {current[0]}</p>
    <label className="set-field">قراءة من المكتبة<select value={extra} onChange={e=>choose(e.target.value)}>
      <option value="">اختيار اليوم</option>{readings.map(([name])=><option key={String(name)}>{name}</option>)}
    </select></label>
    {selected?<article data-article style={{maxWidth:'38rem',margin:'1rem auto'}}>
      <h3>{selected[0]}</h3><small>{selected[1]} · دقيقة تقريبًا</small>
      {(selected[2] as string[]).map(p=><p key={p}>{p}</p>)}
    </article>:<p>العنوان من قائمتك الخاصة. اختاري مقالًا من المكتبة هنا لقراءة نصه.</p>}
    <div className="seb-actions">
      {add.length>0&&<button type="button" className="seb-btn" onClick={()=>update(false)}>إضافة سبعة مقالات إلى جدول القراءة</button>}
      {selected&&<button type="button" className="seb-btn" disabled={existing.some(r=>r[0]===selected[0]&&r[3]==='نعم')} onClick={()=>update(true)}>ضم المكتبة وتعليم هذا المقال كمقروء</button>}
    </div>{status}
  </>
}
function Glossary(props:ActionProps){
  const {values:v}=props,{save,status}=useAction(props);
  const [context,pick]=useState('');
  const q=v.query?.trim().toLowerCase()||'-';
  const items=terms.filter(r=>(!context||context===r[2])&&(q==='-'||r[0].toLowerCase().includes(q)||r[1].toLowerCase().includes(q)));
  return <>
    <h2>مصطلحات نسمعها في البيت</h2>
    <p>ابحثي في الحقل أعلى الصفحة بكلمة أو اختصار. المعاني تتغير حسب السياق. <a href="https://ar.internetmatters.org/resources/text-dictionary/" target="_blank" rel="noopener noreferrer">للتوسع في اختصارات الرسائل</a></p>
    <label className="set-field">السياق<select value={context} onChange={e=>pick(e.target.value)}>
      <option value="">الكل</option>{[...new Set(terms.map(r=>r[2]))].map(t=><option key={t}>{t}</option>)}</select></label>
    <p aria-live="polite">{items.length} من {terms.length}</p>
    <button type="button" className="seb-btn" disabled={!items.length} onClick={()=>save(()=>prepare(875,v,'cards',items,{query:v.query?.trim()||'-'},true))}>إضافة المعروض إلى معجمي</button>{status}
    {items.map(([term,meaning,,example])=><details key={term}><summary><bdi>{term}</bdi></summary><p>{meaning}</p><p>مثال · {example}</p></details>)}
  </>
}
export default function Learning(props:ActionProps){
  const Tool=({821:LessonToday,843:English,856:Hands,865:Reading,875:Glossary})[props.id];
  return <section className="seb-plus" data-learn={props.id}><Tool key={props.id===843?props.values.age+'/'+props.values.minutes:props.id} {...props}/></section>
}
