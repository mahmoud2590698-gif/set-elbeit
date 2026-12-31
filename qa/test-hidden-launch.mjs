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
for (const id of hidden) {
  assert.ok(external.includes(id), `Hidden tool ${id} must stay an external blocker`);
  assert.ok(built.has(id), `Hidden tool ${id} missing from engine definitions`);
  assert.ok(!(id in RETIRED), `Hidden tool ${id} must stay distinct from retired tools`);
  assert.equal(scope[id].state, 'external');
}
const hosted = [59, 81, 154, 171, 227, 325, 446, 452, 457, 461, 551, 564, 581, 584, 592, 632, 646, 683, 808, 859, 868, 973];
assert.deepEqual(external,hidden);
assert.deepEqual(hosted,Object.keys(scope).filter(id=>scope[id].note?.includes('53023396925')).map(Number));
for (const id of hosted) {
  assert.equal(scope[id].state, 'tested', `Missing hosted coverage for ${id}`);
  assert.ok(!hidden.includes(id), `Server-dependent tool ${id} stays visible`);
}

console.log(JSON.stringify({ hidden: hidden.length, external: external.length, hosted: hosted.length, visibleAfterHide: 975, freeVisible: 43 }));
