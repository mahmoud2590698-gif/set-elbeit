import React from 'react';
import {flushSync} from 'react-dom';

type Mode='date'|'time'|'month';
const captions={date:'التقويم',time:'الساعة',month:'اختيار الشهر'};

export function entryMode(kind:string,label:string):Mode|undefined{
  if(kind==='time')return 'time';
  if(kind==='date')return label.includes('YYYY-MM')&&!label.includes('YYYY-MM-DD')?'month':'date';
  // Some text columns accept a date OR a literal such as "غير مسجل".
  if(kind==='text' && /YYYY-MM-DD/.test(label) && !/HH|ساعة|وقت|فاصل|أكثر من/.test(label))return 'date';
}

export function DateEntry({mode,name,value,onValue}:{
  mode:Mode; name:string; value:string; onValue:(next:string)=>void;
}){
  const [native,setNative]=React.useState(false);
  const input=React.useRef<HTMLInputElement>(null);
  // A restored row can include a literal or an unfinished date. Keep it
  // editable as plain text rather than silently displaying an empty picker.
  function compatible(){
    if(!value)return true;
    if(typeof document==='undefined')return false;
    const probe=document.createElement('input');
    probe.type=mode;
    probe.value=value;
    return probe.value===value;
  }
  const canPick=compatible();
  const picking=native && canPick;
  function toggle(){
    flushSync(()=>setNative(!picking));
    const field=input.current;
    if(!field)return;
    field.focus();
    if(!picking){
      try {field.showPicker?.()} catch { /* The native control remains usable by touch. */ }
    }
  }
  return <>
    <label>
      <span>{name}</span>
      <input ref={input} dir="ltr" type={picking?mode:'text'} aria-label={name} value={value}
        onChange={event=>onValue(event.target.value)}/>
    </label>
    {canPick && <button type="button" className="entry-mode" onClick={toggle}
      aria-label={(picking?'كتابة يدوية':captions[mode])+' — '+name}>
      {picking?'كتابة يدوية':captions[mode]}
    </button>}
  </>;
}
