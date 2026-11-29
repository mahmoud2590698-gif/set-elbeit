// Measured release status: ledger counts + engine/app reality agreement.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {definitions} from '../src/tool-engine.mjs';
const root=new URL('..',import.meta.url).pathname;
const ledger=JSON.parse(fs.readFileSync(root+'implementation-ledger.json','utf8'));
const counts={};for(const t of ledger)counts[t.status]=(counts[t.status]||0)+1;
const head=execFileSync('git',['rev-parse','--short','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const branch=execFileSync('git',['branch','--show-current'],{cwd:root,encoding:'utf8'}).trim();
const seen={};for(const d of definitions)seen[d.id]=(seen[d.id]||0)+1;
const dups=Object.keys(seen).filter(k=>seen[k]>1).map(Number);
const eng=new Set(definitions.map(d=>d.id));
const proto=new Set(ledger.filter(t=>t.status==='prototype').map(t=>t.n));
const protoNoEngine=[...proto].filter(i=>!eng.has(i)).sort((a,b)=>a-b);
const engNotProto=[...eng].filter(i=>!proto.has(i)&&i<=1000).sort((a,b)=>a-b);
const additions=[...eng].filter(i=>i>1000).sort((a,b)=>a-b);
console.log(JSON.stringify({branch,head,counts,appTools:{unique:eng.size,withinOriginal1000:[...eng].filter(i=>i<=1000).length,additions:dups.length?additions:additions},duplicateIds:dups,ledgerPrototypeWithoutEngine:protoNoEngine,engineWithoutLedgerPrototype:engNotProto},null,2));
