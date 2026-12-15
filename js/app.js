/* Сайт: басты бет, сынып беті, сабақ беті */
'use strict';
const GRADE_STYLE = {
  5: { color: '#7cc8ff', dark: '#3aa6f0', light: '#e3f4ff', name: 'Аспан планетасы' },
  6: { color: '#7fe0a2', dark: '#3fc274', light: '#e2f9ea', name: 'Жасыл планета' },
  7: { color: '#ffd84d', dark: '#f2b800', light: '#fff6d1', name: 'Күн планетасы' },
  8: { color: '#ffb066', dark: '#ff8a24', light: '#ffeedd', name: 'Апельсин планетасы' },
  9: { color: '#b9a2ff', dark: '#8f6dff', light: '#efe9ff', name: 'Күлгін планета' },
  10: { color: '#ff9cc4', dark: '#ff6fa6', light: '#ffe8f1', name: 'Раушан планетасы' },
  11: { color: '#6fded2', dark: '#27c1b0', light: '#dff8f5', name: 'Теңіз планетасы' }
};
const COURSE_TITLE = 'Информатика әлемі';
const COURSE_SUB = '5–11-сынып оқушыларына арналған информатика бойынша дайындық курсы';

// Деректерді дайындау: id, сынып сілтемелері
const GRADES = (window.COURSE || []).slice().sort((a, b) => a.n - b.n).map(g => {
  const st = GRADE_STYLE[g.n] || GRADE_STYLE[5];
  const G = Object.assign({}, g, st, { lessons: [] });
  let k = 0;
  G.sections = g.sections.map(([title, ls]) => ({ title, lessons: ls.map(l => { k++; const L = Object.assign({}, l, { id: g.n + '-' + String(k).padStart(2, '0'), num: k, section: title }); G.lessons.push(L); return L; }) }));
  return G;
});
const ALL = GRADES.flatMap(g => g.lessons.map(l => [g, l]));
const app = document.getElementById('app');

function setTheme(g) {
  const r = document.documentElement.style;
  r.setProperty('--gc', g ? g.color : '#7cc8ff'); r.setProperty('--gcl', g ? g.light : '#e3f4ff');
}
function planet(g, tag = 'a') {
  return `<${tag} class="planet" ${tag === 'a' ? `href="#grade-${g.n}"` : ''} style="--pc:${g.color};--pd:${g.dark}" aria-label="${g.n}-сынып">
    <div class="pl-ball"><b>${g.n}</b></div><div class="pl-txt"><span class="pl-name">${g.n}-сынып</span><span class="pl-sub">${g.lessons.length} сабақ · ${g.sections.length} бөлім</span></div></${tag}>`;
}
// Нүктелі жол: элементтердің орталықтарын қосады
function drawTrail(box, sel) {
  const svg = box.querySelector('svg.path'); if (!svg) return;
  const go = () => {
    const B = box.getBoundingClientRect(); const pts = [...box.querySelectorAll(sel)].map(e => { const R = e.getBoundingClientRect(); return [R.left + R.width / 2 - B.left, R.top + R.height / 2 - B.top]; });
    if (pts.length < 2) { svg.innerHTML = ''; return; }
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const my = (y0 + y1) / 2; d += Math.abs(y1 - y0) > Math.abs(x1 - x0) ? ` C${x0} ${my} ${x1} ${my} ${x1} ${y1}` : ` C${(x0 + x1) / 2} ${y0} ${(x0 + x1) / 2} ${y1} ${x1} ${y1}`; }
    svg.setAttribute('viewBox', `0 0 ${B.width} ${B.height}`); svg.innerHTML = `<path d="${d}"/>`;
  };
  go(); const ro = new ResizeObserver(go); ro.observe(box); box._ro = ro;
}

