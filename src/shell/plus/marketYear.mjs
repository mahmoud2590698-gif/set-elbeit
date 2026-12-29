import {isoDay} from '../../tool-engine.mjs';
import {rows} from './household.mjs';
import {prepare,shelfRows} from './shelf.mjs';
export const checked='2026-12-28';
export const months='يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر'.split(' ');
export const marketRefs=[
  ['فترات التوريد الطازج • زاد فارمز','https://zaadfarms.com/ar/insights/seasonal-calendar-egypt-produce/'],
  ['الحصاد الموجّه للتجميد • آي بي آي سي','https://ibicgroup.com/ar/season-calendar-ar/']
];
// Each entry keeps its source, marketing or harvest interval and optional peak.
// Peak supply never implies a retail price. Some intervals span New Year's Day.
// Each row is [crop, first month, last month, source, peak start?, peak end?].
/** @typedef {[string,number,number,number,number?,number?]} Crop */
/** @type {Crop[]} */
const fruits=[
  ['برتقال أبو سرة',12,2,0,1,1],['برتقال فالنسيا',2,5,0,2,4],['يوسفي',11,4,0,12,2],
  ['ليمون',9,3,0,11,2],['جريب فروت',11,1,0,12,12],['عنب المائدة',5,10,0,6,7],
  ['فراولة',12,5,0,1,3],['رمان',9,12,0,10,11],['مانجو',7,11,0,8,9],
  ['جوافة',9,2,0],['خوخ',4,6,0],['مشمش',5,7,1],['تين',7,10,1]
];
/** @type {Crop[]} */
const vegetables=[
  ['بطاطس',1,6,0,2,4],['بصل ذهبي',2,6,0,3,5],['بصل أحمر',4,9,0],['بطاطا',8,3,0,9,12],['ثوم',1,5,0],
  ['بروكلي',10,3,1],['بامية',5,10,1],['ملوخية',6,9,1],['سبانخ',10,3,1],['فاصوليا خضراء',10,4,1],
  ['خرشوف',11,3,1],['باذنجان',6,10,1],['فلفل',6,10,1]
];
export const calendar=[...fruits,...vegetables].map(([name,start,end,source,early,late],i)=>
  ({name,start,end,source,early,late,kind:i<fruits.length?'فاكهة':'خضار'}));
export const inWindow=(m,start,end)=>start<=end?m>=start&&m<=end:m>=start||m<=end;
const norm=s=>s.trim().replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[إأآٱ]/g,'ا');
export const matches=(kind='',query='')=>calendar.filter(c=>(!kind||kind===c.kind)&&norm(c.name).includes(norm(query)));
export function transferCrops(v,m,options){
  if(!options.length)throw Error('غيّري الشهر أو امسحي البحث لرؤية الأصناف.');
  const existing=new Set(rows(v.items).map(([n])=>norm(n)));
  const add=options.filter(c=>!existing.has(norm(c.name)));
  return prepare(105,v,'items',add.map(c=>[c.name,c.start,c.end]),{month:String(m)},true)
}
export const sales=[
  {title:'الأوكازيون الشتوي ٢٠٢٦',from:'2026-02-09',until:'2026-03-21',begin:7176,extend:7227},
  {title:'الأوكازيون الصيفي ٢٠٢٦',from:'2026-08-03',until:'2026-09-30',begin:7408,extend:7476}
];
export const supplyUrl='https://www.msit.gov.eg/';
export function saleState(s,d){return !d?'اختاري تاريخ المتابعة':d<s.from?'قادمة':d>s.until?'انتهت':'جارية'}
export const prep=[['احصري النواقص وحددي سقف الشراء',14],['سجلي أسعار نفس المنتجات للمقارنة',7],['تأكدي من مشاركة المحل وتواريخ التخفيض',1]];
export function planSales(v,view){
  const saved=rows(v.sales);
  if(saved.some(([title,a,b])=>sales.some(s=>title===s.title&&(a!==s.from||b!==s.until))))
    throw Error('في سجلك موسم بالاسم نفسه وبتواريخ مختلفة. قارني قرار المد قبل تعديل السطر.');
  isoDay(view);
  return prepare(114,v,'sales',sales.map(s=>[s.title,s.from,s.until]),{asof:view,prep:shelfRows(v.prep,prep.filter(([t])=>!rows(v.prep).some(([k])=>k===t)))})
}
