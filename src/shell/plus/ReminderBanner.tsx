import React from 'react';
import { Alarm,startReminders } from './reminderStore';
export function ReminderBanner(){
  const [due,update]=React.useState<Alarm[]>([]);
  React.useEffect(()=>startReminders(events=>update(last=>[...events,...last].slice(0,50))),[]);
  if(!due.length)return null;
  return <aside role="status" className="seb-reminder-banner" dir="rtl">
    <strong>تذكيرات للمراجعة</strong>
    {due.map(a=><p key={a.uid+a.at}><a href={'#/tool/'+a.id} onClick={()=>update(rows=>rows.filter(r=>r!==a))}>{a.label}</a> · <bdi>{a.at.replace('T',' ')}</bdi></p>)}
    <button className="seb-btn" type="button" onClick={()=>update([])}>إغلاق التذكيرات</button>
  </aside>;
}
