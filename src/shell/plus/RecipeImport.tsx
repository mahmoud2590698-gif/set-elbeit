import React,{useState,useRef,useEffect} from 'react';
import {readVideo,extractRecipe} from './recipes.mjs';
import type {Fields} from './mediaStore';
export default function RecipeImport({values,onChange}:{values:Fields;onChange:(v:Fields)=>void}) {
  const [text,setText]=useState(''),[result,setResult]=useState<Fields>(),[msg,say]=useState(''),[busy,setBusy]=useState(false);
  const request=useRef<AbortController>();
  const link=values.link||'';
  useEffect(()=>{setResult(undefined);say('');setBusy(false);return()=>request.current?.abort()},[link]);
  function parse(source:string){
    setResult(undefined);
    try {setResult(extractRecipe(source));say('')}
    catch(e:any){say(e.message)}
  }
  async function read(){
    const controller=new AbortController();request.current=controller;
    const timer=setTimeout(()=>controller.abort(),12000);
    setResult(undefined);setBusy(true);say('');
    try{const d=await readVideo(link,(import.meta as any).env.VITE_RECIPE_API,controller.signal);if(!controller.signal.aborted)setResult(d)}
    catch(e:any){if(!controller.signal.aborted)say(e.message)}
    finally{clearTimeout(timer);if(request.current===controller){setBusy(false);if(controller.signal.aborted)say('انتهت مهلة القراءة. جرّبي النص.');}}
  }
  return <section className="seb-plus" data-recipe>
    <h2>استخراج الوصفة للمراجعة</h2>
    <p>يقرأ زر الرابط وصف الفيديو المنشور عند تفعيل الخدمة. يُرسل معرّف الفيديو وحده. لا يستخرج كلامًا من الصوت.</p>
    <button type="button" className="seb-btn" disabled={busy||!link} onClick={read}>قراءة وصف فيديو يوتيوب</button>
    <label className="set-field">وصف الفيديو أو التفريغ المكتوب
      <textarea maxLength={500000} rows={4} value={text} placeholder={'المقادير\nكوب دقيق\nالطريقة\nاخلطي المكونات'} onChange={e=>{setText(e.target.value);setResult(undefined)}}/>
    </label>
    <div className="seb-actions">
      <button type="button" disabled={busy} className="seb-btn" onClick={()=>parse(text)}>استخراج المقادير والخطوات</button>
      <label className="set-field">ملف وصفة أو ترجمة محلي<input type="file" accept=".txt,.json,.vtt,.srt" disabled={busy} onChange={async e=>{
        const file=e.target.files?.[0];e.target.value='';if(!file)return;
        if(file.size>1000000){say('الملف أكبر من ميجابايت.');return}
        try{const value=await file.text();setText(value);parse(value)}catch{say('لم يُقرأ الملف.')}
      }}/></label>
    </div>
    <p role="status">{busy?'قراءة الوصف…':msg}</p>
    {result&&<article><h3>{result.title||'راجعي الوصفة'}</h3>
      <ul>{result.ings.split('\n').map((s,i)=><li key={i}>{s}</li>)}</ul>
      <ol>{result.steps.split('\n').map((s,i)=><li key={i}>{s}</li>)}</ol>
      <p>سيتم استبدال المقادير والخطوات. راجعي الكميات وأكملي الاسم والرابط والمدة إذا غابت.</p>
      <button type="button" className="seb-btn primary" onClick={()=>{
        onChange({...values,...result,title:result.title||values.title||'',mins:result.mins||values.mins||''});
        setResult(undefined);say('أُضيفت الوصفة إلى الحقول. راجعيها قبل الحساب.');
      }}>استخدام الوصفة في الحقول</button>
    </article>}
  </section>
}
