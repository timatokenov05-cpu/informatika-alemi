/* Аккаунт. Әр логин — жеке қойма. Құпиясөздің өзі серверге келмейді: браузер одан PBKDF2 арқылы ұзын кілт шығарады,
   мұнда сол кілттің де тұзды хеші ғана сақталады. Сессия мен қалпына келтіру коды да хеш күйінде тұрады. */
import { hash } from './room.js';
import { cors, reply, fail, clientIP } from '../api/chat.js';
import { count } from '../api/_lib/limits.js';

const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => x.toString(16).padStart(2, '0')).join('');
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => { const c = [...crypto.getRandomValues(new Uint8Array(16))].map(x => ABC[x % ABC.length]).join(''); return c.match(/.{4}/g).join('-'); };
const cleanCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
export const cleanLogin = s => { const l = String(s || '').trim().toLowerCase(); return /^[a-z][a-z0-9_.-]{2,19}$/.test(l) ? l : ''; };
const isAuth = s => typeof s === 'string' && /^[0-9a-f]{64}$/.test(s);
export const MAX_STATE = 700000, KEEP = 730 * 864e5, DEVICES = 12;

export class Account {
  constructor(store) { this.db = store; }
  async run(op, b) {
    const now = Date.now(), a = await this.db.get('acc');
    if (op === 'register') {
      if (a) return { code: 'taken' }; if (!isAuth(b.auth)) return { code: 'bad_request' };
      const salt = hex(16), code = newCode(), rec = { login: b.login, role: b.role === 'teacher' ? 'teacher' : 'student', salt, auth: await hash(salt + b.auth), code: await hash(salt + cleanCode(code)), ts: now, last: now, ses: [], rev: 0, dev: {} };
      const token = await this.session(rec, now); if (typeof b.state === 'string' && b.state.length <= MAX_STATE && ok(b.state)) { rec.rev = 1; await this.db.put('state', b.state); }
      await this.keep(rec, now); return { ok: true, token, code, role: rec.role, rev: rec.rev };
    }
    if (op === 'login') { if (!a || !isAuth(b.auth) || a.auth !== await hash(a.salt + b.auth)) return { code: 'bad_login' }; const token = await this.session(a, now); await this.keep(a, now); return { ok: true, token, role: a.role, rev: a.rev, state: await this.db.get('state') || null }; }
    if (op === 'recover') { // жаңа құпиясөз қойылады, барлық ескі сессия жабылады, код жаңарады
      if (!a || !isAuth(b.auth) || a.code !== await hash(a.salt + cleanCode(b.code))) return { code: 'bad_code' };
      a.ses = []; const code = await this.secret(a, b.auth), token = await this.session(a, now); await this.keep(a, now); return { ok: true, token, code, role: a.role, rev: a.rev, state: await this.db.get('state') || null };
    }
    const h = await hash(String(b.token || '')), s = a && a.ses.find(x => x.h === h); if (!s) return { code: 'signed_out' };
    if (op === 'who') return { ok: true, role: a.role, login: a.login };
    if (op === 'pull') { if (now - a.last > 864e5) { s.last = now; await this.keep(a, now); } return { ok: true, role: a.role, rev: a.rev, got: a.dev[b.dev] || '', ...(a.rev !== b.rev ? { state: await this.db.get('state') || null } : {}) }; }
    if (op === 'push') {
      if (typeof b.state !== 'string' || b.state.length > MAX_STATE) return { code: 'too_long' }; if (!ok(b.state)) return { code: 'bad_request' };
      if (a.dev[b.dev] && a.dev[b.dev] === b.id) return { ok: true, rev: a.rev, again: true };                  // жауабы жолда жоғалған сұраныс қайталанды
      if (b.rev !== a.rev) return { code: 'conflict', rev: a.rev, got: a.dev[b.dev] || '', state: await this.db.get('state') || null };
      a.rev++; delete a.dev[b.dev]; a.dev[b.dev] = String(b.id || '').slice(0, 24); const D = Object.keys(a.dev); if (D.length > DEVICES) delete a.dev[D[0]];
      s.last = now; await this.db.put('state', b.state); await this.keep(a, now); return { ok: true, rev: a.rev };
    }
    if (op === 'logout') { a.ses = b.all ? [] : a.ses.filter(x => x !== s); await this.keep(a, now); return { ok: true }; }
    // Төмендегілер үшін қазіргі құпиясөз де керек
    if (!isAuth(b.auth) || a.auth !== await hash(a.salt + b.auth)) return { code: 'bad_login' };
    if (op === 'passwd') { if (!isAuth(b.next)) return { code: 'bad_request' }; a.ses = [s]; const code = await this.secret(a, b.next); await this.keep(a, now); return { ok: true, code }; }
    if (op === 'code') { const code = newCode(); a.code = await hash(a.salt + cleanCode(code)); await this.keep(a, now); return { ok: true, code }; }
    if (op === 'drop') { await this.db.clear(); return { ok: true }; }
    return { code: 'bad_request' };
  }
  async secret(a, auth) { const code = newCode(); a.salt = hex(16); a.auth = await hash(a.salt + auth); a.code = await hash(a.salt + cleanCode(code)); return code; }
  async session(a, now) { const t = hex(24); a.ses.push({ h: await hash(t), ts: now, last: now }); if (a.ses.length > DEVICES) a.ses.sort((x, y) => y.last - x.last).length = DEVICES; return t; }
  async keep(a, now) { a.last = now; await this.db.put('acc', a); if (this.db.alarm) await this.db.alarm(now + KEEP); }
  async expire() { const a = await this.db.get('acc'); if (!a) return; if (Date.now() - a.last >= KEEP - 864e5) await this.db.clear(); else await this.db.alarm(a.last + KEEP); }
}
function ok(s) { try { const x = JSON.parse(s); return !!x && typeof x === 'object' && !!x.profile; } catch (e) { return false; } }

