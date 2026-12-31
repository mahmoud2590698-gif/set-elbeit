import React,{useState} from 'react';
import type {ActionProps} from './Household';
import {western} from './household.mjs';

const directory:Record<string,[string,string[][]]>={
  مصر:['جنيه مصري',[
    ['داليا أحمد عنبه','الطب النفسي وعلاج الإدمان','https://www.vezeeta.com/ar/clinic/دكتورة-داليا-احمد-عنبه','800'],
    ['محمد عزت سليم','الطب النفسي وعلاج الإدمان','https://www.vezeeta.com/ar/clinic/دكتور-محمد-عزت-سليم','500']]],
  السعودية:['ريال سعودي',[
    ['مصطفى محمود','الرياض • الطب النفسي والاستشارات الأسرية','https://saudi.vezeeta.com/ar/دكتور/استشارات-اسرية/الرياض','350'],
    ['مستشفى تناسق','الرياض • فريق الطب النفسي','https://saudi.vezeeta.com/ar/hospital/مستشفى-تناسق-للطب-النفسي']]],
  الأردن:['دينار أردني',[
    ['وليد شنيقات','جبل عمان • الطب النفسي','https://jordan.vezeeta.com/ar/دكتور/علاج-الادمان/حي-نزال-والأخضر','60'],
    ['عبدالرحمن مزهر','شارع الخالدي • الطب النفسي','https://jordan.vezeeta.com/ar/دكتور/علاج-الادمان/شارع-الخالدي','50']]],
  الإمارات:['درهم إماراتي',[
    ['Osama Ali','دبي • استشاري الطب النفسي','https://services.dha.gov.ae/sheryan/wps/portal/home/medical-directory/professional-details?dhaUniqueId=05374817'],
    ['سجل دبي الطبي','ابحثي عن تخصص Psychiatry','https://www.dha.gov.ae/sheryan/wps/portal/home/medical-directory']]],
  قطر:['ريال قطري',[
    ['محمد عمر سالم','المستشفى الأهلي • الطب النفسي','https://ahlihospital.com/en/our-physicians/dr-mohamed-omar-salem/'],
    ['نديم المشمش','المستشفى الأهلي • الطب النفسي','https://www.ahlihospital.com/en/our-physicians/dr-nadim-almoshmosh/']]],
  البحرين:['دينار بحريني',[
    ['د. علاء الصددي','مركز الطب النفسي • الطب النفسي العام','https://www.moh.gov.bh/HealthInstitution/DoctorsDirectory'],
    ['د. جهاد العكري','مركز الطب النفسي • اضطرابات القلق','https://www.moh.gov.bh/HealthInstitution/DoctorsDirectory']]],
  الكويت:['دينار كويتي',[
    ['بحث عيادة وزارة الصحة','الكويت • خدمة البحث عن عيادة','https://e.gov.kw/sites/kgoarabic/Pages/eServices/MOH/FindClinicService.aspx'],
    ['خدمات وزارة الصحة','الكويت • دليل الخدمات الصحية','https://www.moh.gov.kw/ar/Pages/default.aspx']]],
  عمان:['ريال عماني',[
    ['مستشفى المسرة','مسقط • المستشفى الحكومي للطب النفسي','https://moh.gov.om/ar/%d8%a7%d9%84%d9%85%d8%b3%d8%aa%d8%b4%d9%81%d9%8a%d8%a7%d8%aa-%d9%88%d8%a7%d9%84%d9%85%d8%af%d9%8a%d8%b1%d9%8a%d8%a7%d8%aa/%d8%a7%d9%84%d9%85%d8%b3%d8%aa%d8%b4%d9%81%d9%8a%d8%a7%d8%aa-%d8%a7%d9%84%d8%a5%d9%82%d9%84%d9%8a%d9%85%d9%8a%d8%a9/%d9%85%d8%b3%d8%aa%d8%b4%d9%81%d9%89-%d8%a7%d9%84%d9%85%d8%b3%d8%b1%d8%a9/'],
    ['بحث المتخصصين','عمان • خدمة وزارة الصحة','https://moh.gov.om/en/services/individuals/user-services/search-for-healthcare-professionals-in-hospitals-and-health-centers-run-by-moh/']]]
};
export default function Specialists(_:ActionProps){
 const [country,choose]=useState('مصر'),[query,search]=useState(''),[count,setCount]=useState('1');
 const [fees,setFees]=useState<Record<string,string>>({});
 const [currency,list]=directory[country];
 const three=['الأردن','الكويت','البحرين','عمان'].includes(country);
 const scale=three?1000:100;
 const norm=(s:string)=>s.toLowerCase().replace(/[اأإآ]/g,'ا').replace(/ى/g,'ي').trim();
 const matches=list.filter(([name,specialty])=>norm(name+' '+specialty).includes(norm(query)));
 return <section className="seb-plus" data-specialists>
  <h2>ابدئي من بلدك</h2>
  <p>اختيارات محدودة من ثمانية بلدان. افتحي المصدر وراجعي الترخيص والتخصص ونوع الجلسة وتكلفتها قبل الحجز. لا يشمل الدليل كل المختصين.</p>
  <div className="seb-plus-grid">
   <label className="set-field">البلد<select value={country} onChange={e=>{choose(e.target.value);search('');setFees({})}}>{Object.keys(directory).map(c=><option key={c}>{c}</option>)}</select></label>
   <label className="set-field">الاسم أو التخصص<input type="search" value={query} onChange={e=>search(e.target.value)}/></label>
   <label className="set-field">عدد الزيارات المخطط لها شهريًا<select value={count} onChange={e=>setCount(e.target.value)}>{Array.from({length:12},(_,i)=><option key={i}>{i+1}</option>)}</select></label>
  </div>
  <p>أسعار الكشف المنشورة عند المراجعة في ٢٨ ديسمبر ٢٠٢٦ استرشادية. قد تختلف المتابعة عن الكشف الأول. للحساب أدخلي سعر الزيارة الذي تأكدتِ منه. لا تُحفظ هذه القيم عند مغادرة الدليل.</p>
  {!matches.length&&<p role="status">لا توجد نتيجة مطابقة. جرّبي اسمًا آخر أو امسحي البحث.</p>}
  <div className="seb-plus-grid">{matches.map(([name,specialty,url,price])=>{
    const fee=western(fees[name]),valid=(three?/^\d{1,6}(\.\d{1,3})?$/:/^\d{1,6}(\.\d{1,2})?$/).test(fee);
    return <article key={name} data-spot><h3>{name}</h3><p>{specialty}</p>
     <a href={url} target="_blank" rel="noopener noreferrer">{new URL(url).hostname.includes('vezeeta')?'صفحة الحجز على فيزيتا':country==='قطر'?'ملف المستشفى':country==='البحرين'?'دليل أطباء وزارة الصحة':country==='الكويت'||country==='عمان'?'خدمة وزارة الصحة':'سجل هيئة الصحة بدبي'}</a>
     <p>{price?'كشف منشور بقيمة '+price+' '+currency:'استعلمي عن السعر من الجهة'}</p>
     <label className="set-field">سعر الزيارة المؤكد ({currency})<input autoComplete="off" inputMode="decimal" value={fees[name]||''} onChange={e=>setFees({...fees,[name]:e.target.value})}/></label>
     <p role="status">{!fee?'':valid?'التقدير الشهري '+Math.round(Number(fee)*scale)*Number(count)/scale+' '+currency:'اكتبي مبلغًا موجبًا أو صفرًا ب'+(three?'ثلاث منازل عشرية':'منزلتين عشريتين')+' كحد أقصى.'}</p>
    </article>
  })}</div>
  <small>للمقارنة في دفتر الميزانية أدناه استخدمي عملة واحدة في كل مرة.</small>
 </section>
}
