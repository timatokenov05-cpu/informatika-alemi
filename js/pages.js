/* Беттер: басты бет, сыныптар, әлемдер, практика, емтихан, қателер, статистика, жеке кабинет, іздеу */
'use strict';
const setTheme = g => { const r = document.documentElement.style; r.setProperty('--gc', g ? g.color : '#6FB6F5'); r.setProperty('--gcl', g ? g.light : '#EEF4FF'); r.setProperty('--gcd', g ? g.dark : '#2B63D9'); };
const crumbs = (...x) => `<nav class="crumbs" aria-label="Жол">${x.map(([t, h]) => h ? `<a href="${h}">${t}</a>` : `<span>${t}</span>`).join('<span>/</span>')}</nav>`;
const notFound = () => { setTheme(null); document.title = 'Бет табылмады'; app.innerHTML = '<div class="empty big"><h1>Мұндай бет жоқ</h1><p>Сілтемеде қате болуы мүмкін. Сабақты іздеу арқылы табуға болады.</p><div class="row"><a class="btn" href="#">Басты бетке</a><button class="btn ghost" type="button" data-search>Іздеуді ашу</button></div></div>'; };
const totals = () => { const S = Store.s, g = GRADES.find(x => x.n === myGrade()); return { S, g, lv: Store.level(), pr: Store.progress((g ? g.lessons : ALL.map(x => x[1])).map(l => l.id)), done: Object.keys(S.lessons).filter(Store.isDone).length, acc: S.cnt.ans ? Math.round(S.cnt.ok / S.cnt.ans * 100) : null }; };
// Әлсіз тақырыптар: кемінде 4 жауап берілген, соңғы жауаптардың 70%-дан азы дұрыс
const weakTopics = () => Object.keys(Store.s.topics).filter(id => LESSON[id]).map(id => ({ l: LESSON[id], pc: Store.mastery(id), n: Store.s.topics[id].r.length })).filter(x => x.n >= 4 && x.pc < 70).sort((a, b) => a.pc - b.pc);
const strongTopics = () => Object.keys(Store.s.topics).filter(id => LESSON[id]).map(id => ({ l: LESSON[id], pc: Store.mastery(id), n: Store.s.topics[id].r.length })).filter(x => x.n >= 4 && x.pc >= 85).sort((a, b) => b.pc - a.pc);
const lessonRow = l => { const L = Store.s.lessons[l.id] || {}; return `<a class="lrow ${L.d ? 'done' : L.t ? 'open' : ''}" href="#lesson-${l.id}"><span class="no">${L.d ? icon('check') : l.num}</span><span class="lt" lang="kk">${U.esc(l.t)}</span>${L.n ? `<b>${L.b}%</b>` : ''}</a>`; };

/* ---------- Басты бет ---------- */
function home() {
  setTheme(null); document.title = 'Информатика әлемі';
  const { S, lv, pr } = totals(), P = S.profile, nx = nextLesson(), known = !!P.grade, st = Store.streak(), errs = Store.openErrs().length, weak = weakTopics()[0];
  const D = Store.daily(), days = Array.from({ length: 7 }, (_, i) => Store.shift(Store.day(), i - 6));
  app.innerHTML = `<section class="space"><div class="space-in"><div class="hi">
      ${known ? `<h1>${P.name ? `Сәлем, ${U.esc(P.name)}!` : 'Қайта келгеніңе қуаныштымыз!'}</h1>
        ${nx ? `<p>${nx.cont ? 'Осы сабақта тоқтадың' : 'Келесі сабақ'}</p><a class="cont" href="#lesson-${nx.l.id}"><span lang="kk">${U.esc(nx.l.t)}</span><em>${nx.cont ? 'Жалғастыру' : 'Бастау'}</em></a>` : `<p>${P.grade}-сыныптың барлық сабағы өтілді. Емтиханда өзіңді тексер немесе келесі сыныпқа көз сал.</p><a class="cont" href="#exam"><span>Емтихан</span><em>Ашу</em></a>`}
        <div class="lvline"><b>${lv.n}-деңгей</b>${bar(lv.pc, 'sun')}<span>${lv.in} / ${lv.size} XP</span></div>`
      : `<h1>Информатика әлемі</h1><p>5–11-сыныптарға арналған информатика сабақтары, практика және тесттер. Сыныбыңды таңда, сайт прогресіңді есте сақтайды.</p><div class="gpick" role="group" aria-label="Сыныбыңды таңда">${GRADES.map(g => `<button type="button" data-g="${g.n}">${g.n}</button>`).join('')}</div>`}
    </div><div class="orbit" aria-label="Курстың жеті әлемі">${WORLDS.map((w, i) => `<a class="op p${i + 1}" href="#world-${w.id}">${planetSVG(w, worldProgress(w).pc)}<span>${w.short}</span></a>`).join('')}</div></div></section>
    <div class="wrap">
    <div class="two"><section class="block"><div class="bh"><h2>Күн тапсырмалары</h2><span class="sub0">әрқайсысына +${Store.XP.daily} XP</span></div><ul class="daily">${D.map(d => { const go = d.go || (nx ? '#lesson-' + nx.l.id : '#worlds'); return `<li class="${d.done ? 'ok' : ''}"><span class="mk">${d.done ? icon('check') : ''}</span><a href="${go}">${d.t}</a>${bar(Math.round(d.v / d.n * 100))}<b>${d.v}/${d.n}</b></li>`; }).join('')}</ul></section>
    <section class="block"><div class="bh"><h2>Серия</h2><span class="sub0">${st ? `қатарынан ${st} күн` : 'Бүгін баста'}</span></div><div class="weekdots">${days.map(d => { const [y, m, x] = d.split('-').map(Number); return `<div class="${Store.active(d) ? 'on' : ''} ${d === Store.day() ? 'now' : ''}"><i>${Store.active(d) ? icon('flame') : ''}</i><span>${WDAYS[new Date(y, m - 1, x).getDay()]}</span></div>`; }).join('')}</div><p class="sub">${Store.active(Store.day()) ? 'Бүгін сабақ оқып үлгердің.' : 'Күн есептелуі үшін бір сұраққа жауап бер.'}</p></section></div>
    ${weak ? `<a class="advice" href="#lesson-${weak.l.id}"><span><b>${U.esc(weak.l.t)}</b> тақырыбын қайталаған жөн: жауаптардың ${weak.pc}%-ы дұрыс</span><em>Сабақты ашу</em></a>` : ''}
    <section class="block flat"><div class="bh"><h2>Сыныптар</h2>${known ? `<span class="sub0">Сыныбыңда өтілген сабақ: ${pr.d} / ${pr.n}</span>` : ''}</div><div class="grades">${GRADES.map(g => { const p = Store.progress(g.lessons.map(l => l.id)); return `<a class="gcell ${g.n === P.grade ? 'mine' : ''}" href="#grade-${g.n}" style="--c:${g.color};--cl:${g.light}"><b>${g.n}</b><span>${qty(g.lessons.length, 'сабақ')}</span>${bar(p.pc)}</a>`; }).join('')}</div></section>
    <section class="links3"><a href="#practice">${icon('puzzle')}<b>Практика</b><span>Тоғыз тренажёр: блок-схемадан Excel формулаларына дейін</span></a><a href="#exam">${icon('clock')}<b>Емтихан</b><span>Уақытпен, көмексіз, кездейсоқ сұрақтар</span></a><a href="#mistakes">${icon('redo')}<b>Қателермен жұмыс</b><span>${errs ? `Түзетуді күтіп тұр: ${errs}` : 'Әзірге қате жоқ'}</span></a></section></div>`;
  app.querySelectorAll('.gpick button').forEach(b => b.onclick = () => { Store.profile({ grade: +b.dataset.g }); editProfile(true); });
}

