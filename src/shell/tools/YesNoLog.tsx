// YesNoLog.tsx: purpose-built screen for tools 558 (حركة اليوم), 818 (قراءة اليوم), 799 (أذكار النوم).
// A dated yes/no log with a 7-day strip. Streaks and messages come from the tested engine.
import React from 'react';
import { run } from '../../tool-engine.mjs';

const AUD = ['prep', 'secondary', 'college', 'bride', 'housewife'];
type Copy = { head: string; hint: string; today: string };
const mk = (head: string, hint: string, today: string): Copy => ({ head, hint, today });
const C: Record<number, Record<string, Copy>> = {
  558: {
    prep: mk('يوم حركة؟', 'سجلي كل يوم إذا اتحركتي ولا لأ. بتسجلي وبس، من غير أحكام.', '+ سجلي النهارده'),
    secondary: mk('حركة بين المذاكرة', 'سجلي كل يوم إذا اتحركتي ولا لأ وشوفي أسبوعك.', '+ سجلي النهارده'),
    college: mk('أيام حركتك', 'علّمي كل يوم اتحركتي فيه وشوفي سلسلتك.', '+ سجلي النهارده'),
    bride: mk('حركتك قبل الفرح', 'علّمي كل يوم اتحركتي فيه. السجل لمتابعتك إنتي بس.', '+ سجلي النهارده'),
    housewife: mk('حركتك اليومية', 'علّمي كل يوم لقيتي فيه وقت تتحركي، وشوفي أسبوعك.', '+ سجلي النهارده'),
  },
  818: {
    prep: mk('قراءة كل يوم', 'علّمي كل يوم قريتي فيه ولو صفحة، وشوفي سلسلتك.', '+ سجلي النهارده'),
    secondary: mk('قراءة خارج المنهج', 'علّمي كل يوم قريتي فيه وشوفي أسبوعك.', '+ سجلي النهارده'),
    college: mk('عادة القراءة', 'علّمي كل يوم قريتي فيه وشوفي سلسلتك.', '+ سجلي النهارده'),
    bride: mk('قراءتك هادية قبل الفرح', 'علّمي كل يوم قريتي فيه. للمتابعة بس.', '+ سجلي النهارده'),
    housewife: mk('وقتك مع الكتاب', 'علّمي كل يوم لقيتي فيه وقت للقراءة، وشوفي أسبوعك.', '+ سجلي النهارده'),
  },
  799: {
    prep: mk('أذكار النوم', 'علّمي كل ليلة قلتي فيها أذكارك وشوفي سلسلتك.', '+ سجلي الليلة'),
    secondary: mk('أذكار النوم', 'علّمي كل ليلة قلتي فيها أذكارك وشوفي أسبوعك.', '+ سجلي الليلة'),
    college: mk('أذكار النوم', 'علّمي كل ليلة قلتي فيها أذكارك وشوفي سلسلتك.', '+ سجلي الليلة'),
    bride: mk('أذكار النوم', 'علّمي كل ليلة قلتي فيها أذكارك. للمتابعة بس.', '+ سجلي الليلة'),
    housewife: mk('أذكار قبل النوم', 'علّمي كل ليلة قلتي فيها أذكارك وشوفي أسبوعك.', '+ سجلي الليلة'),
  },
};
const EX: Record<number, { asof: string; rows: string[] }> = {
  558: { asof: '2026-11-24', rows: ['2026-11-20 | لا', '2026-11-22 | نعم', '2026-11-23 | نعم', '2026-11-24 | نعم'] },
  818: { asof: '2026-11-25', rows: ['2026-11-22 | لا', '2026-11-23 | نعم', '2026-11-24 | نعم', '2026-11-25 | نعم'] },
  799: { asof: '2026-11-24', rows: ['2026-11-19 | نعم', '2026-11-21 | نعم', '2026-11-22 | نعم', '2026-11-23 | نعم', '2026-11-24 | نعم'] },
};
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

