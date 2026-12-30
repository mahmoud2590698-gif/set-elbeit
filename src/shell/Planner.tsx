import { SlidingMark } from './SlidingMark';
// Planner.tsx — "مخطط بيتي": one connected home planner. Rooms with recurring
// tasks that reset by themselves, today + week plan, kitchen, expenses.
// Local to this device; saving is opt-in; nothing is sent anywhere.
import React from 'react';
import { Shell, SectionHead } from './chrome';
import * as S from './planner-store';
import type { Freq, Planner as PlannerData, Task } from './planner-store';
import { FREE_LIMITS, hasProBackup, useEntitlement } from './commercial';
import { decryptBackupText, encryptBackupText } from './crypto-backup';
import { HeroFloralOrnament } from './Icons';

type Tab = 'today' | 'week' | 'rooms' | 'kitchen' | 'money' | 'save';
const TABS: [Tab, string][] = [['today', 'اليوم'], ['week', 'الأسبوع'], ['rooms', 'الغرف والمهام'], ['kitchen', 'المطبخ'], ['money', 'المصاريف'], ['save', 'الحفظ']];

function fmtDay(s: string) { try { return S.parse(s).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' }); } catch { return s; } }
function freqText(t: Task) {
  if (t.freq === 'weekly') return `كل ${S.WEEKDAYS[t.weekday]}`;
  if (t.freq === 'every') return `كل ${t.everyDays} أيام`;
  return S.FREQ_LABEL[t.freq];
}

interface Ctx { p: PlannerData; update: (n: PlannerData) => void; now: string; who: string; setWho: (v: string) => void;
  undo: { id: string; name: string } | null; setUndo: (v: { id: string; name: string } | null) => void; tick: (id: string) => void; untick: (id: string) => void;
  setTab: (t: Tab) => void; saveOn: boolean; setSaveOn: (v: boolean) => void; roomName: (id: string) => string; isFree: boolean }

// ---------- Today ----------
function TodayTab({ c }: { c: Ctx }) {
  const { p, update, now, who, setWho, undo, setUndo, tick, untick, setTab, saveOn, setSaveOn, roomName } = c;
  let list = S.todayList(p, now);
  if (who) list = list.filter(x => x.t.who === who);
  const total = list.length, done = list.filter(x => x.doneToday).length;
  const groups = p.rooms.map(r => ({ r, items: list.filter(x => x.t.roomId === r.id) })).filter(g => g.items.length);
  const later = p.tasks.map(t => ({ t, ...S.statusOf(t, now) })).filter(x => x.status === 'later' && (!who || x.t.who === who)).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 5);
  return <>
    <div className="seb-panel">
      <h2>{fmtDay(now)} · {S.WEEKDAYS[S.weekdayOf(now)]}</h2>
      {total > 0 ? <>
        <p aria-live="polite" style={{ margin: '0 0 8px' }}>أنجزتِ {done} من {total} مهمة اليوم.</p>
        <progress aria-label="تقدم اليوم" value={done} max={total} style={{ width: '100%' }} />
        {done === total && <p className="seb-note saved" role="status">أنهيتِ مهام اليوم كلها. بارك الله في تعبك، استريحي.</p>}
      </> : <p>لا مهام اليوم{p.tasks.length ? '، كل شيء في موعده.' : '. أضيفي مهامك من تبويب «الغرف والمهام».'}</p>}
      {p.members.length > 0 && <label className="set-field" style={{ marginTop: 10 }}>عرض مهام
        <select value={who} onChange={e => setWho(e.target.value)} aria-label="عرض مهام"><option value="">الجميع</option>{p.members.map(m => <option key={m}>{m}</option>)}</select></label>}
      {undo && <p className="seb-note" role="status">تم: {undo.name} <button className="seb-btn" onClick={() => untick(undo.id)}>تراجعي</button></p>}
    </div>
    {groups.map(({ r, items }) => <section key={r.id} className="seb-panel" aria-label={r.name}>
      <h2><span aria-hidden="true">{r.icon}</span> {r.name} <small className="seb-planner-pill">{items.filter(x => x.doneToday).length}/{items.length}</small></h2>
      {items.map(({ t, status, doneToday }) => <div key={t.id} className="seb-task-row" style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '10px 8px', borderTop: '1px solid var(--seb-line)' }}>
        <input type="checkbox" aria-label={t.name} checked={doneToday} onChange={e => (e.target.checked ? tick(t.id) : untick(t.id))} style={{ width: 24, height: 24, flexShrink: 0, marginTop: 2 }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ textDecoration: doneToday ? 'line-through' : 'none', opacity: doneToday ? .6 : 1 }}>{t.name}</div>
          <div className="seb-hint">{freqText(t)}{t.who ? ' · ' + t.who : ''}</div>
          {status === 'overdue' && <span className="seb-badge extra">متأخرة منذ {fmtDay(S.nextDue(t))}</span>}
        </div>
        {!doneToday && <button className="seb-btn" style={{ minHeight: 40, padding: '6px 12px' }} onClick={() => update(S.snooze(p, t.id, S.addDays(now, 1)))}>غدًا</button>}
      </div>)}
    </section>)}
    {later.length > 0 && <section className="seb-panel"><h2>قادمة قريبًا</h2>
      {later.map(x => <p key={x.t.id} style={{ margin: '6px 0' }}>{x.t.name} <span className="seb-hint">· {roomName(x.t.roomId)} · {fmtDay(x.due)}</span></p>)}</section>}
  </>;
}

