// Permanent regression tests from real incidents (lane 3):
//  - duplicate engine id 763 (found 2026-11-30): ids must be unique.
//  - 15 ledger-prototypes without engines (found 2026-11-30): ledger and app must agree.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {definitions} from '../src/tool-engine.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')+path.sep;
const ledger=JSON.parse(fs.readFileSync(root+'implementation-ledger.json','utf8'));
const failures=[];
const seen={};for(const d of definitions)seen[d.id]=(seen[d.id]||0)+1;
const dups=Object.keys(seen).filter(k=>seen[k]>1);
if(dups.length)failures.push('duplicate engine ids: '+dups.join(','));
const eng=new Set(definitions.map(d=>d.id));
const proto=new Set(ledger.filter(t=>t.status==='prototype').map(t=>t.n));
const noEngine=[...proto].filter(i=>!eng.has(i));
if(noEngine.length)failures.push('ledger prototype without engine: '+noEngine.join(','));
const noProto=[...eng].filter(i=>i<=1000&&!proto.has(i));
if(noProto.length)failures.push('engine without ledger prototype (within 1-1000): '+noProto.join(','));
const bad=[...proto].filter(i=>i<1||i>1000);
if(bad.length)failures.push('prototype ids outside 1-1000 in ledger: '+bad.join(','));
const valid=new Set(['prototype','not_implemented']);
const weird=ledger.filter(t=>!valid.has(t.status));
if(weird.length)failures.push('unknown ledger statuses: '+[...new Set(weird.map(t=>t.status))].join(','));
console.log(JSON.stringify({tests:5,passed:5-failures.length,failed:failures}));
if(failures.length)process.exitCode=1;
