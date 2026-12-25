/* Онлайн компилятор (Python, SQL, HTML), инфографика және басылатын жұмыс парағы */
'use strict';

var EX = {};
EX.PY = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
EX.SQLJS = 'https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/';
EX.age = g => g.n <= 6 ? 1 : g.n <= 9 ? 2 : 3;
EX.store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
};

/* ---------- Қай сабаққа қай компилятор ---------- */
EX.lang = l => {
  const P = window.PLUS[l.id], p = P && P.p; if (!p) return null;
  const n = p.n || '', a = p.a || '';
  if (/Arduino|Tinkercad/i.test(n)) return null;
  if (/SQL|SQLite|Flask/i.test(n)) return 'sql';
  if (/браузер/i.test(n) && /редактор/i.test(n)) return 'web';
  if (/Python|pygame|Thonny|IDLE/i.test(n + ' ' + a)) return 'py';
  if (/print\(|def |import /.test(a)) return 'py';
  return null;
};
EX.LANG = {
  py: { name: 'Python', file: 'main.py' },
  sql: { name: 'SQL (SQLite)', file: 'query.sql' },
  web: { name: 'HTML · CSS · JavaScript', file: 'index.html' }
};

EX.starter = (l, lang) => {
  const p = window.PLUS[l.id].p;
  const task = String(p.t || '').split('\n')[0];
  if (lang === 'py') return `# Тапсырма: ${task}\n# Кодыңды осында жаз да, «Іске қосу» батырмасын бас.\n\nprint("Сәлем, Python!")\n`;
  if (lang === 'sql') return `-- Тапсырма: ${task}\n-- Дайын кестелер: Оқушылар, Авторлар, Кітаптар, Оқырмандар, Берулер\n\nSELECT * FROM Оқушылар;\n`;
  return `<!DOCTYPE html>\n<html lang="kk">\n<head>\n<meta charset="utf-8">\n<title>Менің бетім</title>\n<style>\n  body { font-family: Arial, sans-serif; padding: 20px; }\n  h1 { color: #2a6fdb; }\n</style>\n</head>\n<body>\n  <!-- ${task.replace(/--/g, '—')} -->\n  <h1>Сәлем, әлем!</h1>\n  <p>Осы жерге өз бетіңді жаса.</p>\n</body>\n</html>\n`;
};
// Үлгі жауапты редакторға салуға бола ма (тек код болса)
EX.sample = (l, lang) => {
  const a = (window.PLUS[l.id].p.a || '').trim(); if (!a) return '';
  if (lang === 'py') return /print\(|def |import |=/.test(a) && !/^[А-ЯӘҒҚҢӨҰҮҺІа-яәғқңөұүһі ]+:/.test(a) ? a + '\n' : '';
  if (lang === 'sql') { const s = a.replace(/^[^:\n]{1,24}:\s*(?=(SELECT|UPDATE|INSERT|DELETE|CREATE)\b)/gim, ''); return /\b(SELECT|CREATE|INSERT|UPDATE)\b/i.test(s) ? s + '\n' : ''; }
  if (lang === 'web') return /<[a-z]/i.test(a) ? a + '\n' : '';
  return '';
};

/* ---------- Сынақ дерекқоры ---------- */
EX.SEED = `
CREATE TABLE Оқушылар(id INTEGER PRIMARY KEY, тегі TEXT, аты TEXT, сынып TEXT, балл INTEGER);
INSERT INTO Оқушылар(тегі, аты, сынып, балл) VALUES
('Ахметов','Нұрлан','10А',92),('Серікова','Аружан','10А',85),('Қасымов','Дәулет','10Ә',67),
('Омарова','Мадина','10Ә',78),('Жұмабек','Әлихан','10А',74),('Төлеген','Айым','10Б',96),
('Байжан','Ерасыл','10Б',58),('Нұрланова','Томирис','10А',81),('Сейіт','Бекзат','10Ә',88),
('Ержанова','Дана','10Б',71),('Мұратов','Арман','10Ә',63),('Әділова','Сабина','10Б',90);
CREATE TABLE Авторлар(id INTEGER PRIMARY KEY, аты TEXT, елі TEXT);
INSERT INTO Авторлар(аты, елі) VALUES ('Абай Құнанбайұлы','Қазақстан'),('Мұхтар Әуезов','Қазақстан'),
('Ілияс Есенберлин','Қазақстан'),('Жюль Верн','Франция'),('Антуан де Сент-Экзюпери','Франция'),('Шыңғыс Айтматов','Қырғызстан');
CREATE TABLE Кітаптар(id INTEGER PRIMARY KEY, атауы TEXT, автор_id INTEGER REFERENCES Авторлар(id), жанр TEXT, жылы INTEGER, күйі TEXT);
INSERT INTO Кітаптар(атауы, автор_id, жанр, жылы, күйі) VALUES
('Қара сөздер',1,'Философия',1985,'Қолжетімді'),('Абай жолы',2,'Роман',1976,'Қолжетімді'),
('Көшпенділер',3,'Тарихи роман',1998,'Берілген'),('Жер астына саяхат',4,'Фантастика',2016,'Қолжетімді'),
('Он бес жасар капитан',4,'Шытырман',2019,'Берілген'),('Кішкентай ханзада',5,'Ертегі',2021,'Қолжетімді'),
('Ақ кеме',6,'Повесть',1988,'Қолжетімді'),('Боранды бекет',6,'Роман',2012,'Берілген'),
('Қорғансыздың күні',2,'Әңгіме',2008,'Қолжетімді'),('Алмас қылыш',3,'Тарихи роман',2017,'Қолжетімді');
CREATE TABLE Оқырмандар(id INTEGER PRIMARY KEY, аты TEXT, сынып TEXT);
INSERT INTO Оқырмандар(аты, сынып) VALUES ('Аружан','10А'),('Дәулет','10Ә'),('Айым','10Б'),('Бекзат','10Ә');
CREATE TABLE Берулер(id INTEGER PRIMARY KEY, кітап_id INTEGER REFERENCES Кітаптар(id), оқырман_id INTEGER REFERENCES Оқырмандар(id), күні TEXT);
INSERT INTO Берулер(кітап_id, оқырман_id, күні) VALUES (3,1,'2026-09-12'),(5,2,'2026-10-03'),(8,3,'2026-10-21'),(2,4,'2026-11-05'),(6,1,'2026-11-18');
`;

/* ---------- Кітапханаларды жүктеу ---------- */
EX.script = src => new Promise((ok, no) => {
  if (document.querySelector(`script[src="${src}"]`)) return ok();
  const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('load')); document.head.appendChild(s);
});
EX.sqlLib = null;
EX.getSQL = () => EX.sqlLib || (EX.sqlLib = EX.script(EX.SQLJS + 'sql-wasm.js').then(() => window.initSqlJs({ locateFile: f => EX.SQLJS + f })).catch(e => { EX.sqlLib = null; throw e; }));

EX.pyWorkerSrc = () => `importScripts(${JSON.stringify(EX.PY + 'pyodide.js')});
let py = null, lines = [];
const dec = new TextDecoder();
const out = t => buf => { postMessage({ t, s: dec.decode(buf, { stream: true }) }); return buf.length; };
// Оқшаулау: оқушының коды желіге, браузер қоймасына және сайт файлдарына шыға алмайды. Тек Python кітапханаларының мекенжайы ашық
function lock() {
  const base = ${JSON.stringify(EX.PY)}, F = self.fetch.bind(self), ban = ['caches', 'indexedDB', 'WebSocket', 'WebSocketStream', 'WebTransport', 'XMLHttpRequest', 'EventSource', 'BroadcastChannel', 'Worker', 'SharedWorker', 'importScripts', 'navigator', 'Notification', 'FileReaderSync', 'crossOriginIsolated'];
  const safe = (u, o) => { const s = String(u && u.url || u); return s.startsWith(base) ? F(s, o && o.method && o.method !== 'GET' ? undefined : o) : Promise.reject(new TypeError('Желіге шығуға рұқсат жоқ')); };
  for (let o = self; o; o = Object.getPrototypeOf(o)) for (const k of [...ban, 'fetch']) if (Object.prototype.hasOwnProperty.call(o, k)) try { delete o[k]; } catch (e) { }
  for (const k of ban) try { Object.defineProperty(self, k, { value: undefined, writable: false, configurable: false }); } catch (e) { }
  Object.defineProperty(self, 'fetch', { value: safe, writable: false, configurable: false });
}
const CHECK = \`
import io, sys, json, traceback
def _run(code, tests):
    out = []
    for inp, _ in tests:
        lines = iter(inp.split('\\\\n')); buf = io.StringIO(); err = ''
        def ask(p=''):
            try: return next(lines)
            except StopIteration: raise EOFError('EOF when reading a line') from None
        old = sys.stdout, sys.stderr; sys.stdout = sys.stderr = buf
        try: exec(compile(code, '<exec>', 'exec'), {'__name__': '__main__', 'input': ask})
        except SystemExit: pass
        except BaseException: err = traceback.format_exc()
        finally: sys.stdout, sys.stderr = old
        out.append([buf.getvalue()[:4000], err[-2000:]])
    return json.dumps(out)
_run(_code, json.loads(_tests))
\`;
async function boot() {
  py = await loadPyodide({ indexURL: ${JSON.stringify(EX.PY)} }); lock();
  for (const m of ['js', 'pyodide_js']) { try { py.unregisterJsModule(m); } catch (e) { } py.registerJsModule(m, {}); }
  py.setStdout({ write: out('o') }); py.setStderr({ write: out('e') });
  py.setStdin({ stdin: () => { if (!lines.length) return undefined; const s = lines.shift(); postMessage({ t: 'i', s: s + '\\n' }); return s; } });
}
onmessage = async e => {
  try {
    if (!py) { postMessage({ t: 's', s: 'load' }); await boot(); }
    lines = String(e.data.stdin || '').split('\\n'); if (lines[lines.length - 1] === '') lines.pop();
    postMessage({ t: 's', s: 'pkg' });
    await py.loadPackagesFromImports(e.data.code, { messageCallback: () => {}, errorCallback: () => {} });
    postMessage({ t: 's', s: 'run' });
    if (e.data.tests) { // есепті тексеру: код әр енгізумен бөлек орындалады
      const g = py.globals.get('dict')(); g.set('_code', e.data.code); g.set('_tests', JSON.stringify(e.data.tests));
      try { postMessage({ t: 'c', r: JSON.parse(py.runPython(CHECK, { globals: g })) }); } finally { g.destroy(); } return;
    }
    const ns = py.globals.get('dict')(); ns.set('__name__', '__main__');
    try { await py.runPythonAsync(e.data.code, { globals: ns }); } finally { ns.destroy(); }
    postMessage({ t: 'd' });
  } catch (err) { postMessage({ t: 'x', s: String(err && err.message || err) }); }
};`;

EX.pyErr = msg => {
  let lines = msg.split('\n');
  const k = lines.findIndex(x => /File "<exec>"/.test(x));
  if (k >= 0) lines = ['Traceback (most recent call last):', ...lines.slice(k)];
  const txt = lines.join('\n').replace(/File "<exec>"/g, 'File "main.py"').trim();
  const last = lines.filter(x => x.trim()).pop() || '';
  const H = [
    [/^SyntaxError/, 'Синтаксис қатесі: жақша, тырнақша, қос нүкте (:) немесе оператор дұрыс жазылмаған.'],
    [/^IndentationError|^TabError/, 'Шегініс қатесі: блок ішіндегі жолдар бірдей (4 бос орын) шегіністе тұруы керек.'],
    [/^NameError/, 'Атау табылмады: айнымалы немесе функция алдын ала жарияланбаған, не атауы қате жазылған.'],
    [/^TypeError/, 'Тип қатесі: сәйкес емес деректер түрлерімен амал жасалды (мысалы, мәтін + сан). int() не str() қолданып көр.'],
    [/^ValueError/, 'Мән қатесі: мысалы, int() мәтінді санға айналдыра алмады. Енгізу деректерін тексер.'],
    [/^ZeroDivisionError/, 'Нөлге бөлуге болмайды.'],
    [/^IndexError/, 'Индекс тізімнің шегінен шықты: индекс 0-ден len()-1-ге дейін болады.'],
    [/^KeyError/, 'Сөздікте мұндай кілт жоқ.'],
    [/^EOFError/, 'input() үшін дерек жетпеді: төмендегі «Енгізу деректері» өрісіне әр мәнді жеке жолға жаз.'],
    [/^ModuleNotFoundError/, 'Мұндай кітапхана браузерде жоқ. pygame, tkinter, turtle сияқты терезе ашатын кітапханалар тек компьютерде (Thonny, IDLE) жұмыс істейді.']
  ];
  const h = H.find(([re]) => re.test(last.trim()));
  return { txt, hint: h ? h[1] : '' };
};

/* Python-ды Web Worker ішінде орындау: бет қатып қалмайды, код серверге жіберілмейді, ұзақ цикл тоқтатылады */
EX.pyRunner = () => {
  let worker = null, timer = null, busy = null, out = '';
  const kill = () => { if (worker) { worker.terminate(); worker = null; } clearTimeout(timer); };
  const finish = r => { clearTimeout(timer); const b = busy; busy = null; if (b) b.end(Object.assign({ out }, r)); };
  return {
    get busy() { return !!busy; },
    run(code, stdin, cb, tests) {
      if (busy) return; busy = cb; out = ''; const t0 = performance.now();
      if (!worker) {
        try { worker = new Worker(URL.createObjectURL(new Blob([EX.pyWorkerSrc()], { type: 'text/javascript' }))); }
        catch (e) { cb.status(''); return finish({ ok: false, sys: true, err: 'Бұл браузерде Python іске қосылмайды. Сайтты Chrome, Edge, Firefox немесе Safari арқылы аш.' }); }
        worker.onerror = () => { kill(); if (busy) busy.status(''); finish({ ok: false, sys: true, err: 'Python жүктелмеді. Интернет байланысын тексеріп, қайталап көр.' }); };
      }
      worker.onmessage = e => {
        const m = e.data; if (!busy) return;
        if (m.t === 's') busy.status(m.s === 'load' ? 'Python жүктелуде (алғашқы рет 10–20 секунд)…' : m.s === 'pkg' ? 'Кітапханалар тексерілуде…' : 'Орындалуда…');
        else if (m.t === 'o' || m.t === 'i' || m.t === 'e') { out += m.s; if (out.length > 60000) out = out.slice(-50000); busy.out(out); }
        else if (m.t === 'c') { busy.status(''); finish({ ok: true, tests: m.r }); }
        else if (m.t === 'd') { busy.status(`Дайын, ${((performance.now() - t0) / 1000).toFixed(1).replace('.', ',')} с`); finish({ ok: true }); }
        else if (m.t === 'x') { if (/Failed to fetch|NetworkError|importScripts|Load failed/i.test(m.s) && !/File "<exec>"/.test(m.s)) { kill(); busy.status(''); return finish({ ok: false, sys: true, err: 'Python жүктелмеді. Интернет байланысын тексеріп, қайталап көр.' }); } const E = EX.pyErr(m.s); busy.status('Қате'); finish({ ok: false, err: E.txt, hint: E.hint }); }
      };
      clearTimeout(timer); timer = setTimeout(() => { if (busy) { kill(); busy.status('Тоқтатылды'); finish({ ok: false, err: 'Бағдарлама 60 секундтан ұзақ орындалып, тоқтатылды. Шексіз цикл жоқ па, тексер.' }); } }, 60000);
      worker.postMessage({ code, stdin: stdin || '', tests: tests || null });
    },
    stop(quiet) { const b = busy; kill(); if (b && !quiet) b.status('Тоқтатылды'); busy = null; }
  };
};

/* ---------- Редактор (компилятор) ---------- */
EX.ideHTML = (l, g) => {
  const lang = EX.lang(l); if (!lang) return '';
  const L = EX.LANG[lang];
  const pg = lang === 'py' && /pygame/i.test(JSON.stringify(window.PLUS[l.id].p));
  const smp = EX.sample(l, lang);
  return `<div class="ide" data-lang="${lang}">
    <div class="ide-top"><div class="ide-t"><b>Онлайн компилятор</b><span>${L.name} · ${L.file}</span></div>
      <div class="ide-btns"><button class="btn small" type="button" data-a="run">Іске қосу</button><button class="btn small orange" type="button" data-a="stop" hidden>Тоқтату</button>
      ${smp ? '<button class="btn small ghost" type="button" data-a="sample">Үлгіні салу</button>' : ''}<button class="btn small ghost" type="button" data-a="reset">Басынан</button></div></div>
    ${pg ? '<p class="ide-note">PyGame терезесі браузерде ашылмайды. Ойынның логикасын (айнымалылар, шарттар, ұпай) осында тексеріп, ойынның өзін компьютердегі Thonny немесе IDLE-де іске қос.</p>' : ''}
    ${lang === 'sql' ? '<p class="ide-note">Дайын «Мектеп» және «Кітапхана» кестелері бар. Өзгерістер тек осы бетте сақталады, «Басынан» батырмасы бәрін бастапқы күйге қайтарады.</p>' : ''}
    <div class="ide-ed"><div class="ide-ln" aria-hidden="true"></div><textarea class="ide-code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Бағдарлама коды"></textarea></div>
    ${lang === 'py' ? '<details class="ide-in"><summary>Енгізу деректері: input() үшін, әр мән жеке жолда</summary><textarea class="ide-stdin" spellcheck="false" rows="3" aria-label="Енгізу деректері"></textarea></details>' : ''}
    ${lang === 'web' ? '<div class="ide-view"><div class="ide-vt">Нәтиже</div><iframe class="ide-frame" title="Веб-бет нәтижесі" sandbox="allow-scripts allow-modals"></iframe></div>' : '<div class="ide-out"><div class="ide-vt">Нәтиже <span class="ide-st" aria-live="polite"></span></div><div class="ide-res" aria-live="polite"><span class="ide-dim">Кодты жазып, «Іске қосу» батырмасын бас (немесе Ctrl + Enter).</span></div></div>'}
    <p class="ide-tip">Tab 4 бос орын қосады, Ctrl + Enter кодты іске қосады. Код осы браузерде сақталады.</p>
  </div>`;
};

EX.bindIDE = (root, l) => {
  const box = root.querySelector('.ide'); if (!box) return;
  const lang = box.dataset.lang, key = 'ide:' + l.id;
  const ta = box.querySelector('.ide-code'), ln = box.querySelector('.ide-ln');
  const res = box.querySelector('.ide-res'), st = box.querySelector('.ide-st'), stdin = box.querySelector('.ide-stdin');
  const bRun = box.querySelector('[data-a=run]'), bStop = box.querySelector('[data-a=stop]');
  ta.value = EX.store.get(key) || EX.starter(l, lang);
  const lines = () => { const n = ta.value.split('\n').length; ln.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n'); };
  const sync = () => { ln.scrollTop = ta.scrollTop; };
  let tm;
  ta.addEventListener('input', () => { lines(); clearTimeout(tm); tm = setTimeout(() => { EX.store.set(key, ta.value); if (lang === 'web') run(); }, 450); });
  ta.addEventListener('scroll', sync);
  ta.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); return; }
    if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText('    ', s, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); }
    if (e.key === 'Enter' && !e.ctrlKey) { // келесі жолға шегіністі сақтау
      const s = ta.selectionStart, before = ta.value.slice(0, s), cur = before.split('\n').pop();
      let ind = (cur.match(/^\s*/) || [''])[0]; if (lang === 'py' && /:\s*$/.test(cur)) ind += '    ';
      if (ind) { e.preventDefault(); ta.setRangeText('\n' + ind, s, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); }
    }
  });
  lines();
  const pre = (cls, t) => { const p = document.createElement('pre'); p.className = cls; p.textContent = t; return p; };
  const status = t => { if (st) st.textContent = t; };
  let db = null, busy = false;

  const runner = lang === 'py' ? EX.pyRunner() : null;
  const pyRun = () => {
    res.innerHTML = ''; const out = pre('ide-o', ''); res.appendChild(out);
    const over = () => { busy = false; bRun.disabled = false; bStop.hidden = true; };
    busy = true; bRun.disabled = true; bStop.hidden = false;
    runner.run(ta.value, stdin ? stdin.value : '', {
      status, out: t => { out.textContent = t; },
      end: r => {
        over();
        if (r.ok) { if (!r.out) out.textContent = '(бағдарлама ештеңе шығарған жоқ, print қолдан)'; return; }
        if (r.err) { res.appendChild(pre('ide-x', r.err)); if (r.hint) { const h = document.createElement('p'); h.className = 'ide-hint'; h.lang = 'kk'; h.textContent = r.hint; res.appendChild(h); } }
      }
    });
  };
  const stop = quiet => { if (runner) runner.stop(quiet); busy = false; bRun.disabled = false; bStop.hidden = true; };

  const tableHTML = (cols, rows) => `<div class="ide-tw"><table class="ide-tb"><thead><tr>${cols.map(c => `<th>${U.esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(0, 200).map(r => `<tr>${r.map(v => `<td>${v === null ? '<i>NULL</i>' : U.esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="ide-dim">${rows.length} жол${rows.length > 200 ? ' (алғашқы 200-і көрсетілді)' : ''}</p>`;
  const sqlRun = async () => {
    busy = true; bRun.disabled = true; status('SQLite жүктелуде…');
    try {
      const SQL = await EX.getSQL();
      if (!db) { db = new SQL.Database(); db.exec(EX.SEED); }
      res.innerHTML = ''; let n = 0;
      try {
        for (const s of db.iterateStatements(ta.value)) {
          n++; const cols = s.getColumnNames(), rows = [];
          while (s.step()) rows.push(s.get());
          const sqlTxt = s.getSQL().trim().replace(/\s+/g, ' ');
          const head = `<div class="ide-q">${U.esc(sqlTxt.length > 90 ? sqlTxt.slice(0, 90) + '…' : sqlTxt)}</div>`;
          if (cols.length) res.insertAdjacentHTML('beforeend', head + tableHTML(cols, rows));
          else res.insertAdjacentHTML('beforeend', head + `<p class="ide-ok">Орындалды${db.getRowsModified() ? `, өзгерген жол: ${db.getRowsModified()}` : ''}</p>`);
        }
        if (!n) res.innerHTML = '<span class="ide-dim">Сұраныс жоқ. Мысалы: SELECT * FROM Кітаптар;</span>';
        status('Дайын');
      } catch (e) {
        status('Қате');
        res.appendChild(pre('ide-x', String(e.message || e)));
        const m = String(e.message || '');
        const hint = /no such table/.test(m) ? 'Мұндай кесте жоқ. Дайын кестелер: Оқушылар, Авторлар, Кітаптар, Оқырмандар, Берулер.' : /no such column/.test(m) ? 'Мұндай баған жоқ. Атауын тексер: SELECT * FROM кесте; арқылы бағандарды көр.' : /syntax error/.test(m) ? 'Синтаксис қатесі: үтірлерді, тырнақшаларды және сөздер ретін тексер (SELECT … FROM … WHERE …).' : /already exists/.test(m) ? 'Бұл кесте бұрыннан бар. Басқа атау таңда немесе «Басынан» батырмасын бас.' : '';
        if (hint) res.insertAdjacentHTML('beforeend', `<p class="ide-hint">💡 ${U.esc(hint)}</p>`);
      }
      res.insertAdjacentHTML('beforeend', `<details class="ide-sch"><summary>Кестелер құрылымы</summary>${db.exec("SELECT name, sql FROM sqlite_master WHERE type='table'")[0]?.values.map(([nm, sq]) => `<pre>${U.esc(sq)}</pre>`).join('') || ''}</details>`);
    } catch (e) { status(''); res.innerHTML = ''; res.appendChild(pre('ide-x', 'SQLite жүктелмеді. Интернет байланысын тексеріп, қайталап көр.')); }
    busy = false; bRun.disabled = false;
  };
  // Код бөлек оқшауланған бетте (run.html) іске қосылады: сайттың деректеріне де, баптауына да қолы жетпейді
  const webRun = () => { const f = box.querySelector('.ide-frame'); if (window.IA_PREVIEW) { f.srcdoc = ta.value; return; } const n = f.cloneNode(false), code = ta.value; const on = e => { if (!n.isConnected) return removeEventListener('message', on); if (e.source !== n.contentWindow || e.data !== 'ready') return; removeEventListener('message', on); n.contentWindow.postMessage(code, '*'); }; addEventListener('message', on); n.src = 'run.html'; f.replaceWith(n); };
  const run = () => busy ? 0 : lang === 'py' ? pyRun() : lang === 'sql' ? sqlRun() : webRun();

  bRun.onclick = run;
  bStop.onclick = () => stop();
  box.querySelector('[data-a=reset]').onclick = () => {
    if (ta.value.trim() && ta.value !== EX.starter(l, lang) && !box.dataset.ask) { box.dataset.ask = 1; const b = box.querySelector('[data-a=reset]'); b.textContent = 'Кодты өшіреміз бе?'; setTimeout(() => { delete box.dataset.ask; b.textContent = 'Басынан'; }, 3000); return; }
    delete box.dataset.ask; box.querySelector('[data-a=reset]').textContent = 'Басынан';
    ta.value = EX.starter(l, lang); EX.store.set(key, ta.value); lines(); db = null;
    if (res) res.innerHTML = '<span class="ide-dim">Кодты жазып, «Іске қосу» батырмасын бас (немесе Ctrl + Enter).</span>'; status(''); if (lang === 'web') webRun();
  };
  const sb = box.querySelector('[data-a=sample]');
  if (sb) sb.onclick = () => { ta.value = EX.sample(l, lang); EX.store.set(key, ta.value); lines(); if (lang === 'web') webRun(); ta.focus(); };
  if (lang === 'web') webRun();
  EX.cleanup = () => { stop(true); };
};

/* ---------- Мәтін көмекшілері ---------- */
EX.bul = t => String(t).split('\n').filter(x => /^\s*[•-]\s/.test(x)).map(x => x.replace(/^\s*[•-]\s/, '').replace(/[;.]\s*$/, ''));
EX.prose = t => String(t).split('\n').filter(x => x.trim() && !/^\s*[•-]\s/.test(x)).join(' ');
EX.sent = t => (String(t).match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || []).map(s => s.trim()).filter(Boolean);
EX.kzShare = z => { const all = (z.match(/\p{L}/gu) || []).length, kz = (z.match(/[А-Яа-яӘәҒғҚқҢңӨөҰұҮүҺһІіЁё]/g) || []).length; return all ? kz / all : 0; };
EX.cut = (s, n) => { s = String(s).trim(); if (s.length <= n) return s; const c = s.slice(0, n); const k = c.lastIndexOf(' '); return (k > n * 0.6 ? c.slice(0, k) : c).replace(/[,;:—–-]\s*$/, '') + '…'; };

/* ---------- Инфографика ---------- */
EX.layout = (l, P) => {
  const all = (l.t + ' ' + P.k.map(x => x[0]).join(' ')).toLowerCase();
  if (/тарих|даму|болашақ|эволюц|кезеңдер/.test(all)) return 'time';
  if (/салыстыр|айырмашылы|растрлық және векторлық|және кері|vs/.test(all) || (P.k.length === 2)) return 'vs';
  if (/алгоритм|қадам|аудару|кезең|орындау реті|жоба|әзірлеу|тестілеу|жариялау|құру|монтаж/.test(all) && P.k.length >= 3) return 'flow';
  return ['cards', 'hub', 'flow', 'cards', 'hub'][U.hash(l.id) % 5];
};
EX.isCode = ln => { const t = ln.replace(/"[^"]*"|'[^']*'/g, ''); return ln.trim().length > 1 && !/[А-Яа-яӘәҒғҚқҢңӨөҰұҮүҺһІі]/.test(t) && /[=():<>\[\];{}]|^\s{2,}\S/.test(ln); };
EX.secData = (h, t, a) => {
  const L = String(t).split('\n'), code = [], prose = [];
  for (const x of L) { if (/^\s*[•-]\s/.test(x)) continue; if (EX.isCode(x)) { if (code.length < 5) code.push(x.replace(/\s+$/, '')); } else if (x.trim()) prose.push(x); }
  const S = EX.sent(prose.join(' ')).filter(z => !/^Мысал/i.test(z));
  const max = a === 1 ? 120 : a === 2 ? 150 : 180;
  let lead = S[0] || ''; if (S[1] && (lead + ' ' + S[1]).length <= max) lead += ' ' + S[1];
  const ex = EX.sent(prose.join(' ')).find(z => /^Мысал/i.test(z) && z.length < 170) || '';
  if (code.join('').trim().length < 16) code.length = 0;
  return { h, lead: EX.cut(lead, max), b: EX.bul(t).slice(0, a === 1 ? 3 : 4).map(x => EX.cut(x, 60)), code, ex };
};
EX.infoHTML = (l, g) => {
  const P = window.PLUS[l.id]; if (!P || !P.k || !P.k.length) return '';
  const a = EX.age(g); let lay = EX.layout(l, P);
  const secs = P.k.slice(0, 5).map(([h, t]) => EX.secData(h, t, a));
  const terms = (P.w || []).slice(0, a === 1 ? 4 : 6);
  const example = (secs.find(s => s.ex) || {}).ex || '';
  const facts = (P.q || []).map(q => q[3]).filter(x => x && x.split(/\s+/).length >= 6 && x.length < 150 && !/^Мысал/i.test(x));
  const fact = facts.length ? facts[U.hash(l.id + 'f') % facts.length] : '';
  const note = example ? { b: 'Мысал', t: example.replace(/^Мысал(ы|ға)?[,:]?\s*/i, '').replace(/^./, m => m.toUpperCase()) } : fact ? { b: a === 1 ? 'Білесің бе?' : 'Маңызды', t: fact } : null;
  const sec = (s, i) => `<div class="ig-s"><div class="ig-n">${i + 1}</div><div><h4>${U.esc(s.h)}</h4>${s.lead ? `<p>${U.esc(s.lead)}</p>` : ''}${s.code.length ? `<pre class="ig-code">${U.esc(s.code.join('\n'))}</pre>` : ''}${s.b.length ? `<ul>${s.b.map(x => `<li>${U.esc(x)}</li>`).join('')}</ul>` : ''}</div></div>`;
  const noteHTML = n => n ? `<div class="ig-fact"><b>${n.b}:</b> ${U.esc(n.t)}</div>` : '';
  if (lay === 'hub' && (secs.length < 3 || (secs.length === 3 && !note))) lay = 'cards';
  let body, noteUsed = false;
  if (lay === 'hub') {
    const around = secs.slice(0, 4).map((s, i) => `<div class="ig-sat p${i}">${sec(s, i)}</div>`);
    if (around.length === 3 && note) { around.push(`<div class="ig-sat p3">${noteHTML(note)}</div>`); noteUsed = true; }
    body = `<div class="ig-hub n${around.length}"><div class="ig-core"><span>${U.esc(l.t)}</span></div>${around.join('')}</div>`;
  } else if (lay === 'vs' && secs.length >= 2) {
    body = `<div class="ig-vs">${sec(secs[0], 0)}<div class="ig-vsm" aria-hidden="true">VS</div>${sec(secs[1], 1)}</div>${secs.length > 2 ? `<div class="ig-cards">${secs.slice(2).map((s, i) => sec(s, i + 2)).join('')}</div>` : ''}`;
  } else if (lay === 'time') {
    body = `<div class="ig-time">${secs.map(sec).join('')}</div>`;
  } else if (lay === 'flow') {
    body = `<div class="ig-flow">${secs.map(sec).join('<div class="ig-arr" aria-hidden="true"></div>')}</div>`;
  } else body = `<div class="ig-cards">${secs.map(sec).join('')}</div>`;
  return `<div class="info" id="info" lang="kk"><div class="ch"><h3>Инфографика</h3><button class="btn small ghost" type="button" data-print="info">Басып шығару</button></div>
    <div class="ig a${a} l-${lay}" style="--c:${g.color};--cd:${g.dark};--cl:${g.light}">
      <div class="ig-h">${a === 1 ? `<div class="ig-rb">${robotSVG('happy')}</div>` : ''}<div><div class="ig-k">${g.n}-сынып · ${U.esc(l.section)} · ${l.num}-сабақ</div><h3>${U.esc(l.t)}</h3></div></div>
      ${body}
      ${terms.length ? `<div class="ig-terms"><div class="ig-tt">${a === 1 ? 'Есіңде сақта!' : a === 2 ? 'Негізгі ұғымдар' : 'Терминдер'}</div><div class="ig-tl">${terms.map(([x, d]) => `<div><b>${U.esc(x)}</b><span>${U.esc(EX.cut(d, 90))}</span></div>`).join('')}</div></div>` : ''}
      ${noteUsed ? '' : noteHTML(note)}
    </div></div>`;
};

/* ---------- Жұмыс парағы ---------- */
EX.KZ = 'АӘБВГҒДЕЁЖЗИЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЩЪЫІЬЭЮЯ';
EX.LET = 'АБВГДЕЖЗИК';
EX.lines = (n, cls = '') => `<div class="ws-lines ${cls}">${'<i></i>'.repeat(n)}</div>`;
EX.wsKind = (l, P) => {
  const s = (l.t + ' ' + (P.p.n || '') + ' ' + P.p.t + ' ' + l.section).toLowerCase();
  if (EX.lang(l)) return 'code';
  if (/сурет|графика|робот|3d|дизайн|макет|сызба|схема|модел|кескін|интерфейс|ер-сызба|er-/.test(s)) return 'draw';
  if (/екілік|санау жүйе|аудар|байт|бит|көлем|есепте|формула|кесте|ақиқат/.test(s)) return 'grid';
  return 'lines';
};

EX.tasks = {
  match(c) {
    const T = c.P.w.slice(0, c.a === 1 ? 4 : 6); if (T.length < 3) return null;
    const order = U.shuffle(T.map((_, i) => i), c.r);
    return { t: 'Сәйкестендір', i: c.a === 1 ? 'Ұғымды оның мағынасымен сызықпен қос.' : 'Әр ұғымға сәйкес анықтаманың әрпін жаз.', pts: T.length,
      b: `<div class="ws-match"><ol class="ws-ml">${T.map(([x]) => `<li><span>${U.esc(x)}</span>${c.a === 1 ? '<i class="wdot"></i>' : '<i class="wbox"></i>'}</li>`).join('')}</ol><ul class="ws-mr">${order.map((k, j) => `<li>${c.a === 1 ? '<i class="wdot"></i>' : ''}<b>${EX.LET[j]}</b> ${U.esc(EX.cut(T[k][1], 80))}</li>`).join('')}</ul></div>`,
      k: T.map((_, i) => `${i + 1}–${EX.LET[order.indexOf(i)]}`).join(', ') };
  },
  blanks(c) {
    const T = c.P.w.slice(0, 5); if (T.length < 3) return null;
    const text = c.P.k.map(x => EX.prose(x[1])).join(' '), S = EX.sent(text);
    const used = new Set();
    const items = T.map(([x, d]) => {
      const re = new RegExp('(^|[\\s«(])(' + x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?=[\\s,.;:»)—-]|$)', 'i');
      const s = S.find(z => !used.has(z) && re.test(z) && z.length < 190 && z.length > 25 && EX.kzShare(z) > 0.6 && !/[;=<>{}]/.test(z)); if (s) used.add(s);
      return s ? { q: U.esc(s).replace(re, (m, p1) => p1 + '<span class="ws-blank"></span>'), a: x } : { q: `<span class="ws-blank"></span> — ${U.esc(d)}`, a: x };
    });
    return { t: 'Бос орынды толтыр', i: c.a === 3 ? 'Сөйлемдерді тиісті терминмен толықтыр.' : 'Төмендегі сөздерді пайдаланып, бос орындарды толтыр.', pts: items.length,
      b: `${c.a < 3 ? `<div class="ws-bank">${U.shuffle(items.map(x => x.a), c.r).map(x => `<span>${U.esc(x)}</span>`).join('')}</div>` : ''}<ol class="ws-ol">${items.map(x => `<li>${x.q}</li>`).join('')}</ol>`,
      k: items.map((x, i) => `${i + 1}) ${x.a}`).join('; ') };
  },
  tf(c) {
    const Q = U.shuffle(c.P.q, c.r).slice(0, c.a === 1 ? 4 : 5); if (Q.length < 3) return null;
    const it = Q.map((q, i) => { const ok = (U.hash(c.l.id + i) % 2) === 0; return { s: `${q[0].replace(/\?\s*$/, '')}? — ${ok ? q[1] : q[2][0]}`, ok }; });
    return { t: c.a === 1 ? 'Дұрыс па, бұрыс па?' : 'Ақиқат немесе жалған', i: c.a === 1 ? 'Дұрыс болса «Иә», қате болса «Жоқ» дегенді дөңгелекке ал.' : 'Әр тұжырымның жанына «Д» (дұрыс) немесе «Ж» (жалған) деп жаз.', pts: it.length,
      b: `<ol class="ws-tf">${it.map(x => `<li><span>${U.esc(x.s)}</span>${c.a === 1 ? '<em>Иә</em><em>Жоқ</em>' : '<i class="wbox"></i>'}</li>`).join('')}</ol>`,
      k: it.map((x, i) => `${i + 1}) ${x.ok ? (c.a === 1 ? 'Иә' : 'Д') : (c.a === 1 ? 'Жоқ' : 'Ж')}`).join('; ') };
  },
  mc(c) {
    const Q = U.shuffle(c.P.q, c.r).slice(0, 3); if (Q.length < 2) return null;
    const it = Q.map(q => { const o = U.shuffle([q[1], ...q[2]], c.r); return { q: q[0], o, k: 'ABCD'[o.indexOf(q[1])] }; });
    return { t: 'Дұрыс жауапты таңда', i: 'Дұрыс жауаптың әрпін дөңгелекке ал.', pts: it.length,
      b: `<ol class="ws-ol ws-mc">${it.map(x => `<li><b>${U.esc(x.q)}</b><div class="ws-opts">${x.o.map((o, j) => `<span><i>${'ABCD'[j]}</i>${U.esc(o)}</span>`).join('')}</div></li>`).join('')}</ol>`,
      k: it.map((x, i) => `${i + 1}) ${x.k}`).join('; ') };
  },
  open(c) {
    const Q = U.shuffle(c.P.q, c.r).slice(0, 3); if (Q.length < 2) return null;
    return { t: 'Сұрақтарға толық жауап бер', i: 'Әр сұраққа өз сөзіңмен 1–2 сөйлеммен жауап жаз.', pts: Q.length * 2,
      b: `<ol class="ws-ol">${Q.map(q => `<li><b>${U.esc(q[0])}</b>${EX.lines(2)}</li>`).join('')}</ol>`,
      k: Q.map((q, i) => `${i + 1}) ${q[1]}${q[3] ? ' (' + q[3] + ')' : ''}`).join('; ') };
  },
  order(c) {
    const S = (c.P.p.s || []).slice(0, 6); if (S.length < 5) return null;
    let sh = U.shuffle(S.map((_, i) => i), c.r); if (sh.every((v, i) => v === i)) sh = sh.reverse();
    return { t: 'Ретімен орналастыр', i: 'Тапсырманы орындау қадамдарын дұрыс ретпен нөмірле (1, 2, 3…).', pts: S.length,
      b: `<ul class="ws-ord">${sh.map(k => `<li><i class="wbox"></i><span>${U.esc(EX.cut(S[k], 120))}</span></li>`).join('')}</ul>`,
      k: sh.map(k => k + 1).join(', ') + ' (жоғарыдан төмен қарай)' };
  },
  anagram(c) {
    const W = c.P.w.map(x => x[0]).filter(x => /^[А-ЯӘҒҚҢӨҰҮҺІа-яәғқңөұүһі]{3,11}$/.test(x)).slice(0, 4); if (W.length < 2) return null;
    return { t: 'Әріптерді орнына қой', i: 'Әріптері араласып кеткен ұғымдарды тауып, дұрыс жаз.', pts: W.length,
      b: `<ol class="ws-ana">${W.map((w, i) => { let m = w.toUpperCase().split(''); const r = U.rng(U.hash(w + i)); let s; do { s = U.shuffle(m, r).join(''); } while (s === w.toUpperCase() && w.length > 2); return `<li><span class="ws-tiles">${s.split('').map(x => `<i>${x}</i>`).join('')}</span><span class="ws-blank wide"></span></li>`; }).join('')}</ol>`,
      k: W.join(', ') };
  },
  search(c) {
    const W = [...new Set(c.P.w.flatMap(x => x[0].toUpperCase().split(/[\s\-–—/()]+/)).filter(x => /^[А-ЯӘҒҚҢӨҰҮҺІ]{4,10}$/.test(x)))].slice(0, 6);
    if (W.length < 3) return null;
    const N = c.a === 1 ? 10 : 12, G = Array.from({ length: N }, () => Array(N).fill('')), dirs = c.a === 1 ? [[0, 1], [1, 0]] : [[0, 1], [1, 0], [1, 1]];
    const placed = [], cells = {};
    for (const w of W.sort((x, y) => y.length - x.length)) {
      let ok = false;
      for (let t = 0; t < 200 && !ok; t++) {
        const [dy, dx] = U.pick(c.r, dirs), y0 = U.ri(c.r, 0, N - 1 - dy * (w.length - 1)), x0 = U.ri(c.r, 0, N - 1 - dx * (w.length - 1));
        if ([...w].every((ch, i) => { const v = G[y0 + dy * i][x0 + dx * i]; return !v || v === ch; })) {
          [...w].forEach((ch, i) => { G[y0 + dy * i][x0 + dx * i] = ch; cells[(y0 + dy * i) + ',' + (x0 + dx * i)] = 1; }); placed.push(w); ok = true;
        }
      }
    }
    if (placed.length < 3) return null;
    const letters = [...new Set(placed.join(''))].join('') + 'АЕІОҰЫНРСТЛК';
    const grid = key => `<table class="ws-grid${key ? ' key' : ''}">${G.map((row, y) => `<tr>${row.map((v, x) => `<td${key && cells[y + ',' + x] ? ' class="on"' : ''}>${v || ''}</td>`).join('')}</tr>`).join('')}</table>`;
    G.forEach(row => row.forEach((v, x) => { if (!v) row[x] = letters[Math.floor(c.r() * letters.length)]; }));
    return { t: 'Сөзжұмбақ: сөздерді тап', i: `Торда ${placed.length} ұғым жасырылған (${c.a === 1 ? 'солдан оңға және жоғарыдан төмен' : 'көлденең, тігінен және қиғаш'}). Тауып, сызып шық.`, pts: placed.length,
      b: `<div class="ws-ws">${grid(false)}<ul class="ws-wl">${placed.map(w => `<li><i class="wbox sm"></i>${w}</li>`).join('')}</ul></div>`,
      kHTML: grid(true), k: placed.join(', ') };
  },
  odd(c) {
    const T = c.P.w.map(x => x[0]).filter(x => x.length <= 24); if (T.length < 3) return null;
    const rows = [];
    const others = ALL.filter(([g2, l2]) => g2.n === c.g.n && l2.section !== c.l.section && window.PLUS[l2.id]).map(([, l2]) => window.PLUS[l2.id].w.map(x => x[0])).flat().filter(x => x.length <= 24 && !T.includes(x));
    if (others.length < 2) return null;
    for (let k = 0; k < 2; k++) {
      const set = U.shuffle(T, c.r).slice(0, 3), extra = U.pick(c.r, others);
      rows.push({ o: U.shuffle([...set, extra], c.r), x: extra });
    }
    return { t: 'Артығын тап', i: 'Әр қатардағы бұл тақырыпқа қатысы жоқ артық сөзді сызып таста.', pts: 2,
      b: `<ol class="ws-ol ws-odd">${rows.map(r => `<li>${r.o.map(x => `<span>${U.esc(x)}</span>`).join('')}</li>`).join('')}</ol>`,
      k: rows.map((r, i) => `${i + 1}) ${r.x}`).join('; ') };
  },
  ask(c) {
    const Q = U.shuffle(c.P.q.filter(q => q[1].length <= 60), c.r).slice(0, 3); if (Q.length < 2) return null;
    return { t: 'Сұрақ құрастыр', i: 'Жауабы берілген. Осы жауапқа сәйкес келетін сұрақ жаз.', pts: Q.length,
      b: `<ol class="ws-ol">${Q.map(q => `<li><span class="ws-ans">Жауабы: <b>${U.esc(q[1])}</b></span>${EX.lines(1)}</li>`).join('')}</ol>`,
      k: Q.map((q, i) => `${i + 1}) мысалы: ${q[0]}`).join('; ') };
  },
  practice(c) {
    const p = c.P.p, kind = EX.wsKind(c.l, c.P);
    const area = kind === 'code' ? `<div class="ws-code">${Array.from({ length: c.a === 3 ? 14 : 12 }, (_, i) => `<div><i>${i + 1}</i></div>`).join('')}</div>`
      : kind === 'draw' ? '<div class="ws-draw"><span>Сызбаңды немесе суретіңді осында сал</span></div>'
      : kind === 'grid' ? '<div class="ws-gridp"></div>' : EX.lines(c.a === 1 ? 5 : 7);
    return { t: c.a === 1 ? 'Практикалық тапсырма' : 'Практикалық жұмыс', i: EX.cut(p.t.split('\n')[0], 220), pts: c.a === 1 ? 5 : 6,
      b: `${p.n ? `<p class="ws-need"><b>Қажет:</b> ${U.esc(p.n)}</p>` : ''}${p.s && p.s.length && !c.noSteps ? `<ol class="ws-steps">${p.s.slice(0, 6).map(x => `<li>${U.esc(x)}</li>`).join('')}</ol>` : ''}${area}`,
      k: p.a ? p.a : '' };
  },
  reflect(c) {
    if (c.a === 1) return { t: 'Сабақты бағала', i: 'Өзіңе сәйкес бағдаршамның түсін боя және сөйлемді аяқта.', pts: 0, noscore: true,
      b: `<div class="ws-tl"><span><i class="g"></i>Бәрін түсіндім</span><span><i class="y"></i>Сұрағым бар</span><span><i class="r"></i>Қиын болды</span></div><p class="ws-fin">Бүгін мен <span class="ws-blank wide"></span> үйрендім.</p>` };
    if (c.a === 2) return { t: '3 – 2 – 1', i: 'Сабақты қорытындыла.', pts: 0, noscore: true,
      b: `<div class="ws-321"><div><b>3</b><span>жаңа ұғым</span>${EX.lines(3, 'sm')}</div><div><b>2</b><span>қызық факт</span>${EX.lines(2, 'sm')}</div><div><b>1</b><span>сұрағым</span>${EX.lines(1, 'sm')}</div></div>` };
    const C = (c.P.p.c || []).slice(0, 5);
    return { t: 'Өзін-өзі бағалау', i: 'Әр критерий бойынша белгі қой (✓).', pts: 0, noscore: true,
      b: `<table class="ws-self"><thead><tr><th>Критерий</th><th>Иә</th><th>Жартылай</th><th>Жоқ</th></tr></thead><tbody>${C.map(x => `<tr><td>${U.esc(x)}</td><td></td><td></td><td></td></tr>`).join('')}</tbody></table>` };
  }
};

EX.pool = a => a === 1 ? ['search', 'anagram', 'match', 'tf', 'mc', 'order', 'blanks', 'odd'] : a === 2 ? ['match', 'blanks', 'tf', 'mc', 'order', 'search', 'open', 'odd', 'ask'] : ['blanks', 'open', 'mc', 'order', 'match', 'tf', 'ask', 'odd'];
EX.combo = (l, g, P, shift) => {
  const a = EX.age(g), r = U.rng(U.hash('ws' + l.id));
  const c = { l, g, P, a, r };
  let avail = EX.pool(a).filter(t => !(t === 'search' && g.n > 7)).filter(t => { try { return !!EX.tasks[t]({ ...c, r: U.rng(1) }); } catch (e) { return false; } });
  if (a === 1 && avail.includes('search') && avail.includes('anagram')) avail = avail.filter(t => t !== (U.hash(l.id) % 2 ? 'search' : 'anagram'));
  const combos = []; const k = Math.min(3, avail.length);
  const rec = (st, cur) => { if (cur.length === k) { combos.push(cur); return; } for (let i = st; i < avail.length; i++) rec(i + 1, [...cur, avail[i]]); };
  rec(0, []);
  const few = (P.w || []).length < 5;
  const ok = combos.filter(x => !(few && x.includes('match') && x.includes('blanks')) && !(x.includes('tf') && x.includes('mc') && P.q.length < 8));
  const C = ok.length ? ok : combos;
  const ix = Math.max(0, g.lessons.indexOf(l));
  return C.length ? C[(ix * 7 + U.hash(l.id) + (shift || 0)) % C.length] : [];
};
EX.sheetTasks = (l, g) => {
  const P = window.PLUS[l.id]; if (!P) return [];
  const ix = g.lessons.indexOf(l), prev = ix > 0 ? g.lessons[ix - 1] : null;
  let pick = EX.combo(l, g, P, 0);
  if (prev && window.PLUS[prev.id]) { const pp = EX.combo(prev, g, window.PLUS[prev.id], 0); if (pp.join() === pick.join()) pick = EX.combo(l, g, P, 1); }
  const r = U.rng(U.hash('order' + l.id));
  const mid = U.shuffle(pick, r);
  const c = { l, g, P, a: EX.age(g), r: U.rng(U.hash('t' + l.id)) };
  c.noSteps = mid.includes('order');
  return [...mid, 'practice', 'reflect'].map(t => EX.tasks[t](c)).filter(Boolean);
};
EX.sheetHTML = (l, g, key) => {
  const a = EX.age(g), T = EX.sheetTasks(l, g);
  const total = T.reduce((s, t) => s + (t.noscore ? 0 : t.pts), 0);
  const head = a === 1
    ? `<header class="ws-h"><div class="ws-rb">${robotSVG('happy')}</div><div class="ws-ht"><div class="ws-k">Жұмыс парағы · ${g.n}-сынып · ${l.num}-сабақ</div><h1>${U.esc(l.t)}</h1></div><div class="ws-me"><label>Менің атым:<span></span></label><label>Күні:<span></span></label></div></header>`
    : a === 2
      ? `<header class="ws-h"><div class="ws-ht"><div class="ws-k">Информатика · ${g.n}-сынып · ${U.esc(l.section)} · ${l.num}-сабақ</div><h1>${U.esc(l.t)}</h1></div><div class="ws-me"><label>Аты-жөні:<span></span></label><label>Сынып:<span></span></label><label>Күні:<span></span></label></div></header>`
      : `<header class="ws-h"><div class="ws-ht"><div class="ws-k">Жұмыс парағы · Информатика · ${g.n}-сынып</div><h1>${U.esc(l.t)}</h1><div class="ws-sub">${U.esc(l.section)} бөлімі, ${l.num}-сабақ</div></div><table class="ws-me"><tr><th>Аты-жөні</th><td></td></tr><tr><th>Сынып</th><td></td></tr><tr><th>Күні</th><td></td></tr></table></header>`;
  let n = 0;
  const body = T.map(t => { n++; return `<section class="ws-t"><div class="ws-th"><span class="ws-no">${a === 3 ? n + '-тапсырма.' : n}</span><b>${U.esc(t.t)}</b>${!t.noscore && a > 1 ? `<em>${t.pts} ұпай</em>` : ''}</div><p class="ws-i">${U.esc(t.i)}</p>${t.b}</section>`; }).join('');
  const foot = a === 1 ? `<footer class="ws-f"><span>Мұғалімнің бағасы:</span>${[1, 2, 3].map(() => starSVG(false)).join('')}</footer>`
    : `<footer class="ws-f"><span>Жалпы ұпай: <b class="ws-sc"></b> / ${total}</span><span>Баға: <b class="ws-sc"></b></span><span>Мұғалімнің қолы: <b class="ws-sc w"></b></span></footer>`;
  const ans = key ? `<section class="ws-key"><h2>Жауаптар (мұғалімге)</h2><ol>${T.filter(t => t.k || t.kHTML).map(t => `<li><b>${U.esc(t.t)}:</b> ${t.k && t.k.includes('\n') ? `<pre>${U.esc(t.k)}</pre>` : U.esc(t.k || '')}${t.kHTML || ''}</li>`).join('')}</ol></section>` : '';
  return `<article class="wsht a${a}" style="--c:${g.color};--cd:${g.dark};--cl:${g.light}">${head}${body}${foot}${ans}</article>`;
};
EX.sheetCard = (l, g) => {
  const P = window.PLUS[l.id]; if (!P) return '';
  const T = EX.sheetTasks(l, g);
  return `<div class="sheet" id="sheet"><h3>Жұмыс парағы</h3>
    <p class="sub">${T.length} тапсырма: ${T.map(t => t.t.toLowerCase()).join(', ')}. A4 парағына басып шығаруға дайын.</p>
    <div class="sheet-b"><button class="btn ghost" type="button" data-sheet="0">Жұмыс парағын ашу</button><button class="btn ghost" type="button" data-sheet="1">Жауаптарымен (мұғалімге)</button></div></div>`;
};
EX.openSheet = (l, g, key) => {
  EX.closeSheet();
  const v = U.el(`<div class="sheetview" role="dialog" aria-modal="true" aria-label="Жұмыс парағы"><div class="sv-bar"><b lang="kk">${U.esc(l.t)}</b><label class="sv-k"><input type="checkbox" ${key ? 'checked' : ''}> Жауаптарымен</label><button class="btn small" type="button" data-a="p">Басып шығару</button><button class="btn small ghost" type="button" data-a="x">Жабу</button></div><div class="sv-body">${EX.sheetHTML(l, g, key)}</div></div>`);
  document.body.appendChild(v); document.body.classList.add('sv-open');
  v.querySelector('[data-a=x]').onclick = EX.closeSheet;
  v.querySelector('[data-a=p]').onclick = () => EX.print('sheet');
  v.querySelector('.sv-k input').onchange = e => { v.querySelector('.sv-body').innerHTML = EX.sheetHTML(l, g, e.target.checked); };
  EX.onKey = e => { if (e.key === 'Escape') EX.closeSheet(); };
  document.addEventListener('keydown', EX.onKey);
  v.querySelector('[data-a=x]').focus();
};
EX.closeSheet = () => { const v = document.querySelector('.sheetview'); if (v) v.remove(); document.body.classList.remove('sv-open'); if (EX.onKey) document.removeEventListener('keydown', EX.onKey); };
EX.print = what => {
  document.body.dataset.print = what;
  const clear = () => { delete document.body.dataset.print; window.removeEventListener('afterprint', clear); };
  window.addEventListener('afterprint', clear);
  try { window.print(); } catch (e) { }
  setTimeout(clear, 1500);
};

EX.bind = (root, l, g) => {
  EX.bindIDE(root, l);
  root.querySelectorAll('[data-sheet]').forEach(b => b.onclick = () => EX.openSheet(l, g, b.dataset.sheet === '1'));
  root.querySelectorAll('[data-print]').forEach(b => b.onclick = () => EX.print(b.dataset.print));
};
