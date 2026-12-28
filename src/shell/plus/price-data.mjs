import {western} from './household.mjs';
export const labs=[
 {
  "name": "عز",
  "url": "https://www.youspital.net/labs/ezz-laboratories/",
  "prices": {
   "cbc": 84,
   "tsh": 104,
   "ferritin": 234,
   "hba1c": 154,
   "vitamin-d": 575
  }
 },
 {
  "name": "كايرو لاب",
  "url": "https://www.youspital.net/labs/cairo-lab/",
  "prices": {
   "cbc": 124,
   "tsh": 132,
   "ferritin": 284,
   "hba1c": 184,
   "vitamin-d": 520
  }
 },
 {
  "name": "NSA",
  "url": "https://www.youspital.net/labs/nsa-laboratories/",
  "prices": {
   "cbc": 134,
   "tsh": 195,
   "ferritin": 284,
   "hba1c": 270,
   "vitamin-d": 595
  }
 },
 {
  "name": "الأنصاري",
  "url": "https://www.youspital.net/labs/el-ansary-labs/",
  "prices": {
   "cbc": 145,
   "tsh": 155,
   "ferritin": 359,
   "hba1c": 195,
   "vitamin-d": 855
  }
 },
 {
  "name": "رويال لاب",
  "url": "https://www.youspital.net/labs/royal-lab/",
  "prices": {
   "cbc": 169,
   "tsh": 181,
   "ferritin": 389,
   "hba1c": 219,
   "vitamin-d": 639
  }
 },
 {
  "name": "النيل",
  "url": "https://www.youspital.net/labs/nile-scan-labs/",
  "prices": {
   "cbc": 199,
   "tsh": 240,
   "hba1c": 95,
   "ferritin": 380
  }
 },
 {
  "name": "الطاهرة",
  "url": "https://www.youspital.net/labs/tahra-radiology-center-laboratories/",
  "prices": {
   "cbc": 210,
   "tsh": 200,
   "ferritin": 490,
   "hba1c": 260,
   "vitamin-d": 1175
  }
 },
 {
  "name": "ألفا",
  "url": "https://www.youspital.net/labs/alfa-laboratories/",
  "prices": {
   "cbc": 235,
   "tsh": 329,
   "ferritin": 529,
   "hba1c": 329,
   "vitamin-d": 1509
  }
 },
 {
  "name": "البرج",
  "url": "https://www.youspital.net/labs/al-borg-laboratories/",
  "prices": {
   "cbc": 239,
   "tsh": 289,
   "ferritin": 649,
   "hba1c": 339,
   "vitamin-d": 1545
  }
 },
 {
  "name": "المختبر",
  "url": "https://www.youspital.net/labs/al-mokhtabar/",
  "prices": {
   "cbc": 239,
   "tsh": 289,
   "ferritin": 649,
   "hba1c": 339,
   "vitamin-d": 1545
  }
 }
];
/** @type {Array<[string,number,number,string,string]>} */
export const groceries=[
 [
  "جهينة كامل الدسم • لتر",
  5350,
  5500,
  "https://www.carrefouregypt.com/mafegy/en/fresh-food/eggs-cheese-dairy/milk/full-cream-milk/juhayna-full-cream-milk-1l/p/12721",
  "https://www.talabat.com/ar/egypt/talabat-mart/product/جهينه-حليب-كامل-الدسم-1-لتر/s/900831"
 ],
 [
  "جهينة خالي الدسم • عبوتان لتر",
  11100,
  10788,
  "https://www.carrefouregypt.com/mafegy/en/uht-milk-skimmed/juhayna-skimmed-milk-1l/p/12723",
  "https://www.talabat.com/egypt/talabat-mart/product/juhayna-skimmed-uht-milk-1l-x2/s/QNI20F"
 ],
 [
  "لمار كامل الدسم • ٦ عبوات لتر",
  32394,
  29798,
  "https://www.carrefouregypt.com/mafegy/en/full-cream-milk/lamar-full-cream-milk-1l/p/362475",
  "https://www.talabat.com/egypt/talabat-mart/product/lamar-full-cream-milk-1-l-x6/s/SRPUTE"
 ],
 [
  "نوتيلا • ٣٥٠ جم",
  24050,
  28000,
  "https://www.carrefouregypt.com/mafegy/en/nutella-chocolate-spread-nut-350g/p/19476",
  "https://www.talabat.com/egypt/talabat-mart/breakfast-food/spreads"
 ]
];
/** @type {Array<[string,number,number]>} */
export const changes=[['بنزين 95 لتر',21,24],['بنزين 92 لتر',19.25,22.25],['بنزين 80 لتر',17.75,20.75],['سولار لتر',17.5,20.5],['أسطوانة 12.5 كجم',225,275],['أسطوانة 25 كجم',450,550],['غاز سيارات م³',10,13]];
export function amount(value){
 const n=western(value);
 return /^\d{1,6}(\.\d{1,2})?$/.test(n)?Math.round(Number(n)*100):null;
}
export function compareLabs(codes,fees){
 if(!codes.length)return [];
 return labs.map(({name,prices,url})=>{
   const missing=codes.filter(c=>!Object.hasOwn(prices,c));
   const sum=missing.length?null:codes.reduce((v,c)=>v+prices[c]*100,0);
   const fee=amount(fees[name]);
   return {name,url,sum,total:sum===null||fee===null?null:sum+fee};
 }).sort((a,b)=>(a.total??Infinity)-(b.total??Infinity)||(a.sum??Infinity)-(b.sum??Infinity));
}
export function compareBasket(qty,fees,prices){
 const items=groceries.map((row,i)=>({i,q:western(qty[i])})).filter(x=>x.q);
 if(!items.length)return [];
 if(items.some(x=>!/^\d{1,2}$/.test(x.q)||+x.q===0))throw Error('الكمية من ١ إلى ٩٩ أو اتركيها فارغة.');
 return [0,1].map(shop=>{
   const fee=amount(fees[shop]);
   const parts=items.map(({i,q})=>{
    const price=amount(prices[i+'-'+shop]);
    return price===null||!price?null:price*Number(q);
   });
   return fee===null||parts.includes(null)?null:parts.reduce((s,n)=>s+(n??0),fee);
 });
}
