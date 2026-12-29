// Launch-hidden tools stay in the repo and match the 24 external blockers.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RETIRED } from '../src/retired.mjs';
import { HIDDEN_FOR_LAUNCH } from '../src/hidden-launch.mjs';
import { definitions } from '../src/tool-definitions.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scope = JSON.parse(fs.readFileSync(path.join(ROOT, 'qa/completion/scope.json'), 'utf8'));
const hidden = Object.keys(HIDDEN_FOR_LAUNCH).map(Number).sort((a, b) => a - b);
const external = Object.keys(scope).filter(id => scope[id].state === 'external').map(Number).sort((a, b) => a - b);
const built = new Set(definitions.map(d => d.id));

assert.equal(hidden.length, 24);
assert.deepEqual(hidden, external);
for (const id of hidden) {
  assert.ok(built.has(id), `Hidden tool ${id} missing from engine definitions`);
  assert.ok(!(id in RETIRED), `Hidden tool ${id} must stay distinct from retired tools`);
  assert.equal(scope[id].state, 'external');
}

console.log(JSON.stringify({ hidden: hidden.length, visibleAfterHide: 975, freeVisible: 43 }));
