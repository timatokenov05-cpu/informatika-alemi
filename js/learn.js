/* Толық конспект, сабақ тесті, практикалық тапсырма, қорытынды тест */
'use strict';
window.PLUS = window.PLUS || {};

// Сұрақ пішімі деректерде: [сұрақ, дұрыс жауап, [қате жауаптар], түсіндірме]
const toQ = (x, from) => ({ q: x[0], right: x[1], wrong: Array.isArray(x[2]) ? x[2] : [x[2]], why: x[3] || '', from });

function richText(t) { // жолдар: «• » — тізім, қалғаны абзац
  const lines = String(t).split('\n'); let out = '', list = [];
  const flush = () => { if (list.length) { out += `<ul>${list.map(x => `<li>${U.esc(x)}</li>`).join('')}</ul>`; list = []; } };
  for (const ln of lines) { if (/^\s*[•-]\s/.test(ln)) list.push(ln.replace(/^\s*[•-]\s/, '')); else { flush(); if (ln.trim()) out += `<p>${U.esc(ln)}</p>`; } }
  flush(); return out;
}

function conspectHTML(l, P) {
  if (!P || !P.k) return '';
  return `<section class="card conspect" id="conspect"><div class="ch"><h2>📖 Толық конспект</h2><button class="btn small ghost" id="print" type="button">🖨 Басып шығару</button></div>
    ${P.k.map(([h, t]) => `<div class="cpart"><h3>${U.esc(h)}</h3>${richText(t)}</div>`).join('')}
    ${P.w && P.w.length ? `<div class="terms"><h3>🔑 Негізгі ұғымдар</h3><dl>${P.w.map(([a, b]) => `<div><dt>${U.esc(a)}</dt><dd>${U.esc(b)}</dd></div>`).join('')}</dl></div>` : ''}
  </section>`;
}

