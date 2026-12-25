/* Аккаунт: тіркелу, кіру, құпиясөзді қалпына келтіру және құрылғылар арасында синхрондау.
   Құпиясөз серверге жіберілмейді: браузер одан PBKDF2 арқылы кілт шығарады, сервер сол кілттің де хешін ғана сақтайды. */
'use strict';
var Account = {
  KEY: 'ia:acct',
  ERR: { preview: 'Аккаунт бұл алдын ала көріністе жұмыс істемейді, тек сайттың өзінде.', taken: 'Бұл логин бос емес. Соңына сан қосып көр.', bad_name: 'Логин латын әрпінен басталып, 3–20 таңбадан тұрады: латын әріптері, сандар, нүкте, сызықша.', bad_login: 'Логин немесе құпиясөз дұрыс емес.', bad_code: 'Логин немесе код дұрыс емес. Код бір рет қана жарайды.', signed_out: 'Аккаунтқа қайта кіру керек.', rate_limited: 'Әрекет тым көп. 10 минуттан кейін қайталап көр.', too_long: 'Прогресс көлемі тым үлкен, сервер қабылдамады.', network: 'Сервермен байланыс жоқ. Интернетті тексер.', not_configured: 'Аккаунт функциясы серверде қосылмаған.' },
  err(c) { return this.ERR[c] || 'Бірдеңе дұрыс болмады. Кейінірек қайталап көр.'; },
  get a() { try { const x = JSON.parse(localStorage.getItem(this.KEY)); return x && /^[a-z][\w.-]{2,19}$/.test(x.login) ? x : null; } catch (e) { return null; } },
  put(x) { try { x ? localStorage.setItem(this.KEY, JSON.stringify(x)) : localStorage.removeItem(this.KEY); return true; } catch (e) { Toast.err('Браузер аккаунтты есте сақтай алмады: бос орын жоқ немесе инкогнито режимі қосулы.'); return false; } },
  get teacher() { const a = this.a; return !!a && !a.out && a.role === 'teacher'; },
  async api(b) {
    if (window.IA_PREVIEW) return { ok: false, code: 'preview' };
    const u = String((window.IA_CONFIG || {}).aiUrl || '').replace(/\/api\/chat\/?$/, '/api/account'); if (!/\/api\/account$/.test(u)) return { ok: false, code: 'not_configured' };
    try { const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b), signal: AbortSignal.timeout(20000) }); return await r.json(); } catch (e) { return { ok: false, code: 'network' }; }
  },
  async derive(login, pw) {
    const E = new TextEncoder(), k = await crypto.subtle.importKey('raw', E.encode(pw.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
    const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: E.encode('informatika-alemi:' + login), iterations: 210000 }, k, 256); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  },
  id: n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => x.toString(16).padStart(2, '0')).join(''),

  /* ---------- Синхрондау ---------- */
  // Жіберілетін күй: прогресс және Python бағдарламалары
  files() { try { const x = JSON.parse(localStorage.getItem('ia:py')); return { f: Array.isArray(x.files) ? x.files : [], d: x.del && typeof x.del === 'object' ? x.del : {} }; } catch (e) { return { f: [], d: {} }; } },
  pack() { const o = JSON.parse(Store.raw()), P = this.files(); let n = 0; o.py = { f: P.f.filter(f => f && typeof f.code === 'string' && f.ts).sort((a, b) => b.ts - a.ts).filter(f => (n += f.code.length + 200) < 200000), d: P.d }; return JSON.stringify(o); },
  same: (a, b) => !!b && a.replace(/"last":\d+/, '') === b.replace(/"last":\d+/, ''),
  take(base, state) { // сервердегі күйді осы құрылғыдағымен біріктіру
    let o; try { o = JSON.parse(state); } catch (e) { return false; } const py = o.py; delete o.py; if (!Store.merge(base, o)) return false;
    if (py && Array.isArray(py.f)) {
      const L = this.files(), d = { ...py.d, ...L.d }, M = new Map(); for (const k in py.d || {}) d[k] = Math.max(+py.d[k] || 0, +L.d[k] || 0);
      for (const f of [...L.f, ...py.f]) { if (!f || typeof f.code !== 'string') continue; const y = M.get(f.id); if (!y || (f.ts || 0) > (y.ts || 0)) M.set(f.id, f); }
      const F = [...M.values()].filter(f => !((d[f.id] || 0) > (f.ts || 0))).slice(0, 90), live = window.PyPage && PyPage.S && document.body.dataset.page === 'python';
      if (live) { const cur = PyPage.f; PyPage.S.files = F.map(f => f.id === cur.id ? cur : f); if (!PyPage.S.files.includes(cur)) PyPage.S.files.push(cur); PyPage.S.del = d; PyPage.save(); }
      else { let cur = ''; try { cur = JSON.parse(localStorage.getItem('ia:py')).cur; } catch (e) { } try { localStorage.setItem('ia:py', JSON.stringify({ files: F, cur, del: d })); } catch (e) { } }
    }
    return true;
  },
  sync(loud) { // бір уақытта тек бір синхрондау: осы қойындыда да, көрші қойындыда да
    if (this.job) { this.more = true; return this.job; }
    const go = () => this.run().catch(e => { console.error(e); return 'error'; }), L = navigator.locks;
    this.job = (L ? L.request('ia-sync', { ifAvailable: true }, l => l ? go() : 'busy') : go()).then(r => { this.job = null; if (loud) r === 'ok' ? Toast.ok('Прогресс аккаунтпен синхрондалды') : r !== 'busy' && Toast.err(this.err(r)); if (this.more) { this.more = false; this.later(); } return r; }); return this.job;
  },
  async run() {
    let changed = false; const done = r => { if (changed && ['', 'profile', 'stats', 'mistakes', 'race'].includes(location.hash.slice(1)) && !Modal.m) route(); return r; };
    const drop = r => { if (r.code === 'signed_out') { const x = this.a; if (x) this.put({ ...x, out: 1, pend: null }); changed = true; Toast.show(`<span>Бұл құрылғы аккаунттан шығарылды. Прогресің осы браузерде тұр. <a href="#profile">Қайта кіру</a></span>`, '', 7000); } return done(r.code || 'error'); };
    for (let i = 0; i < 6; i++) {
      let A = this.a; if (!A || A.out) return 'signed_out'; const who = A.token, mine = () => { const x = this.a; return x && x.token === who; };
      if (i === 0 || A.pend) {
        const r = await this.api({ op: 'pull', login: A.login, token: A.token, rev: A.rev, dev: A.dev }); if (!mine()) return 'ok'; if (!r.ok) return drop(r); A = this.a;
        const sent = A.pend && r.got === A.pend.id; if (sent) { A.base = A.pend.state; if (r.rev === A.rev) r.state = null; }
        if (r.state && this.take(A.base, r.state)) { changed = changed || !this.same(r.state, A.base); A.base = r.state; } A.rev = r.rev; A.role = r.role; A.pend = null; A.up = Date.now(); if (!this.put(A)) return 'error';
      }
      const cur = this.pack(); if (this.same(cur, A.base)) return done('ok');
      A.pend = { id: this.id(8), state: cur }; if (!this.put(A)) return 'error';
      const r = await this.api({ op: 'push', login: A.login, token: A.token, rev: A.rev, dev: A.dev, id: A.pend.id, state: cur }); if (!mine()) return 'ok'; A = this.a;
      if (r.ok) { A.base = cur; A.rev = r.rev; A.pend = null; A.up = Date.now(); this.put(A); continue; }
      if (r.code === 'conflict') { if (r.state && this.take(A.base, r.state)) { A.base = r.state; changed = true; } A.rev = r.rev; A.pend = null; this.put(A); continue; }
      if (r.code !== 'network') { A.pend = null; this.put(A); } return drop(r);
    }
    this.more = true; return done('ok');
  },
  later(ms = 45000) { if (!this.tm) this.tm = setTimeout(() => { this.tm = null; this.sync(); }, ms); },
  auto() {
    if (this.on) return; this.on = 1; Store.on(t => { if (t === 'change' && this.a && !this.a.out && !this.job) this.later(); });
    addEventListener('online', () => this.sync()); document.addEventListener('visibilitychange', () => { if (!this.a || this.a.out) return; if (document.hidden) { if (this.tm) { clearTimeout(this.tm); this.tm = null; this.sync(); } } else if (Date.now() - (this.a.up || 0) > 60000) this.sync(); }); this.sync();
  },

  /* ---------- Терезелер ---------- */
  field: (id, t, type, ac, extra = '') => `<label class="fld"><span>${t}</span><input id="${id}" type="${type}" autocomplete="${ac}" autocapitalize="off" spellcheck="false" ${extra}></label>`,
  eye: '<label class="chk"><input type="checkbox" data-eye><span>Құпиясөзді көрсету</span></label>',
  form(title, html, btn, submit) { // Enter де, батырма да жұмыс істейді; сұраныс кезінде қайта басылмайды
    Modal.open(title, `<form novalidate>${html}<p class="ferr" role="alert"></p><div class="row end"><button class="btn" type="submit">${btn}</button></div></form>`, m => {
      const f = m.querySelector('form'), b = f.querySelector('[type=submit]'), e = f.querySelector('.ferr'), eye = f.querySelector('[data-eye]'); if (eye) eye.onchange = () => f.querySelectorAll('[data-pw]').forEach(i => { i.type = eye.checked ? 'text' : 'password'; });
      f.onsubmit = async x => { x.preventDefault(); if (b.disabled) return; b.disabled = true; b.textContent = 'Күте тұр…'; e.textContent = ''; const r = await submit(k => (f.querySelector('#' + k) || {}).value || '', f).catch(q => { console.error(q); return 'Бірдеңе дұрыс болмады. Кейінірек қайталап көр.'; }); if (f.isConnected) { b.disabled = false; b.textContent = btn; if (typeof r === 'string') e.textContent = r; } };
      f.querySelectorAll('[data-go]').forEach(a => { a.onclick = q => { q.preventDefault(); this[a.dataset.go](); }; });
    });
  },
  login(s) { s = s.trim().toLowerCase(); return /^[a-z][a-z0-9_.-]{2,19}$/.test(s) ? s : ''; },
  weak(p, l) { return p.length < 8 ? 'Құпиясөз кемінде 8 таңба болсын.' : p.toLowerCase().includes(l) || /^(.)\1+$/.test(p) || /^(12345678|qwerty|password|информатика)/i.test(p) ? 'Бұл құпиясөзді табу оңай. Басқасын ойлап тап.' : ''; },
  // Кіргеннен кейін: сервердегі прогресс пен осы браузердегісін үйлестіру
  async enter(login, r, old) {
    const A = { login, token: r.token, role: r.role, rev: r.rev, dev: this.id(6), base: null, pend: null, up: 0 }, back = old && old.login === login;
    const use = add => { if (back) { A.dev = old.dev; if (r.state) this.take(old.base, r.state); } else if (!r.state) { } else if (add) this.take(null, r.state); else { this.wipe(); let o = JSON.parse(r.state); const py = o.py; delete o.py; Store.adopt(o); if (py) this.take(r.state, r.state); } A.base = r.state || null; this.put(A); this.auto(); this.sync(); };
    if (back || !r.state || !Store.hasProgress()) return use(back);
    await new Promise(ok => { const S = Store.s; let pick = null; Modal.open('Осы браузердегі прогресс', `<p>Бұл браузерде аккаунтсыз жиналған прогресс бар: ${S.xp} XP, ${Object.keys(S.lessons).filter(Store.isDone).length} сабақ${S.profile.name ? `, аты: <b>${U.esc(S.profile.name)}</b>` : ''}. Ол сенікі болса, аккаунтыңа қос.</p><div class="row end"><button class="btn ghost" type="button" data-n>Менікі емес, қоспау</button><button class="btn" type="button" data-y>Аккаунтыма қосу</button></div>`, m => { m.querySelector('[data-n]').onclick = () => { pick = false; Modal.close(); }; m.querySelector('[data-y]').onclick = () => { pick = true; Modal.close(); }; const t = setInterval(() => { if (m.isConnected) return; clearInterval(t); use(pick !== false); ok(); }, 100); }); });
  },
  // Логин орнына пошта жазылса, не істеу керегін нақты айтады
  noMail(x) { x = String(x); if (!x.includes('@')) return ''; const l = this.login(x.split('@')[0]); return `Мұнда пошта жазылмайды. @ белгісінсіз қысқа логин жаз${l ? `, мысалы: ${l}` : ''}.`; },
  register(role) {
    let R = role === 'teacher' ? 'teacher' : 'student';
    this.form('Аккаунт ашу', `<div class="fld"><span>Кім боласың?</span><div class="seg" role="group">${[['student', 'Оқушы'], ['teacher', 'Мұғалім']].map(([k, t]) => `<button type="button" data-r="${k}">${t}</button>`).join('')}</div></div>
      ${this.field('al', 'Логин (пошта емес, латынша)', 'text', 'username', 'maxlength="20" placeholder="Мысалы: aiym7" autofocus')}${this.field('ap', 'Құпиясөз (кемінде 8 таңба)', 'password', 'new-password', 'maxlength="100" data-pw')}${this.eye}
      <p class="sub">Логинге толық аты-жөніңді жазба. Осы браузердегі прогресс аккаунтқа көшеді. Серверде тек логин, лақап ат және оқу нәтижелерің сақталады, екі жыл кірмесең, өздігінен өшеді. <a href="#" data-go="signin">Аккаунтым бар</a></p>`, 'Аккаунт ашу', async v => {
      const l = this.login(v('al')), p = v('ap'); if (!l) return this.noMail(v('al')) || this.ERR.bad_name; const w = this.weak(p, l); if (w) return w;
      const st = this.pack(), r = await this.api({ op: 'register', login: l, auth: await this.derive(l, p), role: R, state: st }); if (!r.ok) return this.err(r.code);
      this.put({ login: l, token: r.token, role: r.role, rev: r.rev, dev: this.id(6), base: r.rev ? st : null, pend: null, up: Date.now() }); this.auto(); this.showCode(r.code, l, 'Аккаунт ашылды!');
    });
    const B = [...Modal.m.querySelectorAll('[data-r]')], draw = () => B.forEach(b => { b.classList.toggle('on', b.dataset.r === R); b.setAttribute('aria-pressed', b.dataset.r === R); }); B.forEach(b => { b.onclick = () => { R = b.dataset.r; draw(); }; }); draw();
  },
  signin() {
    const old = this.a; this.form('Аккаунтқа кіру', `${this.field('al', 'Логин', 'text', 'username', `maxlength="20" value="${U.esc(old ? old.login : '')}" autofocus`)}${this.field('ap', 'Құпиясөз', 'password', 'current-password', 'maxlength="100" data-pw')}${this.eye}<p class="sub"><a href="#" data-go="recover">Құпиясөзді ұмыттым</a> · <a href="#" data-go="register">Жаңа аккаунт ашу</a></p>`, 'Кіру', async v => {
      const l = this.login(v('al')), p = v('ap'); if (!l || !p) return this.noMail(v('al')) || this.ERR.bad_login; const r = await this.api({ op: 'login', login: l, auth: await this.derive(l, p) }); if (!r.ok) return this.err(r.code); Modal.close(); await this.enter(l, r, old); route(); Toast.ok(`Қош келдің, ${Store.s.profile.name || l}!`);
    });
  },
  recover() {
    const old = this.a; this.form('Құпиясөзді қалпына келтіру', `<p class="sub">Аккаунт ашқанда берілген қалпына келтіру кодын жаз. Код жоғалса, аккаунтың ашық тұрған басқа құрылғыдағы жеке кабинеттен жаңасын ал.</p>${this.field('al', 'Логин', 'text', 'username', `maxlength="20" value="${U.esc(old ? old.login : '')}" autofocus`)}${this.field('ac', 'Қалпына келтіру коды', 'text', 'off', 'maxlength="24" placeholder="XXXX-XXXX-XXXX-XXXX"')}${this.field('ap', 'Жаңа құпиясөз (кемінде 8 таңба)', 'password', 'new-password', 'maxlength="100" data-pw')}${this.eye}`, 'Құпиясөзді ауыстыру', async v => {
      const l = this.login(v('al')), p = v('ap'); if (!l) return this.noMail(v('al')) || this.ERR.bad_name; if (v('ac').replace(/[^A-Za-z0-9]/g, '').length !== 16) return 'Код 16 таңбадан тұрады.'; const w = this.weak(p, l); if (w) return w;
      const r = await this.api({ op: 'recover', login: l, code: v('ac'), auth: await this.derive(l, p) }); if (!r.ok) return this.err(r.code); Modal.close(); await this.enter(l, r, old); this.showCode(r.code, l, 'Құпиясөз ауыстырылды');
    });
  },
  showCode(code, login, title) {
    Modal.open(title, `<p>Мынау қалпына келтіру коды. Құпиясөзді ұмытсаң, аккаунтқа тек осы кодпен кіре аласың, сондықтан оны қағазға жазып ал немесе файлға сақта.</p><div class="tcode"><b style="font-size:clamp(20px,6vw,30px)">${U.esc(code)}</b></div><p class="sub">Логинің: <b>${U.esc(login)}</b>. Код бұдан кейін көрсетілмейді, бірақ жеке кабинеттен жаңасын алуға болады.</p><div class="row end"><button class="btn ghost" type="button" data-c>${icon('copy')}Көшіру</button><button class="btn ghost" type="button" data-d>Файлға сақтау</button><button class="btn" type="button" data-y>Сақтап алдым</button></div>`, m => {
      const t = `Информатика әлемі\nЛогин: ${login}\nҚалпына келтіру коды: ${code}\n${fmtDate(Date.now())}`; m.querySelector('[data-c]').onclick = async () => { try { await navigator.clipboard.writeText(t); Toast.ok('Көшірілді'); } catch (e) { Toast.err('Көшірілмеді, кодты қолмен жазып ал.'); } };
      m.querySelector('[data-d]').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/plain' })); a.download = `informatika-alemi-${login}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }; m.querySelector('[data-y]').onclick = () => { Modal.close(); route(); };
    });
  },
  secure(title, text, extra, btn, f) { const A = this.a; this.form(title, `<p>${text}</p><input type="text" autocomplete="username" value="${U.esc(A.login)}" hidden>${this.field('ao', 'Қазіргі құпиясөз', 'password', 'current-password', 'maxlength="100" data-pw autofocus')}${extra}${this.eye}`, btn, async v => { if (!v('ao')) return 'Қазіргі құпиясөзді жаз.'; const base = { login: A.login, token: A.token, auth: await this.derive(A.login, v('ao')) }; return f(v, base, A); }); },
  passwd() { this.secure('Құпиясөзді ауыстыру', 'Басқа құрылғылардың бәрі аккаунттан шығарылады.', this.field('an', 'Жаңа құпиясөз (кемінде 8 таңба)', 'password', 'new-password', 'maxlength="100" data-pw'), 'Ауыстыру', async (v, b, A) => { const w = this.weak(v('an'), A.login); if (w) return w; const r = await this.api({ ...b, op: 'passwd', next: await this.derive(A.login, v('an')) }); if (!r.ok) return this.err(r.code); this.showCode(r.code, A.login, 'Құпиясөз ауыстырылды'); }); },
  newCode() { this.secure('Жаңа қалпына келтіру коды', 'Ескі код бұдан былай жарамайды.', '', 'Жаңа код алу', async (v, b, A) => { const r = await this.api({ ...b, op: 'code' }); if (!r.ok) return this.err(r.code); this.showCode(r.code, A.login, 'Жаңа код'); }); },
  drop() { this.secure('Аккаунтты өшіру', 'Сервердегі прогресс, жетістіктер және аккаунттың өзі қайтарылмастай жойылады. Осы браузердегі прогресс қалады.', '', 'Аккаунтты өшіру', async (v, b) => { const r = await this.api({ ...b, op: 'drop' }); if (!r.ok) return this.err(r.code); this.put(null); Modal.close(); route(); Toast.ok('Аккаунт өшірілді'); }); },
  wipe() { Store.reset(); try { ['ia:ai', 'ia:code', 'ia:py', 'ia:exam', 'ia:quiz', 'ia:teacher', ...Object.keys(localStorage).filter(k => k.startsWith('ide:'))].forEach(k => localStorage.removeItem(k)); } catch (e) { } if (window.PyPage) PyPage.S = null; if (window.AI) { AI.init(); AI.close(); } },
  async logout() {
    const r = this.a.out ? 'signed_out' : await this.sync(), bye = async () => { const A = this.a; clearTimeout(this.tm); this.tm = null; if (A && !A.out) await this.api({ op: 'logout', login: A.login, token: A.token }); this.put(null); this.wipe(); Modal.close(); location.hash = ''; route(); Toast.ok('Аккаунттан шықтың'); };
    Modal.open('Аккаунттан шығасың ба?', `<p>${r === 'ok' ? 'Прогресің аккаунтта сақталған. Осы браузердегі көшірмесі өшіріледі, қайта кіргенде бәрі қайтады.' : `<b>Соңғы өзгерістер серверге жіберілмеді:</b> ${U.esc(this.err(r))} Қазір шықсаң, олар жоғалады.`}</p><div class="row end"><button class="btn ghost" type="button" data-n>Болдырмау</button><button class="btn ${r === 'ok' ? '' : 'danger'}" type="button" data-y>Шығу</button></div>`, m => { m.querySelector('[data-n]').onclick = () => Modal.close(); m.querySelector('[data-y]').onclick = e => { e.currentTarget.disabled = true; bye(); }; });
  }
};
