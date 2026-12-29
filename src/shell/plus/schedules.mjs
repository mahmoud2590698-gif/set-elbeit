import {potSchedule} from './garden.mjs';
import {anniversaries,fastCalendar} from './lunar.mjs';
import {localEvent,shortList} from './timetables.mjs';
// Use local wall time for both on-device and imported reminders. Prepare
// proposals only after the parent calculator has accepted the inputs.
export const reminderIds=[46,74,103,154,176,194,200,203,213,236,282,299,325,333,337,353,386,409,414,422,426,441,442,443,446,447,477,503,510,519,532,583,588,597,601,612,616,664,675,762,765,770,781,787,789,790,824,902,921,925,961,962,964,966];
const digits=s=>String(s??'').replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/٫/g,'.');
const num=s=>Number(digits(s));
const pad=n=>String(n).padStart(2,'0');
export const stamp=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')+'T'+pad(d.getHours())+':'+pad(d.getMinutes());
const rows=v=>String(v||'').split('\n').filter(s=>s.trim()).map(s=>s.split('|').map(x=>x.trim()));
const weekdays=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
function futureWeekday(day,clock,now){
  const txt=s=>s.replace(/[أإآ]/g,'ا');
  const index=weekdays.map(txt).indexOf(txt(day));
  if (index<0)return '';
  const d=new Date(stamp(now).slice(0,10)+'T'+clock);
  d.setDate(d.getDate()+(7+index-now.getDay())%7);
  if(d<=now)d.setDate(d.getDate()+7);
  return stamp(d).slice(0,10);
}
export const repeats=['once','daily','weekly','monthly','yearly'];
export function nextTime(at,repeat,now=new Date()) {
  const date=new Date(at);
  if(!Number.isFinite(+date)||!repeats.includes(repeat))return '';
  if(date>now)return stamp(date);
  if(repeat==='once')return '';
  // Find the first future occurrence, skipping missing calendar dates just as RRULE does.
  const d=new Date(date);
  if(['daily','weekly'].includes(repeat)) {
    const step=repeat==='daily'?1:7;
    const n=Math.max(0,Math.floor((+now-+date)/(86400000*step))-1);
    d.setDate(date.getDate()+n*step);
    while(d<=now)d.setDate(d.getDate()+step);
  }else {
    const stride=repeat==='monthly'?1:12, day=date.getDate();
    let offset=Math.max(0,Math.floor(((now.getFullYear()-date.getFullYear())*12+now.getMonth()-date.getMonth())/stride));
    do {
      d.setDate(1);
      d.setFullYear(date.getFullYear(),date.getMonth()+offset*stride,day);
      offset++;
    }while(d<=now || d.getDate()!==day);
  }
  return stamp(d);
}
export function proposals(id,v,output,now=new Date()){
  const result=[],today=stamp(now).slice(0,10), rs=rows(v.rows);
  function add(label,day=today,time='09:00',repeat='once',days=0,minutes=0){
    const d=new Date(digits(day)+'T'+digits(time));
    if(!Number.isFinite(+d))return;
    d.setDate(d.getDate()+num(days));d.setMinutes(d.getMinutes()+num(minutes));
    if(!Number.isFinite(+d))return;
    const at=nextTime(stamp(d),repeat,now)||stamp(d);
    result.push({label:String(label).slice(0,180),at,repeat});
  }
  function inCity(label,date,time,zone,delay){
    try{
      const event=localEvent(date,time,zone);
      add(label,event.date,event.now,'once',0,delay);
    }catch{ /* invalid or unsupported zone must not be treated as device time */ }
  }
  const daily=(label,clock='09:00')=>add(label,today,clock,'daily');
  function weekly(label,weekday='الجمعة',time='09:00'){
    add(label,futureWeekday(weekday,time,now),time,'weekly');
  }
  const annual=(name,month,day='01')=>add(name,'2000-'+pad(num(month))+'-'+pad(num(day)),'09:00','yearly');
  const upcoming=(name,date,lead=0)=>{
    const raw=nextTime(date+'T09:00','yearly',now);
    if(raw)add(name,raw.slice(0,10),'09:00','yearly',-lead);
  };
  switch (id) {
    case 46: daily('مراجعة تواريخ الأكل القريب من الانتهاء'); break;
    case 74: for(const [date,iftar] of rs)inCity('الاستعداد للإفطار',date,iftar,v.sourceTable===v.rows?v.sourceZone:'',-num(v.lead));break;
    case 103: if(output.some(l=>l.includes('يعد عرضًا بحسب')))add('انخفاض سعر '+v.item, today,stamp(now).slice(11),'once',0,1);break;
    case 154: for(const line of output){
      const m=line.match(/^(\d{4}-\d\d): يقبض (.+)$/);
      if(!m)continue;
      if(m[1]===today.slice(0,7))add('تذكير جمعية · دور '+m[2],today,'09:00');
      else if(m[1]>today.slice(0,7))add('تذكير جمعية · دور '+m[2],m[1]+'-01','09:00');
    }break;
    case 176: add('صورة الشهر الجديد',today,'10:00','monthly'); break;
    case 194: for(const [item,days,done] of rows(v.items))if(done!=='نعم')add(item,v.start,'09:00','once',-num(days));break;
    case 200: for(const [name,units,use,lead] of rows(v.meds))add('مراجعة مخزون '+name,v.asof,'09:00','once',Math.floor(num(units)/num(use))-num(lead));break;
    case 203: daily('تجهيز جدول الغد','19:00');break;
    case 213: for(const [school,date,papers] of rows(v.schools))add(school+' · '+papers,date,'09:00','once',-1);break;
    case 236: for(const line of output) {
      const m=line.match(/^(.+?): استحقاق (\d{4}-\d\d-\d\d)/);
      if(m&&!line.includes('مغطى حسابيًا'))add(m[1],m[2],'09:00','once',-num(v.lead));
    } break;
    case 282: add('مراجعة القنوات والمقاطع الجديدة',today.slice(0,8)+'01','09:00','monthly');break;
    case 299: for(const [name,date] of rows(v.apps))add('مراجعة خصوصية '+name,date,'09:00','once',num(v.interval));break;
    case 325: for(const [task,owner,date,done] of rows(v.tasks))if(done!=='نعم')add(owner+' · '+task,date);break;
    case 333: case 409: for(const [name,month] of rows(v.tasks||v.rows))annual(name,month);break;
    case 337: for(const person of new Set(rows(v.tasks).map(t=>t[1])))weekly('شكر '+person);break;
    case 353: case 414: for(const [name,period,last] of rows(id===353?v.items:v.rows))add((id===353?'تنظيف ':'وقاية · ')+name,last,'09:00','once',num(period));break;
    case 386: annual('تبديل ملابس '+v.season, v.season==='شتاء'?10:4);break;
    case 422: for(const [item,date,,paid] of rows(v.bills))if(paid!=='نعم')add(item,date,'09:00','once',-1);break;
    case 426: {
      const last=rows(v.observations).at(-1);
      const days=output.join(' ').match(/يكافئ حسابيًا ([٠-٩٫.0-9]+)/)?.[1];
      if(last&&days)add('إعادة فحص الرصيد التقديري',last[0],'09:00','once',Math.max(0,Math.floor(num(days))-1));
      break;
    }
    case 441: for(const line of v.rows.split('\n').filter(x=>x.trim())) {
      const [who,name,,times]=line.split('|').map(s=>s.trim());
      for(const time of times.split(/[,،]/))daily([who,name,v['meal-'+line.trim()]].filter(Boolean).join(' · '),time.trim());
    }break;
    case 442: for(const [name,time]of rs)daily(name,time);break;
    case 443: for(const [name,date]of rows(v.meds))add(name,date,'09:00','once',-num(v.lead));break;
    case 446: for(const [name,time,done]of rs)if(done!=='نعم')add('مراجعة حالة '+name,v.asof,time);break;
    case 447: for(const [name,have,use]of rows(v.items))add(name,v.asof,'09:00','once',Math.floor(num(have)/num(use))-num(v.lead));break;
    case 477: for(const [person,days,date]of rs)add('اتصال · '+person,date,'10:00','once',days);break;
    case 503: case 510:
      for(const [name,last,interval] of rows(id===503?v.rows:v.checks)){
        if(last==='-')continue;
        const date=new Date(last+'T12:00');
        const day=date.getDate();date.setDate(1);date.setMonth(date.getMonth()+num(interval));
        date.setDate(Math.min(day,new Date(date.getFullYear(),date.getMonth()+1,0).getDate()));
        add(name,stamp(date).slice(0,10));
      }
      break;
    case 519: add('موعد متابعة شخصي',today.slice(0,8)+pad(num(v.day)),'09:00','monthly');break;
    case 532: for(const hour of ['09','13','17'])daily('مراجعة سجل المياه',hour+':00');break;
    case 583: for(const line of output){
      const match=line.match(/^(\S+) (\d\d:\d\d)-(\d\d:\d\d): (.+)/);
      if(match){weekly('بداية · '+match[4],match[1],match[2]);weekly('نهاية · '+match[4],match[1],match[3]);}
    } break;
    case 588: for(const [name,date]of rows(v.occ))add(name,date,'09:00','once',-7);break;
    case 597: for(const line of output)if(/^\d{4}-\d\d-\d\d:/.test(line))add(line.slice(12),line.slice(0,10));break;
    case 601: case 902: for(const line of output){
      const match=line.match(/^(.*?): .*?تحضير (\d{4}-\d\d-\d\d)/);
      if(match)add('تحضير · '+match[1],match[2]);
    }break;
    case 612: for(const [name,occasion,date,done]of rs)if(done!=='نعم')add(name+' · '+occasion,date);break;
    case 616: for(const [name,event,date,annual]of rows(v.items))annual==='نعم'?upcoming(name+' · '+event,date,1):add(name+' · '+event,date,'09:00','once',-1);break;
    case 664: weekly('تسجيل موقف إيجابي');break;
    case 675: for(const [name,date] of rs)upcoming(name,date,7);break;
    case 762: for(const [name,date,days]of rs){
      const mode=v['annual-'+name];
      if(!mode)add(name,date,'09:00','once',days);
      else try{
        for(const at of anniversaries(date,mode,v.asof>today?v.asof:today))add(name,at);
      }catch{}
    }break;
    case 765: add('مراجعة التجهيز للعيد',v.eid,'09:00','once',-1);break;
    case 770: daily('تذكير بالصدقة');break;
    case 781: for(const [name,time]of rows(v.times)){
      const imported=v.sourceTable===v.times&&v.sourceDay;
      inCity(name,imported||today,time,imported?v.sourceZone:'',-num(v.alert));
    }break;
    case 787:
      try {
        for(const e of fastCalendar(v.fastMonth||today.slice(0,7),num(v.adjust))){
          if(e.labels.length)add('مراجعة تقويم الغد · '+e.labels.join(' و'),e.date,'20:00','once',-1);
        }
      }catch{}
      break;
    case 789: weekly('سورة الكهف','الجمعة');break;
    case 790:
      if(v.prayerTimes){
        if(!/^\d{1,3}$/.test(digits(v.prayerDelay))||num(v.prayerDelay)>120)break;
        for(const [prayer,time] of rows(v.prayerTimes)){
          const before=result.length;
          inCity('الأذكار · '+prayer,v.prayerDay,time,v.prayerZone,num(v.prayerDelay));
          if(before<result.length)Object.assign(result.at(-1),{prayer,standard:v.adhkar===shortList});
        }
      }else if(v.remindAt)daily('الأذكار · '+v.prayer,v.remindAt);
      break;
    case 824: for(const [,name,date,,done]of rows(v.courses))if(done!=='نعم')add('عودة إلى '+name,date,'10:00','once',v.threshold);break;
    case 921: for(const [date,person,what]of rs)add(person+' · '+what,date,'09:00','once',-1);break;
    case 925: for(const [person,name,,date,done]of rs)if(done!=='نعم')add(person+' · '+name,date);break;
    case 961: for(const [pet,item,date,days]of rs)add(pet+' · '+item,date,'09:00','once',days);break;
    case 962: for(const item of new Set(rs.map(([,item,pet])=>pet+' · '+item)))daily(item);break;
    case 964: for(const [pet,item,,date]of rs)add(pet+' · '+item,date);break;
    case 966:
      if(output.length)for(const [name,date,days]of rs)add(name,date,'09:00','once',days);
      try{for(const {date,names}of potSchedule(v))if(names.length)add('فحص التربة · '+names.join('، '),date)}catch{}
      break;
  }
  return result;
}

