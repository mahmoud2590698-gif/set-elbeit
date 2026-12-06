import React from 'react';
import { run } from '../../tool-engine.mjs';

// Scalar-only tools: a small set of labelled fields, no table. Per-tool copy
// (head per audience, feminine hint, field labels) keeps each screen purpose-built.
const AUD = ['prep', 'secondary', 'college', 'bride', 'housewife'] as const;
type HeadMap = Record<string, string>;
const H = (a: string[]): HeadMap => ({ prep: a[0], secondary: a[1], college: a[2], bride: a[3], housewife: a[4] });

type Field = [key: string, label: string, kind?: 'num' | 'text' | 'opt'];
interface SCfg { heads: HeadMap; hint: string; fields: Field[]; ex: Record<string, string> }

const SCFG: Record<47 | 50 | 107 | 553 | 87 | 118 | 224 | 142 | 149, SCfg> = {
  47: {
    heads: H(['حساب مونة البيت', 'حساب مونة البيت', 'حساب مونة البيت', 'حساب مونة بيتي الجديد', 'حساب مونة البيت']),
    hint: 'اكتبي المخزون والاستهلاك اليومي بنفس الوحدة وعدد الأيام، وشوفي هل يكفي ولا فيه نقص. المعدل من بياناتك أنتِ، لا تقدير احتياج غذائي.',
    fields: [['quantity', 'المخزون بنفس وحدة الاستهلاك', 'num'], ['daily', 'استهلاك الأسرة اليومي المسجل', 'num'], ['days', 'أيام الفترة المطلوبة', 'num']],
    ex: { quantity: '5', daily: '0.2', days: '30' },
  },
  50: {
    heads: H(['متى يخلص الزيت', 'متى يخلص الزيت', 'متى يخلص الزيت', 'متى يخلص الزيت في بيتي', 'متى يخلص الزيت']),
    hint: 'اكتبي المتبقي والمستهلك خلال فترة تقيسينها بنفس الوحدة، وشوفي متى ينفد تقريبًا. توقع من بياناتك، لا تاريخ صلاحية ولا إشعار.',
    fields: [['quantity', 'الكمية المتبقية الآن', 'num'], ['used', 'الكمية المستهلكة خلال فترة القياس، بنفس الوحدة', 'num'], ['period', 'عدد أيام فترة القياس', 'num']],
    ex: { quantity: '3', used: '2', period: '10' },
  },
  107: {
    heads: H(['هل العرض حقيقي', 'هل العرض حقيقي', 'هل العرض حقيقي', 'هل العرض حقيقي لتجهيزي', 'هل العرض حقيقي']),
    hint: 'اكتبي سعرك السابق لنفس العبوة والسعر المشطوب وسعر العرض، وشوفي النسبة الحقيقية. مقارنة أرقام، لا إثبات تلاعب ولا حكم قانوني.',
    fields: [['before', 'سعرك المسجل قبل العرض لنفس العبوة', 'num'], ['shown', 'السعر المشطوب على الإعلان', 'num'], ['offer', 'سعر العرض الحالي النهائي', 'num']],
    ex: { before: '100', shown: '150', offer: '90' },
  },
  87: {
    heads: H(['مقارنة العروض', 'مقارنة العروض', 'مقارنة العروض', 'مقارنة العروض لتجهيزي', 'مقارنة العروض']),
    hint: 'اكتبي السعر والعدد وتفاصيل عرض المجموعة والخصم البديل، وشوفي أيهما أقل حسابيًا. لا جمع بين العرضين ولا شراء زيادة لإكمال مجموعة.',
    fields: [['price', 'سعر الوحدة الأصلي', 'num'], ['count', 'عدد الوحدات التي تريدينها', 'num'], ['bundle', 'عدد وحدات مجموعة العرض', 'num'], ['charged', 'وحدات مدفوعة في المجموعة', 'num'], ['percent', 'الخصم المئوي البديل', 'num']],
    ex: { price: '100', count: '4', bundle: '3', charged: '2', percent: '30' },
  },
  118: {
    heads: H(['أونلاين ولا محل', 'أونلاين ولا محل', 'أونلاين ولا محل', 'أونلاين ولا محل لتجهيزي', 'أونلاين ولا محل']),
    hint: 'اكتبي إجمالي الأونلاين مع الرسوم والخصم، وإجمالي المحل مع المشوار، وشوفي الفرق. وقتك وجهدك غير مسعرين، ولا فحص أسعار أو خصومات حية.',
    fields: [['online', 'إجمالي المنتجات أونلاين', 'num'], ['delivery', 'رسوم التوصيل والخدمة معًا', 'num'], ['discount', 'خصم ينطبق فعليًا على الطلب', 'num'], ['store', 'إجمالي المنتجات نفسها في المحل', 'num'], ['trip', 'تكلفة الذهاب والعودة للمحل', 'num']],
    ex: { online: '500', delivery: '50', discount: '30', store: '480', trip: '60' },
  },
  224: {
    heads: H(['حصالات مصروف الأولاد', 'حصالات مصروف الأولاد', 'حصالات مصروف الأولاد', 'حصالات مصروف الأولاد', 'حصالات مصروف الأولاد']),
    hint: 'اكتبي المصروف ونسب الحصالات الثلاث (مجموعها 100) وأصغر وحدة نقدية، وشوفي التوزيع بالوحدات بلا زيادة أو نقص. نسب أسرتك، لا توصية ولا تحويل.',
    fields: [['amount', 'المصروف المستلم فعلًا', 'num'], ['spend', 'نسبة حصالة الصرف', 'num'], ['save', 'نسبة حصالة الادخار', 'num'], ['give', 'نسبة حصالة الصدقة', 'num'], ['quantum', 'أصغر وحدة نقدية للتوزيع، مثل 0.01', 'num']],
    ex: { amount: '100', spend: '60', save: '30', give: '10', quantum: '1' },
  },
  142: {
    heads: H(['تحدي الادخار الأسبوعي', 'تحدي الادخار الأسبوعي', 'تحدي الادخار في الجامعة', 'تحدي الادخار قبل الفرح', 'تحدي الادخار الأسبوعي']),
    hint: 'اكتبي مبلغ الزيادة الأسبوعية والأسابيع التي أنجزتيها (من 0 إلى 52)، وشوفي الهدف والمدخر والجدول كاملًا. حساب من أرقامك، لا تأكيد لمبالغ مودعة.',
    fields: [['step', 'مبلغ الزيادة الأسبوعية، والأسبوع الأول', 'num'], ['completed', 'عدد الأسابيع التي أتممتها من 0 إلى 52', 'num']],
    ex: { step: '10', completed: '4' },
  },
  149: {
    heads: H(['صندوق طوارئ البيت', 'صندوق طوارئ البيت', 'صندوق طوارئي في الجامعة', 'صندوق طوارئ بيتي الجديد', 'صندوق طوارئ البيت']),
    hint: 'اكتبي مصروف الضروريات الشهري ورصيدك الحالي وخطوتك الشهرية، وشوفي هدف الثلاثة شهور والمراحل. خطة حسابية، لا توصية مالية ولا حجز أو نقل أموال.',
    fields: [['essential', 'مصروف الضروريات الشهري', 'num'], ['saved', 'رصيد صندوق الطوارئ الآن', 'num'], ['monthly', 'خطوة الادخار الشهرية الممكنة', 'num']],
    ex: { essential: '6000', saved: '3000', monthly: '500' },
  },
  553: {
    heads: H(['حركة هادئة في أوضتي', 'حركة هادئة في وقت المذاكرة', 'حركة هادئة في السكن', 'حركة هادئة في بيتي الجديد', 'جلسة حركة هادئة']),
    hint: 'اختاري الدقائق والمساحة (صغيرة أو واسعة)، وشوفي توزيع الجلسة على حركات هادئة بلا قفز ولا صوت. جلسة عامة لا خطة علاجية؛ لو عندك مشكلة صحية راجعي مختصًا قبل أي روتين.',
    fields: [['minutes', 'دقائق الجلسة (من 5 إلى 60)', 'num'], ['space', 'المساحة: صغيرة أو واسعة', 'text']],
    ex: { minutes: '15', space: 'صغيرة' },
  },
};

