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

const daily=(remaining,days,precision)=>run(122,{remaining,days,precision});
assert.match(daily('١٠٫١٢٥',1)[1],/١٠٫١٢٥/);
assert.match(daily('100',6)[1],/2 يوم × ١٦٫٦٦، ثم 4 يوم × ١٦٫٦٧/);
assert.throws(()=>daily('1.125',1,'2'));
assert.throws(()=>daily('1.1234',1));
const read=s=>Number(s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[٬٫]/g,''));
let cases=0;
for(const digits of [2,3])for(let d=1;d<=60;d++)for(const units of [0,1,2,7,29,100,9999,10000,10125,12345678]){
  const line=daily((units/10**digits).toFixed(digits),d,String(digits))[1];
  const parts=[...line.matchAll(/(\d+) يوم × ([٠-٩٫٬]+)/g)];
  const today=read(line.match(/بالتساوي: ([٠-٩٫٬]+)/)[1]);
  assert.equal(today,Math.floor(units/d));
  assert.equal(parts.length?parts.reduce((sum,m)=>sum+Number(m[1])*read(m[2]),0):today*d,units);
  cases++;
}
console.log(cases,'exact daily totals');
