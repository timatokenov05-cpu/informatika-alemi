// Cloudflare Workers нұсқасы: env.AI орнына жалған модель қолданылады
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { handler } from '../worker/app.js';
import { Room, cleanCode, newCode, stats } from '../worker/room.js';
import { CASES } from '../worker/selftest.js';
import { _reset } from '../api/_lib/limits.js';

const SITE = 'https://timatokenov05-cpu.github.io'; let seen, behave;
const PIC = 'data:image/jpeg;base64,/9j/AAAA', worker = handler({ jpg: new Uint8Array([255, 216, 255]).buffer, wav: new Uint8Array([82, 73, 70, 70, 1, 2, 3, 4]).buffer });
const env = (x = {}) => ({ AI: { run: async (m, b) => { seen = { m, b }; return behave(b, m); } }, AI_MODEL: '@cf/google/gemma-4-26b-a4b-it', ...x });
const openai = t => ({ choices: [{ message: { content: t }, finish_reason: 'stop' }], usage: { prompt_tokens: 40, completion_tokens: 10 } });
beforeEach(() => { _reset(); behave = () => openai('Сәлем!'); for (const k of ['AI_API_KEY', 'AI_PROVIDER', 'AI_BASE_URL', 'DEVICE_LIMIT', 'IP_LIMIT', 'DAILY_TOKEN_LIMIT', 'ADMIN_TOKEN', 'AI_TIMEOUT_MS', 'AI_MODEL', 'DEVICE_DAILY', 'DAILY_NEURON_LIMIT']) delete process.env[k]; });
const post = (body, o = {}, e = env()) => worker.fetch(new Request('https://x.workers.dev/api/chat', { method: 'POST', headers: { origin: SITE, 'cf-connecting-ip': '5.5.5.5', ...o }, body: JSON.stringify(body) }), e);
const ask = (x = {}) => ({ mode: 'teacher', grade: 7, device: 'd', messages: [{ role: 'user', content: 'Цикл деген не?' }], ...x });

const sse = (L, extra = '') => new Response(L.map(t => `data: ${JSON.stringify({ choices: [{ delta: { content: t } }] })}\n\n`).join('') + extra + 'data: {"choices":[],"usage":{"prompt_tokens":100,"completion_tokens":50}}\n\ndata: [DONE]\n\n').body;
test('ағынды жауап бөлік-бөлік келеді, шығыны есептеледі', async () => {
  behave = () => sse(['Сә', 'лем', '!']); const r = await post(ask({ stream: true })); assert.match(r.headers.get('content-type'), /ndjson/); const L = (await r.text()).trim().split('\n').map(x => JSON.parse(x)); assert.deepEqual(L, [{ d: 'Сә' }, { d: 'лем' }, { d: '!' }, { ok: true, cut: false }]);
  const e = console.error; console.error = () => { }; behave = () => { throw new Error('3036: daily free allocation'); }; assert.deepEqual(JSON.parse((await (await post(ask({ stream: true }))).text()).trim()), { ok: false, code: 'budget' });
  behave = () => sse([]); assert.equal(JSON.parse((await (await post(ask({ stream: true }))).text()).trim()).code, 'empty'); behave = () => new ReadableStream({ start() { } }); assert.equal(JSON.parse((await (await post(ask({ stream: true }), {}, env({ AI_TIMEOUT_MS: '60' }))).text()).trim()).code, 'timeout'); console.error = e;
});
test('кілтсіз жауап береді', async () => {
  assert.equal((await (await worker.fetch(new Request('https://x.workers.dev/api/chat'), env())).json()).ready, true);
  const r = await post(ask()), j = await r.json(); assert.equal(j.text, 'Сәлем!'); assert.equal(r.headers.get('access-control-allow-origin'), SITE);
  assert.equal(seen.m, '@cf/google/gemma-4-26b-a4b-it'); assert.equal(seen.b.messages[0].role, 'system'); assert.ok(seen.b.max_completion_tokens > 500);
});
test('ескі пішімдегі жауап ({response}) және ойлану мәтіні', async () => { behave = () => ({ response: '<think>құпия</think>Жауап', usage: {} }); assert.equal((await (await post(ask())).json()).text, 'Жауап'); });
test('тегін шек бітсе, оқушыға түсінікті код қайтады', async () => { const e = console.error; console.error = () => { }; behave = () => { throw new Error('3036: You have used up your daily free allocation of 10,000 neurons'); }; assert.equal((await (await post(ask())).json()).code, 'budget'); behave = () => { throw new Error('3040: Capacity temporarily exceeded'); }; assert.equal((await (await post(ask())).json()).code, 'busy'); behave = () => { throw new Error('5007: No such model'); }; assert.equal((await (await post(ask())).json()).code, 'upstream'); console.error = e; });
test('ұзақ жауап тоқтатылады', async () => { behave = () => new Promise(() => { }); assert.equal((await (await post(ask(), {}, env({ AI_TIMEOUT_MS: '60' }))).json()).code, 'timeout'); });
test('бөтен сайтқа жабық, басқа мекенжай сайтқа бағыттайды', async () => { assert.equal((await post(ask(), { origin: 'https://evil.example' })).status, 403); const r = await worker.fetch(new Request('https://x.workers.dev/'), env()); assert.equal(r.status, 302); assert.match(r.headers.get('location'), /informatika-alemi/); });
test('IP шектеуі cf-connecting-ip бойынша', async () => { const e = env({ IP_LIMIT: '2' }); await post(ask({ device: 'a' }), {}, e); await post(ask({ device: 'b' }), {}, e); assert.equal((await post(ask({ device: 'c' }), { 'x-forwarded-for': '9.9.9.9', 'x-real-ip': '8.8.8.8' }, e)).status, 429); });
test('тест құрастыру', async () => { behave = () => openai(JSON.stringify({ title: 'T', questions: [1, 2, 3, 4, 5].map(i => ({ q: `${i}-сұрақ қандай?`, right: ['A'], wrong: ['B', 'C', 'D'], why: '', level: 'e' })) })); const j = await (await post({ mode: 'test', device: 'd', test: { grade: 7, topic: 'Python', n: 5 } })).json(); assert.equal(j.quiz.questions.length, 5); });

