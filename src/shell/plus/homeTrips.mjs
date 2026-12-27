import {rows,western} from './household.mjs';
import {prepare,cell,localDay} from './shelf.mjs';
const aad='https://www.aad.org/public/everyday-care/';
export const care=[
  {name:'تنظيف الوجه',alternative:'تنظيف لطيف في البيت',steps:[
    'اختاري غسولًا لطيفًا لا يحتوي على كحول. بلّلي الوجه بماء فاتر.',
    'مرّري الغسول بأطراف الأصابع من غير فرك أو ليفة.',
    'اشطفي بماء فاتر وجفّفي بالتربيت بفوطة ناعمة. استخدمي مرطبًا مناسبًا عند الجفاف.'
  ],link:aad+'skin-care-basics/care/face-washing-101'},
  {name:'تهذيب أظافر اليد',alternative:'تهذيب بالمقص والمبرد الشخصي',steps:[
    'استخدمي أدوات شخصية نظيفة. اختاري وقتًا بعد الاستحمام أو ليّني الأظافر بماء فاتر.',
    'قصّي الظفر بخط شبه مستقيم. دوّري الزوايا قليلًا بالمبرد.',
    'نعّمي الحواف في اتجاه واحد دون قص الجلد المحيط أو دفعه، ورطّبي اليدين.'
  ],link:aad+'nail-care-secrets/basics/how-to-trim-nails'},
  {name:'تسريح الشعر',alternative:'فك التشابك بمشط واسع',steps:[
    'اختاري شامبو وبلسمًا مناسبين للشعر. ركّزي الشامبو على فروة الرأس واشطفيه.',
    'وزّعي البلسم. للشعر الكثيف المجعّد فكّي التشابك قبل شطفه، وللناعم المستقيم انتظري حتى يجف قليلًا.',
    'مرّري المشط واسع الأسنان من الأطراف تدريجيًا لأعلى من غير شد.'
  ],link:aad+'hair-scalp-care/hair/healthy-hair-tips'}
];
export function costCheck(v,g,price,times,home){
  const values=[price,times,home].map(western);
  if(values.some(t=>!/^\d+(?:\.\d{1,2})?$/.test(t)))throw Error('اكتبي التكلفتين وعدد المرات، واكتبي ٠ إذا كان البديل بلا تكلفة.');
  return prepare(950,v,'rows',[[g.name,values[0],values[1],g.alternative,values[2]]],{},true)
}
const aap='https://www.healthychildren.org/English/';
export const roadPlay=aap+'family-life/power-of-play/Pages/road-trip-play-ideas-for-backseat-fun.aspx';
export const travelModes=[
  {name:'سيارة',items:['مقعد أمان مناسب ومثبّت حسب تعليماته','خطة توقفات في أماكن آمنة'],tip:'يبقى الطفل مثبتًا في مقعده أثناء السير. خططي لاستراحات منتظمة في مكان آمن. مع الرضيع توقفي نهارًا كل ساعتين إلى ثلاث تقريبًا أو قبلها حسب حاجته. لا تفكّي الحزام أو ترضعيه أثناء السير.',url:aap+'tips-tools/ask-the-pediatrician/Pages/Is-it-safe-for-my-baby-to-travel-in-a-car-seat-a-few-hours-at-a-time.aspx'},
  {name:'طائرة',items:['وثائق الطفل المطلوبة للرحلة','تأكيد المقعد ووسيلة التثبيت المقبولة لدى الناقل'],tip:'راجعي شركة الطيران قبل الحجز بشأن المقعد ووسيلة التثبيت المعتمدة والمناسبة للطفل. ضعي مستلزمات التغيير في حقيبة اليد والتزمي بتعليمات الطاقم.',url:aap+'safety-prevention/on-the-go/Pages/Flying-with-Baby.aspx'}
];
export const ages=[
  {name:'رضيع دون سنة',items:['حفاضات ومناديل ومفرش تغيير','ملابس إضافية','مستلزمات الرضاعة المعتادة'],play:['قابلِي ابتسامته بابتسامة وكرّري مناغاته بهدوء.','احكي له عن الأصوات القريبة بصوت هادي، وتوقفي لو أظهر تعبًا.']},
  {name:'من سنة لأقل من ٣',items:['ملابس بديلة ومستلزمات نظافة','كتاب قماشي أو مصور مناسب لعمره','احتياجات الوجبات المعتادة عند التوقف'],play:['قلّدي صوت حيوان وخليه يشاور على صورته مع المرافق.','سمّي ألوان الحاجات اللي شايفينها وخلّيه يختار لونًا.']},
  {name:'من ٣ إلى ٦ سنوات',items:['ملابس احتياطية','قصة مصوّرة يختارها الطفل','مستلزمات النظافة الشخصية'],play:['دوروا على شكل في السحاب، وكل واحد يوصف اللي شايفه.','ابدئي حكاية بجملة وخلي كل واحد يضيف جملة لدور البطل.']}
];
export function pack(v,child,stage,mode){
  const key=cell(child,'اسمًا مختصرًا للطفل');
  const existing=rows(v.rows);
  return prepare(990,v,'rows',[...stage.items,...mode.items].filter(s=>!existing.some(([n,k])=>n===key&&k===s)).map(s=>[key,s,'لا']))
}
const egypt='https://www.lonelyplanet.com/articles/';
export const places=[
  {name:'القاهرة والجيزة',url:egypt+'egypt-on-a-budget',note:'الزيارات الثقافية قد تكون أوفر صيفًا مع حرارة عالية. قارني أيام الربيع وسبتمبر أيضًا.'},
  {name:'الأقصر وأسوان',url:egypt+'best-time-to-visit-egypt',note:'أبريل خيار يستحق المقارنة لقلة الزحام. راعي شدة الحر في الجنوب صيفًا.'},
  {name:'الغردقة وشرم الشيخ',url:egypt+'egypt-on-a-budget',note:'المنتجعات قد تظل مرتفعة الأسعار في الصيف. راقبي الأسعار الفعلية قبل اختيار موعد العطلة.'},
  {name:'دبي',url:'https://www.visitdubai.com/en/articles/how-to-save-money-on-your-dubai-holiday',note:'الصيف فترة عروض محتملة وحرّ شديد. قارني الفنادق وتكاليف الأنشطة الداخلية.'}
];
export const months='يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر'.split(' ');
export function season(i,m){
  const summer=m>=6&&m<=8;
  if(i===3)return summer?'عروض صيفية محتملة':(m<4||m>=10)?'ذروة السفر':'قارني العروض';
  if(summer)return i===2?'طلب على الشواطئ':'قد يكون أوفر مع حر شديد';
  if(m>=10||m<3)return 'موسم مرتفع';
  return 'فترة انتقالية للمقارنة'
}
export function monthDate(base,m){
  const md='-'+String(m).padStart(2,'0')+'-01';
  const target=base.slice(0,4)+md;
  if(base.slice(0,7)===target.slice(0,7))return base;
  return target<base?String(Number(base.slice(0,4))+1)+md:target;
}
export function trackTrip(v,index,date,weeks){
  const asof=v.asof||localDay();
  if(!/^\d+$/.test(western(weeks)))throw Error('حدّدي مهلة المقارنة بعدد صحيح من الأسابيع.');
  if(!date||date<asof)throw Error('اختاري يوم سفر من تاريخ المتابعة أو بعده.');
  const dest=places[index].name+' • '+season(index,Number(date.slice(5,7)));
  const prev=rows(v.rows).find(([n,d])=>d===date&&n===dest);
  if(prev&&Number(prev[2])!==Number(western(weeks)))throw Error('الرحلة دي مسجّلة بالفعل. عدّلي مهلة المقارنة في السطر الموجود.');
  return prepare(991,v,'rows',prev?[]:[[dest,date,western(weeks)]],{asof})
}
export function addNumbers(v,g){
  const all=rows(v.rows);
  const add=g.contacts.filter(([who,ph])=>{
    const prev=all.find(([s,n])=>s===g.name&&n===who);
    if(prev&&prev[2]!==ph)throw Error('جهة مسجلة برقم مختلف. راجعي سجلّك قبل إضافة الأرقام.');
    return !prev;
  });
  return prepare(997,v,'rows',add.map(item=>[g.name,...item]))
}

