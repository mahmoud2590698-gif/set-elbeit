import {Landing} from './shell/Campaign';
import React from 'react';
import { Callout, Closing, Facts, FileCard, Group, Header, Paragraph, Row, Rows, Text, TextLink, Link, Routes, Route } from './ui';
import { FileButton, TextField } from './ui';
import { Shell } from './shell/chrome';
import { HIDDEN_FOR_LAUNCH } from './hidden-launch.mjs';

const Workshop = React.lazy(() => import('./Workshop').then(m => ({ default: m.Workshop })));
const Validation = React.lazy(() => import('./Validation').then(m => ({ default: m.Validation })));
const Vision = React.lazy(() => import('./Vision').then(m => ({ default: m.Vision })));
const Plan = React.lazy(() => import('./Plan').then(m => ({ default: m.Plan })));
const Brief = React.lazy(() => import('./Brief').then(m => ({ default: m.Brief })));
const Ramadan=React.lazy(()=>import('./shell/Ramadan').then(m=>({default:m.Ramadan})));
import { Invitation } from './shell/Pilot';
import { Home } from './shell/Home';
const CataloguePage = React.lazy(async () => {
  const [{ cats }, { definitions }, { tools }] = await Promise.all([
    import('./data'),
    import('./tool-definitions.mjs'),
    import('./shell/registry'),
  ]);
  function Catalogue() {
    const [query,setQuery]=React.useState(''),[category,setCategory]=React.useState(0),[page,setPage]=React.useState(0);
    const all=cats.flatMap(c=>c.ideas.map(i=>({...i,category:c.n}))).filter(i=>!(i.n in HIDDEN_FOR_LAUNCH)),ready=new Set(definitions.map((d:any)=>d.id));
    const rows=all.filter(i=>(!category||i.category===category)&&(!query||`${i.n} ${i.name} ${i.detail}`.includes(query))),size=20,pages=Math.max(1,Math.ceil(rows.length/size)),safe=Math.min(page,pages-1);
    return <Shell active="plan"><FileCard lang="ar" dir="rtl"><Header title="سجل تنفيذ الأدوات الألف" fact={`${all.length} رقم ظاهر · ${tools.length} أداة في الواجهة`} intro="لكل رقم مكان في هدف التنفيذ الكامل. اسم الفكرة ووصفها الأصليان محفوظان حتى لو احتاجت المواصفة إلى تمييز التداخل أو مراجعة متخصصة."/><Paragraph><Link to="/">الرئيسية</Link> · <Link to="/plan">خطة التنفيذ</Link> · <Link to="/tools">تصفحي الأدوات</Link></Paragraph><Callout title="النص الأصلي ليس حالة البناء">الأوصاف التالية من الكتالوج البحثي، وليست وعدًا أن كل وظيفة أو إشعار أو تكامل يعمل الآن. الحالة أسفل كل أداة هي المرجع. النصوص القديمة التي تقترح الدمج تبقى دليلًا على التداخل، لا قرارًا بإلغاء أرقام.</Callout><Group label="البحث والتصفح" heading><TextField label="ابحثي برقم الأداة أو نصها" value={query} onChange={v=>{setQuery(v);setPage(0);}}/><label className="set-field">القسم<select aria-label="القسم" value={category} onChange={e=>{setCategory(Number(e.target.value));setPage(0);}}><option value={0}>كل الأقسام</option>{cats.map(c=><option key={c.n} value={c.n}>{c.n} · {c.title}</option>)}</select></label><FileButton onClick={()=>{setQuery('');setCategory(0);setPage(0);}}>إلغاء الفلاتر</FileButton><Paragraph>{rows.length} نتيجة، الصفحة {safe+1} من {pages}</Paragraph>{!rows.length&&<Paragraph>لا توجد نتائج. جربي رقمًا آخر أو امسحي الفلاتر.</Paragraph>}<Rows>{rows.slice(safe*size,(safe+1)*size).map(i=><Row key={i.n} number={i.n} name={i.name} detail={`${i.detail} الحالة: ${ready.has(i.n)?'نموذج أولي محلي يعمل، ليس إصدارًا مكتملًا.':'لم تنفذ بعد.'}`}/>)}</Rows><div className="set-actions"><FileButton disabled={safe===0} onClick={()=>setPage(safe-1)}>السابقة</FileButton><FileButton disabled={safe===pages-1} onClick={()=>setPage(safe+1)}>التالية</FileButton></div></Group><Closing>كل الأرقام من ١ إلى ١٠٠٠ محفوظة. قوة الدليل الأصلية لا تساوي حالة التنفيذ.</Closing></FileCard></Shell>;
  }
  return { default: Catalogue };
});
const Library = React.lazy(() => import('./shell/Library').then(m => ({ default: m.Library })));
const Notebook = React.lazy(() => import('./shell/Notebook').then(m => ({ default: m.Notebook })));
const PlannerPage = React.lazy(() => import('./shell/Planner').then(m => ({ default: m.PlannerPage })));
const Guest = React.lazy(()=>import('./shell/plus/Exchange').then(m=>({default:m.Guest})));
const ToolPage = React.lazy(() => import('./shell/ToolPage').then(m => ({ default: m.ToolPage })));
const PricingPage = React.lazy(() => import('./shell/Pricing').then(m => ({ default: m.PricingPage })));
const LegalPage = React.lazy(() => import('./shell/Legal').then(m => ({ default: m.LegalPage })));

