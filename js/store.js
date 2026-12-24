/* Оқушының прогресі: XP, деңгей, сабақтар, тесттер, қателер, жетістіктер, күнделікті тапсырмалар.
   Барлығы осы браузердің localStorage қоймасында сақталады. */
'use strict';
const Store = (() => {
  const KEY = 'ia:state', BAK = 'ia:state:bak', V = 1;
  const PASS = 60;                       // сабақ тестінен өту шегі, %
  const XP = { first: 5, multi: 8, again: 1, lesson: 30, fix: 3, read: 5, exam: 30, level: 60, world: 150, daily: 15, dailyAll: 20, rev: 2 };
  const GAP = [1, 3, 7];                 // түзетілген қате неше күннен кейін қайта сұралады
  const pad = n => String(n).padStart(2, '0');
  const day = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const shift = (ds, k) => { const [y, m, d] = ds.split('-').map(Number); return day(new Date(y, m - 1, d + k)); };

  const blank = () => ({
    v: V, created: Date.now(), last: 0,
    profile: { name: '', grade: 0, avatar: 0, cover: 0 },
    xp: 0, days: {}, lessons: {}, topics: {}, seen: {}, errs: {}, tests: [], prac: {},
    trials: {}, ach: {}, daily: null, best: 0, place: null, plan: null, cls: null,
    cnt: { ans: 0, ok: 0, tasks: 0, tests: 0, fixed: 0, games: 0, firm: 0 }
  });
  const POOL = {
    ans: { n: 10, t: '10 дұрыс жауап беру', go: '#practice' },
    lesson: { n: 1, t: 'Бір сабақтың тестін тапсыру', go: '' },
    prac: { n: 5, t: 'Практикада 5 тапсырма шешу', go: '#practice' },
    fix: { n: 3, t: '3 қатені түзету', go: '#mistakes' },
    game: { n: 1, t: 'Кез келген сабақтың ойынын өту', go: '' },
    xp: { n: 60, t: '60 XP жинау', go: '' }
  };
  const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
  /* Жазбаны тазалау. Прогресс файлын басқа біреу жасауы мүмкін, сондықтан тек белгілі өрістер,
     шекті сандар және қысқа мәтіндер қабылданады: бөтен код бетке өтпейді. Ескі жазбалар да осы пішімге келеді. */
  const N = (v, a = 0, b = 1e13) => { const x = Math.round(Number(v)); return Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : 0; };
  const T = (v, n) => typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, n) : '';
  const TL = (v, n = 400) => (Array.isArray(v) ? v : [v]).map(x => T(x, n)).filter(Boolean).slice(0, 10);
  const LID = /^\d{1,2}-\d{2}$/, KEY_OK = /^[^<>"'&\u0000-\u001f]{1,160}$/, DAY = /^\d{4}-\d{2}-\d{2}$/;
  const map = (x, f, re = KEY_OK) => { const o = {}; if (isObj(x)) for (const [k, v] of Object.entries(x)) if (re.test(k) && k !== '__proto__') { const y = f(v, k); if (y != null) o[k] = y; } return o; };
  const redoOf = x => isObj(x) && /^\w{1,12}$/.test(x.type) ? { type: x.type, w: /^\w{0,8}$/.test(x.w || '') ? x.w || '' : '', b: N(x.b, 1, 3), lv: ['e', 'm', 'h'].includes(x.lv) ? x.lv : 'e', seed: N(x.seed, 0, 2 ** 32), seed0: N(x.seed0, 0, 2 ** 32), k: N(x.k, 0, 1e6), idx: x.idx == null ? null : N(x.idx, 0, 1e5) } : null;
  const errOf = e => {
    if (!isObj(e)) return null; const right = TL(e.right), o = { q: T(e.q, 900), right, wrong: TL(e.wrong), why: T(e.why, 900), from: LID.test(e.from) ? e.from : '', topic: T(e.topic, 200), times: N(e.times, 1, 1e5), last: N(e.last), fixed: N(e.fixed) };
    if (!o.q || !right.length) return null; if (e.chosen) o.chosen = TL(e.chosen);
    if (e.p) { const rd = redoOf(e.redo); if (!rd || rd.type !== e.p) return null; o.p = rd.type; o.redo = rd; } else if (!o.wrong.length) return null;
    if (o.fixed && isObj(e.rv)) o.rv = { n: N(e.rv.n, 0, 5), due: N(e.rv.due) }; return o;
  };
  const planOf = p => { if (!isObj(p) || !Array.isArray(p.days)) return null; const days = p.days.slice(0, 14).map(d => ({ d: DAY.test(d && d.d) ? d.d : '', items: (d && Array.isArray(d.items) ? d.items : []).slice(0, 6).filter(x => isObj(x) && /^[LEP]:[\w-]{1,20}$/.test(x.id)).map(x => ({ id: x.id, why: T(x.why, 240), n0: N(x.n0) })) })).filter(d => d.d && d.items.length); return days.length ? { ts: N(p.ts), by: p.by === 'ai' ? 'ai' : 'site', goal: T(p.goal, 160), summary: T(p.summary, 800), days } : null; };
  const clsOf = c => isObj(c) && /^[A-Z2-9]{6}$/.test(c.code) && /^[\w.]{10,60}$/.test(c.token) ? { code: c.code, token: c.token, name: T(c.name, 40), nick: T(c.nick, 24), up: N(c.up), tasks: (Array.isArray(c.tasks) ? c.tasks : []).slice(0, 20).filter(isObj).map(t => ({ id: T(t.id, 12), lessons: (Array.isArray(t.lessons) ? t.lessons : []).filter(x => LID.test(x)).slice(0, 10), note: T(t.note, 120), due: DAY.test(t.due) ? t.due : '', ts: N(t.ts) })) } : null;
  const fix = x => {
    if (!isObj(x) || !isObj(x.profile)) return null;
    const P = x.profile, g = N(P.grade, 0, 11), cnt = isObj(x.cnt) ? x.cnt : {}, D = x.daily;
    return {
      v: V, created: N(x.created) || Date.now(), last: N(x.last),
      profile: { name: T(P.name, 30), grade: g >= 5 ? g : 0, avatar: N(P.avatar, 0, 11), cover: N(P.cover, 0, 3) },
      xp: N(x.xp, 0, 1e8), best: N(x.best, 0, 1e4),
      days: map(x.days, d => isObj(d) ? { xp: N(d.xp), a: N(d.a), c: N(d.c), t: N(d.t), l: N(d.l) } : null, DAY),
      lessons: map(x.lessons, l => { if (!isObj(l)) return null; const o = {}; for (const k of ['t', 'r', 'd', 'n', 'p']) if (l[k]) o[k] = N(l[k]); if (l.n || l.b) o.b = N(l.b, 0, 100); if (isObj(l.g)) { o.g = {}; for (const k of ['e', 'm', 'h']) if (l.g[k]) o.g[k] = N(l.g[k], 0, 3); } return o; }, LID),
      topics: map(x.topics, t => isObj(t) ? { c: N(t.c), n: N(t.n), r: T(t.r, 20).replace(/[^01]/g, '') } : null),
      seen: map(x.seen, a => Array.isArray(a) ? [N(a[0], 0, 1e5), N(a[1], 0, 1e5)] : null),
      errs: map(x.errs, errOf),
      tests: (Array.isArray(x.tests) ? x.tests : []).slice(-300).filter(isObj).map(t => ({ kind: /^[a-z]{2,10}$/.test(t.kind) ? t.kind : 'lesson', ref: /^[\w-]{0,20}$/.test(t.ref || '') ? T(t.ref, 20) : '', title: T(t.title, 200), n: N(t.n, 0, 1000), c: N(t.c, 0, 1000), pc: N(t.pc, 0, 100), sec: N(t.sec, 0, 1e6), ts: N(t.ts), xp: N(t.xp, 0, 1e5) })),
      prac: map(x.prac, p => isObj(p) ? { n: N(p.n), c: N(p.c), s: map(p.s, () => 1) } : null, /^\w{1,12}$/),
      trials: map(x.trials, v => N(v) || null, /^[\w-]{1,20}$/), ach: map(x.ach, v => N(v) || null, /^\w{1,12}$/),
      daily: isObj(D) && DAY.test(D.d) && Array.isArray(D.list) ? { d: D.d, list: D.list.filter(q => isObj(q) && POOL[q.k]).map(q => ({ k: q.k, v: N(q.v, 0, 1e4), done: N(q.done) })), all: N(D.all, 0, 1) } : null,
      place: isObj(x.place) && isObj(x.place.w) ? { ts: N(x.place.ts), g: N(x.place.g, 5, 11), w: map(x.place.w, w => isObj(w) ? { g: N(w.g, 0, 11), c: N(w.c, 0, 9), n: N(w.n, 0, 9), max: N(w.max, 0, 11) } : null, /^\w{2,6}$/) } : null,
      plan: planOf(x.plan), cls: clsOf(x.cls),
      cnt: { ans: N(cnt.ans), ok: N(cnt.ok), tasks: N(cnt.tasks), tests: N(cnt.tests), fixed: N(cnt.fixed), games: N(cnt.games), firm: N(cnt.firm) }
    };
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
  // Аралықпен қайталау: қате түзетілгеннен кейін 1, 3, 7 күн өткенде қайта сұралады. Үш рет те дұрыс болса, бекіді деп есептеледі
  const later = k => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime() + GAP[k] * 864e5; };
  const settle = id => {
    const e = s.errs[id]; if (!e) return 0;
    if (!e.fixed) { e.fixed = Date.now(); e.rv = { n: 0, due: later(0) }; s.cnt.fixed++; const x = addXP(XP.fix); bump('fix'); return x; }
    if (!e.rv || e.rv.due > Date.now()) return 0;
    if (++e.rv.n >= GAP.length) { delete s.errs[id]; s.cnt.firm = (s.cnt.firm || 0) + 1; } else e.rv.due = later(e.rv.n);
    return addXP(XP.rev);
  };
  const dueErrs = () => Object.entries(s.errs).filter(([, e]) => e.fixed && e.rv && e.rv.due <= Date.now()).map(([id, e]) => Object.assign({ id }, e)).sort((a, b) => a.rv.due - b.rv.due);
  const waitErrs = () => Object.values(s.errs).filter(e => e.fixed && e.rv && e.rv.due > Date.now()).length;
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
      xp += settle(id);
    } else {
      const e = s.errs[id] || (s.errs[id] = { q: q.q, right: q.right, wrong: q.wrong, why: q.why || '', from: q.from || '', topic: q.topic || '', times: 0 });
      e.times++; e.last = Date.now(); e.fixed = 0; delete e.rv; e.chosen = chosen;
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
      xp += settle(eid);
    } else { const e = s.errs[eid] || (s.errs[eid] = { p: type, q: T.q, right: [T.right], wrong: [], why: T.why, redo: T.redo, times: 0 }); e.times++; e.last = Date.now(); e.fixed = 0; delete e.rv; }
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

  /* ---------- Оқу жоспары: орындалғаны нақты нәтиже бойынша белгіленеді ---------- */
  const planDone = x => {
    const [k, v] = [x.id[0], x.id.slice(2)], ts = s.plan ? s.plan.ts : 0;
    if (k === 'L') return s.tests.some(t => t.kind === 'lesson' && t.ref === v && t.ts >= ts && t.pc >= PASS);
    if (k === 'E') return !Object.values(s.errs).some(e => !e.fixed && !e.p && e.from === v);
    return ((s.prac[v] || {}).n || 0) - (x.n0 || 0) >= 5;
  };
  const planStat = () => { if (!s.plan) return null; const all = s.plan.days.flatMap(d => d.items), d = all.filter(planDone).length, td = day(), cur = s.plan.days.find(x => x.d >= td && x.items.some(i => !planDone(i))) || s.plan.days.find(x => x.items.some(i => !planDone(i))); return { d, n: all.length, pc: Math.round(d / all.length * 100), next: cur || null }; };

  return {
    dueErrs, waitErrs, planDone, planStat, GAP,
    put(k, v) { if (k === 'place' || k === 'plan' || k === 'cls') { s[k] = v; save(); } },
    PASS, XP, ACH, UNLOCKS, day, shift, need, has, level, streak, active, daily, isDone, finalOK, qid, answer, readLesson, visit, test, task, game, practical, mastery, masteryOf, progress, openErrs,
    get s() { return s; }, get recovered() { return recovered; },
    get ok() { return !broken; },
    on: f => subs.push(f),
    save,
    profile(p) { Object.assign(s.profile, p); s.profile = fix({ profile: s.profile }).profile; checkAch(); save(); },
    dropErr(id) { if (s.errs[id]) { delete s.errs[id]; save(); } },
    export: () => JSON.stringify(s),
    import(txt) { let x = null; try { const j = JSON.parse(txt); x = isObj(j) && isObj(j.cnt) ? fix(j) : null; } catch (e) { } if (!x) return false; s = x; bakAt = 0; save(); return true; },
    reset() { s = blank(); bakAt = 0; try { localStorage.removeItem(BAK); } catch (e) { } save(); }
  };
})();
