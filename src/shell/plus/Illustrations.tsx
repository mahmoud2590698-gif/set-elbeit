import React,{useState} from 'react';
import {run} from '../../tool-engine.mjs';
import type {ActionProps} from './Household';

const recipes=[
  {name:'كرات التمر بالسمسم',mix:'معجون تمر منزوع النوى | 180\nرقائق شوفان جاهزة للأكل | 36\nسمسم محمص للتغطية | 24',
    steps:['زني معجون التمر والشوفان والسمسم كلًّا على حدة. ضعي السمسم في طبق مسطّح للتغطية.',
      'اعجني التمر بالشوفان حتى يتوزع. قسّمي الخليط بالتساوي وكوّري الحصص بين راحتيكِ.',
      'مرّري كل كرة في السمسم واضغطي برفق حتى يتماسك الغلاف. رتبي الكرات على طبق التقديم.']},
  {name:'كرات جوز الهند بالفانيليا',mix:'جوز هند مبشور ناعم | 120\nحليب مكثف محلى | 85\nفانيليا سائلة | 1\nجوز هند للتغطية | 24',
    steps:['زني جوز الهند، وافصلي كمية التغطية في طبق جانبي. جهزي الحليب المكثف والفانيليا.',
      'امزجي الفانيليا بالحليب وأضيفيه تدريجيًا لجوز الهند. قلّبي حتى يتماسك ثم قسّميه وكوّريه.',
      'دحرجي الكرات في جوز الهند الذي تركتِه جانبًا. رتبيها في طبقة واحدة وقدّميها.']}
];
function Desserts({values:v,apply}:ActionProps){
  const current=recipes.findIndex(r=>r.mix===v.ingredients&&v.base==='12');
  const [preview,setPreview]=useState<number|null>(null);
  const choice=preview??(current<0?0:current),recipe=recipes[choice];
  const inputs={...v,pieces:v.pieces?.trim()||'12',base:'12',ingredients:recipe.mix};
  let amounts:string[]=[],problem='';
  try{amounts=run(36,inputs)}catch(e){problem=(e as Error).message}
  function load(){
    if(v.ingredients?.trim()&&current!==choice&&!window.confirm('سيُستبدل جدول المقادير الحالي بمقادير الوصفة. هل تريدين المتابعة؟'))return;
    apply(inputs);setPreview(null);
  }
  return <section className="seb-plus" data-desserts>
    <h2>حلويات بلا فرن بالصور</h2>
    <div className="seb-actions">{recipes.map((r,i)=><button className="seb-btn" type="button" key={r.name} aria-pressed={choice===i} onClick={()=>setPreview(i)}>{r.name}</button>)}</div>
    <h3>{recipe.name}</h3>
    <p>عدّلي عدد القطع أعلى الصفحة لتغيير الأوزان. الوصفة الأصلية تعطي ١٢ قطعة. الصور توضيحية مولّدة، والوزن يشمل التغطية.</p>
    {problem?<p role="alert">{problem}</p>:<div aria-live="polite" data-measures><strong>{amounts[0]}</strong>
      <ul>{amounts.slice(1,-1).map(line=><li key={line}>{line}</li>)}</ul></div>}
    <button className="seb-btn" type="button" disabled={!!problem} onClick={load}>استخدام هذه المقادير في الحاسبة</button>
    {current===choice&&<p role="status">الوصفة موجودة في جدول المقادير.</p>}
    <div className="seb-plus-grid">{recipe.steps.map((step,i)=><article key={step}>
      <div style={{position:'relative',overflow:'hidden',borderRadius:12,aspectRatio:'240 / '+[238,218,258][i]}}>
        <img src="./recipes/date-coconut.webp" alt={recipe.name+'، '+['المكونات قبل الخلط','الخليط وتكوير الحصص','الشكل بعد التغطية'][i]} style={{position:'absolute',width:'200%',height:'auto',maxWidth:'none',maxHeight:'none',left:-choice*100+'%',top:-[0,240/218,461/258][i]*100+'%',borderRadius:0,objectFit:'cover'}}/>
      </div>
      <p><b>{i+1}.</b> {step}</p>
    </article>)}</div>
  </section>
}