export function YesNoLog({ id, values, onChange, theme }: { id: 558 | 818 | 799; values: any; onChange: (v: any) => void; theme?: string }) {
  const c = C[id][theme && AUD.includes(theme) ? theme : 'housewife'];
  const asof = values.asof ?? iso(new Date());
  const rows = String(values.rows ?? '').split('\n').filter(l => l.trim()).map(l => { const a = l.split('|').map(x => x.trim()); while (a.length < 2) a.push(''); return a; });
  const write = (r: string[][], extra: any = {}) => onChange({ ...values, asof, ...extra, rows: r.map(x => x.join(' | ')).join('\n') });
  const set = (i: number, j: number, v: string) => write(rows.map((r, k) => k === i ? r.map((x, m) => m === j ? v : x) : r));
  let out: string[] = [], err = '';
  const ready = rows.filter(r => r[0] && r[1]);
  const incomplete = rows.some(r => !r[0] || !r[1]);
  if (ready.length && !incomplete) {
    try { out = run(id, { asof, rows: ready.map(r => r.join(' | ')).join('\n') }); } catch (e: any) { err = e.message; }
  }
  const end = new Date(asof + 'T12:00:00');
  const strip = Array.from({ length: 7 }, (_, i) => { const d = new Date(end); d.setDate(end.getDate() - (6 - i)); const k = iso(d); const rs = ready.filter(r => r[0] === k); return { k, name: DAYS[d.getDay()], yes: rs.some(r => r[1] === 'نعم'), no: rs.length > 0 && !rs.some(r => r[1] === 'نعم') }; });
  return (
    <div className="seb-env" data-tool={id}>
      <h2>{c.head}</h2><p className="seb-env-hint">{c.hint}</p>
      <label className="set-field">تاريخ اليوم
        <input dir="ltr" aria-label="تاريخ اليوم" value={asof} onChange={e => onChange({ ...values, asof: e.target.value })} />
      </label>
      <div className="seb-week seb-yn" role="img" aria-label="آخر 7 أيام">
        {strip.map(s => <div key={s.k} data-day={s.k} data-state={s.yes ? 'yes' : s.no ? 'no' : ''}><i className={s.yes ? 'on' : ''} style={{ height: s.yes ? '40px' : '14px' }} /><span>{s.name}</span><b>{s.yes ? '✓' : s.no ? '–' : ''}</b></div>)}
      </div>
      <ul className="seb-env-rows seb-log">
        {rows.map((r, i) => (
          <li key={i} data-row style={{ gridTemplateColumns: '130px 1fr 36px' }}>
            <input dir="ltr" aria-label="التاريخ" value={r[0]} onChange={e => set(i, 0, e.target.value)} />
            <div className="seb-yn-btns" role="group" aria-label="نعم أو لا">
              {['نعم', 'لا'].map(v => <button type="button" key={v} data-yn={v} aria-pressed={r[1] === v} className={r[1] === v ? 'sel' : ''} onClick={() => set(i, 1, v)}>{v}</button>)}
            </div>
            <button type="button" aria-label="حذف اليوم" data-del onClick={() => write(rows.filter((_, k) => k !== i))}>✕</button>
          </li>
        ))}
      </ul>
      <div className="seb-actions">
        <button type="button" className="seb-btn" data-today onClick={() => write(rows.some(r => r[0] === asof) ? rows : [...rows, [asof, 'نعم']])}>{c.today}</button>
        <button type="button" className="seb-btn" data-add onClick={() => write([...rows, ['', '']])}>+ يوم تاني</button>
        <button type="button" className="seb-btn" data-ex onClick={() => onChange({ ...values, asof: EX[id].asof, rows: EX[id].rows.join('\n') })}>جرّبي بمثال</button>
      </div>
      {err && <p role="alert" className="seb-allow-err" data-err>{err}</p>}
      {out.length > 0 && !err && <div className="seb-allow-card" role="status" aria-live="polite" data-out>{out.map((l, i) => <p key={i} className={i === 1 ? 'seb-env-key' : ''}>{l}</p>)}</div>}
    </div>
  );
}
