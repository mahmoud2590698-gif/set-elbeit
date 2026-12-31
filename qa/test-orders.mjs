import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import worker from '../deploy/license-worker/worker.js';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../deploy/license-worker/orders.sql',import.meta.url),'utf8'));
const env={LICENSE_SECRET:crypto.randomUUID(),ADMIN_TOKEN:crypto.randomUUID(),ORDER_MODE:'tracked',
 ORDERS:{prepare:sql=>({bind:(...args)=>({first:()=>db.prepare(sql).get(...args),run:()=>db.prepare(sql).run(...args)})})}};
async function call(path,body,status=200,admin=true,config=env){
 const headers={'Content-Type':'application/json'};
 if(admin)headers.Authorization='Bearer '+env.ADMIN_TOKEN;
 const r=await worker.fetch(new Request('https://test.invalid/'+path,{method:'POST',headers,body:JSON.stringify(body)}),config);
 assert.equal(r.status,status,path);
 assert.equal(r.headers.get('cache-control'),'no-store');
 return r.json();
}
const pre=await worker.fetch(new Request('https://test.invalid/verify',{method:'OPTIONS'}),env);
assert.equal(pre.status,204);
const order={orderId:'test-001',amountMinor:10125,currency:'KWD',plan:'full',cycle:'annual'};
for(const op of ['issue','refund','restore'])await call(op,order,401,false);
await call('issue',order,503,true,{...env,ORDERS:null});
for(const patch of [{amountMinor:1.5},{currency:'bad'},{plan:'other'},{cycle:'other'},{orderId:''}])
 await call('issue',{...order,...patch},400);
const issued=await Promise.all(Array.from({length:10},()=>call('issue',order)));
const code=issued[0].key;
assert.ok(issued.every(x=>x.key===code&&x.expiresAt===issued[0].expiresAt));
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM orders').get().n,1);
assert.equal((await call('verify',{code},200,false)).valid,true);
assert.ok((await call('restore',{orderId:order.orderId})).key===code);
await call('issue',{...order,plan:'bride'},409);
await call('refund',{...order,amountMinor:1},409);
await call('refund',{...order,currency:'EGP'},409);
await call('refund',{...order,orderId:'missing'},404);
await call('refund',order);
await call('refund',order);
await call('restore',order,403);
await call('issue',order,403);
await call('verify',{code},403,false);
const exp=await call('issue',{...order,orderId:'test-002'});
db.prepare('UPDATE orders SET expires_at=? WHERE order_id=?').run(Date.now()-1,'test-002');
await call('verify',{code:exp.key},403,false);
const once=await call('issue',{...order,orderId:'test-003',cycle:'once'});
assert.equal(once.expiresAt,null);
assert.equal((await call('verify',{code:once.key},200,false)).valid,true);
db.close();
console.log('Synthetic orders passed: retry, restore, conflict, refund, expiry, preflight and permissions');
