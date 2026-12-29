import React from 'react';
import {letters,pattern} from './paper.mjs';
import {CopyButton} from '../../ui';
import type {Fields} from './mediaStore';

const pictures=['منزل وحديقة','قارب على الماء','زهرة وفراشة'];
function Picture({index,detail}:{index:number;detail:boolean}){
  return <svg role="img" aria-label={pictures[index]} viewBox="0 0 380 340" width="100%" style={{maxHeight:'146mm'}} fill="white" stroke="#242424" strokeWidth="2.3" strokeLinejoin="round">
    <circle cx="320" cy="50" r="28"/>
    {detail&&Array.from({length:12},(_,i)=><path key={i} d="M320 16v-11" transform={'rotate('+i*30+' 320 50)'}/>)}
    {index===0?<g><path d="M12 285H367"/><path d="M40 285V150H240V285Z"/><path d="M178 100V46H205V126"/><path d="M14 151L140 38L266 151Z"/>
      <circle cx="140" cy="105" r="20"/><path d="M64 285V201H123V285M147 185H218V245H147Z M183 185V245M147 215H218"/>
      <circle cx="110" cy="245" r="4"/><path d="M294 285L303 156H315L327 285Z"/><path d="M271 155C247 107 326 80 338 132C386 138 372 215 328 206C270 235 243 183 271 155Z"/>
      {detail&&<g><path d="M135 285L205 330H57L61 285M55 120H225M91 86H184"/>{[280,309,340].map((x,i)=><circle key={x} cx={x} cy={158+i%2*18} r="9"/>)}</g>}
    </g>:index===1?<g>
      <path d="M177 238V25L218 40L177 56M165 63L47 220H165Z M192 71Q280 98 315 218H192Z"/>
      <path d="M29 235H354L300 292H78Z"/>{[92,155,218,280].map(x=><circle key={x} cx={x} cy="261" r="13"/>)}
      {[0,1,2].slice(0,detail?3:1).map(i=><path key={i} d="M7 290q23 24 46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0" transform={'translate(0 '+i*16+')'}/>)}
      {detail&&<path d="M192 121H261M192 170H295M85 170H165M40 55q21 -21 33 4q8 -19 27 -10"/>}
    </g>:<g>
      <path d="M125 138Q155 231 118 320H132Q170 194 140 138Z M137 253Q127 193 42 199Q55 268 137 253Z M152 269Q198 188 277 224Q234 298 152 269Z"/>
      {Array.from({length:8},(_,i)=><ellipse key={i} cx="130" cy="57" rx="26" ry="47" transform={'rotate('+i*45+' 130 114)'}/>)}
      <circle cx="130" cy="114" r="36"/>
      <path d="M292 145C245 56 206 135 269 155C233 171 264 210 292 165C322 216 370 166 318 154C377 114 329 70 292 145Z"/>
      <ellipse cx="292" cy="151" rx="8" ry="27"/>{detail&&<path d="M292 124L275 101M292 124L310 101M249 234L155 264M65 210L134 247"/>}
    </g>}
  </svg>;
}
export default function Paper({id,values:v,change}:{id:number;values:Fields;change:(k:string,x:string)=>void}){
  const learning=id===316;
  const modes=learning?[['','جمع وطرح'],['letters','الحروف العربية'],['color','تلوين']]:[['','غلاف وسادة'],['curtain','ستارة'],['skirt','تنورة أطفال']];
  const mode=modes.find(r=>r[0]===v.paper)?.[0]||'';
  function field(k:string,label:string,type='text'){
    return <label className="set-field">{label}<input maxLength={36} type={type} value={v[k]||''} onChange={e=>change(k,e.target.value)}/></label>;
  }
  const index=letters.findIndex(l=>l.letter===v.letter),selected=letters[Math.max(index,0)];
  const detailed=v.difficulty==='تفصيلي',pic=Math.max(0,pictures.indexOf(v.drawing));
  let draft,error='';
  if(mode&&!learning)try{draft=pattern(v)}catch(e:any){error=e.message}
  return <section data-paper className="seb-plus">
    <label className="set-field">{learning?'اختاري نوع الورقة':'اختاري الباترون'}
      <select value={mode} onChange={e=>change('paper',e.target.value)}>{modes.map(([k,n])=><option key={k} value={k}>{n}</option>)}</select>
    </label>
    {mode&&learning&&<>
      {field('name','اسم مستعار للورقة')}
      <label className="set-field">مستوى التدريب<select value={detailed?'تفصيلي':'تمهيدي'} onChange={e=>change('difficulty',e.target.value)}><option>تمهيدي</option><option>تفصيلي</option></select></label>
      {mode==='letters'?<label className="set-field">الحرف<select value={selected.letter} onChange={e=>change('letter',e.target.value)}>{letters.map(({letter,word})=><option key={letter} value={letter}>{letter} · {word}</option>)}</select></label>:
        <label className="set-field">الرسمة<select value={pictures[pic]} onChange={e=>change('drawing',e.target.value)}>{pictures.map(n=><option key={n}>{n}</option>)}</select></label>}
      <article className="set-worksheet" dir="rtl" style={{lineHeight:1.55}}>
        <p>اسم المتعلم · {v.name?.trim()||'........................'}</p>
        {mode==='letters'?<>
          <h2>حرف {selected.letter} · {selected.word}</h2>
          <p>مرّر قلمك على الحروف الفاتحة ثم أكمل السطر بنفسك.</p>
          {[0,1,2].map(n=><div key={n} style={{fontSize:'2.6rem',borderBottom:'1px dashed #777',display:'grid',gridTemplateColumns:'repeat(6,1fr)',textAlign:'center',paddingBlock:6}}>
            {Array.from({length:6},(_,i)=><span key={i} style={{color:i||n?'#b9b9b9':'#111'}}>{i<5-n?selected.letter:' '}</span>)}
          </div>)}
          <h3>ضع دائرة حول حرف {selected.letter}</h3>
          <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',fontSize:'2rem',textAlign:'center'}}>
            {[1,0,3,12,0,0,5,7,0,11].map((k,i)=><span key={i}>{letters[(Math.max(0,index)+k)%28].letter}</span>)}
          </div>
          {detailed&&<><h3>اكتب كلمة {selected.word} ثم اكتب كلمة أخرى تبدأ بالحرف نفسه.</h3><p style={{borderBottom:'1px dotted',fontSize:'2rem',color:'#aaa'}}>{selected.word}</p><div style={{height:'4rem',borderBottom:'1px dotted'}}/></>}
        </>:<><h2>لوّن · {pictures[pic]}</h2><Picture index={pic} detail={detailed}/>{detailed&&<p>ارسم تفصيلة إضافية من خيالك، ثم اكتب اسم لون استخدمته ........................</p>}</>}
      </article>
    </>}
    {mode&&!learning&&<>
      <p>جميع المقاسات بالسنتيمتر. اختبري المقاس بقماش تجريبي قبل القص النهائي.</p>
      <div className="seb-plus-grid">{field('finishedWidth',mode==='skirt'?'محيط الأرداف من 10 إلى 180':'عرض النافذة من 10 إلى 500','number')}
        {field('finishedLength','الطول النهائي من 10 إلى '+(mode==='skirt'?150:500),'number')}
        {field('cloth','عرض القماش من 20 إلى 500','number')}
        {field('casing','عرض المجرى من 1 إلى 15','number')}
        {field('fold','ثنية الذيل من 0.5 إلى 10','number')}
        {field('extra','سماح الخياطة من 0.5 إلى 5','number')}</div>
      {error&&<p role="status">{error}</p>}
      {draft&&<>
        <article className="set-worksheet">
          <h2>{draft.lines[0]}</h2>
          <svg role="img" aria-label="موضع الثنيات والدرزات داخل قطعة القص" viewBox="0 0 320 228" style={{width:'100%',maxHeight:'95mm'}}>
            <g transform={'translate(160 105) scale('+Math.min(264/draft.width,175/draft.length)+') translate('+(-draft.width/2)+' '+(-draft.length/2)+')'}>
              <rect width={draft.width} height={draft.length} stroke="#222" fill="#f8f5ea" vectorEffect="non-scaling-stroke"/>
              <rect x={draft.side} y={draft.top} width={draft.width-2*draft.side} height={draft.length-draft.top-draft.bottom} fill="none" stroke="#353535" strokeDasharray="5 3" vectorEffect="non-scaling-stroke"/>
            </g><text x="160" y="219" textAnchor="middle" fontSize="13">{draft.width} × {draft.length} سم</text>
          </svg>
          <p>مخطط توضيحي، الخط المتقطع للخياطة. لا تقصّي على حجم الطباعة.</p>
          <ol>{draft.lines.slice(1).map(s=><li key={s}>{s}</li>)}</ol>
        </article>
        <CopyButton text={draft.lines.join('\n')} label="نسخ مقاسات القص"/>
      </>}
    </>}
    {mode&&(learning||draft)&&<button className="seb-btn" onClick={()=>window.print()}>طباعة الورقة المختارة</button>}
  </section>;
}
