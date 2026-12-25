/* Ойындар: Марс роверы, Код аспазы, Логика электригі, Деректер детективі */
'use strict';

/* ---------- 5. МАРС РОВЕРЫ ---------- */
const ROVER_SVG = `<svg viewBox="0 0 40 40"><rect x="7" y="9" width="26" height="24" rx="7" fill="#fff" stroke="#16305e" stroke-width="3"/><rect x="2" y="10" width="6" height="9" rx="2" fill="#16305e"/><rect x="32" y="10" width="6" height="9" rx="2" fill="#16305e"/><rect x="2" y="23" width="6" height="9" rx="2" fill="#16305e"/><rect x="32" y="23" width="6" height="9" rx="2" fill="#16305e"/><path d="M20 2l7 9H13z" fill="#ff9a3c" stroke="#16305e" stroke-width="2"/><circle cx="20" cy="21" r="5" fill="#4fb3ff"/></svg>`;
GAMES.rover = {
  name: 'Марс роверы', icon: '🚀',
  story: 'Марсқа ровер қонды! Оны жерден басқарасың: командалар тізбегін жасап, роверді мақсатқа жеткіз.',
  goal: 'Команда блоктарын ретімен тізіп, роверді кедергілерден аман өткіз.',
  how: 'Төмендегі блоктарды бас — олар бағдарламаға қосылады. Бағдарламадағы блокты бассаң, ол өшеді. «▶ Іске қосу» бас.',
  start(st, d, api) {
    const mode = d.mode || 'basic', lv = api.lv, r = api.r;
    const n = d.size ? d.size[lv] : { e: 5, m: 6, h: 7 }[lv];
    const loops = mode === 'loop' || (d.loops && lv !== 'e');
    const pal = [['F', '⬆ Алға'], ['L', mode === 'gyro' ? '↺ 90° солға' : '↺ Солға'], ['R', mode === 'gyro' ? '↻ 90° оңға' : '↻ Оңға']];
    if (mode === 'gyro') pal.push(['U', '↻ 180°']);
    if (mode === 'sumo') pal.push(['US', '📡 Қарсыласқа дейін']);
    if (loops) pal.push(['LOOP2', '🔁 2 рет'], ['LOOP3', '🔁 3 рет'], ['LOOP4', '🔁 4 рет'], ['END', '⏹ Соңы']);
    const label = k => (pal.find(p => p[0] === k) || [k, k])[1];
    const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
    const maps = 2; let mi = 0, M, prog = [], running = false;
    const inG = (x, y) => x >= 0 && y >= 0 && x < n && y < n;
    const bfs = (m, s, g) => { const seen = new Set([s.join()]); let q = [s]; let dist = 0; while (q.length) { const nq = []; for (const [x, y] of q) { if (x === g[0] && y === g[1]) return dist; for (let k = 0; k < 4; k++) { const a = x + DX[k], b = y + DY[k]; if (inG(a, b) && !m.rock.has(a + ',' + b) && !seen.has(a + ',' + b)) { seen.add(a + ',' + b); nq.push([a, b]); } } } q = nq; dist++; } return -1; };
    const gen = () => {
      for (let t = 0; t < 400; t++) {
        const m = { rock: new Set(), line: new Set(), box: null };
        if (mode === 'line') {
          const L = { e: 6, m: 9, h: 12 }[lv]; let p = [[U.ri(r, 0, n - 1), n - 1]]; const used = new Set([p[0].join()]);
          for (let s = 0; s < 60 && p.length < L; s++) { const [x, y] = p[p.length - 1]; const k = U.pick(r, [0, 0, 1, 3]); const a = x + DX[k], b = y + DY[k]; if (!inG(a, b) || used.has(a + ',' + b)) continue; let touch = 0; for (let q = 0; q < 4; q++) if (used.has((a + DX[q]) + ',' + (b + DY[q]))) touch++; if (touch > 1) continue; p.push([a, b]); used.add(a + ',' + b); }
          if (p.length < L) continue;
          p.forEach(c => m.line.add(c.join()));
          const d0 = [0, 1, 2, 3].find(k => p[0][0] + DX[k] === p[1][0] && p[0][1] + DY[k] === p[1][1]);
          return Object.assign(m, { s: p[0], dir: d0, g: p[p.length - 1] });
        }
        if (mode === 'sumo') {
          const bx = U.ri(r, 1, n - 2), by = U.ri(r, 1, n - 2); let sx, sy, dir;
          if (lv === 'e') { sx = bx; sy = n - 1; dir = 0; if (sy - by < 2) continue; }
          else { sx = U.ri(r, 0, n - 1); sy = U.ri(r, 0, n - 1); dir = U.ri(r, 0, 3); if (sx === bx || sy === by) continue; }
          if (lv === 'h') { for (let i = 0; i < 2; i++) { const a = U.ri(r, 0, n - 1), b = U.ri(r, 0, n - 1); if ((a !== bx || b !== by) && (a !== sx || b !== sy)) m.rock.add(a + ',' + b); } }
          return Object.assign(m, { s: [sx, sy], dir, box: [bx, by], g: null });
        }
        const den = { e: .14, m: .2, h: .26 }[lv];
        for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (r() < den) m.rock.add(x + ',' + y);
        const s = [U.ri(r, 0, n - 1), n - 1], g = [U.ri(r, 0, n - 1), U.ri(r, 0, Math.floor(n / 2) - 1)];
        m.rock.delete(s.join()); m.rock.delete(g.join());
        const ds = bfs(m, s, g);
        if (ds < n - 1 || (lv !== 'e' && s[0] === g[0])) continue;
        return Object.assign(m, { s, dir: 0, g });
      }
      return { rock: new Set(), line: new Set(), s: [0, n - 1], dir: 0, g: [n - 1, 0], box: null };
    };
    const flat = () => { const out = []; const stack = [{ body: [], times: 1 }]; prog.forEach((b, i) => { if (b.startsWith('LOOP')) stack.push({ body: [], times: +b.slice(4) }); else if (b === 'END') { if (stack.length > 1) { const L = stack.pop(); for (let t = 0; t < L.times; t++) stack[stack.length - 1].body.push(...L.body); } } else stack[stack.length - 1].body.push([b, i]); }); while (stack.length > 1) { const L = stack.pop(); for (let t = 0; t < L.times; t++) stack[stack.length - 1].body.push(...L.body); } return stack[0].body; };
    let rv, roverEl, boxPos, ro;
    const cellAt = (x, y) => st.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
    const place = () => { const c = cellAt(rv.x, rv.y); if (!c || !roverEl) return; roverEl.style.left = c.offsetLeft + 'px'; roverEl.style.top = c.offsetTop + 'px'; roverEl.style.width = c.offsetWidth + 'px'; roverEl.style.height = c.offsetHeight + 'px'; roverEl.style.transform = `rotate(${rv.rot}deg)`; };
    const drawBox = () => { st.querySelectorAll('.cell .bx').forEach(e => e.remove()); if (boxPos && inG(...boxPos)) cellAt(...boxPos).insertAdjacentHTML('beforeend', '<span class="bx">🤖</span>'); };
    const drawProg = () => {
      const p = st.querySelector('.prog');
      p.innerHTML = prog.length ? prog.map((b, i) => `<button class="blk ${b.replace(/\d/, '')}" data-i="${i}" aria-label="Өшіру: ${U.esc(label(b))}">${U.esc(label(b))}</button>`).join('') : '<span style="color:#3d5688;font-weight:700;padding:8px">Бағдарлама бос. Төмендегі блоктарды бас.</span>';
      p.querySelectorAll('.blk').forEach(b => b.onclick = () => { if (running) return; prog.splice(+b.dataset.i, 1); drawProg(); });
    };
    const load = () => {
      if (mi >= maps) return api.done();
      M = gen(); prog = []; running = false;
      api.hud(`🗺️ ${mi + 1}/${maps}`);
      const tasks = { basic: 'Роверді 🚩 жалауға жеткіз. Тастарға 🪨 соқтықпа!', gyro: 'Гироскоп бұрылысты дәл градуспен өлшейді. Роверді 🚩 жалауға жеткіз.', loop: 'Роверді 🚩 жалауға жеткіз. Қайталанатын бөлікті 🔁 циклге сал!', line: 'Түс датчигі көк сызықты көреді. Тек көк сызық бойымен жүріп, 🚩 жалауға жет!', sumo: 'Робо-сумо! Қарсылас роботты 🤖 рингтен (тақтадан) итеріп шығар. Ультрадыбыстық датчик 📡 қарсыласқа дейінгі қашықтықты өлшейді.' };
      st.innerHTML = `<div class="task">${U.esc(d.task || tasks[mode] || tasks.basic)}</div><div class="rv"><div class="mars" style="grid-template-columns:repeat(${n},minmax(0,1fr))">
        ${Array.from({ length: n * n }, (_, i) => { const x = i % n, y = Math.floor(i / n), k = x + ',' + y; return `<div class="cell ${M.line.has(k) ? 'line' : ''} ${mode === 'sumo' ? 'ring' : ''}" data-x="${x}" data-y="${y}">${M.rock.has(k) ? '🪨' : M.g && M.g[0] === x && M.g[1] === y ? '🚩' : ''}</div>`; }).join('')}
        <div class="rover">${ROVER_SVG}</div></div>
        <div><b>Бағдарлама:</b><div class="prog"></div><div class="palette">${pal.map(([k, t]) => `<button class="blk ${k.replace(/\d/, '')}" data-k="${k}">${t}</button>`).join('')}</div>
        <div class="row" style="justify-content:flex-start"><button class="btn green" id="run">▶ Іске қосу</button><button class="btn ghost" id="clr">⟲ Тазалау</button></div></div></div>`;
      roverEl = st.querySelector('.rover'); rv = { x: M.s[0], y: M.s[1], dir: M.dir, rot: M.dir * 90 }; boxPos = M.box ? M.box.slice() : null;
      requestAnimationFrame(place); drawBox(); drawProg();
      if (ro) ro.disconnect(); ro = new ResizeObserver(place); ro.observe(st.querySelector('.mars'));
      st.querySelectorAll('.palette .blk').forEach(b => b.onclick = () => { if (running) return; if (prog.length >= 40) return api.note('Бағдарлама тым ұзын.'); prog.push(b.dataset.k); drawProg(); });
      st.querySelector('#clr').onclick = () => { if (!running) { prog = []; drawProg(); } };
      st.querySelector('#run').onclick = run;
    };
    const reset = () => { rv = { x: M.s[0], y: M.s[1], dir: M.dir, rot: M.dir * 90 }; boxPos = M.box ? M.box.slice() : null; place(); drawBox(); };
    let timer;
    const run = () => {
      if (running) return; if (!prog.length) return api.note('Алдымен блоктарды қос.');
      reset(); running = true; const steps = flat(); let i = 0;
      const fail = msg => { running = false; api.bad(msg, st.querySelector('.mars')); setTimeout(() => { reset(); st.querySelectorAll('.prog .blk').forEach(b => b.classList.remove('cur')); }, 1500); };
      const win = msg => { running = false; api.good(st.querySelector('.mars'), msg); setTimeout(() => { mi++; load(); }, 1600); };
      const tick = () => {
        st.querySelectorAll('.prog .blk').forEach(b => b.classList.remove('cur'));
        if (i >= steps.length || i > 200) {
          if (mode === 'sumo') return fail('Бағдарлама бітті, бірақ қарсылас рингте қалды. Оны шетке дейін итер!');
          return fail('Бағдарлама бітті, бірақ ровер 🚩 жалауға жетпеді. Қадамдарды санап, тағы блок қос.');
        }
        const [op, pi] = steps[i++]; const pb = st.querySelector(`.prog .blk[data-i="${pi}"]`); if (pb) pb.classList.add('cur');
        if (op === 'L') { rv.dir = (rv.dir + 3) % 4; rv.rot -= 90; }
        else if (op === 'R') { rv.dir = (rv.dir + 1) % 4; rv.rot += 90; }
        else if (op === 'U') { rv.dir = (rv.dir + 2) % 4; rv.rot += 180; }
        else {
          let cnt = op === 'US' ? 99 : 1, moved = false;
          while (cnt-- > 0) {
            const nx = rv.x + DX[rv.dir], ny = rv.y + DY[rv.dir];
            if (op === 'US' && (!inG(nx, ny) || (boxPos && boxPos[0] === nx && boxPos[1] === ny) || M.rock.has(nx + ',' + ny))) break;
            if (!inG(nx, ny)) { place(); return fail(mode === 'sumo' ? 'Ровердің өзі рингтен шығып кетті! Қарсыласқа бағытталғанын тексер.' : 'Ровер картаның шетінен шығып кетті! Бағытын тексер.'); }
            if (M.rock.has(nx + ',' + ny)) { place(); return fail(`Ровер тасқа соқтығысты (${i}-команда). Алдында тас болса, бұрылу керек.`); }
            if (boxPos && boxPos[0] === nx && boxPos[1] === ny) {
              const bx = nx + DX[rv.dir], by = ny + DY[rv.dir];
              if (M.rock.has(bx + ',' + by)) { return fail('Қарсыласты тасқа тіреп тастадың — ол қозғалмайды. Басқа жақтан итер.'); }
              boxPos = [bx, by]; rv.x = nx; rv.y = ny; moved = true;
              if (!inG(bx, by)) { boxPos = null; place(); drawBox(); return win('Жеңіс! Қарсылас рингтен шықты!'); }
              continue;
            }
            rv.x = nx; rv.y = ny; moved = true;
            if (mode === 'line' && !M.line.has(nx + ',' + ny)) { place(); return fail('Ровер көк сызықтан шығып кетті! Түс датчигі сызықты жоғалтты. Бұрылыстарды тексер.'); }
          }
          if (op === 'US' && !moved) api.note('📡 Датчик: алда кедергі тым жақын.');
        }
        place(); drawBox();
        if (M.g && rv.x === M.g[0] && rv.y === M.g[1]) return win(prog.length <= 8 ? 'Мақсатқа жеттің! Бағдарлама қысқа әрі нақты.' : 'Ровер мақсатқа жетті!');
        timer = setTimeout(tick, 380);
      };
      timer = setTimeout(tick, 200);
    };
    api.clean(() => { clearTimeout(timer); if (ro) ro.disconnect(); });
    load();
  }
};

