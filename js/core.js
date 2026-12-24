/* Ортақ құралдар, робот кейіпкер және ойын терезесі */
'use strict';
window.GAMES = window.GAMES || {};
const U = {
  esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; },
  rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
  shuffle(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  ri(r, a, b) { return a + Math.floor(r() * (b - a + 1)); },
  pick(r, a) { return a[Math.floor(r() * a.length)]; },
  el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; },
  flash(el, ok) { if (!el) return; const c = ok ? 'okf' : 'badf'; el.classList.remove('okf', 'badf'); void el.offsetWidth; el.classList.add(c); setTimeout(() => el.classList.remove(c), 750); },
  lvl(d, lv) { // деңгей деректерін алу: d.e / d.m / d.h
    if (!d) return null; return d[lv] != null ? d[lv] : (d.all || null);
  }
};

function robotSVG(mood) {
  const eyes = mood === 'sad'
    ? '<path d="M38 50q6-5 12 0M70 50q6-5 12 0" stroke="#16305e" stroke-width="4" fill="none" stroke-linecap="round"/>'
    : '<circle cx="44" cy="50" r="7" fill="#16305e"/><circle cx="76" cy="50" r="7" fill="#16305e"/><circle cx="46" cy="47" r="2.4" fill="#fff"/><circle cx="78" cy="47" r="2.4" fill="#fff"/>';
  const mouth = mood === 'sad' ? '<path d="M50 70q10-6 20 0" stroke="#16305e" stroke-width="4" fill="none" stroke-linecap="round"/>'
    : mood === 'wow' ? '<ellipse cx="60" cy="69" rx="7" ry="6" fill="#16305e"/>'
      : '<path d="M48 66q12 10 24 0" stroke="#16305e" stroke-width="4" fill="none" stroke-linecap="round"/>';
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><line x1="60" y1="8" x2="60" y2="24" stroke="#16305e" stroke-width="4"/><circle cx="60" cy="8" r="6" fill="#ffd23f"/>
  <rect x="20" y="24" width="80" height="62" rx="24" fill="#fff" stroke="#16305e" stroke-width="4"/>
  <rect x="28" y="34" width="64" height="44" rx="18" fill="#cfe9ff"/>${eyes}${mouth}
  <circle cx="34" cy="64" r="4" fill="#ff9aa8" opacity=".7"/><circle cx="86" cy="64" r="4" fill="#ff9aa8" opacity=".7"/>
  <rect x="12" y="46" width="10" height="20" rx="5" fill="#4fb3ff"/><rect x="98" y="46" width="10" height="20" rx="5" fill="#4fb3ff"/>
  <rect x="36" y="88" width="48" height="24" rx="10" fill="#4fd18b" stroke="#16305e" stroke-width="4"/></svg>`;
}
function starSVG(on) {
  return `<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z" fill="${on ? '#ffd23f' : '#dce6f2'}" stroke="${on ? '#e0a800' : '#c6d3e3'}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
}

const PRAISE = ['Дұрыс!', 'Керемет!', 'Жарайсың!', 'Тамаша!', 'Дәл таптың!', 'Бәрекелді!'];
const CHEER = ['Түсіндірмесін оқып, қайта көр.', 'Қателік — үйренудің бір бөлігі.', 'Асықпа, бәрі шығады.'];
const LEVELS = [['e', 'Оңай', 'бастау үшін'], ['m', 'Орташа', 'шеберлікке'], ['h', 'Қиын', 'ұпайы көбірек']];

