/* Жылдам ашу және интернет үзілгенде жұмыс істеу.
   Бет — алдымен желіден (сондықтан жаңа нұсқа бірден көрінеді), желі болмаса сақталғаны.
   Файлдар — алдымен сақталғаны, артынан фонда жаңартылады. Сақтау орнын тазалау үшін C мәнін өзгертіңіз. */
const C = 'ia-1', ROOT = new URL('./', self.location).pathname;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('ia-') && k !== C) await caches.delete(k); await self.clients.claim(); })()));
const save = async (key, r) => { if (!r.ok || r.type !== 'basic') return; try { const c = await caches.open(C); await c.delete(key, { ignoreSearch: true }); await c.put(key, r); } catch (e) { } };
async function page(e) {
  const old = async () => (await caches.match(ROOT, { cacheName: C })) || Response.error();
  const net = fetch(ROOT, { cache: 'no-cache' }).then(r => { if (r.ok) e.waitUntil(save(ROOT, r.clone())); return r; });
  const slow = new Promise(ok => setTimeout(async () => { const r = await caches.match(ROOT, { cacheName: C }); if (r) ok(r); }, 3500));
  try { const r = await Promise.race([net, slow]); return r.ok ? r : (r.status >= 500 ? old() : r); } catch (x) { return old(); }
}
async function file(e) {
  const hit = await caches.match(e.request, { cacheName: C });
  const net = fetch(e.request).then(r => { const k = r.clone(); e.waitUntil(save(e.request, k)); return r; });
  if (hit) { e.waitUntil(net.catch(() => { })); return hit; }
  try { return await net; } catch (x) { return (await caches.match(e.request, { cacheName: C, ignoreSearch: true })) || Response.error(); }
}
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(ROOT) || r.headers.has('range')) return;
  const f = u.pathname.slice(ROOT.length);
  if (r.mode === 'navigate' && (f === '' || f === 'index.html')) return e.respondWith(page(e));
  if (/^(js|data|assets)\//.test(f) || f === 'run.html') e.respondWith(file(e));
});
