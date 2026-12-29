import React,{useEffect,useRef,useState} from 'react';
import {stamp} from './schedules.mjs';
import {applyScanned,codes,ideas,ingredients,lessons,readPhoto} from './photoText.mjs';
import {marksFromBlob} from './careMarks.mjs';
import {looksFromBlob} from './foodLooks.mjs';
import type {Fields} from './mediaStore';

async function readSymbols(file:Blob,signal:AbortSignal):Promise<string[]>{
  if(!('OffscreenCanvas' in window)||!('Worker' in window))return marksFromBlob(file);
  const w=new Worker(new URL('./careWorker.mjs',import.meta.url),{type:'module'});
  return new Promise<string[]>((resolve,reject)=>{
    function finish(data:string[]|null){
      signal.removeEventListener('abort',cancel);
      w.terminate();
      if(data)resolve(data);
      else reject(new Error('تعذرت قراءة الرموز'));
    }
    function cancel(){finish(null)}
    signal.addEventListener('abort',cancel,{once:true});
    w.onmessage=e=>finish(e.data);
    w.onerror=()=>finish(null);
    w.postMessage(file);
  });
}

export default function PhotoReader({file,id,values:v,apply}:{file:Blob;id:number;values:Fields;apply:(v:Fields)=>void}){
  const [message,say]=useState(''),[text,edit]=useState(''),[busy,wait]=useState(false),[chosen,select]=useState<string[]>([]);
  const [start,at]=useState('08:00'),[duration,span]=useState('45'),[schedule,revise]=useState('');
  const [date,pick]=useState(v.asof||stamp(new Date()).slice(0,10));
  const [lang,language]=useState(id===363?'eng':'ara');
  const [marks,remember]=useState<string[]>([]);
  const pending=useRef<AbortController>();
  useEffect(()=>{edit('');revise('');select([]);remember([]);say('');wait(false);return()=>pending.current?.abort()},[file]);
  const options=id===8?ideas.map(i=>String(i[0])):['W30','W40','W60','W95','WH','WX','B','BX','D','DL','DX','I110','I150','I200','IX','P','PX'];
  function analyze(s:string){
    say('');revise('');
    try{
      if(id===203){
        const draft=lessons(s,start,duration);revise(draft.schedule);
        say('راجعي كل يوم ومادة. نعتمد وقت البداية والمدة عند غياب الساعة. '+(draft.unmatched?'أسطر غير مقروءة بالكامل '+draft.unmatched:''));
      }else{
        const selected=[...new Set([...(id===8?ingredients(s):codes(s)),...(id===363?marks:[])])];
        const skipped=s.split('\n').filter(line=>line.trim()&&!(id===8?ingredients(line):codes(line)).length);
        select(selected);say(!selected.length?'لم أجد نصًا أو رسمًا مطابقًا. حددي الاختيارات من الصورة يدويًا.':
          skipped.length?'لم أتعرف على بعض السطور. راجعي الصورة وأكملي الاختيارات الناقصة قبل الإدراج.':'راجعي الاختيارات مع الصورة.');
      }
    }catch(e:any){say(e.message)}
  }
  async function scan(symbolsOnly=false){
    if(busy)return;
    wait(true);say(symbolsOnly?'قراءة أشكال الرموز على جهازك…':'تجهيز قارئ النص المحلي…');edit('');revise('');select([]);remember([]);
    const task=new AbortController();pending.current=task;
    try{
      let s='';
      try{if(!symbolsOnly)s=await readPhoto(file,lang,n=>say('قراءة النص · '+n+'٪'),task.signal)}
      catch(e){if(id===203||task.signal.aborted)throw e}
      if(task.signal.aborted)return;
      const found=id===363?await readSymbols(file,task.signal):[];
      const looks=id===8?await looksFromBlob(file):null;
      if(task.signal.aborted)return;
      remember(found);edit(s);
      if(id===203)analyze(s);
      else if(id===8){
        const selected=[...new Set([...ingredients(s),...(looks?.names||[])])];
        select(selected);
        say(!selected.length?'لم أجد اسمًا مكتوبًا أو طبقًا واضحًا. حددي البواقي من الصورة يدويًا.':
          looks?.names.length?'ظهر طبق بلا اعتماد على الكتابة: '+looks.top.label.replace(/_/g,' ')+'. راجعي الاختيار مع الصورة قبل الإدراج.':
          'راجعي الأسماء المكتوبة وأكملي ما لم يظهر.');
      }
      else{
        const selected=[...new Set([...codes(s),...found])];
        const skipped=s.split('\n').filter(line=>line.trim()&&!codes(line).length);
        select(selected);say(!selected.length?'لم أجد نصًا أو رسمًا مطابقًا. حددي الاختيارات من الصورة يدويًا.':
          found.length&&!codes(s).length?'تعرّفت على رسوم واضحة. راجعي كل رمز مع الصورة قبل الإدراج.':
          skipped.length?'لم أتعرف على بعض السطور. راجعي الصورة وأكملي الاختيارات الناقصة قبل الإدراج.':'راجعي الاختيارات مع الصورة.');
      }
    }catch{if(!task.signal.aborted)say('تعذّرت القراءة. تحققي من وضوح الصورة، أو اكتبي النص في الحقل.')}
    finally{if(!task.signal.aborted)wait(false)}
  }
  function insert(){
    try{
      const fields=applyScanned(id,v,id===203?schedule:chosen,date);
      apply(fields);revise('');select([]);say('أُدرجت الاختيارات في النموذج. راجعيها قبل الحفظ.');
    }catch(e:any){say(e.message)}
  }
  return <section data-photo-reader>
    <h3>{id===363?"قراءة رموز الغسيل":"قراءة نص الصورة"}</h3>
    <p>تتم القراءة على جهازك. تُحمّل ملفات القارئ من الموقع عند أول استخدام. استخدمي صورة مستقيمة بخط مطبوع واضح، وراجعي النتيجة مع الأصل.</p>
    {id===203?<p>أفضل تنسيق يوم واحد في كل سطر مع أسماء المواد، مثل «الأحد رياضيات علوم». لا نعتمد ترتيب أعمدة مجهولة. راجعي وقت الحصص والأدوات المقترحة.</p>:
      id===8?<p>يقرأ أسماء البواقي المكتوبة، ويحاول تمييز أطباق واضحة بلا تسمية مثل الأرز والدجاج والمكرونة والبطاطس والسلطة. عدس وأطباق غير واضحة تُختار يدويًا. تأكدي من سلامة البواقي قبل استخدامها.</p>:
      <p>صوّري مجموعة الرموز من قريب مع إضاءة متساوية. الاقتراحات تقريبية. قارني كل رمز ودرجته بالملصق، خصوصًا الخطوط أسفل الرموز، وأكملي الناقص يدويًا.</p>}
    <label className="set-field">لغة النص<select value={lang} disabled={busy} onChange={e=>language(e.target.value)}><option value="ara">العربية</option><option value="eng">الإنجليزية</option><option value="ara+eng">الاثنتان</option></select></label>
    {id===363&&!busy&&<button type="button" className="seb-btn" data-read-symbols onClick={()=>scan(true)}>قراءة الرموز فقط</button>}
    {busy?<button type="button" className="seb-btn" onClick={()=>{pending.current?.abort();wait(false);say('أُلغيت القراءة.')}}>إلغاء قراءة الصورة</button>:
      <button data-read-photo type="button" className="seb-btn" onClick={()=>scan()}>قراءة الصورة محليًا</button>}
    <label className="set-field">النص المستخرج للتصحيح<textarea data-read-text rows={3} maxLength={6000} value={text} disabled={busy}
      onChange={e=>{edit(e.target.value);revise('');select([]);say('')}}/></label>
    {id===203&&<>
      <label className="set-field">تاريخ اليوم للجدول<input value={date} type="date" onChange={e=>pick(e.target.value)}/></label>
      <label className="set-field">بدء الحصص إن لم يذكر وقت<input type="time" value={start} onChange={e=>{at(e.target.value);revise('')}}/></label>
      <label className="set-field">الفاصل بين بدايات الحصص بالدقائق<input type="number" value={duration} onChange={e=>{span(e.target.value);revise('')}}/></label>
    </>}
    <button className="seb-btn" onClick={()=>analyze(text)} disabled={busy||!text.trim()}>مراجعة النص بعد التصحيح</button>
    {id===203?(schedule&&<label className="set-field">اليوم | المادة | الوقت | الأدوات<textarea data-schedule rows={5} value={schedule} onChange={e=>revise(e.target.value)}/></label>):
      <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{options.map(x=><label key={x}>
        <input type="checkbox" value={x} disabled={busy} checked={chosen.includes(x)} onChange={e=>select(e.target.checked?[...chosen,x]:chosen.filter(y=>y!==x))}/> {x}</label>)}</div>}
    <p role="status">{message}</p>
    <button type="button" className="seb-btn primary" disabled={busy||(!schedule.trim()&&!chosen.length)} onClick={insert}>إدراج بعد المراجعة</button>
  </section>;
}
