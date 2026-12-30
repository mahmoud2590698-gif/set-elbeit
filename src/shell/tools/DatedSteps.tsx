import {StepBatch} from './StepBatch';
import { editRows, writeRows } from '../../editRows.mjs';
// DatedSteps.tsx: purpose-built screen for tools 714 (خطة إطلاق), 533 (تجهيز المناسبة), 677 (ترتيبات الخروجة).
// Steps with a date and a done checkbox, plus an optional target date. All numbers and messages come from the tested engine.
import React from 'react';
import { run } from '../../tool-engine.mjs';

const AUD = ['prep', 'secondary', 'college', 'bride', 'housewife'];
const H = (a: string[]) => Object.fromEntries(AUD.map((k, i) => [k, a[i]]));
const CFG: Record<number, { mid?: string; key?: string; label?: string; ns: string; heads: Record<string, string>; hint: string; ex: { asof: string; key?: string; val?: string; rows: string[] } }> = {
  714: { ns: 'خطوة', hint: 'اكتبي كل خطوة وتاريخها وعلّمي اللي خلصتيه. الخطة خطتك إنتي.', heads: H(['خطة مشروعي الصغير', 'خطة مشروع المدرسة', 'خطة مشروعي الجامعي', 'خطة مشروع الفرح', 'خطة مشروعي من البيت']), ex: { asof: '2026-11-25', rows: ['صور المنتج | 2026-12-05 | لا', 'أول عميلة | 2027-01-15 | لا', 'قائمة أسعار | 2026-11-20 | نعم'] } },
  533: { key: 'event', label: 'تاريخ المناسبة', ns: 'خطوة', hint: 'اكتبي تاريخ المناسبة وخطواتك وعلّمي اللي خلص.', heads: H(['تجهيز مناسبتي', 'تجهيز حفلة المدرسة', 'تجهيز مناسبة الجامعة', 'تجهيزات الفرح', 'تجهيز مناسبة البيت']), ex: { asof: '2026-11-25', key: 'event', val: '2026-12-09', rows: ['فستان | 2026-12-01 | لا', 'حجز | 2026-11-28 | لا', 'دعوة | 2026-11-20 | نعم'] } },
  677: { key: 'trip', label: 'تاريخ الخروجة', ns: 'ترتيب', hint: 'اكتبي تاريخ الخروجة وترتيباتك وعلّمي اللي تم.', heads: H(['ترتيبات خروجتي', 'ترتيبات رحلة المدرسة', 'ترتيبات رحلة الجامعة', 'ترتيبات شهر العسل', 'ترتيبات خروجة العيلة']), ex: { asof: '2026-11-25', key: 'trip', val: '2026-12-12', rows: ['حجز الجدة | 2026-12-01 | لا', 'جدول الأكل | 2026-12-08 | لا'] } },
  777: { ns: 'مشروع', hint: 'اكتبي كل مشروع وموعده وعلّمي اللي جهزتيه.', heads: H(['مشاريعي قبل الموعد', 'مشاريعي الدراسية', 'مشاريعي قبل الجامعة', 'مشاريع قبل الفرح', 'مشاريع البيت قبل موعدها']), ex: { asof: '2026-11-25', rows: ['شنطة مدرسية | 2026-12-10 | لا', 'كسوة شتا | 2026-12-01 | نعم'] } },
  612: { mid: 'المناسبة', ns: 'جار', hint: 'اكتبي الجار والمناسبة وتاريخها وعلّمي الواجب اللي تم.', heads: H(['واجبات الجيران', 'واجبات الجيران', 'واجبات الجيران', 'واجبات الجيران بعد الفرح', 'واجبات جيراني']), ex: { asof: '2026-11-25', rows: ['جار أ | مولود | 2026-11-28 | لا', 'جار ب | عزاء | 2026-11-20 | نعم'] } },
  607: { mid: 'الهدية', ns: 'عيلة', hint: 'اكتبي العيلة والهدية وتاريخ الزيارة وعلّمي اللي اشتريتيه.', heads: H(['هدايا الزيارات', 'هدايا الزيارات', 'هدايا الزيارات', 'هدايا زيارات بعد الفرح', 'هدايا زياراتي']), ex: { asof: '2026-11-25', rows: ['عيلة أ | بطانية | 2026-12-01 | لا', 'عيلة ب | ملابس | 2026-11-20 | نعم'] } },
  215: { mid: 'الطفل', ns: 'مشروع', hint: 'اكتبي مشروع كل طفل وموعد تسليمه وعلّمي اللي تم.', heads: H(['مشاريع المدرسة', 'مشاريع المدرسة', 'مشاريع المدرسة', 'مشاريع المدرسة', 'مشاريع الأولاد المدرسية']), ex: { asof: '2026-11-24', rows: ['مجسم | يوسف | 2026-12-01 | لا', 'بحث | مريم | 2026-11-20 | نعم', 'عرض | مريم | 2026-11-22 | لا'] } },
};
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function DatedSteps({ id, values, onChange, theme }: { id: 714 | 533 | 677 | 777 | 612 | 607 | 215; values: any; onChange: (v: any) => void; theme?: string }) {
  const cf = CFG[id]; const nc = cf.mid ? 4 : 3, di = nc - 2, yi = nc - 1; const head = cf.heads[theme && AUD.includes(theme) ? theme : 'housewife'];
  const asof = values.asof ?? iso(new Date());
  const rows: string[][] = editRows(values.rows, nc);
  const write = (r: string[][], extra: any = {}) => onChange({ ...values, asof, ...extra, rows: writeRows(r) });
  const set = (i: number, j: number, v: string) => write(rows.map((r, k) => k === i ? r.map((x, m) => m === j ? v : x) : r));
  const complete = rows.length > 0 && rows.every(r => r.every(x => x)) && (!cf.key || (values[cf.key] ?? '') !== '');
  let out: string[] = [], err = '';
  if (complete) { try { out = run(id, { asof, ...(cf.key ? { [cf.key]: values[cf.key] } : {}), rows: rows.map(r => r.join(' | ')).join('\n') }); } catch (e: any) { err = e.message; } }
  const done = rows.filter(r => r[yi] === 'نعم').length;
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
      <StepBatch id={id} rows={rows} mid={cf.mid} eventLabel={cf.label} eventDate={cf.key ? values[cf.key]??'' : ''} asof={asof}
        append={(items,date)=>write([...rows,...items],cf.key?{[cf.key]:date}:{})}/>
      {rows.length > 0 && <div className="seb-steps-bar" role="img" aria-label="التقدم"><i data-done={done} style={{ width: Math.round(done / rows.length * 100) + '%' }} /></div>}
      <ul className="seb-env-rows seb-log seb-steps">
        {rows.map((r, i) => (
          <li key={i} data-row className={cf.mid ? "seb-step-row seb-step-mid" : "seb-step-row"} data-done={r[yi] === 'نعم' ? 'yes' : ''}>
            <input aria-label="الاسم" placeholder={cf.ns} value={r[0]} onChange={e => set(i, 0, e.target.value)} />
            {cf.mid && <input aria-label={cf.mid} placeholder={cf.mid} value={r[1]} onChange={e => set(i, 1, e.target.value)} />}
            <input dir="ltr" aria-label="التاريخ" value={r[di]} onChange={e => set(i, di, e.target.value)} />
            <button type="button" data-check role="checkbox" aria-checked={r[yi] === 'نعم'} aria-label="تمت" className={r[yi] === 'نعم' ? 'sel' : ''} onClick={() => set(i, yi, r[yi] === 'نعم' ? 'لا' : 'نعم')}>{r[yi] === 'نعم' ? '✓' : ''}</button>
            <button type="button" aria-label="حذف" data-del onClick={() => write(rows.filter((_, k) => k !== i))}>✕</button>
          </li>
        ))}
      </ul>
      <div className="seb-actions">
        <button type="button" className="seb-btn" data-add onClick={() => write([...rows, [...Array(nc - 1).fill(''), 'لا']])}>+ {cf.ns} جديدة</button>
        <button type="button" className="seb-btn" data-ex onClick={() => onChange({ ...values, asof: cf.ex.asof, ...(cf.key ? { [cf.key]: cf.ex.val } : {}), rows: cf.ex.rows.join('\n') })}>جرّبي بمثال</button>
      </div>
      {err && <p role="alert" className="seb-allow-err" data-err>{err}</p>}
      {out.length > 0 && !err && <div className="seb-allow-card" role="status" aria-live="polite" data-out>{out.map((l, i) => <p key={i} className={i === 0 ? 'seb-env-key' : ''}>{l}</p>)}</div>}
    </div>
  );
}