test('сурет модельге беріледі, бүлінген сурет өтпейді', async () => {
  assert.equal((await (await post(ask({ image: PIC }))).json()).ok, true); const u = seen.b.messages.at(-1).content; assert.equal(u[0].text, 'Цикл деген не?'); assert.equal(u[1].image_url.url, PIC); assert.match(seen.b.messages[0].content, /фото или снимок/);
  for (const bad of ['http://evil/x.jpg', 'data:text/html;base64,AAAA', 'data:image/svg+xml;base64,AAAA', 5]) assert.equal((await post(ask({ image: bad }))).status, 400);
  assert.equal((await post(ask({ image: PIC + 'A'.repeat(1500000) }))).status, 413);
});
test('дауыс: WAV қабылданады, үнсіздік пен басқа дерек анықталады', async () => {
  behave = (b, m) => { if (!/whisper/.test(m)) return openai('Алгоритм деген не?'); assert.equal(b.language, 'kk'); return { text: ' Алгоритм дегене. ' }; };
  assert.equal((await (await post({ mode: 'voice', device: 'd', audio: 'UklGRgAAAA==' })).json()).text, 'Алгоритм деген не?');
  behave = (b, m) => { if (!/whisper/.test(m)) return openai('Жауап: алгоритм дегеніміз — белгілі бір нәтижеге жету үшін орындалатын қадамдар тізбегі, оны түсіндірейін'); return { text: 'Алгоритм дегене' }; }; assert.equal((await (await post({ mode: 'voice', device: 'd', audio: 'UklGRgAAAA==' })).json()).text, 'Алгоритм дегене', 'модель сұраққа жауап беріп жіберсе, алынбайды');
  behave = () => ({ text: '' }); assert.equal((await (await post({ mode: 'voice', device: 'd', audio: 'UklGRgAAAA==' })).json()).code, 'silence');
  assert.equal((await post({ mode: 'voice', device: 'd', audio: 'AAAA' })).status, 400);
});
test('жоспар: тек берілген тапсырмалар қалады', async () => {
  const items = ['L:7-01', 'L:7-02', 'E:7-01', 'P:excel'].map(id => ({ id, t: 'Тақырып ' + id, why: 'себеп' }));
  behave = () => openai(JSON.stringify({ summary: 'Баста!', days: [{ items: [{ id: 'L:7-01', why: 'a' }, { id: 'L:9-99', why: 'жоқ сабақ' }, { id: 'L:7-01', why: 'қайталау' }] }, { items: [{ id: 'E:7-01', why: 'b' }] }] }));
  const j = await (await post({ mode: 'plan', device: 'd', plan: { items, days: 3, per: 2, goal: 'g' } })).json();
  assert.deepEqual(j.plan.days.map(d => d.items.map(i => i.id)), [['L:7-01'], ['E:7-01'], ['L:7-02']]);
  behave = () => openai('жоспар жоқ'); assert.equal((await (await post({ mode: 'plan', device: 'd2', plan: { items, days: 3, per: 2 } })).json()).code, 'empty');
  assert.equal((await post({ mode: 'plan', device: 'd', plan: { items: [{ id: 'x', t: 'y' }] } })).status, 400);
});
test('бір құрылғының күндік шегі және нейрон бюджеті', async () => {
  const e = env({ DEVICE_DAILY: '2' }); await post(ask(), {}, e); await post(ask(), {}, e); assert.equal((await (await post(ask(), {}, e)).json()).code, 'device_day'); assert.equal((await post(ask({ device: 'basqa' }), {}, e)).status, 200);
  _reset(); delete process.env.DEVICE_DAILY; behave = () => ({ choices: [{ message: { content: 'x' }, finish_reason: 'stop' }], usage: { prompt_tokens: 1000, completion_tokens: 1000 } });
  const f = env({ DAILY_NEURON_LIMIT: '60' }); await post(ask(), {}, f); await post(ask(), {}, f); assert.equal((await (await post(ask(), {}, f)).json()).code, 'budget');   // бір сұрақ ≈ 37 нейрон
});
test('өзін-өзі тексеру барлық үлгіні қабылдайды', async () => {
  behave = (b, m) => b.stream ? sse(['Са', 'лем']) : /whisper/.test(m) ? { text: 'сөз' } : openai(/генератор/.test(b.messages[0].content) ? JSON.stringify({ title: 'T', questions: [1, 2, 3, 4, 5].map(i => ({ q: `${i}-сұрақ қандай?`, right: ['A'], wrong: ['B', 'C'] })) }) : /учебный план/.test(b.messages[0].content) ? '{"summary":"s","days":[{"items":[{"id":"L:7-16","why":"w"}]}]}' : 'жауап');
  for (const k of Object.keys(CASES)) { const j = await (await worker.fetch(new Request('https://x.workers.dev/api/selftest?case=' + k), env())).json(); assert.equal(j.ok, true, k + JSON.stringify(j)); }
  assert.equal((await worker.fetch(new Request('https://x.workers.dev/api/selftest?case=zz'), env())).status, 400);
});

