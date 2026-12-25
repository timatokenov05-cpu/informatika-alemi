/* Деректер: сыныптар, сабақтар, әлемдер, сұрақтар қоры. Конспект файлдары керек кезде ғана жүктеледі. */
'use strict';
const GRADE_STYLE = {
  5: ['#6FB6F5', '#2468AE', '#E9F3FE'], 6: ['#6CCB97', '#1D7146', '#E7F7EE'], 7: ['#F4C746', '#806000', '#FEF6DD'], 8: ['#F5A05C', '#9C480C', '#FEF0E4'],
  9: ['#A794EE', '#5F45C4', '#F0ECFD'], 10: ['#F08FB4', '#A83A69', '#FDEBF2'], 11: ['#5CCABD', '#14695F', '#E4F6F4']
};
// Тізім data/index.js ішінде; сабақтың мәтіні мен ойын деректері g5…g11 файлдарынан сабақ ашылғанда қосылады
const GRADES = (window.COURSE_IX || []).map(([n, secs]) => {
  const [color, dark, light] = GRADE_STYLE[n], G = { n, color, dark, light, lessons: [] };
  let k = 0;
  G.sections = secs.map(([title, ls]) => ({ title, lessons: ls.map(([t, g]) => { k++; const L = { t, g, s: '', id: n + '-' + String(k).padStart(2, '0'), num: k, section: title, grade: n }; G.lessons.push(L); return L; }) }));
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

/* Тренажёрлардың атауы (тапсырмалардың өзі js/practice.js ішінде, ашқанда жүктеледі) */
const TRAINS = {
  devices: { name: 'Жұбын тап', icon: 'gear', about: 'Құрылғыны қызметімен сәйкестендір' },
  order: { name: 'Қадамдар реті', icon: 'list', about: 'Алгоритм қадамдарын ретімен орналастыр' },
  flow: { name: 'Блок-схема', icon: 'planet', about: 'Сызбадағы бос блоктарды толтыр' },
  code: { name: 'Кодтау', icon: 'lock', about: 'Хабарды шифрла немесе шифрын аш' },
  bin: { name: 'Екілік жүйе', icon: 'bolt', about: 'Сандарды аудар, биттерді қос' },
  pybug: { name: 'Python кодындағы қате', icon: 'code', about: 'Қатесі бар жолды тауып, түзет' },
  excel: { name: 'Кесте формулалары', icon: 'chart', about: 'Excel формуласын толықтыр' },
  logic: { name: 'Логика', icon: 'target', about: 'Жұмбақтар, шарттар және ақиқат кестелері' },
  sec: { name: 'Қауіпсіздік жағдаяттары', icon: 'shield', about: 'Қалай әрекет ету керегін шеш' },
  pc: { name: 'Компьютерді құрастыру', icon: 'chip', about: 'Бөлшектерді таңдап, сыйысымдылығын тексер' },
  blocks: { name: 'Алгоритм құрастыру', icon: 'blocks', about: 'Блоктардан бағдарлама жинап, роботты жеткіз' },
  fill: { name: 'Кодты толықтыру', icon: 'braces', about: 'Python кодындағы бос орындарды толтыр' },
  cyber: { name: 'Киберқауіпсіздік симуляторы', icon: 'radar', about: 'Шабуылға ұшырадың: қадам сайын шешім қабылда' }
};

const Data = {
  files: { 5: ['plus5a', 'plus5b'], 6: ['plus6a', 'plus6b'], 7: ['plus7a', 'plus7b'], 8: ['plus8a', 'plus8b'], 9: ['plus9a', 'plus9b'], 10: ['plus10a', 'plus10b', 'plus10c'], 11: ['plus11a', 'plus11b'] },
  mods: { lesson: ['js/extras', 'js/vquiz', 'js/games1', 'js/games2', 'js/games3', 'data/videos', 'data/examples', 'data/goals'], practice: ['js/practice', 'data/tasks', 'js/qx', 'js/trainers2', 'data/tasks2'], ai: ['js/ai'], py: ['js/extras', 'js/python', 'data/pytasks'], study: ['js/study'], cls: ['js/class', 'js/account'], acct: ['js/account'], race: ['js/class', 'js/account', 'js/race'] },
  cache: {},
  url: f => `${f}.js?v=${(window.IA_FILES || {})[f + '.js'] || '0'}`,
  load(f) {
    return this.cache[f] || (this.cache[f] = new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = this.url(f); s.async = false; s.onload = ok;
      s.onerror = () => { delete this.cache[f]; s.remove(); no(new Error('load ' + f)); };
      document.head.appendChild(s);
    }));
  },
  mod(m) { return Promise.all(this.mods[m].map(f => this.load(f))); },
  // Сұрақтар (тест, емтихан) үшін
  need(grades) { return Promise.all([...new Set(grades)].flatMap(g => this.files[g] || []).concat('multi', 'qx').map(f => this.load('data/' + f)).concat(this.load('js/qx'))); },
  // Сабақ беті үшін: мәтін, ойын, мысал, видео, редактор
  lesson(g) { return Promise.all([this.need([g]), this.text(g), this.mod('lesson')]); },
  async text(g) {
    await this.load('data/g' + g); const c = (window.COURSE || []).find(x => x.n === g), G = GRADES.find(x => x.n === g); if (!c || !G || G.full) return; G.full = true;
    c.sections.flatMap(s => s[1]).forEach((l, i) => { const L = G.lessons[i]; if (L) Object.assign(L, { t: l.t, g: l.g, s: l.s, d: l.d }); });
  },
  forLessons(ids) { return this.need(ids.map(id => LESSON[id].grade)); },
  // Бос уақытта келесі сабақтың файлдарын алдын ала жүктеп қою (трафикті үнемдеу режимінде жасалмайды)
  ahead(g) {
    const c = navigator.connection || {}; if (!g || c.saveData || /2g/.test(c.effectiveType || '') || this.done === g) return; this.done = g;
    const go = () => [...this.files[g].map(f => 'data/' + f), 'data/g' + g, 'data/multi', 'data/qx', 'js/qx', 'js/ai', ...this.mods.lesson].forEach(f => { if (this.cache[f]) return; const l = document.createElement('link'); l.rel = 'prefetch'; l.as = 'script'; l.href = this.url(f); document.head.appendChild(l); });
    window.requestIdleCallback ? requestIdleCallback(go, { timeout: 4000 }) : setTimeout(go, 2500);
  }
};

