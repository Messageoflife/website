{
/* VUELA, FLY. One tap is one beat of the wings. The clouds carry words, and only the right ones bring the dove to the ark: first the words of the verse, then the book, the chapter and
   the verse number. Three feathers: falling into the water, crashing and wrong words cost one, and four right in a row bring one back. */
const SIDE = matchMedia('(orientation:landscape) and (max-height:480px) and (pointer:coarse)');   /* the same as .turn in memory.css: the message covers the game */
const PIC = 'memory/', FW = 184, FH = 268, BX = 75, BY = 143, CW = 620, CH = 260;
const mix = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = x => x * x * (3 - 2 * x), near = (a, b, v, dt) => a + (b - a) * (1 - Math.exp(-dt * v)), TAU = Math.PI * 2;
const FEATHER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="va" d="M6.300 17.700C4.600 10.800 10 3.600 20.600 3.400 20.900 13.400 13.400 19.600 6.300 17.700Z"/><path class="sh" d="M3.200 20.800 15 9"/></svg>';
const VANE = typeof Path2D === 'function' ? new Path2D('M6.3 17.7C4.6 10.8 10 3.6 20.6 3.4 20.9 13.4 13.4 19.6 6.3 17.7Z') : null;
let ART; const art = () => {
  if (ART) return ART; const load = n => { const i = new Image(); i.onload = () => now?.redraw?.(); i.onerror = () => setTimeout(() => { i.src = PIC + n }, 2500); i.src = PIC + n; return i }, ok = i => i.complete && i.naturalWidth ? i : null, P = { dove: load('dove.webp'), cloud: load('clouds.webp') }, X = ART = { get dove() { return ok(P.dove) }, get cloud() { return ok(P.cloud) }, rain: null, night: null };
  const tint = c => { const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH * 3; const g = cv.getContext('2d'); g.drawImage(P.cloud, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = c; g.fillRect(0, 0, CW, CH * 3); return cv };
  P.cloud.addEventListener('load', () => { X.rain = tint('rgba(40,54,92,.74)'); X.night = tint('rgba(62,84,138,.60)'); X.grey = tint('rgba(120,138,172,.50)') }); return X;
};
/* the light of each hour: top of the sky, middle, above the horizon, horizon, sea far and near. Two of them: at the start and at the end of the flight */
const DAY = [[[18, 36, 78], [40, 78, 138], [122, 152, 194], [226, 205, 190], [150, 160, 186], [24, 52, 100]], [[20, 50, 108], [46, 102, 176], [126, 178, 222], [255, 232, 186], [202, 208, 206], [26, 78, 138]]];
const HOURS = {
  day: DAY, gold: [[[30, 34, 74], [92, 70, 110], [212, 132, 110], [255, 206, 140], [206, 150, 128], [52, 52, 98]], [[34, 52, 104], [96, 104, 160], [232, 170, 140], [255, 226, 170], [226, 184, 152], [48, 72, 124]]],
  rain: [[[14, 22, 42], [34, 48, 76], [70, 88, 118], [120, 134, 156], [70, 90, 116], [20, 38, 66]], [[20, 46, 92], [52, 92, 146], [132, 166, 200], [240, 222, 188], [170, 186, 196], [26, 70, 118]]],
  night: [[[5, 9, 26], [11, 20, 50], [24, 40, 82], [52, 72, 120], [34, 52, 96], [8, 18, 44]], [[10, 20, 52], [28, 52, 104], [84, 112, 160], [214, 190, 168], [116, 130, 160], [16, 40, 86]]],
  deep: [[[10, 40, 70], [22, 88, 124], [116, 176, 186], [238, 224, 190], [120, 170, 180], [14, 70, 104]], [[12, 52, 88], [34, 116, 152], [150, 206, 206], [255, 238, 198], [150, 196, 198], [16, 84, 120]]]
};

function sky(el, c, D) {
  const X = art(), back = c.canvas(), air = c.canvas(), still = c.calm; let seen = '', gates = [], dust = [], falls = [], rings = [], trail = [], bow = 0, glow = 0, started = false;
  const S = c.air = { c, el, X, still, mode: 'wait', w: 0, h: 0, x: 0, y: 0, v: 0, tilt: 0, beat: 1, lag: 0, top: 0, sea: 0, floor: 0, k: 1, t: 0, far: 0, pace: 26, gate: null, gates, held: false, left: 3, row: 0, score: 0, p: 0, safe: 0, shake: 0, push: 0, fast: 1, lit: 1, light: 0, D };
  const M = S.M = D.dangers.map(f => f(S)), all = (k, ...x) => M.forEach(m => m[k]?.(...x));
  const box = e => { const r = e.getBoundingClientRect(), o = el.getBoundingClientRect(); return { top: r.top - o.top, bottom: r.bottom - o.top } };
  S.room = () => { const st = el.dataset.stage, H = S.h = air.h; S.w = air.w; S.floor = H - Math.max(44, H * .075) - (parseFloat(getComputedStyle(el).getPropertyValue('--sb')) || 0) * .5; if (st === 'play') { S.top = box(c.hand).top + 24; S.x = S.w * .24 } else { const g = box($('.gap', el)); S.top = g.top + 20; S.floor = g.bottom; S.x = st === 'end' ? S.w * .33 : S.w * .46 } S.sea = S.floor; S.k = clamp((S.floor - S.top) / 340, .84, 1.3); all('room') };
  const mid = () => (S.top + S.sea) / 2 + (el.dataset.stage === 'play' ? 0 : 14);
  S.wing = quiet => { S.beat = 0; if (!quiet) SOUND.flap?.() };
  S.flap = () => { if (S.mode === 'rest') return; if (S.held) { S.held = false; c.hold?.(false) } if (S.mode === 'wait') { S.mode = 'fly'; c.off?.() } S.v = -(D.flap || 318) * S.k; S.wing() };
  S.puff = (x, y, n, r, color = '255,252,240', speed = 90) => { if (still) return; for (let k = 0; k < n; k++) { const a = k / n * TAU + Math.random() * .6; dust.push({ x, y, vx: Math.cos(a) * speed * (.6 + Math.random() * .6), vy: Math.sin(a) * speed * .7 - 14, r: r * (.7 + Math.random() * .7), t: 0, color }) } };
  S.shout = (es, en) => { const b = $('.shout', el); if (!b) return; b.innerHTML = T(es, en); b.getAnimations?.().forEach(a => a.cancel()); b.animate?.([{ opacity: 0, transform: 'translate(-50%,10px) scale(.8)' }, { opacity: 1, transform: 'translate(-50%,0) scale(1)', offset: .18 }, { opacity: 1, transform: 'translate(-50%,0) scale(1)', offset: .74 }, { opacity: 0, transform: 'translate(-50%,-12px) scale(1)' }], { duration: 1500, easing: 'ease-out' }) };

  /* ---------- a row of clouds ---------- */
  const PLACE = { 1: [.5], 2: [.25, .76], 3: [.12, .47, .82] };
  S.slotY = (i, n) => S.top + 8 + (S.sea - S.top - 22) * PLACE[n][i];
  S.row0 = (words, good, more = {}) => {
    if (still) { gates.forEach(g => g.s.forEach(s => s.b.remove())); gates.length = 0 }
    const n = words.length, hold = $('.air', el), G = { n, good, born: 0, done: false, big: more.big, s: [] };
    words.forEach((w, i) => { const b = document.createElement(still ? 'button' : 'span'); if (still) { b.type = 'button'; b.onclick = () => S.pick?.(i); if (i === good) b.dataset.right = '' } b.className = 'wd' + (more.big ? ' big' : ''); b.innerHTML = '<span></span>'; b.firstChild.textContent = w; if (w.length > 15) b.classList.add('two'); hold.append(b);
      const r = b.firstChild.getBoundingClientRect(), cw = clamp(r.width * 1.3 + 78, 170, 320) * (D.small || 1); G.s.push({ b, i, tw: r.width, th: r.height, w: cw, h: Math.max(r.height > 34 ? 118 : 92, cw * .39) * (D.small || 1), y: S.slotY(i, n), dx: 0, pic: (i * 2 + Math.floor(Math.random() * 3)) % 3, flip: Math.random() > .5, p: Math.random() * 6, a: 0, rain: 0, pop: 0 }) });
    const W = Math.max(...G.s.map(s => s.w)); G.w = W; G.x = still ? S.w * .62 : S.w + W * .5; G.hit = S.x + 30; G.rush = 430; G.time = more.time || 2.6; G.cruise = Math.max(60, (G.x - G.hit - G.rush * .34) / G.time); gates.push(G); S.gate = G; all('gate', G); if (still) c.redraw?.(); return G;
  };
  S.clear = () => { gates.forEach(g => { g.done = true; g.s.forEach(s => s.gone = 1) }); S.gate = null };
  S.good = (G, i) => { const s = G.s[i]; G.done = true; S.gate = null; s.pop = .001; glow = 1; s.b.hidden = true; S.puff(G.x + s.dx, s.y, 9, 15); S.row++; const plus = 10 * Math.min(5, S.row); S.score += plus; if (S.row % 4 === 0 && S.left < 3) { S.left++; SOUND.ting?.(); S.shout('Una pluma más', 'One more feather') } all('right', G); if (still) S.y = s.y };
  S.bad = (G, i) => { const s = G.s[i], ok = G.s[G.good]; G.done = true; S.gate = null; s.rain = .001; ok.b.classList.add('ok'); ok.ok = 1; all('wrong', G); if (still) { S.y = s.y; c.redraw?.() } };
  /* a feather is lost. kind: word, water, wall, hawk, storm. The storm only takes the feather: it says nothing about how well the words are known */
  S.hurt = kind => {
    if (S.safe > 0 && kind !== 'word' || S.mode !== 'fly') return false; S.left--; S.row = 0; S.safe = 1.5; S.shake = 1; if (!still) falls.push({ x: S.x - 12, y: S.y + 4, t: 0, s: Math.random() > .5 ? 1 : -1 }); if (kind !== 'word') { if (kind !== 'storm') { c.miss++; c.slip++ } SOUND.hit?.() } all('hurt', kind); feathers(c); if (S.left <= 0) c.out?.(); return true;
  };

  /* ---------- pictures ---------- */
  const H2 = HOURS[D.hour || 'day'], rgb = (k, j) => `rgb(${H2[0][j].map((x, i) => Math.round(mix(x, H2[1][j][i], k)))})`, sunX = D.sun ?? .78;
  const STARS = Array.from({ length: 46 }, (_, i) => [(i * .6180339) % 1, ((i * .7548777) % 1) ** 1.2, .5 + (i * .37 % 1) * .9]);
  const paintBack = (k, hz) => {
    const { g, w, h } = back, warm = D.hour === 'night' || D.hour === 'rain' ? k : .5 + k * .5; let f = g.createLinearGradient(0, 0, 0, hz); f.addColorStop(0, rgb(k, 0)); f.addColorStop(.44, rgb(k, 1)); f.addColorStop(.84, rgb(k, 2)); f.addColorStop(1, rgb(k, 3)); g.fillStyle = f; g.fillRect(0, 0, w, hz + 1);
    if (D.hour === 'night') { g.fillStyle = '#fff'; for (const [x, y, r] of STARS) { g.globalAlpha = (1 - k) * (.35 + r * .4) * (1 - y * .7); g.beginPath(); g.arc(x * w, y * hz, r, 0, 7); g.fill() } g.globalAlpha = 1; const mx = w * .82, my = S.top + 34; f = g.createRadialGradient(mx, my, 0, mx, my, 90); f.addColorStop(0, `rgba(220,230,255,${.35 * (1 - k)})`); f.addColorStop(1, 'rgba(220,230,255,0)'); g.fillStyle = f; g.fillRect(mx - 90, my - 90, 180, 180) }
    f = g.createRadialGradient(w * sunX, hz, 0, w * sunX, hz, w * .62); f.addColorStop(0, `rgba(255,238,196,${.95 * warm})`); f.addColorStop(.22, `rgba(255,226,170,${.5 * warm})`); f.addColorStop(1, 'rgba(255,224,170,0)'); g.fillStyle = f; g.fillRect(0, 0, w, hz);
  };
  const paintSea = (g, k, hz) => {
    const { w, h, t } = S, f = g.createLinearGradient(0, hz, 0, h); f.addColorStop(0, rgb(k, 4)); f.addColorStop(Math.min(.9, 60 / Math.max(61, h - hz)), rgb(k, 5)); f.addColorStop(1, D.hour === 'night' ? '#050D22' : '#0F2A58'); g.fillStyle = f; const sw = S.swell || 0; g.beginPath(); g.moveTo(0, h); if (sw) for (let x = 0; x <= w + 12; x += 12) g.lineTo(x, hz + Math.sin(x * .021 + S.far * .012 + t * 1.3) * sw + Math.sin(x * .047 - t * 1.9) * sw * .45); else { g.lineTo(0, hz); g.lineTo(w, hz) } g.lineTo(w, h); g.fill();
    if (sw) { g.strokeStyle = 'rgba(232,242,255,.65)'; g.lineWidth = 1.600; g.beginPath(); for (let x = 0; x <= w + 12; x += 12) g.lineTo(x, hz + Math.sin(x * .021 + S.far * .012 + t * 1.3) * sw + Math.sin(x * .047 - t * 1.9) * sw * .45); g.stroke() }
    const warm = D.hour === 'night' || D.hour === 'rain' ? .25 + k * .6 : .9; for (let i = 0; i < 26; i++) { const r = (i * .618) % 1, d = i / 26, y = hz + 5 + sw + (h - hz) * d * d * .94, z = .35 + d, L = w * 1.3, x = ((r * L * 3 - S.far * (.25 + d * 1.1)) % L + L) % L - w * .15, n = Math.exp(-(((x - w * sunX) / (w * .3)) ** 2)) * warm; g.globalAlpha = (.14 + .5 * n) * (.55 + .45 * Math.sin(t * (1 + r) + i)); g.fillStyle = n > .4 ? '#FFEFC6' : '#DDE9F6'; g.beginPath(); g.ellipse(x, y, 13 * z * (1 + r), 1.1 * z, 0, 0, 7); g.fill() } g.globalAlpha = 1;
  };
  S.ark = (g, x, y, s) => {
    g.save(); g.translate(x, y); g.scale(s, s); const body = (top, low) => { const f = g.createLinearGradient(-40, 0, 46, 0); f.addColorStop(0, top); f.addColorStop(1, low); return f }, hull = () => { g.beginPath(); g.moveTo(-50, -19); g.quadraticCurveTo(-44, -14, -32, -14.5); g.lineTo(30, -14.5); g.quadraticCurveTo(42, -14, 48, -20); g.quadraticCurveTo(45, 1, 30, 3); g.lineTo(-31, 3); g.quadraticCurveTo(-46, 1, -50, -19) };
    g.fillStyle = 'rgba(16,38,80,.34)'; g.beginPath(); g.ellipse(-3, 3, 52, 3.4, 0, 0, 7); g.fill(); g.fillStyle = body('#5E4630', '#A97F4E'); g.fillRect(-27, -25, 52, 11); g.fillStyle = body('#46331F', '#8A653B'); g.beginPath(); g.moveTo(-32, -24); g.lineTo(-25, -33); g.lineTo(23, -33); g.lineTo(30, -24); g.closePath(); g.fill(); g.fillStyle = '#FFE3A0'; for (let i = 0; i < 4; i++) g.fillRect(-19 + i * 11.5, -21.5, 3.6, 4);
    g.fillStyle = body('#4E3823', '#9C7344'); hull(); g.fill(); g.strokeStyle = 'rgba(28,18,10,.32)'; g.lineWidth = .9; for (const q of [-9.5, -4.5]) { g.beginPath(); g.moveTo(-46 + (q + 9.5) * .5, q); g.quadraticCurveTo(0, q + 3, 45 - (q + 9.5) * .5, q); g.stroke() } g.restore();
  };
  const rainbow = (g, x, y, R, a) => { const f = g.createRadialGradient(x, y, R * .84, x, y, R), L = [[0, '150,120,210', 0], [.14, '128,130,220', .5], [.3, '96,160,225', .62], [.46, '120,200,150', .6], [.62, '250,226,120', .66], [.78, '248,170,96', .62], [.9, '235,110,100', .5], [1, '235,110,100', 0]]; L.forEach(([o, q, z]) => f.addColorStop(o, `rgba(${q},${z * a})`)); g.fillStyle = f; g.beginPath(); g.arc(x, y, R, Math.PI, 0); g.arc(x, y, R * .84, 0, Math.PI, true); g.fill() };
  S.cloud = (g, im, n, flip, x, y, w, h, a = 1) => { if (!im || a <= 0) return; g.globalAlpha = a; g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.drawImage(im, 0, n * CH, CW, CH, -w / 2, -h * .7, w, h); g.restore(); g.globalAlpha = 1 };
  const FAR = [[.1, .30, .34, 0], [.62, .18, .26, 1], [1.05, .44, .42, 2], [1.5, .25, .3, 0]];

  c.sized = (c.sized || []).concat(() => { seen = ''; S.room() });
  return {
    tick(t, dt) {
      S.t = t; const g = air.g, w = S.w = air.w, h = S.h = air.h, st = el.dataset.stage, play = st === 'play', cl = X.cloud; if (!started) { started = true; S.room(); S.y = mid(); S.xx = S.x }
      if (play && !still && ($('.sheet') || S.away || SIDE.matches)) { S.away = false; if (S.mode === 'fly' && !S.held) { S.held = true; c.hold?.(true) } }
      const frozen = S.held || !!$('.sheet'), fly = play && S.mode === 'fly' && !frozen && !still, G = S.gate; S.p = c.p; S.push = 0; S.fast = 1; S.lit = 1;
      if (fly) { S.safe = Math.max(0, S.safe - dt); all('step', dt) }
      /* the air goes by: fast after every cloud, then calm enough to read */
      if (G && fly) G.born += dt; const want = frozen ? 0 : G && fly ? (G.cruise + G.rush * Math.exp(-G.born / .34)) * S.fast : 30; S.pace = still ? 0 : G && fly ? want : near(S.pace, want, 6, dt); const go = S.go = S.pace * dt; S.far += go; for (const q of gates) if (!still) q.x -= go;

      /* ---------- the dove ---------- */
      if (still) { if (!play || S.mode !== 'fly') S.y = mid() }
      else if (fly) {
        S.v = clamp(S.v + ((D.g || 1020) + S.push) * S.k * dt, -520 * S.k, 470 * S.k); S.y += S.v * dt; if (S.y < S.top) { S.y = S.top; S.v = Math.max(0, S.v) }
        if (S.y > S.sea - 9) { S.y = S.sea - 9; S.v = -430 * S.k; S.wing(1); SOUND.splash?.(); S.puff(S.x, S.sea, 8, 5, '226,238,252', 120); for (let i = 0; i < 2; i++) rings.push({ x: S.x, y: S.sea + 5, t: -i * .16 }); S.hurt('water') }
        all('after', dt);
        if (S.gate === G && G && !G.done && S.mode === 'fly') { /* which cloud does it touch? */
          const on = s => (s.fade ?? 1) > .4 && Math.abs(S.y - s.y) < (G.reach || Math.max(30, s.h * .40)), dx = s => G.x + s.dx - G.hit; let s = G.s.filter(s => Math.abs(dx(s)) < 20 && on(s)).sort((a, b) => Math.abs(S.y - a.y) - Math.abs(S.y - b.y))[0]; const aim = G.s.reduce((b, s) => Math.abs(s.y - S.y) < Math.abs(b.y - S.y) ? s : b); if (G.aim !== aim.i) { G.aim = aim.i; G.s.forEach(s => s.b.classList.toggle('aim', s === aim)) }
          if (s) S.pick?.(s.i); else if (G.x - G.hit < -34) { G.done = true; S.gate = null; S.row = 0; G.s[G.good].b.classList.add('ok'); G.s[G.good].ok = 1; all('wrong', G); S.miss?.() } }
      } else if (!frozen || S.mode !== 'fly') { S.lag -= dt; if (S.lag < 0) { S.lag = play ? .8 : 1.05; S.wing(1) } S.y = near(S.y, mid() + Math.sin(t * 1.7) * 7, play ? 3.4 : 5, dt); S.v = Math.cos(t * 1.7) * 20 }
      S.beat = Math.min(1, S.beat + dt / (fly ? .38 : .78)); S.tilt = near(S.tilt, clamp(S.v / 900, -.34, .46), 10, dt); S.shake = Math.max(0, S.shake - dt * 1.9); glow = Math.max(0, glow - dt * 1.9); S.xx = S.xx == null || still ? S.x : near(S.xx, S.x, 3, dt);

      /* ---------- the picture ---------- */
      const light = S.light = st === 'end' ? 1 : st === 'read' ? .2 : mix(.05, .8, c.p), hz = play ? S.sea : S.sea + 8, hb = play ? S.floor : hz, q = [light.toFixed(2), hb.toFixed(0), back.w, back.h].join(); if (q !== seen) { seen = q; paintBack(light, hb + 2) }
      g.clearRect(0, 0, w, h); bow = st === 'end' ? still ? 1 : Math.min(1, bow + dt * .5) : 0; if (bow) rainbow(g, w * .56, hz + 6, Math.min(w * .56, hz * .8), soft(bow) * .62);
      const farIm = D.hour === 'night' ? X.night : D.hour === 'rain' ? X.grey : cl; for (const [x, y, s, n] of FAR) { const L = w * 1.6, px = ((x * w - S.far * .16) % L + L) % L - w * .3; S.cloud(g, farIm, n, n === 1, px, hb * (play ? mix(.5, 1, y) : mix(.3, .9, y)), CW * s, CH * s, D.hour === 'night' ? .3 : .44) }
      all('behind', g, play);
      const ap = st === 'end' ? 1 : play && !D.noark ? c.p : 0; if (ap > .02) { const z = S.arkp = st === 'end' && !still ? near(S.arkp ?? .8, 1, 2, dt) : ap; S.ark(g, mix(w * 1.16, w * .76, soft(z)), hz + 3, mix(.42, st === 'end' ? 1 : .74, z)) }
      paintSea(g, light, hz); rings = rings.filter(o => (o.t += dt) < .9); for (const o of rings) { o.x -= go; if (o.t < 0) continue; const k = o.t / .9; g.globalAlpha = (1 - k) * .8; g.strokeStyle = '#fff'; g.lineWidth = 2 - k; g.beginPath(); g.ellipse(o.x, o.y, 10 + k * 46, 3 + k * 9, 0, 0, 7); g.stroke() } g.globalAlpha = 1;
      if (play) all('back', g);

      /* the clouds with the words */
      for (const Q of gates) for (const s of Q.s) {
        s.a = s.gone ? still ? 0 : Math.max(0, s.a - dt * 4) : Q.done && !s.rain && !s.ok && !s.pop ? Math.max(.35, s.a - dt * 2) : still ? 1 : Math.min(1, s.a + dt * 5); if (s.pop) s.pop = still ? 1 : Math.min(1, s.pop + dt * 3.1); if (s.rain) s.rain = still ? 1 : Math.min(1, s.rain + dt * 5);
        const x = Q.x + s.dx, y = s.y + (still || D.nobob ? 0 : Math.sin(t * 1.3 + s.p) * 2.2), big = 1 + .28 * soft(s.pop), a = s.a * (1 - soft(s.pop)) * (s.fade ?? 1); if (!D.nocloud) S.cloud(g, D.hour === 'night' ? X.night : cl, s.pic, s.flip, x, y, s.w * big, s.h * big, a); if (D.hour === 'night' && S.lit > .02 && !D.nocloud) S.cloud(g, cl, s.pic, s.flip, x, y, s.w * big, s.h * big, a * Math.min(1, S.lit)); if (s.rain && !D.nocloud) S.cloud(g, X.rain, s.pic, s.flip, x, y, s.w, s.h, s.a * s.rain * .8);
        if (!s.b.hidden) { s.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; s.b.style.opacity = (s.fade ?? 1) * (Q.done ? s.a : s.a * (D.hour === 'night' ? S.word ?? 1 : 1)) }
      }
      for (let i = gates.length - 1; i >= 0; i--) { const Q = gates[i]; if (Q.done && (Q.x < -200 || Q.s.every(s => s.a <= 0))) { Q.s.forEach(s => s.b.remove()); gates.splice(i, 1) } }
      dust = dust.filter(o => (o.t += dt * 1.9) < 1); for (const o of dust) { o.x += (o.vx - S.pace * .6) * dt; o.y += o.vy * dt; const k = 1 - o.t, R = o.r * (1 + o.t); g.globalAlpha = k * .85; const f = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, R); f.addColorStop(0, `rgba(${o.color},1)`); f.addColorStop(1, `rgba(${o.color},0)`); g.fillStyle = f; g.beginPath(); g.arc(o.x, o.y, R, 0, 7); g.fill() } g.globalAlpha = 1;
      if (play) all('front', g);
      /* a row of right words leaves a trail of light */
      if (play && !still) { trail.push({ x: S.xx - 26, y: S.y + 3 }); if (trail.length > 34) trail.shift(); for (const o of trail) o.x -= go * .9 + 1.2; const z = clamp(S.row / 5); S.glow = near(S.glow || 0, z, 4, dt); if (S.glow > .03) { g.lineCap = 'round'; for (let i = 1; i < trail.length; i++) { const k = i / trail.length; g.globalAlpha = k * k * .55 * S.glow; g.strokeStyle = '#FFE49A'; g.lineWidth = 2 + k * 11 * S.glow; g.beginPath(); g.moveTo(trail[i - 1].x, trail[i - 1].y); g.lineTo(trail[i].x, trail[i].y); g.stroke() } g.globalAlpha = 1 } } else trail.length = 0;
      if (glow > 0) { const R = 84 * (1.3 - glow * .3), f = g.createRadialGradient(S.xx, S.y, 0, S.xx, S.y, R); f.addColorStop(0, `rgba(255,236,178,${glow * .85})`); f.addColorStop(1, 'rgba(255,226,150,0)'); g.fillStyle = f; g.fillRect(S.xx - R, S.y - R, R * 2, R * 2) }
      if (VANE) { falls = falls.filter(o => (o.t += dt) < 2.6 && o.y < S.sea); for (const o of falls) { o.y += (26 + 34 * Math.abs(Math.cos(o.t * 2.6))) * dt; o.x -= S.pace * .25 * dt; const x = o.x + Math.sin(o.t * 2.6) * 20 * o.s; g.save(); g.translate(x, o.y); g.rotate(.7 * o.s + Math.cos(o.t * 2.6) * .7 * o.s); g.scale(1.25, 1.25); g.translate(-12, -12); g.globalAlpha = clamp((2.6 - o.t) * 1.6); g.fillStyle = '#fff'; g.fill(VANE); g.strokeStyle = '#8FA4CE'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(3.2, 20.8); g.lineTo(15, 9); g.stroke(); g.restore() } g.globalAlpha = 1 }
      if (X.dove) { const n = Math.min(15, Math.floor(S.beat * 16)) % 16, s = S.size = (play ? .6 : .78) * clamp(w / 393, .86, 1.12); g.save(); g.globalAlpha = S.safe > 0 && fly ? .55 + .45 * Math.cos(S.safe * 26) : 1; g.translate(S.xx + (S.shake ? Math.sin(t * 52) * 4 * S.shake : 0), S.y); g.rotate(S.tilt); g.scale(s, s); g.drawImage(X.dove, (n % 4) * FW, (n >> 2) * FH, FW, FH, -BX, -BY, FW, FH);
        if (st === 'end') { g.translate(61, 3); g.rotate(.5); g.strokeStyle = '#5F7A3A'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(12, 3, 27, -3); g.stroke(); for (const [x, y, r, m] of [[5, 0, -.75, 0], [9, 2, .85, 1], [15, 1, -.7, 0], [19, 0, .8, 1], [26, -3, -.1, 0]]) { g.save(); g.translate(x, y); g.rotate(r); S.leaf(g, 15, m); g.restore() } } g.restore() }
      if (play) all('over', g); hud(c);
    },
    size() { seen = ''; S.room(); S.gate?.s.forEach((s, i) => s.y = S.slotY(i, S.gate.n)) },
    end() { S.clear(); $('.air', el)?.remove(); $('.shout', el)?.remove(); S.mode = 'wait'; S.lag = 0; S.safe = 0; c.fit(); S.room(); seen = '';
      /* the finish of a flight: points first */
      const K = KEEP.dove = KEEP.dove && typeof KEEP.dove === 'object' ? KEEP.dove : {}, was = +K[c.n] || 0, rec = S.score > was; if (rec) { K[c.n] = S.score; keep() } const dl = $('.done dl', el), m = $('.know dd', el)?.innerHTML; if (dl) dl.innerHTML = `<div><dt>${T('Puntos', 'Points')}</dt><dd>${S.score}</dd></div><div><dt>${rec && was ? T('¡Récord!', 'New best!') : T('Récord', 'Best')}</dt><dd>${Math.max(was, S.score)}</dd></div><div class="know"><dt>${T('Lo sabes', 'You know it')}</dt><dd>${m}</dd></div>` }
  };
}
/* one leaf of the olive tree */
const leafOn = (g, l, light) => { g.fillStyle = light ? '#8BA55A' : '#6F8F45'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .47, -l * .31, l, 0); g.quadraticCurveTo(l * .47, l * .31, 0, 0); g.fill() };
const feathers = c => { const f = $('.fe', c.el), S = c.air; if (!f) return; f.setAttribute('aria-label', `${c.lang === 'es' ? 'Plumas' : 'Feathers'}: ${Math.max(0, S.left)}`); $$('i', f).forEach((x, i) => x.classList.toggle('out', i >= S.left)) };
const hud = c => { const S = c.air, e = $('.pts', c.el), s = S.row > 1 ? `${S.score}<u>×${Math.min(5, S.row)}</u>` : `${S.score}`; if (e && e.dataset.s !== s) { e.dataset.s = s; e.innerHTML = s; feathers(c) } };

