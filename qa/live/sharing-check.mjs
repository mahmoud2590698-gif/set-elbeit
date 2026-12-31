import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
const origin='https://mahmoud2590698-gif.github.io';
const api='https://set-elbeit-sharing.mahmoud2590698.workers.dev';
const expected=process.env.EXPECT_RELEASE;
if(expected) assert.match(expected,/^[a-f0-9]{40}$/);
const get=(url,opts={})=>fetch(url,{...opts,redirect:'error',signal:AbortSignal.timeout(12000)});
const cfg=await get(origin+'/set-elbeit/sharing.json');
assert.equal(cfg.status,200);
assert.equal((await cfg.json()).apiOrigin,api);
for(const path of ['family-room','menu','album']){
 const url=api+'/api/'+path;
 const headers={Origin:origin};
 const pre=await get(url,{method:'OPTIONS',headers:{...headers,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type,x-action,x-key,x-photo'}});
 assert.equal(pre.status,204);
 assert.equal(pre.headers.get('access-control-allow-origin'),origin);
 assert.match(pre.headers.get('access-control-allow-methods'),/\bPOST\b/);
 const allowed=pre.headers.get('access-control-allow-headers').toLowerCase().split(/,\s*/);
 for(const h of ['content-type','x-action','x-key','x-photo'])assert.ok(allowed.includes(h));
 for(let n=0;n<12;n++){
  const r=await get(url,{method:'HEAD',headers});
  assert.equal(r.status,204);
  assert.equal(r.headers.get('x-'+path),'1');
  assert.equal(r.headers.get('access-control-allow-origin'),origin);
  assert.ok(r.headers.get('access-control-expose-headers')?.toLowerCase().split(/,\s*/).includes('x-'+path));
  const release=r.headers.get('x-seb-release');
  if(!expected||release===expected){
   console.log(path,'ready',/^[a-f0-9]{40}$/.test(release||'')?release:'version unverified');
   break;
  }
  assert.ok(n<11,'Release not confirmed on '+path);
  await delay(5000);
 }
}