/* Сұрақтар: деректе [сұрақ, дұрыс, [қателер], түсіндірме]; бірнеше дұрыс жауап data/multi.js ішінде */
function lessonQuestions(id) {
  const P = (window.PLUS || {})[id], out = P && P.q ? P.q.map(x => ({ q: x[0], right: [].concat(x[1]), wrong: [].concat(x[2]), why: x[3] || '', from: id })) : [];
  for (const m of window.MULTI || []) if (m[0] === id) out.push({ q: m[1], right: m[2], wrong: m[3], why: m[4] || '', from: id });
  if (window.QT) out.push(...QT.of(id));
  return out;
}
const seenN = q => { const a = Store.s.seen[Store.qid(q)]; return a ? a[0] + a[1] : 0; };
// Сабақтардан біркелкі іріктеу: әр айналымда әр сабақтан бір сұрақ. Бұрын шықпаған сұрақтар алдымен алынады, сондықтан қор бітпейінше қайталанбайды
function pickQuestions(ids, N, r) {
  const fresh = L => U.shuffle(L, r).map(q => [seenN(q), q]).sort((a, b) => a[0] - b[0]), pools = ids.map(id => fresh(lessonQuestions(id))).filter(p => p.length), out = [], had = new Set();
  for (let round = 0; out.length < N && pools.some(p => p[round]); round++) for (const p of U.shuffle(pools.filter(p => p[round]), r).sort((a, b) => a[round][0] - b[round][0])) { const q = p[round][1], k = q.x || q.q; if (out.length < N && !had.has(k)) { had.add(k); out.push(q); } }
  return U.shuffle(out, r);
}
const bankInfo = ids => { const L = ids.flatMap(lessonQuestions); return { n: L.length, fresh: L.filter(q => !seenN(q)).length }; };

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
