// Public references checked on 2026-12-27. Visits are opt-in. No profiles or personal fields in links.
const webCourse=(title,level,count,duration,slug,goal)=>({
  title,level,count,minutes:Math.ceil(duration/count),goal,link:'https://elzero.org/courses/'+slug,provider:'أكاديمية الزيرو'
});
const edraak=(code,title,level,goal)=>({
  title,level,count:4,minutes:25,goal,provider:'إدراك · أرشيف',
  link:'https://courses.edraak.org/courses/course-v1%3AEdraak%2BICDL'+code+'%2B2019SP/course/'
});
export const paths=[
 {name:'تطوير صفحات الويب',description:'دروس عربية منشورة للمشاهدة. عدد الدروس من صفحة كل دورة ومتوسط المشاهدة مقرب لأعلى دون حساب وقت حل التكليفات.',courses:[
   webCourse('هيكل الصفحة HTML','مبتدئة',37,252,'html','اكتبي صفحة وصفة فيها قائمة مكونات وعناوين.'),
   webCourse('تنسيق الصفحة CSS','متوسطة',88,688,'css','نسقي الصفحة في عمود للهاتف وعمودين للكمبيوتر.'),
   webCourse('التفاعل مع JavaScript','متقدمة',188,1163,'javascript-bootcamp','أضيفي زرًا يضاعف كمية كل مكون ويعيدها.')
 ]},
 {name:'مهارات المكتب',description:'روابط إدراك المؤرشفة للمراجعة وقد تتطلب حسابًا. نقسم كل موضوع إلى أربع جلسات مقترحة من ٢٥ دقيقة للفهم والتطبيق والمراجعة والمشروع الصغير. الأعداد تخص خطتك هنا ولا تمثل عدد فيديوهات المنصة. لا نفترض وجود تسجيل أو شهادة في الأرشيف.',courses:[
   edraak('1','أساسيات الحاسوب','مبتدئة','نظمي ثلاثة ملفات تدريبية في مجلدات وانقلي نسخة إلى مجلد جديد.'),
   edraak('2','أساسيات الإنترنت والمراسلات','مبتدئة','اكتبي مسودة رسالة مع عنوان واضح دون إرسال.'),
   edraak('3','معالج النصوص','متوسطة','نسقي سيرة ذاتية تجريبية في صفحة واحدة دون معلومات خاصة.'),
   edraak('4','الجداول الإلكترونية','متوسطة','اعملي جدول مخزون من خمسة صفوف مع مجموع الكميات.')
 ]}
];
export const workSites=[
 {name:'خمسات',kind:'خدمات محددة بالعربية',step:'اختاري خدمة واحدة واكتبي عنوانها وما يتسلّمه المشتري وموعد التسليم. راجعي خطوات إضافة خدمة وصور العرض.',link:'https://support.khamsat.com/add-services'},
 {name:'مستقل',kind:'مشروعات وعروض بالعربية',step:'راجعي طلب الانضمام، وجهزي نبذة ونماذج أصلية من شغلك قبل التقدم لمشروع يناسبك.',link:'https://support.mostaql.com/page/how-to-get-started-as-freelancer'},
 {name:'Upwork',kind:'مستقلون ومشروعات دولية',step:'راجعي أهلية بلدك، ثم ابدئي بملف مستقل يوضح التخصص والمهارات وأمثلة العمل.',link:'https://support.upwork.com/hc/en-us/articles/24492534968211-How-to-sign-up-as-a-freelancer-on-Upwork'},
 {name:'Fiverr',kind:'كتالوج خدمات دولي',step:'بعد إعداد ملف مستقل، حددي أول خدمة ونطاقها وعدد التعديلات ثم راجعي متطلبات إنشاء الخدمة.',link:'https://help.fiverr.com/hc/en-us/articles/360010451397-Creating-a-Gig'}
];
export const podcasts=[
 {name:'أبجورة',episode:'الحنين',topic:'الذكريات والمشاعر',minutes:23,link:'https://podcasts.apple.com/ly/podcast/الحنين/id1272687671?i=1000742858202&l=ar'},
 {name:'أشياء غيرتنا',episode:'التصوير',topic:'تاريخ التصوير في الجزيرة العربية',minutes:21,link:'https://podcasts.apple.com/us/podcast/التصوير/id1480610796?i=1000546173251'},
 {name:'أخضر',episode:'توقف عن التوقع',topic:'عرض أفكار كتاب البجعة السوداء',minutes:13,link:'https://podcasts.apple.com/sa/podcast/توقف-عن-التوقع-كتاب-البجعة-السوداء-تداعيات-الأحداث/id1541097198?i=1000667949217&l=ar'}
];
export const certifications=[
 ['التسويق الرقمي','Digital Marketing','تكوين خطة تجمع قنوات تسويق مختلفة','digital-marketing'],
 ['تسويق المحتوى','Content Marketing','اقتراح موضوعات وتنظيم إنتاج المحتوى وقياسه','content-marketing'],
 ['التواصل الاجتماعي','Social Media Marketing','تخطيط محتوى القنوات الاجتماعية وقياس الأثر','social-media'],
 ['البريد الإلكتروني','Email Marketing','إعداد حملة بريد وتقسيم جمهورها بموافقتهم','email-marketing'],
 ['التسويق الوارد','Inbound','فهم ما يحتاجه العميل في مراحل تعامله مع النشاط','inbound']
].map(([field,title,focus,slug])=>({field,title,focus,link:'https://academy.hubspot.com/courses/'+slug}));
const hindawi=id=>'https://downloads.hindawi.org/books/'+id+'.pdf';
// Page counts include cover and publication pages in the linked editions.
export const adultBooks=[
 ['25831974','ذكريات طه حسين',104,'ذكريات'],
 ['63071863','ذكريات لا مذكرات',110,'ذكريات'],
 ['52406949','أطياف من حياة مي',120,'أدب'],
 ['30826904','دلالة الشكل',122,'فن'],
 ['52694130','صفحات مطوية',146,'أدب'],
 ['18317171','أدب الأطفال',148,'قراءة'],
 ['86820252','حياة الرافعي',262,'سيرة'],
 ['38509429','القصص القصيرة',296,'أدب']
].map(([id,title,pages,topic])=>({id:String(id),title:String(title),pages:+pages,topic:String(topic),link:hindawi(id)}));
export function withinDays(daily,sessions,topic){
  return adultBooks.filter(b=>b.pages<=daily*sessions&&(!topic||b.topic===topic))
    .map(b=>({...b,visits:Math.ceil(b.pages/daily)}));
}
export const childBooks=[
 {title:'انظر إلى الحيوانات',lo:1,hi:4,kind:'قصة',focus:'قراءة مع بالغ. أشيري لصورة حيوان واسمعي محاولات الطفل لتقليد صوته.',pages:0,link:'https://www.storybookscanada.ca/stories/ar/0002/'},
 {title:'أين قطتي؟',lo:2,hi:6,kind:'قصة',focus:'اقرئي السؤال واتركي للطفل وقتًا للبحث في الصورة.',pages:0,link:'https://storybookscanada.ca/stories/ar/0009/'},
 {title:'أحب أن أقرأ!',lo:4,hi:7,kind:'قصة',focus:'ابدؤوا بحوار عما يحب الطفل أن يقرأه قبل فتح الحكاية.',pages:0,link:'https://www.storybookscanada.globalstorybooks.net/stories/ar/0087/'},

 {title:'الأرنب الذكي',lo:4,hi:8,kind:'قصة',focus:'قصة قصيرة لقراءة مشتركة. توقفوا لتوقع تصرف الأرنب.',pages:14,link:hindawi('42693159')},
 {title:'غزلان الغابة',lo:7,hi:11,kind:'قصة',focus:'اقرؤوا مشهدًا واحدًا وسمّوا الشخصيات ورتبوا الأحداث.',pages:66,link:hindawi('79724183')},
 {title:'في الإصطبل',lo:8,hi:12,kind:'قصة',focus:'استخرجوا أسماء الحيوانات أو الكلمات الجديدة من مشهد واحد.',pages:100,link:hindawi('71715038')},
 {title:'جلفر في بلاد الأقزام',lo:9,hi:14,kind:'قصة',focus:'ناقشوا اختلاف الأحجام وزاوية نظر الراوي في المغامرة.',pages:96,link:hindawi('24081806')},
 {title:'ألوان من قصص الأطفال في الأدب العالمي',lo:12,hi:16,kind:'قصة',focus:'اختاري قصة من المجموعة وقارني أسلوب حكيها بقصة مألوفة.',pages:202,link:hindawi('28291353')},
 {title:'القصص القصيرة',lo:16,hi:18,kind:'قصة',focus:'قراءة أدبية أكبر سنًا. اختاري نصًا واحدًا بعد قراءته واسألي عن صوت الراوي ونهاية الأحداث.',pages:296,link:hindawi('38509429')}
];
