/* Ойындар: Вирус аулау, Деректер пошташысы, Компьютер шеберханасы, Құпия сейф */
'use strict';
const arr = x => Array.isArray(x) ? x : (x ? [x] : []);
const isArrOfOrders = x => Array.isArray(x) && x.length && !Array.isArray(x[0]) && typeof x[0] === 'object';

/* ---------- 1. ВИРУС АУЛАУ ---------- */
GAMES.virus = {
  name: 'Вирус аулау', icon: '🛡️',
  story: 'Компьютерге файлдар мен хабарламалар құйылып келеді. Сен — антивирус қалқанысың!',
  goal: 'Қауіптісін басып ұста, қауіпсізін өткізіп жібер.',
  how: 'Құлап келе жатқан затты басып (шертіп) ұстайсың. Қауіпсіз затқа тиіспе — ол төменге өзі түсіп өтеді.',
  start(st, d, api) {
    const items = U.shuffle(U.lvl(d, api.lv) || [], api.r);
    const [fall, gap] = { e: [8600, 2700], m: [7000, 2200], h: [5600, 1750] }[api.lv];
    const icons = d.icons || ['📄', '📁', '✉️', '💾', '🔗', '📦', '🖼️', '🎵'];
    st.innerHTML = `<div class="vrule"><span>🎯 ${U.esc(d.rule || 'Қауіптіні ұста!')}</span><span>👆 Басу — ұстау</span><span>⬇️ Тиіспеу — өткізу</span></div>
      <div class="vf"><div class="ground">💻 ${U.esc(d.base || 'Сенің компьютерің')}</div></div>`;
    const f = st.querySelector('.vf');
    let next = 0, act = [], paused = false, prev = null, el = 0, last = -1e9, fin = 0, raf, lastLane = -1;
    api.hud(`0/${items.length}`);
    const finish = () => { fin++; api.hud(`${fin}/${items.length}`); };
    function spawn() {
      const it = items[next++];
      const lanes = f.clientWidth > 620 ? 3 : 2;
      let lane = Math.floor(api.r() * lanes); if (lane === lastLane) lane = (lane + 1) % lanes; lastLane = lane;
      const w = 100 / lanes;
      const e = U.el(`<div class="vi" role="button" tabindex="0"><span class="ic">${it[3] || icons[U.hash(it[0]) % icons.length]}</span><span>${U.esc(it[0])}</span></div>`);
      e.style.left = (lane * w + 1.5) + '%'; e.style.width = (w - 3) + '%';
      f.appendChild(e);
      const o = { it, e, y: -e.offsetHeight - 6 };
      e.style.transform = `translateY(${o.y}px)`;
      const hit = ev => { ev.preventDefault(); tap(o); };
      e.addEventListener('pointerdown', hit);
      e.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') hit(ev); });
      act.push(o);
    }
    function tap(o) {
      if (o.gone || paused) return;
      o.gone = true;
      if (o.it[1]) { o.e.classList.add('caught'); o.e.style.transform += ' scale(1.2)'; api.good(o.e, 'Ұсталды! ' + o.it[2]); setTimeout(() => o.e.remove(), 380); finish(); }
      else { paused = true; o.e.classList.add('is-wrong'); api.bad('Бұл қауіпсіз еді: ' + o.it[2], o.e, true).then(() => { o.e.remove(); paused = false; finish(); }); }
    }
    function loop(ts) {
      raf = requestAnimationFrame(loop);
      if (prev == null) prev = ts;
      const dt = Math.min(60, ts - prev); prev = ts;
      if (paused) return;
      el += dt;
      if (next < items.length && el - last > gap && act.filter(o => !o.gone).length < 3) { spawn(); last = el; }
      const H = f.clientHeight - 54;
      for (const o of act) {
        if (o.gone) continue;
        o.y += dt * (H + 60) / fall;
        o.e.style.transform = `translateY(${o.y}px)`;
        if (o.y + o.e.offsetHeight > H) {
          o.gone = true;
          if (o.it[1]) { paused = true; o.e.classList.add('is-wrong'); api.bad('Қауіпті зат өтіп кетті! ' + o.it[2], o.e, true).then(() => { o.e.remove(); paused = false; finish(); }); }
          else { o.e.classList.add('caught'); api.good(null, '✓ Қауіпсіз өтті: ' + o.it[2]); setTimeout(() => o.e.remove(), 380); finish(); }
        }
      }
      act = act.filter(o => !o.gone || o.e.isConnected);
      if (fin >= items.length) { cancelAnimationFrame(raf); setTimeout(() => api.done(), 700); }
    }
    raf = requestAnimationFrame(loop);
    api.clean(() => cancelAnimationFrame(raf));
  }
};

