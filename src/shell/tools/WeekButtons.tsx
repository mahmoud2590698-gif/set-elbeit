import React from 'react';

const week=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
const key=(s:string)=>s.trim().replace(/[إأآ]/g,'ا');
const single=(id:number)=>[14,341,358].includes(id);

export function DayButtons({pick,days=week}:{pick:(day:string)=>void;days?:string[]}){
  return <div className="row-shortcuts" data-week role="group" aria-label="اختاري اليوم">
    {days.map(day=><button type="button" className="seb-btn" key={day} onClick={()=>pick(day)}>{day}</button>)}
  </div>;
}

export function WeekRepeat({id,row,rows,save}:{id:number;row:string[];rows:string[][];save:(rows:string[][])=>void}){
  const col=id===457?2:0;
  const [picked,setPicked]=React.useState<string[]>([]);
  if(row.some(v=>!v.trim()))return null;
  const available=week.filter(day=>!rows.some(other=>key(other[col])===key(day) &&
    (single(id)||row.every((value,j)=>j===col||other[j]?.trim()===value.trim()))));
  if(!available.length)return null;
  const days=available.filter(day=>picked.includes(day));
  return <details className="week-repeat" onToggle={e=>{if(!e.currentTarget.open)setPicked([])}}>
    <summary>كرّري نفس التفاصيل في أيام تانية</summary>
    <div className="row-shortcuts">
      {available.map(day=><button type="button" key={day} className="seb-btn" aria-pressed={days.includes(day)}
        onClick={()=>setPicked(days.includes(day)?days.filter(d=>d!==day):[...days,day])}>{day}</button>)}
    </div>
    <button type="button" className="seb-btn primary" disabled={!days.length} onClick={e=>{
      e.currentTarget.closest('details')!.open=false;
      setPicked([]);
      save([...rows,...days.map(day=>row.map((v,j)=>j===col?day:v))]);
    }}>أضيفي الأيام المختارة{days.length?' ('+days.length+')':''}</button>
  </details>;
}
