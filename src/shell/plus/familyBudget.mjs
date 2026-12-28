import {run} from '../../tool-engine.mjs';
import {western,rows} from './household.mjs';
import {localDay,prepare} from './shelf.mjs';

const bank='https://www.banquemisr.com/';
export const savings=[
  {name:'شهادة ادخار',about:'تربطي مبلغًا لفترة محددة. فيه شهادات بعائد ثابت وأخرى يتغيّر عائدها مع المؤشر المحدد في الشروط.',ask:'متى يحق لكِ الاسترداد الجزئي أو الكامل؟ وما أثره على ما صُرف؟',source:'بنك مصر • الشهادات بالجنيه',url:'https://banquemisr.com/ar-EG/Home/SMEs/Retail-Banking/Accounts-And-Deposits/Certificates/Details-of-Certificates/Certificates-of-deposit-in-the-Egyptian-Pound?sc_lang=ar-EG'},
  {name:'وديعة لأجل',about:'تختاري مدة لإيداع المبلغ. بعض الودائع تصرف العائد في نهاية المدة وتتيح التجديد التلقائي.',ask:'هل تتجدد تلقائيًا؟ وما قواعد الاسترداد قبل الاستحقاق؟',source:'بنك مصر • أنواع الودائع',url:bank+'Home/SMEs/Retail%20Banking/Accounts%20And%20Deposits/Deposits%20Accounts/Details?sc_lang=ar-EG'},
  {name:'حساب بعائد',about:'رصيد يمكنك السحب منه وفق شروط الحساب. قد تتغير الشريحة والعائد حسب الرصيد الذي يستخدمه البنك للحساب.',ask:'ما الحد الأدنى لاحتساب العائد؟ وكيف يؤثر السحب والرسوم؟',source:'بنك مصر • الحسابات',url:bank+'ar-EG/SMEs/Retail-Banking/Accounts-And-Deposits/Banque-Misr-Accounts?sc_lang=ar-EG'},
  {name:'وثيقة صندوق استثمار',about:'تملكي وثيقة تمثل حصة في استثمارات يديرها متخصصون. قيمتها قد تزيد أو تنخفض. الأداء السابق لا يضمن العائد القادم.',ask:'راجعي نشرة الاكتتاب والمخاطر والرسوم ومواعيد التقييم والاسترداد. قد تخسرين جزءًا من رأس المال.',source:'الهيئة العامة للرقابة المالية • صناديق الاستثمار',url:'https://fra.gov.eg/صناديق-الاستثمار/'}
];
const decimal=(raw,what)=>{
  const str=western(raw);
  if(!/^\d{1,10}(?:\.\d{1,2})?$/.test(str))throw Error('راجعي '+what+' واستخدمي رقمًا بحد أقصى منزلتين عشريتين.');
  return Number(str)
};
export function compareSavings(v,i,principal,rate,period){
  const amount=decimal(principal,'المبلغ'),pct=decimal(rate,'العائد'),term=decimal(period,'المدة');
  if(!amount||!Number.isInteger(term)||term<1||term>600||pct>100)throw Error('أدخلي مبلغًا موجبًا ومدة من شهر إلى ٦٠٠ وعائدًا من صفر إلى ١٠٠.');
  return prepare(151,v,'options',[[savings[i].name+' • افتراض حسابي',pct,term]],{amount:String(amount)});
}
// Show a sensitivity example without treating a fund as a guaranteed deposit.
export function changeAmount(amount,change){
  try{
    const base=decimal(amount,'المبلغ');
    if(base<=0||!Number.isFinite(change)||change< -100||change>100)return null;
    return Math.round(base*(100+change))/100;
  }catch{return null}
}

const unicef='https://www.unicef.org/parenting/ar/',egypt='https://www.unicef.org/egypt/ar/';
export const reviewDay='2026-12-28';
export const babyRefs=[
  ['تغذية','تغذية الرضّع وصغار الأطفال','منظمة الصحة العالمية','https://www.who.int/ar/news-room/fact-sheets/detail/infant-and-young-child-feeding'],
  ['تغذية','الرضاعة الطبيعية وتصحيح المفاهيم','يونيسف مصر',egypt+'nutrition/15-myths-about-breastfeeding'],
  ['تغذية','إدخال الأغذية الصلبة','يونيسف',unicef+'تغذية-طفلك-متى-يجب-تقديم-الأغذية-الصلبة-للطفل-الصغير/الأغذية-والتغذية'],
  ['نوم','نوم الأطفال','يونيسف',unicef+'نوم-الأطفال/رعاية-الأطفال'],
  ['مغص وبكاء','مغص الرضّع','وزارة الصحة السعودية','https://www.moh.gov.sa/healthawareness/educationalcontent/babyhealth/pages/016.aspx'],
  ['مغص وبكاء','تهدئة الرضيع','يونيسف',unicef+'كيفية-تهدئة-الرضيع/رعاية-الأطفال'],
  ['قشط','القشط لدى الأطفال الرضع والارتجاع','مايو كلينك • مرجع طبي إضافي','https://www.mayoclinic.org/ar/healthy-lifestyle/infant-and-toddler-health/in-depth/healthy-baby/art-20044329'],
  ['تطعيمات','التطعيمات في مصر','يونيسف مصر',egypt+'التطعيمات'],
  ['نمو','من عمر شهر إلى ستة أشهر','يونيسف مصر',egypt+'1-6-month-old-baby-tips']
].map(([topic,title,source,url])=>({topic,title,source,url}));
const cleanArabic=t=>String(t).trim().replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[إأآٱ]/g,'ا');
export function filterRefs(topic,search){
  return babyRefs.filter(a=>(!topic||a.topic===topic)&&cleanArabic([a.topic,a.title,a.source].join(' ')).includes(cleanArabic(search)));
}
export function indexRefs(v,list){
  const old=rows(v.rows);
  const asof=v.asof||localDay();
  if(asof<reviewDay)throw Error('تاريخ المتابعة أسبق من مراجعة الدليل. راجعي التاريخ في الجدول.');
  if(!list.length)throw Error('غيّري البحث لإضافة مصادر.');
  return prepare(167,v,'rows',list.filter(x=>!old.some(r=>r[2]===x.url)).map(a=>[a.title,a.source,a.url,reviewDay]),{asof,maxage:v.maxage||'180'});
}

