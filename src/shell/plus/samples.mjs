import {localDay} from './shelf.mjs';
import {western} from './household.mjs';
const fail=()=>{throw Error('راجعي نوع الملف والمنطقة والتاريخ والقيمة. يلزم اسم مختصر دون بيانات شخصية.')};
function label(x){
 if(typeof x!=='string'||!x.trim()||x.length>64||/[|<>\x00-\x1f\u202a-\u202e\u2066-\u2069]/.test(x))fail();
 return x.trim().replace(/ +/g,' ');
}
export function sample(id,raw){
 if(![116,915].includes(id)||raw?.id!==id||raw.version!==1||typeof raw.key!=='string'||!/^[-a-f0-9]{36}$/.test(raw.key))fail();
 const area=label(raw.area),item=label(raw.item),date=label(raw.date),q=western(raw.value);
 if(!/^\d{4}-\d\d-\d\d$/.test(date)||date>localDay()||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)fail();
 if(id===116?!/^\d{1,6}(\.\d\d?)?$/.test(q)||+q<=0:!/^\d{1,3}$/.test(q)||+q>600)fail();
 const time=id===915?label(raw.time):'';
 if(id===915&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))fail();
 return {version:1,id,key:String(raw.key),area,item,date,value:+q,time};
}
export function combine(id,items,add){
 const result=new Map(items.map(x=>[x.key,x]));
 for(const raw of add){
   const s=sample(id,raw),prev=result.get(s.key);
   if(prev&&JSON.stringify(prev)!==JSON.stringify(s))throw Error('رمز مشاركة مكرر ببيانات مختلفة.');
   result.set(s.key,s);
 }
 if(result.size>200)throw Error('الحد ٢٠٠ مشاركة.');
 return [...result.values()];
}
export function stats(id,items){
 const groups=new Map(),days=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
 for(const s of items){
  const group=[s.area,s.item,id===116?s.date:days[new Date(s.date).getUTCDay()]+' '+(s.time<'12:00'?'صباحًا':'بعد الظهر')].join(' • ');
  if(!groups.has(group))groups.set(group,[]);
  groups.get(group).push(s.value);
 }
 return Array.from(groups,([group,a])=>{
  a.sort((x,y)=>x-y);
  const n=a.length,mid=Math.floor(n/2);
  return {group,n,min:a[0],max:a[n-1],average:Math.round(a.reduce((s,x)=>s+Math.round(x*100),0)/n)/100,median:(a[mid]+a[Math.floor((n-1)/2)])/2};
 });
}
