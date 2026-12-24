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
