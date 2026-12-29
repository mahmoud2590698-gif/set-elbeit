import {appServer} from '../deploy/server.mjs';
import assert from 'node:assert/strict';
const s=appServer();
await new Promise(r=>s.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+s.address().port;
try{
 for(const path of ['/package.json','/src/main.tsx','/deploy/server.mjs','/api/missing','/.git/config','/%2e%2e%2fpackage.json']){
  assert.equal((await fetch(base+path)).status,404);
 }
 for(const path of ['/','/sw.js','/manifest.webmanifest']){
  const r=await fetch(base+path);
  assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-cache');
 }
 for(const path of ['/api/album','/api/family-room','/api/menu']){
  assert.equal((await fetch(base+path,{method:'HEAD'})).status,204);
  assert.equal((await fetch(base+path,{method:'POST',headers:{origin:'https://example.org'}})).status,403);
 }
 console.log('Standalone smoke passed');
}finally{s.close()}