export function ScalarForm({ id, values, onChange, theme }: { id: 47 | 50 | 107 | 553 | 87 | 118 | 224 | 142 | 149; values: any; onChange: (v: any) => void; theme?: string }) {
  const cf = SCFG[id];
  const head = cf.heads[theme && (AUD as readonly string[]).includes(theme) ? theme : 'housewife'];
  const val = (k: string) => String(values[k] ?? '');
  const complete = cf.fields.every(([k, , kind]) => kind === 'opt' || val(k).trim() !== '');
  let out: string[] = [], err = '';
  if (complete) {
    try {
      out = run(id, Object.fromEntries(cf.fields.map(([k]) => [k, val(k)])));
    } catch (e: any) { err = e.message; }
  }
  return (
    <div className="seb-env" data-tool={id}>
      <h2>{head}</h2><p className="seb-env-hint">{cf.hint}</p>
      {cf.fields.map(([k, label, kind]) => (
        <label key={k} className="set-field">{label}
          <input aria-label={label} dir={kind === 'num' ? 'ltr' : undefined} inputMode={kind === 'num' ? 'decimal' : undefined} value={val(k)} onChange={e => onChange({ ...values, [k]: e.target.value })} />
        </label>
      ))}
      <div className="seb-actions">
        <button type="button" className="seb-btn" data-ex onClick={() => onChange({ ...values, ...cf.ex })}>جرّبي بمثال</button>
      </div>
      {err && <p role="alert" className="seb-allow-err" data-err>{err}</p>}
      {out.length > 0 && !err && <div className="seb-allow-card" role="status" aria-live="polite" data-out>{out.map((l, i) => <p key={i} className={i === 0 ? 'seb-env-key' : ''}>{l}</p>)}</div>}
    </div>
  );
}