const legend = [
    { label: '● مشكلة أو مهمة موثقة', value: 'شكوى أو مهمة مباشرة في مصدر مفتوح؛ لا يعني طلب المنتج المقترح أو فاعليته أو الاستعداد لدفع ثمنه' },
    { label: '◐ مستنتج', value: 'مبني على سياق أو اتجاه موثق، لكن المشكلة المحددة غير مذكورة حرفيًا في مصدر' },
    { label: '○ مقترح', value: 'اجتهاد تحليلي من فهم الحياة اليومية، لم يقف عليه في مصدر مباشر' },
    { label: '⚙ تشغيل أعلى', value: 'يحتاج خوادم أو مزامنة بين مستخدمين أو بيانات حية أو ذكاءً اصطناعيًا أو إشراف مجتمع ، تكلفة تشغيل مستمرة لا تتوافق بسهولة مع نموذج «سعر زهيد بلا اشتراك»' },
    { label: '⚕ حدود مهنية', value: 'يلامس الطب أو القانون أو الفتوى؛ محتواه إرشادي عام يحتاج مراجعة مختص وإخلاء مسؤولية واضحًا، وليس بديلًا عن الاستشارة. أدوات التتبع الشخصي الخالص (تسجيل ما كتبه الطبيب لك، أرشفة نتائجك) لا تقدم محتوى فلا تحمل هذا الوسم' },
];

