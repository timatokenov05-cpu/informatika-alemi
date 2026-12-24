/* Шектеулер мен шығын есебі. Upstash Redis қосылса, есеп барлық серверлерге ортақ әрі тұрақты.
   Redis болмаса, есеп әр сервер данасының жадында ғана жүреді (жұмсақ шектеу). */
const URL_ = () => process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
const TOK = () => process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
const mem = new Map();
export const shared = () => !!(URL_() && TOK());
const day = () => new Date().toISOString().slice(0, 10);
const num = (k, d) => { const v = Number(process.env[k]); return Number.isFinite(v) && v > 0 ? v : d; };

async function redis(cmds) {
  const r = await fetch(URL_().replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { Authorization: `Bearer ${TOK()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds), signal: AbortSignal.timeout(3000) });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).map(x => x.result);
}
function memAdd(key, by, ttl) {
  const now = Date.now(); let e = mem.get(key);
  if (!e || e.exp < now) { e = { v: 0, exp: now + ttl * 1000 }; mem.set(key, e); }
  e.v += by; if (mem.size > 5000) for (const [k, x] of mem) if (x.exp < now) mem.delete(k);
  return e.v;
}
async function add(key, by, ttl) {
  if (shared()) { try { return Number((await redis([['INCRBY', key, by], ['EXPIRE', key, ttl]]))[0]); } catch (e) { console.error('limits', e.message); } }
  return memAdd(key, by, ttl);
}
async function get(keys) {
  if (shared()) { try { return (await redis([['MGET', ...keys]]))[0].map(v => Number(v) || 0); } catch (e) { console.error('limits', e.message); } }
  return keys.map(k => { const e = mem.get(k); return e && e.exp > Date.now() ? e.v : 0; });
}

/* Мектепте бүкіл сынып бір IP-мен шығады, сондықтан құрылғыға қатаң, IP-ге жұмсақ шектеу қойылған */
export async function allow(ip, device) {
  const win = Math.floor(Date.now() / 600000);
  const [used] = await get([`tok:${day()}`]);
  if (used >= num('DAILY_TOKEN_LIMIT', 300000)) return 'budget';
  const [d, i] = await Promise.all([add(`dev:${device}:${win}`, 1, 700), add(`ip:${ip}:${win}`, 1, 700)]);
  return d > num('DEVICE_LIMIT', 20) || i > num('IP_LIMIT', 200) ? 'rate_limited' : '';
}
export const spend = (tokens, mode) => Promise.all([add(`tok:${day()}`, Math.max(0, Math.round(tokens)), 40 * 86400), add(`req:${day()}:${mode}`, 1, 40 * 86400)]);
export async function usage(n = 7) {
  const days = Array.from({ length: n }, (_, i) => new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)), modes = ['teacher', 'coder', 'test', 'progress'];
  const v = await get(days.flatMap(d => [`tok:${d}`, ...modes.map(m => `req:${d}:${m}`)]));
  return { shared: shared(), limit: num('DAILY_TOKEN_LIMIT', 300000), days: days.map((d, i) => ({ day: d, tokens: v[i * 5], requests: Object.fromEntries(modes.map((m, k) => [m, v[i * 5 + 1 + k]])) })) };
}
export const _reset = () => mem.clear();
