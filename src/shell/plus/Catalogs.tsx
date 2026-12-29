import React,{useState} from 'react';
import {prepare,localDay} from './shelf.mjs';
import {num,rows} from './household.mjs';
import {paths,workSites,podcasts,certifications,adultBooks,childBooks,withinDays} from './catalogData.mjs';
import type {ActionProps} from './Household';
import type {Fields} from './mediaStore';

function source(link:string,text:string){
  return <a href={link} target="_blank" rel="noopener noreferrer">{text}</a>;
}
export default function Catalogs({id,values:v,apply}:ActionProps){
  const [message,say]=useState(''),[path,setPath]=useState(0),[days,setDays]=useState('15'),[topic,pick]=useState('');
  const selected=paths[path];
  const asof=v.asof||localDay();
  const checked=(key:string,name:string)=>rows(v[key]).some(([n])=>n===name);
  function put(key:string,proposals:(string|number)[][],patch:Fields={}){
    try{
      const add=proposals.filter(r=>!checked(key,String(r[0])));
      if(!add.length)throw Error('هذه الاختيارات موجودة بالجدول. احتفظنا بتقدمك وملاحظاتك.');
      apply(prepare(id,v,key,add,patch,true));say('تم تحديث الجدول. راجعي النتيجة قبل الحفظ.');
    }catch(e){say((e as Error).message)}
  }
  function card(key:string,label:string,r:(string|number)[],patch:Fields={}){
    const already=checked(key,String(r[0]));
    return <button className="seb-btn" type="button" data-catalog-add disabled={already} onClick={()=>put(key,[r],patch)}>
      {already?'في الجدول':label}
    </button>
  }
  const daily=num(v.daily||'10'),visits=num(days);
  const valid=Number.isInteger(daily)&&daily>=1&&daily<=100&&Number.isInteger(visits)&&visits>=1&&visits<=365;
  const options=valid?withinDays(daily,visits,topic):[];
  const books=rows(v.books);
  const age=num(v.age),kids=childBooks.filter(b=>!v.age||age>=b.lo&&age<=b.hi);
  const podcastRow=(p:typeof podcasts[number])=>[p.name,p.topic,p.minutes,0];
  const platformRow=(p:typeof workSites[number])=>[p.name,p.step,'لا',p.kind];
  return <section className="seb-plus" data-catalog={id}>
    {id===822&&<>
      <h2>مسارات تعلّم بالعربي</h2>
      <p>اختاري المسار وأدخلي الساعات الأسبوعية في الأعلى. سيظهر في حقل المهارة اسم المسار المختار.</p>
      <label className="set-field">المسار المجاني<select value={path} onChange={e=>{setPath(+e.target.value);say('')}}>{paths.map((r,i)=><option key={r.name} value={i}>{r.name}</option>)}</select></label>
      <p>{selected.description}</p>
      {path===1&&<p>{source('https://help.edraak.org/hc/ar/articles/360000029545','دليل الاشتراك المجاني في إدراك')}</p>}
      <div className="seb-plus-grid">{selected.courses.map((c,i)=><article key={c.title}>
        <h3>{i+1}. {c.title}</h3>
        <p>{source(c.link,c.provider)} · {c.level}</p><p>{c.count} {path===0?'درسًا':'جلسات'} · {c.minutes} د تقريبًا لكل {path===0?'درس':'جلسة'}</p>
        <p>{c.goal}</p>
      </article>)}</div>
      <button type="button" className="seb-btn" data-add-path onClick={()=>{
        const other=paths.filter(p=>p!==selected).some(p=>p.courses.some(c=>checked('courses',c.title)));
        if(v.courses?.trim()&&(other||v.skill?.trim()&&v.skill.trim()!==selected.name)){
          say('مسارك الحالي مختلف. احفظي تقدمه أولًا، ثم ابدئي بجدول فارغ لتجنب خلط المسارين.');return
        }
        if(!v.hours?.trim()){say('أدخلي الساعات المتاحة أسبوعيًا في الأعلى.');return}
        put('courses',selected.courses.map(c=>[c.title,c.level,c.count,0,c.minutes]),{skill:selected.name});
      }}>إضافة المسار وحساب الأسابيع</button>
    </>}
    {id===835&&<>
      <h2>أول خطوة للعمل من البيت</h2>
      <p>اكتبي مهارتك وساعاتك بالأعلى ثم اختاري منصة. الروابط لصفحات المساعدة الرسمية. راجعي الشروط والرسوم والأهلية لبلدك، وتجنبي مشاركة بيانات مالية مع أصحاب العروض. لا ضمان للعمل أو الدخل.</p>
      <div className="seb-plus-grid">{workSites.map(p=><article key={p.name}>
        <h3>{p.name}</h3><p>{p.kind}</p><p>{p.step}</p>
        <p>{source(p.link,'دليل البدء الرسمي')}</p>{card('sites','متابعة '+p.name,platformRow(p))}
      </article>)}</div>
    </>}
    {id===837&&<>
      <h2>بودكاست عربي حسب وقتك</h2>
      <p>أدخلي المهمة ومدتها في الأعلى. المدة التقريبية لحلقة مختارة من كل برنامج، وعدّليها للحلقات التالية. الاستماع على موقع الناشر أو منصة العرض بعد فتح الرابط.</p>
      <div className="seb-plus-grid">{[...podcasts].sort((a,b)=>a.minutes-b.minutes).map(p=><article key={p.name}>
        <h3>{p.name}</h3><p>{p.topic}</p>
        <p>{source(p.link,p.episode)} · {p.minutes} د</p>
        {num(v.minutes)>0&&<p>{num(v.minutes)>=p.minutes?'تتسع لها الجلسة':'تحتاج نحو '+Math.ceil(p.minutes/num(v.minutes))+' جلسات'}</p>}
        {card('pods','إضافة '+p.name,podcastRow(p))}
      </article>)}</div>
      <button type="button" className="seb-btn" onClick={()=>put('pods',podcasts.map(podcastRow))}>إضافة البرامج الثلاثة</button>
    </>}
    {id===838&&<>
      <h2>شهادات في التسويق من HubSpot Academy</h2>
      {v.field?.trim()&&v.field.trim()!=='التسويق الرقمي'&&<p>عنوان قائمتك «{v.field}». كل اختيارات الدليل في التسويق، أضيفي منها فقط ما يناسب مجال القائمة.</p>}
      <p>وصف المزوّد هذه الدورات بأنها مجانية مع شهادة وقت المراجعة. تحققي من لغة الدورة ومتطلبات الاختبار واستمرار المجانية وقبولها لدى جهة العمل. لا نسجّل نيابة عنك ولا نفترض اعترافًا محليًا.</p>
      <p>تُضاف الشهادة بانتظار مراجعتك. غيّري «تحققتِ» بعد فتح الصفحة الرسمية فقط. الشرطة في التاريخ تعني أننا لا نملك موعد إغلاق مؤكدًا.</p>
      <div className="seb-plus-grid">{certifications.map(c=><article key={c.title}>
        <h3>{c.field}</h3><p>{c.focus}</p><p>{source(c.link,c.title)}</p>
        {card('courses','إضافة للمراجعة',[c.title,'HubSpot Academy','مجانية','-','لا'],{field:v.field||'التسويق الرقمي',asof})}
      </article>)}</div>
    </>}
    {id===862&&<>
      <h2>كتاب في الوقت المتاح</h2>
      <p>عدد الصفحات بحسب نسخة هنداوي المرتبطة بما فيها الغلاف. يحدد الاقتراح عدد الجلسات اللازمة لكل كتاب منفرد. تضيف الخطة انتظار الكتب السابقة وأيام الراحة.</p>
      <div className="seb-plus-grid">
        <label className="set-field">عدد جلسات القراءة المتاحة<input inputMode="numeric" value={days} onChange={e=>{setDays(e.target.value);say('')}}/></label>
        <label className="set-field">المجال<select value={topic} onChange={e=>{pick(e.target.value);say('')}}><option value="">كل المجالات</option>{[...new Set(adultBooks.map(r=>r.topic))].map(t=><option key={t}>{t}</option>)}</select></label>
      </div>
      <p>اضبطي الصفحات اليومية وأيام القراءة أعلى الصفحة. البداية الافتراضية عشر صفحات يوميًا طوال الأسبوع.</p>
      <p data-summary aria-live="polite">{!valid?'من ١ إلى ١٠٠ صفحة يوميًا، ومن ١ إلى ٣٦٥ جلسة.':options.length?options.length+' كتب في حدود '+(daily*visits)+' صفحة':'لا يتسع الوقت لكتاب كامل من هذه المجموعة. زيدي الجلسات أو اختاري مجالًا آخر.'}</p>
      <div className="seb-plus-grid">{options.map(b=><article key={b.id}>
        <h3>{b.title}</h3><p>{b.topic} · {b.pages} صفحة · {b.visits} جلسة</p><p>{source(b.link,'نسخة الناشر PDF')}</p>
        {card('books','إضافة للقراءة',[b.id,b.title,b.pages,0,books.some(r=>r[4]==='حالي'||r[4]==='لاحق')?'لاحق':'حالي'],{daily:v.daily||'10',weekdays:v.weekdays||'0,1,2,3,4,5,6',asof})}
      </article>)}</div>
    </>}
    {id===878&&<>
      <h2>رف الأطفال</h2>
      <p>رشّحنا كتبًا عربية متاحة من ناشريها بناءً على طول النص ومستوى المفردات ونوع القراءة، من الصور والقراءة بمشاركة بالغ إلى فصول أطول ونقاش أدبي. الأعمار اجتهاد تنظيمي. راجعي النص والرسومات قبل اختيار الكتاب لطفلك.</p>
      {!age&&<p>اكتبي عمر الطفل بالأعلى لتصفية الاختيارات قبل الإدراج.</p>}
      {v.age&&!Number.isInteger(age)||v.age&&!kids.length?<p>اختاري عمرًا صحيحًا من سنة إلى ١٨.</p>:null}
      <div className="seb-plus-grid">{kids.map(b=><article key={b.title}>
        <h3>{b.title}</h3><p>من {b.lo} إلى {b.hi} سنة · {b.pages?b.pages+' صفحة':'قراءة مصوّرة'}</p>
        <p>{b.focus}</p><p>{source(b.link,b.pages?'نسخة هنداوي PDF':'القصة بالعربية على Storybooks Canada')}</p>
        {card('cards','ضيفي الكتاب لمراجعته',[b.title,b.lo,b.hi,b.kind,b.focus,'لا'])}
      </article>)}</div>
    </>}
    <p role="status">{message}</p>
    <small>رُوجعت روابط المصادر في ٢٧ ديسمبر ٢٠٢٦. قد تتغير الإتاحة أو الشروط لاحقًا. يفتح كل رابط موقعًا خارجيًا عند اختياره.</small>
  </section>
}
