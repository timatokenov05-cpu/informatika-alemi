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
  refreshPlan(); setTheme(null); document.title = 'Информатика әлемі';
  const { S, lv, pr } = totals(), P = S.profile, nx = nextLesson(), known = !!P.grade, st = Store.streak(), errs = Store.openErrs().length, due = Store.dueErrs().length, weak = weakTopics()[0], plan = Store.planStat(), tasks = classTasks();
  const D = Store.daily(), days = Array.from({ length: 7 }, (_, i) => Store.shift(Store.day(), i - 6));
  app.innerHTML = `<section class="space"><div class="space-in"><div class="hi">
      ${known ? `<h1>${P.name ? `Сәлем, ${U.esc(P.name)}!` : 'Қайта келгеніңе қуаныштымыз!'}</h1>
        ${nx ? `<p>${nx.cont ? 'Осы сабақта тоқтадың' : 'Келесі сабақ'}</p><a class="cont" href="#lesson-${nx.l.id}"><span lang="kk">${U.esc(nx.l.t)}</span><em>${nx.cont ? 'Жалғастыру' : 'Бастау'}</em></a>` : `<p>${P.grade}-сыныптың барлық сабағы өтілді. Емтиханда өзіңді тексер немесе келесі сыныпқа көз сал.</p><a class="cont" href="#exam"><span>Емтихан</span><em>Ашу</em></a>`}
        <div class="lvline"><b>${lv.n}-деңгей</b>${bar(lv.pc, 'sun')}<span>${lv.in} / ${lv.size} XP</span></div>`
      : `<h1>Информатика әлемі</h1><p>5–11-сыныптарға арналған информатика сабақтары, практика және тесттер. Сыныбыңды таңда, сайт прогресіңді есте сақтайды.</p><div class="gpick" role="group" aria-label="Сыныбыңды таңда">${GRADES.map(g => `<button type="button" data-g="${g.n}">${g.n}</button>`).join('')}</div>`}
    </div><div class="orbit" aria-label="Курстың жеті әлемі">${WORLDS.map((w, i) => `<a class="op p${i + 1}" href="#world-${w.id}">${planetSVG(w, worldProgress(w).pc)}<span>${w.short}</span></a>`).join('')}</div></div></section>
    <div class="wrap">
    ${known ? todayHTML(plan, tasks) : ''}
    <div class="two"><section class="block"><div class="bh"><h2>Күн тапсырмалары</h2><span class="sub0">әрқайсысына +${Store.XP.daily} XP</span></div><ul class="daily">${D.map(d => { const go = d.go || (nx ? '#lesson-' + nx.l.id : '#worlds'); return `<li class="${d.done ? 'ok' : ''}"><span class="mk">${d.done ? icon('check') : ''}</span><a href="${go}">${d.t}</a>${bar(Math.round(d.v / d.n * 100))}<b>${d.v}/${d.n}</b></li>`; }).join('')}</ul></section>
    <section class="block"><div class="bh"><h2>Серия</h2><span class="sub0">${st ? `қатарынан ${st} күн` : 'Бүгін баста'}</span></div><div class="weekdots">${days.map(d => { const [y, m, x] = d.split('-').map(Number); return `<div class="${Store.active(d) ? 'on' : ''} ${d === Store.day() ? 'now' : ''}"><i>${Store.active(d) ? icon('flame') : ''}</i><span>${WDAYS[new Date(y, m - 1, x).getDay()]}</span></div>`; }).join('')}</div><p class="sub">${Store.active(Store.day()) ? 'Бүгін сабақ оқып үлгердің.' : 'Күн есептелуі үшін бір сұраққа жауап бер.'} <a href="#race">Апта мақсаттары: ${Store.week().filter(x => x.done).length} / 4</a></p></section></div>
    ${weak ? `<a class="advice" href="#lesson-${weak.l.id}"><span><b>${U.esc(weak.l.t)}</b> тақырыбын қайталаған жөн: жауаптардың ${weak.pc}%-ы дұрыс</span><em>Сабақты ашу</em></a>` : ''}
    <section class="block flat"><div class="bh"><h2>Сыныптар</h2>${known ? `<span class="sub0">Сыныбыңда өтілген сабақ: ${pr.d} / ${pr.n}</span>` : ''}</div><div class="grades">${GRADES.map(g => { const p = Store.progress(g.lessons.map(l => l.id)); return `<a class="gcell ${g.n === P.grade ? 'mine' : ''}" href="#grade-${g.n}" style="--c:${g.color};--cl:${g.light}"><b>${g.n}</b><span>${qty(g.lessons.length, 'сабақ')}</span>${bar(p.pc)}</a>`; }).join('')}</div></section>
    <section class="links3"><a href="#mistakes">${icon('redo')}<b>Қателермен жұмыс</b><span>${errs + due ? [errs ? `түзету керек: ${errs}` : '', due ? `қайталау: ${due}` : ''].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase()) : 'Әзірге қате жоқ'}</span></a><a href="#python">${icon('code')}<b>Python редакторы</b><span>Код жазып, осы жерде бірден іске қос</span></a><a href="#place">${icon('target')}<b>Деңгейіңді анықта</b><span>${S.place ? `Соңғы рет: ${fmtDate(S.place.ts)}` : '10 минуттық тест қай тақырып олқы екенін көрсетеді'}</span></a></section></div>`;
  const ct = app.querySelector('.cont'); if (ct && nx) ct.onclick = () => { if (nx.cont) jumpTo = nx.l.id; };
  app.querySelectorAll('.gpick button').forEach(b => b.onclick = () => { Store.profile({ grade: +b.dataset.g }); editProfile(true); });
}

/* Тақырыптардың тізбегі: алдыңғысын білмей, келесісін түсіну қиын. Мысалы: деректер типі → шарт → цикл → массив → функция */
const CHAINS = ['6-12 6-13 6-14 6-15 6-16 6-17 7-16 7-18 7-17 7-19 8-13 8-14 8-15 8-16 8-17 8-18 9-13 9-14 9-15 9-16 9-17 9-18 10-15 10-16 10-17 10-18 10-19 10-20', '5-04 7-01 7-03 8-01 10-08 10-14', '7-18 10-09 10-10 10-11 10-12 10-13', '7-10 7-11 7-12 7-13 7-14 8-06 8-07 8-08 8-09 8-10 8-11 8-12 8-24', '9-09 9-10 9-11 9-12 10-22 10-23 10-24 10-25 10-26 10-27 10-28', '5-02 7-05 8-03 10-01 10-02 10-03 10-04', '5-18 5-19 7-06 8-05 10-05 10-06 10-07', '5-22 6-23 7-24 8-23 8-25 9-26 10-36 10-37 10-38 10-39 10-40 11-01 11-02 11-03 11-04 11-05 11-06 11-07', '10-29 10-30 10-31 10-32 10-33 10-34 10-35'].map(c => c.split(' '));
// Сабаққа дейін керек, бірақ нақты дерек бойынша олқы тақырыптар (тест нәтижесі төмен немесе бастапқы тест олқылық көрсеткен)
function gapsBefore(id) {
  const P = Store.s.place, low = x => { const m = Store.mastery(x), n = ((Store.s.topics[x] || {}).r || '').length; if (n >= 4) return m < 70; if (Store.isDone(x)) return false; const w = P && P.w[LESSON[x].world]; return !!w && w.g < LESSON[x].grade && LESSON[x].grade <= P.g; };
  return [...new Set(CHAINS.filter(c => c.includes(id)).flatMap(c => c.slice(0, c.indexOf(id))))].filter(x => LESSON[x] && low(x));
}
/* Жоспарды прогреске қарай жаңарту: күніне бір рет. Орындалғаны орнында қалады, үлгермегені алдағы күндерге жылжиды, жаңадан шыққан әлсіз тақырып қосылады */
function refreshPlan() {
  const P = Store.s.plan, td = Store.day(); if (!P || P.up === td) return; const st = Store.planStat(); if (!st || st.d === st.n) return;
  const per = Math.max(2, ...P.days.map(d => d.items.length)), has = new Set(P.days.flatMap(d => d.items.map(x => x.id))), days = [], late = []; let note = [];
  for (const d of P.days) { if (d.d >= td) { days.push({ d: d.d, items: d.items.slice() }); continue; } const ok = d.items.filter(Store.planDone), no = d.items.filter(x => !Store.planDone(x)); if (ok.length) days.push({ d: d.d, items: ok }); late.push(...no); }
  if (late.length) note.push(`үлгермеген ${late.length} тапсырма алдағы күндерге жылжыды`);
  const add = [], fresh = P.up ? weakTopics().filter(x => x.pc < 60 && !has.has('L:' + x.l.id)).slice(0, 1).map(x => ({ id: 'L:' + x.l.id, why: `Соңғы жауаптардың ${x.pc}%-ы ғана дұрыс.` })) : [];
  for (const f of fresh) { const g = gapsBefore(f.id.slice(2)).find(x => !has.has('L:' + x)); if (g) add.push({ id: 'L:' + g, why: `«${LESSON[f.id.slice(2)].t}» тақырыбына дейін керек.`, n0: 0, add: 1 }); add.push({ ...f, n0: 0, add: 1 }); }
  if (add.length) note.push(`жаңа нәтижелерің бойынша қосылғаны: ${add.map(x => LESSON[x.id.slice(2)].t).join(', ')}`);
  let day = td; const put = x => { for (let k = 0; k < 40; k++) { let d = days.find(q => q.d === day); if (!d) { d = { d: day, items: [] }; days.push(d); } if (d.items.length < per) { d.items.push(x); return; } day = Store.shift(day, 1); } }; [...late, ...add].forEach(put);
  Store.put('plan', { ...P, up: td, note: note.length ? note.join('; ').replace(/^./, c => c.toUpperCase()) + '.' : '', days: days.filter(d => d.items.length).sort((a, b) => a.d < b.d ? -1 : 1) });
}

