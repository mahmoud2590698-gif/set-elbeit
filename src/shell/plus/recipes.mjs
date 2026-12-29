// No page scripts or HTML are executed. Only structured recipe fields and
// clearly headed lists are accepted; missing measurements are never guessed.
const clean=s=>String(s??'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
export function youtubeId(address) {
  let u;
  try{u=new URL(address)}catch{return null}
  if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
  const host=u.hostname.replace(/^(www|m|music)\./,'');
  const parts=u.pathname.split('/').filter(Boolean);
  const id=host==='youtu.be'?parts[0]:host==='youtube.com'?
    (parts[0]==='watch'?u.searchParams.get('v'):['shorts','embed','live'].includes(parts[0])?parts[1]:null):null;
  return /^[A-Za-z0-9_-]{11}$/.test(id||'')?id:null;
}
export function mins(iso=''){
  const m=String(iso).match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  return m?String(Math.ceil((Number(m[1]||0)*3600+Number(m[2]||0)*60+Number(m[3]||0))/60)||''):'';
}
function structured(item,depth=0){
  if(!item||depth>5)return;
  if(Array.isArray(item)){
    for(const x of item){const found=structured(x,depth+1);if(found)return found}
    return;
  }
  if(typeof item!=='object')return;
  if(!item.recipeIngredient)return structured(item['@graph']||item.mainEntity,depth+1);
  function instructions(row,d=0){
    if(d>6||!row)return [];
    if(typeof row==='string')return row.split('\n');
    if(Array.isArray(row))return row.flatMap(r=>instructions(r,d+1));
    return instructions(row.itemListElement||row.text||row.name,d+1);
  }
  return {title:clean(item.name),mins:mins(item.video?.duration),
    ings:instructions(item.recipeIngredient).map(clean),steps:instructions(item.recipeInstructions).map(clean)};
}
export function extractRecipe(source) {
  const text=String(source).trim();
  if(!text||text.length>500000)throw Error('استخدمي وصفًا أو ملفًا نصيًا حتى ٥٠٠ ألف حرف.');
  let data;
  if(/^[\[{]/.test(text)){
    try{data=structured(JSON.parse(text))}catch{throw Error('تعذرت قراءة ملف الوصفة.')}
  }
  if(!data){
    data={title:'',mins:'',ings:[],steps:[]};
    let mode='';
    for(const raw of text.split(/\r?\n/)){
      let line=clean(raw).replace(/^[•*#\-–—\s]+/,'').replace(/^\d{1,2}:\d\d(?::\d\d)?\s*/,'').trim();
      if(!line||/-->/.test(line)||/^\d+$/.test(line)||line==='WEBVTT')continue;
      const heading=line.match(/^(?:ال)?(مقادير|مكونات|المكوّنات|مكوّنات|طريقة(?:\s+ال(?:عمل|تحضير|طهي|إعداد))?|خطوات(?:\s+التحضير)?|تحضير|ingredients|instructions|method|steps)(?:\s*[:：\-]\s*|$)/i);
      if(heading){
        mode=/مقادير|مكونات|مكوّنات|ingredients/i.test(heading[1])?'ings':'steps';
        line=line.slice(heading[0].length);
        if(!line)continue;
      }
      if(/^(?:للمتابعة|تابع|اشترك|للاشتراك|روابط|https?:|follow|subscribe|@)/i.test(line)){mode='';continue}
      if(!mode){if(!data.title&&line.length<110)data.title=line;continue}
      if(mode==='steps')line=line.replace(/^[٠-٩0-9]+[.)\-]\s+/,'');
      for(const part of line.split(mode==='ings'?/[،؛]|,\s+/ : /[؛]|(?:\.\s+)(?=[^\d])/)){
        const item=part.trim().replace(/^[٠-٩0-9]+[.)\-]\s+/,'');
        if(item&&!data[mode].includes(item))data[mode].push(item);
      }
    }
  }
  const ings=data.ings.filter(Boolean),steps=data.steps.filter(Boolean);
  if(!ings.length||!steps.length)throw Error('لم أجد قسمين واضحين للمقادير والطريقة. راجعي وصف الفيديو أو أرفقي نصًا فيه العنوانان.');
  if(ings.length>60||steps.length>80||[...ings,...steps].some(x=>x.length>500))throw Error('اختصري الوصف إلى ٦٠ مقدارًا و٨٠ خطوة، كل سطر حتى ٥٠٠ حرف.');
  return {...data,ings:ings.join('\n'),steps:steps.join('\n')};
}
export async function readVideo(address,service,signal) {
  const id=youtubeId(address);
  if(!id)throw Error('أدخلي رابط فيديو YouTube صالحًا أو استوردي الوصف من ملف.');
  if(!service)throw Error('خدمة قراءة وصف يوتيوب غير مفعّلة على هذه النسخة. استخدمي الاستيراد النصي أدناه.');
  const url=new URL(service);
  if(url.protocol!=='https:')throw Error('عنوان خدمة الفيديو غير متاح.');
  url.searchParams.set('id',id);
  const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal});
  if(!res.ok)throw Error('تعذّرت قراءة الوصف. جرّبي ملف الوصفة أو النص.');
  const meta=await res.json();
  const recipe=extractRecipe(meta.description);
  return {...recipe,title:clean(meta.title)||recipe.title,mins:mins(meta.duration)||recipe.mins};
}