/* ---------- 2. ДЕРЕКТЕР ПОШТАШЫСЫ ---------- */
GAMES.postman = {
  name: 'Деректер пошташысы', icon: '📮',
  story: 'Сен — желідегі деректер пакетін тасушысың. Әр пакетті дұрыс мекенжайға адаспай жеткіз!',
  goal: 'Пакетті мекенжайы бойынша дұрыс жолмен жеткіз.',
  how: 'Пакеттің мекенжайын оқы, кестеге қара да, келесі түйінді бас. Пакет межеге жеткенше жалғастыр.',
  start(st, d, api) {
    const mode = d.mode || 'chain';
    if (mode === 'chain') return this.chain(st, d, api);
    if (mode === 'graph') return this.graph(st, d, api);
    return this.table(st, d, api);
  },
  chain(st, d, api) {
    const L = U.lvl(d, api.lv); const cols = L.cols || d.cols; const pk = U.shuffle(L.pk, api.r);
    let i = 0;
    const show = () => {
      if (i >= pk.length) return api.done();
      api.hud(`📦 ${i + 1}/${pk.length}`);
      const p = pk[i]; let s = 0, missed = false;
      st.innerHTML = `<div class="pkt"><span class="ic">✉️</span><div><small>Пакет ${i + 1}</small><br>${U.esc(p[0])}</div></div>
        <div class="chain" style="grid-template-columns:repeat(${cols.length},minmax(0,1fr))">${cols.map((c, ci) => `<div class="col" data-c="${ci}"><h4>${ci + 1}. ${U.esc(c[0])}</h4>${U.shuffle(c[1], api.r).map(n => `<button class="chip" data-n="${U.esc(n)}">${U.esc(n)}</button>`).join('')}</div>`).join('')}</div>`;
      const mark = () => st.querySelectorAll('.col').forEach((c, ci) => c.style.opacity = ci === s ? 1 : ci < s ? .85 : .5);
      mark();
      st.querySelectorAll('.chip').forEach(b => b.onclick = () => {
        const ci = +b.closest('.col').dataset.c;
        if (ci !== s) { api.note(ci < s ? 'Бұл баған дайын. Келесі бағанға өт.' : `Алдымен ${s + 1}-бағаннан таңда: «${cols[s][0]}».`); return; }
        if (b.dataset.n === p[1][s]) {
          b.classList.add('sel'); U.flash(b, true); s++; mark(); missed = false;
          if (s === cols.length) { api.good(null, 'Пакет жетті! ' + (p[2] || '')); st.querySelectorAll('.chip').forEach(x => x.disabled = true); setTimeout(() => { i++; show(); }, 1500); }
          else api.say('Дұрыс! Енді келесі баған.', 'happy');
        } else {
          b.classList.add('is-wrong'); b.disabled = true;
          if (!missed) { missed = true; api.bad(p[2] || 'Бұл жол пакетті межеге жеткізбейді.', b); } else { U.flash(b, false); api.note('Тағы бір нұсқаны көр.'); }
        }
      });
    };
    show();
  },
  table(st, d, api) {
    const r = api.r, lv = api.lv;
    const b = U.pick(r, [10, 172, 192]);
    const names = U.shuffle(d.hosts || ['Мектеп сервері', 'Кітапхана', 'Ойын сервері', 'Ауа райы', 'Пошта', 'Видео сервис', 'Әже компьютері', 'Музей сайты'], r);
    const domains = U.shuffle(d.domains || ['mektep.kz', 'kitap.kz', 'oyin.kz', 'aua-raiy.kz', 'pochta.kz', 'video.kz', 'muzei.kz', 'sport.kz'], r);
    const uniq = (n, lo, hi) => { const s = new Set(); while (s.size < n) s.add(U.ri(r, lo, hi)); return [...s]; };
    // ағаш
    const nodes = []; let rid = 1;
    const mk = (pre, par, depth) => { const n = { id: 'R' + (rid++), pre, par, kids: [], depth }; nodes.push(n); if (par) par.kids.push(n); return n; };
    const pc = { id: 'PC', pre: [], kids: [], depth: 0, pc: true }; nodes.push(pc);
    const root = mk([b], pc, 1); root.par = pc; pc.kids = [root];
    const shape = lv === 'e' ? [3] : lv === 'm' ? [2, 2] : [2, 3];
    const a1 = uniq(shape[0], 1, lv === 'h' ? 9 : 40);
    a1.forEach(a => { const n = mk([b, a], root, 2); if (shape[1]) uniq(shape[1], 1, lv === 'h' ? 6 : 60).forEach(c => mk([b, a, c], n, 3)); });
    const leaves = nodes.filter(n => !n.pc && !n.kids.length);
    const star = pre => pre.concat(['*', '*', '*', '*']).slice(0, 4).join('.');
    const pkts = U.shuffle(leaves, r).concat(U.shuffle(leaves, r)).slice(0, 4).map((lf, k) => {
      const ip = lf.pre.concat([U.ri(r, 1, 250), U.ri(r, 2, 250)]).slice(0, 4).join('.');
      return { lf, ip, name: names[k % names.length], dom: domains[k % domains.length] };
    });
    const W = 640, H = shape.length === 1 ? 300 : 400;
    const lvY = { 0: 36, 1: 120, 2: 210, 3: 310 };
    // орналасу
    const place = (n, x0, x1) => { n.x = (x0 + x1) / 2; n.y = lvY[n.depth]; const k = n.kids.length; n.kids.forEach((c, i) => place(c, x0 + (x1 - x0) * i / k, x0 + (x1 - x0) * (i + 1) / k)); };
    place(pc, 20, W - 20);
    let pi = 0, cur, pkt, dnsDone, missedHere;
    const useDns = d.dns && lv !== 'e';
    const contains = (n, ip) => n.pre.every((v, i) => String(v) === ip.split('.')[i]);
    const render = () => {
      const can = cur.pc ? [] : [...cur.kids, ...(cur.par && !cur.par.pc ? [cur.par] : [])];
      const nodeSvg = n => {
        const leaf = !n.pc && !n.kids.length;
        const c = n === cur;
        return `<g class="nd ${can.includes(n) && (dnsDone) ? 'can' : ''}" data-id="${n.id}" tabindex="${can.includes(n) ? 0 : -1}" role="button" aria-label="${n.pc ? 'Сенің компьютерің' : n.id}">
          ${n.pc ? `<rect x="${n.x - 34}" y="${n.y - 22}" width="68" height="44" rx="12" fill="${c ? '#ffd23f' : '#fff'}" stroke="#16305e" stroke-width="3"/><text x="${n.x}" y="${n.y + 6}" text-anchor="middle" font-size="16" font-weight="900">Сен</text>`
            : `<circle cx="${n.x}" cy="${n.y}" r="27" fill="${c ? '#ffd23f' : leaf ? '#c9f3d9' : '#cfe9ff'}" stroke="#16305e" stroke-width="3"/><text x="${n.x}" y="${n.y + 6}" text-anchor="middle" font-size="17" font-weight="900">${n.id}</text>`}
          ${leaf ? `<text x="${n.x}" y="${n.y + 46}" text-anchor="middle" font-size="13" font-weight="800" fill="#3d5688">${star(n.pre)}</text>` : ''}</g>`;
      };
      const edges = nodes.filter(n => n.par).map(n => `<line x1="${n.par.x}" y1="${n.par.y}" x2="${n.x}" y2="${n.y}" stroke="#9fd0ff" stroke-width="5" stroke-linecap="round"/>`).join('');
      const tbl = cur.pc ? '' : `<table class="rtable"><tr><th>${cur.id} кестесі: желі</th><th>Қайда жіберу</th></tr>${cur.kids.map(k => `<tr><td class="mono">${star(k.pre)}</td><td><b>${k.id}</b></td></tr>`).join('')}${cur.kids.length ? '' : `<tr><td class="mono">${star(cur.pre)}</td><td><b>осы желі — жеткізу</b></td></tr>`}${cur.par && !cur.par.pc ? `<tr><td>басқа мекенжайлар</td><td><b>${cur.par.id}</b> (артқа)</td></tr>` : ''}</table>`;
      const dnsBox = useDns && !dnsDone ? `<div class="task">🌐 DNS кестесі: домен атауын IP-мекенжайға аудар. <b>${U.esc(pkt.dom)}</b> қай мекенжай?</div>
        <div class="grid2">${U.shuffle(pkts.map(p => [p.dom, p.ip]).filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i).concat([['', '']]).slice(0, 4), r).filter(x => x[0]).map(x => `<button class="chip dns" data-ip="${x[1]}"><span class="mono">${U.esc(x[0])}</span> → <b class="mono">${x[1]}</b></button>`).join('')}</div>` : '';
      st.innerHTML = `<div class="pkt"><span class="ic">✉️</span><div><small>Пакет ${pi + 1}/${pkts.length}: ${U.esc(pkt.name)}</small><br>Мекенжай: <b class="mono">${useDns && !dnsDone ? U.esc(pkt.dom) + ' → ?' : pkt.ip}</b></div></div>${dnsBox}
        <div class="net"><svg viewBox="0 0 ${W} ${H}">${edges}${nodes.map(nodeSvg).join('')}<g id="env" transform="translate(${cur.x},${cur.y - 30})"><text text-anchor="middle" font-size="26">✉️</text></g></svg></div>${tbl}`;
      st.querySelectorAll('.dns').forEach(bt => bt.onclick = () => {
        if (bt.dataset.ip === pkt.ip) { dnsDone = true; api.good(bt, 'DNS сервер жауап берді: ' + pkt.ip); render(); }
        else { bt.classList.add('is-wrong'); bt.disabled = true; api.bad(`DNS кестесінде ${pkt.dom} домені ${pkt.ip} мекенжайына сәйкес келеді. Әр доменнің өз IP-мекенжайы бар.`, bt); }
      });
      st.querySelectorAll('.nd.can').forEach(g => { const go = () => move(nodes.find(n => n.id === g.dataset.id), g); g.onclick = go; g.onkeydown = e => { if (e.key === 'Enter') go(); }; });
    };
    const move = (n, g) => {
      const right = cur.kids.find(k => contains(k, pkt.ip));
      if (n === right) {
        cur = n; missedHere = false;
        if (!cur.kids.length) { render(); api.good(null, `Жеткізілді! ${pkt.ip} мекенжайы ${star(cur.pre)} желісінде.`); setTimeout(() => { pi++; start(); }, 1600); return; }
        api.say(`Дұрыс! Пакет ${cur.id} маршрутизаторында. Енді оның кестесіне қара.`, 'happy'); render();
      } else {
        const why = right ? `${cur.id} кестесі бойынша ${star(right.pre)} → ${right.id}. Мекенжай ${pkt.ip} осы желіге кіреді — алғашқы сандарын салыстыр.` : `Пакет ${cur.id} желісінде емес. Артқа қайтар.`;
        if (!missedHere) { missedHere = true; api.bad(why, g); } else api.note(why);
      }
    };
    const start = () => {
      if (pi >= pkts.length) return api.done();
      pkt = pkts[pi]; cur = root; dnsDone = !useDns; missedHere = false;
      api.hud(`📦 ${pi + 1}/${pkts.length}`); render();
    };
    start();
  },
  graph(st, d, api) {
    const r = api.r, lv = api.lv, unit = d.unit || 'мс';
    const shapes = { e: [1, 2, 2, 1], m: [1, 2, 3, 2, 1], h: [1, 3, 3, 3, 1] };
    const rounds = 3; let ri = 0;
    const build = () => {
      const sh = shapes[lv]; const nodes = []; const W = 640, H = 340;
      sh.forEach((k, ci) => { for (let j = 0; j < k; j++) nodes.push({ id: nodes.length, c: ci, x: 50 + ci * (W - 100) / (sh.length - 1), y: k === 1 ? H / 2 : 50 + j * (H - 100) / (k - 1) }); });
      const letters = 'ABCDEFGHIJK'; let li = 0;
      nodes.forEach((n, i) => n.lab = i === 0 ? 'Сен' : i === nodes.length - 1 ? (d.dest || 'Сервер') : letters[li++]);
      const E = []; const key = (a, b) => Math.min(a, b) + '-' + Math.max(a, b); const has = new Set();
      const add = (a, b) => { if (has.has(key(a, b))) return; has.add(key(a, b)); E.push([a, b, U.ri(r, 1, 9)]); };
      for (let ci = 0; ci < sh.length - 1; ci++) {
        const A = nodes.filter(n => n.c === ci), B = nodes.filter(n => n.c === ci + 1);
        A.forEach(a => { const t = U.shuffle(B, r).slice(0, Math.min(B.length, U.ri(r, 1, 2))); t.forEach(bn => add(a.id, bn.id)); });
        B.forEach(bn => { if (!E.some(e => e[1] === bn.id)) add(U.pick(r, A).id, bn.id); });
        for (let j = 0; j < B.length - 1; j++) if (r() < .35) add(B[j].id, B[j + 1].id);
      }
      let via = null;
      if (d.vpn) { const mid = nodes.filter(n => n.c === Math.floor(sh.length / 2)); via = U.pick(r, mid).id; nodes[via].lab = 'VPN'; }
      return { nodes, E, via, W, H };
    };
    const dij = (g, s) => { const n = g.nodes.length, dist = Array(n).fill(1e9), pr = Array(n).fill(-1), used = Array(n).fill(false); dist[s] = 0; for (let k = 0; k < n; k++) { let v = -1; for (let i = 0; i < n; i++) if (!used[i] && (v < 0 || dist[i] < dist[v])) v = i; used[v] = true; g.E.forEach(([a, b, w]) => { const u = a === v ? b : b === v ? a : -1; if (u >= 0 && dist[v] + w < dist[u]) { dist[u] = dist[v] + w; pr[u] = v; } }); } return { dist, pr }; };
    const pathTo = (pr, t) => { const p = []; for (let v = t; v >= 0; v = pr[v]) p.unshift(v); return p; };
    let g, path, cost, opt, optPath;
    const round = () => {
      if (ri >= rounds) return api.done();
      g = build(); path = [0]; cost = 0;
      const T = g.nodes.length - 1;
      if (g.via != null) { const a = dij(g, 0), b = dij(g, g.via); opt = a.dist[g.via] + b.dist[T]; optPath = pathTo(a.pr, g.via).concat(pathTo(b.pr, T).reverse().reverse().slice(1)); }
      else { const a = dij(g, 0); opt = a.dist[T]; optPath = pathTo(a.pr, T); }
      api.hud(`🗺️ ${ri + 1}/${rounds}`); draw();
    };
    const draw = () => {
      const cur = path[path.length - 1], T = g.nodes.length - 1;
      const nb = g.E.filter(e => e[0] === cur || e[1] === cur).map(e => e[0] === cur ? e[1] : e[0]).filter(v => !path.includes(v));
      const onPath = (a, b) => path.some((v, i) => i && ((path[i - 1] === a && v === b) || (path[i - 1] === b && v === a)));
      st.innerHTML = `<div class="task">${d.vpn ? '🔒 Пакет міндетті түрде <b>VPN</b> сервері арқылы өтуі керек. ' : ''}Сандар — байланыс уақыты (${unit}). <b>${U.esc(g.nodes[T].lab)}</b> түйініне <b>ең жылдам</b> жолмен жеткіз. Жол уақыты: <b>${cost} ${unit}</b></div>
        <div class="net"><svg viewBox="0 0 ${g.W} ${g.H}">
        ${g.E.map(([a, b, w]) => { const A = g.nodes[a], B = g.nodes[b], mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2; return `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="${onPath(a, b) ? '#2fbf62' : '#9fd0ff'}" stroke-width="${onPath(a, b) ? 7 : 5}" stroke-linecap="round"/><circle cx="${mx}" cy="${my}" r="14" fill="#fff" stroke="#d6e7fb" stroke-width="2"/><text x="${mx}" y="${my + 5}" text-anchor="middle" font-size="15" font-weight="900">${w}</text>`; }).join('')}
        ${g.nodes.map(n => `<g class="nd ${nb.includes(n.id) ? 'can' : ''}" data-id="${n.id}" role="button" tabindex="${nb.includes(n.id) ? 0 : -1}"><circle cx="${n.x}" cy="${n.y}" r="${n.lab.length > 3 ? 32 : 25}" fill="${n.id === cur ? '#ffd23f' : n.id === T ? '#c9f3d9' : n.lab === 'VPN' ? '#e1d6ff' : '#cfe9ff'}" stroke="#16305e" stroke-width="3"/><text x="${n.x}" y="${n.y + 5}" text-anchor="middle" font-size="${n.lab.length > 3 ? 12 : 16}" font-weight="900">${U.esc(n.lab)}</text></g>`).join('')}
        </svg></div><div class="row" style="margin-top:10px"><button class="btn ghost" id="rst">↺ Басынан</button></div>`;
      st.querySelector('#rst').onclick = () => { path = [0]; cost = 0; draw(); };
      st.querySelectorAll('.nd.can').forEach(el => { const go = () => step(+el.dataset.id); el.onclick = go; el.onkeydown = e => { if (e.key === 'Enter') go(); }; });
      if (!nb.length && cur !== T) { api.note('Тұйыққа тірелдің. «Басынан» батырмасын бас.'); }
    };
    const step = v => {
      const cur = path[path.length - 1]; const e = g.E.find(e => (e[0] === cur && e[1] === v) || (e[1] === cur && e[0] === v));
      path.push(v); cost += e[2]; draw();
      if (v === g.nodes.length - 1) {
        const lab = p => p.map(i => g.nodes[i].lab).join(' → ');
        if (g.via != null && !path.includes(g.via)) api.bad(`Пакет VPN арқылы өтпеді, демек деректер шифрланбады! Дұрыс жол: ${lab(optPath)} = ${opt} ${unit}.`, st.querySelector('.net'));
        else if (cost > opt) api.bad(`Жеткіздің, бірақ ${cost} ${unit} кетті. Ең жылдам жол: ${lab(optPath)} = ${opt} ${unit}. Әр жолдың сандарын қосып салыстыр.`, st.querySelector('.net'));
        else api.good(st.querySelector('.net'), `Ең жылдам жол табылды: ${opt} ${unit}!`);
        st.querySelectorAll('.nd').forEach(n => n.classList.remove('can'));
        setTimeout(() => { ri++; round(); }, 2600);
      }
    };
    round();
  }
};