// Prices come from the child's own canteen. Every calculation uses integer piastres.
// Unpriced or excluded choices never become free items.
export const snacks=[
  {name:'ثمرة فاكهة موسمية',group:'وجبة خفيفة',swap:'بدل حلوى مغطاة بالسكر'},
  {name:'خيار طازج مغسول',group:'وجبة خفيفة',swap:'بدل رقائق مملحة'},
  {name:'مياه شرب',group:'مشروب',swap:'بدل مشروب غازي'},
  {name:'حليب سادة مبستر',group:'مشروب',swap:'بدل مشروب محلى'},
  {name:'زبادي سادة',group:'وجبة خفيفة',swap:'بدل حلوى لبنية محلاة'},
  {name:'ساندوتش جبن قليل الملح وخيار بخبز كامل',group:'ساندوتش',swap:'بدل المخبوزات المحلاة'}
];
export const schoolRefs=[
  ['بدائل الوجبات المدرسية • NHS','https://www.nhs.uk/healthier-families/recipes/healthier-lunchboxes/'],
  ['الوجبات الخفيفة • NHS','https://www.nhs.uk/healthier-families/food-facts/healthier-snacks/'],
  ['حفظ الطعام في المدرسة • FoodSafety.gov','https://www.foodsafety.gov/blog/get-food-safety-school-year']
];
export const money=n=>new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2}).format(n/100);
export function canteen(v,limit,count,prices,choices=[]){
  try{
    const budget=Math.round(decimal(limit,'ميزانية الأسبوع')*100),days=decimal(count,'أيام الدراسة');
    if(budget<=0||days<1||days>7||!Number.isInteger(days))throw Error('اختاري من يوم إلى سبعة وميزانية أسبوعية أكبر من صفر.');
    const existing=rows(v.rows);
    if(existing.length)run(239,v);
    let spent=0;
    for(const [,p,c] of existing)spent+=Math.round(decimal(p,'سعر السجل')*100)*Number(western(c));
    const remaining=budget-spent;
    const available=snacks.flatMap((s,i)=>{
      const raw=prices[i];
      if(!raw?.trim())return [];
      const cost=Math.round(100*decimal(raw,'سعر '+s.name));
      if(!cost||cost>1e8)throw Error('سجّلي سعرًا موجبًا للصنف المتاح فقط.');
      return [{...s,cost}];
    });
    const daily=Math.floor(remaining/days);
    const plans=[];
    for(let mask=1;mask<(1<<available.length);mask++){
      const group=available.filter((_,i)=>mask&(1<<i)),cost=group.reduce((a,b)=>a+b.cost,0);
      if(new Set(group.map(g=>g.group)).size!==group.length||cost>daily)continue;
      plans.push({group,cost});
    }
    plans.sort((a,b)=>b.group.length-a.group.length||a.cost-b.cost);
    const top=plans.filter(p=>p.group.length===plans[0]?.group.length);
    const week=top.length?Array.from({length:days},(_,i)=>plans[choices[i]]||top[i%top.length]):[];
    const cost=week.reduce((total,p)=>total+p.cost,0);
    return {budget,days,spent,remaining,daily,plans,week,cost,available};
  }catch(e){return {error:e.message}}
}
export function addWeek(v,limit,count,prices,choices){
  const plan=canteen(v,limit,count,prices,choices);
  if(plan.error||!plan.week?.length)throw Error(plan.error||'لا يوجد بديل مناسب في حدود المتبقي.');
  const byName=new Map();
  for(const item of plan.week.flatMap(p=>p.group)){
    const prev=byName.get(item.name);
    if(prev)prev.count++;else byName.set(item.name,{...item,count:1});
  }
  const old=rows(v.rows),items=Array.from(byName.values()).map(i=>[i.name,i.cost/100,i.count]);
  if(items.some(([name])=>old.some(([n])=>n===name)))throw Error('في الخطة أصناف مسجلة بالفعل. عدّلي عدد المرات في الجدول عشان ما نحسبهاش مرتين.');
  const schoolWeek=plan.week.map((p,i)=>'يوم '+(i+1)+' • '+p.group.map(s=>s.name).join(' + ')+' • '+money(p.cost)+' ج').join('\n');
  const result=prepare(239,v,'rows',items,{schoolLimit:String(plan.budget/100),schoolWeek,schoolItems:JSON.stringify(items)},true);
  return result;
}
export function savedWeek(v){
  if(!v.schoolWeek)return '';
  try{
    const table=rows(v.rows),items=JSON.parse(v.schoolItems);
    return items.every(([n,p,c])=>table.some(([item,price,count])=>n===item&&p===Number(western(price))&&c===Number(western(count))))?v.schoolWeek:'';
  }catch{return ''}
}
