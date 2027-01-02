/* THE MEMORY GAMES. One engine, five games for the same verse: learn.js, practice.js, water.js, dove.js and lamp.js say which rounds are played and how they look.
   Nothing leaves the phone: the days played, the best times and how well each verse is known stay in this browser. */
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)], wait = ms => new Promise(r => setTimeout(r, ms));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, root = $('#phone');
const mixed = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };

/* ---------- what the phone remembers ---------- */
let KEEP = { days: [], v: {}, own: [], last: '', sound: true }; try { KEEP = { ...KEEP, ...JSON.parse(localStorage.getItem('memorize') || '{}') } } catch (e) {}
if (!Array.isArray(KEEP.days)) KEEP.days = []; if (!Array.isArray(KEEP.own)) KEEP.own = []; if (!KEEP.v || typeof KEEP.v !== 'object') KEEP.v = {};
const keep = () => { try { localStorage.setItem('memorize', JSON.stringify(KEEP)) } catch (e) {} };
const stamp = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, ago = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d };
/* days in a row, up to today or yesterday (today still counts as open) */
const streak = () => { let n = 0, i = KEEP.days.includes(stamp(ago(0))) ? 0 : 1; while (KEEP.days.includes(stamp(ago(i)))) { n++; i++ } return n };
/* the games in the order they lead from one to the next: learn.js, practice.js, water.js, dove.js, lamp.js */
const ORDER = Object.keys(GAME).map(Number).sort((a, b) => a - b), EACH = 100 / ORDER.length, next = n => ORDER[ORDER.indexOf(n) + 1];
/* how well a verse is known, 0 to 100, for each language on its own: every game counts the same, with its best result */
const result = (v, n) => KEEP.v[v.id]?.[lang]?.[n], clean = (v, n) => Math.min(1, Math.max(0, +result(v, n)?.a || 0)), known = v => Math.floor(ORDER.reduce((s, n) => s + EACH * clean(v, n), 0) + 1e-9);
const stepOf = v => ORDER.find(n => !result(v, n)) || ORDER.find(n => clean(v, n) < 1) || ORDER[ORDER.length - 1];
const clock = s => s < 60 ? `${s} s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/* ---------- words ---------- */
const NAMES = new Set('Dios Jehová Cristo Jesús Señor Hijo Padre Espíritu Santo Jesucristo Israel Jacob Jerusalem Judá Sión David Salomón Moisés Abram Josaphat Ezechîas Jeshurun Egipto Egipcios Asiria JAH Altísimo Omnipotente Consolador Redentor Criador Formador Hacedor Poderoso Escrituras Abba God LORD Lord Christ Jesus Son Father Spirit I O GOD JEHOVAH Judah Zion Solomon Moses Jehoshaphat Hezekiah Jesurun Egypt Egyptians Assyria Almighty Comforter Holy Ghost High God’s Father’s LORD’S God-ward Pablo Pedro Simón Juan Judas María Marta José Josué Abraham Isaac Saúl Saulo Samuel Elías Daniel Ephraim Faraón Pilato Felipe Satanás Selah Paul Peter Simon John Mary Martha Joseph Joshua Saul Pilate Philip Pharaoh Satan Aarón Aaron Samsón Samson JEHOVÁ Lázaro Lazarus Zaqueo Zacchæus Zacchaeus Nicodemo Nicodemus Gedeón Gideon Jonás Jonah Jonas Zacarías Zacharias Zechariah Gabriel Miguel Michael Mateo Matthew Marcos Lucas Luke Bernabé Barnabas Tomás Thomas Andrés Andrew Jacobo James Timoteo Timothy Tito Titus Silas Esteban Stephen Cornelio Cornelius Herodes Herod César Cæsar Caesar Elisabet Elisabeth Ana Anna Hannah Ruth Ester Esther Débora Deborah Rebeca Rebekah Raquel Rachel Sara Sarah Eva Eve Adam Adán Caín Cain Abel Enoch Henoch Jeremías Jeremiah Isaías Isaiah Ezequiel Ezekiel Eliseo Elisha Nehemías Nehemiah Esdras Ezra Job Nathán Nathan Jonathán Jonathan Absalom Goliath Babilonia Babylon Nínive Nineveh Belén Bethlehem Nazaret Nazareth Galilea Galilee Jordán Jordan Samaria Canaán Canaan Líbano Lebanon Roma Rome Emmanuel Immanuel Mesías Messiah Messias Rubén Reuben Benjamín Benjamin Joab Moab Noé Noah Esaú Esau'.split(' '));
const flat = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const same = (a, b) => a.toLowerCase() === b.toLowerCase();
const PRE = /^[^\p{L}\p{N}]+/u, POST = /[^\p{L}\p{N}]+$/u;
/* a unit is what one tap fills: one word, or a few words that stand together in a long verse. {pre: '¿', text, post: ','} */
function cut(text, max = 99, top = 3) {
  const words = text.split(/\s+/), size = Math.min(top, Math.max(1, Math.ceil(words.length / max))), out = []; let ph = [];
  const flush = () => { const n = Math.max(1, Math.round(ph.length / size)); let i = 0; for (let k = 0; k < n; k++) { const m = Math.ceil((ph.length - i) / (n - k)); out.push(ph.slice(i, i + m).join(' ')); i += m } ph = [] };
  for (const w of words) { ph.push(w); if (/[.,;:?!]["”’)]*$/.test(w)) flush() } if (ph.length) flush();
  let first = true;   /* the first word of a sentence goes on its button in small letters, unless it is a name */
  return out.map((s, i) => { const pre = (s.match(PRE) || [''])[0], post = (s.match(POST) || [''])[0], t = s.slice(pre.length, s.length - post.length), tile = t.split(' ').map(w => { const small = first && !NAMES.has(w.replace(POST, '')); first = /[.:?!]["”’)]*$/.test(w); return small ? w.toLowerCase() : w }).join(' '); if (/[.:?!]/.test(post)) first = true; return { i, pre, post, text: t, tile } });
}

/* ---------- sound: soft plucked notes that climb with the verse ---------- */
const SOUND = (() => {
  let a, out; const wake = () => { if (!KEEP.sound) return false; if (!a) { try { a = new (window.AudioContext || window.webkitAudioContext)(); out = a.createGain(); out.gain.value = .5; out.connect(a.destination) } catch (e) { return false } } if (a.state !== 'running') a.resume?.().catch?.(() => {}); return true };
  const note = (f, at = 0, len = .5, vol = .22, type = 'triangle') => { const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .05) };
  const P = [0, 2, 4, 7, 9], hz = n => 293.66 * 2 ** ((P[n % 5] + 12 * Math.floor(n / 5)) / 12), safe = f => (...x) => { try { if (wake()) f(...x) } catch (e) {} };
  /* breath: a wing, a splash */
  let air; const hush = (f0, f1, len, vol) => { if (!air) { air = a.createBuffer(1, a.sampleRate * .5, a.sampleRate); const d = air.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 } const t = a.currentTime, s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = air; b.type = 'bandpass'; b.Q.value = .9; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + len * .25); g.gain.exponentialRampToValueAtTime(.0006, t + len); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .2); s.stop(t + len + .02) };
  return { wake: safe(() => {}), flap: safe(() => hush(520, 210, .17, .34)), splash: safe(() => hush(1500, 420, .30, .26)), gust: safe(() => hush(420, 900, .48, .30)), boom: safe((v = .6) => { hush(150, 52, .49, .9 * v); note(58, 0, .9, .20 * v, 'sine') }), hit: safe(() => { hush(900, 160, .16, .5); note(110, 0, .2, .2, 'sine') }), ting: safe(() => [7, 9].forEach((n, i) => note(hz(n), i * .07, .6, .12))), cry: safe(() => { const t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(1750, t); o.frequency.exponentialRampToValueAtTime(1180, t + .34); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.045, t + .04); g.gain.exponentialRampToValueAtTime(.0006, t + .38); o.connect(g).connect(out); o.start(t); o.stop(t + .4) }), right: safe(n => { note(hz(n % 11), 0, .55); note(hz(n % 11) * 2, .01, .3, .06, 'sine') }), wrong: safe(() => { note(146, 0, .22, .16, 'sine'); note(138, .07, .25, .12, 'sine') }), round: safe(() => [0, 2, 4].forEach((n, i) => note(hz(n + 3), i * .09, .8, .16))), end: safe(() => [0, 2, 3, 5, 7, 10].forEach((n, i) => note(hz(n), i * .11, 1.6, .17))) };
})();

/* ---------- the phone ---------- */
let lang = 'es', now = null, DAILY = [], run = 0, loop = 0;
/* the verses: the church's list (verses.js), the one of the day (daily.json) and the ones the person brought from the Bible. The English reference is the name of a verse, or both where the two Bibles count differently: 1 Reyes 22:43 and 22:44 are one verse in English */
const named = x => { const r = x.r.map(t => t.replace(/^(Salmo|Psalm)s /, '$1 ')); const at = t => t.slice(t.lastIndexOf(' ')); return VERSES.find(v => v.id === r[1]) || { id: at(r[0]) === at(r[1]) ? r[1] : r.join(' = '), r, es: x.es, en: x.en } };
VERSES.forEach(v => v.id = v.r[1]);
const whole = x => x && Array.isArray(x.r) && x.r.length === 2 && x.r.every(t => /^.+ \d+:\d+(-\d+)?$/.test(t)) && [x.es, x.en].every(t => typeof t === 'string' && t.trim());
KEEP.own = KEEP.own.filter(whole).map(named).filter(v => !VERSES.includes(v));
/* the same verse that the site shows today: number of the day in the year */
const today = () => { const d = new Date(), x = DAILY[Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 1)) / 864e5)]; return whole(x) ? named(x) : null };
/* a verse that is not in the church's list stays in the person's own */
const adopt = v => { if (!VERSES.includes(v) && !KEEP.own.some(x => x.id === v.id)) KEEP.own = [v, ...KEEP.own].slice(0, 500) };
const all = () => { const t = today(), a = [...KEEP.own, ...VERSES]; return t && !a.some(v => v.id === t.id) ? [t, ...a] : a }, find = id => all().find(v => v.id === id);
/* the next one that is not known yet */
const after = v => { const a = [...KEEP.own, ...VERSES], i = a.findIndex(x => x.id === v?.id), rest = [...a.slice(i + 1), ...a.slice(0, Math.max(0, i))]; return rest.find(x => known(x) < 100) || rest[0] };
const ref = v => T(v.r[0], v.r[1]);
const week = () => { const L = { es: 'DLMMJVS', en: 'SMTWTFS' }; return `<ol class="week" aria-hidden="true">${[6, 5, 4, 3, 2, 1, 0].map(n => { const d = ago(n), on = KEEP.days.includes(stamp(d)); return `<li class="${on ? 'on' : ''}${n ? '' : ' now'}"><i>${on ? I.ok : ''}</i>${T(L.es[d.getDay()], L.en[d.getDay()])}</li>` }).join('')}</ol>` };
const days = n => T(n === 1 ? 'Racha: 1 día' : `${n} días seguidos`, n === 1 ? 'Streak: 1 day' : `${n} days in a row`);

/* The look of each game is written with rules inside rules, and & for the game itself. iPhones before iOS 16.5 can't read that, so the rules are taken apart here */
const plain = (css, at) => {
  const parts = (t, by) => { const out = []; let d = 0, q = '', from = 0; for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === q && t[i - 1] !== '\\') q = '' } else if (x === '"' || x === "'") q = x; else if (/[({[]/.test(x)) d++; else if (/[)}\]]/.test(x)) { d--; if (by === ';' && x === '}' && !d) { out.push(t.slice(from, i + 1)); from = i + 1 } } else if (x === by && !d) { out.push(t.slice(from, i)); from = i + 1 } } return [...out, t.slice(from)].map(x => x.trim()).filter(Boolean) };
  let out = '', own = ''; const flush = () => { if (own) out += `${at.join(',')}{${own}}\n`; own = '' }; at = [].concat(at);
  for (const p of parts(css.replace(/\/\*[^]*?\*\//g, ''), ';')) { const i = p.indexOf('{'); if (!p.endsWith('}')) { own += p + ';'; continue } flush(); const head = p.slice(0, i).trim(), body = p.slice(i + 1, -1); out += head[0] === '@' ? `${head}{${plain(body, at)}}\n` : plain(body, parts(head, ',').flatMap(s => at.map(a => s.includes('&') ? s.replace(/&/g, a) : `${a} ${s}`))) } flush(); return out
};

/* the letters of this language are ready: only then is the size of a verse right */
const letters0 = l => Promise.all([500, 600, 700, 800].map(w => document.fonts?.load(`${w} 24px "${l === 'es' ? 'Alegreya' : 'Alegreya Sans'}"`))).catch(() => {});
function open(n, v, l) {
  stand('game'); if (l) lang = l; const G = GAME[n], my = ++run; KEEP.last = v.id; keep(); cancelAnimationFrame(loop);
  document.documentElement.lang = lang; $('#look').textContent = `${G.top || ''}\n${plain(G.css || '', '.g' + n)}`; document.body.dataset.tone = G.tone || 'dark';
  root.innerHTML = `<div class="g g${n}" data-stage="read"><div class="scene" aria-hidden="true"></div>
    <header class="top"><button type="button" class="ring" data-do="verses">${I.list}<span class="sr">${T('Elegir versículo', 'Choose a verse')}</span></button><b class="ref">${T('Memoriza', 'Memorize')}</b><button type="button" class="ring snd" data-do="sound" aria-pressed="${KEEP.sound}">${KEEP.sound ? I.on : I.off}<span class="sr">${T('Sonido', 'Sound')}</span></button><button type="button" class="ring" data-do="lang" aria-label="${lang === 'es' ? 'English' : 'Español'}">${lang === 'es' ? 'EN' : 'ES'}</button><button type="button" class="ring" data-do="quit">${I.x}<span class="sr">${T('Cerrar', 'Close')}</span></button></header>
    <div class="steps" aria-hidden="true">${G.rounds.map(() => '<i></i>').join('')}</div>
    <main class="board">${citeOf(v)}<p class="verse" lang="${lang}"></p></main>
    <footer class="tray"><div class="say"><p class="tip" role="status"></p><button type="button" class="peek" data-do="peek" hidden>${I.eye}${T('Ver', 'Peek')}</button></div><div class="hand"></div></footer></div>`;
  const el = root.firstElementChild, c = now = {
    n, G, v, el, lang, calm, text: v[lang], board: $('.board', el), verse: $('.verse', el), hand: $('.hand', el), tipEl: $('.tip', el), round: 0, hits: 0, miss: 0, clean: 0, asked: 0, t0: 0, alive: () => my === run,
    tip: (es, en) => { c.tipEl.innerHTML = T(es, en) }, set: (k, x) => el.style.setProperty(k, x),
    /* the verse on the board: every unit is .u > .w ; hidden ones are .off, the one to find is .now, found ones .got */
    paint(U, off = () => false) { c.U = U; c.verse.innerHTML = U.map(u => `<span class="u${off(u) ? ' off' : ''}" data-i="${u.i}" style="--i:${u.i}">${u.pre ? `<span class="pu">${u.pre}</span>` : ''}<span class="w"${off(u) ? ' aria-hidden="true"' : ''}>${u.text}</span>${u.post ? `<span class="pu">${u.post}</span>` : ''}</span>`).join(' '); c.fit() },
    u: i => $(`.u[data-i="${i}"]`, c.board), cite: $('.cite', el),
    /* the largest letters that fit the board */
    fit() { const b = c.board, p = c.verse; if (!p.isConnected || G.fit === false) return; const room = b.clientHeight - parseFloat(getComputedStyle(b).paddingTop) - parseFloat(getComputedStyle(b).paddingBottom) - (c.cite ? c.cite.offsetHeight + 4 : 0), [lo, hi] = G.size || [19, 36]; let z = hi; for (; z > lo; z -= 1) { p.style.fontSize = z + 'px'; if (p.offsetHeight <= room && p.scrollWidth <= p.clientWidth + 1) break } p.style.fontSize = z + 'px' },
    /* the pieces to tap always fit: smaller letters first, then a taller tray */
    pack() { const h = c.hand, b = $('.bank', h); if (!b) return; h.style.height = ''; let z = 21; b.style.removeProperty('--ts'); b.classList.remove('half'); const over = () => h.scrollHeight > h.clientHeight + 1; for (; z > 17 && over(); z--) b.style.setProperty('--ts', z - 1 + 'px'); if (over() && b.classList.contains('pieces')) b.classList.add('half'); if (over()) { h.style.height = Math.min(h.scrollHeight, el.clientHeight * .52) + 'px' } h.classList.toggle('long', over()); c.fit() },
    point(i) { $$('.u.now', c.board).forEach(x => x.classList.remove('now')); const x = i == null ? null : c.u(i); if (x) { x.classList.add('now'); const r = x.getBoundingClientRect(), b = c.board.getBoundingClientRect(); if (r.bottom > b.bottom - 8 || r.top < b.top) c.board.scrollBy({ top: r.top - b.top - b.height * .5, behavior: calm ? 'auto' : 'smooth' }) } },
    /* a right answer: the word goes from the finger to its place */
    right(i, from) { if (!c.t0) c.t0 = Date.now(); c.hits++; if (!c.slip && !c.spoilt) c.clean++; c.asked++; c.slip = 0; c.peeking = 0; const x = c.u(i); SOUND.right(c.k++); if (x) { x.classList.remove('off', 'now', 'shown'); x.classList.add('got'); $('.w', x).removeAttribute('aria-hidden'); if (from && !calm && !G.nofly) fly(from, x) } c.step(); c.fx.right?.({ i, x, c }) },
    wrong(t) { if (!c.t0) c.t0 = Date.now(); c.miss++; c.slip++; SOUND.wrong(); if (t) { t.classList.remove('no'); void t.offsetWidth; t.classList.add('no') } c.fx.wrong?.({ t, c }) },
    /* the eye: this word shows for a moment */
    look(x) { x.classList.add('shown'); c.slip++; clearTimeout(c.pt); c.pt = setTimeout(() => x.classList.remove('shown'), 1300) },
    /* how far the whole game is, 0 to 1: --p on the phone */
    step() { c.p = Math.min(1, (c.round + (c.part = Math.min(1, (c.part || 0) + (c.share || 1) / (c.of || 1)))) / G.rounds.length); c.set('--p', c.p.toFixed(4)); c.steps() }, steps() { $$('.steps i', el).forEach((s, i) => s.style.setProperty('--f', i < c.round ? 1 : i === c.round ? c.part || 0 : 0)) },
    begin(of, share) { c.of = of; c.share = share || 1 - (c.part || 0); c.k = 0; c.slip = 0; c.spoilt = false; c.steps() }, peek: null, k: 0, slip: 0, p: 0, part: 0, fx: {}
  };
  c.canvas = () => { const cv = document.createElement('canvas'), o = { cv, g: cv.getContext('2d'), w: 0, h: 0 }; $('.scene', el).append(cv); o.size = () => { const d = Math.min(2, devicePixelRatio || 1), b = el.getBoundingClientRect(); o.w = b.width; o.h = b.height; cv.width = Math.round(o.w * d); cv.height = Math.round(o.h * d); o.g.setTransform(d, 0, 0, d, 0, 0) }; o.size(); c.sized = (c.sized || []).concat(o.size); return o };
  c.set('--p', 0); c.set('--n', G.rounds.length); c.paint(cut(c.text, G.rounds[0].do === 'blanks' ? 14 : 99, 3));
  c.tip('Léelo con su cita: libro, capítulo y versículo.', 'Read it with its reference: book, chapter and verse.');
  const s = streak(); c.hand.innerHTML = `<div class="start">${week()}${s ? `<p class="str">${days(s)}</p>` : ''}<button type="button" class="gold" data-do="start">${T('Ya lo leí, a jugar', 'I read it, let’s play')}</button></div>`;
  c.fx = G.scene ? G.scene(el, c) || {} : {}; c.fit();
  letters0(lang).then(() => c.alive() && c.fit());
  let last = 0, under = false; const tick = t => { if (!c.alive()) return; const s = !!$('.sheet.on'); if (calm || !s || !under) c.fx.tick?.(t / 1000, Math.min(.05, (t - last) / 1000 || .016)); under = s; last = t; if (!calm) loop = requestAnimationFrame(tick) }; if (c.fx.tick) { c.redraw = () => calm && tick(performance.now()); loop = requestAnimationFrame(tick) }
  document.title = (lang === 'es' ? 'Memoriza: ' : 'Memorize: ') + v.r[lang === 'es' ? 0 : 1];
}
function fly(from, to) {
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(); if (!a.width || !b.width) return; const f = document.createElement('span'); f.className = 'fly'; f.textContent = from.textContent; f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`; root.firstElementChild.append(f);
  to.classList.add('land'); const done = () => { f.remove(); to.classList.remove('land') }; const an = f.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.82)`, opacity: .9 }], { duration: 230, easing: 'cubic-bezier(.3,.7,.3,1)' }); an.onfinish = done; an.oncancel = done; setTimeout(done, 400);
}

/* ---------- the rounds. Each one is played on the same board and ends when the verse is whole ---------- */
/* keys answer when the finger comes down. A hasty second tap on the same key, or one on keys that have only just appeared, is not an answer */
const calmly = () => { let born = Date.now(), last = '', at = 0; return { fresh() { born = Date.now() }, ok(x, want) { const t = Date.now(); if (t - born < 350 || x !== want && x === last && t - at < 350) return false; last = x; at = t; return true } } };
const ROUND = {
  /* words are missing, tap them back in, in order. share: how many go (0 to 1) */
  blanks(c, { share = .5 }) {
    const U = cut(c.text, 14, 3), n = Math.max(2, Math.min(U.length, Math.round(U.length * share))), big = mixed(U).sort((a, b) => share < .4 ? (b.text.length > 3) - (a.text.length > 3) : 0), off = new Set(big.slice(0, n).map(u => u.i)), L = U.filter(u => off.has(u.i));
    if (!$('.u', c.verse) || c.U.length !== U.length) c.paint(U); c.begin(L.length);
    return new Promise(async done => {
      c.hand.innerHTML = '<div class="bank"></div>'; $$('.u', c.verse).forEach(x => x.classList.remove('got')); await wait(calm ? 0 : 350); if (!c.alive()) return;
      L.forEach((u, k) => setTimeout(() => { const x = c.u(u.i); if (c.alive() && x && !x.classList.contains('got')) { x.classList.add('off'); $('.w', x).setAttribute('aria-hidden', 'true') } }, calm ? 0 : k * 45)); await wait(calm ? 30 : L.length * 45 + 200); if (!c.alive()) return;
      let k = 0, next = 0; const bank = $('.bank', c.hand), slots = Math.min(6, Math.max(4, L.length)), spare = mixed(U.filter(u => !off.has(u.i)));
      const fill = () => next < L.length ? L[next++].tile : spare.length && k > L.length - 4 ? spare.pop().tile : ''; const put = (b, s) => { b.textContent = s; b.disabled = !s; b.classList.toggle('none', !s); b.classList.remove('no', 'dim', 'hint') };
      const first = mixed(Array.from({ length: slots }, () => fill())); while (first.filter(Boolean).length < Math.min(slots, 4) && spare.length) first[first.indexOf('')] = spare.pop().tile;
      bank.innerHTML = first.map(() => '<button type="button" class="tile"></button>').join(''); const B = $$('.tile', bank); B.forEach((b, i) => { b.style.setProperty('--i', i); put(b, first[i]) }); c.pack();
      const aim = () => { c.want = L[k]?.tile; c.point(k < L.length ? L[k].i : null) }; aim();
      c.peek = () => c.look(c.u(L[k].i));
      bank.onclick = e => { const b = e.target.closest('.tile'); if (!b || b.disabled || k >= L.length || b.classList.contains('dim') || Date.now() - (b.at || 0) < 260) return;   /* a double tap must not count as the next word */ const u = L[k];
        if (same(b.textContent, u.tile)) { c.right(u.i, b); k++; B.forEach(x => x.classList.remove('dim', 'hint', 'no')); put(b, fill()); b.at = Date.now(); if (c.hand.scrollHeight > c.hand.clientHeight + 1) c.pack(); if (b.textContent) { b.classList.remove('new'); void b.offsetWidth; b.classList.add('new') } aim(); if (k >= L.length) { c.peek = null; done() } }
        else { c.wrong(b); setTimeout(() => b.classList.contains('no') && b.classList.add('dim'), 380); if (c.slip >= 2) B.find(x => same(x.textContent, u.tile))?.classList.add('hint') } };
    });
  },
  /* only the first letter of every word, on a few big keys */
  letters(c) {
    const U = cut(c.text, 1e4), L = U.map(u => flat(u.text)[0]); c.paint(U, () => true); c.begin(U.length); $$('.u', c.verse).forEach(x => x.classList.add('ahead'));
    return new Promise(done => {
      const some = [...new Set(L)], more = mixed('abcdefhilmnoprstv'.split('').filter(x => !some.includes(x))); while (some.length < 8) some.push(more.pop()); if (some.length % 2 && some.length > 8) some.push(more.pop()); some.sort();
      c.hand.innerHTML = `<div class="keys" style="--c:${some.length <= 8 ? 4 : some.length <= 10 ? 5 : some.length <= 12 ? 6 : some.length <= 15 ? 5 : some.length <= 18 ? 6 : 7}"><div>${some.map(x => `<button type="button" class="key" data-k="${x}">${x.toUpperCase()}</button>`).join('')}</div></div>`;
      let k = 0; const once = calmly(), key = x => $(`.key[data-k="${x}"]`, c.hand), aim = () => { c.want = L[k]; c.point(k < U.length ? k : null); c.u(k)?.classList.remove('ahead') }; aim();
      c.peek = () => c.look(c.u(k));
      const hit = (x, b) => { if (k >= U.length || !c.alive()) return; if (x === L[k]) { $$('.key.hint', c.hand).forEach(y => y.classList.remove('hint')); c.right(k, null); if (b) { b.classList.remove('yes'); void b.offsetWidth; b.classList.add('yes') } k++; aim(); if (k >= U.length) { c.peek = c.type = null; done() } } else { c.wrong(b); const w = c.u(k); w.classList.remove('no'); void w.offsetWidth; w.classList.add('no'); if (c.slip >= 2) key(L[k])?.classList.add('hint') } };
      c.type = x => hit(x, key(x)); c.hand.firstElementChild.onpointerdown = e => { const b = e.target.closest('.key'); if (b) { e.preventDefault(); if (once.ok(b.dataset.k, L[k])) hit(b.dataset.k, b) } }; c.hand.firstElementChild.onclick = e => { const b = e.target.closest('.key'); if (b && e.detail === 0) hit(b.dataset.k, b) };
    });
  },
  /* the verse in pieces, tap them in order. lives: wrong taps before the verse is shown once more */
  order(c, { lives = 3, pieces = 8 }) {
    const U = cut(c.text, pieces, 6), from = c.part || 0;
    /* a verse of many short parts would not fit on a small phone: the two shortest neighbours become one */
    const join = () => { let b = 0; for (let i = 1; i < U.length - 1; i++) if ((U[i].text + U[i + 1].text).length < (U[b].text + U[b + 1].text).length) b = i; const [x, y] = [U[b], U[b + 1]], link = x.post + ' ' + y.pre; U.splice(b, 2, { pre: x.pre, post: y.post, text: x.text + link + y.text, tile: x.tile + link + y.tile }); U.forEach((u, i) => u.i = i) };
    while (U.length > 12) join();
    const play = (done, again) => {
      c.part = from;
      c.paint(U, () => true); $$('.u', c.verse).forEach(x => x.classList.add('ahead')); c.begin(U.length); c.spoilt = !!again; let left = lives, k = 0, mix = mixed(U); for (let i = 0; i < 9 && mix.every((u, i) => u.i === i); i++) mix = mixed(U);
      c.hand.innerHTML = `<div class="lives" role="img" aria-label="${lang === 'es' ? 'Intentos' : 'Tries left'}: ${lives}">${'<i></i>'.repeat(lives)}</div><div class="bank pieces">${mix.map((u, i) => `<button type="button" class="tile" style="--i:${i}">${u.tile}</button>`).join('')}</div>`; const B = $$('.tile', c.hand); c.pack(); if (c.hand.scrollHeight > c.hand.clientHeight + 1 && U.length > 5) { join(); return play(done, again) }
      const aim = () => { c.want = U[k]?.tile; c.point(k < U.length ? k : null); c.u(k)?.classList.remove('ahead') }; aim(); c.fx.lives?.(left);
      c.peek = () => c.look(c.u(k));
      $('.bank', c.hand).onclick = async e => { const b = e.target.closest('.tile'); if (!b || b.disabled || k >= U.length || left < 1) return;
        if (same(b.textContent, U[k].tile)) { c.right(k, b); b.disabled = true; b.classList.add('used'); B.forEach(x => x.classList.remove('hint')); k++; aim(); if (k >= U.length) { c.peek = null; done() } }
        else { c.wrong(b); left--; $$('.lives i', c.hand)[left]?.classList.add('out'); $('.lives', c.hand).setAttribute('aria-label', `${lang === 'es' ? 'Intentos' : 'Tries left'}: ${left}`); c.fx.lives?.(left); if (c.slip >= 2) B.find(x => !x.disabled && same(x.textContent, U[k].tile))?.classList.add('hint');
          if (!left) { c.peek = null; $('.peek', c.el).hidden = true; c.tip('Míralo una vez más y vuelve a empezar.', 'Look at it once more, then start again.'); await wait(500); if (!c.alive()) return; c.hand.style.height = ''; c.hand.classList.remove('long'); c.hand.innerHTML = `<button type="button" class="gold" data-go>${T('Listo', 'Ready')}</button>`; c.paint(U); $('[data-go]', c.hand).onclick = () => { $('.peek', c.el).hidden = c.r?.peek === false; c.tip(...(c.r?.say || SAY.order())); play(done, true) } } } };
    }; return new Promise(done => play(done));
  }
};
/* ---------- where it is written: book, chapter and verse are part of the game ---------- */
const spot = v => { const m = /^(.+) (\d+):([\d-]+)$/.exec(v.r[lang === 'es' ? 0 : 1]), at = BOOKS.find(b => b[lang === 'es' ? 0 : 1] === m[1]) || BOOKS[18]; return { b: m[1], c: m[2], v: m[3], at } };
const citeOf = v => { const s = spot(v), u = (i, t) => `<span class="u" data-i="${i}"><span class="w">${t}</span></span>`; return `<p class="cite" lang="${lang}">${u('b', s.b)} ${u('c', s.c)}<span class="pu">:</span>${u('v', s.v)}</p>` };
/* a long name ('1 Thessalonians') stays on its button: smaller letters on all of them */
const slim = (bank, B) => { const wide = b => { const r = document.createRange(), s = getComputedStyle(b); r.selectNodeContents(b); return r.getBoundingClientRect().width > b.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) + 1 }; for (let z = Math.ceil(parseFloat(getComputedStyle(B[0]).fontSize)); z > 13 && B.some(wide); z--) bank.style.setProperty('--ts', z - 1 + 'px') };
const REF = {
  tip: { b: ['¿En qué libro está?', 'Which book is it in?'], c: ['¿En qué capítulo?', 'Which chapter?'], v: ['¿Y en qué versículo?', 'And which verse?'] },
  /* the right one and n-1 near ones: books of the same family, numbers close by */
  near(c, part, n) {
    const s = spot(c.v), k = lang === 'es' ? 0 : 1, right = s[part]; let a;
    if (part === 'b') { const i = BOOKS.indexOf(s.at); a = mixed(BOOKS.filter(b => b !== s.at && b[3] === s.at[3])).concat(mixed(BOOKS.filter((b, j) => b[3] !== s.at[3] && Math.abs(i - j) < 12))).map(b => b[k]) }
    else { const [x, y] = right.split('-').map(Number), most = part === 'c' ? Math.max(6, s.at[2]) : 999, turned = +`${x}`.split('').reverse().join(''), L = [turned, x - 1, x + 1, x + 2, x - 2, x + 10, x - 10, x + 3, x - 3, x + 4, x + 5].filter((z, i, l) => z > 0 && z <= most && z !== x && l.indexOf(z) === i); a = [...(turned !== x && turned <= most && L.includes(turned) ? [turned] : []), ...mixed(L.slice(0, n + 3))].filter((z, i, l) => l.indexOf(z) === i).map(z => y ? `${z}-${z + y - x}` : `${z}`) }
    return [right, ...a.slice(0, n - 1)];
  },
  async ask(c, { ref, parts = ['b', 'c', 'v'], n = 4, hide = true, box = c.hand, share = .3 }) {
    const s = spot(c.v), eye = $('.peek', c.el); c.el.dataset.ref = ref; c.el.dataset.part = '';
    $$('.cite .u', c.el).forEach(x => x.classList.remove('got', 'off')); if (hide) { $$('.u', c.verse).forEach(x => x.classList.remove('got')); await wait(calm ? 0 : 300); if (!c.alive()) return; parts.forEach(p => { const x = c.u(p); x.classList.add('off'); $('.w', x).setAttribute('aria-hidden', 'true') }) }
    c.fit(); c.begin(parts.length, share); const aim = p => { c.want = s[p]; c.el.dataset.part = p; c.point(p); c.peek = hide ? () => c.look(c.u(p)) : null };
    eye.hidden = !hide;
    if (ref === 'tap') for (const p of parts) {
      c.tip(...REF.tip[p]); aim(p); const m = p === 'b' ? 4 : n, A = mixed(REF.near(c, p, m)); if (p !== 'b' && !/-/.test(s[p])) A.sort((a, b) => a - b);
      await new Promise(done => { box.innerHTML = `<div class="bank pick p${p} n${A.length > 4 ? 6 : 4}">${A.map((t, i) => `<button type="button" class="tile" style="--i:${i}">${t}</button>`).join('')}</div>`; const B = $$('.tile', box), born = Date.now(); let over = false; if (p === 'b') slim(box.firstElementChild, B);
        box.firstElementChild.onclick = e => { const b = e.target.closest('.tile'); if (!b || over || b.classList.contains('dim') || Date.now() - born < 200) return; if (b.textContent === s[p]) { over = true; c.right(p, b); b.classList.add('used'); setTimeout(done, calm ? 60 : 260) } else { c.wrong(b); b.classList.add('dim'); if (c.slip >= 2) B.find(x => x.textContent === s[p]).classList.add('hint') } } });
      if (!c.alive()) return;
    }
    if (ref === 'order') {
      c.tip('Arma la cita: libro, capítulo y versículo.', 'Build the reference: book, chapter, verse.'); const extra = [REF.near(c, 'b', 2)[1], REF.near(c, 'v', 6).find(x => x !== s.v && x !== s.c) || '9'], A = [...mixed([s.b, extra[0]]), ...mixed([s.c, s.v, extra[1]])];   /* the books in one row, the numbers in the other */
      await new Promise(done => { box.innerHTML = `<div class="bank pick mix">${A.map((t, i) => `<button type="button" class="tile${/^\d[\d-]*$/.test(t) ? ' num' : ''}" style="--i:${i}">${t}</button>`).join('')}</div>`; const B = $$('.tile', box); let k = 0; slim(box.firstElementChild, B.slice(0, 2)); aim(parts[0]);
        box.firstElementChild.onclick = e => { const b = e.target.closest('.tile'); if (!b || b.disabled || k >= 3) return; if (b.textContent === s[parts[k]]) { c.right(parts[k], b); b.disabled = true; b.classList.add('used'); B.forEach(x => x.classList.remove('hint')); k++; if (k < 3) aim(parts[k]); else { c.point(null); setTimeout(done, calm ? 60 : 420) } } else { c.wrong(b); if (c.slip >= 2) B.find(x => !x.disabled && x.textContent === s[parts[k]]).classList.add('hint') } } });
    }
    if (ref === 'type') {
      /* the first letter of the book (and its number, as in 1 Pedro), then the digits */
      const Q = parts.flatMap(p => p === 'b' ? [...(/^\d/.test(s.b) ? [[p, s.b[0]]] : []), [p, flat(s.b.replace(/^\d /, ''))[0]]] : [...s[p].replace('-', '')].map(d => [p, d]));
      const more = mixed('abcdefghijlmnoprst'.split('').filter(x => x !== Q.find(q => /\D/.test(q[1]))[1])).slice(0, 7), abc = [Q.find(q => /\D/.test(q[1]))[1], ...more].sort();
      await new Promise(done => { let k = 0, pad = ''; const once = calmly(), show = () => { const [p, x] = Q[k], num = /\d/.test(x), kind = num ? 'num' : 'abc'; if (p !== c.el.dataset.part) aim(p); c.want = x; c.tip(...(p === 'b' ? num ? ['Empieza con el número del libro.', 'Start with the number of the book.'] : ['Escribe la primera letra del libro.', 'Type the first letter of the book.'] : p === 'c' ? ['Ahora el capítulo.', 'Now the chapter.'] : ['Y el versículo.', 'And the verse.']));
          if (kind !== pad) { pad = kind; once.fresh(); box.innerHTML = `<div class="keys ${kind}" style="--c:${num ? 5 : 4}"><div>${(num ? [...'1234567890'] : abc).map(y => `<button type="button" class="key" data-k="${y}">${y.toUpperCase()}</button>`).join('')}</div></div>`; const K = box.firstElementChild; K.onpointerdown = e => { const b = e.target.closest('.key'); if (b) { e.preventDefault(); if (once.ok(b.dataset.k, Q[k]?.[1])) hit(b.dataset.k, b) } }; K.onclick = e => { const b = e.target.closest('.key'); if (b && e.detail === 0) hit(b.dataset.k, b) } } };
        const hit = (x, b) => { if (k >= Q.length || !c.alive()) return; const [p, y] = Q[k]; if (x !== y) { c.wrong(b); const w = c.u(p); w.classList.remove('no'); void w.offsetWidth; w.classList.add('no'); if (c.slip >= 2) $(`.key[data-k="${y}"]`, box)?.classList.add('hint'); return }
          $$('.key.hint', box).forEach(z => z.classList.remove('hint')); if (b) { b.classList.remove('yes'); void b.offsetWidth; b.classList.add('yes') } k++; const last = !Q[k] || Q[k][0] !== p, W = $('.w', c.u(p));
          if (last) { W.textContent = s[p]; c.right(p, null) } else { SOUND.right(c.k++); if (p !== 'b') { const n = Q.slice(0, k).filter(q => q[0] === p).length; let d = 0; W.innerHTML = [...s[p]].map(z => { const on = z === '-' ? d < n && d > 0 && d + 1 <= n : d++ < n; return on ? `<i class="typed">${z}</i>` : z }).join('') } else W.innerHTML = `<i class="typed">${s.b[0]}</i>${s.b.slice(1)}` }
          if (k < Q.length) show(); else { c.type = null; c.point(null); setTimeout(done, calm ? 60 : 420) } };
        c.type = x => hit(x, $(`.key[data-k="${x}"]`, box)); show() });
    }
    c.peek = null; c.el.dataset.part = '';
  }
};
const SAY = { blanks: r => r.share < .4 ? ['Toca la palabra que falta.', 'Tap the missing word.'] : r.share < .7 ? ['Ahora falta la mitad.', 'Now half of it is gone.'] : r.share < 1 ? ['Casi todo de memoria.', 'Almost all from memory.'] : ['Todo de memoria.', 'All from memory.'], letters: () => ['Toca la primera letra de cada palabra.', 'Tap the first letter of each word.'], order: () => ['Toca las partes en orden.', 'Tap the parts in order.'] };

async function play() {
  const c = now, G = c?.G; if (!c || c.el.dataset.stage !== 'read') return; SOUND.wake(); c.el.dataset.stage = 'play';
  for (let i = 0; i < G.rounds.length; i++) {
    const r = G.rounds[i]; c.round = i; c.part = 0; c.r = r; c.el.dataset.round = i; c.el.dataset.do = r.do || 'own'; c.steps(); c.fx.round?.(i); const s = r.say || SAY[r.do]?.(r); if (s) c.tip(...s); const eye = () => { $('.peek', c.el).hidden = !r.do || r.peek === false }; eye(); c.hand.style.height = ''; c.hand.classList.remove('long');
    if (r.ref) { await REF.ask(c, r); if (!c.alive()) return; delete c.el.dataset.ref; eye(); if (s) c.tip(...s) }
    await (r.play ? r.play(c, r) : ROUND[r.do](c, r)); if (!c.alive()) return; $('.peek', c.el).hidden = true; c.part = 1; c.steps();
    if (i < G.rounds.length - 1) { await wait(calm ? 150 : 420); if (!c.alive()) return; c.el.classList.add('whole'); SOUND.round(); c.hand.classList.add('rest'); await wait(calm ? 500 : 900); if (!c.alive()) return; c.el.classList.remove('whole'); c.hand.classList.remove('rest') }
  }
  await wait(calm ? 150 : 450); if (c.alive()) end(c);
}
function end(c) {
  const sec = Math.max(1, Math.round((Date.now() - c.t0) / 1000)), was = result(c.v, c.n), each = KEEP.v[c.v.id] = KEEP.v[c.v.id] || {}, mine = each[lang] = each[lang] || {}, best = Math.min(sec, +was?.s || sec); adopt(c.v);
  mine[c.n] = { a: Math.max(clean(c.v, c.n), c.asked ? c.clean / c.asked : 1), s: best }; const m = known(c.v), d = stamp(new Date()); if (!KEEP.days.includes(d)) KEEP.days = [...KEEP.days, d].slice(-400); keep();
  c.el.dataset.stage = 'end'; c.round = c.G.rounds.length; c.set('--p', 1); c.p = 1; c.point(null); SOUND.end(); c.verse.className = 'verse'; $$('.cite .u', c.el).forEach(x => x.className = 'u'); c.paint(cut(c.text, 99, 3)); const s = streak();
  c.hand.style.height = ''; c.hand.classList.remove('long'); c.tip('', ''); c.hand.innerHTML = `<div class="done"><h2 tabindex="-1">${T('Amén', 'Amen')}</h2><dl><div style="--m:${m}" class="know"><dt>${T('Lo sabes', 'You know it')}</dt><dd>${T(`${m}\u00a0%`, `${m}%`)}</dd></div><div><dt>${T('Tiempo', 'Time')}</dt><dd>${clock(sec)}</dd></div><div><dt>${T('Mejor', 'Best')}</dt><dd>${clock(best)}</dd></div></dl>${week()}<p class="str">${days(s)}</p><p class="why">${m >= 100 ? T('Ya lo sabes de memoria.', 'You know it by heart.') : T('Todos los juegos, sin errores y sin mirar, suman 100\u00a0%.', 'All the games, without mistakes or peeking, make 100%.')}</p><div class="acts"><button type="button" class="line" data-do="again">${I.again}${T('Otra vez', 'Again')}</button>${next(c.n) ? `<button type="button" class="gold" data-do="nextgame">${T(...leads(next(c.n)))}</button>` : `<button type="button" class="gold" data-do="nextverse">${T('Otro versículo', 'Next verse')}</button>`}</div></div>`;
  rest(); c.fit(); c.board.scrollTop = 0; c.fx.end?.(c); c.redraw?.(); $('h2', c.el)?.focus({ preventScroll: true });
}
/* THE HOME SCREEN: the verse, the games to play it with, and the other verses. It comes first when the games are opened from the menu, and the button with the lines brings it back */
let rows = [], pick = null, since = 0;
/* the phone's Back goes from a game to the list it was picked from, or from the list to the game behind it. memory.js, around this page, keeps the history and says 'back' */
let path = [], told = 0; const deep = () => { const n = path.length - 1; if (n !== told && parent !== window) parent.postMessage({ memory: 'deep', n: told = n }, '*') };
const stand = k => { const i = path.indexOf(k); path = i < 0 ? [...path, k] : path.slice(0, i + 1); Promise.resolve().then(deep) };
const perc = m => T(`${m}\u00a0%`, `${m}%`), busy = () => now?.el.dataset.stage === 'play';
const leads = n => [`Sigue: ${GAME[n].name[0]}`, `Next: ${GAME[n].name[1]}`];
const goal = v => { const n = stepOf(v), x = GAME[n].name; return known(v) >= 100 ? [`Repite: ${x[0]}`, `Play again: ${x[1]}`] : result(v, n) || n > ORDER[0] ? leads(n) : [`Empieza: ${x[0]}`, `Start: ${x[1]}`] };
const cardOf = v => `<div class="card"><i class="m" style="--m:${known(v)}"><em>${perc(known(v))}</em></i><h3>${ref(v)}</h3><p lang="${lang}"${v[lang].length > 210 ? ' class="far"' : ''}>${v[lang]}</p><button type="button" class="gold" data-go-on>${T(...goal(v))}</button></div>`;
const tiles = v => ORDER.map(n => { const r = result(v, n), a = clean(v, n); return `<button type="button" data-game="${n}"${n === stepOf(v) ? ' class="nx"' : ''}><img src="memory/tile-${n}.webp" width="110" height="132" alt=""><b>${T(...GAME[n].name)}</b>${r ? `<u>${a === 1 ? I.ok + `<span class="sr">${T('Sin errores', 'No mistakes')}</span>` : perc(Math.round(a * 100))}</u>` : ''}</button>` }).join('');
function home(v, still) {
  stand('list'); pick = v || pick; lang === document.documentElement.lang || (document.documentElement.lang = lang); const t = today(), s = streak(), row = (v, cap = '') => { const m = known(v); return `<li><button type="button" data-verse="${rows.push(v) - 1}"${v.id === pick.id ? ' aria-current="true"' : ''}><b>${cap}${ref(v)}</b><span>${T(v.es, v.en)}</span><i class="m" style="--m:${m}"><em>${perc(m)}</em></i></button></li>` }; rows = [];
  const old = $('.sheet'), d = document.createElement('div'), L = all().filter(v => v.id !== t?.id); d.className = 'sheet'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', lang === 'es' ? 'Memoriza' : 'Memorize');
  d.innerHTML = `<div class="bar0">${busy() ? `<button type="button" class="ring" data-do="close">${I.back}<span class="sr">${T('Volver al juego', 'Back to the game')}</span></button>` : ''}<h2>${T('Memoriza', 'Memorize')}${s ? `<small>${days(s)}</small>` : ''}</h2><button type="button" class="ring" data-do="lang" aria-label="${lang === 'es' ? 'English' : 'Español'}">${lang === 'es' ? 'EN' : 'ES'}</button><button type="button" class="ring" data-do="quit">${I.x}<span class="sr">${T('Cerrar', 'Close')}</span></button></div>
    <div class="sc">${cardOf(pick)}<h3>${T('Elige el juego', 'Pick the game')}</h3><div class="tiles">${tiles(pick)}</div><h3>${T('Para los niños', 'For the children')}</h3><button type="button" class="kids" data-kids><img src="memory/tile-kids.webp" width="690" height="260" alt=""><b>${T('Escucha y vuela', 'Listen and fly')}</b><span>${T('Para los que todavía no leen: la voz dice el versículo.', 'For those who can’t read yet: the voice says the verse.')}</span></button><h3>${T('Elige el versículo', 'Pick the verse')}</h3><ul>${t ? row(t, `<small>${T('El de hoy', 'Today’s verse')}</small>`) : ''}${L.map(v => row(v)).join('')}</ul><p class="ver">Reina-Valera 1909 · King James Version</p></div>`;
  document.body.append(d); old?.remove(); root.inert = true; since = since || Date.now(); document.title = lang === 'es' ? 'Memoriza la Biblia' : 'Memorize the Bible'; const nx = $('.nx', d); if (nx) $('.tiles', d).scrollLeft = Math.max(0, nx.offsetLeft - 110); still || calm ? d.classList.add('on') : requestAnimationFrame(() => d.classList.add('on')); (busy() ? $('[data-do=close]', d) : $('[data-go-on]', d)).focus({ preventScroll: true });
}
const shut = still => { const d = $('.sheet'); if (!d) return; stand('game'); root.inert = false; if (now?.t0 && since) now.t0 += Date.now() - since; since = 0; d.classList.remove('on'); setTimeout(() => d.remove(), still ? 0 : 250); ($('.flap') || $('[data-do=verses]'))?.focus({ preventScroll: true }) };
/* whoever is still beating the wings must not press the button that has just come under the thumb. rest(): for 0.7 seconds, and while they go on tapping up to 1.6, the lower part of the screen hears nothing */
let calm0 = -1e9, calm1 = -1e9; const rest = () => { calm0 = calm1 = performance.now() };
/* two quick taps on the same spot are one: the second must not answer, start or close what has only just appeared there */
{ let t0 = 0, x0 = 0, y0 = 0; document.addEventListener('click', e => { if (!e.detail) return; const t = performance.now(); if (t - calm0 < 1600 && t - calm1 < 700 && e.target.closest('.hand')) { calm1 = t; e.stopImmediatePropagation(); e.preventDefault(); return } if (t - t0 < 400 && Math.hypot(e.clientX - x0, e.clientY - y0) < 30) { e.stopImmediatePropagation(); e.preventDefault(); return } t0 = t; x0 = e.clientX; y0 = e.clientY }, true) }
const relist = still => { if (busy()) now.slip++; home(now.v, still) };   /* the list shows the verse, so it counts as looking */
/* on the day of a new version the page around this one can still be an older one (before 0.18). That one doesn't change the page in its frame, so this one does it itself */
const knows = () => { try { return !!parent.MENU.step } catch (e) { return false } };
const nokids = () => { const s = $('[data-kids] span'); if (s) s.textContent = lang === 'es' ? 'Este juego necesita señal la primera vez.' : 'This game needs a signal the first time.' };
const leave = () => { bare(); run++; cancelAnimationFrame(loop); parent === window ? location.assign('./') : parent.postMessage({ memory: 'close', lang }, '*') };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-do]'), kids = e.target.closest('[data-kids]'), v = e.target.closest('[data-verse]'), g = e.target.closest('[data-game],[data-go-on]');
  if (v) { const S = $('.sc'), L = $$('[aria-current]', S); pick = rows[+v.dataset.verse]; L.forEach(x => x.removeAttribute('aria-current')); v.setAttribute('aria-current', 'true'); $('.card', S).outerHTML = cardOf(pick); $('.tiles', S).innerHTML = tiles(pick); S.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); return $('[data-go-on]', S).focus({ preventScroll: true }) }
  if (kids) { const up = m => parent !== window && parent.postMessage({ memory: m }, '*'); if (parent !== window && knows()) return up('kids'); up('wait'); return void fetch('kids.html').then(r => { if (!r.ok) throw Error(r.status); location.replace('kids.html') }).catch(() => { up('stay'); nokids() }) }
  if (g) { const n = +g.dataset.game || stepOf(pick); open(n, pick); shut(); path = ['list', 'game']; return $('[data-do=start]')?.focus({ preventScroll: true }) } if (!b) return; const a = b.dataset.do;
  if (a === 'start') play(); if (a === 'verses') relist()
  if (a === 'close') shut(); if (a === 'quit') leave(); if (a === 'again') { open(now.n, now.v); if (now.G.quick) play() } if (a === 'nextgame') open(next(now.n), now.v); if (a === 'nextverse') { const x = after(now.v); open(stepOf(x), x) }
  if (a === 'lang') { lang = lang === 'es' ? 'en' : 'es'; try { localStorage.setItem('lang', lang) } catch (e) {} if ($('.sheet')) { if (now) open(now.n, now.v); const y = $('.sc').scrollTop; home(pick, true); $('.sc').scrollTop = y } else open(now.n, now.v) }
  if (a === 'sound') { KEEP.sound = !KEEP.sound; keep(); b.setAttribute('aria-pressed', KEEP.sound); $('svg', b).outerHTML = KEEP.sound ? I.on : I.off; SOUND.right(4) }
  if (a === 'peek') now.peek?.()
});
addEventListener('keydown', e => { if (e.key === 'Escape') return $('.sheet') && busy() ? shut() : leave(); if (e.metaKey || e.ctrlKey || e.altKey || $('.sheet')) return; if (now?.type && /^[a-zñáéíóú\d]$/i.test(e.key)) { e.preventDefault(); now.type(flat(e.key)) } });
addEventListener('resize', () => { if (!now) return; (now.sized || []).forEach(f => f()); now.pack(); const q = $('.bank.pb, .bank.mix', now.hand); if (q) slim(q, $$('.tile:not(.num)', q)); now.fit(); now.fx.size?.(); now.redraw?.() });
const bare = () => { $('.sheet')?.remove(); root.inert = false; since = 0 };
/* the time stands still while the phone is put away */
{ let gone = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { gone = Date.now(); return } const ms = gone ? Date.now() - gone : 0; gone = 0; if (!now || !ms) return; if (now.t0 && !since) now.t0 += ms }) }

/* ---------- the start. On the site, memory.js opens this page over the rest and says which verse. Opened by its own address it starts by itself ---------- */
const begin = (q, l) => { if (l === 'es' || l === 'en') lang = l; const v = q === 'today' ? today() : whole(q) ? named(q) : null; if (v) { if (q !== 'today' && !q.day) adopt(v); return open(stepOf(v), v) } home([find(KEEP.last)].find(x => x && known(x) < 100) || after(null), true) };
const speaks = () => { try { const s = localStorage.getItem('lang'); if (s === 'es' || s === 'en') return s } catch (e) {} return /^es/i.test(navigator.language || '') ? 'es' : 'en' };
addEventListener('message', e => { if (e.source === parent && parent !== window && e.origin === location.origin && e.data?.memory === 'back') return path.length < 2 ? leave() : path[path.length - 2] === 'list' ? relist(e.data.still) : shut(e.data.still);      // still: Safari has slid the page already
  /* the children's game did not come, or Back was faster. This page is still here, and says again how deep it is. After Back the list counts as the first screen, as when the children's game had come: nothing may get a new step in answer to Back */
  if (e.source === parent && parent !== window && e.origin === location.origin && e.data?.memory === 'stay') { if (!e.data.lost) path = path.slice(-1); told = -1; deep(); if (e.data.lost) nokids(); return }
  if (e.source === parent && parent !== window && e.origin === location.origin && e.data?.memory === 'open') { try { bare(); path = []; begin(e.data.verse, e.data.lang || speaks()) } catch (x) { console.error(x); parent.postMessage({ memory: 'lost' }, '*') } } });
/* opened by its own address, closed, and back again: the browser shows the page as it was left, so it starts anew */
addEventListener('pageshow', e => { if (e.persisted && parent === window) location.reload() });
/* with a slow signal it opens after three seconds, without the verse of the day */
Promise.race([Promise.all([letters0(speaks()), fetch('daily.json').then(r => r.json()).then(d => { if (Array.isArray(d)) DAILY = d }).catch(() => {})]), wait(3000)]).catch(() => {}).finally(() => { window.__ok = 1; parent === window ? begin(location.hash === '#today' ? 'today' : null, speaks()) : parent.postMessage({ memory: 'ready' }, '*') });
