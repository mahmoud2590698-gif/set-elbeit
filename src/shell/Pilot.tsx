import {OfferBanner} from './OfferBanner';
import React from 'react';
import {Shell} from './chrome';

const key='seb.pilot.v1';
const tasks=['1','82','341','122','123','321','ramadan'];
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Cairo'}).format(new Date());
type Report={start:string;later:boolean;opened:string[];results:string[];finished:string[]};
function read():Report|null{
  try{
    const data=JSON.parse(localStorage.getItem(key)||'null');
    if(!data||!/^\d{4}-\d\d-\d\d$/.test(data.start))return null;
    for(const k of ['opened','results','finished'])if(!Array.isArray(data[k])||!data[k].every((v:string)=>tasks.includes(v)))return null;
    return data;
  }catch{return null}
}
function save(data:Report|null){
  try{
    if(data)localStorage.setItem(key,JSON.stringify(data));
    else localStorage.removeItem(key);
    window.dispatchEvent(new Event('seb-pilot'));
    return true;
  }catch{return false}
}
function mark(task:string,kind:'opened'|'results'|'finished'){
  const r=read();
  if(!r)return;
  const later=today()>r.start;
  const add=tasks.includes(task)&&!r[kind].includes(task);
  if(!add&&(!later||r.later))return;
  if(add)r[kind].push(task);
  r.later ||= later;
  save(r);
}
function useReport(){
  const [r,set]=React.useState(read);
  React.useEffect(()=>{
    const refresh=()=>set(read());
    window.addEventListener('seb-pilot',refresh);
    window.addEventListener('storage',refresh);
    refresh();
    return ()=>{window.removeEventListener('seb-pilot',refresh);window.removeEventListener('storage',refresh)};
  },[]);
  return r;
}
function totals(r:Report){
  return 'مهام مفتوحة '+r.opened.length+'، نتائج ظهرت '+r.results.length+'، مهام أكّدتها '+r.finished.length+'، رجوع في يوم لاحق '+(r.later?'نعم':'لا');
}
export function Invitation(){
  const r=useReport();
  const [error,setError]=React.useState('');
  const change=()=>setError(save(r?null:{start:today(),opened:[],results:[],finished:[],later:false})?'':'المتصفح منع الحفظ. تقدري تجرّبي من غير قياس.');
  return <Shell active="home">
    <section className="seb-hero"><h1>جرّبي ست البيت</h1><p>اختاري مهمة محتاجاها النهارده. جرّبي تخلصيها لوحدك، ولو وقفتي قولي لنا فين.</p></section>
    <OfferBanner/>
            <section className="seb-section pilot-card">
      <h2>تحبي تقيّمي التجربة؟</h2>
      <p>اختياري. بنحفظ على الجهاز يوم البداية وأي مهام فتحتيها من الستة الرئيسية ورمضان، وظهور النتائج وتأكيدك للإنجاز، وهل رجعتي في يوم تاني. من غير مدخلاتك. مفيش إرسال تلقائي.</p>
      <button className="seb-btn" data-consent onClick={change}>{r?'وقّفي القياس وامسحي ملخصي':'وافقي على القياس المحلي'}</button>
      {error&&<p role="alert">{error}</p>}
      {r&&<p data-totals role="status">{totals(r)}</p>}
      <h2>ابدئي من هنا</h2>
      <div className="seb-actions"><a className="seb-btn primary" href="#/ramadan">تجهيزات رمضان</a>
        <a className="seb-btn" href="#/tool/1">أطبخ إيه؟</a><a className="seb-btn" href="#/tool/82">قايمة السوق</a><a className="seb-btn" href="#/">باقي المهام</a></div>
      <p>بعد التجربة اختاري «رأيك أو مشكلة» وشاركي الرسالة مع اللي بعت لك الدعوة. جرّبي ترجعي في يوم تاني وشوفي لو فادتك تاني.</p>
    </section>
  </Shell>
}
function Feedback({close,report}:{close:()=>void;report:Report|null}){
  const ref=React.useRef<HTMLDialogElement>(null);
  const [kind,setKind]=React.useState('اقتراح');
  const [body,setBody]=React.useState('');
  const [include,setInclude]=React.useState(false);
  const [note,setNote]=React.useState('');
  React.useEffect(()=>{ref.current?.showModal()},[]);
  const text=['ست البيت · '+kind,body.trim(),include&&report?totals(report):''].filter(Boolean).join('\n');
  React.useEffect(()=>setNote(''),[text]);
  async function send(share:boolean){
    try{
      if(share){await navigator.share({text});return}
      await navigator.clipboard.writeText(text);
      setNote('اتنسخت الرسالة. ابعتيها للي دعاكي للتجربة.');
    }catch(e){if((e as Error).name!=='AbortError')setNote('حددي نص المعاينة وانسخيه يدويًا.')}
  }
  return <dialog aria-label="رأيك أو مشكلة" ref={ref} className="pilot-card pilot-dialog" onClose={close}>
    <button className="seb-btn" onClick={()=>ref.current?.close()}>إغلاق</button>
    <h2>رأيك أو مشكلة</h2>
    <p>اكتبي اسم الأداة وإيه اللي حصل من غير بيانات شخصية أو صحية أو أكواد. مفيش إرسال تلقائي.</p>
    <label>نوع الرسالة<select value={kind} onChange={e=>setKind(e.target.value)}>{['اقتراح','واجهتني مشكلة','محتاجة مساعدة','التجربة فادتني'].map(x=><option key={x}>{x}</option>)}</select></label>
    <label>ملاحظتك<textarea maxLength={700} rows={3} value={body} onChange={e=>setBody(e.target.value)}/></label>
    {report&&<label><input type="checkbox" checked={include} onChange={e=>setInclude(e.target.checked)}/> أضيفي ملخص الأعداد من غير أسماء الأدوات</label>}
    <label>معاينة الرسالة<textarea value={text} rows={4} readOnly onFocus={e=>e.target.select()}/></label>
    <div className="seb-actions">
      {typeof navigator.share==='function'&&<button className="seb-btn primary" disabled={!body.trim()} onClick={()=>send(true)}>اختاري مين يستلم</button>}
      <button className="seb-btn" disabled={!body.trim()} onClick={()=>send(false)}>انسخي الرسالة</button>
    </div><p role="status">{note||'شاركيها مع اللي بعت لك الدعوة.'}</p>
  </dialog>
}
export function PilotBar(){
  const route=location.hash.split('?')[0];
  const task=route==='#/ramadan'?'ramadan':route.match(/^#\/tool\/(\d+)$/)?.[1]||'';
  const r=useReport();
  const [show,setShow]=React.useState(false);
  const enabled=!!r;
  React.useEffect(()=>{
    setShow(false);
    if(!enabled)return;
    mark(task,'opened');
    if(!tasks.includes(task))return;
    // Detect only a rendered result marker. Never read the household's data.
    const main=document.querySelector('.seb-main');
    if(!main)return;
    const watch=new MutationObserver(check);
    function check(){
      if(main?.querySelector('[data-pilot-result],[data-daily],[data-out],.seb-output li')){
        mark(task,'results');
        watch.disconnect();
      }
    }
    watch.observe(main,{subtree:true,childList:true,attributes:true,attributeFilter:['data-pilot-result']});
    check();
    return ()=>watch.disconnect();
  },[route,enabled,task]);
  return <div className="pilot-bar">
    {route!=='#/pilot'&&<a href="#/pilot">{enabled?'ملخص تجربتي':'دعوة التجربة'}</a>}
    <button type="button" onClick={()=>setShow(true)}>رأيك أو مشكلة</button>
    {r&&tasks.includes(task)&&<button disabled={r.finished.includes(task)} onClick={()=>mark(task,'finished')}>{r.finished.includes(task)?'✓ خلصت المهمة':'خلصت المهمة'}</button>}
    {show&&<Feedback report={r} close={()=>setShow(false)}/>}
  </div>
}
