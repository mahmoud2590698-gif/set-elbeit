import React, {useState} from 'react';
import {isoDay} from '../../tool-engine.mjs';

type Props={
  id:number; rows:string[][]; mid?:string; eventLabel?:string;
  eventDate:string; asof:string; append:(rows:string[][],date:string)=>void;
};

export function StepBatch({id,rows,mid,eventLabel,eventDate,asof,append}:Props){
  const [names,setNames]=useState('');
  const [detail,setDetail]=useState('');
  const [date,setDate]=useState('');
  const [error,setError]=useState('');
  const list=names.split(/[،,\n]/).map(x=>x.trim()).filter(Boolean);
  const chosen=eventDate||date;
  const items=list.map(name=>mid?[name,detail.trim(),chosen,'لا']:[name,chosen,'لا']);
  function add(){
    try{
      if(!items.length||mid&&!detail.trim())throw Error('كمّلي الأسماء والتفاصيل المشتركة.');
      if(items.length+rows.length>(id===612?200:100))throw Error('عدد السطور أكبر من سعة الأداة. قللي الأسماء.');
      if(items.some(item=>item.some(value=>value.includes('|'))))throw Error('شيلي علامة | من النص.');
      if(!chosen)throw Error('اختاري التاريخ المشترك.');
      if(eventLabel && isoDay(chosen)<isoDay(asof))throw Error('اختاري موعد من تاريخ اليوم أو بعده.');
      isoDay(chosen);
      const keys=[...rows,...items].map(row=>JSON.stringify(row.slice(0,-1).map(x=>x.trim())));
      if(new Set(keys.slice(rows.length)).size!==items.length || keys.slice(rows.length).some(k=>keys.slice(0,rows.length).includes(k)))
        throw Error('فيه بند مكرر بنفس الموعد والتفاصيل. راجعي الأسماء.');
      append(items,chosen);
      setNames('');setError('');
    }catch(e:any){setError(e.message)}
  }
  return <details className="daily-start" data-batch onChange={()=>setError('')}>
    <summary>ضيفي كذا بند بنفس الموعد <span aria-hidden="true">＋</span></summary>
    <label className="set-field">{id===215?'أسماء المشاريع':id===607?'أسماء العائلات':id===612?'أسماء الجيران':'البنود'}، كل واحد في سطر أو بينهم فاصلة
      <textarea rows={3} value={names} onChange={e=>setNames(e.target.value)}/>
    </label>
    {mid && <label className="set-field">{mid} لكل البنود
      <input value={detail} onChange={e=>setDetail(e.target.value)}/>
    </label>}
    {eventDate ? <p>{eventLabel} <bdi>{eventDate}</bdi> لكل البنود. تقدري تغيّري تاريخ كل بند بعد الإضافة.</p> :
      <label className="set-field">{eventLabel||'الموعد المشترك'}
        <input type="date" value={date} onChange={e=>setDate(e.target.value)}/>
      </label>}
    <button type="button" className="seb-btn primary" onClick={add}>إضافة البنود ({items.length})</button>
    {error && <p role="alert">{error}</p>}
  </details>;
}
