import React,{useRef,useEffect,useState} from 'react';
import { Attachment, download, Fields, makeAlbum, validateFile } from './mediaStore';
import { AlbumControls } from './AlbumControls';
import { mediaConfigs } from './mediaConfigs';

const PhotoReader=React.lazy(()=>import('./PhotoReader'));

function Preview({file,role,caption}:{file:Blob;role:string;caption:string}) {
  const [url,setUrl]=useState('');
  useEffect(()=>{const src=URL.createObjectURL(file);setUrl(src);return()=>URL.revokeObjectURL(src)},[file]);
  if (!url)return null;
  if(file.type.startsWith('audio/'))return <audio aria-label={role||caption} controls src={url} preload="metadata" onPlay={e=>{
    document.querySelectorAll('audio').forEach(a=>{if(a!==e.currentTarget)a.pause()});
  }}/>;
  if(file.type==='application/pdf')return <a href={url} download="document.pdf">تنزيل المستند الأصلي PDF</a>;
  return <a href={url} target="_blank" rel="noopener noreferrer"><img alt={caption} src={url} loading="lazy"/></a>;
}

export function Recorder({receive,busy,fail}:{receive:(file:Blob)=>void;busy:boolean;fail:(s:string)=>void}) {
  const ref=useRef<MediaRecorder>(),alive=useRef(false),timeout=useRef<number>();
  const [state,setState]=useState<'idle'|'asking'|'recording'>('idle');
  const release=()=>{window.clearTimeout(timeout.current);ref.current?.stream.getTracks().forEach(t=>t.stop());ref.current=undefined};
  useEffect(()=>{alive.current=true;return()=>{alive.current=false;release()}},[]);
  async function record(){
    if(ref.current?.state==='recording'){ref.current.stop();return}
    if(!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder){fail('التسجيل غير متاح هنا. اختاري ملفًا صوتيًا من الجهاز.');return}
    let stream:MediaStream|undefined;
    try {
      setState('asking');
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(!alive.current){stream.getTracks().forEach(t=>t.stop());return}
      const recorder=new MediaRecorder(stream);ref.current=recorder;
      const chunks:Blob[]=[];
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      recorder.onstop=()=>{
        if(!alive.current || ref.current!==recorder)return;
        release();setState('idle');
        receive(new Blob(chunks,{type:recorder.mimeType||chunks[0]?.type||'audio/webm'}));
      };
      recorder.onerror=()=>{release();if(alive.current){setState('idle');fail('توقف التسجيل. تحققي من الميكروفون.')}};
      recorder.start(500);setState('recording');
      timeout.current=window.setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},600000);
    } catch { stream?.getTracks().forEach(t=>t.stop());if(alive.current){setState('idle');fail('تعذّر فتح الميكروفون. يمكنكِ اختيار تسجيل من الجهاز.')} }
  }
  return <button type="button" className="seb-btn" disabled={state==='asking'||(busy&&state==='idle')} onClick={record}>{state==='recording'?'إيقاف التسجيل':state==='asking'?'انتظار إذن الميكروفون':'بدء التسجيل'}</button>;
}