/* ---------- Сынып ---------- */
const fakeRooms = () => { const R = {}; return { idFromName: n => n, get: n => ({ run: (op, b) => { const M = R[n] = R[n] || new Map(), c = x => x === undefined ? undefined : structuredClone(x); return new Room({ get: async k => c(M.get(k)), put: async (k, v) => { M.set(k, c(v)); }, delete: async k => { M.delete(k); }, list: async p => [...M].filter(([k]) => k.startsWith(p)).map(([k, v]) => [k, c(v)]), clear: async () => M.clear(), alarm: async () => { } }).run(op, b); } }), R }; };
test('сынып: құру, қосылу, прогресс, тапсырма, шығару', async () => {
  const ROOM = fakeRooms(), e = env({ ROOM }), q = async (b, o = {}) => { const r = await worker.fetch(new Request('https://x.workers.dev/api/class', { method: 'POST', headers: { origin: SITE, 'cf-connecting-ip': '7.7.7.7', ...o }, body: JSON.stringify(b) }), e); return { s: r.status, ...(await r.json()) }; };
  const c = await q({ op: 'create', name: '7Ә <b>', grade: 7 }); assert.ok(c.ok); assert.equal(c.name, '7Ә b'); assert.match(c.code, /^[A-Z2-9]{6}$/); assert.equal(c.key.length, 32);
  assert.ok(!JSON.stringify([...ROOM.R[c.code]]).includes(c.key), 'кілт ашық сақталмайды');
  const j = await q({ op: 'join', code: c.code.toLowerCase().replace(/^(...)/, '$1-'), nick: 'Айым С.', stats: { done: 3, worlds: { prog: 55, x: 9 }, weak: ['7-16', '<img>'], evil: '<script>' } }); assert.ok(j.ok && j.token);
  assert.equal((await q({ op: 'join', code: c.code, nick: 'айым с.' })).code, 'nick_taken');
  assert.equal((await q({ op: 'view', code: c.code, key: 'x' })).code, 'denied'); assert.equal((await q({ op: 'view', code: c.code, key: j.token })).code, 'denied');
  const v = await q({ op: 'view', code: c.code, key: c.key }); assert.equal(v.students.length, 1); const s = v.students[0]; assert.equal(s.nick, 'Айым С.'); assert.deepEqual([s.done, s.worlds, s.weak], [3, { prog: 55 }, ['7-16']]); assert.ok(!('evil' in s) && !('tok' in s));
  const t = await q({ op: 'task', code: c.code, key: c.key, lessons: ['7-16', 'x', '7-16'], due: '2027-01-15', note: 'Жұмаға дейін' }); assert.deepEqual(t.tasks[0].lessons, ['7-16']);
  const y = await q({ op: 'sync', code: c.code, token: j.token, stats: { done: 4, tasks: { '7-16': 80, 'a<b': 3 } } }); assert.equal(y.tasks.length, 1); assert.deepEqual((await q({ op: 'view', code: c.code, key: c.key })).students[0].tasks, { '7-16': 80 });
  assert.equal((await q({ op: 'sync', code: c.code, token: s.id + '.жалған' })).code, 'removed');
  await q({ op: 'open', code: c.code, key: c.key, open: false }); assert.equal((await q({ op: 'join', code: c.code, nick: 'Басқа' })).code, 'closed');
  assert.equal((await q({ op: 'kick', code: c.code, key: c.key, id: s.id })).students.length, 0); assert.equal((await q({ op: 'sync', code: c.code, token: j.token })).code, 'removed');
  assert.ok((await q({ op: 'drop', code: c.code, key: c.key })).ok); assert.equal((await q({ op: 'view', code: c.code, key: c.key })).code, 'no_class');
  assert.equal((await q({ op: 'create', name: 'x' }, { origin: 'https://evil.example' })).code, 'origin');
});
test('сынып кодын таңдап табу тоқтатылады', async () => { const e = env({ ROOM: fakeRooms() }); let last; for (let i = 0; i < 43; i++) last = await worker.fetch(new Request('https://x.workers.dev/api/class', { method: 'POST', headers: { origin: SITE, 'cf-connecting-ip': '6.6.6.6' }, body: JSON.stringify({ op: 'join', code: newCode(), nick: 'Бұзақы' }) }), e); assert.equal(last.status, 429); });
test('код пен статистика тазаланады', () => { assert.equal(cleanCode('abc-234'), 'ABC234'); assert.equal(cleanCode('ABC10O'), ''); assert.deepEqual(stats({ xp: 'zz', pc: 900, worlds: null, weak: 'x', tasks: [] }).pc, 100); });

