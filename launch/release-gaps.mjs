import {readFileSync,writeFileSync} from 'node:fs';
import {HIDDEN_FOR_LAUNCH as hidden} from '../src/hidden-launch.mjs';
import assert from 'node:assert/strict';
const scope=JSON.parse(readFileSync(new URL('../qa/completion/scope.json',import.meta.url)));
const all=Object.entries(scope),remaining=all.filter(([,x])=>x.state!=='tested');
const clean=s=>String(s||'غير مسجل').replaceAll('|',' / ').replace(/\s+/g,' ').trim();
const groups=[
 ['بنود ظاهرة تتطلب خدمة خارجية',remaining.filter(([n,v])=>v.state==='external'&&!(n in hidden))],
 ['استكمال جزئي',remaining.filter(([,v])=>v.state==='partial')],
 ['بنود مستبعدة من الإطلاق',remaining.filter(([n,v])=>v.state==='external'&&n in hidden)],
 ['نواقص أخرى',remaining.filter(([,v])=>!['partial','external'].includes(v.state))]
];
assert.equal(groups.flatMap(([,rows])=>rows).length,remaining.length);
const lines=['# مراجعة جاهزية ست البيت','','المصدر [سجل الفجوات](../qa/completion/scope.json) و[قائمة الإخفاء](../src/hidden-launch.mjs). هذه أعداد بنود المراجعة وليست عدد أدوات الموقع. حالة «مختبر» تخص سجل المشروع ولا تثبت تشغيل الخدمة على الإنترنت.','',
'إجمالي البنود '+all.length+'، منها '+(all.length-remaining.length)+' مختبرة و'+remaining.length+' تحتاج استكمالًا.','',
'## شروط التشغيل خارج سجل الأدوات','',
'1. للتجربة المحدودة، أثبت وصول رد من حساب المالك إلى رمز زائرة، واختبر الرابط داخل كل تطبيق مستخدم. راجع [لوحة الإدارة](https://set-elbeit-help.nmahmousamirazhar.chatgpt.site/desk) قبل أي دعوة.',
'2. نجح [اختبار المشاركة](https://github.com/mahmoud2590698-gif/set-elbeit/actions/runs/53023396925) عبر متصفحات Chrome على آلات مستقلة من نطاق Pages. أنشأت الأولى ٢٠ غرفة وألبومًا وصندوق منيو، وأرسلت الثانية بيانات تجريبية، وتحققت الثالثة من الاستلام والاعتماد والإغلاق. اختبر المسار يدويًا على هاتفين بشبكتين مختلفتين، بما فيه رجوع الاتصال وانقضاء الساعة. لا تعد بتنبيهات طوارئ.',
'3. قبل البيع، اعتمد السعر والعملة والبائع وشروط الاسترجاع. اختبر الدفع والتفعيل ومنع تكرار الشراء والاسترداد واستعادة الاستحقاق ومطابقة التسويات. راقب تكلفة الدعم والعائد لكل سوق منفصلًا.',
'4. لا تحسب فتح تذكرة كبيع أو كمستخدمة جديدة. قارن الإتمام والعودة من عينة وافقت على المتابعة. لا تستنتج جودة التجربة من انخفاض البلاغات وحده.'];
for(const [title,rows] of groups){
 if(!rows.length)continue;
 lines.push('','## '+title+' ('+rows.length+')','','| رقم | الأداة | المطلوب | آخر نتيجة مسجلة | فحص |','|---|---|---|---|---|');
 for(const [n,x] of rows)lines.push('| '+[n,clean(x.name),clean(x.need),clean(x.note),x.proof?'[الاختبار](../'+x.proof+')':'غير مسجل'].join(' | ')+' |');
}
const path=new URL('./RELEASE-GAPS.md',import.meta.url),doc=lines.join('\n')+'\n';
if(process.argv.includes('--write'))writeFileSync(path,doc);
else assert.equal(readFileSync(path,'utf8'),doc,'Regenerate release gaps');
console.log(groups.map(([name,r])=>[name,r.length]));