const tunes=[new URL('./hum.mp3',import.meta.url).href,new URL('./moon.mp3',import.meta.url).href];
function AudioQueue({items,minutes}:{items:Attachment[];minutes:string}) {
  const [track,choose]=useState('own');
  const sequence=useRef(0);
  const [left,setLeft]=useState(0),[msg,setMsg]=useState('');
  const audio=useRef<HTMLAudioElement>(null),timer=useRef<number>(),url=useRef(''),idx=useRef(0),end=useRef(0);
  const stop=()=>{sequence.current++;end.current=0;clearInterval(timer.current);audio.current?.pause();if(url.current)URL.revokeObjectURL(url.current);url.current='';setLeft(0)};
  useEffect(()=>{const player=audio.current;return ()=>{player?.pause();stop()}},[items,minutes,track]);
  async function play(index:number) {
    if((track==="own"&&index>=items.length)||Date.now()>=end.current){stop();return}
    const a=audio.current;if(!a)return;
    if(url.current)URL.revokeObjectURL(url.current);
    idx.current=index;
    const version=++sequence.current;
    url.current='';
    try{
      const file=track==='own'?items[index].file:await fetch(tunes[track==='both'?index%2:Number(track)]).then(r=>{
        if(!r.ok)throw Error();
        return r.blob();
      });
      if(version!==sequence.current)return;
      if(Date.now()>=end.current){stop();return}
      a.dataset.playing=track==='own'?'own':String(track==='both'?index%2:Number(track));
      a.src=url.current=URL.createObjectURL(file);
      await a.play();
    }catch{if(version===sequence.current){stop();setMsg('تعذر التشغيل. حمّلي الصفحة مع اتصال بالإنترنت أول مرة.')}}
  }
  function start() {
    const n=Number(String(minutes||'').replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)));
    if(!Number.isInteger(n)||n<1||n>240){setMsg('اكتبي مدة التوقف من دقيقة إلى ٢٤٠ دقيقة.');return}
    stop();setMsg('');setLeft(n*60);
    end.current=Date.now()+n*60000;play(0);
    timer.current=window.setInterval(()=>{const remaining=Math.ceil((end.current-Date.now())/1000);if(remaining<=0)stop();else setLeft(remaining)},300);
  }
  return <div><audio ref={audio} onEnded={()=>play(idx.current+1)}/>
    <label className="set-field">اختاري ما تسمعينه<select data-tune value={track} onChange={e=>{stop();choose(e.target.value);setMsg('')}}>
      <option value="own">تسجيلاتي بترتيب الإضافة</option>
      <option value="0">نسمة ليل · ٢٤ ثانية</option>
      <option value="1">سكون · ٢٢ ثانية</option>
      <option value="both">التهليلتان بالتبادل</option>
    </select></label>
    <p>التهليلتان همهمة مولّدة بالذكاء الاصطناعي تتكرر لحد انتهاء المؤقت. اختاري الدقائق في أول الصفحة وأبقيها مفتوحة. تسجيلاتك تعمل مرة واحدة بالترتيب.</p>
    <button type="button" className="seb-btn" disabled={track==='own'&&!items.length} onClick={left?stop:start}>{left?'إيقاف القائمة':'تشغيل بالمؤقت'}</button>
    <span role="status">{left?' المتبقي '+left+' ثانية':msg}</span>
  </div>
}

