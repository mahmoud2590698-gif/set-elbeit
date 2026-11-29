// store.ts — local, on-device UI state for the product shell.
// Nothing here leaves the browser. Every write is guarded: storage can be
// blocked or full, and the UI must keep working (state just becomes
// temporary again).
const FAVS_KEY = 'seb.favorites.v1';
const RECENT_KEY = 'seb.recents.v1';
const DRAFT_PREFIX = 'seb.autosave.v1.';
const RECENT_MAX = 12;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getFavorites(): number[] {
  const v = read<number[]>(FAVS_KEY, []);
  return Array.isArray(v) ? v.filter(n => Number.isInteger(n)) : [];
}

export function isFavorite(id: number): boolean {
  return getFavorites().includes(id);
}

export function toggleFavorite(id: number): { favorites: number[]; saved: boolean } {
  const cur = getFavorites();
  const next = cur.includes(id) ? cur.filter(n => n !== id) : [id, ...cur];
  return { favorites: next, saved: write(FAVS_KEY, next) };
}

export function getRecents(): number[] {
  const v = read<number[]>(RECENT_KEY, []);
  return Array.isArray(v) ? v.filter(n => Number.isInteger(n)) : [];
}

export function pushRecent(id: number): void {
  const cur = getRecents().filter(n => n !== id);
  write(RECENT_KEY, [id, ...cur].slice(0, RECENT_MAX));
}

export type DraftEnvelope = { schema: 'seb.autosave.v1'; toolId: number; savedAt: string; inputs: Record<string, string> };

export function getDraft(id: number): DraftEnvelope | null {
  const v = read<DraftEnvelope | null>(DRAFT_PREFIX + id, null);
  if (!v || v.schema !== 'seb.autosave.v1' || v.toolId !== id || !v.inputs || typeof v.inputs !== 'object') return null;
  return v;
}

export function saveDraft(id: number, inputs: Record<string, string>): boolean {
  const envelope: DraftEnvelope = { schema: 'seb.autosave.v1', toolId: id, savedAt: new Date().toISOString(), inputs };
  return write(DRAFT_PREFIX + id, envelope);
}

export function clearDraft(id: number): boolean {
  try {
    localStorage.removeItem(DRAFT_PREFIX + id);
    return true;
  } catch {
    return false;
  }
}

// Total size of our keys, for the privacy note. Best-effort.
export function storedBytes(): number {
  try {
    let total = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) || '';
      if (k.startsWith('seb.') || k.startsWith('set-elbeit.')) total += (localStorage.getItem(k) || '').length;
    }
    return total;
  } catch {
    return 0;
  }
}
