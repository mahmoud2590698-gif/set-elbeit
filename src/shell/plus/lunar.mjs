// The device's Umm al-Qura calendar. Work on UTC dates so the civil day
// never rolls back when the user is west of Greenwich or changes DST.
import {day} from './household.mjs';
const days=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const names=['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
let fmt;
export function hijri(iso){
  fmt??=new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura-nu-latn',{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'});
  if(fmt.resolvedOptions().calendar!=='islamic-umalqura')throw Error('تقويم أم القرى غير متاح في هذا المتصفح.');
  const t=Object.fromEntries(fmt.formatToParts(new Date(iso)).map(({type,value})=>[type,Number(value)]));
  return {d:t.day,m:t.month,y:t.year,label:t.day+' '+names[t.month-1]+' '+t.year};
}
export function toSolar(y,m,d){
  if(![y,m,d].every(Number.isInteger)||y<1356||y>1500||m<1||m>12||d<1||d>30)throw Error('استخدمي تاريخًا هجريًا صحيحًا من سنة 1356 إلى 1500.');
  const key=(year,month,date)=>(year*12+month)*31+date,match=key(y,m,d);
  let lo=Date.parse('1936-01-01')/864e5,hi=Date.parse('2078-01-01')/864e5;
  while(lo<=hi){
    const mid=Math.floor((lo+hi)/2),date=new Date(mid*864e5).toISOString().slice(0,10);
    const h=hijri(date),n=key(h.y,h.m,h.d);
    if(n===match)return date;
    if(n>match)hi=mid-1;else lo=mid+1;
  }
  throw Error('هذا اليوم غير موجود في تقويم أم القرى للشهر المختار.');
}
export function anniversaries(start,calendar,today,count=5){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(start)||start>today||day(start,0)!==start)throw Error('اختاري بداية صحيحة لا تتجاوز تاريخ المراجعة.');
  const lunar=calendar==='hijri';
  const parts=iso=>{if(lunar)return hijri(iso); const [y,m,d]=iso.split('-').map(Number);return {y,m,d}};
  const from=parts(start),now=parts(today);
  const result=[];
  for(let year=Math.max(from.y+1,now.y);year<now.y+count+3&&result.length<count;year++){
    let date;
    if(lunar){
      if(year>1500)break;
      try{date=toSolar(year,from.m,from.d)}
      catch(e){if(from.d!==30)throw e;date=toSolar(year,from.m,29)}
    }else date=new Date(Date.UTC(year,from.m-1,Math.min(from.d,new Date(Date.UTC(year,from.m,0)).getUTCDate()))).toISOString().slice(0,10);
    if(date>=today)result.push(date);
  }
  if(!result.length)throw Error('تاريخ خارج نطاق التقويم.');
  return result;
}
export function voluntary(iso,adjust=0){
  const h=hijri(day(iso,adjust)),dow=new Date(iso).getUTCDay();
  const excluded=h.m===9||(h.m===10&&h.d===1)||(h.m===12&&h.d>=10&&h.d<=13);
  const labels=[];
  if(!excluded){
    if([1,4].includes(dow))labels.push(days[dow]);
    if(h.d>=13&&h.d<=15)labels.push('الأيام البيض');
  }
  return {date:iso,day:days[dow],lunar:h.label,labels};
}
export function fastCalendar(month,offset=0){
  if(!/^20\d\d-(?:0[1-9]|1[0-2])$/.test(month)||month>'2076-12'||![-1,0,1].includes(offset))throw Error('حددي شهرًا بين عامي 2000 و2076.');
  const size=new Date(Date.UTC(+month.slice(0,4),+month.slice(5),0)).getUTCDate();
  return Array.from({length:size},(_,i)=>voluntary(day(month+'-01',i),offset));
}