/* Бүгінгі жұмыс: мұғалім тапсырмасы мен оқу жоспары. Жоспар жоқ болса, неден бастау керегі айтылады */
const PI = { L: id => ({ t: (LESSON[id] || {}).t || id, k: 'Сабақ', h: '#lesson-' + id }), E: id => ({ t: (LESSON[id] || {}).t || id, k: 'Қателерді түзету', h: '#mistakes' }), P: id => ({ t: (TRAINS[id] || {}).name || id, k: 'Практика, 5 тапсырма', h: '#practice-' + id }) };
const planItem = x => { const i = PI[x.id[0]](x.id.slice(2)), ok = Store.planDone(x); return `<li class="${ok ? 'ok' : ''}"><span class="mk">${ok ? icon('check') : ''}</span><a href="${i.h}"><small>${i.k}</small><b lang="kk">${U.esc(i.t)}</b>${x.why ? `<span>${U.esc(x.why)}</span>` : ''}</a></li>`; };
const classTasks = () => { const c = Store.s.cls; return c ? c.tasks.filter(t => t.lessons.some(id => LESSON[id] && !lessonOK(id)) || (t.prac && TRAINS[t.prac.k] && pracLeft(t.prac) > 0)) : []; };
// Үй тапсырмасы: сабақ тесті 60%-ға тапсырылса немесе тренажёрда керек сан шешілсе, орындалды
const lessonOK = id => Store.isDone(id) || ((Store.s.lessons[id] || {}).b || 0) >= Store.PASS, pracLeft = p => Math.max(0, p.n - (((Store.s.prac[p.k] || {}).n || 0) - p.from));
const dueText = d => { if (!d) return ''; const td = Store.day(); return d < td ? 'мерзімі өтті' : d === td ? 'бүгінге дейін' : `${fmtDate(new Date(d + 'T12:00'))}${['ға', 'ға', 'ға', 'ге', 'ға', 'ға', 'ге', 'ға', 'ке', 'ға', 'ға', 'ға'][+d.slice(5, 7) - 1]} дейін`; };
const taskHTML = t => `<div class="ctask"><p><b>Мұғалім тапсырмасы</b>${t.due ? `<span class="${t.due < Store.day() ? 'late' : ''}">${dueText(t.due)}</span>` : ''}</p>${t.note ? `<p class="sub">${U.esc(t.note)}</p>` : ''}<div class="lrows">${t.lessons.filter(id => LESSON[id]).map(id => lessonRow(LESSON[id])).join('')}${t.prac && TRAINS[t.prac.k] ? `<a class="lrow ${pracLeft(t.prac) ? '' : 'done'}" href="#practice-${t.prac.k}"><span class="no">${pracLeft(t.prac) ? icon('puzzle') : icon('check')}</span><span class="lt">Тренажёр: ${TRAINS[t.prac.k].name}</span><b>${t.prac.n - pracLeft(t.prac)} / ${t.prac.n}</b></a>` : ''}</div></div>`;
function todayHTML(plan, tasks) {
  const T = tasks.map(taskHTML).join('');
  if (plan && plan.next) return `<section class="block flat today"><div class="bh"><h2>${plan.next.d <= Store.day() ? 'Бүгінгі жоспар' : `Келесі жоспар: ${fmtDate(new Date(plan.next.d + 'T12:00'))}`}</h2><a href="#plan">Толық жоспар: ${plan.d} / ${plan.n}</a></div><ul class="plist">${plan.next.items.map(planItem).join('')}</ul>${T}</section>`;
  if (plan) return `<section class="block flat today"><a class="advice good" href="#plan"><span><b>Оқу жоспарың толық орындалды!</b> Нәтижелерің бойынша жаңасын құруға болады.</span><em>Жаңа жоспар</em></a>${T}</section>`;
  const S = Store.s; return `<section class="block flat today">${T}<a class="advice" href="${S.place || S.cnt.ans > 20 ? '#plan' : '#place'}"><span>${S.place || S.cnt.ans > 20 ? '<b>Өзіңе арналған оқу жоспарын құр.</b> Нәтижелерің бойынша не оқу керегін күндерге бөліп береді.' : '<b>Неден бастау керегін білмейсің бе?</b> Қысқа тест қай тақырыпты білетініңді көрсетеді.'}</span><em>${S.place || S.cnt.ans > 20 ? 'Жоспар құру' : 'Тестті бастау'}</em></a></section>`;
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
  if (kind === 'level' ? !levelOpen(w, i) : !worldFinalOpen(w)) { Toast.show(`${icon('lock')}<span>${kind === 'level' ? 'Бұл деңгей әлі жабық: алдымен алдыңғы деңгейдің тестін тапсыр.' : 'Қорытынды сынақ деңгей тесттерінен кейін ашылады.'}</span>`); location.replace('#world-' + wid); return; }
  const L = w.levels[i], ids = L ? L.lessons : worldNeeds(w).flatMap(x => x.lessons), title = L ? `${w.name}: ${L.n}-деңгей тесті` : `${w.name}: қорытынды сынақ`, N = L ? 10 : 15;
  setTheme({ color: w.color, dark: w.dark, light: '#F4F6FB' }); document.title = title;
  app.innerHTML = `${crumbs(['Әлемдер', '#worlds'], [w.name, '#world-' + wid])}<header class="lhead"><h1>${title}</h1></header><section class="block"><div class="quiz"><div class="loading" role="status">Сұрақтар жүктелуде…</div></div></section>`;
  try { await Data.forLessons(ids); } catch (e) { return token.ok() && PageErr(() => route()); } if (!token.ok()) return;
  const n = Math.min(N, ids.reduce((a, x) => a + lessonQuestions(x).length, 0));
  Quiz.mount(app.querySelector('.quiz'), r => pickQuestions(ids, N, r), { keep: L ? 'v' + L.id : '', instant: false, kind: L ? 'level' : 'world', ref: L ? L.id : wid, title, time: L ? 0 : 720, pass: 70, passMsg: L ? (w.levels[i + 1] ? 'Деңгей өтілді, келесісі ашылды!' : 'Соңғы деңгей өтілді!') : 'Әлем өтілді!',
    intro: `<div class="qintro"><p>${L ? `${L.g}-сынып сабақтарынан ${n} сұрақ, уақыт шектелмеген` : `12 минутта ${n} сұрақ`}. Дұрыс жауаптар соңында көрсетіледі. Тапсыру үшін 70% керек.</p><button class="btn" type="button" id="qstart">Бастау</button></div>`,
    after: `<a class="btn ghost" href="#world-${wid}">Әлемге оралу</a>` });
}

/* ---------- Практика ---------- */
const trainCard = (k, w) => { const T = TRAINS[k], P = Store.s.prac[k]; return `<a class="tcard1" href="#practice-${k}${w ? '-' + w : ''}">${icon(T.icon)}<b>${T.name}</b><span>${T.about}</span><small>${P && P.n ? `Дұрысы: ${P.c} / ${P.n}` : 'Әлі шешілмеген'}</small></a>`; };
function practiceHub() {
  setTheme(null); document.title = 'Практика'; const lk = k => Store.UNLOCKS.find(u => u.k === k).lv;
  const mode = (k, t, d) => Store.has(k) ? `<a class="mode" href="#${k}"><b>${t}</b><span>${d}</span><em>Ойнау</em></a>` : `<div class="mode off"><b>${t}</b><span>${d}</span><em>${icon('lock')}${lk(k)}-деңгей</em></div>`;
  app.innerHTML = `<header class="lhead"><h1>Практика</h1><p class="lead">Тапсырмалар сыныбыңа қарай іріктеледі. Сынып пен қиындықты ішінде өзгертуге болады.</p></header><div class="tgrid">${Object.keys(TRAINS).map(k => trainCard(k)).join('')}</div>
    <section class="block flat"><div class="bh"><h2>Еркін жаттығу</h2></div><div class="modes"><a class="mode" href="#python"><b>Python редакторы</b><span>Код жазып, іске қос. 36 есеп автоматты тексеріледі</span><em>Ашу</em></a>${mode('blitz', 'Блиц', '60 секундта неше дұрыс жауап бере аласың?')}${mode('marathon', 'Марафон', 'Үш қате жиналғанша сұрақтар тоқтамайды')}<a class="mode" href="#race"><b>Апта жарысы</b><span>Апта сынағы, арнайы марафон, достармен жарыс</span><em>Ашу</em></a></div></section>`;
}
async function quick(kind, token) {
  if (!Store.has(kind)) { Toast.show(`${icon('lock')}<span>Бұл режим ${Store.UNLOCKS.find(u => u.k === kind).lv}-деңгейде ашылады.</span>`); location.replace('#practice'); return; }
  const g = GRADES.find(x => x.n === (myGrade() || 7)), title = kind === 'blitz' ? 'Блиц' : 'Марафон'; setTheme(null); document.title = title;
  app.innerHTML = `${crumbs(['Практика', '#practice'], [title])}<header class="lhead"><h1>${title}</h1><p class="lead">${g.n}-сынып сұрақтары</p></header><section class="block"><div class="quiz"><div class="loading" role="status">Сұрақтар жүктелуде…</div></div></section>`;
  try { await Data.need([g.n]); } catch (e) { return token.ok() && PageErr(() => route()); } if (!token.ok()) return;
  const pool = r => U.shuffle(g.lessons.flatMap(l => lessonQuestions(l.id)).filter(q => kind !== 'blitz' || (q.right.length === 1 && !q.t && !q.fig)), r).sort((a, b) => Math.min(1, seenN(a)) - Math.min(1, seenN(b)));
  Quiz.mount(app.querySelector('.quiz'), pool, Object.assign({ instant: true, kind, title: `${title}, ${g.n}-сынып`, intro: `<div class="qintro"><p>${kind === 'blitz' ? '60 секунд. Жауап берген бойда келесі сұрақ шығады.' : 'Үш рет қателескенше жауап бере бер. Әр жауаптан кейін түсіндірме бар.'}</p><button class="btn" type="button" id="qstart">Бастадық</button></div>`, after: '<a class="btn ghost" href="#practice">Практикаға</a>' }, kind === 'blitz' ? { fast: true, time: 60 } : { lives: 3 }));
}

