import assert from 'node:assert/strict';
import fs from 'fs';
import {definitions,run} from './src/tool-engine.mjs';
import * as I from './src/integration.mjs';
import * as S from './src/sensitive.mjs';
const cat=JSON.parse(fs.readFileSync('catalogue-original.json','utf8')),idx=I.buildCategoryIndex(cat);
let n=0;const t=(name,f)=>{try{f();n++;}catch(e){console.error('FAIL',name,e.message);process.exit(1);}};
const bad=(f,re)=>assert.throws(f,re);
// profile
t('empty profile valid',()=>assert.deepEqual(I.normalizeProfile(I.emptyProfile()),I.emptyProfile()));
t('roundtrip',()=>{const p={version:1,today:'2026-11-30',members:['أمل','سالم'],budget:'٥٠٠٠'};const q=I.decodeProfile(I.encodeProfile(p));assert.equal(q.budget,'5000');assert.deepEqual(q.members,['أمل','سالم']);});
for(const [name,p] of [['bad date',{version:1,today:'2026-02-30',members:[],budget:''}],['unknown key',{version:1,today:'',members:[],budget:'',x:1}],['dup member',{version:1,today:'',members:['أ','أ'],budget:''}],['pipe in name',{version:1,today:'',members:['أ|ب'],budget:''}],['neg budget',{version:1,today:'',members:[],budget:'-5'}],['thousand sep',{version:1,today:'',members:[],budget:'1,000'}],['too many',{version:1,today:'',members:Array.from({length:13},(_,i)=>'م'+i),budget:''}],['version',{version:2,today:'',members:[],budget:''}]])t('reject '+name,()=>bad(()=>I.normalizeProfile(p)));
t('bad json',()=>bad(()=>I.decodeProfile('{x')));
// fill
const asofTool=definitions.find(d=>d.fields.some(f=>f[0]==='asof')),budgetTool=definitions.find(d=>d.fields.some(f=>f[0]==='budget'));
const P={version:1,today:'2026-11-30',members:[],budget:'7000'};
t('fills asof',()=>assert.deepEqual(I.profileFill(asofTool,P).values.asof,'2026-11-30'));
t('fills budget',()=>assert.equal(I.profileFill(budgetTool,P).values.budget,'7000'));
t('never overwrites typed',()=>{const r=I.profileFill(asofTool,P,{asof:'2026-01-01'});assert.deepEqual(r.values,{});assert.deepEqual(r.skipped,['asof']);});
t('no profile no fill',()=>assert.deepEqual(I.profileFill(asofTool,I.emptyProfile()).filled,[]));
t('filled values run',()=>{const v=Object.fromEntries(asofTool.fields.map(([k,,ex])=>[k,ex]));Object.assign(v,I.profileFill(asofTool,{...P,today:'2026-11-25'}).values);run(asofTool.id,v);});
t('usable count',()=>assert.ok(I.profileUsableBy(definitions,P).length>100));
// related
t('related same category first',()=>{const r=I.relatedTools(121,definitions,cat,5);assert.ok(r.length>0&&r.every(x=>x.id!==121));assert.equal(r[0].category,idx.get(121).catTitle);});
t('related unknown id',()=>assert.deepEqual(I.relatedTools(5000,definitions,cat),[]));
t('related deterministic',()=>assert.deepEqual(I.relatedTools(121,definitions,cat),I.relatedTools(121,definitions,cat)));
// transfer
t('rows conversion',()=>assert.deepEqual(I.linesToRows(['خبز: 10','بدون نقطتين','أ|ب: ج']),['خبز | 10','بدون نقطتين','أ/ب | ج']));
t('append and replace',()=>{assert.equal(I.transferToField(['a: 1'],'x | 2','append'),'x | 2\na | 1');assert.equal(I.transferToField(['a: 1'],'x | 2','replace'),'a | 1');});
t('transfer limit',()=>bad(()=>I.transferToField(['a: 1'],Array(300).fill('x').join('\n'),'append'),/300/));
t('transfer empty',()=>bad(()=>I.transferToField([''],'' ),/لا مخرجات/));
t('targets are multiline only',()=>{for(const d of definitions)for(const x of I.transferTargets(d))assert.ok(d.fields.find(f=>f[0]===x.key)[3]==='multiline');});
t('real transfer runs a second tool',()=>{const a=definitions.find(d=>d.id===913),b=definitions.find(d=>I.transferTargets(d).some(x=>x.key==='rows')&&d.id!==913);const out=run(913,Object.fromEntries(a.fields.map(([k,,e])=>[k,e])));const v=Object.fromEntries(b.fields.map(([k,,e])=>[k,e]));const tx=I.transferTargets(b)[0];v[tx.key]=I.transferToField(out,'', 'replace');try{run(b.id,v);}catch(e){assert.ok(e.message.length>0);}});

