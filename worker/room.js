/* Топтар: мұғалімнің сыныбы (kind жоқ) және достардың жарыс тобы (kind: race). Әр топ — жеке қойма.
   Мұнда оқушының толық аты-жөні, жеке жауаптары немесе чаты сақталмайды: тек лақап ат және қорытынды сандар.
   Мұғалім кілтінің өзі емес, хеші ғана сақталады. */
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
export const hash = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s))));
const rnd = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';     // шатасатын 0/O, 1/I/L жоқ
export const newCode = () => [...crypto.getRandomValues(new Uint8Array(6))].map(x => ABC[x % ABC.length]).join('');
export const cleanCode = s => { const c = String(s || '').toUpperCase().replace(/[\s-]/g, ''); return /^[A-HJKMNP-Z2-9]{6}$/.test(c) ? c : ''; };
export const text = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const int = (v, a, b) => { const x = Math.round(Number(v)); return Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : 0; };
const lid = x => typeof x === 'string' && /^\d{1,2}-\d{2}$/.test(x), isDay = x => /^\d{4}-\d{2}-\d{2}$/.test(x);
const WORLDS = ['comp', 'info', 'algo', 'prog', 'net', 'sec', 'ai'], KINDS = ['lesson', 'level', 'world', 'final', 'exam', 'mistakes', 'ai', 'blitz', 'marathon', 'special'];
export const TRAIN = ['devices', 'order', 'flow', 'code', 'bin', 'pybug', 'excel', 'logic', 'sec', 'pc', 'blocks', 'fill', 'cyber'];
export const MAX = { students: 60, race: 20, tasks: 30, lessons: 10 }, KEEP = 300 * 864e5;
// Апта дүйсенбіден басталады (Қазақстан уақыты, UTC+5)
export const weekId = (now = Date.now()) => { const d = new Date(now + 5 * 36e5); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); };

// Оқушыдан келген дерек: тек белгілі өрістер мен шекті сандар өтеді
export function stats(x) {
  x = x && typeof x === 'object' ? x : {}; const w = {}, t = {}, obj = v => v && typeof v === 'object' ? v : {};
  for (const k of WORLDS) if (x.worlds && Number.isFinite(x.worlds[k])) w[k] = int(x.worlds[k], 0, 100);
  for (const [k, v] of Object.entries(obj(x.tasks)).slice(0, 200)) if (lid(k)) t[k] = int(v, 0, 100);
  const prac = {}; for (const k of TRAIN) if (obj(x.prac)[k]) prac[k] = int(x.prac[k], 0, 1e6);
  const wk = obj(x.wk);
  return { grade: int(x.grade, 0, 11), xp: int(x.xp, 0, 1e7), done: int(x.done, 0, 500), ans: int(x.ans, 0, 1e6), pc: int(x.pc, 0, 100), streak: int(x.streak, 0, 4000), errs: int(x.errs, 0, 5000), last: int(x.last, 0, Date.now() + 864e5), min: int(x.min, 0, 1e6),
    worlds: w, weak: (Array.isArray(x.weak) ? x.weak : []).filter(lid).slice(0, 5), tasks: t, full: (Array.isArray(x.full) ? x.full : []).filter(lid).slice(0, 200), prac,
    tests: (Array.isArray(x.tests) ? x.tests : []).slice(-15).filter(r => r && KINDS.includes(r.k)).map(r => ({ k: r.k, r: /^[\w-]{0,20}$/.test(r.r || '') ? String(r.r || '') : '', pc: int(r.pc, 0, 100), n: int(r.n, 0, 500), ts: int(r.ts, 0, Date.now() + 864e5) })),
    week: Array.from({ length: 7 }, (_, i) => int((Array.isArray(x.week) ? x.week : [])[i], 0, 5000)), wk: { id: isDay(wk.id) ? wk.id : '', xp: int(wk.xp, 0, 20000) } };
}