/* ---------- 3. КОМПЬЮТЕР ШЕБЕРХАНАСЫ ---------- */
GAMES.workshop = {
  name: 'Компьютер шеберханасы', icon: '🛠️',
  story: 'Шеберханаға тапсырыс берушілер келді. Әрқайсысының өз қажеті бар — сен оларға лайықты жинақ құрастырасың.',
  goal: 'Тапсырыс берушінің қажетіне сай бөлшектерді таңдап, құрастыруды аяқта.',
  how: 'Тапсырысты оқы. Әр ұяға бір бөлшек таңда. Дұрыс бөлшек орнына орнығады, қатесін робот түсіндіреді.',
  start(st, d, api) {
    const orders = arr(U.lvl(d, api.lv)); let oi = 0;
    const avs = ['👩‍🎨', '👨‍💼', '🧑‍🎓', '👩‍🏫', '👨‍🔬', '🧑‍💻', '👵', '👨‍🍳'];
    const show = () => {
      if (oi >= orders.length) return api.done();
      const o = orders[oi]; let si = 0; const chosen = [];
      api.hud(`📋 ${oi + 1}/${orders.length}`);
      const draw = () => {
        const slot = o.slots[si];
        st.innerHTML = `<div class="ws"><div><div class="task client"><span class="av">${o.av || avs[(U.hash(o.who || '') + oi) % avs.length]}</span><div><b>${U.esc(o.who || 'Тапсырыс беруші')}:</b><br>«${U.esc(o.need)}»</div></div>
          <div class="case">${o.slots.map((s, k) => `<div class="slot ${k < si ? 'done' : k === si ? 'on' : ''}"><small>${U.esc(s[0])}</small><span>${k < si ? '✓ ' + U.esc(chosen[k]) : k === si ? '← таңда' : '…'}</span></div>`).join('')}</div></div>
          <div>${slot ? `<div class="task">🔧 Таңда: <b>${U.esc(slot[0])}</b></div><div class="shelf">${U.shuffle(slot[1].map((x, i) => [x, i]), api.r).map(([x, i]) => `<button class="chip" data-i="${i}">${U.esc(x[0])}</button>`).join('')}</div>` : `<div class="task" style="text-align:center;font-size:20px">🎉 Дайын! Тапсырыс беруші риза.</div>`}</div></div>`;
        st.querySelectorAll('.shelf .chip').forEach(b => b.onclick = () => {
          const x = slot[1][+b.dataset.i];
          if (x[1]) { chosen[si] = x[0]; api.good(b, x[2] || 'Дұрыс таңдау!'); si++; draw(); if (si >= o.slots.length) setTimeout(() => { oi++; show(); }, 1500); }
          else { b.classList.add('is-wrong'); b.disabled = true; api.bad(x[2] || 'Бұл бөлшек тапсырысқа сай емес.', b); }
        });
      };
      draw();
    };
    show();
  }
};

