// Measured release status: ledger counts + engine/app reality agreement.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {HIDDEN_FOR_LAUNCH} from '../src/hidden-launch.mjs';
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
const catalog={branch,head,counts,appTools:{unique:eng.size,withinOriginal1000:[...eng].filter(i=>i<=1000).length,additions},duplicateIds:dups,ledgerPrototypeWithoutEngine:protoNoEngine,engineWithoutLedgerPrototype:engNotProto};
// Coverage of the 302 tracked gaps is separate from catalog size and go-live.
const scope=JSON.parse(fs.readFileSync(root+'qa/completion/scope.json','utf8'));
const gaps=Object.values(scope);
const tested=gaps.filter(g=>g.state==='tested');
const needsServer=g=>['qa/family-room.mjs','qa/room-ledger.mjs','qa/menu-inbox.mjs','qa/wedding-album.mjs','qa/checkin-watch.mjs','qa/jam3iya.mjs','qa/dose-watch.mjs'].includes(g.proof);
const needsRoomHost=Object.entries(scope).filter(([id,g])=>!(id in HIDDEN_FOR_LAUNCH)&&g.state==='external'&&needsServer(g)).length;
const percent=n=>Math.round(1000*n/gaps.length)/10;
const commercial=fs.readFileSync(root+'src/shell/commercial.ts','utf8');
console.log(JSON.stringify({...catalog,trackedGaps:gaps.length,tested:tested.length,
  external:gaps.filter(g=>g.state==='external').length,partial:gaps.filter(g=>g.state==='partial').length,open:gaps.filter(g=>g.state==='open').length,
  testedPercent:percent(tested.length),needsRoomHost,
  testedPercentExcludingRooms:percent(tested.filter(g=>!needsServer(g)).length),
  checkoutDisabledInSource:/checkoutConfigured:\s*false/.test(commercial),
  deploymentVerifiedByThisScript:false
},null,2));
