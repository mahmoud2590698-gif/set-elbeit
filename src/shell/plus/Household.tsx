import React,{useState} from 'react';
import {getDraft} from '../store';
import {educationCosts} from '../../tool-engine.mjs';
import {classifySchool,energy,purchasePlan,quizPlan,rows,starGoals,swap} from './household.mjs';
import {Fields} from './mediaStore';
import {CopyButton} from '../../ui';

export type ActionProps={id:number;values:Fields;output:string[];apply:(v:Fields)=>void};
const rules=[
  ['الشاشات','نختار وقت الشاشة معًا ونضع الأجهزة في مكانها عند انتهائه.'],
  ['الأكل','نجلس معًا، ونأخذ ما نحتاجه ونرتّب مكاننا بعد الأكل.'],
  ['الضيوف','نرحّب بالضيف ونترك له مساحة للكلام.'],
  ['اللعب','نعيد كل لعبة إلى مكانها قبل أن نبدأ لعبة أخرى.'],
  ['الاختلاف','نسمع بعضنا بالدور ونطلب ما نحتاجه بصوت هادئ.'],
  ['النوم','نجهّز أغراض الغد ونختار حكاية قصيرة قبل النوم.'],
  ['الخصوصية','نطرق الباب وننتظر الإذن قبل الدخول.'],
  ['المذاكرة','نحدد مهمة صغيرة ونُنهيها قبل الاستراحة.']
];
const questions=['هل يتكرر التعثر في نفس المهارة في أكثر من تمرين؟','هل ناقشتِ مثالًا محددًا مع المدرّس؟','هل جرّب الطفل خطة منزلية وراجع أخطاءه؟','هل ما زال يحتاج إلى شرح فردي بعد التجربة؟'];