/* ---------- Сынып ---------- */
function gradePage(n) {
  const g = GRADES.find(x => x.n === n); if (!g) return notFound();
  setTheme(g); document.title = `${n}-сынып`; const p = Store.progress(g.lessons.map(l => l.id)), F = Store.s.tests.filter(t => t.kind === 'final' && t.ref === String(n)).sort((a, b) => b.pc - a.pc)[0];
  app.innerHTML = `<header class="ghead1"><span class="gnum">${n}</span><div><h1>${n}-сынып</h1><p>Өтілген сабақ: ${p.d} / ${p.n}. Кез келген сабақтан бастауға болады.</p>${bar(p.pc)}</div></header>
    <div class="gswitch" role="group" aria-label="Басқа сынып">${GRADES.map(x => `<a href="#grade-${x.n}" ${x.n === n ? 'aria-current="page"' : ''}>${x.n}</a>`).join('')}</div>
    <div class="cols">${g.sections.map(s => `<section class="block"><h2 lang="kk">${U.esc(s.title)}</h2><div class="lrows">${s.lessons.map(lessonRow).join('')}</div></section>`).join('')}</div>
    <section class="block finalc"><div><h2>${n}-сынып: қорытынды тест</h2><p>Барлық бөлімнен ${finalSize(g)} сұрақ.${F ? ` Ең жақсы нәтиже: ${F.pc}%.` : ''}</p></div><a class="btn" href="#final-${n}">Тестті ашу</a></section>`;
}

