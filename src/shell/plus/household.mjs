export const rows=s=>String(s||'').split('\n').filter(x=>x.trim()).map(line=>line.split('|').map(c=>c.trim()));
export const western=s=>String(s??'').trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/٫/g,'.');
export const num=s=>Number(western(s));
export const round=n=>Math.round(n*100)/100;
export const day=(iso,offset)=>new Date(Date.parse(iso)+offset*864e5).toISOString().slice(0,10);
export function swap(order,a,b){
  if(!Number.isInteger(a)||!Number.isInteger(b)||a<1||b<1||a>30||b>30||a===b)throw Error('اختاري يومين مختلفين من ١ إلى ٣٠.');
  const next=order?order.split(',').map(Number):Array.from({length:30},(_,i)=>i);
  if(next.length!==30||new Set(next).size!==30||next.some(i=>!Number.isInteger(i)||i<0||i>29))throw Error('أعيدي ضبط ترتيب الأيام.');
  [next[a-1],next[b-1]]=[next[b-1],next[a-1]];
  return next.join(',');
}
export function purchasePlan(v) {
  const items=rows(v.supplies);
  if(items.length>120)throw Error('اكتبي حتى ١٢٠ بندًا.');
  const start=new Date(v.asof),until=new Date(v.target_date);
  const stamp=n=>{
    const year=start.getUTCFullYear(),month=start.getUTCMonth()+n;
    return new Date(Date.UTC(year,month,Math.min(start.getUTCDate(),new Date(Date.UTC(year,month+1,0)).getUTCDate())));
  };
  const slots=[];
  for(let i=1;i<=600&&stamp(i)<=until;i++)slots.push(stamp(i));
  if(!slots.length)slots.push(until);
  const total=Math.round(num(v.target)*100),cash=Math.round(num(v.saved)*100);
  const per=Math.ceil(Math.max(0,total-cash)/slots.length);
  let spent=0,index=0;
  const plan=slots.map(d=>({date:d.toISOString().slice(0,10),names:[],amount:0}));
  const excess=[];
  for(const [name,price,...extra] of items){
    if(!name||extra.length||!/^\d+(\.\d{1,2})?$/.test(western(price))||num(price)<=0||num(price)>1e9)throw Error('كل سطر يحتاج اسمًا وتكلفة موجبة، مثل «أرز | ١٥٠».');
    const cents=Math.round(num(price)*100);
    if(cents+spent>Math.max(total,cash)){excess.push(name);continue}
    while(index<plan.length-1 && spent+cents>cash+(index+1)*per)index++;
    plan[index].names.push(name);plan[index].amount+=cents;spent+=cents;
    if(index<plan.length-1&&items.length<=slots.length)index++;
  }
  return [...plan.filter(d=>d.names.length).map(d=>d.date+' · '+d.names.join('، ')+' · '+d.amount/100),
    'إجمالي البنود الموزعة '+spent/100+' · المتاح بعدها '+(Math.max(total,cash)-spent)/100,
    ...(excess.length?['خارج الميزانية · '+excess.join('، ')]:[])];
}
export function classifySchool(text){
  const work=/واجب|تمرين|نشاط|مشروع|حل(?:وا|ّ|\s)|صفحه|صفحة|احفظ|املاء|تسليم|مطلوب|احضار|جيبوا|هاتوا|كراس/;
  const appointment=/موعد|ميعاد|رحله|اجتماع|لقاء|اختبار|امتحان|تجمع|انصراف|الحضور|الساعه|بدايه/;
  const when=/\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?|بعد (?:غد|بكره|بكرا)|بكر[ها]|غدا?|النهارده|اليوم|(?:ال)?(?:احد|اثنين|اتنين|ثلاثاء|تلات|اربعاء|خميس|جمعه|سبت)(?=\s|$|[،.])|(?:الساعه\s*)?\d{1,2}:\d{2}|الساعه\s*\d{1,2}/g;
  return String(text||'').split('\n').map((line,i)=>{
    const s=western(line).replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/[\u064b-\u065f]/g,'');
    const times=s.match(when)||[];
    const categories=[...(work.test(s)?['مهمة']:[]),...(appointment.test(s)||times.length?['موعد']:[])];
    return {line,i,times,types:categories.join(' و')};
  }).filter(v=>v.types);
}
export function starGoals(v){
  return rows(v.kids).map(([child,name,target,saved])=>{
    const percent=100*num(saved)/num(target);
    const stars=Math.min(5,Math.floor(percent/20));
    return child+' · '+name+' · '+'★'.repeat(stars)+'☆'.repeat(5-stars)+' · '+round(percent)+'٪'+(stars<5?' · للنجمة التالية '+round((stars+1)*num(target)/5-num(saved)):' · وصل للهدف');
  });
}
export function quizPlan(v){
  const weeks=Math.floor((Date.parse(v.exam)-Date.parse(v.asof))/6048e5);
  const interval=num(v.testInterval||2);
  if(!Number.isInteger(interval)||interval<1||interval>12)throw Error('اختاري فترة من أسبوع إلى ١٢ أسبوعًا.');
  const subjects=rows(v.subjects);
  if(weeks>520)throw Error('اختاري خطة أقصر من عشر سنوات.');
  const tests=[];
  for(let start=0;start<weeks;start+=interval) {
    const end=Math.min(weeks,start+interval);
    const lines=subjects.map(([subject,units,done])=>{
      const n=num(units)-num(done);
      const lo=num(done)+Math.floor(n*start/weeks)+1,hi=num(done)+Math.floor(n*end/weeks);
      return hi>=lo?subject+' '+lo+(hi>lo?'–'+hi:''):'';
    }).filter(Boolean);
    if(lines.length)tests.push(day(v.asof,7*end-1)+' · '+lines.join('، '));
  }
  return tests;
}
export function energy(v) {
  let baseline=0,next=0;
  const lines=rows(v.devices).map(([name,power,hours,reduced,...rest])=>{
    if(!name||rest.length||[power,hours,reduced].some(x=>!/^\d+(\.\d+)?$/.test(western(x)))||num(hours)>24||num(reduced)>num(hours)||num(power)>1e6)throw Error('راجعي القدرة والساعات. الساعات بعد التغيير لا تتجاوز الحالية أو ٢٤ ساعة.');
    const value=num(power)*num(hours)*30/1000,after=num(power)*num(reduced)*30/1000;
    baseline+=value;next+=after;
    return {value,text:name+' · '+round(value)+' إلى '+round(after)+' ك.و.س خلال ٣٠ يومًا'};
  });
  return [...lines.sort((a,b)=>b.value-a.value).map(r=>r.text),'الفرق التقديري خلال ٣٠ يومًا '+round(baseline-next)+' ك.و.س'];
}