const OPS = ['register', 'login', 'recover', 'pull', 'push', 'logout', 'passwd', 'code', 'drop'], ST = { taken: 409, conflict: 409, bad_login: 401, bad_code: 401, signed_out: 401, too_long: 413 };
export async function POST(request, account) {
  const h = cors(request); if (!h) return fail('origin'); if (!account) return fail('not_configured', h);
  let b; try { const t = await request.text(); if (t.length > MAX_STATE * 1.6) return fail('too_long', h); b = JSON.parse(t); } catch (e) { return fail('bad_request', h); }
  const login = b && cleanLogin(b.login); if (!b || !OPS.includes(b.op)) return fail('bad_request', h); if (!login) return reply({ ok: false, code: 'bad_name' }, 400, h);
  // Бір мектеп бір IP-мен шығады, сондықтан IP шегі жұмсақ, ал бір логинге қате енгізу саны қатаң
  const ip = clientIP(request), win = Math.floor(Date.now() / 600000), day = new Date().toISOString().slice(0, 10), secret = ['login', 'recover', 'passwd', 'code', 'drop'].includes(b.op);
  const [all, made, badIp, badLogin] = await count([[`aa:${ip}:${win}`, 1, 700], [`ar:${ip}:${day}`, b.op === 'register' ? 1 : 0, 90000], [`ab:${ip}:${win}`, 0], [`af:${login}:${win}`, 0]]);
  if (all > 1500 || made > 150 || (secret && (badIp > 60 || badLogin >= 12))) return fail('rate_limited', h);
  try {
    const r = await account(login).run(b.op, { ...b, login }); if (r.ok) return reply(r, 200, h);
    if (secret && (r.code === 'bad_login' || r.code === 'bad_code')) await count([[`ab:${ip}:${win}`, 1, 700], [`af:${login}:${win}`, 1, 700]]);
    return reply({ ok: false, ...r }, ST[r.code] || 400, h);
  } catch (e) { console.error('account', e.message); return fail('upstream', h); }
}