const pieces = text => { let top = 3, U; do U = cut(text, 14, top++); while (U.length > 13 && top < 7); return U };
async function flight(c) {
  const S = c.air, D = S.D, U = pieces(c.text), s = spot(c.v), key = x => flat(x).replace(/[^\p{L}\p{N} ]/gu, ''), alive = () => c.alive();
  const STEP = [...U.map(u => ({ i: u.i, tile: u.tile })), ...['b', 'c', 'v'].map(p => ({ i: p, tile: s[p], p }))];
  const size = Math.max(4, Math.round(c.text.split(/\s+/).length / U.length)), other = mixed(VERSES.filter(v => v.id !== c.v.id)).slice(0, 8).flatMap(v => cut(v[c.lang], size, 3));
  if (!$('.fe', c.el)) $('.say', c.el).insertAdjacentHTML('beforeend', `<b class="pts">0</b><span class="fe" role="img">${`<i>${FEATHER}</i>`.repeat(3)}</span>`);
  const play = again => new Promise(async done => {
    c.part = 0; S.left = 3; S.row = 0; S.score = 0; S.safe = 0; c.p = 0; S.M.forEach(m => m.start?.()); c.paint(U); c.fit(); S.room(); S.mode = 'wait'; S.lag = 0;
    c.hand.innerHTML = `<button type="button" class="flap"><span class="sr">${T('Volar', 'Fly')}</span></button><div class="air"></div><p class="shout" aria-hidden="true"></p>`; feathers(c);
    if (c.calm) { c.tip('Toca la nube que sigue.', 'Tap the next cloud.'); S.mode = 'fly' } else c.tip('Toca para volar.', 'Tap to fly.');
    $$('.cite .u', c.el).forEach(x => x.classList.remove('got')); $$('.u', c.verse).concat($$('.cite .u', c.el)).forEach((x, k) => setTimeout(() => { if (!alive() || x.classList.contains('got')) return; x.classList.add('off'); $('.w', x).setAttribute('aria-hidden', 'true') }, c.calm ? 0 : k * 26));
    await new Promise(ok => { if (c.calm) return setTimeout(ok, 30); c.off = () => { c.off = null; ok() } }); if (!alive()) return;
    c.begin(STEP.length); c.spoilt = !!again; let k = 0, back = [];
    const tips = () => { const p = STEP[k].p; if (p) c.tip(...REF.tip[p]); else if (k < 2 && !c.calm) c.tip(...(k && D.tip || ['Entra en la palabra que sigue.', 'Fly into the next word.'])); else c.tip('', '') };
    const ask = () => {
      if (!alive() || S.mode === 'rest') return; const q = STEP[k], most = S.sea - S.top < 236 ? 2 : 3; let n = Math.min(most, D.rows ? D.rows(S, k, STEP.length) : k < 2 ? 2 : 3), words; if (c.slip >= 3) n = 2;
      if (q.p) { words = REF.near(c, q.p, n); if (q.p !== 'b' && !/-/.test(q.tile)) words.sort((a, b) => a - b); else words = mixed(words) }
      /* the wrong ones come from the same verse, close by: you have to know it */
      else { const used = new Set([key(q.tile)]), pick = [], add = t => { if (t && pick.length < n - 1 && !used.has(key(t))) { used.add(key(t)); pick.push(t) } }; back.splice(0, 1).forEach(add); mixed(U.slice(k + 1, k + 4)).forEach(u => add(u.tile)); if (k > 1) mixed(U.slice(Math.max(0, k - 4), k - 1)).forEach(u => add(u.tile)); [...other].sort((a, b) => Math.abs(a.tile.length - q.tile.length) - Math.abs(b.tile.length - q.tile.length)).slice(0, 12).sort(() => Math.random() - .5).forEach(u => add(u.tile)); words = mixed([q.tile, ...pick]) }
      c.want = q.tile; c.point(q.i); tips(); const long = Math.max(...words.map(w => w.length)), [a, b] = D.read || [2.5, 2]; S.k2 = k / STEP.length; S.row0(words, words.findIndex(w => same(w, q.tile)), { big: q.p && q.p !== 'b', time: mix(a, b, S.k2) + Math.min(.9, long * .028) + (k < 2 ? .4 : 0) });
    };
    S.miss = () => { SOUND.wrong(); ask() };
    S.pick = i => {
      const g = S.gate, q = STEP[k]; if (!g || g.done || !alive()) return; const ok = i === g.good || same(g.s[i].b.textContent, q.tile);
      if (ok) { c.right(q.i, g.s[i].b.firstChild); S.good(g, i); k++; feathers(c); if (k >= STEP.length) { S.pick = null; c.point(null); c.tip('', ''); S.mode = 'rest'; c.redraw?.(); return done() } ask() }
      else { c.wrong(g.s[i].b.firstChild); if (!q.p) back.push(g.s[i].b.textContent); S.bad(g, i); S.hurt('word'); if (S.left > 0) c.calm ? setTimeout(ask, 900) : ask() }
    };
    /* no feathers left: read it once more, then fly again with three */
    c.out = () => { S.pick = null; S.mode = 'rest'; S.lag = .3; setTimeout(() => { if (!alive()) return; S.clear(); c.point(null); c.redraw?.(); c.tip('Míralo una vez más y vuelve a volar.', 'Look at it once more, then fly again.'); c.paint(U); $$('.cite .u', c.el).forEach(x => { x.classList.remove('off'); $('.w', x).removeAttribute('aria-hidden') }); c.hand.insertAdjacentHTML('beforeend', `<button type="button" class="gold" data-go>${T('Volar otra vez', 'Fly again')}</button>`); $('[data-go]', c.hand).onclick = () => play(true).then(done); rest() }, c.calm ? 900 : 900) };
    c.hold = on => { if (on) c.tip('Toca para seguir.', 'Tap to go on.'); else if (STEP[k]) tips() };
    ask();
  });
  await wait(c.calm ? 0 : 60); if (!alive()) return;
  c.el.onpointerdown = e => { if (!c.calm && c.el.dataset.stage === 'play' && !e.target.closest('button:not(.flap)')) { e.preventDefault(); S.flap() } };
  c.keys = e => { if (!c.calm && c.el.dataset.stage === 'play' && !$('.sheet') && /^( |ArrowUp|Enter)$/.test(e.key) && !e.repeat && !document.activeElement?.closest?.('button:not(.flap)')) { e.preventDefault(); S.flap() } };
  await play(false); c.hold = null;
}
addEventListener('keydown', e => { if (typeof now !== 'undefined' && now?.alive()) now.keys?.(e) });
document.addEventListener('visibilitychange', () => { if (typeof now !== 'undefined' && now?.air) now.air.away = true });

