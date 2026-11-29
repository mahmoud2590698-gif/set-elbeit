// Lane 2: shared household profile, related-tool graph and output-to-input transfer.
// Pure local logic. No network, no automatic storage. Everything here is shown to the user and editable.
export const PROFILE_VERSION = 1;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const validDay = s => DAY.test(s) && !Number.isNaN(Date.parse(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
const clean = (v, max, label) => {
  const s = String(v ?? '').trim();
  if (!s || s.length > max || /[\n\r|<>]/.test(s)) throw new Error(`${label}: نص من 1 إلى ${max} حرفًا دون سطر جديد أو | أو < >.`);
  return s;
};
const westernDigits = s => String(s ?? '').replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 1632)).replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 1776)).replace(/٫/g, '.');

// Profile: {version, today, members[], budget}. today is optional and only what the user typed.
export function normalizeProfile(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('ملف الأسرة غير صالح.');
  const allowed = ['version', 'today', 'members', 'budget'];
  if (Object.keys(raw).some(k => !allowed.includes(k))) throw new Error('ملف الأسرة فيه خانة غير معروفة.');
  if (raw.version !== PROFILE_VERSION) throw new Error('إصدار ملف الأسرة غير مدعوم.');
  const today = String(raw.today ?? '').trim();
  if (today && !validDay(today)) throw new Error('تاريخ اليوم بصيغة YYYY-MM-DD وتاريخ موجود.');
  if (!Array.isArray(raw.members) || raw.members.length > 12) throw new Error('أفراد الأسرة حتى 12 اسمًا.');
  const members = raw.members.map(m => clean(m, 30, 'اسم فرد'));
  if (new Set(members).size !== members.length) throw new Error('اسم الفرد لا يتكرر.');
  let budget = String(raw.budget ?? '').trim();
  if (budget) {
    budget = westernDigits(budget);
    if (!/^\d+(?:\.\d+)?$/.test(budget) || Number(budget) > 1e9) throw new Error('الميزانية رقم غير سالب دون فواصل آلاف.');
  }
  return { version: PROFILE_VERSION, today, members, budget };
}
export const emptyProfile = () => ({ version: PROFILE_VERSION, today: '', members: [], budget: '' });
export const encodeProfile = p => JSON.stringify(normalizeProfile(p), null, 2);
export function decodeProfile(text) {
  let raw; try { raw = JSON.parse(String(text)); } catch { throw new Error('ملف الأسرة ليس JSON صالحًا.'); }
  return normalizeProfile(raw);
}

// Which fields of a tool can the profile fill? Only exact, declared mappings. Never overwrites typed text.
export function profileFill(def, profile, current = {}) {
  const p = normalizeProfile(profile), values = {}, filled = [], skipped = [];
  for (const [key] of def.fields) {
    const have = String(current[key] ?? '').trim();
    let v = '';
    if (key === 'asof' && p.today) v = p.today;
    else if (key === 'budget' && p.budget) v = p.budget;
    if (!v) continue;
    if (have) { skipped.push(key); continue; }
    values[key] = v; filled.push(key);
  }
  return { values, filled, skipped };
}
export function profileUsableBy(defs, profile) {
  const p = normalizeProfile(profile);
  return defs.filter(d => d.fields.some(([k]) => (k === 'asof' && p.today) || (k === 'budget' && p.budget))).map(d => d.id);
}

// Related tools: same category first, then shared specific field names. Generic names carry no meaning.
const GENERIC = new Set(['asof', 'rows', 'start', 'end', 'date', 'items', 'title', 'log', 'days', 'months', 'weeks', 'month']);
export function buildCategoryIndex(catalogue) {
  const m = new Map();
  for (const c of catalogue) for (const i of c.ideas) m.set(i.n, { cat: c.n, catTitle: c.title, name: i.name.replace(/^[●◐○]\s*/, '') });
  return m;
}
export function relatedTools(id, defs, catalogue, limit = 6) {
  const idx = buildCategoryIndex(catalogue), me = idx.get(id), mine = defs.find(d => d.id === id);
  if (!me || !mine) return [];
  const myKeys = new Set(mine.fields.map(f => f[0]).filter(k => !GENERIC.has(k)));
  const out = [];
  for (const d of defs) {
    if (d.id === id) continue;
    const o = idx.get(d.id); if (!o) continue;
    const shared = d.fields.map(f => f[0]).filter(k => myKeys.has(k));
    const score = (o.cat === me.cat ? 3 : 0) + shared.length;
    if (score > 0) out.push({ id: d.id, name: o.name, category: o.catTitle, score, shared });
  }
  return out.sort((a, b) => b.score - a.score || a.id - b.id).slice(0, limit);
}