/* ---------- Әлемдер ---------- */
function worldsPage() {
  setTheme(null); document.title = 'Әлемдер';
  app.innerHTML = `<header class="lhead"><h1>Информатиканың жеті әлемі</h1><p class="lead">Сол сабақтар, бірақ тақырып бойынша жиналған. Әр әлемнің өз деңгейлері, тапсырмалары және қорытынды сынағы бар.</p></header>
    <div class="wgrid">${WORLDS.map(w => { const p = worldProgress(w), won = Store.s.trials[w.id]; return `<a class="wcard" href="#world-${w.id}">${planetSVG(w, p.pc)}<div><h2>${w.name}</h2><p>${w.about}</p><span class="sub0">${won ? 'Әлем өтілді' : `${myGrade() ? 'Өз деңгейіңде өтілген' : 'Өтілген'} сабақ: ${p.d} / ${p.n}`}</span></div></a>`; }).join('')}</div>`;
}
function worldPage(id) {
  const w = WORLD[id]; if (!w) return notFound();
  setTheme({ color: w.color, dark: w.dark, light: '#F4F6FB' }); document.title = w.name; const p = worldProgress(w), fin = worldFinalOpen(w), won = Store.s.trials[w.id], my = myGrade();
  const start = Math.max(0, w.levels.findIndex(L => L.g === my));
  app.innerHTML = `${crumbs(['Әлемдер', '#worlds'], [w.name])}<header class="whead" style="--c:${w.color};--cd:${w.dark}">${planetSVG(w, null)}<div><h1>${w.name}</h1><p>${w.about}</p>${bar(p.pc, 'sun')}<span>${my ? 'Өз деңгейіңде өтілген' : 'Өтілген'} сабақ: ${p.d}&nbsp;/&nbsp;${p.n}</span></div></header>
    ${my ? '' : '<p class="note"><a href="#profile">Жеке кабинетте</a> сыныбыңды таңда, сонда деңгейлер біртіндеп ашылады. Әзірге бәрі ашық.</p>'}
    <div class="levels">${w.levels.map((L, i) => { const open = levelOpen(w, i), ok = levelPassed(L), d = Store.progress(L.lessons); return open ? `<details class="block lvl" ${i === start || (!my && i === 0) ? 'open' : ''}><summary><span class="ln ${ok ? 'ok' : ''}">${ok ? icon('check') : L.n}</span><span><b>${L.n}-деңгей</b><small>${L.g}-сынып, өтілді: ${d.d} / ${d.n}</small></span></summary><div class="lrows">${L.lessons.map(x => lessonRow(LESSON[x])).join('')}</div><div class="lvt"><span>${ok ? 'Деңгей тесті тапсырылды' : `Деңгей тесті келесі деңгейді ашады. 70% керек, сыйлығы +${Store.XP.level} XP.`}</span><a class="btn small ${ok ? 'ghost' : ''}" href="#level-${L.id}">${ok ? 'Қайта тапсыру' : 'Деңгей тесті'}</a></div></details>`
      : `<div class="block lvl locked"><span class="ln">${icon('lock')}</span><span><b>${L.n}-деңгей</b><small>${L.g}-сынып. ${L.n - 1}-деңгей тестінен кейін ашылады</small></span></div>`; }).join('')}</div>
    <section class="block flat"><div class="bh"><h2>Әлем тапсырмалары</h2></div><div class="tgrid">${w.tasks.map(t => trainCard(t, w.id)).join('')}</div></section>
    <section class="block finalc ${fin ? '' : 'locked'}"><div><h2>Қорытынды сынақ</h2><p>${won ? 'Өтілді! Кез келген уақытта қайталауға болады.' : fin ? `12 минутта 15 сұрақ. 70% керек, сыйлығы +${Store.XP.world} XP.` : `Мына деңгейлердің тестін тапсырғанда ашылады: ${worldNeeds(w).filter(L => !levelPassed(L)).map(L => L.n).join(', ')}.`}</p></div>${fin ? `<a class="btn" href="#trial-${w.id}">${won ? 'Қайта өту' : 'Сынақты бастау'}</a>` : `<span class="lockb">${icon('lock')}</span>`}</section>`;
}
async function worldTest(kind, id, token) { // level-<әлем>-<сынып> немесе trial-<әлем>
  const [wid, g] = id.split('-'), w = WORLD[wid]; if (!w) return notFound();
  const i = kind === 'level' ? w.levels.findIndex(L => L.g === +g) : -1; if (kind === 'level' && i < 0) return notFound();
  if (kind === 'level' ? !levelOpen(w, i) : !worldFinalOpen(w)) { location.replace('#world-' + wid); return; }
  const L = w.levels[i], ids = L ? L.lessons : worldNeeds(w).flatMap(x => x.lessons), title = L ? `${w.name}: ${L.n}-деңгей тесті` : `${w.name}: қорытынды сынақ`, N = L ? 10 : 15;
  setTheme({ color: w.color, dark: w.dark, light: '#F4F6FB' }); document.title = title;
  app.innerHTML = `${crumbs(['Әлемдер', '#worlds'], [w.name, '#world-' + wid])}<header class="lhead"><h1>${title}</h1></header><section class="block"><div class="quiz"><div class="loading" role="status">Сұрақтар жүктелуде…</div></div></section>`;
  try { await Data.forLessons(ids); } catch (e) { return token.ok() && PageErr(() => route()); } if (!token.ok()) return;
  const n = Math.min(N, ids.reduce((a, x) => a + lessonQuestions(x).length, 0));
  Quiz.mount(app.querySelector('.quiz'), r => pickQuestions(ids, N, r), { instant: false, kind: L ? 'level' : 'world', ref: L ? L.id : wid, title, time: L ? 0 : 720, pass: 70, passMsg: L ? (w.levels[i + 1] ? 'Деңгей өтілді, келесісі ашылды!' : 'Соңғы деңгей өтілді!') : 'Әлем өтілді!',
    intro: `<div class="qintro"><p>${L ? `${L.g}-сынып сабақтарынан ${n} сұрақ, уақыт шектелмеген` : `12 минутта ${n} сұрақ`}. Дұрыс жауаптар соңында көрсетіледі. Тапсыру үшін 70% керек.</p><button class="btn" type="button" id="qstart">Бастау</button></div>`,
    after: `<a class="btn ghost" href="#world-${wid}">Әлемге оралу</a>` });
}

/* ---------- Практика ---------- */
const trainCard = (k, w) => { const T = TRAIN[k], P = Store.s.prac[k]; return `<a class="tcard1" href="#practice-${k}${w ? '-' + w : ''}">${icon(T.icon)}<b>${T.name}</b><span>${T.about}</span><small>${P && P.n ? `Дұрысы: ${P.c} / ${P.n}` : 'Әлі шешілмеген'}</small></a>`; };
function practiceHub() {
  setTheme(null); document.title = 'Практика'; const lk = k => Store.UNLOCKS.find(u => u.k === k).lv;
  const mode = (k, t, d) => Store.has(k) ? `<a class="mode" href="#${k}"><b>${t}</b><span>${d}</span><em>Ойнау</em></a>` : `<div class="mode off"><b>${t}</b><span>${d}</span><em>${icon('lock')}${lk(k)}-деңгей</em></div>`;
  app.innerHTML = `<header class="lhead"><h1>Практика</h1><p class="lead">Тапсырмалар сыныбыңа қарай іріктеледі. Сынып пен қиындықты ішінде өзгертуге болады.</p></header><div class="tgrid">${Object.keys(TRAIN).map(k => trainCard(k)).join('')}</div>
    <section class="block flat"><div class="bh"><h2>Жылдам режимдер</h2></div><div class="modes">${mode('blitz', 'Блиц', '60 секундта неше дұрыс жауап бере аласың?')}${mode('marathon', 'Марафон', 'Үш қате жиналғанша сұрақтар тоқтамайды')}</div></section>`;
}
async function quick(kind, token) {
  if (!Store.has(kind)) { location.replace('#practice'); return; }
  const g = GRADES.find(x => x.n === (myGrade() || 7)), title = kind === 'blitz' ? 'Блиц' : 'Марафон'; setTheme(null); document.title = title;
  app.innerHTML = `${crumbs(['Практика', '#practice'], [title])}<header class="lhead"><h1>${title}</h1><p class="lead">${g.n}-сынып сұрақтары</p></header><section class="block"><div class="quiz"><div class="loading" role="status">Сұрақтар жүктелуде…</div></div></section>`;
  try { await Data.need([g.n]); } catch (e) { return token.ok() && PageErr(() => route()); } if (!token.ok()) return;
  const pool = r => U.shuffle(g.lessons.flatMap(l => lessonQuestions(l.id)).filter(q => kind !== 'blitz' || q.right.length === 1), r);
  Quiz.mount(app.querySelector('.quiz'), pool, Object.assign({ instant: true, kind, title: `${title}, ${g.n}-сынып`, intro: `<div class="qintro"><p>${kind === 'blitz' ? '60 секунд. Жауап берген бойда келесі сұрақ шығады.' : 'Үш рет қателескенше жауап бере бер. Әр жауаптан кейін түсіндірме бар.'}</p><button class="btn" type="button" id="qstart">Бастадық</button></div>`, after: '<a class="btn ghost" href="#practice">Практикаға</a>' }, kind === 'blitz' ? { fast: true, time: 60 } : { lives: 3 }));
}