const DOVE = D => { GAME[4] = {
  name: ['Vuela', 'Fly'], cite: true, quick: true, size: [19, 30],
  scene(el, c) {
    c.board.insertAdjacentHTML('afterend', '<div class="gap"></div>'); const fx = sky(el, c, D), base = c.fit; c.air.leaf = leafOn;
    c.fit = () => {
      const st = el.dataset.stage, H = el.clientHeight, over = () => c.board.scrollHeight > c.board.clientHeight + 1, px = () => parseFloat(c.verse.style.fontSize) || 30; if (!c.verse.isConnected) return;
      if (st === 'play') { const free = H - c.board.offsetTop - $('.say', el).offsetHeight, low = Math.max(270, H * .54), high = H * .66; c.set('--hand', low + 'px'); base(); const s = getComputedStyle(c.board), need = c.verse.offsetHeight + c.cite.offsetHeight + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom) + 2; c.set('--hand', Math.round(clamp(free - need, low, high)) + 'px') }
      else for (let g = st === 'end' ? 128 : Math.min(190, H * .24); ; g -= 12) { c.set('--gap', g + 'px'); base(); if (g < 52 || !over() && px() > 22) break }
    };
    return fx;
  },
  rounds: [{ play: flight, say: ['', ''] }], top: D.top || '',
  css: `
    --bg:#1C4079;--ink:#fff;--soft:#E4ECF8;--acc:#FFDF94;--line:rgba(255,255,255,.44);--ob:#13213F;
    .steps{padding-top:2px}.board{padding:10px var(--gut) 6px}.verse{line-height:1.3;text-wrap:pretty}.verse,.cite,.tip{text-shadow:0 1px 10px rgba(8,22,56,.6)}
    .gap{flex:none;height:var(--gap,150px)}&[data-stage=play] .gap{display:none}
    .tray{position:static;padding:0}.say{position:relative;z-index:2;padding:0 var(--gut);margin:0;min-height:42px;pointer-events:none}.say .peek{display:none}.say:has(.tip:empty):has(.peek[hidden]){display:flex}
    .tip{color:#fff;font-weight:700;font-size:20px}
    &[data-stage=play] .hand{height:var(--hand)}
    .flap{position:absolute;inset:0;width:100%;height:100%;z-index:0;touch-action:none;cursor:default}.flap:focus{outline:0}&[data-stage=play] .top,&[data-stage=play] .steps,&[data-stage=play] .board{z-index:2}&[data-stage=play] .board{pointer-events:none}
    .air{position:absolute;left:0;top:0;width:0;height:0;z-index:1}
    .wd{position:absolute;left:0;top:0;display:block;width:max-content;max-width:184px;text-align:center;color:#13213F;font-size:25px;line-height:1;font-weight:800;pointer-events:none;will-change:transform;font-variant-numeric:lining-nums;opacity:0}.wd>span{display:inline-block;padding:2px 4px;text-wrap:balance;transition:transform .16s}.wd.two{font-size:22px}.wd.big{font-size:38px}
    .wd.aim>span{transform:scale(1.08)}.wd.ok>span{color:#8A5A00;transform:scale(1.14)}.wd>span.no{animation:no .35s}
    button.wd{pointer-events:auto;min-width:120px;min-height:56px}
    .pts{font-size:22px;font-weight:800;line-height:1;font-variant-numeric:lining-nums tabular-nums;padding-top:3px;text-shadow:0 1px 10px rgba(8,22,56,.6)}.pts u{text-decoration:none;color:var(--acc);margin-left:5px}
    .fe{display:flex;gap:3px;flex:none}.fe i{display:block;transition:transform .5s,opacity .5s}.fe svg{width:27px;height:27px}.fe .va{fill:#fff}.fe .sh{stroke:#7C93C2;stroke-width:1.5;stroke-linecap:round;fill:none}.fe .out{transform:translateY(3px) rotate(18deg)}.fe .out .va{fill:none;stroke:rgba(255,255,255,.6);stroke-width:1.5}.fe .out .sh{opacity:0}
    &:not([data-stage=play]) :is(.fe,.pts){display:none}
    .shout{position:absolute;left:50%;top:38%;z-index:2;opacity:0;pointer-events:none;width:max-content;max-width:88%;text-align:center;font-size:30px;line-height:1.05;font-weight:800;color:#FFE9B0;text-shadow:0 2px 14px rgba(8,22,56,.85)}
    .fly{background:none;color:#FFE9B0;white-space:nowrap;font-weight:800;text-shadow:0 1px 8px rgba(12,32,74,.7)}
    [data-go]{position:absolute;z-index:3;left:var(--gut);right:var(--gut);bottom:calc(20px + var(--sb));width:auto}
    &[data-stage=read] .tray,&[data-stage=end] .tray{position:relative;z-index:1;padding:14px var(--gut) calc(16px + var(--sb));background:linear-gradient(rgba(10,26,62,0),rgba(10,26,62,.74) 26px,rgba(9,22,54,.95))}
    &[data-stage=read] .say{padding:0;min-height:36px}&[data-stage=read] .tip{text-align:center;font-size:18px;font-weight:600}
    &[data-stage=end] .board{padding-bottom:2px}${D.css || ''}`
} };

