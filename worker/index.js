/* Cloudflare Workers кіру нүктесі: сұраныстар мен екі тұрақты қойма (шектеулер және сыныптар) */
import { DurableObject } from 'cloudflare:workers';
import { handler } from './app.js';
import { Room } from './room.js';
import { Account } from './account.js';
import jpg from '../tests/media/esep.jpg';
import wav from '../tests/media/dauys.wav';

export default handler({ jpg, wav });

/* Санауыштар: сұраныс шектеулері мен күндік шығын */
export class Limits extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.sql = ctx.storage.sql; this.sql.exec('CREATE TABLE IF NOT EXISTS c(k TEXT PRIMARY KEY, v REAL, exp INTEGER) WITHOUT ROWID; CREATE TABLE IF NOT EXISTS m(k TEXT PRIMARY KEY, v TEXT, exp INTEGER) WITHOUT ROWID'); this.n = 0; }
  batch(L) {
    const now = Date.now(); if (++this.n % 200 === 0) this.sql.exec('DELETE FROM c WHERE exp < ?', now);
    return L.map(([k, by, ttl]) => {
      if (!by) { const r = this.sql.exec('SELECT v FROM c WHERE k = ? AND exp > ?', k, now).toArray(); return r.length ? r[0].v : 0; }
      return this.sql.exec('INSERT INTO c(k, v, exp) VALUES(?1, ?2, ?3) ON CONFLICT(k) DO UPDATE SET v = CASE WHEN exp > ?4 THEN v + ?2 ELSE ?2 END, exp = CASE WHEN exp > ?4 THEN exp ELSE ?3 END RETURNING v', k, by, now + ttl * 1000, now).one().v;
    });
  }
  recall(k) { const r = this.sql.exec('SELECT v FROM m WHERE k = ? AND exp > ?', k, Date.now()).toArray(); return r.length ? JSON.parse(r[0].v) : null; }
  keep(k, v, ttl) { this.sql.exec('DELETE FROM m WHERE exp < ?', Date.now()); this.sql.exec('INSERT OR REPLACE INTO m VALUES(?, ?, ?)', k, JSON.stringify(v), Date.now() + ttl * 1000); }
}

const box = s => ({ get: k => s.get(k), put: (k, v) => s.put(k, v), delete: k => s.delete(k), list: async p => [...await s.list({ prefix: p })], clear: async () => { await s.deleteAlarm(); await s.deleteAll(); }, alarm: t => s.setAlarm(t) });
/* Бір топ (сынып не жарыс) — бір қойма, бір аккаунт — бір қойма. Сұраныстар кезекпен орындалады */
class Box extends DurableObject {
  q = Promise.resolve();
  run(op, b) { const r = this.q.then(() => this.core.run(op, b)); this.q = r.catch(() => { }); return r; }
  alarm() { return this.core.expire(); }
}
export class ClassRoom extends Box { constructor(ctx, env) { super(ctx, env); this.core = new Room(box(ctx.storage)); } }
export class UserAccount extends Box { constructor(ctx, env) { super(ctx, env); this.core = new Account(box(ctx.storage)); } }
