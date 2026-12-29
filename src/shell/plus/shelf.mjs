import {run} from '../../tool-engine.mjs';
export function localDay(date=new Date()){
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
}
export function cell(value,label){
  const clean=value?.trim();
  if(!clean||/[|\r\n]/.test(clean)||clean.length>120)throw Error('راجعي '+label+' واكتبيه في سطر واحد دون فاصل الأعمدة.');
  return clean
}
// Append an explicit selection. Keep existing rows intact, including edited entries.
// "first" is for tables keyed by title (e.g. unique school situations).
export function shelfRows(text,items,first=false){
  const old=String(text??'').split('\n').filter(s=>s.trim());
  const signature=line=>line.split('|').map(x=>x.trim()).join('|');
  const known=new Set(old.map(signature));
  const titles=new Set(old.map(s=>s.split('|')[0].trim()));
  for(const row of items){
    const line=Array.isArray(row)?row.join(' | '):String(row);
    if(known.has(signature(line)))continue;
    const title=line.split('|')[0].trim();
    if(first&&titles.has(title))throw Error('«'+title+'» موجود بتفاصيل مختلفة. غيّري اسمه أو راجعي السطر المحفوظ أولًا.');
    old.push(line);known.add(signature(line));titles.add(title);
  }
  return old.join('\n');
}
export function prepare(id,values,key,items,overrides={},first=false){
  const result={...values,...overrides,[key]:shelfRows(values[key],items,first),referenceSource:String(id)};
  run(id,result);
  return result;
}
