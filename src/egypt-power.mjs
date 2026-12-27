// Residential tariff only. The regulator lists distinct bases after 100, 650
// and 1000 kWh. Use integer piastres and whole monthly kWh throughout.
export const powerSource='https://www.egyptera.org/en/TarrifApril2026.aspx';
export const tariffId='eg-domestic-2026-04';
export const tariffRows=[
  {until:0,range:'صفر أو مغلق',rule:'دون استهلاك',fee:9,blocks:[]},
  {until:50,range:'١ إلى ٥٠',rule:'٦٨ قرشًا للوحدة',fee:1,blocks:[[50,68]]},
  {until:100,range:'٥١ إلى ١٠٠',rule:'أول ٥٠ بسعر ٦٨ ثم ٧٨ قرشًا',fee:2,blocks:[[50,68],[100,78]]},
  {until:200,range:'١٠١ إلى ٢٠٠',rule:'كل الاستهلاك بسعر ٩٥ قرشًا',fee:6,blocks:[[200,95]]},
  {until:350,range:'٢٠١ إلى ٣٥٠',rule:'أول ٢٠٠ بسعر ٩٥ ثم ١٥٥ قرشًا',fee:11,blocks:[[200,95],[350,155]]},
  {until:650,range:'٣٥١ إلى ٦٥٠',rule:'أول ٢٠٠ بسعر ٩٥، ثم ١٥٥ حتى ٣٥٠، ثم ١٩٥ قرشًا',fee:15,blocks:[[200,95],[350,155],[650,195]]},
  {until:1000,range:'٦٥١ إلى ١٠٠٠',rule:'كل الاستهلاك بسعر ٢١٠ قروش',fee:25,blocks:[[1000,210]]},
  {until:Infinity,range:'أكثر من ١٠٠٠',rule:'كل الاستهلاك بسعر ٢٥٨ قرشًا',fee:40,blocks:[[Infinity,258]]}
];
export function homeBill(k){
  if(!Number.isInteger(k)||k<0||k>1e6)throw Error('اكتبي الاستهلاك الشهري بالكيلووات ساعة عددًا صحيحًا من صفر إلى مليون.');
  const band=tariffRows.find(r=>k<=r.until);
  let start=0,cost=0;
  const details=band.blocks.map(([cap,rate])=>{
    const units=Math.min(k,cap)-start;
    start+=units;cost+=units*rate;
    return {units,rate,charge:units*rate/100};
  });
  return {band,details,energy:cost/100,total:(cost+100*band.fee)/100};
}
export function billLines(k){
  const {band,details,energy,total}=homeBill(k);
  const out=['تعريفة مصر المنزلية من أبريل ٢٠٢٦ · '+k+' ك.و.س · الفئة '+band.range+'.'];
  for(const {units,rate,charge} of details)out.push(units+' ك.و.س × '+rate+' قرشًا = '+charge.toFixed(2)+' ج.');
  out.push('قيمة الطاقة '+energy.toFixed(2)+' ج ومقابل خدمة العملاء '+band.fee+' ج. الإجمالي التقديري '+total.toFixed(2)+' ج.');
  if(Number.isFinite(band.until))out.push('حتى الحد الأعلى للفئة '+(band.until-k)+' ك.و.س. أول قراءة بالفئة التالية '+(band.until+1)+' ك.و.س وتقديرها '+homeBill(band.until+1).total.toFixed(2)+' ج.');
  out.push('لا يشمل التقدير أي تسويات أو أقساط أو رسوم أخرى. يتحول تسعير الاستهلاك كله عند تخطي ١٠٠ أو ٦٥٠ أو ١٠٠٠ ك.و.س.');
  return out;
}
export const solarExamples=[
 {label:'٢٧ أبريل ٢٠٢٦ · اليوم السابع عن د. عزة شعبان',low:80000,high:120000,link:'https://www.youm7.com/story/2026/4/27/خبير-طاقة-تكلفة-محطة-شمسية-بقدرة-5-كيلو-واط-تتراوح/7392088'},
 {label:'١٤ أبريل ٢٠٢٦ · القاهرة ٢٤ عن د. أحمد الشناوي',low:150000,high:200000,link:'https://www.cairo24.com/2406208'}
];
export function solarBalance(k,cover){
  if(!Number.isInteger(cover)||cover<1||cover>100||k<=0)throw Error('أدخلي استهلاكًا موجبًا ونسبة صحيحة من ١ إلى ١٠٠.');
  const after=Math.round(k*(100-cover)/100),beforeBill=homeBill(k).total,afterBill=homeBill(after).total;
  return {after,beforeBill,afterBill,monthly:Math.round((beforeBill-afterBill)*100)/100};
}
export function solarLines(k,bill,cover,years,price){
  const {after,beforeBill,afterBill,monthly}=solarBalance(k,cover);
  if(Math.abs(beforeBill-bill)>1e-6)throw Error('تغيّرت الفاتورة. أعيدي حساب الشرائح أو اختاري استخدام الفاتورة اليدوية.');
  const annual=Math.round(monthly*1200)/100;
  return [
    'محاكاة منزلية في مصر بتعريفة أبريل ٢٠٢٦ وثبات الاستهلاك الشهري والأسعار.',
    'يتراجع السحب المفترض من الشبكة من '+k+' إلى '+after+' ك.و.س بعد تقريب الاستهلاك. الفاتورة من '+beforeBill.toFixed(2)+' إلى '+afterBill.toFixed(2)+' ج.',
    'فرق شهري '+monthly.toFixed(2)+' ج، وسنوي '+annual.toFixed(2)+' ج، مقابل تكلفة تركيب '+price.toFixed(2)+' ج.',
    annual>0?'الاسترداد الحسابي نحو '+(price/annual).toFixed(1)+' سنة.':'لا يحقق هذا السيناريو وفرًا موجبًا يغطي التكلفة.',
    'الفرق الكلي بعد خصم التركيب على '+years+' سنة يساوي '+(annual*years-price).toFixed(2)+' ج.',
    'نسبة التغطية فرض يصف انخفاض الاستهلاك المفوتر، وليست تقدير إنتاج من مساحة السطح. لا يشمل الحساب فائض التصدير أو التمويل أو الصيانة أو استبدال المكونات أو تغيير التعريفة. يلزم عرض فني مكتوب ودراسة للموقع وشروط الربط.'
  ];
}