export class Room {
  constructor(store) { this.db = store; }
  async run(op, b) {
    const now = Date.now(), meta = await this.db.get('meta');
    if (op === 'create') {
      if (meta) return { code: 'exists' };
      const key = rnd(16), m = { name: text(b.name, 40) || 'Сынып', grade: int(b.grade, 0, 11), key: await hash(key), owner: text(b.owner, 20), open: true, board: false, ts: now, last: now, tasks: [] };
      await this.touch(m, now, true); return { ok: true, key, name: m.name };
    }
    if (op === 'rnew') { // жарыс тобы: иесі жоқ, бірінші қосылған адам құрады
      if (meta) return { code: 'exists' }; const nick = text(b.nick, 24); if (nick.length < 2) return { code: 'bad_nick' };
      const m = { kind: 'race', name: text(b.name, 40) || 'Жарыс', open: true, ts: now, last: now, tasks: [] }; await this.touch(m, now, true); return this.enter(m, nick, b, now);
    }
    if (!meta) return { code: 'no_class' };
    const race = meta.kind === 'race';
    if (op === 'join' || op === 'rjoin') {
      if (race !== (op === 'rjoin')) return { code: 'no_class' };
      if (!meta.open) return { code: 'closed' }; const nick = text(b.nick, 24); if (nick.length < 2) return { code: 'bad_nick' };
      const L = await this.db.list('s:'); if (L.length >= (race ? MAX.race : MAX.students)) return { code: 'full' }; if (L.some(([, s]) => s.nick.toLowerCase() === nick.toLowerCase())) return { code: 'nick_taken' };
      return this.enter(meta, nick, b, now);
    }
    if (op === 'sync' || op === 'leave') {
      const [id, tok] = String(b.token || '').split('.'), k = 's:' + text(id, 12), s = await this.db.get(k); if (!s || s.tok !== await hash(tok || '')) return { code: 'removed' };
      if (op === 'leave') { await this.db.delete(k); if (race && !(await this.db.list('s:')).length) await this.db.clear(); return { ok: true }; }
      s.st = stats(b.stats); s.up = now; await this.db.put(k, s); await this.touch(meta, now); return this.mine(meta, id, now);
    }
    if (race) return { code: 'bad_request' };
    // Төмендегілер тек мұғалімге
    if (meta.key !== await hash(b.key || '')) return { code: 'denied' };
    if (op === 'kick') { await this.db.delete('s:' + text(b.id, 12)); return this.view(meta); }
    if (op === 'drop') { await this.db.clear(); return { ok: true }; }
    if (op === 'open') { meta.open = !!b.open; await this.touch(meta, now, true); return this.view(meta); }
    if (op === 'board') { meta.board = !!b.on; await this.touch(meta, now, true); return this.view(meta); }
    if (op === 'task') {
      const lessons = [...new Set((Array.isArray(b.lessons) ? b.lessons : []).filter(lid))].slice(0, MAX.lessons), prac = TRAIN.includes(b.prac) ? { k: b.prac, n: int(b.pn, 1, 50) || 5 } : null; if (!lessons.length && !prac) return { code: 'bad_request' }; if (meta.tasks.length >= MAX.tasks) return { code: 'many_tasks' };
      const ids = new Set((await this.db.list('s:')).map(([k]) => k.slice(2))), to = (Array.isArray(b.to) ? b.to : []).filter(x => ids.has(x)).slice(0, MAX.students); if (Array.isArray(b.to) && b.to.length && !to.length) return { code: 'bad_request' };
      const base = {}; if (prac) for (const [k, s] of await this.db.list('s:')) base[k.slice(2)] = (s.st.prac || {})[prac.k] || 0;
      meta.tasks.unshift({ id: rnd(4), lessons, ...(prac ? { prac, base } : {}), ...(to.length ? { to } : {}), note: text(b.note, 120), due: isDay(b.due) ? b.due : '', ts: now }); await this.touch(meta, now, true); return this.view(meta);
    }
    if (op === 'untask') { meta.tasks = meta.tasks.filter(t => t.id !== b.id); await this.touch(meta, now, true); return this.view(meta); }
    if (op === 'view') { await this.touch(meta, now); return this.view(meta); }
    return { code: 'bad_request' };
  }
  async enter(meta, nick, b, now) {
    const token = rnd(16), id = rnd(5); await this.db.put('s:' + id, { nick, tok: await hash(token), ts: now, st: stats(b.stats), up: now }); await this.touch(meta, now);
    return { ...(await this.mine(meta, id, now)), token: id + '.' + token, nick };
  }
  // Оқушыға: топ аты, өзіне берілген тапсырмалар және (рұқсат болса) апталық рейтинг
  async mine(meta, id, now) {
    const race = meta.kind === 'race', w = weekId(now), out = { ok: true, name: meta.name, tasks: meta.tasks.filter(t => !t.to || t.to.includes(id)).map(({ to, base, ...t }) => ({ ...t, ...(t.prac ? { from: (base || {})[id] || 0 } : {}) })) };
    if (race || meta.board) out.board = (await this.db.list('s:')).map(([k, s]) => ({ nick: s.nick, xp: s.st.wk && s.st.wk.id === w ? s.st.wk.xp : 0, me: k === 's:' + id })).sort((a, b) => b.xp - a.xp || a.nick.localeCompare(b.nick, 'kk')).slice(0, 60);
    return out;
  }
  async view(m) { return { ok: true, name: m.name, grade: m.grade, open: m.open, board: !!m.board, ts: m.ts, week: weekId(), tasks: m.tasks, students: (await this.db.list('s:')).map(([k, s]) => ({ id: k.slice(2), nick: s.nick, ts: s.ts, up: s.up, ...s.st })).sort((a, b) => a.nick.localeCompare(b.nick, 'kk')) }; }
  // Соңғы белсенділік күніне бір рет жазылады; 300 күн ештеңе болмаса, топ өздігінен өшеді
  async touch(m, now, force) { if (!force && now - m.last < 864e5) return; m.last = now; await this.db.put('meta', m); if (this.db.alarm) await this.db.alarm(now + KEEP); }
  async expire() { const m = await this.db.get('meta'); if (!m) return; if (Date.now() - m.last >= KEEP - 864e5) await this.db.clear(); else await this.db.alarm(m.last + KEEP); }
}
