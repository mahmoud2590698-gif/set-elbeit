import React,{useEffect,useRef,useState} from 'react';
import {decryptBackupText,encryptBackupText} from '../crypto-backup';
import {draftToText,parseDraftText,getDraft} from '../store';
import {download,Fields} from './mediaStore';
import {Shell} from '../chrome';
const key='seb.private-diary.514.v1';
type State={locked:boolean; protected:boolean; initial:Fields; version:number};
type Control={enabled:boolean;lock:()=>void;remove:()=>void};
function initial():State{
  let locked=false;
  try{locked=!!localStorage.getItem(key)}catch{}
  return {locked,protected:locked,initial:{},version:0};
}

export function DiaryGate({children}:{children:(v:Fields,c:Control,n:number)=>React.ReactNode}){
  const [state,setState]=useState(initial);
  const [pw,password]=useState(''),[busy,wait]=useState(false),[msg,say]=useState('');
  const serial=useRef(0);
  function lock(){
    serial.current++;
    password('');say('');
    setState(s=>({locked:true,protected:true,initial:{},version:s.version+1}));
  }
  function remove(){
    if(!confirm('حذف نسخة الدفتر المقفلة من الجهاز؟ يظل النص على الشاشة حتى تمسحيه أو تغادري.'))return;
    try {localStorage.removeItem(key);setState(s=>({...s,protected:false}))}
    catch{say('تعذّر حذف النسخة.')}
  }
  useEffect(()=>{
    function changed(e:StorageEvent){
      if(e.key===key&&e.newValue)lock();
      if(e.key===key&&!e.newValue)setState(initial());
    }
    window.addEventListener('storage',changed);
    return()=>window.removeEventListener('storage',changed);
  },[]);
  async function unlock(){
    const n=serial.current;
    wait(true);
    try{
      const raw=localStorage.getItem(key);
      if(!raw){say('لا توجد نسخة مقفلة على هذا الجهاز.');return}
      const clear=await decryptBackupText(raw,pw);
      const v=parseDraftText(clear,514);
      if(serial.current!==n || localStorage.getItem(key)!==raw)return;
      say('');setState(s=>({locked:false,protected:true,initial:v,version:s.version+1}));
    }catch{say('تعذر فتح الدفتر. راجعي كلمة المرور أو النسخة المحفوظة.')}
    finally{password('');wait(false)}
  }
  if(!state.locked)return <>{children(state.initial,{enabled:state.protected,lock,remove},state.version)}</>;
  return <Shell active="tools"><section className="seb-panel" data-diary-locked>
    <h1>دفتر صحتي الخاص</h1><p>الدفتر مقفل. أدخلي كلمة المرور لفتحه على هذا الجهاز.</p>
    <form onSubmit={e=>{e.preventDefault();void unlock()}}>
      <label className="set-field">كلمة مرور الدفتر<input type="password" autoComplete="current-password" value={pw} onChange={e=>password(e.target.value)}/></label>
      <button type="submit" disabled={!pw||busy} className="seb-btn primary">فتح الدفتر</button>
    </form><p role="status">{msg}</p><a href="#/tools">رجوع إلى الأدوات</a>
  </section></Shell>;
}

export function DiaryLock({control,values}:{control:Control;values:Fields}){
  const [pw,password]=useState(''),[again,repeat]=useState(''),[busy,wait]=useState(false),[msg,say]=useState('');
  const latest=useRef(values);
  latest.current=values;
  useEffect(()=>()=>{latest.current=null},[]);
  async function save(){
    if(!values.rows?.trim()){say('أضيفي سجلًا أولًا.');return}
    if(pw.length<8||pw!==again){say('اختاري ثمانية أحرف على الأقل وأعيدي إدخالها بالتطابق.');return}
    wait(true);say('');
    try{
      const plain=draftToText(514,values);
      if(plain.length>65000)throw Error('الدفتر أكبر من الحد. اختصري السجل أو قسميه.');
      const previous=localStorage.getItem(key);
      const cipher=await encryptBackupText(plain,pw);
      if(latest.current!==values||localStorage.getItem(key)!==previous)throw Error('تغيّر الدفتر أثناء الحفظ. أعيدي المحاولة.');
      localStorage.setItem(key,cipher);
      if(localStorage.getItem(key)!==cipher)throw Error('لم يكتمل حفظ النسخة.');
      control.lock();
    }catch(e:any){say(e instanceof DOMException?'يتعذر التخزين. تأكدي من المساحة وإعدادات المتصفح.':e.message)}
    finally{wait(false);password('');repeat('')}
  }
  return <section className="seb-plus" data-diary-lock>
    <h2>حفظ الدفتر وقَفله</h2>
    <p>تحتاجين كلمة المرور لفتح هذا الدفتر بعد القفل. لا يمكن استرجاعها من التطبيق. احفظي تعديلاتك قبل مغادرة الأداة.</p>
    {getDraft(514)&&<p role="alert">توجد مسودة نصية سابقة مستقلة بلا قفل. احذفيها من «حذف المحفوظ» إذا لم تعودي بحاجة إليها. لا يحمي القفل النسخ القديمة.</p>}
    <form onSubmit={e=>{e.preventDefault();void save()}}>
      <label className="set-field">كلمة مرور الحفظ<input type="password" autoComplete="new-password" value={pw} onChange={e=>password(e.target.value)}/></label>
      <label className="set-field">تأكيد كلمة مرور الحفظ<input type="password" autoComplete="new-password" value={again} onChange={e=>repeat(e.target.value)}/></label>
      <div className="seb-actions">
        <button type="submit" className="seb-btn primary" disabled={busy}>حفظ وقفل الدفتر</button>
        {control.enabled&&<>
          <button type="button" className="seb-btn" onClick={()=>{if(confirm('قفل الدفتر دون حفظ التعديلات الحالية؟'))control.lock()}}>قفل دون حفظ</button>
          <button type="button" className="seb-btn" onClick={()=>{const data=localStorage.getItem(key);if(data)download(new Blob([data],{type:'application/json'}),'health-diary.sebenc')}}>تنزيل آخر نسخة مقفلة</button>
          <button type="button" className="seb-btn" disabled={busy} onClick={control.remove}>حذف النسخة المقفلة</button>
        </>}
      </div>
    </form><p role="status">{msg}</p>
  </section>;
}
