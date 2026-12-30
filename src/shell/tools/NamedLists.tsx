import React from 'react';

// Only tables whose identifiers are user-chosen labels, never official IDs.
// Each entry specifies the description column (zero based) and a short prefix.
type Spec=[number,string];
const tables:Record<number,Partial<Record<number,Spec>>>={};
function names(ids:number[],table:number,prefix:string,column=1){
  for(const id of ids)(tables[id]??={})[table]=[column,prefix];
}
names([91,97,101,108,160,237,343,387,389,391,392,393,394,395,398,401,406,410,417,420,605,608,615,620,622,626,725,999],1,'A');
names([329,332,342,366,387,391,392,393,394,395,615,623,828],2,'B');
names([311,621],1,'A',2);
names([631,640,666,965],1,'C');
names([631,640,666,965],2,'V');

export const descriptionColumn=(id:number,table:number)=>tables[id]?.[table]?.[0];

type Rows=string[][];
type Props={id:number;table:number;columns:[string,string,string[]?][];all:Rows[];save:(rows:Rows)=>void};
export function NameList({id,table,columns,all,save}:Props){
  const [text,setText]=React.useState('');
  const [error,setError]=React.useState('');
  const spec=tables[id]?.[table];
  if(!spec)return null;
  const [column,prefix]=spec;
  const existing=all[table-1];
  const names=text.split(/[\r\n،,]/).map(x=>x.trim()).filter(Boolean);
  function add(){
    if(!names.length||names.some(x=>x.includes('|')||x.includes('\t'))){
      setError('اكتبي كل اسم لوحده، من غير جداول أو علامة |.');
      return;
    }
    if(id===640 && existing.length+names.length>(table===1?10:12) ||
       id===608 && existing.length+names.length>7){
      setError(id===608?'مسموح لحد ٧ زيارات.':table===1?'مسموح لحد ١٠ معايير.':'مسموح لحد ١٢ قاعة.');
      return;
    }
    if(existing.length+names.length>300){
      setError('القايمة أطول من ٣٠٠ سطر.');
      return;
    }
    const seen=new Set(existing.map(row=>row[column]?.trim()));
    const used=new Set(all.flat(2).map(x=>x.trim().toUpperCase()));
    let n=1;
    const next:Rows=[];
    for(const name of names){
      if(seen.has(name)){
        setError('الاسم مكرر. ميّزي كل بند بوصف قصير عشان تعرفي تختاريه.');
        return;
      }
      seen.add(name);
      while(used.has(prefix+n))n++;
      const row=columns.map(()=>'');
      row[0]=prefix+n++;
      row[column]=name;
      next.push(row);
    }
    save([...existing,...next]);
    setText('');
    setError('');
  }
  return <details className="daily-start" data-names={table}>
    <summary>إضافة جماعية بترقيم تلقائي · {columns[column][0]} <span aria-hidden="true">＋</span></summary>
    <label className="set-field">{columns[column][0]}، كل بند في سطر أو بينهم فاصلة
      <textarea rows={3} value={text} onChange={e=>{setText(e.target.value);setError('')}}/>
    </label>
    <button type="button" className="seb-btn" disabled={!names.length} onClick={add}>إضافة البنود ({names.length})</button>
    {error && <p role="alert">{error}</p>}
  </details>;
}

const unknown:Record<number,string[]>={
  640:['مجهول'],631:['مجهول','لا','لا'],666:['مجهول','مجهول'],965:['مجهول']
};
export function ComparePairs({id,all,save}:Pick<Props,'id'|'all'|'save'>){
  if(!unknown[id])return null;
  const [criteria,options,scores]=all;
  const a=criteria.map(r=>r[0]?.trim()), b=options.map(r=>r[0]?.trim());
  if(!a.length||!b.length||a.includes('')||b.includes('')||
    new Set(a).size!==a.length||new Set(b).size!==b.length)return null;
  const key=(x:string,y:string)=>JSON.stringify([x,y]);
  const seen=new Set(scores.map(r=>key(r[0]?.trim(),r[1]?.trim())));
  if(a.length*b.length>300)return null;
  const missing=b.flatMap(x=>a.filter(y=>!seen.has(key(x,y))).map(y=>[x,y,...unknown[id]]));
  if(!missing.length||scores.length+missing.length>300)return null;
  return <div className="daily-start">
    <button type="button" className="seb-btn" data-pairs onClick={()=>save([...scores,...missing])}>
      جهّزي صفوف المقارنة الناقصة ({missing.length})
    </button>
    <p>هنكتب «مجهول» لحد ما تدخلي تقييمك. إجاباتك السابقة هتفضل زي ما هي.</p>
  </div>;
}
