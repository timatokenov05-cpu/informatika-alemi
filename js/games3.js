/* Ойындар: Роботты үйрет, Дизайн студиясы, Стартап қаласы */
'use strict';

/* ---------- 9. РОБОТТЫ ҮЙРЕТ ---------- */
GAMES.robot = {
  name: 'Роботты үйрет', icon: '🤖',
  story: 'Бит робот әлі ештеңе білмейді. Сен оған мысалдар көрсетіп, топтарға бөлуді үйретесің. Содан кейін ол өзі шешеді — бірақ кейде қателеседі!',
  goal: 'Мысалдарды дұрыс топқа бөліп роботты оқыт, кейін оның қатесін тап.',
  how: '1-кезең: карточканы оқып, дұрыс топ батырмасын бас. 2-кезең: робот жауаптарының ішінен қатесін тауып бас.',
  start(st, d, api) {
    const L = U.lvl(d, api.lv); const tr = U.shuffle(L.tr, api.r); const ts = U.shuffle(L.ts, api.r);
    const names = [L.a, L.b]; let i = 0; const mem = [];
    const phase1 = () => {
      if (i >= tr.length) return phase2();
      api.hud(`📚 ${i + 1}/${tr.length}`);
      const it = tr[i];
      st.innerHTML = `<div class="tr"><div class="task" style="width:100%;max-width:620px">1-кезең: Роботқа үйрет. Бұл мысал қай топқа жатады?</div>
        <div class="tcard">${U.esc(it[0])}</div>
        <div class="bins"><button class="bin a" data-b="0">${U.esc(names[0])}<small>А тобы</small></button><button class="bin b" data-b="1">${U.esc(names[1])}<small>Б тобы</small></button></div>
        <div class="mem" aria-label="Робот жадындағы мысалдар">${mem.map(m => `<span class="${m[1] ? 'b' : 'a'}">${U.esc(m[0])}</span>`).join('')}</div></div>`;
      let wrong = false;
      st.querySelectorAll('.bin').forEach(b => b.onclick = () => {
        if (+b.dataset.b === it[1]) { mem.push(it); api.good(st.querySelector('.tcard'), wrong ? 'Енді дұрыс!' : (it[2] ? '✓ ' + it[2] : undefined)); i++; setTimeout(phase1, wrong ? 400 : 900); st.querySelectorAll('.bin').forEach(x => x.disabled = true); }
        else if (!wrong) { wrong = true; b.classList.add('is-wrong'); api.bad(it[2] || 'Бұл мысал басқа топқа жатады.', st.querySelector('.tcard')); }
      });
    };
    const phase2 = () => {
      api.hud('🧪 Тексеру');
      const bad = Math.floor(api.r() * ts.length);
      const guess = ts.map((t, k) => k === bad ? 1 - t[1] : t[1]);
      st.innerHTML = `<div class="tr"><div class="task" style="width:100%;max-width:620px">2-кезең: Робот жаңа мысалдарды өзі топтады. Бір жауабы — қате! Қатесін тауып бас.</div>
        <div class="preds">${ts.map((t, k) => `<button class="pred" data-k="${k}"><span>${U.esc(t[0])}</span><em class="${guess[k] ? 'b' : 'a'}" style="background:${guess[k] ? '#ffe7b3' : '#cfe9ff'}">🤖 ${U.esc(names[guess[k]])}</em></button>`).join('')}</div></div>`;
      let found = false;
      st.querySelectorAll('.pred').forEach(b => b.onclick = () => {
        if (found) return; const k = +b.dataset.k;
        if (k === bad) { found = true; b.classList.add('is-right'); api.good(b, `Таптың! Бұл — «${names[ts[k][1]]}». ${ts[k][2] || ''}`); setTimeout(() => api.done(), 2400); }
        else { b.classList.add('is-wrong'); b.disabled = true; api.bad(`Бұл жерде робот дұрыс: «${names[ts[k][1]]}». ${ts[k][2] || ''}`, b); }
      });
    };
    phase1();
  }
};

