import React,{useState} from 'react';
import type {ActionProps} from './Household';
import {amount,compareBasket,compareLabs,changes,groceries} from './price-data.mjs';
import {rows as readRows} from './household.mjs';
import {prepare} from './shelf.mjs';
const source=(url:string,label:string)=><a href={url} target="_blank" rel="noopener noreferrer">{label}</a>;
const money=(n:number|null)=>n===null?'غير مكتمل':(n/100).toFixed(2)+' ج.م';
const shops=['كارفور','طلبات مارت'];
const tests:Record<string,string>={cbc:'صورة الدم CBC',tsh:'TSH',ferritin:'Ferritin',hba1c:'HbA1c','vitamin-d':'Vitamin D (25-OH)'};
export default function PriceDesk({id,values,apply}:ActionProps){
 const [codes,set]=useState<string[]>([]),[fields,edit]=useState<Record<string,string>>({}),[msg,say]=useState('');
 const input=(key:string,label:string,initial='')=><label className="set-field">{label}<input inputMode="decimal" autoComplete="off" value={fields[key]??initial} onChange={e=>{say('');edit({...fields,[key]:e.target.value})}}/></label>;
 if(id===927){
  const list=compareLabs(codes,fields);
  return <section className="seb-plus" data-prices={id}><h2>أسعار منشورة في مصر</h2>
   <p>اختاري فقط ما طلبه المختص. الأسعار من Youspital عند المراجعة في ٢٨ ديسمبر ٢٠٢٦، وقد تتطلب الحجز عبر المنصة. تحققي من مطابقة التحليل وسعر فرع منطقتك. لا تُرسل اختياراتك للموقع.</p>
   {Object.entries(tests).map(([k,label])=><p key={k}><label><input type="checkbox" checked={codes.includes(k)} onChange={e=>{edit({});set(e.target.checked?[...codes,k]:codes.filter(c=>c!==k))}}/> {label}</label> • {source('https://www.youspital.net/tests/'+k+'/','الأسعار')}</p>)}
   <p>أدخلي الرسوم فقط للمعامل التي تأكدتِ من خدمتها لمنطقتك بنفس السعر. اكتبي صفرًا عند عدم وجود رسوم. إعادة اختيار التحاليل تمسح الرسوم.</p>
   <p role="status">{!list.length?'اختاري من طلبك لعرض الأسعار':list.filter(x=>x.total!==null).length+' من المعامل برسوم محددة، مرتبة حسب الإجمالي'}</p>
   <div className="seb-plus-grid">{list.map(x=><article key={x.name} data-spot><h3>{x.name}</h3>
    {source(x.url,'راجعي الفروع')}<p>مجموع الأسعار المنشورة • {money(x.sum)}</p>
    {x.sum!==null&&<>{input(x.name,'رسوم الفرع أو السحب بالجنيه')}<p data-state>مع الرسوم • {money(x.total)}</p></>}
    </article>)}</div>
    <small>إذا اختلف السعر أو تضمن العرض خصمًا خاصًا، قارني عروض الفروع الفعلية في الجدول أدناه.</small>
   </section>
 }
 if(id===92){
  const prices:Record<string,string>={};
  groceries.forEach(([,a,b],i)=>[a,b].forEach((p,j)=>{const k=i+'-'+j;prices[k]=fields[k]??String(p/100)}));
  let totals:(number|null)[]=[],error='';
  try{totals=compareBasket(fields,[fields.f0,fields.f1],prices)}catch(e){error=(e as Error).message}
  const [a,b]=totals;
  return <section className="seb-plus" data-prices={id}><h2>سلة من متجرين في مصر</h2>
   <p>لقطة لأسعار منشورة روجعت في ٢٨ ديسمبر ٢٠٢٦. قد تكون العروض انتهت أو نفدت. راجعي الروابط وعدّلي السعر لكل مجموعة بنفس العدد والحجم. حسبنا مجموع عبوات كارفور المفردة مقابل باقات طلبات.</p>
   <div className="seb-plus-grid">{groceries.map(([name,,,u,v],i)=><article data-spot key={name}><h3>{name}</h3>{input(String(i),'عدد المجموعات')}
    {[u,v].map((url,j)=><div key={url}>{source(url,shops[j])}{input(i+'-'+j,'سعر المجموعة بالجنيه',prices[i+'-'+j])}</div>)}</article>)}</div>
   <p>أضيفي إجمالي رسوم كل متجر. اكتبي صفرًا للتوصيل المجاني دون رسوم أخرى. امسحي سعر المجموعة غير المتوفرة.</p>
   <div className="seb-plus-grid">{shops.map((s,i)=><div key={s}>{input('f'+i,'رسوم '+s)}{totals.length>0&&<p>{s} • {money(totals[i])}</p>}</div>)}</div>
   <p className="seb-insight" role="status">{error||(!totals.length?'اختاري الكميات للمقارنة':a===null||b===null?'أكملي الأسعار والرسوم للمتجرين بمنزلتين عشريتين على الأكثر':a===b?'تساوى الإجماليان':shops[a<b?0:1]+' أقل بمقدار '+money(Math.abs(a-b)))}</p>
   <button type="button" className="seb-btn" onClick={()=>edit({})}>استعادة الأسعار المنشورة ومسح الكميات والرسوم</button>
   </section>
 }
 function add(){
  try{
   const rows=changes.flatMap(([name,old,next],i)=>{
    if(!fields[i]?.trim())return [];
    const n=amount(fields[i]);if(!n)throw Error('أدخلي استهلاكًا أكبر من صفر بمنزلتين عشريتين على الأكثر.');
    return [[name+' • مارس 2026',old,next,n/100]];
   });
   if(!rows.length)throw Error('أدخلي الاستهلاك أولًا.');
   apply(prepare(id,values,'rows',rows,{},true));say('أُضيف القرار للجدول. راجعي الإجمالي أسفل الصفحة.');
  }catch(e){say((e as Error).message)}
 }
 return <section className="seb-plus" data-prices={id}><h2>قرار المحروقات المصري • ١٠ مارس ٢٠٢٦</h2>
  <p>قرار مؤرخ لحساب أثر التغيير. لا يثبت سعر اليوم ولا يراقب الأخبار بالخلفية. {source('https://www.petroleum.gov.eg/ar-eg/media-center/news/news-pages/Pages/mop_10032026_02.aspx','نص القرار')} • {source('https://www.petroleum.gov.eg/ar-eg/media-center/news/news-pages/Pages/default.aspx','راجعي آخر أخبار الوزارة')}</p>
  <div className="seb-plus-grid">{changes.map(([name,old,next],i)=>{
    const q=amount(fields[i]);
    const match=readRows(values.rows).find((r:string[])=>r[0].trim()===name);
    const prior=match?amount(match[2]):null;
    return <article data-spot key={name}><h3>{name}</h3><p>من {old} إلى {next} جنيه</p>
    {prior!==null&&prior!==Math.round(next*100)&&<p role="alert">سعرك المسجل {money(prior)} يختلف عن هذا القرار المؤرخ. راجعي تاريخ فاتورتك قبل التعديل.</p>}
    {input(String(i),'استهلاك الشهر بالوحدة أعلاه')}{!!q&&<p>زيادة {money(Math.round((next-old)*q))}</p>}</article>
  })}</div>
  <button type="button" className="seb-btn" onClick={add}>أضيفي استهلاكي لحساب الأثر</button><p role="status">{msg}</p>
 </section>
}