/* ---------- Емтихан ---------- */
function examPage(token) {
  setTheme(null); document.title = 'Емтихан'; const live = Exam.load();
  const head = '<header class="lhead"><h1>Емтихан</h1></header>';
  const finish = R => { const by = Quiz.byWorld(R.all), prev = Store.s.tests.filter(t => t.kind === 'exam' && t.ts < R.ts).pop(); R.extra = `<h3 class="mh">Тақырыптар бойынша нәтиже</h3>${Charts.bars(Object.entries(by).filter(([k]) => WORLD[k]).map(([k, [c, n]]) => ({ name: WORLD[k].name, pc: Math.round(c / n * 100), note: `${c} / ${n}` })))}<p class="sub">Бір сұраққа орта есеппен ${Math.round(R.sec / R.all.length)} секунд кетті.${prev ? ` Алдыңғы емтиханда нәтиже ${prev.pc}% болған${prev.pc === R.pc ? '' : `, айырмасы ${R.pc > prev.pc ? '+' : '−'}${Math.abs(R.pc - prev.pc)}%`}.` : ''}</p>`; Quiz.result(app.querySelector('.quiz'), R, { retry: list => Quiz.mount(app.querySelector('.quiz'), () => list.map(a => Object.assign({}, a.it, { opts: null })), { instant: true, kind: 'mistakes', title: 'Емтихан қателерін қайталау', after: '<a class="btn ghost" href="#exam" data-again>Жаңа емтихан</a>' }), after: '<button class="btn ghost" type="button" data-new>Жаңа емтихан</button>' }); const b = app.querySelector('[data-new]'); if (b) b.onclick = () => examPage(token); scrollTo(0, 0); };
  if (live) { app.innerHTML = `${head}<section class="block"><div class="quiz"><div class="loading" role="status">Емтихан жүктелуде…</div></div></section>`; Promise.all(['data/qx', 'js/qx'].map(f => Data.load(f))).then(() => { if (token.ok()) Exam.run(app.querySelector('.quiz'), live, finish); }).catch(() => token.ok() && PageErr(() => route())); return; }
  const my = myGrade() || 7, C = { g: [my], w: WORLDS.map(w => w.id), n: 20, m: 20 };
  app.innerHTML = `<header class="lhead"><h1>Емтихан</h1><p class="lead">Уақытпен кездейсоқ сұрақтар. Дұрыс жауаптар мен статистика тек соңында көрсетіледі.</p></header>
    <section class="block"><div class="quiz exform"><fieldset><legend>Сыныптар</legend><div class="chips" data-k="g">${GRADES.map(g => `<button type="button" data-v="${g.n}">${g.n}</button>`).join('')}</div></fieldset>
      <fieldset><legend>Тақырыптар</legend><div class="chips" data-k="w">${WORLDS.map(w => `<button type="button" data-v="${w.id}">${w.short}</button>`).join('')}</div></fieldset>
      <fieldset><legend>Сұрақ саны</legend><div class="chips one" data-k="n">${[10, 20, 30, 40].map(v => `<button type="button" data-v="${v}">${v}</button>`).join('')}</div></fieldset>
      <fieldset><legend>Уақыты</legend><div class="chips one" data-k="m">${[10, 20, 30, 45].map(v => `<button type="button" data-v="${v}">${v} минут</button>`).join('')}</div></fieldset>
      <p class="sub" id="exinfo"></p><button class="btn" type="button" id="exgo">Емтиханды бастау</button></div></section>${examHistory()}`; bindHistory();
  const ids = () => ALL.filter(([g, l]) => C.g.includes(g.n) && C.w.includes(l.world)).map(x => x[1].id), info = app.querySelector('#exinfo'), go = app.querySelector('#exgo');
  const draw = () => { app.querySelectorAll('.chips').forEach(c => c.querySelectorAll('button').forEach(b => { const v = c.dataset.k === 'w' ? b.dataset.v : +b.dataset.v, on = [].concat(C[c.dataset.k]).includes(v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); })); const L = ids().length; go.disabled = !L; info.textContent = L ? `Сұрақтар ${L} сабақтан алынады.` : 'Бұл сынып пен тақырыпта сабақ жоқ. Тағы сынып немесе тақырып қос.'; if (L) stock(); };
  // Қорда жаңа сұрақ жеткілікті ме: нақты саны жүктелген сұрақтардан есептеледі
  let ask = 0; const stock = () => { const id = ++ask, had = info.textContent; Data.need(C.g).then(() => { if (id !== ask || !info.isConnected) return; const b = bankInfo(ids()), n = Math.min(C.n, b.n); info.innerHTML = `${had} Қорда ${b.n} сұрақ бар, оның ${b.fresh}-і саған әлі шықпаған. ${b.n < C.n ? `<b>Сұрақ жетпейді:</b> емтихан ${b.n} сұрақтан тұрады. Тағы сынып немесе тақырып қос.` : b.fresh < n ? `<b>Жаңа сұрақ аз қалды:</b> ${n - b.fresh} сұрақ бұрын шыққандардан алынады.` : 'Сұрақтар қайталанбайды.'} Керек болса, емтиханды кідіртуге болады.`; }).catch(() => { }); };
  app.querySelectorAll('.chips button').forEach(b => b.onclick = () => { const k = b.parentElement.dataset.k, v = k === 'w' ? b.dataset.v : +b.dataset.v; if (b.parentElement.classList.contains('one')) C[k] = v; else { C[k] = C[k].includes(v) ? C[k].filter(x => x !== v) : [...C[k], v]; if (!C[k].length) C[k] = [v]; } draw(); });
  draw();
  go.onclick = async () => {
    go.disabled = true; go.textContent = 'Сұрақтар дайындалуда…';
    try { await Data.need(C.g); } catch (e) { go.disabled = false; go.textContent = 'Емтиханды бастау'; return Toast.err('Сұрақтар жүктелмеді. Интернетті тексер.'); } if (!token.ok()) return;
    const L = pickQuestions(ids(), C.n, Quiz.rng()), X = Exam.begin(L, C.m, `Емтихан, ${C.g.sort((a, b) => a - b).join(', ')}-сынып`);
    app.innerHTML = `${head}<section class="block"><div class="quiz"></div></section>`; Exam.run(app.querySelector('.quiz'), X, finish); scrollTo(0, 0);
  };
}

// Емтихандар тарихы және бірнешеуін салыстыру
const exams = () => Store.s.tests.filter(t => t.kind === 'exam').slice().reverse();
function examHistory() {
  const L = exams(); if (!L.length) return '';
  return `<section class="block" id="exh"><div class="bh"><h2>Өткен емтихандар</h2><span class="sub0">${L.length > 1 ? 'салыстыру үшін екі–төрт емтиханды белгіле' : ''}</span></div><div class="kl">${L.slice(0, 40).map((t, i) => `<label><input type="checkbox" data-e="${i}" ${L.length > 1 && i < 2 ? 'checked' : ''} ${L.length < 2 ? 'disabled' : ''}><span>${fmtDate(t.ts)}: <b>${t.pc}%</b>, дұрысы ${t.c} / ${t.n}, уақыты ${fmtTime(t.sec)}<br><small class="sub0">${U.esc(t.title)}</small></span></label>`).join('')}</div>${L.length > 1 ? '<div id="excmp"></div>' : ''}</section>`;
}
function bindHistory() {
  const box = document.getElementById('exh'), out = document.getElementById('excmp'); if (!box || !out) return; const L = exams(), I = [...box.querySelectorAll('[data-e]')];
  const draw = () => {
    const X = I.filter(i => i.checked).map(i => L[+i.dataset.e]).reverse(); I.forEach(i => { i.disabled = !i.checked && X.length >= 4; }); if (X.length < 2) { out.innerHTML = '<p class="sub" style="margin-top:12px">Салыстыру үшін кемінде екі емтихан белгіле.</p>'; return; }
    const W = WORLDS.filter(w => X.some(t => t.w && t.w[w.id])), a = X[0], z = X[X.length - 1], pc = p => p ? Math.round(p[0] / p[1] * 100) : null, df = W.map(w => [w, pc((a.w || {})[w.id]), pc((z.w || {})[w.id])]).filter(x => x[1] != null && x[2] != null).map(x => [x[0], x[2] - x[1]]).sort((p, q) => q[1] - p[1]), up = df[0], dn = df[df.length - 1];
    const row = (t, f) => `<tr><th scope="row">${t}</th>${X.map(x => `<td>${f(x)}</td>`).join('')}</tr>`;
    out.innerHTML = `<h3 class="mh">Салыстыру</h3><p class="sub">${z.pc === a.pc ? 'Нәтиже өзгерген жоқ' : `Нәтиже ${z.pc > a.pc ? 'өсті' : 'төмендеді'}: ${a.pc}% → ${z.pc}%`}. ${up && up[1] > 0 ? `Ең көп өскені: ${up[0].short} (+${up[1]}%). ` : ''}${dn && dn[1] < 0 ? `Көңіл бөлетіні: ${dn[0].short} (−${-dn[1]}%).` : ''}</p>
      <div class="scroll"><table class="ttab" style="min-width:0"><thead><tr><th></th>${X.map((t, i) => `<th>${fmtDate(t.ts)}${X.some((y, j) => j !== i && fmtDate(y.ts) === fmtDate(t.ts)) ? `<br>${new Date(t.ts).toTimeString().slice(0, 5)}` : ''}</th>`).join('')}</tr></thead><tbody>${row('Нәтиже', t => `<b>${t.pc}%</b>`)}${row('Дұрысы', t => `${t.c} / ${t.n}`)}${row('Уақыты', t => fmtTime(t.sec))}${row('Бір сұраққа', t => `${Math.round(t.sec / Math.max(1, t.n))} с`)}${W.map(w => row(w.short, t => { const p = (t.w || {})[w.id]; return p ? `${pc(p)}% <small>${p[0]} / ${p[1]}</small>` : '–'; })).join('')}</tbody></table></div>`;
  }; I.forEach(i => { i.onchange = draw; }); draw();
}

