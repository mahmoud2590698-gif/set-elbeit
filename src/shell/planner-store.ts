// planner-store.ts — "مخطط بيتي": unified home planner (rooms, recurring
// tasks with automatic reset, week plan, kitchen, expenses).
// Pure logic + guarded localStorage. Nothing is sent anywhere. Saving on this
// device is OPT-IN (off until she turns it on) and everything can be deleted.

export type Freq = 'daily' | 'weekly' | 'every' | 'monthly' | 'quarterly' | 'once';

export interface Task {
  id: string;
  roomId: string;
  name: string;
  freq: Freq;
  weekday: number;      // 0=Sunday..6=Saturday, used when freq==='weekly'
  everyDays: number;    // used when freq==='every'
  start: string;        // YYYY-MM-DD, first date the task counts
  lastDone: string;     // YYYY-MM-DD or ''
  prevDone: string;     // value before the last tick, for undo
  snoozeUntil: string;  // YYYY-MM-DD or ''
  who: string;          // family member name or ''
}
export interface Room { id: string; name: string; icon: string }
export interface Expense { id: string; date: string; amount: number; cat: string; note: string }
export interface Meals { [day: string]: { lunch: string; dinner: string } }
export interface ShopItem { id: string; name: string; done: boolean }
export interface Planner {
  v: 1;
  rooms: Room[];
  tasks: Task[];
  members: string[];
  meals: Meals;
  shop: ShopItem[];
  expenses: Expense[];
  budget: number;
  currency: string;
  history: { taskId: string; date: string }[];
}

export const KEY = 'seb.planner.v1';
export const OPTIN_KEY = 'seb.planner.optin';
export const FREQ_LABEL: Record<Freq, string> = {
  daily: 'كل يوم', weekly: 'كل أسبوع', every: 'كل عدد أيام', monthly: 'كل شهر', quarterly: 'كل ٣ شهور', once: 'مرة واحدة',
};
export const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
export const EXPENSE_CATS = ['طعام', 'تنظيف', 'فواتير', 'أولاد', 'ملابس', 'مواصلات', 'صحة', 'أخرى'];

