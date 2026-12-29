import {sharingFetch} from './sharing';
import React,{useEffect,useState} from 'react';
import {download} from './mediaStore';

type Album={ids:string[];invite:string;until:number;size:number};
const storage='seb.album.owner';
const errors:Record<number,string>={410:'انتهت الجلسة أو أُغلق الرابط.',413:'تجاوزت الصورة أو المجموعة السعة المتاحة.',429:'الخدمة مشغولة. انتظري قليلًا ثم أعيدي المحاولة.'};
async function api(action:string,key='',file?:Blob,id=''){
 const res=await sharingFetch('/api/album',{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(30000),
  headers:{'X-Action':action,'X-Key':key,'X-Photo':id,'Content-Type':file?'image/jpeg':'application/json'},body:file});
 if(!res.ok)throw Object.assign(Error(errors[res.status]||'تعذّر إتمام الطلب. راجعي الملف والخدمة.'),{status:res.status});
 return res;
}
function failure(e:unknown){return e instanceof Error&&/[ء-ي]/.test(e.message)?e.message:'تعذر الوصول إلى الألبوم. راجعي اتصالك.'}
async function convert(f:File){
 if(!['image/jpeg','image/png','image/webp'].includes(f.type)||!f.size||f.size>12*1024*1024)throw Error('اختاري صورة JPEG أو PNG أو WebP حتى ١٢ ميجابايت.');
 const image=await createImageBitmap(f);
 try{
  const scale=Math.min(1,1600/Math.max(image.width,image.height));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
  const ctx=canvas.getContext('2d')!;ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(image,0,0,canvas.width,canvas.height);
  return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('تعذّر تجهيز الصورة.')),'image/jpeg',.86));
 }finally{image.close()}
}
export function GuestUpload({invite}:{invite:string}){
 const [files,pick]=useState<File[]>([]),[ok,consent]=useState(false),[busy,lock]=useState(false),[msg,say]=useState('');
 async function upload(){
  if(!ok||busy||!files.length)return;
  lock(true);let sent=0,duplicates=0;
  try{
   for(const f of files){
    say('تجهيز صورة '+(sent+duplicates+1)+' من '+files.length);
    const answer=await (await api('upload',invite,await convert(f))).json();
    if(answer.duplicate)duplicates++;else sent++;
   }
   say('وصلت '+sent+' صورة جديدة. المكررة '+duplicates+'.');pick([]);
  }catch(e){say('وصلت '+sent+' صورة جديدة. '+failure(e))}
  finally{lock(false);consent(false)}
 }
 return <main dir="rtl" style={{maxWidth:520,margin:'4vh auto',padding:20}}><section className="seb-plus" data-guest>
 <h1>شاركي صور الفرح</h1>
 <p>ارفعي صورًا تملكين إذن مشاركتها فقط. الرابط يتيح الإرسال دون مشاهدة الألبوم. تستلم صاحبة الألبوم نسخًا مضغوطة ويمكنها الاحتفاظ بها. تُحذف نسخ الخادم عند إنهاء الألبوم أو بعد ساعة من إنشائه وقد تضيع إن توقف الخادم.</p>
 <label className="set-field">حتى ١٠ صور في المرة • ١٢ ميجابايت للصورة<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} style={{maxWidth:'100%',minWidth:0}} onChange={e=>{
  const selected=Array.from(e.target.files||[]);e.target.value='';pick(selected.length<=10?selected:[]);consent(false);say(selected.length>10?'اختاري عشر صور كحد أقصى.':'')
 }}/></label>
 <p>{files.length} صور مختارة</p>
 <label><input type="checkbox" disabled={busy} checked={ok} onChange={e=>consent(e.target.checked)}/> لدي إذن أصحاب الصور وأوافق على إرسالها لصاحبة الألبوم.</label>
 <div className="seb-actions"><button type="button" className="seb-btn" disabled={busy||!ok||!files.length} onClick={upload}>إرسال الصور</button></div>
 <p role="status">{msg}</p></section></main>
}
function Photo({owner,id}:{owner:string;id:string}){
 const [url,set]=useState('');
 useEffect(()=>{
  let current=true,src='';
  api('photo',owner,undefined,id).then(r=>r.blob()).then(b=>{if(current){src=URL.createObjectURL(b);set(src)}}).catch(()=>{if(current)set('error')});
  return ()=>{current=false;if(src)URL.revokeObjectURL(src)}
 },[owner,id]);
 return url&&url!=='error'?<img alt="معاينة الصورة" src={url} style={{maxWidth:'100%',maxHeight:360}}/>:<p>{url?'تعذرت المعاينة':'تجهيز المعاينة…'}</p>
}
export default function WeddingAlbum(){
 const [ready,enable]=useState<boolean|null>(null),[owner,manage]=useState(()=>{try{return sessionStorage.getItem(storage)||''}catch{return ''}});
 const [album,show]=useState<Album|null>(null),[msg,say]=useState(''),[busy,lock]=useState(false),[selected,select]=useState('');
 useEffect(()=>{
  sharingFetch('/api/album',{method:'HEAD',credentials:'omit',redirect:'error',cache:'no-store'}).then(r=>enable(r.status===204&&r.headers.get('X-Album')==='1')).catch(()=>enable(false));
 },[]);
 function reset(){try{sessionStorage.removeItem(storage)}catch{}manage('');show(null);select('')}
 useEffect(()=>{
  if(!ready||!owner||busy)return;
  let live=true,timer:number;
  async function refresh(){
   try{
    const a=await (await api('list',owner)).json();
    if(live)show(a);
   }catch(e){if(live){if((e as any).status===410)reset();say(failure(e))}}
   finally{if(live)timer=window.setTimeout(refresh,10000)}
  }
  void refresh();return ()=>{live=false;clearTimeout(timer)};
 },[ready,owner,busy]);
 async function act(action:string,id=''){
  if(busy)return;
  if(['erase','remove'].includes(action)&&!confirm(action==='erase'?'مسح كل الصور وإلغاء الرابط نهائيًا؟':'مسح الصورة من الألبوم؟'))return;
  lock(true);say('');
  try{
   const res=await api(action,owner,undefined,id);
   if(action==='create'){
    const info=await res.json();manage(info.owner);
    try{sessionStorage.setItem(storage,info.owner)}catch{say('اتركي الصفحة مفتوحة كي لا تفقدي صلاحية الإدارة.')}
   }else if(action==='download')download(await res.blob(),'wedding-photos.zip');
   else if(action==='erase')reset();
   else{show(await res.json());select('')}
  }catch(e){say(failure(e));if((e as any).status===410)reset()}
  finally{lock(false)}
 }
 if(ready===null)return <section className="seb-plus" data-album-wait><h2>ألبوم الفرح المؤقت</h2><p role="status">جارٍ التحقق من خدمة الألبوم…</p></section>;
 if(!ready)return <section className="seb-plus" data-album-local><h2>ألبوم الفرح المؤقت</h2><p role="status">رفع صور الضيوف يحتاج خادمًا مستضافًا، وهو غير متاح على هذه النسخة. قائمة المتابعة المحلية أعلاه تعمل على جهازك.</p></section>;
 const url=album?.invite?location.origin+location.pathname+'#/album/'+album.invite:'';
 const button=(label:string,task:()=>void,disabled=false)=><button type="button" className="seb-btn" disabled={busy||disabled} onClick={task}>{label}</button>;
 return <section className="seb-plus" data-album><h2>ألبوم الفرح المؤقت</h2>
 <p>الحد ٦٠ صورة أو ٢٤ ميجابايت. احتفظي بهذا التبويب ونزّلي الصور قبل نهاية الساعة. تُحفظ الصور في ذاكرة الخادم وتُفقد عند إعادة تشغيله. لا ترسلي الرابط إلا لضيوفك.</p>
 {!owner?button('إنشاء رابط للضيوف',()=>act('create')):!album?<p>جارٍ تحميل الألبوم…</p>:<>
 <p>{album.ids.length} صورة • تنتهي الجلسة {new Date(album.until).toLocaleTimeString('ar-EG')}</p>
 {url?<><label className="set-field">رابط الرفع فقط<input data-invite readOnly value={url} dir="ltr" onFocus={e=>e.target.select()}/></label>
 <div className="seb-actions">{button('نسخ رابط الرفع',async()=>{try{await navigator.clipboard.writeText(url);say('نُسخ الرابط.')}catch{say('حددي الرابط وانسخيه يدويًا.')}})}
 {button('إيقاف استقبال الصور',()=>act('close'))}</div></>:<p>أُغلق الرفع. الصور متاحة للتنزيل حتى انتهاء الجلسة.</p>}
 <div className="seb-actions">{button('تحديث الصور',()=>act('list'))}{button('تنزيل الكل ZIP',()=>act('download'),!album.ids.length)}{button('مسح الألبوم',()=>act('erase'))}</div>
 {album.ids.map((id,i)=><article data-spot key={id}><div className="seb-actions">{button('عرض الصورة '+(i+1),()=>select(selected===id?'':id))}{button('حذف الصورة '+(i+1),()=>act('remove',id))}</div>{selected===id&&<Photo owner={owner} id={id}/>}</article>)}
 </>}
 <p role="status">{msg}</p></section>
}