// ---------- Week ----------
function WeekTab({ c }: { c: Ctx }) {
  const { p, update, now, who, setWho, undo, setUndo, tick, untick, setTab, saveOn, setSaveOn, roomName } = c;
  const days = Array.from({ length: 7 }, (_, i) => S.addDays(now, i));
  const [copied, setCopied] = React.useState('');
  async function copy() {
    const text = S.weekText(p, now);
    try { await navigator.clipboard.writeText(text); setCopied('نسخت خطة الأسبوع. الصقيها في أي محادثة تريدين.'); }
    catch { setCopied('تعذر النسخ التلقائي. نزّلي الملف النصي بدلًا منه.'); }
  }
  function download() {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([S.weekText(p, now)], { type: 'text/plain;charset=utf-8' }));
    a.download = 'khetat-alusbu3.txt'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return <>
    <div className="seb-actions" style={{ marginTop: 0 }}>
      <button className="seb-btn" onClick={copy}>نسخ خطة الأسبوع</button>
      <button className="seb-btn" onClick={download}>تنزيل كملف نصي</button>
    </div>
    {copied && <p className="seb-note saved" role="status">{copied}</p>}
    <p className="seb-hint">المهام المتأخرة تظهر في «اليوم». المهام التي تتكرر بعد إنجازها (كل شهر مثلًا) تظهر في موعدها المتوقع من آخر مرة أنجزتِها.</p>
    <div className="seb-week-grid">
    {days.map((d, i) => {
      const items = S.tasksOnDay(p, d, now).filter(x => !who || x.t.who === who); const meal = p.meals[S.weekdayOf(d)];
      return <section key={d} className={'seb-panel seb-week-card' + (i === 0 ? ' is-today' : '')} aria-label={S.WEEKDAYS[S.weekdayOf(d)]} data-day={d} style={{ marginTop: 0 }}>
        <h2>{S.WEEKDAYS[S.weekdayOf(d)]} <small className="seb-hint">{fmtDay(d)}{i === 0 ? ' · اليوم' : ''}</small></h2>
        {items.length === 0 && <p className="seb-hint">لا مهام.</p>}
        {items.map(x => <p key={x.t.id} style={{ margin: '6px 0', opacity: x.done ? .6 : 1 }}>{x.done ? '✓ ' : '• '}{x.t.name} <span className="seb-hint">· {roomName(x.t.roomId)}{x.t.who ? ' · ' + x.t.who : ''}</span></p>)}
        {meal && (meal.lunch || meal.dinner) && <p className="seb-hint" style={{ marginTop: 8 }}>🍽️ {meal.lunch && 'غداء: ' + meal.lunch}{meal.lunch && meal.dinner && ' · '}{meal.dinner && 'عشاء: ' + meal.dinner}</p>}
      </section>;
    })}
    </div>
  </>;
}

