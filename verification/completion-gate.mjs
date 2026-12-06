// completion-gate.mjs: a tool is "complete" only when completion-ledger.json says so AND every check is true.
// Standard set by the owner on 2026-12-02: (1) interface distinctly feminine and suited to its user,
// (2) general tools ship one theme per audience they serve (mother, prep, secondary, college, bride),
// plus end-to-end tested. This script never promotes a tool; it only refuses false claims.
import fs from 'fs';
import { segmentsFor } from '../src/segments.mjs';
import { RETIRED } from '../src/retired.mjs';
const ledger = JSON.parse(fs.readFileSync(new URL('../implementation-ledger.json', import.meta.url)));
const idx = new Map(ledger.map(t => [t.n, { cat: t.categoryId }]));
const path = new URL('../completion-ledger.json', import.meta.url);
const done = fs.existsSync(path) ? JSON.parse(fs.readFileSync(path)) : {};
const CHECKS = ['toolSpecificUi', 'femininePurposeBuiltCopy', 'themesVerified', 'endToEndTest', 'mobileDesktopChecked', 'limitsStatedOnScreen'];
let complete = 0, extrasComplete = 0; const bad = [];
for (const [id, e] of Object.entries(done)) {
  if (!e.complete) continue;
  const need = segmentsFor(Number(id), idx);
  const missing = CHECKS.filter(c => !e.checks?.[c]);
  const themeGap = need.filter(s => !(e.themes ?? []).includes(s));
  if (missing.length || themeGap.length) bad.push(`${id}: missing checks ${missing} themes ${themeGap}`);
  else if (Number(id) <= 1000) complete++; else extrasComplete++;
}
const retiredIds = Object.keys(RETIRED).map(Number);
const retired = retiredIds.length;
const stillNotBuilt = ledger.filter(t => t.status === 'not_implemented' && !retiredIds.includes(t.n)).length;
const counts = { complete, extrasComplete, retired, prototype: 1000 - retired - complete - stillNotBuilt, not_implemented: stillNotBuilt };
const themed = ledger.filter(t => t.status === 'prototype' && segmentsFor(t.n, idx).length > 1).length;
console.log(JSON.stringify({ ...counts, claimsRejected: bad.length, toolsWithMoreThanOneAudience: themed }));
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
