import React,{useState} from 'react';
import type {ActionProps} from './Household';
import {localDay,prepare} from './shelf.mjs';
import {authorities,verses,prayers,letters,umrah,readingIndex} from './readings.mjs';
const link=(url:string,label:string)=><a href={url} target="_blank" rel="noopener noreferrer">{label}</a>;
const verse=(ref:string)=>link('https://quran.com/'+ref.replace(':','/'),'المصحف • '+ref);
const sunnah=(path:string,label:string)=>link('https://sunnah.com/'+path,label);
export default function Readings({id,values,apply}:ActionProps){
 const today=localDay(),daily=id===786?prayers:verses;
 const [i,pick]=useState([786,809].includes(id)?readingIndex(today,daily.length):0);
 const [msg,say]=useState(''),[counts,change]=useState<Record<string,number>>({});
 const select=(options:string[])=><label className="set-field">اختاري من القائمة<select value={i} onChange={e=>{pick(+e.target.value);say('')}}>{options.map((s,j)=><option key={s} value={j}>{s}</option>)}</select></label>;
 const btn=(label:string,onClick:()=>void,disabled=false)=><button className="seb-btn" type="button" disabled={disabled} onClick={onClick}>{label}</button>;
 function add(key:string,items:(string|number)[][],extras:Record<string,string>={},unique=false){
   try{apply(prepare(id,values,key,items,extras,unique));say('راجعي الجدول والنتيجة أسفل الصفحة.')}catch(e){say((e as Error).message)}
 }
 function counter(word:string,target:number){
  const key=i+'-'+word,n=counts[key]||0;
  return <article key={key} data-spot><h3>{word}</h3><p aria-live="polite">{n} من {target}</p>
    <div className="seb-actions">{btn('عدّ مرة',()=>change({...counts,[key]:n+1}),n>=target)}
    {btn('تراجع',()=>change({...counts,[key]:n-1}),!n)}</div></article>
 }
 function content(){
  if(id===774){
   const [country,name,url]=authorities[i];
   return <><h2>جهة الإفتاء في بلدك</h2>{select(authorities.map(a=>a[0]))}<h3>{name}</h3>
    <p>{link(url,'افتحي الجهة الرسمية')}</p><p>راجعي شروط الاستقبال والمواعيد على موقع الجهة. لا يُرسل سؤالك تلقائيًا.</p>
    {btn('إضافة الجهة لدليلي',()=>add('sources',[[name,'موقع',url,country,'لا']],{country:values.country||country},true))}</>
  }
  if(id===858){
   const [letter,word,ref]=letters[i];
   return <><h2>ابحثي عن الحرف في الكلمة</h2>{select(letters.map(a=>a[0]))}
    <p style={{fontSize:'2rem',lineHeight:2}}>{word.split('').map((c,j)=>c===letter?<mark key={j}>{c}</mark>:c)}</p>
    <p>كلمة من الآية للتدريب على الحرف. {verse(ref)}</p>
    <div className="seb-actions">{btn('الحرف التالي',()=>{pick((i+1)%letters.length);say('')})}
    {btn('أضيفي الحرف للتدريب',()=>add('cards',[[letter,ref,'https://quran.com/'+ref.replace(':','/'),'لا']],{perweek:values.perweek||'1'},true))}</div></>
  }
  if(id===786||id===809){
   const [ref,text,prompt]=daily[i];
   return <><h2>{id===786?'من أدعية القرآن':'آية وسؤال للتدبر'}</h2><p>{i===readingIndex(today,daily.length)?'بطاقة اليوم':'من المجموعة'} • {i+1} من {daily.length}</p>
    <p style={{fontSize:'1.5rem',lineHeight:2}}>{text}</p>{verse(ref)}
    {prompt&&<p>سؤال للتأمل الشخصي • {prompt}</p>}
    <div className="seb-actions">{btn('البطاقة التالية',()=>pick((i+1)%daily.length))}{btn('عودة لليوم',()=>pick(readingIndex(today,daily.length)))}</div></>
  }
  if(id===775)return <><h2>من السنة في الصدقة</h2>
   <p>من دعاء المَلَك للمنفق «اللهم أعط منفقًا خلفًا». {sunnah('bukhari:1442','البخاري ١٤٤٢')}</p>
   <p>«اتقوا النار ولو بشق تمرة». {sunnah('bukhari:1417','البخاري ١٤١٧')}</p>
   <p>«ما نقصت صدقة من مال». {sunnah('muslim:2588','مسلم ٢٥٨٨')}</p>
   <small>هذه مقتطفات للتذكير بفضل الإنفاق، ولا تُحدّد صيغة أو عددًا عند دفع الصدقة.</small></>
  if(id===794)return <><h2>مراحل العمرة</h2>{umrah.map(([n,t],j)=><article data-spot key={n}><h3>{j+1} • {n}</h3><p>{t}</p></article>)}
   <p>{link('https://umrah.nusuk.sa/Journey','نسك • رحلة العمرة')} • {link('https://binbaz.org.sa/fatwas/17738/حكم-تقصير-الشعر-للمراة-في-الحج-والعمرة','التقصير للمرأة')}</p>
   {btn('ابدئي جدول المناسك',()=>{if(values.steps?.trim())return say('الجدول فيه مناسك بالفعل. احتفظنا بترتيبك.');add('steps',umrah.map(([n])=>[n,'لا','-']))})}</>
  if(id===797)return <><h2>أعمال متاحة في أيام الحيض</h2>
   <p>يمكنك الذكر والتسبيح والتحميد والاستغفار والاستماع للقرآن. {link('https://binbaz.org.sa/fatwas/4319/ما-يحل-للحاىض-وما-يحرم','ما يحل للحائض وما يحرم • ابن باز')}</p>
   <p>اختاري ما يناسبك دون التزام بوقت أو عدد محدد. العداد مؤقت.</p>{counter('سبحان الله وبحمده',100)}
   {sunnah('muslim:2692','ذكر عام للصباح والمساء • مسلم ٢٦٩٢')}</>
  if(id===783)return <><h2>أذكار الصباح والمساء</h2>{select(['الصباح','المساء'])}
   <p>{i?'اللهم بك أمسينا وبك أصبحنا وبك نحيا وبك نموت وإليك المصير':'اللهم بك أصبحنا وبك أمسينا وبك نحيا وبك نموت وإليك النشور'}</p>
   {sunnah('hisn/79','حصن المسلم • الصباح والمساء')}{counter('سبحان الله وبحمده',100)}
   <p>{sunnah('muslim:2692','صحيح مسلم ٢٦٩٢')} • العداد مؤقت لكل فترة.</p>
   {btn('تسجيل إتمام المائة',()=>add('rows',[[today,(i?'المساء':'الصباح')+' • سبحان الله وبحمده',100]]),counts[i+'-سبحان الله وبحمده']!==100)}</>
  return <><h2>عند النوم</h2><p>«باسمك أموت وأحيا» • {sunnah('bukhari:6312','البخاري ٦٣١٢')}</p>
   <p>تسبيح وتحميد وتكبير • {sunnah('bukhari/69/12','البخاري ٥٣٦٢')} • العدادات مؤقتة</p>
   <div className="seb-plus-grid">{counter('سبحان الله',33)}{counter('الحمد لله',33)}{counter('الله أكبر',34)}</div></>
 }
 return <section className="seb-plus" data-reading={id}>{content()}<p role="status">{msg}</p></section>
}