// ---------- Rooms & tasks ----------
function RoomsTab({ c }: { c: Ctx }) {
  const { p, update, now, who, setWho, undo, setUndo, tick, untick, setTab, saveOn, setSaveOn, roomName } = c;
  const [roomName_, setRoomName] = React.useState('');
  const [room, setRoom] = React.useState(p.rooms[0]?.id || '');
  const [name, setName] = React.useState('');
  const [freq, setFreq] = React.useState<Freq>('weekly');
  const [wd, setWd] = React.useState(5);
  const [every, setEvery] = React.useState('3');
  const [assignee, setAssignee] = React.useState('');
  const [member, setMember] = React.useState('');
  const [err, setErr] = React.useState('');
  const [confirmDel, setConfirmDel] = React.useState('');
  const roomId = p.rooms.some(r => r.id === room) ? room : p.rooms[0]?.id || '';
  function addRoom() {
    if (c.isFree && p.rooms.length >= FREE_LIMITS.plannerRooms) { setErr(`الباقة المجانية تسمح بإضافة حتى ${FREE_LIMITS.plannerRooms} غرف جديدة. افتحي إحدى الباقات من «الباقات» لإضافة غرف بلا حدود.`); return; }
    const n = roomName_.trim(); if (!n) { setErr('اكتبي اسم الغرفة أولًا.'); return; }
    if (p.rooms.some(r => r.name === n)) { setErr('هذه الغرفة موجودة بالفعل.'); return; }
    const r = { id: S.uid('r'), name: n.slice(0, 40), icon: '🏠' }; update({ ...p, rooms: [...p.rooms, r] }); setRoom(r.id); setRoomName(''); setErr('');
  }
  function addTask() {
    if (c.isFree && p.tasks.length >= FREE_LIMITS.plannerTasks) { setErr(`الباقة المجانية تدعم حتى ${FREE_LIMITS.plannerTasks} مهام مخصصة. افتحي باقة لإضافة مهام غير محدودة.`); return; }
    const n = name.trim(); if (!roomId) { setErr('أضيفي غرفة أولًا.'); return; } if (!n) { setErr('اكتبي اسم المهمة أولًا.'); return; }
    const e = Number(every); if (freq === 'every' && !(Number.isInteger(e) && e >= 1 && e <= 365)) { setErr('عدد الأيام يكون رقمًا صحيحًا من ١ إلى ٣٦٥.'); return; }
    update({ ...p, tasks: [...p.tasks, S.newTask({ roomId, name: n.slice(0, 120), freq, weekday: wd, everyDays: freq === 'every' ? e : 3, start: now, who: assignee })] }); setName(''); setErr('');
  }
  function delTask(id: string) { update({ ...p, tasks: p.tasks.filter(t => t.id !== id), history: p.history.filter(h => h.taskId !== id) }); }
  function delRoom(id: string) { update({ ...p, rooms: p.rooms.filter(r => r.id !== id), tasks: p.tasks.filter(t => t.roomId !== id) }); setConfirmDel(''); }
  function addMember() { const m = member.trim().slice(0, 30); if (!m || p.members.includes(m)) return; update({ ...p, members: [...p.members, m] }); setMember(''); }
  return <>
    <div className="seb-panel">
      <h2>مهمة جديدة</h2>
      <div style={{ display: 'grid', gap: 10 }}>
        <label className="set-field">الغرفة<select value={roomId} onChange={e => setRoom(e.target.value)} aria-label="الغرفة">{p.rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
        <label className="set-field">اسم المهمة<input value={name} onChange={e => setName(e.target.value)} maxLength={120} placeholder="مثال: تنظيف الثلاجة" /></label>
        <label className="set-field">التكرار<select value={freq} onChange={e => setFreq(e.target.value as Freq)} aria-label="التكرار">{(Object.keys(S.FREQ_LABEL) as Freq[]).map(f => <option key={f} value={f}>{S.FREQ_LABEL[f]}</option>)}</select></label>
        {freq === 'weekly' && <label className="set-field">في أي يوم؟<select value={wd} onChange={e => setWd(Number(e.target.value))} aria-label="يوم الأسبوع">{S.WEEKDAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}</select></label>}
        {freq === 'every' && <label className="set-field">كل كم يوم؟<input inputMode="numeric" value={every} onChange={e => setEvery(e.target.value)} aria-label="عدد الأيام" /></label>}
        {p.members.length > 0 && <label className="set-field">مَن تتولاها؟<select value={assignee} onChange={e => setAssignee(e.target.value)} aria-label="مسؤولة المهمة"><option value="">بدون تحديد</option>{p.members.map(m => <option key={m}>{m}</option>)}</select></label>}
      </div>
      {err && <p className="seb-note danger" role="alert">{err}</p>}
      <div className="seb-actions"><button className="seb-btn primary" onClick={addTask}>أضيفي المهمة</button></div>
      <p className="seb-hint">المهمة التي تتكرر تعود وحدها: كل يوم، أو في يوم ثابت من الأسبوع، أو بعد عدد أيام من آخر مرة أنجزتِها، أو كل شهر، أو كل ٣ شهور.</p>
    </div>
    <div className="seb-panel">
      <h2>غرفة جديدة وأفراد الأسرة</h2>
      <div style={{ display: 'grid', gap: 10 }}>
        <label className="set-field">اسم الغرفة<input value={roomName_} onChange={e => setRoomName(e.target.value)} maxLength={40} placeholder="مثال: الشرفة أو السطح" /></label>
        <div><button className="seb-btn" onClick={addRoom}>أضيفي الغرفة</button></div>
        <label className="set-field">اسم فرد من الأسرة لتوزيع المهام<input value={member} onChange={e => setMember(e.target.value)} maxLength={30} /></label>
        <div><button className="seb-btn" onClick={addMember}>أضيفي الاسم</button> {p.members.map(m => <span key={m} className="seb-badge seb-member-pill">{m} <button aria-label={'حذف ' + m} style={{ border: 0, background: 'none', cursor: 'pointer', minHeight: 36, padding: '0 6px' }} onClick={() => update({ ...p, members: p.members.filter(x => x !== m), tasks: p.tasks.map(t => (t.who === m ? { ...t, who: '' } : t)) })}>✕</button></span>)}</div>
      </div>
    </div>
    {p.rooms.map(r => <section key={r.id} className="seb-panel" aria-label={r.name}>
      <h2><span aria-hidden="true">{r.icon}</span> {r.name}</h2>
      {p.tasks.filter(t => t.roomId === r.id).map(t => <div key={t.id} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '8px 0', borderTop: '1px solid var(--seb-line)' }}>
        <div style={{ flex: 1 }}>{t.name}<div className="seb-hint">{freqText(t)}{t.who ? ' · ' + t.who : ''}{S.nextDue(t) ? ' · الموعد القادم ' + fmtDay(S.nextDue(t)) : ' · انتهت'}</div></div>
        <button className="seb-btn" style={{ minHeight: 40, padding: '6px 12px' }} aria-label={'حذف ' + t.name} onClick={() => delTask(t.id)}>حذف</button>
      </div>)}
      {p.tasks.every(t => t.roomId !== r.id) && <p className="seb-hint">لا مهام في هذه الغرفة بعد.</p>}
      {confirmDel === r.id
        ? <p className="seb-note danger">سيحذف هذا الغرفة ومهامها من المخطط. <button className="seb-btn" onClick={() => delRoom(r.id)}>نعم، احذفيها</button> <button className="seb-btn" onClick={() => setConfirmDel('')}>تراجعي</button></p>
        : <button className="seb-btn" style={{ marginTop: 8 }} onClick={() => setConfirmDel(r.id)}>حذف الغرفة</button>}
    </section>)}
  </>;
}