/* What makes the flight hard. Each danger is a small machine that the sky turns with every picture: start, gate (a new row of words), step (before the dove moves), after (when it has moved),
   right, wrong, hurt; behind, back, front, over (drawing, far to near). on(S) says how strong it is, 0 to 1. */
const DANGER = {
  /* ---------- the storm behind: it gains on the dove, right words and golden rings leave it behind ---------- */
  storm: ({ gain = .062, back = .12, bad = .17 } = {}) => S => {
    let z = .1, to = .1, ring = null, bolt = 0, B = []; const edge = () => mix(4, S.x + 10, clamp(z)), strike = (x, y0, y1) => { B = [[x, y0]]; while (B[B.length - 1][1] < y1) { const [a, b] = B[B.length - 1]; B.push([a + (Math.random() - .5) * 44, b + 14 + Math.random() * 22]) } bolt = 1 };
    return {
      start() { z = to = .3; ring = null; bolt = 0 }, right() { to = Math.max(.1, to - back) }, wrong() { to += bad },
      gate(G) { if (G.n && S.k2 > .05) { const a = Math.random(); ring = { x: G.x - G.w * .5 - 92, y: S.top + 36 + (S.sea - S.top - 92) * a, got: 0 } } },
      step(dt) { to += gain * (1 + S.p * .7) * dt; z = near(z, to, 3, dt); bolt = Math.max(0, bolt - dt * 2.6); if (Math.random() < dt * (.25 + z * .7)) { strike(edge() * (.3 + Math.random() * .6), S.top * .5, S.sea); if (z > .45) SOUND.boom?.(.35) } if (ring) ring.x -= 0;
        if (to >= 1) { to = .42; S.safe = 0; strike(S.x, S.top - 20, S.y); SOUND.boom?.(1); S.hurt('storm'); S.shout('¡Te alcanzó la tormenta!', 'The storm caught you!') } },
      after() { if (ring) { ring.x -= S.go; if (!ring.got && Math.abs(ring.x - S.x) < 24 && Math.abs(ring.y - S.y) < 38) { ring.got = .01; to = Math.max(.1, to - .10); S.score += 5; SOUND.ting?.(); S.puff(ring.x, ring.y, 8, 8, '255,226,150', 130) } if (ring.got) ring.got = Math.min(1, ring.got + .06); if (ring.x < -50 || ring.got >= 1) ring = null } },
      back(g) { if (ring) { const k = ring.got, r = 27 + k * 26; g.globalAlpha = 1 - k; for (const [lw, c] of [[9, 'rgba(255,220,140,.28)'], [3.2, '#FFE3A0']]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.ellipse(ring.x, ring.y, r * .62, r, 0, 0, 7); g.stroke() } g.globalAlpha = 1 } },
      front(g) { const e = edge(), f = g.createLinearGradient(e - 150, 0, e + 70, 0); f.addColorStop(0, 'rgba(12,18,38,.94)'); f.addColorStop(.62, 'rgba(18,26,52,.74)'); f.addColorStop(1, 'rgba(22,32,62,0)'); g.fillStyle = f; g.fillRect(0, 0, e + 70, S.h);
        if (bolt > 0 && B.length) { g.globalAlpha = bolt; g.strokeStyle = 'rgba(190,210,255,.5)'; g.lineWidth = 9; g.lineJoin = 'round'; const path = () => { g.beginPath(); B.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke() }; path(); g.strokeStyle = '#fff'; g.lineWidth = 2.600; path(); g.globalAlpha = bolt * .16; g.fillStyle = '#DCE6FF'; g.fillRect(0, 0, S.w, S.h); g.globalAlpha = 1 }
        for (let L = 0; L < 2; L++) for (let i = 0; i < 6; i++) { const W = 250 + (i * 7 + L * 3) % 4 * 26, y = (i + (L ? .1 : .6)) / 5.6 * S.h + Math.sin(S.t * .6 + i * 1.7 + L) * 9; g.save(); g.translate(e - (L ? 92 : 62) + Math.sin(S.t * .8 + i * 2.1 + L * 2) * 9, y); g.rotate(Math.PI / 2); S.cloud(g, S.X.rain, (i + L) % 3, (i + L) % 2, 0, 0, W, W * .56, L ? 1 : .86); g.restore() } }
    };
  }
};

DOVE({ hour: 'day', dangers: [DANGER.storm()], read: [2.4, 1.9], tip: ['Los aros de oro alejan la tormenta.', 'The gold rings push the storm back.'] });
}
