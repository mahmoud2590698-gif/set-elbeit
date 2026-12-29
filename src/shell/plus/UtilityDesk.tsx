import React,{useState} from 'react';
import {run,number} from '../../tool-engine.mjs';
import {tariffRows,tariffId,powerSource,solarExamples,solarBalance,homeBill} from '../../egypt-power.mjs';
import {contacts,draftComplaint} from './complaints.mjs';
import {localDay,prepare,cell} from './shelf.mjs';
import {rows} from './household.mjs';
import {CopyButton} from '../../ui';
import type {ActionProps} from './Household';
import type {Fields} from './mediaStore';
const link=(href:string,label:string)=><a href={href} target="_blank" rel="noopener noreferrer">{label}</a>;

export default function UtilityDesk({id,values:v,apply}:ActionProps){
  const [service,pick]=useState(0),[capital,setCapital]=useState(false),[msg,say]=useState('');
  const [draft,edit]=useState<Fields>({}),[entered,input]=useState<string|null>(null);
  const item=contacts[service],date=draft.date??localDay(),phone=service===2&&capital?'175':item.phone;
  const consumption=entered??v.solarKwh??'',active=v.tariff===tariffId;
  const letter=draftComplaint(item,draft.area||'',draft.issue||'',draft.ask||'',date,draft.previous||'');
  function handle(make:()=>Fields){
    try{const next=make();run(id,next);apply(next);say('تم تحديث النتيجة. راجعيها قبل الحفظ.')}
    catch(e){say((e as Error).message)}
  }
  function field(k:string,label:string,initial='',type='text'){
    return <label className="set-field">{label}<input data-entry={k} type={type} value={draft[k]??initial} maxLength={k==='receipt'?80:190} onChange={e=>{edit({...draft,[k]:e.target.value});say('')}}/></label>
  }
  const scenario=()=>{
    try{return id===437&&consumption.trim()?solarBalance(number(consumption,'الاستهلاك'),number(v.cover,'التغطية')):null}
    catch{return null}
  };
  const approx=scenario();
  function simulate(cost:string){
    handle(()=>{
      const k=number(consumption,'الاستهلاك');
      if(!k)throw Error('اكتبي استهلاكًا موجبًا لشهر كامل.');
      const bill=homeBill(k).total;
      return {...v,bill:String(bill),quote:cost,solarKwh:String(k)}
    });
  }
  return <section className="seb-plus" data-utility={id}>
    {id===430&&<>
      <h2>قدّمي شكواك للجهة المناسبة في مصر</h2>
      <p>للمتابعة العادية فقط. استخدمي قناة الطوارئ المحلية في حالة الخطر. لا تكتبي رقم الهوية أو بيانات الدفع أو عنوانًا تفصيليًا هنا.</p>
      <label className="set-field">نوع الخدمة<select value={service} onChange={e=>{pick(+e.target.value);setCapital(false);edit({});say('')}}>{contacts.map((x,i)=><option key={x.service} value={i}>{x.service}</option>)}</select></label>
      {service===2&&<label className="set-field">نطاق الصرف<select value={capital?'1':'0'} onChange={e=>setCapital(e.target.value==='1')}><option value="0">خارج القاهرة والإسكندرية</option><option value="1">القاهرة أو الإسكندرية</option></select></label>}
      <h3>{item.name} · <bdi data-phone>{phone}</bdi></h3><p>{item.steps}</p>
      <p>{link(item.link,'مرجع الجهة الرسمي')}{service===0&&<> · {link('https://egyptera.org/ar/ComplaintsProc.aspx','خطوات التصعيد لجهاز تنظيم الكهرباء')}</>}</p>
      <div className="seb-plus-grid">
        {field('area','اسم المنطقة')}{field('date','تاريخ الشكوى',date,'date')}{field('issue','وصف المشكلة',item.issue)}
        {field('ask','المطلوب من الجهة',item.ask)}{field('previous','مرجع سابق عند التصعيد، اختياري')}
      </div>
      <h3>مسودة للمراجعة</h3>
      <p data-letter style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{letter}</p>
      <CopyButton label="نسخ الشكوى" text={letter}/>
      <p>النسخ لا يرسل الشكوى. لا تحفظ المسودة في السجل. بعد التواصل الفعلي، أدخلي رقم البلاغ الذي أعطتك الجهة إياه.</p>
      {field('receipt','رقم المتابعة الصادر عن الجهة')}
      <button className="seb-btn" type="button" onClick={()=>handle(()=>{
        const no=cell(draft.receipt,'رقم المتابعة');
        if(!date||date>localDay())throw Error('اكتبي تاريخ تقديم الشكوى حتى اليوم.');
        if(rows(v.rows).some(([,name,n])=>name===item.service&&n===no))throw Error('رقم المتابعة مسجل لهذه الخدمة. غيّري حالته في السجل.');
        return prepare(id,v,'rows',[[date,item.service,no,'مفتوحة']])
      })}>تسجيل رقم المتابعة</button>
    </>}
    {id===440&&<>
      <h2>شرائح المنازل في مصر</h2>
      <p>اكتبي استهلاك الشهر بالكيلووات ساعة في الأعلى. استخدمي الفرق بين القراءتين، أو الاستهلاك على الفاتورة. تشمل الحاسبة سعر الطاقة ومقابل خدمة العملاء فقط.</p>
      <p>{link(powerSource,'تعريفة جهاز تنظيم الكهرباء من أبريل ٢٠٢٦')}</p>
      <div className="seb-actions">
        <button type="button" className="seb-btn" onClick={()=>handle(()=>({...v,tariff:tariffId}))}>حساب بالتعريفة المصرية</button>
        {active&&<button type="button" className="seb-btn" onClick={()=>{apply({...v,tariff:''});say('عادت الشرائح اليدوية. أدخلي حدودها وأسعارها إن كانت فارغة.')}}>استخدام شرائحي اليدوية</button>}
      </div>
      {active&&<p>التعريفة المصرية مفعلة. تتغيّر الفئة مع الاستهلاك. يظل الجدول اليدوي محفوظًا ولا يدخل الحساب حتى تختاريه.</p>}
      <details><summary>أسعار الطاقة ومقابل الخدمة حسب الاستهلاك</summary>
        <div className="seb-plus-grid">{tariffRows.map(r=><article key={r.range}>
          <h3>{r.range} ك.و.س</h3><p>{r.rule}</p><p>خدمة العملاء {r.fee} ج</p>
        </article>)}</div>
      </details>
    </>}
    {id===437&&<>
      <h2>محطة منزلية في مصر بقدرة ٥ كيلووات</h2>
      <p>تقديران منشوران مختلفان لتكلفة التركيب. راجعي مواصفات المكوّنات والبنود الداخلة في أي عرض. لا نفترض أن البطاريات أو الربط داخل السعر، ولا نستنتج التغطية من القدرة الاسمية.</p>
      <p>اكتبي في الأعلى نسبة الانخفاض المتوقعة في السحب من الشبكة وسنوات المقارنة، ثم أضيفي استهلاكك الشهري هنا. اختيار تكلفة يحسب الفاتورة ويملأ السعر في الأعلى. عدّلي الفاتورة يدويًا للعودة للحساب البسيط.</p>
      <label className="set-field">استهلاك شهري قبل التركيب بالكيلووات ساعة<input data-kwh inputMode="numeric" value={consumption} onChange={e=>{input(e.target.value);say('')}}/></label>
      <p>{link(powerSource,'شرائح أبريل ٢٠٢٦')} · {link('https://www.egyptera.org/ar/SolarStation.aspx','شروط الربط مع الشبكة')}</p>
      {approx&&<p data-savings>تقدير فرق الفاتورة مع الشرائح {approx.monthly.toFixed(2)} ج شهريًا.</p>}
      <div className="seb-plus-grid">{solarExamples.map(c=><article key={c.link}>
        <h3>{link(c.link,c.label)}</h3>
        <p>من {c.low.toLocaleString('ar-EG')} إلى {c.high.toLocaleString('ar-EG')} جنيه.</p>
        {approx&&approx.monthly>0&&<p>الاسترداد الحسابي من {(c.low/(approx.monthly*12)).toFixed(1)} إلى {(c.high/(approx.monthly*12)).toFixed(1)} سنة مع ثبات الافتراضات.</p>}
        <div className="seb-actions">{[c.low,c.high].map(cost=><button key={cost} data-price={cost} className="seb-btn" type="button" onClick={()=>simulate(String(cost))}>احسبي بسعر {cost} ج</button>)}</div>
      </article>)}</div>
      <button className="seb-btn" type="button" onClick={()=>simulate(v.quote||'')}>حساب الشرائح بسعر العرض المكتوب</button>
      {v.solarKwh&&<p>آخر حساب بالشرائح اعتمد على {v.solarKwh} ك.و.س قبل التركيب. أعيدي الحساب عند تغيير الاستهلاك هنا.</p>}
    </>}
    <p role="status">{msg}</p>
    <small>آخر مراجعة للمراجع في ٢٧ ديسمبر ٢٠٢٦. تحققي من أي تحديث رسمي قبل الاعتماد على النتيجة.</small>
  </section>;
}
