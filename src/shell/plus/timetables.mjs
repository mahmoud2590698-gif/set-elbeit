import {western,num,day} from './household.mjs';
export const authority='https://www.esa.gov.eg/praytimes.aspx';
export const prayers=['الفجر','الشروق','الظهر','العصر','المغرب','العشاء'];
export const shortList='أستغفر الله | 3 | الكل\nاللهم أنت السلام ومنك السلام تباركت يا ذا الجلال والإكرام | 1 | الكل';
export const sampleDate='2026-12-27'; // Egypt General Survey Authority, local minutes since midnight
export const egypt={"القاهرة":[317,409,716,884,1023,1106],"الأسكندرية":[323,417,721,887,1025,1109],"طنطا":[319,412,717,884,1022,1106],"المنصورة":[317,411,715,881,1020,1104],"الزقازيق":[316,410,715,882,1021,1104],"أسيوط":[313,403,716,890,1030,1110],"سوهاج":[310,400,714,890,1029,1109],"بنى سويف":[316,408,717,887,1026,1108],"المنيا":[316,407,718,890,1029,1111],"قنا":[305,395,710,886,1026,1106],"أسوان":[302,389,709,889,1029,1108],"مطروح":[334,428,732,897,1036,1120],"الغردقة":[302,392,706,880,1019,1100],"الإسماعيلية":[313,407,712,879,1017,1101],"دمياط":[316,410,714,879,1017,1102],"شرم الشيخ":[301,392,704,877,1016,1097],"الفيوم":[317,409,718,887,1026,1109],"كفر الشيخ":[319,413,717,883,1022,1106],"بورسعيد":[314,408,712,877,1016,1100],"السويس":[311,404,711,879,1018,1101],"العريش":[308,402,706,872,1010,1094],"دمنهور":[321,415,719,885,1024,1107],"الأقصر":[305,394,710,887,1027,1106]};
const pad=n=>String(n).padStart(2,'0');
export const clock=n=>pad(Math.floor(n/60))+':'+pad(n%60);
export function minutes(value){
  const m=western(value).match(/^(\d{1,2})\s*:\s*(\d{1,2})\s*(ص|م|AM|PM)?(?:\s*\([A-Z+\d:-]+\))?$/i);
  if(!m||+m[2]>59||+m[1]>23||(m[3]&&(+m[1]<1||+m[1]>12)))throw Error('تأكدي من مواقيت الجدول.');
  return (m[3]?+m[1]%12+(/^(م|pm)$/i.test(m[3])?12:0):+m[1])*60+ +m[2];
}
export function formatTimes(data){
  if(!Array.isArray(data)||data.length!==6||data.some((x,i)=>!Number.isInteger(x)||x<0||x>=1440||(i&&x<=data[i-1])))throw Error('راجعي ترتيب المواقيت الستة.');
  return data.map((n,i)=>prayers[i]+' | '+clock(n)).join('\n');
}
export function surveyTable(input){
  const list=[];
  for(const line of western(input).replace(/[\u200e\u200f\u202a-\u202e]/g,'').split('\n')){
    const parts=line.trim().split(/\s*(?:\||\t)\s*|\s{2,}/),date=parts[1];
    if(!date||!/^\d{4}-\d\d-\d\d$/.test(date))continue;
    if(!parts[0]||parts.length!==9||day(date,0)!==date)throw Error('انسخي صفوف المدن كاملة من جدول الهيئة.');
    list.push({place:parts[0],date,times:formatTimes(parts.slice(-6).map(minutes))});
  }
  if(!list.length)throw Error('لم أجد صفوفًا بتنسيق جدول الهيئة. انسخي من اسم المدينة حتى العشاء.');
  return list;
}
export function importRamadan(text){
  const data=western(text).split('\n').filter(l=>l.trim()).map(line=>{
    const [date,iftar,imsak,...extra]=line.split(/[,\t|]/).map(s=>s.trim());
    if(extra.length||!/^\d{4}-\d\d-\d\d$/.test(date)||day(date,0)!==date)throw Error('سطر لكل يوم يضم التاريخ ثم الإفطار ثم الإمساك بفاصل |.');
    if(minutes(iftar)<=minutes(imsak))throw Error('راجعي ترتيب وقت الإفطار والإمساك.');
    return [date,clock(minutes(iftar)),clock(minutes(imsak))];
  });
  if(!data.length||data.length>31||new Set(data.map(r=>r[0])).size!==data.length)throw Error('أدخلي حتى 31 يومًا دون تكرار.');
  return data.map(r=>r.join(' | ')).join('\n');
}
export function zoneDay(date,zone){
  const f=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hourCycle:'h23',year:'numeric',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  const p=Object.fromEntries(f.formatToParts(date).map(s=>[s.type,s.value]));
  return {date:p.year+'-'+p.month+'-'+p.day,now:p.hour+':'+p.minute};
}
export function localEvent(date,time,zone){
  if(!zone)return {date,now:time};
  const at=Date.parse(date+'T'+time+'Z');
  let test=at;
  for(let step=0;step<3;step++){
    const here=zoneDay(new Date(test),zone);
    if(here.date===date&&here.now===time)return zoneDay(new Date(test),Intl.DateTimeFormat().resolvedOptions().timeZone);
    test+=at-Date.parse(here.date+'T'+here.now+'Z');
  }
  throw Error('هذا الموعد غير متاح بالتوقيت المحدد.');
}
export async function cityCalendar(place,country,date,ramadan){
  if(!place?.trim()||!country?.trim()||place.length>80||country.length>80)throw Error('حددي اسم المدينة والدولة فقط.');
  if(ramadan?!(num(date)>=1440&&num(date)<=1499&&Number.isInteger(num(date))):!/^20\d\d-\d\d-\d\d$/.test(date))throw Error('راجعي السنة الهجرية أو التاريخ المحدد.');
  const target=ramadan?'hijriCalendarByCity/'+num(date)+'/9':'timingsByCity/'+date.split('-').reverse().join('-');
  const url=new URL('https://api.aladhan.com/v1/'+target);
  url.searchParams.set('city',place.trim());url.searchParams.set('country',country.trim());
  const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw Error('تعذر التحميل. راجعي الاسم أو استخدمي استيراد الجدول.');
  const {data}=await response.json();
  const records=ramadan?data:[data],zone=records?.[0]?.meta?.timezone,method=records?.[0]?.meta?.method?.name;
  if(!zone||!method||!Array.isArray(records)||(ramadan&&![29,30].includes(records.length)))throw Error('لم يصل جدول كامل باسم طريقة الحساب والتوقيت.');
  const today=zoneDay(new Date(),zone);
  const formatted=records.map((r,i)=>{
    const d=r.date.gregorian.date.split('-').reverse().join('-');
    if(r.meta.timezone!==zone||r.meta.method.name!==method||(!ramadan&&d!==date))throw Error('اختلاف التوقيت أو التاريخ.');
    const t=r.timings;
    if(ramadan){
      if(+r.date.hijri.month.number!==9||+r.date.hijri.year!==num(date)||+r.date.hijri.day!==i+1)throw Error('راجعي الشهر والسنة.');
      return [d,clock(minutes(t.Maghrib)),clock(minutes(t.Imsak))].join(' | ');
    }
    return formatTimes([t.Fajr,t.Sunrise,t.Dhuhr,t.Asr,t.Maghrib,t.Isha].map(minutes));
  });
  return {zone,method,table:ramadan?importRamadan(formatted.join('\n')):formatted[0],today};
}
