/* ИнфоAI сервері Cloudflare Workers үшін. Модель env.AI арқылы шақырылады, сондықтан API кілті мүлде керек емес.
   Баптауы — wrangler.jsonc файлында. Чат логикасы Vercel нұсқасымен ортақ (api/ қалтасы). */
import * as chat from '../api/chat.js';
import * as usage from '../api/usage.js';
import * as cls from './class.js';
import * as acc from './account.js';
import * as self from './selftest.js';
import { bind } from '../api/_lib/provider.js';
import { useStore } from '../api/_lib/limits.js';

const SITE = 'https://timatokenov05-cpu.github.io/informatika-alemi/';
export const handler = media => ({
  async fetch(request, env) {
    for (const [k, v] of Object.entries(env)) if (typeof v === 'string') process.env[k] = v;
    const hub = env.LIMITS ? env.LIMITS.get(env.LIMITS.idFromName('all')) : null, account = env.ACCOUNT ? l => env.ACCOUNT.get(env.ACCOUNT.idFromName(l)) : null, room = env.ROOM ? c => env.ROOM.get(env.ROOM.idFromName(c)) : null;
    bind(env.AI); useStore(hub, env.AI && !process.env.AI_API_KEY ? 'neu' : 'tok'); chat.announce({ classes: !!room, accounts: !!account });
    const url = new URL(request.url), path = url.pathname.replace(/\/$/, ''), m = request.method;
    const headers = new Headers(request.headers); headers.set('x-real-ip', request.headers.get('cf-connecting-ip') || '');   // бұл тақырыпты Cloudflare өзі қояды
    const req = () => new Request(request, { headers });
    if (path === '/api/chat' && chat[m]) return chat[m](req());
    if ((path === '/api/class' || path === '/api/account') && m === 'OPTIONS') return chat.OPTIONS(req());
    if (path === '/api/class' && m === 'POST') return cls.POST(req(), room, account);
    if (path === '/api/account' && m === 'POST') return acc.POST(req(), account);
    if (path === '/api/usage' && m === 'GET') return usage.GET(req());
    if (path === '/api/selftest' && m === 'GET') return self.GET(url, media, hub && { get: k => hub.recall(k), put: (k, v, t) => hub.keep(k, v, t) }, env.VERSION ? env.VERSION.id : 'dev', { account, room });
    return path.startsWith('/api') ? new Response(null, { status: chat[m] ? 404 : 405 }) : Response.redirect(SITE, 302);
  }
});
