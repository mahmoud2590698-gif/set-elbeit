import {sharingFetch} from './sharing';
import React,{useEffect,useRef,useState} from 'react';
import {encode,reply} from './exchange.mjs';
type Credentials={invite:string;owner:string};
const storageKey=(id:string)=>'seb.menu.'+id;
const POLL_MS=5000;
export function boxFor(id:string):Credentials|null{
 try{return JSON.parse(sessionStorage.getItem(storageKey(id))||'null')}catch{return null}
}
async function api(body:object){
 const r=await sharingFetch('/api/menu',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)});
 if(!r.ok||!r.headers.get('content-type')?.includes('application/json')){
  throw Error(r.status===409?'سبق وصول طلب بهذا الرابط.':r.status===410?'انتهت القناة أو أُعيد تشغيل الخادم.':'تعذر الاتصال بقناة الطلبات. استخدمي رمز الرد عند الحاجة.');
 }
 return r.json();
}
export function Delivery({ticket:t,box,update,receive}:{ticket:any;box:Credentials|null;update:()=>void;receive:(s:string)=>void}){
 const [msg,say]=useState(''),[busy,set]=useState(false);
 const receiveRef=useRef(receive);receiveRef.current=receive;
 const ticketRef=useRef(t);ticketRef.current=t;
 async function readBox(manual:boolean){
  if(!box)return false;
  const data=await api({op:'read',...box});
  if(!data.items){
   if(manual)say('لم يصل طلب بعد.');
   return false;
  }
  const values=Object.fromEntries(data.items.map((n:number,i:number)=>['q'+i,n]));
  receiveRef.current('SEB1.'+encode(reply(ticketRef.current,values)));
  say('وصلت الكميات. راجعي الرد وأدرجيه قبل القفل.');
  return true;
 }
 async function act(){
  set(true);say('');
  try{
   if(!box){
    if(t.until<=Date.now()||t.until>Date.now()+604800000)throw Error('اختاري موعد قفل خلال الأيام السبعة القادمة.');
    const data=await api({op:'create',until:t.until,count:t.menu.length});
    sessionStorage.setItem(storageKey(t.ticket),JSON.stringify(data));update();say('انسخي الرابط المحدّث الآن.');
   }else await readBox(true);
  }catch(e){say((e as Error).message)}finally{set(false)}
 }
 useEffect(()=>{
  if(!box)return;
  let live=true,timer=0,got=false;
  async function tick(){
   if(!live||got)return;
   if(!document.hidden){
    try{got=await readBox(false)}catch{/* keep polling; the manual button still reports errors */}
   }
   if(live&&!got)timer=window.setTimeout(tick,POLL_MS);
  }
  timer=window.setTimeout(tick,POLL_MS);
  return ()=>{live=false;clearTimeout(timer)};
 },[box?.invite,box?.owner]);
 return <aside data-delivery><p>الاستقبال المباشر اختياري لطلب واحد. الخادم يحتفظ بالكميات حتى القفل خلال أسبوع كحد أقصى أو إعادة التشغيل. اتركي التبويب مفتوحًا وافحصي الطلب وأدرجيه قبل القفل. مفتاح الاستلام خاص بالتبويب.</p>
 <button type="button" disabled={busy} onClick={act}>{box?'فحص وصول الطلب':'تفعيل الاستقبال المباشر'}</button><p role="status">{msg}</p></aside>
}
export function SendOrder({ticket:t,fields}:{ticket:any;fields:Record<string,string>}){
 const [msg,say]=useState(''),[busy,set]=useState(false);
 const invite=new URLSearchParams(location.hash.split('?')[1]).get('box');
 if(!invite||!/^[a-f0-9]{48}$/.test(invite))return null;
 async function send(){
  set(true);
  try{
   const a:any=reply(t,fields);
   await api({op:'submit',invite,items:t.menu.map((_:unknown,i:number)=>a['q'+i])});
   say('وصل الطلب للخادم في انتظار مراجعة صاحبة المنيو. لا يوجد حجز مؤكد بعد.');
  }catch(e){say((e as Error).message)}finally{set(false)}
 }
 return <aside data-submit><p>ترسلي الكميات للخادم مرة واحدة حتى القفل. رمز الرد متاح كبديل.</p>
 <button type="button" disabled={busy} onClick={send}>إرسال الطلب مباشرة</button><p role="status">{msg}</p></aside>
}