/* ---------- 4. ҚҰПИЯ СЕЙФ ---------- */
const KZ = 'АӘБВГҒДЕЁЖЗИЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЩЪЫІЬЭЮЯ';
const SAFEGEN = (() => {
  const L = (lv, e, m, h) => lv === 'e' ? e : lv === 'm' ? m : h;
  const pw = n => { const p = []; let k = 0; while ((1 << k) <= n) k++; return k; };
  const code = s => `<pre class="code">${U.esc(s)}</pre>`;
  const sumStr = a => a.join(' + ');
  const G = {
    subst(r, lv) {
      const w = U.pick(r, L(lv, ['ҮЙ', 'КОД', 'ТАУ', 'СУ', 'АЙ'], ['ҚАЛА', 'СЕЙФ', 'БАЙТ', 'ЖЕЛІ', 'ФАЙЛ', 'КІЛТ'], ['ДЕРЕК', 'ПАРОЛЬ', 'СУРЕТ', 'МӘТІН', 'ХАБАР']));
      const letters = [...new Set(w)]; const pool = U.shuffle([...KZ].filter(c => !letters.includes(c) && c !== 'Ё' && c !== 'Ъ'), r);
      const all = U.shuffle(letters.concat(pool.slice(0, 10 - letters.length)), r);
      const tbl = all.map((c, i) => `<b>${c}</b>=${i}`).join(' &nbsp; ');
      const a = [...w].map(c => all.indexOf(c)).join('');
      return { q: `Кодтау кестесі:<br><span class="mono">${tbl}</span><br><br>«<b>${w}</b>» сөзін сандармен кодта.`, a, why: `Әр әріпті кестеден тауып, санын жаз: ${[...w].map(c => c + '=' + all.indexOf(c)).join(', ')}. Код: ${a}.` };
    },
    caesar(r, lv) {
      const w = U.pick(r, L(lv, ['КОД', 'ЖЕЛІ', 'БАЙТ', 'ФАЙЛ', 'ШИФР'], ['ДЕРЕК', 'ПАРОЛЬ', 'ҚҰПИЯ', 'МЕКТЕП', 'КІЛТ', 'СЕРВЕР'], ['КОМПЬЮТЕР', 'АЛГОРИТМ', 'ИНТЕРНЕТ', 'ПРОГРАММА', 'ҚАУІПСІЗДІК']));
      const k = U.ri(r, 1, L(lv, 3, 6, 9)); const enc = [...w].map(c => KZ[(KZ.indexOf(c) + k) % KZ.length]).join('');
      const dec = v => [...enc].map(c => KZ[(KZ.indexOf(c) - v + KZ.length * 2) % KZ.length]).join('');
      return { kind: 'dial', q: `Шифрланған сөз: <b class="mono" style="font-size:22px">${enc}</b><br>Әр әріп алфавитте бірнеше орын алға жылжытылған (Цезарь шифры). Дөңгелекті бұрап, мағыналы сөз шыққанда «Ашу» бас.<br><small>Алфавит: ${KZ}</small>`, a: String(k), preview: dec, why: `Ығысу ${k}: әр әріп ${k} орын алға жылжыған. ${enc} → ${w}.` };
    },
    b2d(r, lv) {
      const n = L(lv, 4, 6, 8); const v = U.ri(r, 1 << (n - 1), (1 << n) - 1); const b = v.toString(2);
      const parts = [...b].map((c, i) => c === '1' ? 2 ** (n - 1 - i) : 0).filter(Boolean);
      return { q: `Екілік сан: <b class="mono" style="font-size:22px">${b}<sub>2</sub></b><br>Ондық санау жүйесіне аудар.`, a: String(v), why: `Бірліктер тұрған орындардың салмақтарын қосамыз: ${sumStr(parts)} = ${v}.` };
    },
    d2b(r, lv) {
      const v = U.ri(r, L(lv, 2, 9, 40), L(lv, 15, 63, 255)); const b = v.toString(2); const parts = [...b].map((c, i) => c === '1' ? 2 ** (b.length - 1 - i) : 0).filter(Boolean);
      return { kb: 'bin', q: `Ондық сан: <b style="font-size:22px">${v}</b><br>Екілік санау жүйесіне аудар.`, a: b, why: `${v} = ${sumStr(parts)}. Осы дәрежелер орнына 1, қалғанына 0 жазамыз: ${b}.` };
    },
    bitcount(r, lv) {
      if (lv === 'e') { const k = U.ri(r, 1, 4); return { q: `${k} биттің көмегімен неше түрлі мәнді (код) жазуға болады?`, a: String(2 ** k), why: `Әр бит 0 не 1 болады, сондықтан ${k} бит → 2${'⁰¹²³⁴⁵⁶⁷⁸'[k]} = ${2 ** k} түрлі код.` }; }
      const N = U.ri(r, L(lv, 3, 5, 33), L(lv, 8, 30, 200)); const k = Math.ceil(Math.log2(N));
      return { q: `Ойында <b>${N}</b> түрлі кейіпкер бар. Әрқайсысына бөлек екілік код беру үшін кем дегенде неше бит керек?`, a: String(k), why: `2^${k - 1} = ${2 ** (k - 1)} жетпейді, ал 2^${k} = ${2 ** k} ≥ ${N}. Демек ${k} бит.` };
    },
    units(r, lv) {
      const t = U.ri(r, 0, 1);
      if (lv === 'e') { const k = U.ri(r, 2, 12); return t ? { q: `${k} байт = ? бит`, a: String(k * 8), why: `1 байт = 8 бит. ${k} × 8 = ${k * 8} бит.` } : { q: `${k * 8} бит = ? байт`, a: String(k), why: `8 бит = 1 байт. ${k * 8} : 8 = ${k}.` }; }
      if (lv === 'm') { const k = U.ri(r, 2, 6); return t ? { q: `${k} Кбайт = ? байт`, a: String(k * 1024), why: `1 Кбайт = 1024 байт. ${k} × 1024 = ${k * 1024}.` } : { q: `${k} Мбайт = ? Кбайт`, a: String(k * 1024), why: `1 Мбайт = 1024 Кбайт. ${k} × 1024 = ${k * 1024}.` }; }
      const k = U.ri(r, 1, 4); return t ? { q: `${k} Кбайт = ? бит`, a: String(k * 8192), why: `${k} Кбайт = ${k * 1024} байт = ${k * 1024} × 8 = ${k * 8192} бит.` } : { q: `${k * 2048} Кбайт = ? Мбайт`, a: String(k * 2), why: `1024 Кбайт = 1 Мбайт. ${k * 2048} : 1024 = ${k * 2}.` };
    },
    filesize(r, lv) {
      if (lv === 'e') { const K = U.ri(r, 12, 90); return { q: `Хабарламада ${K} символ бар. Әр символ ASCII-де 1 байтпен кодталады. Хабарлама көлемі неше байт?`, a: String(K), why: `${K} символ × 1 байт = ${K} байт.` }; }
      if (lv === 'm') { if (r() < .5) { const K = U.ri(r, 20, 120); return { q: `Мәтінде ${K} символ, әр символ Unicode-та 2 байт. Көлемі неше байт?`, a: String(K * 2), why: `${K} × 2 = ${K * 2} байт.` }; } const w = U.pick(r, [8, 16, 32]), h = U.pick(r, [8, 16, 24]); return { q: `Ақ-қара (2 түсті) сурет ${w}×${h} пиксель. Әр пиксельге 1 бит. Сурет көлемі неше байт?`, a: String(w * h / 8), why: `${w}×${h} = ${w * h} бит, 8-ге бөлсек ${w * h / 8} байт.` }; }
      const [w, h] = U.pick(r, [[64, 64], [128, 64], [64, 32], [128, 128]]); const c = U.pick(r, [16, 256]); const bits = c === 16 ? 4 : 8; const kb = w * h * bits / 8 / 1024;
      return { q: `Сурет ${w}×${h} пиксель, палитрада ${c} түс. Көлемі неше <b>Кбайт</b>?`, a: String(kb), why: `${c} түс → ${bits} бит/пиксель. ${w}×${h}×${bits} = ${w * h * bits} бит = ${w * h * bits / 8} байт = ${kb} Кбайт.` };
    },
    alpha(r, lv) {
      const i = U.ri(r, L(lv, 1, 3, 4), L(lv, 6, 7, 8)); const N = 2 ** i;
      if (lv === 'e') return { q: `Алфавит қуаты N = ${N} символ. Бір символдың ақпараттық салмағы неше бит? (N = 2^i)`, a: String(i), why: `2^${i} = ${N}, сондықтан i = ${i} бит.` };
      if (lv === 'm') { const K = U.ri(r, 10, 60); return { q: `Алфавитте ${N} символ. Хабарлама ${K} символдан тұрады. Ақпарат көлемі неше бит?`, a: String(K * i), why: `i = ${i} бит (2^${i} = ${N}). I = K × i = ${K} × ${i} = ${K * i} бит.` }; }
      const K = 8 * U.ri(r, 2, 16); return { q: `Алфавитте ${N} символ. Мәтін ${K} символ. Көлемі неше <b>байт</b>?`, a: String(K * i / 8), why: `i = ${i} бит. ${K} × ${i} = ${K * i} бит = ${K * i / 8} байт.` };
    },
    bandwidth(r, lv) {
      if (lv === 'e') { const v = U.ri(r, 2, 20), t = U.ri(r, 2, 9); return { q: `Желі жылдамдығы ${v} Мбит/с. ${v * t} Мбит файл неше секундта жүктеледі?`, a: String(t), why: `t = V / v = ${v * t} / ${v} = ${t} с.` }; }
      if (lv === 'm') { const v = U.pick(r, [8, 16, 40, 80]), t = U.ri(r, 2, 12); const S = v * t / 8; return { q: `Файл ${S} Мбайт. Жылдамдық ${v} Мбит/с. Неше секунд кетеді?`, a: String(t), why: `${S} Мбайт = ${S * 8} Мбит. ${S * 8} / ${v} = ${t} с.` }; }
      const v = U.pick(r, [64, 128, 256, 512]), t = U.ri(r, 2, 16); return { q: `Арна жылдамдығы ${v} Кбит/с. ${t} секундта неше <b>Кбайт</b> беріледі?`, a: String(v * t / 8), why: `${v} × ${t} = ${v * t} Кбит = ${v * t / 8} Кбайт (8-ге бөлеміз).` };
    },
    bases(r, lv) {
      if (lv === 'e') return G.b2d(r, 'm');
      if (lv === 'm') { const v = U.ri(r, 17, 255); const h = v.toString(16).toUpperCase(); return { q: `Он алтылық сан: <b class="mono" style="font-size:22px">${h}<sub>16</sub></b>. Ондық жүйеге аудар.`, a: String(v), why: `${h[0]}=${parseInt(h[0], 16)}, ${h[1]}=${parseInt(h[1], 16)}. ${parseInt(h[0], 16)}·16 + ${parseInt(h[1], 16)} = ${v}.` }; }
      if (r() < .5) { const v = U.ri(r, 20, 255); const h = v.toString(16).toUpperCase(); return { kb: 'hex', q: `Ондық сан <b style="font-size:22px">${v}</b>. Он алтылық жүйеге аудар.`, a: h, why: `${v} : 16 = ${Math.floor(v / 16)} (қалдық ${v % 16}). Цифрлар: ${h}.` }; }
      const v = U.ri(r, 9, 63); const o = v.toString(8); return { q: `Сегіздік сан <b class="mono" style="font-size:22px">${o}<sub>8</sub></b>. Ондық жүйеге аудар.`, a: String(v), why: `${o[0]}·8 + ${o[1]} = ${v}.` };
    },
    ascii(r, lv) {
      if (lv === 'e') { const k = U.ri(r, 1, 20); const c = String.fromCharCode(65 + k); return { q: `ASCII кестесінде «A» әрпінің коды 65. Әріптер ретімен келеді. «<b>${c}</b>» коды қандай?`, a: String(65 + k), why: `${c} — A-дан кейінгі ${k}-әріп: 65 + ${k} = ${65 + k}.` }; }
      if (lv === 'm') { const k = U.ri(r, 0, 25); const c = String.fromCharCode(97 + k); return r() < .5 ? { q: `Кіші «a» коды — 97. «<b>${c}</b>» коды қандай?`, a: String(97 + k), why: `97 + ${k} = ${97 + k}.` } : { q: `Unicode-та кирилл «А» = 1040, әріптер ретімен: А, Б, В, Г, Д, Е... «<b>${'АБВГДЕ'[k % 6]}</b>» коды?`, a: String(1040 + k % 6), why: `1040 + ${k % 6} = ${1040 + k % 6}.` }; }
      const k = U.ri(r, 1, 25); const c = String.fromCharCode(65 + k); return { kb: 'bin', q: `«A» = 65. «<b>${c}</b>» әрпінің кодын <b>екілік</b> түрде жаз (7 бит).`, a: (65 + k).toString(2), why: `${c} = ${65 + k} = ${(65 + k).toString(2)}₂.` };
    },
    pyarith(r, lv) {
      const a = U.ri(r, 10, 40), b = U.ri(r, 2, 7), c = U.ri(r, 2, 5);
      const ex = L(lv, [[`${a} // ${b}`, Math.floor(a / b), '// — бүтін бөлу'], [`${a} % ${b}`, a % b, '% — бөлу қалдығы'], [`${a} + ${b} * ${c}`, a + b * c, 'алдымен көбейту']],
        [[`(${a} + ${b}) * ${c}`, (a + b) * c, 'алдымен жақша'], [`${a} % ${b} + ${c} ** 2`, a % b + c ** 2, '** — дәреже, % — қалдық'], [`${a} // ${b} * ${c}`, Math.floor(a / b) * c, '// және * солдан оңға']],
        [[`${a} - ${b} ** 2 // ${c}`, a - Math.floor(b ** 2 / c), '** бірінші, сосын //, соңында −'], [`(${a} % ${b} + ${c}) ** 2`, (a % b + c) ** 2, 'жақша ішінде % бірінші'], [`${a} // ${c} % ${b} + ${b}`, Math.floor(a / c) % b + b, '// мен % солдан оңға']]);
      const [s, v, w] = U.pick(r, ex);
      return { q: `Python не шығарады?${code('print(' + s + ')')}`, a: String(v), why: `${w}. ${s} = ${v}.` };
    },
    pyif(r, lv) {
      const x = U.ri(r, 1, 20), t = U.ri(r, 5, 15);
      if (lv === 'e') { const v = x > t ? x * 2 : x + 3; return { q: `Нәтижесі қандай?${code(`x = ${x}\nif x > ${t}:\n    print(x * 2)\nelse:\n    print(x + 3)`)}`, a: String(v), why: `${x} > ${t} — ${x > t ? 'ақиқат, x*2' : 'жалған, else: x+3'} = ${v}.` }; }
      if (lv === 'm') { const v = x < 5 ? 1 : x < 12 ? 2 : 3; return { q: `Нәтижесі қандай?${code(`x = ${x}\nif x < 5:\n    print(1)\nelif x < 12:\n    print(2)\nelse:\n    print(3)`)}`, a: String(v), why: `x = ${x}: шарттарды жоғарыдан төмен тексереміз → ${v}.` }; }
      const y = U.ri(r, 1, 20); const v = x > 10 ? (y > 10 ? x + y : x - y) : y % 2 === 0 ? y : 0;
      return { q: `Нәтижесі қандай?${code(`x = ${x}\ny = ${y}\nif x > 10:\n    if y > 10:\n        print(x + y)\n    else:\n        print(x - y)\nelif y % 2 == 0:\n    print(y)\nelse:\n    print(0)`)}`, a: String(v), why: `x > 10 — ${x > 10 ? 'иә' : 'жоқ'}; ${x > 10 ? `y > 10 — ${y > 10 ? 'иә' : 'жоқ'}` : `y жұп — ${y % 2 === 0 ? 'иә' : 'жоқ'}`} → ${v}.` };
    },
    whileloop(r, lv) {
      if (lv === 'e') { const n = U.ri(r, 3, 7); const s = n * (n + 1) / 2; return { q: `Нәтижесі қандай?${code(`s = 0\ni = 1\nwhile i <= ${n}:\n    s = s + i\n    i = i + 1\nprint(s)`)}`, a: String(s), why: `s = 1+2+...+${n} = ${s}.` }; }
      if (lv === 'm') { const N = U.ri(r, 20, 300); let x = 1, k = 0; while (x < N) { x *= 2; k++; } return { q: `Нәтижесі қандай?${code(`x = 1\nwhile x < ${N}:\n    x = x * 2\nprint(x)`)}`, a: String(x), why: `x екі есе өседі: 1, 2, 4 ... ${x} ≥ ${N} болғанда цикл тоқтайды.` }; }
      let a = U.ri(r, 12, 90), b = U.ri(r, 6, 40); const A = a, B = b; while (b) [a, b] = [b, a % b];
      return { q: `Нәтижесі қандай? (Евклид алгоритмі)${code(`a = ${A}\nb = ${B}\nwhile b != 0:\n    a, b = b, a % b\nprint(a)`)}`, a: String(a), why: `Бұл ${A} мен ${B} сандарының ЕҮОБ-ын табады: ${a}.` };
    },
    cont(r, lv) {
      const n = L(lv, U.ri(r, 5, 8), U.ri(r, 8, 12), U.ri(r, 10, 15)), k = U.ri(r, 2, 4);
      let s = 0, sk = []; for (let i = 1; i <= n; i++) { if (i % k === 0) { sk.push(i); continue; } s += lv === 'h' ? i * i % 10 : i; }
      return { q: `Нәтижесі қандай?${code(`s = 0\nfor i in range(1, ${n + 1}):\n    if i % ${k} == 0:\n        continue\n    s = s + ${lv === 'h' ? 'i * i % 10' : 'i'}\nprint(s)`)}`, a: String(s), why: `continue ${sk.join(', ')} сандарын өткізіп жібереді. Қалғандарының қосындысы: ${s}.` };
    },
    brk(r, lv) {
      if (lv === 'e') { const N = U.ri(r, 8, 30); let s = 0, i; for (i = 1; i < 20; i++) { s += i; if (s > N) break; } return { q: `Нәтижесі қандай?${code(`s = 0\nfor i in range(1, 20):\n    s = s + i\n    if s > ${N}:\n        break\nprint(s)`)}`, a: String(s), why: `s: 1, 3, 6, 10... алғаш ${N}-нан асқанда (${s}) break циклді тоқтатады.` }; }
      if (lv === 'm') { const N = U.ri(r, 20, 140); let k = 0; for (let i = 1; i < 100; i++) { if (i * i > N) break; k = i; } return { q: `Нәтижесі қандай?${code(`k = 0\nfor i in range(1, 100):\n    if i * i > ${N}:\n        break\n    k = i\nprint(k)`)}`, a: String(k), why: `${k}² = ${k * k} ≤ ${N}, ал ${k + 1}² = ${(k + 1) ** 2} > ${N} → break. k = ${k}.` }; }
      const a = U.shuffle([3, 7, 12, 5, 9, 14, 2, 8, 11], r).slice(0, 7); const t = U.ri(r, 9, 13); let c = 0; for (const x of a) { if (x > t) break; c++; }
      return { q: `Нәтижесі қандай?${code(`a = [${a.join(', ')}]\nc = 0\nfor x in a:\n    if x > ${t}:\n        break\n    c = c + 1\nprint(c)`)}`, a: String(c), why: `${t}-тен үлкен бірінші сан кездескенде цикл тоқтайды. Оған дейін ${c} элемент санадық.` };
    },
    loopelse(r, lv) {
      const n = U.pick(r, L(lv, [7, 9, 10, 15, 11, 21], [13, 25, 27, 17, 35, 49], [91, 97, 77, 83, 119, 89]));
      let dv = 0; for (let d = 2; d < n; d++) if (n % d === 0) { dv = d; break; }
      return { q: `Нәтижесі қандай?${code(`n = ${n}\nfor d in range(2, n):\n    if n % d == 0:\n        print(d)\n        break\nelse:\n    print(0)`)}`, a: String(dv), why: dv ? `${n} саны ${dv}-ге бөлінеді → print(${dv}) және break, сондықтан else орындалмайды.` : `${n} — жай сан, бөлгіш табылмады, break болмады → else блогы 0 шығарады.` };
    },
    model(r, lv) {
      if (lv === 'e') { const a = U.ri(r, 2, 20), d = U.ri(r, 2, 9); return { q: `Кестеде A1 = ${a}. A2 ұяшығына <b class="mono">=A1+${d}</b> жазып, A6-ға дейін төмен көшірдік. A6 мәні қандай?`, a: String(a + 5 * d), why: `Әр жол ${d}-ге өседі: ${[0, 1, 2, 3, 4, 5].map(i => a + i * d).join(', ')}.` }; }
      if (lv === 'm') { const a = U.ri(r, 2, 6), n = U.ri(r, 3, 5); return { q: `Бактериялар әр сағат сайын 2 есе көбейеді. Басында ${a}. B1 = ${a}, B2 = <b class="mono">=B1*2</b> ... B${n + 1} мәні?`, a: String(a * 2 ** n), why: `${a} × 2^${n} = ${a * 2 ** n}.` }; }
      const a = 1000 * U.ri(r, 1, 9); return { q: `Салым ${a} ₸, жыл сайын +10% (<b class="mono">=B1*1,1</b>). 3 жылдан кейін неше теңге?`, a: String(Math.round(a * 1.331)), why: `${a} → ${a * 1.1} → ${Math.round(a * 1.21)} → ${Math.round(a * 1.331)}.` };
    },
    stats(r, lv) {
      if (lv === 'e') { const n = U.ri(r, 4, 5); let a = Array.from({ length: n }, () => U.ri(r, 2, 20)); const rem = a.reduce((x, y) => x + y) % n; a[0] += n - rem === n ? 0 : n - rem; const s = a.reduce((x, y) => x + y); return { q: `Сандар: <b>${a.join(', ')}</b>. Орташа мәні (СРЗНАЧ) қандай?`, a: String(s / n), why: `Қосындысы ${s}, саны ${n}: ${s} / ${n} = ${s / n}.` }; }
      if (lv === 'm') { const a = Array.from({ length: U.pick(r, [5, 7]) }, () => U.ri(r, 1, 50)); const s = a.slice().sort((x, y) => x - y); const m = s[(s.length - 1) / 2]; return { q: `Сандар: <b>${a.join(', ')}</b>. Медианасы қандай?`, a: String(m), why: `Сұрыптаймыз: ${s.join(', ')}. Ортадағы сан — ${m}.` }; }
      const base = Array.from({ length: 6 }, () => U.ri(r, 1, 9)); const md = U.ri(r, 1, 9); const a = U.shuffle(base.filter(x => x !== md).concat([md, md, md]), r);
      if (r() < .5) return { q: `Сандар: <b>${a.join(', ')}</b>. Модасы (ең жиі кездесетін сан) қандай?`, a: String(md), why: `${md} саны ${a.filter(x => x === md).length} рет кездеседі — ең жиі.` };
      return { q: `Сандар: <b>${a.join(', ')}</b>. Құлашы (ең үлкен − ең кіші) қандай?`, a: String(Math.max(...a) - Math.min(...a)), why: `${Math.max(...a)} − ${Math.min(...a)} = ${Math.max(...a) - Math.min(...a)}.` };
    },
    applied(r, lv) {
      const P = 100 * U.ri(r, 3, 40), Q = U.ri(r, 2, 9);
      if (lv === 'e') return { q: `Дәптер бағасы ${P} ₸, саны ${Q}. C2 = <b class="mono">=A2*B2</b>. Нәтиже?`, a: String(P * Q), why: `${P} × ${Q} = ${P * Q} ₸.` };
      const D = U.pick(r, [10, 20, 25, 50]); if (lv === 'm') return { q: `Бағасы ${P} ₸ тауарға ${D}% жеңілдік. Жаңа бағасы? (<b class="mono">=A2*(1-${D}%)</b>)`, a: String(P * (100 - D) / 100), why: `${P} × ${(100 - D) / 100} = ${P * (100 - D) / 100} ₸.` };
      return { q: `Бағасы ${P} ₸, саны ${Q}, жеңілдік ${D}%. Барлық төлем?`, a: String(P * Q * (100 - D) / 100), why: `${P}×${Q} = ${P * Q}; ${D}% жеңілдікпен: ${P * Q * (100 - D) / 100} ₸.` };
    },
    testcase(r, lv) {
      const x = U.ri(r, 1, 15);
      if (lv === 'e') { const k = U.ri(r, 2, 5), b = U.ri(r, 1, 9); return { q: `Тест жаз: f(${x}) нені қайтаруы керек?${code(`def f(x):\n    return x * ${k} + ${b}`)}`, a: String(x * k + b), why: `${x} × ${k} + ${b} = ${x * k + b}.` }; }
      if (lv === 'm') return { q: `Тест: f(${x}) күтілетін нәтиже?${code(`def f(n):\n    if n % 2 == 0:\n        return n // 2\n    return n * 3 + 1`)}`, a: String(x % 2 ? x * 3 + 1 : x / 2), why: `${x} ${x % 2 ? 'тақ → 3n+1' : 'жұп → n//2'} = ${x % 2 ? x * 3 + 1 : x / 2}.` };
      const a = U.ri(r, 1, 9), b = U.ri(r, 1, 9), c = U.ri(r, 1, 9); return { q: `Тест: mx(${a}, ${b}, ${c}) нәтижесі?${code(`def mx(a, b, c):\n    m = a\n    if b > m:\n        m = b\n    if c > m:\n        m = c\n    return m`)}`, a: String(Math.max(a, b, c)), why: `Функция ең үлкенін қайтарады: ${Math.max(a, b, c)}.` };
    },
    arr(r, lv) {
      const a = Array.from({ length: L(lv, 5, 6, 7) }, () => U.ri(r, 1, 30)); const i = U.ri(r, 0, a.length - 1);
      if (lv === 'e') return { q: `Нәтижесі қандай?${code(`a = [${a.join(', ')}]\nprint(a[${i}])`)}`, a: String(a[i]), why: `Индекс 0-ден басталады: a[0]=${a[0]}, ... a[${i}]=${a[i]}.` };
      if (lv === 'm') return { q: `Нәтижесі қандай?${code(`a = [${a.join(', ')}]\nprint(a[-1] + a[1])`)}`, a: String(a[a.length - 1] + a[1]), why: `a[-1] — соңғы элемент ${a[a.length - 1]}, a[1] = ${a[1]}. Қосындысы ${a[a.length - 1] + a[1]}.` };
      const s = a.slice(1, 4).reduce((x, y) => x + y); return { q: `Нәтижесі қандай?${code(`a = [${a.join(', ')}]\nprint(sum(a[1:4]))`)}`, a: String(s), why: `a[1:4] = [${a.slice(1, 4).join(', ')}] (4-индекс кірмейді), қосындысы ${s}.` };
    },
    swap(r, lv) {
      const a = U.shuffle([3, 5, 8, 12, 15, 21, 4, 9], r).slice(0, 6); const b = a.slice(); const ops = [];
      const n = L(lv, 1, 2, 0);
      if (lv === 'h') { b.reverse(); const k = U.ri(r, 0, 5); return { q: `Нәтижесі қандай?${code(`a = [${a.join(', ')}]\nn = len(a)\nfor i in range(n // 2):\n    a[i], a[n-1-i] = a[n-1-i], a[i]\nprint(a[${k}])`)}`, a: String(b[k]), why: `Цикл массивті кері айналдырады: [${b.join(', ')}]. a[${k}] = ${b[k]}.` }; }
      for (let t = 0; t < n; t++) { const i = U.ri(r, 0, 5); let j = U.ri(r, 0, 5); if (j === i) j = (i + 2) % 6;[b[i], b[j]] = [b[j], b[i]]; ops.push(`a[${i}], a[${j}] = a[${j}], a[${i}]`); }
      const k = U.ri(r, 0, 5); return { q: `Нәтижесі қандай?${code(`a = [${a.join(', ')}]\n${ops.join('\n')}\nprint(a[${k}])`)}`, a: String(b[k]), why: `Ауыстырудан кейін: [${b.join(', ')}]. a[${k}] = ${b[k]}.` };
    },
    insdel(r, lv) {
      const a = Array.from({ length: 5 }, () => U.ri(r, 1, 20)); const b = a.slice(); const ops = []; const x = U.ri(r, 30, 60), i = U.ri(r, 0, 4), j = U.ri(r, 0, 4);
      ops.push(`a.insert(${i}, ${x})`); b.splice(i, 0, x);
      if (lv !== 'e') { ops.push(`a.pop(${j})`); b.splice(j, 1); }
      if (lv === 'h') { ops.push(`a.append(${x + 1})`); b.push(x + 1); ops.push(`a.remove(${b[0]})`); b.splice(0, 1); }
      const k = U.ri(r, 0, b.length - 1); const askLen = lv === 'h' && r() < .3;
      return { q: `Нәтижесі қандай?${code(`a = [${a.join(', ')}]\n${ops.join('\n')}\nprint(${askLen ? 'len(a)' : `a[${k}]`})`)}`, a: String(askLen ? b.length : b[k]), why: `Амалдардан кейін a = [${b.join(', ')}]. ${askLen ? 'Ұзындығы ' + b.length : `a[${k}] = ${b[k]}`}.` };
    },
    anim(r, lv) {
      const x = U.ri(r, 10, 100), dx = U.ri(r, 2, 9), n = U.ri(r, 3, 12);
      if (lv === 'e') return { q: `Кейіпкер x = ${x} нүктесінде. Әр кадрда x += ${dx}. ${n} кадрдан кейін x = ?`, a: String(x + n * dx), why: `${x} + ${n} × ${dx} = ${x + n * dx}.` };
      if (lv === 'm') { const R = U.ri(r, 3, 8), Lk = U.ri(r, 1, 4), s = U.pick(r, [5, 10]); return { q: `x = ${x}. «→» пернесі x += ${s}, «←» пернесі x -= ${s}. Ойыншы → ${R} рет, ← ${Lk} рет басты. x = ?`, a: String(x + (R - Lk) * s), why: `${x} + ${R}×${s} − ${Lk}×${s} = ${x + (R - Lk) * s}.` }; }
      const W = 100; let X = U.ri(r, 70, 90), D = U.ri(r, 4, 8); const X0 = X, D0 = D; const N = U.ri(r, 5, 9); for (let t = 0; t < N; t++) { X += D; if (X > W) { X = W; D = -D; } }
      return { q: `Терезе ені 100. x = ${X0}, dx = ${D0}. Әр кадр: x += dx; егер x > 100 болса: x = 100, dx = -dx. ${N} кадрдан кейін x = ?`, a: String(X), why: `Доп оң шетке соғылып кері қайтады. Кадрлап санасақ, x = ${X}.` };
    },
    score(r, lv) {
      const ev = { '🪙 монета': 10, '⭐ жұлдыз': 50, '💥 кедергі': -20 };
      const keys = Object.keys(ev); const list = Array.from({ length: L(lv, 4, 6, 8) }, () => U.pick(r, lv === 'e' ? keys.slice(0, 2) : keys));
      let s = 0, lives = 3; for (const k of list) { s += ev[k]; if (lv === 'h' && k === '💥 кедергі') lives--; }
      if (lv === 'h') return { q: `score = 0, lives = 3. Монета +10, жұлдыз +50, кедергі −20 және lives −1. Оқиғалар: ${list.join(', ')}. <b>score + lives</b> = ?`, a: String(s + lives), why: `score = ${s}, lives = ${lives}. Қосындысы ${s + lives}.` };
      return { q: `score = 0. Монета +10, жұлдыз +50${lv === 'm' ? ', кедергі −20' : ''}. Оқиғалар: ${list.join(', ')}. score = ?`, a: String(s), why: list.map(k => (ev[k] > 0 ? '+' : '') + ev[k]).join(' ') + ` = ${s}.` };
    },
    prob(r, lv) {
      if (lv === 'e') { const t = U.pick(r, [['жұп сан', 3], ['6-дан кіші сан', 5], ['3-ке бөлінетін сан', 2], ['1 саны', 1]]); const p = Math.round(t[1] / 6 * 100); if (t[1] === 3) return { q: `Ойын сүйегі (1–6) лақтырылды. ${t[0]} түсу ықтималдығы неше пайыз?`, a: '50', why: `Жұп сандар: 2, 4, 6 — 6 нұсқаның 3-еуі: 3/6 = 50%.` }; return { q: `Тиын лақтырылды. «Елтаңба» түсу ықтималдығы неше пайыз?`, a: '50', why: `Екі тең мүмкін нәтиже бар: 1/2 = 50%.` }; }
      if (lv === 'm') { const T = U.pick(r, [4, 5, 10, 20, 25]); const k = U.ri(r, 1, T - 1); return { q: `Қапта ${T} шар: ${k} қызыл, қалғаны көк. Кездейсоқ қызыл шар алу ықтималдығы неше пайыз?`, a: String(Math.round(k * 100 / T)), why: `P = ${k}/${T} = ${Math.round(k * 100 / T)}%.` }; }
      const a = U.pick(r, [50, 20, 40, 10]), b = U.pick(r, [50, 20, 30, 10]); return { q: `Датчик A қателеседі ${a}% жағдайда, B — ${b}%. Екеуі тәуелсіз. Екеуі бірге қателесу ықтималдығы неше пайыз?`, a: String(a * b / 100), why: `Тәуелсіз оқиғалар: ${a / 100} × ${b / 100} = ${a * b / 10000} = ${a * b / 100}%.` };
    },
    tt(r, lv) {
      const ex = L(lv, [['A ЖӘНЕ B', (a, b) => a && b], ['A НЕМЕСЕ B', (a, b) => a || b], ['ЕМЕС A', (a) => !a]], [['A ЖӘНЕ ЕМЕС B', (a, b) => a && !b], ['ЕМЕС (A НЕМЕСЕ B)', (a, b) => !(a || b)], ['(ЕМЕС A) НЕМЕСЕ B', (a, b) => !a || b]], [['(A ЖӘНЕ B) НЕМЕСЕ C', (a, b, c) => (a && b) || c], ['A ЖӘНЕ (B НЕМЕСЕ C)', (a, b, c) => a && (b || c)], ['ЕМЕС A ЖӘНЕ (B НЕМЕСЕ C)', (a, b, c) => !a && (b || c)]]);
      const [s, f] = U.pick(r, ex); const n = lv === 'h' ? 3 : 2; let c = 0; const rows = []; for (let i = 0; i < 2 ** n; i++) { const v = [...i.toString(2).padStart(n, '0')].map(Number); const o = f(...v) ? 1 : 0; c += o; if (o) rows.push(v.join('')); }
      return { q: `F = <b>${s}</b>. Ақиқат кестесінде (${2 ** n} жол) неше жолда F = 1?`, a: String(c), why: `F = 1 болатын жолдар (${n === 3 ? 'ABC' : 'AB'}): ${rows.join(', ') || 'жоқ'} → ${c}.` };
    },
    str(r, lv) {
      const s = U.pick(r, ['informatika', 'python', 'algoritm', 'kompyuter', 'internet', 'massiv', 'baitkod']);
      if (lv === 'e') return { q: `Нәтижесі қандай?${code(`s = "${s}"\nprint(len(s))`)}`, a: String(s.length), why: `len — символдар саны: ${s.length}.` };
      if (lv === 'm') { const ch = U.pick(r, [...new Set(s)]); return r() < .5 ? { q: `Нәтижесі қандай?${code(`s = "${s}"\nprint(s.count("${ch}"))`)}`, a: String(s.split(ch).length - 1), why: `«${ch}» әрпі ${s.split(ch).length - 1} рет кездеседі.` } : { q: `Нәтижесі қандай?${code(`s = "${s}"\nprint(s.find("${ch}"))`)}`, a: String(s.indexOf(ch)), why: `find алғашқы кездесу индексін береді (0-ден санаймыз): ${s.indexOf(ch)}.` }; }
      const i = U.ri(r, 0, 3), j = U.ri(r, i + 2, s.length); const t = s.slice(i, j) + s.slice(0, 2); return { q: `Нәтижесі қандай?${code(`s = "${s}"\nt = s[${i}:${j}] + s[:2]\nprint(len(t))`)}`, a: String(t.length), why: `s[${i}:${j}] = "${s.slice(i, j)}", s[:2] = "${s.slice(0, 2)}". t = "${t}", ұзындығы ${t.length}.` };
    },
    sortpass(r, lv) {
      const a = U.shuffle([4, 9, 2, 7, 5, 1, 8, 6, 3], r).slice(0, 6); const k = U.ri(r, 0, 5);
      if (lv === 'e') { const s = a.slice().sort((x, y) => x - y); return { q: `a = [${a.join(', ')}]. a.sort() кейін a[${k}] = ?`, a: String(s[k]), why: `Сұрыпталған: [${s.join(', ')}].` }; }
      const b = a.slice();
      if (lv === 'm') { for (let i = 0; i < b.length - 1; i++) if (b[i] > b[i + 1])[b[i], b[i + 1]] = [b[i + 1], b[i]]; return { q: `a = [${a.join(', ')}]. Көпіршікті сұрыптаудың <b>бірінші өтуінен</b> кейін a[${k}] = ?`, a: String(b[k]), why: `Көрші элементтерді салыстырып ауыстырамыз; ең үлкені соңына «қалқып» шығады: [${b.join(', ')}].` }; }
      for (let p = 0; p < 2; p++) { let m = p; for (let i = p + 1; i < b.length; i++) if (b[i] < b[m]) m = i;[b[p], b[m]] = [b[m], b[p]]; }
      return { q: `a = [${a.join(', ')}]. Таңдау әдісімен сұрыптаудың <b>екі өтуінен</b> кейін a[${k}] = ?`, a: String(b[k]), why: `Әр өтуде ең кіші элемент алдыға қойылады: [${b.join(', ')}].` };
    },
    js(r, lv) {
      const x = U.ri(r, 2, 9), y = U.ri(r, 2, 6);
      if (lv === 'e') return { q: `Консольге не шығады?${code(`let x = ${x};\nx += ${y};\nx *= 2;\nconsole.log(x);`)}`, a: String((x + y) * 2), why: `${x} + ${y} = ${x + y}, ×2 = ${(x + y) * 2}.` };
      if (lv === 'm') { let s = 0; for (let i = 1; i <= x; i++) s += i % 2 ? i : 0; return { q: `Консольге не шығады?${code(`let s = 0;\nfor (let i = 1; i <= ${x}; i++) {\n  if (i % 2 === 1) s += i;\n}\nconsole.log(s);`)}`, a: String(s), why: `Тақ сандар қосындысы 1..${x}: ${s}.` }; }
      const w = U.pick(r, ['salem', 'sabak', 'mektep', 'oyinshy']); return { q: `Консольге не шығады?${code(`const w = "${w}";\nconst n = w.length > 5 ? w.length * 2 : w.length;\nconsole.log(n);`)}`, a: String(w.length > 5 ? w.length * 2 : w.length), why: `Ұзындығы ${w.length}; шарт ${w.length > 5 ? 'ақиқат → ×2' : 'жалған'}.` };
    },
    perceptron(r, lv) {
      const x1 = U.ri(r, 0, 5), x2 = U.ri(r, 0, 5), w1 = U.ri(r, 1, 4), w2 = U.ri(r, -3, 3), b = U.ri(r, -6, 2);
      const S = x1 * w1 + x2 * w2;
      if (lv === 'e') return { q: `Перцептрон: x1 = ${x1}, x2 = ${x2}, w1 = ${w1}, w2 = ${w2}. Салмақталған қосынды S = x1·w1 + x2·w2 = ?`, a: String(S), why: `${x1}·${w1} + ${x2}·(${w2}) = ${S}.` };
      if (lv === 'm') return { q: `x1 = ${x1}, x2 = ${x2}, w1 = ${w1}, w2 = ${w2}, b = ${b}. S = x1·w1 + x2·w2 + b = ?`, a: String(S + b), why: `${S} + (${b}) = ${S + b}.`, kb: 'neg' };
      return { q: `x1 = ${x1}, x2 = ${x2}, w1 = ${w1}, w2 = ${w2}, b = ${b}. Белсендіру: y = 1, егер S > 0, әйтпесе 0. y = ?`, a: S + b > 0 ? '1' : '0', why: `S = ${S + b} ${S + b > 0 ? '> 0 → y = 1' : '≤ 0 → y = 0'}.` };
    },
    ml(r, lv) {
      if (lv === 'e') { const a = [U.ri(r, 0, 9), U.ri(r, 0, 9)], b = [U.ri(r, 0, 9), U.ri(r, 0, 9)]; const d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); return { q: `Ең жақын көршілер әдісі. Нүктелер A(${a}) және B(${b}). Манхэттен қашықтығы |x1−x2| + |y1−y2| = ?`, a: String(d), why: `|${a[0]}−${b[0]}| + |${a[1]}−${b[1]}| = ${d}.` }; }
      if (lv === 'm') { const [p, q, h] = U.pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10]]); const x = U.ri(r, 0, 5), y = U.ri(r, 0, 5); return { q: `A(${x}; ${y}) және B(${x + p}; ${y + q}). Евклид қашықтығы √((Δx)² + (Δy)²) = ?`, a: String(h), why: `Δx = ${p}, Δy = ${q}; √(${p * p} + ${q * q}) = √${h * h} = ${h}.` }; }
      const k = U.ri(r, 2, 6), b = U.ri(r, 1, 20), x = U.ri(r, 3, 15); return { q: `Сызықтық регрессия моделі: y = ${k}x + ${b} (баға = ${k}·аудан + ${b}). x = ${x} болғанда болжам y = ?`, a: String(k * x + b), why: `${k}·${x} + ${b} = ${k * x + b}.` };
    },
    activation(r, lv) {
      const x = U.ri(r, -9, 9);
      if (lv === 'e') return { q: `ReLU(x) = max(0, x). ReLU(${x}) = ?`, a: String(Math.max(0, x)), why: x > 0 ? `${x} оң, өзгеріссіз өтеді.` : `${x} ≤ 0, сондықтан 0.` };
      const w = U.ri(r, -3, 3), xx = U.ri(r, 1, 6), b = U.ri(r, -5, 5); const z = w * xx + b;
      if (lv === 'm') return { q: `Сатылы функция: step(z) = 1, егер z ≥ 0, әйтпесе 0. z = w·x + b, w = ${w}, x = ${xx}, b = ${b}. step(z) = ?`, a: z >= 0 ? '1' : '0', why: `z = ${w}·${xx} + (${b}) = ${z} → ${z >= 0 ? 1 : 0}.` };
      const w2 = U.ri(r, -2, 3), x2 = U.ri(r, 1, 5); const z2 = z + w2 * x2; return { q: `Нейрон: z = w1·x1 + w2·x2 + b, мұндағы w1 = ${w}, x1 = ${xx}, w2 = ${w2}, x2 = ${x2}, b = ${b}. ReLU(z) = ?`, a: String(Math.max(0, z2)), why: `z = ${w * xx} + ${w2 * x2} + (${b}) = ${z2}; ReLU → ${Math.max(0, z2)}.` };
    },
    mse(r, lv) {
      const n = L(lv, 2, 3, 4); let e; do { e = Array.from({ length: n }, () => U.ri(r, -4, 4)); } while (e.reduce((s, x) => s + x * x, 0) % n);
      const y = e.map(() => U.ri(r, 5, 20)); const p = y.map((v, i) => v + e[i]); const m = e.reduce((s, x) => s + x * x, 0) / n;
      return { q: `Нақты мәндер y = [${y.join(', ')}], болжам ŷ = [${p.join(', ')}]. MSE = (қателер квадраттарының қосындысы) / ${n} = ?`, a: String(m), why: `Қателер: ${e.join(', ')}; квадраттары: ${e.map(x => x * x).join(' + ')} = ${m * n}; ${m * n} / ${n} = ${m}.` };
    },
    moore(r, lv) {
      const N = U.ri(r, 1, 9), t = 2 * L(lv, 1, U.ri(r, 2, 3), U.ri(r, 4, 5)); return { q: `Мур заңы: транзисторлар саны шамамен әр 2 жыл сайын 2 есе артады. Қазір ${N} млрд. ${t} жылдан кейін неше млрд болады?`, a: String(N * 2 ** (t / 2)), why: `${t} жыл = ${t / 2} рет екі еселену: ${N} × 2^${t / 2} = ${N * 2 ** (t / 2)}.` };
    },
    crowd(r, lv) {
      const G0 = 100000 * U.ri(r, 2, 9); const pc = U.pick(r, [10, 20, 25, 40, 50, 60, 75]); const C = G0 * pc / 100;
      if (lv === 'e') return { q: `Краудфандинг мақсаты ${G0.toLocaleString('ru')} ₸. Жиналды ${C.toLocaleString('ru')} ₸. Мақсаттың неше пайызы?`, a: String(pc), why: `${C} / ${G0} × 100 = ${pc}%.` };
      if (lv === 'm') return { q: `Мақсат ${G0.toLocaleString('ru')} ₸, жиналды ${pc}%. Тағы неше теңге керек?`, a: String(G0 - C), why: `${G0} − ${C} = ${G0 - C} ₸.` };
      const X = U.pick(r, [2000, 5000, 10000]); return { q: `Мақсат ${G0.toLocaleString('ru')} ₸. Әр демеуші ${X} ₸ береді. Кемінде неше демеуші керек?`, a: String(Math.ceil(G0 / X)), why: `${G0} / ${X} = ${G0 / X}.` };
    },
    block(r, lv) {
      const ph = U.ri(r, 10, 99), d = Array.from({ length: L(lv, 2, 3, 3) }, () => U.ri(r, 1, 30)); const s = d.reduce((x, y) => x + y); const h = (ph + s) % 100;
      if (lv !== 'h') return { q: `Ойыншық блокчейн: хэш = (алдыңғы хэш + деректер қосындысы) mod 100. Алдыңғы хэш = ${ph}, блок деректері: ${d.join(', ')}. Жаңа хэш = ?`, a: String(h), why: `${ph} + ${s} = ${ph + s}; 100-ге бөлгендегі қалдық — ${h}.` };
      const d2 = [U.ri(r, 1, 40), U.ri(r, 1, 40)]; const h2 = (h + d2[0] + d2[1]) % 100; return { q: `Хэш = (алдыңғы хэш + деректер қосындысы) mod 100. 1-блок: алдыңғы хэш ${ph}, деректер ${d.join(', ')}. 2-блок деректері: ${d2.join(', ')}. 2-блоктың хэші = ?`, a: String(h2), why: `1-блок хэші ${h}; 2-блок: (${h} + ${d2[0] + d2[1]}) mod 100 = ${h2}. Бір блокты өзгертсең, кейінгі хэштердің бәрі өзгереді!` };
    },
    cost(r, lv) {
      const parts = [['Процессор', U.ri(r, 40, 120)], ['Жады', U.ri(r, 15, 40)], ['SSD', U.ri(r, 20, 50)], ['Видеокарта', U.ri(r, 60, 200)], ['Корпус', U.ri(r, 10, 30)]].map(([n, k]) => [n, k * 1000]);
      const use = parts.slice(0, L(lv, 3, 4, 5)); const s = use.reduce((a, p) => a + p[1], 0);
      if (lv !== 'h') return { q: `Бөлшектер бағасы:<br>${use.map(p => `${p[0]} — ${p[1].toLocaleString('ru')} ₸`).join('<br>')}<br>Компьютердің жалпы құны?`, a: String(s), why: `${use.map(p => p[1]).join(' + ')} = ${s} ₸.` };
      return { q: `Бөлшектер:<br>${use.map(p => `${p[0]} — ${p[1].toLocaleString('ru')} ₸`).join('<br>')}<br>Дүкен 10% жеңілдік берді. Төлем?`, a: String(s * 0.9), why: `Барлығы ${s}; 10% жеңілдік: ${s} × 0,9 = ${s * 0.9} ₸.` };
    },
    nnparams(r, lv) {
      const a = U.ri(r, 2, 8), b = U.ri(r, 2, 6), c = U.ri(r, 1, 4);
      if (lv === 'e') return { q: `Кіріс қабатында ${a} нейрон, келесі қабатта ${b} нейрон. Әр нейрон келесі қабаттың бәрімен байланысқан. Неше салмақ (w)?`, a: String(a * b), why: `${a} × ${b} = ${a * b}.` };
      if (lv === 'm') return { q: `${a} → ${b} толық байланысқан қабат. Салмақтар + ығысулар (әр нейронға бір b) саны?`, a: String(a * b + b), why: `${a}×${b} + ${b} = ${a * b + b}.` };
      return { q: `Желі: ${a} → ${b} → ${c}. Барлық салмақтар мен ығысулар саны?`, a: String(a * b + b + b * c + c), why: `(${a}×${b} + ${b}) + (${b}×${c} + ${c}) = ${a * b + b + b * c + c}.` };
    }
  };
  return G;
})();

