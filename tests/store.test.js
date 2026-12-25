/* Прогресс қоймасы: ұпай ережесі, сабақтың аяқталуы, ескі жазбаны көшіру, екі құрылғыны біріктіру */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const rd = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
function device(saved, at, extra = []) { // бөлек браузер
  const M = new Map([...(saved ? [['ia:state', saved]] : []), ...extra]), w = { addEventListener() { }, console, LESSON: { '8-13': { world: 'prog' }, '8-14': { world: 'prog' }, '5-01': { world: 'info' } }, WORLDS: [{ id: 'prog', short: 'Код', lessons: ['8-13', '8-14'] }, { id: 'info', short: 'Ақпарат', lessons: ['5-01'] }], IA_GRADES: { 8: ['8-13', '8-14'] } };
  w.window = w; w.localStorage = { getItem: k => M.has(k) ? M.get(k) : null, setItem: (k, v) => M.set(k, String(v)), removeItem: k => M.delete(k) }; w.now = at || Date.UTC(2026, 11, 23, 7);
  vm.createContext(w); vm.runInContext(`const RD = Date; Date = class extends RD { constructor(...a) { a.length ? super(...a) : super(now); } static now() { return now; } };`, w);
  vm.runInContext(rd('js/core.js').split('function robotSVG')[0] + rd('js/store.js') + ';this.Store = Store;', w); return { S: w.Store, w, M, skip: d => { w.now += d * 864e5; }, min: () => { w.now += 60000; } };
}
const Q = (i, from = '8-13', x = {}) => ({ q: 'Сұрақ ' + i, right: ['иә'], wrong: ['жоқ'], why: 'себебі', from, ...x });
const plain = x => JSON.parse(JSON.stringify(x));

