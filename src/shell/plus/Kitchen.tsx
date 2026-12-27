import React,{useState} from 'react';
import type {ActionProps} from './Household';
import type {Fields} from './mediaStore';
import {amount} from './practical.mjs';
import {localDay,prepare,cell} from './shelf.mjs';
import {num,rows,round} from './household.mjs';
import {sources,inSeason,pantry,alternatives,fixes,marinades,freezer,dishes,holidays,cuts,localPairs} from './kitchenData.mjs';

const months=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const links=(url:string,label:string)=><a href={url} target="_blank" rel="noopener noreferrer">{label}</a>;
function Seasons(){return <small>مواسم تقريبية من تقاويم توريد مصرية. يختلف التوفر حسب المنطقة والصنف والطقس. {links(sources.supply,'نايل سبلايز')} · {links(sources.harvest,'بي إن بي')} · {links(sources.fruit,'زاد')}</small>}
function ColdNote(){return <p>مدد الفريزر للجودة عند تجميد مستمر عند −١٨°م أو أبرد. التاريخ وحده لا يحدد سلامة الطعام. قسّمي البقايا في عبوات ضحلة وأدخليها الثلاجة أو الفريزر خلال ساعتين، أو ساعة إذا تجاوز الجو ٣٢°م. {links(sources.cold,'جدول التخزين')} · {links(sources.leftover,'حفظ البقايا')}</p>}

