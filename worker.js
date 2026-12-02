// Cloudflare Worker: authenticated uploads to R2 + public reads.
// Bindings: BUCKET (R2). Vars: FIREBASE_API_KEY, ALLOWED_ORIGIN (e.g. https://you.github.io)
export default {
  async fetch(req, env) {
    const cors = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
      'Access-Control-Allow-Methods': 'GET,PUT,OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization,Content-Type'
    };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(req.url);

    if (req.method === 'PUT' && url.pathname.startsWith('/upload/')) {
      const key = decodeURIComponent(url.pathname.slice(8));
      const token = (req.headers.get('Authorization') || '').replace('Bearer ', '');
      const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${env.FIREBASE_API_KEY}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: token })
      });
      if (!r.ok) return new Response('Unauthorized', { status: 401, headers: cors });
      const uid = (await r.json()).users?.[0]?.localId;
      if (!uid || !key.startsWith(uid + '/') || key.includes('..')) return new Response('Forbidden', { status: 403, headers: cors });
      const type = req.headers.get('Content-Type') || '';
      if (!type.startsWith('image/')) return new Response('Images only', { status: 415, headers: cors });
      if (+req.headers.get('Content-Length') > 10e6) return new Response('Too large', { status: 413, headers: cors });
      await env.BUCKET.put(key, req.body, { httpMetadata: { contentType: type } });
      return new Response('ok', { headers: cors });
    }

    if (req.method === 'GET' && url.pathname.startsWith('/file/')) {
      const obj = await env.BUCKET.get(decodeURIComponent(url.pathname.slice(6)));
      if (!obj) return new Response('Not found', { status: 404, headers: cors });
      return new Response(obj.body, { headers: { ...cors, 'Content-Type': obj.httpMetadata?.contentType || 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' } });
    }
    return new Response('Not found', { status: 404, headers: cors });
  }
};