/* ---------- 6. КОД АСПАЗЫ ---------- */
GAMES.chef = {
  name: 'Код аспазы', icon: '👩‍🍳',
  story: 'Цифрлық ас үйге тапсырыс түсті! Код жолдары — ингредиенттер. Оларды рецепт бойынша дұрыс ретпен қоссаң ғана «тағам» — дұрыс нәтиже шығады.',
  goal: 'Жолдарды дұрыс ретпен жинап, тапсырыстағы нәтижені шығар.',
  how: 'Сөредегі жолдарды кезекпен бас: бірінші, екінші, үшінші... Артық «ингредиенттен» сақ бол!',
  start(st, d, api) {
    const rec = arr(U.lvl(d, api.lv)); let ri = 0;
    const show = () => {
      if (ri >= rec.length) return api.done();
      const R = rec[ri]; let pos = 0, miss = 0;
      const plain = R.p || d.plain;
      const items = U.shuffle(R.s.map((t, i) => ({ t, i })).concat((R.x || []).map(x => ({ t: x[0], x: x[1] }))), api.r);
      api.hud(`🍲 ${ri + 1}/${rec.length}`);
      st.innerHTML = `<div class="task">🧾 Тапсырыс: ${U.esc(R.g)}</div><div class="kit"><div><b>${plain ? 'Рецепт (рет)' : 'Қазан (код)'}:</b><div class="pot ${plain ? 'plain' : ''}"><ol></ol></div><div class="outbox"></div></div>
        <div><b>Сөре:</b><div class="ing ${plain ? 'plain' : ''}">${items.map((o, k) => `<button class="chip" data-k="${k}">${U.esc(o.t)}</button>`).join('')}</div></div></div>`;
      const ol = st.querySelector('.pot ol');
      st.querySelectorAll('.ing .chip').forEach(b => b.onclick = () => {
        const o = items[+b.dataset.k];
        st.querySelectorAll('.chip.hint').forEach(h => h.classList.remove('hint'));
        if (o.x) { b.classList.add('is-wrong'); b.disabled = true; api.bad('Бұл артық жол: ' + o.x, b); return; }
        if (o.t === R.s[pos]) {
          b.remove(); ol.insertAdjacentHTML('beforeend', `<li>${U.esc(o.t)}</li>`); U.flash(ol.lastElementChild, true); pos++; miss = 0;
          if (pos === R.s.length) {
            st.querySelectorAll('.ing .chip').forEach(c => c.disabled = true);
            if (R.o != null) st.querySelector('.outbox').innerHTML = `<div class="out">${plain ? '✔ ' : '▶ Нәтиже:\n'}${U.esc(R.o)}</div>`;
            api.good(st.querySelector('.pot'), plain ? 'Рет дұрыс!' : 'Тағам дайын! Код дұрыс жұмыс істейді.');
            setTimeout(() => { ri++; show(); }, 2200);
          } else api.say(`Жарайсың! ${pos}/${R.s.length} жол дайын.`, 'happy');
        } else {
          miss++;
          api.bad(R.w && R.w[pos] ? R.w[pos] : (plain ? 'Бұл қадам кейінірек келеді. Алдымен не істелуі керек екенін ойла.' : 'Бұл жол кейінірек керек. Компьютер кодты жоғарыдан төмен орындайды — алдымен не дайын болуы керек?'), b);
          if (miss >= 2) { const need = [...st.querySelectorAll('.ing .chip')].find(c => items[+c.dataset.k].t === R.s[pos] && !items[+c.dataset.k].x); if (need) need.classList.add('hint'); }
        }
      });
    };
    show();
  }
};