/* ---------- Қателермен жұмыс: түзету → 1, 3, 7 күннен кейін қайталау → бекіту ---------- */
let errPick = '';
async function mistakesPage(token) {
  setTheme(null); if (!window.QT && Object.values(Store.s.errs).some(e => e.x)) { app.innerHTML = '<div class="loading" role="status">Жүктелуде…</div>'; try { await Promise.all(['data/qx', 'js/qx'].map(f => Data.load(f))); } catch (e) { return token.ok() && PageErr(() => route()); } if (!token.ok()) return; }
  document.title = 'Қателермен жұмыс';
  const E = Store.openErrs(), Q = E.filter(e => !e.p), P = E.filter(e => e.p), due = Store.dueErrs(), dueQ = due.filter(e => !e.p), dueP = due.filter(e => e.p), wait = Store.waitErrs(), firm = Store.s.cnt.firm || 0, fixed = Store.s.cnt.fixed, by = {};
  const head = `<header class="lhead"><h1>Қателермен жұмыс</h1></header>`;
  if (!E.length && !due.length) {
    app.innerHTML = `${head}<div class="empty big">${robotSVG('happy')}<h2>${fixed ? 'Бүгінге қайталайтын қате жоқ' : 'Әзірге қате жоқ'}</h2><p>${fixed ? `Түзетілгені: ${fixed}. ${wait ? `Тағы ${wait} сұрақ бекіту үшін бірнеше күннен кейін өзі шығады.` : ''}` : 'Тестте немесе практикада қате жауап берсең, сұрақ түсіндірмесімен бірге осында шығады.'}</p><a class="btn" href="#practice">Практикаға өту</a></div>`; return;
  }
  Q.forEach(e => { const k = e.from || ''; (by[k] = by[k] || []).push(e); }); const groups = Object.entries(by).sort((a, b) => b[1].length - a[1].length), nm = k => LESSON[k] ? LESSON[k].t : 'ИнфоAI тесттері'; if (errPick && !by[errPick === '~' ? '' : errPick]) errPick = '';
  const src = e => e.p ? (TRAINS[e.p] || {}).name || '' : '', toQ = L => L.map(e => e.x ? QT.get(e.x) : { q: e.q, right: e.right, wrong: e.wrong, why: e.why, from: e.from, topic: e.topic }).filter(Boolean), txt = L => L.map(U.esc).join(L.length > 2 ? '<br>' : '; ');
  const item = e => `<details class="err"><summary>${e.p ? `<em>${src(e)}</em>` : ''}<span lang="kk">${U.esc(e.q)}</span>${e.times > 1 ? `<b title="Осынша рет қателестің">${qty(e.times, 'рет')}</b>` : ''}</summary><div>${e.x && window.QT ? QT.view(QT.get(e.x)) : ''}${e.chosen && e.chosen.length ? `<p>Сенің жауабың: <s lang="kk">${txt(e.chosen)}</s></p>` : ''}<p>Дұрысы: <span class="okt" lang="kk">${txt(e.right)}</span></p>${e.why ? `<p lang="kk">${U.esc(e.why)}</p>` : ''}<div class="row">${e.p ? `<button class="btn small" type="button" data-redo="${U.esc(e.id)}">Қайта шешу</button>` : ''}${!e.p && (!e.x || (window.QT && QT.get(e.x))) ? `<button class="btn small" type="button" data-one="${U.esc(e.id)}">Қайта орындау</button>` : ''}${LESSON[e.from] ? `<a class="btn small ghost" href="#drill-${e.from}">Ұқсас жаттығулар</a><a class="btn small ghost" href="#lesson-${e.from}">Сабақты ашу</a>` : ''}<button class="btn small ghost" type="button" data-ask="${U.esc(e.id)}">ИнфоAI-дан сұрау</button></div></div></details>`;
  const n = L => Math.min(15, L.length);
  app.innerHTML = `${head}
    <dl class="kpi k3"><div><dt>Түзету керек</dt><dd>${E.length}</dd></div><div><dt>Бүгін қайталау</dt><dd>${due.length}</dd></div><div><dt>Бекіді</dt><dd>${firm}<small>${wait ? `кезекте: ${wait}` : ''}</small></dd></div></dl>
    <section class="block"><div class="quiz" id="mq"><div class="qintro">
      ${dueQ.length ? `<h2>Есіңде қалды ма?</h2><p>Бұл сұрақтарды бұрын түзеткенсің. Есте берік қалуы үшін тағы бір рет жауап бер.</p><button class="btn" type="button" id="dgo">Қайталау (${n(dueQ)} сұрақ)</button>` : ''}
      ${Q.length ? `<h2>Қателерді түзету</h2><p>Тақырып таңда немесе бәрінен баста. Дұрыс жауап берсең, сұрақ 1, 3 және 7 күннен кейін қайта шығады да, үш рет дұрыс болса, бекіді деп есептеледі.</p>
        ${groups.length > 1 ? `<div class="chips" id="etop" role="group" aria-label="Тақырып"><button type="button" data-t="" class="${errPick ? '' : 'on'}" aria-pressed="${!errPick}">Барлығы: ${Q.length}</button>${groups.slice(0, 8).map(([k, L]) => `<button type="button" data-t="${k || '~'}" class="${errPick === (k || '~') ? 'on' : ''}" aria-pressed="${errPick === (k || '~')}">${U.esc(nm(k).length > 34 ? nm(k).slice(0, 32) + '…' : nm(k))}: ${L.length}</button>`).join('')}</div>` : ''}
        <button class="btn ${dueQ.length ? 'ghost' : ''}" type="button" id="mgo"></button>` : ''}
      ${!Q.length && !dueQ.length ? '<p>Тест сұрақтарынан қате қалмады. Төмендегі практикалық тапсырмаларды қайта шеш.</p>' : ''}</div></div></section>
    ${P.length || dueP.length ? `<section class="block"><div class="bh"><h2>Практикалық тапсырмалар</h2></div>${[...P, ...dueP].slice(0, 20).map(item).join('')}</section>` : ''}
    ${groups.length ? `<section class="block"><div class="bh"><h2>Барлық қате сұрақ</h2><span class="sub0">тақырып бойынша</span></div>${groups.map(([k, L], i) => `<details class="egrp" ${i === 0 ? 'open' : ''}><summary><b lang="kk">${U.esc(nm(k))}</b><span>${LESSON[k] ? LESSON[k].grade + '-сынып, ' : ''}${L.length} сұрақ</span></summary>${L.map(item).join('')}</details>`).join('')}</section>` : ''}`;
  const pool = () => errPick ? by[errPick === '~' ? '' : errPick] : Q, go = app.querySelector('#mgo'), dg = app.querySelector('#dgo'), label = () => { if (go) go.textContent = `Түзетуді бастау (${n(pool())} сұрақ)`; }; label();
  const run = (L, title) => Quiz.mount(app.querySelector('#mq'), () => toQ(L.slice(0, 15)), { instant: true, kind: 'mistakes', title, after: '<button class="btn ghost" type="button" data-reload>Тізімге оралу</button>' });
  if (go) go.onclick = () => run(pool(), 'Қателермен жұмыс'); if (dg) dg.onclick = () => run(dueQ, 'Қателерді бекіту');
  app.querySelectorAll('#etop button').forEach(b => b.onclick = () => { errPick = b.dataset.t; app.querySelectorAll('#etop button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); label(); });
  const find = id => [...E, ...due].find(x => x.id === id);
  app.querySelectorAll('[data-one]').forEach(b => b.onclick = () => { run([find(b.dataset.one)], 'Қатені түзету'); app.querySelector('#mq').scrollIntoView({ block: 'start', behavior: 'smooth' }); });
  app.querySelectorAll('[data-redo]').forEach(b => b.onclick = () => { const e = find(b.dataset.redo); redoTask = e.redo; location.hash = `practice-${e.redo.type}${e.redo.w ? '-' + e.redo.w : ''}`; });
  app.querySelectorAll('[data-ask]').forEach(b => b.onclick = () => { const e = find(b.dataset.ask); withAI(a => a.ask('teacher', `Неге қателескенімді түсіндірші, сосын осыған ұқсас бір сұрақ қой.\nСұрақ: ${e.q}\n${e.chosen && e.chosen.length ? `Менің жауабым: ${e.chosen.join('; ')}\n` : ''}Дұрыс жауап: ${e.right.join('; ')}`)); });
}

/* ---------- Бір тақырыпқа қосымша жаттығу: көрмеген сұрақтар алдымен, соңында сәйкес тренажёрлар ---------- */
async function drillPage(id, token) {
  const l = LESSON[id]; if (!l) return notFound(); const w = WORLD[l.world]; setTheme(null); document.title = 'Жаттығу: ' + l.t;
  app.innerHTML = `${crumbs(['Қателермен жұмыс', '#mistakes'], ['Жаттығу'])}<header class="lhead"><h1 lang="kk">${U.esc(l.t)}</h1><p class="lead">Осы тақырыпқа қосымша жаттығулар</p></header><section class="block"><div class="quiz"><div class="loading" role="status">Сұрақтар жүктелуде…</div></div></section>
    <section class="block flat"><div class="bh"><h2>Тренажёрлар</h2></div><div class="tgrid">${w.tasks.map(t => trainCard(t, w.id)).join('')}</div></section>`;
  try { await Data.need([l.grade]); } catch (e) { return token.ok() && PageErr(() => route()); } if (!token.ok()) return;
  const b = bankInfo([id]), near = w.lessons.filter(x => x !== id && LESSON[x].grade === l.grade).slice(0, 4), n = Math.min(8, b.n);
  Quiz.mount(app.querySelector('.quiz'), r => { const L = pickQuestions([id], 8, r); return L.length < 8 ? L.concat(pickQuestions(near, 8 - L.length, r)) : L; }, { instant: true, kind: 'mistakes', ref: id, title: `Жаттығу: ${l.t}`, intro: `<div class="qintro"><p>Бұл тақырыптың қорында ${b.n} сұрақ бар, оның ${b.fresh}-і саған әлі шықпаған. Жаттығуға ${near.length || n >= 8 ? 8 : n} сұрақ алынады${n < 8 && near.length ? ', жетпегені көрші сабақтардан толықтырылады' : ''}.</p><button class="btn" type="button" id="qstart">Бастау</button></div>`, after: `<a class="btn ghost" href="#lesson-${id}">Сабақты ашу</a>` });
}

/* ---------- Статистика ---------- */
const mins = s => { const m = Math.round(s / 60); return m < 60 ? `${m} мин` : `${Math.floor(m / 60)} сағ ${m % 60} мин`; };
// Әрекеттер тарихы: тесттер мен жетістіктер бір тізімде, жаңасынан ескісіне қарай
const HIST = { all: 'Барлығы', test: 'Тесттер', lesson: 'Сабақтар', prac: 'Практика', ach: 'Жетістіктер' };
function historyList(kind) {
  const S = Store.s, nm = id => LESSON[id] ? LESSON[id].t : id, ach = Object.fromEntries(Store.ACH.map(a => [a.id, a.t]));
  const line = { read: e => ['lesson', 'book', `Теория оқылды: ${nm(e.v)}`], lesson: e => ['lesson', 'check', `Сабақ толық аяқталды: ${nm(e.v)}`], work: e => ['prac', 'puzzle', `Практикалық жұмыс: ${nm(e.v)}`], game: e => ['prac', 'play', `Ойын: ${nm(e.v)}${e.n > 1 ? `, ${e.n} рет` : ''}`], prac: e => ['prac', 'puzzle', `Тренажёр «${(TRAINS[e.v] || {}).name || e.v}»: ${e.n || 1} тапсырма`], py: e => ['prac', 'code', 'Python есебі шешілді'], ach: e => ['ach', 'trophy', `Жетістік: ${ach[e.v] || e.v}`], lvl: e => ['ach', 'bolt', `${e.v}-деңгейге жеттің`], world: e => ['ach', 'planet', `${(WORLD[e.v] || {}).name || ''} өтілді`], daily: e => ['ach', 'flame', e.v === 'all' ? 'Күннің барлық тапсырмасы орындалды' : 'Күнделікті тапсырма орындалды'], week: e => ['ach', 'flag', e.v === 'chal' ? 'Апта сынағы орындалды' : 'Апталық мақсат орындалды'], place: () => ['test', 'target', 'Деңгей анықтау тесті тапсырылды'] };
  return [...S.log.filter(e => line[e.k]).map(e => { const [g, i, t] = line[e.k](e); return { ts: e.ts, g, i, t, xp: e.xp || 0 }; }), ...S.tests.map(t => ({ ts: t.ts, g: 'test', i: 'clock', t: `${t.title}: ${t.pc}% (${t.c} / ${t.n})`, xp: t.xp || 0 }))].filter(e => !kind || kind === 'all' || e.g === kind).sort((a, b) => b.ts - a.ts);
}
function bindHist(box) {
  let kind = 'all', n = 6; const draw = () => { const L = historyList(kind); box.innerHTML = `<div class="chips" role="group" aria-label="Тарих түрі">${Object.entries(HIST).map(([k, t]) => `<button type="button" data-h="${k}" class="${k === kind ? 'on' : ''}" aria-pressed="${k === kind}">${t}</button>`).join('')}</div>${L.length ? `<ul class="tlist hst">${L.slice(0, n).map(e => `<li>${icon(e.i)}<span lang="kk">${U.esc(e.t)}</span>${e.xp ? `<b>+${e.xp} XP</b>` : ''}<small>${ago(e.ts)}</small></li>`).join('')}</ul>${L.length > n ? `<button class="btn small ghost" type="button" data-more>Тағы көрсету (${L.length - n})</button>` : ''}` : '<p class="sub" style="margin-top:12px">Бұл бөлімде әзірге жазба жоқ.</p>'}`; box.querySelectorAll('[data-h]').forEach(b => { b.onclick = () => { kind = b.dataset.h; n = 6; draw(); }; }); const m = box.querySelector('[data-more]'); if (m) m.onclick = () => { n += 25; draw(); }; }; draw();
}
function statsPage() {
  setTheme(null); document.title = 'Прогресс'; const { S, g, pr, acc } = totals(), W = WORLDS.map(w => ({ w, m: Store.masteryOf(w.lessons) })), weak = weakTopics().slice(0, 6), strong = strongTopics().slice(0, 6), lv = Store.level(), T = S.tests.filter(t => t.n && t.kind !== 'mistakes'), avgT = T.length ? Math.round(T.reduce((a, t) => a + t.pc, 0) / T.length) : null, EX1 = S.tests.filter(t => t.kind === 'exam'), sec = Object.values(S.days).reduce((a, d) => a + (d.m || 0), 0), wsec = Array.from({ length: 7 }, (_, i) => (S.days[Store.shift(Store.day(), -i)] || {}).m || 0).reduce((a, b) => a + b, 0), doneN = Object.keys(S.lessons).filter(Store.isDone).length, errBy = {};
  Store.openErrs().forEach(e => { if (e.from) errBy[e.from] = (errBy[e.from] || 0) + e.times; });
  if (!S.cnt.ans) { app.innerHTML = `<header class="lhead"><h1>Прогресс</h1></header><div class="empty big">${robotSVG('happy')}<h2>Статистикаң осында шығады</h2><p>Алғашқы сұрақтарға жауап бер, сонда сайт нәтижелерің бойынша графиктер салады.</p><div class="row"><a class="btn" href="${nextLesson() ? '#lesson-' + nextLesson().l.id : '#worlds'}">Сабақты бастау</a><a class="btn ghost" href="#place">Деңгейіңді анықта</a></div></div>`; return; }
  app.innerHTML = `<header class="lhead"><h1>Прогресс</h1></header>
    <div class="row stl"><a class="btn small ghost" href="#plan">${S.plan ? 'Оқу жоспарым' : 'Оқу жоспарын құру'}</a><a class="btn small ghost" href="#place">${S.place ? 'Деңгейімнің картасы' : 'Деңгейіңді анықта'}</a><a class="btn small ghost" href="#mistakes">Қателермен жұмыс</a><a class="btn small ghost" href="#race">Апта жарысы</a></div>
    <dl class="kpi"><div><dt>Ұпай</dt><dd>${S.xp}<small>${lv.n}-деңгей</small></dd></div><div><dt>Аяқталған сабақ</dt><dd>${doneN}<small>барлық сыныптан</small></dd></div><div><dt>Орындалған тапсырма</dt><dd>${S.cnt.tasks}<small>практика мен ойын</small></dd></div><div><dt>Орташа тест</dt><dd>${avgT == null ? '–' : avgT + '%'}<small>${T.length ? `соңғы ${T.length} тест` : 'тест жоқ'}</small></dd></div><div><dt>Оқу уақыты</dt><dd style="font-size:26px;padding:5px 0 3px">${sec ? mins(sec) : '–'}<small>${sec ? `7 күнде: ${mins(wsec)}` : 'енді саналады'}</small></dd></div></dl>
    <dl class="kpi"><div><dt>${g ? `${g.n}-сынып курсы` : 'Курс'}</dt><dd>${pr.pc}%<small>${pr.d} / ${pr.n} сабақ</small></dd></div><div><dt>Дұрыс жауап</dt><dd>${acc}%<small>${S.cnt.ok} / ${S.cnt.ans}</small></dd></div><div><dt>Тапсырылған тест</dt><dd>${S.cnt.tests}<small>емтихан: ${EX1.length}${EX1.length ? `, ең жақсысы ${Math.max(...EX1.map(t => t.pc))}%` : ''}</small></dd></div><div><dt>Серия</dt><dd>${Store.streak()}<small>ең ұзағы: ${Math.max(S.best, Store.streak())}</small></dd></div></dl>
    <div class="two"><section class="block"><div class="bh"><h2>Белсенділік</h2><div class="seg sm"><button type="button" class="on" data-w="0">Осы апта</button><button type="button" data-w="1">Өткен апта</button><button type="button" data-w="30">30 күн</button></div></div><div class="chart" id="cw"></div><div id="cwt"></div></section>
    <section class="block"><div class="bh"><h2>Тест нәтижелері</h2><div class="seg sm"><button type="button" class="on" data-tk="">Барлығы</button><button type="button" data-tk="exam">Емтихан</button></div></div><div class="chart" id="ct"></div><div id="ctt"></div></section></div>
    <section class="block"><div class="bh"><h2>Әлемдер бойынша прогресс</h2></div><p class="sub">${g ? `${g.n}-сыныпқа дейінгі деңгейлердің аяқталған сабақтары.` : 'Аяқталған сабақтар үлесі.'}</p>${Charts.bars(WORLDS.map(w => { const p = worldProgress(w); return { name: w.name, href: '#world-' + w.id, pc: p.pc, note: `${p.d} / ${p.n} сабақ` }; }))}</section>
    <section class="block"><div class="bh"><h2>Тақырыптарды меңгеру деңгейі</h2></div><p class="sub">Әр сабақ бойынша соңғы 20 жауаптың ішіндегі дұрыс жауап үлесі.</p>${Charts.bars(W.map(({ w, m }) => ({ name: w.name, href: '#world-' + w.id, pc: m ? m.pc : null, note: m ? qty(m.n, 'жауап') : '' })))}</section>
    <div class="two"><section class="block"><div class="bh"><h2>Қайталаған жөн</h2></div>${weak.length ? Charts.bars(weak.map(x => ({ name: x.l.t, kk: 1, href: '#lesson-' + x.l.id, pc: x.pc, note: qty(x.n, 'жауап') }))) : '<p class="sub">Әлсіз тақырып табылмады. Төрт немесе одан көп жауаптың 70%-дан азы дұрыс болса, тақырып осында шығады.</p>'}</section>
    <section class="block"><div class="bh"><h2>Жақсы меңгерілген</h2></div>${strong.length ? Charts.bars(strong.map(x => ({ name: x.l.t, kk: 1, href: '#lesson-' + x.l.id, pc: x.pc, note: qty(x.n, 'жауап') }))) : '<p class="sub">Төрт немесе одан көп жауаптың 85%-ы дұрыс болса, тақырып осында шығады.</p>'}</section></div>
    <div class="two"><section class="block"><div class="bh"><h2>Жиі қателесетін тақырыптар</h2></div>${Object.keys(errBy).length ? `<ul class="errtop">${Object.entries(errBy).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, n]) => `<li><a href="#lesson-${id}" lang="kk">${U.esc(LESSON[id] ? LESSON[id].t : id)}</a><b>${n}</b></li>`).join('')}</ul><a class="btn small ghost" href="#mistakes">Қателерді түзету</a>` : '<p class="sub">Түзетілмеген қате жоқ.</p>'}</section>
    <section class="block"><div class="bh"><h2>Әрекеттер тарихы</h2></div><div id="hist"></div></section></div>`;
  bindHist(app.querySelector('#hist'));
  const fresh = q => { const o = app.querySelector(q), n = o.cloneNode(false); o.replaceWith(n); return n; };
  const wk = o => { const el = fresh('#cw'), d = o === 30 ? Charts.month(el) : Charts.week(el, o); app.querySelector('#cwt').innerHTML = Charts.table(['Күні', 'Жауап', 'Дұрысы', 'XP', 'Минут'], (o === 30 ? d.filter(x => x.a || x.m) : d).map(x => [x.full, x.a, x.c, x.xp, x.m])); }; wk(0);
  app.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { app.querySelectorAll('[data-w]').forEach(x => x.classList.toggle('on', x === b)); wk(+b.dataset.w); });
  const ts = k => { const t = Charts.tests(fresh('#ct'), k); app.querySelector('#ctt').innerHTML = t.length > 1 ? Charts.table(['Күні', 'Тест', 'Дұрысы', '%'], t.map(x => [fmtDate(x.ts), x.title, `${x.c}/${x.n}`, x.pc])) : ''; }; ts('');
  app.querySelectorAll('[data-tk]').forEach(b => b.onclick = () => { app.querySelectorAll('[data-tk]').forEach(x => x.classList.toggle('on', x === b)); ts(b.dataset.tk); });
}

