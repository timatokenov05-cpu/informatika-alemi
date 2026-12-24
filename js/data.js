/* Деректер: сыныптар, сабақтар, әлемдер, сұрақтар қоры. Конспект файлдары керек кезде ғана жүктеледі. */
'use strict';
const GRADE_STYLE = {
  5: ['#6FB6F5', '#2468AE', '#E9F3FE'], 6: ['#6CCB97', '#1D7146', '#E7F7EE'], 7: ['#F4C746', '#806000', '#FEF6DD'], 8: ['#F5A05C', '#9C480C', '#FEF0E4'],
  9: ['#A794EE', '#5F45C4', '#F0ECFD'], 10: ['#F08FB4', '#A83A69', '#FDEBF2'], 11: ['#5CCABD', '#14695F', '#E4F6F4']
};
const GRADES = (window.COURSE || []).slice().sort((a, b) => a.n - b.n).map(g => {
  const [color, dark, light] = GRADE_STYLE[g.n], G = Object.assign({}, g, { color, dark, light, lessons: [] });
  let k = 0;
  G.sections = g.sections.map(([title, ls]) => ({ title, lessons: ls.map(l => { k++; const L = Object.assign({}, l, { id: g.n + '-' + String(k).padStart(2, '0'), num: k, section: title, grade: g.n }); G.lessons.push(L); return L; }) }));
  return G;
});
const ALL = GRADES.flatMap(g => g.lessons.map(l => [g, l]));
const LESSON = Object.fromEntries(ALL.map(([, l]) => [l.id, l]));
const WORLDS = window.WORLDS || [];
WORLDS.forEach(w => {
  w.lessons = w.lessons.filter(id => LESSON[id]);
  w.lessons.forEach(id => { LESSON[id].world = w.id; });
  w.levels = [...new Set(w.lessons.map(id => LESSON[id].grade))].sort((a, b) => a - b).map((g, i) => ({ g, n: i + 1, id: `${w.id}-${g}`, lessons: w.lessons.filter(id => LESSON[id].grade === g) }));
});
const WORLD = Object.fromEntries(WORLDS.map(w => [w.id, w]));
window.IA_GRADES = Object.fromEntries(GRADES.map(g => [g.n, g.lessons.map(l => l.id)]));
const myGrade = () => Store.s.profile.grade || 0;
const bandOf = g => g <= 6 ? 1 : g <= 9 ? 2 : 3;

const Data = {
  V: '4',
  files: { 5: ['plus5a', 'plus5b'], 6: ['plus6a', 'plus6b'], 7: ['plus7a', 'plus7b'], 8: ['plus8a', 'plus8b'], 9: ['plus9a', 'plus9b'], 10: ['plus10a', 'plus10b', 'plus10c'], 11: ['plus11a', 'plus11b'] },
  cache: {},
  load(name) {
    return this.cache[name] || (this.cache[name] = new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = `data/${name}.js?v=${this.V}`; s.onload = ok;
      s.onerror = () => { delete this.cache[name]; s.remove(); no(new Error('load ' + name)); };
      document.head.appendChild(s);
    }));
  },
  need(grades) { return Promise.all([...new Set(grades)].flatMap(g => this.files[g] || []).concat('examples', 'multi').map(f => this.load(f))); },
  forLessons(ids) { return this.need(ids.map(id => LESSON[id].grade)); }
};

/* Сұрақтар: деректе [сұрақ, дұрыс, [қателер], түсіндірме]; бірнеше дұрыс жауап data/multi.js ішінде */
function lessonQuestions(id) {
  const P = (window.PLUS || {})[id], out = P && P.q ? P.q.map(x => ({ q: x[0], right: [].concat(x[1]), wrong: [].concat(x[2]), why: x[3] || '', from: id })) : [];
  for (const m of window.MULTI || []) if (m[0] === id) out.push({ q: m[1], right: m[2], wrong: m[3], why: m[4] || '', from: id });
  return out;
}
// Сабақтардан біркелкі іріктеу: алдымен әр сабақтан бір сұрақ, сосын екінші айналым
function pickQuestions(ids, N, r) {
  const pools = ids.map(id => U.shuffle(lessonQuestions(id), r)).filter(p => p.length), order = U.shuffle(pools.map((_, i) => i), r), out = [], seen = new Set();
  for (let round = 0; out.length < N && pools.some(p => p[round]); round++) for (const i of order) { const q = pools[i][round]; if (out.length < N && q && !seen.has(q.q)) { seen.add(q.q); out.push(q); } }
  return U.shuffle(out, r);
}

/* Деңгейлердің ашылуы: өз сыныбыңа дейінгі деңгейлер ашық, келесісі алдыңғы деңгейдің тестін тапсырғанда ашылады */
function levelOpen(w, i) {
  const L = w.levels[i], my = myGrade();
  return i === 0 || (my && L.g <= my) || (!my) || !!Store.s.trials[w.levels[i - 1].id];
}
const levelPassed = L => !!Store.s.trials[L.id];
const worldNeeds = w => { const my = myGrade(); const L = w.levels.filter(l => !my || l.g <= my); return my ? (L.length ? L : w.levels.slice(0, 1)) : w.levels.slice(0, 1); };
const worldFinalOpen = w => worldNeeds(w).every(levelPassed);
const worldProgress = w => Store.progress(myGrade() ? worldNeeds(w).flatMap(l => l.lessons) : w.lessons);

/* Келесі қадам: соңғы ашылған аяқталмаған сабақ, болмаса сыныптың келесі сабағы */
function nextLesson() {
  const S = Store.s, g = GRADES.find(x => x.n === myGrade());
  const open = Object.entries(S.lessons).filter(([id, L]) => L.t && !L.d && LESSON[id]).sort((a, b) => b[1].t - a[1].t)[0];
  if (open && Date.now() - open[1].t < 14 * 864e5) return { l: LESSON[open[0]], cont: true };
  const l = g && g.lessons.find(x => !Store.isDone(x.id)); return l ? { l, cont: false } : null;
}