function home() {
  setTheme(null);
  document.title = COURSE_TITLE;
  app.innerHTML = `<section class="hero"><div class="rob">${robotSVG('happy')}</div><div><div class="bubble">Сәлем! Мен — Бит робот. Планетаңды таңда да, саяхатты баста!</div><h1>${COURSE_TITLE}</h1><p>${COURSE_SUB}. Видео сабақты көр, конспектіні оқы, ойын ойна, тест тапсырып, практикалық тапсырманы орында!</p></div></section>
    <section class="map" aria-label="Сыныптар картасы"><svg class="path" aria-hidden="true"></svg><div class="planets">${GRADES.map(g => planet(g)).join('')}</div></section>
    ${searchHTML()}
    <section class="how"><div><b>🎬 Көр</b>Сабақтың видеосын көріп, тақырыппен таныс.</div><div><b>📖 Оқы</b>Толық конспект, мысалдар және негізгі ұғымдар.</div><div><b>🎮 Ойна</b>Әр тақырыптың өз ойыны бар: 3 деңгей, 1–3 жұлдыз.</div><div><b>✅ Тексер</b>Әр сабақта тест, сынып соңында қорытынды тест.</div><div><b>🛠 Жаса</b>Практикалық тапсырма: қадамдар, өзін-өзі тексеру, үлгі жауап.</div></section>`;
  drawTrail(app.querySelector('.map'), '.pl-ball');
  bindSearch(app);
}

function gradePage(n) {
  const g = GRADES.find(x => x.n === n); if (!g) return home();
  setTheme(g); document.title = `${g.n}-сынып · ${COURSE_TITLE}`;
  app.innerHTML = `<nav class="crumbs" aria-label="Жол"><a href="#">🏠 Басты бет</a><span>›</span><span>${g.n}-сынып</span></nav>
    <section class="ghero"><div class="pl-ball" style="--pc:${g.color};--pd:${g.dark}"><b>${g.n}</b></div><div><h1>${g.n}-сынып</h1><p>${g.name} · ${g.sections.length} бөлім · ${g.lessons.length} сабақ. Кез келген сабақтан бастай бер — бәрі ашық!</p></div></section>
    ${g.sections.map((s, si) => `<section class="sect"><h2><span>${si + 1}</span>${U.esc(s.title)}</h2>
      <div class="trail"><svg class="path" aria-hidden="true"></svg>${s.lessons.map((l, i) => `<a class="node" href="#lesson-${l.id}" style="margin-left:${[0, 14, 26, 14][i % 4]}%"><span class="dot">${l.num}</span><span class="nt">${U.esc(l.t)}<small>${GAMES[l.g] ? GAMES[l.g].icon + ' ' + GAMES[l.g].name : ''}</small></span></a>`).join('')}</div></section>`).join('')}
    <section class="sect boss"><h2><span>🏁</span>Сынып қорытындысы</h2><a class="node final" href="#final-${g.n}"><span class="dot">🏆</span><span class="nt">Қорытынды тест<small>${finalSize(g)} сұрақ · барлық бөлімнен</small></span></a></section>`;
  app.querySelectorAll('.trail').forEach(t => drawTrail(t, '.dot'));
  window.scrollTo(0, 0);
}

function videoHTML(l) {
  const v = (window.VIDEOS || {})[l.id]; const url = v && (typeof v === 'string' ? v : v.url) || '';
  const yt = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) {
    const id = yt[1], href = `https://www.youtube.com/watch?v=${id}`;
    const embed = /^https?:$/.test(location.protocol) && location.origin !== 'null' && !/claude|anthropic/.test(location.hostname);
    if (embed) return `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0" title="${U.esc(l.t)}" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe></div><div class="vlink"><a href="${href}" target="_blank" rel="noopener">YouTube-та ашу ↗</a></div>`;
    return `<a class="video ytcard" href="${href}" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" onerror="this.remove()"><span class="ytin"><span class="ytplay"><svg width="34" height="34" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#fff"/></svg></span><b>${U.esc(l.t)}</b><span>Видео YouTube-та ашылады ↗</span></span></a>`;
  }
  if (url) return `<div class="video"><video controls preload="metadata" src="${U.esc(url)}"></video></div>`;
  return `<div class="video"><div class="vsoon"><div><div class="play"><svg width="44" height="44" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="${GRADES.find(g => g.lessons.includes(l)).dark}"/></svg></div><b>Видео жақында қосылады</b><p>Әзірге қысқа түйінді оқып, ойынды ойнап көр!</p></div></div></div>`;
}

