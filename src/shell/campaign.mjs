// One explicit opt-in per browser. No analytics requests, tool fields or ticket identifiers.
const key='seb.invite.v1';
const cairo=new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Cairo'});
export const day=(now=new Date())=>cairo.format(now);
const code=/^(EG|SA|AE|KW|QA|BH|OM)-(FB|IG|TT)-([SDMR])-([AB])$/;
const markers={S:'[data-out],.seb-output',D:'[data-daily]',M:'.seb-output',R:'[data-pilot-result]'};
const actions={S:'رتّبي طلبات السوق',D:'احسبي مصروف اليوم',M:'جهّزي منيو الأسبوع',R:'جهّزي قائمة رمضان'};
export function offer(id){
  const match=typeof id==='string'&&code.exec(id);
  if(!match)return null;
  const [,country,,task,variant]=match;
  const [title,path,file,egypt,saudi,gulf]=tasks[task];
  const copy=country==='EG'?egypt:country==='SA'?saudi:gulf;
  const note=task==='D'?(['BH','KW','OM'].includes(country)?' اختاري دقة ٣ خانات.':' اختاري دقة خانتين.'):'';
  return {id,title,route:'#/'+path,art:file.replace('.png','.webp'),head:copy[variant==='A'?0:1],
    tip:copy[2]+note,action:actions[task],marker:markers[task],dark:task==='D'||task==='M'};
}
export function clearInvite(){
  try{localStorage.removeItem(key);return true}catch{return false}
}
function save(r){
  try{localStorage.setItem(key,JSON.stringify(r));return r}catch{return null}
}
export function current(today=day()){
  try{
    const r=JSON.parse(localStorage.getItem(key)||'null');
    if(!r)return null;
    const age=(Date.parse(today)-Date.parse(r.start))/86400000;
    if(offer(r.id)&&/^\d{4}-\d\d-\d\d$/.test(r.start)&&Number.isInteger(age)&&age>=0&&age<=7&&
      /^[a-f0-9]{16}$/.test(r.ref)&&[1,2,3,4].includes(r.step)&&typeof r.back==='boolean')return r;
    clearInvite();
  }catch{}
  return null;
}
export function startInvite(id,consent,today=day()){
  if(!consent||!offer(id))return null;
  const prev=current(today);
  if(prev)return prev.id===id?prev:null;
  try{
    const ref=Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>v.toString(16).padStart(2,'0')).join('');
    return save({id,start:today,ref,step:1,back:false});
  }catch{return null}
}
export function advance(ref,route,action,today=day()){
  const r=current(today);
  if(!r||r.ref!==ref||route!==offer(r.id).route)return null;
  if(action==='open'&&r.step>=2&&(r.back||today===r.start))return r;
  if(action==='open'){r.step=Math.max(2,r.step);r.back ||= today>r.start}
  else if(action==='result'&&r.step===2)r.step=3;
  else if(action==='finish'&&r.step===3)r.step=4;
  else return r;
  return save(r);
}
export function line(r){
  return ['SEB1',r.id,r.start,r.ref,r.step,Number(r.back)].join('|');
}

const tasks={
 S:['السوق','tool/82','Market.png',['نازلة السوق؟','بتنسي طلبات؟','قسّمي طلباتك حسب المحلات. اكتبي القسم والمحل وبعدها الصنف وكميته ووحدته لنفس القسم.'],['طالعة للمقاضي؟','وش باقي من المقاضي؟','رتّبي المقاضي حسب المحلات. اكتبي القسم والمحل ثم الصنف وكميته ووحدته في نفس القسم.'],['رايحة للتسوّق؟','وش ناقص البيت؟','وزّعي مشترياتك على المحلات. اختاري لكل قسم محلًا وأضيفي الصنف وكميته ووحدته للقسم نفسه.']],
 D:['المصروف','tool/122','Daily.png',['الشهر لسه طويل؟','فاضل كام للنهارده؟','جرّبي بمبلغ افتراضي وعدد الأيام وشوفي نصيب كل يوم.'],['كم باقي إلى آخر الشهر؟','كيف توزعين المصروف؟','جرّبي مبلغًا افتراضيًا وعدد الأيام وشوفي توزيع المصروف.'],['كم مصروف اليوم؟','كيف يتوزع المبلغ حتى نهاية الشهر؟','جرّبي مبلغًا افتراضيًا وعدد الأيام وشوفي نصيب كل يوم.']],
 M:['منيو الأسبوع','tool/1','Menu.png',['هنطبخ إيه بكرة؟','محتارة في أكل الأسبوع؟','اكتبي أكلات البيت كل أكلة في سطر واختاري أكلة لكل يوم.'],['وش نطبخ بكرة؟','وش جدول طبخ الأسبوع؟','اكتبي أكلاتكم المفضلة كل أكلة في سطر واختاري لكل يوم وجبة.'],['ما وجبة الغد؟','كيف ترتبين وجبات الأسبوع؟','اكتبي كل أكلة في سطر ثم اختاري وجبة لكل يوم.']],
 R:['رمضان','ramadan','Ramadan.png',['محتارة في الفطار؟','إيه ناقص للسحور؟','اختاري الفطار والسحور وانسخي قايمة الناقص.'],['وش فطور اليوم؟','وش ناقص للسحور؟','اختاري الفطور والسحور وانسخي المقاضي.'],['ماذا نجهّز للفطور؟','ماذا ينقص السحور؟','اختاري الفطور والسحور وانسخي قائمة المشتريات.']]
};
