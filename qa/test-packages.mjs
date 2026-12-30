// Unit tests for ready-package prices, builder totals, currency, and the cap.
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

if (!globalThis.localStorage) {
  const map = new Map();
  globalThis.localStorage = {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k),
  };
}

const bundled = await build({
  entryPoints: [path.join(ROOT, 'src/shell/packages.ts')],
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'neutral',
});
const mod = await import('data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].text).toString('base64'));

const kitchenTools = Array.from({ length: 12 }, (_, i) => ({ id: 1000 + i, catN: 1 }));
// Force paid pricing by using ids outside the free set.
const quote = mod.quoteTools(kitchenTools, 'egp', 'year');
assert.equal(quote.raw, 12 * 9);
assert.equal(quote.packageId, 'kitchen');
assert.equal(quote.capped, true);
assert.equal(quote.total, mod.packageById('kitchen').price.egp.year);
assert.ok(quote.total < quote.raw);

const small = mod.quoteTools([{ id: 1001, catN: 1 }, { id: 1002, catN: 1 }], 'egp', 'month');
assert.equal(small.capped, false);
assert.equal(small.total, 18);

const sar = mod.quoteTools(kitchenTools, 'sar', 'year');
assert.equal(sar.packageId, 'kitchen');
assert.equal(sar.total, mod.packageById('kitchen').price.sar.year);
assert.equal(mod.formatMoney(sar.total, 'sar').includes('ر.س'), true);

const mixed = mod.quoteTools([{ id: 2001, catN: 1 }, { id: 2002, catN: 7 }], 'egp', 'year');
assert.equal(mixed.packageId, 'full');
assert.equal(mod.coveringPackage([1, 2, 3]).id, 'kitchen');
assert.equal(mod.recommendPackage({ kids: 'school', work: 'home', project: 'no', health: 'no' }), 'kids');
assert.equal(mod.recommendPackage({ kids: 'none', work: 'home', project: 'yes', health: 'no' }), 'project');
assert.equal(mod.CAP_COPY.gift, 'مبارك عليكي، تستاهلي! علشانك هنديكي نفس سعر الحزمة 💖');
assert.equal(mod.CAP_COPY.sorry, 'معلش، السعر بقى أكبر من الحزمة...');
assert.equal(mod.CAP_COPY.wait, 'ثواني...');

const covered = new Set(mod.READY_PACKAGES.flatMap(p => p.sections));
for (let n = 1; n <= 50; n++) assert.ok(covered.has(n), 'section ' + n);
assert.equal(mod.packageById('full').price.egp.year, 149);

console.log(JSON.stringify({ packageTests: 12, failed: 0 }));
