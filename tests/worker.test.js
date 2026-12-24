// Cloudflare Workers нұсқасы: env.AI орнына жалған модель қолданылады
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';
import { _reset } from '../api/_lib/limits.js';

const SITE = 'https://timatokenov05-cpu.github.io'; let seen, behave;
const env = (x = {}) => ({ AI: { run: async (m, b) => { seen = { m, b }; return behave(b); } }, AI_MODEL: '@cf/google/gemma-4-26b-a4b-it', ...x });
const openai = t => ({ choices: [{ message: { content: t }, finish_reason: 'stop' }], usage: { prompt_tokens: 40, completion_tokens: 10 } });
beforeEach(() => { _reset(); behave = () => openai('Сәлем!'); for (const k of ['AI_API_KEY', 'AI_PROVIDER', 'AI_BASE_URL', 'DEVICE_LIMIT', 'IP_LIMIT', 'DAILY_TOKEN_LIMIT', 'ADMIN_TOKEN', 'AI_TIMEOUT_MS', 'AI_MODEL']) delete process.env[k]; });
const post = (body, o = {}, e = env()) => worker.fetch(new Request('https://x.workers.dev/api/chat', { method: 'POST', headers: { origin: SITE, 'cf-connecting-ip': '5.5.5.5', ...o }, body: JSON.stringify(body) }), e);
const ask = (x = {}) => ({ mode: 'teacher', grade: 7, device: 'd', messages: [{ role: 'user', content: 'Цикл деген не?' }], ...x });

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
