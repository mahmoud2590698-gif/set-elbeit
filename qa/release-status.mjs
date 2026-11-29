// Prints measured release status JSON: ledger counts + last recorded test totals.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
const root=new URL('..',import.meta.url).pathname;
const ledger=JSON.parse(fs.readFileSync(root+'implementation-ledger.json','utf8'));
const counts={};for(const t of ledger)counts[t.status]=(counts[t.status]||0)+1;
const head=execFileSync('git',['rev-parse','--short','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const branch=execFileSync('git',['branch','--show-current'],{cwd:root,encoding:'utf8'}).trim();
let recorded=null;
try{
  const tr=JSON.parse(fs.readFileSync(root+'test-results.json','utf8'));
  recorded={};
  if(tr.engine)recorded.engine={tests:tr.engine.tests,passed:tr.engine.passed};
  else if(tr.tests)recorded.engine={tests:tr.tests,passed:tr.passed};
  if(tr.drafts)recorded.drafts={tests:tr.drafts.tests,passed:tr.drafts.passed};
}catch{}
console.log(JSON.stringify({branch,head,counts,recorded},null,2));