/* ---------- 10. ДИЗАЙН СТУДИЯСЫ ---------- */
const SHAPES = {
  circle: '<circle cx="50" cy="50" r="40"/>', square: '<rect x="12" y="12" width="76" height="76" rx="6"/>', triangle: '<path d="M50 10L92 88H8z"/>',
  star: '<path d="M50 6l12 28 30 3-23 20 7 30-26-16-26 16 7-30L8 37l30-3z"/>', heart: '<path d="M50 88S10 62 10 36a20 20 0 0140-6 20 20 0 0140 6c0 26-40 52-40 52z"/>',
  cube: '<path d="M50 8l38 20v44L50 92 12 72V28z" opacity=".9"/><path d="M50 8l38 20-38 20-38-20z" fill="#fff" opacity=".35"/><path d="M50 48v44" stroke="#16305e" stroke-width="2"/>',
  cylinder: '<rect x="20" y="20" width="60" height="62"/><ellipse cx="50" cy="82" rx="30" ry="10"/><ellipse cx="50" cy="20" rx="30" ry="10" fill="#fff" opacity=".5"/>',
  cone: '<path d="M50 8L82 80H18z"/><ellipse cx="50" cy="80" rx="32" ry="10"/>',
  sphere: '<circle cx="50" cy="50" r="40"/><ellipse cx="38" cy="36" rx="12" ry="8" fill="#fff" opacity=".5"/>',
  house: '<path d="M50 10L90 46H80V90H20V46H10z"/><rect x="42" y="62" width="16" height="28" fill="#fff" opacity=".6"/>',
  bar: '<rect x="12" y="50" width="16" height="40"/><rect x="36" y="30" width="16" height="60"/><rect x="60" y="15" width="16" height="75"/><path d="M8 90h86" stroke="#16305e" stroke-width="3"/>',
  pie: '<circle cx="50" cy="50" r="40" opacity=".5"/><path d="M50 50V10a40 40 0 0134 60z"/>',
  line: '<path d="M8 80L30 60 50 66 70 34 92 18" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 92h88" stroke="#16305e" stroke-width="3"/>',
  dots: '<circle cx="20" cy="72" r="6"/><circle cx="34" cy="60" r="6"/><circle cx="48" cy="54" r="6"/><circle cx="62" cy="40" r="6"/><circle cx="78" cy="30" r="6"/><path d="M6 92h88" stroke="#16305e" stroke-width="3"/>',
  phone: '<rect x="28" y="6" width="44" height="88" rx="8"/><rect x="33" y="14" width="34" height="66" rx="3" fill="#fff" opacity=".7"/>',
  doc: '<path d="M22 6h40l18 18v70H22z"/><path d="M30 34h40M30 46h40M30 58h30" stroke="#fff" stroke-width="5"/>'
};
GAMES.design = {
  name: 'Дизайн студиясы', icon: '🎨',
  story: 'Сен — жас дизайнерсің! Студияға тапсырыстар келіп жатыр. Әр тапсырыс берушінің талабын мұқият оқып, ең лайықты шешімді таңда.',
  goal: 'Тапсырысқа сай пішінді, түсті және орналасуды таңда.',
  how: 'Әр қасиеттің нұсқасын бас — сол жақтағы кенепте нәтиже көрінеді. Барлық қасиет дұрыс болғанда жоба тапсырылады.',
  start(st, d, api) {
    const briefs = arr(U.lvl(d, api.lv)); let bi = 0;
    const show = () => {
      if (bi >= briefs.length) return api.done();
      const B = briefs[bi]; const ch = B.p.map(() => null); const done = B.p.map(() => false);
      api.hud(`🖌️ ${bi + 1}/${briefs.length}`);
      const render = () => {
        let bg = '#f7fbff', shape = B.shape || 'circle', fill = '#4fb3ff', font = 'inherit', align = 'center', chips = [];
        B.p.forEach((p, k) => { const o = ch[k] != null ? p[1][ch[k]] : null; if (!o) return; const v = o[3] || ''; if (v.startsWith('bg:')) bg = v.slice(3); else if (v.startsWith('#')) fill = v; else if (v.startsWith('shape:')) shape = v.slice(6); else if (v.startsWith('font:')) font = { serif: 'Georgia,serif', mono: 'ui-monospace,monospace', hand: '"Comic Sans MS","Segoe Print",cursive', sans: 'inherit' }[v.slice(5)]; else if (v.startsWith('align:')) align = v.slice(6); else chips.push(o[0]); });
        const cv = st.querySelector('.canvas');
        cv.style.background = bg; cv.style.alignItems = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';
        cv.innerHTML = `<svg viewBox="0 0 100 100" fill="${fill}" style="color:${fill}" aria-hidden="true">${SHAPES[shape] || SHAPES.circle}</svg><div class="cv-t" style="font-family:${font};text-align:${align}">${U.esc(B.title || 'Менің жобам')}</div><div class="cv-l">${chips.map(c => `<span>✓ ${U.esc(c)}</span>`).join('')}</div>`;
      };
      st.innerHTML = `<div class="task">📩 Тапсырыс: «${U.esc(B.b)}»</div><div class="ds"><div class="canvas"></div><div class="props">${B.p.map((p, k) => `<div class="prop" data-k="${k}"><h4>${U.esc(p[0])}</h4><div class="opts">${U.shuffle(p[1].map((o, j) => [o, j]), api.r).map(([o, j]) => `<button class="chip" data-j="${j}">${o[3] && o[3].startsWith('#') ? `<span class="sw8" style="background:${o[3]}"></span>` : o[3] && o[3].startsWith('bg:') ? `<span class="sw8" style="background:${o[3].slice(3)}"></span>` : ''}${U.esc(o[0])}</button>`).join('')}</div></div>`).join('')}</div></div>`;
      render();
      st.querySelectorAll('.prop').forEach(pe => pe.querySelectorAll('.chip').forEach(b => b.onclick = () => {
        const k = +pe.dataset.k, j = +b.dataset.j; if (done[k]) return; const o = B.p[k][1][j];
        ch[k] = j; render();
        if (o[1]) { done[k] = true; pe.classList.add('done'); b.classList.add('is-right'); pe.querySelectorAll('.chip').forEach(x => x.disabled = true); api.good(b, o[2] || 'Тапсырысқа сай!');
          if (done.every(Boolean)) { U.flash(st.querySelector('.canvas'), true); setTimeout(() => { bi++; show(); }, 1800); } }
        else { b.classList.add('is-wrong'); b.disabled = true; api.bad(o[2] || 'Бұл нұсқа тапсырысқа сай емес.', b); }
      }));
    };
    show();
  }
};