// ---------- Kitchen ----------
function KitchenTab({ c }: { c: Ctx }) {
  const { p, update, now, who, setWho, undo, setUndo, tick, untick, setTab, saveOn, setSaveOn, roomName } = c;
  const [item, setItem] = React.useState('');
  const order = [6, 0, 1, 2, 3, 4, 5]; // week shown from Saturday
  function setMeal(i: number, k: 'lunch' | 'dinner', v: string) { const cur = p.meals[i] || { lunch: '', dinner: '' }; update({ ...p, meals: { ...p.meals, [i]: { ...cur, [k]: v.slice(0, 80) } } }); }
  function addItem() { const n = item.trim().slice(0, 60); if (!n) return; update({ ...p, shop: [...p.shop, { id: S.uid('s'), name: n, done: false }] }); setItem(''); }
  return <>
    <div className="seb-panel"><h2>أكل الأسبوع</h2>
      <div className="seb-kitchen-grid">
        {order.map(i => <fieldset key={i} className="seb-kitchen-day">
          <legend>{S.WEEKDAYS[i]}</legend>
          <label className="set-field">غداء<input value={p.meals[i]?.lunch || ''} onChange={e => setMeal(i, 'lunch', e.target.value)} aria-label={'غداء ' + S.WEEKDAYS[i]} /></label>
          <label className="set-field">عشاء<input value={p.meals[i]?.dinner || ''} onChange={e => setMeal(i, 'dinner', e.target.value)} aria-label={'عشاء ' + S.WEEKDAYS[i]} /></label>
        </fieldset>)}
      </div></div>
    <div className="seb-panel"><h2>قائمة المشتريات</h2>
      <div style={{ display: 'flex', gap: 8 }}><input value={item} onChange={e => setItem(e.target.value)} onKeyDown={e => e.key === 'Enter' && addItem()} aria-label="صنف جديد" placeholder="مثال: أرز" style={{ flex: 1 }} /><button className="seb-btn primary" onClick={addItem}>أضيفي</button></div>
      {p.shop.map(s => <label key={s.id} style={{ display: 'flex', gap: 10, padding: '10px 0', alignItems: 'center', borderTop: '1px solid var(--seb-line)' }}>
        <input type="checkbox" checked={s.done} style={{ width: 22, height: 22 }} onChange={e => update({ ...p, shop: p.shop.map(x => (x.id === s.id ? { ...x, done: e.target.checked } : x)) })} />
        <span style={{ flex: 1, textDecoration: s.done ? 'line-through' : 'none' }}>{s.name}</span>
        <button className="seb-btn" style={{ minHeight: 36, padding: '4px 10px' }} aria-label={'حذف ' + s.name} onClick={e => { e.preventDefault(); update({ ...p, shop: p.shop.filter(x => x.id !== s.id) }); }}>حذف</button></label>)}
      {p.shop.some(s => s.done) && <div className="seb-actions"><button className="seb-btn" onClick={() => update({ ...p, shop: p.shop.filter(s => !s.done) })}>امسحي ما اشتريتِه</button></div>}
    </div>
  </>;
}