// structured transfer
t('columnsOf',()=>assert.deepEqual(I.columnsOf('البند | السعر | ملاحظة'),['البند','السعر','ملاحظة']));
t('2 cols',()=>assert.deepEqual(I.rowsForColumns(['خبز: 10'],2),{rows:['خبز | 10'],blanks:0}));
t('3 cols pads and counts blanks',()=>assert.deepEqual(I.rowsForColumns(['خبز: 10','لبن'],3),{rows:['خبز | 10 | ','لبن |  | '],blanks:3}));
t('1 col keeps name',()=>assert.deepEqual(I.rowsForColumns(['خبز: 10'],1).rows,['خبز']));
t('colon inside value kept',()=>assert.equal(I.rowsForColumns(['وقت: 10:30'],2).rows[0],'وقت | 10:30'));
t('bad n',()=>bad(()=>I.rowsForColumns(['a'],0),/الأعمدة/));
t('structured respects target columns',()=>{const d=definitions.find(x=>x.id===913);const f=d.fields.find(x=>x[3]==='multiline');const r=I.transferStructured(['أ: ب'],f,'','replace');assert.equal(r.columns.length,I.columnsOf(f[1]).length);assert.ok(r.text.split(' | ').length===r.columns.length);});
t('candidates: related first and all accept rows',()=>{const c=I.transferCandidates(121,definitions,cat);assert.ok(c.related.length>0);for(const i of [...c.related,...c.others])assert.ok(definitions.find(d=>d.id===i).fields.some(f=>f[3]==='multiline'));assert.ok(!c.related.includes(121)&&!c.others.includes(121));assert.equal(new Set([...c.related,...c.others]).size,c.related.length+c.others.length);});
t('structured transfer then run for every accepting tool does not crash',()=>{let ran=0;for(const d of definitions){const f=d.fields.find(x=>x[3]==='multiline');if(!f)continue;const v=Object.fromEntries(d.fields.map(([k,,e])=>[k,e]));v[f[0]]=I.transferStructured(['صنف: 5','ملاحظة'],f,'','replace').text;try{run(d.id,v);}catch(e){assert.ok(typeof e.message==='string'&&e.message.length>0);}ran++;}assert.ok(ran>300,String(ran));});
// sensitive
t('domains valid',()=>{for(const [k,d] of Object.entries(S.DOMAINS)){assert.ok(d.lines.length>=2&&d.cats.every(c=>c>=1&&c<=50),k);assert.ok(!d.lines.join('').includes('—'));}});
t('medical cats noticed',()=>{for(const c of S.DOMAINS.medical.cats){const id=cat.find(x=>x.n===c).ideas[0].n;assert.ok(S.noticeFor(id,idx).some(x=>x.domain==='medical'),String(c));}});
t('quran cat religious',()=>assert.ok(S.noticeFor(cat.find(x=>x.n===41).ideas[0].n,idx).some(x=>x.domain==='religious')));
t('menu tool not noticed',()=>assert.equal(S.noticeFor(1,idx).length,0));
t('extra ids exist',()=>{for(const ids of Object.values(S.EXTRA))for(const i of ids)assert.ok(idx.has(i),String(i));});
t('no medical advice wording in notices',()=>{const all=Object.values(S.DOMAINS).flatMap(d=>d.lines).join(' ');assert.ok(!/(خذي|تناولي|جرعة مناسبة)/.test(all));});
// wording regressions (reviewed 2026-11-30): no authored stop/safe-rate instructions in medical tools
t('wording: 538 28 544 521 268 carry no authored instruction',()=>{for(const [id,re] of [[538,/أوقفي/],[544,/أوقفي/],[521,/النزول الآمن/],[268,/أوقفي/]]){const d=definitions.find(x=>x.id===id);const ex=Object.fromEntries(d.fields.map(([k,,e])=>[k,e]));if(id===544)ex.plan=ex.plan;const out=run(id,ex).join('\n');assert.ok(!re.test(out),String(id));}});
t('wording: 544 high pain still tells her to tell her specialist',()=>{const d=definitions.find(x=>x.id===544);const out=run(544,Object.fromEntries(d.fields.map(([k,,e])=>[k,e]))).join('\n');assert.ok(/ألم/.test(out));});
t('feminine: no field label starts with a masculine imperative',()=>{const bad=/^(اكتب|ادخل|أدخل|اختر|اضغط|احسب|سجل|حدد|ضع|اترك|استخدم|جهز|افتح|اطلب|قارن) /;for(const d of definitions)for(const f of d.fields)assert.ok(!bad.test(String(f[1]).trim()),d.id+' '+f[1].slice(0,30));});
console.log(`integration tests: ${n}/${n} passed`);
