import React,{useRef,useState,useEffect} from 'react';
import {run} from '../../tool-engine.mjs';
import {expenseRows,purchases} from './expenses.mjs';
import {stamp} from './schedules.mjs';
import {Recorder} from './MediaPanel';
import type {ActionProps} from './Household';
type Row={item:string;amount:string;category:string};
const offline='الإملاء العربي المحلي غير متاح هنا. يمكنكِ تسجيل المصروف للاستماع وكتابة ما قيل أو إدخاله يدويًا.';
export default function Expenses({values:v,apply}:ActionProps){
  const [text,edit]=useState(''),[date,pick]=useState(stamp(new Date()).slice(0,10));
  const [msg,say]=useState(''),[rows,set]=useState<Row[]>([]),[status,busy]=useState(false),[audio,play]=useState('');
  const [install,allow]=useState(false),rec=useRef<any>(),live=useRef(true),timer=useRef<number>();
  useEffect(()=>{live.current=true;return()=>{live.current=false;clearTimeout(timer.current);rec.current?.abort()}},[]);
  useEffect(()=>()=>{if(audio)URL.revokeObjectURL(audio)},[audio]);
  function prepare(s:string){
    try{set(purchases(s));say('راجعي المبلغ والبند والتصنيف قبل إضافته إلى اليومية.')}
    catch(e:any){say(e.message);set([])}
  }
  async function dictate(download=false){
    if(rec.current){rec.current.stop();return}
    const Speech=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
    const config={processLocally:true,langs:['ar-EG']};
    if(!Speech||typeof Speech.available!=='function'){say(offline);return}
    busy(true);allow(false);say('جارٍ فحص دعم العربية على الجهاز…');
    try{
      const service=new Speech();
      if(!('processLocally' in service))throw Error();
      service.processLocally=true;
      if(service.processLocally!==true)throw Error();
      if(download&&!(await Speech.install(config)))throw Error();
      if(!live.current)return;
      const supported=await Speech.available(config);
      if(!live.current)return;
      if(supported!=='available'){
        if(supported==='downloadable'&&typeof Speech.install==='function')allow(true);
        throw Error();
      }
      service.lang='ar-EG';service.interimResults=false;service.maxAlternatives=1;service.continuous=false;
      service.onresult=(event:any)=>{
        if(!live.current||service!==rec.current)return;
        const spoken=event.results[event.resultIndex||0][0].transcript;
        edit(spoken);prepare(spoken);
      };
      service.onerror=()=>{if(live.current)say('تعذّر سماع المصروف. راجعي إذن الميكروفون أو اكتبي ما قيل.')};
      service.onend=()=>{clearTimeout(timer.current);if(live.current){rec.current=null;busy(false)}};
      rec.current=service;say('اتكلمي الآن، مصروف واحد في كل مرة.');service.start();
      timer.current=window.setTimeout(()=>rec.current?.stop(),30000);
    }catch{if(live.current){rec.current=null;say(offline);busy(false)}}
  }
  function accept(){
    try{
      const batch=expenseRows(rows,date);
      const next={...v,entries:[v.entries,batch].filter(Boolean).join('\n')};
      run(140,next);apply(next);set([]);edit('');say('أُضيفت البنود لليومية على الشاشة. اختاري حفظها إن رغبتِ.');
    }catch(e:any){say(e.message)}
  }
  return <section className="seb-plus" data-expenses>
    <h2>قولي المصروف بالمصري</h2>
    <p>مثل «اشتريت عيش بخمسة وعشرين جنيه». الإملاء يعمل عند توافر التعرّف المحلي بالعربية على الجهاز. لا نستخدم خدمة تفريغ خارجية. راجعي الأرقام دائمًا.</p>
    <button className="seb-btn" disabled={status&&!rec.current} onClick={()=>dictate()}>{status?'إنهاء الإملاء':'إملاء مصروف على الجهاز'}</button>
    {install&&<button className="seb-btn" onClick={()=>dictate(true)}>تنزيل حزمة الإملاء العربية بالمتصفح ثم البدء</button>}
    <details><summary>تسجيل مؤقت للاستماع والكتابة</summary>
      <p>يبقى التسجيل على هذه الشاشة فقط. استمعي إليه واكتبي المبلغ في النص أدناه.</p>
      <Recorder busy={status} receive={blob=>play(URL.createObjectURL(blob))} fail={say}/>
      {audio&&<div><audio src={audio} controls/><button className="seb-btn" onClick={()=>play('')}>مسح التسجيل المؤقت</button></div>}
    </details>
    <label className="set-field">تاريخ المصروف<input type="date" value={date} onChange={e=>pick(e.target.value)}/></label>
    <label className="set-field">النص للمراجعة، مصروف في كل سطر<textarea maxLength={6000} rows={3} value={text} onChange={e=>{edit(e.target.value);set([]);say('')}}/></label>
    <button className="seb-btn" onClick={()=>prepare(text)} disabled={status||!text.trim()}>تحليل المصروفات</button>
    <p role="status">{msg}</p>
    {rows.map((r,i)=><fieldset key={i} data-review-row><legend>بند {i+1}</legend>
      <div className="seb-plus-grid">{Object.entries({item:'البند',amount:'المبلغ',category:'التصنيف'}).map(([k,label])=>
        <label className="set-field" key={k}>{label}<input value={r[k]} onChange={e=>set(rows.map((x,j)=>i===j?{...x,[k]:e.target.value}:x))}/></label>)}</div>
      <button className="seb-btn" onClick={()=>set(rows.filter((_,j)=>i!==j))}>استبعاد هذا البند</button>
    </fieldset>)}
    {rows.length>0&&<button className="seb-btn primary" onClick={accept}>إضافة البنود المراجعة لليومية</button>}
  </section>;
}
