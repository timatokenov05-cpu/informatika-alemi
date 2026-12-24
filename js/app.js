/* Маршрутизатор: мекенжайдағы #… бойынша бет ашу */
'use strict';
const app = document.getElementById('app');
const NAV = [['', 'home', 'Басты бет'], ['worlds', 'planet', 'Әлемдер'], ['practice', 'puzzle', 'Практика'], ['exam', 'clock', 'Емтихан'], ['stats', 'chart', 'Прогресс']];
const ROUTES = [
  [/^$/, () => home(), ''], [/^grade-(\d+)$/, m => gradePage(+m[1]), ''], [/^lesson-(\d+-\d+)$/, (m, t) => lessonPage(m[1], t), ''], [/^final-(\d+)$/, (m, t) => finalPage(+m[1], t), ''],
  [/^worlds$/, () => worldsPage(), 'worlds'], [/^world-(\w+)$/, m => worldPage(m[1]), 'worlds'], [/^(level|trial)-([\w-]+)$/, (m, t) => worldTest(m[1], m[2], t), 'worlds'],
  [/^practice$/, () => practiceHub(), 'practice'], [/^practice-(\w+?)(?:-(\w+))?$/, (m, t) => { const r = Practice.redo; Practice.redo = null; return Practice.page(m[1], m[2], t, r); }, 'practice'], [/^(blitz|marathon)$/, (m, t) => quick(m[1], t), 'practice'],
  [/^exam$/, (m, t) => examPage(t), 'exam'], [/^stats$/, () => statsPage(), 'stats'], [/^mistakes$/, () => mistakesPage(), 'stats'], [/^profile$/, () => profilePage(), 'profile']
];
let turn = 0;
function chrome() {
  const lv = Store.level(), c = document.querySelector('#me'); if (!c) return;
  c.innerHTML = `<span class="xpc">${icon('bolt')}${Store.s.xp}</span>${avatar('sm')}`; c.setAttribute('aria-label', `Жеке кабинет, ${lv.n}-деңгей, ${Store.s.xp} XP`);
  const n = Store.openErrs().length, b = document.querySelector('#errn'); if (b) b.textContent = n ? (n > 99 ? '99+' : n) : '';
}
function route() {
  const id = ++turn, token = { ok: () => id === turn };
  Shell.onclose = null; Shell.close(); EX.closeSheet(); Modal.back = null; Modal.close(); if (EX.cleanup) { EX.cleanup(); EX.cleanup = null; } if (Quiz.live) Quiz.live.stop(); clearInterval(Exam.tick); document.body.classList.remove('in-exam');
  const h = decodeURIComponent(location.hash.slice(1)); let hit = null;
  for (const [re, f, nav] of ROUTES) { const m = h.match(re); if (m) { hit = [f, m, nav]; break; } }
  document.querySelectorAll('[data-nav]').forEach(a => { if (hit && a.dataset.nav === (hit[2] === '' && h ? '~' : hit[2])) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.body.dataset.page = h ? h.split('-')[0] : 'home';
  window.scrollTo(0, 0);
  try { if (hit) Promise.resolve(hit[0](hit[1], token)).catch(e => { console.error(e); if (token.ok()) PageErr(() => route()); }); else notFound(); }
  catch (e) { console.error(e); PageErr(() => route()); }
  chrome(); if (AI.el && AI.mode === 'teacher' && !AI.busy) AI.draw();
}
const links = NAV.map(([h, i, t]) => `<a href="#${h}" data-nav="${h}">${icon(i)}<span>${t}</span></a>`).join('');
document.querySelector('.top nav').innerHTML = links; document.querySelector('.tabs').innerHTML = links;
document.querySelector('.logo').insertAdjacentHTML('afterbegin', robotSVG('happy'));
document.querySelector('#aibtn').insertAdjacentHTML('afterbegin', robotSVG('happy'));
document.querySelector('#aibtn').onclick = () => AI.toggle();
document.addEventListener('click', e => { if (e.target.closest('[data-search]')) Search.open(); });
document.addEventListener('keydown', e => { if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && !Modal.m && !Shell.ov) { e.preventDefault(); Search.open(); } });
Store.on(t => { if (t === 'change') chrome(); });
AI.init();
window.addEventListener('hashchange', route);
route();
if (Store.recovered) Toast.show(`${icon('redo')}<span>Прогресс жазбасы бүлініп қалған екен. Соңғы сақтық көшірме қалпына келтірілді.</span>`, '', 6000);
