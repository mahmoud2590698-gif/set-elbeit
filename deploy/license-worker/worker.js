// Cloudflare Worker for ست البيت License Verification & Payment Webhook Generation
// Deploy with: npx wrangler deploy (inside deploy/license-worker)

const SALT = 'SET-ELBEIT-2026-LICENSE-V1';

function signPayload(payload, secretSalt = SALT) {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const s = `${payload}|${secretSalt}`;
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(36).toUpperCase().padStart(4, '0').slice(-4);
  const part2 = (h2 >>> 0).toString(36).toUpperCase().padStart(4, '0').slice(-4);
  return `${part1}${part2}`;
}

function createLicenseKey(plan, cycle = 'once', tag = '2026') {
  const p = String(plan).toUpperCase();
  const c = cycle === 'annual' ? 'YR' : 'LF';
  const t = String(tag).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || '2026';
  const payload = `SEB-${p}-${c}-${t}`;
  return `${payload}-${signPayload(payload)}`;
}

function verifyKey(raw) {
  const code = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
  const m = code.match(/^SEB-(FULL|BRIDE|BUSINESS|STUDENT)-(YR|LF)-([A-Z0-9]{2,6})-([A-Z0-9]{8})$/);
  if (!m) return { valid: false, error: 'صيغة كود التفعيل غير صحيحة.' };
  const payload = `SEB-${m[1]}-${m[2]}-${m[3]}`;
  if (m[4] !== signPayload(payload)) return { valid: false, error: 'كود التفعيل غير صالح.' };
  return { valid: true, plan: m[1].toLowerCase(), cycle: m[2] === 'YR' ? 'annual' : 'once', normalized: code };
}

function json(data, status = 200, corsOrigin = '*') {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': corsOrigin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

export default {
  async fetch(request, env) {
    const origin = env.ALLOWED_ORIGIN || '*';
    if (request.method === 'OPTIONS') return json({ ok: true }, 204, origin);
    const url = new URL(request.url);

    if (url.pathname === '/verify' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const result = verifyKey(body.code);
      if (!result.valid) return json(result, 400, origin);
      if (env.LICENSES) {
        const revoked = await env.LICENSES.get(`revoked:${result.normalized}`);
        if (revoked) return json({ valid: false, error: 'تم إلغاء هذا الكود.' }, 403, origin);
      }
      return json(result, 200, origin);
    }

    if (url.pathname === '/issue' && request.method === 'POST') {
      const auth = request.headers.get('Authorization') || '';
      if (!env.ADMIN_TOKEN || auth !== `Bearer ${env.ADMIN_TOKEN}`) {
        return json({ error: 'Unauthorized' }, 401, origin);
      }
      const body = await request.json().catch(() => ({}));
      const plan = ['full', 'bride', 'business', 'student'].includes(body.plan) ? body.plan : 'full';
      const cycle = body.cycle === 'annual' ? 'annual' : 'once';
      const key = createLicenseKey(plan, cycle, body.tag || '2026');
      if (env.LICENSES) {
        await env.LICENSES.put(`issued:${key}`, JSON.stringify({ plan, cycle, issuedAt: new Date().toISOString() }));
      }
      return json({ key, plan, cycle }, 200, origin);
    }

    return json({ ok: true, service: 'set-elbeit-license-worker' }, 200, origin);
  },
};
