import {western,num,round} from './household.mjs';

const normalize=s=>western(s).replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[،,:؛!؟]/g,' ').trim();
const amounts=new Map();
const words=[
  [1,'واحد واحده'],[2,'اتنين اثنين اتنان اثنان'],[3,'تلاته تلات ثلاث ثلاثه'],[4,'اربعه اربع'],[5,'خمسه خمس'],[6,'سته ست'],[7,'سبعه سبع'],[8,'تمانيه تمان ثمانيه ثمان'],[9,'تسعه تسع'],[10,'عشره عشر'],
  [11,'حداشر احداشر'],[12,'اتناشر اثناشر'],[13,'تلتاشر تلاتاشر'],[14,'اربعتاشر'],[15,'خمستاشر'],[16,'ستاشر'],[17,'سبعتاشر'],[18,'تمنتاشر تمانتاشر'],[19,'تسعتاشر'],
  [20,'عشرين عشرون'],[30,'تلاتين ثلاثين ثلاثون'],[40,'اربعين اربعون'],[50,'خمسين خمسون'],[60,'ستين ستون'],[70,'سبعين سبعون'],[80,'تمانين ثمانين ثمانون'],[90,'تسعين تسعون'],
  [100,'ميه مئه مائه'],[200,'ميتين ميتين مائتين مئتين'],[300,'تلتميه تلاتميه ثلاثمائه'],[400,'ربعمية اربعمائه'],[500,'خمسمية خمسمائه'],[600,'ستمية ستمائه'],[700,'سبعمية سبعمائه'],[800,'تمنمية ثمانمائه'],[900,'تسعمية تسعمائه'],[1000,'الف'],[2000,'الفين']
];
for(const [n,list] of words)for(const word of list.split(' '))amounts.set(normalize(word),n);
/** @type {Array<[string, RegExp]>} */
const categories=[
 ['مواصلات',/مواصلات|تاكسي|بنزين|مترو|اتوبيس|ميكروباص|اجره|اوبر/],
 ['فواتير',/كهرب|فاتور|انترنت|رصيد|غاز|مياه|اشتراك/],
 ['صحة',/دوا|دواء|علاج|صيدلي|كشف|عياده|تحاليل/],
 ['تعليم',/مدرس|دروس|كشكول|كتب|اقلام|كراس|حضانه/],
 ['البيت',/صابون|منظف|مناديل|مسحوق|نظافه/],
 ['أكل',/عيش|خبز|فول|خضار|فاكهه|فراخ|رز|ارز|اكل|بيض|لبن|جبن|لحمه|سمك|مكرونه|طماطم|بطاطس|زيت|زبادي/]
];
const invalid=()=>{throw Error('لم أميز مبلغًا واحدًا وبندًا بوضوح. اكتبي مبلغًا واحدًا لكل سطر ثم راجعيه.')};
function part(token){
  const s=token.replace(/^(?:ب|و)(?=.)/,'');
  if(/^\d{1,9}(?:\.\d{1,2})?$/.test(s))return num(s);
  return amounts.get(token)??amounts.get(s);
}
function one(raw){
  if(!raw||/[|+\-\n]/.test(raw))invalid();
  const tokens=normalize(raw).replace(/[.]$/,'').replace(/(\d)(جنيه|ريال|جنيها)/g,'$1 $2').replace(/\bب\s+(?=\d)/g,'ب')
    .replace(/(?:^|\s)و\s+(?=\S)/g,' و').split(/\s+/);
  let seen=false,breakAfter=false,amount=0,last=0;
  const label=[];
  for(const t of tokens){
    if(['جنيه','جنيها','جني','ج','ريال','ريالات','جنيهات'].includes(t)){
      if(seen)breakAfter=true;
      continue;
    }
    if(seen&&['ونص','ونصف','وربع'].includes(t)){
      if(amount%1||last<0)invalid();amount+=t==='وربع'?.25:.5;last=-1;breakAfter=true;continue;
    }
    const n=part(t);
    if(n!==undefined){
      if(seen&&(breakAfter||!t.startsWith('و')||n%1||last%1||n<=0||
        !((last>=100&&n<last&&n<1000&&last%100===0)||(last>0&&last<10&&n>=20&&n<100&&n%10===0))))invalid();
      amount+=n;last=n;seen=true;continue;
    }
    if(seen)breakAfter=true;
    if(!['دفعت','صرفنا','صرفت','اشتريت','جبنا','جبت','اشترينا','النهارده','اليوم','علي','في','ب','بمبلغ','مبلغ','تمن','ثمن'].includes(t))label.push(t);
  }
  const item=label.join(' ').trim();
  if(!seen||!item||amount<=0||amount>1e9||/\d/.test(item))invalid();
  return {item:correctSpelling(item,raw),amount:String(round(amount)),category:categories.find(([,p])=>p.test(item))?.[0]||'أخرى'};
}
function correctSpelling(item,raw){
  const rawWords=raw.trim().split(/\s+/);
  return item.split(' ').map(t=>rawWords.find(w=>normalize(w)===t)?.replace(/[،,:؛!؟]/g,'')||t).join(' ');
}
export function purchases(text){
  const items=String(text||'').split(/\n|(?:\s+(?:وبعدين|وكمان|وبعدها)\s+)/).map(s=>s.trim()).filter(Boolean);
  if(!items.length||items.length>40)throw Error('أدخلي من بند إلى 40، كل مصروف في سطر.');
  return items.map(one);
}
export function expenseRows(lines,date){
  if(!/^\d{4}-\d\d-\d\d$/.test(date)||!lines.length)invalid();
  return lines.map(({item,amount,category})=>{
    if([item,category].some(x=>!x?.trim()||/[|\n]/.test(x))||!/^\d{1,9}(\.\d{1,2})?$/.test(western(amount))||num(amount)<=0)invalid();
    return [date,item.trim(),western(amount),category.trim()].join(' | ');
  }).join('\n');
}
