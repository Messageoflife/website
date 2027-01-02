/* ESCUCHA Y VUELA, LISTEN AND FLY. For children who can't read yet. One thing on the screen at a time.
   A tap anywhere is one beat of the wings. The dove flies into the big star, the star opens, the voice says the next few words and one picture shows what they say.
   At the end the voice says the whole verse and the dove lands on the ark. Nobody falls and nobody loses: a star that was missed comes around again, bigger, and lower if it has to. */
{
/* what the page that holds the game decides: where the files are, what the dove flies into ('star', 'picture' or 'ring', or several to choose from), and the page to go back to */
const { VOICES = 'voice/', ART = 'art/', TARGETS = ['star'], BACK = '' } = window.KIDS_PAGE || {};
const $ = (s, e = document) => e.querySelector(s), app = $('#app'), ui = $('#ui'), root = document.documentElement, CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, near = (a, b, v, dt) => a + (b - a) * (1 - Math.exp(-dt * v)), TAU = Math.PI * 2;
const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO = { home: ico('<path d="M4 11 12 4l8 7v8.500h-5.500V14h-5v5.500H4z"/>'), back: ico('<path d="m15 5-7 7 7 7"/>'), play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l11-6.500z" stroke-width="3" stroke-linejoin="round"/></svg>' };
const HAND = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M24 31V12.500a5 5 0 0 1 10 0V27l14 3.500c4 1 5.500 3.500 5 7.500l-2 13c-.6 4-3 6-7 6H31c-3 0-5-1-7-3.500L13.500 41c-2.500-3.500 1.500-8 5.500-5.500z" fill="#FFE2C6" stroke="#13213F" stroke-width="3" stroke-linejoin="round"/></svg>';

/* two quick taps on the same spot are one. A child who keeps tapping the small house must not land on the arrow that stands there on the next screen */
{ let t0 = -1e9, x0 = 0, y0 = 0; document.addEventListener('click', e => { if (!e.detail || !e.target.closest('button')) return; const t = performance.now(), again = t - t0 < 700 && Math.hypot(e.clientX - x0, e.clientY - y0) < 30; t0 = t; x0 = e.clientX; y0 = e.clientY; if (again) { e.stopImmediatePropagation(); e.preventDefault() } }, true) }
/* the phone is locked, in another app, or on its side under the sign that says so: no voice, and nothing moves on */
const SIDE = matchMedia('(orientation:landscape) and (max-height:480px) and (pointer:coarse)'), away = () => document.hidden || SIDE.matches;

let lang = 'es', run = 0, KEEP = { at: 0 }; try { const l = localStorage.getItem('lang'); lang = l === 'es' || l === 'en' ? l : /^es/i.test(navigator.language || '') ? 'es' : 'en'; KEEP = { ...KEEP, ...JSON.parse(localStorage.getItem('kidsdove') || '{}') } } catch (e) {} KEEP.at = (KEEP.at | 0) % KIDS.length;
const keep = () => { try { localStorage.setItem('kidsdove', JSON.stringify({ at: KEEP.at })); localStorage.setItem('lang', lang) } catch (e) {} }, L = (es, en) => lang === 'es' ? es : en;

/* ---------- the voice and the small sounds. The times run on the clock of the sound, so nothing slips when the phone stops for a moment ---------- */
const VOICE = (() => {
  let a, out, air, now = null, dead = false; const have = {};
  const wake = () => { if (!a && !dead) { try { a = new (window.AudioContext || window.webkitAudioContext)(); out = a.createGain(); out.gain.value = .34; out.connect(a.destination) } catch (e) { dead = true } } if (!a || away()) return; loud('playback'); /* a child can't find the switch that silences the phone */ if (a.state !== 'running') a.resume().catch(() => {}) };
  const loud = k => { try { if (navigator.audioSession) navigator.audioSession.type = k } catch (e) {} }, doze = () => { if (a && a.state === 'running') a.suspend().catch(() => {}) };
  const load = k => { const key = k + '-' + lang; return have[key] || (have[key] = fetch(`${VOICES}${key}.mp3`).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer() }).then(b => new Promise((ok, no) => { const p = a.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no) })).catch(e => { delete have[key]; console.info('The voice did not load:', e.message || e); return null })) };
  const clock = () => now.src ? a.currentTime : performance.now() / 1000, stop = () => { say.my = null; if (!now) return; const n = now; now = null; try { n.src?.stop() } catch (e) {} n.done(false) };
  /* say(id, cues, from, to) plays the parts from..to and gives true when they were heard to the end. Without sound the time still passes, so a parent can read aloud */
  async function say(k, cue, i, j) { stop(); wake(); const my = {}; say.my = my; const buf = a ? await Promise.race([load(k), new Promise(r => setTimeout(r, 4000, null))]) : null; if (say.my !== my) return false; if (!buf) app.classList.add('mute');
    return new Promise(done => { const s0 = Math.max(0, cue[i][0] - .03), end = cue[j][1] + .1; let src = null; if (buf) { src = a.createBufferSource(); src.buffer = buf; src.connect(a.destination); src.start(0, s0, end - s0) } now = { src, t0: 0, len: (end - s0) * (buf ? 1 : 1.250), done }; now.t0 = clock() }) }
  /* a phone call, or another app that holds the sound, stops the clock of the sound. After a moment the game goes on without the voice and shows the words, until that clock moves again */
  const tick = dt => { if (now?.src) { const c = a.currentTime; if (now.seen >= 0 && c !== now.seen) app.classList.remove('mute'); now.still = c === now.seen ? now.still + dt : 0; now.seen = c; if (now.still > 1.500) { try { now.src.stop() } catch (e) {} now.src = null; now.t0 = performance.now() / 1000; app.classList.add('mute') } } if (now && clock() - now.t0 >= now.len) { const n = now; now = null; n.done(true) } };
  const note = (f, at = 0, len = .5, vol = .22, type = 'triangle', f2) => { const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .05) };
  const hush = (f0, f1, len, vol) => { if (!air) { air = a.createBuffer(1, a.sampleRate * .5, a.sampleRate); const d = air.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 } const t = a.currentTime, s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = air; b.type = 'bandpass'; b.Q.value = .9; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .03); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(b).connect(g).connect(out); s.start(t); s.stop(t + len) };
  const P = [0, 2, 4, 7, 9], hz = n => 392 * 2 ** ((P[n % 5] + 12 * Math.floor(n / 5)) / 12), safe = f => (...x) => { try { if (a && a.state === 'running') f(...x) } catch (e) {} };
  return { wake, doze, loud, load: k => a && load(k), say, stop, tick, busy: () => !!now, flap: safe(() => hush(520, 210, .16, .22)), hit: safe(() => [0, 2, 4, 5, 7].forEach((n, i) => note(hz(n), i * .06, .7, .2))), land: safe(() => [0, 2, 3, 5, 7, 10].forEach((n, i) => note(hz(n), i * .11, 1.500, .16))) };
})();