export default function MediaPanel({id,values,onRestore,apply}:{id:number;values:Fields;apply:(v:Fields)=>void;onRestore:(v:Fields)=>void}) {
  const [keys,title,hint,kind='image']=mediaConfigs[id];
  const sound=kind==='audio', doc=kind==='document';
  const [items,setItems]=useState<Attachment[]>([]),[selected,pick]=useState(''),[caption,describe]=useState('');
  const [query,search]=useState(''),[busy,setBusy]=useState(false),[msg,say]=useState('');
  const roles=id===400?['قبل','بعد']:id===807?['تسجيل المحاولة','تلاوة مرجعية']:id===97?['فاتورة','ضمان']:[''];
  const [role,setRole]=useState(roles[0]);
  const rows=keys.split(' ').flatMap(key=>String(values[key]||'').split(id===8?/[,،]/:/\n/).map(line=>line.trim()).filter(Boolean));
  const chosen=rows.includes(selected)?selected:rows[0]||'';
  const tag=(line:string)=>line.split('|').map(c=>c.trim()).filter(Boolean).join(' · ');
  const dates=(s:string)=>s.match(/\d{4}-\d\d-\d\d/)?.[0]||'';
  const filtered=items.filter(item=>[item.key,item.caption,item.role].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  if([197,499,926,176,279,992,89].includes(id)) filtered.sort((a,b)=>dates(a.key).localeCompare(dates(b.key)));
  const alive=useRef(false);
  useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[]);
  async function add(files:Blob[]) {
    if(!files.length)return;
    if(items.length+files.length>60){say('حتى ٦٠ ملفًا في الألبوم.');return}
    setBusy(true);
    try {
      const incoming:Attachment[]=[];
      for(const file of files){
        await validateFile(file,kind);
        const label=caption.trim()||(!chosen&&file instanceof File?file.name:'');
        if(!chosen&&!label)throw Error('اختاري سطرًا أو اكتبي وصفًا للتسجيل أولًا.');
        incoming.push({file,caption:label,key:chosen,role});
      }
      if(alive.current){setItems(old=>[...old,...incoming]);describe('');search('');say('أُضيفت الملفات للشاشة. اختاري حفظ الألبوم للاحتفاظ بها.')}
    } catch(e:any){if(alive.current)say(e instanceof DOMException?'لم يُقرأ الملف. جرّبي ملفًا آخر.':e.message)}
    finally {if(alive.current)setBusy(false)}
  }
  const [voiceArmed,arm]=useState(false);
  useEffect(()=>{
    if(id!==442||!voiceArmed)return;
    const play=(e:CustomEvent)=>{
      const alarms=e.detail.filter(a=>a.id===442&&Date.now()-Date.parse(a.at)<60000);
      if(!alarms.length)return;
      const first=alarms[0];
      const idx=items.findIndex(v=>v.key.split('|')[1]?.trim()===first.at.slice(-5));
      if(idx===-1){say('حان موعد بدون تسجيل مطابق. راجعي الجدول.');return}
      const player=document.querySelectorAll<HTMLAudioElement>('[data-media="442"] [data-attachment] audio')[idx];
      if(player)player.play().catch(()=>say('حان الموعد. المتصفح منع التشغيل، شغّلي التسجيل يدويًا.'));
    };
    window.addEventListener('seb-due',play);
    return ()=>window.removeEventListener('seb-due',play);
  },[voiceArmed,items,id]);
  const accept=sound?'audio/*':'image/png,image/webp,image/jpeg'+(doc?',application/pdf':'');
  return <section className="seb-plus" data-media={id}>
    <h2>{title}</h2><p>{hint}</p>
    <p className="seb-note">{sound?'سجّلي حتى ١٠ دقائق أو اختاري ملفًا حتى ٢٠ ميجابايت. استخدمي تسجيلاتك بإذن أصحابها.':'صور PNG وJPEG وWebP '+(doc?'ومستندات PDF ':'')+'حتى ٨ ميجابايت لكل ملف. احجبي المعلومات الخاصة قبل الاختيار.'}</p>
    {rows.length>0&&<label className="set-field">السجل المرتبط وقت الإضافة<select value={chosen} onChange={e=>pick(e.target.value)}>
      {rows.map((s,i)=><option key={i} value={s}>{i+1}. {tag(s)}</option>)}
    </select></label>}
    {roles.length>1&&<label className="set-field">نوع الملف<select value={role} onChange={e=>setRole(e.target.value)}>{roles.map(k=><option key={k}>{k}</option>)}</select></label>}
    <label className="set-field">وصف المرفق<textarea rows={2} maxLength={1000} value={caption} onChange={e=>describe(e.target.value)}/></label>
    <label className="set-field">اختيار من الجهاز<input data-media-file type="file" multiple accept={accept} disabled={busy} onChange={e=>{void add(Array.from(e.target.files||[]));e.target.value=''}}/></label>
    {sound&&<Recorder receive={f=>add([f])} busy={busy} fail={say}/>}
    <p role="status">{busy?'جارٍ التحقق…':msg}</p>
    {id===442&&!!items.length&&<label><input type="checkbox" checked={voiceArmed} onChange={e=>{arm(e.target.checked);search('')}}/> تشغيل الرسالة عند حلول موعد مطابق للساعة المسجلة أدناه ما دامت هذه الشاشة مفتوحة. قد يمنع الجهاز التشغيل. جرّبي الصوت أولًا.</label>}
    {id===169&&<AudioQueue items={items} minutes={values.minutes}/>}
    {!!items.length&&<>
      <label className="set-field">بحث في الألبوم<input type="search" disabled={voiceArmed} value={query} onChange={e=>search(e.target.value)}/></label>
      <div className="seb-plus-grid">{filtered.map(item=>{
        const i=items.indexOf(item),label=item.caption||tag(item.key);
        return <article key={i} data-attachment>
          <strong>{item.role} {tag(item.key)}</strong>
          {item.caption&&<p>{item.caption}</p>}
          <Preview {...item} caption={label}/>
          {[8,203,363].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تحميل قارئ الصورة…</p>}>
            <PhotoReader id={id} file={item.file} values={values} apply={apply}/>
          </React.Suspense>}
          {item.key&&!rows.includes(item.key)&&<p>تغيّر السجل الأصلي. يظهر هنا وصفه وقت الإضافة.</p>}
          {chosen&&item.key!==chosen&&<button type="button" className="seb-btn" onClick={()=>setItems(items.map(v=>v===item?{...v,key:chosen}:v))}>ربط بالسطر المحدد</button>}
          <button type="button" className="seb-btn" onClick={()=>setItems(items.filter(v=>v!==item))}>إزالة المرفق {i+1}</button>
        </article>
      })}</div>
      {!filtered.length&&<p>لا توجد ملفات مطابقة.</p>}
      {[211,992,71,176,707,36].includes(id)&&filtered.length>0&&<button className="seb-btn primary" type="button" onClick={async()=>{
        try { download(await makeAlbum(title,filtered.map(item=>({...item,caption:[tag(item.key),item.caption].filter(Boolean).join(' · ')}))),'album-'+id+'.png'); }
        catch(e:any) {say(e.message)}
      }}>تنزيل ألبوم الصور الظاهرة</button>}
    </>}
    <AlbumControls id={id} inputs={values} count={items.length} disabled={busy} collect={async()=>items} restore={c=>{setItems(c.items);pick('');search('');describe('');say('');onRestore(c.inputs)}}/>
  </section>
}
