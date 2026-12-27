import React,{useState} from 'react';
import {getDraft} from '../store';
import {run} from '../../tool-engine.mjs';
import {CopyButton} from '../../ui';
import {day,rows,num} from './household.mjs';
import {housing,launch,meetingRows,packByAge,pickupPlan,rankStays,routeTimes} from './plans.mjs';
import {stamp} from './schedules.mjs';
import type {ActionProps} from './Household';
const features=['الخصوصية','مطبخ','مساحة للأطفال','قرب المواصلات','مصعد','غرف متصلة'];
function Transit({items}:{items:string[][]}){
  const [name,setName]=useState('');
  const nodes=Array.from(new Set(items.flatMap(r=>r.slice(1,3))));
  const routes=items.filter(r=>!nodes.includes(name)||r[1]===name||r[2]===name);
  const visible=nodes.filter(n=>routes.some(r=>r[1]===n||r[2]===n));
  const y=(place:string)=>32+visible.indexOf(place)*62;
  const color=(place:string)=>'hsl('+(nodes.indexOf(place)*113%360)+' 48% 29%)';
  return <>
    <label className="set-field">محطة البداية أو الوصول
      <select value={name} onChange={e=>setName(e.target.value)}><option value="">كل المحطات</option>{nodes.map((n,i)=><option key={i}>{n}</option>)}</select>
    </label>
    <p>خريطة تخطيطية لاتجاهات الخطوط المسجلة. النقاط المتشابهة في اللون والرقم تشير إلى نفس المحطة.</p>
    <div style={{overflow:'auto',maxHeight:420}}>
      <svg viewBox={'0 0 256 '+visible.length*62} role="img" aria-label="شبكة المحطات واتجاه الانتقال" style={{display:'block',width:'100%',maxWidth:420,margin:'auto'}}>
        <defs><marker id="line-arrow" orient="auto" markerWidth="6" markerHeight="6" refX="5" refY="3"><path d="M0 0L6 3L0 6" fill="#327a68"/></marker></defs>
        {routes.map(([line,a,b],i)=>{
          const w=24+(i%6)*11,mid=(y(a)+y(b))/2;
          return <g key={line}><title>{line+' · '+a+' ← '+b}</title>
            <path d={a===b?'M98 '+(mid-6)+'c-62 -32 -62 44 0 12':'M98 '+y(a)+' C'+w+' '+y(a)+' '+w+' '+y(b)+' 98 '+y(b)} stroke={color(a)} fill="none" strokeWidth="2" markerEnd="url(#line-arrow)"/>
            <text x={a===b?30:w*.75+17} y={mid-5} fontSize="12" fill={color(a)} textAnchor="middle" stroke="white" strokeWidth="3" paintOrder="stroke">{line.slice(0,8)}</text>
          </g>;
        })}
        {visible.map(n=><g key={n}><title>{n}</title><circle cx="114" cy={y(n)} r="15" fill={color(n)}/>
          <text textAnchor="middle" x="114" y={y(n)+4} fontSize="12" fill="#fff">{nodes.indexOf(n)+1}</text>
          <text direction="rtl" x="252" y={y(n)+5} fontSize="13" fill="currentColor">{n.length>14?n.slice(0,13)+'…':n}</text>
        </g>)}
      </svg>
    </div>
    <div className="seb-plus-grid">{routes.map(([route,from,to,note],i)=>{
      const badge=(place:string)=>{
        const n=nodes.indexOf(place);
        return <div style={{display:'flex',alignItems:'center',gap:10}}><span style={{background:'hsl('+(n*113%360)+' 48% 29%)',color:'#fff',minWidth:36,textAlign:'center',borderRadius:22}}>{n+1}</span><strong>{place}</strong></div>
      };
      return <article key={i} data-line>
        {badge(from)}
        <div style={{borderInlineStart:'3px solid #216657',marginInlineStart:16,padding:'.75rem'}}>↓ خط {route}</div>
        {badge(to)}
        {note!=='-'&&<p>{note}</p>}
        {items.some((r,j)=>r[1]===to&&r[0]!==route)&&<button type="button" className="seb-btn" onClick={()=>setName(to)}>تبديل الخط عند {to}</button>}
      </article>
    })}</div>
  </>;
}
export default function Plans({id,values:v,output,apply}:ActionProps){
  const [msg,say]=useState(''),[display,show]=useState<{key:string;lines:string[]}>();
  const criteria=features.filter(f=>v['prefer-'+f]==='نعم');
  const state=JSON.stringify([v,criteria]);
  const list=display?.key===state ? display.lines:[];
  const set=(k:string,x:string)=>{say('');apply({...v,[k]:x})};
  const input=(k:string,title:string,type='text',placeholder='')=><label className="set-field">{title}
    <input type={type} value={v[k]||''} placeholder={placeholder} onChange={e=>set(k,e.target.value)}/>
  </label>;
  function handle(fn:()=>string[]|void){
    say('');show(undefined);
    try{const lines=fn();if(lines)show({key:state,lines})}catch(e:any){say(e.message)}
  }
  const records=rows(v.rows);
  const locations=[...new Set<string>([v.start,...rows(v.stops).map(r=>r[0]),v.end].map(s=>s?.trim()).filter(Boolean))];
  function importMeeting(){
    const sources={};
    for(const n of [642,643,658]){
      const d=getDraft(n);if(!d)continue;
      run(n,d.inputs);
      sources[n]=d.inputs;
    }
    const asof=v.asof||stamp(new Date()).slice(0,10),data=meetingRows(asof,sources);
    if(v.rows&&!confirm('استبدال البنود الحالية بالسجلات التي اخترتِ استيرادها؟'))return;
    const inputs={...v,asof,rows:data};
    run(id,inputs);apply(inputs);
    say('راجعي البنود قبل استخدامها. الفروق الشهرية تخص كل شهر مستقلًا، ولا يُخصم رصيد شهر آخر.');
  }
  return <section className="seb-plus" data-plan={id}>
    {id===465&&<>
      <h2>بطاقة الأسرة للطباعة</h2><p>أدخلي فقط ما اتفقت عليه الأسرة، وراجعي الأرقام والخطة قبل الطباعة.</p>
      <label className="set-field">خطوات التصرف المعتمدة لدى الأسرة<textarea rows={4} value={v.familyPlan||''} onChange={e=>set('familyPlan',e.target.value)}/></label>
      {output.length>0&&v.familyPlan?.trim()&&<article data-card>
        <h3>خطة الأسرة</h3>{records.map(([kind,name,tel],i)=><p key={i}>{kind} · {name} · <bdi>{tel}</bdi></p>)}
        <ol>{v.familyPlan.split('\n').filter(t=>t.trim()).map((s,i)=><li key={i}>{s}</li>)}</ol>
        <CopyButton label="نسخ البطاقة بالخطوات" text={records.map(r=>r.join(' · ')).join('\n')+'\n'+v.familyPlan}/>
      </article>}
    </>}
    {id===649&&<>
      <h2>تكلفة الانتقال لسكن مستقل</h2>
      <label className="set-field">بند السكن الحالي الذي سيحل محله الإيجار الجديد
        <select value={v.oldRent||''} onChange={e=>set('oldRent',e.target.value)}>
          <option value="">لا يوجد مبلغ سابق</option>{records.map(([name],i)=><option key={i} value={name}>{name}</option>)}
        </select>
      </label>
      <div className="seb-plus-grid">{input('rent','الإيجار الشهري الجديد','number')}{input('upfront','العربون والنقل والتجهيز','number')}{input('months','شهور تجهيز المبلغ','number')}</div>
      <button className="seb-btn" disabled={!output.length} onClick={()=>handle(()=>housing(v))}>مقارنة ميزانية السكن</button>
    </>}
    {id===653&&<>
      <h2>تنظيم الانتقال بين البيتين</h2>
      <div className="seb-plus-grid">{input('meet','وقت الانتقال','datetime-local')}{input('back','وقت العودة','datetime-local')}{input('place','مكان الاستلام المتفق عليه')}</div>
      <button type="button" className="seb-btn" onClick={()=>handle(()=>[...pickupPlan(v),...output])}>تجهيز خطة الانتقال</button>
    </>}
    {id===660&&<>
      <h2>استيراد السجلات المحفوظة محليًا</h2>
      <p>يجمع الفروق من <a href="#/tool/642">النفقة</a>، وسجل <a href="#/tool/643">الزيارات</a>، و<a href="#/tool/658">المواقف</a> حتى تاريخ المراجعة. راجعي البيانات بنفسك قبل حفظ هذه النسخة.</p>
      <button className="seb-btn" onClick={()=>handle(importMeeting)}>جمع السجلات في الملخص</button>
    </>}
    {id===714&&<>
      <h2>من الفكرة إلى أول طلب خلال ٩٠ يومًا</h2>
      {input('launchDate','بداية الخطة','date')}
      <button className="seb-btn" disabled={!v.launchDate} onClick={()=>handle(()=>{
        const start=v.launchDate;
        if(v.rows&&!confirm('إضافة خطوات الخطة إلى قائمتك الحالية؟'))return;
        const steps=Array.from(new Set([...(v.rows||'').split('\n').filter(Boolean),...launch(start).split('\n')]));
        apply({...v,asof:v.asof||start,rows:steps.join('\n')});
      })}>إضافة خطوات التسعين يومًا</button>
    </>}
    {id===844&&<>
      <h2>أربعة أسابيع مع الكتاب</h2>
      <p>اختاري يوم البداية وعدد الدقائق المريح للطفل. يمكن البقاء في كل مرحلة مدة أطول حسب اهتمامه.</p>
      {input('readingDate','أول جلسة','date')}{input('readingMinutes','دقائق البداية','number')}
      <button className="seb-btn" onClick={()=>handle(()=>{
        const m=num(v.readingMinutes);
        if(!v.readingDate||!Number.isInteger(m)||m<1||m>60)throw Error('اختاري يومًا ودقائق من ١ إلى ٦٠.');
        return ['اختيار كتاب مصور وتسمية الأشياء معًا','التوقف عند صورة وسؤال الطفل عما يراه','توقع ما سيحدث في الصفحة التالية','إعادة حكاية مشهد يحبه الطفل بكلماته'].map((s,i)=>day(v.readingDate,i*7)+' · '+(m+i*2)+' دقائق · '+s);
      })}>إعداد خطة القراءة</button>
    </>}
    {id===847&&<>
      <h2>حساب المطبخ والمشوار</h2>
      <p>تحتاج فطيرتان إلى ٣ أكواب دقيق. كم كوبًا لست فطائر من الحجم نفسه؟</p>
      {input('cups','عدد الأكواب','number')}
      <p>خرجنا ٤:١٠ ووصلنا ٤:٤٥. كم دقيقة استغرق المشوار؟</p>
      {input('trip','دقائق المشوار','number')}
      <button className="seb-btn" onClick={()=>handle(()=>[
        (num(v.cups)===9?'صحيح':'راجعي النسبة')+' · نضرب ٣ في ٣ فالناتج ٩ أكواب.',
        (num(v.trip)===35?'صحيح':'راجعي الطرح')+' · ٤٥ ناقص ١٠ تساوي ٣٥ دقيقة.'
      ])}>مراجعة الحل</button>
    </>}
    {id===890&&<><h2>خريطة الخطوط</h2>{output.length?<Transit items={records}/>:<p>أضيفي خطوط المواصلات ثم احسبي لعرض نقاط التبديل.</p>}</>}
    {id===900&&<>
      <h2>تقدير زمن الطريق من الإحداثيات</h2><p>أدخلي أسماء المحطات أولًا، ثم إحداثيات تقريبية عامة. الحساب على خط مباشر وسرعة ثابتة متماثلة للاتجاهين. لا يشمل الشوارع أو الزحام. عدّلي الدقائق عند الحاجة.</p>
      {input('speed','السرعة التقديرية كم/س','number')}
      {locations.map((place,i)=><React.Fragment key={place}>{input('coord-'+place,'إحداثيات '+place,'text','30.04, 31.23')}</React.Fragment>)}
      <button className="seb-btn" onClick={()=>handle(()=>{
        const travel=routeTimes(locations.map(place=>[place,v['coord-'+place]]),v.speed);
        const fields={...v,travel};
        run(id,fields);
        if(v.travel&&!confirm('تبديل أزمنة الانتقال الحالية بالتقديرات؟'))return;
        apply(fields);say('تم إدخال الزمن التقريبي لكل اتجاه وحساب المسار. راجعي الدقائق قبل الاستخدام.');
      })}>حساب الأزمنة وترتيب المشوار</button>
    </>}
    {id===982&&<>
      <h2>حقيبة لكل عمر</h2>
      <div className="seb-plus-grid">{input('traveller','اسم مستعار للمسافر')}{input('years','العمر بالسنوات','number')}</div>
      <button className="seb-btn" onClick={()=>handle(()=>{
        const name=v.traveller?.trim();
        if(!name||name.includes('|'))throw Error('اكتبي اسمًا مستعارًا بدون فاصل.');
        const list=packByAge(v.years);
        const existing=new Set(records.filter(r=>r[0]===name).map(r=>r[1]));
        const added=list.filter(item=>!existing.has(item)).map(t=>[name,t,'لا']);
        const next={...v,rows:[...records,...added].map(r=>r.join(' | ')).join('\n')};
        run(id,next);apply(next);say('أُضيف '+added.length+' بند. علّمي ما جُهّز واحذفي ما لا يلزمك.');
      })}>إضافة مقترحات العمر للحقيبة</button>
    </>}
    {id===986&&<>
      <h2>ما يهم عائلتك في الإقامة</h2>
      {features.map(f=><label key={f} style={{display:'block'}}><input type="checkbox" checked={criteria.includes(f)} onChange={e=>set('prefer-'+f,e.target.checked?'نعم':'لا')}/> {f}</label>)}
      {criteria.length>0&&records.map(([name],i)=><fieldset key={i}><legend>{name}</legend>
        {criteria.map(k=>{const key='amenity-'+name+'-'+k;return <label key={key} style={{display:'block'}}><input type="checkbox" checked={v[key]==='نعم'} onChange={e=>set(key,e.target.checked?'نعم':'لا')}/> {k} متاح</label>})}
      </fieldset>)}
      <button className="seb-btn" disabled={!output.length} onClick={()=>handle(()=>rankStays(v,criteria))}>الترتيب بالملاءمة ثم السعر</button>
    </>}
    {msg&&<p role="status">{msg}</p>}
    {list.length>0&&<div data-derived>{list.map((s,i)=><p key={i}>{s}</p>)}<CopyButton text={list.join('\n')} label="نسخ التفاصيل"/></div>}
  </section>;
}
