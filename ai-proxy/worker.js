// ClubHQ AI proxy (Cloudflare Worker). Keeps the Anthropic API key off users' devices.
// Set a secret named ANTHROPIC_API_KEY in the Worker's Settings > Variables and Secrets.
const ORIGIN = 'https://suvamtripathy17-del.github.io';
const MODELS = { quick: 'claude-haiku-5-5', default: 'claude-sonnet-5-5', complex: 'claude-sonnet-5-5' };
const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type, authorization' };
const json = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { ...cors, 'content-type': 'application/json' } });
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
    if (req.headers.get('origin') !== ORIGIN) return json({ error: 'Not allowed' }, 403);
    if (!(req.headers.get('authorization') || '').startsWith('Bearer ey')) return json({ error: 'Sign in to ClubHQ first.' }, 401);
    let body; try { body = await req.json(); } catch (e) { return json({ error: 'Bad request' }, 400); }
    const prompt = String(body.prompt || '').slice(0, 60000);
    if (!prompt) return json({ error: 'Empty prompt' }, 400);
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODELS[body.tier] || MODELS.quick, max_tokens: 1200, messages: [{ role: 'user', content: prompt }] })
    });
    const j = await r.json();
    if (!r.ok) return json({ error: (j.error && j.error.message) || 'AI error' }, 502);
    return json({ text: (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('') });
  }
};
