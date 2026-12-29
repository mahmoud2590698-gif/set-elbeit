import React from 'react';
import {CopyButton} from '../../ui';
import {rows} from './household.mjs';
import {challenge,microwave,sleepStats,umrah,willDraft,windDown} from './daily.mjs';
import type {ActionProps} from './Household';

export default function Daily({id,values:v,apply,output}:ActionProps){
  const set=(k:string,value:string)=>apply({...v,[k]:value});
  const entries=rows(v.rows),valid=output.length>0;
  const field=(k:string,label:string,type='text')=><label className="set-field">{label}
    <input type={type} value={v[k]||''} maxLength={180} onChange={e=>set(k,e.target.value)}/>
  </label>;
  const check=(k:string,label:string)=><label key={k} style={{display:'block',marginBlock:'.65rem'}}><input type="checkbox" checked={v[k]==='نعم'} onChange={e=>set(k,e.target.checked?'نعم':'لا')}/> {label}</label>;
  const section=(make:()=>React.ReactNode)=>{
    try{return make()}catch(e:any){return <p role="status">{e.message}</p>}
  };
  const show=(a:string[])=><article data-detail>{a.map((x,i)=><p key={i} style={{whiteSpace:'pre-line'}}>{x}</p>)}<CopyButton text={a.join('\n')} label="نسخ التفاصيل"/></article>;
  return <section className="seb-plus" data-daily={id}>
    {id===34&&<>
      <h2>نفس الوصفة بجهازين</h2>
      <p>أدخلي زمن الفرن وحرارته والنسبة والفرق اللذين جربتِهما في القلاية الهوائية. استخدمي للميكروويف وصفة مخصصة لقدرة جهازك وكمية طعامك.</p>
      {valid&&<>
        <h3>القلاية الهوائية</h3>
        <p>قسّمي الكمية حسب سعة السلة في دليل الجهاز، وطبقي الإعدادات لكل دفعة. راجعي تعليمات الصنف عند نقطة الفحص للتقليب أو الرج، وتحققي من حرارة الداخل. الوقت تقديري.</p>
        {output.slice(1,-1).map((t,i)=><p key={i}>{t}</p>)}
        <h3>الميكروويف</h3>
        <label className="set-field">الأكلة<select value={v.dish||''} onChange={e=>apply({...v,dish:e.target.value,microPct:'',rest:''})}>
          <option value="">اختاري</option>{rows(v.recipes).map(([d],i)=><option key={i}>{d}</option>)}
        </select></label>
        <div className="seb-plus-grid">{field('watt','القدرة بالواط','number')}{field('microPct','زمن الميكروويف كنسبة من زمن الفرن لهذا الصنف','number')}{field('rest','الانتظار بعد التشغيل بالدقائق','number')}</div>
        <p>لو تعليمات نفس الكمية ٤ دقائق بدل ٢٠ دقيقة في الفرن، النسبة ٢٠٪. لا تطبّقي نسبة صنف على صنف آخر.</p>
        {section(()=>show(microwave(v)))}
      </>}
      <a href="https://www.foodsafety.gov/keep-food-safe/4-steps-to-food-safety" target="_blank" rel="noreferrer">مرجع سلامة الطهي والتقليب والانتظار</a>
    </>}
    {(id===518||id===569)&&<>
      <h2>خطة المساء</h2>
      {field('bedtime','وقت النوم المرغوب','time')}{field('prep','مهمة يمكن تقديمها أو مشاركتها')}
      {v.bedtime&&section(()=>show(windDown(v.bedtime,v.prep)))}
      <p>إذا تجاوزت الخطة منتصف الليل ابدئي في مساء اليوم السابق. عدّليها لتناسب مسؤولياتك. استشيري مختصًا عند استمرار صعوبة النوم.</p>
      <a href="https://www.cdc.gov/sleep/about/" target="_blank" rel="noreferrer">عادات النوم لدى مراكز مكافحة الأمراض والوقاية منها</a>
      {id===569&&valid&&<>
        <h3>جودة النوم في تقديرك</h3>
        <p>من ١ لليلة مرهقة إلى ٥ لليلة مريحة. اتركي الليالي التي لا تتذكرينها فارغة.</p>
        <div className="seb-plus-grid">{entries.map(([date])=><label key={date} className="set-field">جودة ليلة {date}
          <select value={v['quality-'+date]||''} onChange={e=>set('quality-'+date,e.target.value)}>
            <option value="">غير مسجلة</option>{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}
          </select></label>)}</div>
        <div data-quality>{sleepStats(v).map(s=><p key={s}>{s}</p>)}</div>
      </>}
    </>}
    {id===530&&<>
      <h2>أسبوع لتقليل السكر المضاف</h2>
      <p>سجّلي السكر المضاف بنفس الطريقة كل يوم. تعتمد الخطة على متوسط آخر سبعة تسجيلات قبل البدء أو ما يتوفر منها، وتنقص المقدار الذي تختارينه في الأيام ١ و٣ و٥. الأهداف اختيار شخصي، وراجعي مختصًا عند وجود حمية طبية.</p>
      {field('challengeStart','بداية الأسبوع','date')}{field('step','جرامات التقليل في الخطوة الواحدة','number')}
      {valid&&section(()=>{
        const {base,plan}=challenge(v);
        return <><p>متوسط البداية {base} جم · سجلتِ {plan.filter(d=>d.actual!==null).length} من 7 أيام</p>
          <div className="seb-plus-grid">{plan.map(d=><article key={d.date} data-stage>
            <strong>{d.date} · هدفك {d.target} جم</strong><p>{d.idea}</p>
            <p>{d.actual===null?'أضيفي الكمية إلى السجل عند نهاية اليوم.':'المسجل '+d.actual+' جم · '+(d.actual<=d.target?'ضمن هدفك':'فوق هدفك')}</p>
          </article>)}</div></>;
      })}
      <a href="https://www.nhs.uk/live-well/eat-well/food-types/how-does-sugar-in-our-diet-affect-our-health/" target="_blank" rel="noreferrer">بدائل عامة من هيئة الصحة البريطانية</a>
    </>}
    {id===773&&<>
      <h2>مسودة وصية للمراجعة</h2>
      <p>هذه ملاحظات خاصة منفصلة عن قائمة الديون. لا تثبت الأداة صحة الصياغة أو قبولها شرعًا أو قانونًا. اعرضي الأصل على مختص في بلدك، واستخدمي أسماء مستعارة هنا. تجنبي التخزين النصي على جهاز مشترك.</p>
      {field('willDate','تاريخ المسودة','date')}{field('beneficiary','اسم مستعار للجهة المعنية')}
      <label className="set-field">النص كما كتبته<textarea rows={5} value={v.willText||''} maxLength={6000} onChange={e=>set('willText',e.target.value)}/></label>
      {field('willRef','مرجع الأصل دون بيانات حساسة')}{field('willReview','ملاحظات لمراجعة المختص')}
      {section(()=>show(willDraft(v)))}
    </>}
    {id===994&&<>
      <h2>تجهيز رحلة العمرة</h2>
      <p>تم إنجاز {umrah.filter((_,i)=>v['umrah-'+i]==='نعم').length} من {umrah.length}. راجعي المتطلبات السارية لكل فرد في القنوات الرسمية. لا تنفذ الأداة حجزًا أو دفعًا.</p>
      {umrah.map((s,i)=>check('umrah-'+i,s))}
      <div className="seb-actions"><a href="https://www.nusuk.sa/umrah/" target="_blank" rel="noreferrer">دليل نسك للعمرة</a>
      <a href="https://www.nusuk.sa/service/umrah-permit/" target="_blank" rel="noreferrer">خطوات تصريح العمرة</a></div>
      {valid&&<CopyButton label="نسخ الميزانية وباقي التجهيزات" text={[...output,'المتبقي من التجهيزات',...umrah.filter((_,i)=>v['umrah-'+i]!=='نعم')].join('\n')}/>}
    </>}
  </section>;
}
