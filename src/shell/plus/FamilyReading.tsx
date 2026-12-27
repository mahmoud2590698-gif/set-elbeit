import React,{useState} from 'react';
import {prepare,cell,localDay} from './shelf.mjs';
import {rows,num} from './household.mjs';
import {tales,parenting,sources,advice,gifts,sameName,familyNews,newsStart} from './familyReading.mjs';
import type {ActionProps} from './Household';
import type {Fields} from './mediaStore';
const link=(href:string,text:string)=><a target="_blank" rel="noopener noreferrer" href={href}>{text}</a>;
export default function FamilyReading({id,values:v,apply}:ActionProps){
  const [msg,say]=useState(''),[stage,phase]=useState('جهاز'),[topic,filter]=useState('الكل'),[book,pick]=useState(0);
  const [name,rename]=useState(''),[visit,plan]=useState(localDay()),[cap,budget]=useState('');
  const valid=cap.trim()&&Number.isFinite(num(cap))&&num(cap)>=0;
  const selected=parenting[book],age=num(v.age),canRead=Number.isInteger(age)&&age>=2&&age<=12;
  const tips=advice.filter(a=>stage==='-'||a.stage===stage);
  const matches=sources.filter(s=>topic==='الكل'||s.topic===topic);
  const list=tales.filter(s=>!canRead||age>=s.age);
  const have=(k:string,n:string)=>rows(v[k]).some(([t])=>sameName(t,n));
  function propose(make:()=>Fields){
    try{apply(make());say('تحدّثت النتيجة. احتفظنا بحالة البنود التي سجلتِها من قبل.')}
    catch(e){say((e as Error).message)}
  }
  function send(key:string,data:(string|number)[][],patch:Fields={},column=0){
    propose(()=>prepare(id,v,key,data.filter(r=>!rows(v[key]).some(row=>sameName(row[column],String(r[column])))),patch));
  }
  function addNews(){
    propose(()=>{
      if(v.items?.trim()&&v.week&&v.week!==newsStart)throw Error('جدولك يخص أسبوعًا آخر. احتفظنا به دون إضافة أخبار من فترة مختلفة.');
      const added=familyNews.filter(n=>!rows(v.items).some(r=>r[2]===n.title));
      return prepare(id,v,'items',added.map(n=>[n.date,n.cat,n.title,n.publisher,n.effect]),{week:newsStart})
    })
  }
  return <section className="seb-plus" data-family-reading={id}>
    {id===607&&<>
      <h2>هدية للمولود وأهله</h2>
      <p>أسعار استرشادية من صفحات إيكيا مصر وقت المراجعة دون شحن. تأكدي من السعر وإتاحة المنتج وما تحتاجه الأسرة. لا تضعي أي أغراض إضافية في مكان نوم الطفل.</p>
      <div className="seb-plus-grid">
        <label className="set-field">اسم مختصر للعائلة<input data-recipient value={name} maxLength={80} onChange={e=>{rename(e.target.value);say('')}}/></label>
        <label className="set-field">سقف الهدية بالجنيه<input data-budget inputMode="decimal" value={cap} onChange={e=>{budget(e.target.value);say('')}}/></label>
        <label className="set-field">موعد الزيارة<input type="date" value={visit} onChange={e=>plan(e.target.value)}/></label>
      </div>
      {!valid&&<p>أدخلي الميزانية لتصفية الهدايا. الصفر يعرض فكرة دون شراء.</p>}
      <div className="seb-plus-grid">{gifts.filter(g=>!valid||g.cost<=num(cap)).map(g=>{
        const exists=rows(v.rows).some(([family,gift])=>sameName(name,family)&&sameName(gift,g.name));
        const known=rows(v.rows).some(([,gift])=>sameName(g.name,gift));
        return <article key={g.name}><h3>{g.name}</h3><p>{g.tip}</p>
          <p>{g.cost} ج {g.link&&link(g.link,'سعر العبوة')} {valid&&<>· يتبقى {Math.round((num(cap)-g.cost)*100)/100} ج</>}</p>
          {known&&<p>{exists?'سبق تسجيلها لنفس العائلة':'الهدية موجودة لعائلة أخرى'}</p>}
          <button type="button" className="seb-btn" disabled={!valid||exists} onClick={()=>propose(()=>prepare(id,v,'rows',[[cell(name,'اسم العائلة'),g.name,visit,'لا']],{asof:v.asof||localDay()}))}>إضافة للزيارة</button>
        </article>
      })}</div>
      <p>الهدية دون تكلفة تحتاج تجهيزًا فقط. علّميها في خانة الشراء بعد ترتيبها فعلًا. تقارن الأداة الاسم المختصر والهدية كما سُجّلا، فاستعملي اسمًا ثابتًا لكل عائلة.</p>
    </>}
    {id===629&&<>
      <h2>من تجارب العرايس</h2>
      <p>خلاصات عملية بصياغتنا من تجارب منشورة. بعض التجارب من خارج مصر. اختاري ما يناسبك، والشرطة في خانة المدة تستبعد المعلومة الغائبة من المتوسط.</p>
      <label className="set-field">اختاري المرحلة<select value={stage} onChange={e=>{phase(e.target.value);say('')}}>{['خطوبة','جهاز','فرح','بعد الفرح','-'].map(t=><option value={t} key={t}>{t==='-'?'الكل':t}</option>)}</select></label>
      <div className="seb-plus-grid">{tips.map(a=><article key={a.text}><h3>{a.stage}</h3><p>{a.text}</p><p>{link(a.link,a.source)}</p></article>)}</div>
      <button type="button" className="seb-btn" onClick={()=>send('tips',tips.map(a=>[a.text,a.stage,a.months,'لا']),{stage})}>إضافة النصائح ومتابعة تجربتي</button>
    </>}
    {id===805&&<>
      <h2>موعد الحكاية من قصص القرآن</h2>
      <p>صغنا هذه المواقف بمعاني الآيات المحددة. للحفظ والتلاوة افتحي نص الآيات من الرابط. العمر ومدة الحكي والحوار تقدير للأسرة، والأسئلة والعبر أنشطة مقترحة.</p>
      {!canRead&&<p>اكتبي عمر الطفل من سنتين إلى ١٢ سنة بالأعلى لاختيار المناسب للقراءة معك.</p>}
      <div className="seb-plus-grid">{list.map(t=><article key={t.name}>
        <h3>{t.name}</h3><p>{link(t.link,t.ref)} · من عمر {t.age} · {t.time} د تقريبًا</p>
        <details><summary>اقرئي الحكاية</summary><p data-tale>{t.text}</p><strong>نتناقش معًا</strong><p>{t.ask}</p><p>{t.lesson}</p></details>
        <button type="button" className="seb-btn" disabled={!canRead||have('stories',t.name)} onClick={()=>send('stories',[[t.name,t.age,t.time,t.lesson]])}>{have('stories',t.name)?'في الجدول':'إضافة لوقت الحكي'}</button>
      </article>)}</div>
    </>}
    {id===863&&<>
      <h2>من الفكرة إلى التطبيق في البيت</h2>
      <p>خلاصات لأفكار محددة من عرض المؤلف أو مقتطف الناشر. العناوين العربية تعريفية، والأمثلة العملية من إعدادنا، ويمكنك تغييرها بعد الإدراج.</p>
      <label className="set-field">الكتاب<select value={book} onChange={e=>{pick(+e.target.value);say('')}}>{parenting.map((b,i)=><option value={i} key={b.book}>{b.book}</option>)}</select></label>
      <h3>{selected.topic}</h3><p>{selected.author} · {link(selected.link,selected.original)}</p>
      <p>{selected.summary}</p>
      <div className="seb-plus-grid">{selected.steps.map(pt=><article key={pt}><p>{pt}</p></article>)}</div>
      <button type="button" className="seb-btn" onClick={()=>send('books',selected.steps.map(pt=>[selected.book,selected.author,selected.topic,pt,'لا']),{query:selected.topic},3)}>إضافة الخطوتين وعرض الموضوع</button>
    </>}
    {id===864&&<>
      <h2>دليل الجهات الرسمية</h2>
      <p>افتحي المصدر لمراجعة الجهة وتاريخ الصفحة وبلدها. تظل خانة تحققك «لا» إلى أن تختاري تغييرها. اطلبي المشورة المتخصصة لما يتعلّق بحالة شخصية.</p>
      <label className="set-field">مجال البحث<select value={topic} onChange={e=>{filter(e.target.value);say('')}}>{['الكل','صحة','تعليم','قانون','دين'].map(t=><option key={t}>{t}</option>)}</select></label>
      <div className="seb-plus-grid">{matches.map(s=><article key={s.link}><h3>{link(s.link,s.title)}</h3><p>{s.publisher}</p><p>{s.detail}</p></article>)}</div>
      <button type="button" className="seb-btn" onClick={()=>send('srcs',matches.map(s=>[s.publisher+' · '+s.title,s.topic,s.link,'لا']),{topic})}>إضافة المصادر المعروضة</button>
    </>}
    {id===873&&<>
      <h2>أسبوع الأسرة في مصر</h2>
      <p>من ٢١ إلى ٢٧ ديسمبر ٢٠٢٦. هذه نشرة مؤرخة من تقارير منشورة. افتحي المادة الأصلية وتأكدي من تفاصيل منطقتك ومن أي تحديث. ملاحظات الأثر مقترحة ويمكنك تحريرها.</p>
      <div className="seb-plus-grid">{familyNews.map(n=><article key={n.title}><h3>{n.cat} · <bdi>{n.date}</bdi></h3><p>{n.title}</p><p>{n.effect}</p><p>{link(n.link,n.publisher)}</p></article>)}</div>
      <button type="button" className="seb-btn" onClick={addNews}>تجميع أخبار الأسبوع</button>
    </>}
    <p role="status">{msg}</p>
    <small>راجَعنا الروابط في ٢٧ ديسمبر ٢٠٢٦. لا تُفتح المواقع الخارجية قبل اختيارك.</small>
  </section>
}
