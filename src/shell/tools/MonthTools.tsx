// MonthTools.tsx: purpose-built screens for tool 128 (مقارنة شهرين) and tool 130 (ميزانية على أقل دخل).
// Numbers and messages come from the tested engine; rows serialize to the text format it reads.
import React from 'react';
import { run } from '../../tool-engine.mjs';

const toNum = (s: string) => Number(String(s).replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 1632)).replace('٫', '.'));
const AUD = ['housewife', 'college', 'bride'];
const pick = <T,>(m: Record<string, T>, t?: string) => m[t && AUD.includes(t) ? t : 'housewife'];

const C128 = {
  housewife: { head: 'مقارنة مصروف البيت بين شهرين', hint: 'اكتبي كل بند ومصروفه في الشهرين، وشوفي فين زاد وفين قل.', chips: ['أكل', 'فواتير', 'مدارس', 'مواصلات'], ex: [['أكل', '3000', '3300'], ['فواتير', '1000', '900']] },
  college: { head: 'مقارنة مصروفك بين شهرين', hint: 'اكتبي كل بند ومصروفه في الشهرين وشوفي فين زاد.', chips: ['مواصلات', 'كتب وطباعة', 'أكل برة', 'اشتراكات'], ex: [['مواصلات', '500', '600'], ['أكل برة', '900', '700']] },
  bride: { head: 'مقارنة مصروف التجهيزات بين شهرين', hint: 'اكتبي كل بند ومصروفه في الشهرين وشوفي فين زاد.', chips: ['الجهاز', 'القاعة', 'الفستان', 'التصوير'], ex: [['الجهاز', '5000', '7000'], ['الفستان', '2000', '1500']] },
};
const C130 = {
  housewife: { head: 'ميزانية البيت على أقل دخل', hint: 'اكتبي دخل كل شهر فات، وبنبني الميزانية على الأقل فيهم عشان تبقي مطمنة.', incomeLabel: 'دخل البيت الحالي', ex: { cur: '11000', past: ['8000', '10000', '9000'] } },
  college: { head: 'مصروفك على أقل شهر', hint: 'اكتبي اللي جالك في كل شهر فات، وابني حسابك على الأقل.', incomeLabel: 'اللي جالك الشهر ده', ex: { cur: '3500', past: ['2500', '3000', '2800'] } },
  bride: { head: 'ميزانية التجهيز على أقل دخل', hint: 'اكتبي المبلغ اللي قدرتي تخصصيه للتجهيز كل شهر فات، وابني على الأقل.', incomeLabel: 'المبلغ المتاح الشهر ده', ex: { cur: '6000', past: ['4000', '5000', '4500'] } },
};

export function CompareMonths({ values, onChange, theme }: { values: any; onChange: (v: any) => void; theme?: string }) {
  const c = pick(C128, theme);
  const split = (t: string) => String(t || '').split('\n').filter(l => l.trim()).map(l => { const [a, ...b] = l.split('|'); return [a.trim(), b.join('|').trim()] as [string, string]; });
  const prev = split(values.previous), cur = split(values.current);
  const names = [...new Set([...prev.map(r => r[0]), ...cur.map(r => r[0])])];
  const rows = names.map(n => [n, prev.find(r => r[0] === n)?.[1] ?? '', cur.find(r => r[0] === n)?.[1] ?? '']);
  const write = (r: string[][]) => onChange({
    previous: r.filter(x => x[1] !== '').map(x => `${x[0]} | ${x[1]}`).join('\n'),
    current: r.filter(x => x[2] !== '').map(x => `${x[0]} | ${x[2]}`).join('\n'),
    _rows: JSON.stringify(r),
  });
  const state: string[][] = values._rows ? JSON.parse(values._rows) : rows;
  const totalsOnly = state.length===1 && state[0][0]==='إجمالي المصروف';
  const set = (i: number, j: number, v: string) => { const r = state.map(x => [...x]); r[i][j] = v; write(r); };
  let out: string[] = [], err = '';
  if ((!totalsOnly || (values.previous && values.current)) && (values.previous || values.current)) { try { out = run(128, { previous: values.previous ?? '', current: values.current ?? '' }); } catch (e: any) { err = e.message; } }
  return (
    <div className="seb-env" data-tool="128">
      <h2>{c.head}</h2><p className="seb-env-hint">{c.hint}</p>
      {!state.length && <button type="button" className="seb-btn" data-totals onClick={()=>write([['إجمالي المصروف','','']])}>
        قارني الإجماليين بس
      </button>}
      {!totalsOnly && <div className="seb-env-chips" role="group" aria-label="بنود مقترحة">{c.chips.map(ch => <button key={ch} type="button" data-chip onClick={() => write([...state, [ch, '', '']])}>+ {ch}</button>)}</div>}
      {totalsOnly && <p>اكتبي إجمالي كل شهر مرة واحدة. للتفصيل، غيّري اسم البند واكتبي مبلغه بدل الإجمالي.</p>}
      <ul className="seb-env-rows seb-cmp">
        <li className="seb-cmp-head" aria-hidden="true"><span>البند</span><span>الشهر السابق</span><span>الشهر الحالي</span><span /></li>
        {state.map((r, i) => {
          const d = r[1] !== '' && r[2] !== '' ? toNum(r[2]) - toNum(r[1]) : null;
          return (
            <li key={i} data-row>
              <input aria-label="اسم البند" value={r[0]} onChange={e => set(i, 0, e.target.value)} />
              <input aria-label="الشهر السابق" inputMode="decimal" value={r[1]} onChange={e => set(i, 1, e.target.value)} />
              <input aria-label="الشهر الحالي" inputMode="decimal" value={r[2]} onChange={e => set(i, 2, e.target.value)} />
              <button type="button" aria-label="حذف البند" data-del onClick={() => write(state.filter((_, k) => k !== i))}>✕</button>
              {r[1].trim() && !r[2].trim() && <button type="button" className="seb-btn" data-same
                style={{gridColumn:'1/-1'}} onClick={()=>set(i,2,r[1])}>نفس مبلغ الشهر السابق</button>}
              {d !== null && !Number.isNaN(d) && <em className={'seb-cmp-d ' + (d > 0 ? 'up' : d < 0 ? 'down' : '')} data-delta>{d > 0 ? '▲ ' : d < 0 ? '▼ ' : ''}{Math.abs(d)}</em>}
            </li>
          );
        })}
      </ul>
      <div className="seb-actions">
        <button type="button" className="seb-btn" hidden={totalsOnly} data-add onClick={() => write([...state, ['', '', '']])}>+ بند جديد</button>
        <button type="button" className="seb-btn" data-ex onClick={() => write(c.ex.map(x => [...x]))}>جرّبي بمثال</button>
      </div>
      {err && <p role="alert" className="seb-allow-err" data-err>{err}</p>}
      {out.length > 0 && !err && <div className="seb-allow-card" role="status" aria-live="polite" data-out>{out.map((l, i) => <p key={i} className={i === 0 ? 'seb-env-key' : ''}>{l}</p>)}</div>}
    </div>
  );
}

