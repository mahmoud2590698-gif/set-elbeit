import React from 'react';
import { album, Attachment, Collection, download, Fields, makeAlbum } from './mediaStore';
import { run } from '../../tool-engine.mjs';
import './plus.css';

type Props = { id:number; inputs:Fields; count:number; collect:()=>Promise<Attachment[]>; restore:(c:Collection)=>void; disabled?:boolean };
export function AlbumControls({id,inputs,count,collect,restore,disabled}:Props) {
  const [msg,setMsg]=React.useState(''), [busy,setBusy]=React.useState(false);
  const current=React.useRef(inputs);
  current.current=inputs;
  React.useEffect(()=>{current.current=inputs;return ()=>{current.current=null}},[inputs]);
  async function act(action:'save'|'load'|'remove'|'export') {
    if(busy||disabled)return;
    setBusy(true);setMsg('');
    try {
      if (action==='remove') {
        if(!confirm('حذف الألبوم المحفوظ لهذه الأداة من المتصفح؟ ستظل النسخة المعروضة حتى تمسحي الشاشة.'))return;
        await album(id,'remove');
        setMsg('حُذفت النسخة المحلية من الألبوم.');
      } else if (action==='load') {
        const stored=await album(id,'load');
        if(!stored)throw Error('لا يوجد ألبوم محفوظ لهذه الأداة.');
        if(current.current!==inputs)throw Error('تغير النموذج. أعيدي المحاولة.');
        if(count&&!confirm('استبدال بيانات الشاشة بالألبوم المحفوظ؟'))return;
        restore(stored);setMsg('استُعيدت الملفات والبيانات المرتبطة بها.');
      } else {
        const items=await collect();
        if(!items.length)throw Error('اختاري ملفًا أولًا.');
        if (action==='export') {
          if(id===702)run(702,inputs);
          const blob=await makeAlbum(id===702?inputs.title:'ألبوم أعمالنا',items);
          download(blob,'set-elbeit-'+id+'.png');
          setMsg('نزلت صورة الألبوم على جهازك. راجعيها قبل المشاركة.');
        } else {
          const previous=await album(id,'load');
          if(current.current!==inputs)throw Error('تغير النموذج. أعيدي المحاولة.');
          if(previous&&!confirm('تحديث ألبوم هذه الأداة واستبدال النسخة السابقة؟'))return;
          await album(id,'save',{items,inputs});
          setMsg('تم حفظ الألبوم مع بياناته في هذا المتصفح.');
        }
      }
    } catch(e:any) {setMsg(e instanceof DOMException ? 'تعذّر الوصول للتخزين أو الملف. راجعي المساحة وصلاحيات المتصفح.' : e.message)}
    finally {setBusy(false)}
  }
  return <div className="seb-album-actions">
    <p className="seb-note">الحفظ اختياري وغير مشفّر على هذا الجهاز. تجنّبي الجهاز المشترك. الألبوم مستقل عن نسخ المدخلات النصية، وحذفه يتم من هنا.</p>
    <div className="seb-actions">
      <button type="button" className="seb-btn" disabled={busy||disabled||!count} onClick={()=>act('save')}>حفظ الألبوم مع البيانات</button>
      <button type="button" className="seb-btn" disabled={busy||disabled} onClick={()=>act('load')}>استعادة الألبوم</button>
      <button type="button" className="seb-btn" disabled={busy||disabled} onClick={()=>act('remove')}>حذف الألبوم المحفوظ</button>
      {id===702&&<button type="button" className="seb-btn primary" disabled={busy||disabled||!count} onClick={()=>act('export')}>تنزيل الكتالوج المصوّر</button>}
    </div>
    <p role="status">{busy?'لحظة من فضلك…':msg}</p>
  </div>;
}

export function NativeAlbum({id,values,urls,onChange,busy}:any) {
  async function collect(){
    const rows = String(values.items||'').split('\n').map(line=>line.split('|').map(c=>c.trim()));
    const codes=id===702?rows.map(row=>row[0]):Object.keys(urls.current);
    const items:Attachment[]=[];
    for(const key of codes) {
      const uri=urls.current[key];
      if(typeof uri!=='string'||!uri.startsWith('blob:'))continue;
      const row = rows.find(r=>r[0]===key);
      const caption=id===702 ? [row[1],row[2],'السعر '+row[3],row[4],key].join(' · ') : key;
      const file=await (await fetch(uri)).blob();
      items.push({key,file,caption,role:''});
    }
    return items;
  }
  function restore({items,inputs}:Collection){
    const next=Object.create(null);
    for(const item of items)next[item.key]=URL.createObjectURL(item.file);
    Object.values(urls.current as Record<string,string>).forEach(src=>URL.revokeObjectURL(src));
    urls.current=next;
    onChange({...inputs});
  }
  return <AlbumControls id={id} inputs={values} count={Object.keys(urls.current).length}
    disabled={busy} collect={collect} restore={restore}/>;
}