/* ---------- the sky, the hills, the dove ---------- */
const cv = $('#sky'), g = cv.getContext('2d'), img = s => { const i = new Image(); i.src = s; return i }, ok = i => i.complete && i.naturalWidth, DOVE = img(ART + 'dove.webp'), SHIP = img(ARK), HOME = img(SAT), face = {}, FACE = n => face[n] || (face[n] = img(PIC.src(n)));
const S = { w: 0, h: 0, x: 0, y: 0, v: 0, far: 0, pace: 0, beat: 1, tilt: 0, lag: 0, mode: 'home', target: null, show: null, bits: [], down: false, hold: 0, quiet: 0, ark: null };
let sky, hills = [];
function size() {
  const d = Math.min(2, devicePixelRatio || 1), w = S.w = app.clientWidth, h = S.h = app.clientHeight; cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
  S.top = Math.min(h * .12, 90) + 20; S.floor = h * .90; S.x = w * .28; S.r = clamp(Math.min(w * .19, h * .105), 50, 92); S.k = clamp((S.floor - S.top) / 560, .7, 1.300); S.speed = clamp(w * .36, 120, 170);
  sky = g.createLinearGradient(0, 0, 0, h); [[0, '#3D8AD6'], [.5, '#84C4F0'], [.85, '#DDF1F7'], [1, '#FFF0CC']].forEach(([o, c]) => sky.addColorStop(o, c));
  /* two rows of hills that repeat without a seam, and nothing on them but a few flowers */
  hills = [[.17, 30, 2, '#A9D9C4', '#8CC9A6', .22], [.10, 13, 2, '#8BD068', '#3F9148', 1]].map(([up, a, n, c0, c1, speed], k) => { const W = 900, H = h * up + a * 2 + 10, c = document.createElement('canvas'); c.width = W * d; c.height = H * d; const q = c.getContext('2d'); q.scale(d, d); const y = x => a * 1.100 + Math.sin(x / W * TAU * n + k * 2) * a * .62 + Math.sin(x / W * TAU * (n + 2) + k) * a * .30, f = q.createLinearGradient(0, 0, 0, H); f.addColorStop(0, c0); f.addColorStop(1, c1); q.fillStyle = f; q.beginPath(); q.moveTo(0, H); for (let x = 0; x <= W; x += 6) q.lineTo(x, y(x)); q.lineTo(W, H); q.fill();
    if (k) for (let i = 0; i < 24; i++) { const x = 8 + (i * .618) % 1 * (W - 16), Y = y(x) + 14 + (i * 29 % 40); q.fillStyle = ['#fff', '#FFE17A', '#F79BB0'][i % 3]; for (let p = 0; p < 5; p++) { q.beginPath(); q.arc(x + Math.cos(p * TAU / 5) * 3, Y + Math.sin(p * TAU / 5) * 3, 2.100, 0, 7); q.fill() } q.fillStyle = '#F5A623'; q.beginPath(); q.arc(x, Y, 1.700, 0, 7); q.fill() } return { c, W, H, speed } });
  if (S.mode === 'home') S.y = S.h * .30; if (S.ark) harbor();
}
const star = (x, y, r, turn, c = '#FFD23E', edge = '#F0A21A') => { g.save(); g.translate(x, y); g.rotate(turn); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .54 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q) } g.closePath(); g.lineJoin = 'round'; g.strokeStyle = edge; g.lineWidth = r * .30; g.stroke(); g.fillStyle = c; g.strokeStyle = c; g.lineWidth = r * .16; g.stroke(); g.fill(); g.restore() };
const glow = (x, y, r, c, a) => { const f = g.createRadialGradient(x, y, r * .2, x, y, r); f.addColorStop(0, `rgba(${c},${a})`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2) };
const BOW = ['#EF5B5B', '#F9A13E', '#FBDD54', '#65C466', '#4BA6E8', '#9A76D6'];
/* what the dove flies into. Each one draws itself at x, y with the radius r. near is the part that lies in front of the dove */
const DRAW = {
  star: (b, r, t) => { if (CALM) t = 0; glow(b.x, b.y, r * 2.100, '255,240,160', .85 + Math.sin(t * 3) * .1); star(b.x, b.y, r, Math.sin(t * 1.600) * .12); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(b.x - r * .24, b.y - r * .34, r * .15, r * .09, -.6, 0, 7); g.fill() },
  picture: (b, r, t) => { glow(b.x, b.y, r * 1.900, '255,244,190', .9); if (ok(FACE(b.n))) g.drawImage(FACE(b.n), b.x - r, b.y - r, r * 2, r * 2) },
  ring: (b, r, t, front) => { if (!front) glow(b.x, b.y, r * 1.900, '255,250,214', .8); BOW.forEach((c, i) => { const q = r * (1.180 - i * .075); g.beginPath(); g.ellipse(b.x, b.y, q * .56, q, 0, front ? -Math.PI / 2 : Math.PI / 2, front ? Math.PI / 2 : Math.PI * 1.500); g.strokeStyle = c; g.lineWidth = r * .085; g.stroke() }) }
};
const flap = () => { if (S.mode !== 'play') return; S.quiet = 0; hint(false); if (CALM) { if (S.target && !S.target.hit) S.y = S.target.y; return S.target?.meet() } S.v = Math.min(S.v, 0) * .30 - 215 * S.k; S.beat = 0; VOICE.flap() };
const burst = (x, y, n = 18, far = 1) => { if (CALM) return; for (let i = 0; i < n; i++) { const a = i / n * TAU + Math.random() * .4, v = (110 + Math.random() * 190) * far; S.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, r: 5 + Math.random() * 7, t: 0, a: Math.random() * 6 }) } };
/* where the ark stands, and the place on its roof. Once more when the phone is turned */
const harbor = () => { const w = S.ark.w = Math.min(S.w * .74, S.h * .46), y = S.ark.y = S.h * .76; S.goal = { x: S.w * .5 - 4, y: y - w * .7 * .79 - 34 } };
const ground = () => S.h - hills[1].H + 30;
let last = 0;
function frame(ms) {
  requestAnimationFrame(frame); const t = ms / 1000, dt = Math.min(.05, t - last || .016); last = t; if (SIDE.matches) return; VOICE.tick(dt); const { w, h } = S, b = S.target, A = S.ark, go = CALM ? 0 : S.pace * dt; S.far += go;
  /* the dove. It sinks slowly, rests on the meadow as long as it likes, and is drawn a little towards the star */
  if (S.mode === 'play' && !CALM) {
    if (S.down && (S.hold -= dt) < 0) { S.hold = .3; flap() }
    S.v = Math.min(150 * S.k, S.v + 400 * S.k * dt); S.y += S.v * dt;
    if (b && !b.hit && b.x - S.x < S.r * 3.200 && b.x > S.x - 20) S.y = near(S.y, b.y, (Math.abs(b.y - S.y) < S.r * 2 ? 1.600 : .2) + b.again, dt);
    if (S.y < S.top) { S.y = S.top; S.v = Math.max(0, S.v) } const low = ground() - 24; if (S.y > low) { S.y = low; S.v = 0; if ((S.lag -= dt) < 0) { S.lag = .7; S.beat = 0 } }
  } else if (!S.landed && S.mode !== 'play') { const to = S.goal || { x: w * .5 - 14, y: h * .30 }; if (!CALM && (S.lag -= dt) < 0) { S.lag = S.goal ? .6 : .95; S.beat = 0 } S.y = CALM ? to.y : near(S.y, to.y + (S.goal ? 0 : Math.sin(t * 1.800) * 9), 2.400, dt); S.v = S.goal || CALM ? 0 : Math.cos(t * 1.800) * 20 }
  const at = S.mode === 'play' ? S.x : (S.goal?.x ?? w * .5 - 14); S.xx = S.xx == null || CALM ? at : near(S.xx, at, 2.400, dt); S.beat = Math.min(1, S.beat + dt / (S.mode === 'play' ? .42 : .8)); S.tilt = near(S.tilt, clamp(S.v / 900, -.26, .18), 9, dt);

  /* the picture, far to near */
  g.fillStyle = sky; g.fillRect(0, 0, w, h); glow(w * .84, h * .08, w * .62, '255,255,255', .42);
  if (A) { A.t += dt; A.x = CALM ? w * .5 : near(A.x, w * .5, 1.500, dt); S.pace = CALM ? 0 : clamp((A.x - w * .5) * 1.300, 0, S.speed); const k = clamp((A.t - 1) / 1.600), R = Math.min(w * .5, h * .36); if (k) { g.lineWidth = R * .05 + .5; BOW.forEach((c, i) => { g.beginPath(); g.arc(w * .5, h * .74, R - i * R * .05, Math.PI, Math.PI + Math.PI * k); g.strokeStyle = c; g.globalAlpha = .8; g.stroke() }); g.globalAlpha = 1 } }
  hills.forEach((o, k) => { if (k && A) { const x = A.x, y = A.y; g.fillStyle = '#7CC565'; g.beginPath(); g.ellipse(x, y + h * .34, w * .95, h * .36, 0, 0, 7); g.fill(); const W = A.w, H = W * .7, rock = CALM ? 0 : Math.sin(t * 1.300) * .012; g.save(); g.translate(x, y + H * .06); g.rotate(rock); if (ok(SHIP)) g.drawImage(SHIP, -W / 2, -H, W, H); if (S.landed && ok(HOME)) { const q = W * .25, hop = CALM ? 0 : Math.max(0, Math.sin(t * 5)) * (VOICE.busy() ? 3 : 0); g.drawImage(HOME, -q * .46, -H * .845 - q * .8 - hop, q, q * .8) } g.restore() } for (let q = -((S.far * o.speed) % o.W); q < w; q += o.W) g.drawImage(o.c, q, h - o.H, o.W, o.H) });

  /* the star: it comes, and it waits a little at its place before it goes by */
  if (b) { b.age += dt; if (!b.hit) { if (!CALM) b.x -= S.speed * (b.x > w * .78 ? 1.400 : .86) * dt; b.y = b.y0 + (CALM ? 0 : Math.sin(t * 1.500) * 6); if (!CALM && Math.hypot((b.x - S.x - 12) * .9, b.y - S.y) < b.r + 20) b.meet(); if (CALM && b.age > 6) flap(); if (b.x < -b.r * 2) { b.again++; b.x = w + b.r * 1.600; b.r = S.r * Math.min(1.500, 1 + b.again * .18); b.y0 = mix(b.y0, clamp(S.y, S.top + b.r, ground() - b.r * .6), 1) } } DRAW[S.kind](b, b.r * Math.min(1, b.age * 4) * (b.hit ? Math.max(0, 1 - b.hit * 5) : 1), t); if (b.hit && (b.hit += dt) > .22) S.target = null }
  /* the picture of what the voice is saying */
  const p = S.show; if (p) { p.t += dt; if (p.out) p.out += dt * 3.200; const in1 = clamp(p.t * 3.400), e = 1 + 2.200 * (in1 - 1) ** 3 + 1.200 * (in1 - 1) ** 2, R = Math.min(w * .33, h * .19), r = Math.max(0, CALM ? R : R * e) * (p.out ? Math.max(0, 1 - p.out * .5) : 1), k = clamp(p.t * 2.200), box = $('.aloud'), py = Math.max(h * .36, box ? box.offsetTop + box.offsetHeight + R + 8 : 0), x = CALM ? w * .58 : mix(p.x, w * .58, k), y = CALM ? py : mix(p.y, py, k); g.globalAlpha = p.out ? Math.max(0, 1 - p.out) : 1; g.save(); g.shadowColor = 'rgba(19,33,63,.30)'; g.shadowBlur = 18; g.shadowOffsetY = 7; if (ok(FACE(p.n)) && r > 1) g.drawImage(FACE(p.n), x - r, y - r, r * 2, r * 2); g.restore(); g.globalAlpha = 1; if (p.out >= 1) S.show = null }

  for (const o of S.bits) { o.t += dt * 1.300; o.x += (o.vx - S.pace * .3) * dt; o.y += o.vy * dt; o.vy += 210 * dt; g.globalAlpha = clamp(1 - o.t); star(o.x, o.y, o.r, o.a + o.t * 4) } g.globalAlpha = 1; S.bits = S.bits.filter(o => o.t < 1);
  if (ok(DOVE) && !S.landed) { const n = Math.min(15, Math.floor(S.beat * 16)) % 16, s = clamp(w / 393, .84, 1.160) * (S.mode === 'home' ? .95 : S.goal ? .6 : .74); S.big = S.big ? near(S.big, s, 3, dt) : s; g.save(); g.translate(S.xx, S.y); g.rotate(S.tilt); g.scale(S.big, S.big); g.shadowColor = 'rgba(19,33,63,.28)'; g.shadowBlur = 10; g.shadowOffsetY = 5; g.drawImage(DOVE, (n % 4) * 184, (n >> 2) * 268, 184, 268, -75, -143, 184, 268); g.restore() }
  if (S.target && S.kind === 'ring' && !S.target.hit) DRAW.ring(S.target, S.target.r * Math.min(1, S.target.age * 4), t, true);
  /* whoever does nothing for a while sees a hand that taps */
  if (S.mode === 'play' && S.target && !S.target.hit && (S.quiet += dt) > (S.taught ? 5 : .9)) hint(true);
}
const hint = on => { const e = $('.hand'); if (!on) { S.taught = S.taught || !!e; return e && e.remove() } if (!e) ui.insertAdjacentHTML('beforeend', `<div class="hand" aria-hidden="true">${HAND}</div>`) };

