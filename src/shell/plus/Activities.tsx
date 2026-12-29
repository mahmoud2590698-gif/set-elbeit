import React,{useEffect,useRef,useState} from 'react';
import type {Fields} from './mediaStore';
import './plus.css';

function speak(text:string,feedback:(s:string)=>void) {
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){feedback('النطق غير متاح في هذا المتصفح.');return}
  const synth=window.speechSynthesis;
  const voice=synth.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith('ar'));
  if(!voice){feedback('لم يُعثر على صوت عربي محلي. ثبّتي صوتًا عربيًا على الجهاز للنطق دون إرسال أي نص.');return}
  const speech=new SpeechSynthesisUtterance(text);
  speech.lang=voice.lang;speech.voice=voice;speech.rate=.9;
  speech.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))feedback('تعذر النطق على الجهاز.')};
  synth.cancel();synth.speak(speech);feedback('');
}
type Segment={name:string;seconds:number};
function studyPlan(output:string[]):Segment[] {
  const mins=(s:string)=>Number(s.slice(0,2))*60+Number(s.slice(3));
  return output.flatMap(line=>{
    const m=line.match(/^(\d\d:\d\d) إلى (\d\d:\d\d): (.*)$/);
    if(!m)return [];
    const seconds=(mins(m[2])-mins(m[1]))*60;
    return seconds>0?[{name:m[3],seconds}]:[];
  });
}
const quiet=['اختاري مكانًا هادئًا وخذي وقتك.','لاحظي لونًا حولك وتفاصيله.','استمعي لصوت قريب ثم صوت أبعد.','انتبهي لملمس شيء في يدك.','تذكّري لحظة لطيفة من يومك.','أنهي التمرين على مهلك.'];
const display=(n:number)=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');

function Timer({plan,spoken=false}:{plan:Segment[];spoken?:boolean}){
  const total=plan.reduce((a,b)=>a+b.seconds,0);
  const [elapsed,setElapsed]=useState(0),[running,setRunning]=useState(false),[msg,say]=useState('');
  const stopAt=useRef(0),lastVoice=useRef(-1);
  const completed=elapsed>=total;
  let passed=0,index=0;
  while(index<plan.length-1 && elapsed>=passed+plan[index].seconds)passed+=plan[index++].seconds;
  const remaining=completed?0:plan[index].seconds-(elapsed-passed);
  const tick=()=>{
    const left=Math.max(0,Math.ceil((stopAt.current-Date.now())/1000));
    setElapsed(Math.max(0,total-left));
    if(left<=0)setRunning(false);
  };
  useEffect(()=>{
    if(!running)return;
    const t=window.setInterval(tick,200);
    document.addEventListener('visibilitychange',tick);
    return ()=>{clearInterval(t);document.removeEventListener('visibilitychange',tick)};
  },[running,total]);
  useEffect(()=>{
    if(spoken&&running&&lastVoice.current!==index){
      lastVoice.current=index;speak(plan[index].name,say);
    }
  },[index,running,spoken]);
  useEffect(()=>()=>{if(spoken)window.speechSynthesis?.cancel()},[spoken]);
  function pause(){tick();setRunning(false);lastVoice.current=-1;if(spoken)window.speechSynthesis?.cancel()}
  function start(){
    if(completed)setElapsed(0);
    stopAt.current=Date.now()+(completed?total:total-elapsed)*1000;
    setRunning(true);
  }
  return <div data-timer>
    <p role="status">{completed?'اكتملت الجلسة':plan[index].name}</p>
    <strong className="seb-countdown" dir="ltr">{display(remaining)}</strong>
    <progress value={elapsed} max={total} aria-label="تقدم المؤقت" style={{width:'100%'}}/>
    <p>المرحلة {index+1} من {plan.length} · المتبقي الكلي <bdi>{display(total-elapsed)}</bdi></p>
    <div className="seb-actions">
      <button type="button" className="seb-btn primary" onClick={running?pause:start}>{running?'إيقاف مؤقت':elapsed&&!completed?'استئناف المؤقت':'بدء المؤقت'}</button>
      <button type="button" className="seb-btn" onClick={()=>{pause();setElapsed(0);say('')}}>إعادة المؤقت</button>
    </div><p className="seb-note">أبقي صفحة الأداة مفتوحة حتى انتهاء الجلسة. {msg}</p>
  </div>;
}