test('XP бір сұраққа бір рет беріледі, қайталағанда қосылмайды', () => {
  const { S } = device(); assert.equal(S.answer(Q(1), true, ['иә']), 5); assert.equal(S.answer(Q(1), true, ['иә']), 0); assert.equal(S.answer(Q(1), false, ['жоқ']), 0);
  assert.equal(S.answer(Q(2, '5-01'), true), 4, '5–6-сынып'); assert.equal(S.answer(Q(3, '11-01'), true), 6, '9–11-сынып'); assert.equal(S.answer(Q(4, '8-13', { right: ['а', 'б'] }), true), 8, 'көп жауапты');
  const a = S.task('bin', 'h', true, { id: 'l7', q: 'q', right: 'r' }); assert.equal(a, 15); assert.equal(S.task('bin', 'h', true, { id: 'l7', q: 'q', right: 'r' }), 0); assert.equal(S.task('bin', 'e', true, { id: 'l8', q: 'q', right: 'r' }), 5);
  assert.equal(S.game('8-13', 'm', 1), 3); assert.equal(S.game('8-13', 'm', 3), 7, 'тек айырмасы'); assert.equal(S.game('8-13', 'm', 3), 0);
  let ai = 0; for (let i = 0; i < 30; i++) ai += S.answer(Q('ai' + i, '', { topic: 'x' }), true); assert.equal(ai, 50, 'ИнфоAI сұрақтарының күндік шегі');
  assert.equal(S.pyTask('p1', 'm', 'print(1)'), 20); assert.equal(S.pyTask('p1', 'm', 'print(2)'), 0); assert.equal(S.s.pyt.p1.code, 'print(2)');
});
test('сабақ барлық бөлігі өтілгенде ғана аяқталады', () => {
  const { S } = device(), id = '8-13'; S.test({ kind: 'lesson', ref: id, title: 't', n: 5, c: 5 }); assert.ok(!S.isDone(id)); S.readLesson(id); S.examples(id); assert.ok(!S.isDone(id)); assert.deepEqual(plain(S.parts(id)), { theory: true, examples: true, practice: false, test: true });
  S.practical(id); assert.ok(S.isDone(id)); assert.equal(S.s.led['l:' + id], 30); assert.ok(S.s.log.some(e => e.k === 'lesson' && e.v === id)); const x = S.s.xp; S.practical(id); S.readLesson(id); S.test({ kind: 'lesson', ref: id, title: 't', n: 5, c: 5 }); assert.equal(S.s.xp, x);
});
test('ескі жазбаның ұпайы мен өтілген сабақтары сақталады', () => {
  const old = JSON.stringify({ v: 1, created: 5, profile: { name: 'Айым', grade: 8 }, xp: 640, days: { '2026-12-01': { xp: 640, a: 9, c: 7, t: 1, l: 1 } }, lessons: { '8-13': { d: 7, b: 80, n: 2, g: { e: 3 } } }, seen: { abc: [3, 1], de: [0, 2] }, trials: { 'prog-8': 9 }, prac: { bin: { n: 4, c: 3, s: { l5: 1, l6: 1 } } }, cnt: { ans: 9, ok: 7 } });
  const { S } = device(old); assert.equal(S.s.xp, 640); assert.ok(S.isDone('8-13')); assert.equal(S.s.v, 2); assert.equal(S.task('bin', 'e', true, { id: 'l5', q: 'q', right: 'r' }), 0, 'бұрын шешілген'); assert.equal(S.s.xp, 640); const d2 = device(S.raw()); assert.equal(d2.S.s.xp, 640, 'екінші рет көшірілмейді');
  const poor = device(JSON.stringify({ v: 1, created: 5, profile: {}, xp: 10, seen: { a: [1, 0], b: [1, 0], c: [1, 0] }, cnt: {} })); assert.equal(poor.S.s.xp, 10);
});
test('екі құрылғыдағы прогресс біріктіріледі, ештеңе жоғалмайды және екі рет есептелмейді', () => {
  const a = device(); a.S.profile({ name: 'Айым', grade: 8 }); a.S.answer(Q(1), true); a.S.answer(Q(9), false, ['жоқ']); a.S.readLesson('8-13'); const base = a.S.raw(), b = device(base); b.min();
  // A құрылғысы
  a.S.answer(Q(2), true); a.S.answer(Q(3), true); a.S.examples('8-13'); a.S.task('bin', 'e', true, { id: 'l1', q: 'q', right: 'r' }); a.S.test({ kind: 'lesson', ref: '8-13', title: 'A', n: 5, c: 3 });
  // B құрылғысы: сол сұрақтың бірі, басқа сабақ, қатені түзету
  b.S.answer(Q(3), true); b.S.answer(Q(4, '8-14'), true); b.S.answer(Q(9), true); b.S.practical('8-13'); b.S.test({ kind: 'lesson', ref: '8-13', title: 'B', n: 5, c: 5 }); b.S.profile({ avatar: 3 });
  const A1 = a.S.raw(), B1 = b.S.raw(); assert.ok(a.S.merge(base, B1)); const M = a.S.s;
  assert.equal(M.cnt.ans, 2 + 2 + 1 + 3); assert.equal(M.cnt.tests, 2); assert.equal(M.tests.length, 2); assert.equal(M.lessons['8-13'].b, 100); assert.equal(M.lessons['8-13'].n, 2); assert.ok(M.lessons['8-13'].p && M.lessons['8-13'].e && M.lessons['8-13'].r);
  const wrong = Object.values(M.errs); assert.equal(wrong.length, 1); assert.ok(wrong[0].fixed, 'түзетілген қате қайта ашылмайды'); assert.equal(M.profile.name, 'Айым'); assert.equal(M.profile.avatar, 3);
  const led = Object.values(M.led).reduce((x, y) => x + y, 0) + Object.values(M.seen).reduce((x, y) => x + y[2], 0) + Object.values(M.prac).reduce((x, p) => x + Object.values(p.s).reduce((q, w) => q + w, 0), 0); assert.equal(M.xp, led + M.xp0); assert.equal(Object.values(M.seen).filter(x => x[2]).length, 5, 'Q3 бір рет');
  b.S.merge(base, A1); const strip = x => { const y = plain(x); delete y.last; delete y.daily; y.topics = Object.fromEntries(Object.entries(y.topics).map(([k, t]) => [k, [t.c, t.n]])); return y; }; assert.deepEqual(strip(b.S.s), strip(a.S.s), 'екі жақтағы нәтиже бірдей');
  const same = a.S.raw(); a.S.merge(same, same); assert.deepEqual(strip(JSON.parse(same)), strip(a.S.s), 'қайта біріктіру ештеңені өзгертпейді');
});
test('аккаунтсыз жиналған прогресс қосылады, ал көшірмесі екі еселенбейді', () => {
  const a = device(); a.S.answer(Q(1), true); const g = device(null, Date.UTC(2026, 11, 23, 9)); g.S.answer(Q(1), true); g.S.answer(Q(2), true); a.S.merge(null, g.S.raw()); assert.equal(a.S.s.cnt.ans, 3); assert.equal(Object.values(a.S.s.seen).reduce((x, y) => x + y[2], 0), 10);
  const c = device(); c.S.answer(Q(1), true); c.S.answer(Q(2), true); const copy = device(c.S.raw()); copy.S.merge(null, c.S.raw()); assert.equal(copy.S.s.cnt.ans, 2); assert.equal(copy.S.s.xp, c.S.s.xp);
});
test('апталық мақсат, апта сынағы және серия нақты деректен есептеледі', () => {
  const d = device(), S = d.S; assert.equal(S.weekId(), '2026-12-21'); assert.equal(S.weekId('2026-12-27'), '2026-12-21'); assert.equal(S.weekId('2026-12-28'), '2026-12-28'); const w = S.chalWorld(), L = w === 'prog' ? '8-13' : '5-01';
  for (let i = 0; i < 19; i++) S.answer(Q(i, L), true); S.answer(Q(0, L), true); assert.equal(S.week().find(x => x.k === 'chal').v, 19, 'бір сұрақ екі рет саналмайды'); S.answer(Q(50, L), true); S.test({ kind: 'mistakes', title: 'x', n: 1, c: 1 }); assert.equal(S.s.led['k:2026-12-21:chal'], 80); assert.ok(S.s.ach.chal);
  d.skip(7); assert.equal(S.week().find(x => x.k === 'chal').v, 0, 'жаңа апта басынан басталады'); assert.equal(S.weekXP('2026-12-21') > 0, true); assert.equal(S.weekXP(), 0);
});
test('файлға мұғалім кілті мен сынып токені түспейді, бөтен дерек тазаланады', () => {
  const { S } = device(); S.put('tch', [{ code: 'ABC234', key: 'a'.repeat(32), name: '7А' }]); S.put('cls', { code: 'ABC234', token: 'abcdefghij.klmnop', name: '7А', nick: 'Али', tasks: [], up: 1 }); assert.ok(S.s.cls && S.s.tch.length); assert.ok(!/a{32}|abcdefghij/.test(S.export())); const e = S.export(); assert.ok(S.import(e)); assert.equal(S.s.tch.length, 1, 'осы құрылғыдағы кілт қалады');
  const j = JSON.parse(e); Object.assign(j, { log: [{ ts: 1, k: 'lesson', v: '<img onerror=1>' }, { ts: 2, k: 'evil' }], led: { '<b>': 5, 'l:8-13': 30 }, pyt: { p1: { t: 1, code: 'x' }, '<i>': { t: 1 } }, xp: 999999 }); assert.ok(S.import(JSON.stringify(j))); assert.equal(S.s.log.length, 1); assert.equal(S.s.log[0].v, ''); assert.deepEqual(Object.keys(S.s.pyt), ['p1']); assert.equal(S.s.xp, 30, 'ұпай тізімнен қайта есептеледі');
});
test('ескі мұғалім кілті прогреске көшеді', () => {
  const k = [{ code: 'ABC234', key: 'b'.repeat(32), name: '7А' }, { code: '<x>', key: 1 }], d = device(null, 0, [['ia:teacher', JSON.stringify(k)]]); assert.equal(d.S.s.tch.length, 1); assert.ok(!d.M.has('ia:teacher')); assert.equal(device(d.M.get('ia:state')).S.s.tch[0].name, '7А');
});
