import React,{useState} from 'react';
import {run} from '../../tool-engine.mjs';
import {prepare,localDay,cell} from './shelf.mjs';
import {num,rows,round,day} from './household.mjs';
import {stages,subjectsAt,schoolSources,channels,standard,privacy,foodLinks,snackCards,outings} from './familyShelf.mjs';
import type {ActionProps} from './Household';
import type {Fields} from './mediaStore';
const link=(href:string,text:string)=><a href={href} target="_blank" rel="noopener noreferrer">{text}</a>;
const yes=(x?:boolean)=>x?'نعم':'لا';
const dateOK=(d:string)=>/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&day(d,0)===d;

// Four small schematic phone screens. The adjacent text provides the same navigation.
function Screen({index}:{index:number}){
  return <svg width="74" height="88" viewBox="0 0 74 88" aria-hidden="true" fill="none" stroke="#195752" strokeWidth="2">
    <rect x="9" y="2" width="56" height="84" rx="9" fill="#f4faf7"/>
    <path d="M32 8h10M32 81h10" strokeLinecap="round"/>
    {[0,1,2,3].map(i=><g key={i} transform={'translate(15 '+(15+i*16)+')'}>
      <rect width="44" height="12" rx="3" stroke={index===i?'#125f51':'none'} fill={index===i?'#196456':'#e2ece9'}/>
      <path d="M6 6h21" stroke={index===i?'white':'#7c9892'}/>
      {i!==3?<path d="m38 3-3 3 3 3" stroke={index===i?'white':'#7c9892'}/>:<circle cx="36" cy="6" r="3" fill={index===i?'#ffd89a':'#fff'} stroke="none"/>}
    </g>)}
  </svg>;
}