export default function Kitchen({id,values:v,apply}:ActionProps){
  const [f,set]=useState<Fields>({month:String(new Date().getMonth()+1),weight:'1',same:'',type:'عدس'});
  const [index,select]=useState(0),[msg,say]=useState('');
  const change=(key:string,value:string)=>{set(s=>({...s,[key]:value}));say('')};
  const field=(key:string,label:string,kind='decimal')=><label className="set-field">{label}
    <input data-kit={key} maxLength={90} type={kind==='decimal'?'text':kind} inputMode={kind==='decimal'?'decimal':undefined} value={f[key]||''} onChange={e=>change(key,e.target.value)}/></label>;
  const choose=(key:string,label:string,items:string[])=><label className="set-field">{label}
    <select data-kit={key} value={f[key]??items[0]} onChange={e=>change(key,e.target.value)}>{items.map(x=><option key={x}>{x}</option>)}</select></label>;
  const menu=(label:string,items:unknown[][])=><label className="set-field">{label}
    <select value={index} data-recipe onChange={e=>{select(+e.target.value);say('')}}>{items.map((r,i)=><option key={i} value={i}>{String(r[0])}{id===22?' ← '+r[1]:''}</option>)}</select></label>;
  const button=(label:string,make:()=>Fields)=><button type="button" className="seb-btn" data-prepare onClick={()=>{
    try{
      const prepared=make();
      if(!prepared)return;
      apply(prepared);say('راجعي الجدول والنتيجة، ثم احفظي اختياراتك إذا رغبتِ.');
    }catch(e){say((e as Error).message)}
  }}>{label}</button>;
  const dated={asof:v.asof||localDay()};
  const [veg,fruit]=inSeason(+f.month);
  const marinade=marinades[index] as [string,number,number,[string,number][]];
  const food=freezer[index] as [string,number,number,string];
  const provisions=pantry[index] as [string,string,string,number,string,string];
  const weight=num(f.weight);
  const found=new Set(rows(v.items).map(([name])=>name));
  const replace=(key:string,items:(string|number)[][],props:Fields)=>{
    const result=prepare(id,{...v,[key]:''},key,items,props);
    if(v[key]?.trim()&&result[key]!==v[key]&&!window.confirm('سيستبدل الاختيار سطور الجدول الحالية. هل تودّين المتابعة؟'))return null;
    return result;
  };
  return <section className="seb-plus" data-kitchen={id}>
    {id===10&&<>
      <h2>إيه الموجود في موسمه؟</h2>
      <label className="set-field">شهر التسوق<select data-kit="month" value={f.month} onChange={e=>{set(s=>({...s,month:e.target.value,veg:'',fruit:'',vegPrice:'',fruitPrice:''}));say('')}}>
        {months.map((m,i)=><option value={i+1} key={m}>{m}</option>)}</select></label>
      <p data-season>خضار · {veg.join('، ')}<br/>فاكهة · {fruit.join('، ')}</p>
      <Seasons/>
      <p>أدخلي تكلفة الكمية التي تحتاجينها لكل وجبة من سوقك. يُستخدم الصنف الموجود بالجدول بسعره المسجل. يبدأ الجدول بأسبوع إذا تركتِ الأيام فارغة.</p>
      <div className="seb-plus-grid">
        {choose('veg','اختاري الخضار',veg)}{field('vegPrice','تكلفة الخضار')}
        {choose('fruit','اختاري الفاكهة',fruit)}{field('fruitPrice','تكلفة الفاكهة')}
        {field('type','مصدر البروتين','text')}{field('proteinPrice','تكلفة البروتين')}
      </div>
      {button('تجهيز المنيو بأسعار السوق',()=>{
        const selected=[[f.veg||veg[0],'خضار','vegPrice'],[f.fruit||fruit[0],'فاكهة','fruitPrice'],[cell(f.type,'البروتين'),'بروتين','proteinPrice']];
        const list=selected.filter(([name])=>!found.has(name)).map(([name,kind,key])=>[name,kind,amount(f[key],'تكلفة '+name)]);
        return prepare(id,v,'items',list,{days:v.days||'7'},true);
      })}
    </>}
    {id===22&&<>
      <h2>قاموس البدائل حسب الاستخدام</h2>
      {menu('المكوّن وبديله',alternatives)}
      <p>{alternatives[index][3]}</p>
      <p>بداية تقريبية بنفس وحدة القياس. أدخلي الكمية المطلوبة بالأعلى. راجعي المكونات قبل الاستبدال، خصوصًا في حالة الحساسية. السعر يتوقف على المتاح في سوقك.</p>
      {button('إضافة البديل وحساب الكمية',()=>prepare(id,v,'table',[alternatives[index]],{missing:String(alternatives[index][0])}))}
    </>}
    {id===30&&<>
      <h2>تتبيلة بالوزن وموعد البدء</h2>
      {menu('اختاري الطبق',marinades)}
      {field('weight','وزن اللحم أو الدجاج أو السمك بالكيلوجرام')}
      {weight>0&&weight<=100?<ul data-scaled>{marinade[3].map(([n,g])=><li key={n}>{n} · {round(g*weight)} جم</li>)}</ul>:<p>أدخلي وزنًا موجبًا حتى ١٠٠ كجم.</p>}
      <p>اخلطي المكونات وغطّي بها القطع في وعاء مغطى بالثلاجة لمدة {marinade[1]*60} دقيقة مقترحة للنكهة. تخلّصي من التتبيلة الملامسة للطعام النيئ.</p>
      <p>تحققي بميزان حرارة الطعام من بلوغ {marinade[2]}°م على الأقل في الداخل{index===2||index===3?' مع راحة ٣ دقائق لقطع اللحم الكاملة قبل التقطيع':''}. {links(sources.marinade,'التتبيل')} · {links(sources.heat,'درجات النضج')}</p>
      <p>اكتبي الوقت الحالي في أول النموذج. مدة الطهي للتخطيط فقط، وتُحتسب ضمنها فترة الراحة عند الحاجة.</p>
      <div className="seb-plus-grid">{field('serve','تقديم اليوم','time')}{field('cook','دقائق الطهي والراحة')}</div>
      {button('إدراج التتبيلة وحساب المواعيد',()=>{
        const kg=amount(f.weight,'الوزن',false,100);
        return prepare(id,v,'items',[[marinade[0]+' ('+kg+' كجم)',f.serve,marinade[1],f.cook]]);
      })}
    </>}
    {id===31&&<>
      <h2>أسباب محتملة وحلول للتجربة</h2>
      {menu('اللي حصل في الطبخة',fixes)}
      <p>{fixes[index][1]}</p><p><strong>جربي في المرة القادمة</strong> {fixes[index][2]}</p>
      {button('إضافة الحل إلى الملاحظات',()=>prepare(id,v,'notes',[fixes[index]],{symptom:fixes[index][0]}))}
    </>}
    {id===35&&<>
      <h2>دليل التفريز حسب الطبق</h2>
      {menu('ما الذي تريدين تجميده؟',freezer)}
      <p data-storage>{food[3]}</p>
      {food[1]>0?<><p>مدة الجودة المرجعية بالأشهر · {food[1]}{food[2]!==food[1]?' إلى '+food[2]:''}. نختار بداية المدى للمراجعة، ويمكن تعديلها بالجدول.</p>
        {field('frozen','تاريخ التجميد، أو اتركيه فارغًا للتخطيط','date')}</>:<p>سيُسجّل كصنف لا يُنصح بتجميده.</p>}
      <ColdNote/>
      {button('إضافة إلى متابعة الفريزر',()=>prepare(id,v,'items',[[food[0],food[1]?'نعم':'لا',food[1]?f.frozen||'-':'-',food[1]||'-']],dated))}
    </>}
    {id===38&&<>
      <h2>من المطبخ المصري</h2>
      {menu('وصفات منزلية مبسطة',dishes)}
      <p><b>المقادير</b> {dishes[index][1]}</p>
      <ol data-method>{dishes[index][2].split('. ').map(step=><li key={step}>{step}</li>)}</ol>
      {dishes[index][3]&&links(dishes[index][3],'قراءة عن الطبق')}
      {field('last','آخر مرة طبختِها، اتركيه فارغًا إذا كانت أول مرة','date')}
      {button('إضافة الطبق لقائمة الترشيح',()=>prepare(id,v,'dishes',[[dishes[index][0],f.last||'لا']],dated,true))}
    </>}
    {id===51&&<>
      <h2>مونة بالموسم والدفعات</h2>
      {menu('تحضير للفريزر',pantry)}
      <p>{provisions[1]} · {provisions[3]} جم من {provisions[2]} لكل دفعة قبل التجهيز. أدخلي عدد الدفعات المطلوبة بالأعلى.</p>
      <ol data-method>{provisions[4].split('. ').map(step=><li key={step}>{step}</li>)}</ol>
      <p>ثبّتي مدة كل دفعة مع زيادة الكمية. {links('https://nchfp.uga.edu/how/freeze/vegetable/'+provisions[5],'دليل التحضير والتجميد')} · {links(sources.blanch,'السلق والتبريد')}</p>
      <Seasons/>
      {button('حساب خامات الدفعات',()=>replace('items',[[provisions[2],provisions[3],'جم']],{base:'1',target:v.target||'1'}))}
    </>}
    {id===75&&<>
      <h2>قائمة حسب المناسبة</h2>
      {menu('المناسبة',holidays)}
      <p>{holidays[index][1]} {links(holidays[index][3],'مرجع المناسبة')}</p>
      <ul>{holidays[index][2].split('، ').map(t=><li key={t}>{t}</li>)}</ul>
      {field('day','موعد المناسبة بعد التأكد من التقويم المحلي','date')}
      {button('إضافة التجهيزات للتقويم',()=>prepare(id,v,'events',[[holidays[index][0],f.day,holidays[index][2]]],dated))}
    </>}
    {id===76&&<>
      <h2>كل قطعة بطريقتها</h2>
      {menu('اختاري القطعة',cuts)}
      <article data-method><h3>{cuts[index][1]}</h3><p>{cuts[index][2]}</p></article>
      <p>قيسي حرارة الداخل بميزان طعام. لقطع البقري والضأن الكاملة ٦٣°م على الأقل مع ٣ دقائق راحة، وللمفروم ٧١°م على الأقل. {links(sources.heat,'دليل الطهي')}</p>
      <ColdNote/>
      <p>تقسيم الأضحية المعتادة لأهل البيت والأقارب والفقراء أثلاثًا من الخيارات المستحبة وفق {links(sources.eid,'دار الإفتاء المصرية')}. راجعي دار الإفتاء في حالتك الخاصة. النسب المقترحة تقريبية وقابلة للتعديل.</p>
      <p>أكملي الوزن وحجم الكيس وأشهر المراجعة أعلى الصفحة. اختاري من الجدول مدة تناسب نوع القطعة والحفظ.</p>
      {button('حساب الأكياس على أثلاث تقريبية',()=>replace('shares',[['أهل البيت',33.333333],['الأقارب',33.333333],['الفقراء',33.333334]],dated))}
    </>}
    {id===93&&<>
      <h2>قارني المحلي بالمستورد</h2>
      {menu('الصنف المستورد',localPairs)}
      <p><b>{localPairs[index][1]}</b> · {localPairs[index][2]}</p>
      <p>راجعي بلد الإنتاج على العبوة. قارني السعرين لنفس الوحدة، مثل كيلو أو لتر. احسبي عدد هذه الوحدات التي تستخدمينها شهريًا.</p>
      <div className="seb-plus-grid">{field('foreign','سعر الوحدة المستوردة')}{field('home','سعر الوحدة المحلية')}{field('quantity','الوحدات شهريًا')}</div>
      {choose('same','هل يفي البديل بالغرض بعد المقارنة؟',['','نعم','لا'])}
      {button('تسجيل المقارنة وحساب الفرق',()=>{
        if(!f.same)throw Error('حددي أولًا إن كان البديل يؤدي الغرض.');
        return prepare(id,v,'pairs',[[...localPairs[index].slice(0,2),amount(f.foreign,'سعر المستورد'),amount(f.home,'سعر المحلي'),f.same,amount(f.quantity,'عدد الوحدات')]],{},true);
      })}
    </>}
    <p role="status">{msg}</p>
    <small>ينتقل اختيارك إلى الجدول. الحقول المساعدة مؤقتة.</small>
  </section>
}
