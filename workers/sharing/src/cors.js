const PATHS = new Set(['/api/family-room', '/api/album', '/api/menu']);

export function allowedOrigin(request, frontend) {
  const origin = request.headers.get('Origin');
  if (!origin || origin === 'null') return '';
  if (frontend && origin === frontend) return origin;
  try {
    const url = new URL(origin);
    const host = request.headers.get('Host');
    const site = request.headers.get('Sec-Fetch-Site');
    if (origin === url.origin && ['https:', 'http:'].includes(url.protocol) && url.host === host && (site === 'same-origin' || site == null)) return origin;
  } catch {}
  return '';
}

export function corsHeaders(origin) {
  if (!origin) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Expose-Headers': 'X-Family-Room,X-Album,X-Menu',
    Vary: 'Origin',
  };
}

export function preflight(request, frontend) {
  const url = new URL(request.url);
  if (!PATHS.has(url.pathname) || request.method !== 'OPTIONS') return null;
  const origin = allowedOrigin(request, frontend);
  if (!origin || origin !== frontend) return new Response(null, { status: 403 });
  return new Response(null, {
    status: 204,
    headers: {
      ...corsHeaders(origin),
      'Access-Control-Allow-Methods': 'HEAD, POST',
      'Access-Control-Allow-Headers': 'Content-Type,X-Action,X-Key,X-Photo',
      'Access-Control-Max-Age': '600',
    },
  });
}

export function withCors(response, origin) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(corsHeaders(origin))) headers.set(key, value);
  return new Response(response.body, { status: response.status, headers });
}

export function clientIp(request) {
  return request.headers.get('CF-Connecting-IP') || 'local';
}