function practiceHTML(l, P) {
  const p = P && P.p; if (!p) return '';
  return `<section class="card practice" id="practice"><h2>🛠 Практикалық тапсырма</h2>
    ${p.n ? `<div class="need">🧰 Қажет: ${U.esc(p.n)}</div>` : ''}
    <div class="ptask">${richText(p.t)}</div>
    ${p.s && p.s.length ? `<h3>Орындау реті</h3><ol class="steps">${p.s.map(x => `<li>${U.esc(x)}</li>`).join('')}</ol>` : ''}
    ${p.c && p.c.length ? `<h3>✔ Өзіңді тексер</h3><div class="checks">${p.c.map((x, i) => `<label><input type="checkbox" data-i="${i}"><span>${U.esc(x)}</span></label>`).join('')}</div><div class="cdone" hidden>🎉 Барлық талап орындалды — тапсырма дайын!</div>` : ''}
    ${p.a ? `<details class="sample"><summary>💡 Үлгі жауапты көру</summary><div>${p.a.includes('\n') || /[=:(]/.test(p.a) ? `<pre>${U.esc(p.a)}</pre>` : `<p>${U.esc(p.a)}</p>`}</div></details>` : ''}
    ${EX.ideHTML(l)}
  </section>`;
}
function bindPractice(root) {
  const box = root.querySelector('.checks'); if (!box) return;
  const done = root.querySelector('.cdone');
  box.addEventListener('change', () => { const all = [...box.querySelectorAll('input')]; done.hidden = !all.every(c => c.checked); });
}

/* Тест: instant=true — әр сұрақтан кейін түсіндірме; false — нәтиже соңында */
const Quiz = {
  mount(box, make, opt = {}) {
    let items, i, score, miss, answers;
    const start = () => {
      const r = U.rng((Date.now() ^ (Math.random() * 1e9)) >>> 0);
      items = make(r).map(x => Object.assign({}, x, { opts: U.shuffle([x.right, ...x.wrong], r) }));
      i = 0; score = 0; miss = []; answers = []; show();
    };
    const head = () => `<div class="qz-top"><span>Сұрақ ${i + 1} / ${items.length}</span><div class="qbar"><i style="width:${Math.round(i / items.length * 100)}%"></i></div></div>`;
    const show = () => {
      if (i >= items.length) return end();
      const it = items[i];
      box.innerHTML = `${head()}<div class="qq">${U.esc(it.q)}</div>
        <div class="qopts">${it.opts.map((o, k) => `<button class="qopt" type="button" data-k="${k}"><b>${'ABCDE'[k]}</b><span>${U.esc(o)}</span></button>`).join('')}</div><div class="qfb" aria-live="polite"></div>`;
      const btns = [...box.querySelectorAll('.qopt')];
      btns.forEach(b => b.onclick = () => {
        const o = it.opts[+b.dataset.k], ok = o === it.right;
        btns.forEach(x => x.disabled = true);
        if (ok) score++; else miss.push(Object.assign({ chosen: o }, it));
        answers.push(ok);
        if (!opt.instant) { b.classList.add('picked'); setTimeout(() => { i++; show(); }, 260); return; }
        btns.forEach(x => { if (it.opts[+x.dataset.k] === it.right) x.classList.add('ok'); });
        if (!ok) b.classList.add('bad');
        U.flash(b, ok);
        const fb = box.querySelector('.qfb');
        fb.className = 'qfb ' + (ok ? 'is-ok' : 'is-bad');
        fb.innerHTML = `<div class="rb">${robotSVG(ok ? 'happy' : 'sad')}</div><div><b>${ok ? U.pick(Math.random, PRAISE) : 'Дұрыс жауап: ' + U.esc(it.right)}</b>${it.why ? `<p>${U.esc(it.why)}</p>` : ''}<button class="btn small ${ok ? 'green' : 'orange'}" type="button">${i + 1 < items.length ? 'Келесі сұрақ ▶' : 'Нәтижені көру ▶'}</button></div>`;
        const nb = fb.querySelector('button'); nb.onclick = () => { i++; show(); }; nb.focus({ preventScroll: true });
      });
    };
    const end = () => {
      const n = items.length, pc = Math.round(score / n * 100);
      const stars = pc >= 90 ? 3 : pc >= 70 ? 2 : pc >= 40 ? 1 : 0;
      const mark = pc >= 85 ? 'Өте жақсы' : pc >= 65 ? 'Жақсы' : pc >= 40 ? 'Қанағаттанарлық' : 'Тақырыпты қайталау керек';
      const msg = pc === 100 ? 'Бірде-бір қате жоқ! Сен нағыз чемпионсың!' : pc >= 70 ? 'Жақсы нәтиже! Қателерді қарап шық та, тағы тапсырып көр.' : 'Ештеңе етпейді! Конспектіні қайта оқып, тағы бір рет тапсырып көр.';
      box.innerHTML = `<div class="qres"><div class="rb">${robotSVG(pc >= 70 ? 'happy' : 'wow')}</div><div>
          <div class="qstars">${[1, 2, 3].map(k => starSVG(k <= stars)).join('')}</div>
          <div class="qscore">${score} / ${n} <small>(${pc}%)</small></div><div class="qmark">${mark}</div><p>${msg}</p></div></div>
        ${miss.length ? `<h3 class="mh">Қателермен жұмыс</h3><div class="miss">${miss.map(m => `<div class="mi"><b>${U.esc(m.q)}</b><div>Сенің жауабың: <s>${U.esc(m.chosen)}</s></div><div>Дұрыс жауап: <span class="okt">${U.esc(m.right)}</span></div>${m.why ? `<p>${U.esc(m.why)}</p>` : ''}${m.from ? `<a href="#lesson-${m.from.id}">📖 Қайталау: ${U.esc(m.from.t)}</a>` : ''}</div>`).join('')}</div>` : ''}
        <div class="qact"><button class="btn yellow" type="button" id="qagain">🔁 Қайта тапсыру</button>${opt.after || ''}</div>`;
      box.querySelector('#qagain').onclick = () => { start(); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      if (opt.onEnd) opt.onEnd(pc);
    };
    const intro = opt.intro;
    if (intro) { box.innerHTML = intro; box.querySelector('#qstart').onclick = start; } else start();
  }
};

function lessonQuestions(l) {
  const P = window.PLUS[l.id]; return P && P.q ? P.q.map(x => toQ(x, l)) : [];
}

function finalSize(g) { return g.lessons.length > 30 ? 30 : 20; }

// Қорытынды тест: әр сабақтан бір сұрақтан (сабақтар бөлімдер бойынша біркелкі таңдалады)
function finalQuestions(g, r) {
  const N = finalSize(g);
  const pools = g.lessons.map(l => U.shuffle(lessonQuestions(l), r)).filter(p => p.length);
  const order = U.shuffle(pools.map((_, i) => i), r);
  const out = []; let round = 0;
  while (out.length < N && round < 5) { for (const i of order) { if (out.length >= N) break; if (pools[i][round]) out.push(pools[i][round]); } round++; }
  return U.shuffle(out, r);
}

function finalPage(n) {
  const g = GRADES.find(x => x.n === n); if (!g) return home();
  setTheme(g); document.title = `${g.n}-сынып · Қорытынды тест`;
  const total = g.lessons.reduce((a, l) => a + lessonQuestions(l).length, 0);
  app.innerHTML = `<nav class="crumbs" aria-label="Жол"><a href="#">🏠 Басты бет</a><span>›</span><a href="#grade-${g.n}">${g.n}-сынып</a><span>›</span><span>Қорытынды тест</span></nav>
    <div class="lesson-h"><span class="tag">🏁 Соңғы деңгей</span><h1>${g.n}-сынып: қорытынды тест</h1></div>
    <section class="card final"><div class="quiz" id="fquiz"></div></section>`;
  const box = app.querySelector('#fquiz');
  if (!total) { box.innerHTML = '<p>Бұл сыныпқа тест сұрақтары әлі қосылмаған.</p>'; return; }
  const N = Math.min(finalSize(g), g.lessons.length * 5);
  Quiz.mount(box, r => finalQuestions(g, r), {
    instant: false,
    intro: `<div class="qintro"><div class="rb">${robotSVG('wow')}</div><div><h2>Бүкіл жылды тексерейік!</h2>
      <ul><li>${N} сұрақ — ${g.sections.length} бөлімнің барлығынан.</li><li>Әр сұраққа бір рет жауап бересің, жауаптар соңында тексеріледі.</li><li>Соңында қателеріңнің түсіндірмесі мен қайталайтын сабақтар шығады.</li><li>Әр жолы сұрақтар жаңадан таңдалады. Уақыт шектеусіз.</li></ul>
      <button class="btn big green" type="button" id="qstart">▶ Тестті бастау</button></div></div>`,
    after: `<a class="btn ghost" href="#grade-${g.n}">◀ Сынып картасына</a>`
  });
  window.scrollTo(0, 0);
}

function lessonExtras(l) {
  const P = window.PLUS[l.id];
  const qs = lessonQuestions(l);
  return {
    conspect: conspectHTML(l, P),
    test: qs.length ? `<section class="card ltest" id="test"><h2>✅ Сабақ тесті</h2><p class="sub">${qs.length} сұрақ. Жауап берген сайын түсіндірмесі шығады.</p><div class="quiz" id="lquiz"></div></section>` : '',
    practice: practiceHTML(l, P),
    bind(root) {
      const qb = root.querySelector('#lquiz');
      if (qb) Quiz.mount(qb, r => U.shuffle(lessonQuestions(l), r), { instant: true,
        intro: `<div class="qintro small"><div class="rb">${robotSVG('happy')}</div><div><p>Конспектіні оқыдың ба? Енді білімінді тексер!</p><button class="btn green" type="button" id="qstart">▶ Тестті бастау</button></div></div>` });
      bindPractice(root);
      const pr = root.querySelector('#print'); if (pr) pr.onclick = () => window.print();
    }
  };
}

/* Тақырып іздеу (басты бет) */
function searchHTML() {
  return `<section class="search card"><label for="q">🔎 Тақырыпты іздеу</label><input id="q" type="search" placeholder="Мысалы: Python, шифрлау, SQL…" autocomplete="off"><div class="sres" aria-live="polite"></div></section>`;
}
function bindSearch(root) {
  const inp = root.querySelector('#q'), res = root.querySelector('.sres'); if (!inp) return;
  const norm = s => s.toLowerCase().replace(/ё/g, 'е');
  inp.oninput = () => {
    const q = norm(inp.value.trim());
    if (q.length < 2) { res.innerHTML = ''; return; }
    const hit = ALL.filter(([, l]) => norm(l.t + ' ' + l.section + ' ' + (l.s || '')).includes(q));
    const top = hit.sort((a, b) => (norm(b[1].t).includes(q) ? 1 : 0) - (norm(a[1].t).includes(q) ? 1 : 0)).slice(0, 12);
    res.innerHTML = top.length ? top.map(([g, l]) => `<a href="#lesson-${l.id}" style="--pc:${g.color}"><span class="sg">${g.n}</span><span>${U.esc(l.t)}<small>${U.esc(l.section)}</small></span></a>`).join('') + (hit.length > 12 ? `<p class="more">Тағы ${hit.length - 12} нәтиже бар — сөзді нақтыла.</p>` : '') : '<p class="more">Ештеңе табылмады. Басқа сөзбен іздеп көр.</p>';
  };
}
