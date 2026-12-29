// Only explicitly selected fields travel in the URL fragment. A separate optional channel accepts quantities only.
// Treat every answer as untrusted until the owner has reviewed it.
import {rows,western,num,day} from './household.mjs';
import {run} from '../../tool-engine.mjs';
import {stamp} from './schedules.mjs';
export const titles={582:'استطلاع مواعيد الأسرة',635:'دعوة فرح',683:'طلب من المنيو',687:'تقييم بعد التسليم',731:'رأي عن طلب'};
const malformed=()=>{throw Error('راجعي بيانات الرابط أو الرد. الحقول المطلوبة لا تقبل سطرًا جديدًا أو الفاصل |.')};
const plain=(s,n=120)=>{
  if(typeof s!=='string'||!s.trim()||s.length>n||/[|\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(s))malformed();
  return s.trim();
};
const integer=(s,lo,hi)=>{
  if(!['string','number'].includes(typeof s)||!/^\d+$/.test(western(s))||num(s)<lo||num(s)>hi)malformed();
  return num(s);
};
const validTime=s=>{if(!/^\d{4}-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d$/.test(s)||day(s.slice(0,10),0)!==s.slice(0,10))malformed();return s};
const ref=s=>{if(typeof s!=='string'||!/^[-a-z0-9]{36}$/i.test(s))malformed();return s};
const stringify=rs=>rs.map(r=>r.join(' | ')).join('\n');
export function encode(obj){
  const bytes=new TextEncoder().encode(JSON.stringify(obj));
  if(bytes.length>5900)throw Error('المحتوى أكبر من حجم الرابط. اختصري التفاصيل.');
  return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
export function decode(text){
  if(!/^[A-Za-z0-9_-]{1,8000}$/.test(text))malformed();
  try{return JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(Uint8Array.from(atob(text.replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0))))}
  catch{malformed()}
}
export function safeTicket(o){
  if(!o||o.v!==1||!Number.isInteger(o.tool)||!titles[o.tool])malformed();
  const t={v:1,tool:o.tool,ticket:ref(o.ticket),to:plain(o.to,64)};
  switch(t.tool){
    case 635:
      return {...t,title:plain(o.title,100),when:validTime(plain(o.when)),place:plain(o.place,180)};
    case 582:{
      if(!Array.isArray(o.choices)||!o.choices.length||o.choices.length>12)malformed();
      const choices=o.choices.map(s=>{if(!Array.isArray(s)||s.length!==4)malformed();return s.map(x=>plain(x,42))});
      const zone=plain(o.zone,60);
      if(new Set(choices.map(c=>c[0])).size!==choices.length)malformed();
      for(const [,d,a,b]of choices){validTime(d+'T'+a);validTime(d+'T'+b);if(b<=a)malformed()}
      return {...t,choices,zone};
    }
    case 683:{
      const title=plain(o.title,100),when=validTime(plain(o.when));
      if(!Array.isArray(o.menu)||!o.menu.length||o.menu.length>30||!Number.isFinite(o.until))malformed();
      const menu=o.menu.map(s=>{
        if(!Array.isArray(s)||s.length!==3)malformed();
        const [id,name,price]=s.map(v=>plain(v,100));
        if(!/^[-a-zA-Z0-9_]{1,20}$/.test(id)||!/^\d{1,7}(\.\d{1,2})?$/.test(western(price))||num(price)>1e6)malformed();
        return [id,name,price];
      });
      if(new Set(menu.map(r=>r[0])).size!==menu.length)malformed();
      return {...t,menu,title,when,until:o.until,zone:plain(o.zone,60)};
    }
    default:return {...t,order:plain(o.order,60)};
  }
}
export function namesFor(id,v){
  if(id===635)return rows(v.rows).map(r=>r[0]);
  if(id===582)return (v.people||'').split('\n').map(s=>s.trim()).filter(Boolean);
  return [v.sendTo||''];
}
export function draftTicket(id,v,who,uuid=crypto.randomUUID()){
  const t={v:1,tool:id,ticket:uuid,to:who};
  if([635,582].includes(id)&&namesFor(id,v).filter(n=>n===who).length!==1)throw Error('اختاري مستلمًا واحدًا باسم مميز.');
  switch(id){
    case 635:run(id,v);Object.assign(t,{title:v.partyTitle,when:v.partyDate,place:v.partyPlace});break;
    case 582:
      run(id,{...v,votes:v.votes?.trim()||'لا ردود'});
      Object.assign(t,{zone:v.timezone,choices:rows(v.slots)});break;
    case 683:{
      const m=rows(v.menu);
      for(const r of m){if(r.length!==4)malformed();integer(r[3],1,1000)}
      Object.assign(t,{title:v.week,menu:m.map(r=>r.slice(0,3)),when:v.cutoff,zone:Intl.DateTimeFormat().resolvedOptions().timeZone,until:Date.parse(v.cutoff)+60000});break;
    }
    default:t.order=v.orderRef;
  }
  return safeTicket(t);
}
export function inbox(v){
  try{
    const all=JSON.parse(v.tickets||'[]');
    if(!Array.isArray(all)||all.length>500)malformed();
    return all.map(x=>({ticket:safeTicket(x.ticket),done:x.done===true}));
  }catch{throw Error('تعذرت قراءة قائمة الروابط. راجعي ملف المسودة.')}
}
export function issue(id,v,who,now=new Date()){
  const ticket=draftTicket(id,v,who),list=inbox(v);
  if(id===683&&+now>=ticket.until)throw Error('انتهى موعد استقبال الطلبات.');
  encode(ticket);
  if(list.length>=500)throw Error('وصلتِ لحد الروابط في السجل.');
  const prev=list.filter(x=>x.ticket.to!==who||x.ticket.order!==ticket.order||x.done);
  return {ticket,values:{...v,tickets:JSON.stringify([...prev,{ticket,done:false}])}};
}
export function reply(t,fields,now=new Date()){
  const o={v:1,ticket:ref(t.ticket),tool:t.tool};
  if(!fields||Array.isArray(fields))malformed();
  switch(t.tool){
    case 635:
      if(!['سيحضر','لا'].includes(fields.answer))malformed();
      return {...o,answer:fields.answer,count:fields.answer==='لا'?0:integer(fields.count,0,20)};
    case 582:{
      const answers=t.choices.map((s,i)=>fields['v'+i]);
      if(!answers.every(a=>['نعم','لا','ربما'].includes(a)))throw Error('اختاري إجابة لكل موعد.');
      return {...o,...Object.fromEntries(answers.map((a,i)=>['v'+i,a]))};
    }
    case 683:{
      if(+now>=t.until)throw Error('انتهى موعد استقبال الطلبات.');
      const pairs=t.menu.map((r,i)=>['q'+i,integer(fields['q'+i]??0,0,1000)]);
      if(!pairs.some(r=>r[1]))throw Error('اختاري كمية واحدة على الأقل.');
      return {...o,...Object.fromEntries(pairs)};
    }
    case 687:return {...o,score:integer(fields.score,1,5),words:plain(fields.words,500)};
    case 731:return {...o,words:plain(fields.words,500)};
    default:malformed();
  }
}
export function review(id,v,code,now=new Date()){
  if(!code.trim().startsWith('SEB1.'))malformed();
  const b=decode(code.trim().slice(5)),list=inbox(v);
  if(!b||b.v!==1||b.tool!==id)malformed();
  const entry=list.find(r=>r.ticket.ticket===b.ticket&&r.ticket.tool===id);
  if(!entry)throw Error('لم أجد طلب الرد هنا. تأكدي من الأداة واستعيدي المسودة التي فيها الرابط.');
  if(entry.done)throw Error('سبق تسجيل الرد لهذا الرابط.');
  const t=entry.ticket;
  if(encode(draftTicket(id,t.order?{...v,orderRef:t.order}:v,t.to,t.ticket))!==encode(t))throw Error('تغيّرت تفاصيل الدعوة أو الطلب. أنشئي رابطًا جديدًا.');
  const a=reply(t,b,now),next={...v},summary=[];
  const old=rows(v.rows);
  if(id===635){
    next.rows=stringify(old.map(r=>r[0]===t.to?[t.to,a.answer,a.count]:r));
    summary.push(t.to+' · '+a.answer+' · مرافقون '+a.count);
  }else if(id===582){
    const votes=rows(v.votes).filter(r=>r[0]!=='لا ردود'&&r[1]!==t.to);
    t.choices.forEach(([key],i)=>{votes.push([key,t.to,a['v'+i]]);summary.push(t.to+' · '+key+' · '+a['v'+i])});
    next.votes=stringify(votes);
  }else if(id===683){
    const items=t.menu.map(([key],i)=>a['q'+i]?key+':'+a['q'+i]:'').filter(Boolean).join(',');
    const when=stamp(now),order='R'+t.ticket.slice(0,12);
    const request=[order,when,'نشط',items];
    next.orders=stringify([...rows(v.orders),request]);next.asof=when;
    next['request-'+order]=t.to;
    summary.push(t.to+' · '+order+' · '+items+' · '+when);
  }else{
    if(id===687&&old.some(r=>r[0]===t.order))throw Error('يوجد تقييم مسجل لهذا الطلب من قبل.');
    if(id===731&&old.some(r=>r[1].endsWith(' · '+t.order)))throw Error('يوجد رأي مسجل لهذا الطلب من قبل.');
    const row=id===687?[t.order,a.score,a.words]:[stamp(now).slice(0,10),t.to+' · '+t.order,a.words];
    next.rows=stringify([...old,row]);summary.push(row.join(' · '));
  }
  const output=run(id,next);
  if(id===683)summary.push(...output.filter(l=>l.startsWith('R'+t.ticket.slice(0,12)+':')));
  entry.done=true;next.tickets=JSON.stringify(list);
  return {summary,values:next};
}
