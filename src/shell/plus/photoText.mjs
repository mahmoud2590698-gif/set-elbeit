import {western,rows,num} from './household.mjs';
import {run} from '../../tool-engine.mjs';
export const tidy=s=>western(s).replace(/[ً-ْـ\u200e\u200f\u202a-\u202e]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase();
const days=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const subjects=[
 ['رياضيات',/رياضيات|حساب|رياضه بحته|math/],['لغة عربية',/عربي|لغه عربيه|arabic/],
 ['علوم',/علوم|science/],['لغة إنجليزية',/انجل[يى]ز|انجليزي|english/],
 ['دراسات',/دراسات|تاريخ|جغرافيا|social/],['تربية دينية',/دين|قران/],
 ['رسم',/رسم|تربيه فنيه|art\b/],['رياضة',/تربيه رياضيه|العاب|رياضه$/],
 ['حاسب آلي',/حاسب|كمبيوتر|computer/],['فرنسية',/فرنس|french/],['سباحة',/سباحه|swimming/]
];
const gear=s=>s==='سباحة'?'منشفة، ملابس السباحة':s==='رسم'?'كراسة الرسم، ألوان':s==='رياضة'?'ملابس الرياضة':'كتاب '+s+'، كراسة '+s;
const period=/\b([01]?\d|2[0-3])\s*[:٫.]\s*([0-5]\d)\b/;
const hm=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
export function lessons(text,start,duration){
  const m=String(start||'').match(period),step=num(duration);
  if(!m||!Number.isInteger(step)||step<1||step>180)throw Error('راجعي وقت أول حصة ومدتها.');
  const first=+m[1]*60+ +m[2];
  const out=[],count={};
  let current='',unmatched=0;
  for(const raw of String(text).split('\n')){
    const s=tidy(raw);
    if(!s)continue;
    const ds=days.filter(d=>s.includes(tidy(d))||s.includes(tidy(d).replace('اثنين','اتنين')));
    if(ds.length>1)throw Error('ظهر أكثر من يوم في السطر نفسه. راجعي اتجاه الجدول واكتبي سطرًا لكل يوم.');
    if(ds.length)current=ds[0];
    if(!current){unmatched++;continue}
    const at=s.match(period);
    const matches=subjects.map(([name,re])=>({name,pos:s.search(re)})).filter(m=>m.pos>=0).sort((a,b)=>a.pos-b.pos);
    if(!matches.length){if(!ds.length||s.split(/\s+/).length>1)unmatched++;continue}
    let clock=at?+at[1]*60+ +at[2]:(count[current]??first);
    for(const {name}of matches){
      if(clock>=1440||out.length===60)throw Error('راجعي عدد الحصص والأوقات في اليوم الواحد.');
      out.push([current,name,hm(clock),gear(name)].join(' | '));clock+=step;
    }
    count[current]=clock;
  }
  if(!out.length)throw Error('لم أتعرف على اليوم والمادة. اكتبي مثل «الأحد رياضيات علوم» في سطر واحد.');
  return {schedule:out.join('\n'),unmatched};
}

export const ideas=[
 ['رز',/ارز|رز|\brice\b/,'أرز بالخضار','خضار'],
 ['خضار',/خضار|خضروات|vegetables?/,'حشوة خضار','خبز'],
 ['دجاج',/دجاج|فراخ|chicken/,'ساندوتش دجاج','خبز'],
 ['مكرونة',/مكرون|معكرون|pasta/,'سلطة المكرونة','خضار'],
 ['خبز',/عيش|خبز|bread/,'خبز محمص',''],
 ['جبنة',/جبن|cheese/,'توست بالجبنة','خبز'],
 ['بطاطس',/بطاطس|potato/,'أقراص بطاطس','جبنة'],
 ['عدس',/عدس|lentil/,'شوربة عدس بالخضار','خضار']
];
export const ingredients=s=>ideas.filter(([,re])=>re.test(tidy(s))).map(([name])=>name);
export function codes(s){
  const text=western(s).toUpperCase(),found=new Set();
  for(const m of text.matchAll(/\b(W\s*(?:30|40|60|95|H|X)|BX?|D[XL]?|I(?:110|150|200|X)|PX?)\b/g))found.add(m[1].replace(/\s/g,''));
  for(const [key,re]of [['BX',/DO NOT BLEACH|لا تستخدم.{0,5}مبيض/],['DX',/DO NOT TUMBLE DRY/],['WX',/DO NOT WASH/],['IX',/DO NOT IRON/],['PX',/DO NOT DRY CLEAN/],['WH',/HAND WASH/]])if(re.test(text))found.add(key);
  const wash=text.match(/(?:MACHINE WASH|WASH AT|يغسل على)\s*(?:AT\s*)?(30|40|60|95)\b/);
  if(wash)found.add('W'+wash[1]);
  return [...found];
}
export function applyScanned(id,v,lines,date=''){
  let fields={...v};
  if(id===203){
    const schedule=[...new Set([...(v.schedule||'').split('\n'),...lines.split('\n')].map(s=>s.trim()).filter(Boolean))].join('\n');
    fields={...v,asof:date||v.asof,schedule};
  }else if(id===8){
    const left=[...new Set((v.left||'').split(/[,،]/).concat(lines).map(s=>s.trim()).filter(Boolean))].join('، ');
    const existing=rows(v.ideas);
    const extra=ideas.filter(([name,,title])=>lines.includes(name)&&!existing.some(r=>r[0]===title)).map(([name,,title,other])=>[title,[name,other].filter(Boolean).join('، ')]);
    fields={...v,left,ideas:[...existing,...extra].map(r=>r.join(' | ')).join('\n')};
  }else{
    fields.codes=[...new Set([...(v.codes||'').split('\n'),...lines].map(s=>s.trim()).filter(Boolean))].join('\n');
  }
  run(id,fields);return fields;
}
export async function readPhoto(blob,language,status,signal){
  const path=new URL('./ocr-v7.0.0-1/',document.baseURI).href;
  const {default:engine}=await import(/* @vite-ignore */path+'engine.js');
  if(signal.aborted)return '';
  const reader=await engine.createWorker(language,1,{
    workerPath:path+'worker.js',corePath:path+'core.js',langPath:path,workerBlobURL:false,
    cacheMethod:'none',errorHandler:()=>{},logger:m=>{if(!signal.aborted&&m.status==='recognizing text')status(Math.round(m.progress*100))}
  });
  let timer,bitmap;
  try{
    if(signal.aborted)return '';
    bitmap=await createImageBitmap(blob);
    const canvas=document.createElement('canvas');
    const ratio=Math.min(2,2200/Math.max(bitmap.width,bitmap.height));
    canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
    const g=canvas.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,canvas.width,canvas.height);
    g.filter='grayscale(100%) contrast(130%)';g.drawImage(bitmap,0,0,canvas.width,canvas.height);
    await reader.setParameters({tessedit_pageseg_mode:'6',user_defined_dpi:'240'});
    const {data}=await Promise.race([
      reader.recognize(canvas),
      new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('انتهت مهلة القراءة.')),65000);
        signal.addEventListener('abort',()=>reject(Error('ألغيت القراءة.')),{once:true})})
    ]);
    return data.text.trim();
  }finally{clearTimeout(timer);bitmap?.close();await reader.terminate()}
}
