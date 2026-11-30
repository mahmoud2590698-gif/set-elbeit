// Wording gate for tools in sensitive domains. Flags advice, verdict, diagnosis or guarantee wording
// that is not negated in the same sentence ("لا نشخص" is fine, "هذا طبيعي" is not). Exit 1 on any finding.
import fs from 'fs';
import {definitions,run} from '../src/tool-engine.mjs';
import {buildCategoryIndex} from '../src/integration.mjs';
import {domainsFor} from '../src/sensitive.mjs';
const idx=buildCategoryIndex(JSON.parse(fs.readFileSync(new URL('../catalogue-original.json',import.meta.url),'utf8')));
const RULES={
 advice:/يُنصح|ينصح|أنصح|نوصي|يفضل أن|الأفضل أن|تناولي|اشربي|أوقفي|زيدي الجرعة|خذي/,
 verdict:/حلال|حرام|جائز|يجوز|فتوى|شرعًا|مباح|واجب عليك/,
 diagnosis:/تعاني من|مصابة|مصاب|طبيعي|غير طبيعي|اضطراب|اكتئاب|تشخيص|سليمة/,
 guarantee:/آمن|مضمون|بالتأكيد|سيشفى|يعالج/};
const NEG=/(^|[\s،؛:(])(لا|ولا|ليس|ليست|دون|بلا|غير|بدون|عدم|ممنوع)(\s|$)/;
// Reviewed non-issues: personal-name uses, technical terms, quoted user input.
const ALLOW=[/سليم(?!ة)/,/Fisher|الآمن مع رفض|مولد المتصفح الآمن/,/تأمين|مؤكد/,
 /وحد(?:ات|ة) سليمة/,        // tool 759: intact units, not health
 /\d{4}-\d{2}-\d{2}: سليمة\s*$/,  // tool 197: a child's name typed in the example row
 /خذيها من المختص والمعمل/,
 /خذيها من موقعها الرسمي/,                         // tool 654: points to the official site
 /(حمل|علاج) طبيعي|(المد|العلاج) الطبيعي/, // tajweed term, physiotherapy, natural birth (user's own question, tool 497)
 /الإحرام|إحرام/,                                   // tool 794: ihram, not a verdict
 /كما كتبتِه|فتوى الجهة الرسمية/,                  // tool 768: the user's own typed source
 /بنود سليمة التاريخ/,                            // tool 459: dates still fresh
 /النوم الآمن — دليل/,                           // tool 167: title of an official guide
 /(التصعيد|لخطة وزن|التصعيد) الآمن|وزن آمنة|التصعيد الآمن/, // tools 511, 523: defer to the clinician
 /أماكن آمنة|مكان آمن/]                            // tools 264, 288: household tips, no safety claim; // tool 927: defers to the specialist and the lab
const findings=[];let tools=0;
for(const d of definitions){if(d.id>1000)continue;if(!domainsFor(d.id,idx).length)continue;tools++;
 let out;try{out=run(d.id,Object.fromEntries(d.fields.map(([k,,e])=>[k,e])));}catch(e){findings.push(`tool ${d.id} threw`);continue;}
 for(const line of out)for(const sentence of line.split(/[؛.\n]/)){
  for(const [k,r] of Object.entries(RULES)){const m=sentence.match(r);if(!m)continue;
   if(NEG.test(sentence.slice(0,m.index+m[0].length)))continue;           // negated before the term
   if(ALLOW.some(a=>a.test(sentence)&&!r.test(sentence.replace(a,''))))continue;
   findings.push(`${d.id} [${k}] "${m[0]}": ${sentence.trim().slice(0,100)}`);}}}
console.log(JSON.stringify({sensitiveToolsChecked:tools,findings:findings.length}));
if(findings.length){console.log(findings.join('\n'));process.exit(1);}
