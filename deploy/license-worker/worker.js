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
  return new Response(status === 204 ? null : JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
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

    const tracked = env.ORDER_MODE === 'tracked' || !!env.ORDERS;
    if (tracked && !env.ORDERS) return json({error:'Orders unavailable'},503,origin);
    if (url.pathname === '/verify' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const result = await verifyKey(body?.code, env.LICENSE_SECRET);
      if (!result.valid) return json(result, 400, origin);
      if (env.LICENSES) {
        const revoked = await env.LICENSES.get(`revoked:${result.normalized}`);
        if (revoked) return json({ valid: false, error: 'تم إلغاء هذا الكود.' }, 403, origin);
      }
      if (tracked) {
        const row=await env.ORDERS.prepare('SELECT refunded_at,expires_at FROM orders WHERE license=?').bind(result.normalized).first();
        if (!row || row.refunded_at || (row.expires_at && Date.now()>=row.expires_at))
          return json({valid:false,error:'الاشتراك غير متاح أو انتهت صلاحيته.'},403,origin);
        result.expiresAt=row.expires_at;
      }
      return json(result, 200, origin);
    }

    if (['/issue','/refund','/restore'].includes(url.pathname) && request.method === 'POST') {
      const auth = request.headers.get('Authorization') || '';
      if (!env.ADMIN_TOKEN || !constantTimeEqual(auth, `Bearer ${env.ADMIN_TOKEN}`)) {
        return json({ error: 'Unauthorized' }, 401, origin);
      }
      const body = await request.json().catch(() => ({}));
      const {plan,cycle,orderId,amountMinor,currency}=body||{};
      if(url.pathname==='/issue' && (!['full','bride','business','student'].includes(plan)||!['annual','once'].includes(cycle)))
        return json({error:'Invalid plan or cycle'},400,origin);
      if(tracked){
        if(typeof orderId!=='string'||!/^[A-Za-z0-9_.:-]{1,100}$/.test(orderId))return json({error:'Invalid order'},400,origin);
        const now=Date.now();
        // Called only by a trusted backend after confirming a settlement or a full refund.
        if(url.pathname==='/issue'){
          if(!Number.isSafeInteger(amountMinor)||amountMinor<=0||!['EGP','SAR','AED','KWD','BHD','OMR','QAR','USD'].includes(currency))
            return json({error:'Invalid amount or currency'},400,origin);
          const key=await createLicenseKey(plan,cycle,env.LICENSE_SECRET);
          const end=new Date(now);
          const month=end.getUTCMonth();
          end.setUTCFullYear(end.getUTCFullYear()+1);
          if(end.getUTCMonth()!==month)end.setUTCDate(0);
          await env.ORDERS.prepare('INSERT INTO orders(order_id,license,plan,cycle,amount_minor,currency,issued_at,expires_at) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(order_id) DO NOTHING')
            .bind(orderId,key,plan,cycle,amountMinor,currency,now,cycle==='annual'?end.getTime():null).run();
        }
        const row=await env.ORDERS.prepare('SELECT * FROM orders WHERE order_id=?').bind(orderId).first();
        if(!row)return json({error:'Order not found'},404,origin);
        if(url.pathname==='/refund'){
          if(amountMinor!==row.amount_minor||currency!==row.currency)return json({error:'Full refund mismatch'},409,origin);
          await env.ORDERS.prepare('UPDATE orders SET refunded_at=? WHERE order_id=? AND refunded_at IS NULL').bind(now,orderId).run();
          return json({revoked:true},200,origin);
        }
        if(url.pathname==='/issue' && (plan!==row.plan||cycle!==row.cycle||amountMinor!==row.amount_minor||currency!==row.currency))
          return json({error:'Order conflict'},409,origin);
        if(row.refunded_at||(row.expires_at&&now>=row.expires_at)||await env.LICENSES?.get('revoked:'+row.license))
          return json({error:'Order inactive'},403,origin);
        return json({key:row.license,plan:row.plan,cycle:row.cycle,expiresAt:row.expires_at},200,origin);
      }
      if(url.pathname!=='/issue'||orderId!==undefined)return json({error:'Order storage required'},503,origin);
      const key = await createLicenseKey(plan, cycle, env.LICENSE_SECRET, body.tag);
      if (env.LICENSES) {
        await env.LICENSES.put(`issued:${key}`, JSON.stringify({ plan, cycle, issuedAt: new Date().toISOString() }));
      }
      return json({ key, plan, cycle }, 200, origin);
    }

    if(url.pathname==='/'&&request.method==='GET')return json({ok:true,service:'set-elbeit-license-worker'},200,origin);
    return json({error:'Unknown operation'},404,origin);
  },
};
