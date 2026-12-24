/* ИнфоAI сервері Cloudflare Workers үшін. Модель env.AI арқылы шақырылады, сондықтан API кілті мүлде керек емес.
   Баптауы — wrangler.jsonc файлында. Логикасы Vercel нұсқасымен ортақ (api/ қалтасы). */
import * as chat from '../api/chat.js';
import * as usage from '../api/usage.js';
import { bind } from '../api/_lib/provider.js';

const SITE = 'https://timatokenov05-cpu.github.io/informatika-alemi/';

export default {
  async fetch(request, env) {
    for (const [k, v] of Object.entries(env)) if (typeof v === 'string') process.env[k] = v;
    bind(env.AI);
    const path = new URL(request.url).pathname.replace(/\/$/, ''), route = path === '/api/chat' ? chat : path === '/api/usage' ? usage : null;
    if (!route) return Response.redirect(SITE, 302);
    const f = route[request.method]; if (!f) return new Response(null, { status: 405 });
    const headers = new Headers(request.headers); headers.set('x-real-ip', request.headers.get('cf-connecting-ip') || '');   // бұл тақырыпты Cloudflare өзі қояды
    return f(new Request(request, { headers }));
  }
};
