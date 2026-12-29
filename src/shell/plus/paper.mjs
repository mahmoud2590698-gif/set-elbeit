import {num,round,western} from './household.mjs';
export const letters='أبتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('').map((letter,i)=>({
  letter,word:'أسد بطة تفاحة ثوب جمل حوت خبز دراجة ذرة ريشة زهرة سمكة شجرة صقر ضفدع طائرة ظرف عصفور غيمة فيل قمر كتاب ليمون موز نجم هلال وردة يد'.split(' ')[i]
}));
export function pattern(v){
  function size(key,lo,hi){
    const s=western(v[key]),n=num(s);
    if(!/^\d+(\.\d{1,2})?$/.test(s)||n<lo||n>hi)throw Error('أكملي المقاسات ضمن الحدود الموضحة، بالسنتيمتر.');
    return n;
  }
  const skirt=v.paper==='skirt',w=size('finishedWidth',10,skirt?180:500),h=size('finishedLength',10,skirt?150:500),
    cloth=size('cloth',20,500),top=size('casing',1,15),fold=size('fold',.5,10),extra=size('extra',.5,5);
  // Two flat panels, straight grain. Turn under once at the top before forming the channel.
  const width=Math.ceil(((skirt?w*1.5:w*2)/2+(skirt?2*extra:4*extra))*100)/100;
  const length=round(h+top+extra+fold*2),need=round(length*(2*width<=cloth?1:2));
  if(width>cloth)throw Error('عرض القطعة الواحدة '+width+' سم أكبر من عرض القماش. اختاري قماشًا أعرض أو راجعي المقاس.');
  return {width,length,need,side:skirt?extra:2*extra,top:extra+top,bottom:2*fold,
    lines:[skirt?'تنورة بسيطة من قطعتين متماثلتين بوسط مطاط.':'ستارة من فردتين بجراب علوي.',
      'قصّي مستطيلين، عرض كل منهما '+width+' سم وطوله '+length+' سم.',
      'طول القماش اللازم '+need+' سم قبل بدل الانكماش أو ضبط النقشة. '+(2*width<=cloth?'القطعتان جنبًا إلى جنب.':'القطعتان الواحدة بعد الأخرى.'),
      skirt?'العرض قبل تجميع الوسط يساوي محيط الأرداف مرة ونصف. اجمعي الأمام والخلف بدرزة '+extra+' سم عند كل جانب وأنهي الحافتين.':
      'العرض المفرود ضعف عرض النافذة. اطوي كل جانب مرتين، كل ثنية '+extra+' سم، ثم ثبتي بالخياطة.',
      'اطوي الأعلى '+extra+' سم ثم '+top+' سم لتكوين المجرى. واطوي الذيل مرتين بمقدار '+fold+' سم لكل ثنية.',
      skirt?'اتركي فتحة صغيرة للمطاط، واضبطي طوله على الخصر براحة قبل وصل طرفيه وإغلاق الفتحة. لا تستخدمي أربطة متدلية.':
      'اتركي طرفي المجرى مفتوحين وجرّبي مرور القضيب قبل تثبيت الدرزة.']};
}
