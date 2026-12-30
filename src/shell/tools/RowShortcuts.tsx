import React from 'react';

// Fill only empty cells. A suggested action must never replace a typed value.
export function RowShortcuts({id, row, previous, meters, today, change}:{
  id:number; row:string[]; previous:string[][]; meters?:string[][];
  today:()=>string; change:(row:string[])=>void;
}) {
  const buttons:React.ReactNode[]=[];
  function suggest(label:string, fields:Record<number,string>) {
    const indices=Object.keys(fields).map(Number);
    if(indices.some(i=>row[i]?.trim() || !fields[i]?.trim())) return;
    buttons.push(<button key={label} type="button" className="seb-btn"
      onClick={()=>change(row.map((value,i)=>fields[i]??value))}>{label}</button>);
  }
  function repeated(index:number,prefix:string,source=previous) {
    const names=[...new Set(source.map(r=>r[index]?.trim()).filter(Boolean).reverse())];
    names.slice(0,4).forEach(name=>suggest(prefix+name,{[index]:name}));
  }
  if(id===124){
    [6,12,24].forEach(n=>suggest(n+' قسط',{1:String(n)}));
    suggest('لسه مادفعتش',{2:'0'});
  }
  if(id===241){
    repeated(0,'دروس ');
    [4,8,12].forEach(n=>suggest(n+' حصص في الشهر',{3:String(n)}));
    [6,9,12].forEach(n=>suggest(n+' شهور',{4:String(n)}));
  }
  if(id===281){
    ['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'].forEach(day=>suggest(day,{1:day}));
  }
  if(id===301){
    [['حكاية','10'],['لعبة كلمات','15'],['تلوين','20']].forEach(([name,time])=>
      suggest(name+' · '+time+' دقيقة',{0:name,1:time}));
  }
  if(id===9) {
    repeated(0,'وجبة ');
    ['خضار','بقالة','لحوم'].forEach(section=>suggest(section,{1:section}));
    ['كيلو','جرام','كوب','قطعة'].forEach(unit=>suggest(unit,{4:unit}));
  }
  if(id===41){
    ['تلاجة','فريزر','دولاب'].forEach(place=>suggest(place,{1:place}));
    suggest('الصلاحية مش مسجلة',{2:'غير مسجل'});
    suggest('قطعة واحدة',{3:'1'});
  }
  if(id===143){
    suggest('النهارده',{0:today()});
    repeated(1,'باسم ');
  }
  if(id===222) suggest('الشهر الحالي',{0:today().slice(0,7)});
  if(id===421 && meters){
    repeated(0,'عداد ',meters);
    suggest('قراءة النهارده',{1:today()});
  }
  if(id===581){
    repeated(0,'موعد ');
    suggest('النهارده',{1:today()});
  }
  if(id===847) suggest('بند '+(previous.length+1),{0:'بند '+(previous.length+1)});
  return buttons.length ? <div className="row-shortcuts">{buttons}</div> : null;
}
