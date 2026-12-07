// crypto-backup.ts — real offline AES-GCM + PBKDF2 password-encrypted backup
// using the browser's Web Crypto API. Zero network calls, zero external deps.

const SCHEMA = 'set-elbeit.encrypted-backup.v1';
const ITERATIONS = 100_000;

function toBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function fromBase64(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deriveKey(password: string, salt: Uint8Array, usage: KeyUsage[], iterations = ITERATIONS): Promise<CryptoKey> {
  if (!window.crypto?.subtle) {
    throw new Error('التشفير غير متاح في هذا المتصفح (يتطلب HTTPS أو بيئة محلية آمنة).');
  }
  const enc = new TextEncoder();
  const base = await window.crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return window.crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    usage,
  );
}

export async function encryptBackupText(plainJson: string, password: string): Promise<string> {
  const pw = String(password || '');
  if (pw.length < 6) throw new Error('اختاري كلمة مرور من ٦ أحرف أو أرقام على الأقل.');
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(pw, salt, ['encrypt'], ITERATIONS);
  const pt = new TextEncoder().encode(plainJson);
  const ctBuf = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, pt);
  const envelope = {
    schema: SCHEMA,
    kdf: 'PBKDF2-SHA256',
    iter: ITERATIONS,
    createdAt: new Date().toISOString(),
    salt: toBase64(salt),
    iv: toBase64(iv),
    ct: toBase64(new Uint8Array(ctBuf)),
  };
  return JSON.stringify(envelope, null, 2);
}

export async function decryptBackupText(rawText: string, password: string): Promise<string> {
  const pw = String(password || '');
  if (!pw) throw new Error('أدخلي كلمة مرور فك التشفير.');
  if (typeof rawText !== 'string' || rawText.length > 2_500_000) {
    throw new Error('حجم الملف المشفّر أكبر من الحد المسموح.');
  }
  let env: any;
  try {
    env = JSON.parse(rawText);
  } catch {
    throw new Error('الملف ليس نسخة مشفرة صالحة.');
  }
  if (!env || env.schema !== SCHEMA || !env.salt || !env.iv || !env.ct) {
    throw new Error('صيغة النسخة المشفرة غير مدعومة.');
  }
  const iter = Number.isInteger(env.iter) && env.iter >= 10_000 && env.iter <= 1_000_000 ? env.iter : ITERATIONS;
  try {
    const salt = fromBase64(env.salt);
    const iv = fromBase64(env.iv);
    const ct = fromBase64(env.ct);
    const key = await deriveKey(pw, salt, ['decrypt'], iter);
    const ptBuf = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, ct as BufferSource);
    return new TextDecoder().decode(ptBuf);
  } catch {
    throw new Error('كلمة المرور غير صحيحة أو الملف تالف.');
  }
}

/** Collect all local user data (favorites, planner, notebook, tool drafts) into one encrypted bundle. */
export function collectFullBackupPayload(): string {
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k) continue;
    if (k.startsWith('seb.') || k.startsWith('set-elbeit.') || k.startsWith('setelbeit.') || k === 'seb-theme') {
      const v = localStorage.getItem(k);
      if (v !== null) data[k] = v;
    }
  }
  return JSON.stringify({ schema: 'set-elbeit.full-backup.v1', exportedAt: new Date().toISOString(), entries: data });
}

const THEME_KEYS = new Set(['housewife', 'prep', 'secondary', 'college', 'bride']);

export function restoreFullBackupPayload(plainJson: string): number {
  const parsed = JSON.parse(plainJson);
  if (!parsed || parsed.schema !== 'set-elbeit.full-backup.v1' || !parsed.entries || typeof parsed.entries !== 'object' || Array.isArray(parsed.entries)) {
    throw new Error('هذا الملف ليس نسخة شاملة صالحة من «ست البيت».');
  }
  const staged: [string, string][] = [];
  for (const [k, v] of Object.entries(parsed.entries)) {
    if (typeof v !== 'string' || v.length > 500_000) continue;
    // Never restore preview/unverified entitlements from a backup file
    if (k === 'seb.entitlement.v1') continue;
    if (k === 'seb-theme') {
      if (THEME_KEYS.has(v)) staged.push([k, v]);
      continue;
    }
    if (k.startsWith('seb.') || k.startsWith('set-elbeit.') || k.startsWith('setelbeit.')) {
      try {
        JSON.parse(v);
        staged.push([k, v]);
      } catch {
        // Ignore malformed JSON store entry
      }
    }
  }
  if (staged.length === 0) {
    throw new Error('لم يُعثر على بيانات صالحة قابلة للاستعادة داخل الملف.');
  }
  let count = 0;
  try {
    for (const [k, v] of staged) {
      localStorage.setItem(k, v);
      count++;
    }
  } catch {
    throw new Error('امتلأت مساحة التخزين في المتصفح أثناء الاستعادة. احذفي بعض البيانات غير المستخدمة ثم أعيدي المحاولة.');
  }
  window.dispatchEvent(new CustomEvent('seb-entitlement-change'));
  return count;
}
