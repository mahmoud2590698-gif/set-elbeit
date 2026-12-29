import React,{useEffect,useRef,useState} from 'react';
type Point={lat:number;lng:number;accuracy:number;at:number};
export default function TripShare(){
 const [status,choose]=useState('في الطريق'),[point,set]=useState<Point|null>(null);
 const [pending,busy]=useState(false),[message,say]=useState(''),[consent,agree]=useState(false);
 const generation=useRef(0);
 function clear(){
  generation.current++;set(null);busy(false);agree(false);say('');
 }
 useEffect(()=>{
  const onHide=()=>clear();
  window.addEventListener('pagehide',onHide);
  return ()=>{generation.current++;window.removeEventListener('pagehide',onHide)};
 },[]);
 useEffect(()=>{
  if(!point)return;
  const timer=setTimeout(()=>{clear();say('انتهت صلاحية النقطة. حددي موقعك مرة أخرى إذا احتجتِ.')},Math.max(0,point.at+300000-Date.now()));
  return ()=>clearTimeout(timer);
 },[point]);
 function locate(){
  clear();const token=generation.current;
  const failed=()=>{if(token===generation.current){busy(false);say('تعذّر تحديد الموقع. يمكنك مشاركة الحالة وحدها.')}};
  if(!navigator.geolocation)return failed();
  busy(true);
  try{
   navigator.geolocation.getCurrentPosition(({coords,timestamp})=>{
    if(generation.current!==token)return;
    const {latitude:lat,longitude:lng,accuracy}=coords;
    if(![lat,lng,accuracy,timestamp].every(Number.isFinite)||Math.abs(lat)>90||Math.abs(lng)>180||accuracy<0||Date.now()-timestamp>=300000||timestamp>Date.now()+5000)return failed();
    set({lat,lng,accuracy,at:timestamp});busy(false);
   },failed,{maximumAge:0,timeout:10000,enableHighAccuracy:false});
  }catch{failed()}
 }
 const text=status+(point?' • نقطة واحدة في '+new Date(point.at).toLocaleString('ar-EG')+
  ' • دقة الجهاز التقريبية '+Math.ceil(point.accuracy)+' متر\nhttps://www.google.com/maps/search/?api=1&query='+point.lat.toFixed(5)+','+point.lng.toFixed(5):'');
 async function send(copy:boolean){
  if(pending||!consent)return;
  if(point&&Date.now()-point.at>=300000){clear();say('النقطة قديمة. حددي موقعك من جديد.');return}
  const token=generation.current;
  try{
   if(copy)await navigator.clipboard.writeText(text);else await navigator.share({text});
   if(generation.current!==token)return;
   clear();say(copy?'نُسخت الرسالة. امسحي الحافظة بعد استخدامها.':'أُغلقت نافذة المشاركة. لا يمكن تأكيد الاستلام.');
  }catch(e){
   if(generation.current!==token)return;
   agree(false);say((e as Error).name==='AbortError'?'أُلغيت المشاركة.':'تعذرت المشاركة. يمكنك تحديد نص المعاينة ونسخه بنفسك.');
  }
 }
 return <section className="seb-plus" data-trip-share>
  <h2>طمّني شخصًا تختارينه</h2>
  <p>شاركي حالتك وحدها أو أضيفي موقع جهازك مرة واحدة. لا تتبّع مباشر ولا حفظ للنقطة في الدفتر. امسحيها قبل مرور خمس دقائق أو ستُحذف من الشاشة تلقائيًا. تظل النسخة التي ترسلينها عند المستلم.</p>
  <label className="set-field">حالة المشوار<select value={status} onChange={e=>{choose(e.target.value);agree(false);say('')}}>
   <option>في الطريق</option><option>وصلت</option><option>تأخرت قليلًا</option><option>اتصلي بي</option>
  </select></label>
  <div className="seb-actions">
   <button type="button" className="seb-btn" disabled={pending} onClick={locate}>إضافة موقعي مرة واحدة</button>
   {(pending||point)&&<button type="button" className="seb-btn" onClick={clear}>{pending?'إلغاء تحديد الموقع':'حذف الموقع من الرسالة'}</button>}
  </div>
  <label className="set-field">معاينة الرسالة<textarea readOnly rows={point?5:2} value={text} /></label>
  <label><input type="checkbox" checked={consent} disabled={pending} onChange={e=>agree(e.target.checked)}/> راجعت الرسالة وأوافق على مشاركة {point?'حالتي وموقعي مع مستلم موثوق':'حالتي فقط'}</label>
  <div className="seb-actions">
   {typeof navigator.share==='function'&&<button type="button" className="seb-btn" disabled={!consent||pending} onClick={()=>send(false)}>اختيار تطبيق المشاركة</button>}
   {typeof navigator.clipboard?.writeText==='function'&&<button type="button" className="seb-btn" disabled={!consent||pending} onClick={()=>send(true)}>نسخ الرسالة</button>}
  </div>
  <p role="status">{pending?'بانتظار إذن الموقع…':message}</p>
 </section>
}
