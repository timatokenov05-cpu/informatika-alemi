/* Сұрақтың қосымша түрлері: сәйкестендіру, реттеу, бос орынды толтыру, код нәтижесі, кодтағы қате және суретті сұрақтар.
   Жауап әрқашан қарапайым тізім болып сақталады, сондықтан емтиханда да, қателер бөлімінде де жұмыс істейді. */
'use strict';
var QT = (() => {
  const nc = s => String(s).replace(/[‘’`']/g, '"').replace(/\s+/g, '').toLowerCase(), no = s => String(s).replace(/\s+/g, ' ').trim().toLowerCase();
  const code = (lines, tag = 'div') => `<div class="cl ${tag === 'div' ? 'ro' : ''}">${lines.map((t, i) => `<${tag} ${tag === 'button' ? `type="button" data-i="${i}" ${t.trim() ? '' : 'disabled'}` : ''} class="cline"><i>${i + 1}</i><code>${U.esc(t) || ' '}</code></${tag}>`).join('')}</div>`;
  const inp = (k, v, n) => `<input type="text" data-b="${k}" value="${U.esc(v || '')}" size="${n}" maxlength="60" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${k + 1}-бос орын">`;
  const typed = (root, it, v, set, go) => root.querySelectorAll('input[data-b]').forEach(i => { i.oninput = () => { v[+i.dataset.b] = i.value; set(v.slice()); }; i.onkeydown = e => { if (e.key === 'Enter' && go) go(); }; });
  const lockIn = (root, it, v, f) => root.querySelectorAll('input[data-b]').forEach(i => { i.disabled = true; i.classList.add(f(v[+i.dataset.b] || '', +i.dataset.b) ? 'ok' : 'bad'); });
  const hit = (it, s, k) => it.d.a[k].some(a => nc(a) === nc(s));
  const T = {
    match: {
      hint: 'Сол жақтан бастап, әрқайсысына сәйкесін оң жақтан таңда',
      prep(it, r) { let s = U.shuffle(it.d.map((_, i) => i), r); if (s.every((x, i) => x === i)) s = s.slice(1).concat(s[0]); it.sh = s; },
      html: it => `<div class="pairs" lang="kk"><div>${it.d.map((p, i) => `<button type="button" class="pr l" data-l="${i}"><i>${i + 1}</i><em>${U.esc(p[0])}</em></button>`).join('')}</div><div>${it.sh.map(j => `<button type="button" class="pr r" data-r="${j}"><i></i>${U.esc(it.d[j][1])}</button>`).join('')}</div></div>`,
      bind(root, it, v, set) {
        const l = [...root.querySelectorAll('.l')], r = [...root.querySelectorAll('.r')], m = it.d.map((_, i) => v[i] == null ? null : v[i]); let cur = Math.max(0, m.indexOf(null));
        const draw = () => { l.forEach((b, i) => { b.classList.toggle('cur', i === cur); b.classList.toggle('set', m[i] != null); }); r.forEach(b => { const i = m.indexOf(+b.dataset.r); b.classList.toggle('set', i >= 0); b.firstElementChild.textContent = i >= 0 ? i + 1 : ''; }); };
        l.forEach((b, i) => { b.onclick = () => { cur = i; draw(); }; }); r.forEach(b => { b.onclick = () => { const j = +b.dataset.r, k = m.indexOf(j); if (k >= 0) m[k] = null; m[cur] = j; const n = m.indexOf(null); if (n >= 0) cur = n; draw(); set(m.some(x => x != null) ? m.slice() : []); }; }); draw();
      },
      full: (it, v) => v.length === it.d.length && v.every(x => x != null), ok: (it, v) => it.d.every((p, i) => v[i] != null && it.d[v[i]][1] === p[1]),
      right: it => it.d.map(p => `${p[0]} — ${p[1]}`), said: (it, v) => it.d.map((p, i) => v[i] == null ? null : `${p[0]} — ${it.d[v[i]][1]}`).filter(Boolean),
      lock(root, it, v) { root.querySelectorAll('.l').forEach((b, i) => { b.disabled = true; b.classList.remove('cur'); const g = v[i] != null && it.d[v[i]][1] === it.d[i][1]; b.classList.add(g ? 'ok' : 'bad'); }); root.querySelectorAll('.r').forEach(b => { b.disabled = true; }); }
    },
    order: {
      hint: 'Дұрыс ретімен бас. Қайта бассаң, таңдау алынады',
      prep(it, r) { let s = U.shuffle(it.d.map((_, i) => i), r); if (s.every((x, i) => x === i)) s.reverse(); it.sh = s; },
      html: it => `<div class="ord" lang="kk">${it.sh.map(j => `<button type="button" class="os" data-j="${j}"><i></i>${U.esc(it.d[j])}</button>`).join('')}</div>`,
      bind(root, it, v, set) { const B = [...root.querySelectorAll('.os')], s = v.slice(), draw = () => B.forEach(b => { const k = s.indexOf(+b.dataset.j); b.classList.toggle('set', k >= 0); b.firstElementChild.textContent = k >= 0 ? k + 1 : ''; }); B.forEach(b => { b.onclick = () => { const j = +b.dataset.j, k = s.indexOf(j); if (k >= 0) s.splice(k, 1); else s.push(j); draw(); set(s.slice()); }; }); draw(); },
      full: (it, v) => v.length === it.d.length, ok: (it, v) => v.length === it.d.length && v.every((j, i) => it.d[j] === it.d[i]),
      right: it => it.d.map((t, i) => `${i + 1}) ${t}`), said: (it, v) => v.map((j, i) => `${i + 1}) ${it.d[j]}`),
      lock(root, it, v) { root.querySelectorAll('.os').forEach(b => { b.disabled = true; const k = v.indexOf(+b.dataset.j); b.classList.add(k >= 0 && it.d[+b.dataset.j] === it.d[k] ? 'ok' : 'bad'); }); }
    },
    fill: { // d: {c: мәтін, бос орын — ___, a: [[қабылданатын жауаптар], …], text: 1 — код емес, сөйлем}
      hint: 'Бос орынды толтыр', prep() { },
      html(it, v) { let k = 0; const f = s => U.esc(s).split('___').map((x, i) => i ? inp(k, v[k], Math.max(3, Math.max(...it.d.a[k++].map(a => a.length)) + 1)) + x : x).join(''); return it.d.text ? `<p class="qfill" lang="kk">${f(it.d.c)}</p>` : `<div class="cl ro">${it.d.c.split('\n').map((t, i) => `<div class="cline"><i>${i + 1}</i><code>${f(t) || ' '}</code></div>`).join('')}</div>`; },
      bind: (root, it, v, set, go) => typed(root, it, v.slice(), x => set(x.some(y => (y || '').trim()) ? Array.from({ length: it.d.a.length }, (_, i) => x[i] || '') : []), go),
      full: (it, v) => it.d.a.every((_, i) => (v[i] || '').trim()), ok: (it, v) => it.d.a.every((_, i) => hit(it, v[i] || '', i)), right: it => it.d.a.map(a => a[0]), said: (it, v) => v.map(x => x || '…'), lock: (root, it, v) => lockIn(root, it, v, (s, k) => hit(it, s, k))
    },
    out: { // d: {c: код, a: экранға шығатын мәтін}
      hint: 'Экранға не шығады? Жолдар көп болса, бос орынмен бөліп жаз', prep() { },
      html: (it, v) => `${code(it.d.c.split('\n'))}<label class="tinp" style="margin-top:12px"><span class="sr">Жауабың</span>${inp(0, v[0], 20)}</label>`,
      bind: (root, it, v, set, go) => typed(root, it, v.slice(), x => set((x[0] || '').trim() ? [x[0]] : []), go),
      full: (it, v) => !!(v[0] || '').trim(), ok: (it, v) => no(v[0] || '') === no(it.d.a), right: it => [it.d.a], said: (it, v) => v.slice(0, 1), lock: (root, it, v) => lockIn(root, it, v, s => no(s) === no(it.d.a))
    },
    bug: { // d: {c: код, n: қате жолдың нөмірі, f: дұрыс жолы}
      hint: 'Қатесі бар жолды тап', prep() { }, html: it => code(it.d.c.split('\n'), 'button'),
      bind(root, it, v, set) { const B = [...root.querySelectorAll('.cline')], draw = x => B.forEach((b, i) => b.classList.toggle('picked', i + 1 === x)); B.forEach((b, i) => { b.onclick = () => { draw(i + 1); set([i + 1]); }; }); draw(v[0]); },
      full: (it, v) => v.length === 1, ok: (it, v) => v[0] === it.d.n, right: it => [`${it.d.n}-жол: ${it.d.f}`], said: (it, v) => v.length ? [`${v[0]}-жол: ${it.d.c.split('\n')[v[0] - 1].trim()}`] : [],
      lock(root, it, v) { root.querySelectorAll('.cline').forEach((b, i) => { b.disabled = true; b.classList.remove('picked'); if (i + 1 === it.d.n) b.classList.add('ok'); else if (i + 1 === v[0]) b.classList.add('bad'); }); }
    }
  };

  /* ---------- Суреттер: сызба сайттың өзінде салынады ---------- */
  const S = (w, h, x, t) => `<svg class="qfig" viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="${t}">${x}</svg>`;
  const tx = (x, y, t, a = 'middle', c = '') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${t}</text>`, bx = (x, y, w, h, t, c = 'sb') => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/>${tx(x + w / 2, y + h / 2 + 5, t)}`, ln = (...p) => `<polyline class="sl" points="${p.join(' ')}"/>`, ar = (x, y, d = 0) => `<path class="sa" transform="translate(${x} ${y}) rotate(${d})" d="M0 0l-9-5v10z"/>`, dot = (x, y, r = 5, c = 'sd') => `<circle class="${c}" cx="${x}" cy="${y}" r="${r}"/>`;
  const pc = (x, y, t) => bx(x - 24, y - 15, 48, 30, t);
  const grid = (g, z = 22) => g.map((r, y) => [...r].map((c, x) => `<rect x="${x * z + 4}" y="${y * z + 4}" width="${z}" height="${z}" fill="${{ '#': '#17233F', '.': '#fff', r: '#E4572E', b: '#257de0' }[c]}" stroke="#A9B6D0"/>`).join('')).join('');
  const sheet = (rows, w = 74) => rows.map((r, y) => r.map((c, x) => `<rect x="${x ? 30 + (x - 1) * w : 0}" y="${y * 30}" width="${x ? w : 30}" height="30" fill="${!x || !y ? '#E9EEF7' : '#fff'}" stroke="#A9B6D0"/>${tx(x ? 30 + (x - 1) * w + w / 2 : 15, y * 30 + 20, U.esc(c))}`).join('')).join('');
  const dia = (x, y, t) => `<path class="sq" d="M${x} ${y - 28}l70 28-70 28-70-28z"/>${tx(x, y + 5, t)}`;
  const gate = k => { const b = { and: 'M60 20h34a34 34 0 0 1 0 68H60z', or: 'M54 20q18 34 0 68 50 0 74-34-24-34-74-34z', not: 'M60 22l60 32-60 32z' }[k.replace('n-', '')], neg = k === 'not' || k.startsWith('n-'), e = 128; return S(200, 108, `${k === 'not' ? ln('14,54', '60,54') + tx(10, 46, 'A', 'start') : ln('14,38', '62,38') + ln('14,70', '62,70') + tx(8, 32, 'A', 'start') + tx(8, 92, 'B', 'start')}<path class="sb" d="${b}"/>${neg ? `<circle class="sb" cx="${k === 'not' ? 126 : e + 6}" cy="54" r="6"/>` : ''}${ln(`${neg ? e + 12 : e},54`, '186,54')}${tx(190, 46, 'F', 'end')}`, 'Логикалық элементтің белгісі'); };
  const F = {
    lamps: () => S(230, 84, [0, 1, 0, 1].map((v, i) => `<circle cx="${35 + i * 54}" cy="36" r="22" fill="${v ? '#FFC93C' : '#fff'}" stroke="#17233F" stroke-width="2"/>${tx(35 + i * 54, 42, v)}${tx(35 + i * 54, 78, [8, 4, 2, 1][i])}`).join(''), 'Төрт шам: екіншісі мен төртіншісі жанып тұр'),
    pixels: () => S(96, 96, grid(['####', '#..#', '#..#', '####']), '4 те 4 пиксельдік ақ-қара сурет'),
    path: () => S(140, 140, grid(['.....', '.....', '.....', '.....', '.....'], 26) + `<path class="sr2" d="M17 121V69H95V17"/>` + dot(17, 121, 7) + ar(95, 12, -90) + tx(17, 108, ''), 'Робот екі шаршы жоғары, үш шаршы оңға, екі шаршы жоғары жүреді'),
    curve: () => S(240, 120, `<path class="sr2" d="M30 90C70 10 170 10 210 90"/>${ln('30,90', '70,10')}${ln('210,90', '170,10')}${dot(30, 90, 6)}${dot(210, 90, 6)}${dot(70, 10, 4, 'so')}${dot(170, 10, 4, 'so')}${tx(30, 114, '1')}${tx(210, 114, '1')}${tx(56, 14, '2')}${tx(186, 14, '2')}`, 'Қисық сызық: 1 деген екі ұшы, 2 деген бағыттауыштары'),
    pc: () => S(400, 90, bx(4, 28, 90, 34, 'Пернетақта') + bx(150, 28, 100, 34, '?', 'sq') + bx(306, 28, 90, 34, 'Монитор') + ln('94,45', '142,45') + ar(148, 45) + ln('250,45', '298,45') + ar(304, 45) + bx(155, 72, 90, 16, '') + tx(200, 85, 'жедел жад', 'middle', 'st'), 'Пернетақтадан белгісіз құрылғыға, одан мониторға бағыт'),
    axes: () => S(200, 150, ln('70,100', '70,20') + ar(70, 12, -90) + ln('70,100', '170,100') + ar(178, 100) + ln('70,100', '20,140') + ar(14, 145, 141) + tx(84, 22, 'Z') + tx(180, 90, 'X') + tx(30, 122, 'Y') + `<rect class="sb" x="90" y="60" width="40" height="40"/>`, 'X, Y, Z осьтері және шаршы'),
    star: () => S(240, 150, [[40, 28], [200, 28], [40, 122], [200, 122]].map(([x, y], i) => ln(`${x},${y}`, '120,75') + pc(x, y, 'ДК' + (i + 1))).join('') + bx(78, 58, 84, 34, 'Коммутатор', 'sq'), 'Төрт компьютер ортадағы коммутаторға жалғанған'),
    ring: () => S(240, 150, `<rect class="sl" x="50" y="30" width="140" height="90" rx="12"/>` + [[50, 30], [190, 30], [190, 120], [50, 120]].map(([x, y], i) => pc(x, y, 'ДК' + (i + 1))).join(''), 'Төрт компьютер тұйық шеңбер бойымен жалғанған'),
    bars: () => S(240, 140, ln('30,10', '30,115', '235,115') + [60, 85, 40, 70].map((h, i) => `<rect class="sb" x="${46 + i * 47}" y="${115 - h}" width="30" height="${h}"/>${tx(61 + i * 47, 133, ['7А', '7Ә', '7Б', '7В'][i])}`).join(''), 'Төрт сыныпты салыстыратын бағанды диаграмма'),
    sheet1: () => S(252, 120, sheet([['', 'A', 'B', 'C'], ['1', 'Дәптер', '5', '100'], ['2', 'Қалам', '3', '150'], ['3', 'Барлығы', '', '?']]), 'Кесте: B бағанында саны, C бағанында бағасы'),
    sheet2: () => S(252, 90, sheet([['', 'A', 'B', 'C'], ['1', '10', '2', '=A1*$B$1'], ['2', '20', '5', '']]), 'C1 ұяшығында =A1*$B$1 формуласы'),
    flowif: () => S(330, 210, bx(120, 4, 90, 28, 'x енгізу') + ln('165,32', '165,44') + dia(165, 76, 'x > 0 ?') + ln('95,76', '50,76', '50,132') + ln('235,76', '280,76', '280,132') + tx(72, 68, 'иә') + tx(256, 68, 'жоқ') + bx(5, 134, 90, 30, 'x = x + 5') + bx(235, 134, 90, 30, 'x = x * 2') + ln('50,164', '50,190', '120,190') + ln('280,164', '280,190', '212,190') + bx(120, 176, 90, 28, 'x шығару'), 'Блок-схема: x оң болса 5 қосады, болмаса 2-ге көбейтеді'),
    flowloop: () => S(260, 220, bx(75, 4, 110, 28, 'n = 1') + ln('130,32', '130,48') + dia(130, 78, 'n < 20 ?') + ln('130,106', '130,126') + tx(146, 120, 'иә') + bx(75, 126, 110, 28, 'n = n * 3') + ln('75,140', '24,140', '24,40', '128,40') + ar(130, 40) + ln('200,78', '236,78', '236,200', '188,200') + tx(216, 70, 'жоқ') + bx(75, 186, 110, 28, 'n шығару'), 'Блок-схема: n 20-дан кіші болғанша 3-ке көбейтіледі'),
    tree: () => S(320, 170, bx(105, 4, 110, 30, 'Жаңбыр бар ма?', 'sq') + ln('130,34', '70,66') + ln('190,34', '245,66') + tx(80, 52, 'иә') + tx(236, 52, 'жоқ') + bx(20, 66, 100, 30, 'Қолшатыр ал') + bx(190, 66, 115, 30, '20°-тан жылы ма?', 'sq') + ln('215,96', '170,130') + ln('280,96', '290,130') + tx(178, 116, 'иә') + tx(302, 116, 'жоқ') + bx(110, 130, 100, 30, 'Футболка ки') + bx(236, 130, 80, 30, 'Күрте ки'), 'Шешім ағашы: жаңбыр және температура туралы сұрақтар'),
    trend: () => S(240, 150, ln('30,10', '30,125', '235,125') + [[45, 110], [75, 98], [105, 84], [135, 76], [165, 58]].map(p => dot(...p, 5)).join('') + `<path class="sr2" stroke-dasharray="6 5" d="M36 114 220 32"/>` + tx(205, 28, '?') + tx(130, 145, 'айлар'), 'Бес нүкте біртіндеп өседі, үзік сызық әрі қарай жалғасады'),
    venn: () => S(220, 130, `<circle class="sb" cx="80" cy="65" r="52"/><circle class="sb" cx="140" cy="65" r="52" fill-opacity=".5"/><path fill="#FFC93C" d="M110 22.5a52 52 0 0 1 0 85 52 52 0 0 1 0-85z"/>` + tx(50, 70, 'A') + tx(170, 70, 'B'), 'Екі шеңбер, ортақ бөлігі боялған'),
    grid2d: () => S(170, 130, sheet([['', '0', '1', '2'], ['0', '4', '7', '1'], ['1', '9', '2', '8'], ['2', '5', '3', '6']], 44), '3 те 3 массив: бірінші жолы 4 7 1, екіншісі 9 2 8, үшіншісі 5 3 6'),
    screen: () => S(260, 180, `<rect class="sb" x="30" y="24" width="210" height="140"/>` + tx(8, 18, '(0, 0)', 'start') + ln('30,24', '120,24') + ar(124, 24) + tx(136, 18, 'x') + ln('30,24', '30,90') + ar(30, 94, 90) + tx(18, 96, 'y') + dot(170, 120, 7, 'so') + tx(170, 146, 'P'), 'Ойын терезесі, басы сол жақ жоғарғы бұрышта, P нүктесі оң жақ төменде'),
    url: () => S(330, 60, ['school', '.', 'edu', '.', 'kz'].reduce((a, t, i) => { const w = [90, 14, 60, 14, 50][i]; a.h += i % 2 ? tx(a.x + 7, 32, '.') : bx(a.x, 10, w, 32, t); if (!(i % 2)) a.h += tx(a.x + w / 2, 58, i / 2 + 1, 'middle', 'st'); a.x += w; return a; }, { x: 40, h: '' }).h, 'Домен: school нүкте edu нүкте kz, бөліктері 1, 2, 3 деп нөмірленген'),
    gand: () => gate('and'), gor: () => gate('or'), gnand: () => gate('n-and'),
    circ: () => S(300, 120, tx(8, 34, 'A', 'start') + tx(8, 74, 'B', 'start') + ln('22,28', '80,28') + ln('22,68', '80,68') + bx(80, 14, 70, 68, 'ЖӘНЕ') + ln('150,48', '190,48') + bx(190, 30, 60, 36, 'ЕМЕС', 'sq') + ln('250,48', '282,48') + tx(290, 54, 'F'), 'A мен B ЖӘНЕ элементіне, оның шығысы ЕМЕС элементіне жалғанған'),
    graph: () => S(240, 150, [['40,30', '120,30'], ['40,30', '40,115'], ['120,30', '200,75'], ['40,115', '120,115'], ['120,115', '200,75']].map(e => ln(...e)).join('') + [[40, 30, 'A'], [120, 30, 'B'], [200, 75, 'C'], [40, 115, 'D'], [120, 115, 'E']].map(([x, y, t]) => `<circle class="sb" cx="${x}" cy="${y}" r="17"/>${tx(x, y + 5, t)}`).join(''), 'Граф: A–B, A–D, B–C, D–E, E–C қабырғалары'),
    rel: () => S(330, 90, bx(6, 14, 120, 62, 'Сыныптар') + bx(204, 14, 120, 62, 'Оқушылар') + ln('126,45', '204,45') + tx(138, 38, '1') + tx(192, 40, '∞'), 'Сыныптар мен Оқушылар кестелері, бір және шексіздік белгісімен байланысқан'),
    htmltab: () => S(240, 92, `<g fill="#fff" stroke="#17233F" stroke-width="1.6"><rect x="4" y="4" width="232" height="28" fill="#E9EEF7"/><rect x="4" y="32" width="116" height="28"/><rect x="120" y="32" width="116" height="28"/><rect x="4" y="60" width="116" height="28"/><rect x="120" y="60" width="116" height="28"/></g>` + tx(120, 23, 'Сабақ кестесі') + tx(62, 51, 'Дүйсенбі') + tx(178, 51, 'Сейсенбі') + tx(62, 79, 'Алгебра') + tx(178, 79, 'Физика'), 'Кестенің бірінші жолында бір ғана ұяшық екі бағанды алып тұр'),
    box: () => S(260, 170, `<rect x="4" y="4" width="252" height="162" fill="#FFF1C9" stroke="#D9A300" stroke-dasharray="5 4"/><rect x="34" y="30" width="192" height="110" fill="#fff" stroke="#17233F" stroke-width="5"/><rect x="64" y="58" width="132" height="54" fill="#DDE8FF" stroke="#7C9DE6"/>` + tx(130, 90, 'мазмұн') + tx(130, 21, '1') + tx(130, 50, '2'), 'Блок моделі: 1 — жиектің сыртындағы аралық, 2 — жиек пен мазмұн арасы'),
    net: () => { const L = [[2, 40], [3, 130], [1, 220]], P = L.map(([n, x]) => Array.from({ length: n }, (_, i) => [x, 75 + (i - (n - 1) / 2) * 46])); return S(260, 150, P.slice(0, 2).map((A, k) => A.map(a => P[k + 1].map(b => ln(a.join(), b.join())).join('')).join('')).join('') + P.flat().map(p => `<circle class="sb" cx="${p[0]}" cy="${p[1]}" r="14"/>`).join(''), 'Нейрондық желі: 2 кіріс, 3 жасырын, 1 шығыс нейрон'); },
    kmeans: () => S(240, 140, [[40, 40], [55, 28], [62, 48], [48, 58], [170, 36], [186, 28], [192, 50], [110, 108], [126, 118], [132, 100], [116, 94]].map(p => dot(...p, 5)).join('') + ln('10,132', '232,132') + ln('10,132', '10,6'), 'Жазықтықтағы нүктелер үш бөлек топқа жиналған')
  };
  const fig = k => F[k] ? `<div class="qfigb">${F[k]()}</div>` : '';

  /* ---------- Қор ---------- */
  let ix = null;
  const all = () => { // [сабақ, түр, сұрақ, дерек, түсіндірме]
    if (ix) return ix; ix = { by: {}, id: {} };
    for (const [from, t, q, d, why] of window.QXDATA || []) {
      const x = U.hash(`${from}|${t}|${q}|${t === 'img' ? d.f : JSON.stringify(d).length}`).toString(36), it = t === 'img' ? { q, right: [].concat(d.r), wrong: d.w, fig: d.f, why, from, x } : { q, t, d, right: T[t].right({ d }), wrong: [], why, from, x };
      ix.id[x] = it; (ix.by[from] = ix.by[from] || []).push(it);
    }
    return ix;
  };
  const view = it => !it ? '' : it.fig ? fig(it.fig) : it.t && it.d.c ? code(it.d.c.split('\n')) : '';   // сұрақтың суреті не коды
  return { T, F, fig, code, view, of: id => all().by[id] || [], get: x => all().id[x] || null, count: () => Object.keys(all().id).length, full: (it, v) => T[it.t].full(it, v || []), ok: (it, v) => T[it.t].ok(it, v || []), said: (it, v) => T[it.t].said(it, v || []) };
})();