export default function Household({id,values:v,output,apply}:ActionProps) {
  const [msg,say]=useState(''),[a,one]=useState(1),[b,two]=useState(8);
  const [draft,write]=useState(''),[answers,choose]=useState<Record<string,string>>({});
  const [selection,toggle]=useState<string[]>([]), [subject,pick]=useState('');
  const [lines,render]=useState<string[]>([]);
  const subjectList=rows(v.subjects).map(r=>r[0]);
  const topic=subject||subjectList[0]||'';
  function report(get:()=>string[]){
    try {const list=get();render(list);say(list.length?'':'أضيفي البيانات المطلوبة أولًا.')}
    catch(e:any){render([]);say(e.message)}
  }
  function transfer(){
    const saved=getDraft(228);
    if(!saved){say('احفظي سجل التكلفة في الأداة 228 على هذا الجهاز أولًا.');return}
    try {
      const {summaries}=educationCosts(saved.inputs);
      const table=summaries.filter(s=>s.paid>0).map(s=>[s.name,'صافي المدفوع من سجل 228',s.paid/100].join(' | '));
      if(!table.length){say('لا توجد مبالغ مدفوعة في السجل الحالي.');return}
      if(v.rows&&!confirm('استبدال بنود التقرير بالمدفوعات المحفوظة؟'))return;
      apply({...v,rows:table.join('\n')});
      render(summaries.map(s=>s.name+' · متفق عليه '+s.cost/100+' · مدفوع '+s.paid/100+' · متبقٍ '+(s.cost-s.paid)/100));
      say('تم الربط بنسخة سجل '+saved.inputs.year+' حتى '+saved.inputs.until+' عند الاستيراد. أعيدي الاستيراد عند تعديل السجل.');
    } catch{say('راجعي صلاحية السجل 228 وأعيدي حفظه.')}
  }
  const pairs=classifySchool(id===201?v.text:'');
  return <section data-household={id} className="seb-plus">
    {id===44&&<>
      <h2>توزيع مشتريات المونة</h2>
      <p>رتّبي الأصناف بالأولوية. نوزع الدفعات على الأشهر ونرحّل الرصيد المتبقي للشهر التالي. الأسعار إجمالية لكل بند.</p>
      <label className="set-field">الصنف | تكلفته
        <textarea rows={4} value={v.supplies||''} placeholder={'أرز | ٣٠٠\nتمر | ٢٥٠'} onChange={e=>{render([]);apply({...v,supplies:e.target.value})}}/>
      </label>
      <button className="seb-btn" disabled={!output.length||!v.supplies} onClick={()=>report(()=>purchasePlan(v))}>توزيع المشتريات بعد الحساب</button>
    </>}
    {id===61&&<>
      <h2>تبديل أيام المنيو</h2>
      <div className="seb-plus-grid">{[a,b].map((d,i)=><label key={i} className="set-field">{i?'اليوم الثاني':'اليوم الأول'}
        <select value={d} onChange={e=>(i?two:one)(Number(e.target.value))}>{Array.from({length:30},(_,j)=><option value={j+1} key={j}>{j+1}</option>)}</select>
      </label>)}</div>
      <div className="seb-actions">
        <button type="button" className="seb-btn primary" disabled={!output.length} onClick={()=>{
          try{apply({...v,dayOrder:swap(v.dayOrder,a,b)});say('تم التبديل وتحديث قوائم المشتريات.')}
          catch(e:any){say(e.message)}
        }}>تبديل الوجبات والمشتريات</button>
        <button type="button" className="seb-btn" disabled={!v.dayOrder} onClick={()=>{apply({...v,dayOrder:''});say('تمت استعادة الترتيب.')}}>استعادة ترتيب الشهر</button>
      </div>
      <small>احسبي الخطة أولًا. يتغير الإفطار والسحور والتحلية دون تغيير التواريخ.</small>
    </>}
    {id===159&&<>
      <h2>نجوم الحصالة</h2><p>نجمة لكل خُمس من الهدف. اقترحوا مبلغًا أقصى للسحب واتفقوا مع الطفل على الحالات التي يُسمح فيها بالسحب.</p>
      {output.length>0&&starGoals(v).map((line,i)=><p key={i}>{line}</p>)}
      <label className="set-field">اتفاق السحب مع الطفل<textarea value={v.withdrawal||''} placeholder="نراجع الهدف معًا قبل أي سحب ثم نسجّل الرصيد الجديد" onChange={e=>apply({...v,withdrawal:e.target.value})}/></label>
    </>}
    {id===201&&<><h2>المهام والمواعيد في سياقها</h2>
      <p>التصنيف مقترح من كلمات الرسالة. الأوقات النسبية تُفهم بتاريخ الإرسال. راجعي الأصل قبل التصرف.</p>
      {pairs.map(p=><article key={p.i}><strong>رسالة {p.i+1} · {p.types} · {p.times.join('، ')}</strong><p>{p.line}</p></article>)}
    </>}
    {id===219&&<>
      <h2>اختبارات المراجعة</h2>
      <label className="set-field">كل كم أسبوعًا؟<input type="number" min={1} max={12} value={v.testInterval??'2'} onChange={e=>{render([]);apply({...v,testInterval:e.target.value})}}/></label>
      <p>في نهاية كل فترة أغلقي الكتاب، واكتبي أهم فكرة ثم حلّي سؤالًا من كل مجموعة وحدات. راجعي إجاباتك وسجّلي ما يحتاج إعادة.</p>
      <button className="seb-btn" disabled={!output.length} onClick={()=>report(()=>quizPlan(v))}>تحديد مواعيد الاختبارات والوحدات</button>
    </>}
    {id===232&&<>
      <h2>من سجل تكلفة التعليم</h2><p>يقرأ المدفوعات المحفوظة فقط ويستخدم أنصبة كل طفل بعد المرتجعات ومشاركة التكاليف.</p>
      <div className="seb-actions"><button className="seb-btn" onClick={transfer}>استيراد مدفوعات 228</button><a href="#/tool/228">فتح سجل التكلفة</a></div>
    </>}
    {id===244&&<>
      <h2>مراجعة الحاجة للدرس</h2>
      <label className="set-field">المادة المختارة<select value={topic} onChange={e=>pick(e.target.value)}>{subjectList.map((s,i)=><option key={i}>{s}</option>)}</select></label>
      {questions.map((q,i)=><label key={i} className="set-field">{q}
        <select value={answers[topic+i]||''} onChange={e=>choose({...answers,[topic+i]:e.target.value})}>
          <option value="">اختاري</option><option>نعم</option><option>لا</option>
        </select>
      </label>)}
      {topic&&questions.every((q,i)=>answers[topic+i])&&<p role="status">{topic} · {answers[topic+1]==='لا'?'ابدئي بعرض تمرين لم يكتمل على المدرس.':answers[topic+2]==='لا'?'جرّبي خطة منزلية قصيرة ثم راجعي التقدم.':answers[topic+3]==='نعم'&&answers[topic+0]==='نعم'?'ناقشي دعمًا محدد المدة للمهارة المتكررة واتفقوا على موعد إعادة التقييم.':'استمروا في المراجعة وسجّلوا المهارات التي تحسّنت.'}</p>}
    </>}
    {id===266&&<>
      <h2>اختاري المواقف لقواعد البيت</h2>
      <div className="seb-plus-grid">{rules.map(([topic,rule])=><label key={topic}>
        <input type="checkbox" checked={selection.includes(topic)} disabled={selection.length>=5&&!selection.includes(topic)} onChange={e=>toggle(e.target.checked?[...selection,topic]:selection.filter(s=>s!==topic))}/> {topic}
      </label>)}</div>
      <button className="seb-btn primary" disabled={!selection.length} onClick={()=>{
        if(v.rules&&!confirm('استبدال القواعد المكتوبة بالمواقف المحددة؟'))return;
        apply({...v,title:v.title||'قواعد بيتنا',rules:rules.filter(([s])=>selection.includes(s)).map(r=>r.join(' | ')).join('\n')})
      }}>صياغة القواعد المختارة</button>
    </>}
    {id===424&&<>
      <h2>مقارنة استهلاك الأجهزة</h2>
      <p>اكتبي القدرة بالواط وساعات التشغيل الفعلية يوميًا قبل تغيير العادة وبعدها. لا يشمل التقدير تغير القدرة مع أوضاع الجهاز.</p>
      <label className="set-field">الجهاز | واط | ساعات حاليًا | ساعات مقترحة
        <textarea rows={4} placeholder="إضاءة | ٦٠ | ٧ | ٤" value={v.devices||''} onChange={e=>{render([]);apply({...v,devices:e.target.value})}}/>
      </label>
      <button className="seb-btn" disabled={!v.devices} onClick={()=>report(()=>energy(v))}>مقارنة الأجهزة</button>
    </>}
    <div role="status">{msg}</div>
    {lines.length>0&&<div data-derived>{lines.map((s,i)=><p key={i}>{s}</p>)}<CopyButton text={lines.join('\n')} label="نسخ التفاصيل"/></div>}
  </section>
}
