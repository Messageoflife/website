/* WALK ON THE WATER. Three stones wait, one carries what comes next: step on it, and the morning comes nearer.
   The last three steps of each round are the book, the chapter and the verse number. */
{
  const F = 300, lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = x => 1 - (1 - x) ** 3, soft = x => x * x * (3 - 2 * x);
  const rand = s => () => ((s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 | 0) >>> 0) / 4294967296;
  const sheetOf = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return [cv, cv.getContext('2d')] };

  /* ---------- the hours of the morning: 0 night, .5 first blue, .85 just before the sun, 1 day ---------- */
  const HOURS = [
    { at: 0, top: [8, 15, 38], mid: [20, 35, 72], low: [40, 60, 104], edge: [62, 80, 124], far: [44, 62, 104], sea: [19, 33, 66], near: [7, 13, 31], hill: [19, 31, 63], back: [32, 49, 89] },
    { at: .5, top: [17, 32, 72], mid: [38, 60, 110], low: [64, 86, 134], edge: [158, 140, 138], far: [116, 116, 148], sea: [34, 54, 96], near: [10, 20, 46], hill: [27, 42, 80], back: [52, 70, 116] },
    { at: .85, top: [28, 49, 98], mid: [54, 82, 136], low: [80, 104, 150], edge: [240, 196, 142], far: [214, 172, 138], sea: [62, 86, 128], near: [14, 27, 58], hill: [40, 56, 96], back: [92, 100, 136] },
    { at: 1, top: [174, 203, 228], mid: [212, 223, 224], low: [245, 231, 199], edge: [255, 233, 184], far: [252, 230, 184], sea: [205, 217, 222], near: [158, 188, 211], hill: [128, 148, 172], back: [176, 188, 198] }
  ];
  const hour = d => { let i = 0; while (i < HOURS.length - 2 && d > HOURS[i + 1].at) i++; const a = HOURS[i], b = HOURS[i + 1], k = clamp((d - a.at) / (b.at - a.at)); return n => `rgb(${a[n].map((x, j) => Math.round(lerp(x, b[n][j], k)))})` };

  /* ---------- drawn once: soft light, one glint on the water, three flat stones in night light and in morning light ---------- */
  let ART; const A = 250, B = 136, WALL = 34, CX = 280, CY = 156;
  /* the outline of stone 1, 2 or 3: a hand-made round, the same for the stone and for the gold line around it */
  const shape = (seed, r = rand(seed * 977 + 5)) => { const p = [r() * 6, r() * 6, r() * 6], N = 2 / 2.5, P = Array.from({ length: 120 }, (_, i) => { const a = i / 120 * Math.PI * 2, c = Math.cos(a), n = Math.sin(a), w = 1 + .022 * Math.sin(2 * a + p[0]) + .018 * Math.sin(3 * a + p[1]) + .008 * Math.sin(5 * a + p[2]); return [Math.sign(c) * Math.abs(c) ** N * w, Math.sign(n) * Math.abs(n) ** N * w] }); return [P, r] }, SHAPE = [1, 2, 3].map(s => shape(s)[0]);
  const slab = (seed, warm) => {
    const [cv, g] = sheetOf(560, 350), [P, r] = shape(seed), path = (dy = 0, s = 1) => { g.beginPath(); for (const [x, y] of P) g.lineTo(CX + x * A * s, CY + dy + y * B * s); g.closePath() };
    for (let d = WALL; d > 0; d--) { const k = d / WALL, q = warm ? [[186, 162, 134], [84, 74, 82]] : [[132, 146, 174], [34, 46, 78]]; g.fillStyle = `rgb(${q[0].map((x, j) => Math.round(lerp(x, q[1][j], k ** .6)))})`; path(d, 1 - k * .012); g.fill() }
    const f = g.createLinearGradient(0, CY - B, 0, CY + B); (warm ? [[0, '#FFF4DC'], [.4, '#F1E6D0'], [1, '#D8CAB3']] : [[0, '#E6EAF0'], [.4, '#CDD5E0'], [1, '#AEB9CA']]).forEach(x => f.addColorStop(...x)); path(); g.fillStyle = f; g.fill();
    g.save(); path(); g.clip();
    for (let i = 0; i < 3; i++) { const y = CY - B + 40 + r() * 190, h = 18 + r() * 26; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(180, y - h, 350, y + h, 560, y - h * .4); g.lineWidth = 2 + r() * 9; g.strokeStyle = r() > .5 ? 'rgba(255,255,255,.13)' : 'rgba(40,52,84,.05)'; g.stroke() }
    for (let i = 0; i < 1100; i++) { g.fillStyle = r() > .55 ? `rgba(255,255,255,${.1 + r() * .22})` : `rgba(38,48,78,${.05 + r() * .11})`; g.beginPath(); g.arc(r() * 560, r() * 330, .5 + r() * 1.05, 0, 7); g.fill() }
    g.shadowColor = warm ? 'rgba(92,70,52,.5)' : 'rgba(22,34,66,.55)'; g.shadowBlur = 34; g.shadowOffsetY = -10; g.lineWidth = 16; g.strokeStyle = '#000'; path(0, 1.11); g.stroke(); g.stroke();
    g.shadowColor = 'transparent'; const e = g.createLinearGradient(0, CY - B, 0, CY - 10); e.addColorStop(0, warm ? 'rgba(255,252,240,1)' : 'rgba(255,255,255,.95)'); e.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = e; g.lineWidth = 9; path(); g.stroke(); g.restore(); return cv;
  };
  const art = () => {
    if (ART) return ART; const ball = (stops, n = 256) => { const [cv, g] = sheetOf(n, n), f = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); stops.forEach(x => f.addColorStop(...x)); g.fillStyle = f; g.fillRect(0, 0, n, n); return cv };
    const dash = c => { const [cv, g] = sheetOf(96, 16); g.translate(48, 8); g.scale(1, 8 / 48); const f = g.createRadialGradient(0, 0, 0, 0, 0, 48); f.addColorStop(0, `rgba(${c},1)`); f.addColorStop(.45, `rgba(${c},.8)`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(-48, -48, 96, 96); return cv };
    return ART = { glow: ball([[0, 'rgba(255,232,186,1)'], [.18, 'rgba(255,218,160,.62)'], [.45, 'rgba(250,200,140,.2)'], [1, 'rgba(240,190,140,0)']]), dark: ball([[0, 'rgba(4,9,26,1)'], [.55, 'rgba(4,9,26,.75)'], [1, 'rgba(4,9,26,0)']], 128), gold: dash('255,226,170'), blue: dash('150,178,226'), white: dash('255,255,255'), stone: [1, 2, 3].map(s => [slab(s, false), slab(s, true)]) };
  };

  function scene(el, c) {
    const X = art(), sky = c.canvas(), sea = c.canvas(), cam = { x: 0, z: 0 }, to = { x: 0, z: 0 }; let stones = [], rings = [], hy = 0, hyTo = 0, dawn = 0, dawnTo = 0, pulse = 0, now = 0, seen = '', B3 = [], set = null, flip = 0, turn = 0, kind = 0;
    const r = rand(41), stars = Array.from({ length: 34 }, () => [r(), r() ** 1.3 * .84, .5 + r() * .8, .25 + r() * .6]);
    /* glints: seven belts of water, near to far. Each one wraps around in its own belt, so the water has no end */
    const glint = []; for (let b = 0; b < 7; b++) for (let i = 0; i < 27; i++) { const z0 = .72 * 1.7 ** b; glint.push({ a: z0, l: z0 * 1.6, u: r() * z0 * 1.6, x: r(), w: .5 + r() * .9, s: .5 + r() * 1.3, p: r() * 6.3, cool: i > 18 }) }
    const floor = () => sea.h - hyTo, under = () => Math.min(sea.w * .98, 400), stand = () => F / (floor() + under() * .27 - 34), put = s => { const v = F / (s.z - cam.z); return { y: hy + v, x: sea.w / 2 + (s.x - cam.x) * v, w: s.w * v, v } };
    const horizon = () => { const t = $('.tray', el); return el.dataset.stage === 'end' ? t.offsetTop - 2 : t.offsetTop };

    const paintSky = () => {
      const { g, w, h } = sky, C = hour(dawn), cx = w / 2, day = clamp((dawn - .85) / .15), deep = h - hy; g.clearRect(0, 0, w, h);
      let f = g.createLinearGradient(0, 0, 0, hy); f.addColorStop(0, C('top')); f.addColorStop(.55, C('mid')); f.addColorStop(.88, C('low')); f.addColorStop(1, C('edge')); g.fillStyle = f; g.fillRect(0, 0, w, hy + 1);
      const st = clamp(1 - dawn * 1.5); if (st) { g.fillStyle = '#fff'; for (const s of stars) { g.globalAlpha = s[3] * st; g.beginPath(); g.arc(s[0] * w, s[1] * hy, s[2], 0, 7); g.fill() } }
      const gw = lerp(110, 420, dawn) + day * 200, gh = lerp(46, 92, dawn) + day * 120; g.globalAlpha = lerp(.62, 1, dawn); g.drawImage(X.glow, cx - gw, hy - gh, gw * 2, gh * 2);
      const sun = lerp(2.2, 11, dawn / .85) + day * 20, core = sun * 3.2; g.globalAlpha = 1; g.drawImage(X.glow, cx - core, hy - core, core * 2, core * 2); g.fillStyle = dawn > .9 ? '#FFFDF2' : '#FFF3D6'; g.beginPath(); g.arc(cx, hy + sun * .25, sun, 0, 7); g.fill();
      const ridge = (seed, high, gap, col, mirror) => { let f = C(col); if (mirror) { f = g.createLinearGradient(0, hy, 0, hy - high * .78); f.addColorStop(0, C(col)); f.addColorStop(1, C(col).replace('rgb', 'rgba').replace(')', ',0)')) } g.fillStyle = f; g.beginPath(); g.moveTo(-2, hy + 1); for (let i = 0; i <= 90; i++) { const q = i / 90, d = (q - .5) / gap, m = 1 - Math.exp(-d * d); g.lineTo(q * w, hy + 1 - m * high * (.62 + .24 * Math.sin(q * 7 + seed) + .12 * Math.sin(q * 17 + seed * 2.3) + .035 * Math.sin(q * 41 + seed))) } g.lineTo(w + 2, hy + 1); g.fill() };
      ridge(1.4, 30, .17, 'back'); ridge(4.1, 17, .27, 'hill');
      f = g.createLinearGradient(0, hy, 0, h); f.addColorStop(0, C('far')); f.addColorStop(.1, C('far')); f.addColorStop(.42, C('sea')); f.addColorStop(1, C('near')); g.fillStyle = f; g.fillRect(0, hy, w, deep);
      g.save(); g.beginPath(); g.rect(0, hy, w, deep); g.clip();
      /* the hills lie on the water, fading towards you */
      g.globalAlpha = .46 * (1 - day * .5); ridge(1.4, -34, .17, 'hill', 1); ridge(4.1, -20, .27, 'hill', 1);
      const pw = lerp(60, 150, dawn) + day * 40; g.globalAlpha = lerp(.34, .62, dawn); g.drawImage(X.glow, cx - pw, hy - deep * lerp(.6, .95, dawn), pw * 2, deep * 2 * lerp(.6, .95, dawn)); g.globalAlpha = lerp(.5, .9, dawn); g.drawImage(X.glow, cx - gw * .7, hy - 16, gw * 1.4, 32); g.restore(); g.globalAlpha = 1;
    };

    const rim = (g, s, x, y, a, b) => { g.beginPath(); for (const [u, v] of SHAPE[s.kind]) g.lineTo(x + (s.flip ? -u : u) * a, y + v * b); g.closePath() };
    const stone = (g, s) => {
      const p = put(s); if (p.y - p.w > sea.h + 60 || s.z - cam.z < .3) return; const e = ease(s.up), k = p.w / (2 * A), q = (.84 + .34 * clamp(p.v / floor())) * k, off = (1 - e) * (WALL + 16) * q, al = clamp(s.up * 1.5), M = clamp(dawn * 1.1), I2 = X.stone[s.kind];
      /* the light is ahead, so the shadow falls towards you */
      g.globalAlpha = .62 * al * (1 - .55 * clamp((dawn - .85) / .15)); g.drawImage(X.dark, p.x - p.w * .6, p.y - B * q * .55, p.w * 1.2, B * q * 2.75);
      g.save(); if (s.up < 1) { g.beginPath(); g.rect(0, 0, sea.w, p.y + WALL * q); g.ellipse(p.x, p.y + WALL * q, A * k * 1.05, B * q * 1.04, 0, 0, 7); g.clip() }
      const dx = p.x - (s.flip ? -CX : CX) * k, dy = p.y - CY * q + off; if (s.flip) { g.translate(p.x * 2, 0); g.scale(-1, 1) } const ix = p.x - CX * k; g.globalAlpha = al; g.drawImage(I2[0], ix, dy, 560 * k, 350 * q); if (M > .02) { g.globalAlpha = al * M; g.drawImage(I2[1], ix, dy, 560 * k, 350 * q) } g.restore();
      if (s.hint) { const v = .5 + .5 * Math.sin(now * 4); g.globalAlpha = c.calm ? 1 : .75 + .25 * v; g.strokeStyle = '#FFD27A'; g.lineWidth = 4; rim(g, s, p.x, p.y + off, A * k + 2, B * q + 2); g.stroke() }
      /* the thin bright line where the water touches it */
      const br = .5 + .5 * Math.sin(now * 1.3 + s.seed); g.globalAlpha = al * (.3 + .2 * br); g.strokeStyle = dawn > .9 ? '#fff' : '#C9D8F2'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(p.x, p.y + WALL * q * .9, A * k * 1.03, B * q * 1.03, 0, .35, Math.PI - .35); g.stroke(); g.globalAlpha *= .5; g.beginPath(); g.ellipse(p.x, p.y + WALL * q, A * k * (1.07 + .03 * br), B * q * (1.1 + .04 * br), 0, .5, Math.PI - .5); g.stroke();
    };

    const paintSea = () => {
      const { g, w, h } = sea, cx = w / 2, deep = Math.max(1, h - hy), day = clamp((dawn - .85) / .15), low = el.dataset.stage === 'play' ? 0 : .8; g.clearRect(0, 0, w, h);
      for (const q of glint) {
        let d = (q.u - cam.z) % q.l; if (d < 0) d += q.l; const z = q.a + d, v = F / z, y = hy + v; if (y > h + 4 || v < 2) continue; const n = clamp(v / deep), band = q.cool ? w * 1.5 : lerp(36, 250, n) * (1 + dawn * .4), span = band / v; let x = (q.x * span * 7 - cam.x) % span; if (x < 0) x += span; x = (x - span / 2) * v;
        const edge = Math.sin(Math.PI * d / q.l), tw = .5 + .5 * Math.sin(now * q.s + q.p), m = q.cool ? .2 : Math.exp(-((x / (band * .31)) ** 2)) * lerp(.72, 1, clamp(dawn + pulse * .4)); const a = edge * m * (.25 + .75 * tw * tw) * (1 - low * n); if (a < .02) continue;
        const L = (q.cool ? 30 : 15) + n * (q.cool ? 90 : 62); g.globalAlpha = Math.min(1, a); g.drawImage(q.cool ? day > .5 ? X.white : X.blue : day > .5 ? X.white : X.gold, cx + x - L * q.w / 2, y, L * q.w, 1.6 + n * 5.5);
      }
      rings = rings.filter(o => now - o.t < 1.5); for (const o of rings) { const p = put(o); if (o.z - cam.z < .3) continue; const k = (now - o.t) / 1.5; if (k < 0) continue; g.strokeStyle = dawn > .9 ? '#fff' : o.warm ? '#FFE2AC' : '#D5E1F7'; for (let i = 0; i < 3; i++) { const e = clamp(k * 1.25 - i * .13); if (!e) continue; g.globalAlpha = (1 - e) * .5; g.lineWidth = 2 - e * 1.2; const R = p.w * (.47 + .3 * ease(e)); g.beginPath(); g.ellipse(p.x, p.y + p.w * .035, R, R * .5, 0, 0, 7); g.stroke() } }
      stones.sort((a, b) => b.z - a.z); for (const s of stones) if (s.up > 0) stone(g, s);
      g.globalAlpha = 1;
    };

    /* where the three stones come to rest on the screen */
    const slots = () => { const w = sea.w, f = floor(), sw = Math.min(w * .47, 196, f / 1.85), a = sw * .96, one = [[0, .3, a], [-1, .64, sw], [1, .64, sw]], two = [[-1, .3, a], [1, .3, a], [0, .645, sw]]; return (flip % 2 ? two : one).map(([x, y, s]) => ({ x: w / 2 + x * (w - sw - 12) / 2, y: hyTo + f * y, w: s })) };
    const drop = (s, p) => { const v = p.y - hyTo; s.p = p; s.z = to.z + F / v; s.x = to.x + (p.x - sea.w / 2) / v; s.w = p.w / v };
    const ring = (s, warm) => c.calm || rings.push({ x: s.x, z: s.z, w: s.w, t: now, warm }), fresh = o => { const s = { up: 0, to: 1, wait: 0, kind: kind++ % 3, flip: (kind >> 1) % 2, seed: kind * 1.7, ...o }; stones.push(s); return s };
    const label = s => { const b = s.b, f = s.p; if (!b) return; const p = put(s), k = p.w / f.w; b.style.transform = Math.abs(k - 1) < .002 && Math.abs(p.y - f.y) < .3 ? '' : `translate(${(p.x - f.x).toFixed(1)}px,${(p.y - f.y).toFixed(1)}px) scale(${k.toFixed(3)})`; s.t.style.opacity = clamp(s.up * 1.8 - .8) };
    const lay = s => { const f = s.p, t = $('.tray', el), b = s.b; b.style.left = f.x - f.w * .5 + 'px'; b.style.top = f.y - f.w * .28 - t.offsetTop + 'px'; b.style.width = f.w + 'px'; b.style.height = f.w * .56 + 'px'; fitText(s) };
    /* the largest letters whose lines stay inside the round of the stone. A name such as 1 Pedro stays on one line when it can; numbers are large, all three alike */
    const ink = document.createElement('canvas').getContext('2d'), isNum = t => /^[\d-]+$/.test(t), fitText = s => {
      const num = isNum(s.word), fam = getComputedStyle(s.b).fontFamily, a = s.p.w * .435, b = s.p.w * .212, n = 2.5; let best = null;
      const fit = (W, lo, hi) => { for (let z = hi; z >= lo; z -= .5) { ink.font = `${num ? 800 : 700} ${z}px ${fam}`; for (let m = 0; m < 2 ** (W.length - 1); m++) { const L = [[W[0]]]; for (let i = 1; i < W.length; i++) m >> (i - 1) & 1 ? L.push([W[i]]) : L[L.length - 1].push(W[i]); const H = z * 1.06; let worst = 0; L.forEach((l, i) => { const y = Math.max(Math.abs((i - L.length / 2) * H + z * .16), Math.abs((i + 1 - L.length / 2) * H - z * .2)); worst = Math.max(worst, y >= b ? 9 : ink.measureText(l.join(' ')).width / 2 / (a * (1 - (y / b) ** n) ** (1 / n))) }); const v = z - 3 * L.length - worst; if (worst <= 1 && (!best || v > best.v)) best = { v, L, z } } } };
      const W = s.word.split(' '); if (s.part) { fit([s.word], num ? 24 : 18, num ? 52 : 31); if (!best) fit(W, 16, 24) } else fit(W, 16, 27); if (!best) best = { L: W.map(x => [x]), z: 16 };
      s.t.style.fontSize = best.z + 'px'; s.t.innerHTML = best.L.map((l, i) => `<span>${l.join(' ')}${i < best.L.length - 1 ? ' ' : ''}</span>`).join('');
    }, even = () => { if (!set.every(s => isNum(s.word))) return; const z = Math.min(...set.map(s => parseFloat(s.t.style.fontSize))); set.forEach(s => s.t.style.fontSize = z + 'px') };

    c.lake = {
      /* stones of the start screen: a way towards the light */
      way() { [[.34, 2.95], [-.46, 4.1], [.44, 5.8], [-.34, 8.4], [.22, 12.5]].forEach(([x, z], i) => fresh({ x, z, w: .62, up: 1, way: 1 })) },
      go() { stones.forEach((s, i) => { s.to = 0; s.wait = (4 - i % 5) * .05 }); this.ground() },
      ground() { const s = fresh({ x: to.x, z: to.z + stand(), w: under() * stand() / F, wait: .15 }); return s },
      /* words: three of them, in the order of the buttons */
      rise(words, buttons, part, late = 0) { flip++; const P = slots(); set = words.map((word, i) => { const s = fresh({ word, part, b: buttons[i], t: buttons[i].firstElementChild, wait: i * .05 + .12 + late }); drop(s, P[i]); s.b.style.zIndex = s.p.y > hyTo + floor() / 2 ? 2 : 1; lay(s); ring(s); label(s); return s }); even(); c.redraw?.() },
      step(i) { const s = set[i]; cam.x = clamp(cam.x, to.x - .12, to.x + .12); cam.z = Math.max(cam.z, to.z - .3); to.x = s.x; to.z = s.z - stand(); s.b = null; s.foot = under() * stand() / F; ring(s, 1); set.forEach((o, j) => { if (j !== i) { ghost(o); o.b = null; o.to = 0; o.wait = 0 } }); set = null; pulse = 1 },
      /* a stone that is still under water, or still far from its place, cannot carry anyone */
      firm(i) { const s = set?.[i]; return !!s && s.up > .5 && Math.abs(put(s).y - s.p.y) < s.p.w * .3 },
      /* after two slips the right one shines */
      show() { const s = set?.find(o => 'right' in o.b.dataset); if (s) s.hint = 1; c.redraw?.() },
      dip(i) { const s = set[i]; s.to = 0; s.wait = 0; s.out = 1; ring(s); c.redraw?.() }
    };
    const ghost = s => { if (c.calm || s.up < .4 || s.out) return; const d = s.b.cloneNode(true), g = document.createElement('div'); g.className = `stone ghost${isNum(s.word) ? ' num' : ''}`; g.setAttribute('aria-hidden', 'true'); g.style.cssText = d.style.cssText; g.innerHTML = d.innerHTML; c.hand.append(g); g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).onfinish = () => g.remove() };

    /* a very long verse: the lake gives up some of its height, and the stones become a little smaller */
    const fit = c.fit; c.fit = () => {
      c.set('--hand', ''); fit(); const b = c.board, over = b.scrollHeight - b.clientHeight, h = $('.tray', el).offsetHeight, least = el.clientHeight * .46, more = () => b.classList.toggle('more', b.scrollTop + b.clientHeight < b.scrollHeight - 6);
      if (over > 1 && el.dataset.stage !== 'end' && h > least) { c.set('--hand', Math.max(least, h - over) + 'px'); fit() } more(); b.onscroll = more;   /* there is more below: the last line fades */
    };

    hy = hyTo = horizon(); c.lake.way();
    return {
      tick(t, dt) {
        now = t; const still = c.calm, h = horizon(); if (h !== hyTo && h > 0) { const first = !hy; hyTo = h; if (first) hy = h; if (set) { const P = slots(); set.forEach((s, i) => { drop(s, P[i]); lay(s) }); even() } }
        const go = (a, b, v) => still || Math.abs(a - b) < .0006 ? b : a + (b - a) * (1 - Math.exp(-dt * v)); cam.x = go(cam.x, to.x, 6.5); cam.z = go(cam.z, to.z, 5.6); hy = go(hy, hyTo, 9); if (Math.abs(hy - hyTo) < .3) hy = hyTo; pulse = Math.max(0, pulse - dt * 1.4);
        dawnTo = el.dataset.stage === 'end' ? 1 : c.p * .85; dawn = el.dataset.stage === 'end' && !still ? Math.min(1, Math.max(dawn, .5) + dt * .14) : go(dawn, dawnTo, 2.6);
        for (const s of stones) { if (s.foot) s.w = go(s.w, s.foot, 5.6); if (still) { s.up = s.to; continue } if (s.wait > 0) { s.wait -= dt; continue } s.up = s.to > s.up ? Math.min(s.to, s.up + dt * 3.4) : Math.max(s.to, s.up - dt * (s.out ? 3.2 : 6)) }
        stones = stones.filter(s => s.z - cam.z > .3 && (s.to || s.up > 0)); set?.forEach(label);
        const k = [dawn.toFixed(3), hy.toFixed(1), sky.w, sky.h].join(); if (k !== seen) { seen = k; paintSky() } paintSea();
      },
      size() { seen = '' ; if (set) hyTo = -1 },
      end() { to.z += 3.4; to.x = 0; stones.forEach(s => { s.to = 0; s.b = null }) }
    };
  }

  /* ---------- one round: the next piece and two others, then the book, the chapter and the verse number ---------- */
  const sizes = text => { const n = text.split(/\s+/).length; let a = cut(text, 10, 4), b = cut(text, 14, 3); if (b.length <= a.length) { if (n <= 14 && n > 5) a = cut(text, Math.ceil(n / 2), 4); else b = cut(text, 20, 3) } return [a, b] };
  async function walk(c, r) {
    const U = sizes(c.text)[r.size], PART = ['b', 'c', 'v'], ALL = U.length + PART.length, key = s => flat(s).replace(/[^\p{L}\p{N} ]/gu, ''), W = c.lake, ask = x => c.el.toggleAttribute('data-ask', x), both = [c.verse, c.cite];
    both.forEach(x => x.classList.add('fade')); if (!r.size) W.go(); c.redraw?.(); await wait(c.calm ? 0 : 300); if (!c.alive()) return;
    $$('.u', c.cite).forEach(x => { x.classList.remove('got'); x.classList.add('off'); $('.w', x).setAttribute('aria-hidden', 'true') }); c.paint(U, () => true); both.forEach(x => x.classList.remove('fade'));
    ask(true); c.begin(ALL); c.hand.innerHTML = '<button type="button" class="stone"><span></span></button>'.repeat(3); const BT = $$('.stone', c.hand);
    /* words of another verse, of about the same length as the right one */
    const other = mixed(VERSES.filter(v => v.id !== c.v.id)).slice(0, 8).flatMap(v => cut(v[c.lang], Math.max(4, Math.round(v[c.lang].split(/\s+/).length / Math.max(1, c.text.split(/\s+/).length / U.length))), 4)); let back = [];
    return new Promise(done => {
      let k = 0, words = [], last = 0, want = '';
      const near = u => {
        const used = new Set([key(u.tile)]), pick = [], add = t => { if (t && pick.length < 2 && !used.has(key(t))) { used.add(key(t)); pick.push(t) } };
        /* a stone that went under comes back among the next ones */
        back.splice(0, 1).forEach(add); mixed(U.slice(k + 1, k + 5)).forEach(x => add(x.tile)); if (k > 1 && pick.length < 2) add(mixed(U.slice(Math.max(0, k - 4), k - 1))[0]?.tile); [...other].sort((a, b) => Math.abs(a.tile.length - u.tile.length) - Math.abs(b.tile.length - u.tile.length)).slice(0, 12).sort(() => Math.random() - .5).forEach(x => add(x.tile));
        return [u.tile, ...pick];
      };
      const deal = () => {
        const p = PART[k - U.length], A = p ? REF.near(c, p, 3) : near(U[k]); want = A[0]; words = mixed(A); if (p) { c.tip(...REF.tip[p]); ask(true) }
        BT.forEach((b, i) => { b.hidden = !words[i]; b.className = p === 'c' || p === 'v' ? 'stone num' : 'stone'; b.removeAttribute('aria-disabled'); b.toggleAttribute('data-right', !!words[i] && same(words[i], want)) });
        c.want = want; c.point(p || U[k].i); W.rise(words, BT, p, p === 'b' && !c.calm ? .22 : 0);   /* the whole verse stands for a moment before the books come up */
      }; deal();
      c.hand.onclick = e => {
        const b = e.target.closest('.stone'), i = BT.indexOf(b); if (i < 0 || b.classList.contains('dim') || k >= ALL || performance.now() - last < 400 || !W.firm(i)) return;   /* sooner than that it is the same finger twice */
        if (same(words[i], want)) {
          const p = PART[k - U.length]; c.right(p || U[k].i, b); if (p) $('.fly:last-child', c.el)?.classList.add('big'); ask(false); W.step(i); k++; last = performance.now();
          if (k < ALL) deal(); else { c.point(null); BT.forEach(x => x.hidden = true); c.redraw?.(); done() }
        } else { c.wrong(b); if (k < U.length) back.push(words[i]); b.classList.add('dim'); b.setAttribute('aria-disabled', 'true'); W.dip(i); if (c.slip >= 2) W.show() }
      };
    });
  }

  GAME[3] = {
    name: ['Camina', 'Walk'], then: ['Ahora vuela', 'Now fly'], size: [19, 32], scene,
    rounds: [{ play: walk, size: 0, say: ['Toca la piedra que sigue.', 'Tap the stone that comes next.'] }, { play: walk, size: 1, say: ['Una vez más, hasta la luz.', 'Once more, all the way to the light.'] }],
    css: `
      --bg:#0B1530;--ink:#fff;--soft:#D3DCEE;--acc:#FFDC96;--line:rgba(255,255,255,.3);--hand:54vh;
      .board{padding:12px var(--gut) 24px}
      .verse{line-height:1.3;text-wrap:pretty;text-shadow:0 0 12px rgba(9,18,46,.45)}.fade{opacity:0}
      .u.off::after{display:none}.u.off .pu{opacity:0}.u,.u .w{display:inline}.u.now::before{inset:auto;width:24px;height:3px;border-radius:2px;background:var(--acc);margin-top:1.1em}
      .u.got .w{color:var(--ink);transition:color .5s}.u.got:has(+ .u.now) .w{color:var(--acc);transition:none}
      /* the reference: three short lines of light, always equally long, until it is found */
      .cite{text-shadow:0 0 12px rgba(9,18,46,.45)}.cite .u{display:inline-block;vertical-align:bottom}.cite .u .w{color:inherit!important;transition:none}
      .cite .u.off{width:1.15em;overflow:hidden;white-space:nowrap}.cite .u.off[data-i=b]{width:4.2em}.cite .u.off::after{display:block;left:0;right:0;bottom:.16em;height:2px;background:var(--acc);opacity:.42;transition:opacity .3s}.cite .u.now::after{height:3px;opacity:1}.cite .u.now::before{display:none}.cite .u.off + .pu{opacity:.42}
      .board.more{-webkit-mask:linear-gradient(#000 calc(100% - 40px),transparent);mask:linear-gradient(#000 calc(100% - 40px),transparent)}
      .tray{position:static;padding:0}.hand{position:relative;z-index:1}
      &[data-stage=read] .tray{height:var(--hand);padding:0 var(--gut) calc(18px + var(--sb));display:flex;flex-direction:column;justify-content:flex-end;position:relative;background:linear-gradient(transparent 34%,rgba(7,13,31,.62) 62%)}
      &[data-stage=read] .say{min-height:0;margin-bottom:12px}&[data-stage=read] .tip{text-align:center;color:#fff}
      /* the question has a line of its own, right above the lake */
      &[data-stage=play] .board{padding-bottom:10px;margin-bottom:62px}
      &[data-stage=play] .say{position:absolute;z-index:1;left:var(--gut);right:var(--gut);bottom:calc(var(--hand) + 28px);height:34px;min-height:0;margin:0;opacity:0;transition:opacity .2s;pointer-events:none}&[data-stage=play][data-ask] .say{opacity:1;transition:opacity .35s .1s}
      &[data-stage=play] .tip{text-align:center;font-size:min(25px,6.5vw);line-height:1.2;font-weight:700;color:#fff;text-shadow:0 0 14px rgba(9,18,46,.8),0 1px 3px rgba(9,18,46,.5)}&[data-stage=play] .tip .t{animation:g3ask .4s}
      .stone{position:absolute;display:grid;place-content:center;text-align:center;border-radius:50%;color:#13213F;font-weight:700;line-height:1.06;font-variant-numeric:lining-nums;touch-action:manipulation;-webkit-tap-highlight-color:transparent;will-change:transform}.stone.num{font-weight:800}
      .stone>span{display:block;padding-top:.08em;white-space:pre}.stone>span>span{display:block}
      .stone.dim{pointer-events:none}.stone.ghost{pointer-events:none}.stone:focus-visible{outline-offset:3px}
      .fly{background:none;color:#FFE7B4;white-space:nowrap;box-shadow:none}.fly.big{font-size:33px;font-weight:800;font-variant-numeric:lining-nums}
      .whole .u .w,&.whole .verse :is(.w,.pu){color:var(--acc)}
      .verse,.cite,.ref,.ring{transition:color .45s .3s,opacity .28s}
      &[data-stage=end]{--ink:#13213F;--soft:#31415F;--acc:#6F5110;--line:rgba(19,33,63,.32);--ob:#fff}
      &[data-stage=end] .board{padding:8px var(--gut) 16px}&[data-stage=end] :is(.verse,.cite){text-shadow:none}&[data-stage=end] .verse{line-height:1.26}&[data-stage=end] .tray{padding:10px var(--gut) calc(16px + var(--sb))}
      @media (prefers-reduced-motion:reduce){*{transition:none!important}}
      @media (max-height:600px){--hand:50vh;.cite{padding-bottom:6px}&[data-stage=play] .board{padding-block:6px 4px;margin-bottom:54px}&[data-stage=play] .say{bottom:calc(var(--hand) + 24px);height:28px}&[data-stage=end] .board{padding-block:4px 8px}&[data-stage=end] .verse{line-height:1.22}&[data-stage=end] .tray{padding-block:6px calc(12px + var(--sb))}}
      &[data-stage=end] .gold{background:#13213F;color:#fff}&[data-stage=end] .hand{animation:g3up .6s .45s both}`,
    top: '@keyframes g3up{from{opacity:0;transform:translateY(14px)}}@keyframes g3ask{from{opacity:0;transform:translateY(6px)}}'
  };
}