type Point={label:string;value:number};
function Chart({name,points}:{name:string;points:Point[]}) {
  if(!points.length)return null;
  const sample=points.slice().sort((a,b)=>a.label.localeCompare(b.label));
  const xs=sample.map(p=>Date.parse(p.label.replace(' ','T')+(p.label.includes(' ')?':00Z':'T00:00:00Z')));
  const ys=sample.map(p=>p.value),lo=Math.min(...ys),hi=Math.max(...ys);
  const data=sample.map((point,i)=>({
    ...point,x:xs.at(-1)===xs[0]?180:42+292*(xs[i]-xs[0])/(xs.at(-1)-xs[0]),
    y:hi===lo?74:126-100*(point.value-lo)/(hi-lo)
  }));
  return <article data-chart>
    <h3>{name}</h3>
    <svg viewBox="0 0 360 166" role="img" aria-label={name+' من '+sample[0].label+' إلى '+sample.at(-1).label} direction="ltr">
      {[26,76,126].map(y=><line key={y} x1="42" x2="334" y1={y} y2={y} stroke="#b4cac5" strokeDasharray="3 3"/>)}
      <g fill="#164239" fontSize="12">
        <text x={3} y={hi===lo?78:31}>{hi}</text>
        {hi!==lo&&<text x="3" y="130">{lo}</text>}
        <text x="40" y="151">{sample[0].label}</text>
        {sample.length>1&&<text textAnchor="end" x="334" y="151">{sample.at(-1).label}</text>}
      </g>
      <polyline fill="none" stroke="#296d60" strokeWidth={2.7} points={data.map(p=>p.x+','+p.y).join(' ')}/>
      {data.map((p,i)=><circle key={i} r={4} cx={p.x} cy={p.y} fill="#a14625" stroke="white"><title>{p.label+' · '+p.value}</title></circle>)}
    </svg>
    <p>أحدث قراءة <bdi>{sample.at(-1).value}</bdi> · {sample.length} قياس</p>
    <details><summary>جدول القياسات</summary>{sample.map((p,i)=><p key={i}><bdi>{p.label}</bdi> · {p.value}</p>)}</details>
  </article>;
}
const number=(x:string)=>Number(x.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace('٫','.'));
function ChartSet({id,values}:{id:number;values:Fields}){
  const rows=values.rows.split('\n').filter(s=>s.trim()).map(s=>s.split('|').map(x=>x.trim()));
  const series=(index:number)=>rows.map(r=>({label:r[0],value:number(r[index])}));
  const readings=(type:string,position=0)=>rows.filter(r=>r[2]===type).map(r=>({label:r[0]+' '+r[1],value:number(r[3].split('/')[position])}));
  return <><h2>تغيّر القياسات بمرور الوقت</h2>
    <p>خط يربط القيم التي أدخلتِها فقط. تختلف المقاييس بين الرسوم، ولا تعرض حدودًا أو تشخيصًا.</p>
    <div className="seb-plus-grid">
      {id===166?<><Chart name="الوزن بالكيلوغرام" points={series(1)}/><Chart name="الطول بالسنتيمتر" points={series(2)}/></>:
       id===509?<Chart name={values.name} points={series(1)}/>:<>
        <Chart name="الضغط الانقباضي" points={readings('ضغط')}/>
        <Chart name="الضغط الانبساطي" points={readings('ضغط',1)}/>
        <Chart name="السكر" points={readings('سكر')}/>
       </>}
    </div>
  </>;
}

export default function Activities({id,values,output}:{id:number;values:Fields;output:string[]}) {
  const [mins,setMins]=useState(10),[message,feedback]=useState('');
  useEffect(()=>{if(id===842||id===563){window.speechSynthesis?.getVoices();return()=>window.speechSynthesis?.cancel()}},[id]);
  const study=id===218?studyPlan(output):[];
  const activity=mins<=3?'شاهدي تفاصيل مكان قريب دون هاتف':mins<8?'ارسمي شيئًا بسيطًا بالقلم والورق':mins<16?'اقرئي بضع صفحات من كتاب ورقي':'مارسي هواية يدوية تحبينها';
  if(!output.length&&![563,580].includes(id))return null;
  return <section data-activity={id} className="seb-plus">
    {id===218&&study.length>0&&<><h2>مؤقت المذاكرة والراحة</h2><Timer plan={study}/></>}
    {id===563&&<><h2>ثلاث دقائق هادئة</h2><p>ست مراحل بصوت الجهاز عند توفر صوت عربي محلي. يمكنكِ التوقف متى شئتِ.</p><Timer plan={quiet.map(name=>({name,seconds:30}))} spoken/></>}
    {id===580&&<><h2>استراحة بعيدًا عن الشاشة</h2>
      <label className="set-field">دقائق الاستراحة المتاحة<input type="number" min="1" max="120" value={mins||''} onChange={e=>setMins(Number(e.target.value))}/></label>
      {mins>0&&mins<=120&&Number.isInteger(mins)?<Timer key={mins} plan={[{name:activity,seconds:mins*60}]}/>:<p>اختاري عددًا صحيحًا بين دقيقة و١٢٠ دقيقة.</p>}</>}
    {[166,444,509].includes(id)&&<ChartSet id={id} values={values}/>}
    {id===842&&<><h2>اسمعي البطاقة</h2><div className="seb-actions">
      {output.slice(1,3).map((line,i)=><button className="seb-btn" key={i} onClick={()=>speak(line.replace(/^[^:]+:\s*/,''),feedback)}>{i?'نطق الخلف':'نطق الوجه'}</button>)}
      <button className="seb-btn" onClick={()=>window.speechSynthesis?.cancel()}>إيقاف الصوت</button></div><p role="status">{message}</p></>}
  </section>;
}