/* ---------- 11. СТАРТАП ҚАЛАСЫ ---------- */
GAMES.startup = {
  name: 'Стартап қаласы', icon: '🏙️',
  story: 'Сен — жаңа цифрлық қаланың жас басшысысың. Әр жағдаятта шешім қабылдайсың: дұрыс шешім қаланы өсіреді, қате шешім тұрғындарға зиян келтіреді.',
  goal: 'Әр жағдаятта ең дұрыс шешімді таңдап, қаланы дамыт.',
  how: 'Жағдаятты оқы да, бір шешімді бас. Көрсеткіштер мен қала ғимараттары сенің шешіміңе қарай өзгереді.',
  start(st, d, api) {
    const S = arr(U.lvl(d, api.lv)); let si = 0;
    const MET = { b: ['😊', 'Сенім'], s: ['🛡️', 'Қауіпсіздік'], d: ['💚', 'Денсаулық'], i: ['💡', 'Даму'], m: ['💰', 'Қаражат'] };
    const keys = d.meters || ['b', 's', 'd', 'i'];
    const val = {}; keys.forEach(k => val[k] = 50);
    const blds = []; const cols = ['#4fb3ff', '#4fd18b', '#ffd23f', '#ff9a3c', '#a98bff', '#ff8fb8', '#4fd6c8'];
    const draw = () => {
      if (si >= S.length) { const good = blds.filter(b => b.ok).length; return setTimeout(() => api.done(good === S.length ? 3 : good >= S.length - 1 ? 2 : 1), 300); }
      const [q, opts] = S[si];
      api.hud(`🏗️ ${si + 1}/${S.length}`);
      st.innerHTML = `<div class="city">${blds.map((b, k) => `<div class="bld" style="left:${4 + k * (90 / Math.max(6, S.length))}%;width:${70 / Math.max(6, S.length)}%;height:${b.ok ? b.h : 18}px;background-color:${b.ok ? b.c : '#c9d3de'}"></div>`).join('')}<div class="gr"></div></div>
        <div class="meters">${keys.map(k => `<div class="meter">${MET[k][0]} ${MET[k][1]}<i><b style="width:${val[k]}%;background:${val[k] < 35 ? '#ff9a3c' : '#4fd18b'}"></b></i></div>`).join('')}</div>
        <div class="task">📍 ${U.esc(q)}</div><div class="sit">${U.shuffle(opts.map((o, j) => [o, j]), api.r).map(([o, j]) => `<button class="chip" data-j="${j}">${U.esc(o[0])}</button>`).join('')}</div>`;
      st.querySelectorAll('.sit .chip').forEach(b => b.onclick = () => {
        const o = opts[+b.dataset.j]; const mk = o[3] && val[o[3]] != null ? o[3] : keys[si % keys.length];
        st.querySelectorAll('.sit .chip').forEach(x => x.disabled = true);
        if (o[1]) { val[mk] = Math.min(100, val[mk] + 18); blds.push({ ok: 1, h: 50 + Math.floor(api.r() * 70), c: cols[si % cols.length] }); b.classList.add('is-right'); api.good(b, o[2] || 'Дана шешім!'); }
        else { val[mk] = Math.max(5, val[mk] - 18); blds.push({ ok: 0 }); b.classList.add('is-wrong'); const best = opts.find(x => x[1]); st.querySelectorAll('.sit .chip').forEach(x => { if (opts[+x.dataset.j] === best) x.classList.add('is-right'); }); api.bad(o[2] || 'Бұл шешім қалаға зиян.', b); }
        setTimeout(() => { si++; draw(); }, o[1] ? 1800 : 3200);
      });
    };
    draw();
  }
};
