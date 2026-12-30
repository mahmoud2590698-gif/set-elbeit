import { editRows, writeRows } from '../../editRows.mjs';
// ActivityLog.tsx: purpose-built screen for tools 557, 541 (١٥ دقيقة في الصالة) and 542 (رياضة المشي اليومية).
// A dated log with a 7-day strip. Numbers and messages come from the tested engine; rows serialize to its pipe format.
import React from 'react';
import { run } from '../../tool-engine.mjs';

const AUD = ['prep', 'secondary', 'college', 'bride', 'housewife'];
type Copy = { head: string; hint: string; today: string; ex: string[]; target?: string };
const C: Record<number, Record<string, Copy>> = {
  541: {
    prep: { head: 'حصتك اليومية: ١٥ دقيقة', hint: 'سجلي كل يوم عملتي فيه حركة، وشوفي أسبوعك. بتسجلي وبس، من غير أهداف.', today: '+ سجلي النهارده', ex: ['2026-11-20 | 15', '2026-11-23 | 15', '2026-11-25 | 20'] },
    secondary: { head: 'استراحة حركة وسط المذاكرة', hint: 'سجلي دقايق الحركة كل يوم، وشوفي آخر ٧ أيام.', today: '+ سجلي النهارده', ex: ['2026-11-20 | 10', '2026-11-23 | 15', '2026-11-25 | 15'] },
    college: { head: 'دقايقك في الصالة', hint: 'سجلي كل يوم اتحركتي فيه وشوفي أسبوعك.', today: '+ سجلي النهارده', ex: ['2026-11-20 | 20', '2026-11-23 | 30', '2026-11-25 | 25'] },
    bride: { head: 'تمارين قبل الفرح', hint: 'سجلي كل يوم اتحركتي فيه. السجل لمتابعتك إنتي بس.', today: '+ سجلي النهارده', ex: ['2026-11-20 | 15', '2026-11-23 | 20', '2026-11-25 | 20'] },
    housewife: { head: '١٥ دقيقة ليكي إنتي', hint: 'سجلي كل يوم لقيتي فيه وقت لنفسك، وشوفي أسبوعك.', today: '+ سجلي النهارده', ex: ['2026-11-20 | 15', '2026-11-23 | 15', '2026-11-25 | 20'] },
  },
  557: {
    prep: { head: 'إطالة قبل النوم', hint: 'سجلي دقايق الإطالة كل يوم وشوفي أسبوعك. للتسجيل بس.', today: '+ سجلي النهارده', ex: ['2026-11-20 | 10', '2026-11-24 | 8', '2026-11-25 | 10'] },
    secondary: { head: 'إطالة بين المذاكرة', hint: 'سجلي دقايق الإطالة وشوفي آخر ٧ أيام.', today: '+ سجلي النهارده', ex: ['2026-11-20 | 5', '2026-11-24 | 8', '2026-11-25 | 10'] },
    college: { head: 'إطالة بعد المحاضرات', hint: 'سجلي دقايق الإطالة كل يوم وشوفي أسبوعك.', today: '+ سجلي النهارده', ex: ['2026-11-20 | 10', '2026-11-24 | 10', '2026-11-25 | 12'] },
    bride: { head: 'إطالة قبل الفرح', hint: 'سجلي دقايق الإطالة كل يوم. السجل لمتابعتك إنتي بس.', today: '+ سجلي النهارده', ex: ['2026-11-20 | 10', '2026-11-24 | 8', '2026-11-25 | 10'] },
    housewife: { head: 'إطالتك اليومية', hint: 'سجلي دقايق الإطالة اللي خدتيها لنفسك وشوفي أسبوعك.', today: '+ سجلي النهارده', ex: ['2026-11-20 | 10', '2026-11-24 | 8', '2026-11-25 | 10'] },
  },
  542: {
    prep: { head: 'مشي كل يوم', hint: 'سجلي مشيك ومسافته لو عرفتيها، وشوفي أسبوعك.', today: '+ سجلي النهارده', target: 'هدفك الأسبوعي بالدقائق (إنتي اللي بتحدديه)', ex: ['2026-11-24 | 20 | 1.5', '2026-11-25 | 25 | 2', '2026-11-26 | 15 | -'] },
    secondary: { head: 'مشي بين المذاكرة', hint: 'سجلي مشيك وشوفي أسبوعك.', today: '+ سجلي النهارده', target: 'هدفك الأسبوعي بالدقائق (إنتي اللي بتحدديه)', ex: ['2026-11-24 | 15 | 1', '2026-11-25 | 20 | 1.5', '2026-11-26 | 15 | -'] },
    college: { head: 'مشي بين المحاضرات', hint: 'سجلي مشيك ومسافته وشوفي أسبوعك.', today: '+ سجلي النهارده', target: 'هدفك الأسبوعي بالدقائق (إنتي اللي بتحدديه)', ex: ['2026-11-24 | 30 | 2.5', '2026-11-25 | 25 | 2', '2026-11-26 | 20 | -'] },
    bride: { head: 'مشي قبل الفرح', hint: 'سجلي مشيك وشوفي أسبوعك. للمتابعة بس.', today: '+ سجلي النهارده', target: 'هدفك الأسبوعي بالدقائق (إنتي اللي بتحدديه)', ex: ['2026-11-24 | 30 | 2', '2026-11-25 | 25 | 2', '2026-11-26 | 20 | -'] },
    housewife: { head: 'مشيك اليومي', hint: 'سجلي مشيك جوه البيت أو على السطح أو بره، وشوفي أسبوعك.', today: '+ سجلي النهارده', target: 'هدفك الأسبوعي بالدقائق (إنتي اللي بتحدديه)', ex: ['2026-11-24 | 20 | 1.5', '2026-11-25 | 25 | 2', '2026-11-26 | 15 | -'] },
  },
};
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const toNum = (s: string) => Number(String(s).replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 1632)).replace('٫', '.'));
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

