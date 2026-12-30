import {createServer} from 'vite';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {readFileSync} from 'node:fs';
import {definitions} from '../src/tool-engine.mjs';
const vite=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'});
try{
 const {RecurringList}=await vite.ssrLoadModule('/src/shell/tools/RecurringList.tsx');
 const forms=[];
 let total=0, rows=0, labels=0;
 for(const [,num] of readFileSync('src/shell/ToolPage.tsx','utf8').matchAll(/<RecurringList id=\{(\d+)\}/g)){
  const id=Number(num),def=definitions.find(d=>d.id===id);
  if(!def) throw Error('missing '+id);
  const values=Object.fromEntries(def.fields.map(([key,,value])=>[key,value]));
  const html=renderToStaticMarkup(React.createElement(RecurringList,{id,values,onChange:()=>{}}));
  if(html.includes('missing-field'))throw Error('Complete fixture blocked '+id);
  if(process.env.MOBILE_LAYOUT) forms.push(html);
  total++;
  for(const [li] of html.matchAll(/<li [^>]*data-row[^>]*>.*?<\/li>/gs)){
    rows++;
    const fields=li.match(/<(input|select) /g)?.length??0;
    const names=li.match(/class="rec-field" data-col="\d+"><label><span>[^<]+<\/span>/g)?.length??0;
    if(names!==fields)throw Error('label missing '+id);
    labels+=names;
  }
 }
 if(!total || !rows || !labels) throw Error('No list fixtures rendered');
 console.log({total,rows,labels});
 if(forms.length)await (await import("./test-mobile-lists.mjs")).mobileLists(forms);
}finally{await vite.close()}
