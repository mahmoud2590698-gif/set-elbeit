import React from 'react';

// The router remounts Shell on navigation. Remember the previous tab, not
// its pixels, so that returning to a different screen size stays accurate.
const lastTab = new Map<string,number>();
const selected=':scope > a.active, :scope > button.on, :scope > button[aria-selected=true], :scope > button[aria-pressed=true]';
const rect=(el:HTMLElement)=>({
  transform:`translate3d(${el.offsetLeft}px,${el.offsetTop}px,0)`,
  width:el.offsetWidth+'px',height:el.offsetHeight+'px',
});

export function SlidingMark({group,value}:{group:string;value:string|number}){
  const ref=React.useRef<HTMLSpanElement>(null);
  React.useLayoutEffect(()=>{
    const mark=ref.current!;
    const bar=mark.parentElement!;
    const tabs=Array.from(bar.querySelectorAll<HTMLElement>(':scope > a,:scope > button'));
    const target=bar.querySelector<HTMLElement>(selected);
    if(!target)return;
    const previous=tabs[lastTab.get(group)??-1];
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let last='', animation:Animation|undefined;
    function align(move=false){
      if(!target?.offsetWidth || !target.offsetHeight)return;
      const to=rect(target);
      const next=JSON.stringify(to);
      if(last===next)return;
      last=next;
      animation?.cancel();
      Object.assign(mark.style,to);
      bar.dataset.sliding='ready';
      if(move && previous?.offsetWidth && previous!==target && !reduced.matches && mark.animate){
        animation=mark.animate([rect(previous),to],{duration:260,easing:'cubic-bezier(.22,1,.36,1)'});
      }
      // Scroll only the strip, never the page or a text field being edited.
      const x=target.offsetLeft-bar.scrollLeft, y=target.offsetTop-bar.scrollTop;
      const outsideX=x<0 || x+target.offsetWidth>bar.clientWidth;
      const outsideY=y<0 || y+target.offsetHeight>bar.clientHeight;
      if(outsideX||outsideY)bar.scrollTo({
        left:outsideX ? target.offsetLeft+(target.offsetWidth-bar.clientWidth)/2 : bar.scrollLeft,
        top:outsideY ? target.offsetTop+(target.offsetHeight-bar.clientHeight)/2 : bar.scrollTop,
        behavior:move && !reduced.matches?'smooth':'instant',
      });
    }
    align(true);
    lastTab.set(group,tabs.indexOf(target));
    const sync=()=>align();
    const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(sync):null;
    [bar,...tabs].forEach(node=>observer?.observe(node));
    const stop=()=>{if(reduced.matches)animation?.cancel()};
    reduced.addEventListener?.('change',stop);
    window.addEventListener('resize',sync);
    return ()=>{
      observer?.disconnect();
      window.removeEventListener('resize',sync);
      reduced.removeEventListener?.('change',stop);
      animation?.cancel();
      delete bar.dataset.sliding;
    };
  },[group,value]);
  return <span className="seb-sliding-mark" aria-hidden="true" ref={ref}/>;
}