/* ---------- Емтихан ---------- */
function examPage(token) {
  setTheme(null); document.title = 'Емтихан'; const live = Exam.load();
  const head = '<header class="lhead"><h1>Емтихан</h1></header>';
  const finish = R => { const by = {}; R.all.forEach(a => { const k = a.it.from && LESSON[a.it.from] ? LESSON[a.it.from].world : 'x', b = by[k] || (by[k] = [0, 0]); b[1]++; if (a.ok) b[0]++; }); R.extra = `<h3 class="mh">Тақырыптар бойынша нәтиже</h3>${Charts.bars(Object.entries(by).filter(([k]) => WORLD[k]).map(([k, [c, n]]) => ({ name: WORLD[k].name, pc: Math.round(c / n * 100), note: `${c} / ${n}` })))}<p class="sub">Бір сұраққа орта есеппен ${Math.round(R.sec / R.all.length)} секунд кетті.</p>`; Quiz.result(app.querySelector('.quiz'), R, { retry: list => Quiz.mount(app.querySelector('.quiz'), () => list.map(a => Object.assign({}, a.it, { opts: null })), { instant: true, kind: 'mistakes', title: 'Емтихан қателерін қайталау', after: '<a class="btn ghost" href="#exam" data-again>Жаңа емтихан</a>' }), after: '<button class="btn ghost" type="button" data-new>Жаңа емтихан</button>' }); const b = app.querySelector('[data-new]'); if (b) b.onclick = () => examPage(token); scrollTo(0, 0); };
  if (live) { app.innerHTML = `${head}<section class="block"><div class="quiz"></div></section>`; Exam.run(app.querySelector('.quiz'), live, finish); return; }
  const my = myGrade() || 7, C = { g: [my], w: WORLDS.map(w => w.id), n: 20, m: 20 };
  app.innerHTML = `<header class="lhead"><h1>Емтихан</h1><p class="lead">Уақытпен кездейсоқ сұрақтар. Дұрыс жауаптар мен статистика тек соңында көрсетіледі.</p></header>
    <section class="block"><div class="quiz exform"><fieldset><legend>Сыныптар</legend><div class="chips" data-k="g">${GRADES.map(g => `<button type="button" data-v="${g.n}">${g.n}</button>`).join('')}</div></fieldset>
      <fieldset><legend>Тақырыптар</legend><div class="chips" data-k="w">${WORLDS.map(w => `<button type="button" data-v="${w.id}">${w.short}</button>`).join('')}</div></fieldset>
      <fieldset><legend>Сұрақ саны</legend><div class="chips one" data-k="n">${[10, 20, 30, 40].map(v => `<button type="button" data-v="${v}">${v}</button>`).join('')}</div></fieldset>
      <fieldset><legend>Уақыты</legend><div class="chips one" data-k="m">${[10, 20, 30, 45].map(v => `<button type="button" data-v="${v}">${v} минут</button>`).join('')}</div></fieldset>
      <p class="sub" id="exinfo"></p><button class="btn" type="button" id="exgo">Емтиханды бастау</button></div></section>`;
  const ids = () => ALL.filter(([g, l]) => C.g.includes(g.n) && C.w.includes(l.world)).map(x => x[1].id), info = app.querySelector('#exinfo'), go = app.querySelector('#exgo');
  const draw = () => { app.querySelectorAll('.chips').forEach(c => c.querySelectorAll('button').forEach(b => { const v = c.dataset.k === 'w' ? b.dataset.v : +b.dataset.v, on = [].concat(C[c.dataset.k]).includes(v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); })); const L = ids().length; info.textContent = L ? `Сұрақтар ${L} сабақтан алынады. Бетті жауып қойсаң, емтиханды жалғастыруға болады, бірақ уақыт тоқтамайды.` : 'Бұл сынып пен тақырыпта сабақ жоқ. Тағы сынып немесе тақырып қос.'; go.disabled = !L; };
  app.querySelectorAll('.chips button').forEach(b => b.onclick = () => { const k = b.parentElement.dataset.k, v = k === 'w' ? b.dataset.v : +b.dataset.v; if (b.parentElement.classList.contains('one')) C[k] = v; else { C[k] = C[k].includes(v) ? C[k].filter(x => x !== v) : [...C[k], v]; if (!C[k].length) C[k] = [v]; } draw(); });
  draw();
  go.onclick = async () => {
    go.disabled = true; go.textContent = 'Сұрақтар дайындалуда…';
    try { await Data.need(C.g); } catch (e) { go.disabled = false; go.textContent = 'Емтиханды бастау'; return Toast.err('Сұрақтар жүктелмеді. Интернетті тексер.'); } if (!token.ok()) return;
    const L = pickQuestions(ids(), C.n, Quiz.rng()), X = Exam.begin(L, C.m, `Емтихан, ${C.g.sort((a, b) => a - b).join(', ')}-сынып`);
    app.innerHTML = `${head}<section class="block"><div class="quiz"></div></section>`; Exam.run(app.querySelector('.quiz'), X, finish); scrollTo(0, 0);
  };
}

