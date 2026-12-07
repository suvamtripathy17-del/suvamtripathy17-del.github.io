// ClubHQ AI proxy (Cloudflare Worker). Keeps the Anthropic API key off users' devices.
// Set a secret named ANTHROPIC_API_KEY in the Worker's Settings > Variables and Secrets.
// Only signed-in ClubHQ users can call it: every request must carry a Firebase ID token,
// which is verified here (Google's RS256 signature, project, issuer, expiry, email domain).
const ORIGIN = 'https://suvamtripathy17-del.github.io';
const PROJECT = 'clubhq-iimr';
const EMAIL_OK = /@(iimraipur\.ac\.in|demo\.clubhq\.app)$/i;
const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
// tier -> model and effort (reasoning depth). app.js currently sends no tier, so every feature uses 'quick' (Haiku).
const TIERS = {
  quick: { model: 'claude-haiku-5-5', effort: 'medium' },
  default: { model: 'claude-sonnet-5-5', effort: 'medium' },
  complex: { model: 'claude-sonnet-5-5', effort: 'high' }
};
const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type, authorization', 'Vary': 'Origin' };
const json = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { ...cors, 'content-type': 'application/json' } });

const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
let jwks = null, jwksExp = 0;
async function keys() {
  if (jwks && Date.now() < jwksExp) return jwks;
  const r = await fetch(JWKS_URL);
  if (!r.ok) throw new Error('jwks');
  const age = /max-age=(\d+)/.exec(r.headers.get('cache-control') || '');
  jwks = (await r.json()).keys; jwksExp = Date.now() + (age ? +age[1] : 3600) * 1000;
  return jwks;
}
// Returns the token's claims if it is a valid Firebase ID token for this project, else null.
export async function verifyIdToken(token, getKeys = keys, now = Date.now()) {
  const parts = (token || '').split('.');
  if (parts.length !== 3) return null;
  let h, p;
  try { h = JSON.parse(new TextDecoder().decode(b64u(parts[0]))); p = JSON.parse(new TextDecoder().decode(b64u(parts[1]))); } catch (e) { return null; }
  if (h.alg !== 'RS256' || !h.kid) return null;
  const jwk = (await getKeys()).find(k => k.kid === h.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
  const t = Math.floor(now / 1000);
  if (!ok || p.aud !== PROJECT || p.iss !== 'https://securetoken.google.com/' + PROJECT || !p.sub || !(p.exp > t) || !(p.iat <= t + 60)) return null;
  return p;
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
    if (req.headers.get('origin') !== ORIGIN) return json({ error: 'Not allowed' }, 403);
    let claims = null;
    try { claims = await verifyIdToken((req.headers.get('authorization') || '').replace(/^Bearer /, '')); } catch (e) { return json({ error: 'Sign-in check failed. Try again in a minute.' }, 503); }
    if (!claims) return json({ error: 'Sign in to ClubHQ first.' }, 401);
    if (!EMAIL_OK.test(claims.email || '')) return json({ error: 'Only IIM Raipur accounts can use the assistant.' }, 403);
    let body; try { body = await req.json(); } catch (e) { return json({ error: 'Bad request' }, 400); }
    const prompt = String(body.prompt || '').slice(0, 60000);
    if (!prompt) return json({ error: 'Empty prompt' }, 400);
    const tier = TIERS[body.tier] || TIERS.quick;
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      // max_tokens covers the model's thinking as well as its answer, so leave room for both.
      body: JSON.stringify({ model: tier.model, max_tokens: 8000, output_config: { effort: tier.effort }, metadata: { user_id: claims.sub }, messages: [{ role: 'user', content: prompt }] })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return json({ error: r.status === 429 || r.status === 529 ? 'The AI assistant is busy. Try again in a minute.' : (j.error && j.error.message) || 'AI error' }, 502);
    if (j.stop_reason === 'refusal') return json({ error: 'The assistant can’t help with that request. Try rephrasing it.' }, 422);
    let text = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    if (j.stop_reason === 'max_tokens') text += '\n\n[The reply was cut off because it was too long. Ask for a shorter version.]';
    return json({ text });
  }
};
