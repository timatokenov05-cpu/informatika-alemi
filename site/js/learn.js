/* Сабақ беті: сипаттама, теория, мысалдар, практика, тест, қорытынды. Сыныптың қорытынды тесті */
'use strict';
window.PLUS = window.PLUS || {};

function richText(t) { // жолдар: «• » — тізім, қалғаны абзац
  const lines = String(t).split('\n'); let out = '', list = [], code = [];
  const flush = () => { if (list.length) { out += `<ul>${list.map(x => `<li>${U.esc(x)}</li>`).join('')}</ul>`; list = []; } if (code.length) { out += `<pre class="code">${U.esc(code.join('\n'))}</pre>`; code = []; } };
  for (const ln of lines) {
    if (/^\s*[•-]\s/.test(ln)) { if (code.length) flush(); list.push(ln.replace(/^\s*[•-]\s/, '')); }
    else if (EX.isCode(ln) || /^\s{2,}\S/.test(ln) || /^(if|elif|else|for|while|def|try|except|with|class)\b.*:\s*$/.test(ln)) { if (list.length) flush(); code.push(ln); }
    else { flush(); if (ln.trim()) out += `<p>${U.esc(ln)}</p>`; }
  }
  flush(); return out;
}

function theoryHTML(l, P, g) {
  if (!P || !P.k) return '';
  return `<section class="block conspect" id="theory"><div class="bh"><h2>Теория</h2><button class="btn small ghost" id="print" type="button">Конспектіні басып шығару</button></div>
    <div lang="kk">${P.k.map(([h, t]) => `<div class="cpart"><h3>${U.esc(h)}</h3>${richText(t)}</div>`).join('')}
    ${P.w && P.w.length ? `<div class="terms"><h3>Негізгі ұғымдар</h3><dl>${P.w.map(([a, b]) => `<div><dt>${U.esc(a)}</dt><dd>${U.esc(b)}</dd></div>`).join('')}</dl></div>` : ''}</div>
    ${EX.infoHTML(l, g)}
    <div class="readrow"><button class="btn" type="button" id="readbtn">Теорияны оқып шықтым</button></div></section>`;
}

/* Мысалдар: data/examples.js немесе конспектідегі «Мысалы, …» сөйлемдері */
function examplesOf(l, P) {
  const e = (window.EXAMPLES || {})[l.id]; if (e) return [Array.isArray(e) ? { t: e[0], c: e[1], o: e[2] } : { t: e }];
  const out = [];
  for (const [h, t] of (P && P.k) || []) for (const ln of String(t).split('\n')) {
    const m = ln.search(/Мысал/); if (m < 0) continue;
    const x = ln.slice(m).replace(/^Мысал(дар|ы|ға)?\s*[,:—-]?\s*/, '').trim(); if (x.length > 12) out.push({ h, t: x[0].toUpperCase() + x.slice(1) });
  }
  return out;
}
function examplesHTML(l, P) {
  const E = examplesOf(l, P); if (!E.length) return '';
  return `<section class="block" id="examples"><div class="bh"><h2>${E.length > 1 ? 'Мысалдар' : 'Мысал'}</h2></div><div class="exs" lang="kk">${E.map(e => `<div class="exm">${e.h ? `<h3>${U.esc(e.h)}</h3>` : ''}<p>${U.esc(e.t)}</p>${e.c ? `<pre class="code">${U.esc(e.c)}</pre>` : ''}${e.o ? `<div class="exo"><b>Нәтижесі</b><pre>${U.esc(e.o)}</pre></div>` : ''}</div>`).join('')}</div></section>`;
}

