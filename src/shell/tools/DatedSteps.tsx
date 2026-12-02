// DatedSteps.tsx: purpose-built screen for tools 714 (خطة إطلاق), 533 (تجهيز المناسبة), 677 (ترتيبات الخروجة).
// Steps with a date and a done checkbox, plus an optional target date. All numbers and messages come from the tested engine.
import React from 'react';
import { run } from '../../tool-engine.mjs';

const AUD = ['prep', 'secondary', 'college', 'bride', 'housewife'];
const H = (a: string[]) => Object.fromEntries(AUD.map((k, i) => [k, a[i]]));
const CFG: Record<number, { key?: string; label?: string; ns: string; heads: Record<string, string>; hint: string; ex: { asof: string; key?: string; val?: string; rows: string[] } }> = {
  714: { ns: 'خطوة', hint: 'اكتبي كل خطوة وتاريخها وعلّمي اللي خلصتيه. الخطة خطتك إنتي.', heads: H(['خطة مشروعي الصغير', 'خطة مشروع المدرسة', 'خطة مشروعي الجامعي', 'خطة مشروع الفرح', 'خطة مشروعي من البيت']), ex: { asof: '2026-11-25', rows: ['صور المنتج | 2026-12-05 | لا', 'أول عميلة | 2027-01-15 | لا', 'قائمة أسعار | 2026-11-20 | نعم'] } },
  533: { key: 'event', label: 'تاريخ المناسبة', ns: 'خطوة', hint: 'اكتبي تاريخ المناسبة وخطواتك وعلّمي اللي خلص.', heads: H(['تجهيز مناسبتي', 'تجهيز حفلة المدرسة', 'تجهيز مناسبة الجامعة', 'تجهيزات الفرح', 'تجهيز مناسبة البيت']), ex: { asof: '2026-11-25', key: 'event', val: '2026-12-09', rows: ['فستان | 2026-12-01 | لا', 'حجز | 2026-11-28 | لا', 'دعوة | 2026-11-20 | نعم'] } },
  677: { key: 'trip', label: 'تاريخ الخروجة', ns: 'ترتيب', hint: 'اكتبي تاريخ الخروجة وترتيباتك وعلّمي اللي تم.', heads: H(['ترتيبات خروجتي', 'ترتيبات رحلة المدرسة', 'ترتيبات رحلة الجامعة', 'ترتيبات شهر العسل', 'ترتيبات خروجة العيلة']), ex: { asof: '2026-11-25', key: 'trip', val: '2026-12-12', rows: ['حجز الجدة | 2026-12-01 | لا', 'جدول الأكل | 2026-12-08 | لا'] } },
};
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function DatedSteps({ id, values, onChange, theme }: { id: 714 | 533 | 677; values: any; onChange: (v: any) => void; theme?: string }) {
  const cf = CFG[id]; const head = cf.heads[theme && AUD.includes(theme) ? theme : 'housewife'];
  const asof = values.asof ?? iso(new Date());
  const rows = String(values.rows ?? '').split('\n').filter(l => l.trim()).map(l => { const a = l.split('|').map(x => x.trim()); while (a.length < 3) a.push(''); return a; });
  const write = (r: string[][], extra: any = {}) => onChange({ ...values, asof, ...extra, rows: r.map(x => x.join(' | ')).join('\n') });
  const set = (i: number, j: number, v: string) => write(rows.map((r, k) => k === i ? r.map((x, m) => m === j ? v : x) : r));
  const complete = rows.length > 0 && rows.every(r => r.every(x => x)) && (!cf.key || (values[cf.key] ?? '') !== '');
  let out: string[] = [], err = '';
  if (complete) { try { out = run(id, { asof, ...(cf.key ? { [cf.key]: values[cf.key] } : {}), rows: rows.map(r => r.join(' | ')).join('\n') }); } catch (e: any) { err = e.message; } }
  const done = rows.filter(r => r[2] === 'نعم').length;
  return (
    <div className="seb-env" data-tool={id}>
      <h2>{head}</h2><p className="seb-env-hint">{cf.hint}</p>
      <label className="set-field">تاريخ اليوم
        <input dir="ltr" aria-label="تاريخ اليوم" value={asof} onChange={e => onChange({ ...values, asof: e.target.value })} />
      </label>
      {cf.key && (
        <label className="set-field">{cf.label}
          <input dir="ltr" aria-label={cf.label} value={values[cf.key] ?? ''} onChange={e => onChange({ ...values, asof, [cf.key!]: e.target.value })} />
        </label>
      )}
      {rows.length > 0 && <div className="seb-steps-bar" role="img" aria-label="التقدم"><i data-done={done} style={{ width: Math.round(done / rows.length * 100) + '%' }} /></div>}
      <ul className="seb-env-rows seb-log seb-steps">
        {rows.map((r, i) => (
          <li key={i} data-row className="seb-step-row" data-done={r[2] === 'نعم' ? 'yes' : ''}>
            <input aria-label="الاسم" placeholder={cf.ns} value={r[0]} onChange={e => set(i, 0, e.target.value)} />
            <input dir="ltr" aria-label="التاريخ" value={r[1]} onChange={e => set(i, 1, e.target.value)} />
            <button type="button" data-check role="checkbox" aria-checked={r[2] === 'نعم'} aria-label="تمت" className={r[2] === 'نعم' ? 'sel' : ''} onClick={() => set(i, 2, r[2] === 'نعم' ? 'لا' : 'نعم')}>{r[2] === 'نعم' ? '✓' : ''}</button>
            <button type="button" aria-label="حذف" data-del onClick={() => write(rows.filter((_, k) => k !== i))}>✕</button>
          </li>
        ))}
      </ul>
      <div className="seb-actions">
        <button type="button" className="seb-btn" data-add onClick={() => write([...rows, ['', '', 'لا']])}>+ {cf.ns} جديدة</button>
        <button type="button" className="seb-btn" data-ex onClick={() => onChange({ ...values, asof: cf.ex.asof, ...(cf.key ? { [cf.key]: cf.ex.val } : {}), rows: cf.ex.rows.join('\n') })}>جرّبي بمثال</button>
      </div>
      {err && <p role="alert" className="seb-allow-err" data-err>{err}</p>}
      {out.length > 0 && !err && <div className="seb-allow-card" role="status" aria-live="polite" data-out>{out.map((l, i) => <p key={i} className={i === 0 ? 'seb-env-key' : ''}>{l}</p>)}</div>}
    </div>
  );
}
