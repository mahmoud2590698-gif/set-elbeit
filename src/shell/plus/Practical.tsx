import React,{useState} from 'react';
import type {ActionProps} from './Household';
import {amount,capacity,comparison,spaceTips,gifts,ties,occasions,weddings,dates,answers,destinations,shortlist} from './practical.mjs';
import {cell,prepare} from './shelf.mjs';
import {rows} from './household.mjs';
import type {Fields} from './mediaStore';

function tryValue<T>(calc:()=>T):[T|null,string]{
  try{return [calc(),'']}catch(e){return [null,(e as Error).message]}
}
function Outing({values:v,apply}:ActionProps){
  const [budget,cap]=useState(''),[limit,distance]=useState(''),[notice,say]=useState('');
  const [places,set]=useState(()=>[...destinations,['','','']].map(([name,area,link])=>({name,area,link,cost:'',km:''})));
  function update(i:number,key:string,value:string){
    set(places.map((p,j)=>j===i?{...p,[key]:value}:p));say('');
  }
  const [pick,reason]=tryValue(()=>shortlist(places,budget,limit));
  const voted=new Set(rows(v.rows).map(([place])=>place));
  const waiting=pick?.filter(p=>!voted.has(p.name))??[];
  function add(){
    try{
      if(!waiting.length)return;
      apply(prepare(589,v,'rows',waiting.map(p=>[p.name,'']),{},true));
      say('أضيفت الأماكن دون أصوات. اكتبي كل اسم بجوار اختياره مرة واحدة في الجدول ثم أعيدي الحساب.');
    }catch(e){say((e as Error).message)}
  }
  return <section className="seb-plus" data-practical={589}>
    <h2>أماكن في حدود مشواركم</h2>
    <p>هذه أمثلة من القاهرة. أضيفي أماكن منطقتك أيضًا. نرتب الأقرب ثم الأرخص بالمسافات والأسعار التي تراجعينها بنفسك. لا نقرأ موقعك ولا نرسل بياناتك.</p>
    <div className="seb-plus-grid">
      <label className="set-field">ميزانية كل الأسرة<input inputMode="decimal" value={budget} onChange={e=>{cap(e.target.value);say('')}}/></label>
      <label className="set-field">أقصى مسافة للذهاب بالكيلومتر<input inputMode="decimal" value={limit} onChange={e=>{distance(e.target.value);say('')}}/></label>
    </div>
    <p>ضعي المسافة في اتجاه واحد. اجمعي التذاكر والانتقالات ذهابًا وعودة والمصروفات الأخرى في التكلفة. اتركي الحقلين فارغين لتجاوز المكان.</p>
    <div className="seb-plus-grid">{places.map((p,i)=><article key={i}>
      {p.link?<h3><a href={p.link} target="_blank" rel="noopener noreferrer">{p.name} · {p.area}</a></h3>:
        <label className="set-field">مكان من اختيارك<input maxLength={100} value={p.name} onChange={e=>update(i,'name',e.target.value)}/></label>}
      <label className="set-field">المسافة بالكيلومتر<input inputMode="decimal" value={p.km} onChange={e=>update(i,'km',e.target.value)}/></label>
      <label className="set-field">التكلفة الكلية<input inputMode="decimal" value={p.cost} onChange={e=>update(i,'cost',e.target.value)}/></label>
    </article>)}</div>
    {places.length<30&&<button type="button" className="seb-btn" onClick={()=>set([...places,{name:'',area:'',link:'',cost:'',km:''}])}>إدخال مكان آخر</button>}
    <div data-shortlist aria-live="polite">{reason?<p>{reason}</p>:pick?.length?<ol>{pick.map(p=><li key={p.name}>{p.name} · {p.km} كم · التكلفة {p.cost}{voted.has(p.name)?' · في التصويت':''}</li>)}</ol>:<p>لا يوجد مكان يحقق الشرطين.</p>}</div>
    <button type="button" className="seb-btn" disabled={!waiting.length} onClick={add}>إضافة الأماكن المناسبة للتصويت</button>
    <p role="status">{notice}</p>
    <small>تنتقل أسماء الأماكن فقط إلى جدول التصويت. تظل المقارنة مؤقتة على الشاشة.</small>
  </section>
}
function Guide({id,values:v,apply}:ActionProps){
  const [f,change]=useState<Fields>({place:'أسفل السرير',kind:'ملابس',tie:'أصدقاء',occasion:'قاعة مساءً',shelves:'1'});
  const [message,say]=useState(''),[index,select]=useState(0);
  const update=(key:string,value:string)=>{change({...f,[key]:value});say('')};
  const field=(key:string,label:string,type='decimal',example='')=><label className="set-field" key={key}>{label}
    <input data-param={key} maxLength={150} type={type==='date'?'date':'text'} inputMode={type==='decimal'?'decimal':'text'} placeholder={example} value={f[key]||''} onChange={e=>update(key,e.target.value)}/></label>;
  const choose=(key:string,label:string,choices:string[])=><label className="set-field">{label}
    <select data-param={key} value={f[key]} onChange={e=>update(key,e.target.value)}>{choices.map(t=><option key={t}>{t}</option>)}</select></label>;
  const menu=(label:string,items:any[][])=><label className="set-field">{label}
    <select data-options value={index} onChange={e=>{select(+e.target.value);say('')}}>{items.map(([name],i)=><option key={name} value={i}>{name}</option>)}</select></label>;
  const [fit,fitError]=tryValue(()=>capacity(f));
  const [sale,saleError]=tryValue(()=>comparison(f));
  const [proposal,proposalError]=tryValue(()=>Math.min(amount(f.limit,'الحد الشخصي'),amount(f.norm,'المبلغ المتعارف عليه')));
  const save=(label:string,doIt:()=>Fields)=><button type="button" className="seb-btn" data-insert onClick={()=>{
    try{
      const next=doIt();
      const table=id===396?'items':id===670?'ideas':'rows';
      if(rows(v[table]).length===rows(next[table]).length&&id!==722)throw Error('الاختيار موجود بالفعل، راجعي السطر في الجدول.');
      apply(next);say('تم تحديث الجدول والنتيجة. راجعي السطور قبل حفظها.');
    }catch(e){say((e as Error).message)}
  }}>{label}</button>;
  return <section className="seb-plus" data-practical={id}>
    {id===385&&<>
      <h2>هل يتسع المكان للصناديق؟</h2>
      {choose('place','نوع المساحة',Object.keys(spaceTips))}
      <p>{spaceTips[f.place]}</p>
      <p>استخدمي السنتيمتر بعد خصم مساحة السحب. ثبّتي الأثاث حسب تعليمات المصنّع، وضعي الأشياء الثقيلة في الأسفل. <a href="https://www.cpsc.gov/Newsroom/News-Releases/2026/CPSC-Urges-Fans-Anchor-TVs-and-Furniture-Before-Super-Bowl-LX" target="_blank" rel="noopener noreferrer">الوقاية من انقلاب الأثاث</a></p>
      <div className="seb-plus-grid">
        {field('width','العرض المتاح')}{field('depth','العمق المتاح')}{field('height','الارتفاع الصافي')}
        {f.place!=='أسفل السرير'&&field('shelves','عدد الرفوف المتساوية')}
        {field('boxWidth','عرض الصندوق')}{field('boxDepth','عمق الصندوق')}{field('boxHeight','ارتفاع الصندوق')}
      </div>
      <div data-advice aria-live="polite">{!fit?fitError:!fit.total?fit.tooTall?'ارتفاع الصندوق أكبر من الفتحة. اختاري صندوقًا أقصر.':'لا يسع العرض والعمق صندوقًا واحدًا. جرّبي مقاسًا أصغر.':
        <p>يسع المكان {fit.total} صندوقًا بطبقة واحدة لكل مستوى، {fit.per} لكل مستوى. {fit.turn?'أديري قاعدة الصناديق ربع دورة.':'ضعي العرض بمحاذاة عرض المكان.'} نحسب الاتجاهين الموحدين فقط. تحققي من تحمّل الرف وإمكانية سحب الصناديق فعليًا.</p>}</div>
      {fit&&fit.total>0&&<>{field('thing','محتوى الصناديق','text')}{save('إضافة الصناديق إلى الجرد',()=>prepare(id,v,'rows',[['صناديق '+cell(f.thing,'المحتوى'),f.place,fit.total]]))}</>}
    </>}
    {id===396&&<>
      <h2>قدّري السعر من مبيعات مشابهة</h2>
      {choose('kind','نوع القطعة',['ملابس','جهاز','أثاث'])}
      <p>{f.kind==='ملابس'?'قارني المقاس والخامة والحالة، ووضحي أي عيوب للمشترية.':f.kind==='جهاز'?'طابقي رقم الطراز والعمر والملحقات وحالة التشغيل. افصلي حساباتك وامسحي بياناتك وفق تعليمات الجهاز قبل التسليم.':'قارني الأبعاد والخامة والحالة، وحددي من يتحمل النقل والفك.'}</p>
      <p>اختاري ٣ إلى ١٥ عملية بيع حديثة في منطقتك لنفس الحالة وبنفس العملة. استخدمي أسعار البيع الفعلية، واستبعدي رسوم التوصيل من جميع المقارنات.</p>
      {field('prices','أسعار صفقات مماثلة بفاصلة','text','٣٠٠، ٢٨٠، ٣٥٠')}{field('repair','فرق إصلاح غير محسوب في المقارنات إن وجد')}
      <p data-advice aria-live="polite">{sale?'نطاق العينة من '+sale.min+' إلى '+sale.max+'، والوسيط '+sale.median+'. نقطة بداية بعد طرح فرق الإصلاح '+sale.price+'. بإمكانك تغييرها في الجدول.':saleError}</p>
      {sale&&<>
        {field('item','اسم القطعة','text')}{field('buy','سعر شرائها')}{field('fee','العمولة بالنسبة المئوية')}
        {save('استخدام التقدير وحساب الصافي',()=>prepare(id,v,'items',[[cell(f.item,'القطعة'),amount(f.buy,'الشراء',true),sale.price,amount(f.fee,'العمولة',true,50)]]))}
      </>}
      <h3>قبل التسليم</h3>
      <ul><li>اتّفقي على السعر وطريقة التسليم داخل المنصة. اختاري مكانًا عامًا مناسبًا للمعاينة.</li><li>راجعي وصول المبلغ في حسابك مباشرة. صورة التحويل أو رسالة المشتري وحدها لا تؤكد الدفع.</li><li>لا تعطي رمز تحقق أو بيانات بطاقة ولا تردّي مبلغًا زائدًا بناءً على طلب مجهول.</li></ul>
      <p><a href="https://www.ebay.com/help/selling/listings/selecting-pricing/pricing-items?id=4133" target="_blank" rel="noopener noreferrer">فكرة المقارنات</a> · <a href="https://help.dubizzle.com.eg/hc/ar/articles/4406982284047" target="_blank" rel="noopener noreferrer">دوبيزل مصر</a> · <a href="https://consumer.ftc.gov/consumer-alerts/2022/07/selling-stuff-online-heres-how-avoid-scam" target="_blank" rel="noopener noreferrer">الاحتيال في البيع</a></p>
      <small>حساب الوسيط والخصم طريقة تقديرية داخل الأداة. لا نستعلم عن سعر السوق.</small>
    </>}
    {id===610&&<>
      <h2>شكر بسيط للمعلم</h2><p>راجعي سياسة المدرسة قبل شراء أي شيء. يمكن تقديم رسالة شكر بلا شراء.</p>
      {menu('فكرة الهدية',gifts)}<p data-advice>{gifts[index][1]}</p>
      {field('teacher','اسم المعلمة أو المعلم','text')}{field('price','ميزانية الهدية إن كانت بمقابل')}
      {save('إضافة الهدية المخطط لها',()=>prepare(id,v,'rows',[[cell(f.teacher,'اسم المعلم'),gifts[index][0],amount(f.price,'ميزانية الهدية'),'لا']]))}
    </>}
    {id===619&&<>
      <h2>ماذا أرتدي وماذا أقدّم؟</h2>
      {choose('tie','صلة القرابة',Object.keys(ties))}{choose('occasion','المكان والوقت',Object.keys(occasions))}
      <p>{ties[f.tie]}</p><p>{occasions[f.occasion]}</p>
      <p>الهدية اختيارية. إذا رغبتِ بمبلغ، اسألي عن المعتاد لنفس درجة القرب، واختاري حدًا يناسبك. نعرض الأقل من الرقمين.</p>
      {field('norm','عرف الأسرة أو المجموعة حسب صلة القرابة')}{field('limit','الحد المريح لك')}
      <p data-advice>{proposal?'اختيار في حدودك '+proposal+'، ويمكن تعديل المبلغ في الجدول.':proposalError}</p>
      {proposal&&<>{field('event','اسم المناسبة','text')}{field('day','تاريخها','date')}
        {save('تسجيل المبلغ في المناسبات',()=>prepare(id,v,'rows',[[cell(f.event,'المناسبة'),f.day,proposal]]))}</>}
    </>}
    {id===636&&<>
      <h2>فكرة للتوفير في كل بند</h2>
      {menu('بند الفرح',weddings)}<p data-advice>{weddings[index][1]}</p>
      {field('first','إجمالي العرض الأصلي')}{field('second','إجمالي البديل')}
      {save('إضافة العرضين ومقارنة التكاليف',()=>prepare(id,v,'rows',[[weddings[index][0],amount(f.first,'العرض الأصلي'),amount(f.second,'البديل')]],{},true))}
    </>}
    {id===670&&<>
      <h2>خروجات ووقت مشترك</h2><p>أفكار لا تتطلب شراءً عند توافر الأدوات أو المكان المجاني القريب. ضعي ميزانية الخروجة وعدد المرات بالأعلى، وعدّلي تكلفة أي انتقال في الجدول.</p>
      {menu('الفكرة',dates)}<p data-advice>{dates[index][4]} · {dates[index][2]} د · {dates[index][3]}</p>
      {save('إضافة الفكرة لجدول الشهر',()=>prepare(id,v,'ideas',[dates[index].slice(0,4)],{},true))}
      {save('إضافة باقي الأفكار المجانية',()=>prepare(id,v,'ideas',dates.filter(r=>!rows(v.ideas).some(([n])=>n===r[0])).map(r=>r.slice(0,4)),{},true))}
    </>}
    {id===722&&<>
      <h2>ردود للمتجر</h2>
      {menu('موضوع السؤال',answers)}<p data-advice>{answers[index][1].replace('{الاسم}',()=>v.name?.trim()||'…')}</p>
      <p>أدخلي اسم العميلة بالأعلى. حدّثي النص في الجدول بتفاصيل الطلب الفعلية قبل استخدامه.</p>
      {save('تجهيز الرد بالاسم',()=>prepare(id,v,'rows',[answers[index]],{q:answers[index][0],name:cell(v.name,'اسم العميلة')},true))}
    </>}
    <p role="status">{message}</p>
    <small>يُحفظ الجدول عند اختيار حفظ على هذا الجهاز. الحقول المساعدة مؤقتة.</small>
  </section>
}
export default function Practical(props:ActionProps){return props.id===589?<Outing {...props}/>:<Guide {...props}/>}
