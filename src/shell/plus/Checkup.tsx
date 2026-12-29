import React,{useState} from 'react';
import type {ActionProps} from './Household';
import {checkRecord,screenings,terms} from './checkup.mjs';
import {localDay} from './shelf.mjs';
import {western} from './household.mjs';
const link=(url:string,label:string)=><a href={url} target="_blank" rel="noopener noreferrer">{label}</a>;
export default function Checkup({id,values}:ActionProps){
 const [q,set]=useState(''),[day,date]=useState(localDay()),[kind,choose]=useState('بول'),[low,min]=useState(''),[high,max]=useState('');
 function render(){
  if(id===165||id===485){
   const weight=id===485,unit=weight?'بالكيلوجرام':'بعدد التسجيلات';
   const result=checkRecord(id,values,day,kind,low,high);
   return <><h2>مقارنة بحدود المختص</h2>
    <p>استخدمي حدودًا أعطاها لك المختص لهذا اليوم فقط. {weight?'أدخلي الوزن الكلي لهذا التاريخ، لا مقدار الزيادة.':'قارني يومًا مكتمل التسجيل. لا تنتظري نهاية اليوم عند القلق على الرضيع.'} {link(weight?'https://www.nhs.uk/pregnancy/keeping-well/weight-gain/':'https://www.nhs.uk/baby/breastfeeding-and-bottle-feeding/breastfeeding-problems/enough-milk/','مرجع NHS')}</p>
    <div className="seb-plus-grid">
     <label className="set-field">تاريخ السجل<input type="date" value={day} max={localDay()} onChange={e=>{date(e.target.value);min('');max('')}}/></label>
     {!weight&&<label className="set-field">ما الذي نعدّه؟<select value={kind} onChange={e=>{choose(e.target.value);min('');max('')}}><option>بول</option><option>براز</option></select></label>}
     <label className="set-field">الأدنى {unit}<input inputMode="decimal" value={low} onChange={e=>min(e.target.value)}/></label>
     <label className="set-field">الأعلى {unit}<input inputMode="decimal" value={high} onChange={e=>max(e.target.value)}/></label>
    </div>
    <p className="seb-insight" role={result.includes('الآن')?'alert':'status'}>{result}</p>
    <small>تنبيه داخل الشاشة فقط. وقوع الرقم بين الحدين لا يضمن سلامة الحالة. لا تحفظ الأداة هذين الحدين.</small></>
  }
  if(id===871){
   const found=terms.filter(t=>t.slice(0,3).join(' ').toLowerCase().includes(q.toLowerCase().trim()));
   return <><h2>معجم الزيارة</h2><label className="set-field">ابحثي بالاختصار أو بالعربية<input type="search" value={q} onChange={e=>set(e.target.value)}/></label>
    <p>للاختصار أكثر من معنى أحيانًا. اسألي الطبيب عن المقصود في ورقتك. لا يفسر المعجم النتائج.</p>
    {!found.length&&<p role="status">المصطلح غير مدرج. أضيفيه لأسئلتك في سجل الزيارة.</p>}
    <div className="seb-plus-grid">{found.map(([ab,title,body,url])=><article data-spot key={ab}><h3><bdi>{ab}</bdi> • {title}</h3><p>{body}</p>{link(url||'https://www.medlineplus.gov/appendixb.html','MedlinePlus')}</article>)}</div></>
  }
  if(id===189)return <><h2>أساسيات غير دوائية</h2><label className="set-field">الفئة<select value={q} onChange={e=>set(e.target.value)}><option value="">دون خمس سنوات</option><option>أطفال أكبر وبالغون</option></select></label>
   <p>ضمادات معقمة وأربطة وميزان حرارة رقمي. راجعي الصلاحية وطريقة التخزين وضعي المستلزمات بعيدًا عن الأطفال. {link('https://blackcountry.icb.nhs.uk/your-health/find-right-service-you/self-care/keep-well-stocked-medicine-cabinet-home','محتويات الحقيبة')}</p>
   <p>{!q?'للطفل دون خمس سنوات استخدمي الميزان الرقمي تحت الإبط.':'راجعي تعليمات نوع الميزان وطريقة الاستخدام في العمر المحدد.'} {link('https://www.nhs.uk/baby/health/how-to-take-your-babys-temperature/','قياس الحرارة')}</p>
   <small>راجعي الأدوية والجرعات مع صيدلي لكل فرد على حدة.</small></>
  if(id===772)return <><h2>قبل إدخال النسب</h2><p>الفرض نصيب مقدّر. أما التعصيب فقد يأخذ به الوارث ما بقي بعد الفروض بحسب الورثة الموجودين. {link('https://laws-gateway.moj.gov.sa/apis/legislations/v1/ExportDocument/pdf?Serial=4DC3ARZ00YqnoqpraZMxCQ#page=405','شرح نظام الأحوال الشخصية السعودي')}</p>
   <p>في العَول تتجاوز الفروض أصل المسألة فتنقص الحصص بنسبة فروضها. وفي الرد قد يرجع الباقي إلى أصحاب الفروض وفق شروط القانون. {link('https://aliftaa.jo/show-content/205/','مثال تشريعي أردني • المادتان ٣١٢ و٣١٣')}</p>
   <p>لا تستنتجي استحقاقًا من القرابة وحدها. أدخلي صافي التركة والأنصبة المعتمدة من الجهة المختصة في بلدك. بلوغ المجموع ١٠٠٪ يثبت الاتفاق الحسابي فقط.</p></>
  const age=Number(western(q)),valid=/^\d{1,3}$/.test(western(q))&&age<=120;
  const found=screenings.filter(([,a,b])=>!q||(valid&&age>=+a&&age<=+b));
  return <><h2>مقارنة عمرية • برنامج إنجلترا</h2>
   <p>أمثلة من NHS في ٢٨ ديسمبر ٢٠٢٦. لا تنقلي فترات البرنامج لجدولك قبل مراجعة أهلية الفحص مع طبيبتك في بلدك. لا تنتظري موعد الفحص الدوري عند ظهور أعراض.</p>
   <label className="set-field">العمر بالسنوات أو اتركيه فارغًا للكل<input inputMode="numeric" value={q} onChange={e=>set(e.target.value)}/></label>
   {!found.length&&<p role="status">{valid?'لا توجد دعوة دورية في هذه القائمة لهذا العمر. اسألي عن الخيارات الفردية.':'راجعي العمر بالسنوات.'}</p>}
   <div className="seb-plus-grid">{found.map(([title,a,b,n,url,note])=><article data-spot key={title}><h3>{title}</h3>
    <p>من {a} إلى {b} سنة • {n===2?'كل سنتين':'كل '+n+' سنوات'}</p><p>{note}</p>{link(String(url),'شروط البرنامج')}</article>)}</div>
   <small>أدخلي موعد آخر فحص والفترة التي أكدها المختص في الدفتر لتجهيز التذكير.</small></>
 }
 return <section className="seb-plus" data-checkup={id}>{render()}</section>
}
