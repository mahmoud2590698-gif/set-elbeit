import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import jpeg from 'jpeg-js';

const port = 8799;
const base = 'http://127.0.0.1:' + port;
const origin = 'https://mahmoud2590698-gif.github.io';
const release='a'.repeat(40);
const child = spawn('npx', ['wrangler', 'dev', '--local', '--ip', '127.0.0.1', '--port', String(port), '--var', 'SEB_RELEASE:'+release], {
  cwd: new URL('.', import.meta.url),
  stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
  detached: true,
});
let log = '';
child.stdout.on('data', chunk => { log += chunk; });
child.stderr.on('data', chunk => { log += chunk; });

async function ready() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(base + '/api/family-room', { method: 'HEAD' });
      if (res.status === 204) return;
    } catch {}
    await delay(500);
  }
  throw new Error('wrangler dev did not start\n' + log.slice(-2000));
}

async function post(path, body, headers = {}) {
  return fetch(base + path, {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', ...headers },
    body: body instanceof Uint8Array ? body : JSON.stringify(body),
  });
}

let failed = false;
try {
  await ready();
  for (const path of ['/api/family-room', '/api/album', '/api/menu']) {
    const head = await fetch(base + path, { method: 'HEAD', headers: { Origin: origin } });
    assert.equal(head.status, 204);
    assert.equal(head.headers.get('x-seb-release'),release);
    assert.equal(head.headers.get('access-control-allow-origin'), origin);
    const bad = await fetch(base + path, { method: 'POST', headers: { Origin: 'https://example.org', 'Content-Type': 'application/json' }, body: '{}' });
    assert.equal(bad.status, 403);
    assert.equal(bad.headers.get('access-control-allow-origin'), null);
  }
  const preflight = await fetch(base + '/api/family-room', { method: 'OPTIONS', headers: { Origin: origin, 'Access-Control-Request-Method': 'POST' } });
  assert.equal(preflight.status, 204);

  const host = await (await post('/api/family-room', { id: 59, action: 'create', name: 'أ' })).json();
  const guest = await (await post('/api/family-room', { id: 59, action: 'join', code: host.code, name: 'ب' })).json();
  assert.equal((await post('/api/family-room', { id: 59, action: 'put', ...guest, subject: 'سكر', detail: 'ناقص' })).status, 200);
  const view = await (await post('/api/family-room', { id: 59, action: 'read', ...host })).json();
  assert.equal(view.rows[0].subject, 'سكر');
  assert.equal(view.people, 2);

  const other = await (await post('/api/family-room', {id:59,action:'create',name:'ثانية'})).json();
  const read = auth => post('/api/family-room', {id:59,action:'read',...auth});
  assert.deepEqual((await (await read(other)).json()).rows, []);
  for (const key of [other.key, [guest.key], 'constructor', '__proto__']) {
    assert.equal((await read({...host,key})).status,403);
  }
  for (const auth of [host,other]) {
    assert.equal((await post('/api/family-room',{id:59,action:'leave',...auth})).status,200);
    assert.equal((await read(auth)).status,404);
  }

  const album = await (await post('/api/album', {}, { 'X-Action': 'create', 'Content-Type': 'application/json' })).json();
  const listed = await (await post('/api/album', {}, { 'X-Action': 'list', 'X-Key': album.owner })).json();
  const photo = jpeg.encode({ width: 16, height: 16, data: Buffer.alloc(1024, 80) }, 90).data;
  const uploaded = await post('/api/album', photo, { 'X-Action': 'upload', 'X-Key': listed.invite, 'Content-Type': 'image/jpeg' });
  assert.equal(uploaded.status, 200);
  const after = await (await post('/api/album', {}, { 'X-Action': 'list', 'X-Key': album.owner })).json();
  assert.equal(after.ids.length, 1);

  const box = await (await post('/api/menu', { op: 'create', until: Date.now() + 2500, count: 2 })).json();
  assert.equal((await post('/api/menu', { op: 'submit', invite: box.invite, items: [2, 3] })).status, 200);
  assert.deepEqual((await (await post('/api/menu', { op: 'read', invite: box.invite, owner: box.owner })).json()).items, [2, 3]);
  await delay(3000);
  assert.equal((await post('/api/menu', { op: 'read', invite: box.invite, owner: box.owner })).status, 410);

  console.log(JSON.stringify({ sharingWorker: true, room: true, album: true, menu: true, expiry: true, cors: true }));
} catch (error) {
  failed = true;
  console.error(error);
} finally {
  try { process.kill(-child.pid, 'SIGTERM'); } catch { child.kill('SIGTERM'); }
  process.exit(failed ? 1 : 0);
}