export function BaselineBudget({ values, onChange, theme }: { values: any; onChange: (v: any) => void; theme?: string }) {
  const c = pick(C130, theme);
  const past = String(values.incomes ?? '').split('\n');
  const write = (a: string[]) => onChange({ ...values, incomes: a.join('\n') });
  let out: string[] = [], err = '';
  const filled = past.filter(v => v.trim() !== '');
  if (filled.length && (values.current ?? '') !== '') { try { out = run(130, { incomes: filled.join('\n'), current: values.current }); } catch (e: any) { err = e.message; } }
  const nums = filled.map(toNum).filter(n => !Number.isNaN(n));
  const max = Math.max(1, ...nums, toNum(values.current ?? '') || 0), min = nums.length ? Math.min(...nums) : 0;
  return (
    <div className="seb-env" data-tool="130">
      <h2>{c.head}</h2><p className="seb-env-hint">{c.hint}</p>
      {filled.length>0 && !values.current && <button type="button" className="seb-btn" data-repeat-income
        onClick={()=>onChange({...values,current:filled[filled.length-1]})}>دخلي زي آخر مبلغ كتبته ({filled[filled.length-1]})</button>}
      <ul className="seb-env-rows seb-base">
        {past.map((v, i) => (
          <li key={i} data-row>
            <input aria-label={`دخل شهر سابق ${i + 1}`} inputMode="decimal" value={v} onChange={e => write(past.map((x, k) => k === i ? e.target.value : x))} />
            <i className={'seb-base-bar' + (nums.length && toNum(v) === min ? ' min' : '')} style={{ width: Math.round((toNum(v) || 0) / max * 100) + '%' }} />
            <button type="button" aria-label="حذف الشهر" data-del onClick={() => write(past.filter((_, k) => k !== i))}>✕</button>
          </li>
        ))}
      </ul>
      <div className="seb-actions">
        <button type="button" className="seb-btn" data-add onClick={() => write([...past.filter((_, k) => k < past.length), ''])}>+ شهر سابق</button>
        <button type="button" className="seb-btn" data-ex onClick={() => onChange({ incomes: c.ex.past.join('\n'), current: c.ex.cur })}>جرّبي بمثال</button>
      </div>
      <label className="set-field">{c.incomeLabel}
        <input inputMode="decimal" aria-label={c.incomeLabel} value={values.current ?? ''} onChange={e => onChange({ ...values, current: e.target.value })} />
      </label>
      {err && <p role="alert" className="seb-allow-err" data-err>{err}</p>}
      {out.length > 0 && !err && <div className="seb-allow-card" role="status" aria-live="polite" data-out>{out.map((l, i) => <p key={i} className={i === 0 ? 'seb-env-key' : ''}>{l}</p>)}</div>}
    </div>
  );
}