/* ---------- Жеке кабинет ---------- */
const acct = () => { try { return JSON.parse(localStorage.getItem('ia:acct')); } catch (e) { return null; } };
// Сертификаттар нақты нәтижеден шығады: әлемнің қорытынды сынағы, сыныптың барлық сабағы мен қорытынды тесті, Python есептері
function certs() {
  const S = Store.s, out = WORLDS.map(w => { const t = S.tests.filter(x => x.kind === 'world' && x.ref === w.id).sort((a, b) => b.pc - a.pc)[0]; return { id: 'w-' + w.id, t: w.name, need: 'әлемнің қорытынды сынағынан өту', ts: S.trials[w.id] || 0, pc: t ? t.pc : 0, text: `«${w.name}» бөлімінің барлық деңгейі мен қорытынды сынағынан өтті.` }; });
  for (const g of GRADES) { const F = S.tests.filter(t => t.kind === 'final' && t.ref === String(g.n) && t.pc >= 70).sort((a, b) => b.pc - a.pc)[0], all = g.lessons.every(l => Store.isDone(l.id)); if (g.n === myGrade() || (F && all)) out.push({ id: 'g-' + g.n, t: `${g.n}-сынып курсы`, need: `${g.lessons.length} сабақты аяқтап, қорытынды тесттен 70% жинау`, ts: F && all ? Math.max(F.ts, ...g.lessons.map(l => S.lessons[l.id].d)) : 0, pc: F ? F.pc : 0, text: `${g.n}-сыныпқа арналған информатика курсын толық аяқтады: ${g.lessons.length} сабақ және қорытынды тест.` }); }
  const py = Object.values(S.pyt); out.push({ id: 'python', t: 'Python негіздері', need: `Python редакторындағы 36 есепті шешу (${py.length} / 36)`, ts: py.length >= 36 ? Math.max(...py.map(x => x.t)) : 0, text: 'Python тіліндегі 36 есепті автоматты тексеруден өткізіп шешті.' }); return out;
}
const xpRules = () => { const X = Store.XP; return [`Сұраққа бірінші рет дұрыс жауап: ${X.q.join(' / ')} XP (5–6, 7–8, 9–11-сынып), күрделі түріне тағы +${X.hard}`, `Теория: ${X.read} XP, практикалық жұмыс: ${X.work} XP`, `Сабақ тестінен 60%: +${X.pass}, 90%: +${X.pass + X.top}`, `Сабақты толық аяқтау: +${X.lesson}`, `Тренажёр: ${Object.values(X.prac).join(' / ')} XP, Python есебі: ${Object.values(X.py).join(' / ')} XP, қиындығына қарай`, `Деңгей тесті: +${X.level}, әлемнің қорытынды сынағы: +${X.world}, сыныптың қорытынды тесті: +${X.final}`, `Емтихан: көлеміне қарай +${X.exam}-ге дейін, күніне бір рет`, `Қатені түзету: +${X.fix}, күн тапсырмасы: +${X.daily}, апта мақсаты: +${X.week}, апта сынағы: +${X.chal}, арнайы марафон: +${X.special}`]; };
const certRow = c => `<li class="${c.ts ? 'ok' : ''}"><span class="mk">${c.ts ? icon('check') : icon('lock')}</span><span style="flex:1">${c.ts ? `<b>${c.t}</b>` : `${c.t}: ${c.need}`}</span>${c.ts ? `<a href="#cert-${c.id}">Ашу</a>` : ''}</li>`;
const acctHTML = () => {
  const A = acct(), b = (k, t, c = 'ghost') => `<button class="btn small ${c}" type="button" data-ac="${k}">${t}</button>`;
  if (!A) return `<div class="bh"><h2>Аккаунт</h2></div><p class="sub">Аккаунт ашсаң, прогресің телефонда да, компьютерде де бірдей болады және браузер тазаланса да жоғалмайды. Пошта не телефон нөмірі керек емес.</p><div class="row">${b('register', 'Аккаунт ашу', '')}${b('signin', 'Кіру')}</div>`;
  if (A.out) return `<div class="bh"><h2>Аккаунт</h2></div><p><b>${U.esc(A.login)}</b> аккаунтына қайта кіру керек. Кірген соң осы құрылғыдағы жаңа нәтижелер қосылады.</p><div class="row">${b('signin', 'Қайта кіру', '')}${b('logout', 'Шығу')}</div>`;
  return `<div class="bh"><h2>Аккаунт</h2><span class="sub0">${A.role === 'teacher' ? 'мұғалім' : 'оқушы'}</span></div><p>Логин: <b>${U.esc(A.login)}</b>. ${A.up ? `Соңғы синхрондау: ${ago(A.up)}.` : 'Әлі синхрондалған жоқ.'}</p><div class="row">${b('sync', 'Қазір синхрондау')}${b('passwd', 'Құпиясөзді ауыстыру')}${b('newCode', 'Қалпына келтіру коды')}${b('logout', 'Шығу')}${b('drop', 'Аккаунтты өшіру', 'ghost danger')}</div>`;
};
// Алдымен соңғы алынған, сосын алуға ең жақын жетістіктер
const achSort = () => Store.ACH.map(a => ({ a, t: Store.s.ach[a.id] || 0, p: Math.min(1, a.v() / a.n) })).sort((x, y) => y.t - x.t || y.p - x.p).map(x => x.a);
const achCard = a => { const v = Math.min(a.v(), a.n), ok = Store.s.ach[a.id]; return `<div class="ach ${ok ? 'ok' : ''}">${icon(a.icon)}<b>${a.t}</b><span>${a.d}</span>${ok ? `<small>${fmtDate(ok)} алынды</small>` : `${bar(Math.round(v / a.n * 100))}<small>${v} / ${a.n}</small>`}</div>`; };
const COVERS = ['#17224F', '#0F5C57', '#5A2A6E', '#7A3B12'];
function lastAct() { const S = Store.s, t = S.tests[S.tests.length - 1], l = Object.entries(S.lessons).filter(([id, L]) => L.t && LESSON[id]).sort((a, b) => b[1].t - a[1].t)[0]; const a = t ? t.ts : 0, b = l ? l[1].t : 0; if (!a && !b) return null; return a >= b ? { t: `Тест «${t.title}», ${t.pc}%`, ts: a } : { t: `Сабақ «${LESSON[l[0]].t}»`, ts: b, href: '#lesson-' + l[0] }; }
function profilePage() {
  setTheme(null); document.title = 'Жеке кабинет'; const { S, lv, pr, done, acc } = totals(), P = S.profile, A = lastAct();
  app.innerHTML = `<section class="pcard" style="--cv:${COVERS[P.cover] || COVERS[0]}">${avatar('xl')}<div class="pi"><h1>${U.esc(P.name || 'Оқушы')}</h1><p>${P.grade ? P.grade + '-сынып' : 'Сынып таңдалмаған'}</p><div class="lvline"><b>${lv.n}-деңгей</b>${bar(lv.pc, 'sun')}<span>келесісіне ${lv.to - S.xp} XP</span></div></div><button class="btn ghost" type="button" id="pedit">Өзгерту</button></section>
    <dl class="kpi"><div><dt>Ұпай</dt><dd>${S.xp}<small>барлық XP</small></dd></div><div><dt>Сабақ</dt><dd>${done}<small>өтілді</small></dd></div><div><dt>Тапсырма</dt><dd>${S.cnt.tasks}<small>орындалды</small></dd></div><div><dt>Үлгерім</dt><dd>${acc == null ? 0 : acc}%<small>дұрыс жауап</small></dd></div><div><dt>Курс</dt><dd>${pr.pc}%<small>${pr.d} / ${pr.n} сабақ</small></dd></div></dl>
    <p class="note">${A ? `Соңғы белсенділік: ${A.href ? `<a href="${A.href}" lang="kk">${U.esc(A.t)}</a>` : `<span lang="kk">${U.esc(A.t)}</span>`}, ${ago(A.ts)}.` : 'Әзірге белсенділік жоқ. Кез келген сабақтан баста.'}</p>
    <section class="block"><div class="bh"><h2>Жетістіктер</h2><span class="sub0">${Object.keys(S.ach).length} / ${Store.ACH.length}</span></div><div class="achs">${achSort().slice(0, 6).map(achCard).join('')}</div>${Store.ACH.length > 6 ? `<details class="tbl"><summary>Барлық жетістік (${Store.ACH.length})</summary><div class="achs">${achSort().slice(6).map(achCard).join('')}</div></details>` : ''}</section>
    <section class="block"><div class="bh"><h2>Сертификаттар</h2><span class="sub0">${certs().filter(c => c.ts).length} / ${certs().length}</span></div>${certs().some(c => c.ts) ? `<ul class="unl">${certs().filter(c => c.ts).map(certRow).join('')}</ul>` : '<p class="sub">Әлемнің қорытынды сынағынан өтсең немесе сыныбыңның курсын аяқтасаң, сертификат осында шығады.</p>'}<details class="tbl"><summary>Қандай сертификат алуға болады</summary><ul class="unl">${certs().filter(c => !c.ts).map(certRow).join('')}</ul></details></section>
    <div class="two"><section class="block" id="cls"><div class="bh"><h2>Менің сыныбым</h2></div>${S.cls ? `<p>Сен <b>${U.esc(S.cls.name)}</b> сыныбындасың, мұғалімге <b>${U.esc(S.cls.nick)}</b> деген атпен көрінесің.</p><div class="row"><button class="btn small ghost" type="button" id="csync">Нәтижені қазір жіберу</button><button class="btn small ghost danger" type="button" id="cleave">Сыныптан шығу</button></div>` : '<p class="sub">Мұғалімің код берсе, сыныпқа қосыл: ол тапсырма бере алады және нәтижелеріңді көреді.</p><button class="btn small" type="button" id="cjoin">Сыныпқа қосылу</button>'}<p class="tlink"><a href="#teacher">Мұғалімге: сынып кабинеті</a></p></section>
    <section class="block"><div class="bh"><h2>Деңгейлер не ашады</h2></div><ul class="unl">${Store.UNLOCKS.map(u => `<li class="${lv.n >= u.lv ? 'ok' : ''}"><span class="mk">${lv.n >= u.lv ? icon('check') : u.lv}</span>${u.t}</li>`).join('')}</ul><details class="tbl"><summary>Ұпай қалай беріледі</summary><ul class="plain">${xpRules().map(x => `<li>${x}</li>`).join('')}</ul><p class="sub">Әр тапсырманың ұпайы бір рет беріледі, қайталағанда қосылмайды.</p></details></section></div>
    <section class="block" id="acct">${acctHTML()}</section>
    <section class="block"><div class="bh"><h2>Менің деректерім</h2></div><p class="sub">${acct() ? 'Прогрестің көшірмесін файлға да сақтап қоюға болады.' : 'Аккаунт болмаса, прогресс тек осы браузерде сақталады. Көшірмесін файлға сақтап қоюға болады.'}</p><div class="row"><button class="btn small ghost" type="button" id="pexp">Прогресті сақтау</button><button class="btn small ghost" type="button" id="pimp">Прогресті жүктеу</button><button class="btn small ghost danger" type="button" id="prst">Бәрін өшіру</button></div></section>`;
  const $ = q => app.querySelector(q);
  $('#pedit').onclick = () => editProfile();
  bindAcct(app);
  const cls = f => () => Data.mod('cls').then(f).catch(() => Toast.err('Интернет байланысын тексер.'));
  if ($('#cjoin')) $('#cjoin').onclick = cls(() => ClassUI.join()); if ($('#cleave')) $('#cleave').onclick = cls(() => ClassUI.leave()); if ($('#csync')) $('#csync').onclick = cls(async () => { const r = await ClassUI.sync(true); if (r) Toast.ok('Нәтижең мұғалімге жіберілді'); });
  $('#pexp').onclick = () => { const d = Store.export(); Modal.open('Прогресті сақтау', `<p>Файлды жүктеп ал немесе мәтінді көшір, ал басқа құрылғыда мынаны бас: «Прогресті жүктеу».</p><textarea class="code1" readonly rows="4">${U.esc(d)}</textarea><div class="row end"><button class="btn ghost" type="button" data-c>${icon('copy')}Көшіру</button>${window.IA_PREVIEW ? '' : '<button class="btn" type="button" data-d>Файлды жүктеп алу</button>'}</div>`, m => {
    m.querySelector('[data-c]').onclick = async () => { const t = m.querySelector('textarea'); try { await navigator.clipboard.writeText(d); } catch (e) { t.select(); document.execCommand('copy'); } Toast.ok('Көшірілді'); };
    const b = m.querySelector('[data-d]'); if (b) b.onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([d], { type: 'application/json' })); a.download = `informatika-progress-${Store.day()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }; }); };
  $('#pimp').onclick = () => Modal.open('Прогресті жүктеу', `<p>Сақталған файлды таңда немесе көшірілген мәтінді қой. Осы браузердегі прогресс ауыстырылады.</p><input type="file" accept=".json,application/json"><textarea class="code1" rows="4" placeholder="Немесе мәтінді осында қой" aria-label="Прогресс мәтіні"></textarea><p class="ferr" role="alert"></p><div class="row end"><button class="btn" type="button" data-y>Жүктеу</button></div>`, m => {
    const t = m.querySelector('textarea'); m.querySelector('input').onchange = async e => { const f = e.target.files[0]; if (f) t.value = await f.text(); };
    m.querySelector('[data-y]').onclick = () => { if (Store.import(t.value.trim())) { Modal.close(); Toast.ok('Прогресс жүктелді'); route(); } else m.querySelector('.ferr').textContent = 'Бұл прогресс файлына ұқсамайды. Мәтін толық көшірілгенін тексер.'; }; });
  $('#prst').onclick = () => Modal.open('Бүкіл прогресті өшіресің бе?', `<p>Ұпайлар, тест нәтижелері, қателер, жетістіктер және ИнфоAI-мен жазысқандарың қайтарылмастай жойылады.</p><div class="row end"><button class="btn ghost" type="button" data-n>Болдырмау</button><button class="btn danger" type="button" data-y>Бәрін өшіру</button></div>`, m => { m.querySelector('[data-n]').onclick = () => Modal.close(); m.querySelector('[data-y]').onclick = () => { Store.reset(); try { ['ia:ai', 'ia:code', 'ia:quiz'].forEach(k => localStorage.removeItem(k)); } catch (e) { } if (window.AI) { AI.init(); AI.close(); } Exam.clear(); Modal.close(); location.hash = ''; route(); Toast.ok('Прогресс өшірілді'); }; });
}
function bindAcct(root) { root.querySelectorAll('[data-ac]').forEach(b => { b.onclick = () => { b.disabled = true; Data.mod('acct').then(async () => { const k = b.dataset.ac; if (k === 'sync') { await Account.sync(true); const s = document.getElementById('acct'); if (s) { s.innerHTML = acctHTML(); bindAcct(s); } } else await Account[k](); }).catch(e => { console.error(e); Toast.err('Интернет байланысын тексер.'); }).finally(() => { b.disabled = false; }); }; }); }
function editProfile(first) {
  const P = Object.assign({}, Store.s.profile), okA = i => i < 6 || Store.has('avatars'), okC = i => !i || Store.has('covers');
  Modal.open(first ? 'Танысайық' : 'Профиль', `<label class="fld"><span>Атың немесе лақап атың</span><input id="pfname" type="text" maxlength="30" value="${U.esc(P.name)}" autocomplete="off" placeholder="Сені қалай атайық?" autofocus></label>
    <div class="fld"><span>Сынып</span><div class="chips" id="pfg">${GRADES.map(g => `<button type="button" data-v="${g.n}">${g.n}</button>`).join('')}</div></div>
    <div class="fld"><span>Аватар</span><div class="avas">${AVATARS.map((_, i) => `<button type="button" data-a="${i}" ${okA(i) ? '' : 'disabled'} aria-label="${i + 1}-аватар${okA(i) ? '' : ', 2-деңгейде ашылады'}">${avatarSVG(i)}${okA(i) ? '' : `<em>${icon('lock')}2</em>`}</button>`).join('')}</div></div>
    ${first ? '' : `<div class="fld"><span>Мұқаба</span><div class="covs">${COVERS.map((c, i) => `<button type="button" data-c="${i}" style="background:${c}" ${okC(i) ? '' : 'disabled'} aria-label="${i + 1}-мұқаба${okC(i) ? '' : ', 4-деңгейде ашылады'}">${okC(i) ? '' : `<em>${icon('lock')}4</em>`}</button>`).join('')}</div></div>`}
    <p class="sub">${first && !acct() ? 'Бұрын тіркелгенсің бе? <a href="#" data-ac="signin">Аккаунтқа кіру</a>' : 'Лақап ат жазсаң да болады.'}</p><div class="row end"><button class="btn" type="button" id="pfok">Сақтау</button></div>`, m => {
    const draw = () => { m.querySelectorAll('#pfg button').forEach(b => { const on = +b.dataset.v === P.grade; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); m.querySelectorAll('[data-a]').forEach(b => b.classList.toggle('on', +b.dataset.a === P.avatar)); m.querySelectorAll('[data-c]').forEach(b => b.classList.toggle('on', +b.dataset.c === P.cover)); };
    m.querySelectorAll('#pfg button').forEach(b => b.onclick = () => { P.grade = +b.dataset.v; draw(); }); m.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { P.avatar = +b.dataset.a; draw(); }); m.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { P.cover = +b.dataset.c; draw(); }); draw();
    const ok = () => { P.name = m.querySelector('#pfname').value.trim(); Store.profile(P); Modal.close(); route(); }; m.querySelector('#pfok').onclick = ok; bindAcct(m); const si = m.querySelector('[data-ac]'); if (si) { const f = si.onclick; si.onclick = e => { e.preventDefault(); f(); }; } m.querySelector('#pfname').onkeydown = e => { if (e.key === 'Enter') ok(); };
  });
}

/* ---------- Іздеу: сабақ, сынып, тақырып, тапсырма. Қазақ әріптерін орысша пернетақтамен жазса да табады ---------- */
const Search = {
  norm: s => s.toLowerCase().replace(/[әғқңөұүһіё]/g, c => ({ ә: 'а', ғ: 'г', қ: 'к', ң: 'н', ө: 'о', ұ: 'у', ү: 'у', һ: 'х', і: 'и', ё: 'е' }[c])).replace(/ы/g, 'и'),
  build() {
    const add = (type, t, sub, href, more = '', kk = 0) => ({ type, t, sub, href, kk, k: this.norm(t), m: this.norm(more + ' ' + sub) });
    this.ix = [...ALL.map(([g, l], i) => add('Сабақтар', l.t, `${g.n}-сынып, ${l.section}`, '#lesson-' + l.id, (window.LESSON_S || [])[i] || '', 1)), ...GRADES.map(g => add('Сыныптар', `${g.n}-сынып`, qty(g.lessons.length, 'сабақ'), '#grade-' + g.n, `${g.n} класс сынып`)),
      ...GRADES.flatMap(g => g.sections.map(s => add('Тақырыптар', s.title, `${g.n}-сынып, ${qty(s.lessons.length, 'сабақ')}`, '#grade-' + g.n, '', 1))), ...WORLDS.map(w => add('Әлемдер', w.name, w.about, '#world-' + w.id, w.alt)),
      ...Object.keys(TRAINS).map(k => add('Тапсырмалар', TRAINS[k].name, TRAINS[k].about, '#practice-' + k, k)), add('Құралдар', 'Python редакторы', 'Код жазып, іске қос, есеп шеш', '#python', 'питон компилятор код редактор есеп задачи'), add('Құралдар', 'Деңгейіңді анықта', 'Бастапқы тест', '#place', 'диагностика уровень тест денгей'), add('Құралдар', 'Оқу жоспары', 'Нәтижелерің бойынша жеке жоспар', '#plan', 'план жоспар ии жи'), add('Тапсырмалар', 'Апта жарысы', 'Апта сынағы, арнайы марафон, достармен жарыс', '#race', 'рейтинг челлендж достар соревнование'), add('Құралдар', 'Мұғалім кабинеті', 'Сынып құру және прогресті көру', '#teacher', 'учитель класс мугалим'), add('Тапсырмалар', 'Емтихан', 'Уақытпен кездейсоқ сұрақтар', '#exam', 'экзамен тест'), add('Тапсырмалар', 'Қателермен жұмыс', 'Қате жауап берген сұрақтарың', '#mistakes', 'ошибки'),
      ...GRADES.map(g => add('Тапсырмалар', `${g.n}-сынып: қорытынды тест`, 'Барлық бөлімнің сұрақтары', '#final-' + g.n, `итоговый тест ${g.n} класс`))];
  },
  find(q) { if (!this.ix) this.build(); const W = this.norm(q).split(/\s+/).filter(Boolean); if (!W.length) return []; return this.ix.map(x => { let sc = 0; for (const w of W) { const a = x.k.indexOf(w), b = x.m.indexOf(w); if (a < 0 && b < 0) return null; sc += a === 0 ? 5 : a > 0 ? 3 : 1; } return [sc, x]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).map(x => x[1]); },
  open() {
    if (!window.LESSON_S) Data.load('data/search').then(() => { this.ix = null; const i = document.querySelector('.modal #q'); if (i && i.value.trim()) i.oninput(); }, () => { });
    Modal.open('Іздеу', `<input id="q" class="sinp" type="search" placeholder="Сабақ, сынып, тақырып немесе тапсырма" aria-label="Не іздейсің" autocomplete="off" autofocus><div class="sres" aria-live="polite"><p class="sub">Мысалы: Python, шифрлау, 8-сынып, формула.</p></div>`, m => {
      const i = m.querySelector('#q'), out = m.querySelector('.sres');
      i.oninput = () => { const q = i.value.trim(); if (q.length < 1) { out.innerHTML = '<p class="sub">Мысалы: Python, шифрлау, 8-сынып, формула.</p>'; return; } const R = this.find(q), G = {}; R.slice(0, 40).forEach(x => { (G[x.type] = G[x.type] || []).push(x); });
        out.innerHTML = R.length ? Object.entries(G).map(([t, L]) => `<h3>${t}</h3>${L.slice(0, t === 'Сабақтар' ? 10 : 5).map(x => `<a href="${x.href}"><b ${x.kk ? 'lang="kk"' : ''}>${U.esc(x.t)}</b><small>${U.esc(x.sub)}</small></a>`).join('')}`).join('') + (R.length > 40 ? '<p class="sub">Алғашқы нәтижелер көрсетілді. Сөзді нақтыла.</p>' : '') : '<p class="sub">Ештеңе табылмады. Басқа сөзбен немесе сөздің бір бөлігімен іздеп көр.</p>'; };
      out.onclick = e => { const a = e.target.closest('a'); if (a) { Modal.back = null; Modal.close(); } };
      i.onkeydown = e => { if (e.key === 'Enter') { const a = out.querySelector('a'); if (a) { Modal.back = null; Modal.close(); location.hash = a.getAttribute('href'); } } };
    });
  }
};