function practiceHTML(l, P, g) {
  const p = P && P.p, game = GAMES[l.g];
  return `<section class="block practice" id="practice"><div class="bh"><h2>Практикалық тапсырмалар</h2></div>
    ${game ? `<div class="gcard" id="gamebox"><div class="gi" aria-hidden="true">${game.icon}</div><div lang="kk"><h3>${U.esc(game.name)}</h3><p>${U.esc((l.d && l.d.story) || game.story)}</p></div><button class="btn" id="play" type="button">Ойнау</button></div>` : ''}
    ${p ? `<div class="ptask" lang="kk"><h3>Практикалық тапсырма</h3>${p.n ? `<p class="need"><b>Қажет:</b> ${U.esc(p.n)}</p>` : ''}${richText(p.t)}
      ${p.s && p.s.length ? `<h4>Орындау реті</h4><ol class="steps">${p.s.map(x => `<li>${U.esc(x)}</li>`).join('')}</ol>` : ''}</div>
      ${EX.ideHTML(l)}
      ${p.c && p.c.length ? `<h4>Өзіңді тексер</h4><p class="sub">Орындағаныңды белгіле: барлық тармақ белгіленгенде тапсырма есептеледі.</p><div class="checks" lang="kk">${p.c.map((x, i) => `<label><input type="checkbox" data-i="${i}"><span>${U.esc(x)}</span></label>`).join('')}</div><div class="cdone" hidden></div>` : ''}
      ${p.a ? `<details class="sample"><summary>Үлгі жауапты көру</summary><div lang="kk">${p.a.includes('\n') || /[=:(]/.test(p.a) ? `<pre class="code">${U.esc(p.a)}</pre>` : `<p>${U.esc(p.a)}</p>`}</div></details>` : ''}` : ''}
    ${EX.sheetCard(l, g)}
  </section>`;
}

