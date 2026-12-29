import React,{useEffect,useState} from 'react';
import {prepare,localDay,cell} from './shelf.mjs';
import {rows,num} from './household.mjs';
import {resources,routine,atStep,evening,desk,games,classes,activityRecord} from './movement.mjs';
import type {ActionProps} from './Household';
import type {Fields} from './mediaStore';
const link=(href:string,t:string)=><a href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const clock=(t:number)=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');

function Routine(){
  const [level,setLevel]=useState('easy'),[played,setPlayed]=useState(0),[start,setStart]=useState<number|null>(null);
  const [now,setNow]=useState(Date.now);
  const seconds=Math.min(900,Math.floor((played+(start===null?0:Math.max(0,now-start)))/1000));
  const complete=seconds>=900;
  const steps=routine(level==='mid'),stage=atStep(steps,seconds),current=steps[stage.index];
  useEffect(()=>{
    if(start===null||complete)return;
    const timer=window.setInterval(()=>setNow(Date.now()),250);
    return ()=>window.clearInterval(timer);
  },[start,complete]);
  function reset(){setPlayed(0);setStart(null);setNow(Date.now())}
  function toggle(){
    const time=Date.now();setNow(time);
    if(start===null)setStart(time);
    else {setPlayed(played+Math.max(0,time-start));setStart(null)}
  }
  return <>
    <h2>١٥ دقيقة في الصالة</h2>
    <label className="set-field">مستوى الحركة<select disabled={start!==null||played>0} value={level} onChange={e=>setLevel(e.target.value)}>
      <option value="easy">مبتدئة · مشي مريح</option><option value="mid">متوسطة · مع دفع الحائط</option>
    </select></label>
    <p>٦ دقائق للإحماء ثم ٤ للحركة و٥ للتهدئة. الوقت يسمح بالراحة. أوقفي المؤقت لتمديد أي فقرة أو لأخذ استراحة، وأعيديه للصفر قبل تغيير المستوى.</p>
    <article data-current-exercise>
      <h3 aria-live="polite">{current?current.title:'انتهى الوقت المحدد'}</h3>
      {current?<><p>{current.detail}</p><p>المتبقي للحركة <bdi data-tick>{clock(stage.left)}</bdi> · إجمالي الزمن <bdi>{clock(seconds)}</bdi></p></>:<p>راحة طيبة. سجلي فقط الدقائق التي تحركتِ فيها فعلًا.</p>}
      <progress value={seconds} max={900} aria-label="تقدم الجلسة" style={{maxWidth:'100%'}}/>
    </article>
    <div className="seb-actions">
      <button className="seb-btn" type="button" disabled={complete} onClick={toggle}>{start!==null?'إيقاف مؤقت':played?'استكمال الحركة':'ابدئي المؤقت'}</button>
      <button className="seb-btn" type="button" onClick={reset}>تصفير المؤقت</button>
    </div>
    <details><summary>عرض كل الحركات</summary><ol>{steps.map(s=><li key={s.title}><strong>{s.title} · <bdi>{clock(s.sec)}</bdi></strong><p>{s.detail}</p></li>)}</ol></details>
    <p>{link(resources.warm,'الإحماء')} · {link(resources.strength,'الحركة والقوة')} · {link(resources.calm,'الإطالة بعد الحركة')}</p>
  </>
}
export default function Movement({id,values:v,apply}:ActionProps){
  const [msg,say]=useState(''),[date,onDate]=useState(localDay()),[done,finish]=useState(''),[names,participants]=useState('');
  const [game,play]=useState(0),[sport,topic]=useState('يوجا'),[level,ability]=useState('مبتدئة'),[frequency,times]=useState('1');
  function put(make:()=>Fields){
    try{apply(make());say('تمت الإضافة. راجعي الجدول قبل الحفظ على هذا الجهاز.')}
    catch(e){say((e as Error).message)}
  }
  function log(){
    put(()=>{
      if(!date||date>localDay())throw Error('اختاري تاريخًا حتى اليوم.');
      if(id===545){
        const members=cell(names,'المشاركين').split(/[,،]/).map(s=>s.trim()).filter(Boolean);
        if(!members.length||new Set(members).size!==members.length)throw Error('اكتبي لقب كل مشارك مرة واحدة.');
        if(rows(v.rows).some(([d,n])=>date===d&&n===games[game][0]))throw Error('سجلتم النشاط لهذا اليوم. راجعي سطره لتحديث المشاركين.');
        return prepare(id,v,'rows',[[date,games[game][0],members.join('، ')]])
      }
      const {entry,overrides}=activityRecord(id,v,date,done,localDay());
      return prepare(id,v,'rows',[entry],overrides,true)
    });
  }
  const group=classes.filter(s=>s.sport===sport&&(s.level===level||s.level==='الكل'));
  const options=[...new Set(classes.map(s=>s.sport))];
  const title=id===554?'حركات استراحة المكتب':'اختيارات للإطالة مساءً';
  return <section className="seb-plus" data-movement={id}>
    <p>اختاري حركة مريحة في مساحة خالية. توقفي عند الألم أو الدوار أو التوعك. استشيري مختصًا أولًا عند وجود إصابة أو حالة صحية أو حمل أو بعد الولادة، أو إن كنتِ غير متأكدة من ملاءمة الحركة لك.</p>
    {id===541&&<Routine/>}
    {id===545&&<>
      <h2>لعبة نتحرك فيها معًا</h2>
      <p>يشارك بالغ طوال اللعب. اختاروا ما يناسب عمر الطفل وقدرته، وأبعدوا العوائق والأشياء الحادة والقابلة للكسر. لا جري أو رمي على الأشخاص.</p>
      <label className="set-field">اختاري اللعبة<select value={game} onChange={e=>{play(+e.target.value);say('')}}>{games.map(([name],i)=><option key={name} value={i}>{name}</option>)}</select></label>
      <p>{games[game][1]}</p><p>{link(resources.family,'أفكار للنشاط العائلي داخل البيت')}</p>
      <label className="set-field">ألقاب المشاركين بفاصلة<input data-members value={names} onChange={e=>participants(e.target.value)}/></label>
    </>}
    {(id===554||id===557)&&<>
      <h2>{title}</h2><p>اختاري ما يريحك فقط، وابدئي بعد حركة خفيفة. استخدمي كرسيًا ثابتًا بلا عجلات للحركات الجالسة، وخذي وقتك في التنفس دون شدّ مؤلم.</p>
      <div className="seb-plus-grid">{(id===554?desk:evening).map(([title,detail])=><article key={title}><h3>{title}</h3><p>{detail}</p></article>)}</div>
      <p>{link(resources.sitting,'شرح مصور للحركات على الكرسي')}{id===557&&<> · {link(resources.calm,'إطالات بعد الحركة')}</>}</p>
      {id===554&&<p>اختاري هدفك في الأعلى. يبدأ السجل بهدف استراحة واحدة عند غياب هدف سابق.</p>}
    </>}
    {id!==559?<><div className="seb-plus-grid">
      <label className="set-field">تاريخ المشاركة الفعلية<input type="date" value={date} max={localDay()} onChange={e=>{onDate(e.target.value);say('')}}/></label>
      {id!==545&&<label className="set-field">{id===554?'عدد الاستراحات المنجزة اليوم':'دقائق الحركة المنجزة اليوم'}<input inputMode="numeric" data-done value={done} onChange={e=>{finish(e.target.value);say('')}}/></label>}
    </div>
    <button type="button" className="seb-btn" onClick={log}>تسجيل ما أنجزناه</button></>:<>
      <h2>حصص عربية لاختيار خطة التعلّم</h2>
      <p>راجعنا وصف الناشر واللغة والمدة المعلنة والمستوى في عناوين الحصص. لم نختبر الحركات طبيًا، ولا نعتمد وعود تغيير الوزن أو الشكل. شاهدي الحصة أولًا وراعي حاجتك للراحة.</p>
      <p>أدخلي عدد الأيام المتاحة أعلى الصفحة، أو اتركيه ليوم واحد. يضبط الإدراج اختيار الرياضة والمستوى مع إبقاء الدروس الأخرى في قائمتك.</p>
      <div className="seb-plus-grid">
        <label className="set-field">مجال التعلّم<select value={sport} onChange={e=>{topic(e.target.value);say('')}}>{options.map(s=><option key={s}>{s}</option>)}</select></label>
        <label className="set-field">المستوى المطلوب<select value={level} onChange={e=>{ability(e.target.value);say('')}}>{['مبتدئة','متوسطة','متقدمة'].map(l=><option key={l}>{l}</option>)}</select></label>
        <label className="set-field">حصص هذا الدرس أسبوعيًا<input inputMode="numeric" value={frequency} onChange={e=>times(e.target.value)}/></label>
      </div>
      {!group.length&&<p>لم نجد درسًا مطابقًا لهذه الخيارات. غيّري المستوى أو أضيفي قناتك في الأعلى.</p>}
      <div className="seb-plus-grid">{group.map(c=><article key={c.link}>
        <h3>{link(c.link,c.name)}</h3><p>{c.why} · {c.minutes} دقيقة · {c.level}</p>
        <button type="button" className="seb-btn" onClick={()=>put(()=>{
          const freq=num(frequency);
          if(!Number.isInteger(freq)||freq<1||freq>7)throw Error('أدخلي عدد حصص صحيحًا من ١ إلى ٧.');
          const existing=rows(v.channels).some(([n,s,l])=>n===c.name&&s===sport&&l===c.level);
          return prepare(id,v,'channels',existing?[]:[[c.name,c.sport,c.level,c.minutes,freq]],{sport,level,days:v.days||'1'});
        })}>إدراج الدرس وعرض الخطة</button>
      </article>)}</div>
    </>}
    <p role="status">{msg}</p>
    <small>تفتح المراجع والحصص خارج الأداة عند اختيارها، وراجَعنا أوصافها في ٢٧ ديسمبر ٢٠٢٦.</small>
  </section>
}