export default function FamilyShelf({id,values:v,apply}:ActionProps){
  const [msg,say]=useState(''),[level,setLevel]=useState(1),[subject,setSubject]=useState('رياضيات');
  const [app,chooseApp]=useState(0),[manual,rename]=useState(''),[check,setCheck]=useState<number[]>([]);
  const [last,setLast]=useState(''),[ready,confirm]=useState(false);
  const [place,setPlace]=useState(0),[visit,setVisit]=useState(''),[fees,change]=useState<Fields>({adults:'1',students:'1',extras:'0'});
  const profile=privacy[app],spot=outings[place],asof=v.asof||localDay();
  const key=app===privacy.length-1?manual.trim():profile.name;
  const age=num(v.age),ageOK=Number.isInteger(age)&&age>=2&&age<=17;
  const choices=schoolSources.filter(s=>s.subjects[level].includes(subject));
  const candidates=snackCards.filter(c=>!ageOK||age>=c.min);
  const seen=(k:string,name:string)=>rows(v[k]).some(([n])=>n===name);
  function commit(make:()=>Fields){
    try{const fields=make();run(id,fields);apply(fields);say('تحدّث الجدول والنتيجة. احفظي ما تودّين الرجوع إليه على هذا الجهاز.');return true}
    catch(e){say((e as Error).message);return false}
  }
  function school(){
    const existing=rows(v.sources);
    const additions=choices.filter(c=>!existing.some(([n,s,l])=>n===c.name&&s===subject&&l===stages[level]));
    commit(()=>prepare(id,v,'sources',additions.map(c=>[c.name,subject,stages[level],c.kind,'مجاني','لا']),{stage:stages[level],subject}));
  }
  function logReview(){
    if(commit(()=>{
      const name=cell(key,'اسم التطبيق'),date=last||asof,table=rows(v.apps);
      if(!dateOK(date)||date>localDay()||date>asof)throw Error('راجعي التاريخ. لا يمكن تسجيل مراجعة مستقبلية.');
      const prior=table.filter(([n])=>n===name);
      if(prior.length>1)throw Error('يوجد أكثر من سطر للتطبيق. ادمجي السطور المتكررة أولًا.');
      if(prior.length&&prior[0][1]>date)throw Error('توجد بالفعل مراجعة أحدث. احتفظنا بها.');
      const edited=table.map(([n,d])=>n===name?[n,date]:[n,d]);
      if(!prior.length)edited.push([name,date]);
      return {...v,asof,interval:v.interval||'90',apps:edited.map(r=>r.join(' | ')).join('\n'),referenceSource:String(id)}
    })){setCheck([]);setLast('')}
  }
  const prices:Fields={adult:String(spot.adult),student:String(spot.student),...fees};
  const qty=['adults','students'];
  const valid=Object.entries(prices).every(([k,t])=>t.trim()&&Number.isFinite(num(t))&&num(t)>=0&&
    (qty.includes(k)?Number.isInteger(num(t))&&num(t)<=100:num(t)<=1000000&&Math.abs(round(num(t))-num(t))<1e-8))&&num(prices.adults)+num(prices.students)>0;
  const total=round(num(prices.adults)*num(prices.adult)+num(prices.students)*num(prices.student)+num(prices.extras));
  return <section className="seb-plus" data-family-shelf={id}>
    {id===247&&<>
      <h2>شرح مجاني للدرس</h2>
      <p>ابحثي في الدليل المتاح ثم أضيفي النتائج. سيُضبط فلتر الجدول على اختيارك مع الاحتفاظ بمصادرك وتجاربك السابقة.</p>
      <div className="seb-plus-grid">
        <label className="set-field">المرحلة<select value={level} onChange={e=>{const i=+e.target.value;setLevel(i);setSubject(subjectsAt(i)[0]);say('')}}>{stages.map((t,i)=><option key={t} value={i}>{t}</option>)}</select></label>
        <label className="set-field">المادة<select value={subject} onChange={e=>{setSubject(e.target.value);say('')}}>{subjectsAt(level).map(t=><option key={t}>{t}</option>)}</select></label>
      </div>
      <div className="seb-plus-grid">{choices.map(c=><article key={c.name}><h3>{link(c.link,c.name)}</h3><p>{c.kind}</p><p>{c.about}</p></article>)}</div>
      <button className="seb-btn" type="button" onClick={school}>إضافة المصادر وعرض المطابق</button>
    </>}
    {id===282&&<>
      <h2>ثلاث قنوات للمشاهدة معًا</h2>
      <p>اخترناها من وصف الناشر وعينات العناوين وفق ثلاثة معايير عامة هي {standard}. راجعي الحلقة كاملة والإعلانات والتشغيل التالي قبل المشاهدة. أضيفي معاييركم في الحقل بالأعلى إن رغبتِ.</p>
      <div className="seb-plus-grid">{channels.map(c=><article key={c.name}>
        <h3>{link(c.link,c.name)}</h3><p>{c.goal}</p><p>{c.watch}</p>
        <button type="button" className="seb-btn" disabled={seen('ch',c.name)} onClick={()=>commit(()=>prepare(id,v,'ch',[[c.name,standard]],{criteria:v.criteria?.trim()||standard+'، مناسب للسن'},true))}>{seen('ch',c.name)?'في القائمة':'راجعي '+c.name}</button>
      </article>)}</div>
      <p>لا يتضمن تقييم الدليل ملاءمة السن أو غياب الإعلانات. حدّثي السطر بعد مشاهدتك، ويمكنك ضبط تذكير شهري أسفل الصفحة لإعادة فحص المقاطع الجديدة.</p>
    </>}
    {id===299&&<>
      <h2>راجعي خطوة بخطوة</h2>
      <p>الرسوم تبين تسلسل الخطوات، وقد تختلف مسميات القوائم باختلاف الإصدار. أكملي الخطوات داخل التطبيق الأصلي فقط، ثم أشّري هنا على ما راجعتِه.</p>
      <label className="set-field">التطبيق أو الجهاز<select value={app} onChange={e=>{chooseApp(+e.target.value);setCheck([]);say('');setLast('')}}>{privacy.map((g,i)=><option key={g.name} value={i}>{g.name}</option>)}</select></label>
      {app===privacy.length-1&&<label className="set-field">اسم التطبيق<input maxLength={80} value={manual} onChange={e=>{rename(e.target.value);setCheck([]);say('')}}/></label>}
      <p>{link(profile.link,'الخطوات الرسمية للناشر')}</p>
      <div className="seb-plus-grid">{profile.path.map(([title,desc],i)=><article key={title}>
        <Screen index={i}/><h3>{i+1}. {title}</h3><p>{desc}</p>
        <label><input type="checkbox" checked={check.includes(i)} onChange={e=>setCheck(e.target.checked?[...check,i]:check.filter(n=>n!==i))}/> راجعت هذه الخطوة</label>
      </article>)}</div>
      <label className="set-field">آخر مراجعة فعلية<input type="date" max={localDay()} value={last||asof} onChange={e=>setLast(e.target.value)}/></label>
      <p>كل {v.interval||90} يومًا من آخر مراجعة. اضبطي الفترة وتاريخ الحساب بالأعلى. تعيد المراجعة اللاحقة ضبط تاريخ التطبيق نفسه.</p>
      <button className="seb-btn" type="button" disabled={check.length!==profile.path.length||!key} onClick={logReview}>تسجيل المراجعة وحساب الموعد</button>
      {rows(v.apps).map(([name,date],i)=>dateOK(date)&&num(v.interval)>0&&num(v.interval)<=365&&Number.isInteger(num(v.interval))?<p key={i} data-due>{name} · موعد المراجعة <bdi>{day(date,num(v.interval))}</bdi></p>:null)}
    </>}
    {id===313&&<>
      <h2>يوم في القاهرة</h2>
      <p>تقديرات لدخول المصريين بالجنيه. أدخلي فقط أصحاب التذاكر المدفوعة وتحققي من إثبات الطالب والإعفاءات والسعر عند الحجز. التجارب انطباعات شخصية من زيارات سابقة، وقد تتغير المعروضات.</p>
      <label className="set-field">اختاري الخروجة<select value={place} onChange={e=>{setPlace(+e.target.value);change({adults:fees.adults,students:fees.students,extras:fees.extras});say('')}}>{outings.map((c,i)=><option key={c.name} value={i}>{c.name} · {c.area}</option>)}</select></label>
      <p>{spot.experience} {link(spot.review,'تجربة الأسرة على '+spot.author)}</p>
      <p>{link(spot.link,'راجعي تذاكر المكان وشروط الزيارة')} · بالغ {spot.adult} ج، طالب {spot.student} ج.</p>
      <div className="seb-plus-grid">
        <label className="set-field">تاريخ الزيارة<input type="date" value={visit||localDay()} onChange={e=>setVisit(e.target.value)}/></label>
        {Object.entries({adults:'عدد البالغين',adult:'تذكرة البالغ',students:'عدد الطلبة',student:'تذكرة الطالب',extras:'مواصلات وأكل وتكاليف إضافية'}).map(([k,l])=><label className="set-field" key={k}>{l}<input data-fee={k} inputMode={qty.includes(k)?'numeric':'decimal'} value={prices[k]} onChange={e=>{change({...fees,[k]:e.target.value});say('')}}/></label>)}
      </div>
      <p data-total aria-live="polite">{valid?'تقدير الزيارة '+total+' ج':'راجعي الأعداد الصحيحة من ٠ إلى ١٠٠ وأسعار التذاكر. يلزم زائر واحد على الأقل.'}</p>
      <button className="seb-btn" type="button" disabled={!valid} onClick={()=>commit(()=>{
        if(!v.budget?.trim())throw Error('أدخلي ميزانية الخروجات بالأعلى قبل إضافة الزيارة.');
        const date=visit||localDay();
        if(rows(v.rows).some(([d,n])=>date===d&&n===spot.name))throw Error('المكان مسجل لهذا اليوم. عدلي التكلفة في سطره لتجنب التكرار.');
        return prepare(id,v,'rows',[[date,spot.name,total]])
      })}>إضافة الزيارة للميزانية</button>
    </>}
    {id===314&&<>
      <h2>أطباق نجهّزها معًا</h2>
      <p>العمر حد مقترح للمشاركة في خطوة محددة بحسب مهارات الطفل. جهّزي الأدوات بعيدًا عنه واغسلا الأيدي والخضار والفاكهة. راجعي المكونات والحساسية وقوام الطعام واجلسي معه أثناء الأكل. لا نار أو أدوات حادة في يد الطفل.</p>
      <p>{foodLinks.map(([t,url])=><span key={t}>{link(url,t)}{' '}</span>)}</p>
      {!ageOK&&<p>اكتبي عمرًا من ٢ إلى ١٧ سنة بالأعلى لتحديد الأطباق وإضافتها.</p>}
      <label><input type="checkbox" checked={ready} onChange={e=>confirm(e.target.checked)}/> راجعت مكونات الأطباق المختارة وقدرة الطفل وسأتولى خطوات البالغ.</label>
      <div className="seb-plus-grid">{candidates.map(c=><article key={c.name}>
        <h3>{c.name} · من {c.min} سنوات</h3><p>{c.food}</p>
        <strong>تجهيز البالغ</strong><p>{c.adult}</p><strong>دور الطفل معك</strong><p>{c.kid}</p>
        <button type="button" className="seb-btn" disabled={!ageOK||!ready||seen('recipes',c.name)} onClick={()=>commit(()=>prepare(id,v,'recipes',[[c.name,c.min,yes(c.heat),yes(c.blade)]],{},true))}>{seen('recipes',c.name)?'في الجدول':'إضافة '+c.name}</button>
      </article>)}</div>
    </>}
    <p role="status">{msg}</p>
    <small>آخر مراجعة للمصادر ٢٧ ديسمبر ٢٠٢٦. تُفتح الروابط الخارجية باختيارك.</small>
  </section>
}
