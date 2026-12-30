import React, { useState } from 'react';
import { run } from '../tool-engine.mjs';
import { writeRows } from '../editRows.mjs';

const days = ['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
const menu = ['فراخ وبطاطس','كشري','ملوخية ورز','مكرونة بالصلصة','سمك وسلطة','عدس وعيش','كفتة وخضار'];
const chores = [['ترتيب الصالة','10','3'],['مسح الأرض','15','2'],['تنظيف الحمام','15','2'],['تنظيف المطبخ','20','2']];
const goods = [
  ['خضار','طماطم','كيلو'],['خضار','بطاطس','كيلو'],['خضار','خيار','كيلو'],
  ['بقالة','رز','كيلو'],['بقالة','لبن','لتر'],['بقالة','مكرونة','كيس'],['بقالة','زيت','لتر'],
];
const titles:Record<number,string> = {
  1:'اقترحي منيو أسبوع', 82:'اختاري مشترياتك', 341:'جدول تنظيف سريع',
  321:'وزّعي المهام بالأسماء', 123:'احسبي الباقي من إجمالي المصاريف',
};
type Fields = Record<string,string>;
export function DailyStart({id,apply}:{id:number;apply:(fields:Fields)=>void}) {
  const [chosen,setChosen] = useState<number[]>([]);
  const [names,setNames] = useState('');
  const [income,setIncome] = useState('');
  const [total,setTotal] = useState('');
  const [minutes,setMinutes] = useState(30);
  const [offset,setOffset] = useState(0);
  const [open,setOpen] = useState(false);
  const people = names.split(/[,،\n]/).map(s=>s.trim()).filter(Boolean);
  const ready = id===321 ? people.length>=2 : id===82 ? chosen.length>0 : id===123 ? income.trim() && total.trim() : true;
  function fields():Fields {
    switch(id) {
      case 1: return {favorites:menu.join('\n'),plan:days.map((_,i)=>menu[(i+offset)%7]).join('\n')};
      case 341: return {tasks:writeRows(chores),days:writeRows(days.map(d=>[d,minutes]))};
      case 321: return {week:'1',people:people.join('\n'),tasks:writeRows(chores.map(([task,time,count])=>[task,count,time]))};
      case 82: {
        const list = chosen.map(i=>goods[i]);
        return {stores:writeRows([['خضار','السوق'],['بقالة','السوبرماركت']].filter(([group])=>list.some(row=>row[0]===group))),
          list:writeRows(list.map(([group,name,unit])=>[group,name,1,unit]))};
      }
      default: return {income,items:writeRows([['إجمالي المصاريف',total]])};
    }
  }
  let lines:string[] = [], error = '';
  const data = fields();
  if(open && id===321 && people.length>0 && !ready) error='ضيفي اسم تاني عشان نقسّم المهام.';
  if(open && ready){
    try { lines = run(id,data); } catch(e:any) { error=e.message; }
  }
  return <details className="daily-start" onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary>{titles[id]} <span aria-hidden="true">{open ? "−" : "+"}</span></summary>
    {open && <>
      {id===1 && <button type="button" className="seb-btn" onClick={()=>setOffset((offset+1)%7)}>غيّري ترتيب الأكلات</button>}
      {id===341 && <div>فاضية كام دقيقة كل يوم؟
        <div className="seb-actions">{[15,30,45].map(n=><button type="button" key={n} className="seb-btn" aria-pressed={minutes===n} onClick={()=>setMinutes(n)}>{n} دقيقة</button>)}</div>
      </div>}
      {id===321 && <label className="set-field">اكتبي اسمين أو أكتر من اللي وافقوا يساعدوا، وبينهم فاصلة
        <input value={names} placeholder="منى، سارة" onChange={e=>setNames(e.target.value)}/>
      </label>}
      {id===82 && <>اختاري الأصناف وراجعي الكميات المقترحة. اضغطي تاني لإلغاء الصنف.
        <div className="seb-actions">{goods.map(([,name],i)=><button type="button" className="seb-btn" key={name} aria-pressed={chosen.includes(i)}
          onClick={()=>setChosen(chosen.includes(i)?chosen.filter(j=>j!==i):[...chosen,i])}>{name}</button>)}</div>
      </>}
      {id===123 && <>
        <label className="set-field">معاكي كام للشهر؟<input inputMode="decimal" value={income} onChange={e=>setIncome(e.target.value)}/></label>
        <label className="set-field">هتصرفي كام في الشهر كله؟<input inputMode="decimal" value={total} onChange={e=>setTotal(e.target.value)}/></label>
      </>}
      <div data-pilot-result={lines.length?true:undefined} aria-live="polite">{error || lines.map((line,i)=><p key={i}>{line}</p>)}</div>
      {lines.length>0 && <button type="button" className="seb-btn primary" onClick={()=>apply(data)}>استخدمي النتيجة وعدّلي التفاصيل</button>}
    </>}
  </details>;
}