GAMES.safe = {
  name: 'Құпия сейф', icon: '🔐',
  story: 'Ескі зертханада құпия сейф табылды. Оның әр құлпы бір жұмбақ сұрайды — шешсең, есік ашылады!',
  goal: 'Әр құлыптың кодын тауып, сейфті аш.',
  how: 'Тапсырманы оқы, жауапты батырмалармен тер және «✔» бас. Пернетақтамен де теруге болады.',
  start(st, d, api) {
    const types = arr(d.types ? (d.types[api.lv] || d.types.all || d.types) : ['b2d']);
    const N = d.n || 4; let k = 0; const res = [];
    let task, val = '', dialV = 0;
    const next = () => {
      if (k >= N) { st.querySelector('.door') && st.querySelector('.door').classList.add('spin'); return setTimeout(() => api.done(), 900); }
      const t = types[k % types.length];
      const g = SAFEGEN[t]; task = g ? g(api.r, api.lv) : { q: '?', a: '0', why: '' };
      val = ''; dialV = 0; draw();
    };
    const keys = () => {
      const kb = task.kb || 'dec';
      const ks = kb === 'bin' ? ['0', '1'] : kb === 'hex' ? ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F'] : ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-'];
      return `<div class="pad">${ks.map(x => `<button data-k="${x}">${x}</button>`).join('')}<button class="del" data-k="del" aria-label="Өшіру">⌫</button><button class="ok" data-k="ok" aria-label="Тексеру">✔</button></div>`;
    };
    const draw = () => {
      api.hud(`🔒 ${k + 1}/${N}`);
      const dial = task.kind === 'dial';
      st.innerHTML = `<div class="safe"><div class="vault"><div class="lights">${Array.from({ length: N }, (_, i) => `<i class="${res[i] === 1 ? 'on' : res[i] === 0 ? 'no' : ''}"></i>`).join('')}</div>
        <div class="screen"><div class="q">${task.q}</div></div><div class="door"></div></div>
        <div>${dial ? `<div class="task" style="text-align:center">Шифрды шешу: <b class="mono" id="pv" style="font-size:22px">${U.esc(task.preview(0))}</b></div><div class="dial"><button data-d="-1" aria-label="Азайту">−</button><b id="dv">0</b><button data-d="1" aria-label="Арттыру">+</button></div><div class="row" style="margin-top:12px"><button class="btn green" id="dok">🔓 Ашу</button></div>`
          : `<div class="disp" aria-live="polite">${U.esc(val) || '&nbsp;'}</div><div style="margin-top:10px">${keys()}</div>`}</div></div>`;
      if (dial) {
        st.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { dialV = (dialV + +b.dataset.d + 10) % 10; st.querySelector('#dv').textContent = dialV; st.querySelector('#pv').textContent = task.preview(dialV); });
        st.querySelector('#dok').onclick = () => check(String(dialV));
      } else st.querySelectorAll('.pad button').forEach(b => b.onclick = () => press(b.dataset.k));
    };
    const press = kk => {
      if (!task || task.kind === 'dial') return;
      if (kk === 'ok') return check(val);
      if (kk === 'del') val = val.slice(0, -1); else if (val.length < 14) val += kk;
      const dp = st.querySelector('.disp'); if (dp) dp.innerHTML = U.esc(val) || '&nbsp;';
    };
    const norm = s => { s = String(s).trim().toUpperCase().replace(',', '.'); if (/^-?[0-9A-F]+$/.test(s)) { const neg = s[0] === '-'; s = s.replace('-', '').replace(/^0+(?=.)/, ''); if (neg && s !== '0') s = '-' + s; } if (/^-?\d+\.\d*$/.test(s)) s = String(parseFloat(s)); return s; };
    const check = v => {
      if (v === '') return api.note('Алдымен жауапты тер.');
      const ok = norm(v) === norm(task.a);
      res[k] = ok ? 1 : 0;
      if (ok) api.good(st.querySelector('.vault'), 'Құлып ашылды! ' + task.why);
      else api.bad(`Дұрыс жауап: ${task.a}. ${task.why}`, st.querySelector('.vault'));
      task = null; k++;
      const l = st.querySelectorAll('.lights i'); if (l[k - 1]) l[k - 1].className = ok ? 'on' : 'no';
      setTimeout(next, ok ? 1300 : 2600);
    };
    const onKey = e => { if (!task) return; if (/^[0-9a-fA-F.\-]$/.test(e.key)) press(e.key.toUpperCase()); else if (e.key === 'Backspace') press('del'); else if (e.key === 'Enter') press('ok'); };
    document.addEventListener('keydown', onKey); api.clean(() => document.removeEventListener('keydown', onKey));
    next();
  }
};
