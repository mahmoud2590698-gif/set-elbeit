import {num,round,rows} from './household.mjs';
export const foodSources={
  egypt:'https://laroseclinics.com/en/articles/calories-in-egyptian-foods',
  milk:'https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/nutrient-data/table-6-dairy-foods-other-related-products-nutrient-value-some-common-foods-2008.html',
  fats:'https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/nutrient-data/table-14-fats-oils-nutrient-value-some-common-foods-2008.html',
  sleep:'https://www.nhlbi.nih.gov/health/sleep-deprivation/healthy-sleep-habits',
  reflux:'https://www.niddk.nih.gov/health-information/digestive-diseases/acid-reflux-ger-gerd-adults/eating-diet-nutrition'
};
// Reference weights are part of the identity. A second portion size cannot silently
// relabel old entries, including when restoring an edited personal food list.
export const portions=[
  ['كشري','صحن',350,500],['فول مدمس دون زيت','صحن',100,110],['طعمية مقلية','قرص',30,100],
  ['عيش بلدي','رغيف صغير',60,155],['بصارة','صحن',100,120],['ملوخية بالتقلية دون أرز','طبق',250,200],
  ['محشي كرنب','حصة',100,90],['محشي كوسة','حصة',100,120],['سمك بلطي مشوي','قطعة',100,130],
  ['كفتة مشوية','حصة',100,250],['جبنة قريش','حصة',100,100],['بطاطا مشوية','حصة',100,90],
  ['أرز أبيض مطهو','كوب',160,205],['طحينة','ملعقة كبيرة',15,89],['زيت','ملعقة كبيرة',14,120],
  ['سكر','ملعقة صغيرة',4,16],['بسبوسة','قطعة',100,350],['كنافة','قطعة',100,380]
].map(([food,unit,g,kcal])=>({food,unit,g:Number(g),kcal:Number(kcal),name:food+' ('+g+' جم)'}));
export function logPortion(v,p,date,qty,byWeight){
  const amount=num(qty);
  if(!Number.isFinite(amount)||amount<=0||amount>10000)throw Error('راجعي الكمية الموجبة.');
  const count=byWeight?amount/p.g:amount;
  const old=rows(v.ref).find(([n])=>n===p.name);
  if(old&&(num(old[2])!==p.kcal||old[1]!==p.unit))throw Error('لديك مرجع مختلف لنفس الحصة. احتفظنا به وبسجلك. غيّري اسم صفك أولًا عند الحاجة.');
  const sameDay=rows(v.log).filter(r=>r[0]===date&&r[1]===p.name);
  if(sameDay.length)throw Error('هذه الحصة موجودة في اليوم نفسه. عدّلي مجموع الكمية بسطرها حتى لا يتكرر الحساب.');
  return {ref:[p.name,p.unit,p.kcal],log:[date,p.name,Math.round(count*1e6)/1e6]};
}
export const lighter=[
  {name:'كشري منزلي',base:'١٠٠ جم أرز مطهو، ١٠٠ جم عدس مسلوق، ٥٠ جم مكرونة مسلوقة و١٤ جم زيت.',old:130+116+79+120,next:130+116+79+40,
   change:'استخدمي ثلث كمية الزيت مع نفس الحبوب.',steps:'اخلطي المقادير المطهية ثم قلّبيها بالزيت المقاس بدل القلي. قدّمي الصلصة على الجانب واحسبيها وأي بصل أو إضافات على حدة.'},
  {name:'محشي الكوسة والكرنب',base:'٢٠٠ جم محشي كوسة مطهو.',old:120*2,next:120+90,
   change:'استبدلي نصف وزن محشي الكوسة بمحشي الكرنب.',steps:'وزعي حشوة الأرز والخضرة داخل الكوسة وورق الكرنب، واطهيهما حتى تمام النضج. قدّمي ١٠٠ جم مطهية من كل نوع. يختلف التقدير حسب الزيت والحشو.'},
  {name:'أرز بلبن',base:'١٠٠ جم أرز مطهو، ٢٥٠ مل حليب كامل وملعقتان صغيرتان سكر.',old:130+155+32,next:130+108+16,
   change:'حليب ١٪ بنفس الحجم وملعقة سكر صغيرة واحدة.',steps:'سخني الأرز المطهو مع الحليب المبستر على نار هادئة، وقلّبي حتى يثخن. أضيفي السكر في النهاية. التقدير لكل الكمية قبل تقسيمها.'},
  {name:'بسبوسة بالفاكهة',base:'قطعة بسبوسة ١٠٠ جم.',old:350,next:175+50,
   change:'نصف قطعة مع نصف كوب مانجو بدل القطعة الكاملة.',steps:'قطّعي ٥٠ جم بسبوسة في طبق صغير وضعي بجوارها نحو ٨٢ جم مانجو من غير شربات إضافي. التقدير للطبق كله.'},
  {name:'طبق فول بالطحينة',base:'١٠٠ جم فول مدمس مع ١٤ جم زيت و١٥ جم طحينة.',old:110+120+89,next:110+89,
   change:'خففي الطحينة بالماء دون زيت مضاف.',steps:'اهرسي قليلًا من الفول المطهو، وقلّبي الطحينة مع ملعقة ماء ثم وزعيها على الطبق. الخبز والإضافات خارج الحساب.'}
];
export const swaps=[
 ['مايونيز','مايونيز خفيف','١٥ مل',100,51,'fats','للصلصات الباردة والسندوتشات.'],
 ['لبن كامل الدسم','لبن ١٪ دسم','٢٥٠ مل',155,108,'milk','للمهلبية والأرز بلبن. قد يتغير القوام.'],
 ['حليب كامل الدسم','حليب منزوع الدسم','٢٥٠ مل',155,88,'milk','للمشروبات أو الصلصات الخفيفة.'],
 ['بطاطس مقلية','بطاطس مسلوقة','١٠٠ جم',310,87,'egypt','نفس الوزن بعد الطهي، من غير دهون مضافة.'],
 ['جبن رومي','جبن أبيض','٣٠ جم',127,75,'egypt','للحشو. راجعي الصوديوم على العبوة.'],
 ['صلصة سيزر','صلصة سيزر منخفضة السعرات','١٥ مل',79,17,'fats','راجعي بطاقة الصلصة للتأكد من نوعها.'],
 ['تتبيلة إيطالية','تتبيلة إيطالية منخفضة السعرات','١٥ مل',43,11,'fats','للسلطة، بنفس حجم التتبيلة.'],
 ['بيضة مقلية','بيضة مسلوقة','بيضة',110,78,'egypt','للسندوتشات مع تمام النضج.']
].map(([name,alt,unit,before,after,source,why])=>({name,alt,unit,before,after,source,why}));
export function replacement(s,qty){
  const n=num(qty);
  if(!Number.isFinite(n)||n<=0||n>100)throw Error('أدخلي عدد مقادير موجبًا حتى ١٠٠.');
  const a=round(s.before*n),b=round(s.after*n);
  if(a<=b)throw Error('الكمية أصغر من أن نحسب فرقًا مفيدًا.');
  return [s.name+' ('+n+' × '+s.unit+')',a,s.alt,b];
}
export const suppers=[
 ['عيش بلدي وجبنة قريش','ضعي جبنة مبسترة مع شرائح خيار مغسول في قطعة خبز مناسبة لك. راجعي الملح والقمح والحليب.'],
 ['شوربة عدس وخضار','اسلقي العدس مع الجزر والكوسة حتى تلين، واهرسيها وقدّمي مقدارًا مريحًا لك دون إضافات مقلية.'],
 ['زبادي وموز بالمعلقة','إذا احتجتِ وجبة خفيفة، قطّعي موزة مع زبادي سادة مبستر حسب شهيتك. يحتوي على حليب.'],
 ['بطاطا بالزبادي','قدّمي لبّ البطاطا المشوية مع ملعقة زبادي مبستر ورشة شبت بدل تحميرها. يحتوي على حليب.']
];

// Only match an exact named ingredient. Never replace an existing alternative.
export function matchedSwaps(text){
  return rows(text).flatMap(([name,kcal,alt,other],i)=>{
    const swap=swaps.find(s=>s.name===name);
    if(!swap||!(num(kcal)>0)||!Number.isFinite(num(kcal))||![alt,other].every(s=>s==='-'||s===''))return [];
    const revised=round(num(kcal)*swap.after/swap.before);
    return revised>0?[{swap,i,kcal,revised}]:[];
  });
}
