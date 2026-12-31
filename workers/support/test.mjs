import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import service from './worker/index.js';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('./drizzle/0000_desk.sql',import.meta.url),'utf8'));
const env={DESK_OWNER:'owner@example.test',DB:{prepare:q=>({bind:(...p)=>{const s=db.prepare(q);return {first:()=>s.get(...p),all:()=>({results:s.all(...p)}),run:()=>({meta:s.run(...p)})}}})}};
const origin='https://example.test',key='ST-'+'B'.repeat(32);
async function call(op,data={},admin=false,status=200,source=origin){
 const r=await service.fetch(new Request(origin+'/api',{method:'POST',headers:{origin:source,'content-type':'application/json',...(admin?{'oai-authenticated-user-id':'22','oai-authenticated-user-email':env.DESK_OWNER}:{})},body:JSON.stringify({op,...data})}),env);
 const result=await r.json();assert.equal(r.status,status,JSON.stringify(result));return result
}
const ticket={topic:'خطأ حسابي',tool:'المصروف',market:'مصر',experience:'توقفت قبل النتيجة',code:key,text:'تجربة فقط',consent:true};
await call('list',{},false,403);await call('open',ticket,false,403,'https://other.test');
await call('open',{...ticket,consent:false},false,400);await call('open',{...ticket,text:'123456789'},false,400);
const {id}=await call('open',ticket);
assert.equal((await call('open',ticket)).id,id);
await call('read',{code:'ST-'+'C'.repeat(32)},false,404);
const box=await call('list',{},true);assert.equal(box.rows.length,1);assert.ok(!('proof' in box.rows[0]));
assert.equal((await call('inspect',{id},true)).thread[0].text,ticket.text);
await call('reply',{id,text:'ممنوع',version:1},false,403);
await call('reply',{id,text:'اختاري الدقة',version:1},true);
assert.equal((await call('read',{code:key})).thread[1].text,'اختاري الدقة');
await call('follow',{code:key,text:'رد',version:1},false,409);
await call('follow',{code:key,text:'تم',version:2});
await call('close',{id,version:3},true);
assert.equal((await call('read',{code:key})).state,'مغلقة');
await call('erase',{code:key,version:4});await call('read',{code:key},false,404);
await call('open',ticket);db.exec('UPDATE tickets SET updated=1');await call('read',{code:key},false,404);assert.equal((await call('list',{},true)).rows.length,0);
const js=await service.fetch(new Request(origin+'/ui.js'),env);new Function(await js.text());
console.log('Ticket lifecycle, owner permissions, origin, retention, redaction and UI syntax passed');
