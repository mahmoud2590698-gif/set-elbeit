import React,{useMemo,useRef,useState} from 'react';
import {Callout,FileButton,Group} from './ui';
import {definitions} from './tool-engine.mjs';
import {cats} from './data';
import {buildCategoryIndex,decodeProfile,emptyProfile,encodeProfile,normalizeProfile,profileFill,relatedTools,transferCandidates,transferStructured,transferTargets} from './integration.mjs';
import {noticeFor} from './sensitive.mjs';
import {toolById} from './shell/registry';
const KEY='setelbeit.household.v1';
const index=buildCategoryIndex(cats);
// Safe-wording notice for sensitive categories. Show it next to every tool; it never depends on the user's input.
export function SensitiveNotice({id}:{id:number}){
 const notes=useMemo(()=>noticeFor(id,index),[id]);
 if(!notes.length)return null;
 return <div role="note">{notes.map((n:any)=><div key={n.domain} data-notice={n.domain}><Callout title={n.title}>{n.lines.map((l:string,i:number)=><p key={i}>{l}</p>)}<p><a href="#/legal">شروط الاستخدام وإخلاء المسؤولية الكامل</a></p></Callout></div>)}</div>;
}
// Household profile + related tools + send output to another tool. All explicit, local, editable.
export function IntegrationPanel({id,values,output,onValues,onOpen}:{id:number;values:Record<string,string>;output:string[];onValues:(v:Record<string,string>)=>void;onOpen:(id:number)=>void}){
 const [profile,setProfile]=useState<any>(emptyProfile()),[members,setMembers]=useState(''),[msg,setMsg]=useState(''),[target,setTarget]=useState(''),[preview,setPreview]=useState(''),[note,setNote]=useState('');
 const file=useRef<HTMLInputElement>(null);
 const def:any=definitions.find((d:any)=>d.id===id);
 const related=useMemo(()=>relatedTools(id,definitions,cats,24).filter((r:any)=>toolById(r.id)).slice(0,6),[id]);
 let fill:any={filled:[],skipped:[],values:{}};try{if(def)fill=profileFill(def,{...profile,members:members.split('\n').map((x:string)=>x.trim()).filter(Boolean)},values);}catch{/* typing in progress: the profile is validated on save and fill */}
 const cand=useMemo(()=>{const raw=transferCandidates(id,definitions,cats);return {related:raw.related.filter((n:number)=>toolById(n)),others:raw.others.filter((n:number)=>toolById(n))};},[id]);
 const targetDef:any=target?definitions.find((d:any)=>d.id===Number(target)):null;
 const targets=targetDef?transferTargets(targetDef):[];
 function commit(next:any,text:string){try{setProfile(normalizeProfile(next));setMsg(text);}catch(e:any){setMsg('لم يحفظ: '+e.message);}}
 function applyMembers(v:string){setMembers(v);}
 function build(){return {...profile,members:members.split('\n').map(s=>s.trim()).filter(Boolean)};}
 function save(){try{const p=normalizeProfile(build());setProfile(p);localStorage.setItem(KEY,encodeProfile(p));setMsg('حفظت ملف الأسرة على هذا المتصفح فقط، بلا تشفير أو مزامنة. احتفظي بنسخة JSON أيضًا.');}catch(e:any){setMsg('لم يحفظ: '+e.message);}}
 function load(){try{const s=localStorage.getItem(KEY);if(!s)throw new Error('لا ملف أسرة محفوظًا.');const p=decodeProfile(s);setProfile(p);setMembers(p.members.join('\n'));setMsg('استعدت ملف الأسرة.');}catch(e:any){setMsg('لم يحمل: '+e.message);}}
 function remove(){try{localStorage.removeItem(KEY);}catch{}setProfile(emptyProfile());setMembers('');setMsg('حذفت الملف من هذا المتصفح. النسخ التي نزلتيها باقية عندك.');}
 function exportJson(){try{const blob=new Blob([encodeProfile(build())],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='household-profile.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(e:any){setMsg('لم يصدّر: '+e.message);}}
 async function importJson(f?:File){if(!f)return;try{if(f.size>20000)throw new Error('الملف أكبر من 20 ك.ب.');const p=decodeProfile(await f.text());setProfile(p);setMembers(p.members.join('\n'));setMsg('استوردت الملف. راجعي الخانات.');}catch(e:any){setMsg('لم يستورد: '+e.message);}}
 function preparePreview(key:string){try{const f=targetDef.fields.find((x:any)=>x[0]===key);const r=transferStructured(output,f,'','replace');setPreview(r.text);setNote(`أضيف ${r.added} صف بـ${r.columns.length} أعمدة (${r.columns.join('، ')}).`+(r.blanks?` ${r.blanks} خانة فاضية تحتاج تكتبيها أنتِ.`:''));}catch(e:any){setPreview('');setNote('');setMsg(e.message);}}
 return <Group label="ربط الأدوات" heading="ملف الأسرة والأدوات المرتبطة">
  <Callout title="بيانات اختيارية">لا يرسل شيء ولا يحفظ إلا بضغطك على حفظ. الملف يملأ خانات فارغة فقط ولا يغير ما كتبتيه.</Callout>
  <label className="set-field">تاريخ اليوم YYYY-MM-DD<input aria-label="تاريخ اليوم" value={profile.today} onChange={e=>setProfile({...profile,today:e.target.value})} inputMode="numeric" dir="ltr"/></label>
  <label className="set-field">ميزانية الشهر (رقم)<input aria-label="ميزانية الشهر" value={profile.budget} onChange={e=>setProfile({...profile,budget:e.target.value})} inputMode="decimal" dir="ltr"/></label>
  <label className="set-field">أفراد الأسرة (اسم في كل سطر)<textarea aria-label="أفراد الأسرة" value={members} onChange={e=>applyMembers(e.target.value)} rows={3}/></label>
  <div className="set-actions"><FileButton onClick={save}>حفظ على هذا المتصفح</FileButton><FileButton onClick={load}>استعادة</FileButton><FileButton onClick={exportJson}>تنزيل JSON</FileButton><FileButton onClick={()=>file.current?.click()}>استيراد JSON</FileButton><FileButton onClick={remove}>حذف من المتصفح</FileButton></div>
  <input ref={file} type="file" accept="application/json" hidden onChange={e=>{importJson(e.target.files?.[0]);e.target.value='';}}/>
  {fill.filled.length>0&&<div className="set-actions"><FileButton variant="primary" onClick={()=>{try{const p=normalizeProfile(build());setProfile(p);const r=profileFill(def,p,values);onValues({...values,...r.values});setMsg('ملأت: '+r.filled.join('، '));}catch(e:any){setMsg('لم يملأ: '+e.message);}}}>املئي خانات هذه الأداة من الملف</FileButton></div>}
  {msg&&<div role="status" aria-live="polite"><Callout title="الحالة">{msg}</Callout></div>}
  {related.length>0&&<section><h3>أدوات مرتبطة</h3><ul className="seb-related-list">{related.map((r:any)=><li key={r.id}><FileButton onClick={()=>onOpen(r.id)}>{r.id} · {r.name}</FileButton> <span className="muted">{r.category}</span></li>)}</ul></section>}
  {output.length>0&&<section><h3>انقلي النتيجة إلى أداة أخرى</h3>
   <label className="set-field">الأداة الهدف<select aria-label="الأداة الهدف" value={target} onChange={e=>{setTarget(e.target.value);setPreview('');setNote('');}}><option value="">اختاري</option><optgroup label="أدوات مرتبطة">{cand.related.map((i:number)=><option key={i} value={i}>{i} · {index.get(i)?.name||'إضافة'}</option>)}</optgroup><optgroup label="كل الأدوات التي تقبل صفوفًا">{cand.others.map((i:number)=><option key={i} value={i}>{i} · {index.get(i)?.name||'إضافة'}</option>)}</optgroup></select></label>
   {targets.length>0&&<div className="set-actions">{targets.map((t:any)=><FileButton key={t.key} onClick={()=>preparePreview(t.key)}>أضيفي إلى: {t.label.split('|')[0]}</FileButton>)}</div>}
   {preview&&<><p role="status" className="muted">{note}</p><Callout title="معاينة قبل النقل. النص يتحول لصف بخط | ويحتاج مراجعتك.">{preview.split('\n').map((l,i)=><div key={i}>{l}</div>)}</Callout><p className="muted">افتحي الأداة الهدف ثم الصقي المعاينة في الخانة. لا ينتقل شيء تلقائيًا.</p><FileButton onClick={()=>navigator.clipboard?.writeText(preview).then(()=>setMsg('نسخت المعاينة.'),()=>setMsg('تعذر النسخ، حددي النص يدويًا.'))}>نسخ المعاينة</FileButton><FileButton onClick={()=>onOpen(Number(target))}>افتحي الأداة الهدف</FileButton></>}
  </section>}
 </Group>;
}
