import React from 'react';
import {useHashQuery} from '../ui';
import {offer,startInvite,current,clearInvite,advance,line} from './campaign.mjs';
import './campaign.css';

export function Landing({params}:any){
  const preview=useHashQuery().has('preview');
  const ad=offer(params?.code);
  if(!ad)return <main className="ad-invalid">رابط الدعوة غير صحيح. <a href="#/tools">اختاري أداة</a></main>;
  return <Card key={ad.id+String(preview)} ad={ad} preview={preview}/>;
}

function Card({ad,preview}:{ad:NonNullable<ReturnType<typeof offer>>;preview:boolean}){
  const [consent,setConsent]=React.useState(false);
  const [active,setActive]=React.useState(()=>preview?null:current());
  const [error,setError]=React.useState('');
  const other=active&&active.id!==ad.id;
  function begin(){
    if(!preview&&consent&&!startInvite(ad.id,true)){
      setError('تعذّر الحفظ. تقدري تكمّلي من غير قياس.');
      setConsent(false);
      return;
    }
    location.hash=ad.route+(preview||other?'?preview=1':'');
  }
  return <main className={'ad-page'+(ad.dark?' ad-night':'')} dir="rtl" lang="ar">
    <article>
      <img src={'./campaign/'+ad.art} width="828" height="1035" alt={'ست البيت • '+ad.title}/>
      <div>
        <a href="#/">ست البيت</a>　/　{ad.title}
        <h1>{ad.head}</h1>
        <p>{ad.tip}</p>
        {preview?<p>معاينة للاختبار من غير قياس</p>:active?
          <p>{other?'فيه تجربة لإعلان تاني. الدعوة دي بدون قياس.':'القياس المحلي شغّال للدعوة دي.'}
            <button className="ad-stop" onClick={()=>clearInvite()?setActive(null):setError('تعذّر المسح')}>وقّفي القياس وامسحي الملخص</button></p>:
          <label><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> أوافق على قياس التجربة على جهازي لمدة أسبوع (اختياري)</label>}
        {error&&<p role="alert">{error}</p>}
        <button className="ad-start" onClick={begin}>{ad.action}　←</button>
        <small>تجربة مجانية من غير تسجيل أو دفع</small>
        {!preview&&<details><summary>إيه اللي بيتحفظ بموافقتي؟</summary>
          رمز الدعوة ورقم عشوائي للتجربة ويوم البداية وضغطة البدء وفتح الأداة وظهور النتيجة وتأكيدك والرجوع لنفس الأداة في يوم تاني بتوقيت القاهرة. من غير مدخلاتك أو إرسال تلقائي. تقدري تنسخي الملخص أو تمسحيه من «ملخص الدعوة». بنمسحه عند أول فتح بعد اليوم السابع.
        </details>}
      </div>
    </article>
  </main>;
}

export function InviteProgress({route}:{route:string}){
  const [r,set]=React.useState<any>(null);
  const [note,say]=React.useState('');
  const preview=useHashQuery().has('preview');
  React.useEffect(()=>{
    if(preview)return;
    let observer:MutationObserver|undefined;
    function refresh(){
      observer?.disconnect();
      const saved=current();
      if(!saved||offer(saved.id).route!==route){set(saved);return}
      const opened=advance(saved.ref,route,'open');
      set(opened);
      const main=document.querySelector('.seb-main');
      if(!main||opened?.step!==2)return;
      function check(){
        if(location.hash.split('?')[0]===route&&main?.querySelector(offer(saved.id).marker)){
          observer?.disconnect();
          set(advance(saved.ref,route,'result'));
        }
      }
      observer=new MutationObserver(check);
      observer.observe(main,{childList:true,subtree:true});
      check();
    }
    refresh();
    window.addEventListener('storage',refresh);
    return ()=>{observer?.disconnect();window.removeEventListener('storage',refresh)};
  },[route,preview]);
  if(!r||preview)return null;
  const text=line(r);
  return <>
    {r.step===3&&offer(r.id).route===route&&<button data-invite-done onClick={()=>set(advance(r.ref,route,'finish'))}>أنجزت المهمة بنفسي</button>}
    <details className="invite-summary">
      <summary>ملخص الدعوة{r.step===4?' ✓':''}</summary>
      <p>بدأتِ التجربة • {['','','فتحتي الأداة','ظهرت النتيجة','أكّدتِ الإنجاز'][r.step]} {r.back?'• رجعتي في يوم تاني':''}</p>
      <p>مشاركة السطر ده مع صاحب الدعوة اختيارية. مفيش إرسال تلقائي.</p>
      <input dir="ltr" readOnly aria-label="سطر ملخص الدعوة" value={text} onFocus={e=>e.target.select()}/>
      <button onClick={async()=>{try{await navigator.clipboard.writeText(text);say('اتنسخ الملخص')}catch{say('حددي السطر وانسخيه يدويًا')}}}>انسخي الملخص</button>
      <button onClick={()=>clearInvite()?set(null):say('تعذّر المسح')}>وقّفي قياس الدعوة وامسحي الملخص</button>
      <small role="status">{note}</small>
    </details>
  </>;
}