/* one step back, for Escape and for the phone's Back. memory.js, around this page, keeps the history and has to know how many steps there are: from a verse to the first screen, from there to the other games */
let steps = 0, told = 0; const deep = n => { steps = n; Promise.resolve().then(() => { if (steps !== told && BACK && parent !== window) parent.postMessage({ memory: 'deep', n: told = steps }, '*') }) };
const back = () => S.mode === 'home' ? leave() : home();
addEventListener('message', e => { if (parent !== window && e.source === parent && e.origin === location.origin && e.data && e.data.memory === 'back') back() });

/* ---------- the first screen: the dove and one big button ---------- */
const NAME = { star: ['Estrella', 'Star'], picture: ['Dibujo', 'Picture'], ring: ['Arco iris', 'Rainbow'] };
function home() {
  deep(1); const my = ++run; VOICE.stop(); Object.assign(S, { mode: 'home', pace: 30, target: null, show: null, ark: null, landed: false, goal: null, down: false }); root.lang = lang; app.classList.remove('mute');
  ui.innerHTML = `<div class="top">${BACK ? `<button type="button" class="round" data-do="quit">${ICO.back}<span class="sr">${L('Volver a los juegos', 'Back to the games')}</span></button>` : ''}<span class="sp"></span><button type="button" class="round" data-do="lang" aria-label="${L('English', 'Español')}">${L('EN', 'ES')}</button></div>
    <div class="go">${TARGETS.length > 1 ? TARGETS.map(k => `<button type="button" class="pick" data-play="${k}"><canvas width="200" height="200" data-icon="${k}"></canvas><b>${L(...NAME[k])}</b></button>`).join('') : `<button type="button" class="big" data-play="${TARGETS[0]}">${ICO.play}<span class="sr">${L('Jugar', 'Play')}</span></button>`}</div>`;
  for (const c of ui.querySelectorAll('[data-icon]')) { const k = c.dataset.icon, paint = () => { const q = c.getContext('2d'); q.clearRect(0, 0, 200, 200); if (k === 'picture') return q.drawImage(FACE('heart'), 24, 24, 152, 152); if (k === 'star') { q.translate(100, 106); q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 40 : 74; q.lineTo(Math.cos(a) * r, Math.sin(a) * r) } q.closePath(); q.lineJoin = 'round'; q.strokeStyle = '#F0A21A'; q.lineWidth = 22; q.stroke(); q.fillStyle = q.strokeStyle = '#FFD23E'; q.lineWidth = 12; q.stroke(); q.fill(); return q.setTransform(1, 0, 0, 1, 0, 0) } BOW.forEach((col, i) => { const r = 86 - i * 6; q.beginPath(); q.ellipse(100, 100, r * .62, r, 0, 0, 7); q.strokeStyle = col; q.lineWidth = 7; q.stroke() }) }; k === 'picture' && !ok(FACE('heart')) ? FACE('heart').addEventListener('load', paint, { once: true }) : paint() }
  return my;
}

