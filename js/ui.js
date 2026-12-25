/* Интерфейстің ортақ бөліктері: иконкалар, хабарландыру, терезе, аватар, көмекші функциялар */
'use strict';
const ICONS = {
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 9.8V20h13V9.8"/><path d="M10 20v-5.5h4V20"/>',
  planet: '<circle cx="12" cy="12" r="5.5"/><path d="M6.8 14.2C3.6 16 1.9 17.7 2.4 18.6c.9 1.6 7.7-.9 13.4-4.3S23 7 22.1 5.4c-.5-.9-2.9-.5-6.1.9"/>',
  puzzle: '<path d="M9 4.5a2 2 0 0 1 4 0V6h4a1 1 0 0 1 1 1v3.5h1.3a2 2 0 0 1 0 4H18V19a1 1 0 0 1-1 1h-4v-1.3a2 2 0 0 0-4 0V20H5a1 1 0 0 1-1-1v-4.5h1.3a2 2 0 0 0 0-4H4V7a1 1 0 0 1 1-1h4z"/>',
  clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H2.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  flame: '<path d="M12 21c-4 0-6.5-2.7-6.5-6.2 0-3 2-4.8 3-7.3.5 1.5 1.2 2.3 2.2 2.8C10.5 7 12 4.5 14 3c0 3.5 4.5 6 4.5 11.3C18.5 18.3 16 21 12 21z"/>',
  bolt: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3.5c0 3 1.5 4.5 4 4.8M17 6h3.5c0 3-1.5 4.5-4 4.8M12 14v3.5M8 20.5h8M9.5 17.5h5v3h-5z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  redo: '<path d="M4 12a8 8 0 1 1 2.5 5.8"/><path d="M4 19v-4.5h4.5"/>',
  book: '<path d="M4 5.5C7 4 10 4.5 12 6c2-1.5 5-2 8-.5V19c-3-1.5-6-1-8 .5-2-1.5-5-2-8-.5zM12 6v13.5"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  shield: '<path d="M12 3 5 5.5V11c0 4.8 2.8 8 7 10 4.2-2 7-5.2 7-10V5.5z"/>',
  spark: '<path d="M12 3c.6 4.8 3.2 7.4 8 8-4.8.6-7.4 3.2-8 8-.6-4.8-3.2-7.4-8-8 4.8-.6 7.4-3.2 8-8zM19 16.5c.2 1.6 1 2.4 2.5 2.6-1.5.2-2.3 1-2.5 2.5-.2-1.5-1-2.3-2.5-2.5 1.5-.2 2.3-1 2.5-2.6z"/>',
  send: '<path d="M4 12 20.5 4 15 20.5l-3.5-7z"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
  left: '<path d="m14.5 5-7 7 7 7"/>', right: '<path d="m9.5 5 7 7-7 7"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  chip: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/><path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21"/>', blocks: '<rect x="4" y="4" width="11" height="4.6" rx="1.4"/><rect x="7.5" y="9.8" width="12.5" height="4.6" rx="1.4"/><rect x="4" y="15.6" width="9" height="4.6" rx="1.4"/>',
  braces: '<path d="M8.5 4C5 4 7.5 11 4 12c3.5 1 1 8 4.5 8M15.5 4c3.5 0 1 7 4.5 8-3.5 1-1 8-4.5 8M10.5 12h3"/>', radar: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 12l6-6"/>',
  flag: '<path d="M6 21V4M6 5c4-2.5 7 2 12 0v8c-5 2-8-2.5-12 0"/>', play: '<path d="M8 5v14l11-7z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6"/>', image: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4 3.5 2.5L16 12l4.5 4"/>',
  sound: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>', mute: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>'
};
const icon = (k, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k] || ''}</svg>`;

const qty = (n, w) => `${n} ${w}`;
const fmtTime = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const MONTHS = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'], WDAYS = ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб'];
const fmtDate = ts => { const d = new Date(ts); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };
const ago = ts => {
  if (!ts) return 'әлі болған жоқ';
  const m = Math.floor((Date.now() - ts) / 60000);
  if (m < 1) return 'жаңа ғана'; if (m < 60) return `${m} минут бұрын`;
  if (Store.day(new Date(ts)) === Store.day()) return 'бүгін';
  if (Store.day(new Date(ts)) === Store.shift(Store.day(), -1)) return 'кеше';
  return fmtDate(ts);
};
const bar = (pc, cls = '') => `<span class="pbar ${cls}" role="img" aria-label="${pc}%"><i style="width:${Math.max(0, Math.min(100, pc))}%"></i></span>`;

/* ---------- Аватарлар: Бит роботтың нұсқалары ---------- */
const AVATARS = [
  ['#EAF1FF', '#CFE0FF', '#4F8DF7', ''], ['#E4F8F1', '#C2EEDF', '#19B394', ''], ['#FFF3D6', '#FFE3A3', '#F2A33A', ''],
  ['#EFECFF', '#D9D2FF', '#7A6BEA', ''], ['#FFE9F0', '#FFD0DF', '#E8739B', ''], ['#FFECE7', '#FFD2C8', '#E9674F', ''],
  ['#EAF1FF', '#17233F', '#4F8DF7', 'glasses'], ['#E4F8F1', '#C2EEDF', '#19B394', 'cap'], ['#FFF3D6', '#FFE3A3', '#F2A33A', 'crown'],
  ['#EFECFF', '#D9D2FF', '#7A6BEA', 'phones'], ['#FFE9F0', '#FFD0DF', '#E8739B', 'ears'], ['#E6F6FC', '#BFE7F5', '#37A9D6', 'helmet']
];
const EXTRA = {
  glasses: '<path d="M30 48h24v9a10 10 0 0 1-24 0zM66 48h24v9a10 10 0 0 1-24 0zM54 50h12" fill="#fff" fill-opacity=".25" stroke="#FFC93C" stroke-width="4"/>',
  cap: '<path d="M26 30c4-18 64-18 68 0z" fill="#17233F"/><path d="M88 26h20c4 0 4 6 0 6H84z" fill="#17233F"/>',
  crown: '<path d="M34 26 30 4l16 11L60 0l14 15L90 4l-4 22z" fill="#FFC93C" stroke="#17233F" stroke-width="3.5" stroke-linejoin="round"/>',
  phones: '<path d="M16 58C12 6 108 6 104 58" fill="none" stroke="#17233F" stroke-width="7"/><rect x="7" y="50" width="16" height="26" rx="7" fill="#FFC93C" stroke="#17233F" stroke-width="3.5"/><rect x="97" y="50" width="16" height="26" rx="7" fill="#FFC93C" stroke="#17233F" stroke-width="3.5"/>',
  ears: '<path d="M24 34 26 6l22 18zM96 34 94 6 72 24z" fill="#E8739B" stroke="#17233F" stroke-width="3.5" stroke-linejoin="round"/>',
  helmet: '<circle cx="60" cy="58" r="52" fill="#fff" fill-opacity=".22" stroke="#17233F" stroke-width="3.5"/><path d="M26 34c6-9 14-14 24-16" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>'
};
function avatarSVG(i) {
  const [bg, face, main, ex] = AVATARS[i] || AVATARS[0], dark = face === '#17233F', eye = dark ? '#7FD4FF' : '#17233F';
  return `<svg viewBox="-6 -8 132 132" aria-hidden="true"><rect x="-6" y="-8" width="132" height="132" fill="${bg}"/>${ex && ex !== 'glasses' && ex !== 'phones' && ex !== 'helmet' ? '' : '<path d="M60 10v14" stroke="#17233F" stroke-width="4"/><circle cx="60" cy="8" r="6" fill="#FFC93C"/>'}
    <rect x="18" y="24" width="84" height="68" rx="26" fill="${main}" stroke="#17233F" stroke-width="3.5"/><rect x="27" y="36" width="66" height="45" rx="18" fill="${face}"/>
    <circle cx="44" cy="55" r="6.5" fill="${eye}"/><circle cx="76" cy="55" r="6.5" fill="${eye}"/><path d="M50 69q10 8 20 0" stroke="${eye}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M34 124c0-18 8-26 26-26s26 8 26 26z" fill="${main}" stroke="#17233F" stroke-width="3.5"/>${EXTRA[ex] || ''}</svg>`;
}
const avatar = (cls = '') => `<span class="ava ${cls} ${Store.has('gold') ? 'gold' : ''}">${avatarSVG(Store.s.profile.avatar)}</span>`;

/* ---------- Әлем планеталары ---------- */
const PL_ART = {
  comp: '<rect x="30" y="34" width="40" height="28" rx="4"/><path d="M50 62v8M40 71h20M38 44h14M38 52h22"/>',
  info: '<path d="M34 36v28M42 36h8v28h-8zM60 36v28M68 36v28M34 50"/>',
  algo: '<rect x="40" y="26" width="20" height="12" rx="6"/><path d="M50 38v7M50 45l13 8-13 8-13-8zM50 61v7"/><rect x="40" y="68" width="20" height="8" rx="2"/>',
  prog: '<path d="m40 38-12 12 12 12M60 38l12 12-12 12M54 34 46 66"/>',
  net: '<circle cx="50" cy="32" r="6"/><circle cx="32" cy="64" r="6"/><circle cx="68" cy="64" r="6"/><path d="m47 37-12 22M53 37l12 22M38 64h24"/>',
  sec: '<path d="M50 26 32 33v14c0 13 7 21 18 27 11-6 18-14 18-27V33zM42 49l6 6 11-12"/>',
  ai: '<path d="M32 38 50 30M32 38l18 12M32 38l18 32M32 62 50 30M32 62l18-12M32 62l18 8M50 30l18 20M50 50h18M50 70l18-20"/><circle cx="32" cy="38" r="4"/><circle cx="32" cy="62" r="4"/><circle cx="50" cy="30" r="4"/><circle cx="50" cy="50" r="4"/><circle cx="50" cy="70" r="4"/><circle cx="68" cy="50" r="4"/>'
};
function planetSVG(w, pc) {
  const C = 2 * Math.PI * 47;
  return `<svg class="wpl" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="${w.color}"/><path d="M50 10a40 40 0 0 1 0 80c16-10 24-24 24-40S66 20 50 10z" fill="${w.dark}" opacity=".45"/>
    <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${PL_ART[w.id]}</g>
    ${pc != null ? `<circle class="tr" cx="50" cy="50" r="47" fill="none" stroke-width="4"/>${pc ? `<circle class="pr" cx="50" cy="50" r="47" fill="none" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C * pc / 100} ${C}" transform="rotate(-90 50 50)"/>` : ''}` : ''}</svg>`;
}

