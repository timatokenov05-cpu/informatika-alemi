/* Графиктер: апталық белсенділік, тест нәтижелері, меңгеру деңгейі. Дерек тек Store-дан алынады */
'use strict';
const Charts = {
  // Элемент енін өзгерткенде график қайта салынады
  mount(el, draw) { if (!el) return; const go = () => { const w = el.clientWidth; if (w) draw(el, w); }; go(); const ro = new ResizeObserver(() => { if (!el.isConnected) return ro.disconnect(); if (el._w !== el.clientWidth) { el._w = el.clientWidth; go(); } }); el._w = el.clientWidth; ro.observe(el); },
  tip(el, x, y, html) { let t = el.querySelector('.ctip'); if (!t) { t = U.el('<div class="ctip" role="status"></div>'); el.appendChild(t); } t.innerHTML = html; t.hidden = false; const w = t.offsetWidth, W = el.clientWidth; t.style.left = Math.max(0, Math.min(W - w, x - w / 2)) + 'px'; t.style.top = Math.max(0, y - t.offsetHeight - 10) + 'px'; },
  hide(el) { const t = el.querySelector('.ctip'); if (t) t.hidden = true; },
  nice(m) { for (const k of [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000]) if (m <= k) return k; return Math.ceil(m / 1000) * 1000; },

  week(el, off = 0) {
    const DN = WDAYS, days = Array.from({ length: 7 }, (_, i) => { const d = Store.shift(Store.day(), i - 6 - off * 7), x = Store.s.days[d] || {}; const [y, m, dd] = d.split('-').map(Number), D = new Date(y, m - 1, dd); return { d, n: DN[D.getDay()], full: fmtDate(D), a: x.a || 0, c: x.c || 0, xp: x.xp || 0, l: x.l || 0 }; });
    this.mount(el, (box, W) => {
      const H = 200, L = 32, B = 26, T = 18, max = this.nice(Math.max(...days.map(x => x.a), 5)), sw = (W - L) / 7, bw = Math.min(24, sw * 0.5), Y = v => T + (H - T - B) * (1 - v / max);
      box.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="Күндер бойынша жауап саны: ${days.map(x => `${x.n} ${x.a}`).join(', ')}">${[0, max / 2, max].map(v => `<line class="grid" x1="${L}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${Number.isInteger(v) ? v : ''}</text>`).join('')}
        ${days.map((x, i) => { const cx = L + sw * i + sw / 2, y = Y(x.a), h = Y(0) - y, r = Math.min(4, h); return `${h > 0 ? `<path class="bar" d="M${cx - bw / 2} ${Y(0)}V${y + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${Y(0)}z"/><text class="val" x="${cx}" y="${y - 6}" text-anchor="middle">${x.a}</text>` : ''}<text class="ax" x="${cx}" y="${H - 6}" text-anchor="middle">${x.n}</text><rect class="hit" x="${L + sw * i}" y="0" width="${sw}" height="${H}" data-i="${i}" tabindex="0"/>`; }).join('')}</svg>`;
      box.querySelectorAll('.hit').forEach(h => { const i = +h.dataset.i, x = days[i], on = () => this.tip(box, L + sw * i + sw / 2, Y(x.a), `<b>${x.full}</b><br>Жауап: ${x.a}, дұрысы: ${x.c}<br>Жиналды: ${x.xp} XP`); h.onmouseenter = on; h.onfocus = on; h.onclick = on; h.onmouseleave = h.onblur = () => this.hide(box); });
    });
    return days;
  },

  tests(el) {
    const L0 = Store.s.tests.filter(t => t.n).slice(-20);
    if (L0.length < 2) { el.innerHTML = `<div class="empty"><p>${L0.length ? 'Бір тест тапсырылды. График екіншісінен кейін шығады.' : 'График екі тест тапсырғаннан кейін шығады.'}</p></div>`; return L0; }
    this.mount(el, (box, W) => {
      const H = 200, L = 38, R = 14, B = 26, T = 14, X = i => L + (W - L - R) * (L0.length === 1 ? 0.5 : i / (L0.length - 1)), Y = v => T + (H - T - B) * (1 - v / 100), last = L0.length - 1;
      box.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="Соңғы тесттердің нәтижесі, пайызбен: ${L0.map(t => t.pc).join(', ')}">${[0, 50, 100].map(v => `<line class="grid" x1="${L}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v}%</text>`).join('')}
        <polyline class="line" points="${L0.map((t, i) => `${X(i)},${Y(t.pc)}`).join(' ')}"/>${L0.map((t, i) => `<circle class="dot" cx="${X(i)}" cy="${Y(t.pc)}" r="4.5"/>`).join('')}
        <text class="val" x="${X(last)}" y="${Y(L0[last].pc) + (L0[last].pc > 12 && (L0[last].pc > 85 || L0[last - 1].pc >= L0[last].pc) ? 22 : -11)}" text-anchor="end">${L0[last].pc}%</text><text class="ax" x="${L}" y="${H - 6}">${fmtDate(L0[0].ts)}</text><text class="ax" x="${W - R}" y="${H - 6}" text-anchor="end">${fmtDate(L0[last].ts)}</text><line class="cross" y1="${T}" y2="${H - B}" visibility="hidden"/><rect class="hit" x="${L - 8}" y="0" width="${W - L + 8}" height="${H}"/></svg>`;
      const hit = box.querySelector('.hit'), cr = box.querySelector('.cross');
      const mv = e => { const x = e.clientX - box.getBoundingClientRect().left, i = Math.max(0, Math.min(last, Math.round((x - L) / (W - L - R) * last))), t = L0[i]; cr.setAttribute('x1', X(i)); cr.setAttribute('x2', X(i)); cr.setAttribute('visibility', 'visible'); this.tip(box, X(i), Y(t.pc), `<b lang="kk">${U.esc(t.title)}</b><br>${t.pc}%, дұрысы ${t.c} / ${t.n}<br>${fmtDate(t.ts)}`); };
      hit.onmousemove = mv; hit.onclick = mv; hit.onmouseleave = () => { cr.setAttribute('visibility', 'hidden'); this.hide(box); };
    });
    return L0;
  },

  // Көлденең жолақтар: [{name, pc|null, note}]
  bars(rows) { return `<div class="hbars">${rows.map(r => `<div class="hb"><span class="hn" ${r.kk ? 'lang="kk"' : ''}>${r.href ? `<a href="${r.href}">${U.esc(r.name)}</a>` : U.esc(r.name)}</span>${r.pc == null ? '<span class="hz">жауап жоқ</span>' : `<span class="ht"><i style="width:${r.pc}%"></i></span><b>${r.pc}%</b>`}${r.note ? `<small>${r.note}</small>` : ''}</div>`).join('')}</div>`; },
  table(head, rows) { return `<details class="tbl"><summary>Кесте түрінде көру</summary><div class="scroll"><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${U.esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`; }
};
