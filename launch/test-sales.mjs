import {offer,advance,startInvite,current,clearInvite,day,line} from '../src/shell/campaign.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('./Sales.html',import.meta.url),'utf8');
const [logic,ui]=[...html.matchAll(/<script>([^]*?)<\/script>/g)].map(m=>m[1]);
new vm.Script(ui);
const {parse,evaluateRow,header}=vm.runInNewContext(logic+';({parse,evaluateRow,header})');
assert.equal(header,readFileSync(new URL('./Cohorts.csv',import.meta.url),'utf8').trim());
const [row]=parse(header+'\r\n2027-01-04,مصر,EGP,فيسبوك,A,السوق,2500,110,40,32,30,10,3,14,10,500,50,30,20,100,200,150,لا,مدير,2027-01-12,"مثال, اختبار"');
const calc=changes=>evaluateRow(Object.assign([...row],changes));
assert.equal(calc({}).net,-5000);
assert.equal(calc({}).cac,2000);
assert.equal(calc({14:'0'}).cac,null);
assert.match(calc({22:'نعم'}).action,/حرج/);
assert.match(calc({11:'8'}).action,/العودة/);
assert.match(calc({12:'7'}).action,/ناقصة/);
assert.equal(calc({15:''}).net,null);
assert.equal(calc({2:'KWD',15:'٥٠٠٫١٢٥'}).net,-49875);
assert.throws(()=>calc({15:'1.123'}));
assert.throws(()=>calc({9:'41'}));
assert.match(calc({21:'1'}).action,/ثانية/);
assert.match(calc({7:'0'}).action,/الرابط/);
console.log('Sales checks passed');

const {campaign,socialHeader}=vm.runInNewContext(logic+';({campaign,socialHeader})');
assert.equal(socialHeader,readFileSync(new URL('./Social-Log.csv',import.meta.url),'utf8').trim());
const start='2027-01-04T18:00',ids=new Set();
for(const country of ['EG','SA','AE','KW','QA','BH','OM']){
 for(const platform of ['FB','TT','IG']){
  for(const [task,route] of Object.entries({S:'tool/82',D:'tool/122',M:'tool/1',R:'ramadan'})){
   for(const variant of ['A','B']){
    const c=campaign(country,platform,task,variant,start);
    ids.add(c.id);
    assert.equal(c.landing,"https://mahmoud2590698-gif.github.io/set-elbeit/#/try/"+c.id);
    assert.equal(offer(c.id).route,"#/"+route);
    assert.equal(offer(c.id).head,c.message.split("\n")[0]);
    assert.equal(offer(c.id).art,c.file.replace(".png",".webp"));
    if(task==='D')assert.ok(c.message.includes(['BH','KW','OM'].includes(country)?'٣ خانات':'خانتان'));
    assert.equal(c.link,'https://mahmoud2590698-gif.github.io/set-elbeit/#/'+route);
    assert.ok(c.message.includes(c.landing));
    assert.equal(c.times.join('|'),'2027-01-05 18:00|2027-01-07 18:00|2027-01-11 18:00');
    const [entry]=parse('\ufeff'+c.cohort);
    assert.equal(entry[4],c.id);
    assert.equal(evaluateRow(entry).net,null);
    assert.equal(entry[24],'2027-01-11');
    const rows=c.social.split('\n').slice(1);
    assert.equal(rows.length,2);
    rows.forEach((r,i)=>{
     const cols=r.split(',');
     assert.equal(cols.length,18);
     assert.equal(cols[3],c.id);
     assert.equal(cols[5],c.landing);
     assert.equal(+cols[6],[24,72][i]);
    });
   }
  }
 }
}
assert.equal(ids.size,168);
for(const bad of ['2027-01-03T23:59','2027-01-18T00:00',''])assert.throws(()=>campaign('EG','FB','S','A',bad));
assert.throws(()=>campaign('SA','IG','Z','A',start));
assert.throws(()=>calc({11:'31',12:''}));
assert.match(calc({15:''}).action,/استكملي/);
assert.match(calc({14:'',21:'1'}).action,/استكملي/);
assert.equal(calc({}).values['مشترون للتعادل بنفس المتوسطات'],15);
assert.equal(calc({20:'300'}).values['مشترون للتعادل بنفس المتوسطات'],'غير محسوب');
console.log(ids.size,'campaigns passed');

