// Cloudflare Worker for ست البيت License Verification & Issuance (HMAC-SHA256)
// Required secret: npx wrangler secret put LICENSE_SECRET
// Required admin secret: npx wrangler secret put ADMIN_TOKEN

const BASE36_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

async function hmacSign(payload, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(payload)));
  // Encode first 8 bytes into 8 uppercase base36 chars (compact license token)
  let out = '';
  for (let i = 0; i < 8; i++) {
    out += BASE36_CHARS[sig[i] % 36];
  }
  return out;
}

function constantTimeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function randomTag() {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < bytes.length; i++) out += BASE36_CHARS[bytes[i] % 36];
  return out;
}

async function createLicenseKey(plan, cycle, secret, tag) {
  const p = String(plan).toUpperCase();
  const c = cycle === 'annual' ? 'YR' : 'LF';
  const t = tag ? String(tag).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) : randomTag();
  const payload = `SEB-${p}-${c}-${t}`;
  const sig = await hmacSign(payload, secret);
  return `${payload}-${sig}`;
}

async function verifyKey(raw, secret) {
  const code = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
  const m = code.match(/^SEB-(FULL|BRIDE|BUSINESS|STUDENT)-(YR|LF)-([A-Z0-9]{2,6})-([A-Z0-9]{8})$/);
  if (!m) return { valid: false, error: 'صيغة كود التفعيل غير صحيحة.' };
  const payload = `SEB-${m[1]}-${m[2]}-${m[3]}`;
  const expected = await hmacSign(payload, secret);
  if (!constantTimeEqual(m[4], expected)) {
    return { valid: false, error: 'كود التفعيل غير صالح.' };
  }
  return { valid: true, plan: m[1].toLowerCase(), cycle: m[2] === 'YR' ? 'annual' : 'once', normalized: code };
}

function json(data, status = 200, corsOrigin = '*') {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': corsOrigin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}

export default {
  async fetch(request, env) {
    const origin = env.ALLOWED_ORIGIN || '*';
    if (request.method === 'OPTIONS') return json({ ok: true }, 204, origin);
    const url = new URL(request.url);

    if (!env.LICENSE_SECRET) {
      return json({ valid: false, error: 'Worker secret LICENSE_SECRET is not configured.' }, 500, origin);
    }

    if (url.pathname === '/verify' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const result = await verifyKey(body.code, env.LICENSE_SECRET);
      if (!result.valid) return json(result, 400, origin);
      if (env.LICENSES) {
        const revoked = await env.LICENSES.get(`revoked:${result.normalized}`);
        if (revoked) return json({ valid: false, error: 'تم إلغاء هذا الكود.' }, 403, origin);
      }
      return json(result, 200, origin);
    }

    if (url.pathname === '/issue' && request.method === 'POST') {
      const auth = request.headers.get('Authorization') || '';
      if (!env.ADMIN_TOKEN || !constantTimeEqual(auth, `Bearer ${env.ADMIN_TOKEN}`)) {
        return json({ error: 'Unauthorized' }, 401, origin);
      }
      const body = await request.json().catch(() => ({}));
      const plan = ['full', 'bride', 'business', 'student'].includes(body.plan) ? body.plan : 'full';
      const cycle = body.cycle === 'annual' ? 'annual' : 'once';
      const key = await createLicenseKey(plan, cycle, env.LICENSE_SECRET, body.tag);
      if (env.LICENSES) {
        await env.LICENSES.put(`issued:${key}`, JSON.stringify({ plan, cycle, issuedAt: new Date().toISOString() }));
      }
      return json({ key, plan, cycle }, 200, origin);
    }

    return json({ ok: true, service: 'set-elbeit-license-worker' }, 200, origin);
  },
};
