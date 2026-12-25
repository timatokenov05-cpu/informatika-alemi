/* ИнфоAI сервері (Cloudflare Workers немесе Vercel Functions). GET — күйі, POST — сұраныс. Оқушының хабарламалары сақталмайды. */
import { MODES, parseRequest, buildPrompt, parseQuiz, parsePlan, FIX_VOICE, checkPrompt, applyCheck } from './_lib/core.js';
import { allow, spend } from './_lib/limits.js';
import { complete, configured, features, transcribe, canStream, stream, AIError } from './_lib/provider.js';

const ORIGINS = () => (process.env.ALLOWED_ORIGINS || 'https://timatokenov05-cpu.github.io').split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean);
const STATUS = { bad_request: 400, too_long: 413, origin: 403, rate_limited: 429, budget: 429, device_day: 429, silence: 422, not_configured: 503, auth: 503, busy: 503, timeout: 504, upstream: 502, empty: 502 };

export function cors(request) {
  const o = request.headers.get('origin'); if (!o) return null;
  let same = false; try { same = new URL(o).host === (request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host); } catch (e) { }
  return same || ORIGINS().includes(o) ? { 'Access-Control-Allow-Origin': o, Vary: 'Origin', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' } : null;
}
export const reply = (body, status, h) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...h } });
export const fail = (code, h) => reply({ ok: false, code }, STATUS[code] || 500, h);

let extra = {};
export const announce = x => { extra = x; };          // сервердің қосымша мүмкіндіктері (мысалы, сыныптар)
export const clientIP = request => (request.headers.get('x-real-ip') || (request.headers.get('x-forwarded-for') || '').split(',')[0] || 'unknown').trim().slice(0, 60);
export async function OPTIONS(request) { const h = cors(request); return new Response(null, { status: h ? 204 : 403, headers: h || {} }); }
export async function GET(request) { return reply({ ok: true, ready: configured(), ...features(), ...extra }, 200, cors(request) || {}); }

export async function POST(request) {
  const h = cors(request); if (!h) return fail('origin');
  let body; try { const t = await request.text(); if (t.length > 1700000) return fail('too_long', h); body = JSON.parse(t); if (t.length > 60000 + (body.image || body.audio || '').length) return fail('too_long', h); } catch (e) { return fail('bad_request', h); }
  const r = parseRequest(body); if (r.error) return fail(r.error, h);
  if (!configured()) return fail('not_configured', h);
  const ip = clientIP(request);
  const device = String(body.device || '').replace(/[^\w-]/g, '').slice(0, 40) || 'ip-' + ip;
  const stop = await allow(ip, device); if (stop) return fail(stop, h);
  if (body.stream === true && canStream() && ['teacher', 'solver', 'coder', 'progress'].includes(r.mode)) return streamed(r, h);
  let cost = 0;
  try {
    if (r.mode === 'voice') { 
      const a = await transcribe(r); cost += a.cost; if (!/\p{L}{2}/u.test(a.text)) return fail('silence', h);
      let text = a.text.slice(0, 1200);
      if (r.lang === 'kk') try { // қазақ әріптерін қалпына келтіру; тым өзгеріп кетсе, бастапқысы қалады
        const f = await complete({ system: FIX_VOICE, messages: [{ role: 'user', content: text }], max: 500, temp: 0.1 }); cost += f.cost; const t = f.text.replace(/^["«\s]+|["»\s]+$/g, ''); if (t.length > text.length * 0.6 && t.length < text.length * 1.6) text = t;
      } catch (e) { cost += e.cost || 0; }
      return reply({ ok: true, text, raw: a.text.slice(0, 1200) }, 200, h);
    }
    const p = buildPrompt(r), max = r.mode === 'test' ? Math.min(MODES.test.max, 900 + r.test.n * 330) : MODES[r.mode].max;
    if (r.mode === 'plan') { const a = await complete({ ...p, max }); cost += a.cost; const plan = parsePlan(a.text, r.plan); return plan ? reply({ ok: true, plan }, 200, h) : fail('empty', h); }
    if (r.mode !== 'test') { const a = await complete({ ...p, max }); cost += a.cost; return reply({ ok: true, text: a.text, cut: a.cut }, 200, h); }
    // Тест: құрылымы тексеріледі, жетіспесе бір рет қайта сұралады
    let quiz = null;
    for (let i = 0; i < 2; i++) {
      const have = quiz ? quiz.questions : [], left = r.test.n - have.length, req = i ? buildPrompt({ ...r, test: { ...r.test, n: left, avoid: [...r.test.avoid, ...have.map(q => q.q)] } }) : p;
      const a = await complete({ ...req, max }); cost += a.cost;
      const q = parseQuiz(a.text, left + 2, [...r.test.avoid, ...have.map(x => x.q)]);
      if (q) { const c = checkPrompt(q.questions), v = await complete({ system: c.system, messages: c.messages, max: 60 + q.questions.length * 14, temp: 0 }).catch(e => ({ text: '', cost: e.cost || 0 })); cost += v.cost; q.questions = applyCheck(v.text, c.Q).slice(0, left); }
      if (q && q.questions.length) quiz = quiz ? { title: quiz.title, questions: [...quiz.questions, ...q.questions] } : q;
      if (quiz && quiz.questions.length >= r.test.n * 0.8) break;
    }
    return quiz && quiz.questions.length >= Math.min(3, r.test.n) ? reply({ ok: true, quiz }, 200, h) : fail('empty', h);
  } catch (e) {
    cost += e.cost || 0;
    if (!(e instanceof AIError)) console.error('chat', e.message);
    return fail(e instanceof AIError ? e.code : 'upstream', h);
  } finally { await spend(cost, r.mode).catch(() => { }); }
}

/* Ағынды жауап: әр жол — JSON. {"d":"мәтін"} … соңында {"ok":true} немесе {"ok":false,"code":"…"} */
function streamed(r, h) {
  const enc = new TextEncoder(), state = {}; let paid = false;
  const pay = c => { if (paid) return; paid = true; return spend(c, r.mode).catch(() => { }); };
  const body = new ReadableStream({
    async start(ctl) {
      const put = x => { try { ctl.enqueue(enc.encode(JSON.stringify(x) + '\n')); } catch (e) { } };
      try { const a = await stream({ ...buildPrompt(r), max: MODES[r.mode].max }, d => put({ d }), state); put({ ok: true, cut: a.cut }); await pay(a.cost); }
      catch (e) { if (!(e instanceof AIError)) console.error('stream', e.message); put({ ok: false, code: e instanceof AIError ? e.code : 'upstream' }); await pay(e.cost || (state.cost ? state.cost() : 0)); }
      try { ctl.close(); } catch (e) { }
    },
    async cancel() { if (state.stop) state.stop(); await pay(state.cost ? state.cost() : 0); }
  });
  return new Response(body, { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', ...h } });
}
