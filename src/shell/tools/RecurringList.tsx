// RecurringList.tsx: purpose-built screen for repeat-interval tools 414, 470, 477, 966, 961.
// Rows keep the engine's pipe order; a "done today" button stamps the last-date column. Numbers come from the engine.
import React from 'react';
import { run } from '../../tool-engine.mjs';

const AUD = ['prep', 'secondary', 'college', 'bride', 'housewife'];
const H = (a: string[]) => Object.fromEntries(AUD.map((k, i) => [k, a[i]]));
type K = 'text' | 'days' | 'date' | 'optdays';
const CFG: Record<number, { today?: string; guard?: (rows: string[][], asof: string) => string; cols: [string, K][]; heads: Record<string, string>; hint: string; add: string; ex: { asof: string; rows: string[] } }> = {
  414: { today: 'تمت النهارده', cols: [['الإجراء', 'text'], ['كل كام يوم', 'days'], ['آخر مرة', 'date']], add: '+ إجراء جديد', hint: 'اكتبي كل إجراء وفترته وآخر مرة عملتيه، وشوفي موعده الجاي.', heads: H(['مهام أوضتي', 'مهام أوضتي', 'مهام سكني', 'مهام بيتي الجديد', 'جدول مهام البيت']), ex: { asof: '2026-11-25', rows: ['رش الشبابيك | 30 | 2026-10-30', 'فحص الأركان | 14 | 2026-11-20'] } },
  470: { today: 'تمت النهارده', cols: [['الصنف', 'text'], ['كل كام يوم', 'days'], ['آخر مرة', 'date']], add: '+ صنف جديد', hint: 'اكتبي الصنف وكل كام يوم بتجيبيه وآخر مرة، وشوفي اللي حان موعده.', heads: H(['أغراض بتتكرر', 'أغراض بتتكرر', 'أغراض سكني', 'أغراض بيتي الجديد', 'أغراض البيت اللي بتخلص']), ex: { asof: '2026-11-24', rows: ['خبز | 3 | 2026-11-22', 'لبن | 7 | 2026-11-15', 'أرز | 30 | 2026-11-01'] } },
  477: { today: 'تمت النهارده', cols: [['الشخص', 'text'], ['كل كام يوم', 'days'], ['آخر اتصال', 'date']], add: '+ شخص جديد', hint: 'اكتبي مين بتحبي تطمني عليه، كل كام يوم، وآخر اتصال.', heads: H(['ناس بحبهم', 'ناس بحبهم', 'ناس أطمن عليهم', 'ناس أطمن عليهم', 'اتصالاتي بأهلي']), ex: { asof: '2026-11-24', rows: ['أمي | 3 | 2026-11-22', 'حماتي | 7 | 2026-11-10'] } },
  966: { today: 'تمت النهارده', cols: [['النبتة', 'text'], ['آخر ري', 'date'], ['كل كم يوم', 'days']], add: '+ نبتة جديدة', hint: 'اكتبي النبتة وآخر ري وكل كام يوم إنتي بتسقيها.', heads: H(['نباتاتي', 'نباتاتي', 'نباتات أوضتي', 'نباتات بيتي الجديد', 'نباتات بيتي']), ex: { asof: '2026-11-24', rows: ['فل | 2026-11-20 | 3', 'صبار | 2026-11-01 | 21'] } },
  961: { today: 'تمت النهارده', cols: [['الاسم', 'text'], ['البند', 'text'], ['آخر مرة', 'date'], ['كل كام يوم', 'days']], add: '+ بند جديد', hint: 'اكتبي اسم حيوانك والبند وآخر مرة والفاصل اللي قاله الدكتور.', heads: H(['مواعيد حيواني الأليف', 'مواعيد حيواني الأليف', 'مواعيد حيواني الأليف', 'مواعيد حيواني الأليف', 'مواعيد حيواناتي الأليفة']), ex: { asof: '2026-11-24', rows: ['ميمي | تطعيم | 2026-06-01 | 365', 'ميمي | مضاد طفيليات | 2026-10-20 | 30'] } },
  762: { today: 'بدأت النهارده', cols: [['الأصل', 'text'], ['تاريخ البداية', 'date'], ['عدد الأيام', 'days']], add: '+ أصل جديد', hint: 'اكتبي الأصل وتاريخ بدايته وعدد الأيام اللي إنتي حددتيها، وشوفي تاريخ التذكير.', heads: H(['مواعيد ادخاري', 'مواعيد ادخاري', 'مواعيد ادخاري الجامعي', 'مواعيد ادخار الفرح', 'مواعيد ادخار البيت']), ex: { asof: '2026-11-25', rows: ['مدخرات أ | 2026-01-10 | 354', 'مدخرات ب | 2026-06-01 | 354'] } },
  780: { today: 'بدأت النهارده', guard: (rows, asof) => rows.some(r => r[1] > asof) ? 'تاريخ البداية لازم ما يكونش بعد تاريخ اليوم.' : '', cols: [['الأصل', 'text'], ['تاريخ البداية', 'date'], ['عدد الأيام', 'days']], add: '+ أصل جديد', hint: 'اكتبي الأصل وتاريخ بدايته وعدد الأيام اللي إنتي حددتيها، وشوفي كام مضى.', heads: H(['تذكير مدخراتي', 'تذكير مدخراتي', 'تذكير مدخراتي الجامعية', 'تذكير مدخرات الفرح', 'تذكير مدخرات البيت']), ex: { asof: '2026-11-27', rows: ['مدخرات أ | 2026-01-10 | 354', 'ذهب | 2026-06-01 | 354', 'مدخرات ب | 2026-11-01 | 354'] } },
  979: { today: 'زرعتها النهارده', cols: [['المحصول', 'text'], ['تاريخ الزراعة', 'date'], ['الأيام على العبوة', 'optdays']], add: '+ محصول جديد', hint: 'اكتبي المحصول وتاريخ زراعته والأيام المكتوبة على العبوة (أو - لو مش مكتوبة).', heads: H(['زرعتي الصغيرة', 'زرعتي الصغيرة', 'زرعتي الصغيرة', 'زرعتي الصغيرة', 'زراعة بيتي']), ex: { asof: '2026-11-25', rows: ['نعناع | 2026-11-01 | 60', 'طماطم | 2026-11-10 | -'] } },
  968: { today: 'زرعتها النهارده', cols: [['النبتة', 'text'], ['تاريخ الزراعة', 'date'], ['أسابيع النضج', 'days']], add: '+ نبتة جديدة', hint: 'اكتبي النبتة وتاريخ زراعتها وأسابيع النضج المكتوبة على الكيس.', heads: H(['نباتاتي هتنضج امتى', 'نباتاتي هتنضج امتى', 'نباتاتي هتنضج امتى', 'نباتاتي هتنضج امتى', 'نضج نباتات بيتي']), ex: { asof: '2026-11-24', rows: ['نعناع | 2026-10-20 | 6', 'جرجير | 2026-11-10 | 4'] } },
  991: { cols: [['الوجهة', 'text'], ['تاريخ السفر', 'date'], ['أسابيع الحجز', 'days']], add: '+ وجهة جديدة', hint: 'اكتبي الوجهة وتاريخ السفر وكام أسبوع قبله بتحبي تحجزي، وشوفي آخر ميعاد للحجز.', heads: H(['مواعيد حجز سفري', 'مواعيد حجز رحلتي', 'مواعيد حجز سفري', 'مواعيد حجز شهر العسل', 'مواعيد حجز سفرنا']), ex: { asof: '2026-11-25', rows: ['الإسكندرية | 2027-07-10 | 8', 'شرم | 2027-04-02 | 6'] } },
  496: { cols: [['الخطوة', 'text'], ['التاريخ المستهدف', 'date']], add: '+ خطوة جديدة', hint: 'اكتبي كل خطوة وتاريخها المستهدف، وشوفي كام يوم باقي.', heads: H(['خطواتي بتواريخها', 'خطواتي بتواريخها', 'خطواتي بتواريخها', 'خطواتي للفرح', 'خطواتي القادمة']), ex: { asof: '2026-11-25', rows: ['زيارة الحضانة | 2026-12-05', 'تجهيز المضخة | 2026-11-28'] } },
  675: { cols: [['المناسبة', 'text'], ['تاريخها الأصلي', 'date']], add: '+ مناسبة جديدة', hint: 'اكتبي المناسبة وتاريخها الأصلي، وشوفي موعدها الجاي وكام سنة.', heads: H(['مناسباتي الغالية', 'مناسباتي الغالية', 'مناسباتي الغالية', 'مناسباتي قبل الفرح', 'مناسبات بيتي']), ex: { asof: '2026-11-24', rows: ['ذكرى الجواز | 2015-12-02', 'عيد ميلاد منى | 1990-11-30'] } },
  585: { cols: [['المناسبة', 'text'], ['التاريخ', 'date'], ['المضيف', 'text']], add: '+ تجمع جديد', hint: 'اكتبي التجمع وتاريخه ومين المضيف، وشوفي كام يوم باقي.', heads: H(['تجمعات العيلة', 'تجمعات العيلة', 'تجمعات العيلة', 'تجمعات العيلة بعد الفرح', 'تجمعات عيلتي']), ex: { asof: '2026-11-25', rows: ['غداء العيد | 2027-03-10 | بيت العم', 'إفطار جماعي | 2027-02-20 | بيتنا'] } },
  898: { cols: [['التاريخ', 'date'], ['المشوار', 'text'], ['الأولوية', 'days']], add: '+ مشوار جديد', hint: 'اكتبي المشوار وتاريخه وأولويته من ١ لـ٣ (١ الأهم)، وشوفي ترتيبهم.', heads: H(['مشاويري', 'مشاويري بعد المدرسة', 'مشاويري بين المحاضرات', 'مشاويري قبل الفرح', 'مشاوير البيت']), ex: { asof: '2026-11-25', rows: ['2026-12-02 | شراء ملابس | 1', '2026-12-01 | زيارة جدتي | 1', '2026-12-02 | هدايا | 2'] } },
  921: { cols: [['التاريخ', 'date'], ['الشخص', 'text'], ['نوع الموعد', 'text'], ['المكان', 'text']], add: '+ موعد جديد', hint: 'اكتبي الموعد وصاحبه ونوعه ومكانه، وشوفي القادم والتذكير بيوم قبله.', heads: H(['مواعيدي الطبية', 'مواعيدي الطبية', 'مواعيدي الطبية', 'مواعيدي قبل الفرح', 'مواعيد العيلة الطبية']), ex: { asof: '2026-11-25', rows: ['2026-11-26 | ياسمين | كشف | عيادة س', '2026-12-03 | أنا | تحليل | معمل ص', '2026-11-20 | هو | كشف | عيادة ع'] } },
  694: { cols: [['الموسم', 'text'], ['تاريخه', 'date'], ['الأصناف', 'text']], add: '+ موسم جديد', hint: 'اكتبي الموسم وتاريخه وأصنافك مفصولة بفاصلة، وشوفي متى تبدأي التخطيط.', heads: H(['مواسمي', 'مواسمي', 'مواسمي', 'مواسمي قبل الفرح', 'مواسم بيتي']), ex: { asof: '2026-11-25', rows: ['رمضان | 2027-02-18 | كحك، بسكويت', 'المدارس | 2027-09-15 | سندوتشات، عصير'] } },
};
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function RecurringList({ id, values, onChange, theme }: { id: 414 | 470 | 477 | 966 | 961 | 762 | 780 | 979 | 968 | 991 | 496 | 675 | 585 | 898 | 921 | 694; values: any; onChange: (v: any) => void; theme?: string }) {
  const cf = CFG[id]; const n = cf.cols.length; const di = cf.cols.findIndex(c => c[1] === 'date');
  const head = cf.heads[theme && AUD.includes(theme) ? theme : 'housewife'];
  const asof = values.asof ?? iso(new Date());
  const rows = String(values.rows ?? '').split('\n').filter(l => l.trim()).map(l => { const a = l.split('|').map(x => x.trim()); while (a.length < n) a.push(''); return a; });
  const write = (r: string[][]) => onChange({ ...values, asof, rows: r.map(x => x.join(' | ')).join('\n') });
  const set = (i: number, j: number, v: string) => write(rows.map((r, k) => k === i ? r.map((x, m) => m === j ? v : x) : r));
  const complete = rows.length > 0 && rows.every(r => r.every(x => x));
  const guard = complete && cf.guard ? cf.guard(rows, asof) : '';
  let out: string[] = [], err = '';
  if (complete && !guard) { try { out = run(id, { asof, rows: rows.map(r => r.join(' | ')).join('\n') }); } catch (e: any) { err = e.message; } }
  return (
    <div className="seb-env" data-tool={id}>
      <h2>{head}</h2><p className="seb-env-hint">{cf.hint}</p>
      <label className="set-field">تاريخ اليوم
        <input dir="ltr" aria-label="تاريخ اليوم" value={asof} onChange={e => onChange({ ...values, asof: e.target.value })} />
      </label>
      <ul className="seb-env-rows seb-log">
        {rows.map((r, i) => (
          <li key={i} data-row className="seb-rec-row">
            {cf.cols.map(([lab, kind], j) => (
              <input key={j} aria-label={lab} placeholder={lab} dir={kind === 'text' ? undefined : 'ltr'} inputMode={kind === 'days' ? 'numeric' : undefined} value={r[j]} onChange={e => set(i, j, e.target.value)} />
            ))}
            {cf.today && <button type="button" data-today aria-label={cf.today} className="seb-rec-today" onClick={() => set(i, di, asof)}>{cf.today}</button>}
            <button type="button" aria-label="حذف" data-del onClick={() => write(rows.filter((_, k) => k !== i))}>✕</button>
          </li>
        ))}
      </ul>
      <div className="seb-actions">
        <button type="button" className="seb-btn" data-add onClick={() => write([...rows, Array(n).fill('')])}>{cf.add}</button>
        <button type="button" className="seb-btn" data-ex onClick={() => onChange({ ...values, asof: cf.ex.asof, rows: cf.ex.rows.join('\n') })}>جرّبي بمثال</button>
      </div>
      {guard && <p role="alert" className="seb-allow-err" data-err>{guard}</p>}
      {err && <p role="alert" className="seb-allow-err" data-err>{err}</p>}
      {out.length > 0 && !err && <div className="seb-allow-card" role="status" aria-live="polite" data-out>{out.map((l, i) => <p key={i} className={i === 0 ? 'seb-env-key' : ''}>{l}</p>)}</div>}
    </div>
  );
}