/* ---------- Қателермен жұмыс ---------- */
function mistakesPage() {
  setTheme(null); document.title = 'Қателермен жұмыс'; const E = Store.openErrs(), Q = E.filter(e => !e.p), P = E.filter(e => e.p), often = E.filter(e => e.times > 1).slice(0, 5), by = {};
  Q.forEach(e => { const k = e.from || ''; (by[k] = by[k] || []).push(e); }); const groups = Object.entries(by).sort((a, b) => b[1].length - a[1].length), fixed = Store.s.cnt.fixed;
  if (!E.length) { app.innerHTML = `<header class="lhead"><h1>Қателермен жұмыс</h1></header><div class="empty big">${robotSVG('happy')}<h2>${fixed ? 'Барлық қате түзетілді' : 'Әзірге қате жоқ'}</h2><p>${fixed ? `Барлығы түзетілді: ${fixed}. ` : ''}Тестте немесе практикада қате жауап берсең, сұрақ түсіндірмесімен бірге осында шығады.</p><a class="btn" href="#practice">Практикаға өту</a></div>`; return; }
  const src = e => e.p ? TRAIN[e.p] && TRAIN[e.p].name : e.from && LESSON[e.from] ? LESSON[e.from].t : 'ИнфоAI тесті';
  const item = e => `<details class="err"><summary><span lang="kk">${U.esc(e.q)}</span>${e.times > 1 ? `<b>${qty(e.times, 'рет')}</b>` : ''}</summary><div>${e.chosen && e.chosen.length ? `<p>Сенің жауабың: <s lang="kk">${U.esc([].concat(e.chosen).join('; '))}</s></p>` : ''}<p>Дұрысы: <span class="okt" lang="kk">${U.esc(e.right.join('; '))}</span></p>${e.why ? `<p lang="kk">${U.esc(e.why)}</p>` : ''}<div class="row">${e.p ? `<button class="btn small" type="button" data-redo="${e.id}">Қайта шешу</button>` : ''}${e.from && LESSON[e.from] ? `<a class="btn small ghost" href="#lesson-${e.from}">Сабақты ашу</a>` : ''}<button class="btn small ghost" type="button" data-ask="${e.id}">ИнфоAI-дан сұрау</button></div></div></details>`;
  app.innerHTML = `<header class="lhead"><h1>Қателермен жұмыс</h1><p class="lead">Түзетуді күтіп тұр: ${E.length}. Түзетілгені: ${fixed}. Дұрыс жауап берсең, сұрақ тізімнен кетеді.</p></header>
    ${Q.length ? `<section class="block"><div class="quiz" id="mq"><div class="qintro"><p>Ең жиі қателерден бастап ${Math.min(15, Q.length)} сұрақты қайтала. Әр түзетілген қатеге +${Store.XP.fix} XP.</p><button class="btn" type="button" id="mgo">Қателерді қайталау</button></div></div></section>` : ''}
    ${often.length ? `<section class="block"><div class="bh"><h2>Жиі қайталанатын қателер</h2></div><p class="sub">Бұл сұрақтарда бірнеше рет қателестің.</p>${often.map(item).join('')}</section>` : ''}
    ${groups.map(([k, L]) => `<section class="block errg"><div class="bh"><h2 ${LESSON[k] ? 'lang="kk"' : ''}>${LESSON[k] ? U.esc(LESSON[k].t) : 'ИнфоAI тесттері'}</h2><span class="sub0">${LESSON[k] ? LESSON[k].grade + '-сынып' : ''}</span></div>${L.map(item).join('')}</section>`).join('')}
    ${P.length ? `<section class="block"><div class="bh"><h2>Практикалық тапсырмалар</h2></div>${P.map(e => item(e).replace('<summary>', `<summary><em>${src(e)}</em>`)).join('')}</section>` : ''}`;
  const go = app.querySelector('#mgo'); if (go) go.onclick = () => Quiz.mount(app.querySelector('#mq'), () => Q.slice(0, 15).map(e => ({ q: e.q, right: e.right, wrong: e.wrong, why: e.why, from: e.from, topic: e.topic })), { instant: true, kind: 'mistakes', title: 'Қателермен жұмыс', after: '<button class="btn ghost" type="button" onclick="route()">Тізімді жаңарту</button>' });
  app.querySelectorAll('[data-redo]').forEach(b => b.onclick = () => { const e = E.find(x => x.id === b.dataset.redo); Practice.redo = e.redo; location.hash = `practice-${e.redo.type}${e.redo.w ? '-' + e.redo.w : ''}`; });
  app.querySelectorAll('[data-ask]').forEach(b => b.onclick = () => { const e = E.find(x => x.id === b.dataset.ask); AI.ask('teacher', `Неге қателескенімді түсіндірші.\nСұрақ: ${e.q}\n${e.chosen && e.chosen.length ? `Менің жауабым: ${[].concat(e.chosen).join('; ')}\n` : ''}Дұрыс жауап: ${e.right.join('; ')}`); });
}