export function ActivityLog({ id, values, onChange, theme }: { id: 541 | 542 | 557; values: any; onChange: (v: any) => void; theme?: string }) {
  const c = C[id][theme && AUD.includes(theme) ? theme : 'housewife'];
  const cols = id === 542 ? 3 : 2;
  const asof = values.asof ?? iso(new Date());
  const rows: string[][] = editRows(values.rows, cols);
  const write = (r: string[][], extra: any = {}) => onChange({ ...values, asof, ...extra, rows: writeRows(r) });
  const set = (i: number, j: number, v: string) => write(rows.map((r, k) => k === i ? r.map((x, m) => m === j ? v : x) : r));
  const blank = (d: string) => id === 542 ? [d, '', ''] : [d, ''];
  let out: string[] = [], err = '';
  const logged=rows.some(r=>r[0]===asof);
  const ready = rows.filter(r => r[0] && r[1]);
  if (ready.length===rows.length && ready.length && (id !== 542 || (values.target ?? '') !== '')) {
    try { out = run(id, { asof, rows: ready.map(r => (id === 542 ? [r[0], r[1], r[2] || '-'] : r.slice(0, 2)).join(' | ')).join('\n'), ...(id === 542 ? { target: values.target } : {}) }); } catch (e: any) { err = e.message; }
  }
  const end = new Date(asof + 'T12:00:00');
  const strip = Array.from({ length: 7 }, (_, i) => { const d = new Date(end); d.setDate(end.getDate() - (6 - i)); const k = iso(d); const m = ready.filter(r => r[0] === k).reduce((s, r) => s + (toNum(r[1]) || 0), 0); return { k, m, name: DAYS[d.getDay()] }; });
  const top = Math.max(1, ...strip.map(s => s.m));
  return (
    <div className="seb-env" data-tool={id}>
      <h2>{c.head}</h2><p className="seb-env-hint">{c.hint}</p>
      <label className="set-field">تاريخ اليوم
        <input dir="ltr" aria-label="تاريخ اليوم" value={asof} onChange={e => onChange({ ...values, asof: e.target.value })} />
      </label>
      {id === 542 && (
        <label className="set-field">{c.target}
          <input inputMode="numeric" aria-label="الهدف الأسبوعي" value={values.target ?? ''} onChange={e => onChange({ ...values, asof, target: e.target.value })} />
        </label>
      )}
      <div className="seb-week" role="img" aria-label="آخر 7 أيام">
        {strip.map(s => <div key={s.k} data-day={s.k}><i style={{ height: Math.round(s.m / top * 56) + 4 + 'px' }} className={s.m ? 'on' : ''} /><span>{s.name}</span><b>{s.m || ''}</b></div>)}
      </div>
      {!logged && asof && <div className="row-shortcuts" data-fast-log>
        <span style={{width:"100%"}}>سجّلي مدة يوم <bdi>{asof}</bdi></span>
        {[5,10,15,30].map(n=><button type="button" className="seb-btn" key={n}
          onClick={()=>write([...rows,id===542?[asof,String(n),'-']:[asof,String(n)]])}>{n} دقيقة</button>)}
      </div>}
      {ready.length!==rows.length && <p>كمّلي التاريخ والدقائق لكل يوم عشان يظهر الإجمالي.</p>}
      <ul className="seb-env-rows seb-log">
        {rows.map((r, i) => (
          <li key={i} data-row style={{ gridTemplateColumns: id === 542 ? '130px 1fr 1fr 36px' : '130px 1fr 36px' }}>
            <input dir="ltr" aria-label="التاريخ" value={r[0]} onChange={e => set(i, 0, e.target.value)} />
            <input aria-label="الدقائق" inputMode="numeric" placeholder="دقائق" value={r[1]} onChange={e => set(i, 1, e.target.value)} />
            {id === 542 && <input aria-label="المسافة بالكيلو" inputMode="decimal" placeholder="كم (اختياري)" value={r[2] === '-' ? '' : r[2]} onChange={e => set(i, 2, e.target.value)} />}
            <button type="button" aria-label="حذف اليوم" data-del onClick={() => write(rows.filter((_, k) => k !== i))}>✕</button>
          </li>
        ))}
      </ul>
      <div className="seb-actions">
        <button type="button" className="seb-btn" data-today onClick={() => write(rows.some(r => r[0] === asof) ? rows : [...rows, blank(asof)])}>{c.today}</button>
        <button type="button" className="seb-btn" data-add onClick={() => write([...rows, blank('')])}>+ يوم تاني</button>
        <button type="button" className="seb-btn" data-ex onClick={() => onChange({ ...values, asof: id === 542 ? '2026-11-27' : '2026-11-25', ...(id === 542 ? { target: '120' } : {}), rows: c.ex.join('\n') })}>جرّبي بمثال</button>
      </div>
      {err && <p role="alert" className="seb-allow-err" data-err>{err}</p>}
      {out.length > 0 && !err && <div className="seb-allow-card" role="status" aria-live="polite" data-out>{out.map((l, i) => <p key={i} className={i === 1 ? 'seb-env-key' : ''}>{l}</p>)}</div>}
    </div>
  );
}
