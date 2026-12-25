/* ИнфоAI: чат терезесі және бес режим. Жауаптар серверден (api/chat) келеді, API кілті браузерде болмайды */
'use strict';
/* ---------- Markdown: қауіпсіз түрде, барлық мәтін алдымен экрандалады ---------- */
const MD = {
  // Модель кейде формуланы LaTeX-пен жазады: оқуға ыңғайлы кәдімгі мәтінге айналдыру
  tex: s => s.replace(/\$\$?([^$\n]{1,200}?)\$\$?/g, (m, x) => /[\\^_=×+]|^\s*[\d\w\s.,()/*-]+\s*$/.test(x) ? x.trim() : m).replace(/\\(?:text|mathrm|mathbf)\{([^}]*)\}/g, '$1').replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2').replace(/\\(times|cdot|div|le|leq|ge|geq|ne|neq|approx|rightarrow|to|dots|ldots|quad|,|;)(?![a-z])/g, (_, k) => ({ times: '×', cdot: '·', div: '÷', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', approx: '≈', rightarrow: '→', to: '→', dots: '…', ldots: '…' }[k] || ' ')).replace(/\^\{?(\d)\}?/g, (_, d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).replace(/_\{?(\d{1,2})\}?(?![\w])/g, (_, d) => [...d].map(c => '₀₁₂₃₄₅₆₇₈₉'[c]).join('')),
  inline: s => U.esc(/[$\\]/.test(s) ? MD.tex(s) : s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[\s(«])[*_]([^*_\s][^*_]*)[*_](?=[\s.,;:!?)»]|$)/g, '$1<i>$2</i>'),
  html(src) {
    const L = String(src).replace(/\r/g, '').split('\n'), out = []; let i = 0;
    while (i < L.length) {
      const ln = L[i]; let m;
      if ((m = ln.match(/^\s*```\s*([\wа-яёәғқңөұүһі]*)/i))) { const b = []; i++; while (i < L.length && !/^\s*```/.test(L[i])) b.push(L[i++]); i++; const k = m[1].toLowerCase(); out.push(/^(схема|сызба|diagram|scheme|mermaid)$/.test(k) && Scheme.parse(b).length ? Scheme.svg(b) : `<div class="mcode"><pre class="code">${U.esc(b.join('\n'))}</pre><button type="button" class="ibtn" data-copy aria-label="Кодты көшіру">${icon('copy')}</button></div>`); continue; }
      if (/^\s*\|.*\|\s*$/.test(ln) && /^\s*\|?[\s:|-]+\|?\s*$/.test(L[i + 1] || '') && /-/.test(L[i + 1])) { const row = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => MD.inline(c.trim())); const H = row(ln), B = []; i += 2; while (i < L.length && /^\s*\|/.test(L[i])) B.push(row(L[i++])); out.push(`<div class="scroll"><table><thead><tr>${H.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${B.map(r => `<tr>${H.map((_, k) => `<td>${r[k] || ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); continue; }
      if ((m = ln.match(/^\s*#{1,6}\s+(.*)/))) { out.push(`<h4>${MD.inline(m[1])}</h4>`); i++; continue; }
      if (/^\s*([-*•]|\d+[.)])\s+/.test(ln)) { const ol = /^\s*\d/.test(ln), it = [], st = parseInt(ln, 10) || 1; while (i < L.length && (/^\s*([-*•]|\d+[.)])\s+/.test(L[i]) || (/^\s{2,}\S/.test(L[i]) && it.length))) { if (/^\s*([-*•]|\d+[.)])\s+/.test(L[i])) it.push(L[i].replace(/^\s*([-*•]|\d+[.)])\s+/, '')); else it[it.length - 1] += ' ' + L[i].trim(); i++; } out.push(`<${ol ? `ol start="${st}"` : 'ul'}>${it.map(x => `<li>${MD.inline(x)}</li>`).join('')}</${ol ? 'ol' : 'ul'}>`); continue; }
      if (!ln.trim() || /^\s*(-{3,}|\*{3,})\s*$/.test(ln)) { i++; continue; }
      const p = []; while (i < L.length && L[i].trim() && !/^\s*(```|#{1,6}\s|[-*•]\s|\d+[.)]\s|\|)/.test(L[i])) p.push(MD.inline(L[i++])); if (!p.length) p.push(MD.inline(L[i++])); out.push(`<p>${p.join('<br>')}</p>`);
    }
    return out.join('');
  }
};
/* ---------- Сызба: «A -> B : жазу» жолдарынан блок-схема салу ---------- */
const Scheme = {
  parse: b => b.map(l => l.match(/^\s*(.+?)\s*(?:->|-->|→)\s*(.+?)(?:\s+:\s*(.+))?\s*$/)).filter(Boolean).map(m => ({ a: m[1].trim(), b: m[2].trim(), t: (m[3] || '').trim() })).slice(0, 16),
  wrap: s => { const w = s.split(/\s+/), o = ['']; for (const x of w) { if ((o[o.length - 1] + ' ' + x).trim().length > 17 && o[o.length - 1]) o.push(x); else o[o.length - 1] = (o[o.length - 1] + ' ' + x).trim(); } return o.slice(0, 3).map(x => x.length > 20 ? x.slice(0, 19) + '…' : x); },
  svg(b) {
    const E = this.parse(b), N = [...new Set(E.flatMap(e => [e.a, e.b]))].slice(0, 12), lv = {}, inn = new Set(E.map(e => e.b)), back = new Set();
    const walk = (n, path) => { E.forEach(e => { if (e.a !== n) return; if (path.includes(e.b)) { back.add(e); return; } if ((lv[e.b] || 0) < lv[n] + 1) { lv[e.b] = lv[n] + 1; walk(e.b, [...path, e.b]); } }); };
    const roots = N.filter(n => !inn.has(n)); (roots.length ? roots : [N[0]]).forEach(n => { lv[n] = lv[n] || 0; walk(n, [n]); }); N.forEach(n => { if (lv[n] == null) lv[n] = 0; });
    const rows = []; N.forEach(n => (rows[lv[n]] = rows[lv[n]] || []).push(n)); const R = rows.filter(Boolean), S = 164, W = Math.max(...R.map(r => r.length)) * S + (back.size ? 70 : 10), P = {}, H = 54, G = 40;
    R.forEach((r, y) => r.forEach((n, x) => { P[n] = [(W - (back.size ? 40 : 0)) / 2 + (x - (r.length - 1) / 2) * S, 8 + y * (H + G)]; }));
    const box = n => { const [x, y] = P[n], T = this.wrap(n), q = /\?$/.test(n), w = 150, x0 = x - w / 2; return `${q ? `<path class="sq" d="M${x0 + 14} ${y}H${x0 + w - 14}L${x0 + w} ${y + H / 2}L${x0 + w - 14} ${y + H}H${x0 + 14}L${x0} ${y + H / 2}z"/>` : `<rect class="sb" x="${x0}" y="${y}" width="${w}" height="${H}" rx="10"/>`}${T.map((t, i) => `<text x="${x}" y="${y + H / 2 + 5 + (i - (T.length - 1) / 2) * 16}" text-anchor="middle">${U.esc(t)}</text>`).join('')}`; };
    const line = e => { const [x1, y1] = P[e.a], [x2, y2] = P[e.b]; if (back.has(e) || y2 <= y1) { const o = W - 6; return `<path class="sl" d="M${x1 + 75} ${y1 + H / 2}H${o}V${y2 + H / 2}H${x2 + 77}" marker-end="url(#sa)"/>${e.t ? `<text class="st" x="${x1 + 80}" y="${y1 + H / 2 - 6}">${U.esc(e.t)}</text>` : ''}`; } const my = y1 + H + (y2 - y1 - H) / 2; return `<path class="sl" d="M${x1} ${y1 + H}V${my}H${x2}V${y2 - 3}" marker-end="url(#sa)"/>${e.t ? `<text class="st" x="${(x1 + x2) / 2 + 6}" y="${my - 5}">${U.esc(e.t)}</text>` : ''}`; };
    const h = 16 + R.length * H + (R.length - 1) * G; return `<div class="scroll scheme"><svg viewBox="0 0 ${W} ${h}" width="${W}" ${W < 480 ? 'class="fit"' : ''} role="img" aria-label="Сызба: ${U.esc(E.map(e => `${e.a} → ${e.b}`).join('; '))}"><defs><marker id="sa" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z"/></marker></defs>${E.filter(e => P[e.a] && P[e.b]).map(line).join('')}${N.map(box).join('')}</svg></div>`;
  }
};

var AI = {
  KEY: 'ia:ai',
  MODES: [['teacher', '👨‍🏫', 'Мұғалім'], ['solver', '✏️', 'Есеп шығарушы'], ['coder', '💻', 'Python көмекшісі'], ['test', '🧠', 'Тест құрастырушы'], ['progress', '🎯', 'Жеке көмекші']],
  ERR: {
    rate_limited: 'Хабарлама тым көп жіберілді. Бірнеше минут күт те, жалғастырамыз.', budget: 'ИнфоAI-дың бүгінгі шегі бітті. Ертең таңғы бестен кейін қайта ашылады.', device_day: 'Бүгінгі сұрақ шегің бітті. Ертең жалғастырамыз, ал сабақтар мен практика ашық.', silence: 'Дауысың естілмеді. Микрофонға жақынырақ, анық айтып көр.', not_configured: 'ИнфоAI сайтқа әлі қосылмаған. Мұғалімге айт.', auth: 'ИнфоAI қате бапталған. Мұғалімге айт.',
    busy: 'ИнфоAI қазір бос емес. Бір минуттан кейін қайталап көр.', timeout: 'ИнфоAI тым ұзақ ойланып қалды. Қайталап көр немесе сұрақты қысқарақ қой.', upstream: 'ИнфоAI жауап бере алмады. Бір минуттан кейін қайталап көр.', empty: 'ИнфоAI жауап дайындай алмады. Басқаша жазып көр.', too_long: 'Хабарлама тым ұзын. Қысқарт.', network: 'ИнфоAI-мен байланыс жоқ. Интернетті тексер.', origin: 'Сайттың бұл мекенжайына ИнфоAI баптауында рұқсат берілмеген. Мұғалімге айт.', bad_request: 'Хабарлама жіберілмеді. Бетті жаңарт.', denied: 'ИнфоAI жауап беруі үшін Claude-қа рұқсат бер.'
  },
  load() { try { const x = JSON.parse(localStorage.getItem(this.KEY)); if (x && Array.isArray(x.d)) return { d: x.d.filter(q => q && q.id && Array.isArray(q.m)), mode: x.mode, asked: Array.isArray(x.asked) ? x.asked : [], dev: x.dev }; } catch (e) { } return { d: [], mode: 'teacher', asked: [] }; },
  save() { const S = this.S; S.d = S.d.slice(-30); S.d.forEach(x => { x.m = x.m.slice(-60); }); S.asked = S.asked.slice(-120); try { localStorage.setItem(this.KEY, JSON.stringify(S)); } catch (e) { S.d = S.d.slice(-8); try { localStorage.setItem(this.KEY, JSON.stringify(S)); } catch (e2) { } } },
  wipe() { this.S = { d: [], mode: 'teacher', asked: [], dev: this.S.dev }; this.cur = {}; this.save(); if (this.el) this.draw(); },
  init() { this.S = this.load(); if (!this.S.dev) { this.S.dev = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); this.save(); } this.mode = this.MODES.some(m => m[0] === this.S.mode) ? this.S.mode : 'teacher'; this.cur = {}; this.S.d.forEach(x => { this.cur[x.mode] = x.id; }); this.state = 'unknown'; this.busy = false; this.code = ''; try { this.code = localStorage.getItem('ia:code') || ''; } catch (e) { } },

  /* ---------- Байланыс ---------- */
  url() { const u = ((window.IA_CONFIG || {}).aiUrl || '').trim(); if (u) return u; return /^https?:$/.test(location.protocol) && !/\.github\.io$/.test(location.hostname) ? '/api/chat' : ''; },
  async check() {
    if (window.IA_TRANSPORT) { this.state = 'on'; return; }
    const u = this.url(); if (!u) { this.state = 'off'; return; }
    try { const r = await fetch(u, { signal: AbortSignal.timeout(9000) }), j = await r.json(); this.state = j && j.ready ? 'on' : 'off'; this.can = { image: !!j.vision, voice: !!j.voice && !!(navigator.mediaDevices && window.MediaRecorder) }; }
    catch (e) { this.state = navigator.onLine === false || (window.IA_CONFIG || {}).aiUrl ? 'net' : 'off'; }
  },
  can: {},
  async call(body, onText) {
    body = Object.assign({ grade: myGrade() || undefined, device: this.S.dev }, body);
    if (window.IA_TRANSPORT) { try { return await window.IA_TRANSPORT(body); } catch (e) { return { ok: false, code: e.code || 'upstream' }; } }
    const u = this.url(); if (!u) return { ok: false, code: 'not_configured' };
    try { const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(75000) }); if (!/ndjson/.test(r.headers.get('content-type') || '')) return await r.json(); return await this.readStream(r, onText); }
    catch (e) { return { ok: false, code: e.name === 'TimeoutError' ? 'timeout' : e instanceof SyntaxError ? 'upstream' : 'network' }; }
  },

  // Ағынды жауап: мәтін келген сайын бірден көрсетіледі
  async readStream(r, onText) {
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', text = '', end = null;
    const line = l => { if (!l) return; const j = JSON.parse(l); if (j.d) { text += j.d; if (onText) onText(text); } else end = j; };
    try { for (;;) { const { done, value } = await rd.read(); buf += done ? '\n' : dec.decode(value, { stream: true }); let k; while ((k = buf.indexOf('\n')) >= 0) { line(buf.slice(0, k).trim()); buf = buf.slice(k + 1); } if (done) break; } } catch (e) { end = end || { ok: false, code: e.name === 'TimeoutError' ? 'timeout' : 'network' }; }
    if (end && end.ok) return { ok: true, text, cut: end.cut }; return text.trim().length > 40 ? { ok: true, text, broken: true } : { ok: false, code: (end && end.code) || 'network' };
  },

  /* ---------- Диалогтар ---------- */
  dlg(create) { let x = this.S.d.find(q => q.id === this.cur[this.mode]); if (!x && create) { x = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), mode: this.mode, m: [], ts: Date.now() }; this.S.d.push(x); this.cur[this.mode] = x.id; } return x; },
  lessonCtx() { const m = location.hash.match(/^#lesson-(\d+-\d+)$/), l = m && LESSON[m[1]]; return l ? { title: `${l.t} (${l.grade}-сынып)`, text: l.s } : null; },
  // Түпнұсқа сурет тек осы бет ашық тұрғанда жадта болады; тарихқа кішкентай нобайы ғана сақталады
  pics: {},
  async send(text, shown, opt = {}) {
    const pic = this.pic; if (this.busy || (!text.trim() && !pic)) return; if (!text.trim()) { text = 'Суреттегі тапсырманы түсіндірші.'; shown = undefined; } const x = this.dlg(true), mode = this.mode, ts = Date.now();
    if (pic) { this.pics[x.id] = { ts, url: pic.url }; this.pic = null; } this.hush();
    x.m.push({ r: 'user', t: shown || text, full: shown ? text : undefined, ts, im: pic ? pic.thumb : undefined, sp: opt.spoken ? 1 : undefined }); x.ts = Date.now(); this.save(); await this.reply(x, mode);
  },
  async reply(x, mode) {
    this.busy = x.id; this.fail = null; this.draw(); this.bottom();
    const body = { mode, messages: x.m.slice(-14).map(m => ({ role: m.r === 'user' ? 'user' : 'assistant', content: m.full || m.t })) }, L = mode === 'teacher' && this.lessonCtx(); if (L) body.lesson = L; if (mode === 'progress') body.stats = this.stats(); else body.level = this.level();
    const pic = this.pics[x.id], z = x.m[x.m.length - 1]; if (pic && mode !== 'progress') body.image = pic.url; if (z.sp) body.spoken = true; body.stream = true;
    let last = 0; const live = t => { if (Date.now() - last < 90) return; last = Date.now(); const w = this.el && this.el.querySelector('.msg.wait, .msg.live'); if (!w || this.dlg() !== x) return; const b = this.el.querySelector('.ai-b'), first = w.classList.contains('wait'), stick = first || b.scrollTop + b.clientHeight > b.scrollHeight - 90; w.className = 'msg bot live'; w.innerHTML = MD.html(t); if (stick && w.offsetHeight < b.clientHeight - 80) b.scrollTop = b.scrollHeight; };
    const r = await this.call(body, live); this.busy = false;
    if (!this.S.d.includes(x)) return this.el && this.draw();
    if (r && r.ok && r.text) { x.m.push({ r: 'ai', t: r.text + (r.cut ? '\n\n(Жауап ұзын болып, үзіліп қалды. «Жалғастыр» деп жаз.)' : r.broken ? '\n\n(Байланыс үзіліп, жауап толық келмеді. «Жалғастыр» деп жаз.)' : ''), ts: Date.now() }); this.save(); }
    else this.fail = { id: x.id, code: (r && r.code) || 'upstream' };
    if (this.el) { this.draw(); this.bottom(true); if (r && r.ok && r.text && this.talk && this.dlg() === x) this.speak(r.text, () => { if (this.talk && z.sp && this.el) this.listen(true); }); }
  },

  // Түсіндірме деңгейге сай болуы үшін: жалпы дұрыс жауап үлесі, әлсіз және жақсы тақырыптар. Дерек аз болса, жіберілмейді
  level() { const { S, acc } = totals(); if (S.cnt.ans < 10) return undefined; const m = location.hash.match(/^#lesson-(\d+-\d+)$/), p = m && Store.mastery(m[1]); return { pc: acc, n: S.cnt.ans, weak: weakTopics().slice(0, 4).map(x => x.l.t), strong: strongTopics().slice(0, 3).map(x => x.l.t), ...(p != null ? { lesson: p } : {}) }; },
  /* ---------- Оқушының нақты статистикасы: тек Store-да бар дерек, аты жіберілмейді ---------- */
  stats() {
    const { S, lv, pr, acc } = totals(), T = Object.keys(S.topics).filter(id => LESSON[id]).map(id => ({ сабақ: LESSON[id].t, сынып: LESSON[id].grade, әлем: WORLD[LESSON[id].world].name, дұрыс_пайыз: Store.mastery(id), жауап_саны: S.topics[id].r.length })).sort((a, b) => a.дұрыс_пайыз - b.дұрыс_пайыз), nx = nextLesson();
    return { сынып: S.profile.grade || 'таңдалмаған', деңгей: lv.n, xp: S.xp, өтілген_сабақ: pr.d, курстағы_сабақ: pr.n, барлық_жауап: S.cnt.ans, дұрыс_жауап: S.cnt.ok, дұрыс_пайыз: acc, серия_күн: Store.streak(), тапсырылған_тест: S.cnt.tests,
      соңғы_тесттер: S.tests.slice(-6).map(t => ({ тест: t.title, пайыз: t.pc, күні: Store.day(new Date(t.ts)) })), тақырыптар: T.length > 24 ? [...T.slice(0, 14), ...T.slice(-10)] : T,
      практика: Object.entries(S.prac).filter(([k]) => TRAINS[k]).map(([k, p]) => ({ тренажёр: TRAINS[k].name, дұрыс: p.c, барлығы: p.n })), түзетілмеген_қателер: Store.openErrs().slice(0, 8).map(e => ({ сұрақ: e.q.slice(0, 140), рет: e.times, сабақ: LESSON[e.from] ? LESSON[e.from].t : undefined })), келесі_сабақ: nx ? nx.l.t : null };
  },
  // Серверсіз есептелетін қысқа талдау: ойдан ештеңе қосылмайды
  advice() {
    const w = weakTopics(), s = strongTopics(), nx = nextLesson(), q = l => `<a href="#lesson-${l.id}" lang="kk">«${U.esc(l.t)}»</a>`, n = Store.s.cnt.ans; if (!n) return '<p>Әзірге бірде-бір жауап жоқ, сондықтан талдайтын дерек те жоқ. Кез келген сабақтың тестін тапсыр, сонда күшті және әлсіз тақырыптарың осында шығады.</p>';
    let h = s.length && w.length ? `<p>${q(s[0].l)} тақырыбын жақсы меңгергенсің (${s[0].pc}%), бірақ ${q(w[0].l)} тақырыбында қателесесің (${w[0].pc}%). Материалды қайталап, қосымша тапсырмалар орындауға кеңес беремін.</p>` : w.length ? `<p>Ең көп қате ${q(w[0].l)} тақырыбында: жауаптардың ${w[0].pc}%-ы ғана дұрыс. Осыдан баста.</p>` : s.length ? `<p>${q(s[0].l)} тақырыбы ең жақсы шығып жүр: жауаптардың ${s[0].pc}%-ы дұрыс. Әзірге әлсіз тақырып байқалмайды.</p>` : '<p>Қорытынды жасауға жауап әлі аз. Тақырып бойынша төрт жауап болғанда ол талдауға кіреді.</p>';
    if (w.length > 1) h += `<p>Тағы қайталаған жөн: ${w.slice(1, 4).map(x => `${q(x.l)} (${x.pc}%)`).join(', ')}.</p>`; if (nx) h += `<p>Келесі қадам: ${q(nx.l)} сабағы.</p>`; return h;
  },

  /* ---------- Терезе ---------- */
  toggle(o) { if (o === undefined ? this.el : !o) return this.close(); this.open(); },
  open(mode) {
    if (mode) this.setMode(mode, true);
    if (!this.el) {
      this.backEl = document.activeElement;
      this.el = U.el(`<aside class="ai" role="dialog" aria-label="ИнфоAI"><div class="ai-h"><span class="ai-r">${robotSVG('happy')}</span><div><b>ИнфоAI</b><small id="aist"></small></div><button class="ibtn" type="button" data-a="talk" hidden></button><button class="ibtn" type="button" data-a="hist" aria-label="Диалогтар тарихы">${icon('list')}</button><button class="ibtn" type="button" data-a="new" aria-label="Жаңа диалог">${icon('plus')}</button><button class="ibtn" type="button" data-a="x" aria-label="Жабу">${icon('x')}</button></div>
        <div class="ai-m" role="tablist" aria-label="Режим">${this.MODES.map(([k, e, t]) => `<button type="button" role="tab" data-m="${k}"><span aria-hidden="true">${e}</span>${t}</button>`).join('')}</div><div class="ai-b"></div><div class="ai-f"></div></aside>`);
      document.body.appendChild(this.el); document.body.classList.add('ai-open');
      this.el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => this.setMode(b.dataset.m));
      const on = (a, f) => { this.el.querySelector(`[data-a=${a}]`).onclick = f; }; on('x', () => this.close()); on('new', () => { delete this.cur[this.mode]; this.quiz = null; this.hist = false; this.fail = null; this.draw(); }); on('hist', () => { this.hist = !this.hist; this.draw(); }); on('talk', () => { this.talk = !this.talk; if (!this.talk) this.hush(); this.draw(); Toast.show(`<span>${this.talk ? 'Дауыстық әңгіме қосылды: жауап қазақша дауыстап оқылады, сосын микрофон өзі қосылады.' : 'Дауыстық әңгіме өшірілді.'}</span>`); });
      this.key = e => { if (e.key === 'Escape' && !Modal.m) this.close(); }; document.addEventListener('keydown', this.key);
      this.el.addEventListener('click', e => { const c = e.target.closest('[data-copy]'); if (c) { const t = c.parentElement.querySelector('pre').textContent; navigator.clipboard && navigator.clipboard.writeText(t).then(() => Toast.ok('Код көшірілді'), () => { }); } if (e.target.closest('a[href^="#"]') && innerWidth < 900) this.close(); });
      if (this.state !== 'on') { this.state = 'check'; this.check().then(() => this.el && this.draw()); }
    }
    this.draw(); this.bottom(); const f = this.el.querySelector('.ai-in textarea'); if (f && !f.disabled && matchMedia('(hover:hover)').matches) f.focus();
  },
  close() { if (!this.el) return; this.hush(); if (this.rec) this.rec.cancel(); this.pic = null; if (this.runner) { this.runner.stop(true); this.runner = null; } document.removeEventListener('keydown', this.key); this.el.remove(); this.el = null; this.quiz = null; document.body.classList.remove('ai-open'); if (this.backEl && this.backEl.isConnected) this.backEl.focus({ preventScroll: true }); },
  setMode(m, quiet) { this.mode = this.S.mode = m; this.hist = false; this.quiz = null; this.save(); if (!quiet) { this.draw(); this.bottom(); } },
  ask(mode, text) { this.setMode(mode, true); delete this.cur[mode]; this.open(); const go = () => { if (this.state === 'on') this.send(text); else if (this.state !== 'check') this.draw(); else setTimeout(go, 150); }; go(); },
  bottom(ans) { const b = this.el && this.el.querySelector('.ai-b'); if (!b) return; const L = b.querySelectorAll('.msg'); if (ans && L.length) { const z = L[L.length - 1]; b.scrollTop = Math.max(0, z.offsetTop - 60); } else b.scrollTop = L.length ? b.scrollHeight : 0; },

  draw() {
    const el = this.el; if (!el) return; const b = el.querySelector('.ai-b'), f = el.querySelector('.ai-f'), on = this.state === 'on', keep = f.querySelector('textarea') ? f.querySelector('textarea').value : '';
    el.querySelectorAll('[data-m]').forEach(x => { const o = x.dataset.m === this.mode; x.classList.toggle('on', o); x.setAttribute('aria-selected', o); });
    el.querySelector('#aist').textContent = { on: 'ЖИ қателесуі мүмкін', check: 'Қосылуда…', off: 'Қосылмаған', net: 'Байланыс жоқ' }[this.state] || '';
    const tk = el.querySelector('[data-a=talk]'); tk.hidden = !(this.can.voice && Voice.kk() && this.mode !== 'test'); tk.innerHTML = icon(this.talk ? 'sound' : 'mute'); tk.setAttribute('aria-label', this.talk ? 'Дауыстық әңгімені өшіру' : 'Дауыстық әңгімені қосу'); tk.setAttribute('aria-pressed', !!this.talk); el.querySelector('[data-a=new]').disabled = !(this.hist || this.quiz || (this.dlg() && this.dlg().m.length));
    if (this.hist) return this.drawHist(b, f);
    const x = this.dlg(), note = on || this.state === 'check' ? '' : `<div class="ai-note"><b>${this.state === 'net' ? 'ИнфоAI-мен байланыс жоқ' : 'ИнфоAI сайтқа әзірге қосылмаған'}</b><p>${{ teacher: 'Түсіндірмелер қосылғаннан кейін шығады. Әзірге сабақтағы теория мен мысалдарды аш.', solver: 'Есепті талдау қосылғаннан кейін жұмыс істейді. Әзірге сабақтағы мысалдарды қара.', coder: 'Кодты іске қосу және қате түсіндірмелері онсыз да жұмыс істейді.', test: 'Тестті сайт сұрақтарынан жинауға болады.', progress: 'Төмендегі талдау сақталған нәтижелерің бойынша есептелген.' }[this.mode]}</p>${this.state === 'net' ? '<button class="btn small ghost" type="button" data-re>Қайта тексеру</button>' : ''}</div>`;
    const msgs = x ? x.m.map(m => `<div class="msg ${m.r === 'user' ? 'user' : 'bot'}">${m.r === 'user' ? `<div class="ut">${/^data:image\/jpeg;base64,[\w+/=]+$/.test(m.im || '') ? `<img src="${m.im}" alt="Жіберілген сурет">` : ''}${U.esc(m.t)}</div>` : MD.html(m.t) + (Voice.kk() ? `<button type="button" class="ibtn say" data-say="${m.ts}" aria-label="Жауапты тыңдау">${icon('sound')}</button>` : '')}</div>`).join('') : '', wait = this.busy && x && this.busy === x.id ? '<div class="msg bot wait" role="status" aria-label="ИнфоAI жазып жатыр"><i></i><i></i><i></i></div>' : '', bad = this.fail && x && this.fail.id === x.id ? `<div class="ai-note bad" role="alert"><p>${this.ERR[this.fail.code] || this.ERR.upstream}</p><button class="btn small ghost" type="button" data-again>Қайталау</button></div>` : '';
    const sug = L => `<div class="sug">${L.map(t => `<button type="button" ${on && !this.busy ? '' : 'disabled'}>${U.esc(t)}</button>`).join('')}</div>`, l = this.lessonCtx();
    f.innerHTML = '';
    if (this.mode === 'teacher') b.innerHTML = `${note}${msgs || `<div class="ai-hi"><p>Информатиканың кез келген тақырыбы бойынша сұрақ қой. Қазақша да, орысша да жазуға болады.${this.can.image ? ' Кітаптағы есептің немесе экранның суретін жіберсең, оны да талдаймын.' : ''}</p>${sug(l ? ['Осы сабақтың тақырыбын қарапайым тілмен түсіндір', 'Сабақ тақырыбына өмірден мысал келтір', 'Осы тақырыпты сызбамен түсіндір'] : ['Алгоритм деген не?', 'Екілік санау жүйесін қарапайым тілмен түсіндір', 'RAM мен SSD-дің айырмашылығы қандай?'])}</div>`}${wait}${bad}`;
    if (this.mode === 'solver') b.innerHTML = `${note}${msgs || `<div class="ai-hi"><p>Есептің шартын жаз${this.can.image ? ' немесе суретін жібер' : ''}. Дайын жауапты бірден айтпаймын: бірге қадамдап шығарамыз, ал шешіміңді жіберсең, тексеріп беремін.</p>${sug(['1101 екілік санын ондық жүйеге қалай аударамын?', '2,5 МБ файл 10 Мбит/с жылдамдықпен неше секундта жүктеледі?', 'A = 1, B = 0 болса, ¬(A ∧ B) ∨ B өрнегі нешеге тең?'])}</div>`}${wait}${bad}${msgs && !this.busy && !bad && x.m[x.m.length - 1].r === 'ai' ? sug(['Тағы бір кеңес бер', 'Осы қадамды түсінбедім, басқаша түсіндір', 'Толық шешімін көрсет', 'Осыған ұқсас есеп бер']) : ''}`;
    if (this.mode === 'coder') b.innerHTML = `${note}<div class="cbox"><div class="ide-ed"><textarea class="ide-code" id="aicode" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Python коды" placeholder="Python кодын осында жаз немесе қой"></textarea></div><details class="ide-in"><summary>input() үшін енгізу деректері</summary><textarea class="ide-stdin" id="aistdin" rows="2" aria-label="Енгізу деректері"></textarea></details><div class="row"><button class="btn small ghost" type="button" data-run>Іске қосу</button><button class="btn small orange" type="button" data-stop hidden>Тоқтату</button><button class="btn small" type="button" data-rev ${on && !this.busy ? '' : 'disabled'}>Кодты талдау</button><button class="btn small ghost" type="button" data-task ${on && !this.busy ? '' : 'disabled'}>Тапсырма бер</button></div><div class="cout" hidden><div class="ide-vt">Нәтиже <span class="ide-st"></span></div><div class="ide-res"></div></div></div>${msgs}${wait}${bad}`;
    if (this.mode === 'progress') b.innerHTML = `${note}<div class="ai-adv"><h4>Нәтижелерің бойынша</h4>${this.advice()}${weakTopics().length ? '<button class="btn small" type="button" data-weak>Әлсіз тақырыптар бойынша тест</button>' : ''}<a class="btn small ghost" href="#plan">${Store.s.plan ? 'Оқу жоспарым' : 'Оқу жоспарын құру'}</a></div>${msgs || (on ? sug(['Нәтижелерімді талдап, нені қайталау керегін айт', 'Қай тақырыптарды қайталауым керек?']) : '')}${wait}${bad}<div class="aiq"></div>`;
    if (this.mode === 'test') { if (!this.quiz) this.drawTest(b, note, on); return; }
    b.querySelectorAll('.sug button').forEach(z => z.onclick = () => this.send(z.textContent));
    const re = b.querySelector('[data-re]'); if (re) re.onclick = () => { this.state = 'check'; this.draw(); this.check().then(() => this.draw()); };
    const ag = b.querySelector('[data-again]'); if (ag) ag.onclick = () => this.reply(x, this.mode);
    if (this.mode === 'coder') this.bindCode(b);
    const wk = b.querySelector('[data-weak]'); if (wk) wk.onclick = async () => { const ids = weakTopics().slice(0, 5).map(z => z.l.id), q = b.querySelector('.aiq'); try { await Data.forLessons(ids); } catch (e) { return Toast.err(this.ERR.network); } Quiz.mount(q, r => pickQuestions(ids, 10, r), { instant: true, kind: 'mistakes', title: 'Әлсіз тақырыптар бойынша тест' }); q.scrollIntoView({ block: 'start' }); };
    const img = this.can.image && this.mode !== 'progress', mic = this.can.voice; if (this.rec) return this.drawRec(f);
    f.innerHTML = `${this.pic ? `<div class="ai-pic"><img src="${this.pic.thumb}" alt="Таңдалған сурет"><span>Сурет қосылды. Сұрағыңды жаз немесе бірден жібер. Адамдардың беті мен жеке деректер көрінбесін.</span><button class="ibtn" type="button" data-nopic aria-label="Суретті алып тастау">${icon('x')}</button></div>` : ''}<form class="ai-in">${img ? `<label class="ibtn ${on && !this.busy ? '' : 'off'}" title="Сурет қосу">${icon('image')}<span class="sr">Сурет қосу</span><input type="file" accept="image/*" ${on && !this.busy ? '' : 'disabled'}></label>` : ''}<textarea rows="1" maxlength="4000" placeholder="${{ teacher: 'Сұрағыңды жаз', solver: 'Есеп не жауабың', coder: 'Код туралы сұрақ', progress: 'Прогресс туралы сұрақ' }[this.mode]}" aria-label="Хабарлама" ${on ? '' : 'disabled'}></textarea>${mic ? `<button class="ibtn" type="button" data-mic aria-label="Дауыспен айту" title="Дауыспен айту" ${on && !this.busy ? '' : 'disabled'}>${icon('mic')}</button>` : ''}<button class="btn" type="submit" aria-label="Жіберу">${icon('send')}</button></form>`;
    const t = f.querySelector('textarea'), sb = f.querySelector('[type=submit]'), fit = () => { t.style.height = 'auto'; t.style.height = Math.min(130, t.scrollHeight + 2) + 'px'; sb.disabled = !on || !!this.busy || !(t.value.trim() || this.pic); }; t.value = this.draft != null ? this.draft : keep; this.draft = null; fit(); t.oninput = fit;
    const go = () => { const v = t.value; if (this.busy || !(v.trim() || this.pic)) return; t.value = ''; const sp = this.said && v.trim() === this.said ? { spoken: true } : {}; this.said = null; if (this.mode === 'coder' && this.code.trim() && !this.pic && !(x && x.m.some(m => (m.full || '').includes(this.code)))) this.send(`${v}\n\nМенің кодым:\n\`\`\`python\n${this.code.slice(0, 4500)}\n\`\`\`${this.outText()}`, v, sp); else this.send(v, undefined, sp); };
    f.querySelector('form').onsubmit = e => { e.preventDefault(); go(); }; t.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); go(); } };
    const take = async file => { if (!file) return; try { this.pic = await Pic.read(file); } catch (e) { return Toast.err('Бұл файл ашылмады. JPG немесе PNG суретін таңда.'); } if (this.el) { this.draw(); const q = this.el.querySelector('.ai-in textarea'); if (q) q.focus(); } };
    const fi = f.querySelector('input[type=file]'); if (fi) { fi.onchange = () => take(fi.files[0]); t.onpaste = e => { const it = [...(e.clipboardData || {}).items || []].find(i => /^image\//.test(i.type)); if (it) { e.preventDefault(); take(it.getAsFile()); } }; }
    const np = f.querySelector('[data-nopic]'); if (np) np.onclick = () => { this.pic = null; this.draw(); }; const mb = f.querySelector('[data-mic]'); if (mb) mb.onclick = () => this.listen();
    b.querySelectorAll('[data-say]').forEach(q => q.onclick = () => { const m = x.m.find(k => String(k.ts) === q.dataset.say); if (Voice.now === q.dataset.say) return this.hush(); if (m) { this.speak(m.t); Voice.now = q.dataset.say; } });
  },

  /* ---------- Дауыс: жазу → сервер мәтінге айналдырады → оқушы тексеріп жібереді ---------- */
  hush() { Voice.stop(); },
  speak(t, done) { Voice.say(t, done); },
  drawRec(f) { f.innerHTML = `<div class="ai-rec" role="status"><i class="lvl" aria-hidden="true"></i><span>${this.rec.state === 'send' ? 'Мәтінге айналдырып жатырмын…' : '<b>Тыңдап тұрмын.</b> Сұрағыңды айт, біткенде «Дайын» деп бас.'}</span>${this.rec.state === 'send' ? '' : '<button class="btn small ghost" type="button" data-no>Болдырмау</button><button class="btn small" type="button" data-ok>Дайын</button>'}</div>`; const n = f.querySelector('[data-no]'); if (n) { n.onclick = () => this.rec && this.rec.cancel(); f.querySelector('[data-ok]').onclick = () => this.rec && this.rec.stop(); } },
  async listen(auto) {
    if (this.rec || this.busy || this.state !== 'on') return; this.hush(); const q0 = this.el.querySelector('.ai-in textarea'), had = q0 ? q0.value : '';
    let R; try { R = await Voice.record(v => { const l = this.el && this.el.querySelector('.ai-rec .lvl'); if (l) l.style.transform = `scale(${1 + Math.min(1, v * 6)})`; }); } catch (e) { return Toast.err(e && e.name === 'NotAllowedError' ? 'Микрофонға рұқсат берілмеген. Мекенжай жолындағы белгіден рұқсат бер.' : e && e.name === 'NotFoundError' ? 'Микрофон табылмады.' : 'Микрофон қосылмады.'); }
    this.rec = R; this.draw(); const wav = await R.done; if (!wav || !this.el) { this.rec = null; this.draft = had; if (this.el) this.draw(); return; }
    R.state = 'send'; this.draw(); const r = await this.call({ mode: 'voice', audio: wav, lang: 'kk' }); this.rec = null; if (!this.el) return;
    if (!r.ok) { this.draft = had; this.draw(); if (!(auto && r.code === 'silence')) Toast.err(this.ERR[r.code] || this.ERR.upstream); return; }
    this.said = r.text.trim(); if (this.talk) { this.draw(); return this.send(r.text, undefined, { spoken: true }); }
    this.draft = had.trim() ? `${had.trim()} ${r.text}` : r.text; this.draw(); const q = this.el.querySelector('.ai-in textarea'); if (q) q.focus();
    if (!this.told) { this.told = 1; Toast.show('<span>Мәтін дұрыс па, қарап шық та, жібер. Қате танылса, түзетіп қоя сал.</span>', '', 5000); }
  },
  review() { this.setMode('coder', true); delete this.cur.coder; this.open(); const go = () => { if (this.state === 'on') this.send(...this.reviewMsg()); else if (this.state !== 'check') this.draw(); else setTimeout(go, 150); }; go(); },
  reviewMsg() { return [`Кодымды талда: қателерін тап, себебін түсіндір, түзетілген нұсқасын көрсет, жол-жолымен түсіндір және жақсарту жолын ұсын.\n\`\`\`python\n${this.code.slice(0, 4500)}\n\`\`\`${this.outText()}`, `Кодымды талда (${this.code.trim().split('\n').length} жол)`]; },
  drawHist(b, f) {
    f.innerHTML = ''; const L = this.S.d.filter(x => x.m.length).sort((a, c) => c.ts - a.ts);
    b.innerHTML = `<h4>Диалогтар тарихы</h4>${L.length ? `<div class="hlist">${L.map(x => `<div><button type="button" data-o="${x.id}"><b>${U.esc((x.m[0].t || '').slice(0, 70))}</b><small>${this.MODES.find(m => m[0] === x.mode)[2]}, ${ago(x.ts)}</small></button><button type="button" class="ibtn" data-d="${x.id}" aria-label="Диалогты өшіру">${icon('trash')}</button></div>`).join('')}</div>` : '<p class="sub">Әзірге диалог жоқ.</p>'}`;
    b.querySelectorAll('[data-o]').forEach(z => z.onclick = () => { const x = this.S.d.find(q => q.id === z.dataset.o); this.mode = this.S.mode = x.mode; this.cur[x.mode] = x.id; this.hist = false; this.draw(); this.bottom(); });
    b.querySelectorAll('[data-d]').forEach(z => z.onclick = () => { this.S.d = this.S.d.filter(q => q.id !== z.dataset.d); this.save(); this.draw(); });
  },

  /* ---------- Python: код браузердегі Web Worker ішінде орындалады, серверде емес ---------- */
  outText() { const r = this.last; return r && r.code === this.code && !r.sys ? `\n\nІске қосу нәтижесі:\n\`\`\`\n${(r.out || '').slice(-1200)}${r.err ? '\n' + r.err.slice(-900) : ''}\n\`\`\`` : ''; },
  bindCode(b) {
    const ta = b.querySelector('#aicode'), si = b.querySelector('#aistdin'), box = b.querySelector('.cout'), res = b.querySelector('.ide-res'), st = b.querySelector('.ide-st'), run = b.querySelector('[data-run]'), stop = b.querySelector('[data-stop]');
    ta.value = this.code; si.value = this.stdin || ''; const pre = (c, t) => { const p = document.createElement('pre'); p.className = c; p.textContent = t; return p; };
    ta.oninput = () => { this.code = ta.value; try { localStorage.setItem('ia:code', this.code); } catch (e) { } }; si.oninput = () => { this.stdin = si.value; };
    ta.onkeydown = e => { if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end'); ta.oninput(); } if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run.click(); } if (e.key === 'Escape') { e.stopPropagation(); ta.blur(); } };
    const show = r => { box.hidden = false; res.innerHTML = ''; res.appendChild(pre('ide-o', r.out || (r.ok ? '(бағдарлама ештеңе шығарған жоқ, print қолдан)' : ''))); if (r.err) res.appendChild(pre('ide-x', r.err)); if (r.hint) { const h = document.createElement('p'); h.className = 'ide-hint'; h.lang = 'kk'; h.textContent = r.hint; res.appendChild(h); } };
    if (this.last && this.last.code === this.code) show(this.last);
    run.onclick = async () => { if (!this.code.trim()) { ta.focus(); return Toast.err('Алдымен код жаз.'); } try { await Data.load('js/extras'); } catch (e) { return Toast.err(this.ERR.network); } this.runner = this.runner || EX.pyRunner(); box.hidden = false; res.innerHTML = ''; const o = pre('ide-o', ''); res.appendChild(o); run.disabled = true; stop.hidden = false; const code = this.code; this.runner.run(code, si.value, { status: t => { st.textContent = t; }, out: t => { o.textContent = t; }, end: r => { run.disabled = false; stop.hidden = true; this.last = Object.assign({ code }, r); show(this.last); } }); };
    stop.onclick = () => { if (this.runner) this.runner.stop(); run.disabled = false; stop.hidden = true; };
    b.querySelector('[data-rev]').onclick = () => { if (!this.code.trim()) { ta.focus(); return Toast.err('Алдымен код жаз немесе қой.'); } this.send(...this.reviewMsg()); };
    b.querySelector('[data-task]').onclick = () => this.send(`${myGrade() || 8}-сыныпқа арналған Python бойынша бір жаңа тапсырма ойлап тап. Шарты мен мысалын бер, бірақ шешімін көрсетпе.`);
  },

  /* ---------- Тест құрастыру ---------- */
  // «7-сынып. Python. Шартты операторлар. 10 сұрақ» жолынан сынып, тақырып және санды бөліп алу
  parseTopic(s) { const g = s.match(/(\d{1,2})\s*[-–]?\s*(?:сынып|класс)/i), n = s.match(/(\d{1,2})\s*(?:сұрақ|сурак|вопрос)/i); const t = s.replace(/(\d{1,2})\s*[-–]?\s*(?:сынып|класс)[а-яёәғқңөұүһі]*/i, '').replace(/(\d{1,2})\s*(?:сұрақ|сурак|вопрос)[а-яёәғқңөұүһі]*/i, '').replace(/^[\s.,;:]+|[\s.,;:]+$/g, '').replace(/\s*[.;]\s*[.;]\s*/g, '. '); return { g: g && +g[1] >= 5 && +g[1] <= 11 ? +g[1] : 0, n: n ? Math.max(3, Math.min(20, +n[1])) : 0, t }; },
  drawTest(b, note, on) {
    const F = this.form = this.form || { g: myGrade() || 7, t: '', n: 10, lang: 'kk' };
    b.innerHTML = `${note}<form class="tform"><label class="fld"><span>Тақырып</span><input id="aitopic" type="text" maxlength="160" list="aitl" value="${U.esc(F.t)}" placeholder="Мысалы: 7-сынып. Python. Шартты операторлар. 10 сұрақ" autocomplete="off"><datalist id="aitl">${(GRADES.find(g => g.n === F.g) || GRADES[0]).lessons.map(l => `<option value="${U.esc(l.t)}">`).join('')}</datalist></label>
      <div class="fld"><span>Сынып</span><div class="chips one" data-k="g">${GRADES.map(g => `<button type="button" data-v="${g.n}">${g.n}</button>`).join('')}</div></div><div class="fld"><span>Сұрақ саны</span><div class="chips one" data-k="n">${[5, 10, 15, 20].map(v => `<button type="button" data-v="${v}">${v}</button>`).join('')}</div></div><div class="fld"><span>Сұрақтар тілі</span><div class="chips one" data-k="lang"><button type="button" data-v="kk">Қазақша</button><button type="button" data-v="ru">Орысша</button></div></div>
      <p class="sub">ИнфоAI сұрақтарды құрып, өзі қайта шешіп тексереді, бірақ сонда да қателесуі мүмкін. Күмәндансаң, сабақпен салыстыр. Нәтижесі мен қателері сақталады.</p><div class="row"><button class="btn" type="submit" ${on ? '' : 'disabled'}>ИнфоAI-мен құрастыру</button><button class="btn ghost" type="button" data-bank>Сайт сұрақтарынан жинау</button></div><p class="ferr" role="alert"></p></form>`;
    const inp = b.querySelector('#aitopic'), err = b.querySelector('.ferr'), mark = () => b.querySelectorAll('.chips').forEach(c => c.querySelectorAll('button').forEach(z => { const o = String(F[c.dataset.k]) === z.dataset.v; z.classList.toggle('on', o); z.setAttribute('aria-pressed', o); })); mark();
    b.querySelectorAll('.chips button').forEach(z => z.onclick = () => { const k = z.parentElement.dataset.k; F[k] = k === 'lang' ? z.dataset.v : +z.dataset.v; if (k === 'g') { F.t = inp.value; this.draw(); } else mark(); });
    const take = () => { const p = this.parseTopic(inp.value); if (p.g) F.g = p.g; if (p.n) F.n = p.n; F.t = p.t || ''; inp.value = F.t; mark(); return F.t; }; inp.oninput = () => { F.t = inp.value; err.textContent = ''; };
    const wait = t => { this.quiz = true; b.innerHTML = `<div class="ai-wait" role="status"><div class="rb">${robotSVG('wow')}</div><p>${t}</p><div class="msg bot wait"><i></i><i></i><i></i></div></div>`; };
    const run = (list, title, kind) => { this.quiz = true; b.innerHTML = '<div class="aiq"></div><button class="btn small ghost" type="button" data-new>Басқа тест</button>'; Quiz.mount(b.querySelector('.aiq'), () => list, { instant: true, kind, title }); b.scrollTop = 0; b.querySelector('[data-new]').onclick = () => { this.quiz = null; this.draw(); }; };
    b.querySelector('form').onsubmit = async e => {
      e.preventDefault(); if (!take()) { err.textContent = 'Тесттің тақырыбын жаз.'; return inp.focus(); }
      wait(`${F.g}-сыныпқа «${U.esc(F.t)}» тестін құрастырып жатырмын. Әдетте бір минутқа дейін уақыт алады.`);
      const key = Search.norm(F.t), r = await this.call({ mode: 'test', test: { grade: F.g, topic: F.t, n: F.n, lang: F.lang, avoid: this.S.asked.filter(a => a[0] === key).map(a => a[1]).slice(-40) } }); if (!this.el || this.mode !== 'test') { this.quiz = null; return; }
      if (!r.ok || !r.quiz) { this.quiz = null; this.draw(); const E = b.querySelector('.ferr'); if (E) E.textContent = this.ERR[r.code] || this.ERR.upstream; return; }
      r.quiz.questions.forEach(q => this.S.asked.push([key, q.q.slice(0, 140)])); this.save();
      run(r.quiz.questions.map(q => ({ q: q.q, right: q.right, wrong: q.wrong, why: q.why, topic: 'ИнфоAI: ' + F.t })), `${F.t}, ${F.g}-сынып`, 'ai');
    };
    b.querySelector('[data-bank]').onclick = async () => {
      take(); const g = GRADES.find(x => x.n === F.g); wait('Сұрақтар жиналуда…'); try { await Promise.all([Data.need([F.g]), Data.text(F.g)]); } catch (e) { this.quiz = null; this.draw(); return Toast.err(this.ERR.network); } const W = Search.norm(F.t).split(/[\s.,]+/).filter(w => w.length > 2), sc = l => { const a = Search.norm(l.t), c = Search.norm(l.section + ' ' + l.s); return W.reduce((s, w) => s + (a.includes(w.slice(0, 6)) ? 3 : c.includes(w.slice(0, 6)) ? 1 : 0), 0); };
      const M = g.lessons.map(l => [sc(l), l]).sort((a, c) => c[0] - a[0]), top = F.t ? M.filter(x => x[0] > 0 && x[0] >= M[0][0] * 0.5).map(x => x[1].id) : g.lessons.map(l => l.id);
      if (!top.length) { this.quiz = null; this.draw(); b.querySelector('.ferr').textContent = `${F.g}-сыныпта «${F.t}» тақырыбында сабақ жоқ. Тізімнен тақырып таңда немесе сыныпты өзгерт.`; return; }
      run(pickQuestions(top, F.n, Quiz.rng()), `${F.t || 'Барлық тақырып'}, ${F.g}-сынып`, 'ai');
    };
  }
};
/* ---------- Сурет: кішірейтіліп, JPEG-ке қайта жазылады, сонда түсірілген жері туралы дерек те өшеді ---------- */
const Pic = {
  async read(file) {
    if (!/^image\//.test(file.type) || file.size > 25e6) throw new Error('type'); const src = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(file));
    const draw = (max, q) => { const k = Math.min(1, max / Math.max(src.width, src.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(src.width * k)); c.height = Math.max(1, Math.round(src.height * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q); };
    let url = ''; for (const [m, q] of [[1400, 0.82], [1200, 0.72], [900, 0.65]]) { url = draw(m, q); if (url.length < 900000) break; } return { url, thumb: draw(220, 0.6) };
  }
};
/* ---------- Дауыс жазу мен оқу ---------- */
const Voice = {
  now: null, MAX: 30,
  kk() { try { return speechSynthesis.getVoices().find(v => /^kk/i.test(v.lang)) || null; } catch (e) { return null; } },
  plain: t => MD.tex(t).replace(/```[\s\S]*?```/g, ' Код экранда көрсетілген. ').replace(/^\s*\|.*\|\s*$/gm, '').replace(/[*_`#>]/g, '').replace(/^\s*[-•]\s*/gm, '').trim(),
  stop() { this.now = null; this.end = null; try { speechSynthesis.cancel(); } catch (e) { } },
  say(t, done) { // ұзын мәтін сөйлем-сөйлеммен оқылады: кей браузер ұзын мәтінді үзіп тастайды
    const v = this.kk(); this.stop(); if (!v) return done && done(); const L = (this.plain(t).match(/[^.!?\n]+[.!?]*/g) || []).map(x => x.trim()).filter(Boolean), id = this.end = {}; let i = 0;
    const next = () => { if (this.end !== id) return; if (i >= L.length) { this.now = null; return done && done(); } const u = new SpeechSynthesisUtterance(L[i++]); u.voice = v; u.lang = v.lang; u.rate = 0.95; u.onend = next; u.onerror = () => { if (this.end === id) { this.now = null; this.end = null; } }; speechSynthesis.speak(u); }; next();
  },
  async record(level) {
    const st = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } }), AC = window.AudioContext || window.webkitAudioContext, ac = new AC(), an = ac.createAnalyser(), buf = new Float32Array(1024), mr = new MediaRecorder(st), parts = []; ac.createMediaStreamSource(st).connect(an); an.fftSize = 2048;
    let ok = true, spoke = 0, quiet = 0, res; const t0 = Date.now(), done = new Promise(r => { res = r; }), off = () => { clearInterval(tm); st.getTracks().forEach(t => t.stop()); };
    // Сөйлеп болып, 2 секунд үнсіз қалса немесе 30 секунд өтсе, өзі аяқталады
    const tm = setInterval(() => { an.getFloatTimeDomainData(buf); let s = 0; for (const x of buf) s += x * x; const v = Math.sqrt(s / buf.length); level(v); if (v > 0.02) { spoke++; quiet = 0; } else quiet++; if ((spoke > 3 && quiet > 20) || (!spoke && quiet > 80) || Date.now() - t0 > this.MAX * 1000) R.stop(); }, 100);
    mr.ondataavailable = e => { if (e.data.size) parts.push(e.data); }; mr.onstop = async () => { off(); try { res(ok && parts.length ? await this.wav(new Blob(parts, { type: mr.mimeType }), ac) : null); } catch (e) { console.warn('voice', e); res(null); } ac.close(); };
    mr.start(250); const R = { state: 'rec', done, stop() { if (mr.state !== 'inactive') mr.stop(); }, cancel() { ok = false; this.stop(); } }; return R;
  },
  async wav(blob, ac) { // 16 кГц, моно, 16 бит
    const a = await ac.decodeAudioData(await blob.arrayBuffer()), n = Math.max(1, Math.min(Math.ceil(a.duration * 16000), this.MAX * 16000 + 8000)), oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, n, 16000), s = oc.createBufferSource(); s.buffer = a; s.connect(oc.destination); s.start(); const d = (await oc.startRendering()).getChannelData(0), v = new DataView(new ArrayBuffer(44 + d.length * 2)), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + d.length * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, d.length * 2, true); for (let i = 0; i < d.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true);
    const u = new Uint8Array(v.buffer); let t = ''; for (let i = 0; i < u.length; i += 8190) t += btoa(String.fromCharCode(...u.subarray(i, i + 8190))); return t;
  }
};
try { speechSynthesis.getVoices(); speechSynthesis.addEventListener('voiceschanged', () => { if (AI.el && !AI.busy && !AI.rec) AI.draw(); }); } catch (e) { }
AI.init();