/* ---------- Статистика ---------- */
function statsPage() {
  setTheme(null); document.title = 'Прогресс'; const { S, g, pr, acc } = totals(), W = WORLDS.map(w => ({ w, m: Store.masteryOf(w.lessons) })), weak = weakTopics().slice(0, 6), errBy = {};
  Store.openErrs().forEach(e => { if (e.from) errBy[e.from] = (errBy[e.from] || 0) + e.times; });
  if (!S.cnt.ans) { app.innerHTML = `<header class="lhead"><h1>Прогресс</h1></header><div class="empty big">${robotSVG('happy')}<h2>Статистикаң осында шығады</h2><p>Алғашқы сұрақтарға жауап бер, сонда сайт нәтижелерің бойынша графиктер салады.</p><a class="btn" href="${nextLesson() ? '#lesson-' + nextLesson().l.id : '#worlds'}">Сабақты бастау</a></div>`; return; }
  app.innerHTML = `<header class="lhead"><h1>Прогресс</h1></header>
    <dl class="kpi"><div><dt>${g ? `${g.n}-сынып курсы` : 'Курс'}</dt><dd>${pr.pc}%<small>${pr.d} / ${pr.n} сабақ</small></dd></div><div><dt>Дұрыс жауап</dt><dd>${acc}%<small>${S.cnt.ok} / ${S.cnt.ans}</small></dd></div><div><dt>Тапсырылған тест</dt><dd>${S.cnt.tests}<small>емтихан: ${S.tests.filter(t => t.kind === 'exam').length}</small></dd></div><div><dt>Серия</dt><dd>${Store.streak()}<small>ең ұзағы: ${Math.max(S.best, Store.streak())}</small></dd></div></dl>
    <div class="two"><section class="block"><div class="bh"><h2>Апталық белсенділік</h2><div class="seg sm"><button type="button" class="on" data-w="0">Осы апта</button><button type="button" data-w="1">Өткен апта</button></div></div><div class="chart" id="cw"></div><div id="cwt"></div></section>
    <section class="block"><div class="bh"><h2>Тест нәтижелері</h2><span class="sub0">соңғы 20</span></div><div class="chart" id="ct"></div><div id="ctt"></div></section></div>
    <section class="block"><div class="bh"><h2>Тақырыптарды меңгеру деңгейі</h2></div><p class="sub">Әр сабақ бойынша соңғы 20 жауаптың ішіндегі дұрыс жауап үлесі.</p>${Charts.bars(W.map(({ w, m }) => ({ name: w.name, href: '#world-' + w.id, pc: m ? m.pc : null, note: m ? qty(m.n, 'жауап') : '' })))}</section>
    <div class="two"><section class="block"><div class="bh"><h2>Қайталаған жөн</h2></div>${weak.length ? Charts.bars(weak.map(x => ({ name: x.l.t, kk: 1, href: '#lesson-' + x.l.id, pc: x.pc, note: qty(x.n, 'жауап') }))) : '<p class="sub">Әлсіз тақырып табылмады. Төрт немесе одан көп жауаптың 70%-дан азы дұрыс болса, тақырып осында шығады.</p>'}</section>
    <section class="block"><div class="bh"><h2>Жиі қателесетін тақырыптар</h2></div>${Object.keys(errBy).length ? `<ul class="errtop">${Object.entries(errBy).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, n]) => `<li><a href="#lesson-${id}" lang="kk">${U.esc(LESSON[id] ? LESSON[id].t : id)}</a><b>${n}</b></li>`).join('')}</ul><a class="btn small ghost" href="#mistakes">Қателерді түзету</a>` : '<p class="sub">Түзетілмеген қате жоқ.</p>'}</section></div>`;
  const wk = o => { const d = Charts.week(app.querySelector('#cw'), o); app.querySelector('#cwt').innerHTML = Charts.table(['Күні', 'Жауап', 'Дұрысы', 'XP'], d.map(x => [x.full, x.a, x.c, x.xp])); }; wk(0);
  app.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { app.querySelectorAll('[data-w]').forEach(x => x.classList.toggle('on', x === b)); wk(+b.dataset.w); });
  const t = Charts.tests(app.querySelector('#ct')); if (t.length > 1) app.querySelector('#ctt').innerHTML = Charts.table(['Күні', 'Тест', 'Дұрысы', '%'], t.map(x => [fmtDate(x.ts), x.title, `${x.c}/${x.n}`, x.pc]));
}

