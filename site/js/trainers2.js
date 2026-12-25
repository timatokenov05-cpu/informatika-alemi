/* Қосымша тренажёрлар: компьютер құрастыру, блоктан алгоритм құрастыру, кодты толықтыру, киберқауіпсіздік симуляторы */
'use strict';
(() => {
  const chips = (k, L, sel) => `<div class="chips" data-c="${k}">${L.map((x, i) => `<button type="button" data-i="${i}" class="${sel === i ? 'on' : ''}" aria-pressed="${sel === i}">${x}</button>`).join('')}</div>`;

  /* ---------- Компьютерді құрастыру ---------- */
  // Плата сызбасы: [белгісі, орны, атауы, кеңесі]
  const SLOT = [
    ['cpu', [112, 62, 62, 62], 'Процессор', 'барлық есептеуді орындайтын бөлшек'], ['ram', [200, 48, 34, 92], 'Жедел жад', 'ашық тұрған бағдарламаларды уақытша ұстайды'],
    ['gpu', [52, 172, 150, 20], 'Видеокарта', 'үшөлшемді кескінді жылдам салады'], ['ssd', [214, 172, 46, 20], 'SSD диск', 'файлдарды ток өшсе де сақтайды'],
    ['pow', [262, 66, 22, 70], 'Қуат блогының кабелі', 'барлық бөлшекке ток береді'], ['usb', [22, 52, 24, 84], 'Пернетақта мен тінтуір', 'сырттан қосылатын енгізу құрылғылары'], ['fan', [118, 22, 50, 22], 'Салқындатқыш кабелі', 'процессорды суытатын желдеткішті қосады']
  ];
  const board = n => `<svg class="qfig" viewBox="0 0 300 210" width="420" role="img" aria-label="Аналық платаның сызбасы, ұялары нөмірленген"><rect x="8" y="8" width="284" height="194" rx="12" fill="#D2F0E3" stroke="#19B394" stroke-width="2"/>${n.map((s, i) => { const [x, y, w, h] = s[1]; return `<g data-s="${i}" tabindex="0" role="button" aria-label="${i + 1}-ұя" class="pslot"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="11"/><text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle">${i + 1}</text></g>`; }).join('')}</svg>`;
  const place = c => {
    const S = U.shuffle(c.lv === 'e' ? SLOT.slice(0, 4) : c.lv === 'm' ? SLOT.slice(0, 6) : SLOT, c.r), extra = c.lv === 'h' ? ['Веб-камера', 'Wi-Fi роутер'] : c.lv === 'm' ? ['Принтер'] : [], P = U.shuffle([...S.map(s => s[2]), ...extra], c.r);
    return { id: 'p' + c.lv + S.map(s => s[0][0]).join(''), q: `Аналық платаның ұясын таңдап, оған сәйкес бөлшекті қой.${extra.length ? ' Артық бөлшек те бар.' : ''}`, right: S.map((s, i) => `${i + 1} — ${s[2].toLowerCase()}`).join('; '), why: 'Процессор ортадағы шаршы ұяға, жад ұзын тік ұяларға, видеокарта көлденең PCIe ұясына, SSD кішкентай M.2 ұясына қойылады.',
      html: `<div class="flow2"><div><div class="qfigb">${board(S)}</div><ol class="plain pcs" lang="kk">${S.map((s, i) => `<li data-l="${i}"><b>?</b> ${c.lv === 'h' ? '' : `<span>${s[3]}</span>`}</li>`).join('')}</ol></div><div class="fpal"><p class="sub">Алдымен ұяны, сосын бөлшекті бас</p><div lang="kk">${P.map((t, i) => `<button type="button" class="fcard" data-p="${i}">${t}</button>`).join('')}</div></div></div>`,
      bind(root, api) {
        const G = [...root.querySelectorAll('.pslot')], B = [...root.querySelectorAll('.fcard')], T = [...root.querySelectorAll('.pcs li')], v = S.map(() => null); let cur = 0, end = false;
        const draw = () => { G.forEach((g, i) => { g.classList.toggle('cur', i === cur); g.classList.toggle('set', v[i] != null); }); T.forEach((l, i) => { l.firstElementChild.textContent = v[i] == null ? '?' : P[v[i]]; }); B.forEach((b, i) => { b.disabled = v.includes(i); }); api.ready(v.every(x => x != null)); };
        G.forEach((g, i) => { g.onclick = () => { if (end) return; cur = i; v[i] = null; draw(); }; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.onclick(); } }; });
        B.forEach((b, i) => { b.onclick = () => { if (v[cur] != null && v.includes(null)) cur = v.indexOf(null); v[cur] = i; const n = v.indexOf(null); if (n >= 0) cur = n; draw(); }; }); draw();
        api.check(() => { end = true; let ok = true; B.forEach(b => { b.disabled = true; }); S.forEach((s, i) => { const g = P[v[i]] === s[2]; if (!g) ok = false; G[i].classList.remove('cur'); G[i].classList.add(g ? 'ok' : 'bad'); T[i].firstElementChild.className = g ? 'okt' : 'badt'; }); return ok; });
      } };
  };
  // Бағасы шартты, мың теңгемен. gr — ішінде графика бар ма, sc — жылдамдық деңгейі, w — ватт
  const PART = {
    cpu: ['Процессор', [{ n: 'Core i3-12100', s: 'LGA1700', w: 60, p: 45, sc: 4, gr: 1 }, { n: 'Core i5-12400', s: 'LGA1700', w: 65, p: 70, sc: 6, gr: 1 }, { n: 'Core i7-12700', s: 'LGA1700', w: 180, p: 130, sc: 9, gr: 1 }, { n: 'Ryzen 5 5600', s: 'AM4', w: 65, p: 55, sc: 6, gr: 0 }, { n: 'Ryzen 5 7600', s: 'AM5', w: 65, p: 95, sc: 7, gr: 1 }, { n: 'Ryzen 7 7700', s: 'AM5', w: 65, p: 140, sc: 9, gr: 1 }], x => `${x.n}<br><small>${x.s}, ${x.gr ? 'графикасы бар' : 'графикасы жоқ'}</small>`],
    mb: ['Аналық плата', [{ n: 'B660', s: 'LGA1700', d: 'DDR4', p: 50 }, { n: 'B760', s: 'LGA1700', d: 'DDR5', p: 70 }, { n: 'B550', s: 'AM4', d: 'DDR4', p: 45 }, { n: 'B650', s: 'AM5', d: 'DDR5', p: 75 }], x => `${x.n}<br><small>${x.s}, ${x.d}</small>`],
    ram: ['Жедел жад', [{ n: '8 ГБ', g: 8, d: 'DDR4', p: 12 }, { n: '16 ГБ', g: 16, d: 'DDR4', p: 24 }, { n: '32 ГБ', g: 32, d: 'DDR4', p: 46 }, { n: '16 ГБ', g: 16, d: 'DDR5', p: 34 }, { n: '32 ГБ', g: 32, d: 'DDR5', p: 62 }], x => `${x.n} ${x.d}`],
    gpu: ['Видеокарта', [{ n: 'Жеке видеокартасыз', w: 0, p: 0, sc: 0 }, { n: 'RTX 3050', w: 130, p: 110, sc: 5 }, { n: 'RTX 4060', w: 115, p: 160, sc: 7 }, { n: 'RTX 4070', w: 200, p: 300, sc: 9 }], x => `${x.n}${x.w ? `<br><small>${x.w} Вт</small>` : ''}`],
    psu: ['Қуат блогы', [{ n: '300 Вт', v: 300, p: 15 }, { n: '450 Вт', v: 450, p: 24 }, { n: '650 Вт', v: 650, p: 38 }], x => x.n],
    ssd: ['Диск', [{ n: 'HDD 1 ТБ', g: 1000, f: 0, p: 20 }, { n: 'SSD 512 ГБ', g: 512, f: 1, p: 22 }, { n: 'SSD 1 ТБ', g: 1000, f: 1, p: 36 }], x => x.n]
  };
  const NEED = [
    { t: 'Мектептегі құжаттар, браузер және Python үшін', ram: 8, cpu: 4, gpu: 0, disk: x => x.f, dt: 'жүйе жылдам ашылуы үшін SSD' }, { t: 'Кеңсе жұмысы және көп қойынды ашу үшін', ram: 16, cpu: 4, gpu: 0, disk: x => x.f, dt: 'SSD' },
    { t: 'Заманауи ойындар үшін', ram: 16, cpu: 6, gpu: 7, disk: x => x.f, dt: 'SSD' }, { t: 'Бейне монтаж үшін', ram: 32, cpu: 6, gpu: 5, disk: x => x.g >= 1000, dt: 'кемінде 1 ТБ орын' }, { t: 'Нейрондық желілерді үйрету үшін', ram: 32, cpu: 6, gpu: 9, disk: x => x.f && x.g >= 1000, dt: '1 ТБ SSD' }
  ];
  const faults = (z, o) => { // z — таңдалған бөлшектер, o — тексерілетін талаптар
    const E = [], load = (z.cpu.w || 0) + (z.gpu ? z.gpu.w : 0) + 60;
    if (z.cpu.s !== z.mb.s) E.push(`Процессордың сокеті ${z.cpu.s}, ал платада ${z.mb.s}: процессор ұяға түспейді.`); if (z.ram.d !== z.mb.d) E.push(`Плата ${z.mb.d} жадын қолдайды, ал сен ${z.ram.d} таңдадың.`);
    if (z.gpu && !z.gpu.w && !z.cpu.gr) E.push(`${z.cpu.n} ішінде графика жоқ, сондықтан видеокартасыз экранға кескін шықпайды.`); if (z.psu && z.psu.v < load * 1.3) E.push(`Жүйеге шамамен ${load} Вт керек, 30% қормен ${Math.round(load * 1.3)} Вт. ${z.psu.v} Вт блок жетпейді.`);
    if (o.need) { const N = o.need; if (z.ram.g < N.ram) E.push(`Бұл жұмысқа кемінде ${N.ram} ГБ жедел жад керек.`); if (z.cpu.sc < N.cpu) E.push('Бұл жұмысқа процессор баяу.'); if (z.gpu.sc < N.gpu) E.push('Бұл жұмысқа видеокарта әлсіз.'); if (!N.disk(z.ssd)) E.push(`Дискіге қойылатын талап: ${N.dt}.`); }
    if (o.max) { const s = cost(z); if (s > o.max) E.push(`Құны ${s} мың, бюджеттен ${s - o.max} мың теңге асты.`); } return E;
  };
  const cost = z => Object.values(z).reduce((a, x) => a + (x.p || 0), 0);
  const build = c => {
    const lvl = (c.b === 3 ? 1 : 0) + { e: 0, m: 1, h: 2 }[c.lv], K = lvl === 0 ? ['cpu', 'mb', 'ram'] : lvl === 1 ? ['cpu', 'mb', 'ram', 'gpu', 'psu'] : ['cpu', 'mb', 'ram', 'gpu', 'psu', 'ssd'], need = lvl >= 2 ? U.pick(c.r, lvl === 3 ? NEED.slice(2) : NEED.slice(0, 3)) : null;
    let opt, good = [], total = 1;
    for (let t = 0; t < 400; t++) {
      opt = {}; for (const k of K) opt[k] = U.shuffle(PART[k][1].slice(), c.r).slice(0, Math.min(PART[k][1].length, 3)); good = []; total = K.reduce((a, k) => a * opt[k].length, 1);
      const go = (i, z) => { if (i === K.length) { if (!faults(z, { need }).length) good.push({ ...z }); return; } for (const x of opt[K[i]]) go(i + 1, { ...z, [K[i]]: x }); }; go(0, {}); if (good.length && good.length < total * (lvl ? 0.22 : 0.4)) break;
    }
    good.sort((a, b) => cost(a) - cost(b)); const best = good[0], o = { need, max: need ? Math.ceil(cost(best) * (lvl === 3 ? 1.03 : 1.1) / 5) * 5 : 0 }, sel = {};
    const task = { id: 'b' + U.hash(K.map(k => opt[k].map(x => x.n + (x.d || '')).sort().join()).join('|') + (need ? need.t : '')).toString(36), q: need ? `${need.t} компьютер құрастыр. Бюджет: ${o.max} мың теңге.` : `Бір-біріне сыйысатын бөлшектерді таңда${lvl ? '. Қуат блогы 30% қормен жетуі керек' : ''}.`, right: `мысалы, ${K.map(k => best[k].n + (k === 'ram' ? ' ' + best[k].d : '')).join(', ')}${need ? ` (${cost(best)} мың)` : ''}`, why: '',
      html: `<div class="exform">${K.map(k => `<fieldset><legend>${PART[k][0]}</legend>${chips(k, opt[k].map(x => PART[k][2](x) + (need ? `<br><small>${x.p ? x.p + ' мың' : 'тегін'}</small>` : '')))}</fieldset>`).join('')}</div><p class="bsum">${need ? 'Жалпы құны: <b data-t>0</b> мың теңге. ' : ''}${lvl ? 'Керек қуат: <b data-w>–</b>' : ''}</p>${need ? `<p class="sub">Керегі: ${need.ram} ГБ жад, ${need.dt}${need.gpu ? ', қуатты видеокарта' : ''}. Бағалар шартты.</p>` : ''}`,
      bind(root, api) {
        const T = root.querySelector('[data-t]'), W = root.querySelector('[data-w]');
        root.querySelectorAll('[data-c]').forEach(g => g.querySelectorAll('button').forEach(b => { b.onclick = () => { const k = g.dataset.c; sel[k] = opt[k][+b.dataset.i]; g.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); if (T) T.textContent = cost(sel); if (W && sel.cpu && sel.gpu) W.textContent = `шамамен ${sel.cpu.w + sel.gpu.w + 60} Вт`; api.ready(K.every(x => sel[x])); }; }));
        api.check(() => { root.querySelectorAll('button').forEach(b => { b.disabled = true; }); const E = faults(sel, o); task.why = E.length ? E.join(' ') : need ? `Бәрі сыйысады, құны ${cost(sel)} мың теңге.` : 'Сокет пен жад түрі сәйкес, жүйе іске қосылады.'; return !E.length; });
      } }; return task;
  };

  /* ---------- Блоктан алгоритм құрастыру ---------- */
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], NM = { F: 'Алға жүр', L: 'Солға бұрыл', R: 'Оңға бұрыл', until: 'Жалауға жеткенше қайтала', if: 'Егер алда жол бос болса', else: 'әйтпесе', end: 'соңы' };
  const name = t => t.startsWith('rep') ? `${t.slice(4)} рет қайтала` : NM[t];
  const Bot = {
    parse(P) { let i = 0; const seq = () => { const out = []; while (i < P.length && P[i] !== 'end' && P[i] !== 'else') { const t = P[i++], n = { t, i: i - 1 }; if (t.startsWith('rep') || t === 'until') { n.a = seq(); i++; } else if (t === 'if') { n.a = seq(); n.b = []; if (P[i] === 'else') { i++; n.b = seq(); } i++; } out.push(n); } return out; }; return seq(); },
    count: P => P.filter(t => t !== 'end' && t !== 'else').length,
    run(P, M) { // M: {w, h, wall:Set, s:[x,y,d], g:[x,y]}
      const st = { x: M.s[0], y: M.s[1], d: M.s[2] }, tr = [{ ...st }]; let n = 0, res = null; const free = () => { const x = st.x + DX[st.d], y = st.y + DY[st.d]; return x >= 0 && y >= 0 && x < M.w && y < M.h && !M.wall.has(x + ',' + y); };
      const go = L => { for (const c of L) { if (res) return; if (++n > 2000) { res = { ok: false, loop: 1 }; return; } if (c.t === 'F') { if (!free()) { res = { ok: false, crash: 1 }; return; } st.x += DX[st.d]; st.y += DY[st.d]; tr.push({ ...st, i: c.i }); if (st.x === M.g[0] && st.y === M.g[1]) { res = { ok: true }; return; } } else if (c.t === 'L' || c.t === 'R') { st.d = (st.d + (c.t === 'R' ? 1 : 3)) % 4; tr.push({ ...st, i: c.i }); } else if (c.t === 'until') { while (!res) { if (++n > 2000) { res = { ok: false, loop: 1 }; return; } go(c.a); } } else if (c.t === 'if') go(free() ? c.a : c.b); else for (let k = 0; k < +c.t.slice(4) && !res; k++) go(c.a); } };
      go(this.parse(P)); return { ...(res || { ok: false }), tr, last: { ...st } };
    },
    // Бағдарлама жүрген жолдан дәліз салу
    trace(P, d) { const M = { w: 99, h: 99, wall: new Set(), s: [40, 40, d], g: [-1, -1] }, r = this.run(P, M), C = r.tr.filter((p, i) => !i || p.x !== r.tr[i - 1].x || p.y !== r.tr[i - 1].y).map(p => [p.x, p.y]), K = C.map(c => c.join()); if (new Set(K).size !== K.length) return null; const x0 = Math.min(...C.map(c => c[0])), y0 = Math.min(...C.map(c => c[1])), w = Math.max(...C.map(c => c[0])) - x0 + 1, h = Math.max(...C.map(c => c[1])) - y0 + 1; if (w > 8 || h > 7 || w * h < 6) return null; const on = new Set(C.map(c => `${c[0] - x0},${c[1] - y0}`)), wall = new Set(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on.has(x + ',' + y)) wall.add(x + ',' + y); return { w, h, wall, s: [40 - x0, 40 - y0, d], g: [C[C.length - 1][0] - x0, C[C.length - 1][1] - y0] }; },
    bfs(M) { const key = s => s.join(), Q = [[...M.s]], from = { [key(M.s)]: null }; while (Q.length) { const s = Q.shift(); if (s[0] === M.g[0] && s[1] === M.g[1]) { const out = []; let k = key(s); while (from[k]) { out.unshift(from[k][1]); k = from[k][0]; } return out; } for (const [t, n] of [['F', [s[0] + DX[s[2]], s[1] + DY[s[2]], s[2]]], ['L', [s[0], s[1], (s[2] + 3) % 4]], ['R', [s[0], s[1], (s[2] + 1) % 4]]]) { if (n[0] < 0 || n[1] < 0 || n[0] >= M.w || n[1] >= M.h || M.wall.has(n[0] + ',' + n[1]) || key(n) in from) continue; from[key(n)] = [key(s), t]; Q.push(n); } } return null; },
    text(P) { let o = ''; P.forEach((t, i) => { if (t === 'end') o += ' ]'; else if (t === 'else') o += ' ] әйтпесе ['; else o += `${i && !/(\[)$/.test(o.trim()) ? ', ' : ' '}${name(t).toLowerCase()}${t.startsWith('rep') || t === 'until' || t === 'if' ? ' [' : ''}`; }); return o.trim(); }
  };
  const map = (M, k) => { const z = 40; let o = ''; for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) o += `<rect x="${x * z + 1}" y="${y * z + 1}" width="${z - 2}" height="${z - 2}" rx="6" fill="${M.wall.has(x + ',' + y) ? '#B9C6E2' : '#fff'}" stroke="#DCE3EF"/>`; const [gx, gy] = M.g; return `<svg class="qfig bmap" data-m="${k}" viewBox="0 0 ${M.w * z} ${M.h * z}" width="${M.w * z}" role="img" aria-label="Карта: робот, қабырғалар және жалау">${o}<path d="M${gx * z + 13} ${gy * z + 33}V${gy * z + 8}" stroke="#17233F" stroke-width="2.5"/><path d="M${gx * z + 13} ${gy * z + 8}l17 6-17 7z" fill="#E4572E"/><polyline class="btr" fill="none" stroke="#257de0" stroke-width="3" stroke-dasharray="2 5" stroke-linecap="round"/><g class="bot"><circle r="13" fill="#17224F"/><path d="M0-9l7 13H-7z" fill="#FFC93C"/></g></svg>`; };
  const pose = (svg, p) => svg.querySelector('.bot').setAttribute('transform', `translate(${p.x * 40 + 20} ${p.y * 40 + 20}) rotate(${p.d * 90})`);
  const mapsFor = c => { // {maps, sol, lim, pal}
    const kind = `${c.b}${c.lv}`, r = c.r, rep = U.ri(r, 3, 4), bodies = [['F', 'R', 'F', 'L'], ['F', 'L', 'F', 'R'], ['F', 'F', 'R', 'F', 'L'], ['F', 'F', 'L', 'F', 'R'], ['F', 'R', 'F', 'F', 'L']], wrap = (n, B) => ['rep:' + n, ...B, 'end'];
    if (kind === '1e' || kind === '1m') for (;;) { const w = 5, h = 5, wall = new Set(), s = [U.ri(r, 0, 4), U.ri(r, 0, 4), U.ri(r, 0, 3)], g = [U.ri(r, 0, 4), U.ri(r, 0, 4)]; for (let i = 0; i < 8; i++) { const x = U.ri(r, 0, 4), y = U.ri(r, 0, 4); if ((x !== s[0] || y !== s[1]) && (x !== g[0] || y !== g[1])) wall.add(x + ',' + y); } const M = { w, h, wall, s, g }, P = Bot.bfs(M); if (P && P.length >= (c.lv === 'e' ? 3 : 7) && P.length <= (c.lv === 'e' ? 6 : 10)) return { maps: [M], sol: P, lim: P.length + 3, pal: ['F', 'L', 'R'] }; }
    for (let t = 0; t < 500; t++) {
      const B = U.pick(r, bodies), d = U.ri(r, 0, 3); let P, pal = ['F', 'L', 'R', 'rep'];
      if (kind === '1h' || kind === '2e') P = wrap(rep, B);
      else if (kind === '2m' || kind === '3e') P = U.pick(r, [['F', ...wrap(rep, B)], [...wrap(rep, B), 'F'], ['R', ...wrap(rep, B)], [...wrap(rep, B), 'R', 'F']]);
      else if (kind === '2h' || kind === '3m') P = U.pick(r, [wrap(3, [...wrap(U.ri(r, 3, 5), ['F']), U.pick(r, ['L', 'R'])]), wrap(2, [...wrap(3, ['F']), 'R', 'F', 'L']), wrap(3, [...wrap(3, ['F']), 'R', 'F', 'F', 'L']), wrap(2, [...wrap(4, ['F']), 'L', 'F', 'R'])]);
      else { // екі картаға бір бағдарлама
        const T = U.pick(r, ['L', 'R']), mk = () => { for (let q = 0; q < 200; q++) { const S = U.shuffle([5, 4, 4, 3, 2], r).slice(0, U.ri(r, 3, 4)).sort((a, b) => b - a), M = Bot.trace(S.flatMap((n, i) => [...Array(n).fill('F'), ...(i < S.length - 1 ? [T] : [])]), U.ri(r, 0, 3)); if (M) return M; } return null; }, maps = [mk(), mk()]; P = ['until', 'if', 'F', 'else', T, 'end', 'end'];
        if (maps.every(Boolean) && maps.every(M => Bot.run(P, M).ok)) return { maps, sol: P, lim: 5, pal: ['F', 'L', 'R', 'until', 'if'] }; continue;
      }
      const M = Bot.trace(P, d); if (M && Bot.run(P, M).ok) { const lim = Bot.count(P) + (c.b === 1 ? 1 : 0), raw = Bot.bfs(M); if (raw && raw.length > lim) return { maps: [M], sol: P, lim, pal }; }
    }
    const M = Bot.trace(wrap(3, bodies[0]), 1); return { maps: [M], sol: wrap(3, bodies[0]), lim: 5, pal: ['F', 'L', 'R', 'rep'] };
  };
  const blocks = c => {
    const Z = mapsFor(c), max = 14; const task = { id: 'm' + U.hash(Z.maps.map(M => [M.w, M.h, M.s, M.g, [...M.wall]].join(';')).join('|')).toString(36), q: `Роботты жалауға жеткіз. Ең көбі ${Z.lim} блок қолдан.${Z.maps.length > 1 ? ' Бір бағдарлама екі картада да жұмыс істеуі керек.' : ''}`, right: Bot.text(Z.sol), why: '',
      html: `<div class="flow2"><div class="qfigb bmaps">${Z.maps.map(map).join('')}</div><div><div class="chips bpal" lang="kk">${Z.pal.map(k => k === 'rep' ? [2, 3, 4, 5].map(n => `<button type="button" data-k="rep:${n}">${n} рет қайтала</button>`).join('') : `<button type="button" data-k="${k}">${NM[k]}</button>`).join('')}</div><div class="ord blist" lang="kk" aria-live="polite"></div><div class="row" style="margin-top:12px"><button class="btn small ghost" type="button" data-a="try">${icon('play')}Орындап көру</button><button class="btn small ghost" type="button" data-a="del">Блокты өшіру</button><button class="btn small ghost" type="button" data-a="clr">Тазалау</button></div><p class="sub bmsg" role="status" style="margin-top:10px"></p></div></div>`,
      bind(root, api) {
        let P = [], cur = -1, tm = null, end = false; const list = root.querySelector('.blist'), msg = root.querySelector('.bmsg'), V = [...root.querySelectorAll('.bmap')], stop = () => { clearInterval(tm); tm = null; }, home = () => { stop(); V.forEach((v, k) => { pose(v, { x: Z.maps[k].s[0], y: Z.maps[k].s[1], d: Z.maps[k].s[2] }); v.querySelector('.btr').setAttribute('points', ''); }); }; home();
        const mate = i => { let d = 0; for (let j = i; j < P.length; j++) { const t = P[j]; if (t.startsWith('rep') || t === 'until' || t === 'if') d++; if (t === 'end' && !--d) return j; } return P.length - 1; };
        const draw = () => { let d = 0; list.innerHTML = P.map((t, i) => { if (t === 'end' || t === 'else') d--; const o = `<button type="button" class="os ${i === cur ? 'set' : ''}" data-i="${i}" style="margin-left:${d * 22}px;width:calc(100% - ${d * 22}px);min-height:44px">${U.esc(name(t))}</button>`; if (t.startsWith('rep') || t === 'until' || t === 'if' || t === 'else') d++; return o; }).join('') || '<p class="sub">Блоктарды жоғарыдан таңда, олар осында жиналады.</p>'; const n = Bot.count(P); msg.textContent = `Блок саны: ${n} / ${Z.lim}. ${P.length && !end ? 'Жаңа блок белгіленген жолдың астына түседі.' : ''}`; list.querySelectorAll('.os').forEach(b => { b.disabled = end; b.onclick = () => { cur = +b.dataset.i; draw(); }; }); api.ready(n > 0 && n <= Z.lim); };
        root.querySelectorAll('.bpal button').forEach(b => { b.onclick = () => { const k = b.dataset.k; if (P.length >= max * 2) return; const add = k.startsWith('rep') || k === 'until' ? [k, 'end'] : k === 'if' ? ['if', 'else', 'end'] : [k]; P.splice(cur + 1, 0, ...add); cur++; home(); draw(); }; });
        root.querySelector('[data-a=clr]').onclick = () => { P = []; cur = -1; home(); draw(); };
        root.querySelector('[data-a=del]').onclick = () => { if (!P.length) return; let i = Math.max(0, cur); if (P[i] === 'end' || P[i] === 'else') { let j = i; while (j >= 0 && !((P[j].startsWith('rep') || P[j] === 'until' || P[j] === 'if') && mate(j) >= i)) j--; i = Math.max(0, j); } const m = P[i].startsWith('rep') || P[i] === 'until' || P[i] === 'if' ? mate(i) : i; if (m > i) { let d = 0; P = P.filter((t, j) => { if (j < i || j > m) return true; if (j === i || j === m) return false; if (t.startsWith('rep') || t === 'until' || t === 'if') d++; if (t === 'end') d--; return !(t === 'else' && d === 0); }); } else P.splice(i, 1); cur = Math.min(i - 1, P.length - 1); home(); draw(); };
        const show = (R, done) => { home(); let k = 0, i = 0; const fast = matchMedia('(prefers-reduced-motion:reduce)').matches, pts = p => `${p.x * 40 + 20},${p.y * 40 + 20}`; tm = setInterval(() => { if (!list.isConnected) return stop(); const r = R[k], p = r.tr[i]; if (!p || i > 120) { k++; i = 0; if (k >= R.length) { stop(); done && done(); } return; } pose(V[k], p); V[k].querySelector('.btr').setAttribute('points', r.tr.slice(0, i + 1).map(pts).join(' ')); if (!end) list.querySelectorAll('.os').forEach(b => b.classList.toggle('set', +b.dataset.i === p.i)); i++; }, fast ? 20 : 260); };
        const say = R => { const k = R.findIndex(r => !r.ok), r = R[k]; if (!r) return 'Робот жалауға жетті.'; const w = R.length > 1 ? `${k + 1}-картада ` : ''; return r.crash ? `${w}${r.tr.length}-әрекетте робот қабырғаға тірелді.`.replace(/^./, x => x.toUpperCase()) : r.loop ? `${w}бағдарлама тоқтамай айналып қалды.`.replace(/^./, x => x.toUpperCase()) : `${w}бағдарлама бітті, бірақ робот жалауға жетпеді.`.replace(/^./, x => x.toUpperCase()); };
        root.querySelector('[data-a=try]').onclick = () => { if (!P.length) return; const R = Z.maps.map(M => Bot.run(P, M)); show(R, () => { msg.textContent = say(R); }); };
        api.check(() => { end = true; stop(); const R = Z.maps.map(M => Bot.run(P, M)), ok = R.every(r => r.ok); root.querySelectorAll('button').forEach(b => { b.disabled = true; }); draw(); task.why = say(R) + (ok && Bot.count(P) < Z.lim ? ' Ең аз блоктан да үнемді!' : ''); show(R); return ok; }); draw();
      } }; return task;
  };

  Object.assign(TRAIN, {
    pc: { make: c => c.b === 1 ? place(c) : build(c) },
    blocks: { make: blocks, Bot },
    fill: { bank: true, make(c) {
      const x = bank('fill', c), it = { d: { c: x.c, a: x.a } }, F = QT.T.fill; let v = [];
      return { id: x.i + '~', idx: x.i, q: x.q, right: x.a.map(a => a[0]).join('  ;  '), why: `${x.why} Нәтижесі: ${x.o.replace(/\n/g, ' ')}`, html: F.html(it, []), bind(root, api) { F.bind(root, it, [], z => { v = z; api.ready(F.full(it, v)); }, () => api.go()); api.check(() => { F.lock(root, it, v); return F.ok(it, v); }); } };
    } },
    cyber: { bank: true, flat: true, make(c) {
      const x = bank('cyber', c), S = x.s.map(s => ({ ...s, o: U.shuffle(s.o, c.r) }));
      return { id: x.i + '~', idx: x.i, q: x.t, right: x.s.map((s, i) => `${i + 1}) ${s.o.find(o => o[1])[0]}`).join('; '), why: '', html: '<div class="cyb"></div>',
        bind(root, api) {
          const box = root.querySelector('.cyb'); let k = 0, pick = null, bad = 0, wait = false; const go = document.querySelector('.tgo');
          const step = () => { const s = S[k]; pick = null; wait = false; if (go) go.textContent = 'Тексеру'; box.insertAdjacentHTML('beforeend', `<div class="cst" lang="kk"><p class="sub">${k + 1}-қадам / ${S.length}</p><div class="exo"><b>${U.esc(s.m[0])}</b><p>${U.esc(s.m[1])}</p></div><p><b>${U.esc(s.q)}</b></p><div class="qopts">${s.o.map((o, i) => `<button class="qopt" type="button" data-k="${i}"><b>${'ABC'[i]}</b><span>${U.esc(o[0])}</span></button>`).join('')}</div></div>`); const el = box.lastElementChild, B = [...el.querySelectorAll('.qopt')]; B.forEach((b, i) => { b.onclick = () => { if (wait) return; pick = i; B.forEach(q => q.classList.toggle('picked', q === b)); api.ready(true); }; }); if (k) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
          step(); api.check(() => {
            if (wait) { k++; api.ready(false); step(); return null; }
            const s = S[k], B = [...box.lastElementChild.querySelectorAll('.qopt')]; B.forEach((b, i) => { b.disabled = true; if (s.o[i][1]) b.classList.add('ok'); else if (i === pick) b.classList.add('bad'); if (s.o[i][1] || i === pick) b.lastElementChild.insertAdjacentHTML('beforeend', `<small>${U.esc(s.o[i][2])}</small>`); }); if (!s.o[pick][1]) bad++;
            if (k < S.length - 1) { wait = true; if (go) go.textContent = 'Келесі қадам'; api.ready(true); return null; } return !bad;
          });
        } };
    } }
  });
  for (const k of ['pc', 'blocks', 'fill', 'cyber']) Object.assign(TRAIN[k], TRAINS[k]);
})();