const sources = [
    { label: 'موضوع r/homemaking عن إجهاد تخطيط الوجبات الأسبوعي', href: 'https://www.reddit.com/r/homemaking/comments/1jhvprg/how_do_you_plan_weekly_menus_and_organize_recipes/' },
    { label: 'موضوع r/workingmoms: ما الذي يسهّل حياة الأم العاملة', href: 'https://www.reddit.com/r/workingmoms/comments/cflpgc/working_moms_what_is_the_one_thing_thing_that/' },
    { label: 'تغطية r/science لدراسة العبء الذهني على الأمهات (2024)', href: 'https://www.reddit.com/r/science/comments/1f7dfgw/mothers_shoulder_the_mental_load_of_housework_and/' },
    { label: 'موضوع r/Egypt: أفكار تطبيقات تحل مشاكل في مصر', href: 'https://www.reddit.com/r/Egypt/comments/19fiihm/app_ideas_to_solve_problems_in_egypt/' },
    { label: 'موضوع r/Egypt: واقع تقسيم أعمال البيت في مصر (٩٠ تعليقًا)', href: 'https://www.reddit.com/r/Egypt/comments/zyuklc/whats_the_norm_in_egypt_re_division_of_household/' },
    { label: 'النهار: أمهات مصر تكشف مزايا وعيوب جروبات الواتساب المدرسية', href: 'https://www.alnaharegypt.com/1169643' },
    { label: 'كايرو 24: مصروفات التلاميذ تشغل أمهات مصر على فيسبوك', href: 'https://www.cairo24.com/1399405' },
    { label: 'Egyptian Streets: مصاريف المدارس والدروس تضغط الأسر', href: 'https://egyptianstreets.com/2024/09/12/school-tuition-fees-in-egypt-are-straining-families-amid-economic-challenges/' },
    { label: 'الوطن: جروبات أمهات مصر على فيسبوك بعد الطلاق', href: 'https://www.elwatannews.com/news/details/3562220' },
    { label: 'الوطن: رحلة البحث عن شغالة', href: 'https://www.elwatannews.com/news/details/650713' },
    { label: 'Egypt Independent: ارتفاع أسعار الخضار والفاكهة في القاهرة', href: 'https://www.egyptindependent.com/rising-vegetable-and-fruit-prices-in-cairo-leave-citizens-worried-al-masry-al-youm-investigates/' },
    { label: 'دراسة رضاعة سعودية: ٤٩٢ مشاركة أولية و٣٩٨ في التحليل', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9770544/' },
    { label: 'دراسة مصرية عن قبول تطبيقات الحمل: لم يتاح فحص النص الكامل هنا', href: 'https://doi.org/10.61440/jmcns.2025.v3.75' },
    { label: 'يونيسف مصر: جدول التطعيمات الروتينية', href: 'https://www.unicef.org/egypt/vaccines' },
    { label: 'Women of Egypt: مشروعات الأكل البيتي تمنح الاستقلال المالي للنساء', href: 'https://womenofegyptmag.com/2019/06/08/homemade-cooking-business-brings-financial-independence-to-more-women/' },
    { label: 'المصري اليوم: دليل إزالة البقع الصعبة من الملابس', href: 'https://www.almasryalyoum.com/news/details/4394055' },
    { label: 'ونش: دليل نقل عفش العروسة خطوة بخطوة', href: 'https://winchapp.io/blog/%d9%86%d9%82%d9%84-%d8%b9%d9%81%d8%b4-%d8%a7%d9%84%d8%b9%d8%b1%d9%88%d8%b3%d8%a9/' },
    { label: 'Data Darbar: ذروة تحميل التطبيقات الدينية في رمضان', href: 'https://insights.datadarbar.io/ramzan-rush-how-religious-apps-get-more-popular-during-ramzan/' },
    { label: 'Rahet Bally: من مجتمع فيسبوك لمنصة دعم الأمهات المصريات', href: 'https://www.cartierwomensinitiative.com/fellow/nadia-gamal-el-din' },
    { label: 'سوبرماما: محتوى للأم العربية', href: 'https://www.supermama.me/' },
    { label: 'Scoop Empire: مجتمعات دعم الأمهات في مصر', href: 'https://scoopempire.com/no-worries-mommies-here-are-our-picks-for-the-best-mother-support-communities-in-egypt/' },
    { label: 'web.dev: تثبيت تطبيقات الويب PWA بما فيها متصفح هواوي', href: 'https://web.dev/learn/pwa/installation' },
    { label: 'قصة ناشر Google: المستخدمون يفضلون تجربة الأداة قبل دفع ثمنها', href: 'https://www.google.com/ads/publisher/stories/units_plus_converter/' },
    { label: 'منصة راحة بالي: برامج لياقة وتغذية ومجتمع للأمهات المصريات', href: 'https://rahetbally.com/ar' },
    { label: 'عالم حواء: مجتمع عربي بأقسام للبيت والتنظيم', href: 'https://hawaaworld.com/' },
    { label: 'عالم حواء: «كيف أوفر من مصروف البيت» ، سؤال ميزانية أسرة حقيقي', href: 'https://hawaaworld.com/%D9%83%D9%8A%D9%81_%D8%A7%D9%88%D9%81%D8%B1_%D9%85%D9%86_%D9%85%D8%B5%D8%B1%D9%88%D9%81_%D8%A7%D9%84%D8%A8%D9%8A%D8%AA-4590784' },
    { label: 'عالم حواء: «مشكلتي في الترتيب والتنظيم» ، الخزانة تتخرب بعد ترتيبها', href: 'https://hawaaworld.com/%D9%85%D8%B4%D9%83%D9%84%D8%AA%D9%8A_%D9%81%D9%8A_%D8%A7%D9%84%D8%AA%D8%B1%D8%AA%D9%8A%D8%A8_%D9%88%D8%A7%D9%84%D8%AA%D9%86%D8%B8%D9%8A%D9%85-4680338' },
    { label: 'عالم حواء: «لو عندكم أفكار لتنظيم وقتي» ، أم لثلاثة أطفال', href: 'https://hawaaworld.com/%D9%84%D9%88_%D8%B9%D9%86%D8%AF%D9%83%D9%85_%D8%A7%D9%81%D9%83%D8%A7%D8%B1_%D9%84%D8%AA%D9%86%D8%B8%D9%8A%D9%85_%D9%88%D9%82%D8%AA%D9%8A-4474790' },
    { label: 'عالم حواء: «مشكلة تنظيم نوم الأطفال» ، نقاش أمهات حقيقي', href: 'https://hawaaworld.com/%D9%85%D8%B4%D9%83%D9%84%D8%A9_%D8%AA%D9%86%D8%B8%D9%8A%D9%85_%D9%86%D9%88%D9%85_%D8%A7%D9%84%D8%A7%D8%B7%D9%81%D8%A7%D9%84-5050302' },
    { label: 'موضوع r/Egypt: فاتورة كهرباء ٨٨٩ جنيه غير مفهومة (٣٧ تعليقًا)', href: 'https://www.reddit.com/r/Egypt/comments/q6p44l/' },
    { label: 'موضوع r/Egypt: «عليا ٣٥٠ جنيه بتوع إيه؟» ، حيرة عداد الكهرباء', href: 'https://www.reddit.com/r/Egypt/comments/1ek5sk3/' },
    { label: 'موضوع r/Egypt: حيرة قواعد أجر واستحقاقات الشغالة (٤٧ تعليقًا)', href: 'https://www.reddit.com/r/Egypt/comments/di2hvl/' },
];

function NotFound() {
  return (
    <Shell active="none">
      <section className="seb-panel seb-empty">
        <h1>الصفحة غير موجودة</h1>
        <p>الرابط الذي فتحته لا يطابق صفحة في ست البيت.</p>
        <div className="seb-actions" style={{ justifyContent: 'center' }}>
          <a className="seb-btn primary" href="#/">الرئيسية</a>
          <a className="seb-btn" href="#/tools">تصفحي الأدوات</a>
        </div>
      </section>
    </Shell>
  );
}
export function App(){return <React.Suspense fallback={<p role="status" className="seb-loading">جار تحميل الأداة المحلية...</p>}><Routes><Route path="/try/:code" element={<Landing/>}/><Route path="/guest" element={<Guest/>}/><Route path="/" element={<Home/>}/><Route path="/pilot" element={<Invitation/>}/><Route path="/ramadan" element={<Ramadan/>}/><Route path="/tools" element={<Library/>}/><Route path="/tool/:id" element={<ToolPage/>}/><Route path="/notebook" element={<Notebook/>}/><Route path="/planner" element={<PlannerPage/>}/><Route path="/pricing" element={<PricingPage/>}/><Route path="/legal" element={<LegalPage/>}/><Route path="/plan" element={<Plan/>}/><Route path="/catalogue" element={<CataloguePage/>}/><Route path="/not-found" element={<NotFound/>}/><Route path="/workshop" element={<Workshop/>}/><Route path="/validation" element={<Validation/>}/><Route path="/vision" element={<Vision/>}/><Route path="/brief" element={<Brief/>}/></Routes></React.Suspense>}