/* ---------- a verse ---------- */
async function play(i, kind) {
  const my = home(); deep(2); const v = KIDS[i], n = v[lang].length, cue = v.cue[lang], pics = v.pic[lang], alive = () => my === run, wait = ms => new Promise(r => { let l = 0; const f = n => { if (l && !SIDE.matches) ms -= Math.min(50, n - l); l = n; ms > 0 ? requestAnimationFrame(f) : r() }; requestAnimationFrame(f) }); pics.forEach(FACE); VOICE.wake(); VOICE.load(v.id);
  Object.assign(S, { mode: 'play', kind, pace: S.speed * .6, y: S.h * .46, v: 0, quiet: 0 }); KEEP.at = i; keep();
  ui.innerHTML = `<div class="top"><button type="button" class="round small" data-do="home">${ICO.home}<span class="sr">${L('Salir', 'Leave')}</span></button></div><div class="aloud"><b>${L('Sin sonido. Léele tú:', 'No sound. Read it aloud:')}</b> ${v[lang].join(' ')} <i>${L(...v.r)}</i></div>`;
  /* a verse of two parts is heard twice on the way, so every verse has three or four stars */
  const order = n < 3 ? [...Array(n).keys(), ...Array(n).keys()] : [...Array(n).keys()], high = [.50, .30, .62, .38];
  for (let q = 0; q < order.length; q++) { const k = order[q];
    const hit = await new Promise(done => { const r = S.r, y = mix(S.top + r, ground() - r * 1.300, high[q % 4]), b = S.target = { n: pics[k], x: CALM ? S.w * .62 : S.w + r * 1.600, y, y0: y, r, age: 0, again: 0, hit: 0, meet: () => { if (b.hit) return; b.hit = .001; done(b) } } }); if (!alive()) return;
    VOICE.hit(); burst(hit.x, hit.y); S.quiet = 0; hint(false); S.show = { n: pics[k], x: hit.x, y: hit.y, t: 0, out: 0 }; await wait(420); if (!alive()) return; await VOICE.say(v.id, cue, k, k); if (!alive()) return; await wait(650); if (!alive()) return; if (S.show) S.show.out = .001; await wait(350); if (!alive()) return }
  /* home to the ark, and the whole verse */
  S.mode = 'end'; S.down = false; hint(false); S.ark = { x: CALM ? S.w * .5 : S.w * 1.700, t: CALM ? 9 : 0 }; harbor(); await wait(CALM ? 300 : 2600); if (!alive()) return; S.landed = true; VOICE.land(); burst(S.goal.x, S.goal.y, 16, .8); await wait(1000); if (!alive()) return;
  await VOICE.say(v.id, cue, 0, n); if (!alive()) return; await wait(250); if (!alive()) return; burst(S.w * .5, S.h * .36, 26, 1.300); KEEP.at = (i + 1) % KIDS.length; keep(); await VOICE.say(v.id, cue, n + 1, n + 1); if (!alive()) return;
  ui.insertAdjacentHTML('beforeend', `<div class="go end"><button type="button" class="big" data-play="${kind}">${ICO.play}<span class="sr">${L('Otro versículo', 'Another verse')}</span></button></div>`);
}

