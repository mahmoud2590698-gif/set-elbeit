import { readFileSync } from 'node:fs';
import { transformWithEsbuild } from 'vite';
import { definitions } from '../src/tool-engine.mjs';

// Read only the form field order from the two UI tables. Fill real controls
// with the public engine fixtures, never calling either example button.
async function config(file,end,variable) {
  const s=readFileSync(new URL('../src/shell/tools/'+file+'.tsx',import.meta.url),'utf8');
  const src=s.slice(s.indexOf('const AUD'),s.indexOf(end))+'\nexport default '+variable;
  const {code}=await transformWithEsbuild(src,file+'.tsx',{loader:'tsx',format:'esm'});
  return (await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).default;
}
export const lists=await config('RecurringList','const iso =','CFG');
export const scalars=await config('ScalarForm','export function ScalarForm','SCFG');
export const defaults=id=>Object.fromEntries(definitions.find(d=>d.id===id).fields.map(([key,,ex])=>[key,ex]));
export async function enter(page,id,patch={}) {
  const cf=lists[id],sc=scalars[id],values={...defaults(id),...patch};
  const keys=sc?sc.fields.map(([k])=>k):[...(!cf.noAsof?['asof']:[]),
    ...[cf.sc,cf.sc2,cf.sc3,cf.sc4,cf.sc5,cf.sc6,cf.sc7,cf.sc8,...(cf.scx||[])].filter(Boolean).map(x=>x.k)];
  const fields=sc?[]:['','2','3','4'].map(k=>({k,name:cf['f'+k]||(k===''?'rows':'')}));
  await page.evaluate(async ({keys,fields,values,id})=>{
    const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
    const tick=async()=>{await Promise.resolve();await Promise.resolve()};
    const put=async (el,v)=>{
      if(!el)throw Error(id+' field missing');
      const select=el.tagName==='SELECT';
      Object.getOwnPropertyDescriptor(select?HTMLSelectElement.prototype:HTMLInputElement.prototype,'value').set.call(el,String(v??''));
      el.dispatchEvent(new Event(select?'change':'input',{bubbles:true}));
      await tick();
    };
    const inputs=all('.seb-env input').filter(el=>!el.closest('li'));
    if(inputs.length!==keys.length)throw Error(id+' scalar field count');
    for(let i=0;i<keys.length;i++)await put(inputs[i],values[keys[i]]);
    for(const {k,name} of fields) {
      const btn=$('[data-add'+k+']');
      if(!btn?.offsetWidth||!name||!values[name])continue;
      for(const line of values[name].split('\n')) {
        const number=all('[data-row'+k+']').length;
        btn.click();await tick();
        const row=all('[data-row'+k+']')[number];
        if(!row)throw Error(id+' add failed in '+name);
        const controls=row.querySelectorAll('input,select');
        const cells=line.split('|').map(x=>x.trim());
        for(let j=0;j<cells.length;j++)await put(controls[j],cells[j]);
      }
    }
  },{keys,fields,values,id});
  return values;
}