function videoHTML(l) {
  const v = (window.VIDEOS || {})[l.id]; const url = v && (typeof v === 'string' ? v : v.url) || '';
  const yt = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) {
    const id = yt[1], href = `https://www.youtube.com/watch?v=${id}`;
    const embed = /^https?:$/.test(location.protocol) && location.origin !== 'null' && !/claude|anthropic/.test(location.hostname);
    const thumb = `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" data-soft><span class="ytin"><span class="ytplay">${icon('play')}</span><b lang="kk">${U.esc(l.t)}</b>${embed ? '' : '<span>Видео YouTube-та ашылады</span>'}</span>`;
    // Бет жылдам ашылуы үшін ойнатқыш батырма басылғанда ғана жүктеледі
    if (embed) return `<button class="video ytcard" type="button" data-yt="${id}" aria-label="Видеоны көру">${thumb}</button><div class="vlink"><a href="${href}" target="_blank" rel="noopener">YouTube-та ашу</a></div>${VQ.html(l.id)}`;
    return `<a class="video ytcard" href="${href}" target="_blank" rel="noopener">${thumb}</a>`;
  }
  if (url) return `<div class="video"><video controls preload="metadata" src="${U.esc(url)}"></video></div>${VQ.html(l.id)}`;
  return '<div class="empty"><p>Бұл сабақтың видеосы әзірге жоқ. Теориядан баста.</p></div>';
}
function bindVideo(root, l) {
  const sec = root.querySelector('#video'), b = sec.querySelector('[data-yt]'), v = sec.querySelector('video');
  if (v) return VQ.attach(sec, l.id, cb => VQ.file(v, cb)); if (!b) return;
  b.onclick = () => {
    b.outerHTML = `<div class="video"><iframe title="${U.esc(l.t)}" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>`;
    const f = sec.querySelector('iframe'); VQ.attach(sec, l.id, cb => VQ.youtube(f, cb));
    f.src = `${VQ.YT}/embed/${b.dataset.yt}?rel=0&autoplay=1&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
  };
}

const SECT = { video: 'Видео', theory: 'Теория', examples: 'Мысалдар', practice: 'Практика', test: 'Тест', result: 'Нәтиже' };
/* Қорытынды блок: сабақ бойынша нақты сақталған нәтиже. Төрт бөліктің бәрі өтілгенде сабақ аяқталады */
function summaryHTML(l, nx) {
  const L = Store.s.lessons[l.id] || {}, G = L.g || {}, st = Math.max(0, ...Object.values(G)), done = !!L.d, p = Store.parts(l.id), goal = (window.GOALS || {})[l.id], left = [['theory', 'теорияны оқып шық'], ['examples', 'мысалды қара'], ['practice', 'ойынды өт не практикалық жұмысты орында'], ['test', `тестте кемінде ${Store.PASS}% жина`]].filter(x => !p[x[0]]).map(x => x[1]);
  const row = (ok, t, v, to) => `<li class="${ok ? 'ok' : ''}"><span class="mk">${ok ? icon('check') : ''}</span><span>${t}</span><b>${v}</b>${ok ? '' : `<a href="#" data-to="${to}">Өту</a>`}</li>`;
  return `<div class="bh"><h2>Сабақ қорытындысы</h2><span class="badge ${done ? 'good' : ''}">${done ? 'Сабақ өтілді' : 'Сабақ әлі өтілмеген'}</span></div>
    ${goal ? `<p class="note" lang="kk"><b>Есте сақта:</b> ${U.esc(goal[1])}</p>` : ''}
    <ul class="sumlist">${row(p.theory, 'Теория', L.r ? 'оқылды' : 'белгіленбеген', 'theory')}${row(p.examples, 'Мысалдар', L.e ? 'қаралды' : 'қаралмаған', 'examples')}${row(p.practice, 'Ойын не практикалық жұмыс', p.practice ? [st ? '★'.repeat(st) : '', L.p ? 'жұмыс орындалды' : ''].filter(Boolean).join(', ') : 'орындалмаған', 'practice')}${row(p.test, 'Тест', L.n ? `ең жақсы нәтиже ${L.b}%` : 'тапсырылмаған', 'test')}</ul>
    <p class="sub">${done ? 'Келесі сабаққа өтуге немесе нәтижені жақсарту үшін тестті қайта тапсыруға болады.' : `Сабақ аяқталуы үшін ${left.join(', ')}. Сонда +${Store.XP.lesson} XP беріледі.`}</p>
    ${nx ? `<a class="btn ${done ? '' : 'ghost'}" href="#lesson-${nx.id}">Келесі сабақ: <span lang="kk">${U.esc(nx.t)}</span></a>` : ''}`;
}

const PageErr = again => { app.innerHTML = `<div class="empty big"><h1>Материалдар жүктелмеді</h1><p>Интернет байланысын тексеріп, қайталап көр. Прогресің сақталған.</p><button class="btn" type="button">Қайта жүктеу</button></div>`; app.querySelector('.btn').onclick = again; };

const LTEST = 7;   // бір сабақ тестіндегі сұрақ саны
let jumpTo = '';     // «Жалғастыру» басылғанда ашылатын сабақ
async function lessonPage(id, token) {
  const ix = ALL.findIndex(([, l]) => l.id === id); if (ix < 0) return notFound();
  const [g, l] = ALL[ix], w = WORLD[l.world];
  setTheme(g); document.title = `${l.t}. ${g.n}-сынып`;
  app.innerHTML = '<div class="loading" role="status">Сабақ жүктелуде…</div>';
  try { await Data.lesson(g.n); } catch (e) { return token.ok() && PageErr(() => route()); }
  if (!token.ok()) return;
  const P = window.PLUS[id], pv = (ALL[ix - 1] || [])[1], nx = (ALL[ix + 1] || [])[1], qs = lessonQuestions(id), E = examplesHTML(l, P);
  const goal = (window.GOALS || {})[id], L0 = Store.s.lessons[id] || {}, stop = !L0.d && ['theory', 'examples', 'practice', 'test'].includes(L0.s) && L0.t ? L0.s : '', jump = jumpTo === id && stop; jumpTo = '';
  Store.visit(id);
  const menu = [['video', 'Видео'], ['theory', 'Теория'], E && ['examples', 'Мысалдар'], ['practice', 'Практика'], qs.length && ['test', 'Тест'], ['result', 'Нәтиже']].filter(Boolean);
  app.innerHTML = `<nav class="crumbs" aria-label="Жол"><a href="#grade-${g.n}">${g.n}-сынып</a><span>/</span><a href="#world-${w.id}">${w.name}</a><span>/</span><span lang="kk">${U.esc(l.section)}</span></nav>
    <header class="lhead"><h1 lang="kk">${U.esc(l.t)}</h1><p class="lead" lang="kk">${U.esc(l.s)}</p></header>${goal ? `<p class="note" lang="kk"><b>Оқу мақсаты:</b> ${U.esc(goal[0])}</p>` : ''}${stop ? `<a class="advice" href="#" data-to="${stop}"><span>Өткен жолы <b>«${SECT[stop]}»</b> бөлімінде тоқтадың.</span><em>Сол жерден жалғастыру</em></a>` : ''}
    <nav class="lmenu" aria-label="Сабақ бөлімдері">${menu.map(([k, t]) => `<a href="#" data-to="${k}">${t}</a>`).join('')}</nav>
    <section class="block" id="video">${videoHTML(l)}</section>
    ${theoryHTML(l, P, g)}${E}${practiceHTML(l, P, g)}
    ${qs.length ? `<section class="block ltest" id="test"><div class="bh"><h2>Тест</h2></div><div class="quiz" id="lquiz"></div></section>` : ''}
    <section class="block" id="result">${summaryHTML(l, nx)}</section>
    <div class="pn">${pv ? `<a class="btn ghost" href="#lesson-${pv.id}">${icon('left')}<span lang="kk">${U.esc(pv.t)}</span></a>` : '<span></span>'}${nx ? `<a class="btn ghost" href="#lesson-${nx.id}"><span lang="kk">${U.esc(nx.t)}</span>${icon('right')}</a>` : ''}</div>`;
  const $ = q => app.querySelector(q);
  const refresh = () => { const r = $('#result'); if (r) { r.innerHTML = summaryHTML(l, nx); jumps(r); } };
  const jumps = root => root.querySelectorAll('[data-to]').forEach(a => a.onclick = e => { e.preventDefault(); const t = document.getElementById(a.dataset.to); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  jumps(app); bindVideo(app, l); app.querySelectorAll('img[data-soft]').forEach(i => { i.onerror = () => i.remove(); }); EX.bind(app, l, g);
  if ($('#play')) $('#play').onclick = () => { Shell.open(l, g); Shell.onclose = refresh; };
  if ($('#print')) $('#print').onclick = () => window.print();
  const rb = $('#readbtn');
  if (rb) { const mark = () => { rb.disabled = true; rb.innerHTML = `${icon('check')}Теорияны оқып шықтым`; }; if ((Store.s.lessons[id] || {}).r) mark(); rb.onclick = () => { const x = Store.readLesson(id); mark(); refresh(); if (x) Toast.ok(`Теория белгіленді. +${x} XP`); }; }
  const box = $('.checks');
  if (box) {
    const done = $('.cdone'), was = (Store.s.lessons[id] || {}).p, all = [...box.querySelectorAll('input')];
    const say = () => { done.hidden = false; done.textContent = 'Барлық тармақ белгіленді, тапсырма есептелді.'; };
    if (was) { all.forEach(c => { c.checked = true; }); say(); }
    box.addEventListener('change', () => { if (all.every(c => c.checked)) { const x = Store.practical(id); say(); refresh(); if (x) Toast.ok(`Практикалық жұмыс орындалды. +${x} XP`); } else done.hidden = true; });
  }
  // Мысал экранда үш секунд тұрса, қаралды деп есептеледі; соңғы ашық бөлім есте қалады
  if (window.IntersectionObserver) {
    const ex = $('#examples .exm:last-child'), T = {}; let sec = '';
    if (ex && !(Store.s.lessons[id] || {}).e) { const o = new IntersectionObserver(E => { const on = E.some(e => e.isIntersecting); clearTimeout(T.ex); if (on) T.ex = setTimeout(() => { if (!ex.isConnected || document.hidden) return; o.disconnect(); Store.examples(id); refresh(); }, 3000); }, { threshold: 0.4 }); o.observe(ex); }
    const io = new IntersectionObserver(E => { for (const e of E) if (e.isIntersecting) sec = e.target.id; clearTimeout(T.s); T.s = setTimeout(() => { if (sec && sec !== 'result' && token.ok()) Store.at(id, sec); }, 1500); }, { rootMargin: '-25% 0px -70% 0px' });
    app.querySelectorAll('section.block[id]').forEach(x => { if (SECT[x.id]) io.observe(x); });
  } else Store.examples(id);
  if (jump) requestAnimationFrame(() => { const t = document.getElementById(jump); if (t) t.scrollIntoView({ block: 'start' }); });
  if (qs.length) Quiz.mount($('#lquiz'), r => pickQuestions([id], LTEST, r), {
    keep: 'l' + id, instant: true, kind: 'lesson', ref: id, title: l.t, pass: Store.PASS, passMsg: 'Сабақ есептелді!', perQ: () => Quiz.useTimer ? 30 : 0, onEnd: refresh,
    intro: `<div class="qintro"><p>${qs.length > LTEST ? `Қорда ${qs.length} сұрақ бар, бір тестке ${LTEST} сұрақ алынады, алдымен көрмегендерің` : `${qs.length} сұрақ`}. Әр жауаптан кейін түсіндірме шығады. Тапсыру үшін ${Store.PASS}% керек.</p><label class="chk"><input type="checkbox" id="timer"><span>Таймермен: әр сұраққа 30 секунд</span></label><button class="btn" type="button" id="qstart">Тестті бастау</button></div>`
  });
  const tm = $('#timer'); Quiz.useTimer = false; if (tm) tm.onchange = () => { Quiz.useTimer = tm.checked; };
}

/* Сынып бойынша қорытынды тест */
const finalSize = g => g.lessons.length > 30 ? 30 : 20;
async function finalPage(n, token) {
  const g = GRADES.find(x => x.n === n); if (!g) return notFound();
  setTheme(g); document.title = `Қорытынды тест. ${n}-сынып`;
  app.innerHTML = `<nav class="crumbs" aria-label="Жол"><a href="#grade-${n}">${n}-сынып</a><span>/</span><span>Қорытынды тест</span></nav><header class="lhead"><h1>${n}-сынып: қорытынды тест</h1></header><section class="block"><div class="quiz" id="fquiz"><div class="loading" role="status">Сұрақтар жүктелуде…</div></div></section>`;
  try { await Data.need([n]); } catch (e) { return token.ok() && PageErr(() => route()); }
  if (!token.ok()) return;
  const N = finalSize(g);
  Quiz.mount(app.querySelector('#fquiz'), r => pickQuestions(g.lessons.map(l => l.id), N, r), {
    keep: 'f' + n, instant: false, kind: 'final', ref: String(n), title: `Қорытынды тест, ${n}-сынып`,
    intro: `<div class="qintro"><ul><li>Жылдың барлық бөлімінен ${N} сұрақ, әр жолы жаңадан таңдалады.</li><li>Жауаптар соңында тексеріледі, уақыт шектелмеген.</li><li>Тесттен кейін қателеріңді және қайталайтын сабақтарды көресің.</li></ul><button class="btn" type="button" id="qstart">Тестті бастау</button></div>`,
    after: `<a class="btn ghost" href="#grade-${n}">Сынып сабақтарына</a>`
  });
}
