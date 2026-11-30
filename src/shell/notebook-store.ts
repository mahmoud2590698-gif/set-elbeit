// notebook-store.ts — "لا تكرريها": a local-only mistakes notebook.
// Text and dates live in localStorage; voice notes live in IndexedDB on this
// device. Nothing is sent anywhere. Every write is guarded because storage
// can be blocked or full.
export interface Note {
  id: string;
  what: string;        // what happened
  lesson: string;      // what to do differently
  createdAt: string;   // ISO timestamp
  reviewOn: string;    // YYYY-MM-DD or '' for no reminder
  reviewed: boolean;
  hasAudio: boolean;
}

const KEY = 'seb.notebook.v1';
const DB = 'seb-notebook';

export function localDate(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDays(days: number, from = new Date()): string {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + days);
  return localDate(d);
}

export function getNotes(): Note[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter(n => n && typeof n.id === 'string') : [];
  } catch { return []; }
}

function save(notes: Note[]): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(notes)); return true; } catch { return false; }
}

export function isDue(n: Note, today = localDate()): boolean {
  return !!n.reviewOn && !n.reviewed && n.reviewOn <= today;
}

export function dueCount(): number {
  return getNotes().filter(n => isDue(n)).length;
}

export function addNote(input: Omit<Note, 'id' | 'createdAt' | 'reviewed'>): { note: Note; saved: boolean } {
  const note: Note = { ...input, id: 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), createdAt: new Date().toISOString(), reviewed: false };
  const saved = save([note, ...getNotes()]);
  return { note, saved };
}

export function markReviewed(id: string): boolean {
  return save(getNotes().map(n => (n.id === id ? { ...n, reviewed: true } : n)));
}

export function setReviewOn(id: string, reviewOn: string): boolean {
  return save(getNotes().map(n => (n.id === id ? { ...n, reviewOn, reviewed: false } : n)));
}

export interface DeleteNoteResult {
  noteDeleted: boolean;
  audioDeleted: boolean;
}

export async function deleteNote(id: string): Promise<DeleteNoteResult> {
  const notes = getNotes();
  const note = notes.find(n => n.id === id);
  if (!note) return { noteDeleted: false, audioDeleted: false };

  const saved = save(notes.filter(n => n.id !== id));
  const noteDeleted = saved && !getNotes().some(n => n.id === id);
  if (!noteDeleted) return { noteDeleted: false, audioDeleted: false };

  const audioDeleted = note.hasAudio ? await deleteAudio(id) : true;
  return { noteDeleted: true, audioDeleted };
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    if (typeof indexedDB === 'undefined') return rej(new Error('no idb'));
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('audio');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

export async function putAudio(id: string, blob: Blob): Promise<boolean> {
  try {
    const db = await openDb();
    return await new Promise(res => {
      const tx = db.transaction('audio', 'readwrite');
      tx.objectStore('audio').put(blob, id);
      tx.oncomplete = () => res(true);
      tx.onerror = tx.onabort = () => res(false);
    });
  } catch { return false; }
}

export async function getAudio(id: string): Promise<Blob | null> {
  try {
    const db = await openDb();
    return await new Promise(res => {
      const r = db.transaction('audio').objectStore('audio').get(id);
      r.onsuccess = () => res((r.result as Blob) || null);
      r.onerror = () => res(null);
    });
  } catch { return null; }
}

export async function deleteAudio(id: string): Promise<boolean> {
  try {
    const db = await openDb();
    return await new Promise<boolean>(res => {
      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        db.close();
        res(ok);
      };
      try {
        const tx = db.transaction('audio', 'readwrite');
        tx.objectStore('audio').delete(id);
        tx.oncomplete = () => finish(true);
        tx.onerror = tx.onabort = () => finish(false);
      } catch { finish(false); }
    });
  } catch { return false; }
}

// One all-day calendar event for a review date, for manual import.
export function reviewIcs(n: Note): string {
  const d = n.reviewOn.replace(/-/g, '');
  const next = addDays(1, new Date(n.reviewOn + 'T00:00:00')).replace(/-/g, '');
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\r?\n/g, '\\n');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//set-elbeit//notebook//AR', 'BEGIN:VEVENT',
    `UID:${n.id}@set-elbeit.local`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${next}`,
    `SUMMARY:${esc('لا تكرريها: مراجعة ' + (n.lesson || n.what || 'ملاحظة').slice(0, 60))}`,
    `DESCRIPTION:${esc(n.lesson || n.what)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