/* ---------- 7. ЛОГИКА ЭЛЕКТРИГІ ---------- */
GAMES.logic = {
  name: 'Логика электригі', icon: '💡',
  story: 'Қала шамдары сөніп қалды! Сен — логика электригісің. Қосқыштар мен логикалық элементтерді дұрыс баптасаң, шам жанады.',
  goal: 'Логикалық элементтердің жұмысын түсініп, шамды жақ.',
  how: 'Тапсырма түріне қарай: қосқыштарды бас та «⚡ Ток беру», немесе бос орынға элемент таңда, немесе ақиқат кестесін толтыр.',
  start(st, d, api) {
    const r = api.r, lv = api.lv;
    const lang = d.lang || 'kz';
    const NM = { kz: { AND: 'ЖӘНЕ', OR: 'НЕМЕСЕ', NOT: 'ЕМЕС', XOR: 'XOR', NAND: 'ЖӘНЕ-ЕМЕС', NOR: 'НЕМЕСЕ-ЕМЕС' }, py: { AND: 'and', OR: 'or', NOT: 'not', XOR: '!=', NAND: 'not and', NOR: 'not or' }, en: { AND: 'AND', OR: 'OR', NOT: 'NOT', XOR: 'XOR', NAND: 'NAND', NOR: 'NOR' } }[lang];
    const modes = Object.assign({ e: 'switch', m: 'gate', h: 'table' }, d.modes || {});
    const mode = modes[lv];
    const nv = (d.vars || { e: 2, m: 2, h: 3 })[lv];
    const names = (d.inputs || ['A', 'B', 'C']).slice(0, nv);
    const gates = d.gates || ['AND', 'OR', 'NOT'];
    const bins = gates.filter(g => g !== 'NOT');
    const F = { AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b) };
    const ev = (t, v, ex) => { if (t.v != null) return v[t.v]; if (t.op === 'NOT') { const a = ev(t.a, v, ex); const o = 1 - a; if (ex) ex.push(`${NM.NOT}: ${a} → ${o}`); return o; } const a = ev(t.a, v, ex), b = ev(t.b, v, ex); const op = t.q ? t.cur : t.op; if (!op) return 0; const o = F[op](a, b); if (ex) ex.push(`${NM[op]}: ${a} және ${b} → ${o}`); return o; };
    const genT = (dep) => { if (dep === 0 || (dep < 2 && r() < .3)) return { v: U.ri(r, 0, nv - 1) }; if (gates.includes('NOT') && r() < .22) return { op: 'NOT', a: genT(dep - 1) }; return { op: U.pick(r, bins), a: genT(dep - 1), b: genT(dep - 1) }; };
    const vars = t => t.v != null ? new Set([t.v]) : new Set([...vars(t.a), ...(t.b ? vars(t.b) : [])]);
    const rows = () => Array.from({ length: 2 ** nv }, (_, i) => [...i.toString(2).padStart(nv, '0')].map(Number));
    const maxDep = lv === 'e' ? 2 : lv === 'm' ? 2 : 3;
    const make = () => {
      for (let t = 0; t < 500; t++) {
        const T = genT(maxDep); if (T.v != null || vars(T).size < nv) continue;
        const outs = rows().map(v => ev(T, v));
        const ones = outs.filter(Boolean).length;
        if (mode === 'switch' && ones !== 1 && !(nv === 3 && ones === 2)) continue;
        if (mode === 'table' && (ones === 0 || ones === outs.length)) continue;
        if (mode === 'gate') {
          const gs = []; (function walk(x) { if (x.op && x.op !== 'NOT') gs.push(x); if (x.a) walk(x.a); if (x.b) walk(x.b); })(T);
          if (!gs.length) continue; const q = U.pick(r, gs); q.q = true; q.cur = null; const target = outs;
          const dist = bins.filter(o => { q.cur = o; return rows().map(v => ev(T, v)).join() !== target.join(); });
          q.cur = null; if (!dist.length) continue;
          return { T, q, target };
        }
        return { T, outs };
      }
      return { T: { op: 'AND', a: { v: 0 }, b: { v: 1 } }, outs: [0, 0, 0, 1] };
    };
    const svgOf = (T, vals, lit) => {
      const lv2 = []; let leaf = 0; let maxL = 0;
      (function lay(x, l) { x.l = l; maxL = Math.max(maxL, l); if (x.v != null) { x.row = leaf++; return; } lay(x.a, l + 1); if (x.b) lay(x.b, l + 1); })(T, 0);
      const W = 640, rowH = 62, H = Math.max(150, leaf * rowH + 30), step = (W - 230) / Math.max(1, maxL);
      const pos = x => { if (x.v != null) { x.x = 50; x.y = 40 + x.row * rowH; } else { pos(x.a); if (x.b) pos(x.b); x.x = 60 + (maxL - x.l) * step + 30; x.y = x.b ? (x.a.y + x.b.y) / 2 : x.a.y; } };
      pos(T);
      let out = ''; const col = v => v == null ? '#9fb6cf' : v ? '#ffb400' : '#9fb6cf';
      const walk = x => { if (x.v != null) { const v = vals ? vals[x.v] : null; out += `<rect x="${x.x - 34}" y="${x.y - 18}" width="68" height="36" rx="10" fill="${v ? '#fff3b0' : '#fff'}" stroke="#16305e" stroke-width="2.5"/><text x="${x.x}" y="${x.y + 5}" text-anchor="middle" font-size="${names[x.v].length > 4 ? 11 : 15}" font-weight="900">${U.esc(names[x.v])}${v != null ? '=' + v : ''}</text>`; return; }
        [x.a, x.b].filter(Boolean).forEach((c, i, A) => { walk(c); const ty = A.length === 2 ? x.y + (i ? 10 : -10) : x.y; const cv = vals ? ev(c, vals) : null; out += `<path d="M${c.x + (c.v != null ? 34 : 44)} ${c.y} H${(c.x + x.x) / 2 + 10} V${ty} H${x.x - 44}" fill="none" stroke="${col(cv)}" stroke-width="5" stroke-linejoin="round"/>`; });
        const op = x.q ? x.cur : x.op; out += `<rect x="${x.x - 44}" y="${x.y - 22}" width="88" height="44" rx="12" fill="${x.q ? '#fff8d6' : '#e1d6ff'}" stroke="#16305e" stroke-width="2.5" ${x.q ? 'stroke-dasharray="6 4"' : ''}/><text x="${x.x}" y="${x.y + 5}" text-anchor="middle" font-size="${op && NM[op].length > 6 ? 11 : 15}" font-weight="900">${op ? NM[op] : '?'}</text>`; };
      walk(T);
      const ov = vals ? ev(T, vals) : null;
      out += `<path d="M${T.x + 44} ${T.y} H${W - 70}" stroke="${col(ov)}" stroke-width="5"/><circle cx="${W - 44}" cy="${T.y}" r="${lit ? 26 : 22}" fill="${lit ? '#ffe14d' : '#eef3f9'}" stroke="#16305e" stroke-width="3"/>${lit ? `<circle cx="${W - 44}" cy="${T.y}" r="36" fill="#ffe14d" opacity=".35"/>` : ''}<text x="${W - 44}" y="${T.y + 7}" text-anchor="middle" font-size="20">💡</text>`;
      return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Логикалық сызба">${out}</svg>`;
    };
    const N = 3; let ci = 0;
    const next = () => {
      if (ci >= N) return api.done();
      api.hud(`💡 ${ci + 1}/${N}`);
      const C = make();
      if (mode === 'switch') {
        const v = Array(nv).fill(0); let shown = false;
        const draw = (lit) => {
          st.innerHTML = `<div class="task">${U.esc(d.task || 'Қосқыштарды баптап, шамды жақ! Дайын болсаң «⚡ Ток беру» бас.')}</div><div class="circ">${svgOf(C.T, shown ? v : null, lit)}</div>
          <div class="sw">${names.map((nm, i) => `<button class="${v[i] ? 'on' : ''}" data-i="${i}" aria-pressed="${!!v[i]}">${U.esc(nm)}: ${v[i] ? '1 (қосулы)' : '0 (сөнулі)'}</button>`).join('')}</div>
          <div class="row"><button class="btn yellow" id="pw">⚡ Ток беру</button></div>`;
          st.querySelectorAll('.sw button').forEach(b => b.onclick = () => { v[+b.dataset.i] ^= 1; shown = false; draw(false); });
          st.querySelector('#pw').onclick = () => {
            const ex = []; const o = ev(C.T, v, ex); shown = true; draw(!!o);
            if (o) { api.good(st.querySelector('.circ'), 'Шам жанды! ' + ex.join('; ')); st.querySelectorAll('button').forEach(b => b.disabled = true); setTimeout(() => { ci++; next(); }, 1800); }
            else api.bad('Шам жанбады. Тізбек бойынша: ' + ex.join('; ') + '. Қай кіріс өзгеру керек?', st.querySelector('.circ'));
          };
        };
        draw(false);
      } else if (mode === 'gate') {
        const R = rows();
        st.innerHTML = `<div class="task">Сызбадағы <b>?</b> орнына қай элемент қойсаң, шам кестедегідей жанады?</div><div class="circ">${svgOf(C.T, null, false)}</div>
          <table class="tt"><tr>${names.map(n => `<th>${U.esc(n)}</th>`).join('')}<th>💡</th></tr>${R.map((v, i) => `<tr>${v.map(x => `<td>${x}</td>`).join('')}<td><b>${C.target[i]}</b></td></tr>`).join('')}</table>
          <div class="sw">${U.shuffle(bins, r).map(g => `<button data-g="${g}">${NM[g]}</button>`).join('')}</div>`;
        st.querySelectorAll('.sw button').forEach(b => b.onclick = () => {
          C.q.cur = b.dataset.g; const got = R.map(v => ev(C.T, v));
          const bad = got.findIndex((x, i) => x !== C.target[i]);
          if (bad < 0) { st.querySelector('.circ').innerHTML = svgOf(C.T, null, true); api.good(st.querySelector('.circ'), `${NM[b.dataset.g]} элементі барлық жолда дұрыс!`); st.querySelectorAll('.sw button').forEach(x => x.disabled = true); setTimeout(() => { ci++; next(); }, 1700); }
          else { const v = R[bad]; const ex = []; ev(C.T, v, ex); b.classList.add('is-wrong'); b.disabled = true; api.bad(`${NM[b.dataset.g]} қойсақ: ${names.map((n, i) => n + '=' + v[i]).join(', ')} кезінде шам ${got[bad]} болады (${ex.join('; ')}), ал кестеде ${C.target[bad]}.`, b); C.q.cur = null; }
        });
      } else {
        const R = rows(); const ans = R.map(() => null);
        const draw = () => {
          st.innerHTML = `<div class="task">Ақиқат кестесін толтыр: әр жолда шам жана ма (1) әлде жоқ па (0)? Ұяшықты басып өзгерт.</div><div class="circ">${svgOf(C.T, null, false)}</div>
          <table class="tt"><tr>${names.map(n => `<th>${U.esc(n)}</th>`).join('')}<th>💡</th></tr>${R.map((v, i) => `<tr>${v.map(x => `<td>${x}</td>`).join('')}<td><button data-i="${i}">${ans[i] == null ? '?' : ans[i]}</button></td></tr>`).join('')}</table>
          <div class="row"><button class="btn green" id="chk">✔ Тексеру</button></div>`;
          st.querySelectorAll('.tt button').forEach(b => b.onclick = () => { const i = +b.dataset.i; ans[i] = ans[i] == null ? 1 : ans[i] ? 0 : 1; b.textContent = ans[i]; });
          st.querySelector('#chk').onclick = () => {
            if (ans.some(a => a == null)) return api.note('Барлық жолды толтыр.');
            const wrong = R.map((v, i) => i).filter(i => ans[i] !== C.outs[i]);
            if (!wrong.length) { api.good(st.querySelector('.tt'), 'Кесте толық дұрыс!'); st.querySelectorAll('button').forEach(b => b.disabled = true); setTimeout(() => { ci++; next(); }, 1600); }
            else { const i = wrong[0], ex = []; ev(C.T, R[i], ex); wrong.forEach(w => { const c = st.querySelector(`.tt button[data-i="${w}"]`); c.classList.add('is-wrong'); }); api.bad(`${wrong.length} жол қате. Мысалы ${names.map((n, k) => n + '=' + R[i][k]).join(', ')}: ${ex.join('; ')} → ${C.outs[i]}.`, st.querySelector('.tt')); }
          };
        };
        draw();
      }
    };
    next();
  }
};

