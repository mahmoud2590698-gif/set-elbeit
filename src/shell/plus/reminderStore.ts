import { nextTime, repeats, stamp } from './schedules.mjs';

export interface Alarm {
  uid:string; id:number; label:string; at:string; repeat:string; prayer?:string; standard?:boolean;
}
const KEY='seb.reminders.v1';
let volatile:Alarm[]|null=null;
const valid=(a:any)=>a&&Number.isInteger(a.id)&&typeof a.label==='string'&&typeof a.uid==='string'&&
  /^[\w-]{1,100}$/.test(a.uid)&&repeats.includes(a.repeat)&&/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(a.at)&&Number.isFinite(Date.parse(a.at));

export function readAlarms():Alarm[]{
  if(volatile!==null)return volatile;
  try {
    const data=JSON.parse(localStorage.getItem(KEY)||'[]');
    return Array.isArray(data)?data.filter(valid):[];
  }catch{return []}
}
function writeAlarms(items:Alarm[]){
  let persisted=true;
  try {
    if(items.length)localStorage.setItem(KEY,JSON.stringify(items));
    else localStorage.removeItem(KEY);
    volatile=null;
  }catch{volatile=items;persisted=false}
  window.dispatchEvent(new Event('seb-reminders-changed'));
  return persisted;
}
export function addAlarms(alarms:Alarm[]) {
  const current=readAlarms();
  for (const alarm of alarms) {
    if(!valid(alarm)||new Date(alarm.at)<=new Date())throw Error('اختاري موعدًا مستقبليًا صالحًا.');
    if(!current.some(a=>a.id===alarm.id&&a.at===alarm.at&&a.label===alarm.label&&a.repeat===alarm.repeat))current.push(alarm);
  }
  if(current.length>600)throw Error('لديكِ أكثر من ٦٠٠ تنبيه. احذفي المواعيد القديمة.');
  return writeAlarms(current);
}
export const cancelAlarm=(uid:string)=>writeAlarms(readAlarms().filter(a=>a.uid!==uid));

async function systemNotification(alarms:Alarm[]) {
  if(!('Notification' in window)||Notification.permission!=='granted')return;
  const text=alarms.length>1?'لديكِ '+alarms.length+' مواعيد للمراجعة':'لديكِ تذكير. افتحي الأداة للمراجعة.';
  const options={body:text,tag:'seb-'+alarms[0].uid,data:{tool:alarms[0].id}};
  try {
    const sw=await navigator.serviceWorker?.getRegistration();
    if(sw?.active)await sw.showNotification('ست البيت',options);
    else {
      const n=new Notification('ست البيت',options);
      n.onclick=()=>{window.focus();location.hash='/tool/'+alarms[0].id;n.close()};
    }
  } catch { /* The in-app message is always shown independently of system permission. */ }
}

export function startReminders(onDue:(v:Alarm[])=>void){
  let alive=true;
  function check(){
    if(!alive)return;
    const now=new Date(),current=readAlarms(), due=current.filter(a=>a.at<=stamp(now));
    if(!due.length)return;
    const remaining=current.filter(a=>a.at>stamp(now));
    for(const a of due){
      const at=nextTime(a.at,a.repeat,now);
      if(at)remaining.push({...a,at});
    }
    writeAlarms(remaining);
    onDue(due);
    window.dispatchEvent(new CustomEvent('seb-due',{detail:due}));
    void systemNotification(due);
  }
  const tick=()=>{
    if(navigator.locks)void navigator.locks.request('seb-reminder-tick',{ifAvailable:true},lock=>{if(lock)check()}).catch(check);
    else check();
  };
  tick();
  const timer=window.setInterval(tick,10000);
  document.addEventListener('visibilitychange',tick);
  window.addEventListener('pageshow',tick);
  return ()=>{alive=false;clearInterval(timer);document.removeEventListener('visibilitychange',tick);window.removeEventListener('pageshow',tick)};
}
