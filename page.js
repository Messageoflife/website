/* Number 2 and its flights: one swipe, one flight to the next stop. On top of that: one quick flight home.
   menu.js talks to it through PAGE (base.js) and hears 'rest' (a flight is over, the buttons may come) and 'move' (the next one starts, the buttons go). */
if (!PAGE.flat) {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement, body = document.body, panels = $$('.stop'), LAST = panels.length - 1, SKY = panels.findIndex(p => p.dataset.stop === 'day'), TOWN = panels.findIndex(p => p.dataset.stop === 'visit'), END = INTRO.T, calm = PAGE.calm;
  const FILES = { land: 'img/land.png', puffs: 'img/puffs.webp' }, M = MOCKS[2], STEPS = SKY < 0 ? M.steps : [...M.steps.slice(0, SKY - 1), 3.4, 3.2, ...M.steps.slice(SKY)], BAR = 92, c = $('#c');
  let step = !calm, w, film = null, trip = null, old = null, over, sky, snap, s = 0, t = END, rate = 1, last = 0, hold = null, ratio = Math.min(devicePixelRatio || 1, 2), slow = 0, n40 = 0, sum = 0, size = '', rest = 0, at = 0, fl = null, jp = null, fx = 11, pause = false, quiet = null, dv = null, extra = null;
  try { history.scrollRestoration = 'manual' } catch (e) {} root.classList.toggle('step', step);

  const H = () => c.clientHeight, W = () => c.clientWidth;
  const say = on => { if (on && dv || quiet === on) return; quiet = on; body.classList.toggle('rest', on); PAGE.heard.forEach(f => f(on ? 'rest' : 'move', at)) };
  function fit() {
    const wide = W() >= 860 || W() > H() * 1.25, q = $('.hero .in'), cb = q.offsetTop + q.offsetHeight, R = wide ? Math.min(W() * .37, H() * .66) : Math.min(W() * .80, 430, Math.max(W() * .5, ($('.note').offsetTop - cb - 30) / .315)), x = R * .315;      // the message of the day leaves the cross in sight
    w.place(W(), H(), { R, cx: wide ? W() * .745 : W() / 2, top: wide ? Math.max(H() * .46, x + (H() < 500 ? 72 : 110)) : Math.min(cb + 18 + x, H() - BAR - 70) }, BAR); w.r.setPixelRatio(ratio); size = W() + 'x' + H();
  }
  /* the clouds leave room for the words of the day, and those are longer on some days */
  const box = () => { if (!sky || SKY < 0) return; const q = panels[SKY].firstElementChild, y = q.offsetTop; sky.box(y - 30, y + q.offsetHeight + 16) };
  /* the trip is built first and drawn once, so nothing has to load when the intro hands over */
  const finish = () => { if (fl) s = fl.b; jp = null; landed() };
  function build(intro) {
    finish(); [film, trip, old].forEach(o => o && w.drop(o)); film = old = jp = null; if (!intro) t = Math.max(t, END); playing(intro && t < END * .86);
    fit(); trip = w.stage(w => M.make(w), true); over = cover(w); sky = opening(w); box(); if (extra) extra(w, trip.play.parts); w.r.compile(w.scene, w.cam); M.warm.forEach(x => { trip.play(x, END); w.draw() }); sky.move(-.4); w.draw(); sky.move(9); warm(); draw(END, s); if (intro) { film = w.stage(w => INTRO.make(w)); w.r.compile(w.scene, w.cam); draw(t, s) } last = 0; rate = 1; rest = 0; say(!film);
  }
  const playing = on => body.classList.toggle('playing', on);

  /* ---------- one swipe, one flight ---------- */
  const glide = (() => { const N = 240, v = x => soft(seg(x, 0, .15)) * (1 - soft(seg(x, .60, 1))), L = [0]; for (let i = 0; i < N; i++) L.push(L[i] + v((i + .5) / N)); return x => { const q = clamp(x) * N, i = Math.min(N - 1, Math.floor(q)); return mix(L[i], L[i + 1], q - i) / L[N] } })();
  const landed = () => { fl = null; body.classList.remove('fly') }, busy = () => !!film || !!jp || !!dv || fl && fl.t <= .94;
  function fly(d) {
    if (!trip || hold !== null || pause) return; if (film) { if (rate === 1) rate = Math.max(1, (END - t) / 1.3); return }
    if (busy()) return; const to = at + d; if (to < 0 || to > LAST) return; fl = { a: s, b: to, t: 0, ms: STEPS[Math.min(at, to)] * (d < 0 ? 800 : 1000) }; at = to; body.classList.add('fly'); panels[to].firstElementChild.scrollTop = d > 0 ? 0 : 1e5; say(false);
  }
  /* ---------- straight to a stop, in one quick move ----------
     o: x, y, r = the button that was tapped (px), fx = which flight (see moves.js), force = also when you are there already */
  function go(k, o = {}) {
    if (!step) { const f = M.first; scrollTo(0, (k < 1 ? k * f : k - 1 + f) / (LAST - 1 + f) * ($('#road').offsetHeight - innerHeight)); return true }
    if (!trip || busy() || pause || k === at && !o.force) return false; if (fl) { s = fl.b; landed() }
    draw(t, s); grab(); jp = { a: at, b: k, t: 0, ms: k ? 1150 : o.ms || 1650, x: o.x == null ? W() / 2 : o.x, y: o.y == null ? H() : o.y, r: o.r || 28, fx: o.fx || fx }; at = k; s = k; rest = 0; body.classList.add('fly'); panels[k].firstElementChild.scrollTop = 0; over.set(jp, w); say(false); return true;
  }
  /* ---------- on into the map (map.js) ----------
     d.step(ms) moves it on, d.play() draws it over the picture of the stop with the address, d.words: how much of that stop's words is still there. From another stop the quick move comes along */
  function dive(d, o = {}) { if (!step || !trip || !extra || hold !== null || pause || busy()) return false; if (fl) { s = fl.b; landed() } if (at !== TOWN && !go(TOWN, { ...o, fx: 1 })) return false; dv = d; rest = 0; body.classList.add('fly'); say(false); return true }
  function surface() { if (!dv) return; dv = null; rest = 0; if (jp) { jp = null } landed(); say(true) }
  /* the picture on the screen, kept as it is */
  function grab() { const r = w.r, W1 = r.domElement.width, H1 = r.domElement.height; if (!snap) { snap = new T.DataTexture(new Uint8Array(4 * 4 * 3), 4, 4, T.RGBFormat); snap.minFilter = snap.magFilter = T.LinearFilter; snap.generateMipmaps = false; snap.needsUpdate = true; r.initTexture(snap) } snap.image = { data: null, width: W1, height: H1 }; r.copyFramebufferToTexture(new T.Vector2(0, 0), snap); over.u.a.value = snap }
  function warm() { if (!snap) { draw(t, s); grab() } over.u.a.value = snap; over.use(fx); over.visible = true; w.draw(); over.visible = false }

  const room = d => { const q = panels[at].firstElementChild, m = q.scrollHeight - q.clientHeight; return m > 12 && (d > 0 ? q.scrollTop < m - 2 : q.scrollTop > 2) }, mine = e => e.target.closest && e.target.closest('.ui');
  let tx = 0, ty = 0, mode = '', inside = false, slop = 8, wt = 0, wa = 0;
  addEventListener('touchstart', e => { if (!step) return; inside = !!e.target.closest('.in'); slop = mine(e) ? 15 : 8; mode = mine(e) && !e.target.closest('#next,.up,body:not(.dial-on) .ball') || pause ? 'ui' : e.touches.length > 1 ? 'zoom' : busy() && !film ? 'dead' : 'wait'; tx = e.touches[0].clientX; ty = e.touches[0].clientY }, { passive: true });
  addEventListener('touchmove', e => {
    if (!step || mode === 'zoom' || mode === 'ui' || e.touches.length > 1) return; const dx = tx - e.touches[0].clientX, dy = ty - e.touches[0].clientY;
    if (mode === 'wait' && Math.abs(dx) < slop && Math.abs(dy) < slop) return;                                     // a tap may wobble a little
    if (mode === 'wait' && !film && inside && room(dy)) mode = 'read'; if (mode === 'read') return; if (e.cancelable) e.preventDefault();
    if (mode === 'wait' && Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { mode = 'done'; fly(dy > 0 ? 1 : -1) }
  }, { passive: false });
  addEventListener('wheel', e => {
    if (!step || e.ctrlKey || pause || mine(e)) return; const d = e.deltaY * (e.deltaMode ? 30 : 1), a = Math.abs(d), now = e.timeStamp, tail = now - wt < 180 && a < wa * 1.6 + 2; wt = now; wa = a;
    if (!busy() && room(d)) return; e.preventDefault(); if (tail || a < 4 || busy() && !film) return; fly(d > 0 ? 1 : -1);
  }, { passive: false });
  addEventListener('keydown', e => {
    if (!step || pause || body.classList.contains('dial-on') || e.altKey || e.ctrlKey || e.metaKey) return; const on = e.target.closest && e.target.closest('a,button'), d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key] || (e.key === ' ' && !on ? (e.shiftKey ? -1 : 1) : 0); if (!d) return;
    if (!busy() && room(d)) { panels[at].firstElementChild.scrollBy({ top: d * 120, behavior: 'smooth' }); e.preventDefault(); return } e.preventDefault(); if (!e.repeat) fly(d);
  });
  $('#next').onclick = () => fly(1); $('#skip').onclick = () => { if (film) t = END };

  const where = () => { const f = M.first, x = clamp(scrollY / Math.max(1, $('#road').offsetHeight - innerHeight)) * (LAST - 1 + f); return x < f ? x / f : x - f + 1 }, dwell = s => { const k = Math.floor(s), x = s - k; return k + mix(x, x * x * x * (x * (x * 6 - 15) + 10), .55) };
  function words() {
    const first = d => d < 0 && .5;
    panels.forEach((p, k) => {
      let a, d = s - k; if (jp) { a = k === jp.a && (k !== jp.b || jp.t < .5) ? 1 - soft(seg(jp.t, 0, .16)) : k === jp.b ? soft(seg(jp.t, .74, .98)) : 0; d = 0 } else { const f = k < 2 && d < 0 ? M.first : 1; a = 1 - soft(k === SKY && d > 0 ? seg(d, .05, .17) : k ? seg(Math.abs(d), .15 / f, .36 / f) : seg(d, .10 / M.first, .30 / M.first)) }
      if (dv) a *= dv.words; p.style.visibility = a > .01 ? 'visible' : 'hidden'; p.style.opacity = a; p.classList.toggle('on', a > .5); if (a > .01) for (const q of p.children) q.style.transform = Math.abs(d) < .002 ? 'none' : `translate3d(0,${(-d * (k === SKY ? 9 : 46)).toFixed(2)}vh,0)`;
    }); $('#next').classList.toggle('last', step && at === LAST); if (quiet) $('#next').classList.toggle('first', at === 0);
  }
  function draw(t, s) {
    if (film) { w.use(film); w.cam.layers.mask = 3; w.breath = 0; w.S.t.value = t; film.play(clamp(t / END), t) } else {
      w.use(trip); w.breath = sway(t, END) * (1 - soft(seg(s, 0, .35))); w.S.t.value = t; const x = step ? s : dwell(s); sky.move(SKY < 0 ? 9 : x - SKY, !jp); if (!sky.full) trip.play(onRoad(x, SKY), t); if (dv) dv.play(w, trip.play.parts, t); over.visible = !!jp; if (jp) over.move(jp, w, c);
    } w.draw(); words();
  }
  function loop(n) {
    if (PAGE.flat) return; requestAnimationFrame(loop); if (hold !== null || !trip || pause) { last = 0; return } const dt = last ? Math.min(100, n - last) : 0;
    if (film) {
      if (!step && scrollY > 24 && rate === 1) rate = Math.max(1, (END - t) / 1.3); last = n; t += dt / 1000 * rate; if (t > END * .86 && body.classList.contains('playing')) playing(false);
      if (t >= END) { old = film; film = null; try { localStorage.setItem('intro', '1') } catch (e) {} setTimeout(() => { if (old) { w.drop(old); old = null } }, 400); playing(false); say(true) }
      adapt(dt); draw(t, 0); return;
    }
    if (step) {
      if (!fl && !jp && rest > 1500 && n - last < 30) return; last = n; t += dt / 1000; rest += dt; if (dv) { rest = 0; dv.step(dt) }
      if (jp) { rest = 0; jp.t = Math.min(1, jp.t + Math.min(dt, 40) / jp.ms); draw(t, s); if (jp.t === 1) { jp = null; landed(); say(true) } return }
      if (fl) { rest = 0; sum += dt; n40++; fl.t = Math.min(1, fl.t + Math.min(dt, 50) / fl.ms); s = fl.a + (fl.b - fl.a) * glide(fl.t); if (fl.t > .94) { body.classList.remove('fly'); say(true) } if (fl.t === 1) { s = fl.b; landed(); sharp() } }
      draw(t, s); return;
    }
    const to = where(), still = Math.abs(to - s) < .0006; rest = still ? rest + dt : 0; if (still && rest > 1500 && n - last < 30) return; last = n; t += dt / 1000; s += clamp((to - s) * (1 - Math.exp(-dt / 120)), -dt / 260, dt / 260); if (Math.round(s) !== at) { at = Math.round(s); PAGE.heard.forEach(f => f('rest', at)) } draw(t, s);
  }
  function adapt(dt) { if (dt > 90) return; sum += dt; if (++n40 >= 40) sharp() }
  function sharp() { if (!n40) return; slow = sum / n40; n40 = sum = 0; if (ratio > 1 && (slow > 36 || slow > 23 && slow < 31.5)) { ratio = Math.max(1, ratio * .82); w.r.setPixelRatio(ratio) } }
  c.addEventListener('webglcontextrestored', () => setTimeout(() => { if (!w || PAGE.flat) return; w.env = w.makeEnv(); film = trip = old = snap = null; build(false) }));
  /* the phone took the 3D away: it usually comes back by itself, and if not, the still pictures take over */
  let gone; const check = () => { clearTimeout(gone); if (!PAGE.flat && w && !document.hidden && w.r.getContext().isContextLost()) gone = setTimeout(() => { if (!document.hidden && w.r.getContext().isContextLost()) PAGE.still('the phone stopped the 3D') }, 4000) };
  c.addEventListener('webglcontextlost', check); document.addEventListener('visibilitychange', check);
  addEventListener('resize', () => { if (!PAGE.flat && w && size !== W() + 'x' + H()) build(!!film) });

  const off = () => { step = false; film = fl = jp = null; if (dv) { const d = dv; dv = null; d.off() } };
  Object.assign(PAGE, { off, step, fly, go, dive, surface, extra(f) { extra = f; if (!w || !trip) return; const f0 = film; w.use(trip); f(w, trip.play.parts); w.r.compile(w.scene, w.cam); if (f0) w.use(f0) }, at: () => at, busy: () => !!busy(), rest: () => !!quiet, pause(on) { pause = on; rest = 0 }, effect(n) { fx = n; if (w && trip) { if (fl || jp) { finish(); say(true) } const f = film; film = null; w.use(trip); warm(); film = f; draw(t, s) } }, relay() { if (w) build(!!film) }, box, again() { if (!w || !step) return; landed(); s = at = 0; t = 0; build(true) }, skip() { if (film) t = END } });
  const pic = async u => { const im = new Image(); im.src = u; await im.decode(); return im }, seen = () => { try { return !PAGE.always && !!localStorage.getItem('intro') } catch (e) { return false } };
  (async () => {
    try {
      const tex = Object.fromEntries(await Promise.all(Object.entries(FILES).map(async ([k, u]) => { const im = await pic(u).catch(() => pic(u + '?2')), t = new T.Texture(im); t.wrapS = k === 'puffs' ? T.ClampToEdgeWrapping : T.RepeatWrapping; return [k, t] })));
      await Promise.all(['700 40px Alegreya', '800 40px Alegreya', '800 40px "Alegreya Sans"', '700 40px "Alegreya Sans"'].map(f => document.fonts.load(f, 'Mensaje')));
      if (PAGE.flat) return; w = new Stage(c, tex); const late = seen() || /[?&]s=\d/.test(location.search) || /-\d$/.test(location.hash); t = calm || late ? END : 0; build(!calm && !late); body.classList.remove('wait'); requestAnimationFrame(loop);
      /* for tests */
      window.__at = (x, t0 = 3) => { landed(); jp = null; if (film) { w.drop(film); film = null; playing(false) } hold = 1; s = x; at = Math.round(x); draw(t0 + x * 2, x); say(Math.abs(x - at) < .01); PAGE.heard.forEach(f => f('rest', at)) };
      window.__jump = (k, p, o) => { hold = null; if (!jp) go(k, o); hold = 1; jp.t = p; draw(t, s) }; window.__free = () => { hold = null }; window.__now = () => ({ at, busy: !!busy(), film: !!film, s: +s.toFixed(3), rest: !!quiet, pause, ratio }); window.__w = w; window.__ready = 1;
    } catch (e) { PAGE.still(e && e.message || e) }
  })();
}
