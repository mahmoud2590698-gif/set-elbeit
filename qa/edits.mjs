import assert from 'node:assert/strict';
import { editRows, writeRows } from '../src/editRows.mjs';
import { run, drawSavingsOrder, definitions } from '../src/tool-engine.mjs';

for (const sample of [[], [['']], [[''], ['']], [['أحمد '], ['مريم']], [['', '']], [['ست ', 'البيت', '']], [['  أول ', 'نص  ', ' ختام ']]]) {
  assert.deepEqual(editRows(writeRows(sample), sample[0]?.length || 1),sample);
}
assert.deepEqual(editRows('أ| ب |ج',3), [['أ','ب','ج']]);
assert.deepEqual(editRows(writeRows([['أ|ب','نص']]),2), [['أ/ب','نص']]);
const defaults = id => Object.fromEntries(definitions.find(d => d.id === id).fields.map(([k,,v]) => [k,v]));
const members = defaults(145);
const draw = drawSavingsOrder(members, () => 0);
const refs = draw.map(r => r.ref);
assert.equal(refs[0],'B');
const noRandom = () => { throw new Error('unexpected second draw'); };
assert.deepEqual(drawSavingsOrder(members,noRandom,refs),draw);
for (const bad of [null, [], refs.slice().reverse(), [...refs.slice(1),'nope'], refs.map(()=>'B')]) {
  assert.throws(() => drawSavingsOrder(members,noRandom,bad));
}
const saved = {...members,drawOrder:JSON.stringify(refs),agreement:'محضر الاجتماع'};
assert.ok(run(145, saved).at(-1).includes('محضر الاجتماع'));
assert.deepEqual(run(145, saved), run(145,JSON.parse(JSON.stringify(saved))));
assert.throws(()=>run(145,{...saved,drawOrder:'?'}));
const {photos, ...gallery} = defaults(702);
assert.deepEqual(run(702,gallery),run(702,{...gallery,photos:'لا صور'}));
console.log('Row editing, saved draws and optional images passed');
