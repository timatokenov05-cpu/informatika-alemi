/* Маршрутизатор: мекенжайдағы #… бойынша бет ашу */
'use strict';
const app = document.getElementById('app');
const NAV = [['', 'home', 'Басты бет'], ['worlds', 'planet', 'Әлемдер'], ['practice', 'puzzle', 'Практика'], ['exam', 'clock', 'Емтихан'], ['stats', 'chart', 'Прогресс']];
const ROUTES = [
  [/^$/, () => home(), ''], [/^grade-(\d+)$/, m => gradePage(+m[1]), ''], [/^lesson-(\d+-\d+)$/, (m, t) => lessonPage(m[1], t), ''], [/^final-(\d+)$/, (m, t) => finalPage(+m[1], t), ''],
  [/^worlds$/, () => worldsPage(), 'worlds'], [/^world-(\w+)$/, m => worldPage(m[1]), 'worlds'], [/^(level|trial)-([\w-]+)$/, (m, t) => worldTest(m[1], m[2], t), 'worlds'],
  [/^practice$/, () => practiceHub(), 'practice'], [/^practice-(\w+?)(?:-(\w+))?$/, (m, t) => part('practice', t, () => { const r = redoTask; redoTask = null; return Practice.page(m[1], m[2], t, r); }), 'practice'], [/^(blitz|marathon)$/, (m, t) => quick(m[1], t), 'practice'],
  [/^exam$/, (m, t) => examPage(t), 'exam'], [/^stats$/, () => statsPage(), 'stats'], [/^mistakes$/, (m, t) => mistakesPage(t), 'stats'], [/^drill-(\d+-\d+)$/, (m, t) => drillPage(m[1], t), 'stats'],
  [/^python(?:-\w+)?$/, (m, t) => part('py', t, () => PyPage.show()), 'practice'], [/^place$/, (m, t) => part('study', t, () => Study.place(t)), 'stats'], [/^plan$/, (m, t) => part('study', t, () => Study.plan(t)), 'stats'], [/^teacher$/, (m, t) => part('cls', t, () => ClassUI.teacher(t)), 'profile'], [/^race$/, (m, t) => part('race', t, () => Race.page(t)), 'stats'], [/^special$/, (m, t) => part('race', t, () => Race.special(t)), 'stats'], [/^cert-([\w-]+)$/, (m, t) => part('race', t, () => Race.cert(m[1], t)), 'profile'],
  // Шақыру сілтемелері: сыныпқа және достар жарысына
  [/^join-([A-Za-z0-9]{6})$/, (m, t) => part('cls', t, () => { history.replaceState(null, '', '#profile'); profilePage(); ClassUI.join(m[1].toUpperCase()); }), 'profile'], [/^duel-([A-Za-z0-9]{6})$/, (m, t) => part('race', t, () => { history.replaceState(null, '', '#race'); Race.page(t); Race.form(false, m[1].toUpperCase()); }), 'stats'],
  [/^profile$/, () => profilePage(), 'profile']
];
let turn = 0, redoTask = null;
// Беттің кодын алғаш ашқанда жүктеу
async function part(mod, token, f) { setTheme(null); app.innerHTML = '<div class="loading" role="status">Жүктелуде…</div>'; try { await Data.mod(mod); } catch (e) { return token.ok() && PageErr(() => route()); } if (token.ok()) return f(); }
let aiLoad = false;
const withAI = f => { if (window.AI) return f(AI); if (aiLoad) return; aiLoad = true; const b = document.querySelector('#aibtn'); b.setAttribute('aria-busy', 'true'); Data.mod('ai').then(() => f(AI)).catch(e => { console.error(e); Toast.err('ИнфоAI жүктелмеді. Интернетті тексер.'); }).finally(() => { aiLoad = false; b.removeAttribute('aria-busy'); }); };
function chrome() {
  const lv = Store.level(), c = document.querySelector('#me'); if (!c) return;
  c.innerHTML = `<span class="xpc">${icon('bolt')}${Store.s.xp}</span>${avatar('sm')}`; c.setAttribute('aria-label', `Жеке кабинет, ${lv.n}-деңгей, ${Store.s.xp} XP`);
  
}
function route() {
  const id = ++turn, token = { ok: () => id === turn };
  Shell.onclose = null; Shell.close(); if (window.EX) { EX.closeSheet(); if (EX.cleanup) { EX.cleanup(); EX.cleanup = null; } } Modal.back = null; Modal.close(); if (Quiz.live) Quiz.live.stop(); clearInterval(Exam.tick); document.body.classList.remove('in-exam');
  let h = location.hash.slice(1), hit = null; try { h = decodeURIComponent(h); } catch (e) { }
  for (const [re, f, nav] of ROUTES) { const m = h.match(re); if (m) { hit = [f, m, nav]; break; } }
  document.querySelectorAll('[data-nav]').forEach(a => { if (hit && a.dataset.nav === (hit[2] === '' && h ? '~' : hit[2])) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.body.dataset.page = h ? h.split('-')[0] : 'home';
  window.scrollTo(0, 0);
  try { if (hit) Promise.resolve(hit[0](hit[1], token)).catch(e => { console.error(e); if (token.ok()) PageErr(() => route()); }); else notFound(); }
  catch (e) { console.error(e); PageErr(() => route()); }
  chrome(); if (window.AI && AI.el && AI.mode === 'teacher' && !AI.busy) AI.draw();
}
const links = NAV.map(([h, i, t]) => `<a href="#${h}" data-nav="${h}">${icon(i)}<span>${t}</span></a>`).join('');
document.querySelector('.top nav').innerHTML = links; document.querySelector('.tabs').innerHTML = links;
document.querySelector('.logo').insertAdjacentHTML('afterbegin', robotSVG('happy'));
document.querySelector('#aibtn').insertAdjacentHTML('afterbegin', robotSVG('happy'));
document.querySelector('#aibtn').onclick = () => withAI(a => a.toggle());
document.querySelector('.skip').onclick = e => { e.preventDefault(); app.focus(); };
document.addEventListener('click', e => { if (e.target.closest('[data-search]')) Search.open(); if (e.target.closest('[data-reload]')) { route(); } if (e.target.closest('[data-fresh]')) location.reload(); });
document.addEventListener('keydown', e => { if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && !Modal.m && !Shell.ov) { e.preventDefault(); Search.open(); } });
Store.on(t => { if (t === 'change') chrome(); });
window.addEventListener('hashchange', route);
/* Жаңа нұсқа шықса, ашық тұрған бет ескі файлдармен жүре бермейді: бетке оралғанда не басқа бөлімге өткенде тексеріп, өзі жаңарады.
   Тест, емтихан, терезе не чат ашық тұрса, жұмысты үзбейді, тек батырма көрсетеді */
let verAt = Date.now(), navAt = 0;
const calm = () => !Modal.m && !Shell.ov && !(window.AI && AI.el) && (/^(|worlds|practice|stats|profile|race|plan|mistakes|(grade|world)-\w+)$/.test(location.hash.slice(1)) || (Date.now() - navAt < 3000 && !/^(exam|level|trial|final|special|place|python)/.test(location.hash.slice(1))));
async function fresh(gap) {
  if (window.IA_PREVIEW || !/^https?:$/.test(location.protocol) || Date.now() - verAt < gap) return; verAt = Date.now();
  let h; try { const r = await fetch('./?u=' + verAt, { cache: 'no-store' }); if (!r.ok) return; h = await r.text(); } catch (e) { return; }
  const now = [...document.querySelectorAll('script[src],link[href]')].map(e => e.getAttribute('src') || e.getAttribute('href')), L = [...h.matchAll(/(?:src|href)="((?:js|data|assets)\/[\w.-]+\?v=\w+)"/g)].map(m => m[1]), neu = L.filter(x => !now.includes(x)).join();
  if (!L.length || !neu) return; let last = ''; try { last = sessionStorage.getItem('ia:new') || ''; sessionStorage.setItem('ia:new', neu); } catch (e) { }
  if (calm() && last !== neu) return location.reload();   // бір нұсқа үшін бір рет қана, желі ескісін қайтарса, айналып қалмайды
  Toast.show(`<span>Сайттың жаңа нұсқасы шықты.</span> <button class="btn small" type="button" data-fresh>Жаңарту</button>`, '', 15000);
}
window.addEventListener('hashchange', () => { navAt = Date.now(); fresh(120000); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) fresh(60000); });
/* Оқу уақыты: бет көрініп тұрғанда және соңғы минутта қозғалыс болғанда ғана саналады. Ашық тұрған бос бет есептелмейді */
let moved = Date.now(), spent = 0; ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(e => addEventListener(e, () => { moved = Date.now(); }, { passive: true, capture: true }));
setInterval(() => { if (document.hidden || !document.hasFocus()) return; const film = document.activeElement && document.activeElement.tagName === 'IFRAME'; if (Date.now() - moved > (film ? 600000 : 60000)) return; spent += 10; if (spent >= 60) { Store.tick(spent); spent = 0; } }, 10000);
document.addEventListener('visibilitychange', () => { if (document.hidden && spent) { Store.tick(spent); spent = 0; } });
route();
if (Store.recovered) Toast.show(`${icon('redo')}<span>Прогресс жазбасы бүлініп қалған екен. Соңғы сақтық көшірме қалпына келтірілді.</span>`, '', 6000);
Data.ahead(myGrade());
if (acct()) setTimeout(() => Data.mod('acct').then(() => Account.auto()).catch(() => { }), 300);
if (Store.s.cls || Store.s.races.length) setTimeout(() => Data.mod('cls').then(() => ClassUI.auto()).catch(() => { }), 1500);
if ('serviceWorker' in navigator && /(^|\.)github\.io$|^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !window.IA_PREVIEW) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(e => console.warn('sw', e.message)));