// Exercise UI handlers without a browser or clipboard permission.
const elements={},downloads=[],blobs=[];
function node(tag=''){
 return {tag,value:'',children:[],removeAttribute(key){delete this[key]},append(child){this.children.push(child)},
 replaceChildren(){this.children=[]},select(){this.selected=true},
 click(){if(this.tag==='a')downloads.push(this.download)}};
}
for(const [,id] of html.matchAll(/ id="([^"]+)"/g))elements[id]=node();
Object.assign(elements.start,{value:start});
for(const [id,value] of Object.entries({country:'EG',channel:'FB',task:'S',variant:'A'}))elements[id].value=value;
const document={createElement:node,getElementById:id=>elements[id]};
vm.runInNewContext(logic+'\n'+ui,{document,Blob,navigator:{},URL:{createObjectURL:b=>{blobs.push(b);return 'blob:test'},revokeObjectURL(){}},setTimeout:fn=>fn()});
assert.equal(elements.country.children.length,7);
assert.equal(elements.copy.disabled,true);
assert.ok(elements.checklink.href.endsWith('#/tool/82'));
for(const target of [elements.tested,elements.reply,elements.safe]){
 assert.equal(elements.copy.disabled,true);
 target.checked=true;
 elements.prep.oninput({target});
}
assert.equal(elements.copy.disabled,false);
await elements.copy.onclick();
assert.ok(elements.message.selected);
elements.cohort.onclick();
elements.social.onclick();
assert.equal(downloads.length,2);
assert.equal(parse(await blobs[0].text())[0][4],'EG-FB-S-A');
assert.ok((await blobs[1].text()).includes('EG-FB-S-A'));
elements.task.value='D';
elements.prep.oninput({target:elements.task});
assert.ok(elements.copy.disabled);
assert.ok(elements.checklink.href.endsWith('#/tool/122'));
assert.equal(elements.reply.checked,false);
assert.ok(elements.desk.href.endsWith('/desk?route=EG-FB-D'));
elements.start.value='';
elements.prep.oninput();
assert.equal(elements.copy.disabled,true);
assert.equal(elements.social.onclick,null);
assert.ok(!elements.desk.href);
assert.equal(elements.message.value,'');
elements.demo.onclick();
assert.equal(elements.cards.children.length,1);
elements.clear.onclick();
assert.equal(elements.cards.children.length,0);
console.log('UI handler checks passed');

const checksFile=readFileSync(new URL('./Channel-Checks.csv',import.meta.url),'utf8').trim().split(/\r?\n/);
assert.equal(checksFile.length,85);
const codes=new Set();
for(const line of checksFile.slice(1)){
 const cols=line.split(',');
 assert.equal(cols.length,18);
 const [country,platform,task]=cols[3].split('-');
 const c=campaign(country,platform,task,'A',start);
 assert.equal(c.link,cols[4]);
 assert.ok(ids.has(cols[3]+'-A'));
 assert.equal(cols[17],'معلّق');
 codes.add(cols[3]);
}
assert.equal(codes.size,84);
console.log('84 channel checks mapped to campaign links');

const {summaries}=vm.runInNewContext(logic+';({summaries})');
const data=new Map();
globalThis.localStorage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k),removeItem:k=>data.delete(k)};
const today='2027-01-04';
assert.equal(day(new Date('2027-01-03T22:10Z')),today);
assert.equal(offer('SA-IG-S-C'),null);
assert.equal(offer('SA-IG-S-A/../../'),null);
assert.equal(startInvite('EG-FB-M-B',false,today),null);
assert.equal(data.size,0);
for(const id of ids){
 const {route,art}=offer(id);
 assert.ok(readFileSync(new URL('../public/campaign/'+art,import.meta.url)).length>100);
 const first=startInvite(id,true,today);
 const ref=first.ref;
 assert.equal(startInvite(id,true,today).ref,ref);
 assert.equal(advance(ref,'#/other','open',today),null);
 assert.equal(advance(ref,route,'finish',today).step,1);
 const opened=advance(ref,route,'open',today);
 assert.equal(opened.step,2);
 const result=advance(ref,route,'result',today);
 assert.equal(result.step,3);
 assert.equal(advance(ref,route,'finish',today).step,4);
 assert.equal(advance(ref,route,'open',today).back,false);
 const last=advance(ref,route,'open','2027-01-11');
 assert.equal(last.back,true);
 const lines=[last,result,first,opened,last].map(line).join('\n');
 assert.equal(summaries(lines)[0][1].join(','),'1,1,1,1,1');
 assert.equal(current('2027-01-12'),null);
 assert.equal(advance(ref,route,'open','2027-01-12'),null);
}
assert.throws(()=>summaries('SEB1|invalid'));
assert.throws(()=>summaries('SEB1|EG-FB-S-A|2027-02-31|1111111111111111|3|0'));
assert.throws(()=>summaries('<script>alert(1)'));
localStorage.setItem=()=>{throw Error('blocked')};
assert.equal(startInvite('EG-FB-D-A',true,today),null);
assert.ok(clearInvite());
console.log('Invite opt-in, lifecycle, seven-day window, import and deduplication passed');

