// Run every browser suite. A failure fails the process.
import { readdirSync, readFileSync } from 'node:fs';
import * as requireFs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skip = new Set(['tool-browser.mjs', 'run-browser.mjs', 'audit-feminine-wording.mjs', 'launch-check.mjs', 'release-status.mjs', 'server.mjs', 'allowance.mjs']);
const files = readdirSync(path.join(root, 'qa')).filter(name => {
  if (!name.endsWith('.mjs') || skip.has(name) || name.startsWith('test-')) return false;
  const text = requireRead(name);
  return text.includes('playwright') || text.includes('inApp') || text.includes('tool-browser');
}).sort();
function requireRead(name) {
  return requireFs.readFileSync(path.join(root, 'qa', name), 'utf8');
}
const extra = ['qa/autosave.mjs', 'qa/offline-lullaby.mjs', 'qa/care-marks-real.mjs'];
const suites = [...new Set([...files.map(name => 'qa/' + name), ...extra])];
let failed = 0;
const results = [];
for (const file of suites) {
  const started = Date.now();
  const run = spawnSync(process.execPath, [file], { cwd: root, stdio: 'inherit', env: process.env });
  const ok = run.status === 0;
  if (!ok) failed++;
  results.push({ file, ok, ms: Date.now() - started, status: run.status });
  console.log(ok ? 'PASS' : 'FAIL', file);
}
console.log(JSON.stringify({ suites: results.length, passed: results.length - failed, failed }));
if (failed) process.exit(1);
