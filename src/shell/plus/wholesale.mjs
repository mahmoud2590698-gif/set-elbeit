import {cell,prepare} from './shelf.mjs';
import {western,rows} from './household.mjs';
export const wholesale=[
  ['شرق القاهرة والقليوبية','سوق العبور','الكيلو ٢٥ من طريق القاهرة الإسماعيلية الصحراوي','محافظة القاهرة','https://www.cairo.gov.eg/ar/Interactive%20Services/DocLib1/2022/2022/November/كراسة%20الامن%20والحراسة%20سوق%20العبور%20النهائية.pdf#page=3'],
  ['الجيزة وغرب القاهرة','سوق الجملة بالسادس من أكتوبر','طريق الواحات بجوار مدينة الإنتاج الإعلامي','الإدارة المركزية للإرشاد الزراعي','https://www.kenanaonline.com/users/Caaes/posts/593609'],
  ['الإسكندرية','سوق الجملة بالنزهة','طريق ميدان الشهداء، باب شرقي','دليل سايبو','https://yellowpages-ar.cybo.com/EG-biz/سوق-الجملة-للخضر-والفاكهة-بالنزهة'],
  ['الدقهلية','سوق الجملة بالمنصورة','شارع عبد السلام عارف، المنصورة','بوابة الأهرام','https://gate.ahram.org.eg/News/5937648.aspx'],
  ['الغربية','سوق الجملة بطنطا','منطقة شارع الفاتح، طنطا','دليل يلوبيدجز','https://yellowpages.com.eg/ar/profile/tanta-market-for-vegetables-%26-fruits/624673'],
  ['أسيوط','سوق الجملة بعرب المدابغ','عرب المدابغ، غرب أسيوط','اليوم السابع','https://www.youm7.com/story/2024/9/18/محافظ-أسيوط-يتفقد-سوق-الجملة-للخضار-والفاكهة-بعرب-المدابغ/6711321']
].map(([area,name,address,source,url])=>({area,name,address,source,url}));
export const mapsUrl=query=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query);
export const carInputs=['وزن العبوة بالكيلو','سعر العبوة بالجنيه','سعر كيلو التجزئة','استهلاك الشهر بالكيلو','نصيب العبوة من النقل','الوزن اللي مش هتستخدميه بالكيلو'];
export function deal(inputs){
  try{
    const [kg,price,shop,usage,trip,loss]=carInputs.map((label,i)=>{
      const value=western(inputs[i]);
      if(!/^\d{1,7}(?:\.\d{1,2})?$/.test(value))throw Error('راجعي '+label+'. أدخلي رقمًا بحد أقصى منزلتين عشريتين.');
      return Math.round(Number(value)*100)
    });
    if(!kg||!usage||!price||!shop||loss>=kg)throw Error('راجعي الوزن والسعر والاستهلاك. الهالك لازم يكون أقل من وزن العبوة.');
    // Integer hundredths of a kilo and piastres. Compare like-for-like usable weights.
    const net=kg-loss,total=price+trip,unit=total/net,delta=Math.round(shop*net/100)-total;
    return {net:net/100,total:total/100,unit,shop:shop/100,usage:usage/100,delta:delta/100,months:net/usage,limit:(Math.round(shop*net/100)-price)/100};
  }catch(e){return {error:e.message}}
}
export function recordMarket(v,market,product,inputs){
  const name=cell(product,'الصنف'),q=deal(inputs);
  if(q.error)throw Error(q.error);
  const record=[name,market.name,q.net,q.total,q.shop,q.usage];
  const same=rows(v.items).find(([n,m])=>n===name&&m===market.name);
  if(same&&record.join('|')!==same.join('|'))throw Error('السوق والصنف مسجلان بسعر أو كمية مختلفة. عدّلي السطر الموجود قبل إضافة عرض آخر.');
  return prepare(112,v,'items',[record])
}
