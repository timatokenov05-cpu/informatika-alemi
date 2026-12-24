/* Интерактивті практика: 9 тренажёр. Тапсырмалар data/tasks.js файлынан алынады немесе жаңадан құрастырылады */
'use strict';
const ALPHA = 'АӘБВГҒДЕЁЖЗИЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЩЪЫІЬЭЮЯ';
const WORDS = ['БАЛА', 'КІТАП', 'РОБОТ', 'ҚАЛА', 'АЛМА', 'ТАУ', 'ДОС', 'КОД', 'БИТ', 'ЖЕЛІ', 'ФАЙЛ', 'ДЕРЕК', 'САН', 'ДАЛА', 'ОЙЫН', 'БІЛІМ', 'СУРЕТ', 'ДӘПТЕР'];
const LATIN = ['HI', 'BIT', 'CODE', 'DATA', 'WEB', 'CPU', 'RAM', 'NET'];
const caesar = (w, k, A = ALPHA) => [...w].map(c => A.includes(c) ? A[(A.indexOf(c) + k + A.length * 9) % A.length] : c).join('');
const clean = s => String(s).toUpperCase().replace(/\s+/g, '');

/* ---------- Кесте формулаларын есептеу ---------- */
const Formula = {
  FN: { СУММ: 'SUM', СРЗНАЧ: 'AVERAGE', МИН: 'MIN', МАКС: 'MAX', СЧЁТ: 'COUNT', СЧЕТ: 'COUNT', СЧЁТЕСЛИ: 'COUNTIF', СЧЕТЕСЛИ: 'COUNTIF', СУММЕСЛИ: 'SUMIF', ЕСЛИ: 'IF', И: 'AND', ИЛИ: 'OR', ОКРУГЛ: 'ROUND' },
  tokens(src, comma) { // comma: 'dec' — ондық үтір, 'sep' — аргумент бөлгіш
    const num = comma === 'dec' ? /^\d+(?:[.,]\d+)?/ : /^\d+(?:\.\d+)?/, out = []; let s = src.trim().replace(/^=/, '');
    while (s) {
      let m;
      if ((m = s.match(/^\s+/))) { }
      else if ((m = s.match(num))) out.push(['n', parseFloat(m[0].replace(',', '.'))]);
      else if ((m = s.match(/^["“”«]([^"“”»]*)["“”»]/))) out.push(['s', m[1]]);
      else if ((m = s.match(/^\$?[A-Za-zАВСЕавсе]\$?\d+/)) && !/^[\p{L}]/u.test(s.slice(m[0].length))) out.push(['c', m[0].toUpperCase().replace(/\$/g, '').replace(/[АВСЕ]/, c => ({ А: 'A', В: 'B', С: 'C', Е: 'E' }[c]))]);
      else if ((m = s.match(/^[\p{L}]+/u))) { const w = m[0].toUpperCase(); out.push(['f', this.FN[w] || w]); }
      else if ((m = s.match(/^(<=|>=|<>|[-+*/^=<>():;,%])/))) out.push(['o', m[0] === ',' ? ';' : m[0]]);
      else throw new Error('таңба');
      s = s.slice(m[0].length);
    }
    return out;
  },
  calc(src, grid, comma) {
    const T = this.tokens(src, comma); let i = 0;
    const pk = v => T[i] && T[i][0] === 'o' && T[i][1] === v, eat = v => { if (!pk(v)) throw new Error('күтілген ' + v); i++; };
    const cell = c => { const v = (grid[+c.slice(1) - 1] || [])[c.charCodeAt(0) - 65]; return v === undefined ? '' : v; };
    const N = v => { if (Array.isArray(v)) throw new Error('диапазон'); if (v === '') return 0; if (typeof v === 'boolean') return +v; if (typeof v !== 'number') throw new Error('мәтін'); return v; };
    const nums = a => a.flat().filter(v => typeof v === 'number');
    const crit = c => { const m = String(c).match(/^(<=|>=|<>|=|<|>)(.*)$/); if (!m) return v => v === c || String(v).toLowerCase() === String(c).toLowerCase(); const x = isNaN(m[2]) ? m[2] : +m[2]; return v => this.cmp(v, m[1], x); };
    const F = {
      SUM: a => nums(a).reduce((x, y) => x + y, 0), AVERAGE: a => { const n = nums(a); if (!n.length) throw new Error('0'); return n.reduce((x, y) => x + y, 0) / n.length; },
      MIN: a => Math.min(...nums(a)), MAX: a => Math.max(...nums(a)), COUNT: a => nums(a).length, COUNTIF: ([r, c]) => [r].flat().filter(crit(c)).length,
      SUMIF: ([r, c, q]) => { const f = crit(c), Q = [q === undefined ? r : q].flat(); return [r].flat().reduce((s, v, k) => s + (f(v) ? N(Q[k]) : 0), 0); },
      IF: ([c, a, b]) => c ? a : b === undefined ? false : b, AND: a => a.flat().every(Boolean), OR: a => a.flat().some(Boolean), ROUND: ([v, d]) => { const k = 10 ** N(d === undefined ? 0 : d); return Math.round(N(v) * k + 1e-9) / k; }
    };
    const atom = () => {
      const t = T[i]; if (!t) throw new Error('соңы');
      if (t[0] === 'n') { i++; let v = t[1]; while (pk('%')) { i++; v /= 100; } return v; }
      if (t[0] === 's') { i++; return t[1]; }
      if (t[0] === 'c') { i++; if (pk(':')) { i++; const b = T[i]; if (!b || b[0] !== 'c') throw new Error('диапазон'); i++; const out = [], [c1, c2] = [t[1], b[1]].map(x => [x.charCodeAt(0), +x.slice(1)]); for (let r = c1[1]; r <= c2[1]; r++) for (let c = c1[0]; c <= c2[0]; c++) out.push(cell(String.fromCharCode(c) + r)); return out; } return cell(t[1]); }
      if (t[0] === 'f') { i++; if (t[1] === 'TRUE' || t[1] === 'FALSE') return t[1] === 'TRUE'; if (!F[t[1]]) throw new Error('функция'); eat('('); const a = []; if (!pk(')')) { a.push(expr()); while (pk(';')) { i++; a.push(expr()); } } eat(')'); return F[t[1]](a); }
      if (pk('(')) { i++; const v = expr(); eat(')'); return v; }
      if (pk('-')) { i++; return -N(atom()); } if (pk('+')) { i++; return N(atom()); }
      throw new Error('таңба');
    };
    const pow = () => { let v = atom(); while (pk('^')) { i++; v = N(v) ** N(atom()); } return v; };
    const mul = () => { let v = pow(); while (pk('*') || pk('/')) { const o = T[i++][1], b = N(pow()); if (o === '/' && !b) throw new Error('0'); v = o === '*' ? N(v) * b : N(v) / b; } return v; };
    const add = () => { let v = mul(); while (pk('+') || pk('-')) { const o = T[i++][1], b = N(mul()); v = o === '+' ? N(v) + b : N(v) - b; } return v; };
    const expr = () => { let v = add(); while (T[i] && T[i][0] === 'o' && /^(<=|>=|<>|=|<|>)$/.test(T[i][1])) { const o = T[i++][1]; v = this.cmp(v, o, add()); } return v; };
    const v = expr(); if (i < T.length) throw new Error('артық'); if (Array.isArray(v)) throw new Error('диапазон'); return v;
  },
  cmp(a, o, b) { if (Array.isArray(a) || Array.isArray(b)) throw new Error('диапазон'); if (typeof a === 'string' && a !== '') a = a.toLowerCase(); if (typeof b === 'string') b = b.toLowerCase(); return o === '=' ? a === b : o === '<>' ? a !== b : typeof a !== typeof b ? false : o === '<' ? a < b : o === '>' ? a > b : o === '<=' ? a <= b : a >= b; },
  // Екі формула бірдей ме: бастапқы кестеде де, сандары өзгертілген кестелерде де нәтиже сәйкес болуы керек
  equal(user, right, grid) {
    const vary = k => grid.map((r, y) => r.map((v, x) => typeof v === 'number' && y ? Math.max(0, v + ((x * 7 + y * 5 + k * 11) % 23) - 11) : v));
    const grids = [grid, ...[1, 2, 3, 4, 5].map(vary)];
    // Шекаралық мәндер: формуладағы әр санды әр ұяшыққа қойып көреміз (>= пен > айырмасы осында көрінеді)
    for (const [, n] of this.tokens(right, 'dec').filter(t => t[0] === 'n')) grid.forEach((r, y) => r.forEach((v, x) => { if (y && typeof v === 'number') for (const d of [-1, 0, 1]) grids.push(grid.map((R, Y) => R.map((q, X) => Y === y && X === x ? n + d : q))); }));
    for (const mode of ['dec', 'sep']) { try { if (grids.every(g => { const a = this.calc(user, g, mode), b = this.calc(right, g, 'dec'); return typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-6 : a === b; })) return true; } catch (e) { } }
    return false;
  }
};

/* Нұсқа таңдау: бір жауапты батырмалар */
const choose = (opts, right, tip) => ({
  html: `<div class="qopts" lang="kk">${opts.map((o, k) => `<button class="qopt" type="button" data-k="${k}"><b>${'ABCDEF'[k]}</b><span>${U.esc(o)}</span></button>`).join('')}</div>`,
  bind(root, api) {
    let s = null; const B = [...root.querySelectorAll('.qopt')];
    B.forEach(b => b.onclick = () => { B.forEach(x => x.classList.toggle('picked', x === b)); s = opts[+b.dataset.k]; api.ready(true); });
    api.check(() => { B.forEach(b => { b.disabled = true; const o = opts[+b.dataset.k]; if (o === right) b.classList.add('ok'); else if (o === s) b.classList.add('bad'); if (tip) b.lastElementChild.insertAdjacentHTML('beforeend', `<small>${U.esc(tip(o))}</small>`); }); return s === right; });
  }
});
const typed = (right, o = {}) => ({
  html: `<label class="tinp"><span class="sr">Жауабың</span><input type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" ${o.num ? 'inputmode="numeric"' : ''} placeholder="${o.ph || 'Жауабың'}"></label>`,
  bind(root, api) { const i = root.querySelector('input'); i.oninput = () => api.ready(!!i.value.trim()); i.onkeydown = e => { if (e.key === 'Enter' && i.value.trim()) api.go(); }; api.check(() => { i.disabled = true; const f = o.norm || clean, ok = f(i.value) === f(right); i.classList.add(ok ? 'ok' : 'bad'); return ok; }); if (matchMedia('(hover:hover)').matches) i.focus({ preventScroll: true }); }
});
// Қордан тапсырма таңдау: жас тобы, әлем және деңгей бойынша; шешілмегендері алдымен шығады
const bankList = (type, c) => {
  const T = window.TASKS[type].map((x, i) => Object.assign({ i }, x)); let L = T.filter(x => x.b === c.b);
  if (c.w) { const W = T.filter(x => x.w === c.w && x.b <= c.b).sort((a, b) => b.b - a.b); if (W.length) L = W; }
  const same = L.filter(x => x.lv === c.lv); if (same.length) L = same.length < 3 ? [...same, ...L.filter(x => x.lv !== c.lv)] : same;
  const P = (Store.s.prac[type] || {}).s || {}, done = x => Object.keys(P).some(k => k.startsWith(x.i + '~')) ? 1 : 0;
  return U.shuffle(L, U.rng(c.seed0)).sort((a, b) => done(a) - done(b));
};
const bank = (type, c) => c.idx != null ? Object.assign({ i: c.idx }, window.TASKS[type][c.idx]) : (c.list = c.list || bankList(type, c))[c.k % c.list.length];

const SHAPE = { st: 'Басы немесе соңы', io: 'Енгізу мен шығару', act: 'Амал', if: 'Шарт' };
const TRAIN = {
  devices: { name: 'Жұбын тап', icon: 'gear', about: 'Құрылғыны қызметімен сәйкестендір', make(c) {
    const T = window.TASKS.devices, n = { e: 4, m: 5, h: 6 }[c.lv]; let L = T.filter(x => x.b === c.b && (!c.w || x.w === c.w));
    if (c.w && L.length < n) L = T.filter(x => x.w === c.w && x.b <= c.b);
    const set = U.shuffle(L, c.r).slice(0, n).map(x => x.p), R = U.shuffle(set.map(p => p[2]), c.r);
    return { id: U.hash(set.map(p => p[1]).sort().join()).toString(36), q: 'Құрылғыны қызметімен сәйкестендір.', right: set.map(p => `${p[1]} — ${p[2].toLowerCase()}`).join('; '), why: '',
      html: `<div class="pairs" lang="kk"><div>${set.map((p, i) => `<button type="button" class="pr l" data-l="${i}"><i></i><span aria-hidden="true">${p[0]}</span><em>${U.esc(p[1])}</em></button>`).join('')}</div><div>${R.map((t, i) => `<button type="button" class="pr r" data-r="${i}"><i></i>${U.esc(t)}</button>`).join('')}</div></div>`,
      bind(root, api) {
        const m = {}; let cur = 0; const l = [...root.querySelectorAll('.l')], r = [...root.querySelectorAll('.r')];
        const draw = () => { l.forEach((b, i) => { b.classList.toggle('cur', i === cur); b.classList.toggle('set', m[i] != null); b.firstElementChild.textContent = i + 1; }); r.forEach((b, j) => { const i = Object.keys(m).find(k => m[k] === j); b.classList.toggle('set', i != null); b.firstElementChild.textContent = i != null ? +i + 1 : ''; }); api.ready(Object.keys(m).length === set.length); };
        l.forEach((b, i) => b.onclick = () => { cur = i; draw(); });
        r.forEach((b, j) => b.onclick = () => { for (const k in m) if (m[k] === j) delete m[k]; m[cur] = j; const nx = set.findIndex((_, i) => m[i] == null); if (nx >= 0) cur = nx; draw(); });
        draw();
        api.check(() => { let ok = true; l.forEach((b, i) => { const good = R[m[i]] === set[i][2]; if (!good) ok = false; b.disabled = true; b.classList.remove('cur'); b.classList.add(good ? 'ok' : 'bad'); r[m[i]].classList.add(good ? 'ok' : 'bad'); }); r.forEach(b => b.disabled = true); return ok; });
      } };
  } },
  order: { bank: true, name: 'Қадамдар реті', icon: 'list', about: 'Алгоритм қадамдарын ретімен орналастыр', make(c) {
    const x = bank('order', c), extra = c.lv === 'h' ? U.pick(c.r, U.pick(c.r, window.TASKS.order.filter(o => o.t !== x.t && o.b === x.b)).s.filter(z => !x.s.includes(z))) : null;
    const fixed = c.lv === 'e' ? 1 : 0; let sh = U.shuffle(x.s.slice(fixed), c.r); if (sh.every((v, i) => v === x.s[i + fixed])) sh.reverse(); if (extra) sh = U.shuffle([...sh, extra], c.r);
    return { id: x.i + '~' + c.lv, idx: x.i, q: `«${x.t}» алгоритмінің қадамдарын ретімен бас.${extra ? ' Бір қадам артық, оны таңдама.' : ''}`, right: x.s.map((t, i) => `${i + 1}) ${t}`).join('; '), why: x.why,
      html: `<div class="ord" lang="kk">${fixed ? `<div class="os set fix"><i>1</i>${U.esc(x.s[0])}</div>` : ''}${sh.map((t, i) => `<button type="button" class="os" data-i="${i}"><i></i>${U.esc(t)}</button>`).join('')}</div>`,
      bind(root, api) {
        const seq = [], B = [...root.querySelectorAll('button.os')], need = x.s.length - fixed;
        B.forEach((b, i) => b.onclick = () => { const k = seq.indexOf(i); if (k >= 0) seq.splice(k, 1); else if (seq.length < need) seq.push(i); B.forEach((z, j) => { const p = seq.indexOf(j); z.classList.toggle('set', p >= 0); z.firstElementChild.textContent = p >= 0 ? p + 1 + fixed : ''; }); api.ready(seq.length === need); });
        api.check(() => { B.forEach((b, i) => { b.disabled = true; const p = seq.indexOf(i); if (p >= 0) b.classList.add(sh[i] === x.s[p + fixed] ? 'ok' : 'bad'); }); return seq.every((i, p) => sh[i] === x.s[p + fixed]); });
      } };
  } },
  flow: { bank: true, name: 'Блок-схема', icon: 'planet', about: 'Сызбадағы бос блоктарды толтыр', make(c) {
    const x = bank('flow', c), all = [];
    const walk = L => L.forEach(n => { if (n[0] !== 'st' && n[0] !== 'en') all.push(n); if (n[2]) walk(n[2]); if (n[3]) walk(n[3]); }); walk(x.n);
    const cnt = Math.min(all.length, { e: 2, m: 3, h: all.length }[c.lv]), hide = new Set(U.shuffle(all, c.r).slice(0, cnt)), slots = all.filter(n => hide.has(n));
    const pal = U.shuffle([...slots.map(n => n[1]), ...x.x], c.r); let si = 0;
    const node = n => { const k = n[0] === 'loop' ? 'if' : n[0], h = hide.has(n); return h ? `<button type="button" class="fb f-${k} slot" data-s="${si++}" aria-label="Бос блок: ${SHAPE[k]}"><span>?</span></button>` : `<div class="fb f-${k === 'en' ? 'st' : k}"><span>${U.esc(n[1])}</span></div>`; };
    const seq = L => L.map(n => n[0] === 'if' ? `<div class="fif">${node(n)}<div class="fbr"><div><em>иә</em>${seq(n[2])}</div><div><em>жоқ</em>${seq(n[3])}</div></div></div>` : n[0] === 'loop' ? `<div class="flp">${node(n)}<div class="flb"><em>иә</em>${seq(n[2])}<small>шартқа қайту ↑</small></div><em class="no">жоқ</em></div>` : node(n)).join('');
    return { id: x.i + '~' + c.lv, idx: x.i, q: x.t, right: slots.map(n => n[1]).join(' → '), why: 'Сопақ — басы мен соңы, параллелограмм — енгізу мен шығару, тіктөртбұрыш — амал, ромб — шарт.',
      html: `<div class="flow2"><div class="flowc" lang="kk">${seq(x.n)}</div><div class="fpal"><p class="sub">Бос блокты таңдап, сәйкес карточканы бас</p><div lang="kk">${pal.map((t, i) => `<button type="button" class="fcard" data-p="${i}">${U.esc(t)}</button>`).join('')}</div></div></div>`,
      bind(root, api) {
        const S = [...root.querySelectorAll('.slot')], P = [...root.querySelectorAll('.fcard')], v = S.map(() => null); let cur = 0;
        const draw = () => { S.forEach((b, i) => { b.classList.toggle('cur', i === cur); b.classList.toggle('set', v[i] != null); b.firstElementChild.textContent = v[i] == null ? '?' : pal[v[i]]; }); P.forEach((b, i) => { b.disabled = v.includes(i); }); api.ready(v.every(z => z != null)); };
        S.forEach((b, i) => b.onclick = () => { cur = i; v[i] = null; draw(); });
        P.forEach((b, i) => b.onclick = () => { if (v[cur] != null && v.includes(null)) cur = v.indexOf(null); v[cur] = i; const n = v.indexOf(null); if (n >= 0) cur = n; draw(); });
        draw();
        api.check(() => { let ok = true; S.forEach((b, i) => { const g = pal[v[i]] === slots[i][1]; if (!g) ok = false; b.disabled = true; b.classList.remove('cur'); b.classList.add(g ? 'ok' : 'bad'); }); P.forEach(b => b.disabled = true); return ok; });
      } };
  } },
  code: { name: 'Кодтау', icon: 'lock', about: 'Хабарды шифрла немесе шифрын аш', make(c) {
    const w = U.pick(c.r, WORDS), k = U.ri(c.r, 2, 5), la = U.pick(c.r, LATIN), kind = `${c.b}${c.lv}`;
    const table = (p, f) => `<div class="abc" lang="kk">${p.map(x => `<span><b>${x}</b>${f(x)}</span>`).join('')}</div>`, A = [...ALPHA];
    const mk = (q, right, why, extra = '') => Object.assign({ id: U.hash(q).toString(36), q, right, why }, typed(right), { html: extra + typed(right).html });
    if (kind === '1e') return mk(`Әр сан — әріптің алфавиттегі орны. Сөзді оқы: ${[...w].map(x => A.indexOf(x) + 1).join(' – ')}`, w, `Кесте бойынша әр санды әріпке ауыстырамыз: ${w}.`, table(A, x => A.indexOf(x) + 1));
    if (kind === '1m') return mk(`Әр әріп алфавитте бір орын алға жылжытылған: ${caesar(w, 1)}. Бастапқы сөзді тап.`, w, `Әр әріпті бір орын артқа жылжытамыз: ${w}.`, table(A, () => ''));
    if (kind === '1h') { const s = [...new Set([...w, ...U.shuffle(A, c.r).slice(0, 12)])].slice(0, 8), S = U.shuffle(s, c.r), cd = x => S.indexOf(x).toString(2).padStart(3, '0'); return mk(`Әр әріп 3 битпен кодталған. Сөзді оқы: ${[...w].map(cd).join(' ')}`, w, `Әр үш битті кестеден іздейміз: ${w}.`, table(S, cd)); }
    if (kind === '2e') return mk(`Цезарь шифры, жылжыту ${k}. Хабарды аш: ${caesar(w, k)}`, w, `Әр әріпті ${k} орын артқа жылжытамыз: ${w}.`, table(A, () => ''));
    if (kind === '2m') return mk(`«${w}» сөзін Цезарь шифрымен ${k} орын алға жылжытып шифрла.`, caesar(w, k), `Әр әріпті ${k} орын алға жылжытамыз: ${caesar(w, k)}.`, table(A, () => ''));
    if (kind === '2h') { const L = U.shuffle([...'ABCD'], c.r).slice(0, 3), n = L.map(() => U.ri(c.r, 2, 6)); return mk(`RLE тәсілімен сық (сан, сосын әріп): ${L.map((x, i) => x.repeat(n[i])).join('')}`, L.map((x, i) => n[i] + x).join(''), 'Қатар тұрған бірдей әріптердің санын жазып, әріпті бір рет қалдырамыз.'); }
    if (kind === '3e') return mk(`ASCII-де A = 65, B = 66, … Z = 90. Мәтінді оқы: ${[...la].map(x => x.charCodeAt(0)).join(' ')}`, la, `Кодтан 64-ті азайтсақ, әріптің орны шығады: ${la}.`);
    if (kind === '3m') { const a = U.ri(c.r, 1, 15), b = U.ri(c.r, 1, 15), f = x => x.toString(2).padStart(4, '0'); return mk(`XOR шифры: хабар ${f(a)}, кілт ${f(b)}. Шифрланған 4 битті жаз.`, f(a ^ b), `Биттер әртүрлі болса 1, бірдей болса 0: ${f(a)} ⊕ ${f(b)} = ${f(a ^ b)}.`); }
    const l2 = la.slice(0, 3); return mk(`ASCII коды екілік жүйеде (A = 01000001). Мәтінді оқы: ${[...l2].map(x => x.charCodeAt(0).toString(2).padStart(8, '0')).join(' ')}`, l2, `Соңғы 5 бит әріптің алфавиттегі орнын береді: ${l2}.`);
  } },
  bin: { name: 'Екілік жүйе', icon: 'bolt', about: 'Сандарды аудар, биттерді қос', make(c) {
    const kind = `${c.b}${c.lv}`, R = (a, b) => U.ri(c.r, a, b), sum = v => v.toString(2).split('').map((x, i, a) => x === '1' ? 2 ** (a.length - 1 - i) : 0).filter(Boolean).join(' + ');
    const lamps = (v, n) => ({ id: 'l' + v, q: `Биттерді қосып, ${v} санын жина.`, right: v.toString(2).padStart(n, '0'), why: `${v} = ${sum(v)}`,
      html: `<div class="bits">${Array.from({ length: n }, (_, i) => `<button type="button" class="bit" aria-pressed="false"><b>0</b><small>${2 ** (n - 1 - i)}</small></button>`).join('')}</div><p class="bsum">Қосынды: <b>0</b></p>`,
      bind(root, api) { const B = [...root.querySelectorAll('.bit')], val = () => B.reduce((s, b, i) => s + (b.getAttribute('aria-pressed') === 'true' ? 2 ** (n - 1 - i) : 0), 0); B.forEach(b => b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.firstElementChild.textContent = +on; root.querySelector('.bsum b').textContent = val(); api.ready(true); }); api.check(() => { B.forEach(b => b.disabled = true); return val() === v; }); } });
    const num = (id, q, right, why) => Object.assign({ id, q, right: String(right), why }, typed(String(right), { norm: s => clean(s).replace(/^0+(?=.)/, ''), num: /^\d+$/.test(right) }));
    if (kind === '1e') return lamps(R(1, 15), 4); if (kind === '1h') return lamps(R(16, 31), 5);
    if (kind === '1m') { const v = R(3, 15); return num('d' + v, `Екілік ${v.toString(2)} саны ондық жүйеде қанша?`, v, `${sum(v)} = ${v}`); }
    if (kind === '2e') { const v = R(16, 63); return num('d' + v, `Екілік ${v.toString(2)} санын ондық жүйеге аудар.`, v, `${sum(v)} = ${v}`); }
    if (kind === '2m') { const v = R(17, 63); return num('b' + v, `Ондық ${v} санын екілік жүйеге аудар.`, v.toString(2), `${v} = ${sum(v)}, яғни ${v.toString(2)}`); }
    if (kind === '2h') { const a = R(5, 15), b = R(3, 15); return num(`a${a}+${b}`, `Екілік жүйеде қос: ${a.toString(2)} + ${b.toString(2)}`, (a + b).toString(2), `${a} + ${b} = ${a + b}, екілік жүйеде ${(a + b).toString(2)}. Есіңде болсын: 1 + 1 = 10.`); }
    if (kind === '3e') { const v = R(65, 255); return num('b' + v, `Ондық ${v} санын екілік жүйеге аудар.`, v.toString(2), `${v} = ${sum(v)}`); }
    if (kind === '3m') { const v = R(20, 255); return c.r() < 0.5 ? num('x' + v, `Екілік ${v.toString(2).padStart(8, '0')} санын он алтылық жүйеге аудар.`, v.toString(16).toUpperCase(), `Төрт-төрттен бөлеміз: ${v.toString(2).padStart(8, '0').replace(/(.{4})(.{4})/, '$1 | $2')} = ${v.toString(16).toUpperCase()}`) : num('h' + v, `Он алтылық ${v.toString(16).toUpperCase()} санын ондық жүйеге аудар.`, v, `${Math.floor(v / 16)} · 16 + ${v % 16} = ${v}`); }
    const a = R(20, 60), b = R(5, 19); return num(`s${a}-${b}`, `Екілік жүйеде азайт: ${a.toString(2)} − ${b.toString(2)}`, (a - b).toString(2), `${a} − ${b} = ${a - b}, екілік жүйеде ${(a - b).toString(2)}`);
  } },
  pybug: { bank: true, name: 'Python кодындағы қате', icon: 'code', about: 'Қатесі бар жолды тауып, түзет', make(c) {
    const x = bank('pybug', c), O = U.shuffle([x.fix, ...x.no], c.r);
    return { id: x.i + '~', idx: x.i, q: 'Қатесі бар жолды тап.', right: `${x.bad + 1}-жол: ${x.fix.trim()}`, why: x.why,
      html: `<div class="cl">${x.c.map((t, i) => `<button type="button" class="cline" data-i="${i}" ${t ? '' : 'disabled'}><i>${i + 1}</i><code>${U.esc(t) || ' '}</code></button>`).join('')}</div><div class="fixes" hidden><p><b lang="kk">Дұрыс нұсқасын таңда</b></p>${O.map((t, i) => `<button type="button" class="qopt" data-k="${i}"><b>${'ABC'[i]}</b><span><code>${U.esc(t.trim())}</code></span></button>`).join('')}</div>`,
      bind(root, api) {
        let ln = null, fx = null, st = 0; const L = [...root.querySelectorAll('.cline')], F = [...root.querySelectorAll('.qopt')];
        L.forEach(b => b.onclick = () => { if (st) return; ln = +b.dataset.i; L.forEach(z => z.classList.toggle('picked', z === b)); api.ready(true); });
        F.forEach(b => b.onclick = () => { fx = O[+b.dataset.k]; F.forEach(z => z.classList.toggle('picked', z === b)); api.ready(true); });
        api.check(() => {
          if (!st) { if (ln !== x.bad) { L[ln].classList.add('bad'); L[x.bad].classList.add('ok'); L.forEach(b => b.disabled = true); return false; } st = 1; L.forEach(b => b.disabled = true); L[ln].classList.add('ok'); root.querySelector('.fixes').hidden = false; api.ready(false); return null; }
          F.forEach(b => { b.disabled = true; const o = O[+b.dataset.k]; if (o === x.fix) b.classList.add('ok'); else if (o === fx) b.classList.add('bad'); }); return fx === x.fix;
        });
      } };
  } },
  excel: { bank: true, name: 'Кесте формулалары', icon: 'chart', about: 'Excel формуласын толықтыр', make(c) {
    const x = bank('excel', c), W = Math.max(...x.r.map(r => r.length)), [a, b] = x.f.split('__');
    return { id: x.i + '~', idx: x.i, q: x.q, right: x.a, why: x.why,
      html: `<div class="scroll"><table class="xl" lang="kk"><thead><tr><th></th>${Array.from({ length: W }, (_, i) => `<th>${'ABCDEFG'[i]}</th>`).join('')}</tr></thead><tbody>${x.r.map((r, y) => `<tr><th>${y + 1}</th>${Array.from({ length: W }, (_, i) => `<td class="${typeof r[i] === 'number' ? 'n' : ''}">${U.esc(r[i] == null ? '' : r[i])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
        <label class="fx"><i>fx</i><code>${U.esc(a)}</code><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Формуланың жетіспейтін бөлігі" placeholder="…"><code>${U.esc(b)}</code></label><p class="sub">Функция атын ағылшынша да (SUM), орысша да (СУММ) жазуға болады.</p>`,
      bind(root, api) {
        const i = root.querySelector('input'); i.oninput = () => api.ready(!!i.value.trim()); i.onkeydown = e => { if (e.key === 'Enter' && i.value.trim()) api.go(); };
        api.check(() => { const v = i.value.trim(); i.disabled = true; const nrm = s => s.toUpperCase().replace(/\s/g, '').replace(/[АВСЕ]/g, q => ({ А: 'A', В: 'B', С: 'C', Е: 'E' }[q])); const ok = x.strict ? nrm(v) === nrm(x.strict) : Formula.equal(a + v + b, x.a, x.r); i.classList.add(ok ? 'ok' : 'bad'); return ok; });
      } };
  } },
  logic: { name: 'Логика', icon: 'target', about: 'Жұмбақтар, шарттар және ақиқат кестелері', make(c) {
    if (c.b === 1 || c.lv === 'e' || (c.lv === 'm' && c.k % 2 === 0)) {
      const x = bank('logic', c), [q, a, no, why] = x.q; return Object.assign({ id: x.i + '~', idx: x.i, q, right: a, why }, choose(U.shuffle([a, ...no], c.r), a));
    }
    const ops = c.b === 2 ? { and: 'and', or: 'or', not: 'not ', T: 'True', F: 'False' } : { and: '∧', or: '∨', not: '¬', T: '1', F: '0' }, v = ['A', 'B'], n1 = c.r() < 0.5, n2 = c.r() < 0.6, o = c.r() < 0.5 ? 'and' : 'or', out = c.r() < 0.4;
    const nm = i => c.b === 2 ? v[i].toLowerCase() : v[i]; let ex = `${n1 ? ops.not : ''}${nm(0)} ${ops[o]} ${n2 ? ops.not : ''}${nm(1)}`; if (out) ex = `${ops.not}(${ex})`;
    const f = (a, b) => { a = n1 ? !a : a; b = n2 ? !b : b; const z = o === 'and' ? a && b : a || b; return out ? !z : z; }, rows = [[0, 0], [0, 1], [1, 0], [1, 1]], t = x => x ? ops.T : ops.F;
    return { id: 't' + ex, q: `Ақиқат кестесін толтыр: F = ${ex}. Ұяшықты басып, мәнін өзгерт.`, right: rows.map(([a, b]) => t(f(a, b))).join(', '), why: `${o === 'and' ? 'ЖӘНЕ екеуі де ақиқат болғанда ғана ақиқат.' : 'НЕМЕСЕ кемінде біреуі ақиқат болса, ақиқат.'}${n1 || n2 || out ? ' ЕМЕС мәнді керісінше ауыстырады.' : ''}`,
      html: `<table class="tt2"><thead><tr><th>${nm(0)}</th><th>${nm(1)}</th><th>F</th></tr></thead><tbody>${rows.map(([a, b]) => `<tr><td>${t(a)}</td><td>${t(b)}</td><td><button type="button" class="tcell">?</button></td></tr>`).join('')}</tbody></table>`,
      bind(root, api) { const B = [...root.querySelectorAll('.tcell')], val = B.map(() => null); B.forEach((b, i) => b.onclick = () => { val[i] = val[i] === null ? true : !val[i]; b.textContent = t(val[i]); b.classList.toggle('on', val[i]); api.ready(val.every(z => z !== null)); }); api.check(() => { let ok = true; B.forEach((b, i) => { b.disabled = true; const g = val[i] === !!f(...rows[i]); if (!g) ok = false; b.classList.add(g ? 'ok' : 'bad'); }); return ok; }); } };
  } },
  sec: { bank: true, name: 'Қауіпсіздік жағдаяттары', icon: 'shield', about: 'Қалай әрекет ету керегін шеш', flat: true, make(c) {
    const x = bank('sec', c), good = x.o.find(o => o[1]); return Object.assign({ id: x.i + '~', idx: x.i, q: x.q, right: good[0], why: good[2] }, choose(U.shuffle(x.o.map(o => o[0]), c.r), good[0], t => x.o.find(o => o[0] === t)[2]));
  } }
};

const Practice = {
  N: 5, BANDS: [[1, '5–6-сынып'], [2, '7–9-сынып'], [3, '10–11-сынып']],
  async page(type, w, token, redo) {
    const T = TRAIN[type], W = WORLD[w]; if (!T) return notFound();
    setTheme(null); document.title = T.name;
    app.innerHTML = '<div class="loading" role="status">Тапсырмалар жүктелуде…</div>';
    try { await Data.load('tasks'); } catch (e) { return token.ok() && PageErr(() => route()); }
    if (!token.ok()) return;
    const cfg = { b: bandOf(myGrade() || 5), lv: T.flat ? 'm' : 'e' }; if (redo) Object.assign(cfg, { b: redo.b, lv: redo.lv });
    app.innerHTML = `<nav class="crumbs" aria-label="Жол"><a href="#practice">Практика</a>${W ? `<span>/</span><a href="#world-${W.id}">${W.name}</a>` : ''}</nav><header class="lhead"><h1>${T.name}</h1><p class="lead">${T.about}</p></header>
      <div class="opts1"><div class="seg" role="group" aria-label="Сынып">${this.BANDS.map(([b, t]) => `<button type="button" data-b="${b}">${t}</button>`).join('')}</div>${T.flat ? '' : `<div class="seg" role="group" aria-label="Қиындығы">${LEVELS.map(([k, t]) => `<button type="button" data-lv="${k}">${t}</button>`).join('')}</div>`}</div>
      <section class="block train"></section>`;
    const box = app.querySelector('.train'), mark = () => app.querySelectorAll('.seg button').forEach(b => { const on = b.dataset.b ? +b.dataset.b === cfg.b : b.dataset.lv === cfg.lv; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    app.querySelectorAll('.seg button').forEach(b => b.onclick = () => { if (b.dataset.b) cfg.b = +b.dataset.b; else cfg.lv = b.dataset.lv; mark(); this.session(box, type, Object.assign({ w }, cfg)); });
    mark(); this.session(box, type, Object.assign({ w }, cfg), redo);
  },
  session(box, type, cfg, redo) {
    const T = TRAIN[type], seed0 = redo ? redo.seed0 : (Math.random() * 2 ** 31) >>> 0, list = redo || !T.bank ? null : bankList(type, Object.assign({ seed0 }, cfg)), N = redo ? 1 : list ? Math.min(this.N, list.length) : this.N;
    let k = 0, good = 0, xp = 0; const used = new Set();
    const next = () => {
      if (k >= N) return end();
      let t, seed, tries = 0, kk = redo ? redo.k : k;
      do { seed = redo ? redo.seed : (seed0 + k * 7919 + tries * 104729) >>> 0; t = T.make(Object.assign({}, cfg, { k: kk, seed0, list, idx: redo ? redo.idx : null, r: U.rng(seed) })); if (used.has(t.id)) kk++; } while (used.has(t.id) && ++tries < 12 && !redo);
      used.add(t.id);
      box.innerHTML = `<div class="qz-top"><span>${k + 1}-тапсырма / ${N}</span>${bar(Math.round(k / N * 100))}</div><div class="qq" lang="kk">${U.esc(t.q)}</div><div class="tbody">${t.html}</div><button class="btn tgo" type="button" disabled>Тексеру</button><div class="qfb" aria-live="polite"></div>`;
      const go = box.querySelector('.tgo'), fb = box.querySelector('.qfb'); let chk = () => false, over = false;
      const api = { ready: v => { if (!over) go.disabled = !v; }, check: f => { chk = f; }, go: () => go.click() };
      t.bind(box.querySelector('.tbody'), api);
      go.onclick = () => {
        const ok = chk(); if (ok === null) return; over = true; go.remove(); k++;
        const got = Store.task(type, cfg.lv, ok, { id: t.id, q: t.q, right: t.right, why: t.why, redo: { type, w: cfg.w || '', b: cfg.b, lv: cfg.lv, seed, seed0, k: kk, idx: t.idx != null ? t.idx : null } });
        if (ok) good++; xp += got;
        fb.className = 'qfb ' + (ok ? 'is-ok' : 'is-bad');
        fb.innerHTML = `<div><b>${ok ? `${U.pick(Math.random, PRAISE)} +${got} XP` : 'Қате'}</b>${ok ? '' : `<p>Дұрыс жауап: <span class="okt" lang="kk">${U.esc(t.right)}</span></p>`}${t.why ? `<p lang="kk">${U.esc(t.why)}</p>` : ''}<button class="btn small" type="button">${k < N ? 'Келесі тапсырма' : 'Нәтижені көру'}</button></div>`;
        const nb = fb.querySelector('button'); nb.onclick = next; nb.focus({ preventScroll: true }); if (fb.getBoundingClientRect().bottom > innerHeight - 70) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };
    };
    const end = () => {
      box.innerHTML = `<div class="qres"><div class="rb">${robotSVG(good >= N * 0.6 ? 'happy' : 'sad')}</div><div><div class="qmark">${good === N ? 'Бәрі дұрыс!' : good >= N * 0.6 ? 'Жақсы жұмыс' : 'Тағы жаттыққан жөн'}</div></div><dl class="qnums"><div><dt>Дұрыс</dt><dd>${good} / ${N}</dd></div><div><dt>Ұпай</dt><dd>+${xp} XP</dd></div></dl></div>
        <div class="qact"><button class="btn" type="button" data-a="more">Тағы тапсырма</button>${!T.flat && cfg.lv !== 'h' && good === N ? '<button class="btn ghost" type="button" data-a="up">Қиынырақ</button>' : ''}<a class="btn ghost" href="${redo ? '#mistakes' : cfg.w ? '#world-' + cfg.w : '#practice'}">${redo ? 'Қателерге' : 'Артқа'}</a></div>`;
      box.querySelector('[data-a=more]').onclick = () => this.session(box, type, cfg);
      const u = box.querySelector('[data-a=up]'); if (u) u.onclick = () => { const b = app.querySelector(`.seg [data-lv="${cfg.lv === 'e' ? 'm' : 'h'}"]`); if (b) b.click(); };
    };
    next();
  }
};