/* Ойын терезесі */
const Shell = {
  open(lesson, grade) {
    const game = GAMES[lesson.g];
    if (!game) return;
    this.close();
    this.lesson = lesson; this.grade = grade; this.game = game; this.plays = 0;
    const ov = U.el(`<div class="gov" role="dialog" aria-modal="true" aria-label="${U.esc(game.name)}">
      <div class="gwin" style="--gc:${grade.color};--gcl:${grade.light}">
        <div class="ghead"><span class="gico" aria-hidden="true">${game.icon}</span><div><b>${U.esc(game.name)}</b><small>${U.esc(lesson.t)}</small></div><span class="ghud"></span><button class="gx" aria-label="Ойынды жабу">✕</button></div>
        <div class="gbody"></div>
        <div class="gfoot"><div class="rb">${robotSVG()}</div><div class="gsay"></div></div>
      </div></div>`);
    document.body.appendChild(ov);
    document.body.style.overflow = 'hidden';
    this.ov = ov; this.body = ov.querySelector('.gbody'); this.foot = ov.querySelector('.gfoot');
    this.sayEl = ov.querySelector('.gsay'); this.hudEl = ov.querySelector('.ghud');
    ov.querySelector('.gx').onclick = () => this.close();
    ov.addEventListener('click', e => { if (e.target === ov) this.close(); });
    this.onKey = e => { if (e.key === 'Escape') this.close(); };
    document.addEventListener('keydown', this.onKey);
    this.intro();
    ov.querySelector('.gx').focus();
  },
  close() {
    this.cleanup();
    const f = this.onclose; this.onclose = null; if (this.ov && f) f();
    if (this.ov) { this.ov.remove(); this.ov = null; document.body.style.overflow = ''; document.removeEventListener('keydown', this.onKey); }
  },
  cleanup() { (this.cleans || []).forEach(f => { try { f(); } catch (e) { } }); this.cleans = []; },
  say(html, mood, cls) {
    this.foot.classList.remove('is-ok', 'is-bad');
    if (cls) this.foot.classList.add(cls);
    this.foot.querySelector('.rb').innerHTML = robotSVG(mood);
    this.sayEl.innerHTML = html;
    const b = this.foot.querySelector('.btn'); if (b) b.remove();
  },
  intro() {
    this.cleanup(); this.hudEl.textContent = '';
    const g = this.game, d = this.lesson.d || {}, best = (Store.s.lessons[this.lesson.id] || {}).g || {};
    this.body.innerHTML = `<div class="intro"><div class="bigi" aria-hidden="true">${g.icon}</div><h2>${U.esc(g.name)}</h2>
      <div class="story" lang="kk"><p><b>Оқиға:</b> ${U.esc(d.story || g.story)}</p><p><b>Мақсат:</b> ${U.esc(d.goal || g.goal)}</p><p><b>Қалай ойнаймын:</b> ${U.esc(g.how)}</p></div>
      <b>Деңгейді таңда</b>
      <div class="lvls">${LEVELS.map(([k, n, s]) => `<button class="lv lv-${k}" data-lv="${k}">${n}<small>${best[k] ? '★'.repeat(best[k]) : s}</small></button>`).join('')}</div></div>`;
    this.body.querySelectorAll('.lv').forEach(b => b.onclick = () => this.play(b.dataset.lv));
    this.say('Сәлем! Мен Бит роботпын. <small>Деңгей таңда да, бастайық!</small>');
  },
  play(lv) {
    this.cleanup(); this.lv = lv; this.plays++;
    this.mist = 0; this.body.innerHTML = ''; this.body.scrollTop = 0;
    const self = this, lname = LEVELS.find(l => l[0] === lv)[1];
    const seed = U.hash(this.lesson.id + lv) + this.plays * 7919;
    const api = {
      lv, grade: this.grade.n, r: U.rng(seed), seed, lesson: this.lesson,
      hud(t) { self.hudEl.textContent = t; },
      say(t, mood) { self.say(t, mood); },
      good(el, msg) {
        U.flash(el, true);
        self.say(`<b>${U.esc(msg || U.pick(Math.random, PRAISE))}</b>`, 'happy', 'is-ok');
      },
      bad(why, el, block) {
        self.mist++; U.flash(el, false);
        self.say(`<b>Қате.</b> <span lang="kk">${U.esc(why || '')}</span><small>${U.esc(U.pick(Math.random, CHEER))}</small>`, 'sad', 'is-bad');
        if (!block) return Promise.resolve();
        return new Promise(res => {
          const b = U.el('<button class="btn">Түсінікті</button>');
          b.onclick = () => { b.remove(); self.say('Жалғастырамыз!'); res(); };
          self.foot.appendChild(b); b.focus();
        });
      },
      note(t) { self.say(U.esc(t)); },
      clean(f) { self.cleans.push(f); },
      get mistakes() { return self.mist; },
      done(stars) { self.result(stars); }
    };
    this.say(`${lname} деңгей. Бастадық! <small lang="kk">${U.esc(this.game.goal)}</small>`);
    try { this.game.start(this.body, this.lesson.d || {}, api); }
    catch (e) { console.error(e); this.body.innerHTML = '<div class="empty"><p>Ойын жүктелмеді. Терезені жауып, қайта аш.</p></div>'; }
  },
  result(stars) {
    this.cleanup();
    const m = this.mist;
    if (stars == null) stars = m === 0 ? 3 : m <= 2 ? 2 : 1;
    const msg = stars === 3 ? 'Керемет нәтиже!' : stars === 2 ? 'Жақсы! Үш жұлдызға сәл қалды' : 'Бастама жақсы! Қайта ойнап көр';
    const xp = Store.game(this.lesson.id, this.lv, stars);
    const nx = this.lv === 'e' ? 'm' : this.lv === 'm' ? 'h' : null;
    this.body.innerHTML = `<div class="result"><div class="stars">${[1, 2, 3].map(i => starSVG(i <= stars)).join('')}</div>
      <h2>${msg}</h2><p>Қате саны: <b>${m}</b>${xp ? `. Жиналды: <b>+${xp} XP</b>` : ''}</p>
      <div class="row"><button class="btn ghost" data-a="again">Қайта ойнау</button>${nx ? '<button class="btn" data-a="next">Келесі деңгей</button>' : ''}<button class="btn ghost" data-a="lv">Деңгейлер</button></div></div>`;
    this.body.querySelector('[data-a=again]').onclick = () => this.play(this.lv);
    if (nx) this.body.querySelector('[data-a=next]').onclick = () => this.play(nx);
    this.body.querySelector('[data-a=lv]').onclick = () => this.intro();
    this.say(stars === 3 ? '<b>Бірде-бір қате жоқ!</b>' : '<b>Ойын аяқталды.</b> <small>Қателескен жерлеріңді есіңе түсір.</small>', stars === 3 ? 'wow' : 'happy', 'is-ok');
    this.hudEl.textContent = '★'.repeat(stars);
  }
};