/* ---------- 8. ДЕРЕКТЕР ДЕТЕКТИВІ ---------- */
const DATASETS = {
  students(r, n) {
    const names = U.shuffle(['Айгерім', 'Нұрлан', 'Дана', 'Ерлан', 'Әсел', 'Бекзат', 'Мадина', 'Тимур', 'Жансая', 'Арман', 'Аружан', 'Санжар', 'Томирис', 'Алихан', 'Дильназ'], r).slice(0, n);
    const uq = (lo, hi) => U.shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), r).slice(0, n);
    const m = uq(50, 100), inf = uq(50, 100);
    return { title: 'Оқушылар', cols: [['Аты', 's'], ['Қала', 'c'], ['Математика', 'n'], ['Информатика', 'n']], rows: names.map((a, i) => [a, U.pick(r, ['Алматы', 'Астана', 'Шымкент', 'Ақтөбе']), m[i], inf[i]]) };
  },
  shop(r, n) {
    const items = U.shuffle([['Алма', 'Жеміс'], ['Банан', 'Жеміс'], ['Алмұрт', 'Жеміс'], ['Жүзім', 'Жеміс'], ['Сүт', 'Сүт өнімі'], ['Айран', 'Сүт өнімі'], ['Ірімшік', 'Сүт өнімі'], ['Сәбіз', 'Көкөніс'], ['Қияр', 'Көкөніс'], ['Картоп', 'Көкөніс'], ['Шырын', 'Сусын'], ['Су', 'Сусын'], ['Шай', 'Сусын']], r).slice(0, n);
    const p = U.shuffle(Array.from({ length: 60 }, (_, i) => 150 + i * 30), r), q = U.shuffle(Array.from({ length: 40 }, (_, i) => i + 2), r);
    return { title: 'Дүкен', cols: [['Тауар', 's'], ['Санат', 'c'], ['Бағасы', 'n'], ['Саны', 'n']], rows: items.map((it, i) => [it[0], it[1], p[i], q[i]]) };
  },
  weather(r, n) {
    const c = U.shuffle(['Алматы', 'Астана', 'Шымкент', 'Ақтау', 'Атырау', 'Қарағанды', 'Павлодар', 'Түркістан', 'Тараз', 'Өскемен', 'Қостанай', 'Орал'], r).slice(0, n);
    const t = U.shuffle(Array.from({ length: 41 }, (_, i) => i - 10), r), w = U.shuffle(Array.from({ length: 30 }, (_, i) => i), r), wi = U.shuffle(Array.from({ length: 18 }, (_, i) => i + 1), r);
    return { title: 'Ауа райы', cols: [['Қала', 's'], ['Аймақ', 'c'], ['Температура', 'n'], ['Жауын, мм', 'n'], ['Жел, м/с', 'n']], rows: c.map((x, i) => [x, U.pick(r, ['Оңтүстік', 'Солтүстік', 'Батыс', 'Шығыс']), t[i], w[i], wi[i]]) };
  },
  devices(r, n) {
    const nm = U.shuffle(['Aurora X1', 'Nomad 5', 'Steppe Pro', 'Kokpar S', 'Altai Mini', 'Saryarka 9', 'Tulpar Neo', 'Zhetysu A3', 'Baikonur Z', 'Kaspi Lite', 'Ertis M2', 'Oasis 7'], r).slice(0, n);
    const b = U.shuffle(Array.from({ length: 60 }, (_, i) => 3000 + i * 50), r), pr = U.shuffle(Array.from({ length: 80 }, (_, i) => 60000 + i * 5000), r);
    return { title: 'Смартфондар', cols: [['Модель', 's'], ['Жады, ГБ', 'c'], ['Батарея, мА·сағ', 'n'], ['Бағасы, ₸', 'n']], rows: nm.map((x, i) => [x, U.pick(r, ['64', '128', '256', '512']), b[i], pr[i]]) };
  },
  sport(r, n) {
    const names = U.shuffle(['Ерасыл', 'Айдана', 'Нұрсұлтан', 'Ләйлә', 'Дәулет', 'Камила', 'Ислам', 'Аяулым', 'Рустем', 'Мөлдір', 'Ақжол', 'Жанель'], r).slice(0, n);
    const p = U.shuffle(Array.from({ length: 60 }, (_, i) => i + 5), r), g = U.shuffle(Array.from({ length: 20 }, (_, i) => i + 3), r);
    return { title: 'Турнир', cols: [['Ойыншы', 's'], ['Команда', 'c'], ['Ұпай', 'n'], ['Ойын саны', 'n']], rows: names.map((x, i) => [x, U.pick(r, ['Барыс', 'Қыран', 'Сұңқар', 'Тұлпар']), p[i], g[i]]) };
  },
  parts(r, n) {
    const tp = [['Процессор', ['CPU Alfa 4', 'CPU Alfa 6', 'CPU Beta 8']], ['Жады', ['RAM 8 ГБ', 'RAM 16 ГБ', 'RAM 32 ГБ']], ['Диск', ['SSD 512 ГБ', 'SSD 1 ТБ', 'HDD 2 ТБ']], ['Видеокарта', ['GPU G1', 'GPU G3', 'GPU G5']]];
    const all = []; tp.forEach(([t, xs]) => xs.forEach(x => all.push([x, t])));
    const pick = U.shuffle(all, r).slice(0, n); const pr = U.shuffle(Array.from({ length: 50 }, (_, i) => 15000 + i * 4000), r), w = U.shuffle(Array.from({ length: 40 }, (_, i) => 5 + i * 5), r);
    return { title: 'Бөлшектер', cols: [['Бөлшек', 's'], ['Түрі', 'c'], ['Бағасы, ₸', 'n'], ['Қуаты, Вт', 'n']], rows: pick.map((x, i) => [x[0], x[1], pr[i], w[i]]) };
  },
  sales(r, n) {
    const m = ['Қаңтар', 'Ақпан', 'Наурыз', 'Сәуір', 'Мамыр', 'Маусым', 'Шілде', 'Тамыз', 'Қыркүйек', 'Қазан', 'Қараша', 'Желтоқсан'].slice(0, n);
    const a = 10 * U.ri(r, 5, 30), k = 5 * U.ri(r, 2, 8);
    return { title: 'Сатылым', k, a, cols: [['Ай', 's'], ['Сатылым, дана', 'n']], rows: m.map((x, i) => [x, a + k * i]), names: ['Қаңтар', 'Ақпан', 'Наурыз', 'Сәуір', 'Мамыр', 'Маусым', 'Шілде', 'Тамыз', 'Қыркүйек', 'Қазан', 'Қараша', 'Желтоқсан'] };
  },
  matrix(r, n) {
    const c = Math.min(5, n); return { title: 'Массив a', matrix: true, cols: Array.from({ length: c }, (_, j) => [String(j), 'n']), rows: Array.from({ length: Math.min(5, n) }, () => Array.from({ length: c }, () => U.ri(r, 1, 30))) };
  }
};
const L2 = n => String.fromCharCode(65 + n);
const DCASES = {
  max(D, r, dir = 1) { const c = U.pick(r, D.num); const ord = D.rows.map((_, i) => i).sort((a, b) => dir * (D.rows[b][c] - D.rows[a][c])); const i = ord[0]; return { q: `«${D.cols[c][0]}» бағаны бойынша ${dir > 0 ? 'ең үлкен' : 'ең кіші'} мәні бар жолды тап.`, kind: 'row', ans: i, why: `«${D.cols[c][0]}» бойынша ${dir > 0 ? 'кему' : 'өсу'} ретімен сұрыптасаң, бірінші — ${D.rows[i][0]} (${D.rows[i][c]}).` }; },
  min(D, r) { return DCASES.max(D, r, -1); },
  fmax(D, r) { const t = D.cat; const vals = [...new Set(D.rows.map(x => x[t]))].filter(v => D.rows.filter(x => x[t] === v).length >= 2); if (!vals.length) return DCASES.max(D, r); const v = U.pick(r, vals); const c = U.pick(r, D.num); const sub = D.rows.map((x, i) => i).filter(i => D.rows[i][t] === v); const i = sub.sort((a, b) => D.rows[b][c] - D.rows[a][c])[0]; return { q: `«${D.cols[t][0]}» = ${v} болатындар ішінен «${D.cols[c][0]}» ең үлкен жолды тап.`, kind: 'row', ans: i, why: `Сүзгі: ${v} → ${sub.length} жол қалады. Олардың ішінде «${D.cols[c][0]}» ең үлкені — ${D.rows[i][0]} (${D.rows[i][c]}).` }; },
  count(D, r, cf) { const c = U.pick(r, D.num); const vs = D.rows.map(x => x[c]).sort((a, b) => a - b); const th = vs[U.ri(r, 1, vs.length - 2)]; const hit = D.rows.filter(x => x[c] >= th); return { q: cf ? `Шартты пішімдеу ережесі: «${D.cols[c][0]}» ≥ ${th} болса, ұяшық жасыл түске боялады. Неше ұяшық боялады?` : `«${D.cols[c][0]}» ≥ ${th} болатын неше жол бар?`, kind: 'num', ans: hit.length, why: `Шартқа сай келетіндер: ${hit.map(x => x[0] + ' (' + x[c] + ')').join(', ')} → ${hit.length}.` }; },
  cf(D, r) { return DCASES.count(D, r, true); },
  fcount(D, r) { const t = D.cat; const v = U.pick(r, D.rows)[t]; const hit = D.rows.filter(x => x[t] === v); return { q: `«${D.cols[t][0]}» = ${v} болатын неше жазба бар?`, kind: 'num', ans: hit.length, why: `Сүзгі қойсаң: ${hit.map(x => x[0]).join(', ')} → ${hit.length}.` }; },
  sum(D, r) { const t = D.cat; const v = U.pick(r, D.rows)[t]; const c = U.pick(r, D.num); const hit = D.rows.filter(x => x[t] === v); const s = hit.reduce((a, x) => a + x[c], 0); return { q: `«${D.cols[t][0]}» = ${v} болатын жолдардың «${D.cols[c][0]}» қосындысы қандай?`, kind: 'num', ans: s, why: `${hit.map(x => x[c]).join(' + ')} = ${s}.` }; },
  avg(D, r) { const c = U.pick(r, D.num); const s = D.rows.reduce((a, x) => a + x[c], 0); const v = Math.round(s / D.rows.length); return { q: `«${D.cols[c][0]}» бағанының орташа мәні қандай? (бүтін санға дейін дөңгелекте)`, kind: 'num', ans: v, why: `Қосынды ${s}, жол саны ${D.rows.length}: ${s} / ${D.rows.length} ≈ ${v}.` }; },
  nth(D, r) { const c = U.pick(r, D.num), k = U.ri(r, 2, 3); const ord = D.rows.map((_, i) => i).sort((a, b) => D.rows[b][c] - D.rows[a][c]); const i = ord[k - 1]; return { q: `«${D.cols[c][0]}» бойынша кему ретімен сұрыптағанда ${k}-орында кім/не тұр?`, kind: 'row', ans: i, why: `Кему ретімен: ${ord.slice(0, k + 1).map(j => D.rows[j][0] + ' (' + D.rows[j][c] + ')').join(', ')}... ${k}-орын — ${D.rows[i][0]}.` }; },
  two(D, r) { const t = D.cat; const [c1, c2] = D.num.length > 1 ? U.shuffle(D.num, r) : [D.num[0], D.num[0]]; for (let k = 0; k < 30; k++) { const v = U.pick(r, D.rows)[t]; const vs = D.rows.filter(x => x[t] === v).map(x => x[c1]).sort((a, b) => a - b); const th = vs[0] - 1; const sub = D.rows.map((_, i) => i).filter(i => D.rows[i][t] === v && D.rows[i][c1] > th); if (sub.length < 2) continue; const i = sub.sort((a, b) => D.rows[a][c2] - D.rows[b][c2])[0]; return { q: `Құпия жауап: «${D.cols[t][0]}» = ${v} ЖӘНЕ «${D.cols[c1][0]}» > ${th}. Солардың ішінде «${D.cols[c2][0]}» ең кіші жол қайсы?`, kind: 'row', ans: i, why: `Екі шартпен сүзгенде: ${sub.map(j => D.rows[j][0]).join(', ')}. «${D.cols[c2][0]}» ең кішісі — ${D.rows[i][0]} (${D.rows[i][c2]}).` }; } return DCASES.fmax(D, r); },
  cell(D, r) { const i = U.ri(r, 0, D.rows.length - 1), c = U.pick(r, D.num.concat([D.cat])); return { q: `«${D.cols[0][0]}» өрісі ${D.rows[i][0]} болатын жазбаның «${D.cols[c][0]}» өрісін тап (ұяшықты бас).`, kind: 'cell', ans: [i, c], why: `Жазба (жол) — ${D.rows[i][0]}, өріс (баған) — «${D.cols[c][0]}». Қиылысында: ${D.rows[i][c]}.` }; },
  sql(D, r) { const t = D.cat, c = U.pick(r, D.num); const v = U.pick(r, D.rows)[t]; const sub = D.rows.map((_, i) => i).filter(i => D.rows[i][t] === v); const tb = D.title.replace(/\s/g, '_');
    if (r() < .5 || sub.length < 2) { const i = sub.sort((a, b) => D.rows[b][c] - D.rows[a][c])[0]; return { q: `Сұраныс нәтижесін тап:<pre class="code">SELECT ${D.cols[0][0]} FROM ${tb}\nWHERE ${D.cols[t][0]} = '${v}'\nORDER BY ${D.cols[c][0]} DESC\nLIMIT 1;</pre>`, kind: 'row', ans: i, why: `WHERE ${v} жолдарын қалдырады, ORDER BY ... DESC үлкенін басына шығарады, LIMIT 1 — біреуін ғана. Жауап: ${D.rows[i][0]}.` }; }
    const th = U.pick(r, D.rows)[c]; const n = D.rows.filter(x => x[c] > th).length; return { q: `Сұраныс нәтижесі қандай сан?<pre class="code">SELECT COUNT(*) FROM ${tb}\nWHERE ${D.cols[c][0]} > ${th};</pre>`, kind: 'num', ans: n, why: `${th}-тен үлкен жолдар саны: ${n}.` }; },
  formula(D, r) { const i = U.ri(r, 0, D.rows.length - 1); const [a, b] = D.num.length > 1 ? U.shuffle(D.num, r).slice(0, 2) : [D.num[0], D.num[0]]; const row = i + 2; const ops = [['+', (x, y) => x + y], ['-', (x, y) => x - y], ['*', (x, y) => x * y]]; const [o, f] = U.pick(r, a === b ? ops.slice(0, 1) : ops); const A = D.rows[i][a], B = D.rows[i][b]; return { q: `Ұяшыққа <b class="mono">=${L2(a)}${row}${o}${L2(b)}${row}</b> формуласы жазылды. Нәтиже қандай?`, kind: 'num', ans: f(A, B), why: `${L2(a)}${row} = ${A}, ${L2(b)}${row} = ${B}. ${A} ${o} ${B} = ${f(A, B)}.`, fixed: true }; },
  abs(D, r) { const c = U.pick(r, D.num); const K = U.ri(r, 2, 5); const k = U.ri(r, 1, D.rows.length - 1); const col = L2(D.cols.length); const row = k + 2; const v = D.rows[k][c] * K; return { q: `${col}1 ұяшығында коэффициент: <b>${K}</b>. ${L2(D.cols.length + 1)}2 ұяшығына <b class="mono">=${L2(c)}2*$${col}$1</b> жазып, төмен көшірдік. ${L2(D.cols.length + 1)}${row} мәні қандай?`, kind: 'num', ans: v, why: `Көшіргенде салыстырмалы ${L2(c)}2 → ${L2(c)}${row} болып өзгереді, ал абсолютті $${col}$1 өзгермейді: ${D.rows[k][c]} × ${K} = ${v}.`, fixed: true }; },
  func(D, r) { const c = U.pick(r, D.num); const a = U.ri(r, 0, 1), b = U.ri(r, D.rows.length - 3, D.rows.length - 1); const seg = D.rows.slice(a, b + 1).map(x => x[c]); const R = `${L2(c)}${a + 2}:${L2(c)}${b + 2}`; const fs = [['SUM (СУММ)', seg.reduce((x, y) => x + y, 0), 'қосындысы'], ['MAX (МАКС)', Math.max(...seg), 'ең үлкені'], ['MIN (МИН)', Math.min(...seg), 'ең кішісі']]; if (D.cat != null) { const v = U.pick(r, D.rows)[D.cat]; const n = D.rows.slice(a, b + 1).filter(x => x[D.cat] === v).length; fs.push([`COUNTIF (СЧЁТЕСЛИ)`, n, `«${v}» саны`, `=COUNTIF(${L2(D.cat)}${a + 2}:${L2(D.cat)}${b + 2}; "${v}")`]); } const [fn, v, w, txt] = U.pick(r, fs); return { q: `Формула нәтижесі қандай: <b class="mono">${txt || '=' + fn.split(' ')[0] + '(' + R + ')'}</b>?`, kind: 'num', ans: v, why: `${fn} — ауқымдағы ${w}: ${v}.`, fixed: true }; },
  predict(D, r) { const nx = D.names[D.rows.length]; return { q: `Сатылым тұрақты өсіп келеді. ${nx} айына болжам қандай?`, kind: 'num', ans: D.a + D.k * D.rows.length, why: `Әр ай +${D.k} өседі (${D.rows[1][1]} − ${D.rows[0][1]}). Соңғы ${D.rows[D.rows.length - 1][1]} + ${D.k} = ${D.a + D.k * D.rows.length}.`, fixed: true }; },
  mcell(D, r) { const i = U.ri(r, 0, D.rows.length - 1), j = U.ri(r, 0, D.cols.length - 1); return { q: `a[${i}][${j}] элементін тап (ұяшықты бас). Бірінші индекс — жол, екіншісі — баған.`, kind: 'cell', ans: [i, j], why: `${i}-жол мен ${j}-бағанның қиылысы: ${D.rows[i][j]}.`, fixed: true }; },
  msum(D, r) { const i = U.ri(r, 0, D.rows.length - 1); const s = D.rows[i].reduce((a, b) => a + b, 0); return { q: `<b class="mono">sum(a[${i}])</b> — ${i}-жолдың қосындысы қандай?`, kind: 'num', ans: s, why: `${D.rows[i].join(' + ')} = ${s}.`, fixed: true }; },
  mdiag(D, r) { const n = Math.min(D.rows.length, D.cols.length); const v = Array.from({ length: n }, (_, i) => D.rows[i][i]); const s = v.reduce((a, b) => a + b, 0); return { q: `Бас диагональ элементтерінің (a[i][i]) қосындысы қандай?`, kind: 'num', ans: s, why: `${v.join(' + ')} = ${s}.`, fixed: true }; },
  group(D, r) { const t = D.cat, c = U.pick(r, D.num); const g = {}; D.rows.forEach(x => g[x[t]] = (g[x[t]] || 0) + x[c]); const ks = Object.keys(g); const best = ks.sort((a, b) => g[b] - g[a])[0]; if (ks.length > 1 && g[ks[0]] === g[ks[1]]) return DCASES.fcount(D, r); return { q: `Есеп: «${D.cols[t][0]}» бойынша топтағанда, «${D.cols[c][0]}» қосындысы қай топта ең көп?`, kind: 'choice', opts: U.shuffle(ks, r), ans: best, why: `Топтар қосындысы: ${ks.map(k => k + ' — ' + g[k]).join(', ')}.` }; }
};
GAMES.detective = {
  name: 'Деректер детективі', icon: '🕵️',
  story: 'Деректер қаласында жұмбақ істер көбейді! Детектив ретінде кестені сүзіп, сұрыптап, жасырын жауапты табасың.',
  goal: 'Кестедегі деректерді талдап, әр істің жауабын тап.',
  how: 'Баған атын бассаң — сұрыпталады. Сүзгі батырмалары жолдарды іріктейді. Жауап жолды/ұяшықты басып таңда немесе санды жаз.',
  start(st, d, api) {
    const r = api.r, lv = api.lv; const n = { e: 6, m: 8, h: 10 }[lv];
    const cases = arr(d.cases ? (d.cases[lv] || d.cases.all) : ['max', 'count', 'fmax']);
    let ci = 0;
    const next = () => {
      if (ci >= 3) return api.done();
      api.hud(`🔎 ${ci + 1}/3`);
      const D = DATASETS[d.ds || 'students'](r, n);
      D.num = D.cols.map((c, i) => c[1] === 'n' ? i : -1).filter(i => i >= 0); D.cat = D.cols.findIndex(c => c[1] === 'c'); if (D.cat < 0) D.cat = null;
      const C = (DCASES[cases[ci % cases.length]] || DCASES.max)(D, r);
      const tools = !C.fixed && !D.matrix;
      let order = D.rows.map((_, i) => i), sortC = -1, sortD = 1, filt = null, sel = null;
      const draw = () => {
        let ids = D.rows.map((_, i) => i); if (filt != null) ids = ids.filter(i => D.rows[i][D.cat] === filt);
        if (sortC >= 0) ids.sort((a, b) => { const x = D.rows[a][sortC], y = D.rows[b][sortC]; return sortD * (typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'kk')); });
        order = ids;
        const head = `<tr><th class="rn">${D.matrix ? 'i \\ j' : ''}</th>${D.cols.map((c, j) => `<th class="${c[1] === 'n' ? 'n' : ''}" data-c="${j}">${D.matrix ? '' : `<span class="cl">${L2(j)}</span>`}${U.esc(c[0])}${sortC === j ? (sortD > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}</tr>`;
        const body = ids.map(i => `<tr data-i="${i}" class="${C.kind === 'row' && sel === i ? 'sel' : ''}"><td class="rn">${D.matrix ? i : i + 2}</td>${D.rows[i].map((v, j) => `<td class="${typeof v === 'number' ? 'n' : ''} ${C.kind === 'cell' && sel && sel[0] === i && sel[1] === j ? 'selc' : ''}" data-j="${j}">${U.esc(v)}</td>`).join('')}</tr>`).join('');
        const filters = tools && D.cat != null ? `<div class="tools"><b>Сүзгі (${U.esc(D.cols[D.cat][0])}):</b><button class="chip ${filt == null ? 'on' : ''}" data-f="">Барлығы</button>${[...new Set(D.rows.map(x => x[D.cat]))].map(v => `<button class="chip ${filt === v ? 'on' : ''}" data-f="${U.esc(v)}">${U.esc(v)}</button>`).join('')}</div>` : '';
        const ansUI = C.kind === 'num' ? `<div class="ans"><input id="num" inputmode="numeric" type="text" aria-label="Жауап" placeholder="Жауап"><button class="btn green" id="ok">✔ Тексеру</button></div>`
          : C.kind === 'choice' ? `<div class="ans">${C.opts.map(o => `<button class="chip" data-o="${U.esc(o)}">${U.esc(o)}</button>`).join('')}</div>`
            : `<div class="ans"><span>${C.kind === 'row' ? 'Жолды бас, сосын:' : 'Ұяшықты бас, сосын:'}</span><button class="btn green" id="ok" ${sel == null ? 'disabled' : ''}>🔍 Осы!</button></div>`;
        st.innerHTML = `<div class="task">🗂️ Іс №${ci + 1}. ${C.q}</div>${tools ? '<small>Баған атын бас — сұрыптау. </small>' : ''}${filters}<div class="dt-wrap"><table class="dt"><caption class="sr">${U.esc(D.title)}</caption><thead>${head}</thead><tbody>${body}</tbody></table></div>${ansUI}`;
        if (tools) st.querySelectorAll('.dt th[data-c]').forEach(th => th.onclick = () => { const j = +th.dataset.c; if (sortC === j) sortD = -sortD; else { sortC = j; sortD = 1; } draw(); });
        st.querySelectorAll('.tools .chip').forEach(b => b.onclick = () => { filt = b.dataset.f === '' ? null : (D.rows.find(x => String(x[D.cat]) === b.dataset.f) || [])[D.cat]; draw(); });
        if (C.kind === 'row') st.querySelectorAll('.dt tbody tr').forEach(tr => tr.onclick = () => { sel = +tr.dataset.i; draw(); });
        if (C.kind === 'cell') st.querySelectorAll('.dt tbody td[data-j]').forEach(td => td.onclick = () => { sel = [+td.parentNode.dataset.i, +td.dataset.j]; draw(); });
        const ok = st.querySelector('#ok');
        if (ok) ok.onclick = () => { let good; if (C.kind === 'num') { const v = st.querySelector('#num').value.trim().replace(',', '.'); if (!v) return api.note('Жауапты жаз.'); good = Number(v) === C.ans; } else if (C.kind === 'row') good = sel === C.ans; else good = sel && sel[0] === C.ans[0] && sel[1] === C.ans[1]; finish(good, ok); };
        const inp = st.querySelector('#num'); if (inp) inp.onkeydown = e => { if (e.key === 'Enter') ok.click(); };
        st.querySelectorAll('[data-o]').forEach(b => b.onclick = () => finish(b.dataset.o === C.ans, b));
      };
      let lock = false;
      const finish = (good, el) => {
        if (lock) return; lock = true;
        if (good) api.good(el, 'Іс ашылды! ' + C.why); else api.bad(`${C.kind === 'num' ? 'Дұрыс жауап: ' + C.ans + '. ' : ''}${C.why}`, el);
        setTimeout(() => { ci++; next(); }, good ? 1900 : 3400);
      };
      draw();
    };
    next();
  }
};
