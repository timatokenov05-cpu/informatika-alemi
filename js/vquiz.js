/* Видео барысындағы сұрақтар: белгіленген уақытта видео тоқтайды, астында сұрақ шығады, жауаптан кейін жалғасады.
   Уақыты мен сұрағы data/videos.js ішіндегі ask өрісінен алынады. Ол жоқ болса, сабақ қорынан үш сұрақ алынып, видеоның ұзақтығына қарай бөлінеді.
   Сұрақ видеоның үстін жаппайды: YouTube ойнатқыштың үстіне басқа нәрсе қоюға рұқсат бермейді, әрі телефонда астында оқу ыңғайлы. */
'use strict';
const VQ = {
  PARTS: [0.35, 0.65, 0.92], YT: 'https://www.youtube-nocookie.com',
  get on() { try { return localStorage.getItem('ia:vq') !== '0'; } catch (e) { return true; } },
  set on(v) { try { localStorage.setItem('ia:vq', v ? '1' : '0'); } catch (e) { } },
  // '2:15', '1:02:15' немесе 135 → секунд
  sec(t) { if (typeof t === 'number') return t; const m = String(t).trim().split(':').map(Number); return m.length > 3 || m.some(x => !(x >= 0)) ? NaN : m.reduce((a, x) => a * 60 + x, 0); },
  bank(id, n) { // алдымен көрмеген сұрақтар; реті конспекттегідей, сондықтан бастапқы тақырыптың сұрағы ерте шығады
    const r = Quiz.rng(); return lessonQuestions(id).map((q, i) => [q, i, seenN(q), r()]).filter(x => !x[0].t && !x[0].fig).sort((a, b) => a[2] - b[2] || a[3] - b[3]).slice(0, n).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  },
  plan(id) {
    const v = (window.VIDEOS || {})[id], own = (v && Array.isArray(v.ask) ? v.ask : []).map(x => Array.isArray(x) ? { t: VQ.sec(x[0]), q: x[1] && x[2] && [].concat(x[3] || []).length ? { q: x[1], right: [].concat(x[2]), wrong: [].concat(x[3]), why: x[4] || '', from: id } : null } : { t: VQ.sec(x), q: null }).filter(x => x.t > 0).sort((a, b) => a.t - b.t);
    if (own.length) { const B = VQ.bank(id, own.filter(x => !x.q).length); return own.map(x => ({ t: x.t, q: x.q || B.shift() })).filter(x => x.q); }
    return VQ.bank(id, VQ.PARTS.length).map((q, i) => ({ p: VQ.PARTS[i], q }));
  },

  /* Ойнатқышпен байланыс: екеуінің де play, pause, seek командасы бар, күйін cb арқылы береді: t — уақыты, d — ұзақтығы, st — 1 ойнап тұр, 0 бітті */
  youtube(f, cb) {
    const S = { t: 0, d: 0, st: -1 }, post = o => { if (f.contentWindow) f.contentWindow.postMessage(JSON.stringify(Object.assign({ id: 'ia', channel: 'widget' }, o)), VQ.YT); }, cmd = (func, args = []) => post({ event: 'command', func, args });
    let live = false, n = 0, iv;
    const on = e => {
      if (!f.isConnected) return off(); if (e.source !== f.contentWindow || e.origin !== VQ.YT) return;
      let m; try { m = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (x) { return; } live = true; const i = m && m.info; if (!i || typeof i !== 'object') return;
      if (i.duration > 0) S.d = i.duration; if (typeof i.currentTime === 'number') S.t = i.currentTime; if (typeof i.playerState === 'number') S.st = i.playerState; cb(S);
    }, off = () => { removeEventListener('message', on); clearInterval(iv); };
    addEventListener('message', on);
    f.addEventListener('load', () => { clearInterval(iv); live = false; n = 0; iv = setInterval(() => { if (!f.isConnected) return off(); if (live) return clearInterval(iv); if (++n > 40) { clearInterval(iv); return cb(null); } post({ event: 'listening' }); }, 400); });
    return { play: () => cmd('playVideo'), pause: () => cmd('pauseVideo'), seek: t => cmd('seekTo', [t, true]) };
  },
  file(v, cb) {
    const say = () => cb({ t: v.currentTime, d: v.duration || 0, st: v.ended ? 0 : v.paused ? 2 : 1 }); ['loadedmetadata', 'timeupdate', 'play', 'ended', 'seeked'].forEach(k => v.addEventListener(k, say));
    return { play: () => { const p = v.play(); if (p) p.catch(() => { }); }, pause: () => v.pause(), seek: t => { v.currentTime = t; } };
  },

  /* root — сабақтың видео бөлімі; make(cb) ойнатқышты қайтарады */
  attach(root, id, make) {
    const line = root.querySelector('.vask'), box = root.querySelector('.vq'), Q = VQ.plan(id); if (!line || !box || !Q.length) return;
    let P, S = { t: 0, d: 0, st: -1 }, cur = null, wait = null, again = 0;
    const note = t => { line.querySelector('span[data-n]').textContent = t; }, left = () => Q.filter(x => !x.done), due = () => left().filter(x => x.t <= S.t + 0.3 || S.st === 0);
    const info = () => { const L = left(); note(!VQ.on ? '' : !L.length ? `Видео сұрақтары: ${Q.filter(x => x.ok).length} / ${Q.length} дұрыс` : S.d ? `Тоқтайтын уақыты: ${L.map(x => fmtTime(x.t)).join(', ')}` : ''); };
    const show = () => root.querySelector('.video').scrollIntoView({ block: 'center', behavior: 'smooth' });
    const close = () => { cur = null; box.hidden = true; box.innerHTML = ''; info(); };
    const next = () => { const d = due()[0]; if (d) return ask(d); const end = S.st === 0; close(); if (!end) { P.play(); show(); } };
    const back = x => { const i = Q.indexOf(x), t = Math.max(0, i ? Q[i - 1].t : 0, x.t - 90); x.done = false; wait = { t, till: Date.now() + 6000 }; close(); P.seek(t); P.play(); show(); };
    const ask = x => {
      cur = x; P.pause(); again = Date.now(); if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => { });
      const it = Quiz.prep([Object.assign({}, x.q)], Quiz.rng())[0], multi = it.right.length > 1; let sel = [];
      box.hidden = false; box.innerHTML = `<div class="qz-top"><span>Видео сұрағы ${Q.indexOf(x) + 1} / ${Q.length}</span>${bar(Math.round(Q.filter(y => y.done).length / Q.length * 100))}</div><div class="qq" lang="kk">${U.esc(it.q)}</div>${Quiz.optsHTML(it, sel)}<div class="qfb" aria-live="polite"></div><div class="row vqb">${multi ? '<button class="btn" type="button" data-go disabled>Жауап беру</button>' : ''}<button class="btn small ghost" type="button" data-skip>Өткізіп жіберу</button></div>`;
      const B = [...box.querySelectorAll('.qopt')], go = box.querySelector('[data-go]'), fb = box.querySelector('.qfb');
      const commit = () => {
        const ok = Quiz.ok(it, sel), xp = Store.answer(it, ok, Quiz.said(it, sel)); x.done = true; x.ok = ok; box.querySelector('.vqb').remove();
        B.forEach(b => { b.disabled = true; const o = it.opts[+b.dataset.k]; if (it.right.includes(o)) b.classList.add('ok'); else if (sel.includes(o)) b.classList.add('bad'); });
        const more = due().length, end = S.st === 0;
        fb.className = 'qfb ' + (ok ? 'is-ok' : 'is-bad');
        fb.innerHTML = `<div><b>${ok ? 'Дұрыс!' : 'Қате'}${xp ? ` +${xp} XP` : ''}</b>${ok ? '' : `<p>Дұрыс жауап: <span class="okt" lang="kk">${U.esc(it.right.join('; '))}</span></p>`}${it.why ? `<p lang="kk">${U.esc(it.why)}</p>` : ''}<div class="row"><button class="btn small" type="button" data-next>${more ? 'Келесі сұрақ' : end ? 'Жабу' : 'Видеоны жалғастыру'}</button>${ok ? '' : '<button class="btn small ghost" type="button" data-back>Осы бөлікті қайта көру</button>'}</div></div>`;
        fb.querySelector('[data-next]').onclick = next; if (!ok) fb.querySelector('[data-back]').onclick = () => back(x);
        fb.querySelector('[data-next]').focus({ preventScroll: true }); if (fb.getBoundingClientRect().bottom > innerHeight - 70) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };
      B.forEach(b => { b.onclick = () => { const o = it.opts[+b.dataset.k]; if (!multi) { sel = [o]; return commit(); } sel = sel.includes(o) ? sel.filter(y => y !== o) : [...sel, o]; b.classList.toggle('picked', sel.includes(o)); b.setAttribute('aria-pressed', sel.includes(o)); go.disabled = !sel.length; }; });
      if (go) go.onclick = commit; box.querySelector('[data-skip]').onclick = () => { x.done = true; x.ok = false; next(); };
      box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); B[0].focus({ preventScroll: true });
    };
    const tick = s => {
      if (!s) return note('Бұл браузерде видео кезіндегі сұрақ іске қосылмады, сабақ соңындағы тесттен өт.');
      S = s; if (S.d && Q.some(x => x.t == null)) { Q.forEach(x => { x.t = Math.round(S.d * x.p); }); info(); }
      if (cur) { if (S.st === 1 && Date.now() - again > 700) { again = Date.now(); P.pause(); } return; }   // сұрақ ашық тұрғанда видео жүріп кетпейді
      if (wait) { if (Math.abs(S.t - wait.t) > 4 && Date.now() < wait.till) return; wait = null; }
      if (!VQ.on || !S.d || (S.st !== 1 && S.st !== 0)) return; const d = due()[0]; if (d) ask(d);
    };
    line.querySelector('input').onchange = e => { VQ.on = e.target.checked; if (!VQ.on && cur) { const end = S.st === 0; close(); if (!end) P.play(); } info(); };
    P = make(tick);
  },
  html: id => VQ.plan(id).length ? `<div class="vask"><label class="chk"><input type="checkbox" ${VQ.on ? 'checked' : ''}><span>Видео барысында сұрақ қою</span></label><span class="sub0" data-n aria-live="polite"></span></div><div class="quiz vq" hidden></div>` : ''
};