// ---------- dates (local, no timezone surprises) ----------
const p2 = (n: number) => String(n).padStart(2, '0');
export function ymd(d: Date): string { return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; }
export function parse(s: string): Date { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
export function today(): string { return ymd(new Date()); }
export function addDays(s: string, n: number): string { const d = parse(s); return ymd(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); }
export function addMonths(s: string, n: number): string {
  const d = parse(s); const day = d.getDate();
  const t = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  return ymd(new Date(t.getFullYear(), t.getMonth(), Math.min(day, last)));
}
export function weekdayOf(s: string): number { return parse(s).getDay(); }
export function isDate(s: unknown): s is string { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && ymd(parse(s)) === s; }
export function nextWeekday(from: string, wd: number): string { // first date >= from with weekday wd
  const diff = (wd - weekdayOf(from) + 7) % 7; return addDays(from, diff);
}

// ---------- scheduling ----------
/** The date this task is next due. '' when it is finished for good (once, done). */
export function nextDue(t: Task): string {
  let base: string;
  if (!t.lastDone) {
    base = t.freq === 'weekly' ? nextWeekday(t.start, t.weekday) : t.start;
  } else {
    switch (t.freq) {
      case 'once': return '';
      case 'daily': base = addDays(t.lastDone, 1); break;
      case 'weekly': base = nextWeekday(addDays(t.lastDone, 1), t.weekday); break;
      case 'every': base = addDays(t.lastDone, Math.max(1, t.everyDays | 0)); break;
      case 'monthly': base = addMonths(t.lastDone, 1); break;
      case 'quarterly': base = addMonths(t.lastDone, 3); break;
      default: base = t.start;
    }
  }
  if (t.snoozeUntil && t.snoozeUntil > base) base = t.snoozeUntil;
  return base;
}
export type Status = 'overdue' | 'today' | 'later' | 'done';
export function statusOf(t: Task, now: string): { status: Status; due: string; doneToday: boolean } {
  const doneToday = t.lastDone === now;
  const due = nextDue(t);
  if (!due) return { status: 'done', due, doneToday };
  if (doneToday) return { status: 'done', due, doneToday };
  if (due < now) return { status: 'overdue', due, doneToday };
  if (due === now) return { status: 'today', due, doneToday };
  return { status: 'later', due, doneToday };
}
/** Tasks the user should see today: due/overdue, plus the ones she ticked today. */
export function todayList(p: Planner, now: string) {
  return p.tasks.map(t => ({ t, ...statusOf(t, now) })).filter(x => x.status === 'overdue' || x.status === 'today' || x.doneToday);
}
/** Which tasks fall on a given day (for the week plan). Today also carries overdue ones. */
export function tasksOnDay(p: Planner, day: string, now: string): { t: Task; overdue: boolean; done: boolean }[] {
  const out: { t: Task; overdue: boolean; done: boolean }[] = [];
  for (const t of p.tasks) {
    const s = statusOf(t, now);
    if (day === now) {
      if (s.doneToday) out.push({ t, overdue: false, done: true });
      else if (s.status === 'overdue' || s.status === 'today') out.push({ t, overdue: s.status === 'overdue', done: false });
      continue;
    }
    if (day < now || !s.due) continue;
    // project the task forward from its next due date
    let d = s.due < now ? now : s.due; // anything overdue is on today
    if (s.doneToday) d = s.due;
    const sim: Task = { ...t, lastDone: t.lastDone, snoozeUntil: '' };
    let guard = 0;
    while (d <= day && guard++ < 400) {
      if (d === day) { out.push({ t, overdue: false, done: false }); break; }
      if (t.freq === 'once') break;
      sim.lastDone = d; const n = nextDue(sim); if (!n || n <= d) break; d = n;
    }
  }
  return out;
}
export function markDone(p: Planner, id: string, now: string): Planner {
  const cur = p.tasks.find(t => t.id === id);
  if (!cur || cur.lastDone === now) return p;
  return { ...p, tasks: p.tasks.map(t => t.id === id && t.lastDone !== now ? { ...t, prevDone: t.lastDone, lastDone: now, snoozeUntil: '' } : t),
    history: [...p.history, { taskId: id, date: now }].slice(-300) };
}
export function undoDone(p: Planner, id: string, now: string): Planner {
  let idx = -1; p.history.forEach((h, i) => { if (h.taskId === id && h.date === now) idx = i; });
  return { ...p, tasks: p.tasks.map(t => t.id === id && t.lastDone === now ? { ...t, lastDone: t.prevDone, prevDone: '' } : t),
    history: idx < 0 ? p.history : p.history.filter((_, i) => i !== idx) };
}
export function snooze(p: Planner, id: string, until: string): Planner {
  return { ...p, tasks: p.tasks.map(t => (t.id === id ? { ...t, snoozeUntil: until } : t)) };
}
export function roomProgress(p: Planner, roomId: string, now: string) {
  const list = todayList(p, now).filter(x => x.t.roomId === roomId);
  const done = list.filter(x => x.doneToday).length; return { total: list.length, done };
}

// ---------- money ----------
export function monthKey(s: string) { return s.slice(0, 7); }
export function monthTotals(p: Planner, month: string) {
  const rows = p.expenses.filter(e => monthKey(e.date) === month);
  const byCat: Record<string, number> = {}; let total = 0;
  for (const e of rows) { byCat[e.cat] = Math.round(((byCat[e.cat] || 0) + e.amount) * 100) / 100; total = Math.round((total + e.amount) * 100) / 100; }
  return { total, byCat, count: rows.length, left: p.budget > 0 ? Math.round((p.budget - total) * 100) / 100 : null };
}
export function parseAmount(s: string): number | null {
  const norm = s.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/٫/g, '.').replace(/,/g, '.').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(norm)) return null;
  const n = Number(norm); return n > 0 && n < 1e9 ? n : null;
}

