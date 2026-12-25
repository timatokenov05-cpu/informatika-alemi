/* Python редакторы: код осы браузерде орындалады және сақталады */
'use strict';
var PyPage = {
  KEY: 'ia:py',
  EXAMPLES: [
    ['Сәлемдесу', 'input() және print()', 'aty = input("Атың кім? ")\njas = int(input("Жасың нешеде? "))\nprint(f"Сәлем, {aty}! Келесі жылы сен {jas + 1} жасқа толасың.")\n', 'Айым\n13'],
    ['Жұп па, тақ па', 'шартты оператор', 'san = int(input("Сан енгіз: "))\nif san % 2 == 0:\n    print(san, "— жұп сан")\nelse:\n    print(san, "— тақ сан")\n', '27'],
    ['Көбейту кестесі', 'for циклі', 'n = 7\nfor i in range(1, 11):\n    print(f"{n} × {i} = {n * i}")\n', ''],
    ['Цифрлардың қосындысы', 'while циклі', 'san = 2026\nqosyndy = 0\nwhile san > 0:\n    qosyndy += san % 10   # соңғы цифрды қосамыз\n    san //= 10            # соңғы цифрды алып тастаймыз\nprint("Қосындысы:", qosyndy)\n', ''],
    ['Орташа баға', 'тізім', 'bagalar = [5, 4, 5, 3, 4, 5]\nortasha = sum(bagalar) / len(bagalar)\nprint("Ең жоғары баға:", max(bagalar))\nprint("Орташа баға:", round(ortasha, 2))\n', ''],
    ['Жай сан', 'функция', 'def jai_san(n):\n    if n < 2:\n        return False\n    for b in range(2, int(n ** 0.5) + 1):\n        if n % b == 0:\n            return False\n    return True\n\nfor x in range(2, 31):\n    if jai_san(x):\n        print(x, end=" ")\n', ''],
    ['Сөз санау', 'сөздік', 'matin = "код жаз кодты тексер код іске қос"\nsanaq = {}\nfor soz in matin.split():\n    sanaq[soz] = sanaq.get(soz, 0) + 1\nfor soz, n in sanaq.items():\n    print(soz, "→", n)\n', ''],
    ['Цезарь шифры', 'мәтін және индекс', 'alfavit = "АӘБВГҒДЕЁЖЗИЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЩЪЫІЬЭЮЯ"\nkilt = 3\nsoz = "САБАҚ"\nshifr = ""\nfor arip in soz:\n    orny = (alfavit.index(arip) + kilt) % len(alfavit)\n    shifr += alfavit[orny]\nprint(soz, "→", shifr)\n', ''],
    ['Көпіршікті сұрыптау', 'қабаттасқан цикл', 'a = [7, 2, 9, 4, 1]\nfor i in range(len(a) - 1):\n    for j in range(len(a) - 1 - i):\n        if a[j] > a[j + 1]:\n            a[j], a[j + 1] = a[j + 1], a[j]\n    print(f"{i + 1}-айналым:", a)\n', '']
  ],
  load() { let x = null; try { x = JSON.parse(localStorage.getItem(this.KEY)); } catch (e) { } const F = x && Array.isArray(x.files) ? x.files.filter(f => f && typeof f.code === 'string').slice(0, 30).map(f => ({ id: String(f.id), name: String(f.name || 'Бағдарлама').slice(0, 40), code: f.code.slice(0, 40000), inp: String(f.inp || '').slice(0, 4000), ts: +f.ts || 0 })) : []; if (!F.length) F.push(this.blank(F)); this.S = { del: x && x.del && typeof x.del === 'object' ? x.del : {}, files: F, cur: F.some(f => f.id === (x || {}).cur) ? x.cur : F[0].id }; },
  blank(F) { let n = 1; while (F.some(f => f.name === `Бағдарлама ${n}`)) n++; return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: `Бағдарлама ${n}`, code: 'print("Сәлем, әлем!")\n', inp: '' }; },
  save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.S)); } catch (e) { Toast.err('Код сақталмады: браузер жады толған.'); } },
  get f() { return this.S.files.find(f => f.id === this.S.cur) || this.S.files[0]; },
  show() {
    this.load(); document.title = 'Python редакторы';
    app.innerHTML = `${crumbs(['Практика', '#practice'], ['Python редакторы'])}<header class="lhead"><h1>Python редакторы</h1><p class="lead">Кодты жазып, бірден іске қос. Ештеңе орнатудың қажеті жоқ, бағдарламаларың осы браузерде сақталады.</p></header>
      <section class="block pyp"><div class="pyf"><label class="sr" for="pysel">Бағдарлама</label><select id="pysel"></select><button class="btn small ghost" type="button" data-a="new">${icon('plus')}Жаңа</button><button class="btn small ghost" type="button" data-a="name">Атын өзгерту</button><button class="btn small ghost" type="button" data-a="del">Өшіру</button></div>
      <div class="ide" data-lang="py"><div class="ide-ed"><div class="ide-ln" aria-hidden="true"></div><textarea class="ide-code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Python коды" maxlength="40000"></textarea></div>
      <details class="ide-in"><summary>Енгізу деректері: input() үшін, әр мән жеке жолда</summary><textarea class="ide-stdin" spellcheck="false" rows="3" aria-label="Енгізу деректері"></textarea></details>
      <div class="row pyb"><button class="btn" type="button" data-a="run">${icon('play')}Іске қосу</button><button class="btn orange" type="button" data-a="stop" hidden>Тоқтату</button><button class="btn ghost" type="button" data-a="ai">ИнфоAI-мен талдау</button><button class="btn ghost" type="button" data-a="down">Файлын жүктеп алу</button></div>
      <div class="ide-out"><div class="ide-vt">Нәтиже <span class="ide-st" aria-live="polite"></span></div><div class="ide-res" aria-live="polite"><span class="ide-dim">«Іске қосу» батырмасын бас. Алғашқы рет Python 10–20 секунд жүктеледі.</span></div></div></div></section>
      <section class="block"><div class="bh"><h2>Дайын мысалдар</h2><span class="sub0">жаңа бағдарлама болып ашылады</span></div><div class="pyx">${this.EXAMPLES.map(([t, s], i) => `<button type="button" data-x="${i}"><b>${t}</b><span>${s}</span></button>`).join('')}</div></section>`;
    const $ = q => app.querySelector(q), ta = $('.ide-code'), ln = $('.ide-ln'), si = $('.ide-stdin'), sel = $('#pysel'), res = $('.ide-res'), st = $('.ide-st'), run = $('[data-a=run]'), stop = $('[data-a=stop]'), din = $('.ide-in'); let tm, bad = 0, asked = '';
    const lines = () => { const n = ta.value.split('\n').length; ln.innerHTML = Array.from({ length: n }, (_, i) => i + 1 === bad ? `<mark>${i + 1}</mark>` : i + 1).join('\n'); ln.scrollTop = ta.scrollTop; };
    const list = () => { sel.innerHTML = this.S.files.map(f => `<option value="${U.esc(f.id)}" ${f.id === this.S.cur ? 'selected' : ''}>${U.esc(f.name)}</option>`).join(''); };
    const open = () => { const f = this.f; ta.value = f.code; si.value = f.inp; din.open = !!f.inp; bad = 0; asked = ''; lines(); list(); res.innerHTML = '<span class="ide-dim">Нәтиже осында шығады.</span>'; st.textContent = ''; ta.scrollTop = 0; };
    const keep = () => { this.f.code = ta.value; this.f.inp = si.value; this.f.ts = Date.now(); clearTimeout(tm); tm = setTimeout(() => this.save(), 300); };
    const pre = (c, t) => { const p = document.createElement('pre'); p.className = c; p.textContent = t; return p; };
    ta.oninput = () => { if (bad) bad = 0; lines(); keep(); }; ta.onscroll = () => { ln.scrollTop = ta.scrollTop; }; si.oninput = keep; sel.onchange = () => { halt(); this.S.cur = sel.value; this.save(); open(); };
    ta.onkeydown = e => {
      const put = (t, a = ta.selectionStart, b = ta.selectionEnd) => { e.preventDefault(); ta.setRangeText(t, a, b, 'end'); ta.oninput(); };
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); return run.click(); }
      if (e.key === 'Tab' && !e.shiftKey) return put('    ');
      if (e.key === 'Tab') { const a = ta.value.lastIndexOf('\n', ta.selectionStart - 1) + 1, m = ta.value.slice(a).match(/^ {1,4}/); e.preventDefault(); if (m) { const p = ta.selectionStart; ta.setRangeText('', a, a + m[0].length); ta.selectionStart = ta.selectionEnd = Math.max(a, p - m[0].length); ta.oninput(); } return; }
      if (e.key === 'Escape') { ta.blur(); run.focus(); }
      if (e.key === 'Enter') { const cur = ta.value.slice(0, ta.selectionStart).split('\n').pop(), ind = cur.match(/^\s*/)[0] + (/:\s*(#.*)?$/.test(cur) ? '    ' : ''); if (ind) put('\n' + ind); }
    };
    const R = EX.pyRunner(), halt = q => { R.stop(q); run.disabled = false; stop.hidden = true; }; EX.cleanup = () => { halt(true); clearTimeout(tm); this.save(); };
    run.onclick = () => {
      const code = ta.value; if (!code.trim()) { ta.focus(); return Toast.err('Алдымен код жаз.'); }
      if (/\binput\s*\(/.test(code.replace(/#.*$/gm, '')) && !si.value.trim() && asked !== code) { asked = code; din.open = true; si.focus(); st.textContent = ''; res.innerHTML = ''; res.appendChild(pre('ide-hint', 'Кодта input() бар. Жоғарыдағы өріске мәндерді жаз (әрқайсысы жеке жолда), сосын «Іске қосу» батырмасын қайта бас.')); return; }
      bad = 0; lines(); res.innerHTML = ''; const O = $('.ide-out').getBoundingClientRect(); if (O.top > innerHeight - 220) $('.pyb').scrollIntoView({ block: 'start', behavior: 'smooth' }); const o = pre('ide-o', ''); res.appendChild(o); run.disabled = true; stop.hidden = false;
      R.run(code, si.value, { status: t => { st.textContent = t; }, out: t => { o.textContent = t; }, end: r => {
        run.disabled = false; stop.hidden = true; this.last = { code, ...r }; if (r.ok && !r.out) o.textContent = '(бағдарлама ештеңе шығарған жоқ, print қолдан)'; if (r.ok || !r.err) return;
        res.appendChild(pre('ide-x', r.err)); if (r.hint) res.appendChild(pre('ide-hint', r.hint)); const L = [...r.err.matchAll(/File "main\.py", line (\d+)/g)].pop(); if (L && !r.sys) { bad = +L[1]; lines(); const b = U.el(`<button class="btn small ghost" type="button">${bad}-жолға өту</button>`); b.onclick = () => { const A = ta.value.split('\n'), s = A.slice(0, bad - 1).join('\n').length + (bad > 1 ? 1 : 0); ta.focus(); ta.setSelectionRange(s, s + (A[bad - 1] || '').length); ta.scrollTop = Math.max(0, (bad - 4) * 24); ta.scrollIntoView({ block: 'center' }); }; res.appendChild(b); }
      } });
    };
    stop.onclick = () => halt();
    const add = f => { f.ts = Date.now(); if (this.S.files.length >= 30) return Toast.err('30 бағдарлама сақталған. Керексізін өшір.'); halt(); this.S.files.push(f); this.S.cur = f.id; this.save(); open(); ta.scrollIntoView({ block: 'center' }); };
    $('[data-a=new]').onclick = () => { add(this.blank(this.S.files)); ta.focus(); ta.select(); };
    app.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { const [t, , code, inp] = this.EXAMPLES[+b.dataset.x], old = this.S.files.find(f => f.name === t && f.code === code); if (old) { halt(); old.inp = old.inp || inp; this.S.cur = old.id; this.save(); open(); ta.scrollIntoView({ block: 'center' }); } else add({ ...this.blank(this.S.files), name: t, code, inp }); });
    $('[data-a=name]').onclick = () => Modal.open('Бағдарламаның аты', `<label class="fld"><span>Аты</span><input id="pyn" type="text" maxlength="40" value="${U.esc(this.f.name)}" autocomplete="off" autofocus></label><div class="row end"><button class="btn" type="button" data-y>Сақтау</button></div>`, m => { const i = m.querySelector('#pyn'), ok = () => { const v = i.value.trim(); if (!v) return i.focus(); this.f.name = v; this.f.ts = Date.now(); this.save(); Modal.close(); list(); }; m.querySelector('[data-y]').onclick = ok; i.onkeydown = e => { if (e.key === 'Enter') ok(); }; i.select(); });
    $('[data-a=del]').onclick = () => Modal.open('Бағдарламаны өшіресің бе?', `<p>«${U.esc(this.f.name)}» қайтарылмастай жойылады.</p><div class="row end"><button class="btn ghost" type="button" data-n>Болдырмау</button><button class="btn danger" type="button" data-y>Өшіру</button></div>`, m => { m.querySelector('[data-n]').onclick = () => Modal.close(); m.querySelector('[data-y]').onclick = () => { halt(); this.S.del[this.S.cur] = Date.now(); this.S.files = this.S.files.filter(f => f.id !== this.S.cur); if (!this.S.files.length) this.S.files.push(this.blank([])); this.S.cur = this.S.files[0].id; this.save(); Modal.close(); open(); }; });
    $('[data-a=down]').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ta.value], { type: 'text/x-python' })); a.download = this.f.name.replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/\s+/g, '_') + '.py'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
    $('[data-a=ai]').onclick = () => { if (!ta.value.trim()) return Toast.err('Алдымен код жаз.'); withAI(a => { a.code = ta.value; try { localStorage.setItem('ia:code', a.code); } catch (e) { } a.last = this.last && this.last.code === a.code ? this.last : null; a.review(); }); };
    open();
  }
};
