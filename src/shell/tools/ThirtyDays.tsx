// ThirtyDays.tsx: purpose-built screen for tool 830 (تحدي الثلاثين يومًا). A tappable 30-day grid; the engine computes the numbers.
import React from 'react';
import { run } from '../../tool-engine.mjs';

const AUD = ['prep', 'secondary', 'college', 'bride', 'housewife'];
const C: Record<string, { head: string; hint: string }> = {
  prep: { head: 'تحدي ٣٠ يوم', hint: 'اختاري عادة صغيرة واضغطي على كل يوم: مرة نعم، مرتين لا. بتسجلي وبس.' },
  secondary: { head: 'تحدي ٣٠ يوم بين المذاكرة', hint: 'اضغطي على اليوم لتعليمه: نعم، ثم لا، ثم مسح.' },
  college: { head: 'تحدي الثلاثين يوم بين المحاضرات', hint: 'اضغطي على كل يوم لتعليمه وشوفي سلسلتك.' },
  bride: { head: 'ثلاثين يوم قبل الفرح', hint: 'اضغطي على كل يوم لتعليمه. للمتابعة بس.' },
  housewife: { head: 'ثلاثين يوم لنفسك', hint: 'اضغطي على كل يوم لتعليمه: نعم، ثم لا، ثم مسح.' },
};
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (s: string, n: number) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const EXR = ['2026-11-01 | نعم', '2026-11-02 | نعم', '2026-11-03 | لا'];

export function ThirtyDays({ values, onChange, theme }: { values: any; onChange: (v: any) => void; theme?: string }) {
  const c = C[theme && AUD.includes(theme) ? theme : 'housewife'];
  const asof = values.asof ?? iso(new Date());
  const start = values.start ?? asof;
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(start) && !isNaN(new Date(start + 'T12:00:00').getTime());
  const map = new Map<string, string>();
  String(values.rows ?? '').split('\n').filter(l => l.trim()).forEach(l => { const a = l.split('|').map(x => x.trim()); map.set(a[0], a[1] ?? ''); });
  const days = valid ? Array.from({ length: 30 }, (_, i) => addDays(start, i)) : [];
  const cycle = (k: string) => {
    const m = new Map(map); const cur = m.get(k) ?? '';
    if (cur === '') m.set(k, 'نعم'); else if (cur === 'نعم') m.set(k, 'لا'); else m.delete(k);
    const rows = [...m.entries()].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([d, v]) => `${d} | ${v}`).join('\n');
    onChange({ ...values, asof, start, rows });
  };
  let out: string[] = [], err = '';
  if (valid && map.size) { try { out = run(830, { asof, start, rows: String(values.rows) }); } catch (e: any) { err = e.message; } }
  return (
    <div className="seb-env" data-tool={830}>
      <h2>{c.head}</h2><p className="seb-env-hint">{c.hint}</p>
      <label className="set-field">تاريخ اليوم
        <input dir="ltr" aria-label="تاريخ اليوم" value={asof} onChange={e => onChange({ ...values, asof: e.target.value, start })} />
      </label>
      <label className="set-field">أول يوم من الثلاثين
        <input dir="ltr" aria-label="أول يوم" value={start} onChange={e => onChange({ ...values, asof, start: e.target.value })} />
      </label>
      <div className="seb-30" role="group" aria-label="الثلاثون يومًا">
        {days.map((k, i) => { const v = map.get(k) ?? ''; return (
          <button type="button" key={k} data-cell={k} data-state={v === 'نعم' ? 'yes' : v === 'لا' ? 'no' : ''} disabled={k > asof} aria-label={`${k} ${v}`} onClick={() => cycle(k)}>
            <span>{i + 1}</span><b>{v === 'نعم' ? '✓' : v === 'لا' ? '–' : ''}</b>
          </button>); })}
      </div>
      <div className="seb-actions">
        <button type="button" className="seb-btn" data-clear onClick={() => onChange({ ...values, asof, start, rows: '' })}>مسح الكل</button>
        <button type="button" className="seb-btn" data-ex onClick={() => onChange({ ...values, asof: '2026-11-24', start: '2026-11-01', rows: EXR.join('\n') })}>جرّبي بمثال</button>
      </div>
      {err && <p role="alert" className="seb-allow-err" data-err>{err}</p>}
      {out.length > 0 && !err && <div className="seb-allow-card" role="status" aria-live="polite" data-out>{out.map((l, i) => <p key={i} className={i === 1 ? 'seb-env-key' : ''}>{l}</p>)}</div>}
    </div>
  );
}
