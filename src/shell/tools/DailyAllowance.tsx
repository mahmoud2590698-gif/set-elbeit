// DailyAllowance.tsx: purpose-built screen for tool 122 «الشهر لسه طويل».
// Numbers come from the tested engine (run(122,...)); this file only adds layout and audience wording.
import React from 'react';
import { run } from '../../tool-engine.mjs';

const COPY: Record<string, { head: string; rem: string; remHint: string; days: string; tip: string; ex: [string, string] }> = {
  housewife: { head: 'مصروف الأكل لحد آخر الشهر', rem: 'المتبقي معاكِ من مصروف الأكل', remHint: 'اكتبي اللي فاضل في الظرف أو المحفظة', days: 'كام يوم فاضل (واليوم معاهم)', tip: 'لو عدّيتي السقف النهارده، وزّعي الفرق على الأيام الجاية.', ex: ['2100', '14'] },
  college: { head: 'مصروفك لحد آخر الشهر', rem: 'المتبقي من مصروف الشهر', remHint: 'اللي فاضل معاكِ دلوقتي', days: 'كام يوم فاضل لحد المصروف الجاي (واليوم معاهم)', tip: 'السقف ده حساب بس. لو في مواصلات أو مشروع تسليمه قريب، شيليه قبل ما تقسمي.', ex: ['900', '12'] },
  bride: { head: 'ميزانية الشهر قبل الفرح', rem: 'المتبقي من ميزانية الشهر', remHint: 'بعد اللي دفعتيه للجهاز والحجوزات', days: 'كام يوم فاضل في الشهر (واليوم معاهم)', tip: 'خلي جزء من اليومي احتياطي للمفاجآت الصغيرة اللي بتظهر قبل الفرح.', ex: ['3500', '20'] },
};

export function DailyAllowance({ values, onChange, theme }: { values: any; onChange: (v: any) => void; theme?: string }) {
  const c = COPY[theme ?? 'housewife'] ?? COPY.housewife;
  const remaining = values.remaining ?? '';
  const days = values.days ?? '';
  let daily = '', line1 = '', err = '';
  if (remaining !== '' || days !== '') {
    try { const o = run(122, values); line1 = o[0]; daily = o[1]; } catch (e: any) { err = e.message; }
  }
  const n = Math.max(0, Math.min(31, parseInt(String(days).replace(/[٠-٩]/g, ch => String(ch.charCodeAt(0) - 1632)), 10) || 0));
  return (
    <div className="seb-allow" data-tool="122">
      <h2>{c.head}</h2>
      <label className="set-field">{c.rem}
        <input inputMode="decimal" aria-label={c.rem} placeholder={c.remHint} value={remaining} onChange={e => onChange({ ...values, remaining: e.target.value })} />
      </label>
      <label className="set-field">دقة العملة
        <select value={values.precision || ''} onChange={e=>onChange({...values,precision:e.target.value})}>
          <option value="">تلقائي حسب المبلغ</option>
          <option value="2">مصر والسعودية والإمارات وقطر</option>
          <option value="3">الكويت والبحرين وعُمان</option>
        </select>
      </label>
      <label className="set-field">{c.days}
        <input inputMode="numeric" aria-label={c.days} value={days} onChange={e => onChange({ ...values, days: e.target.value })} />
      </label>
      <button type="button" className="seb-btn" onClick={()=>{
        const now = new Date();
        const end = new Date(now.getFullYear(),now.getMonth()+1,0);
        onChange({...values,days:String(end.getDate()-now.getDate()+1)});
      }}>احسبي الأيام لآخر الشهر شامل النهارده</button>
      <button type="button" className="seb-btn" data-ex onClick={() => onChange({ ...values, remaining: c.ex[0], days: c.ex[1] })}>جرّبي بمثال</button>
      {daily && !err && (
        <div className="seb-allow-card" role="status" aria-live="polite">
          <p className="seb-allow-line">{line1}</p>
          <p className="seb-allow-daily" data-daily>{daily.match(/بالتساوي:\s*([٠-٩٬٫]+)/)?.[1] ?? ''}</p>
          <p className="seb-allow-note">{daily}</p>
          <div className="seb-allow-days" aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} className={i === 0 ? 'today' : ''} />)}</div>
          <p className="seb-allow-tip">{c.tip}</p>
        </div>
      )}
      {err && <p role="alert" className="seb-allow-err" data-err>{err}</p>}
    </div>
  );
}
