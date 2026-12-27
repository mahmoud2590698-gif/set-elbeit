import React,{useState} from 'react';
import {prepare,localDay,cell} from './shelf.mjs';
import {num,rows,day} from './household.mjs';
import {run} from '../../tool-engine.mjs';
import {repairServices} from '../../repair-references.mjs';
import {supplies,care,prevent,life,lifeSource,referenceAge} from './homeCare.mjs';
import type {ActionProps} from './Household';
import type {Fields} from './mediaStore';

const link=(url:string,label:string)=><a href={url} target="_blank" rel="noopener noreferrer">{label}</a>;
export default function HomeCare({id,values:v,apply}:ActionProps){
  const [index,select]=useState(0),[msg,say]=useState('');
  const [input,setInput]=useState<Fields>({}),[same,confirm]=useState(false);
  const guided=id===353||id===414;
  const options=id===349?supplies.map(t=>t.name):id===402?repairServices.map(s=>s.device+' · '+s.fault):
    id===420?life.map(r=>r.name):(id===353?care:prevent).map(r=>r.name);
  const material=supplies[index],guide=(id===353?care:prevent)[index],service=repairServices[index],appliance=life[index];
  const asof=v.asof||localDay().slice(0,id===420?7:10),key=id===353?'items':'rows';
  function put(make:()=>Fields){
    try{const next=make();run(id,next);apply(next);say('تحدّثت النتيجة. يمكنك حفظها على هذا الجهاز.')}
    catch(e){say((e as Error).message)}
  }
  function field(k:string,label:string,kind='decimal',fallback=''){
    return <label key={k} className="set-field">{label}<input data-house-field={k}
      type={['date','month'].includes(kind)?kind:'text'} inputMode={kind==='decimal'?'decimal':kind==='numeric'?'numeric':undefined}
      value={input[k]??fallback} onChange={e=>{setInput({...input,[k]:e.target.value});say('')}}/></label>
  }
  const previous=guided?rows(v[key]).find(([name])=>name===guide.name):undefined;
  const period=previous?.[1]||(guided&&'days' in guide?String(guide.days||''):'');
  const date=previous?.[2]||'';
  function schedule(){
    put(()=>{
      const last=input.last??date,days=input.days??period;
      if(!last||last>localDay())throw Error('أدخلي تاريخ آخر تنفيذ فعلي حتى اليوم.');
      if(!Number.isInteger(num(days))||num(days)<1)throw Error('اختاري الفترة بعدد صحيح من الأيام.');
      const old=rows(v[key]);
      if(old.filter(([n])=>n===guide.name).length>1)throw Error('يوجد أكثر من سطر بالاسم نفسه. حددي السطر الصحيح في الجدول أولًا.');
      if(previous&&last<previous[2])throw Error('سجّلتِ تاريخًا أحدث بالفعل. احتفظنا به.');
      const entry=[guide.name,String(num(days)),last];
      const next=old.map(r=>r[0]===guide.name?entry:r);
      if(!previous)next.push(entry);
      return {...v,asof,[key]:next.map(r=>r.join(' | ')).join('\n'),referenceSource:String(id)}
    });
  }
  const buffer=input.buffer??'12';
  const age=()=>{
    try{return input.bought?referenceAge(index,asof,input.bought,buffer):null}catch{return null}
  };
  const projection=id===420?age():null;
  return <section className="seb-plus" data-home-care={id}>
    <h2>{({349:'اختاري الخامة حسب الاستخدام',353:'دليل تنظيف الأجهزة',402:'قارني تكلفة الخدمة نفسها',414:'الوقاية حسب الموسم',420:'العمر المرجعي وخطة الادخار'} as Record<number,string>)[id]}</h2>
    <label className="set-field">{id===349?'الخامة':id===402?'الجهاز والعرض':id===414?'الإجراء':'الجهاز'}
      <select value={index} onChange={e=>{select(+e.target.value);setInput({});say('');confirm(false)}}>
        {options.map((n,i)=><option value={i} key={n}>{n}</option>)}
      </select>
    </label>
    {id===349&&<>
      <h3>{material.use}</h3><p>{material.tip}</p>
      <p>لا تخلطي أي مواد تنظيف. هوّي المكان واحفظي المنتجات في عبواتها الأصلية بعيدًا عن الأطفال. لا نفترض ملاءمة أي خامة للأسطح الحساسة.</p>
      <p>{link(material.link,'مرجع الاستخدام')} · {link('https://www.naturalstoneinstitute.org/consumers/care/','العناية بالحجر الطبيعي')} · {link('https://www.cdc.gov/hygiene/about/when-and-how-to-clean-and-disinfect-your-home.html','تنظيف البيت')}</p>
      {field('price','تكلفة الكمية التي ستشترينها بالجنيه')}
      <button type="button" className="seb-btn" onClick={()=>put(()=>{
        if(!v.budget?.trim())throw Error('اكتبي ميزانية الخامات في الأعلى.');
        if(!input.price?.trim())throw Error('أدخلي تكلفة الخامة.');
        return prepare(id,v,'items',[[material.name,cell(input.price,'التكلفة'),material.use,'لا']],{},true)
      })}>إضافة الخامة للميزانية</button>
    </>}
    {guided&&<>
      <h3>{guide.purpose}</h3>
      <ol>{guide.steps.map(s=><li key={s}>{s}</li>)}</ol>
      <p>{link(guide.link,'راجعي التعليمات الأصلية')}</p>
      <p>{id===353?'اختاري فترة مناسبة حسب تعليمات جهازك وكثافة استخدامه. إذا ارتبط التنظيف بعدد الدورات فاتبعي تنبيه الجهاز.':'هذه خطوات للوقاية. لا تضعي طُعومًا أو مبيدات في متناول الأطفال. اضبطي موعد التحقق حسب ظروف البيت.'}</p>
      <div className="seb-plus-grid">
        {field('last','آخر تنفيذ فعلي','date',date)}{field('days','تكرار المراجعة بالأيام','numeric',period)}
      </div>
      <button type="button" className="seb-btn" onClick={schedule}>{previous?'تحديث الموعد':'إضافة إلى جدول المواعيد'}</button>
      {previous&&Number.isFinite(Date.parse(previous[2]))&&Number.isInteger(num(previous[1]))&&num(previous[1])>0&&num(previous[1])<=730&&
       <p data-next>الموعد في الجدول <bdi>{day(previous[2],num(previous[1]))}</bdi></p>}
    </>}
    {id===402&&<>
      <h3>{service.service} · {service.amount} جنيه</h3>
      <p>{service.question}</p>
      <p>{link(service.link,'بند أنجز صيانتك')} · القاهرة الكبرى. هذا مثال منشور من مزوّد واحد، وقد تكون الزيارة أو القطع أو تفاصيل الإصلاح منفصلة. اختاري الخدمة المطابقة واكتبي سعرها وحدها في عرض السعر بالأعلى.</p>
      <p>لا تفكي جهازًا أو تختبري الغاز والكهرباء بنفسك. عند وجود خطر ابتعدي واطلبي مساعدة متخصصة فورًا.</p>
      <label><input type="checkbox" checked={same} onChange={e=>confirm(e.target.checked)}/> قارنت نفس نطاق الخدمة وفصلت أي بنود إضافية.</label>
      <p>اختيار المرجع سيعبئ الجهاز والعطل في الأعلى. لا يضيف سجل إصلاح وهميًا. تظل فواتيرك القديمة مستقلة.</p>
      <div className="seb-actions">
        <button type="button" className="seb-btn" disabled={!same} onClick={()=>put(()=>{
          if(!v.quote?.trim())throw Error('أدخلي عرض السعر في الأعلى.');
          return {...v,device:String(service.device),fault:String(service.fault),repairCode:String(service.code)}
        })}>مقارنة ببند الخدمة المنشور</button>
        {v.repairCode&&<button type="button" className="seb-btn" onClick={()=>{apply({...v,repairCode:''});say('أعيدت المقارنة إلى الفواتير الشخصية. أدخلي فاتورة سابقة إن كان الجدول فارغًا.')}}>العودة لسجل إصلاحاتي</button>}
      </div>
      {v.repairCode&&<p>المرجع المستخدم في الحساب الحالي هو {repairServices.find(r=>r.code===v.repairCode)?.service}. اضغطي زر المقارنة بعد اختيار بند آخر.</p>}
    </>}
    {id===420&&<>
      <h3>{appliance.name} · {appliance.years} سنة</h3>
      <p>{link(lifeSource,'الجدول ١١ من تقرير وزارة الطاقة الأمريكية لعام ٢٠١٥')}. متوسطات برنامج أمريكي قد تختلف عن عمر موديلك وظروف استخدامه في مصر. لا تُعد ضمانًا أو موعد انتهاء صلاحية.</p>
      <p>مرجع الحساب {asof}. حددي شهر المراجعة بالأعلى إذا تغيّر. الموعد المتأخر هو نهاية المتوسط، والمبكر يسبقه بهامش تختارينه بنفسك. سنة واحدة هامش تخطيطي قابل للتعديل.</p>
      <div className="seb-plus-grid">
        {field('ref','رمز فريد للجهاز','text','ج'+(rows(v.devices).length+1))}
        {field('bought','شهر الشراء','month')}{field('buffer','هامش التخطيط بالشهور','numeric','12')}
        {field('cost','تكلفة البديل اليوم')}{field('saved','مدخرات مخصصة للجهاز','decimal','0')}{field('monthly','ادخار شهري مخطط','decimal','0')}
      </div>
      {projection&&<p data-estimate>عمر الجهاز {projection.age} شهرًا. {projection.left>0?'باقٍ حتى المتوسط '+projection.left+' شهرًا.':'بلغ الجهاز المتوسط أو تجاوزه. لستِ مطالبة باستبداله لمجرد العمر.'}</p>}
      <button type="button" className="seb-btn" onClick={()=>put(()=>{
        const term=referenceAge(index,asof,input.bought||'',buffer);
        const name=cell(input.ref??'ج'+(rows(v.devices).length+1),'الرمز');
        if(!input.cost?.trim()||num(input.cost)<=0)throw Error('اكتبي تكلفة البديل اليوم.');
        return prepare(id,v,'devices',[[name,appliance.name,input.bought,term.early,term.late,cell(input.cost,'السعر'),cell(input.saved??'0','المدخر'),cell(input.monthly??'0','الادخار')]],{asof},true);
      })}>إضافة الجهاز وحساب الادخار</button>
    </>}
    <p role="status">{msg}</p>
    <small>راجَعنا الروابط في ٢٧ ديسمبر ٢٠٢٦. يفتح كل مرجع موقعًا خارجيًا باختيارك.</small>
  </section>;
}