// ---------- Money ----------
function MoneyTab({ c }: { c: Ctx }) {
  const { p, update, now, who, setWho, undo, setUndo, tick, untick, setTab, saveOn, setSaveOn, roomName } = c;
  const [amount, setAmount] = React.useState(''); const [cat, setCat] = React.useState(S.EXPENSE_CATS[0]); const [note, setNote] = React.useState('');
  const [date, setDate] = React.useState(now); const [budget, setBudget] = React.useState(p.budget ? String(p.budget) : ''); const [err, setErr] = React.useState('');
  const month = S.monthKey(now); const mt = S.monthTotals(p, month);
  function add() {
    const a = S.parseAmount(amount); if (a === null) { setErr('اكتبي المبلغ أرقامًا فقط، مثل ١٢٠ أو ٤٥٫٥، ويكون أكبر من صفر.'); return; }
    if (!S.isDate(date)) { setErr('اختاري تاريخًا صحيحًا.'); return; }
    update({ ...p, expenses: [{ id: S.uid('e'), date, amount: a, cat, note: note.trim().slice(0, 80) }, ...p.expenses] }); setAmount(''); setNote(''); setErr('');
  }
  function saveBudget() { const b = budget.trim() === '' ? 0 : S.parseAmount(budget); if (b === null) { setErr('اكتبي ميزانية صحيحة أو اتركي الخانة فارغة.'); return; } update({ ...p, budget: b }); setErr(''); }
  const month_ = p.expenses.filter(e => S.monthKey(e.date) === month);
  return <>
    <div className="seb-panel"><h2>مصروف هذا الشهر</h2>
      <p style={{ fontSize: '1.4rem', margin: '4px 0' }}><b>{mt.total}</b> {p.currency}</p>
      {mt.left !== null && <p role="status" className={'seb-note' + (mt.left < 0 ? ' danger' : ' saved')}>{mt.left >= 0 ? `المتبقي من الميزانية ${mt.left} ${p.currency}` : `تجاوزتِ الميزانية بمقدار ${-mt.left} ${p.currency}`}</p>}
      {Object.entries(mt.byCat).sort((a, b) => b[1] - a[1]).map(([c, v]) => <p key={c} style={{ margin: '4px 0' }}>{c}: <b>{v}</b> {p.currency}</p>)}
      <label className="set-field" style={{ marginTop: 10 }}>ميزانية الشهر (اختياري)<input inputMode="decimal" value={budget} onChange={e => setBudget(e.target.value)} aria-label="ميزانية الشهر" /></label>
      <div className="seb-actions"><button className="seb-btn" onClick={saveBudget}>اضبطي الميزانية</button></div>
      <label className="set-field" style={{ marginTop: 10 }}>العملة<input value={p.currency} maxLength={12} onChange={e => update({ ...p, currency: e.target.value.slice(0, 12) })} aria-label="العملة" /></label>
    </div>
    <div className="seb-panel"><h2>مصروف جديد</h2>
      <div style={{ display: 'grid', gap: 10 }}>
        <label className="set-field">المبلغ<input inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} aria-label="المبلغ" /></label>
        <label className="set-field">النوع<select value={cat} onChange={e => setCat(e.target.value)} aria-label="النوع">{S.EXPENSE_CATS.map(c => <option key={c}>{c}</option>)}</select></label>
        <label className="set-field">ملاحظة<input value={note} maxLength={80} onChange={e => setNote(e.target.value)} aria-label="ملاحظة" /></label>
        <label className="set-field">التاريخ<input type="date" value={date} onChange={e => setDate(e.target.value)} aria-label="التاريخ" /></label>
      </div>
      {err && <p className="seb-note danger" role="alert">{err}</p>}
      <div className="seb-actions"><button className="seb-btn primary" onClick={add}>سجلي المصروف</button></div></div>
    {month_.length > 0 && <div className="seb-panel"><h2>سجل الشهر</h2>
      {month_.slice(0, 60).map(e => <div key={e.id} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '8px 0', borderTop: '1px solid var(--seb-line)' }}>
        <div style={{ flex: 1 }}><b>{e.amount}</b> {p.currency} · {e.cat}<div className="seb-hint">{fmtDay(e.date)}{e.note ? ' · ' + e.note : ''}</div></div>
        <button className="seb-btn" style={{ minHeight: 36, padding: '4px 10px' }} aria-label={'حذف مصروف ' + e.amount} onClick={() => update({ ...p, expenses: p.expenses.filter(x => x.id !== e.id) })}>حذف</button></div>)}</div>}
  </>;
}

