import { RoomDO } from './room.js';
import { AlbumDO } from './album.js';
import { MenuDO } from './menu.js';
import { RegistryDO } from './registry.js';
import { LimitDO } from './limit.js';
import { allowedOrigin, clientIp, preflight, withCors } from './cors.js';

export { RoomDO, AlbumDO, MenuDO, RegistryDO, LimitDO };

const json = (status, data = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

function token() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function readBody(request, max) {
  const buf = new Uint8Array(await request.arrayBuffer());
  if (buf.byteLength > max) { const err = new Error('too large'); err.status = 413; throw err; }
  return buf;
}

async function limited(env, request, name, max) {
  const ip = clientIp(request);
  return env.LIMITS.getByName(name + ':' + ip).hit(max, 60000);
}

export default {
  async fetch(request, env) {
    const frontend = env.SEB_FRONTEND_ORIGIN || '';
    const early = preflight(request, frontend);
    if (early) return early;
    const url = new URL(request.url);
    const origin = allowedOrigin(request, frontend);
    const reply = response => {
      if (request.method === 'HEAD' && /^[a-f0-9]{40}$/.test(env.SEB_RELEASE || '')) {
        response.headers.set('X-SEB-Release', env.SEB_RELEASE);
      }
      return withCors(response, origin === frontend ? origin : '');
    };

    if (url.pathname === '/api/family-room') {
      if (request.method === 'HEAD') return reply(new Response(null, { status: 204, headers: { 'X-Family-Room': '1', 'Cache-Control': 'no-store', 'Content-Type': 'application/json' } }));
      try {
        if (request.method !== 'POST' || request.headers.get('Content-Type') !== 'application/json' || !origin) return reply(json(403));
        if (!(await limited(env, request, 'room', 900))) return reply(json(429));
        const body = JSON.parse(new TextDecoder().decode(await readBody(request, 5000)));
        if (body.action === 'create') {
          const registry = env.REGISTRY.getByName('global');
          if (!(await registry.reserve('rooms', 64))) return reply(json(429));
          const code = token();
          try {
            const created = await env.ROOMS.getByName(code).create(body.id, body.name, code);
            return reply(json(200, created));
          } catch (error) {
            await registry.release('rooms');
            return reply(json(error.status || 400));
          }
        }
        if (typeof body.code !== 'string' || body.code.length !== 48) return reply(json(400));
        try {
          const result = await env.ROOMS.getByName(body.code).act(body);
          return reply(json(result.status, result.data || {}));
        } catch (error) {
          return reply(json(error.status || 400));
        }
      } catch (error) {
        return reply(json(error.status || 400));
      }
    }

    if (url.pathname === '/api/menu') {
      if (request.method === 'HEAD') return reply(new Response(null, { status: 204, headers: { 'X-Menu': '1', 'Cache-Control': 'no-store', 'Content-Type': 'application/json' } }));
      try {
        if (request.method !== 'POST' || request.headers.get('Content-Type') !== 'application/json' || !origin) return reply(json(403));
        if (!(await limited(env, request, 'menu', 300))) return reply(json(429));
        const body = JSON.parse(new TextDecoder().decode(await readBody(request, 2048)));
        if (body.op === 'create') {
          const now = Date.now();
          if (!Number.isInteger(body.until) || body.until <= now || body.until > now + 7 * 86400000 || !Number.isInteger(body.count) || body.count < 1 || body.count > 30) return reply(json(400));
          const registry = env.REGISTRY.getByName('global');
          if (!(await registry.reserve('menus', 4096))) return reply(json(429));
          const invite = token(), owner = token();
          await env.MENUS.getByName(invite).create(owner, body.count, body.until);
          return reply(json(200, { owner, invite }));
        }
        if (typeof body.invite !== 'string' || body.invite.length !== 48) return reply(json(410));
        const result = await env.MENUS.getByName(body.invite).act(body);
        return reply(json(result.status, result.data || {}));
      } catch (error) {
        return reply(json(error.status || 400));
      }
    }

    if (url.pathname === '/api/album') {
      if (request.method === 'HEAD') return reply(new Response(null, { status: 204, headers: { 'X-Album': '1', 'Cache-Control': 'no-store', 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff' } }));
      try {
        if (request.method !== 'POST' || !origin) return reply(json(403));
        if (!(await limited(env, request, 'album', 180))) return reply(json(429));
        const op = request.headers.get('X-Action');
        const secret = request.headers.get('X-Key') || '';
        const registry = env.REGISTRY.getByName('global');
        if (op === 'create') {
          if (!(await registry.reserve('albums', 32))) return reply(json(429));
          const owner = token(), invite = token();
          await env.ALBUMS.getByName(owner).create(owner, invite);
          await registry.mapInvite(invite, owner);
          return reply(json(200, { owner }));
        }
        if (op === 'upload') {
          if (request.headers.get('Content-Type') !== 'image/jpeg') return reply(json(415));
          const owner = await registry.ownerForInvite(secret);
          if (!owner) return reply(json(410));
          const bytes = await readBody(request, 2 * 1024 * 1024);
          const result = await env.ALBUMS.getByName(owner).upload(bytes);
          return reply(json(result.status, result.data || {}));
        }
        if (secret.length !== 48) return reply(json(410));
        const result = await env.ALBUMS.getByName(secret).ownerAction(op, request.headers.get('X-Photo') || '');
        if (result.zip) return reply(new Response(result.zip, { status: 200, headers: { 'Content-Type': 'application/zip', 'Cache-Control': 'no-store' } }));
        if (result.jpeg) return reply(new Response(result.jpeg, { status: 200, headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-store' } }));
        return reply(json(result.status, result.data || {}));
      } catch (error) {
        return reply(json(error.status || 400));
      }
    }

    return new Response('Not found', { status: 404 });
  },
};