test('тест өзін-өзі тексереді: кілті қате сұрақ алынып тасталады', async () => {
  const Q = [1, 2, 3, 4, 5, 6, 7].map(i => ({ q: `${i}-сұрақ қандай?`, right: ['дұрыс' + i], wrong: ['қате', 'теріс', 'бұрыс'] })); let n = 0;
  behave = b => { n++; if (/Реши тест/.test(b.messages[0].content)) return openai(JSON.stringify({ a: b.messages[1].content.split('\n\n').map((x, i) => i === 1 ? ['A', 'B'] : [x.split('\n').find(l => /дұрыс/.test(l))[0]]) })); return openai(JSON.stringify({ title: 'T', questions: Q })); };
  const j = await (await post({ mode: 'test', device: 'd', test: { grade: 7, topic: 'Python', n: 5 } })).json(); assert.equal(n, 2); assert.deepEqual(j.quiz.questions.map(x => x.q[0]), ['1', '3', '4', '5', '6']);
});
test('код жолдары модельге нөмірленіп беріледі', async () => { await post({ mode: 'coder', device: 'd', messages: [{ role: 'user', content: 'Талда:\n```python\nn = 5\nif n > 3\n```' }] }); assert.match(seen.b.messages.at(-1).content, /1\| n = 5\n2\| if n > 3\n```/); });
