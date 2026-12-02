// Honest ledger audit: ledger vs definitions vs engine. Exit code 1 on any mismatch.
import fs from 'fs';
import {definitions,run} from '../src/tool-engine.mjs';
import {buildCategoryIndex} from '../src/integration.mjs';
import {domainsFor} from '../src/sensitive.mjs';
const read=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const led=read('implementation-ledger.json'),cat=read('catalogue-original.json'),idx=buildCategoryIndex(cat);
const problems=[],info={};
// Listed display-name corrections: the original name stays untouched in catalogue-original.json.
// An entry only excuses exactly this original -> corrected pair; any other difference still fails.
const RENAMES=new Map([[789,{from:'سورة الجمعة',to:'سورة الكهف يوم الجمعة'}]]);
const byId=new Map(led.map(l=>[l.n,l]));
if(led.length!==1000||new Set(led.map(l=>l.n)).size!==1000)problems.push('ledger must hold 1000 unique ids');
for(const l of led){const o=idx.get(l.n);if(!o)problems.push(`ledger id ${l.n} not in original catalogue`);else if(o.name!==l.name.replace(/^[●◐○]\s*/,'')&&!(RENAMES.has(l.n)&&RENAMES.get(l.n).from===o.name&&RENAMES.get(l.n).to===l.name.replace(/^[●◐○]\s*/,'')))problems.push(`ledger name differs from catalogue for ${l.n}`);}
const defIds=new Set(definitions.map(d=>d.id));
let ran=0;
for(const d of definitions){
  const l=byId.get(d.id);
  if(d.id<=1000){
    if(!l)continue;
    if(l.status!=='prototype')problems.push(`tool ${d.id} has an engine but ledger says ${l.status}`);
  }
  try{const out=run(d.id,Object.fromEntries(d.fields.map(([k,,ex])=>[k,ex])));if(!Array.isArray(out)||!out.length||out.some(s=>typeof s!=="string")||!out.some(s=>s.trim()))problems.push(`tool ${d.id} example output malformed`);else ran++;}
  catch(e){problems.push(`tool ${d.id} example run threw: ${e.message.slice(0,60)}`);}
}
for(const l of led)if(l.status==='prototype'&&!defIds.has(l.n))problems.push(`ledger says prototype with no engine definition: ${l.n}`);
info.ledgerPrototype=led.filter(l=>l.status==='prototype').length;
info.ledgerNotImplemented=led.filter(l=>l.status==='not_implemented').length;
info.definitions=definitions.length;
info.extrasOutsideTheThousand=definitions.filter(d=>d.id>1000).map(d=>d.id);
info.examplesRan=ran;
const sensDefs=definitions.filter(d=>d.id<=1000&&domainsFor(d.id,idx).length);
info.sensitiveWithEngine=sensDefs.length;
info.sensitiveNoticeCoverage=sensDefs.length&&sensDefs.every(d=>domainsFor(d.id,idx).length>0)?'all':'gap';
console.log(JSON.stringify({problems:problems.length,info},null,1));
if(problems.length){console.log(problems.slice(0,40).join('\n'));process.exit(1);}
