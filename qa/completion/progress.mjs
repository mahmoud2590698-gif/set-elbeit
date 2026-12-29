import fs from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

const path=file=>fileURLToPath(new URL(file,import.meta.url));
const data=file=>JSON.parse(fs.readFileSync(path(file),'utf8'));
const scope=data('scope.json'),groups=data('groups.json'),history=data('rounds.json');
const names={f:'وظائف النماذج',m:'الصوت والصور',n:'المواعيد والتنبيهات',d:'المحتوى والأدلة',c:'التواصل والمزامنة',s:'المحتوى المتخصص'};
const states=['tested','partial','open','external'];
const ids=Object.keys(scope).map(Number),sorted=a=>[...a].sort((a,b)=>a-b);
assert.equal(ids.length,302);
assert.deepEqual(sorted(Object.values(groups).flat()),sorted(ids));
const proof=p=>{
  assert.match(p,/^qa\/[a-z0-9-]+\.mjs$/);
  assert(fs.existsSync(path('../../'+p)),'Missing test '+p);
};
for(const id of ids){
  const row=scope[id];
  assert(row.name&&row.need&&states.includes(row.state),'Invalid record '+id);
  if(row.state!=='open'){assert(row.note);row.proof.split(" و").forEach(proof)}
}
for(const h of history)proof(h.proof);
const latest=history.at(-1);
const next=latest.next||[];
for(const id of next)assert(scope[id]&&scope[id].state!=='tested','Stale next step '+id);
const counts=a=>states.map(s=>a.filter(id=>scope[id].state===s).length);
const totals=counts(ids);
const doc=[
  '# متابعة استكمال ست البيت','',
  'نقطة الاستئناف هي آخر نسخة على فرع [codex/complete-tools](https://github.com/mahmoud2590698-gif/set-elbeit/commits/codex/complete-tools/). بدأ العمل من main عند 2561224. راجعي تطابق رأس الفرع مع النسخة المحلية قبل التعديل. يظل النشر خارج هذه الدورة.','',
  '## آخر جولة محفوظة','',latest.work+' — '+latest.checked,'',
  '## ما يلي مباشرة','',
  ...next.map(id=>'- '+id+' · '+scope[id].name+' — '+(scope[id].state==='partial'?scope[id].note:scope[id].need)),'',
  'بعد هذه البنود يستمر العمل على كل المفتوح والجزئي في [السجل](scope.json). لكل بند معيار أصلي وملاحظة بما اختُبر. لا يُحتسب الجزئي منجزًا. تظل الأدوات الـ22 المستبعدة خارج نطاق الإعادة.','',
  '## حصيلة البنود','',
  '| المجموعة | اختُبرت | جزئية | مفتوحة | عائق خارجي | المجموع |','|---|---:|---:|---:|---:|---:|',
  ...Object.entries(groups).map(([g,a])=>'| '+names[g]+' | '+counts(a).join(' | ')+' | '+a.length+' |'),
  '| الإجمالي | '+totals.join(' | ')+' | '+ids.length+' |','',
  '## أدوات مخفية عن الإطلاق الأول','',
  'الأدوات الـ24 ذات العائق الخارجي الأصلي مخفية عن الموقع العام حتى تتوفر الخدمة أو مراجعة المختص. القائمة في `src/hidden-launch.mjs` ومنفصلة عن الأدوات المستبعدة في `src/retired.mjs`. بنود الغرف والألبوم وصندوق المنيو صارت external أيضًا لأنها تحتاج خادمًا مستضافًا، وتبقى ظاهرة بوضع محلي فقط على GitHub Pages.','',
  '## مسار التحقق','',
  '1. شغّلي اختبار الدفعة من شاشة فارغة وسجّلي أي محاكاة أو احتياج لخدمة خارجية. راجعي [الأوامر والحدود](README.md).',
  '2. حدّثي السجل ونقطة الاستئناف بعد كل دفعة. شغّلي فحص الأنواع والبناء والاختبارات وفحوص الانحدار قبل التسليم.',
  '3. ثبّتي التغييرات على فرع العمل وتحققي من مطابقة شجرة GitHub. لا تُحفظ فيه بيانات مستخدمين أو مفاتيح خدمات.','',
  '## الجولات السابقة','',
  ...history.slice(0,-1).reverse().map(h=>'- ['+h.work+'](../../'+h.proof+') — '+h.checked),''
].join('\n');
if(process.argv.includes('--write'))fs.writeFileSync(path('RESUME.md'),doc);
else assert.equal(fs.readFileSync(path('RESUME.md'),'utf8'),doc,'Regenerate RESUME.md after updating the ledger.');
console.log(Object.fromEntries(states.map((s,i)=>[s,totals[i]])));