function lessonPage(id) {
  const ix = ALL.findIndex(([, l]) => l.id === id); if (ix < 0) return home();
  const [g, l] = ALL[ix]; const game = GAMES[l.g];
  setTheme(g); document.title = `${l.t} · ${g.n}-сынып`;
  const pv = ALL[ix - 1], nx = ALL[ix + 1];
  const X = lessonExtras(l); X.info = EX.infoHTML(l, g); X.sheet = EX.sheetCard(l, g);
  const pn = (x, cls, lab, arrow) => x ? `<a class="btn ${cls === 'nx' ? 'green' : 'ghost'} ${cls}" href="#lesson-${x[1].id}">${arrow === 'l' ? '◀ ' : ''}<div>${lab}<span>${x[0].n !== g.n ? x[0].n + '-сынып: ' : ''}${U.esc(x[1].t)}</span></div>${arrow === 'r' ? ' ▶' : ''}</a>` : `<span class="btn ghost off ${cls}">${lab}</span>`;
  app.innerHTML = `<nav class="crumbs" aria-label="Жол"><a href="#">🏠 Басты бет</a><span>›</span><a href="#grade-${g.n}">${g.n}-сынып</a><span>›</span><span>${U.esc(l.section)}</span></nav>
    <div class="lesson-h"><span class="tag">${l.num}-сабақ</span><h1>${U.esc(l.t)}</h1></div>
    <nav class="lmenu" aria-label="Сабақ бөлімдері"><a href="#" data-to="video">🎬 Видео</a>${X.conspect ? '<a href="#" data-to="conspect">📖 Конспект</a>' : ''}<a href="#" data-to="gamebox">🎮 Ойын</a>${X.test ? '<a href="#" data-to="test">✅ Тест</a>' : ''}${X.practice ? '<a href="#" data-to="practice">🛠 Практика</a>' : ''}${X.info ? '<a href="#" data-to="info">🖼 Инфографика</a>' : ''}${X.sheet ? '<a href="#" data-to="sheet">📄 Жұмыс парағы</a>' : ''}</nav>
    <div id="video">${videoHTML(l)}</div>
    <div class="lgrid"><section class="card"><h2>📝 Қысқа түйін</h2><p>${U.esc(l.s)}</p></section>
      ${game ? `<section class="card gcard" id="gamebox"><div class="gi" aria-hidden="true">${game.icon}</div><div class="gt">${U.esc(game.name)}</div><p>${U.esc((l.d && l.d.story) || game.story)}</p><button class="btn big yellow" id="play">▶ Ойнау</button></section>` : ''}</div>
    ${X.conspect}${X.info}${X.test}${X.practice}${X.sheet}
    <div class="pn">${pn(pv, 'pv', 'Алдыңғы сабақ', 'l')}${pn(nx, 'nx', 'Келесі сабақ', 'r')}</div>`;
  const pb = app.querySelector('#play'); if (pb) pb.onclick = () => Shell.open(l, g);
  X.bind(app); EX.bind(app, l, g);
  app.querySelectorAll('.lmenu a').forEach(a => a.onclick = e => { e.preventDefault(); const t = document.getElementById(a.dataset.to); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  window.scrollTo(0, 0);
}

function route() {
  Shell.close(); EX.closeSheet(); if (EX.cleanup) { EX.cleanup(); EX.cleanup = null; }
  app.querySelectorAll('.map,.trail').forEach(e => e._ro && e._ro.disconnect());
  const h = location.hash.slice(1);
  let m;
  if ((m = h.match(/^grade-(\d+)$/))) gradePage(+m[1]);
  else if ((m = h.match(/^lesson-(\d+-\d+)$/))) lessonPage(m[1]);
  else if ((m = h.match(/^final-(\d+)$/))) finalPage(+m[1]);
  else home();
  const nav = document.querySelector('.top nav');
  if (nav) nav.innerHTML = GRADES.map(g => `<a href="#grade-${g.n}" style="background:${g.light}">${g.n}</a>`).join('');
}
window.addEventListener('hashchange', route);
document.querySelector('.logo').insertAdjacentHTML('afterbegin', robotSVG('happy'));
route();
