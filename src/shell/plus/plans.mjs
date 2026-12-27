import {day,rows,num,round,western} from './household.mjs';

export function meetingRows(asof,sources){
  const list=[];
  for (const [month,amount,paid] of rows(sources[642]?.rows)) {
    const rest=Math.round(num(amount)*100)-Math.round(num(paid)*100);
    if(month>asof.slice(0,7)||rest===0)continue;
    list.push([month+'-01',month+' · '+(rest>0?'فرق الشهر غير المغطى':'زيادة مسجلة '+(-rest)/100)+' (التاريخ لترتيب الشهر فقط)',rest>0?String(rest/100):'-']);
  }
  for(const [date,type,text] of rows(sources[658]?.rows))if(date<=asof)list.push([date,type+' · '+text,'-']);
  for(const [date,state,note] of rows(sources[643]?.rows))if(date<=asof)list.push([date,'زيارة · '+state+' · '+note,'-']);
  if(!list.length)throw Error('لم أجد بنودًا حتى هذا التاريخ. احفظي سجلًا في 642 أو 643 أو 658.');
  return list.sort((a,b)=>a[0].localeCompare(b[0])).map(r=>r.join(' | ')).join('\n');
}

export function pickupPlan(v){
  if(!v.meet||!v.back||!v.place?.trim())throw Error('حددي وقتي الانتقال والعودة ومكان اللقاء.');
  const span=(Date.parse(v.back)-Date.parse(v.meet))/60000;
  if(!Number.isFinite(span)||span<=0)throw Error('اختاري وقت عودة بعد وقت الانتقال.');
  return ['الانتقال '+v.meet.replace('T',' ')+' · '+v.place,'العودة '+v.back.replace('T',' '),
    'الفاصل '+Math.floor(span/60)+' ساعة و'+span%60+' دقيقة','اتفقوا على من يستلم، وراجعي الحقيبة مع الطفل قبل الخروج وقبل العودة.'];
}

export function housing(v) {
  const {rent,upfront,months}=v;
  if(![rent,upfront].every(s=>/^\d+(\.\d{1,2})?$/.test(western(s)))||num(months)<1||num(months)>120||!Number.isInteger(num(months)))throw Error('اكتبي مبالغ موجبة أو صفرًا وفترة من شهر إلى ١٢٠ شهرًا.');
  if(v.oldRent&&rows(v.rows).filter(r=>r[0]===v.oldRent).length!==1)throw Error('راجعي اسم السكن الحالي. استخدمي اسم بند واحد مميز.');
  const other=rows(v.rows).filter(r=>r[0]!==v.oldRent).reduce((total,r)=>total+num(r[1]),0);
  const goal=num(upfront)/num(months),total=goal+num(rent)+other;
  return ['حددي قيمة الإيجار والعربون وتكاليف النقل قبل الالتزام.', 'المخصص الشهري لتجهيز السكن '+round(goal),
    'الاحتياج الشهري خلال التجهيز '+round(total),'الفرق عن الدخل '+round(num(v.income)-total),
    'راجعي مصاريف الأولاد والمواصلات. قارني خيارين بنفس البنود، ثم حددي موعد النقل ومن يتولى كل خطوة.'];
}

export const phases=[
 [0,'اختاري منتجًا واحدًا وعميلة محددة له'],[6,'اسألي ثلاث مهتمات عما يحتجنه'],[13,'جهّزي عينة وسجّلي زمن العمل والخامات'],
 [20,'احسبي تكلفة الوحدة والتغليف والهالك'],[27,'صوّري العينة في ضوء واضح واكتبي المقاس'],
 [34,'اختبري التغليف وزمن تجهيز طلب واحد'],[41,'اكتبي السعر وشروط التسليم والاستبدال'],
 [48,'اعرضي المنتج على مجموعة صغيرة بإذنها'],[55,'سجّلي الاستفسارات والتعديلات المتكررة'],
 [62,'راجعي سعر الوحدة وقدرتك على التسليم'],[69,'تابعي أول طلب أو اختبري عرضًا بديلًا'],
 [76,'اطلبي ملاحظات بعد التسليم وراجعي العيوب'],[83,'قارني العائد الفعلي بالوقت والتكاليف'],
 [89,'حددي ما ستكررينه وما سيتوقف في الشهر التالي']
];
export const launch=start=>phases.map(([n,title])=>[title,day(start,n),'لا'].join(' | ')).join('\n');
export const packByAge=age=>{
  const n=num(age);
  if(!Number.isInteger(n)||n<0||n>120||!western(age))throw Error('أدخلي العمر بالسنوات من صفر إلى ١٢٠.');
  return ['ملابس مناسبة للوجهة','حقيبة للملابس المستعملة',...(n<2?['حفاضات عند الحاجة','مفرش تغيير','ملابس احتياطية للرحلة','غطاء خفيف']:n<6?['لعبة صغيرة مألوفة','ملابس تغيير سهلة','كوب الطفل']:n<13?['كتاب أنشطة','حقيبة ظهر','دفتر وأقلام']:n<18?['كتاب للرحلة','شاحن الجهاز إن وجد','أغراض شخصية']:['وثائق السفر','شاحن الهاتف','حقيبة الأغراض الشخصية'])];
};
export function rankStays(v,criteria) {
  if(!criteria.length)throw Error('حددي أولوية واحدة على الأقل.');
  return rows(v.rows).map(([name,rooms,price,note],index)=>{
    const found=criteria.filter(k=>v['amenity-'+name+'-'+k]==='نعم');
    const missing=criteria.filter(k=>!found.includes(k));
    return {name,rooms,price:num(price),found,missing,note};
  }).sort((a,b)=>b.found.length-a.found.length||a.price-b.price)
    .map((x,i)=>(i+1)+'. '+x.name+' · '+x.found.length+' من '+criteria.length+' · الليلة '+x.price+
    (x.missing.length?' · غير مؤكد أو غير متاح '+x.missing.join('، '):' · يطابق الأولويات المدخلة'));
}
export function routeTimes(points, speed) {
  const kmh=num(speed);
  if(!(kmh>0&&kmh<=250))throw Error('السرعة التقديرية بالكيلومتر في الساعة أكبر من صفر وحتى ٢٥٠.');
  if(points.length<2||points.length>11)throw Error('اختاري نقطتين على الأقل وحتى ١١ نقطة.');
  const entries=points.map(([name,pair])=>{
    const parts=western(pair).split(/[،,]/).map(s=>s.trim());
    if(!name||parts.length!==2||!parts.every(x=>/^-?\d+(\.\d+)?$/.test(x))||Math.abs(+parts[0])>90||Math.abs(+parts[1])>180)throw Error('راجعي إحداثيات '+name+' بترتيب دائرة العرض ثم خط الطول.');
    return {name,lat:+parts[0]*Math.PI/180,lng:+parts[1]*Math.PI/180};
  });
  const lines=[];
  for(const a of entries)for(const b of entries)if(a.name!==b.name){
    const h=Math.sin((a.lat-b.lat)/2)**2+Math.cos(a.lat)*Math.cos(b.lat)*Math.sin((a.lng-b.lng)/2)**2;
    const km=12742*Math.asin(Math.sqrt(Math.min(1,h)));
    const t=Math.ceil(km*60/kmh);
    if(t>10000)throw Error('المسافة خارج نطاق المشاوير المحلية. راجعي الإحداثيات والسرعة.');
    lines.push([a.name,b.name,t].join(' | '));
  }
  return lines.join('\n');
}
