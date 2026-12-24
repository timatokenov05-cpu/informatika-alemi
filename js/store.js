/* Оқушының прогресі: XP, деңгей, сабақтар, тесттер, қателер, жетістіктер, күнделікті тапсырмалар.
   Барлығы осы браузердің localStorage қоймасында сақталады. */
'use strict';
const Store = (() => {
  const KEY = 'ia:state', BAK = 'ia:state:bak', V = 1;
  const PASS = 60;                       // сабақ тестінен өту шегі, %
  const XP = { first: 5, multi: 8, again: 1, lesson: 30, fix: 3, read: 5, exam: 30, level: 60, world: 150, daily: 15, dailyAll: 20 };
  const pad = n => String(n).padStart(2, '0');
  const day = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const shift = (ds, k) => { const [y, m, d] = ds.split('-').map(Number); return day(new Date(y, m - 1, d + k)); };

  const blank = () => ({
    v: V, created: Date.now(), last: 0,
    profile: { name: '', grade: 0, avatar: 0, cover: 0 },
    xp: 0, days: {}, lessons: {}, topics: {}, seen: {}, errs: {}, tests: [], prac: {},
    trials: {}, ach: {}, daily: null, best: 0,
    cnt: { ans: 0, ok: 0, tasks: 0, tests: 0, fixed: 0, games: 0 }
  });
  const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
  // Ескі немесе бүлінген жазбаны қазіргі пішімге келтіру
  const fix = x => {
    if (!isObj(x) || !isObj(x.profile)) return null;
    const b = blank(), out = Object.assign(b, x);
    out.profile = Object.assign(blank().profile, x.profile);
    out.cnt = Object.assign(blank().cnt, isObj(x.cnt) ? x.cnt : {});
    for (const k of ['days', 'lessons', 'topics', 'seen', 'errs', 'prac', 'trials', 'ach']) if (!isObj(out[k])) out[k] = {};
    if (!Array.isArray(out.tests)) out.tests = [];
    out.xp = Math.max(0, Math.floor(+out.xp || 0));
    out.profile.name = String(out.profile.name || '').slice(0, 30);
    out.profile.grade = [5, 6, 7, 8, 9, 10, 11].includes(+out.profile.grade) ? +out.profile.grade : 0;
    out.v = V;
    return out;
  };
  const read = k => { try { return fix(JSON.parse(localStorage.getItem(k))); } catch (e) { return null; } };

  let s, broken = false, recovered = false, bakAt = 0;
  const subs = [];
  const emit = (type, data) => subs.forEach(f => { try { f(type, data); } catch (e) { console.error(e); } });

  const load = () => {
    let raw = null; try { raw = localStorage.getItem(KEY); } catch (e) { broken = true; }
    s = raw ? read(KEY) : null;
    if (raw && !s) { s = read(BAK); recovered = true; }
    if (!s) s = blank();
    else try { localStorage.setItem(BAK, JSON.stringify(s)); } catch (e) { }
  };
  const save = () => {
    s.last = Date.now();
    try { const j = JSON.stringify(s); localStorage.setItem(KEY, j); broken = false; if (Date.now() - bakAt > 300000) { bakAt = Date.now(); localStorage.setItem(BAK, j); } }
    catch (e) { if (!broken) { broken = true; emit('nosave'); } }
    emit('change');
  };
  load();
  // Басқа қойындыда өзгерсе — осында да жаңарту
  window.addEventListener('storage', e => { if (e.key === KEY && e.newValue) { const n = read(KEY); if (n) { s = n; emit('change'); } } });

  /* ---------- Деңгей ---------- */
  const need = n => 25 * (n - 1) * (n + 2);            // n-деңгейге керек жалпы XP: 0, 100, 250, 450, 700, 1000…
  const levelOf = xp => { let n = 1; while (need(n + 1) <= xp) n++; return n; };
  const level = () => { const n = levelOf(s.xp), a = need(n), b = need(n + 1); return { n, from: a, to: b, in: s.xp - a, size: b - a, pc: Math.round((s.xp - a) / (b - a) * 100) }; };
  const UNLOCKS = [
    { lv: 2, k: 'avatars', t: 'Алты жаңа аватар' },
    { lv: 3, k: 'blitz', t: '«Блиц» режимі: 60 секундта жауап беру' },
    { lv: 4, k: 'covers', t: 'Профиль мұқабалары' },
    { lv: 5, k: 'freeze', t: 'Серияны қорғау: аптасына бір күн өткізіп алсаң да үзілмейді' },
    { lv: 7, k: 'marathon', t: '«Марафон» режимі: үш қатеге дейін ойнайсың' },
    { lv: 10, k: 'gold', t: 'Аватардың алтын жиегі' }
  ];
  const has = k => { const u = UNLOCKS.find(x => x.k === k); return !u || level().n >= u.lv; };

  /* ---------- Күндер мен серия ---------- */
  const today = () => s.days[day()] || (s.days[day()] = { xp: 0, a: 0, c: 0, t: 0, l: 0 });
  const active = d => { const x = s.days[d]; return !!x && (x.a + x.t + x.l) > 0; };
  const streak = () => {
    let d = day(), n = 0, since = 99;
    if (!active(d)) d = shift(d, -1);
    for (;;) {
      if (active(d)) { n++; since++; d = shift(d, -1); }
      else if (n && has('freeze') && since >= 6 && active(shift(d, -1))) { since = 0; d = shift(d, -1); }
      else break;
    }
    return n;
  };

  const addXP = n => {
    if (!n) return 0;
    const before = level().n; s.xp += n; today().xp += n; bump('xp', n);
    const after = level().n;
    if (after > before) emit('level', { n: after, unlocks: UNLOCKS.filter(u => u.lv > before && u.lv <= after) });
    return n;
  };

  /* ---------- Күнделікті тапсырмалар ---------- */
  const POOL = {
    ans: { n: 10, t: '10 дұрыс жауап беру', go: '#practice' },
    lesson: { n: 1, t: 'Бір сабақтың тестін тапсыру', go: '' },
    prac: { n: 5, t: 'Практикада 5 тапсырма шешу', go: '#practice' },
    fix: { n: 3, t: '3 қатені түзету', go: '#mistakes' },
    game: { n: 1, t: 'Кез келген сабақтың ойынын өту', go: '' },
    xp: { n: 60, t: '60 XP жинау', go: '' }
  };
  const daily = () => {
    if (!s.daily || s.daily.d !== day() || !Array.isArray(s.daily.list)) {
      const r = U.rng(U.hash(day() + s.created));
      const keys = U.shuffle(Object.keys(POOL).filter(k => k !== 'lesson' && (k !== 'fix' || openErrs().length >= 3)), r).slice(0, 2);
      s.daily = { d: day(), list: ['lesson', ...keys].map(k => ({ k, v: 0, done: 0 })), all: 0 };
    }
    return s.daily.list.map(x => Object.assign({}, POOL[x.k], x));
  };
  const bump = (k, n = 1) => {
    daily();
    for (const x of s.daily.list) if (x.k === k && !x.done) {
      x.v = Math.min(POOL[k].n, x.v + n);
      if (x.v >= POOL[k].n) { x.done = Date.now(); emit('daily', POOL[k]); addXP(XP.daily); }
    }
    if (!s.daily.all && s.daily.list.every(x => x.done)) { s.daily.all = 1; emit('dailyAll'); addXP(XP.dailyAll); }
  };

  /* ---------- Жетістіктер ---------- */
  const gradeLessons = g => (window.IA_GRADES || {})[g] || [];
  const worldLessons = w => ((window.WORLDS || []).find(x => x.id === w) || { lessons: [] }).lessons;
  const isDone = id => !!(s.lessons[id] && s.lessons[id].d);
  const ACH = [
    { id: 'test1', icon: 'check', t: 'Алғашқы тест', d: 'Кез келген тестті соңына дейін тапсыр', n: 1, v: () => s.cnt.tests },
    { id: 'task10', icon: 'puzzle', t: 'Алғашқы 10 тапсырма', d: '10 практикалық тапсырма не ойын орында', n: 10, v: () => s.cnt.tasks },
    { id: 'ok100', icon: 'target', t: '100 дұрыс жауап', d: '100 рет дұрыс жауап бер', n: 100, v: () => s.cnt.ok },
    { id: 'prog', icon: 'code', t: 'Бағдарламалау шебері', d: 'Бағдарламалау әлемінің 10 сабағының тестін 80%-ға тапсыр', n: 10, v: () => worldLessons('prog').filter(id => s.lessons[id] && s.lessons[id].b >= 80).length },
    { id: 'week', icon: 'flame', t: 'Бір апта үзіліссіз', d: 'Қатарынан 7 күн оқы', n: 7, v: () => Math.max(s.best, streak()) },
    { id: 'course', icon: 'trophy', t: 'Курсты толық өту', d: 'Өз сыныбыңның барлық сабағын және қорытынды тестін өт', v: () => { const L = gradeLessons(s.profile.grade); return L.filter(isDone).length + (finalOK(s.profile.grade) ? 1 : 0); }, get n() { return (gradeLessons(s.profile.grade).length || 24) + 1; } }
  ];
  const finalOK = g => s.tests.some(t => t.kind === 'final' && t.ref === String(g) && t.pc >= 70);
  const checkAch = () => { for (const a of ACH) if (!s.ach[a.id] && a.v() >= a.n) { s.ach[a.id] = Date.now(); emit('ach', a); } };

  /* ---------- Жауаптар мен қателер ---------- */
  const qid = q => U.hash((q.from || '') + '|' + q.q).toString(36);
  const openErrs = () => Object.entries(s.errs).filter(([, e]) => !e.fixed).map(([id, e]) => Object.assign({ id }, e)).sort((a, b) => b.times - a.times || b.last - a.last);
  // q: {q, right:[…], wrong:[…], why, from}; chosen: таңдалған жауаптар
  const answer = (q, ok, chosen) => {
    const id = qid(q), seen = s.seen[id] || [0, 0], t = today();
    s.cnt.ans++; t.a++;
    const L = q.from || q.topic;
    if (L) { const T = s.topics[L] || (s.topics[L] = { c: 0, n: 0, r: '' }); T.n++; if (ok) T.c++; T.r = (T.r + (ok ? '1' : '0')).slice(-20); }
    let xp = 0;
    if (ok) {
      s.cnt.ok++; t.c++;
      xp += addXP(seen[0] ? XP.again : q.right.length > 1 ? XP.multi : XP.first);
      bump('ans');
      const e = s.errs[id];
      if (e && !e.fixed) { e.fixed = Date.now(); s.cnt.fixed++; xp += addXP(XP.fix); bump('fix'); }
    } else {
      const e = s.errs[id] || (s.errs[id] = { q: q.q, right: q.right, wrong: q.wrong, why: q.why || '', from: q.from || '', topic: q.topic || '', times: 0 });
      e.times++; e.last = Date.now(); e.fixed = 0; e.chosen = chosen;
    }
    seen[ok ? 0 : 1]++; s.seen[id] = seen;
    return xp;
  };
  const lesson = id => s.lessons[id] || (s.lessons[id] = {});
  const readLesson = id => { const L = lesson(id); if (L.r) return 0; L.r = Date.now(); today().l++; const x = addXP(XP.read); checkAch(); save(); return x; };
  const visit = id => { lesson(id).t = Date.now(); save(); };
  // Тест аяқталды: kind — lesson | level | world | final | exam | mistakes | ai | blitz | marathon
  const test = t => {
    let bonus = 0;
    const pc = t.n ? Math.round(t.c / t.n * 100) : 0;
    const rec = { kind: t.kind, ref: String(t.ref || ''), title: t.title, n: t.n, c: t.c, pc, sec: Math.round(t.sec || 0), ts: Date.now() };
    s.cnt.tests++;
    if (t.kind === 'lesson') {
      const L = lesson(t.ref); L.n = (L.n || 0) + 1; L.b = Math.max(L.b || 0, pc); L.t = Date.now();
      if (pc >= PASS) bump('lesson');
      if (pc >= PASS && !L.d) { L.d = Date.now(); today().l++; bonus += addXP(XP.lesson); }
    } else if ((t.kind === 'level' || t.kind === 'world') && pc >= 70 && !s.trials[t.ref]) { s.trials[t.ref] = Date.now(); bonus += addXP(t.kind === 'world' ? XP.world : XP.level); }
    else if ((t.kind === 'exam' || t.kind === 'final') && pc >= 70 && !s.tests.some(x => (x.kind === 'exam' || x.kind === 'final') && x.pc >= 70 && day(new Date(x.ts)) === day())) bonus += addXP(XP.exam);
    rec.xp = (t.xp || 0) + bonus;
    s.tests.push(rec); if (s.tests.length > 300) s.tests.splice(0, s.tests.length - 300);
    s.best = Math.max(s.best, streak()); checkAch(); save();
    return { pc, bonus, rec };
  };
  // Практика тапсырмасы. T: {id, q, right, why, redo}
  const task = (type, lv, ok, T) => {
    const P = s.prac[type] || (s.prac[type] = { n: 0, c: 0, s: {} }), t = today(), eid = `p:${type}:${T.id}`; P.s = P.s || {}; P.n++; t.a++; s.cnt.ans++;
    let xp = 0;
    if (ok) {
      const first = !P.s[T.id]; P.s[T.id] = 1; P.c++; s.cnt.ok++; t.c++; t.t++; s.cnt.tasks++;
      xp = addXP(first ? { e: 5, m: 10, h: 15 }[lv] : 1); bump('prac'); bump('ans');
      const e = s.errs[eid]; if (e && !e.fixed) { e.fixed = Date.now(); s.cnt.fixed++; xp += addXP(XP.fix); bump('fix'); }
    } else { const e = s.errs[eid] || (s.errs[eid] = { p: type, q: T.q, right: [T.right], wrong: [], why: T.why, redo: T.redo, times: 0 }); e.times++; e.last = Date.now(); e.fixed = 0; }
    s.best = Math.max(s.best, streak()); checkAch(); save();
    return xp;
  };
  const game = (id, lv, stars) => {
    const L = lesson(id); L.g = L.g || {}; const old = L.g[lv] || 0;
    const base = { e: 5, m: 10, h: 20 }[lv]; const xp = stars > old ? Math.round(base * (stars - old) / 3) : 0;
    L.g[lv] = Math.max(old, stars); L.t = Date.now();
    today().t++; s.cnt.games++; if (!old) s.cnt.tasks++;
    addXP(xp); bump('game'); s.best = Math.max(s.best, streak()); checkAch(); save();
    return xp;
  };
  const practical = id => { const L = lesson(id); if (L.p) return 0; L.p = Date.now(); today().t++; s.cnt.tasks++; const x = addXP(15); checkAch(); save(); return x; };

  /* ---------- Талдау (тек сақталған деректен) ---------- */
  const mastery = id => { const T = s.topics[id]; return T && T.r ? Math.round([...T.r].filter(x => x === '1').length / T.r.length * 100) : null; };
  const masteryOf = ids => { let c = 0, n = 0; for (const id of ids) { const T = s.topics[id]; if (T && T.r) { n += T.r.length; c += [...T.r].filter(x => x === '1').length; } } return n ? { pc: Math.round(c / n * 100), n } : null; };
  const progress = ids => { const d = ids.filter(isDone).length; return { d, n: ids.length, pc: ids.length ? Math.round(d / ids.length * 100) : 0 }; };

  return {
    PASS, XP, ACH, UNLOCKS, day, shift, need, has, level, streak, active, daily, isDone, finalOK, qid, answer, readLesson, visit, test, task, game, practical, mastery, masteryOf, progress, openErrs,
    get s() { return s; }, get recovered() { return recovered; },
    get ok() { return !broken; },
    on: f => subs.push(f),
    save,
    profile(p) { Object.assign(s.profile, p); s.profile = fix(Object.assign({}, s, { profile: s.profile })).profile; checkAch(); save(); },
    dropErr(id) { if (s.errs[id]) { delete s.errs[id]; save(); } },
    export: () => JSON.stringify(s),
    import(txt) { let x = null; try { x = fix(JSON.parse(txt)); } catch (e) { } if (!x || !isObj(JSON.parse(txt).cnt)) return false; s = x; bakAt = 0; save(); return true; },
    reset() { s = blank(); bakAt = 0; try { localStorage.removeItem(BAK); } catch (e) { } save(); }
  };
})();
