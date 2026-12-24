/* Сайтты шығарар алдында іске қосылады: node tools/build.mjs
   1) data/index.js — сабақтар тізімі (бірінші ашылғанда тек осы жүктеледі);
   2) data/search.js — іздеуге арналған сипаттамалар;
   3) js/files.js және index.html — әр файлдың нұсқасы, сонда браузер тек өзгерген файлды қайта жүктейді.
   node tools/build.mjs --check — ештеңе жазбай, бәрі жаңа ма, соны тексереді. */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const root = fileURLToPath(new URL('../', import.meta.url)), rd = f => readFileSync(root + f, 'utf8'), check = process.argv.includes('--check'), stale = [];
const write = (f, s) => { let old = ''; try { old = rd(f); } catch (e) { } if (old === s) return; if (check) stale.push(f); else { writeFileSync(root + f, s); console.log('жаңарды:', f); } };

const win = {}; win.window = win; vm.createContext(win);
for (let g = 5; g <= 11; g++) vm.runInContext(rd(`data/g${g}.js`), win);
const C = win.COURSE.slice().sort((a, b) => a.n - b.n);
write('data/index.js', `/* Автоматты жасалған (tools/build.mjs). Сабақты data/g5.js … g11.js файлдарында өзгерт */\nwindow.COURSE_IX=${JSON.stringify(C.map(g => [g.n, g.sections.map(([t, L]) => [t, L.map(l => [l.t, l.g])])]))};\n`);
write('data/search.js', `/* Автоматты жасалған (tools/build.mjs) */\nwindow.LESSON_S=${JSON.stringify(C.flatMap(g => g.sections.flatMap(s => s[1].map(l => l.s))))};\n`);

const ver = {}, hash = s => createHash('sha1').update(s).digest('hex').slice(0, 8);
for (const d of ['js', 'data', 'assets']) for (const f of readdirSync(root + d)) if (/\.(js|css)$/.test(f) && f !== 'files.js') ver[`${d}/${f}`] = hash(check && stale.includes(`${d}/${f}`) ? '' : readFileSync(root + `${d}/${f}`));
const html = rd('index.html'), direct = [...html.matchAll(/(?:src|href)="((?:js|data|assets)\/[\w-]+\.(?:js|css))/g)].map(m => m[1]);
write('js/files.js', `/* Автоматты жасалған (tools/build.mjs): қажет кезде жүктелетін файлдардың нұсқасы */\nwindow.IA_FILES=${JSON.stringify(Object.fromEntries(Object.entries(ver).filter(([k]) => !direct.includes(k)).sort()))};\n`);
ver['js/files.js'] = hash(rd('js/files.js'));
write('index.html', html.replace(/((?:src|href)=")((?:js|data|assets)\/[\w-]+\.(?:js|css))(?:\?v=\w*)?"/g, (_, a, f) => { if (!ver[f]) throw new Error('файл жоқ: ' + f); return `${a}${f}?v=${ver[f]}"`; }));
if (stale.length) { console.error('Ескірген: ' + stale.join(', ') + '. Мынаны іске қос: node tools/build.mjs'); process.exit(1); }
