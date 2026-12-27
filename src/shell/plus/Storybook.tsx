import React,{useState} from 'react';
import {tales,byReader} from './stories.mjs';
import {prepare,localDay,cell} from './shelf.mjs';
import {rows} from './household.mjs';
import type {ActionProps} from './Household';

export default function Storybook({values:v,apply}:ActionProps){
  const [age,setAge]=useState(''),[topic,choose]=useState(''),[picked,pick]=useState('');
  const [child,setChild]=useState(''),[date,setDate]=useState(()=>localDay()),[message,say]=useState('');
  const [large,grow]=useState(false);
  const stories=byReader(age,topic),story=stories.find(t=>t.title===picked)??stories[0];
  function record(){
    try{
      const name=cell(child,'اسم الطفل أو لقبه');
      if(!date)throw Error('اختاري تاريخ القراءة.');
      if(rows(v.rows).some(([d,t,n])=>d===date&&t===story.title&&n===name))throw Error('سبق تسجيل هذه القصة لهذا الطفل في هذا اليوم.');
      apply(prepare(307,v,'rows',[[date,story.title,name]]));say('سجّلنا قراءة «'+story.title+'» في جدول الليالي.');
    }catch(e){say((e as Error).message)}
  }
  return <section className="seb-plus" data-storybook>
    <h2>حكايات قبل النوم</h2>
    <p>ثماني حكايات عربية أصلية للقراءة مع طفلك. الأعمار مقترحة.</p>
    <div className="seb-plus-grid">
      <label className="set-field">سن القارئ<select value={age} onChange={e=>{setAge(e.target.value);pick('');say('')}}>
        <option value="">كل الأعمار</option>{Array.from({length:15},(_,i)=><option key={i+3}>{i+3}</option>)}</select></label>
      <label className="set-field">قيمة الحكاية<select value={topic} onChange={e=>{choose(e.target.value);pick('');say('')}}>
        <option value="">كل القيم</option>{[...new Set(tales.map(t=>t.value))].map(v=><option key={v}>{v}</option>)}</select></label>
    </div>
    {story?<><label className="set-field">اختاري الحكاية<select data-tale value={story.title} onChange={e=>{pick(e.target.value);say('')}}>{stories.map(t=><option key={t.title}>{t.title}</option>)}</select></label>
      <button className="seb-btn" type="button" aria-pressed={large} onClick={()=>grow(!large)}>{large?'حجم النص المعتاد':'تكبير النص'}</button>
      <article data-reading style={{width:'100%',maxWidth:'39rem',margin:'1rem auto',fontSize:large?'1.42rem':'1.12rem',lineHeight:2.1}}>
        <h3>{story.title}</h3><small>{story.value} · من {story.low} إلى {story.high} سنة</small>
        {story.text.map(p=><p key={p}>{p}</p>)}
      </article>
      <div className="seb-plus-grid">
        <label className="set-field">اسم القارئ أو لقبه<input maxLength={80} value={child} onChange={e=>setChild(e.target.value)}/></label>
        <label className="set-field">ليلة القراءة<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
      </div>
      <button className="seb-btn" type="button" onClick={record}>تسجيل الحكاية في جدول الليالي</button>
      <p role="status">{message}</p>
    </>:<p role="status">لا توجد حكاية تجمع الاختيارين. جرّبي سنًا مختلفًا أو كل القيم.</p>}
  </section>
}
