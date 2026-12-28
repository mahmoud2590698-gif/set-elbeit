import React,{useEffect,useRef,useState} from 'react';
import type {ActionProps} from './Household';
import {pharmacies,hospitals,readPoint,nearest,storeContact,recentAvailability,confirmation} from './nearby.mjs';
type Point={lat:number;lng:number;accuracy:number};
type Note={at:number;until:number;available:boolean};
const link=(href:string,label:string)=><a href={href} target="_blank" rel="noopener noreferrer">{label}</a>;
const km=(n:number)=>n.toLocaleString('ar-EG',{maximumFractionDigits:1,minimumFractionDigits:1});
export default function Nearby({id,values:v,apply}:ActionProps){
  const rx=id===896,sites=rx?pharmacies:hospitals;
  const [place,choose]=useState(''),[network,filter]=useState(''),[text,find]=useState(''),[max,show]=useState(4);
  const [lat,latitude]=useState(''),[lng,longitude]=useState(''),[origin,locate]=useState<Point|null>(null);
  const [message,say]=useState(''),[pending,busy]=useState(false),[save,report]=useState('');
  const [confirmed,only]=useState(false);
  const [notes,note]=useState<Record<string,Note>>({}),[time,tick]=useState(Date.now);
  const attempt=useRef(0);
  useEffect(()=>()=>{attempt.current++},[]);
  useEffect(()=>{
    if(!Object.keys(notes).length)return;
    const refresh=()=>tick(Date.now());
    const timer=setInterval(refresh,5000);
    document.addEventListener('visibilitychange',refresh);
    return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',refresh)};
  },[notes]);
  const results=nearest(sites,origin,place,network,text).filter(s=>!confirmed||recentAvailability(notes[s.name],time));
  const far=origin&&results.length&&results[0].km>30;
  function clear(){
    ++attempt.current;note({});only(false);locate(null);busy(false);latitude('');longitude('');say('');show(4);report('');
  }
  function selected(p:Point){
    clear();locate(p);choose('');find('');filter('');
    say('رتّبنا كل النقاط حسب المسافة المباشرة. اختاري المنطقة أو الجهة لتضييق البحث.');
  }
  function manual(){
    try{selected(readPoint(lat,lng))}catch(e){clear();say((e as Error).message)}
  }
  function request(){
    clear();
    if(!navigator.geolocation){say('الموقع غير متاح. اختاري المنطقة يدويًا.');return}
    const token=++attempt.current;busy(true);
    function failed(){
      if(attempt.current!==token)return;
      busy(false);say('تعذّر الحصول على الموقع. اختاري المنطقة أو أدخلي نقطة يدويًا.');
    }
    try{
      navigator.geolocation.getCurrentPosition(({coords})=>{
        if(attempt.current!==token)return;
        try{selected(readPoint(coords.latitude,coords.longitude,coords.accuracy))}
        catch(e){busy(false);say((e as Error).message)}
      },failed,{timeout:8000,maximumAge:0,enableHighAccuracy:false});
    }catch{failed()}
  }
  function mark(key:string,available:boolean){
    const at=Date.now();
    tick(at);note({...notes,[key]:{at,until:at+15*60000,available}});
  }
  return <section className="seb-plus" data-guides={id}>
    <h2>{rx?'أقرب صيدلية في الدليل':'أقسام طوارئ قريبة في القاهرة'}</h2>
    <p className="seb-insight">للطوارئ الطبية في مصر اتصلي بالإسعاف فورًا على <a href="tel:123"><bdi>123</bdi></a>. لا تنتظري نتيجة البحث أو تأكيدًا من المستشفى. {link('https://www.gov.uk/foreign-travel-advice/egypt/getting-help','أرقام الطوارئ')}</p>
    <p>{rx?'دليل مختار لـ'+sites.length+' نقطة من سلاسل تقدم التوصيل. الرقم لخدمة السلسلة، وتأكدي من الفرع الذي يغطّي عنوانك والتكلفة والتوافر.':'أربعة مستشفيات بالمعادي ومصر الجديدة. رقم الاستعلام للمستشفى أو المجموعة. لا توجد تغذية مباشرة بجداول الأطباء أو جاهزية الاستقبال.'}</p>
    <p>مراجعة ٢٨ ديسمبر ٢٠٢٦. الترتيب داخل الدليل فقط. الحساب محلي، ولا نضيف إحداثياتك إلى السجل أو روابط الخريطة.</p>
    <div className="seb-actions">
      <button className="seb-btn" type="button" disabled={pending} onClick={request}>استخدام موقعي مرة واحدة</button>
      {(pending||origin)&&<button type="button" className="seb-btn" onClick={clear}>{pending?'تجاهل طلب الموقع':'مسح نقطة البحث'}</button>}
    </div>
    <details><summary>حساب المسافة بإحداثيات تختاريها</summary>
      <div className="seb-plus-grid">
        <label className="set-field">خط العرض<input dir="ltr" autoComplete="off" inputMode="decimal" value={lat} onChange={e=>latitude(e.target.value)}/></label>
        <label className="set-field">خط الطول<input dir="ltr" autoComplete="off" inputMode="decimal" value={lng} onChange={e=>longitude(e.target.value)}/></label>
      </div>
      <button type="button" className="seb-btn" onClick={manual}>رتّبي حسب المسافة</button>
    </details>
    <p role="status">{pending?'بانتظار موافقة المتصفح…':message}</p>
    <div className="seb-plus-grid">
      <label className="set-field">المنطقة<select value={place} onChange={e=>{choose(e.target.value);show(4)}}>
        <option value="">كل المناطق</option>{[...new Set(sites.map(s=>s.district))].sort((a,b)=>a.localeCompare(b,'ar')).map(k=><option key={k}>{k}</option>)}</select></label>
      {rx&&<label className="set-field">سلسلة التوصيل<select value={network} onChange={e=>{filter(e.target.value);show(4)}}>
        <option value="">الكل</option><option>العزبي</option><option>سيف</option></select></label>}
      <label className="set-field">ابحثي باسم المنطقة أو المكان<input type="search" value={text} onChange={e=>{find(e.target.value);show(4)}}/></label>
    </div>
    <p><label><input type="checkbox" checked={confirmed} onChange={e=>{only(e.target.checked);show(4)}}/> {rx?'عرض ما تأكدتِ من توصيله لعنوانك فقط':'عرض ما تأكدتِ من وجود مناوبة فيه فقط'}</label></p>
    {origin&&<p>المسافة التقريبية بخط مستقيم، وقد يختلف ترتيب الطرق الفعلية. {origin.accuracy>0&&'دقة الجهاز التقريبية '+Math.ceil(origin.accuracy)+' متر.'}</p>}
    {!!far&&<p role="alert">أقرب نتيجة أبعد من ٣٠ كم بخط مستقيم. التغطية محدودة في المنطقة المختارة.</p>}
    <p aria-live="polite">{results.length} نتيجة {results.length?(origin?'بالترتيب حسب المسافة':'بالترتيب الأبجدي'):confirmed?'• لا يوجد تأكيد حديث مطابق. أوقفي فلتر التوفر.':'• غيّري المنطقة أو امسحي البحث.'}</p>
    {save&&<p role="status">{save}</p>}
    <div className="seb-plus-grid">{results.slice(0,max).map(s=><article key={s.name} data-spot>
      {s.km!==null&&<span className="seb-distance">{s.km<.1?'أقل من ١٠٠ متر':km(s.km)+' كم'}</span>}
      <h3>{s.name}</h3><p>{s.district}{!rx&&' • '+s.label}</p>
      <a href={'tel:'+s.phone} aria-label={'اتصلي للاستعلام عن '+s.name}>اتصال للاستعلام <bdi className="seb-trip-number">{s.phone}</bdi></a>
      {rx&&<p><small>{s.service} • راجعي ساعات الفرع</small></p>}
      <p>{link(s.pointRef,'موقع المنشأة')} • {link(s.contact,'الجهة')}</p>
      <a href={'https://www.google.com/maps/search/?api=1&query='+s.lat+','+s.lng} target="_blank" rel="noopener noreferrer">افتحي نقطة المنشأة في الخرائط</a>
      <p data-state>{rx?'خدمة التوصيل للعنوان':'المناوبة المطلوبة'} • {confirmation(notes[s.name],time)}</p>
      {notes[s.name] && notes[s.name].at<=time && time<notes[s.name].until && <small>ينتهي تسجيلك بعد {Math.ceil((notes[s.name].until-time)/60000)} د.</small>}
      <details><summary>تسجيل نتيجة استعلامي</summary><p>للتذكّر في الشاشة الحالية فقط. تعود الحالة لغير مؤكدة بعد ١٥ دقيقة أو مغادرة الأداة. توافر الخدمة قد يتغير في أي لحظة.</p>
        <div className="seb-actions"><button className="seb-btn" type="button" onClick={()=>mark(s.name,true)}>متاحة</button>
          <button className="seb-btn" type="button" onClick={()=>mark(s.name,false)}>غير متاحة</button></div>
      </details>
      <button type="button" className="seb-btn" onClick={()=>{try{apply(storeContact(id,v,s));report('أضفنا '+s.name+' إلى الجدول دون إحداثياتك أو حالة التوافر المؤقتة.')}catch(e){report((e as Error).message)}}}>إضافة للدفتر</button>
    </article>)}</div>
    {max<results.length&&<button type="button" className="seb-btn" onClick={()=>show(max+6)}>عرض نتائج أكثر</button>}
    <small>نقاط العزبي من دليل السلسلة. مراجع المواقع الأخرى من Mapcarta و{link('https://www.openstreetmap.org/copyright','مساهمي OpenStreetMap')}.</small>
  </section>
}
