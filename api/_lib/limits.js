/* Шектеулер мен шығын есебі.
   Есеп орны: Cloudflare Durable Object (бәріне ортақ әрі тұрақты) → Upstash Redis → сервер данасының жады (жуық). */
const URL_ = () => process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
const TOK = () => process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
const mem = new Map();
let store = null;                                 // Durable Object қосылса, осында тұрады
let unit = 'tok';                                 // шығын өлшемі: tok — токен, neu — Cloudflare нейроны
export const useStore = (s, u) => { store = s || null; unit = u || 'tok'; };
export const shared = () => !!store || !!(URL_() && TOK());
const day = () => new Date().toISOString().slice(0, 10);
export const num = (k, d) => { const v = Number(process.env[k]); return Number.isFinite(v) && v > 0 ? v : d; };
const budget = () => unit === 'neu' ? num('DAILY_NEURON_LIMIT', 9500) : num('DAILY_TOKEN_LIMIT', 300000);

async function redis(L) {
  const cmds = L.flatMap(([k, by, ttl]) => by ? [['INCRBY', k, by], ['EXPIRE', k, ttl]] : [['GET', k], ['PING']]);
  const r = await fetch(URL_().replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { Authorization: `Bearer ${TOK()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds), signal: AbortSignal.timeout(3000) });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).filter((_, i) => i % 2 === 0).map(x => Number(x.result) || 0);
}
function memory(L) {
  const now = Date.now();
  return L.map(([k, by, ttl]) => {
    let e = mem.get(k); if (e && e.exp <= now) { mem.delete(k); e = null; }
    if (by) { if (!e) { e = { v: 0, exp: now + ttl * 1000 }; mem.set(k, e); } e.v += by; if (mem.size > 5000) for (const [q, x] of mem) if (x.exp < now) mem.delete(q); }
    return e ? e.v : 0;
  });
}
// L: [кілт, қосылатын сан, өмір сүру уақыты (с)]. Сан 0 болса, тек оқиды
export async function count(L) {
  if (store) { try { return await store.batch(L); } catch (e) { console.error('limits', e.message); } }
  else if (URL_() && TOK()) { try { return await redis(L); } catch (e) { console.error('limits', e.message); } }
  return memory(L);
}

/* Мектепте бүкіл сынып бір IP-мен шығады, сондықтан құрылғыға қатаң, IP-ге жұмсақ шектеу қойылған.
   Күндік құрылғы шегі бір оқушының бүкіл сайттың тегін шегін тауысып қоюына жол бермейді. */
export async function allow(ip, device) {
  const win = Math.floor(Date.now() / 600000), d = day();
  const [used, dev, net, mine] = await count([[`${unit}:${d}`, 0], [`dev:${device}:${win}`, 1, 700], [`ip:${ip}:${win}`, 1, 700], [`dd:${device}:${d}`, 1, 90000]]);
  if (used >= budget()) return 'budget';
  if (dev > num('DEVICE_LIMIT', 20) || net > num('IP_LIMIT', 200)) return 'rate_limited';
  return mine > num('DEVICE_DAILY', 60) ? 'device_day' : '';
}
export const spend = (cost, mode) => count([[`${unit}:${day()}`, Math.max(0, Math.ceil(cost || 0)), 40 * 86400], [`req:${day()}:${mode}`, 1, 40 * 86400]]);
export async function usage(n = 7) {
  const days = Array.from({ length: n }, (_, i) => new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)), modes = ['teacher', 'coder', 'test', 'progress', 'plan', 'voice'], W = modes.length + 1;
  const v = await count(days.flatMap(d => [`${unit}:${d}`, ...modes.map(m => `req:${d}:${m}`)]).map(k => [k, 0]));
  return { shared: shared(), unit, limit: budget(), days: days.map((d, i) => ({ day: d, used: v[i * W], requests: Object.fromEntries(modes.map((m, k) => [m, v[i * W + 1 + k]])) })) };
}
export const _reset = () => { mem.clear(); store = null; unit = 'tok'; };
