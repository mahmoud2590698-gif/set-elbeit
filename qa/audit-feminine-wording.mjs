// Advisory audit: masculine second-person address forms in user-visible strings.
// The house style is feminine address (اختاري، احسبي). This lists candidates for the
// wording owner; it never auto-fixes and exits 0.
import fs from 'node:fs';
const root=new URL('..',import.meta.url).pathname;
const files=['src/tool-definitions.mjs','src/Workshop.tsx','src/tool-engine-recent.mjs','src/tool-engine.mjs'];
// masculine imperatives/address words; flag only when NOT followed by feminine ي/ين suffix
const stems=['اختار','اكتب','احسب','جهز','راجع','أدخل','ادخل','سجل','احفظ','استخدم','اضغط','اختر','حدد','امسح','انسخ','حمل','صدّر','صدّري','ابدأ','اتبع','ضع','قارن','عدّل','اعرض','افتح','أرسل','شارك','اطبع','جرّب','جرب','املأ','اختم','ثبّت','ركّز','وازن','قسّم','رتّب','نظّف','خطّط','وزّع','راقب','دوّن','قيس','لخّص'];
const re=new RegExp('(^|[^\\p{L}])('+stems.join('|')+')(?![\\p{L}])','gu');
const findings=[];
for(const f of files){
  let src;try{src=fs.readFileSync(root+f,'utf8')}catch{continue}
  const lines=src.split('\n');
  lines.forEach((ln,i)=>{
    // only string literals (crude but effective here)
    for(const m of ln.matchAll(/'([^']{2,120})'/g)){
      const s=m[1];
      if(!/[\u0600-\u06FF]/.test(s))continue;
      let mm;const r2=new RegExp(re.source,'gu');
      while((mm=r2.exec(s))){
        findings.push({file:f,line:i+1,form:mm[2],text:s.slice(0,80)});
      }
    }
  });
}
// dedupe by form+text
const seen=new Set();const uniq=findings.filter(x=>{const k=x.form+'|'+x.text;if(seen.has(k))return false;seen.add(k);return true});
const byForm={};for(const u of uniq)byForm[u.form]=(byForm[u.form]||0)+1;
console.log(JSON.stringify({candidates:uniq.length,byForm,sample:uniq.slice(0,40)},null,2));
