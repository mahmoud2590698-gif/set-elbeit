import {day,num,rows} from './household.mjs';

// Frequencies are adjustable prompts for an observation, never automatic watering.
export const profiles=[
  {name:'سرخس بوسطن',latin:'Nephrolepis exaltata',base:1,rule:'حافظي على رطوبة متقاربة مع تصريف جيد، وتجنبي تشبع التربة بالماء.',link:'https://hort.extension.wisc.edu/articles/boston-fern-nephrolepis-exaltata-bostoniensis/'},
  {name:'البوتس الذهبي',latin:'Epipremnum aureum',base:2,rule:'اتركي التربة تجف جزئيًا بين الريات. لا تنقلي القاعدة للبوتس الفضي.',link:'https://extension.illinois.edu/houseplants/pothos'},
  {name:'صبار صحراوي أو نبات عصاري',latin:'',base:4,rule:'انتظري جفاف التربة تمامًا بين الريات. يقل الاحتياج شتاءً عند ضعف الضوء. لا يشمل صبار الغابات.',link:'https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/cacti-and-succulents'}
];
export const seasons=['صيف حار','ربيع','خريف','شتاء قليل الضوء'];
export function inspectEvery(kind,diameter,season){
  const p=profiles.find(p=>p.name===kind),cm=num(diameter);
  if(!p||cm<5||cm>100||!Number.isFinite(cm)||!seasons.includes(season))throw Error('اختاري النوع والفصل وأدخلي قطر الأصيص من 5 إلى 100 سم.');
  const k=season===seasons[0]?-1:season===seasons[3]?1:0;
  return Math.max(1,Math.min(7,p.base+k+(cm<=12?-1:cm>=30?1:0)));
}
export function pots(v){
  try{
    const a=JSON.parse(v.pots||'[]');
    if(!Array.isArray(a)||a.length>50)throw Error();
    return a.map(({name,kind,size,season,last,every})=>{
      inspectEvery(kind,size,season);
      if(typeof name!=='string'||!name.trim()||name.length>60||!/^\d{4}-\d\d-\d\d$/.test(last)||day(last,0)!==last||
        !Number.isInteger(every)||every<1||every>31)throw Error();
      return {name,kind,size,season,last,every};
    });
  }catch{throw Error('تعذرت قراءة الأصص المحفوظة. تحققي من النسخة.')}
}
export function potSchedule(v){
  const start=v.watchStart;
  if(!start)return [];
  if(!/^\d{4}-\d\d-\d\d$/.test(start)||day(start,0)!==start)throw Error('راجعي تاريخ بداية الأسبوع.');
  const plants=pots(v);
  return Array.from({length:7},(_,i)=>{
    const date=day(start,i);
    const due=plants.filter(p=>{
      const first=day(p.last,p.every),base=first<start?start:first;
      return date>=base&&((Date.parse(date)-Date.parse(base))/86400000)%p.every===0;
    });
    return {date,names:due.map(p=>p.name)};
  });
}
export function problems(symptom,moisture=''){
  const s=String(symptom||'').replace(/[أإآ]/g,'ا').replace(/[ً-ْـ]/g,'');
  const info=[];
  const weak=/اصفر|صفر|ذبل|ذبول|دبل|دبلان|تساقط|بتقع|تهدل|تسقط|واقع/.test(s);
  if(weak){
    if(moisture==='مبللة')info.push('مع التربة المبللة راجعي فتحات التصريف ووجود ماء راكد. الجذور الداكنة اللينة قد تدل على تعفن. لا تزيدي الري لمجرد الذبول.');
    else if(moisture==='جافة')info.push('الجفاف قد يفسر الذبول. قارني جفاف التربة ووزن الأصيص باحتياج هذا النوع قبل الري.');
    else info.push('زيادة الري ونقصه قد يسببان أعراضًا متشابهة. افحصي الرطوبة تحت السطح وتصريف الأصيص قبل تغيير الري.');
    if(/تساقط|تسقط|بتقع|واقع/.test(s))info.push('قارني موعد التساقط بنقل النبتة أو تغير الضوء. تجنبي نقلها فجأة إلى إضاءة مختلفة.');
    if(/اصفر|صفر/.test(s))info.push('تفقدي أسفل الأوراق والبراعم بحثًا عن آفات، وراجعي تراكم الأملاح إذا ظهرت قشرة على التربة.');
  }
  if(/بقع|بقعة|نقط بني|تحرق|حروق/.test(s))info.push('قد ترتبط البقع برذاذ الماء أو حرق الشمس أو إصابة ممرضة. قارني موضعها بالتعرض للضوء وتجنبي تبليل الأوراق الوبرية. صوّري أي انتشار.');
  if(/عنكبوت|خيوط|شبكة|تنقيط|نقط دقيقة/.test(s))info.push('خيوط دقيقة مع نقط صغيرة قد ترتبط بالأكاروس. افحصي أسفل الورقة بعدسة واعزلي النبتة عند رؤية آفة.');
  if(/قطن|شمع ابيض/.test(s))info.push('التجمعات البيضاء الشمعية قد تكون بقًا دقيقيًا. افحصي آباط الأوراق والساق قبل نقلها قرب نباتات أخرى.');
  if(/بودرة بيضا|مسحوق ابيض/.test(s))info.push('طبقة كالمسحوق قد تكون بياضًا دقيقيًا. حسّني دوران الهواء واعرضي صورًا واضحة على مختص للتأكد.');
  if(/طويلة ورفيعة|استطالة|نمو ضعيف/.test(s))info.push('راجعي نقص الضوء أو زيادة السماد. سجّلي تغير الإضاءة قبل تعديل أكثر من عامل.');
  if(!info.length)info.push('العرض خارج نطاق الدليل. صوّري وجهي الورقة والتربة وسجلي أي تغير في الموقع أو الري لمختص نباتات.');
  return info;
}
export function growWeeks(v){
  return rows(v.rows).map(([name,start,count])=>{
    const current=Math.floor((Date.parse(v.asof)-Date.parse(start))/604800000)+1;
    const list=Array.from({length:num(count)},(_,i)=>{
      let step='راجعي الرطوبة والإضاءة وافحصي ظهر الأوراق. دوّني طول النمو وأي تغير.';
      if(!i)step='جهّزي وعاء نظيفًا مثقوبًا ووسطًا مناسبًا، واتبعي عمق البذر والمسافات المدونة على العبوة.';
      else if(i===1)step='ابحثي عن البادرات وراجعي رطوبة السطح دون إغراق. قارني التقدم بمدة الإنبات على عبوتك.';
      else if(i===2)step='إذا ازدحمت البادرات بعد ظهورها، خفّفيها بحسب مسافة الصنف. حافظي على إضاءة مناسبة.';
      else if(i%2)step='راجعي حجم الوعاء مع نمو الجذور، وأزيلي المياه الراكدة وافحصي فتحات الصرف.';
      if(i===num(count)-1)step+=' قارني علامات النضج بدليل الصنف قبل القطف. انقضاء المدة وحده لا يثبت الجاهزية.';
      return {start:day(start,7*i),index:i+1,step};
    });
    return {name,current,list};
  });
}
export const localCrops=[
  {name:'فول',months:[10,11],time:'من منتصف أكتوبر إلى نوفمبر',climate:'معتدل إلى بارد'},
  {name:'بسلة',months:[10,11],time:'أكتوبر، وقد يمتد إلى نوفمبر للأصناف القصيرة',climate:'معتدل إلى بارد'},
  {name:'فاصوليا',months:[2,3,8,9],time:'أول فبراير حتى منتصف مارس أو أواخر أغسطس حتى منتصف سبتمبر',climate:'معتدل'},
  {name:'لوبيا',months:[3,4,7,8],time:'مارس وأبريل أو يوليو وأغسطس',climate:'دافئ بلا صقيع'}
];
export const safeGuide=[
  ['البوتس الذهبي','Epipremnum aureum','سامة','https://poisoncontrol.utah.edu/plant-guide/pothos','https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/golden-pothos'],
  ['زنبق السلام','Spathiphyllum','سامة','https://www.chop.edu/centers-programs/poison-control-center/plants-irritate','https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/peace-lily'],
  ...[['سرخس بوسطن','Nephrolepis exaltata'],['نبتة العنكبوت','Chlorophytum comosum']].map(([name,latin])=>[name,latin,'آمنة','https://www.chop.edu/centers-programs/poison-control-center/nonpoisonous-plants','https://www.aspca.org/news/do-you-know-which-flowers-and-plants-are-toxic-pets-our-experts-explain'])
];
