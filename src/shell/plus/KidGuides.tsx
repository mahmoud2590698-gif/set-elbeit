import React,{useState} from 'react';
import {available,choresSource,guides,matchIngredients} from './kidGuides.mjs';
import {rows} from './household.mjs';
import {prepare} from './shelf.mjs';
import type {ActionProps} from './Household';

export default function KidGuides({id,values:v,apply}:ActionProps){
  const [message,say]=useState('');
  const {key,title,hint}=guides[id];
  const existing=new Set(rows(v[key]).map(r=>r[0]));
  const found=available(id,v);
  const newRows=found.map(([r])=>r).filter(r=>!existing.has(r[0]));
  function add(items:any[][]){
    try{
      if(id===324&&!rows(v.kids).length)throw Error('أضيفي اسمًا وعمرًا على الأقل في جدول الأطفال أولًا.');
      const list=id===303?items.map(r=>matchIngredients(v,r).row):items;
      const next=prepare(id,v,key,list,{},true);apply(next);
      say('أضفنا '+list.length+' إلى الجدول. راجعي اختياراتك والنتيجة قبل الحفظ.');
    }catch(e){say((e as Error).message)}
  }
  function detail(r:any[]){
    if(id===298)return 'من '+r[1]+' إلى '+r[2]+' سنة · '+r[3]+' د · عدد اللاعبين '+r[4]+' إلى '+r[5];
    if(id===304)return r[1]+' · من '+r[2]+' إلى '+r[3]+' سنة · '+r[4]+' د';
    if(id===305)return r[1]+' د · '+(r[3]==='نعم'?'تحتاج مساحة خالية':'من مكانك');
    if(id===319)return r[2]+' د · '+(r[1]==='الاتنين'?'مطر أو حر':r[1]);
    if(id===324)return 'من '+r[1]+' سنوات'+(r[2]==='نعم'?' · مع بالغ':'');
    const {missing}=matchIngredients(v,r);
    return missing.length?'ينقصك '+missing.join('، '):'كل المكونات مسجّلة';
  }
  return <section className="seb-plus" data-guides={id}>
    <h2>{title}</h2>
    <p>{hint}</p>
    {id===324&&<p>الأعمار في الجدول اقتراحات قابلة للتعديل، منها أفكار مستلهمة من <a href={choresSource} target="_blank" rel="noopener noreferrer">إرشادات الأكاديمية الأمريكية لطب الأطفال</a>.</p>}
    {!found.length?<p>لا توجد نتائج بهذه الشروط. راجعي الحقول أعلاه.</p>:<div className="seb-actions">
      <button type="button" className="seb-btn" data-add-guide disabled={!newRows.length} onClick={()=>add(newRows)}>
        {newRows.length?'إضافة كل المعروض غير المسجّل ('+newRows.length+')':'كل المعروض مسجّل'}
      </button>
    </div>}
    <p role="status">{message}</p>
    <div className="seb-plus-grid">{found.map(([r,how,source])=><article key={r[0]}>
      <h3>{r[0]}</h3>
      <p>{detail(r)}</p>
      {id===303&&<p><b>المكونات</b> {r[1]}</p>}
      <p>{how}</p>
      {id===303&&<p><b>التفسير</b> {r[3]}. <a href={source} target="_blank" rel="noopener noreferrer">مرجع التجربة</a></p>}
      {existing.has(r[0])?<p>مسجّل في الجدول</p>:<button type="button" className="seb-btn" onClick={()=>add([r])}>إضافة {r[0]}</button>}
    </article>)}</div>
  </section>
}
