import {num,day,round,rows,western} from './household.mjs';
const minutes=s=>{const [h,m]=western(s).split(':').map(Number);return h*60+m};
function clock(t){
  const pad=n=>String(n).padStart(2,'0'),m=(t+1440)%1440;
  return pad(Math.floor(m/60))+':'+pad(m%60);
}
export function windDown(time,task){
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error('حددي وقت النوم المرغوب.');
  const n=minutes(time);
  return [
    clock(n-50)+' · '+(task?.trim()||'جهّزي أساسيات الصباح أو اتفقي مع شخص في البيت على تقسيم المهام.'),
    clock(n-30)+' · ضعي الهاتف بعيدًا وأوقفي الشاشات.',
    clock(n-15)+' · اختاري نشاطًا هادئًا وجهّزي غرفة هادئة ومريحة.',
    clock(n)+' · وقت النوم الذي اخترتِه. جرّبي تثبيت وقت النوم والاستيقاظ قدر الإمكان.'
  ];
}
export function sleepStats(v){
  const sorted=rows(v.rows).sort((a,b)=>a[0].localeCompare(b[0]));
  const rated=sorted.map(([d,h])=>({d,h:num(h),score:num(v['quality-'+d])})).filter(r=>r.score>=1&&r.score<=5);
  if(!rated.length)return [];
  const average=key=>round(rated.reduce((s,r)=>s+r[key],0)/rated.length);
  return ['تقييمك في '+rated.length+' ليالٍ مسجلة بمتوسط '+average('score')+' من 5، ومتوسط نوم '+average('h')+' ساعة لهذه الليالي فقط.',
    ...rated.slice(-7).map(r=>r.d+' · '+r.h+' ساعة · '+r.score+' من 5')];
}
export function challenge(v){
  const sorted=rows(v.rows).sort((a,b)=>a[0].localeCompare(b[0]));
  const start=v.challengeStart,step=num(v.step);
  if(!start||!Number.isFinite(Date.parse(start))||!(step>0)||step>2000)throw Error('اختاري تاريخ البدء ومقدار التغيير بالجرام.');
  const before=sorted.filter(([date])=>date<start).slice(-7);
  if(!before.length)throw Error('سجّلي كمية يوم واحد على الأقل قبل بداية التحدي.');
  const base=before.reduce((s,r)=>s+num(r[1]),0)/before.length;
  if(step*3>base)throw Error('اختاري خطوة أصغر حتى لا تتجاوز الخطوات الثلاث متوسطك السابق.');
  const ideas=['ابدئي بمشروب واحد وقلّلي السكر المضاف له قليلًا.','جهّزي زجاجة ماء بدل مشروب محلى.','اختاري حبوب إفطار بلا سكر مضاف.','جرّبي فاكهة كاملة مع إفطارك.','راجعي السكر الذي تضيفينه إلى المشروب الثاني.','قارني بيانات منتجين واختاري الأقل سكرًا.','اختاري تغييرًا سهلًا تكررينه الأسبوع القادم.'];
  return {base:round(base),plan:ideas.map((idea,i)=>{
    const date=day(start,i),target=round(base-step*(i<2?1:i<4?2:3));
    const actual=sorted.find(r=>r[0]===date);
    return {date,target,idea,actual:actual?num(actual[1]):null};
  })};
}
export function microwave(v){
  const recipe=rows(v.recipes).find(r=>r[0]===v.dish);
  const watt=num(v.watt),pct=num(v.microPct),rest=num(v.rest);
  if(!recipe||!Number.isInteger(watt)||watt<100||watt>3000||pct<=0||pct>150||!western(v.rest)||rest<0||rest>60||!Number.isFinite(rest))throw Error('اختاري أكلة وأدخلي قدرة الجهاز ونسبة الزمن ومدة الانتظار من تعليمات الوصفة الخاصة به.');
  const seconds=Math.round(num(recipe[1])*60*pct/100);
  if(!(seconds>=2&&seconds<=7200))throw Error('راجعي النسبة وزمن الوصفة الخاصة بالجهاز.');
  const fmt=n=>Math.floor(n/60)+' د و'+n%60+' ث';
  return ['الميكروويف · '+v.dish+' · الإعداد المسجّل '+watt+' واط. لا تُستخدَم حرارة الفرن هنا.',
    'وقت تقريبي من نسبتك لهذا الإعداد '+fmt(seconds)+'، لا يثبت النضج.',
    'اتبعي تعليمات العبوة والوعاء المخصص للميكروويف. عند '+fmt(Math.floor(seconds/2))+' قلّبي الطعام إذا سمحت التعليمات.',
    'استكملي الزمن المتبقي '+fmt(Math.ceil(seconds/2))+' ثم اتركي الطعام '+rest+' دقيقة حسب تعليماتك وتحققي من الحرارة الداخلية المناسبة للصنف.'];
}
export const umrah=[
  'راجعي على نسك المسار المناسب لمحل إقامتك ومتطلبات السفر الحالية لكل فرد.',
  'قارني أسعار الإقامة والنقل وسياسة الإلغاء مع ميزانية الرحلة، ثم سجّلي التكلفة الفعلية أعلاه.',
  'راجعي الحجز والتواريخ والأسماء مع مقدم الخدمة واحتفظي بمرجع الحجز خارج الأداة.',
  'سجّلي الدخول إلى نسك، وافتحي استعراض التصاريح، ثم إصدار تصريح أداء العمرة.',
  'اختاري الموعد المتاح وراجعي بيانات المستفيدين. أكملي الإصدار من نسك وتحققي من ظهور التصريح المطلوب.',
  'راجعي نقطة اللقاء والنقل والحقيبة ووسيلة التواصل ومواعيد الرجوع مع الأسرة.'
];
export function willDraft(v){
  if(!v.willDate||!v.willText?.trim()||!v.beneficiary?.trim())throw Error('أكملي تاريخ المسودة والجهة المعنية والنص.');
  return ['مسودة شخصية للمراجعة · '+v.willDate,'الجهة المعنية · '+v.beneficiary,v.willText.trim(),
    'مكان الأصل أو مرجعه · '+(v.willRef?.trim()||'غير مسجل'),
    'المراجعة المطلوبة · '+(v.willReview?.trim()||'مراجعة شرعية وقانونية محلية قبل الاعتماد'),
    'تظل الديون في سجل مستقل. هذه المسودة غير موثقة ولا تثبت نفاذًا أو استحقاقًا.'];
}
