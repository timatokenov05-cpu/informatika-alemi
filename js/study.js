/* Бастапқы тест (деңгей анықтау) және жеке оқу жоспары */
'use strict';
var Study = {
  PER: 3,                                        // әр әлемнен сұрақ саны
  /* ---------- Бастапқы тест ---------- */
  // Әр әлемге жеке: бір сынып төменнен басталады, дұрыс болса — жоғары, қате болса — төмен
  tracks(G) {
    return WORLDS.map(w => { const L = w.levels.filter(l => l.g <= G && l.g >= G - 3); if (!L.length) return null; let i = -1; L.forEach((l, k) => { if (l.g < G) i = k; }); return { w, L, i: Math.max(0, i), h: [] }; }).filter(Boolean);
  },
  grade(t) { // ең жоғары сынып: сол деңгейдегі дұрыс жауап саны қатесінен кем емес
    let best = 0; for (const l of t.L) { const H = t.h.filter(x => x[0] === l.g), c = H.filter(x => x[1]).length; if (c && c >= H.length - c) best = l.g; } return best;
  },
  place(token) {
    document.title = 'Деңгейіңді анықта'; const P = Store.s.place;
    if (P) return this.placeResult(P);
    this.placeStart(token);
  },
  placeStart(token) {
    let G = myGrade() || 7; const n = () => this.tracks(G).length * this.PER;
    app.innerHTML = `<header class="lhead"><h1>Деңгейіңді анықта</h1><p class="lead">Қысқа тест әр тақырыпты қай сынып деңгейінде білетініңді көрсетеді. Содан кейін өзіңе лайық оқу жоспарын құруға болады.</p></header>
      <section class="block"><div class="quiz"><div class="fld"><span>Сыныбың</span><div class="chips" id="pg">${GRADES.map(g => `<button type="button" data-v="${g.n}">${g.n}</button>`).join('')}</div></div>
      <ul class="plain"><li><b id="pn"></b> сұрақ, шамамен 10 минут.</li><li>Сұрақтар жауабыңа қарай оңайлайды немесе қиындайды.</li><li>Білмесең, болжама, «Білмеймін» деп бас: сонда нәтиже дәлірек шығады.</li><li>Бұл баға емес, ұпайға да, қателер тізіміне де әсер етпейді.</li></ul><button class="btn" type="button" id="pgo">Тестті бастау</button></div></section>`;
    const draw = () => { app.querySelectorAll('#pg button').forEach(b => { const on = +b.dataset.v === G; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); app.querySelector('#pn').textContent = n(); }; draw();
    app.querySelectorAll('#pg button').forEach(b => b.onclick = () => { G = +b.dataset.v; draw(); });
    app.querySelector('#pgo').onclick = async e => {
      const b = e.currentTarget; b.disabled = true; b.textContent = 'Сұрақтар дайындалуда…'; const T = this.tracks(G);
      try { await Data.need(T.flatMap(t => t.L.map(l => l.g))); } catch (x) { b.disabled = false; b.textContent = 'Тестті бастау'; return Toast.err('Сұрақтар жүктелмеді. Интернетті тексер.'); }
      if (!token.ok()) return; if (!myGrade()) Store.profile({ grade: G }); this.placeRun(G, T);
    };
  },
  placeRun(G, T) {
    const r = Quiz.rng(), used = new Set(), total = T.length * this.PER, box = app.querySelector('.quiz'); let k = 0;
    const next = () => {
      if (k >= total) { const w = {}; T.forEach(t => { w[t.w.id] = { g: this.grade(t), c: t.h.filter(x => x[1]).length, n: t.h.length, max: t.L[t.L.length - 1].g }; }); Store.put('place', { ts: Date.now(), g: G, w }); this.placeResult(Store.s.place); scrollTo(0, 0); return; }
      const t = T[k % T.length], l = t.L[t.i], pool = U.shuffle(l.lessons.flatMap(lessonQuestions).filter(q => q.right.length === 1 && !q.t && !used.has(q.q)), r), q = pool[0]; if (!q) { k++; return next(); }
      used.add(q.q); const it = Quiz.prep([q], r)[0];
      box.innerHTML = `<div class="qz-top"><span>${k + 1}-сұрақ / ${total}</span>${bar(Math.round(k / total * 100))}</div><div class="qq" lang="kk">${U.esc(it.q)}</div>${Quiz.body(it, [])}<button class="btn ghost qskip" type="button">Білмеймін</button>`;
      const take = ok => { t.h.push([l.g, ok]); t.i = Math.max(0, Math.min(t.L.length - 1, t.i + (ok ? 1 : -1))); k++; next(); box.scrollIntoView({ block: 'nearest' }); };
      box.querySelectorAll('.qopt').forEach(b => b.onclick = () => { box.querySelectorAll('button').forEach(x => { x.disabled = true; }); b.classList.add('picked'); setTimeout(() => box.isConnected && take(same([it.opts[+b.dataset.k]], it.right)), 180); }); box.querySelector('.qskip').onclick = () => take(false);
    };
    next();
  },
  verdict(x, w) { // [мәтін, түсі]
    if (x.g >= x.max) return ['сыныбыңа сай', 'good']; if (!x.g) return ['негізінен баста', 'low'];
    const gap = w.levels.filter(l => l.g > x.g && l.g <= x.max).length; return [`${x.g}-сынып деңгейінде`, gap > 1 ? 'low' : 'mid'];
  },
  placeResult(P) {
    const R = WORLDS.filter(w => P.w[w.id]).map(w => ({ w, x: P.w[w.id], v: this.verdict(P.w[w.id], w) })), weak = R.filter(r => r.v[1] !== 'good'), good = R.filter(r => r.v[1] === 'good'), names = L => L.map(r => r.w.short).join(', ');
    app.innerHTML = `<header class="lhead"><h1>Деңгейіңнің картасы</h1><p class="lead">${good.length ? `Сыныбыңа сай: ${names(good)}. ` : ''}${weak.length ? `Толықтыру керек: ${names(weak)}.` : 'Барлық тақырып сыныбыңа сай!'}</p></header>
      <section class="block"><div class="plmap">${R.map(({ w, x, v }) => `<a href="#world-${w.id}">${planetSVG(w, null)}<span><b>${w.name}</b><small>сұрақ: ${x.n}, дұрысы: ${x.c}</small></span><em class="${v[1]}">${v[0]}</em></a>`).join('')}</div>
      <p class="sub">${fmtDate(P.ts)} тапсырылды, ${P.g}-сынып. Әр тақырыптан ${this.PER} сұрақ қана болды, сондықтан бұл дәл баға емес, неден бастау керегін көрсететін болжам.</p>
      ${this.first(P).length ? `<h3 class="mh">Неден баста</h3><div class="lrows">${this.first(P).map(id => lessonRow(LESSON[id])).join('')}</div>` : ''}
      <div class="row" style="margin-top:14px"><a class="btn" href="#plan">Оқу жоспарын құру</a><button class="btn ghost" type="button" id="pagain">Қайта тапсыру</button></div></section>`;
    app.querySelector('#pagain').onclick = () => { const id = turn; this.placeStart({ ok: () => id === turn }); scrollTo(0, 0); };
  },

  /* ---------- Оқу жоспары ---------- */
  GOALS: { gap: 'Олқылықты толтыру', next: 'Сыныптағы сабақтарды озып оқу', exam: 'Тест пен емтиханға дайындық' },
  // Жоспарға кіре алатын тапсырмалар: тек нақты дерекке сүйенеді, әрқайсысының себебі бар
  items(goal) {
    const S = Store.s, G = myGrade() || 7, g = GRADES.find(x => x.n === G), out = [], seen = new Set(), add = (sc, id, t, why) => { if (!seen.has(id)) { seen.add(id); out.push({ sc, id, t, why }); } }, wt = { gap: [3, 3, 1], next: [1, 1.5, 3], exam: [2, 3, 1.5] }[goal];
    if (S.place && S.place.g) for (const w of WORLDS) { const x = S.place.w[w.id]; if (!x || x.g >= x.max) continue; w.levels.filter(l => l.g > x.g && l.g <= x.max && l.g >= S.place.g - 3).flatMap(l => l.lessons).filter(id => !Store.isDone(id)).slice(0, 4).forEach((id, i) => add(wt[0] * (4 - i * 0.6 + (LESSON[id].grade < G ? 1 : 0)), 'L:' + id, `${LESSON[id].t} (${LESSON[id].grade}-сынып)`, `бастапқы тестте «${w.short}» тақырыбы ${x.g ? `${x.g}-сынып деңгейінде қалды` : 'әлсіз шықты'}`)); }
    weakTopics().slice(0, 10).forEach((x, i) => add(wt[1] * (4.5 - i * 0.2), 'L:' + x.l.id, `${x.l.t} (${x.l.grade}-сынып)`, `осы тақырыптағы жауаптардың ${x.pc}%-ы дұрыс`));
    const by = {}; Store.openErrs().forEach(e => { if (e.from) by[e.from] = (by[e.from] || 0) + 1; }); Object.entries(by).filter(x => LESSON[x[0]]).sort((a, b) => b[1] - a[1]).slice(0, 8).forEach(([id, n], i) => add(wt[1] * (4.2 - i * 0.3), 'E:' + id, `Қателерді түзету: ${LESSON[id].t}`, `түзетілмеген қате: ${n}`));
    if (g) g.lessons.filter(l => !Store.isDone(l.id)).slice(0, 12).forEach((l, i) => add(wt[2] * (4 - i * 0.25), 'L:' + l.id, `${l.t} (${G}-сынып)`, 'сыныбыңның келесі сабағы'));
    // Алдын ала керек тақырыптар: негізгі тапсырмадан бұрын тұрады
    for (const x of out.filter(y => y.id[0] === 'L').slice(0, 12)) for (const p of gapsBefore(x.id.slice(2)).slice(0, 2)) add(x.sc + 0.5, 'L:' + p, `${LESSON[p].t} (${LESSON[p].grade}-сынып)`, `«${LESSON[x.id.slice(2)].t}» тақырыбына дейін керек, бірақ әлі олқы`);
    WORLDS.flatMap(w => { const m = Store.masteryOf(w.lessons), x = S.place && S.place.w[w.id], low = (m && m.pc < 70) || (x && x.g < x.max); return w.tasks.map(t => [t, w, low]); }).sort((a, b) => b[2] - a[2]).forEach(([t, w, low]) => { const p = S.prac[t]; add(low ? 3.4 : goal === 'exam' ? 2 : 1.2, 'P:' + t, `Тренажёр: ${TRAINS[t].name}`, p && p.n >= 5 ? `бұл тренажёрда ${p.n} тапсырма шешілген, дұрысы: ${p.c}` : `«${w.short}» тақырыбына жаттығу`); });
    return out.sort((a, b) => b.sc - a.sc);
  },
  dates(n, per) { // аптасына per күн
    const out = [], step = { 2: [0, 3], 3: [0, 2, 4], 5: [0, 1, 2, 3, 4], 7: [0, 1, 2, 3, 4, 5, 6] }[per]; for (let k = 0; out.length < n; k++) if (step.includes(k % 7)) out.push(Store.shift(Store.day(), k)); return out;
  },
  // Серверсіз нұсқа: маңыздылық ретімен, бір күнде бірдей түр қатар келмейді
  local(L, days, per) {
    const left = L.slice(), out = []; for (let d = 0; d < days && left.length; d++) { const it = []; while (it.length < per && left.length) { let i = left.findIndex(x => !it.some(y => y.id[0] === x.id[0])); if (i < 0) i = 0; it.push(left.splice(i, 1)[0]); } out.push({ items: it.map(x => ({ id: x.id, why: x.why.replace(/^./, c => c.toUpperCase()) + '.' })) }); } return { summary: '', days: out };
  },
  // Бір тізбектегі сабақтар жоспарда өз ретімен тұруы керек (ИнфоAI құрған жоспарға да қатысты)
  sortChain(days) {
    for (const C of CHAINS) { const at = []; days.forEach((d, i) => d.items.forEach((x, k) => { if (x.id[0] === 'L' && C.includes(x.id.slice(2))) at.push([i, k]); })); const L = at.map(([i, k]) => days[i].items[k]).sort((a, b) => C.indexOf(a.id.slice(2)) - C.indexOf(b.id.slice(2))); at.forEach(([i, k], n) => { days[i].items[k] = L[n]; }); }
    return days;
  },
  // Неден бастау керек: олқы әлемдердің алғашқы өтілмеген сабақтары
  first(P) { return WORLDS.filter(w => P.w[w.id] && P.w[w.id].g < P.w[w.id].max).map(w => { const x = P.w[w.id], id = w.levels.filter(l => l.g > x.g && l.g <= x.max && l.g >= P.g - 3).flatMap(l => l.lessons).find(i => !Store.isDone(i)); if (!id) return null; return gapsBefore(id).find(i => !Store.isDone(i)) || id; }).filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 4); },
  plan(token) { document.title = 'Оқу жоспары'; refreshPlan(); Store.s.plan ? this.planShow() : this.planForm(token); },
  planForm(token) {
    const F = this.F = this.F || { goal: 'gap', days: 5, week: 5, per: 2 }, known = Store.s.place || Store.s.cnt.ans > 20;
    app.innerHTML = `<header class="lhead"><h1>Жеке оқу жоспары</h1><p class="lead">Жоспар тест нәтижелерің, қателерің және өтілмеген сабақтарың бойынша құрылады.</p></header>
      ${known ? '' : '<p class="note">Сен туралы дерек әлі аз. <a href="#place">Бастапқы тестті тапсырсаң</a>, жоспар дәлірек болады. Қазір де құруға болады, бірақ ол сыныбыңның сабақтарынан басталады.</p>'}
      <section class="block"><div class="quiz exform">
      <fieldset><legend>Мақсатың</legend><div class="chips" data-k="goal">${Object.entries(this.GOALS).map(([k, t]) => `<button type="button" data-v="${k}">${t}</button>`).join('')}</div></fieldset>
      <fieldset><legend>Неше оқу күні</legend><div class="chips" data-k="days">${[3, 5, 7, 10].map(v => `<button type="button" data-v="${v}">${v} күн</button>`).join('')}</div></fieldset>
      <fieldset><legend>Аптасына неше күн оқисың</legend><div class="chips" data-k="week">${[2, 3, 5, 7].map(v => `<button type="button" data-v="${v}">${v === 7 ? 'Күн сайын' : v + ' күн'}</button>`).join('')}</div></fieldset>
      <fieldset><legend>Күніне неше тапсырма</legend><div class="chips" data-k="per">${[1, 2, 3].map(v => `<button type="button" data-v="${v}">${v}</button>`).join('')}</div></fieldset>
      <p class="sub">Бір тапсырма шамамен 15–20 минут алады.</p><button class="btn" type="button" id="plgo">Жоспар құру</button></div></section>`;
    const draw = () => app.querySelectorAll('.chips').forEach(c => c.querySelectorAll('button').forEach(b => { const on = String(F[c.dataset.k]) === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); })); draw();
    app.querySelectorAll('.chips button').forEach(b => b.onclick = () => { const k = b.parentElement.dataset.k; F[k] = k === 'goal' ? b.dataset.v : +b.dataset.v; draw(); });
    app.querySelector('#plgo').onclick = () => this.planMake(token, F);
  },
  async planMake(token, F) {
    const L = this.items(F.goal), take = L.slice(0, Math.min(40, F.days * F.per + 6)); if (take.length < 2) return Toast.ok('Барлық сабақ пен тапсырма орындалған. Емтиханда өзіңді тексеріп көр!');
    app.querySelector('.quiz').innerHTML = `<div class="ai-wait" role="status"><div class="rb">${robotSVG('wow')}</div><p>ИнфоAI нәтижелеріңді қарап, жоспар құрып жатыр. Бұл 10–20 секунд алады.</p></div>`;
    const days = Math.min(F.days, Math.ceil(take.length / F.per)); let P = null, by = 'ai';
    try { await Data.mod('ai'); const r = await AI.call({ mode: 'plan', plan: { goal: this.GOALS[F.goal], days, per: F.per, items: take.map(({ id, t, why }) => ({ id, t: t.slice(0, 120), why: why.slice(0, 160) })) } }); if (r && r.ok && r.plan) P = r.plan; } catch (e) { }
    if (!P) { P = this.local(take, days, F.per); by = 'site'; } if (!token.ok()) return;
    this.sortChain(P.days); const D = this.dates(P.days.length, F.week), why = Object.fromEntries(take.map(x => [x.id, x.why.replace(/^./, c => c.toUpperCase()) + '.']));
    Store.put('plan', { ts: Date.now(), up: Store.day(), by, goal: this.GOALS[F.goal], summary: P.summary || '', days: P.days.map((d, i) => ({ d: D[i], items: d.items.map(x => ({ id: x.id, why: x.why || why[x.id] || '', n0: x.id[0] === 'P' ? (Store.s.prac[x.id.slice(2)] || {}).n || 0 : 0 })) })) }); this.planShow(); scrollTo(0, 0);
  },
  planShow() {
    const P = Store.s.plan, s = Store.planStat(), td = Store.day(), left = d => d.items.some(x => !Store.planDone(x));
    app.innerHTML = `<header class="lhead"><h1>Жеке оқу жоспары</h1><p class="lead">${U.esc(P.goal)}. Орындалғаны: ${s.d} / ${s.n}</p>${bar(s.pc)}</header>
      ${P.summary ? `<p class="note">${U.esc(P.summary)}</p>` : ''}${P.note ? `<p class="note"><b>Жоспар жаңартылды.</b> ${U.esc(P.note)}</p>` : ''}
      <section class="block"><div class="plan">${P.days.map(d => `<div class="pday ${d === s.next ? 'now' : ''}"><h2>${fmtDate(new Date(d.d + 'T12:00'))}<small>${d.d === td ? 'бүгін' : d.d < td && left(d) ? 'өтіп кетті, бірақ әлі орындауға болады' : !left(d) ? 'орындалды' : ''}</small></h2><ul class="plist">${d.items.map(planItem).join('')}</ul></div>`).join('')}</div>
      <p class="sub">Тапсырма өзі белгіленеді: сабақ тесті ${Store.PASS}%-ға тапсырылғанда, тақырыптың барлық қатесі түзетілгенде немесе тренажёрда 5 тапсырма шешілгенде. Жоспар күн сайын нәтижеңе қарай жаңарады: үлгермегенің алға жылжиды, жаңа әлсіз тақырып қосылады. ${P.by === 'ai' ? 'Жоспарды ИнфоAI сайттағы нәтижелеріңнен құрды.' : 'ИнфоAI жауап бермегендіктен, жоспарды сайт нәтижелерің бойынша өзі құрды.'}</p>
      <div class="row"><button class="btn ${s.d === s.n ? '' : 'ghost'}" type="button" id="pnew">Жаңа жоспар құру</button></div></section>`;
    app.querySelector('#pnew').onclick = () => { const go = () => { Store.put('plan', null); const id = turn; this.planForm({ ok: () => id === turn }); scrollTo(0, 0); }; if (s.d === s.n || !s.d) return go(); Modal.open('Жаңа жоспар құрасың ба?', `<p>Қазіргі жоспар өшеді. Орындаған сабақтарың мен ұпайларың сақталады.</p><div class="row end"><button class="btn ghost" type="button" data-n>Болдырмау</button><button class="btn" type="button" data-y>Жаңасын құру</button></div>`, m => { m.querySelector('[data-n]').onclick = () => Modal.close(); m.querySelector('[data-y]').onclick = () => { Modal.close(); go(); }; }); };
  }
};
