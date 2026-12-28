import {rows,western} from './household.mjs';
import {prepare} from './shelf.mjs';
// Locations transcribed from provider coordinates. All proximity calculations
// stay in memory and describe straight-line distances, never travel times.
const branchLocator='https://elezabypharmacy.com/the-app-2/';
const chainContact='https://elezabypharmacy.com/contact-us/';
const seifContact='https://seif-online.com/en/pages/contact';
const map='https://mapcarta.com/';
const provider='https://www.cleopatrahospitals.com/';
const branch=(district,label,lat,lng,chain,phone,pointRef,contact)=>({
  district,label,lat,lng,chain,phone,pointRef,contact,name:chain+' • '+district+' • '+label,
  service:chain==='العزبي'?'استعلام عن التوصيل من السلسلة':'التوصيل يعتمد على العنوان والتوافر'
});
/** @type {Array<[string,string,number,number]>} */
const ezLocations=[
  ["قنا","الشؤون • شارع مصنع الغزل",26.16,32.725],
  ["الدقهلية","أجا • الجلاء",30.94,31.29],
  ["الشرقية","الزقازيق • بيرل الفؤاد",30.5877,31.502],
  ["القاهرة","الزاوية الحمراء • منشية الجمل",30.095,31.271],
  ["القاهرة","المطرية • الحرية",30.12,31.303],
  ["الجيزة","البشاير • أكتوبر",29.981,30.93],
  ["القاهرة","بدر • داون تاون",30.1268662,31.7188369],
  ["بني سويف","الفشن • الإبراهيمية",28.8193457,30.9006175],
  ["المنوفية","الباجور • الجيش",30.4247222,31.0376389],
  ["كفر الشيخ","دوران ٤٧",31.1195462,30.9502501],
  ["البحيرة","أبو حمص",31.095306,30.314139],
  ["الجيزة","أكتوبر • روك إيدن",29.9398333,31.0547222],
  ["الجيزة","الدقي • محيي الدين وعُمان",30.0408333,31.2005278],
  ["الجيزة","أكتوبر • جلوري مول",29.9603675,30.9207729],
  ["الجيزة","خاتم المرسلين • مستشفى الجيزة",30.0040556,31.1993611],
  ["الجيزة","أكتوبر • ستريب واي",29.9903976,30.9679045],
  ["الجيزة","البراجيل • أحمد عرابي",30.0752194,31.1635608],
  ["الجيزة","الحوامدية • عرابي",29.8932371,31.2701144],
  ["الجيزة","الشيخ زايد • مول مصر المحروسة",30.02425,30.9748889],
  ["الجيزة","المهندسين • شهاب",30.0497866,31.1970532],
  ["القاهرة","مدينة المستقبل",30.1623333,31.5560556],
  ["القاهرة","شيراتون • مسجد الصديق",30.099269,31.3751235],
  ["القاهرة","مدينتي • إيست هب",30.0738611,31.6734167],
  ["القاهرة","مدينة نصر • ذاكر حسين",30.04592,31.34798],
  ["القاهرة","التجمع • كلوف مول",30.062613,31.533047],
  ["القاهرة","المعادي • أبراج الشرطة",29.9561709,31.2868373],
  ["القاهرة","المطرية • المسلة",30.1279194,31.3086379],
  ["القاهرة","عابدين • ميدان الأوبرا",30.0496747,31.2469008],
  ["القاهرة","جسر السويس • عمر بن الخطاب",30.1398056,31.3923056],
  ["القاهرة","مدينة نصر • الحي السابع",30.0463056,31.3284444],
  ["القاهرة","حلوان • ١٥ مايو",29.8296111,31.3654167],
  ["القاهرة","التجمع الخامس • أكوا",29.990938,31.506938],
  ["القاهرة","التجمع • النرجس",30.0089782,31.4571679],
  ["القاهرة","عين شمس • إبراهيم عبد الرازق",30.126406,31.320024],
  ["القاهرة","التجمع الخامس • إيست بلازا",29.991469,31.538363],
  ["القاهرة","مدينتي • كرافت زون",30.0729924,31.6740118],
  ["القاهرة","مدينة نصر • ذا جاردن",30.0513333,31.3349722],
  ["القاهرة","مدينتي • بريفادو",30.091606,31.6677042],
  ["القاهرة","التسعين الشمالي • لوتس مول ٣",30.030063,31.503906],
  ["القاهرة","التسعين الشمالي • إيجيبت ويل كير",30.0207993,31.43442],
  ["الساحل الشمالي","مارسيليا بيتش",30.9453056,28.8007222],
  ["الإسكندرية","أبو سليمان",31.2407578,29.9822229],
  ["الساحل الشمالي","العلمين • داون تاون",30.8556111,28.9134444],
  ["الساحل الشمالي","العلمين • هيريتاج",30.8556184,28.8997926],
  ["الساحل الشمالي","مستشفى الصفا",30.9880508,28.693417],
  ["الساحل الشمالي","مارينا ووك",30.8334167,28.9643889],
  ["الساحل الشمالي","ستيلا مارينا",30.8450981,28.9353149],
  ["الساحل الشمالي","هاسيندا وايت",30.9967232,28.65765],
  ["سوهاج","الجامعة",26.5656835,31.7069557],
  ["أسيوط","الجمهورية",27.187703,31.186473],
  ["بني سويف","بورسعيد",29.077417,31.094395],
  ["أسيوط","المحطة",27.179234,31.186836],
  ["المنيا","طه حسين",28.107633,30.751983],
  ["قنا","شارع الأقصر",26.15886,32.72254],
  ["المنيا","الجمهورية",28.09938,30.75778],
  ["الفيوم","المسلة",29.3135,30.85099],
  ["سوهاج","الجمهورية والنهضة",26.56092,31.69793]
];
export const pharmacies=[
  ...ezLocations.map(([area,name,lat,lng])=>branch(area,name,lat,lng,'العزبي','19600',branchLocator,chainContact)),
  branch('القاهرة','المقطم • شارع ٩',30.01432,31.28352,'سيف','19199',map+'W320286872',seifContact),
  branch('القاهرة','قرب مسجد مصطفى كمال رشدي',30.08407,31.32792,'سيف','19199',map+'N454605099',seifContact)
];
export const hospitals=[
  {name:'مستشفى النيل بدراوي',district:'المعادي',label:'كورنيش النيل',lat:29.98265,lng:31.23115,phone:'19668',pointRef:map+'W769964777',contact:provider+'ar/hospitals/مستشفى-النيل-بدراوي/'},
  {name:'مستشفى السلام الدولي',district:'المعادي',label:'كورنيش النيل',lat:29.98484,lng:31.23061,phone:'19885',pointRef:map+'W769964776',contact:'https://assalammaadi.alameda-hc.com/ar/'},
  {name:'مستشفى كليوباترا',district:'مصر الجديدة',label:'شارع كليوباترا، ميدان صلاح الدين',lat:30.09315,lng:31.32974,phone:'19668',pointRef:map+'W769970922',contact:provider+'en/hospitals/cleopatra-hospital/'},
  {name:'مستشفى القاهرة التخصصي',district:'مصر الجديدة',label:'روكسي، شارع أبو عبيدة البكري',lat:30.09451,lng:31.31762,phone:'19668',pointRef:map+'28168606',contact:provider+'ar/hospitals/مستشفى-القاهرة-التخصصي/'}
];
export function readPoint(lat,lng,accuracy=0){
  const numbers=[lat,lng].map(western);
  if(!numbers.every(n=>/^-?\d+(?:\.\d+)?$/.test(n)))throw Error('اكتبي خط العرض وخط الطول بالدرجات العشرية.');
  const [a,b]=numbers.map(Number);
  if(a<21.5||a>32.2||b<24.5||b>37.5)throw Error('النقطة خارج نطاق الدليل المصري. تأكدي من ترتيب الإحداثيات.');
  return {lat:a,lng:b,accuracy:Math.max(0,Number(accuracy)||0)};
}
export function distance(a,b){
  const rad=Math.PI/180;
  const h=Math.sin((a.lat-b.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((a.lng-b.lng)*rad/2)**2;
  return 12742*Math.asin(Math.sqrt(Math.min(1,h)));
}
export function nearest(entries,point,area='',chain='',query=''){
  const norm=s=>s.replace(/[أإآ]/g,'ا').replace(/[ى]/g,'ي').replace(/ة/g,'ه').replace(/[\u064b-\u065f]/g,'').trim();
  return entries.filter(e=>(!area||e.district===area)&&(!chain||e.chain===chain)&&norm([e.name,e.label,e.district].join(' ')).includes(norm(query)))
    .map(e=>({...e,km:point?distance(point,e):null}))
    .sort((a,b)=>point?a.km-b.km:a.name.localeCompare(b.name,'ar'));
}
export function storeContact(id,v,g){
  const old=rows(v.rows).find(([n])=>n===g.name);
  const item=id===896?[g.name,g.phone,'غير معروف','خط السلسلة • '+g.service]:[g.name,'استقبال الطوارئ',g.phone,g.district+' • '+g.label];
  if(old&&old.join('|')!==item.join('|'))throw Error('الاسم موجود ببيانات مختلفة. راجعي السطر الحالي قبل استبداله.');
  return prepare(id,v,'rows',[item],{},true)
}
export function recentAvailability(record,now){
  return !!record && record.at<=now && now<record.until && record.available===true;
}
export function confirmation(record,now){
  if(!record||record.at>now||record.until<=now)return 'غير مؤكدة';
  return record.available?'متاحة بحسب آخر استعلام منكِ':'غير متاحة بحسب آخر استعلام منكِ'
}
