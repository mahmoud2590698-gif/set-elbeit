// RowsField.tsx — replaces "a | b | c" pipe text with one input per column.
// The stored value stays the same pipe text the engine already reads, so
// results do not change. Column names come from the field label.
import React from 'react';

type Kind = 'text' | 'date' | 'time' | 'yesno';
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

export function isRowsField(label: string): boolean {
  return /\|/.test(label || '');
}

function kindOf(col: string): Kind {
  if (/YYYY-MM-DD/.test(col)) return 'date';
  if (/HH:MM/.test(col)) return 'time';
  if (/نعم\s*أو\s*لا/.test(col)) return 'yesno';
  return 'text';
}

function parse(value: string, n: number): string[][] {
  const lines = String(value || '').split('\n').filter(l => l.trim() !== '');
  return lines.map(l => {
    const cells = l.split('|').map(c => c.trim());
    while (cells.length < n) cells.push('');
    return cells;
  });
}

function serialize(rows: string[][]): string {
  return rows.filter(r => r.some(c => c.trim() !== '')).map(r => r.map(c => c.trim()).join(' | ')).join('\n');
}

export function RowsField({ fieldKey, label, example, value, onChange }: {
  fieldKey: string; label: string; example: string; value: string; onChange: (v: string) => void;
}) {
  const cols = label.split('|').map(c => c.trim()).filter(Boolean).map(c => c.replace(/\s*أو\s*-\s*$/, ' (اختياري)'));
  const n = cols.length;
  const kinds = cols.map(kindOf);
  const exCells = String(example || '').split('\n')[0].split('|').map(c => c.trim());
  const [textMode, setTextMode] = React.useState(false);
  const [rows, setRows] = React.useState<string[][]>(() => {
    const p = parse(value, n);
    return p.length ? p : [Array(n).fill('')];
  });
  const lastSent = React.useRef(serialize(rows));

  // External change (example button, restore, reset): rebuild rows from the value.
  React.useEffect(() => {
    if (String(value || '') === lastSent.current) return;
    const p = parse(value, n);
    setRows(p.length ? p : [Array(n).fill('')]);
    lastSent.current = serialize(p);
  }, [value, n]);

  function commit(next: string[][]) {
    setRows(next);
    const s = serialize(next);
    lastSent.current = s;
    onChange(s);
  }
  function setCell(r: number, c: number, v: string) {
    commit(rows.map((row, i) => (i === r ? row.map((x, j) => (j === c ? v.replace(/\|/g, '/').replace(/\n/g, ' ') : x)) : row)));
  }

  if (textMode) {
    return (
      <div className="seb-rows">
        <label className="set-field">{label}
          <textarea aria-label={label} value={value || ''} placeholder={example} rows={5} onChange={e => onChange(e.target.value)} />
        </label>
        <button type="button" className="seb-btn" onClick={() => { const p = parse(value, n); setRows(p.length ? p : [Array(n).fill('')]); setTextMode(false); }}>رجوع للجدول</button>
      </div>
    );
  }
  return (
    <fieldset className="seb-rows" data-field={fieldKey}>
      <legend>{cols.join(' · ')}</legend>
      {rows.map((row, r) => (
        <div className="seb-row" key={r} role="group" aria-label={`سطر ${r + 1}`}>
          <span className="seb-row-n">سطر {r + 1}</span>
          {cols.map((col, c) => {
            const v = row[c] ?? '';
            const k = kinds[c];
            const useDate = k === 'date' && (v === '' || DATE_RE.test(v));
            const useTime = k === 'time' && (v === '' || TIME_RE.test(v));
            const label2 = `${col} (سطر ${r + 1})`;
            return (
              <label className="seb-cell" key={c}>
                <span>{col}</span>
                {k === 'yesno' ? (
                  <select aria-label={label2} value={v} onChange={e => setCell(r, c, e.target.value)}>
                    <option value="">اختاري</option>
                    <option value="نعم">نعم</option>
                    <option value="لا">لا</option>
                    {v && v !== 'نعم' && v !== 'لا' && <option value={v}>{v}</option>}
                  </select>
                ) : (
                  <input
                    aria-label={label2}
                    type={useDate ? 'date' : useTime ? 'time' : 'text'}
                    dir={useDate || useTime ? 'ltr' : undefined}
                    value={v}
                    placeholder={exCells[c] || ''}
                    onChange={e => setCell(r, c, e.target.value)}
                  />
                )}
              </label>
            );
          })}
          <button type="button" className="seb-btn seb-row-del" aria-label={`حذف سطر ${r + 1}`} disabled={rows.length === 1 && row.every(x => !x)} onClick={() => commit(rows.length === 1 ? [Array(n).fill('')] : rows.filter((_, i) => i !== r))}>حذف السطر</button>
        </div>
      ))}
      <div className="seb-actions">
        <button type="button" className="seb-btn" onClick={() => setRows([...rows, Array(n).fill('')])}>＋ سطر جديد</button>
        <button type="button" className="seb-btn" onClick={() => setTextMode(true)}>تحرير كنص</button>
      </div>
    </fieldset>
  );
}