const stitchNames=['سلسلة','حشو','نص عمود','عمود بلفة','عمود بلفتين'];
type Drawing={caption:string,loops:number,through?:number,base?:number,chain?:boolean};
function steps(index:number):Drawing[]{
  const done={caption:'تبقى حلقة واحدة على الإبرة. كرري في السلسلة التالية بنفس الشد.',loops:1,chain:true};
  if(index===0)return [
    {caption:'كوّني عقدة منزلقة واتركي حلقة تتحرك على الإبرة بدون شدّ زائد.',loops:1},
    {caption:'خذي لفة من خيط البكرة واسحبيها عبر الحلقة الموجودة على الإبرة.',loops:1,through:1},
    {...done,caption:'ستظهر حلقة متشابكة أسفل الإبرة. كرري السحب لتطول السلسلة، ولا تعدّي الحلقة الحيّة على الإبرة.'}
  ];
  const wraps=[0,0,1,1,2][index],n=wraps+2;
  const list:Drawing[]=[
    {caption:['','ابدئي بدون لفة.','خذي لفة واحدة.','خذي لفة واحدة.','خذي لفّتين.'][index]+' أدخلي الإبرة في السلسلة رقم '+(index+1)+' من ناحية الإبرة، المميزة بالإطار.',loops:wraps+1,base:index+1},
    {caption:'التقطي خيط البكرة واسحبي حلقة من السلسلة فقط. الآن على الإبرة '+n+' حلقات.',loops:n}
  ];
  for(let count=n;count>1;){
    const through=index===2?3:2;
    list.push({caption:'خذي لفة جديدة واسحبيها عبر '+(through===3?'الحلقات الثلاث معًا':'أول حلقتين فقط')+'، فيتبقى '+(count-through===0?'حلقة واحدة':(count-through+1)+' على الإبرة')+'.',loops:count,through});
    count-=through-1;
  }
  return [...list,done]
}

function Illustration({step:s}:{step:Drawing}){
  // The hook is on the left. Only the loops spanned by the arrow are worked.
  const end=50+36*(s.through||0);
  return <svg viewBox="0 0 268 148" role="img" aria-label={s.caption} style={{width:'100%',display:'block',background:'#fff8ed',borderRadius:12}} fill="none" strokeLinecap="round" strokeLinejoin="round">
    {s.chain&&[0,1,2,3].map(i=><path key={i} transform={'translate(66 '+(66+i*17)+')'} d="M0 0 Q-21 7 0 23 Q21 7 0 0" stroke="#11675f" strokeWidth="5"/>)}
    {s.base&&<g>{[1,2,3,4,5,6].map(i=><g key={i} transform={'translate('+(272-i*39)+' 106)'}>
      {i===s.base&&<rect x="-20" y="-19" width="40" height="38" rx="8" stroke="#a34524" strokeWidth="2.5" strokeDasharray="4 3"/>}
      <path d="M-21 0 Q1 -21 21 0 Q1 21 -21 0" stroke={i===s.base?'#a34524':'#11675f'} strokeWidth="5"/>
      <text x="0" y="35" textAnchor="middle" fontSize="13" fill="#263943">{i}</text>
    </g>)}<path stroke="#a34524" strokeWidth="3.5" d={'M31 72 Q48 81 '+(272-s.base*39)+' 86 l-8 -8 m8 8 l-10 5'}/></g>}
    {!s.base&&!s.chain&&<path d="M66 60 Q36 90 87 112 L102 136 M66 60 Q96 93 50 115 L29 129" stroke="#11675f" strokeWidth="4.5"/>}
    <path d="M256 58 H60 C41 58 9 75 19 50 Q28 34 40 50" stroke="#657585" strokeWidth="11"/>
    <rect x="196" y="45" width="69" height="26" rx="12" fill="#995126"/>
    {Array.from({length:s.loops},(_,i)=><path key={i} transform={'translate('+(66+i*36)+' 0)'} d="M-9 52 C-10 39 10 39 9 54 Q10 78 -8 66" stroke="#11675f" strokeWidth="6"/>)}
    {s.through&&<g stroke="#b24926" strokeWidth="4"><path d="M5 12 Q52 29 30 59 L10 89"/><path d={'M26 26 H'+end+' l-9 -8 m9 8 l-9 8'}/></g>}
  </svg>
}
function Stitch(props:ActionProps){
  const {values:v,apply}=props;
  const idx=Math.max(0,stitchNames.indexOf(v.stitch)),name=stitchNames[idx];
  const [error,say]=useState('');
  function select(stitch:string){
    const fields={...v,stitch,level:v.level||'مبتدئة',rows:v.rows||'3',yarn:v.yarn||'-'};
    try{run(707,fields);apply(fields);say('')}catch(e){say((e as Error).message)}
  }
  return <section data-stitches className="seb-plus">
    <h2>الغرز خطوة بخطوة</h2>
    <p>اختاري غرزة لتجهيز خطة التدريب. عند ترك الحقول فارغة نبدأ بثلاثة صفوف للمبتدئات.</p>
    <div className="seb-actions">{stitchNames.map(t=><button type="button" key={t} aria-pressed={t===v.stitch} className="seb-btn" onClick={()=>select(t)}>{t}</button>)}</div>
    {error&&<p role="alert">{error}</p>}
    <h3>{name}</h3>
    <p>الخط الأخضر للحلقات على الإبرة، والبرتقالي يوضح موضع الإدخال أو اتجاه سحب اللفة. الرسوم توضح عدد الحلقات في كل حركة.</p>
    <div className="seb-plus-grid">{steps(idx).map((step,i)=><article key={i}>
      <Illustration step={step}/><p><b>{i+1}.</b> {step.caption}</p>
    </article>)}</div>
  </section>
}
export default function Illustrations(props:ActionProps){return props.id===36?<Desserts {...props}/>:<Stitch {...props}/>}
