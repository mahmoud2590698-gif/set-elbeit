import { editRows, writeRows } from './editRows.mjs';
import React from 'react';
export function HomeworkBoard({values,onChange}:any){
 const rows: string[][] = editRows(values.tasks, 5);
 function update(next:string[][]){onChange({...values,tasks:writeRows(next)})}
 function field(i:number,j:number,value:string){const next=rows.map((v:string[])=>[...v]);next[i][j]=value.replace(/[|\n\r]/g,' ');update(next)}
 return <div><label className="set-field">تاريخ المراجعة YYYY-MM-DD<input aria-label="تاريخ مراجعة الواجبات" placeholder="2026-11-23" value={values.asof||''} onChange={e=>onChange({...values,asof:e.target.value})}/></label><p>استخدمي أسماء مستعارة. علامة «اتعمل» تسجل تصريحك، لا إثبات تسليم للمدرسة. كل تعديل يزيل النتيجة القديمة حتى تعيدي الحساب.</p>{rows.map((row:string[],i:number)=><fieldset key={i} className="set-homework"><legend>واجب{i+1}</legend><div className="set-fields">{['اسم مستعار للطفل','المادة','المطلوب','تاريخ التسليم YYYY-MM-DD'].map((label,j)=><label className="set-field" key={label}>{label}<input aria-label={label+' واجب'+(i+1)} value={row[j]||''} onChange={e=>field(i,j,e.target.value)}/></label>)}</div><label className="set-check"><input type="checkbox" checked={row[4]==='تم'} onChange={e=>field(i,4,e.target.checked?'تم':'باق')}/>اتعمل</label><button onClick={()=>update(rows.filter((_:any,n:number)=>n!==i))}>حذف واجب{i+1}</button></fieldset>)}<button disabled={rows.length>=100} onClick={()=>update([...rows,['','','','','باق']])}>إضافة واجب</button></div>
}