// Output lines -> pipe rows. "اسم: قيمة" becomes "اسم | قيمة". Lines with no colon stay as one-column rows.
export function linesToRows(lines) {
  if (!Array.isArray(lines)) throw new Error('المخرجات ليست قائمة نصوص.');
  return lines.map(s => String(s).trim()).filter(Boolean).map(s => {
    const i = s.indexOf(':');
    if (i > 0 && i < s.length - 1) return `${s.slice(0, i).trim().replace(/\|/g, '/')} | ${s.slice(i + 1).trim().replace(/\|/g, '/')}`;
    return s.replace(/\|/g, '/');
  });
}
export function transferTargets(targetDef) {
  return targetDef.fields.filter(f => f[3] === 'multiline').map(f => ({ key: f[0], label: f[1], example: f[2] }));
}
// Returns the new text for a target field. mode: 'append' | 'replace'. Result is a preview the user confirms.
export function transferToField(lines, current, mode = 'append', max = 300) {
  const rows = linesToRows(lines);
  if (!rows.length) throw new Error('لا مخرجات لنقلها.');
  const base = String(current ?? '').split('\n').map(s => s.trim()).filter(Boolean);
  const next = mode === 'replace' ? rows : [...base, ...rows];
  if (next.length > max) throw new Error(`النتيجة أطول من ${max} سطر.`);
  return next.join('\n');
}

// ---- Structured transfer (lane 2, round 2) ----
// A target field label looks like "البند | السعر". Its column count decides the row shape.
export const columnsOf = label => String(label ?? '').split('|').map(s => s.trim()).filter(Boolean);
// Convert output lines into rows with exactly n columns. "اسم: قيمة" fills columns 1 and 2, the rest stay blank
// and are reported so the user fills them. With n = 1 only the part before ':' is kept.
export function rowsForColumns(lines, n) {
  if (!Array.isArray(lines)) throw new Error('المخرجات ليست قائمة نصوص.');
  if (!Number.isInteger(n) || n < 1 || n > 12) throw new Error('عدد الأعمدة من 1 إلى 12.');
  const rows = [];
  let blanks = 0;
  for (const raw of lines) {
    const s = String(raw).trim(); if (!s) continue;
    const i = s.indexOf(':');
    const parts = i > 0 && i < s.length - 1 ? [s.slice(0, i), s.slice(i + 1)] : [s];
    const cells = n === 1 ? [parts[0]] : parts.slice(0, n).concat(Array(Math.max(0, n - parts.length)).fill(''));
    blanks += cells.filter(c => !String(c).trim()).length;
    rows.push(cells.map(c => String(c).trim().replace(/\|/g, '/')).join(' | '));
  }
  if (!rows.length) throw new Error('لا مخرجات لنقلها.');
  return { rows, blanks };
}
export function transferStructured(lines, targetField, current = '', mode = 'append', max = 300) {
  const cols = columnsOf(targetField[1] ?? targetField.label);
  const { rows, blanks } = rowsForColumns(lines, Math.max(1, cols.length));
  const base = String(current ?? '').split('\n').map(s => s.trim()).filter(Boolean);
  const next = mode === 'replace' ? rows : [...base, ...rows];
  if (next.length > max) throw new Error(`النتيجة أطول من ${max} سطر.`);
  return { text: next.join('\n'), columns: cols, blanks, added: rows.length };
}
// Targets for a given source tool: related tools that accept pasted rows first, then the rest by id.
export function transferCandidates(id, defs, catalogue) {
  const accepts = d => d.fields.some(f => f[3] === 'multiline');
  const rel = relatedTools(id, defs, catalogue, 400).map(r => r.id);
  const byId = new Map(defs.map(d => [d.id, d]));
  const first = rel.filter(i => byId.has(i) && accepts(byId.get(i)));
  const seen = new Set(first);
  const rest = defs.filter(d => d.id !== id && accepts(d) && !seen.has(d.id)).map(d => d.id).sort((a, b) => a - b);
  return { related: first, others: rest };
}
