/* /api/class: мұғалім сыныбына арналған сұраныстар. Кодты таңдап табуға қарсы шектеулер осында */
import { cors, reply, fail, clientIP } from '../api/chat.js';
import { count } from '../api/_lib/limits.js';
import { cleanCode, newCode } from './room.js';
import { cleanLogin } from './account.js';

const OPS = ['create', 'join', 'sync', 'leave', 'view', 'task', 'untask', 'kick', 'open', 'board', 'drop', 'rnew', 'rjoin'];
const ST = { no_class: 404, removed: 410, denied: 403, closed: 403, full: 409, nick_taken: 409, bad_nick: 400, many_tasks: 409, bad_request: 400 };
export async function POST(request, room, account) {
  const h = cors(request); if (!h) return fail('origin');
  if (!room) return fail('not_configured', h);
  let b; try { const t = await request.text(); if (t.length > 20000) return fail('too_long', h); b = JSON.parse(t); } catch (e) { return fail('bad_request', h); }
  if (!b || !OPS.includes(b.op)) return fail('bad_request', h);
  const ip = clientIP(request), win = Math.floor(Date.now() / 600000), day = new Date().toISOString().slice(0, 10);
  const [all, made, wrong] = await count([[`ca:${ip}:${win}`, 1, 700], [`cc:${ip}:${day}`, b.op === 'create' || b.op === 'rnew' ? 1 : 0, 90000], [`cw:${ip}:${win}`, 0]]);
  if (all > 600 || made > 40 || wrong > 40) return fail('rate_limited', h);
  try {
    if (b.op === 'create') { // сыныпты тек мұғалім рөліндегі аккаунт құра алады
      const login = cleanLogin(b.login), who = login && account ? await account(login).run('who', { token: b.acc }) : {}; if (!who.ok || who.role !== 'teacher') return reply({ ok: false, code: 'need_teacher' }, 403, h); b.owner = login;
    }
    if (b.op === 'create' || b.op === 'rnew') { for (let i = 0; i < 5; i++) { const code = newCode(), r = await room(code).run(b.op, b); if (r.ok) return reply({ ...r, code }, 200, h); if (r.code !== 'exists') return reply({ ok: false, code: r.code }, ST[r.code] || 400, h); } return fail('upstream', h); }
    const code = cleanCode(b.code), r = code ? await room(code).run(b.op, b) : { code: 'no_class' };
    if (r.ok) return reply({ ...r, cls: code }, 200, h);
    if (r.code === 'no_class' || r.code === 'denied') await count([[`cw:${ip}:${win}`, 1, 700]]);
    return reply({ ok: false, code: r.code }, ST[r.code] || 400, h);
  } catch (e) { console.error('class', e.message); return fail('upstream', h); }
}
