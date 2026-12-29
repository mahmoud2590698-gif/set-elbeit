import React from 'react';
import {shortList} from './timetables.mjs';
import { Alarm,startReminders } from './reminderStore';
import { HIDDEN_FOR_LAUNCH } from '../../hidden-launch.mjs';
export function ReminderBanner(){
  const [due,update]=React.useState<Alarm[]>([]);
  React.useEffect(()=>startReminders(events=>update(last=>[...events,...last].slice(0,50))),[]);
  if(!due.length)return null;
  return <aside role="status" className="seb-reminder-banner" dir="rtl">
    <strong>تذكيرات للمراجعة</strong>
    {due.some(a=>a.id===790&&a.standard===true)&&<div data-short-dhikr>{shortList.split('\n').map(s=>{
      const [text,count]=s.split('|');return <p key={text}>{text} · {count} مرة</p>;
    })}</div>}
    {due.map(a=><p key={a.uid+a.at}><a href={(a.id in HIDDEN_FOR_LAUNCH)?'#/tools':'#/tool/'+a.id} onClick={()=>update(rows=>rows.filter(r=>r!==a))}>{a.label}</a> · <bdi>{a.at.replace('T',' ')}</bdi></p>)}
    <button className="seb-btn" type="button" onClick={()=>update([])}>إغلاق التذكيرات</button>
  </aside>;
}