// A self-contained printable card. Only fields explicitly selected for export
// appear below. No remote fonts, analytics, JS or resources are loaded.
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function tripCard(incidents,records=''){
  const lines=rows(records);
  const html=incidents.map(g=>'<article><h2>'+escape(g.name)+'</h2>'+
    g.contacts.map(([name,ph,detail])=>'<p><bdi>'+escape(ph)+'</bdi> '+escape(name)+' • '+escape(detail)+'</p>').join('')+
    '<ol>'+g.steps.map(t=>'<li>'+escape(t)+'</li>').join('')+'</ol><footer>'+g.refs.map(([label,link])=>'<a rel="noreferrer noopener" href="'+escape(link)+'">'+escape(label)+'</a>').join(' • ')+'</footer></article>').join('');
  const custom=lines.filter(([s,n,t,m])=>!incidents.some(g=>s===g.name&&g.contacts.some(([a,b,c])=>n===a&&t===b&&m===c)));
  const added=custom.length?'<article><h2>سجلّي الشخصي • راجعي هذه الأرقام</h2>'+custom.map(([s,n,t,m])=>'<p><bdi>'+escape(t)+'</bdi> '+[s,n,m].filter(x=>x&&x!=='-').map(escape).join(' • ')+'</p>').join('')+'</article>':'';
  return '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';style-src \'unsafe-inline\';base-uri \'none\';form-action \'none\'"><title>ست البيت • طوارئ الرحلة في مصر</title>'+
  '<style>*{box-sizing:border-box}body{margin:auto;padding:1rem;max-width:60rem;color:#173535;background:#f3f6f3;font:1rem/1.75 Tahoma,Arial,sans-serif;overflow-wrap:anywhere}h1,h2{margin:0;font-size:1.35rem}header{margin-block-end:1rem}p{margin:.5rem 0}main{display:grid;gap:.8rem;grid-template-columns:repeat(auto-fit,minmax(min(22rem,100%),1fr))}article{background:white;break-inside:avoid;padding:1rem;border-radius:14px;border:1px solid #abd1c4;border-top:4px solid #116253}bdi{font:bold 1.25rem monospace;color:#982e23}ol{padding-inline-start:1.3rem}a,footer{font-size:.9rem;color:#175a54}@media print{body{font-size:10pt;padding:0}main{display:block}article{margin-bottom:.6rem}a,footer{font-size:8pt}}</style>'+
  '<header><h1>ست البيت • طوارئ الرحلة في مصر</h1>داخل مصر فقط. للطوارئ اتصلي مباشرة بالجهة المناسبة. راجعي الأرقام قبل السفر. تمت مراجعة المراجع في ٢٧ ديسمبر ٢٠٢٦.</header><main>'+html+added+'</main></html>';
}
