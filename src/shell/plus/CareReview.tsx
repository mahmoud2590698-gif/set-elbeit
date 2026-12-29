import React,{useState} from 'react';
import type {ActionProps} from './Household';
import {western} from './household.mjs';
import {localDay} from './shelf.mjs';
const ref=(href:string,title:string)=><a href={href} target="_blank" rel="noopener noreferrer">{title}</a>;
const lines=(s:string)=>(s||'').split('\n').filter(x=>x.trim()).map(x=>x.split('|').map(y=>y.trim()));
const meals=[
 ['بيض مطهو بالكامل مع عيش','بيض، عيش'],
 ['زبادي وفاكهة مطهية','زبادي، تفاح'],
 ['شوربة عدس وجزر','عدس، جزر، بصل، ثوم، مرقة خضار']
];
const normalize=(s:string)=>s.normalize('NFKC').replace(/[\u064b-\u065fـ]/g,'').replace(/[إأآ]/g,'ا').trim();
function Food({id,values,apply}:ActionProps){
 const allergy=id===29;
 const [mode,setMode]=useState('');
 const diet=mode||values.mode||'الاتنين';
 const keys=(allergy?(values.watch||'').split(/[،,]/):lines(values.rules).map(r=>r[0])).map(normalize).filter(Boolean);
 const ingredients='عدس أحمر، جزر، بصل، ثوم، مرقة خضار'+(diet==='لاكتوز'?'':' معتمدة خالية من الجلوتين');
 const choices=allergy?[['شوربة عدس من غير كريمة',ingredients]]:meals;
 return <>
 <h2>{allergy?'نسخة شوربة العدس حسب النظام':'أفكار لشهية قليلة'}</h2>
 {allergy?<><label>اختاري النظام<select value={diet} onChange={e=>setMode(e.target.value)}>{['جلوتين','لاكتوز','الاتنين'].map(x=><option key={x}>{x}</option>)}</select></label>
 <p>اغسلي العدس واطبخيه مع الخضار والمرقة لحد ما يطرى، ثم اخلطيه من غير كريمة أو زبدة. راجعي ملصقات كل العبوات خصوصًا المرقة، وافصلي أدوات التحضير عن مسببات الحساسية.</p>
 <p>عدم تحمّل اللاكتوز مختلف عن حساسية اللبن. {ref('https://www.nhs.uk/conditions/Lactose-intolerance/','توضيح NHS')}</p></>:<>
 <p>اعرضي الفكرة على المختص إذا فيه صعوبة بلع أو نظام علاجي. راجعي الملح والسكر على العبوة حتى لو مش مكتوبين في اسم المكوّن.</p>
 {ref('https://www.buckshealthcare.nhs.uk/wp-content/uploads/2022/12/CISS-25-Eating-well-with-a-small-appetite-PIL-October-2023.pdf#page=5','أفكار الوجبات من مستشفى باكينغهامشير')} · {ref('https://www.nhs.uk/social-care-and-support/practical-tips-if-you-care-for-someone/how-to-support-someone-you-care-for-with-eating/','مساعدة الشخص وقت الأكل')}</>}
 {choices.map(([title,items])=>{
  const hits=keys.filter(k=>normalize(items).includes(k));
  const added=lines(values.meals).some(row=>row[0]===title);
  return <article key={title}><h3>{title}</h3><p>{items}</p>
  <p>{hits.length?'راجعي قبل الاستخدام — '+hits.join('، '):'المطابقة النصية لا تضمن ملاءمة المكونات.'}</p>
  {!allergy&&<button type="button" disabled={added||lines(values.meals).length>=40} onClick={()=>apply({...values,meals:[values.meals,title+' | '+items].filter(Boolean).join('\n')})}>{added?'مضافة للقائمة':'أضيفي للمراجعة'}</button>}</article>
 })}
 {ref('https://www.diabetes.org.uk/guide-to-diabetes/recipes/red-lentil-soup','الوصفة الأصلية من Diabetes UK')}
 </>
}
function Prices({values}:ActionProps){
 const [country,choose]=useState('eg');
 const [verified,set]=useState<Record<string,string>>({});
 const rows=lines(values.alts);
 return <><h2>مراجعة أسعار العبوات</h2>
 <label>بلد المقارنة<select value={country} onChange={e=>choose(e.target.value)}><option value="eg">مصر</option><option value="sa">السعودية</option></select></label>
 <p>{country==='eg'?<>{ref('https://eservices.edaegypt.gov.eg/EDASearch/SearchRegDrugs.aspx','سجل هيئة الدواء المصرية')} للتحقق من التسجيل. أكّدي السعر بالجنيه مع الصيدلية.</>:<>{ref('https://sfda.gov.sa/ar/drugs-list','قائمة الأسعار الرسمية السعودية')} بالريال.</>}</p>
 <p>راجعي المادة والتركيز والشكل وحجم العبوة والسعر مع الصيدلي. ما تخلطيش العملات أو تستبدلي علاج بناءً على السعر.</p>
 {rows.map((r,i)=>{
  const key=JSON.stringify([country,values.ingredient,i,r]);
  return <label key={key}><input type="checkbox" checked={!!verified[key]} onChange={e=>set({...verified,[key]:e.target.checked?localDay():''})}/>
   {r[0]} · {r[2]} قرص · {r[1]} {country==='eg'?'جنيه':'ريال'} — {verified[key]?'راجعتها يوم '+verified[key]:'أؤكد مراجعتي'}</label>
 })}
 <p>علامات المراجعة للجلسة الحالية فقط، والأسعار من إدخالك.</p></>
}
function Walk(){
 const [plan,edit]=useState('');
 const rows=lines(plan);
 const valid=rows.length>0&&rows.length<=12&&rows.every(r=>r.length===2&&/^\d+$/.test(western(r[0]))&&+western(r[0])>0&&+western(r[0])<=600&&(/^\d+(\.\d+)?$/.test(western(r[1]))&&+western(r[1])>0&&+western(r[1])<=100||r[1]==='-'));
 return <><h2>خطة المشي المتفق عليها مع المختص</h2>
 <p>دليل المستشفى بيذكر بداية قصيرة زي ٥ دقائق ثم زيادة تدريجية حسب التعافي. اتبعي تعليمات فريق الولادة وتوقفي لو ظهرت أعراض. {ref('https://www.whittington.nhs.uk/mini-apps/leaflet/?id=603','دليل ما بعد الولادة')}</p>
 <label>كل أسبوع في سطر، دقائق المشوار | كم أو - لو غير محددة<textarea value={plan} onChange={e=>edit(e.target.value)} maxLength={300}/></label>
 <p>معاينة مؤقتة منفصلة عن سجل المشي الفعلي.</p>
 {valid?<ol>{rows.map(([m,k],i)=><li key={i}>الأسبوع {i+1} — {m} دقيقة · {k==='-'?'بدون مسافة':k+' كم'} {i>0?'(فرق الدقائق '+(+western(m)-+western(rows[i-1][0]))+')':''}</li>)}</ol>:plan&&<p role="alert">راجعي المدة والمسافة وعدد الأسابيع حتى ١٢.</p>}</>
}
function Back({values,output}:ActionProps){
 const rows=lines(values.log).filter(r=>r.length===4&&r[2]==='نعم'&&r[3]!=='-').sort((a,b)=>a[0].localeCompare(b[0]));
 return <><h2>مراجعة روتين المختص</h2>
 <p>لو ظهر فقد إحساس حول الأعضاء التناسلية أو صعوبة جديدة في التبول أو فقد التحكم في البول أو البراز، اتجهي للطوارئ فورًا. {ref('https://www.nhs.uk/conditions/Slipped-disc/','إرشادات NHS للديسك')}</p>
 <p>وقفي الحركة لو زادت الألم وراجعي المختص. المقارنة لآخر تسجيلين لكل تمرين، ومش تصريح باستكماله.</p>
 {output.length>0&&lines(values.plan).map(([name,dose,times],i)=>{
  const a=rows.filter(r=>r[1]===name).slice(-2);
  const diff=a.length===2?+western(a[1][3])-+western(a[0][3]):null;
  return <article key={i}><h3>{name}</h3><p>{dose} · {times} مرة يوميًا حسب إدخالك</p>
   <p>{diff===null?'محتاجين تسجيلين للألم':diff>0?'زاد الألم بمقدار '+diff+' — توقفي وراجعي المختص':diff<0?'قل الألم بمقدار '+(-diff):'الألم بنفس الدرجة'}</p></article>
 })}</>
}
export default function CareReview(p:ActionProps){
 return <section className="seb-plus" data-care={p.id}>
 {p.id===110?<Prices {...p}/>:p.id===543?<Walk/>:p.id===544?<Back {...p}/>:<Food {...p}/>}
 <small>مراجع اطّلعنا عليها في ٢٩ ديسمبر ٢٠٢٦. المحتوى العربي لم يعتمده مختص بعد.</small>
 </section>
}
