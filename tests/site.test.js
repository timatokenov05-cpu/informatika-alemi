// Сайт файлдарының бүтіндігі: тізім жаңа ма, сұрақтар дұрыс құрылған ба, HTML ішінде код қалып қоймаған ба
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
const rd = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('build жаңа', () => { execFileSync('node', ['tools/build.mjs', '--check'], { cwd: new URL('../', import.meta.url), stdio: 'pipe' }); });
test('198 сабақтың бәрінде конспект пен тест бар, жауаптары қайталанбайды', () => {
  const w = {}; w.window = w; vm.createContext(w); for (const f of readdirSync(new URL('../data/', import.meta.url))) if (/^(plus\w+|index|multi|worlds)\.js$/.test(f)) vm.runInContext(rd('data/' + f), w);
  const ids = w.COURSE_IX.flatMap(([g, S]) => S.flatMap(s => s[1]).map((_, i) => `${g}-${String(i + 1).padStart(2, '0')}`)); assert.equal(ids.length, 198); assert.equal([...new Set(w.WORLDS.flatMap(x => x.lessons))].sort().join(), [...ids].sort().join());
  for (const id of ids) { const P = w.PLUS[id]; assert.ok(P && P.k.length && P.q.length >= 4, id); for (const [q, r, bad, why] of P.q) { const a = [].concat(r, bad); assert.ok(q && why && a.length >= 3 && new Set(a).size === a.length, id + ' ' + q); assert.doesNotMatch(q, /жоғарыдағы|төмендегі (код|бағдарлама)/i, id); } }
});
test('бетте қауіпсіздік ережесі бар, кілт пен ішкі скрипт жоқ', () => { const h = rd('index.html'); assert.match(h, /Content-Security-Policy/); assert.doesNotMatch(h, /'unsafe-eval'|<script>(?!<)|\son\w+="/); for (const d of ['js', 'data']) for (const f of readdirSync(new URL(`../${d}/`, import.meta.url))) assert.doesNotMatch(rd(`${d}/${f}`), /sk-[A-Za-z0-9]{12}|cfut_|AIza[\w-]{20}/, f); });
test('қосымша сұрақтар, сабақ мақсаттары және Python есептері дұрыс құрылған', () => {
  const w = { console }; w.window = w; vm.createContext(w); for (const f of ['data/index.js', 'data/goals.js', 'data/qx.js', 'data/pytasks.js', 'data/tasks.js', 'data/tasks2.js']) vm.runInContext(rd(f), w); vm.runInContext(rd('js/core.js').split('function robotSVG')[0] + rd('js/qx.js') + ';this.QT = QT;', w);
  const ids = new Set(w.COURSE_IX.flatMap(([g, S]) => S.flatMap(s => s[1]).map((_, i) => `${g}-${String(i + 1).padStart(2, '0')}`))); for (const id of ids) assert.ok(w.GOALS[id] && w.GOALS[id].every(t => t.length > 20), id);
  assert.equal(w.QT.count(), w.QXDATA.length, 'белгілері қайталанбайды');
  for (const [id, t, q, d, why] of w.QXDATA) {
    const at = `${id} ${t} ${q}`; assert.ok(ids.has(id) && q && why, at);
    if (t === 'match') { assert.ok(d.length >= 3 && new Set(d.map(p => p[0])).size === d.length && new Set(d.map(p => p[1])).size === d.length, at); } else if (t === 'order') assert.ok(d.length >= 3 && new Set(d).size === d.length, at);
    else if (t === 'fill') assert.equal(d.c.split('___').length - 1, d.a.length, at); else if (t === 'out') assert.ok(d.c && d.a, at); else if (t === 'bug') assert.ok(d.c.split('\n')[d.n - 1].trim(), at); else { assert.equal(t, 'img', at); assert.ok(w.QT.F[d.f] && d.w.length >= 3 && !d.w.includes(d.r), at); }
  }
  for (const t of w.PYTASKS) { assert.ok(t.q && t.h && t.x.length >= 2 && /^\w{1,12}$/.test(t.id), t.id); if (t.must) new RegExp(t.must[0]); } assert.equal(new Set(w.PYTASKS.map(t => t.id)).size, 36);
  for (const x of w.TASKS.fill) assert.equal(x.c.split('___').length - 1, x.a.length, x.q); for (const x of w.TASKS.cyber) assert.ok(x.s.every(s => s.o.length === 3 && s.o.filter(o => o[1]).length === 1), x.t);
});