const escapeText=s=>s.replace(/\\/g,'\\\\').replace(/[\r\n]+/g,'\\n').replace(/[,;]/g,c=>'\\'+c);
function fold(text) {
  const encode=new TextEncoder();let line='',bytes=0;
  for(const c of text) {
    const n=encode.encode(c).length;
    if(bytes+n>75){line+='\r\n ';bytes=1}
    line+=c;bytes+=n;
  }
  return line;
}
export function calendar(events,now=new Date()){
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Set Elbeit//Reminders//AR','CALSCALE:GREGORIAN'];
  for(const e of events) {
    if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(e.at)||!repeats.includes(e.repeat)||!Number.isFinite(Date.parse(e.at)))throw new Error('راجعي المواعيد.');
    lines.push('BEGIN:VEVENT','UID:'+e.uid+'@set-elbeit','DTSTAMP:'+now.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z'),
      'DTSTART:'+e.at.replace(/[-:]/g,'')+'00','DURATION:PT10M','SUMMARY:'+escapeText(e.label));
    if(e.repeat!=='once')lines.push('RRULE:FREQ='+e.repeat.toUpperCase());
    lines.push('BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:'+escapeText(e.label),'END:VALARM','END:VEVENT');
  }
  return [...lines,'END:VCALENDAR',''].map(fold).join('\r\n');
}