// ---------- state ----------
let seq = 0;
export function uid(prefix: string) { seq++; return prefix + Date.now().toString(36) + seq.toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
export function emptyPlanner(): Planner {
  return { v: 1, rooms: [], tasks: [], members: [], meals: {}, shop: [], expenses: [], budget: 0, currency: 'جنيه', history: [] };
}
const DEFAULT_ROOMS: [string, string][] = [['المطبخ', '🍳'], ['الحمام', '🚿'], ['غرفة النوم', '🛏️'], ['الصالة', '🛋️'], ['غرفة الأولاد', '🧸'], ['البلكونة', '🪴']];
type Seed = [string, string, Freq, number?];
const STARTER: Seed[] = [
  ['المطبخ', 'غسل الأطباق وتنظيف الرخامة', 'daily'], ['المطبخ', 'تنظيف الغاز والبوتاجاز', 'weekly', 5], ['المطبخ', 'تنظيف الثلاجة من الداخل', 'monthly'], ['المطبخ', 'تنظيف الفرن والشفاط', 'quarterly'],
  ['الحمام', 'تنظيف الحوض والمرحاض', 'weekly', 6], ['الحمام', 'غسل الأرضية', 'weekly', 6], ['الحمام', 'تنظيف الستارة والبلاط بعمق', 'monthly'],
  ['غرفة النوم', 'ترتيب السرير', 'daily'], ['غرفة النوم', 'تغيير الملاءات', 'weekly', 5], ['غرفة النوم', 'قلب المرتبة وتنظيف أسفل السرير', 'quarterly'],
  ['الصالة', 'كنس الأرضية', 'daily'], ['الصالة', 'مسح الأتربة عن الأثاث', 'weekly', 4], ['الصالة', 'غسل الستائر', 'quarterly'],
  ['غرفة الأولاد', 'جمع الألعاب', 'daily'], ['غرفة الأولاد', 'ترتيب الدواليب', 'monthly'],
  ['البلكونة', 'كنس وغسل الأرضية', 'weekly', 5],
];
export function starterPlanner(now: string): Planner {
  const p = emptyPlanner();
  p.rooms = DEFAULT_ROOMS.map(([name, icon]) => ({ id: uid('r'), name, icon }));
  const room = (n: string) => p.rooms.find(r => r.name === n)!.id;
  p.tasks = STARTER.map(([r, name, freq, wd]) => newTask({ roomId: room(r), name, freq, weekday: wd ?? 5, start: now }));
  return p;
}
export function newTask(o: Partial<Task> & { roomId: string; name: string; freq: Freq; start: string }): Task {
  return { id: uid('t'), weekday: 5, everyDays: 3, lastDone: '', prevDone: '', snoozeUntil: '', who: '', ...o };
}

// ---------- validation of anything read from storage / an import file ----------
const FREQS: Freq[] = ['daily', 'weekly', 'every', 'monthly', 'quarterly', 'once'];
const str = (v: unknown, max = 120) => (typeof v === 'string' ? v.slice(0, max) : '');
export function normalize(raw: any): Planner | null {
  if (!raw || typeof raw !== 'object' || raw.v !== 1) return null;
  const p = emptyPlanner();
  const rooms = Array.isArray(raw.rooms) ? raw.rooms : [];
  p.rooms = rooms.filter((r: any) => r && typeof r.id === 'string' && str(r.name)).slice(0, 40).map((r: any) => ({ id: r.id.slice(0, 40), name: str(r.name, 40), icon: str(r.icon, 8) || '🏠' }));
  const ids = new Set(p.rooms.map(r => r.id));
  p.tasks = (Array.isArray(raw.tasks) ? raw.tasks : []).filter((t: any) => t && typeof t.id === 'string' && ids.has(t.roomId) && str(t.name) && FREQS.includes(t.freq) && isDate(t.start)).slice(0, 600).map((t: any) => ({
    id: t.id.slice(0, 40), roomId: t.roomId, name: str(t.name), freq: t.freq,
    weekday: Number.isInteger(t.weekday) && t.weekday >= 0 && t.weekday <= 6 ? t.weekday : 5,
    everyDays: Number.isInteger(t.everyDays) && t.everyDays >= 1 && t.everyDays <= 365 ? t.everyDays : 3,
    start: t.start, lastDone: isDate(t.lastDone) ? t.lastDone : '', prevDone: isDate(t.prevDone) ? t.prevDone : '',
    snoozeUntil: isDate(t.snoozeUntil) ? t.snoozeUntil : '', who: str(t.who, 30),
  }));
  p.members = (Array.isArray(raw.members) ? raw.members : []).map((m: unknown) => str(m, 30)).filter(Boolean).slice(0, 12);
  if (raw.meals && typeof raw.meals === 'object') for (let i = 0; i < 7; i++) { const m = raw.meals[i]; if (m) p.meals[i] = { lunch: str(m.lunch, 80), dinner: str(m.dinner, 80) }; }
  p.shop = (Array.isArray(raw.shop) ? raw.shop : []).filter((s: any) => s && typeof s.id === 'string' && str(s.name)).slice(0, 200).map((s: any) => ({ id: s.id.slice(0, 40), name: str(s.name, 60), done: !!s.done }));
  p.expenses = (Array.isArray(raw.expenses) ? raw.expenses : []).filter((e: any) => e && typeof e.id === 'string' && isDate(e.date) && typeof e.amount === 'number' && e.amount > 0 && e.amount < 1e9).slice(0, 3000).map((e: any) => ({ id: e.id.slice(0, 40), date: e.date, amount: e.amount, cat: str(e.cat, 20) || 'أخرى', note: str(e.note, 80) }));
  p.budget = typeof raw.budget === 'number' && raw.budget >= 0 && raw.budget < 1e9 ? raw.budget : 0;
  p.currency = str(raw.currency, 12) || 'جنيه';
  p.history = (Array.isArray(raw.history) ? raw.history : []).filter((h: any) => h && typeof h.taskId === 'string' && isDate(h.date)).slice(-300).map((h: any) => ({ taskId: h.taskId, date: h.date }));
  return p;
}

// ---------- guarded storage (opt-in) ----------
export function optedIn(): boolean { try { return localStorage.getItem(OPTIN_KEY) !== '0'; } catch { return true; } }
export function loadSaved(): Planner | null {
  if (!optedIn()) return null;
  try { const s = localStorage.getItem(KEY); return s ? normalize(JSON.parse(s)) : null; } catch { return null; }
}
export function saveNow(p: Planner): boolean {
  try { localStorage.setItem(OPTIN_KEY, '1'); localStorage.setItem(KEY, JSON.stringify(p)); return true; } catch { return false; }
}
export function wipeSaved(): boolean {
  try { localStorage.removeItem(KEY); localStorage.setItem(OPTIN_KEY, '0'); return localStorage.getItem(KEY) === null; } catch { return false; }
}

// ---------- shareable text of the week ----------
export function weekText(p: Planner, now: string): string {
  const lines: string[] = ['خطة الأسبوع · ست البيت'];
  for (let i = 0; i < 7; i++) {
    const day = addDays(now, i);
    const items = tasksOnDay(p, day, now).filter(x => !x.done);
    const meal = p.meals[weekdayOf(day)];
    lines.push('', `${WEEKDAYS[weekdayOf(day)]} ${day}${i === 0 ? ' (اليوم)' : ''}`);
    for (const x of items) { const r = p.rooms.find(r => r.id === x.t.roomId); lines.push(`- ${r ? r.name + ': ' : ''}${x.t.name}${x.t.who ? ' (' + x.t.who + ')' : ''}`); }
    if (!items.length) lines.push('- لا مهام');
    if (meal && (meal.lunch || meal.dinner)) lines.push(`  الأكل: ${meal.lunch ? 'غداء ' + meal.lunch : ''}${meal.lunch && meal.dinner ? ' · ' : ''}${meal.dinner ? 'عشاء ' + meal.dinner : ''}`);
  }
  return lines.join('\n');
}
