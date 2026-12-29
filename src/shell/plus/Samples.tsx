import React,{useState,useRef} from 'react';
import type {ActionProps} from './Household';
import {sample,combine,stats} from './samples.mjs';
import {localDay} from './shelf.mjs';
import {download} from './mediaStore';
type Entry=ReturnType<typeof sample>;
export default function Samples({id}:ActionProps){
 const prices=id===116;
 const [draft,fill]=useState({area:'',item:'',date:localDay(),time:'',value:''});
 const [items,show]=useState<Entry[]>([]),[review,preview]=useState<Entry[]>([]),[msg,say]=useState('');
 const [from,start]=useState(''),[until,end]=useState('');
 const token=useRef(0);
 function field(k:keyof typeof draft,label:string,type='text'){
   return <label className="set-field">{label}<input type={type} value={draft[k]} maxLength={64} autoComplete="off" onChange={e=>{fill({...draft,[k]:e.target.value});say('')}}/></label>;
 }
 function create(){
  try{
   const row=sample(id,{...draft,version:1,id,key:crypto.randomUUID()});
   show(combine(id,items,[row]));fill({...draft,value:''});say('أضيفت إلى العينة. يمكنك تنزيل هذه المشاركة فقط.');
  }catch(e){say((e as Error).message)}
 }
 async function receive(files:File[]){
  const seq=++token.current;preview([]);say('');
  try{
    if(files.length>200||files.some(f=>f.size>4096))throw Error('اختاري حتى ٢٠٠ ملف صغير.');
    const rows=await Promise.all(files.map(async f=>sample(id,JSON.parse(await f.text()))));
    if(seq!==token.current)return;
    const fresh=combine(id,items,rows).slice(items.length);
    if(!fresh.length)say('المشاركات موجودة بالفعل.');
    preview(fresh);
  }catch{if(seq===token.current)say('تعذر استيراد المجموعة. راجعي الملفات ونوع الأداة. لم نضف شيئًا.')}
 }
 const describe=(s:Entry)=>[s.area,s.item,s.date,s.time,s.value+(prices?' جنيه':' دقيقة')].filter(Boolean).join(' • ');
 const filtered=items.filter(s=>(!from||s.date>=from)&&(!until||s.date<=until));
 return <section data-samples={id} className="seb-plus"><h2>{prices?'مقارنة أسعار من عدة بيوت':'تجارب الانتظار المشتركة'}</h2>
 <p>سجّلي مشاركة واحدة ثم نزّليها وأرسلي الملف بنفسك لمن تختارين. يمكن لصاحبة التجميع اختيار عدة ملفات ومراجعتها قبل إضافتها. لا تكتبي اسم شخص أو عنوان منزل. محتوى الملف ظاهر لمن يحصل عليه.</p>
 <p>{prices?'وحّدي اسم المنطقة والصنف وحجم العبوة. نحسب كل يوم منفصلًا بالجنيه المصري.':'سجّلي الزيارات المكتملة فقط. تُجمع الزيارات حسب المكتب والخدمة ويوم الأسبوع وفترة الوصول.'}</p>
 <div className="seb-plus-grid">{field('area',prices?'المنطقة':'المكتب والفرع')}{field('item',prices?'الصنف وحجم العبوة':'الخدمة')}{field('date','التاريخ','date')}{!prices&&field('time','وقت الوصول','time')}{field('value',prices?'السعر بالجنيه':'الانتظار بالدقائق')}</div>
 <button type="button" className="seb-btn" onClick={create}>أضيفي مشاركة</button>
 <label className="set-field">استيراد ملفات المشاركات<input style={{maxWidth:'100%',minWidth:0}} type="file" accept=".json" multiple onChange={e=>{const files=Array.from(e.target.files||[]);e.target.value='';void receive(files)}}/></label>
 <p role="status">{msg}</p>
 {review.length>0&&<article data-spot><h3>راجعي قبل الإضافة</h3>{review.map(s=><p key={s.key}>{describe(s)}</p>)}
 <button type="button" className="seb-btn" onClick={()=>{try{show(combine(id,items,review));preview([]);say('اكتمل الدمج.')}catch(e){say((e as Error).message)}}}>اعتماد المشاركات</button>
 <button type="button" className="seb-btn" onClick={()=>preview([])}>إلغاء الاستيراد</button></article>}
 {items.length>0&&<><h3>نتائج العينة المؤقتة</h3>
 <p>لا نتحقق من هوية المشاركين. نمنع تكرار الملف بالرمز فقط. النتائج تخص العينة وتُمسح عند الخروج.</p>
 <div className="seb-plus-grid"><label className="set-field">من<input type="date" value={from} onChange={e=>start(e.target.value)}/></label>
 <label className="set-field">إلى<input type="date" value={until} onChange={e=>end(e.target.value)}/></label></div>
 {!filtered.length&&<p>لا توجد مشاهدات في الفترة المختارة.</p>}
 {stats(id,filtered).map(x=><article data-summary key={x.group}><h3>{x.group}</h3><p>{x.n} مشاركات • {prices?'المتوسط '+x.average+' جنيه':'الوسيط '+x.median+' دقيقة'} • النطاق {x.min} – {x.max}</p>
 {x.n<3&&<small>عينة صغيرة لا تكفي للتعميم.</small>}</article>)}
 {filtered.map(s=><article data-spot key={s.key}><p>{describe(s)}</p>
 <div className="seb-actions"><button type="button" className="seb-btn" onClick={()=>download(new Blob([JSON.stringify(s)],{type:'application/json'}),'sample-'+s.key+'.json')}>تنزيل هذه المشاركة</button>
 <button type="button" className="seb-btn" onClick={()=>{show(items.filter(x=>x.key!==s.key));say('')}}>إزالة من العينة</button></div></article>)}</>}
 </section>
}
