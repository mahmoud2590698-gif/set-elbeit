import React from 'react';
import { previewEnd } from './offer';
import { canPreviewDemo, visibleFreeCount } from './commercial';

const digits = new Intl.NumberFormat('ar-EG',{minimumIntegerDigits:2});
const remaining = () => Math.max(0, Math.ceil((previewEnd-Date.now())/1000));

export function OfferBanner({pricing=false}:{pricing?:boolean}){
  const [seconds,set]=React.useState(remaining);
  React.useEffect(()=>{
    let timer:number;
    function tick(){
      window.clearTimeout(timer);
      const left=remaining();
      set(left);
      if(left && !document.hidden)timer=window.setTimeout(tick,1000-Date.now()%1000);
    }
    tick();
    document.addEventListener('visibilitychange',tick);
    window.addEventListener('pageshow',tick);
    return ()=>{
      clearTimeout(timer);
      document.removeEventListener('visibilitychange',tick);
      window.removeEventListener('pageshow',tick);
    }
  },[]);
  const free=visibleFreeCount().toLocaleString('ar-EG');
  if(!seconds||!canPreviewDemo())return <a className="offer-end" href="#/tools?filter=free">
    انتهت معاينة الباقات · جرّبي {free} أداة مجانية</a>;
  const parts=[Math.floor(seconds/86400), Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
  const body=<>
    <strong>معاينة الباقات مجانًا حتى نهاية ١٧ يناير ٢٠٢٧ بتوقيت القاهرة</strong>
    <span role="timer" aria-live="off" aria-label="الوقت المتبقي للمعاينة" data-seconds={seconds}>
      {parts.map((n,i)=><span key={i}><b>{digits.format(n)}</b>{['يوم','ساعة','دقيقة','ثانية'][i]}</span>)}
    </span>
    <small>{pricing?'من غير خصم تلقائي':'جرّبي الباقات'} · {free} أداة هتفضل مجانية</small>
  </>;
  return pricing?<div className="offer-box">{body}</div>:<a href="#/pricing" className="offer-box">{body}</a>;
}
