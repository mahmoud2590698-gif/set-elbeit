import {western,rows} from './household.mjs';
import {localDay} from './shelf.mjs';
export const screenings=[
 ['عنق الرحم',25,64,5,'https://www.nhs.uk/tests-and-treatments/cervical-screening/when-youll-be-invited/','لمن لديهن عنق رحم. تتغير المتابعة حسب النتيجة.'],
 ['مراجعة عوامل الخطر القلبية',40,74,5,'https://www.nhs.uk/tests-and-treatments/nhs-health-check/','للمؤهلين دون حالات سابقة تستلزم متابعة مختلفة.'],
 ['تصوير الثدي',50,70,3,'https://www.nhs.uk/tests-and-treatments/breast-screening-mammogram/who-breast-screening-is-for/','الدعوات المعتادة قبل بلوغ ٧١ عامًا.'],
 ['فحص الأمعاء',50,74,2,'https://www.nhs.uk/tests-and-treatments/bowel-cancer-screening/','قد يتغير المسار بحسب عوامل الخطورة.']
];
export const terms=[
 ['CBC','صورة الدم الكاملة','قياس أعداد خلايا الدم ومؤشرات مرتبطة بها.'],
 ['BP','ضغط الدم','ضغط الدم داخل الشرايين.'],
 ['ABG','غازات الدم الشرياني','فحص لغازات الدم من عينة شريانية.'],
 ['ECG / EKG','تخطيط القلب','تسجيل النشاط الكهربائي للقلب.'],
 ['MRI','الرنين المغناطيسي','تصوير للأعضاء بواسطة مجال مغناطيسي وموجات راديوية.'],
 ['CT','الأشعة المقطعية','صور مقطعية تعتمد على الأشعة السينية.'],
 ['BMI','مؤشر كتلة الجسم','قياس يعتمد على الوزن والطول.'],
 ['WBC','كريات الدم البيضاء','خلايا تشارك في الاستجابة المناعية.'],
 ['RBC','كريات الدم الحمراء','خلايا تنقل الأكسجين.'],
 ['HbA1c','السكر التراكمي','يعكس متوسط سكر الدم خلال نحو ثلاثة أشهر.','https://medlineplus.gov/lab-tests/hemoglobin-a1c-hba1c-test/'],
 ['TSH','الهرمون المنبه للغدة الدرقية','هرمون يحفز الغدة الدرقية على إنتاج هرموناتها.','https://www.medlineplus.gov/ency/article/003684.htm'],
 ['Reference range','المجال المرجعي','نطاق للمقارنة يختلف باختلاف المختبر وطريقة القياس.','https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/']
];
export function checkRecord(id,values,day,kind,low,high,now=localDay()){
 const weight=id===485;
 if(!day||day>now||!/^\d{4}-\d\d-\d\d$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day)return 'اختاري تاريخًا صالحًا لا يتجاوز اليوم.';
 const valid=x=>weight?/^\d{1,3}(\.\d{1,2})?$/.test(western(x))&&+western(x)>0&&+western(x)<=300:/^\d{1,3}$/.test(western(x));
 if(!valid(low)||!valid(high)||+western(low)>+western(high))return 'أدخلي الحدين بالترتيب كما حددهما المختص.';
 const matches=rows(values.rows).filter(([d])=>d===day);
 if(!matches.length)return 'لا توجد قياسات مسجلة لهذا اليوم. لا يُفسر غياب التسجيل على أنه صفر.';
 if(weight&&(matches.length!==1||!valid(matches[0][1])))return 'راجعي السجل. يلزم وزن واحد صالح للتاريخ.';
 if(!weight&&matches.some(([,h,k])=>!/^([01]\d|2[0-3]):[0-5]\d$/.test(h)||!['بول','براز'].includes(k)))return 'أكملي السطور الناقصة لهذا اليوم.';
 const count=weight?+western(matches[0][1]):matches.filter(([,h,k])=>k===kind).length;
 const side=count<+western(low)?'أقل من':count>+western(high)?'أعلى من':'ضمن';
 return count+(weight?' كجم':' تسجيلات')+' • '+side+' النطاق المدخل'+(side==='ضمن'?'':'، راجعي تعليمات المختص الآن.');
}
