// RecurringList.tsx: purpose-built screen for repeat-interval tools 414, 470, 477, 966, 961.
// Rows keep the engine's pipe order; a "done today" button stamps the last-date column. Numbers come from the engine.
import React from 'react';
import { run } from '../../tool-engine.mjs';

const AUD = ['prep', 'secondary', 'college', 'bride', 'housewife'];
const H = (a: string[]) => Object.fromEntries(AUD.map((k, i) => [k, a[i]]));
type K = 'text' | 'days' | 'date';
const CFG: Record<number, { cols: [string, K][]; heads: Record<string, string>; hint: string; add: string; ex: { asof: string; rows: string[] } }> = {
  414: { cols: [['الإجراء', 'text'], ['كل كام يوم', 'days'], ['آخر مرة', 'date']], add: '+ إجراء جديد', hint: 'اكتبي كل إجراء وفترته وآخر مرة عملتيه، وشوفي موعده الجاي.', heads: H(['مهام أوضتي', 'مهام أوضتي', 'مهام سكني', 'مهام بيتي الجديد', 'جدول مهام البيت']), ex: { asof: '2026-11-25', rows: ['رش الشبابيك | 30 | 2026-10-30', 'فحص الأركان | 14 | 2026-11-20'] } },
  470: { cols: [['الصنف', 'text'], ['كل كام يوم', 'days'], ['آخر مرة', 'date']], add: '+ صنف جديد', hint: 'اكتبي الصنف وكل كام يوم بتجيبيه وآخر مرة، وشوفي اللي حان موعده.', heads: H(['أغراض بتتكرر', 'أغراض بتتكرر', 'أغراض سكني', 'أغراض بيتي الجديد', 'أغراض البيت اللي بتخلص']), ex: { asof: '2026-11-24', rows: ['خبز | 3 | 2026-11-22', 'لبن | 7 | 2026-11-15', 'أرز | 30 | 2026-11-01'] } },
  477: { cols: [['الشخص', 'text'], ['كل كام يوم', 'days'], ['آخر اتصال', 'date']], add: '+ شخص جديد', hint: 'اكتبي مين بتحبي تطمني عليه، كل كام يوم، وآخر اتصال.', heads: H(['ناس بحبهم', 'ناس بحبهم', 'ناس أطمن عليهم', 'ناس أطمن عليهم', 'اتصالاتي بأهلي']), ex: { asof: '2026-11-24', rows: ['أمي | 3 | 2026-11-22', 'حماتي | 7 | 2026-11-10'] } },
  966: { cols: [['النبتة', 'text'], ['آخر ري', 'date'], ['كل كم يوم', 'days']], add: '+ نبتة جديدة', hint: 'اكتبي النبتة وآخر ري وكل كام يوم إنتي بتسقيها.', heads: H(['نباتاتي', 'نباتاتي', 'نباتات أوضتي', 'نباتات بيتي الجديد', 'نباتات بيتي']), ex: { asof: '2026-11-24', rows: ['فل | 2026-11-20 | 3', 'صبار | 2026-11-01 | 21'] } },
  961: { cols: [['الاسم', 'text'], ['البند', 'text'], ['آخر مرة', 'date'], ['كل كام يوم', 'days']], add: '+ بند جديد', hint: 'اكتبي اسم حيوانك والبند وآخر مرة والفاصل اللي قاله الدكتور.', heads: H(['مواعيد حيواني الأليف', 'مواعيد حيواني الأليف', 'مواعيد حيواني الأليف', 'مواعيد حيواني الأليف', 'مواعيد حيواناتي الأليفة']), ex: { asof: '2026-11-24', rows: ['ميمي | تطعيم | 2026-06-01 | 365', 'ميمي | مضاد طفيليات | 2026-10-20 | 30'] } },
};
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function RecurringList({ id, values, onChange, theme }: { id: 414 | 470 | 477 | 966 | 961; values: any; onChange: (v: any) => void; theme?: string }) {
  const cf = CFG[id]; const n = cf.cols.length; const di = cf.cols.findIndex(c => c[1] === 'date');
  const head = cf.heads[theme && AUD.includes(theme) ? theme : 'housewife'];
  const asof = values.asof ?? iso(new Date());
  const rows = String(values.rows ?? '').split('\n').filter(l => l.trim()).map(l => { const a = l.split('|').map(x => x.trim()); while (a.length < n) a.push(''); return a; });
  const write = (r: string[][]) => onChange({ ...values, asof, rows: r.map(x => x.join(' | ')).join('\n') });
  const set = (i: number, j: number, v: string) => write(rows.map((r, k) => k === i ? r.map((x, m) => m === j ? v : x) : r));
  const complete = rows.length > 0 && rows.every(r => r.every(x => x));
  let out: string[] = [], err = '';
  if (complete) { try { out = run(id, { asof, rows: rows.map(r => r.join(' | ')).join('\n') }); } catch (e: any) { err = e.message; } }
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
            <button type="button" data-today aria-label="تمت النهارده" className="seb-rec-today" onClick={() => set(i, di, asof)}>تمت النهارده</button>
            <button type="button" aria-label="حذف" data-del onClick={() => write(rows.filter((_, k) => k !== i))}>✕</button>
          </li>
        ))}
      </ul>
      <div className="seb-actions">
        <button type="button" className="seb-btn" data-add onClick={() => write([...rows, Array(n).fill('')])}>{cf.add}</button>
        <button type="button" className="seb-btn" data-ex onClick={() => onChange({ ...values, asof: cf.ex.asof, rows: cf.ex.rows.join('\n') })}>جرّبي بمثال</button>
      </div>
      {err && <p role="alert" className="seb-allow-err" data-err>{err}</p>}
      {out.length > 0 && !err && <div className="seb-allow-card" role="status" aria-live="polite" data-out>{out.map((l, i) => <p key={i} className={i === 0 ? 'seb-env-key' : ''}>{l}</p>)}</div>}
    </div>
  );
}
