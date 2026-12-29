import assert from 'node:assert/strict';
import {run} from '../src/tool-engine.mjs';
const calc=patch=>run(231,{start:'2024-01-31',asof:'2024-02-29',monthly:'٠٫١٥',months:'3',sent:'2024-01-31 | 0.10\n2024-02-29 | 0.20\n2024-03-01 | 20',...patch}).join(' ');
assert.match(calc(),/مطابق.*2024-03-31.*استبعدنا 1/);
assert.match(calc({sent:''}),/ينقص 0.3 /);
assert.match(calc({sent:'2024-02-01 | 0.15\n2024-02-01 | 0.15'}),/مطابق.*راجعي/);
assert.throws(()=>calc({monthly:'٠٫١٢٣'}));
for(let y=2024;y<2032;y++)for(let m=0;m<12;m++){
 const day=d=>d.toISOString().slice(0,10);
 const start=day(new Date(Date.UTC(y,m+1,0)));
 const due=new Date(Date.UTC(y,m+2,0));
 due.setUTCDate(Math.min(due.getUTCDate(),Number(start.slice(-2))));
 assert.ok(calc({start,asof:start,sent:''}).includes(day(due)));
}
console.log('Allowance checks passed');
