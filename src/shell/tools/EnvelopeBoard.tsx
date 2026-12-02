// EnvelopeBoard.tsx: purpose-built screen for tools 121 (توزيع الدخل على الظروف) and 132 (إقفال الشهر).
// All numbers and messages come from the tested engine; rows are serialized to the same "name | amount" text it reads.
import React from 'react';
import { run } from '../../tool-engine.mjs';

type Copy = { incomeLabel: string; chips: string[]; ex: { income: string; rows: [string, string][] } };
const COPY: Record<number, Record<string, Copy & { head: string; hint: string }>> = {
  121: {
    housewife: { head: 'ظروف البيت لهذا الشهر', hint: 'وزّعي الدخل على الظروف، وشوفي الباقي من غير توزيع.', incomeLabel: 'دخل البيت المتاح للشهر', chips: ['أكل', 'فواتير', 'مدارس', 'مواصلات', 'علاج'], ex: { income: '10000', rows: [['أكل', '3000'], ['فواتير', '1200'], ['مدارس', '2500']] } },
    college: { head: 'ظروف مصروفك', hint: 'قسّمي مصروفك على الظروف قبل ما يخلص.', incomeLabel: 'مصروفك أو دخلك للشهر', chips: ['مواصلات', 'كتب وطباعة', 'أكل برة', 'اشتراكات', 'خروجات'], ex: { income: '3000', rows: [['مواصلات', '600'], ['كتب وطباعة', '400'], ['أكل برة', '900']] } },
    bride: { head: 'ظروف تجهيزات الفرح', hint: 'وزّعي الميزانية على بنود التجهيز وشوفي اللي لسه ماتحجزش له مبلغ.', incomeLabel: 'ميزانية التجهيز المتاحة', chips: ['القاعة', 'الجهاز', 'الفستان', 'التصوير', 'الدعوات'], ex: { income: '80000', rows: [['القاعة', '25000'], ['الجهاز', '30000'], ['الفستان', '8000']] } },
  },
  132: {
    housewife: { head: 'إقفال الشهر', hint: 'سجلي اللي صرفتيه فعلًا وشوفي الباقي. حساب بس، من غير تحويل فلوس.', incomeLabel: 'إجمالي دخل البيت للشهر', chips: ['أكل', 'فواتير', 'مدارس', 'مواصلات', 'علاج'], ex: { income: '10000', rows: [['أكل', '3000'], ['فواتير', '1000']] } },
    college: { head: 'إقفال شهرك', hint: 'اكتبي اللي صرفتيه فعلًا وشوفي الباقي. حساب بس.', incomeLabel: 'إجمالي مصروفك أو دخلك للشهر', chips: ['مواصلات', 'كتب وطباعة', 'أكل برة', 'اشتراكات', 'خروجات'], ex: { income: '3000', rows: [['مواصلات', '550'], ['أكل برة', '1100']] } },
    bride: { head: 'إقفال شهر التجهيزات', hint: 'اكتبي اللي دفعتيه فعلًا وشوفي الباقي. حساب بس.', incomeLabel: 'إجمالي ميزانية الشهر', chips: ['عربون القاعة', 'دفعة الجهاز', 'الفستان', 'التصوير'], ex: { income: '20000', rows: [['عربون القاعة', '10000'], ['دفعة الجهاز', '6000']] } },
  },
};

function parseRows(t: string): [string, string][] {
  return String(t || '').split('\n').filter(l => l.trim()).map(l => { const [a, ...b] = l.split('|'); return [a.trim(), b.join('|').trim()] as [string, string]; });
}
const toNum = (s: string) => Number(String(s).replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 1632)).replace('٫', '.'));

export function EnvelopeBoard({ id, values, onChange, theme }: { id: 121 | 132; values: any; onChange: (v: any) => void; theme?: string }) {
  const c = COPY[id][theme ?? 'housewife'] ?? COPY[id].housewife;
  const rows = parseRows(values.items);
  const [draft, setDraft] = React.useState<[string, string][]>([]);
  const all = [...rows, ...draft];
  const write = (r: [string, string][]) => { setDraft([]); onChange({ ...values, items: r.map(x => x.join(' | ')).join('\n') }); };
  const edit = (i: number, j: 0 | 1, v: string) => { const r = rows.map(x => [...x] as [string, string]); if (i < r.length) { r[i][j] = v; write(r); } };
  const del = (i: number) => write(rows.filter((_, k) => k !== i));
  const add = (name = '') => { const r = [...rows, [name, ''] as [string, string]]; setDraft([]); onChange({ ...values, items: r.map(x => x.join(' | ')).join('\n') }); };
  let out: string[] = [], err = '';
  if (rows.some(r => r[1] !== '')) { try { out = run(id, { income: values.income ?? '', items: rows.filter(r => r[1] !== '').map(r => r.join(' | ')).join('\n') }); } catch (e: any) { err = e.message; } }
  const income = toNum(values.income ?? ''), sum = rows.reduce((s, r) => s + (toNum(r[1]) || 0), 0);
  const pct = income > 0 ? Math.min(100, Math.round(sum / income * 100)) : 0;
  const over = income > 0 && sum > income;
  return (
    <div className="seb-env" data-tool={id}>
      <h2>{c.head}</h2>
      <p className="seb-env-hint">{c.hint}</p>
      <label className="set-field">{c.incomeLabel}
        <input inputMode="decimal" aria-label={c.incomeLabel} value={values.income ?? ''} onChange={e => onChange({ ...values, income: e.target.value })} />
      </label>
      <div className="seb-env-chips" role="group" aria-label="بنود مقترحة">
        {c.chips.map(ch => <button key={ch} type="button" data-chip onClick={() => add(ch)}>+ {ch}</button>)}
      </div>
      <ul className="seb-env-rows">
        {all.map((r, i) => (
          <li key={i} data-row>
            <input aria-label="اسم البند" value={r[0]} onChange={e => edit(i, 0, e.target.value)} />
            <input aria-label="المبلغ" inputMode="decimal" value={r[1]} onChange={e => edit(i, 1, e.target.value)} />
            <button type="button" aria-label="حذف البند" data-del onClick={() => del(i)}>✕</button>
          </li>
        ))}
      </ul>
      <div className="seb-actions">
        <button type="button" className="seb-btn" data-add onClick={() => add('')}>+ بند جديد</button>
        <button type="button" className="seb-btn" data-ex onClick={() => onChange({ income: c.ex.income, items: c.ex.rows.map(x => x.join(' | ')).join('\n') })}>جرّبي بمثال</button>
      </div>
      {income > 0 && rows.length > 0 && (
        <div className={'seb-env-bar' + (over ? ' over' : '')} role="img" aria-label={`${pct}% من المبلغ`}><i style={{ width: pct + '%' }} /><span>{pct}%</span></div>
      )}
      {err && <p role="alert" className="seb-allow-err" data-err>{err}</p>}
      {out.length > 0 && !err && <div className="seb-allow-card" role="status" aria-live="polite" data-out>{out.map((l, i) => <p key={i} className={i === out.length - (id === 132 ? 2 : 1) ? 'seb-env-key' : ''}>{l}</p>)}</div>}
    </div>
  );
}
