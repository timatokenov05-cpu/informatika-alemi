/* Мұғалімнің сыныбы. Әр сынып — жеке қойма. Мұнда оқушының толық аты-жөні, жауаптары немесе чаты сақталмайды:
   тек лақап ат және қорытынды сандар. Мұғалім кілтінің өзі емес, хеші ғана сақталады. */
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
export const hash = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s))));
const rnd = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';     // шатасатын 0/O, 1/I/L жоқ
export const newCode = () => [...crypto.getRandomValues(new Uint8Array(6))].map(x => ABC[x % ABC.length]).join('');
export const cleanCode = s => { const c = String(s || '').toUpperCase().replace(/[\s-]/g, ''); return /^[A-HJKMNP-Z2-9]{6}$/.test(c) ? c : ''; };
export const text = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const int = (v, a, b) => { const x = Math.round(Number(v)); return Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : 0; };
const lid = x => typeof x === 'string' && /^\d{1,2}-\d{2}$/.test(x);
const WORLDS = ['comp', 'info', 'algo', 'prog', 'net', 'sec', 'ai'];
export const MAX = { students: 60, tasks: 20, lessons: 10 }, KEEP = 300 * 864e5;

// Оқушыдан келген дерек: тек белгілі өрістер мен шекті сандар өтеді
export function stats(x) {
  x = x && typeof x === 'object' ? x : {}; const w = {}, t = {};
  for (const k of WORLDS) if (x.worlds && Number.isFinite(x.worlds[k])) w[k] = int(x.worlds[k], 0, 100);
  if (x.tasks && typeof x.tasks === 'object') for (const [k, v] of Object.entries(x.tasks).slice(0, 200)) if (lid(k)) t[k] = int(v, 0, 100);
  return { grade: int(x.grade, 0, 11), xp: int(x.xp, 0, 1e7), done: int(x.done, 0, 500), ans: int(x.ans, 0, 1e6), pc: int(x.pc, 0, 100), streak: int(x.streak, 0, 4000), errs: int(x.errs, 0, 5000), last: int(x.last, 0, Date.now() + 864e5), worlds: w, weak: (Array.isArray(x.weak) ? x.weak : []).filter(lid).slice(0, 5), tasks: t };
}

export class Room {
  constructor(store) { this.db = store; }
  async run(op, b) {
    const now = Date.now(), meta = await this.db.get('meta');
    if (op === 'create') {
      if (meta) return { code: 'exists' };
      const key = rnd(16), m = { name: text(b.name, 40) || 'Сынып', grade: int(b.grade, 0, 11), key: await hash(key), open: true, ts: now, last: now, tasks: [] };
      await this.touch(m, now, true); return { ok: true, key, name: m.name };
    }
    if (!meta) return { code: 'no_class' };
    if (op === 'join') {
      if (!meta.open) return { code: 'closed' }; const nick = text(b.nick, 24); if (nick.length < 2) return { code: 'bad_nick' };
      const L = await this.db.list('s:'); if (L.length >= MAX.students) return { code: 'full' }; if (L.some(([, s]) => s.nick.toLowerCase() === nick.toLowerCase())) return { code: 'nick_taken' };
      const token = rnd(16), id = rnd(5); await this.db.put('s:' + id, { nick, tok: await hash(token), ts: now, st: stats(b.stats), up: now }); await this.touch(meta, now);
      return { ok: true, token: id + '.' + token, nick, name: meta.name, tasks: meta.tasks };
    }
    if (op === 'sync' || op === 'leave') {
      const [id, tok] = String(b.token || '').split('.'), k = 's:' + text(id, 12), s = await this.db.get(k); if (!s || s.tok !== await hash(tok || '')) return { code: 'removed' };
      if (op === 'leave') { await this.db.delete(k); return { ok: true }; }
      s.st = stats(b.stats); s.up = now; await this.db.put(k, s); await this.touch(meta, now); return { ok: true, name: meta.name, tasks: meta.tasks };
    }
    // Төмендегілер тек мұғалімге
    if (meta.key !== await hash(b.key || '')) return { code: 'denied' };
    if (op === 'kick') { await this.db.delete('s:' + text(b.id, 12)); return this.view(meta); }
    if (op === 'drop') { await this.db.clear(); return { ok: true }; }
    if (op === 'open') { meta.open = !!b.open; await this.touch(meta, now, true); return this.view(meta); }
    if (op === 'task') {
      const lessons = [...new Set((Array.isArray(b.lessons) ? b.lessons : []).filter(lid))].slice(0, MAX.lessons); if (!lessons.length) return { code: 'bad_request' }; if (meta.tasks.length >= MAX.tasks) return { code: 'many_tasks' };
      meta.tasks.unshift({ id: rnd(4), lessons, note: text(b.note, 120), due: /^\d{4}-\d{2}-\d{2}$/.test(b.due) ? b.due : '', ts: now }); await this.touch(meta, now, true); return this.view(meta);
    }
    if (op === 'untask') { meta.tasks = meta.tasks.filter(t => t.id !== b.id); await this.touch(meta, now, true); return this.view(meta); }
    if (op === 'view') { await this.touch(meta, now); return this.view(meta); }
    return { code: 'bad_request' };
  }
  async view(m) { return { ok: true, name: m.name, grade: m.grade, open: m.open, ts: m.ts, tasks: m.tasks, students: (await this.db.list('s:')).map(([k, s]) => ({ id: k.slice(2), nick: s.nick, ts: s.ts, up: s.up, ...s.st })).sort((a, b) => a.nick.localeCompare(b.nick, 'kk')) }; }
  // Соңғы белсенділік күніне бір рет жазылады; 300 күн ештеңе болмаса, сынып өздігінен өшеді
  async touch(m, now, force) { if (!force && now - m.last < 864e5) return; m.last = now; await this.db.put('meta', m); if (this.db.alarm) await this.db.alarm(now + KEEP); }
  async expire() { const m = await this.db.get('meta'); if (!m) return; if (Date.now() - m.last >= KEEP - 864e5) await this.db.clear(); else await this.db.alarm(m.last + KEEP); }
}
