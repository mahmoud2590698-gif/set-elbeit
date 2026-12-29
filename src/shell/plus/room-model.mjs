// Shared by the renderer and the optional same-origin room service.
export const layouts={
 59:['جرد البيت','الصنف','ناقص|اشتريت|في البيت'],
 81:['طلبات البيت','الصنف والعبوة','الكمية'],
 154:['تذكير الجمعية','موعد الدور أو تذكير دون بيانات مالية','تذكير|تم الاطلاع'],
 171:['خبرات الأمهات','شهر الميلاد دون تاريخ محدد','تجربة عامة دون أسماء أو نصائح علاجية'],
 227:['تبادل الكتب','الصف والكتاب والطبعة','متاح|مطلوب|تم التبادل'],
 452:['اطمئنان الأسرة','رسالة قصيرة','بخير|أحتاج اتصالًا'],
 457:['متابعة المهام','رمز المهمة دون اسم الدواء أو الجرعة','بانتظار المتابعة|تمت المتابعة|اتصلوا بي'],
 461:['زيارة ومتابعة','رمز الزيارة أو الموعد بلا أسماء','الأدوية بحاجة لمراجعة|تمت مراجعة الأدوية|تحتاج الزيارة لتنسيق'],
 551:['تحدي الأسبوع','اسم التحدي','الإنجاز من ٠ إلى ١٠٠'],
 564:['دائرة الدعم','عنوان دون تفاصيل شخصية','رسالة للمجموعة'],
 581:['تقويم الأسرة','التاريخ','الموعد'],
 584:['قائمة الأسرة','المهمة','المسؤول والحالة'],
 592:['إعلان للأسرة','موضوع الإعلان','الرسالة أو تأكيد الاستلام'],
 646:['مجموعة الدعم','عنوان عام','رسالة دون بيانات شخصية أو مستندات'],
 808:['الختمة','رقم الجزء','سأقرأه|قيد القراءة|تمت القراءة'],
 825:['نادي التعلّم','هدف الأسبوع','تحديث التقدم'],
 859:['خطط التعليم المنزلي','المادة والمرحلة','الخطوات والأدوات'],
 868:['مناقشة القراءة','الكتاب والصفحة','سؤال أو تعليق'],
 973:['تبادل النباتات','النبات وشكله والمنطقة العامة','متاح|مطلوب|تم التبادل'],
 325:['تذكير المهام','رمز المهمة دون تفاصيل خاصة','بانتظار|تم'],
 446:['تأكيد المتابعة','رمز الجرعة دون اسم الدواء','تم|لم يتم']
};
export const watchOk={452:'بخير',325:'تم',446:'تم'};
export const moderated=[171,564,646,859];
const digits=s=>s.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/٫/g,'.');
export function watchPlan(person,deadline){
 person=clean(person,24);
 deadline=digits(String(deadline??'').trim());
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(deadline))throw Error('اكتبي موعد الاطمئنان بصيغة HH:MM.');
 return {person,deadline};
}
export function dayStamp(now=Date.now()){
 const d=new Date(now);
 return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
export function watchStatus(plan,okAt,now=Date.now()){
 if(!plan)return null;
 const today=dayStamp(now),[hh,mm]=plan.deadline.split(':').map(Number);
 const due=new Date(today+'T00:00:00');due.setHours(hh,mm,0,0);
 const checked=!!(okAt&&dayStamp(okAt)===today);
 return {person:plan.person,deadline:plan.deadline,checked,missed:now>=+due&&!checked,due:+due};
}
export function jam3iyaTurn(members,start,now=new Date()){
 const names=String(members??'').split(/[،,]/).map(v=>v.trim()).filter(Boolean);
 const mt=/^(\d{4})-(0[1-9]|1[0-2])$/.exec(String(start??'').trim());
 if(!mt||names.length<2||names.length>30||new Set(names).size!==names.length)return null;
 const origin=Number(mt[1])*12+Number(mt[2])-1,current=now.getFullYear()*12+now.getMonth(),offset=current-origin;
 const month=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
 if(offset<0)return {month,name:names[0],state:'قبل البداية',index:-1};
 if(offset>=names.length)return {month,name:'',state:'انتهت الأدوار',index:offset};
 return {month,name:names[offset],state:'الدور الحالي',index:offset};
}
export function clean(value,limit=80){
 if(typeof value!=='string'||!value.trim()||value.length>limit||/[<>\x00-\x1f\u202a-\u202e\u2066-\u2069]/.test(value))throw Error('راجعي الحقول والطول وتجنبي الأسطر والرموز الخاصة.');
 return value.trim();
}
export function entry(id,subject,detail){
 subject=clean(subject);detail=clean(detail,480);
 const choices=layouts[id][2].split('|');
 if(choices.length>1&&!choices.includes(detail))throw Error('اختيار غير صالح.');
 if(id===581&&(!/^\d{4}-\d\d-\d\d$/.test(subject)||!Number.isFinite(Date.parse(subject))||new Date(subject).toISOString().slice(0,10)!==subject))throw Error('راجعي التاريخ.');
 if(id===808){
   if(!/^\d{1,2}$/.test(digits(subject))||+digits(subject)<1||+digits(subject)>30)throw Error('اختاري جزءًا من ١ إلى ٣٠.');
   subject=String(+digits(subject));
 }
 if(id===551||id===81){
   detail=digits(detail);
   if(id===551?!/^\d{1,3}$/.test(detail)||+detail>100:!/^\d{1,5}(\.\d{1,3})?$/.test(detail)||+detail<=0)throw Error('راجعي الرقم المطلوب.');
 }
 return {subject,detail};
}
