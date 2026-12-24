/* Тест жүйесі: бір немесе бірнеше дұрыс жауап, уақыт шектеуі, түсіндірме, қателерді қайталау */
'use strict';
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));

const Quiz = {
  // Сұрақты дайындау: жауаптарды араластыру
  prep: (list, r) => list.map(x => Object.assign({}, x, { opts: x.opts || U.shuffle([...x.right, ...x.wrong], r) })),
  rng: () => U.rng((Date.now() ^ (Math.random() * 1e9)) >>> 0),
  optsHTML(it, sel) {
    const multi = it.right.length > 1;
    return `${multi ? '<p class="qmulti">Барлық дұрыс жауапты таңда</p>' : ''}<div class="qopts" lang="kk">${it.opts.map((o, k) => `<button class="qopt ${sel.includes(o) ? 'picked' : ''}" type="button" data-k="${k}" aria-pressed="${sel.includes(o)}"><b class="${multi ? 'sq' : ''}">${'ABCDEFG'[k]}</b><span>${U.esc(o)}</span></button>`).join('')}</div>`;
  },

  /* opt: instant — әр сұрақтан кейін түсіндірме; time — бүкіл тестке секунд; perQ — әр сұраққа секунд;
     lives — қателер саны шегі; kind, ref, title — нәтижені сақтау; intro — кіріспе; after — соңғы батырмалар; onEnd */
  mount(box, make, opt = {}) {
    let items, i, ans, xp, t0, tick, limit, left, sel;
    const stop = () => { clearInterval(tick); tick = null; };
    const alive = () => box.isConnected;
    const start = (list, isRetry) => {
      const r = Quiz.rng();
      items = Quiz.prep(list || make(r), r); i = 0; ans = []; xp = 0; t0 = Date.now(); stop();
      const o = Quiz.live = { stop };
      if (!items.length) { box.innerHTML = '<div class="empty"><p>Бұл жинаққа әзірге сұрақ қосылмаған.</p></div>'; return; }
      limit = isRetry ? 0 : (typeof opt.time === 'function' ? opt.time() : opt.time) || 0; left = limit;
      if (limit) tick = setInterval(() => { if (!alive() || Quiz.live !== o) return stop(); left = limit - (Date.now() - t0) / 1000; const c = box.querySelector('.qclock'); if (c) { c.lastElementChild.textContent = fmtTime(Math.max(0, left)); c.classList.toggle('low', left < 15); } if (left <= 0) { stop(); end(true); } }, 250);
      show(isRetry);
      start.retry = isRetry;
    };
    const perQ = () => (start.retry ? 0 : (typeof opt.perQ === 'function' ? opt.perQ() : opt.perQ) || 0);
    const head = () => `<div class="qz-top"><span>${opt.lives ? `${i + 1}-сұрақ` : `${i + 1}-сұрақ / ${items.length}`}</span>${opt.lives ? `<span class="lives">Қате: ${ans.filter(a => !a.ok).length} / ${opt.lives}</span>` : bar(Math.round(i / items.length * 100))}${limit || perQ() ? `<span class="qclock">${icon('clock')}<b>${fmtTime(limit ? Math.max(0, left) : perQ())}</b></span>` : ''}</div>`;
    let q1;
    const show = () => {
      clearInterval(q1);
      if (i >= items.length || (opt.lives && ans.filter(a => !a.ok).length >= opt.lives)) return end();
      const it = items[i], multi = it.right.length > 1; sel = [];
      box.innerHTML = `${head()}<div class="qq" lang="kk">${U.esc(it.q)}</div>${Quiz.optsHTML(it, sel)}${multi ? '<button class="btn qgo" type="button" disabled>Жауап беру</button>' : ''}<div class="qfb" aria-live="polite"></div>`;
      const btns = [...box.querySelectorAll('.qopt')], go = box.querySelector('.qgo');
      btns.forEach(b => b.onclick = () => {
        const o = it.opts[+b.dataset.k];
        if (!multi) { sel = [o]; commit(b); return; }
        sel = sel.includes(o) ? sel.filter(x => x !== o) : [...sel, o];
        b.classList.toggle('picked', sel.includes(o)); b.setAttribute('aria-pressed', sel.includes(o)); go.disabled = !sel.length;
      });
      if (go) go.onclick = () => commit(go);
      if (perQ()) {
        const end1 = Date.now() + perQ() * 1000;
        q1 = setInterval(() => { if (!alive()) return clearInterval(q1); const l = (end1 - Date.now()) / 1000, c = box.querySelector('.qclock'); if (c) { c.lastElementChild.textContent = fmtTime(Math.max(0, Math.ceil(l))); c.classList.toggle('low', l < 6); } if (l <= 0) { clearInterval(q1); commit(null, true); } }, 200);
      }
    };
    const commit = (b, late) => {
      clearInterval(q1);
      const it = items[i], ok = !late && same(sel, it.right), btns = [...box.querySelectorAll('.qopt')];
      btns.forEach(x => x.disabled = true); const go = box.querySelector('.qgo'); if (go) go.remove();
      ans.push({ it, ok, sel });
      if (opt.instant) xp += Store.answer(it, ok, sel);
      if (!opt.instant || opt.fast) { if (opt.instant) U.flash(b, ok); else if (b) b.classList.add('picked'); setTimeout(() => { if (alive()) { i++; show(); } }, opt.fast ? 320 : 200); return; }
      btns.forEach(x => { const o = it.opts[+x.dataset.k]; if (it.right.includes(o)) x.classList.add('ok'); else if (sel.includes(o)) x.classList.add('bad'); });
      const fb = box.querySelector('.qfb'); fb.className = 'qfb ' + (ok ? 'is-ok' : 'is-bad');
      const last = i + 1 >= items.length || (opt.lives && ans.filter(a => !a.ok).length >= opt.lives);
      fb.innerHTML = `<div><b>${ok ? U.pick(Math.random, PRAISE) : late ? 'Уақыт бітті' : 'Қате'}</b>${ok ? '' : `<p>Дұрыс жауап: <span class="okt" lang="kk">${U.esc(it.right.join('; '))}</span></p>`}${it.why ? `<p lang="kk">${U.esc(it.why)}</p>` : ''}<button class="btn small" type="button">${last ? 'Нәтижені көру' : 'Келесі сұрақ'}</button></div>`;
      const nb = fb.querySelector('button'); nb.onclick = () => { i++; show(); }; nb.focus({ preventScroll: true });
      const R = fb.getBoundingClientRect(); if (R.bottom > innerHeight - 70) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    const end = timeout => {
      stop(); clearInterval(q1); if (!alive()) return;
      const all = opt.lives || opt.fast ? ans : items.map((it, k) => ans[k] || { it, ok: false, sel: [], skip: true });
      if (!opt.instant) all.forEach(a => { xp += Store.answer(a.it, a.ok, a.sel); });
      else if (!opt.fast && !opt.lives) all.filter(a => a.skip).forEach(a => { Store.answer(a.it, false, []); });
      if (!all.length) { box.innerHTML = '<div class="empty"><p>Уақыт бітті, бірақ жауап берілмеді. Қайтадан көр!</p><button class="btn" type="button">Қайта бастау</button></div>'; box.querySelector('.btn').onclick = () => start(); return; }
      const c = all.filter(a => a.ok).length, retry = !!start.retry;
      const res = Store.test({ kind: retry ? 'mistakes' : opt.kind || 'lesson', ref: retry ? '' : opt.ref, title: opt.title || 'Тест', n: all.length, c, sec: (Date.now() - t0) / 1000, xp });
      const pass = !retry && opt.pass, extra = pass ? `<p class="verdict ${res.pc >= pass ? 'good' : ''}">${res.pc >= pass ? opt.passMsg || 'Тапсырылды!' : `Тапсыру үшін ${pass}% керек. Қателерді қайталап, тағы бір рет көр.`}</p>` : '';
      Quiz.result(box, { all, c, extra, xp: res.rec.xp, sec: res.rec.sec, pc: res.pc, bonus: res.bonus, timeout }, {
        again: () => { start(); box.scrollIntoView({ block: 'start' }); },
        retry: list => { start(list.map(a => Object.assign({}, a.it, { opts: null })), true); box.scrollIntoView({ block: 'start' }); },
        after: opt.after
      });
      if (opt.onEnd) opt.onEnd(res, retry);
    };
    if (opt.intro) { box.innerHTML = opt.intro; box.querySelector('#qstart').onclick = () => start(); } else start();
  },

  result(box, R, act) {
    const n = R.all.length, miss = R.all.filter(a => !a.ok), stars = R.pc >= 90 ? 3 : R.pc >= 70 ? 2 : R.pc >= 40 ? 1 : 0;
    const mark = !n ? 'Жауап жоқ' : R.pc >= 85 ? 'Өте жақсы' : R.pc >= 65 ? 'Жақсы' : R.pc >= 40 ? 'Қанағаттанарлық' : 'Тақырыпты қайталау керек';
    box.innerHTML = `<div class="qres"><div class="rb">${robotSVG(R.pc >= 65 ? 'happy' : 'sad')}</div><div><div class="qstars" aria-label="3 жұлдыздан ${stars}">${[1, 2, 3].map(k => starSVG(k <= stars)).join('')}</div><div class="qmark">${R.timeout ? 'Уақыт бітті. ' : ''}${mark}</div></div>
        <dl class="qnums"><div><dt>Нәтиже</dt><dd>${R.pc}%</dd></div><div><dt>Дұрыс</dt><dd>${R.c}</dd></div><div><dt>Қате</dt><dd>${miss.length}</dd></div><div><dt>Ұпай</dt><dd>+${R.xp} XP</dd></div><div><dt>Уақыт</dt><dd>${fmtTime(R.sec)}</dd></div></dl></div>
      ${R.extra || ''}
      <div class="qact">${miss.length ? `<button class="btn" type="button" data-a="retry">${icon('redo')}Қателерді қайталау (${miss.length})</button>` : ''}${act.again ? `<button class="btn ghost" type="button" data-a="again">Қайта тапсыру</button>` : ''}${act.after || ''}</div>
      ${miss.length ? `<h3 class="mh">Қате кеткен сұрақтар</h3><p class="sub">Олар <a href="#mistakes">«Қателермен жұмыс»</a> бөліміне сақталды.</p><div class="miss">${miss.map(m => Quiz.missHTML(m.it, m.sel)).join('')}</div>` : ''}`;
    const a = box.querySelector('[data-a=again]'), r = box.querySelector('[data-a=retry]');
    if (a) a.onclick = act.again; if (r) r.onclick = () => act.retry(miss);
  },
  missHTML(it, sel) {
    const l = it.from && LESSON[it.from];
    return `<div class="mi" lang="kk"><b>${U.esc(it.q)}</b><div><span>Сенің жауабың:</span> ${sel && sel.length ? `<s>${U.esc(sel.join('; '))}</s>` : '<span>жауап жоқ</span>'}</div><div><span>Дұрысы:</span> <span class="okt">${U.esc(it.right.join('; '))}</span></div>${it.why ? `<p>${U.esc(it.why)}</p>` : ''}${l ? `<a href="#lesson-${l.id}"><span>Сабақты қайталау:</span> ${U.esc(l.t)}</a>` : ''}</div>`;
  }
};

/* ---------- Емтихан: сұрақтар арасында еркін жүру, жауапты өзгерту, уақыт біткенде автоматты аяқтау ---------- */
const Exam = {
  KEY: 'ia:exam',
  load() { try { const x = JSON.parse(localStorage.getItem(this.KEY)); return x && Array.isArray(x.items) && x.end ? x : null; } catch (e) { return null; } },
  save(x) { try { localStorage.setItem(this.KEY, JSON.stringify(x)); } catch (e) { } },
  clear() { try { localStorage.removeItem(this.KEY); } catch (e) { } },
  begin(items, min, title) { const x = { title, items: Quiz.prep(items, Quiz.rng()), ans: items.map(() => []), flag: [], i: 0, t0: Date.now(), end: Date.now() + min * 60000 }; this.save(x); return x; },
  run(box, X, done) {
    clearInterval(this.tick);
    const left = () => (X.end - Date.now()) / 1000;
    const finish = timeout => {
      clearInterval(this.tick); this.clear(); document.body.classList.remove('in-exam');
      const all = X.items.map((it, k) => ({ it, sel: X.ans[k], ok: same(X.ans[k], it.right) }));
      let xp = 0; all.forEach(a => { xp += Store.answer(a.it, a.ok, a.sel); });
      const sec = Math.min((X.end - X.t0) / 1000, (Date.now() - X.t0) / 1000);
      const res = Store.test({ kind: 'exam', ref: '', title: X.title, n: all.length, c: all.filter(a => a.ok).length, sec, xp });
      done({ all, c: res.rec.c, pc: res.pc, xp: res.rec.xp, sec: res.rec.sec, timeout });
    };
    if (left() <= 0) return finish(true);
    document.body.classList.add('in-exam'); if (window.AI) AI.close();   // емтихан кезінде көмекші жасырылады
    const draw = () => {
      const it = X.items[X.i], n = X.items.length, filled = X.ans.filter(a => a.length).length;
      box.innerHTML = `<div class="ex-top"><span class="qclock ${left() < 60 ? 'low' : ''}">${icon('clock')}<b>${fmtTime(Math.max(0, left()))}</b></span><span>Жауап берілді: ${filled}&nbsp;/&nbsp;${n}</span><button class="btn small ghost" type="button" data-a="fin">Аяқтау</button></div>
        <div class="ex-nav" role="group" aria-label="Сұрақтар">${X.items.map((_, k) => `<button type="button" class="${k === X.i ? 'cur' : ''} ${X.ans[k].length ? 'has' : ''} ${X.flag.includes(k) ? 'fl' : ''}" data-q="${k}" aria-label="${k + 1}-сұрақ${X.ans[k].length ? ', жауабы бар' : ''}">${k + 1}</button>`).join('')}</div>
        <div class="qq" lang="kk"><span class="qno">${X.i + 1}-сұрақ</span>${U.esc(it.q)}</div>${Quiz.optsHTML(it, X.ans[X.i])}
        <div class="ex-act"><button class="btn ghost" type="button" data-a="prev" ${X.i ? '' : 'disabled'}>Артқа</button><button class="btn ghost" type="button" data-a="flag" aria-pressed="${X.flag.includes(X.i)}">${icon('flag')}${X.flag.includes(X.i) ? 'Белгіні алу' : 'Кейін оралу'}</button>${X.i < n - 1 ? '<button class="btn" type="button" data-a="next">Келесі</button>' : '<button class="btn" type="button" data-a="fin">Емтиханды аяқтау</button>'}</div>`;
      box.querySelectorAll('.qopt').forEach(b => b.onclick = () => {
        const o = it.opts[+b.dataset.k], cur = X.ans[X.i];
        X.ans[X.i] = it.right.length > 1 ? (cur.includes(o) ? cur.filter(x => x !== o) : [...cur, o]) : [o]; this.save(X); draw();
      });
      const goTo = k => { X.i = k; this.save(X); draw(); };
      box.querySelectorAll('[data-q]').forEach(b => b.onclick = () => goTo(+b.dataset.q));
      const on = (a, f) => box.querySelectorAll(`[data-a=${a}]`).forEach(b => b.onclick = f);
      on('prev', () => goTo(X.i - 1)); on('next', () => goTo(X.i + 1));
      on('flag', () => { X.flag = X.flag.includes(X.i) ? X.flag.filter(k => k !== X.i) : [...X.flag, X.i]; this.save(X); draw(); });
      on('fin', () => {
        const un = X.ans.filter(a => !a.length).length;
        Modal.open('Емтиханды аяқтайсың ба?', `<p>${un ? `Жауапсыз қалғаны: ${un} сұрақ. Олар қате деп есептеледі.` : 'Барлық сұраққа жауап берілген.'}</p><div class="row end"><button class="btn ghost" type="button" data-n>Емтиханды жалғастыру</button><button class="btn" type="button" data-y>Аяқтау</button></div>`, m => { m.querySelector('[data-n]').onclick = () => Modal.close(); m.querySelector('[data-y]').onclick = () => { Modal.close(); finish(false); }; });
      });
    };
    draw();
    this.tick = setInterval(() => {
      if (!box.isConnected) return clearInterval(this.tick);
      const c = box.querySelector('.qclock'); if (c) { c.lastElementChild.textContent = fmtTime(Math.max(0, left())); c.classList.toggle('low', left() < 60); }
      if (left() <= 0) { Modal.close(); finish(true); }
    }, 500);
  }
};