/* inside the site memory.js brings the other games back */
/* on the day of a new version the page around this one can still be an older one (before 0.18). That one doesn't change the page in its frame, so this one does it itself */
const knows = () => { try { return !!parent.MENU.step } catch (e) { return false } };
const leave = () => { keep(); VOICE.stop(); VOICE.loud('auto'); if (!BACK) return; if (parent === window) return location.replace(BACK); if (knows()) return parent.postMessage({ memory: 'games' }, '*');
  parent.postMessage({ memory: 'wait' }, '*'); fetch(BACK).then(r => { if (!r.ok) throw Error(r.status); location.replace(BACK) }).catch(() => parent.postMessage({ memory: 'lost' }, '*')) };
app.addEventListener('pointerdown', e => { VOICE.wake(); if (e.target.closest('button') || S.mode !== 'play') return; e.preventDefault(); S.down = true; S.hold = .42; flap() });
['pointerup', 'pointercancel', 'blur'].forEach(n => addEventListener(n, () => { S.down = false }));
document.addEventListener('click', e => { const p = e.target.closest('[data-play]'), d = e.target.closest('[data-do]'); VOICE.wake(); if (p) return void play(KEEP.at, p.dataset.play); if (!d) return; const a = d.dataset.do; if (a === 'quit') leave(); if (a === 'home') home(); if (a === 'lang') { lang = L('en', 'es'); keep(); home() } });
addEventListener('keydown', e => { if (/^( |ArrowUp|Enter)$/.test(e.key) && S.mode === 'play' && !document.activeElement.closest?.('button')) { e.preventDefault(); if (!e.repeat) flap() } if (e.key === 'Escape') back() });
addEventListener('contextmenu', e => e.preventDefault()); addEventListener('resize', size); const turned = () => { S.down = false; if (!away()) return VOICE.wake(); keep(); VOICE.doze() }; document.addEventListener('visibilitychange', turned); SIDE.addEventListener('change', turned); addEventListener('pagehide', () => VOICE.loud('auto'));
home(); size(); requestAnimationFrame(frame); window.__kids = { S, VOICE, play, home, KIDS, get lang() { return lang } };
/* on the site this page stands in the frame that memory.js opened, and 'ready' tells it how far the clock of the phone reaches */
if (parent !== window && BACK) parent.postMessage({ memory: 'ready' }, '*');
}
