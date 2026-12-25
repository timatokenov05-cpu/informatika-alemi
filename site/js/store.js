/* Оқушының прогресі: XP, деңгей, сабақтар, тесттер, қателер, жетістіктер, күнделікті тапсырмалар.
   Дерек осы браузердің localStorage қоймасында тұрады; аккаунт болса, js/account.js оны сервермен біріктіріп отырады (merge). */
'use strict';
const Store = (() => {
  const KEY = 'ia:state', BAK = 'ia:state:bak', V = 2;
  const PASS = 60;                       // сабақ тестінен өту шегі, %
  /* XP ережесі: әр сұрақ, тапсырма, сабақ, ойын деңгейі үшін ұпай БІР рет беріледі, қайталағанда ұпай қосылмайды (нәтиже сақталады).
     Берілген ұпайдың бәрі led (кілт → XP), seen[2] және prac[].s ішінде тұрады, сондықтан екі құрылғыда да екі рет есептелмейді. */
  const XP = { q: [4, 5, 6], hard: 3, ai: 5, aiDay: 50, lesson: 30, pass: 10, top: 10, fix: 3, read: 5, work: 15, game: { e: 5, m: 10, h: 20 }, prac: { e: 5, m: 10, h: 15 }, py: { e: 10, m: 20, h: 30 }, exam: 50, final: 60, level: 60, world: 150, daily: 15, dailyAll: 20, rev: 2, week: 40, chal: 80, special: 100 };
  const GAP = [1, 3, 7];                 // түзетілген қате неше күннен кейін қайта сұралады
  const pad = n => String(n).padStart(2, '0');
  const day = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const weekId = (d = day()) => { const [y, m, x] = d.split('-').map(Number); return shift(d, -((new Date(y, m - 1, x).getDay() + 6) % 7)); };   // аптаның дүйсенбісі
  const shift = (ds, k) => { const [y, m, d] = ds.split('-').map(Number); return day(new Date(y, m - 1, d + k)); };

  const blank = () => ({
    v: V, created: Date.now(), last: 0,
    profile: { name: '', grade: 0, avatar: 0, cover: 0 },
    xp: 0, xp0: 0, led: {}, days: {}, lessons: {}, topics: {}, seen: {}, errs: {}, tests: [], prac: {}, log: [], pyt: {},
    trials: {}, ach: {}, daily: null, best: 0, place: null, plan: null, cls: null, races: [], tch: [], wk: null,
    cnt: { ans: 0, ok: 0, tasks: 0, tests: 0, fixed: 0, games: 0, firm: 0 }
  });
  const POOL = {
    ans: { n: 10, t: '10 дұрыс жауап беру', go: '#practice' },
    lesson: { n: 1, t: 'Бір сабақтың тестінен өту', go: '' },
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
    if (!o.q || !right.length) return null; if (e.chosen) o.chosen = TL(e.chosen); if (e.m) o.m = N(e.m); if (e.x && /^\w{1,12}$/.test(e.x)) { o.x = e.x; if (!o.wrong.length) o.wrong = ['']; }
    if (e.p) { const rd = redoOf(e.redo); if (!rd || rd.type !== e.p) return null; o.p = rd.type; o.redo = rd; } else if (!o.wrong.length) return null;
    if (o.fixed && isObj(e.rv)) o.rv = { n: N(e.rv.n, 0, 5), due: N(e.rv.due) }; return o;
  };
  const LOGK = ['read', 'lesson', 'test', 'work', 'game', 'prac', 'py', 'ach', 'lvl', 'daily', 'week', 'world', 'cert', 'place'];
  const logOf = L => (Array.isArray(L) ? L : []).slice(-1000).filter(e => isObj(e) && LOGK.includes(e.k)).map(e => { const o = { ts: N(e.ts), k: e.k, v: /^[\w-]{0,24}$/.test(e.v || '') ? T(e.v, 24) : '' }; if (e.xp) o.xp = N(e.xp, 0, 1e5); if (e.n) o.n = N(e.n, 0, 1e5); return o; });
  const planOf = p => { if (!isObj(p) || !Array.isArray(p.days)) return null; const days = p.days.slice(0, 30).map(d => ({ d: DAY.test(d && d.d) ? d.d : '', items: (d && Array.isArray(d.items) ? d.items : []).slice(0, 6).filter(x => isObj(x) && /^[LEP]:[\w-]{1,20}$/.test(x.id)).map(x => ({ id: x.id, why: T(x.why, 240), n0: N(x.n0), ...(x.add ? { add: 1 } : {}) })) })).filter(d => d.d && d.items.length); return days.length ? { ts: N(p.ts), up: DAY.test(p.up) ? p.up : '', note: T(p.note, 300), by: p.by === 'ai' ? 'ai' : 'site', goal: T(p.goal, 160), summary: T(p.summary, 800), days } : null; };
  const clsOf = c => isObj(c) && /^[A-Z2-9]{6}$/.test(c.code) && /^[\w.]{10,60}$/.test(c.token) ? { code: c.code, token: c.token, name: T(c.name, 40), nick: T(c.nick, 24), up: N(c.up), tasks: (Array.isArray(c.tasks) ? c.tasks : []).slice(0, 30).filter(isObj).map(t => ({ id: T(t.id, 12), lessons: (Array.isArray(t.lessons) ? t.lessons : []).filter(x => LID.test(x)).slice(0, 10), prac: isObj(t.prac) && /^\w{1,12}$/.test(t.prac.k) ? { k: t.prac.k, n: N(t.prac.n, 1, 50), from: N(t.prac.from === undefined ? t.from : t.prac.from) } : null, note: T(t.note, 120), due: DAY.test(t.due) ? t.due : '', ts: N(t.ts) })), board: boardOf(c.board) } : null;
  const boardOf = b => Array.isArray(b) ? b.slice(0, 60).filter(isObj).map(x => ({ nick: T(x.nick, 24), xp: N(x.xp, 0, 20000), me: !!x.me })) : null;
  const raceOf = c => isObj(c) && /^[A-Z2-9]{6}$/.test(c.code) && /^[\w.]{10,60}$/.test(c.token) ? { code: c.code, token: c.token, name: T(c.name, 40), nick: T(c.nick, 24), board: boardOf(c.board) || [], up: N(c.up) } : null;
  const tchOf = c => isObj(c) && /^[A-Z2-9]{6}$/.test(c.code) && /^[0-9a-f]{32}$/.test(c.key) ? { code: c.code, key: c.key, name: T(c.name, 40) || 'Сынып' } : null;
  const arr = (x, f, n) => (Array.isArray(x) ? x : []).map(f).filter(Boolean).slice(0, n);
  const fix = x => {
    if (!isObj(x) || !isObj(x.profile)) return null;
    const P = x.profile, g = N(P.grade, 0, 11), cnt = isObj(x.cnt) ? x.cnt : {}, D = x.daily, W = x.wk;
    const o = {
      v: V, created: N(x.created) || Date.now(), last: N(x.last),
      profile: { name: T(P.name, 30), grade: g >= 5 ? g : 0, avatar: N(P.avatar, 0, 11), cover: N(P.cover, 0, 3) },
      xp: N(x.xp, 0, 1e8), xp0: N(x.xp0, 0, 1e8), led: map(x.led, v => N(v, 0, 1e4), /^[\w:.-]{1,60}$/), best: N(x.best, 0, 1e4),
      days: map(x.days, d => isObj(d) ? { xp: N(d.xp), a: N(d.a), c: N(d.c), t: N(d.t), l: N(d.l), m: N(d.m, 0, 86400) } : null, DAY),
      lessons: map(x.lessons, l => { if (!isObj(l)) return null; const o = {}; for (const k of ['t', 'r', 'e', 'd', 'n', 'p']) if (l[k]) o[k] = N(l[k]); if (/^[a-z]{2,10}$/.test(l.s || '')) o.s = l.s; if (l.n || l.b) o.b = N(l.b, 0, 100); if (isObj(l.g)) { o.g = {}; for (const k of ['e', 'm', 'h']) if (l.g[k]) o.g[k] = N(l.g[k], 0, 3); } return o; }, LID),
      topics: map(x.topics, t => isObj(t) ? { c: N(t.c), n: N(t.n), r: T(t.r, 20).replace(/[^01]/g, '') } : null),
      seen: map(x.seen, a => Array.isArray(a) ? [N(a[0], 0, 1e5), N(a[1], 0, 1e5), N(a[2], 0, 50)] : null),
      errs: map(x.errs, errOf),
      tests: (Array.isArray(x.tests) ? x.tests : []).slice(-300).filter(isObj).map(t => ({ kind: /^[a-z]{2,10}$/.test(t.kind) ? t.kind : 'lesson', ref: /^[\w-]{0,20}$/.test(t.ref || '') ? T(t.ref, 20) : '', title: T(t.title, 200), n: N(t.n, 0, 1000), c: N(t.c, 0, 1000), pc: N(t.pc, 0, 100), sec: N(t.sec, 0, 1e6), ts: N(t.ts), xp: N(t.xp, 0, 1e5), ...(isObj(t.w) ? { w: map(t.w, p => Array.isArray(p) ? [N(p[0], 0, 1e3), N(p[1], 0, 1e3)] : null, /^\w{2,6}$/) } : {}), ...(t.lim ? { lim: N(t.lim, 0, 1e5) } : {}) })),
      prac: map(x.prac, p => isObj(p) ? { n: N(p.n), c: N(p.c), s: map(p.s, v => N(v, 0, 100)) } : null, /^\w{1,12}$/),
      trials: map(x.trials, v => N(v) || null, /^[\w-]{1,20}$/), ach: map(x.ach, v => N(v) || null, /^\w{1,12}$/),
      daily: isObj(D) && DAY.test(D.d) && Array.isArray(D.list) ? { d: D.d, list: D.list.filter(q => isObj(q) && POOL[q.k]).map(q => ({ k: q.k, v: N(q.v, 0, 1e4), done: N(q.done) })), all: N(D.all, 0, 1) } : null,
      place: isObj(x.place) && isObj(x.place.w) ? { ts: N(x.place.ts), g: N(x.place.g, 5, 11), w: map(x.place.w, w => isObj(w) ? { g: N(w.g, 0, 11), c: N(w.c, 0, 9), n: N(w.n, 0, 9), max: N(w.max, 0, 11) } : null, /^\w{2,6}$/) } : null,
      plan: planOf(x.plan), cls: clsOf(x.cls), races: arr(x.races, raceOf, 5), tch: arr(x.tch, tchOf, 20),
      wk: isObj(W) && DAY.test(W.id) ? { id: W.id, q: TL(W.q, 20).filter(k => /^\w+$/.test(k)) } : null, log: logOf(x.log),
      pyt: map(x.pyt, v => isObj(v) ? { t: N(v.t), code: T(v.code, 3000) } : null, /^\w{1,12}$/),
      cnt: { ans: N(cnt.ans), ok: N(cnt.ok), tasks: N(cnt.tasks), tests: N(cnt.tests), fixed: N(cnt.fixed), games: N(cnt.games), firm: N(cnt.firm) }
    };
    if (N(x.v) < 2) upgrade(o); o.xp = total(o); return o;
  };
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
  const total = o => o.xp0 + sum(o.led) + Object.values(o.seen).reduce((a, x) => a + (x[2] || 0), 0) + Object.values(o.prac).reduce((a, p) => a + sum(p.s), 0);
  // Ескі жазба (v1): бұрын алынған ұпай сол күйі қалады, не үшін берілгені жаңа тізімге түседі
  const upgrade = o => {
    const old = o.xp, L = o.led; o.xp0 = 0;
    for (const [id, l] of Object.entries(o.lessons)) { if (l.r) L['r:' + id] = XP.read; if (l.d) L['l:' + id] = XP.lesson; if (l.p) L['w:' + id] = XP.work; for (const [lv, st] of Object.entries(l.g || {})) L[`g:${id}:${lv}`] = Math.round(XP.game[lv] * st / 3); }
    for (const id in o.trials) L['v:' + id] = id.includes('-') ? XP.level : XP.world;
    for (const a of Object.values(o.seen)) a[2] = a[0] ? 5 : 0;
    for (const p of Object.values(o.prac)) for (const k in p.s) p.s[k] = 5;
    const t = total(o); if (t <= old) { o.xp0 = old - t; return; }
    for (const k in L) L[k] = 0; for (const a of Object.values(o.seen)) a[2] = 0; for (const p of Object.values(o.prac)) for (const k in p.s) p.s[k] = 0; o.xp0 = old;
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
  // Бұрын бөлек сақталған сынып кілттері прогреске көшеді, сонда аккаунтпен бірге сақталады және шыққанда жоғалмайды
  try { const L = JSON.parse(localStorage.getItem('ia:teacher')); if (Array.isArray(L)) { const N = arr(L, tchOf, 20).filter(c => !s.tch.some(x => x.code === c.code)); s.tch = [...s.tch, ...N].slice(0, 20); const j = JSON.stringify(s); localStorage.setItem(KEY, j); localStorage.removeItem('ia:teacher'); } } catch (e) { }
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
  const today = () => s.days[day()] || (s.days[day()] = { xp: 0, a: 0, c: 0, t: 0, l: 0, m: 0 });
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

  const log = (k, v = '', xp = 0) => { // бір күндегі бірдей әрекеттер (мысалы, бір тренажёр) бір жолға жиналады
    const e = ['prac', 'game'].includes(k) && s.log.slice(-6).find(x => x.k === k && x.v === v && day(new Date(x.ts)) === day());
    if (e) { e.n = (e.n || 1) + 1; if (xp) e.xp = (e.xp || 0) + xp; return; }
    const o = { ts: Date.now(), k, v: String(v) }; if (xp) o.xp = xp; s.log.push(o); if (s.log.length > 1000) s.log.splice(0, s.log.length - 1000);
  };
  // Ұпай кілті бойынша бір рет беріледі; нәтиже жақсарса, тек айырмасы қосылады
  const award = (key, n) => { const old = s.led[key] || 0; if (!(key in s.led)) s.led[key] = 0; if (n <= old) return 0; s.led[key] = n; return addXP(n - old); };
  const addXP = n => {
    if (!n) return 0;
    const before = level().n; s.xp += n; today().xp += n; bump('xp', n);
    const after = level().n;
    if (after > before) log('lvl', after);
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
      if (x.v >= POOL[k].n) { x.done = Date.now(); emit('daily', POOL[k]); log('daily', k, award(`d:${day()}:${k}`, XP.daily)); }
    }
    if (!s.daily.all && s.daily.list.every(x => x.done)) { s.daily.all = 1; emit('dailyAll'); log('daily', 'all', award(`d:${day()}:all`, XP.dailyAll)); }
  };

  /* ---------- Апталық мақсаттар мен сынақ: тек сақталған нақты деректен есептеледі ---------- */
  const inWeek = (ts, w) => weekId(day(new Date(ts))) === w;
  const weekDays = w => Array.from({ length: 7 }, (_, i) => shift(w, i));
  const chalWorld = (w = weekId()) => { const W = window.WORLDS || []; return W.length ? W[U.hash('chal' + w) % W.length].id : ''; };
  const wkBox = () => { const w = weekId(); if (!s.wk || s.wk.id !== w) s.wk = { id: w, q: [] }; return s.wk; };
  const WEEK = [
    { k: 'days', n: 5, t: 'Аптасына 5 күн оқу', xp: XP.week, go: '', v: w => weekDays(w).filter(active).length },
    { k: 'lesson', n: 3, t: '3 сабақты толық аяқтау', xp: XP.week, go: '', v: w => Object.values(s.lessons).filter(l => l.d && inWeek(l.d, w)).length },
    { k: 'prac', n: 20, t: '20 практикалық тапсырма орындау', xp: XP.week, go: '#practice', v: w => weekDays(w).reduce((a, d) => a + ((s.days[d] || {}).t || 0), 0) },
    { k: 'chal', n: 20, xp: XP.chal, go: '#race', get t() { const w = (window.WORLDS || []).find(x => x.id === chalWorld()); return `Апта сынағы: «${w ? w.short : ''}» әлемінен 20 түрлі сұраққа дұрыс жауап беру`; }, v: () => wkBox().q.length }
  ];
  const week = () => { const w = weekId(); return WEEK.map(g => { const v = Math.min(g.n, g.v(w)); return { k: g.k, n: g.n, t: g.t, xp: g.xp, go: g.go, v, done: v >= g.n }; }); };
  const checkWeek = () => { const w = weekId(); for (const g of week()) if (g.done && !((`k:${w}:${g.k}`) in s.led)) { const x = award(`k:${w}:${g.k}`, g.xp); log('week', g.k, x); emit('week', { ...g, xp: x }); } };
  const weekXP = (w = weekId()) => weekDays(w).reduce((a, d) => a + ((s.days[d] || {}).xp || 0), 0);

  /* ---------- Жетістіктер ---------- */
  const gradeLessons = g => (window.IA_GRADES || {})[g] || [];
  const worldLessons = w => ((window.WORLDS || []).find(x => x.id === w) || { lessons: [] }).lessons;
  const isDone = id => !!(s.lessons[id] && s.lessons[id].d);
  const ACH = [
    { id: 'test1', icon: 'check', t: 'Алғашқы тест', d: 'Кез келген тестті соңына дейін тапсыр', n: 1, v: () => s.cnt.tests },
    { id: 'task10', icon: 'puzzle', t: 'Алғашқы 10 тапсырма', d: '10 практикалық тапсырма не ойын орында', n: 10, v: () => s.cnt.tasks },
    { id: 'ok100', icon: 'target', t: '100 дұрыс жауап', d: '100 рет дұрыс жауап бер', n: 100, v: () => s.cnt.ok },
    { id: 'les10', icon: 'book', t: '10 сабақ аяқталды', d: 'Он сабақты толық аяқта', n: 10, v: () => Object.keys(s.lessons).filter(isDone).length },
    { id: 'les50', icon: 'book', t: '50 сабақ аяқталды', d: 'Елу сабақты толық аяқта', n: 50, v: () => Object.keys(s.lessons).filter(isDone).length },
    { id: 'fix20', icon: 'redo', t: 'Қатемен дос', d: '20 қатені түзет', n: 20, v: () => s.cnt.fixed },
    { id: 'py10', icon: 'code', t: 'Кодер', d: 'Python редакторындағы 10 есепті шеш', n: 10, v: () => Object.keys(s.pyt).length },
    { id: 'exam80', icon: 'clock', t: 'Емтиханға дайын', d: 'Кемінде 20 сұрақтық емтиханнан 80% жина', n: 80, v: () => Math.max(0, ...s.tests.filter(t => t.kind === 'exam' && t.n >= 20).map(t => t.pc)) },
    { id: 'world1', icon: 'planet', t: 'Әлемді бағындырушы', d: 'Бір әлемнің қорытынды сынағынан өт', n: 1, v: () => (window.WORLDS || []).filter(w => s.trials[w.id]).length },
    { id: 'chal', icon: 'flag', t: 'Апта сынағы', d: 'Апта сынағын орында', n: 1, v: () => Object.keys(s.led).filter(k => /^k:.*:chal$/.test(k)).length },
    { id: 'prog', icon: 'code', t: 'Бағдарламалау шебері', d: 'Бағдарламалау әлемінің 10 сабағының тестін 80%-ға тапсыр', n: 10, v: () => worldLessons('prog').filter(id => s.lessons[id] && s.lessons[id].b >= 80).length },
    { id: 'week', icon: 'flame', t: 'Бір апта үзіліссіз', d: 'Қатарынан 7 күн оқы', n: 7, v: () => Math.max(s.best, streak()) },
    { id: 'course', icon: 'trophy', t: 'Курсты толық өту', d: 'Өз сыныбыңның барлық сабағын және қорытынды тестін өт', v: () => { const L = gradeLessons(s.profile.grade); return L.filter(isDone).length + (finalOK(s.profile.grade) ? 1 : 0); }, get n() { return (gradeLessons(s.profile.grade).length || 24) + 1; } }
  ];
  const finalOK = g => s.tests.some(t => t.kind === 'final' && t.ref === String(g) && t.pc >= 70);
  const checkAch = () => { checkWeek(); for (const a of ACH) if (!s.ach[a.id] && a.v() >= a.n) { s.ach[a.id] = Date.now(); log('ach', a.id); emit('ach', a); } };

  /* ---------- Жауаптар мен қателер ---------- */
  const qid = q => q.x ? 'x' + q.x : U.hash((q.from || '') + '|' + q.q).toString(36);
  const mult = q => q.x || q.right.length > 1, qxp = q => { const g = +String(q.from).split('-')[0]; return XP.q[g <= 6 ? 0 : g <= 8 ? 1 : 2] + (mult(q) ? XP.hard : 0); };
  // Аралықпен қайталау: қате түзетілгеннен кейін 1, 3, 7 күн өткенде қайта сұралады. Үш рет те дұрыс болса, бекіді деп есептеледі
  const later = k => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime() + GAP[k] * 864e5; };
  const settle = id => {
    const e = s.errs[id]; if (!e) return 0;
    e.m = Date.now();
    if (!e.fixed) { e.fixed = Date.now(); e.rv = { n: 0, due: later(0) }; s.cnt.fixed++; const x = award('f:' + id, XP.fix); bump('fix'); return x; }
    if (!e.rv || e.rv.due > Date.now()) return 0;
    if (++e.rv.n >= GAP.length) { delete s.errs[id]; s.cnt.firm = (s.cnt.firm || 0) + 1; } else e.rv.due = later(e.rv.n);
    return award('f:' + id, XP.fix + XP.rev * (e.rv.n || 0));
  };
  const dueErrs = () => Object.entries(s.errs).filter(([, e]) => e.fixed && e.rv && e.rv.due <= Date.now()).map(([id, e]) => Object.assign({ id }, e)).sort((a, b) => a.rv.due - b.rv.due);
  const waitErrs = () => Object.values(s.errs).filter(e => e.fixed && e.rv && e.rv.due > Date.now()).length;
  const openErrs = () => Object.entries(s.errs).filter(([, e]) => !e.fixed).map(([id, e]) => Object.assign({ id }, e)).sort((a, b) => b.times - a.times || b.last - a.last);
  // q: {q, right:[…], wrong:[…], why, from}; chosen: таңдалған жауаптар
  const answer = (q, ok, chosen) => {
    const id = qid(q), seen = s.seen[id] || [0, 0, 0], t = today();
    s.cnt.ans++; t.a++;
    const L = q.from || q.topic;
    if (L) { const T = s.topics[L] || (s.topics[L] = { c: 0, n: 0, r: '' }); T.n++; if (ok) T.c++; T.r = (T.r + (ok ? '1' : '0')).slice(-20); }
    let xp = 0;
    if (ok) {
      s.cnt.ok++; t.c++;
      if (q.from) { const w = qxp(q); if (!seen[0] && !seen[2]) { seen[2] = w; xp += addXP(w); } }
      else { const k = 'ai:' + day(); xp += award(k, Math.min(XP.aiDay, (s.led[k] || 0) + XP.ai)); }   // ИнфоAI сұрақтары шексіз, сондықтан күндік шегі бар
      const wk = wkBox(), ln = q.from && (window.LESSON || LESSON)[q.from]; if (ln && ln.world === chalWorld() && wk.q.length < 20 && !wk.q.includes(id)) wk.q.push(id);
      bump('ans');
      xp += settle(id);
    } else {
      const e = s.errs[id] || (s.errs[id] = { q: q.q, right: q.right, wrong: q.wrong, why: q.why || '', from: q.from || '', topic: q.topic || '', times: 0 }); if (q.x) e.x = q.x;
      e.times++; e.last = e.m = Date.now(); e.fixed = 0; delete e.rv; e.chosen = chosen;
    }
    seen[ok ? 0 : 1]++; s.seen[id] = seen;
    return xp;
  };
  const lesson = id => s.lessons[id] || (s.lessons[id] = {});
  /* Сабақ бөліктері: теория, мысал, интерактивті тапсырма (ойын не практикалық жұмыс), тест. Бәрі өтілгенде сабақ автоматты түрде аяқталады */
  const parts = id => { const L = s.lessons[id] || {}; return { theory: !!L.r, examples: !!L.e, practice: !!L.p || Object.values(L.g || {}).some(Boolean), test: (L.b || 0) >= PASS }; };
  const finish = id => { const L = lesson(id); if (L.d || !Object.values(parts(id)).every(Boolean)) return 0; L.d = Date.now(); today().l++; const x = award('l:' + id, XP.lesson); log('lesson', id, x); emit('lesson', { id, xp: x }); return x; };
  const readLesson = id => { const L = lesson(id); if (L.r) return 0; L.r = Date.now(); const x = award('r:' + id, XP.read); log('read', id, x); finish(id); checkAch(); save(); return x; };
  const examples = id => { const L = lesson(id); if (L.e) return; L.e = Date.now(); finish(id); checkAch(); save(); };
  const visit = id => { lesson(id).t = Date.now(); save(); };
  const at = (id, sec) => { const L = lesson(id); if (L.s === sec) return; L.s = sec; L.t = Date.now(); save(); };
  // Тест аяқталды: kind — lesson | level | world | final | exam | mistakes | ai | blitz | marathon | special
  const test = t => {
    let bonus = 0;
    const pc = t.n ? Math.round(t.c / t.n * 100) : 0, ref = String(t.ref || '');
    const rec = { kind: t.kind, ref, title: t.title, n: t.n, c: t.c, pc, sec: Math.round(t.sec || 0), ts: Date.now() }; if (t.w) rec.w = t.w; if (t.lim) rec.lim = t.lim;
    s.cnt.tests++;
    if (t.kind === 'lesson') {
      const L = lesson(ref); L.n = (L.n || 0) + 1; L.b = Math.max(L.b || 0, pc); L.t = Date.now();
      if (pc >= PASS) { bump('lesson'); bonus += award('t:' + ref, XP.pass + (pc >= 90 ? XP.top : 0)); bonus += finish(ref); }
    } else if ((t.kind === 'level' || t.kind === 'world') && pc >= 70) { if (!s.trials[ref]) { s.trials[ref] = Date.now(); if (t.kind === 'world') log('world', ref, XP.world); } bonus += award('v:' + ref, t.kind === 'world' ? XP.world : XP.level); }
    else if (t.kind === 'final' && pc >= 70) bonus += award('fin:' + ref, XP.final);
    else if (t.kind === 'exam' && pc >= 50) bonus += award('e:' + day(), Math.round(Math.min(XP.exam, t.n * 1.5) * (pc >= 70 ? 1 : 0.5)));   // емтихан ұпайы күніне бір рет, көлеміне қарай
    else if (t.kind === 'special' && pc >= 70) bonus += award('sm:' + ref, XP.special);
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
      const w = XP.prac[lv] || XP.prac.e; P.c++; s.cnt.ok++; t.c++; t.t++; s.cnt.tasks++;
      if (!(T.id in P.s)) { P.s[T.id] = w; xp = addXP(w); } bump('prac'); log('prac', type, xp); bump('ans');
      xp += settle(eid);
    } else { const e = s.errs[eid] || (s.errs[eid] = { p: type, q: T.q, right: [T.right], wrong: [], why: T.why, redo: T.redo, times: 0 }); e.times++; e.last = e.m = Date.now(); e.fixed = 0; delete e.rv; }
    s.best = Math.max(s.best, streak()); checkAch(); save();
    return xp;
  };
  const game = (id, lv, stars) => {
    const L = lesson(id); L.g = L.g || {}; const old = L.g[lv] || 0;
        L.g[lv] = Math.max(old, stars); L.t = Date.now();
    today().t++; s.cnt.games++; if (!old) s.cnt.tasks++;
    const xp = award(`g:${id}:${lv}`, Math.round(XP.game[lv] * L.g[lv] / 3)); log('game', id, xp); bump('game'); finish(id); s.best = Math.max(s.best, streak()); checkAch(); save();
    return xp;
  };
  const practical = id => { const L = lesson(id); if (L.p) return 0; L.p = Date.now(); today().t++; s.cnt.tasks++; const x = award('w:' + id, XP.work); log('work', id, x); finish(id); checkAch(); save(); return x; };
  // Python есебі: код тексеруден өтті. Ұпай бір рет, бірақ жақсартылған код сақталады
  const pyTask = (id, lv, code) => { const first = !s.pyt[id]; s.pyt[id] = { t: first ? Date.now() : s.pyt[id].t, code: String(code).slice(0, 3000) }; today().t++; if (first) { s.cnt.tasks++; bump('prac'); } const x = award('py:' + id, XP.py[lv]); if (first) log('py', id, x); s.best = Math.max(s.best, streak()); checkAch(); save(); return x; };
  const tick = sec => { const t = today(); t.m = (t.m || 0) + sec; save(); };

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

  /* ---------- Екі құрылғыдағы прогресті біріктіру ----------
     B — соңғы синхрондалған күй (жоқ болса null), O — сервердегі күй, s — осы құрылғыдағы күй.
     Санауыштар: сервердегі + осында қосылғаны. Жиындар бірігеді. Ешқайсысының нәтижесі жоғалмайды. */
  const merge = (B, O) => {
    const P = x => { try { return fix(typeof x === 'string' ? JSON.parse(x) : x); } catch (e) { return null; } }; B = B && P(B); O = P(O); if (!O) return false; const A = s, b0 = B || blank(), twin = !B && A.created === O.created;
    const add = (a, b, o) => twin ? Math.max(a || 0, o || 0) : Math.max(0, (o || 0) + (a || 0) - (b || 0)), min = (a, o) => a && o ? Math.min(a, o) : a || o || 0, max = (a, o) => Math.max(a || 0, o || 0);
    const keys = (...x) => [...new Set(x.flatMap(y => Object.keys(y || {})))], each = (a, o, f) => Object.fromEntries(keys(a, o).map(k => [k, f(k)]).filter(x => x[1] != null)), J = JSON.stringify;
    const pick = (a, b, o) => J(a) === J(b) ? o : J(o) === J(b) ? a : !a ? o : !o ? a : (a.ts || a.up || 0) >= (o.ts || o.up || 0) ? a : o;
    const union = (a, o, k, n) => { const M = new Map(); for (const x of [...o, ...a]) { const y = M.get(k(x)); if (!y || (x.n || 0) > (y.n || 0)) M.set(k(x), x); } return [...M.values()].sort((x, y) => x.ts - y.ts).slice(-n); };
    const list = (a, b, o) => { const has = (L, c) => L.some(x => x.code === c), out = o.filter(x => has(a, x.code) || !has(b, x.code)).map(x => { const y = a.find(z => z.code === x.code); return y && (y.up || 0) > (x.up || 0) ? y : x; }); for (const x of a) if (!has(o, x.code) && !has(b, x.code)) out.push(x); return out; };
    const N0 = blank(), M = { ...N0, created: min(A.created, O.created), last: max(A.last, O.last), xp0: add(A.xp0, b0.xp0, O.xp0), best: max(A.best, O.best) };
    M.profile = B ? each(A.profile, O.profile, k => A.profile[k] !== B.profile[k] ? A.profile[k] : O.profile[k]) : { ...O.profile, name: O.profile.name || A.profile.name, grade: O.profile.grade || A.profile.grade };
    M.led = each(A.led, O.led, k => max(A.led[k], O.led[k]));
    M.days = each(A.days, O.days, d => { const x = {}; for (const k of ['xp', 'a', 'c', 't', 'l', 'm']) x[k] = add((A.days[d] || {})[k], (b0.days[d] || {})[k], (O.days[d] || {})[k]); return x; });
    M.lessons = each(A.lessons, O.lessons, id => { const a = A.lessons[id] || {}, o = O.lessons[id] || {}, x = { ...o, ...a }; for (const k of ['r', 'e', 'd', 'p']) x[k] = min(a[k], o[k]); x.t = max(a.t, o.t); x.n = add(a.n, (b0.lessons[id] || {}).n, o.n); x.b = max(a.b, o.b); x.s = max(a.t) >= max(o.t) ? a.s : o.s; if (a.g || o.g) x.g = each(a.g, o.g, k => max((a.g || {})[k], (o.g || {})[k])); return x; });
    M.topics = each(A.topics, O.topics, id => { const e = { c: 0, n: 0, r: '' }, a = A.topics[id] || e, b = b0.topics[id] || e, o = O.topics[id] || e; if (twin) return a.n >= o.n ? a : o; const nw = Math.min(20, Math.max(0, a.n - b.n)); return { c: add(a.c, b.c, o.c), n: add(a.n, b.n, o.n), r: (o.r + (nw ? a.r.slice(-nw) : '')).slice(-20) }; });
    M.seen = each(A.seen, O.seen, id => { const a = A.seen[id] || [0, 0, 0], b = b0.seen[id] || [0, 0, 0], o = O.seen[id] || [0, 0, 0]; return [add(a[0], b[0], o[0]), add(a[1], b[1], o[1]), max(a[2], o[2])]; });
    const mt = e => Math.max(e.m || 0, e.last || 0, e.fixed || 0);
    M.errs = each(A.errs, O.errs, id => { const a = A.errs[id], b = b0.errs[id], o = O.errs[id]; if (a && o) return mt(a) >= mt(o) ? a : o; const x = a || o; return b && mt(x) <= mt(b) ? null : x; });
    M.prac = each(A.prac, O.prac, k => { const e = { n: 0, c: 0, s: {} }, a = A.prac[k] || e, b = b0.prac[k] || e, o = O.prac[k] || e; return { n: add(a.n, b.n, o.n), c: add(a.c, b.c, o.c), s: each(a.s, o.s, i => max(a.s[i], o.s[i])) }; });
    M.tests = union(A.tests, O.tests, t => `${t.ts}|${t.kind}|${t.ref}`, 300); M.log = union(A.log, O.log, e => `${e.ts}|${e.k}|${e.v}`, 1000);
    M.trials = each(A.trials, O.trials, k => min(A.trials[k], O.trials[k])); M.ach = each(A.ach, O.ach, k => min(A.ach[k], O.ach[k]));
    M.pyt = each(A.pyt, O.pyt, k => { const a = A.pyt[k], o = O.pyt[k], b = b0.pyt[k]; return !a ? o : !o ? a : b && J(a) === J(b) ? o : a; });
    const da = A.daily, dd = O.daily; M.daily = !da || !dd || da.d !== dd.d ? (!da || (dd && dd.d > da.d) ? dd : da) : { d: dd.d, all: max(da.all, dd.all), list: dd.list.map(x => { const y = da.list.find(z => z.k === x.k); return y ? { k: x.k, v: max(x.v, y.v), done: min(x.done, y.done) } : x; }) };
    const wa = A.wk, wo = O.wk; M.wk = !wa || !wo || wa.id !== wo.id ? (!wa || (wo && wo.id > wa.id) ? wo : wa) : { id: wo.id, q: [...new Set([...wo.q, ...wa.q])].slice(0, 20) };
    M.place = pick(A.place, b0.place, O.place); M.plan = pick(A.plan, b0.plan, O.plan); M.cls = pick(A.cls, b0.cls, O.cls); M.races = list(A.races, b0.races, O.races).slice(0, 5); M.tch = list(A.tch, b0.tch, O.tch).slice(0, 20);
    for (const k in N0.cnt) M.cnt[k] = add(A.cnt[k], b0.cnt[k], O.cnt[k]);
    s = fix(M); bakAt = 0; save(); return true;
  };
  const hasProgress = () => s.xp > 0 || s.cnt.ans > 0 || Object.keys(s.lessons).length > 0;

  return {
    merge, hasProgress, examples, at, parts, pyTask, tick, week, weekId, weekXP, chalWorld, log, qxp,
    note(k, v, xp) { log(k, v, xp); save(); },
    raw: () => JSON.stringify(s),
    adopt(x) { let y = null; try { y = fix(typeof x === 'string' ? JSON.parse(x) : x); } catch (e) { } if (!y) return false; s = y; bakAt = 0; save(); return true; },
    dueErrs, waitErrs, planDone, planStat, GAP,
    put(k, v) { if (['place', 'plan', 'cls', 'races', 'tch'].includes(k)) { s[k] = v; if (k === 'place' && v) log('place'); save(); } },
    PASS, XP, ACH, UNLOCKS, day, shift, need, has, level, streak, active, daily, isDone, finalOK, qid, answer, readLesson, visit, test, task, game, practical, mastery, masteryOf, progress, openErrs,
    get s() { return s; }, get recovered() { return recovered; },
    get ok() { return !broken; },
    on: f => subs.push(f),
    save,
    profile(p) { Object.assign(s.profile, p); s.profile = fix({ profile: s.profile }).profile; checkAch(); save(); },
    dropErr(id) { if (s.errs[id]) { delete s.errs[id]; save(); } },
    export: () => JSON.stringify({ ...s, cls: null, races: [], tch: [] }),   // файл басқа біреуге берілуі мүмкін: кілттер қосылмайды
    import(txt) { let x = null; try { const j = JSON.parse(txt); x = isObj(j) && isObj(j.cnt) ? fix(j) : null; } catch (e) { } if (!x) return false; for (const k of ['cls', 'races', 'tch']) if (!x[k] || !x[k].length) x[k] = s[k]; s = x; bakAt = 0; save(); return true; },
    reset() { s = blank(); bakAt = 0; try { localStorage.removeItem(BAK); } catch (e) { } save(); }
  };
})();