// ---------- Saving ----------
function SaveTab({ c }: { c: Ctx }) {
  const { p, update, now, who, setWho, undo, setUndo, tick, untick, setTab, saveOn, setSaveOn, roomName } = c;
  const [importText, setImportText] = React.useState(''); const [msg, setMsg] = React.useState(''); const [confirm, setConfirm] = React.useState(false);
  const [pw, setPw] = React.useState(''); const encFile = React.useRef<HTMLInputElement>(null);
  function turnOn() { if (S.saveNow(p)) { setSaveOn(true); setMsg('فعّلتُ الحفظ. مخططك محفوظ على هذا المتصفح فقط، ويتحدّث مع كل تغيير.'); } else setMsg('تعذر الحفظ على هذا الجهاز (التخزين ممنوع أو ممتلئ).'); }
  function turnOffAndDelete() { const ok = S.wipeSaved(); setSaveOn(false); setConfirm(false); setMsg(ok ? 'حذفتُ النسخة المحفوظة من هذا الجهاز وأوقفت الحفظ. ما تراه الآن مؤقت حتى تغلقي الصفحة.' : 'تعذر تأكيد الحذف. راجعي إعدادات المتصفح.'); }
  function exportFile() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(p)], { type: 'application/json' })); a.download = 'mokhatat-beity.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); setMsg('نزل ملف غير مشفّر فيه مهامك ومصاريفك. احفظيه في مكان تثقين به.'); }
  function doImport() { try { const n = S.normalize(JSON.parse(importText)); if (!n) throw new Error(); update(n); setMsg('استرجعتُ المخطط من النص.'); setImportText(''); } catch { setMsg('هذا النص ليس مخططًا صالحًا من «مخطط بيتي».'); } }
  async function exportEnc() {
    try {
      const enc = await encryptBackupText(JSON.stringify(p), pw);
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([enc], { type: 'application/json' })); a.download = 'mokhatat-beity.sebenc';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      setMsg('نزّلت النسخة المشفّرة بكلمة مرورك (.sebenc).');
    } catch (e: any) { setMsg(e.message || 'تعذر التشفير.'); }
  }
  async function importEnc(f?: File) {
    if (!f) return;
    try {
      if (f.size > 2_000_000) throw new Error('حجم الملف أكبر من الحد المسموح.');
      const plain = await decryptBackupText(await f.text(), pw);
      const n = S.normalize(JSON.parse(plain));
      if (!n) throw new Error('محتوى المخطط غير صالح.');
      update(n); setMsg('تم فك التشفير واستعادة المخطط بنجاح.');
    } catch (e: any) { setMsg(e.message || 'تعذر فك التشفير.'); }
    if (encFile.current) encFile.current.value = '';
  }
  return <div className="seb-panel"><h2>الحفظ والخصوصية</h2>
    <p>كل ما تكتبينه هنا يبقى على جهازك وفي هذا المتصفح فقط. لا حسابات ولا إرسال لأي جهة.</p>
    <p><b>الحفظ على هذا الجهاز مفعّل تلقائيًا.</b> يبقى المخطط في هذا المتصفح لأي شخص يستعمل الجهاز. على جهاز مشترك أوقفي الحفظ واحذفي النسخة.</p>
    <p role="status" className={'seb-note' + (saveOn ? ' saved' : '')}>{saveOn ? 'الحفظ على هذا الجهاز: مفعّل.' : 'الحفظ على هذا الجهاز: مطفأ.'}</p>
    <div className="seb-actions">
      {!saveOn && <button className="seb-btn primary" onClick={turnOn}>فعّلي الحفظ على هذا الجهاز</button>}
      <button className="seb-btn" onClick={exportFile}>تنزيل نسخة احتياطية</button>
      {confirm ? <><button className="seb-btn" onClick={turnOffAndDelete}>نعم، احذفي النسخة المحفوظة</button><button className="seb-btn" onClick={() => setConfirm(false)}>تراجعي</button></>
        : <button className="seb-btn" onClick={() => setConfirm(true)}>حذف المحفوظ وإيقاف الحفظ</button>}
    </div>
    <div className="seb-enc-box">
      <h3>🔐 النسخ الاحتياطي المشفّر</h3>
      {c.isFree ? (
        <p className="seb-note">النسخ الاحتياطي المشفّر بكلمة مرور متاح في الباقات المدفوعة. <a href="#/pricing">عرض الباقات</a></p>
      ) : (
        <>
          <label className="set-field">كلمة مرور التشفير<input type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="4 أحرف على الأقل" /></label>
          <div className="seb-actions">
            <button type="button" className="seb-btn" onClick={exportEnc}>تنزيل مشفّر (.sebenc)</button>
            <button type="button" className="seb-btn" onClick={() => encFile.current?.click()}>استعادة من مشفّر</button>
            <input ref={encFile} type="file" accept=".sebenc,application/json" hidden onChange={e => importEnc(e.target.files?.[0])} />
          </div>
        </>
      )}
    </div>
    <label className="set-field" style={{ marginTop: 14 }}>استرجاع من نسخة احتياطية (الصقي النص هنا)<textarea rows={3} value={importText} onChange={e => setImportText(e.target.value)} aria-label="نص النسخة الاحتياطية" /></label>
    <div className="seb-actions"><button className="seb-btn" disabled={!importText.trim()} onClick={doImport}>استرجعي</button></div>
    {msg && <p className="seb-note" role="status">{msg}</p>}
  </div>;
}


