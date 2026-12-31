// qa/test-commercial.mjs — unit & security tests for licensing, entitlements,
// Worker HMAC-SHA256 issuance/revocation, free-plan planner limits, and AES-GCM backups.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { webcrypto } from 'node:crypto';
import { build } from 'esbuild';
import { definitions } from '../src/tool-definitions.mjs';
import { RETIRED } from '../src/retired.mjs';
import { HIDDEN_FOR_LAUNCH } from '../src/hidden-launch.mjs';
import { starterPlanner } from '../src/shell/planner-store.ts';
import worker from '../deploy/license-worker/worker.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Polyfill window/crypto/localStorage for Node testing of shell TypeScript modules
if (!globalThis.window) globalThis.window = globalThis;
if (!globalThis.window.crypto) globalThis.window.crypto = webcrypto;
if (!globalThis.CustomEvent) globalThis.CustomEvent = class CustomEvent { constructor(t) { this.type = t; } };
if (!globalThis.window.dispatchEvent) globalThis.window.dispatchEvent = () => true;
if (!globalThis.localStorage) {
  const map = new Map();
  globalThis.localStorage = {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k),
    get length() { return map.size; },
    key: i => [...map.keys()][i] ?? null,
    clear: () => map.clear(),
  };
}

async function loadTs(entry) {
  const res = await build({
    entryPoints: [path.join(ROOT, entry)],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
  });
  const code = res.outputFiles[0].text;
  return import('data:text/javascript;base64,' + Buffer.from(code, 'utf8').toString('base64'));
}

const commercial = await loadTs('src/shell/commercial.ts');
const backup = await loadTs('src/shell/crypto-backup.ts');
const cat = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalogue-original.json'), 'utf8'));

let n = 0;
const t = (name, fn) => Promise.resolve(fn()).then(() => { n++; }).catch(e => { console.error('FAIL', name, e); process.exit(1); });

await t('stored annual grants expire without resetting the term on reload', () => {
  const grant={plan:'full',cycle:'annual',activatedAt:new Date().toISOString(),tracked:true,expiresAt:Date.now()+60000};
  try{
    assert.ok(commercial.setEntitlement(grant));
    assert.equal(commercial.getEntitlement().expiresAt,grant.expiresAt);
    commercial.setEntitlement({...grant,expiresAt:Date.now()-1});
    assert.equal(commercial.getEntitlement().plan,'free');
  }finally{localStorage.clear()}
});

await t('45 free tools all exist and are not retired', () => {
  assert.equal(commercial.FREE_TOOL_IDS.size, 45);
  const builtIds = new Set(definitions.map(d => d.id));
  for (const id of commercial.FREE_TOOL_IDS) {
    assert.ok(builtIds.has(id), `Free tool ${id} missing from definitions`);
    assert.ok(!(id in RETIRED), `Free tool ${id} is retired`);
  }
  assert.equal(commercial.visibleFreeCount(), 43);
  assert.equal(commercial.visibleToolCount(), 975);
  for (const id of Object.keys(HIDDEN_FOR_LAUNCH).map(Number)) {
    assert.equal(commercial.isFreeTool(id), false, `Hidden tool ${id} must not count as a public free tool`);
  }
});

await t('guidance-open categories are all unlocked on free plan', () => {
  let count = 0;
  for (const c of cat) {
    if (!commercial.GUIDANCE_OPEN_CATS.has(c.n)) continue;
    for (const idea of c.ideas) {
      if (idea.n in RETIRED) continue;
      count++;
      assert.equal(commercial.hasToolAccess({ id: idea.n, catN: c.n }, 'free'), true);
    }
  }
  assert.ok(count >= 150, `Expected >=150 guidance tools, got ${count}`);
});

await t('starter planner fits comfortably inside free limits', () => {
  const s = starterPlanner('2026-12-07');
  assert.ok(commercial.FREE_LIMITS.plannerRooms > s.rooms.length, 'Free rooms limit must exceed starter rooms');
  assert.ok(commercial.FREE_LIMITS.plannerTasks > s.tasks.length, 'Free tasks limit must exceed starter tasks');
});

await t('offline key sign & verify rejects tampering', () => {
  const k = commercial.createLicenseKey('bride', 'once', 'TST1');
  const ok = commercial.verifyLicenseKey(k);
  assert.equal(ok.valid, true);
  assert.equal(ok.plan, 'bride');
  const bad = commercial.verifyLicenseKey(k.slice(0, -1) + (k.endsWith('A') ? 'B' : 'A'));
  assert.equal(bad.valid, false);
});

await t('worker HMAC-SHA256 issues unique keys, verifies, and blocks revoked keys', async () => {
  const kvStore = new Map();
  const env = {
    LICENSE_SECRET: 'super-secret-worker-hmac-key-2026',
    ADMIN_TOKEN: 'admin-token-xyz',
    LICENSES: {
      get: async k => kvStore.get(k) ?? null,
      put: async (k, v) => kvStore.set(k, v),
    },
  };
  const r1 = await worker.fetch(new Request('https://w.test/issue', {
    method: 'POST',
    headers: { Authorization: 'Bearer admin-token-xyz', 'Content-Type': 'application/json' },
    body: JSON.stringify({ plan: 'full', cycle: 'once' }),
  }), env);
  assert.equal(r1.status, 200);
  const d1 = await r1.json();

  const r2 = await worker.fetch(new Request('https://w.test/issue', {
    method: 'POST',
    headers: { Authorization: 'Bearer admin-token-xyz', 'Content-Type': 'application/json' },
    body: JSON.stringify({ plan: 'full', cycle: 'once' }),
  }), env);
  const d2 = await r2.json();
  assert.notEqual(d1.key, d2.key, 'Issued keys must use unique random tags');

  const vOk = await worker.fetch(new Request('https://w.test/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: d1.key }),
  }), env);
  assert.equal(vOk.status, 200);

  // Revoke and confirm rejection
  kvStore.set(`revoked:${d1.key}`, '1');
  const vRevoked = await worker.fetch(new Request('https://w.test/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: d1.key }),
  }), env);
  assert.equal(vRevoked.status, 403);
});

await t('AES-GCM backup roundtrip, wrong password rejection, and entitlement tamper protection', async () => {
  localStorage.clear();
  localStorage.setItem('seb.favorites.v1', JSON.stringify([1, 122]));
  const raw = backup.collectFullBackupPayload();
  const enc = await backup.encryptBackupText(raw, 'secret123');
  const dec = await backup.decryptBackupText(enc, 'secret123');
  assert.equal(dec, raw);

  await assert.rejects(() => backup.decryptBackupText(enc, 'wrongpw'), /كلمة المرور/);

  // Tamper backup with forged entitlement & invalid JSON
  const forged = JSON.stringify({
    schema: 'set-elbeit.full-backup.v1',
    entries: {
      'seb.entitlement.v1': JSON.stringify({ plan: 'full', cycle: 'once' }),
      'seb.favorites.v1': JSON.stringify([1, 9]),
      'seb.broken': '{bad-json',
    },
  });
  localStorage.clear();
  const restored = backup.restoreFullBackupPayload(forged);
  assert.equal(restored, 1, 'Only valid seb.favorites.v1 should restore');
  assert.equal(localStorage.getItem('seb.entitlement.v1'), null, 'Entitlement tampering must be ignored');
});

console.log(`commercial & crypto tests: ${n}/${n} passed`);