/* ---------- Хабарландыру мен терезе ---------- */
const Toast = {
  show(html, cls = '', ms = 3600) {
    let box = document.querySelector('.toasts'); if (!box) { box = U.el('<div class="toasts" role="status" aria-live="polite"></div>'); document.body.appendChild(box); }
    const t = U.el(`<div class="toast ${cls}">${html}</div>`); box.appendChild(t);
    while (box.children.length > 3) box.firstElementChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 250); }, ms);
  },
  err(t) { this.show(`${icon('x')}<span>${U.esc(t)}</span>`, 'bad', 5000); },
  ok(t) { this.show(`${icon('check')}<span>${U.esc(t)}</span>`, 'good'); }
};
const Modal = {
  open(title, html, bind) {
    this.close();
    const back = document.activeElement;
    const m = U.el(`<div class="modal" role="dialog" aria-modal="true" aria-label="${U.esc(title)}"><div class="mwin"><div class="mh1"><h2>${U.esc(title)}</h2><button class="ibtn" type="button" data-x aria-label="Жабу">${icon('x')}</button></div><div class="mbody">${html}</div></div></div>`);
    document.body.appendChild(m); document.body.classList.add('noscroll'); this.m = m; this.back = back;
    m.querySelector('[data-x]').onclick = () => this.close();
    m.addEventListener('mousedown', e => { if (e.target === m) this.close(); });
    this.key = e => {
      if (e.key === 'Escape') this.close();
      if (e.key === 'Tab') { const f = [...m.querySelectorAll('button:not([disabled]),input,select,textarea,a[href]')]; if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    };
    document.addEventListener('keydown', this.key);
    if (bind) bind(m);
    const f = m.querySelector('[autofocus]') || m.querySelector('[data-x]'); f.focus();
    return m;
  },
  close() { if (!this.m) return; document.removeEventListener('keydown', this.key); this.m.remove(); this.m = null; document.body.classList.remove('noscroll'); if (this.back && this.back.isConnected) this.back.focus({ preventScroll: true }); }
};

/* Қатені ұстау: бет ақ болып қалмай, түсінікті хабарлама шығады */
let lastErr = 0;
window.addEventListener('error', e => { if (!e.error || Date.now() - lastErr < 8000) return; lastErr = Date.now(); Toast.err('Бірдеңе дұрыс болмады. Бетті жаңарт: прогресің сақталған.'); });
window.addEventListener('unhandledrejection', e => { console.error(e.reason); });

Store.on((type, d) => {
  if (type === 'level') Toast.show(`${icon('bolt')}<span><b>${d.n}-деңгей!</b> ${d.unlocks.length ? 'Ашылды: ' + U.esc(d.unlocks.map(u => u.t).join('; ')) : 'Осылай жалғастыр!'}</span>`, 'gold', 6000);
  if (type === 'ach') Toast.show(`${icon('trophy')}<span><b>Жетістік:</b> ${U.esc(d.t)}</span>`, 'gold', 6000);
  if (type === 'daily') Toast.show(`${icon('check')}<span><b>Күнделікті тапсырма орындалды:</b> ${U.esc(d.t)}. +${Store.XP.daily} XP</span>`, 'good', 4500);
  if (type === 'dailyAll') Toast.show(`${icon('flame')}<span>Күннің барлық тапсырмасы орындалды! +${Store.XP.dailyAll} XP</span>`, 'gold', 5000);
  if (type === 'week') Toast.show(`${icon('flag')}<span><b>Апталық мақсат орындалды:</b> ${U.esc(d.t)}. +${d.xp} XP</span>`, 'gold', 6000);
  if (type === 'lesson') Toast.show(`${icon('check')}<span><b>Сабақ толық аяқталды!</b>${d.xp ? ` +${d.xp} XP` : ''}</span>`, 'gold', 5000);
  if (type === 'nosave') Toast.err('Браузер прогресті сақтауға мүмкіндік бермей тұр. Инкогнито режимі қосулы емес пе және бос орын бар ма, тексер.');
});