/* ---------- Жеке кабинет ---------- */
const COVERS = ['#17224F', '#0F5C57', '#5A2A6E', '#7A3B12'];
function lastAct() { const S = Store.s, t = S.tests[S.tests.length - 1], l = Object.entries(S.lessons).filter(([id, L]) => L.t && LESSON[id]).sort((a, b) => b[1].t - a[1].t)[0]; const a = t ? t.ts : 0, b = l ? l[1].t : 0; if (!a && !b) return null; return a >= b ? { t: `Тест «${t.title}», ${t.pc}%`, ts: a } : { t: `Сабақ «${LESSON[l[0]].t}»`, ts: b, href: '#lesson-' + l[0] }; }
function profilePage() {
  setTheme(null); document.title = 'Жеке кабинет'; const { S, lv, pr, done, acc } = totals(), P = S.profile, A = lastAct(), tests = S.tests.slice(-6).reverse();
  app.innerHTML = `<section class="pcard" style="--cv:${COVERS[P.cover] || COVERS[0]}">${avatar('xl')}<div class="pi"><h1>${U.esc(P.name || 'Оқушы')}</h1><p>${P.grade ? P.grade + '-сынып' : 'Сынып таңдалмаған'}</p><div class="lvline"><b>${lv.n}-деңгей</b>${bar(lv.pc, 'sun')}<span>келесісіне ${lv.to - S.xp} XP</span></div></div><button class="btn ghost" type="button" id="pedit">Өзгерту</button></section>
    <dl class="kpi"><div><dt>Ұпай</dt><dd>${S.xp}<small>барлық XP</small></dd></div><div><dt>Сабақ</dt><dd>${done}<small>өтілді</small></dd></div><div><dt>Тапсырма</dt><dd>${S.cnt.tasks}<small>орындалды</small></dd></div><div><dt>Үлгерім</dt><dd>${acc == null ? 0 : acc}%<small>дұрыс жауап</small></dd></div><div><dt>Курс</dt><dd>${pr.pc}%<small>${pr.d} / ${pr.n} сабақ</small></dd></div></dl>
    <p class="note">${A ? `Соңғы белсенділік: ${A.href ? `<a href="${A.href}" lang="kk">${U.esc(A.t)}</a>` : `<span lang="kk">${U.esc(A.t)}</span>`}, ${ago(A.ts)}.` : 'Әзірге белсенділік жоқ. Кез келген сабақтан баста.'}</p>
    <section class="block"><div class="bh"><h2>Жетістіктер</h2><span class="sub0">${Object.keys(S.ach).length} / ${Store.ACH.length}</span></div><div class="achs">${Store.ACH.map(a => { const v = Math.min(a.v(), a.n), ok = S.ach[a.id]; return `<div class="ach ${ok ? 'ok' : ''}">${icon(a.icon)}<b>${a.t}</b><span>${a.d}</span>${ok ? `<small>${fmtDate(ok)} алынды</small>` : `${bar(Math.round(v / a.n * 100))}<small>${v} / ${a.n}</small>`}</div>`; }).join('')}</div></section>
    <div class="two"><section class="block"><div class="bh"><h2>Соңғы тесттер</h2></div>${tests.length ? `<ul class="tlist">${tests.map(t => `<li><span lang="kk">${U.esc(t.title)}</span><small>${ago(t.ts)}</small><b class="${t.pc >= 60 ? 'good' : 'low'}">${t.pc}%</b></li>`).join('')}</ul><a class="btn small ghost" href="#stats">Толық статистика</a>` : '<p class="sub">Әлі тест тапсырылмаған.</p>'}</section>
    <section class="block"><div class="bh"><h2>Деңгейлер не ашады</h2></div><ul class="unl">${Store.UNLOCKS.map(u => `<li class="${lv.n >= u.lv ? 'ok' : ''}"><span class="mk">${lv.n >= u.lv ? icon('check') : u.lv}</span>${u.t}</li>`).join('')}</ul></section></div>
    <section class="block"><div class="bh"><h2>Менің деректерім</h2></div><p class="sub">Прогресс тек осы браузерде сақталады. Басқа құрылғыда жалғастыру үшін оны файлмен көшір.</p><div class="row"><button class="btn small ghost" type="button" id="pexp">Прогресті сақтау</button><button class="btn small ghost" type="button" id="pimp">Прогресті жүктеу</button><button class="btn small ghost danger" type="button" id="prst">Бәрін өшіру</button></div></section>`;
  const $ = q => app.querySelector(q);
  $('#pedit').onclick = () => editProfile();
  $('#pexp').onclick = () => { const d = Store.export(); Modal.open('Прогресті сақтау', `<p>Файлды жүктеп ал немесе мәтінді көшір, ал басқа құрылғыда мынаны бас: «Прогресті жүктеу».</p><textarea class="code1" readonly rows="4">${U.esc(d)}</textarea><div class="row end"><button class="btn ghost" type="button" data-c>${icon('copy')}Көшіру</button>${window.IA_PREVIEW ? '' : '<button class="btn" type="button" data-d>Файлды жүктеп алу</button>'}</div>`, m => {
    m.querySelector('[data-c]').onclick = async () => { const t = m.querySelector('textarea'); try { await navigator.clipboard.writeText(d); } catch (e) { t.select(); document.execCommand('copy'); } Toast.ok('Көшірілді'); };
    const b = m.querySelector('[data-d]'); if (b) b.onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([d], { type: 'application/json' })); a.download = `informatika-progress-${Store.day()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }; }); };
  $('#pimp').onclick = () => Modal.open('Прогресті жүктеу', `<p>Сақталған файлды таңда немесе көшірілген мәтінді қой. Осы браузердегі прогресс ауыстырылады.</p><input type="file" accept=".json,application/json"><textarea class="code1" rows="4" placeholder="Немесе мәтінді осында қой" aria-label="Прогресс мәтіні"></textarea><p class="ferr" role="alert"></p><div class="row end"><button class="btn" type="button" data-y>Жүктеу</button></div>`, m => {
    const t = m.querySelector('textarea'); m.querySelector('input').onchange = async e => { const f = e.target.files[0]; if (f) t.value = await f.text(); };
    m.querySelector('[data-y]').onclick = () => { if (Store.import(t.value.trim())) { Modal.close(); Toast.ok('Прогресс жүктелді'); route(); } else m.querySelector('.ferr').textContent = 'Бұл прогресс файлына ұқсамайды. Мәтін толық көшірілгенін тексер.'; }; });
  $('#prst').onclick = () => Modal.open('Бүкіл прогресті өшіресің бе?', `<p>Ұпайлар, тест нәтижелері, қателер, жетістіктер және ИнфоAI-мен жазысқандарың қайтарылмастай жойылады.</p><div class="row end"><button class="btn ghost" type="button" data-n>Болдырмау</button><button class="btn danger" type="button" data-y>Бәрін өшіру</button></div>`, m => { m.querySelector('[data-n]').onclick = () => Modal.close(); m.querySelector('[data-y]').onclick = () => { Store.reset(); AI.wipe(); Exam.clear(); Modal.close(); location.hash = ''; route(); Toast.ok('Прогресс өшірілді'); }; });
}
function editProfile(first) {
  const P = Object.assign({}, Store.s.profile), okA = i => i < 6 || Store.has('avatars'), okC = i => !i || Store.has('covers');
  Modal.open(first ? 'Танысайық' : 'Профиль', `<label class="fld"><span>Атың немесе лақап атың</span><input id="pfname" type="text" maxlength="30" value="${U.esc(P.name)}" autocomplete="off" placeholder="Сені қалай атайық?" autofocus></label>
    <div class="fld"><span>Сынып</span><div class="chips" id="pfg">${GRADES.map(g => `<button type="button" data-v="${g.n}">${g.n}</button>`).join('')}</div></div>
    <div class="fld"><span>Аватар</span><div class="avas">${AVATARS.map((_, i) => `<button type="button" data-a="${i}" ${okA(i) ? '' : 'disabled'} aria-label="${i + 1}-аватар${okA(i) ? '' : ', 2-деңгейде ашылады'}">${avatarSVG(i)}${okA(i) ? '' : `<em>${icon('lock')}2</em>`}</button>`).join('')}</div></div>
    ${first ? '' : `<div class="fld"><span>Мұқаба</span><div class="covs">${COVERS.map((c, i) => `<button type="button" data-c="${i}" style="background:${c}" ${okC(i) ? '' : 'disabled'} aria-label="${i + 1}-мұқаба${okC(i) ? '' : ', 4-деңгейде ашылады'}">${okC(i) ? '' : `<em>${icon('lock')}4</em>`}</button>`).join('')}</div></div>`}
    <p class="sub">Атың тек осы браузерде қалады, ешқайда жіберілмейді.</p><div class="row end"><button class="btn" type="button" id="pfok">Сақтау</button></div>`, m => {
    const draw = () => { m.querySelectorAll('#pfg button').forEach(b => { const on = +b.dataset.v === P.grade; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); m.querySelectorAll('[data-a]').forEach(b => b.classList.toggle('on', +b.dataset.a === P.avatar)); m.querySelectorAll('[data-c]').forEach(b => b.classList.toggle('on', +b.dataset.c === P.cover)); };
    m.querySelectorAll('#pfg button').forEach(b => b.onclick = () => { P.grade = +b.dataset.v; draw(); }); m.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { P.avatar = +b.dataset.a; draw(); }); m.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { P.cover = +b.dataset.c; draw(); }); draw();
    const ok = () => { P.name = m.querySelector('#pfname').value.trim(); Store.profile(P); Modal.close(); route(); }; m.querySelector('#pfok').onclick = ok; m.querySelector('#pfname').onkeydown = e => { if (e.key === 'Enter') ok(); };
  });
}

/* ---------- Іздеу: сабақ, сынып, тақырып, тапсырма. Қазақ әріптерін орысша пернетақтамен жазса да табады ---------- */
const Search = {
  norm: s => s.toLowerCase().replace(/[әғқңөұүһіё]/g, c => ({ ә: 'а', ғ: 'г', қ: 'к', ң: 'н', ө: 'о', ұ: 'у', ү: 'у', һ: 'х', і: 'и', ё: 'е' }[c])).replace(/ы/g, 'и'),
  build() {
    const add = (type, t, sub, href, more = '', kk = 0) => ({ type, t, sub, href, kk, k: this.norm(t), m: this.norm(more + ' ' + sub) });
    this.ix = [...ALL.map(([g, l]) => add('Сабақтар', l.t, `${g.n}-сынып, ${l.section}`, '#lesson-' + l.id, l.s, 1)), ...GRADES.map(g => add('Сыныптар', `${g.n}-сынып`, qty(g.lessons.length, 'сабақ'), '#grade-' + g.n, `${g.n} класс сынып`)),
      ...GRADES.flatMap(g => g.sections.map(s => add('Тақырыптар', s.title, `${g.n}-сынып, ${qty(s.lessons.length, 'сабақ')}`, '#grade-' + g.n, '', 1))), ...WORLDS.map(w => add('Әлемдер', w.name, w.about, '#world-' + w.id, w.alt)),
      ...Object.keys(TRAIN).map(k => add('Тапсырмалар', TRAIN[k].name, TRAIN[k].about, '#practice-' + k, k)), add('Тапсырмалар', 'Емтихан', 'Уақытпен кездейсоқ сұрақтар', '#exam', 'экзамен тест'), add('Тапсырмалар', 'Қателермен жұмыс', 'Қате жауап берген сұрақтарың', '#mistakes', 'ошибки'),
      ...GRADES.map(g => add('Тапсырмалар', `${g.n}-сынып: қорытынды тест`, 'Барлық бөлімнің сұрақтары', '#final-' + g.n, `итоговый тест ${g.n} класс`))];
  },
  find(q) { if (!this.ix) this.build(); const W = this.norm(q).split(/\s+/).filter(Boolean); if (!W.length) return []; return this.ix.map(x => { let sc = 0; for (const w of W) { const a = x.k.indexOf(w), b = x.m.indexOf(w); if (a < 0 && b < 0) return null; sc += a === 0 ? 5 : a > 0 ? 3 : 1; } return [sc, x]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).map(x => x[1]); },
  open() {
    Modal.open('Іздеу', `<input id="q" class="sinp" type="search" placeholder="Сабақ, сынып, тақырып немесе тапсырма" aria-label="Не іздейсің" autocomplete="off" autofocus><div class="sres" aria-live="polite"><p class="sub">Мысалы: Python, шифрлау, 8-сынып, формула.</p></div>`, m => {
      const i = m.querySelector('#q'), out = m.querySelector('.sres');
      i.oninput = () => { const q = i.value.trim(); if (q.length < 1) { out.innerHTML = '<p class="sub">Мысалы: Python, шифрлау, 8-сынып, формула.</p>'; return; } const R = this.find(q), G = {}; R.slice(0, 40).forEach(x => { (G[x.type] = G[x.type] || []).push(x); });
        out.innerHTML = R.length ? Object.entries(G).map(([t, L]) => `<h3>${t}</h3>${L.slice(0, t === 'Сабақтар' ? 10 : 5).map(x => `<a href="${x.href}"><b ${x.kk ? 'lang="kk"' : ''}>${U.esc(x.t)}</b><small>${U.esc(x.sub)}</small></a>`).join('')}`).join('') + (R.length > 40 ? '<p class="sub">Алғашқы нәтижелер көрсетілді. Сөзді нақтыла.</p>' : '') : '<p class="sub">Ештеңе табылмады. Басқа сөзбен немесе сөздің бір бөлігімен іздеп көр.</p>'; };
      out.onclick = e => { const a = e.target.closest('a'); if (a) { Modal.back = null; Modal.close(); } };
      i.onkeydown = e => { if (e.key === 'Enter') { const a = out.querySelector('a'); if (a) { Modal.back = null; Modal.close(); location.hash = a.getAttribute('href'); } } };
    });
  }
};
