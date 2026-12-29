// Check the exact build on a loopback server. Never publish or contact customers.
import {relative,join,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {appServer} from '../deploy/server.mjs';
import {readFile,readdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url);
const dist=new URL('dist/',root);
const status=JSON.parse(execFileSync(process.execPath,['qa/release-status.mjs'],{cwd:root,encoding:'utf8'}));
const {tested,open,partial,external,trackedGaps}=status;
assert.equal(tested+open+partial+external,trackedGaps);
for(const k of ['duplicateIds','ledgerPrototypeWithoutEngine','engineWithoutLedgerPrototype'])assert.deepEqual(status[k],[],k);
const app=appServer();
await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+app.address().port;
try{
 const worker=await readFile(new URL('sw.js',dist),'utf8');
 assert.doesNotMatch(worker,/\/\* (REVISION|BUILT_ASSETS|RUNTIME_ASSETS) \*\//);
 const html=await readFile(new URL('index.html',dist),'utf8');
 assert.doesNotMatch(html,/(?:src|href)=["']\//);
 assert.match(html,/og:locale" content="ar_EG"/);
 const missing=await readFile(new URL('404.html',dist),'utf8');
 assert.match(missing,/location\.replace/);
 const files=(await readdir(dist,{recursive:true,withFileTypes:true})).filter(f=>f.isFile());
 let audio=0;
 for(const entry of files){
  const path=join(entry.parentPath,entry.name);
  const url=relative(fileURLToPath(dist),path).split(sep).join('/');
  const r=await fetch(base+'/'+url);
  assert.equal(r.status,200,url);
  assert.ok(Buffer.from(await r.arrayBuffer()).equals(await readFile(path)),url);
  if(url.startsWith('assets/')&&/\.(js|css)$/.test(url))assert.ok(worker.includes('"./'+url+'"'),url);
  if(url.endsWith('.mp3'))assert.ok(worker.includes('"./'+url+'"'),url+' precache');
  if(url.startsWith('ocr-v7.0.0-1/'))assert.ok(worker.includes('"./'+url+'"'),url+' runtime');
  if(url.endsWith('.mp3')){audio++;assert.equal(r.headers.get('content-type'),'audio/mpeg')}
 }
 assert.ok(audio>=2);
 for(const [endpoint,header] of [['album','X-Album'],['menu','X-Menu'],['family-room','X-Family-Room']]){
  const r=await fetch(base+'/api/'+endpoint,{method:'HEAD'});
  assert.equal(r.status,204);assert.equal(r.headers.get(header),'1');
  assert.equal(r.headers.get('cache-control'),'no-store');
 }
 console.log(JSON.stringify({localFilesVerified:files.length,audio,services:3,trackedGaps,tested,partial,open,external,needsServer:status.needsRoomHost,checkoutDisabled:status.checkoutDisabledInSource,publicDeploymentChecked:false}));
}finally{app.closeAllConnections();app.close()}