export function PlannerPage() {
  const ent = useEntitlement();
  const [p, setP] = React.useState<PlannerData>(() => S.loadSaved() || S.emptyPlanner());
  const [saveOn, setSaveOn] = React.useState<boolean>(() => S.optedIn());
  const [saveMsg, setSaveMsg] = React.useState('');
  const [tab, setTab] = React.useState<Tab>('today');
  const [now, setNow] = React.useState(S.today());
  const [undo, setUndo] = React.useState<{ id: string; name: string } | null>(null);
  const [who, setWho] = React.useState('');

  // The day can change while the page stays open: tasks reset on their own.
  React.useEffect(() => {
    const tick = () => setNow(S.today());
    const i = setInterval(tick, 60000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(i); document.removeEventListener('visibilitychange', tick); };
  }, []);

  function update(next: PlannerData) {
    setP(next);
    if (saveOn) {
      if (!S.saveNow(next)) setSaveMsg('تعذر الحفظ على هذا الجهاز (التخزين ممنوع أو ممتلئ). تغييراتك مؤقتة حتى تغلقي الصفحة.');
      else setSaveMsg('');
    }
  }
  const empty = p.rooms.length === 0;
  const roomName = (id: string) => p.rooms.find(r => r.id === id)?.name || '';

  function tick(id: string) { const t = p.tasks.find(x => x.id === id); update(S.markDone(p, id, now)); if (t) setUndo({ id, name: t.name }); }
  function untick(id: string) { update(S.undoDone(p, id, now)); setUndo(null); }

  const c: Ctx = { p, update, now, who, setWho, undo, setUndo, tick, untick, setTab, saveOn, setSaveOn, roomName, isFree: !hasProBackup(ent.plan) };
  return (
    <Shell active="planner">
      <section className="seb-hero">
        <HeroFloralOrnament />
        <h1>مخطط بيتي</h1>
        <p>مهام البيت لكل غرفة، تتكرر وتتصفّر وحدها، مع خطة الأسبوع والمطبخ والمصاريف في مكان واحد. على جهازك فقط، بلا حساب ولا إرسال.</p>
      </section>
      {empty ? <section className="seb-section" aria-label="ابدئي">
        <div className="seb-panel"><h2>ابدئي مخططك</h2>
          <p>اختاري البداية الأسهل: خطة جاهزة بست غرف ومهام معتادة تعدّلينها كما تريدين، أو ابدئي فارغة وأضيفي غرفك ومهامك.</p>
          <div className="seb-actions"><button className="seb-btn primary" onClick={() => update(S.starterPlanner(now))}>ابدئي بخطة جاهزة</button>
            <button className="seb-btn" onClick={() => { setTab('rooms'); update({ ...S.emptyPlanner(), rooms: [{ id: S.uid('r'), name: 'المطبخ', icon: '🍳' }] }); }}>ابدئي فارغة</button></div>
          <p className="seb-hint">الحفظ على هذا الجهاز مفعّل تلقائيًا. تقدري تطفّيه من تبويب «الحفظ».</p></div>
        <div className="seb-panel"><h2>سبق أن حفظتِ نسخة احتياطية؟</h2><div className="seb-actions"><button className="seb-btn" onClick={() => setTab('save')}>استرجعيها من تبويب الحفظ</button></div></div>
        {tab === 'save' && <SaveTab c={c} />}
      </section> : <>
        <div role="tablist" aria-label="أقسام المخطط" className="seb-planner-tabs seb-track">
          <SlidingMark group="planner" value={tab}/>
          {TABS.map(([k, label]) => <button key={k} role="tab" aria-selected={tab === k} className={'seb-btn' + (tab === k ? ' primary' : '')} onClick={() => setTab(k)}>{label}</button>)}
        </div>
        {saveOn
          ? <p className="seb-note" role="note">الحفظ على هذا الجهاز مفعّل. يبقى المخطط في هذا المتصفح لأي شخص يستخدم الجهاز. <button className="seb-btn" onClick={() => setTab('save')}>إيقاف الحفظ</button></p>
          : <p className="seb-note" role="note">الحفظ مطفأ: سيضيع المخطط عند إغلاق الصفحة. <button className="seb-btn" onClick={() => setTab('save')}>فعّلي الحفظ</button></p>}
        {saveMsg && <p className="seb-note danger" role="alert">{saveMsg}</p>}
        <section className="seb-section" role="tabpanel">
          {tab === 'today' && <TodayTab c={c} />}{tab === 'week' && <WeekTab c={c} />}{tab === 'rooms' && <RoomsTab c={c} />}
          {tab === 'kitchen' && <KitchenTab c={c} />}{tab === 'money' && <MoneyTab c={c} />}{tab === 'save' && <SaveTab c={c} />}
        </section>
      </>}
    </Shell>
  );
}
