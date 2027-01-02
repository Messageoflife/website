/* SMALL GROUPS, 'coming soon': the page with the circle of candles. It lives in #full, like the Bible and the store (menu.js opens and closes that).
   candles.js makes the place. Here are the words, the camera, the fingers, and what happens without 3D: a still picture, the same words and the same button.
   No day, no place and no name stand here, because the church has not decided them. The sentence comes from church.js (groups), the Bible study from its weekly list. */
window.GROUPS = window.GROUPS || (() => {
  const T = window.THREE, { K, YOU } = CANDLES, { mix, cl } = K, calm = PAGE.calm, root = document.documentElement, full = MENU.full, $ = s => full.querySelector(s), es = () => root.lang === 'es', say = a => a[es() ? 0 : 1];
  const JOIN = ['Quiero estar en un grupo', 'I want to join a group'], HEAD = ['Una luz enciende otra', 'One light lights another'], HINT = ['Toca la vela apagada: es la tuya', 'Tap the unlit candle: it’s yours'], TELL = CHURCH.groups.tell, STUDY = (CHURCH.weekly || []).find(w => /b[ií]blic/i.test(w.what.es));
  const mail = () => `mailto:${CHURCH.info}?subject=${encodeURIComponent(say(WORDS.groups))}&body=${encodeURIComponent(say(JOIN) + '.')}`;
  /* the camera goes around the middle of the circle. from: [left-right, up] in radians. room: [w, h] in metres that must fit. turn: how far a finger may turn it, [left-right, up, down]. fly: where it comes from */
  const VIEW = { lens: 34, at: [0, .115, .03], from: [.10, .33], room: [1.10, .90], turn: [1.1, .26, .12], fly: [-.42, -.13, -.38], arrive: 5 };
  /* S: the place (null = not built, or no 3D). visit: each opening and closing counts, so what comes late knows that it is too late */
  let S = null, gl = null, raf = 0, last = 0, idle = 0, slow = 0, ratio = 1, visit = 0, lost = 0, later = 0;
  const live = n => n === visit && full.classList.contains('groups') && full.classList.contains('on');

  const view = () => `<div class="gr-stage"><canvas class="gr-3d" aria-hidden="true"></canvas><img class="gr-still" alt="" hidden><div class="gr-shade"></div></div>
    <div class="bar0"><h2>${pair('groups')}</h2><button type="button" class="gr-lang" data-gr="lang"><span class="t" lang="es"><span lang="en">English</span></span><span class="t" lang="en"><span lang="es">Español</span></span></button><button type="button" class="ring" data-go="close">${ICON.close}<span class="sr">${pair('close')}</span></button></div>
    <p class="gr-soon"><span>${pair('comingsoon')}</span></p>
    <div class="gr-words"><button type="button" class="gr-hint" data-gr="light">${pair(HINT)}</button><h3>${pair(HEAD)}</h3>${TELL ? `<p class="gr-tell">${pair(TELL)}</p>` : ''}${CHURCH.info ? `<a class="gold" href="${mail()}">${ICON.contact}<b>${pair(JOIN)}</b></a>` : ''}${STUDY ? `<p class="gr-until">${pair(['Mientras tanto', 'Until then'])}: ${pair([STUDY.what.es.toLowerCase(), STUDY.what.en])}, ${pair([STUDY.day.es.toLowerCase(), STUDY.day.en])} ${STUDY.time.replace(/ /g, '\u00a0')}</p>` : ''}</div>`;

  function open(el) { clearTimeout(later); end(); visit++; lost = 0; MENU.openFull('groups', el, view(), say(WORDS.groups)); full.classList.add('opening'); if (!T || PAGE.flat) return still('no 3D here'); const n = visit; setTimeout(() => raise(n), calm ? 60 : 360) }      // first the page comes up, then the 3D is made: both at once would stutter
  function raise(n) { if (!live(n)) return; try { if (!boot()) throw Error('no 3D here'); full.classList.remove('opening') } catch (e) { if (live(n) && !(gl && gl.getContext().isContextLost())) still(e.message) } }      // a 3D that was just taken away comes back by itself, see taken
  function still(why) { console.info('Small groups without 3D:', why); end(); full.classList.remove('opening'); full.classList.add('no3d'); const p = $('.gr-still'); p.onload = () => { p.hidden = false; place() }; p.src = 'groups/still.webp' }

  /* ---------- the 3D starts, and the memory goes back to the phone when the page closes ---------- */
  function boot() {
    const c = document.createElement('canvas'), o = { antialias: true, alpha: false, powerPreference: 'high-performance' }; c.className = 'gr-3d'; c.setAttribute('aria-hidden', 'true'); $('.gr-3d').replaceWith(c); const x = c.getContext('webgl2', o) || c.getContext('webgl', o); if (!x) return false;
    gl = new T.WebGLRenderer({ canvas: c, context: x, ...o }); c.addEventListener('webglcontextlost', taken); gl.outputEncoding = T.sRGBEncoding; gl.toneMapping = T.ACESFilmicToneMapping; ratio = Math.min(2, devicePixelRatio || 1); slow = 0;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(VIEW.lens, 1, .05, 200); scene.background = K.lin('#060B1A');
    S = { scene, cam, gl, calm, t: 0, enter: calm ? 1 : 0, yaw: 0, pitch: 0, vy: 0, vp: 0, taps: [], drag: null, touch(o, v) { o.userData.tap = v; S.taps.push(o) }, ro: new ResizeObserver(() => { if (S && full.clientWidth) { fit(); idle = 0; step(0) } }) };
    CANDLES.build(S); fit(); step(0); if (gl.info.programs.some(p => p.diagnostics && !p.diagnostics.runnable)) throw Error('this phone cannot draw it');
    S.ro.observe(full); last = idle = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); return true;
  }
  /* the phone took the 3D away (it does that to apps in the background): start over when somebody is looking. If it happens again and again, the still picture takes over */
  let gone = false, took = -1e9; const taken = e => { e.preventDefault(); const n = visit, now = performance.now(); gone = true; if (now - took > 20000) lost = 0; took = now; cancelAnimationFrame(raf); const again = () => { if (!live(n)) return; if (document.hidden) return void setTimeout(again, 1000); end(); if (++lost > 3) still('the phone stopped the 3D'); else raise(n) }; setTimeout(again, 400) };
  function end() {
    cancelAnimationFrame(raf); raf = 0; if (S) { S.ro.disconnect(); [S.scene, S.mir].forEach(s => s && s.traverse(o => { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach(m => m.dispose()) })); S = null }
    if (!gl) return; const g = gl; gl = null; g.domElement.removeEventListener('webglcontextlost', taken); try { g.dispose(); if (!gone) g.forceContextLoss() } catch (e) {} gone = false;
  }
  /* menu.js: the page was closed. The last picture stays until it has faded out */
  const off = () => { if (!full.classList.contains('groups')) return; visit++; cancelAnimationFrame(raf); clearTimeout(later); later = setTimeout(end, 360) };

  /* ---------- the free part of the screen, between the words on top and the words below. The same rule as in groups.css: on a wide screen the words stand at the left ---------- */
  const WIDE = matchMedia('(min-width:860px),(max-height:480px) and (orientation:landscape)');
  function free() { const w = full.clientWidth, h = full.clientHeight, o = full.getBoundingClientRect().top, W = WIDE.matches, top = W ? 70 : $('.bar0').getBoundingClientRect().bottom - o + 20, low = W ? h - 30 : $('.gr-words').getBoundingClientRect().top - o, x = W ? w * .40 : 0; return { w, h, x, y: top, fw: w - x, fh: Math.max(120, low - top) } }
  function fit() {
    const f = free(), { w, h } = f; S.w = w; gl.setPixelRatio(ratio); gl.setSize(w, h, false); S.cam.aspect = w / h; S.cam.setViewOffset(w, h, w / 2 - f.x - f.fw / 2, h / 2 - f.y - f.fh / 2, w, h); S.cam.updateProjectionMatrix();
    const k = Math.tan(VIEW.lens * Math.PI / 360) * 2; S.dist = Math.max(VIEW.room[1] / (k * f.fh / h), VIEW.room[0] / (k * f.fw / h)); CANDLES.size(S);
  }
  /* the still picture stands in the same place */
  function place() { const p = $('.gr-still'); if (!p || p.hidden) return; const f = free(), s = Math.min(f.fw, f.fh * 1.16) * 1.12; Object.assign(p.style, { width: s + 'px', left: f.x + (f.fw - s) / 2 + 'px', top: f.y + f.fh / 2 - s / 2 + 'px' }) }
  addEventListener('resize', () => { if (full.classList.contains('groups')) place() });

  /* ---------- time ---------- */
  function loop(ms) {
    if (!S) return; raf = requestAnimationFrame(loop); if (document.hidden) { last = 0; return } const real = last ? ms - last : 16; if (calm && idle > 900) { last = ms; return } if (idle > 9000 && last && real < 30) return; last = ms; idle += real; step(Math.min(.05, real / 1000));
    /* too much for this phone: fewer points, in steps */
    slow = real > 27 && real < 250 && idle < 9000 ? slow + 1 : Math.max(0, slow - .5); if (slow > 24 && ratio > 1) { slow = 0; ratio = Math.max(1, ratio - .35); fit() }
  }
  const mid = T && new T.Vector3(...VIEW.at);
  function step(dt) {
    S.t += dt; S.enter = Math.min(1, S.enter + dt / VIEW.arrive); const [lr, up, down] = VIEW.turn;
    if (!S.drag) { const q = Math.exp(-dt * 3); S.yaw += S.vy * dt; S.pitch += S.vp * dt; S.vy *= q; S.vp *= q; if (Math.abs(S.yaw) > lr) S.yaw += (Math.sign(S.yaw) * lr - S.yaw) * (1 - Math.exp(-dt * 9)) } S.pitch = cl(S.pitch, -down, up);
    const e = 1 - K.out(S.enter), sway = calm ? 0 : 1, A = VIEW.from[0] + S.yaw + Math.sin(S.t * .23) * .045 * sway + e * VIEW.fly[0], B = VIEW.from[1] + S.pitch + Math.sin(S.t * .17 + 1) * .012 * sway + e * VIEW.fly[1], D = S.dist * (1 + e * VIEW.fly[2]);
    S.cam.position.set(mid.x + Math.sin(A) * Math.cos(B) * D, mid.y + Math.sin(B) * D, mid.z + Math.cos(A) * Math.cos(B) * D); S.cam.lookAt(mid); CANDLES.frame(S, dt, S.t); gl.render(S.scene, S.cam);
  }

  /* ---------- fingers: drag turns, a tap lights a candle, blows it out or touches the water ---------- */
  const ray = T && new T.Raycaster(), lit = () => full.classList.toggle('lit', !!(S.C[YOU].goal || S.C[YOU].wait));
  const hit = (x, y) => { const r = full.getBoundingClientRect(); S.scene.updateMatrixWorld(); ray.setFromCamera({ x: (x - r.left) / r.width * 2 - 1, y: 1 - (y - r.top) / r.height * 2 }, S.cam); return ray.intersectObjects(S.taps)[0] };
  full.addEventListener('pointerdown', e => { if (!S || S.drag || !e.target.closest('.gr-stage') || e.button) return; try { e.target.setPointerCapture(e.pointerId) } catch (x) {} idle = 0; const t = performance.now(); S.vy = S.vp = 0; S.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t, go: false } });
  full.addEventListener('pointermove', e => {
    const d = S && S.drag; if (!d || d.id !== e.pointerId) return; const n = performance.now(), dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.go && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 8) return; d.go = true; idle = 0;
    const k = 2.2 / Math.min(S.w, 520), a = dx * k * (Math.abs(S.yaw) > VIEW.turn[0] ? .25 : 1), b = dy * k * .6, q = Math.max(.008, (n - d.t) / 1000); S.yaw -= a; S.pitch += b; S.vy = mix(S.vy, -a / q, .4); S.vp = mix(S.vp, b / q, .4); Object.assign(d, { x: e.clientX, y: e.clientY, t: n });
  });
  const lift = e => { const d = S && S.drag; if (!d || d.id !== e.pointerId) return; S.drag = null; idle = 0; if (performance.now() - d.t > 90) S.vy = S.vp = 0; if (d.go || e.type !== 'pointerup') return; const h = hit(e.clientX, e.clientY); if (h) { CANDLES.tap(S, h.object.userData.tap, h.point); lit() } };
  full.addEventListener('pointerup', lift); full.addEventListener('pointercancel', lift);

  /* ---------- the buttons. The line over the title lights the candle too, for whoever can't see or touch it ---------- */
  const DO = {
    lang() { MENU.speak(es() ? 'en' : 'es'); full.setAttribute('aria-label', say(WORDS.groups)); const a = $('.gold'); if (a) a.href = mail(); if (S) { fit(); idle = 0 } else place() },
    light() { if (!S || full.classList.contains('lit')) return; CANDLES.tap(S, YOU); lit(); idle = 0; if (document.activeElement === $('.gr-hint')) { const a = $('.gold') || $('.ring'); a.focus({ preventScroll: true }) } }
  };
  full.addEventListener('click', e => { const b = e.target.closest('[data-gr]'); if (b && full.classList.contains('groups') && full.classList.contains('on')) DO[b.dataset.gr]() });
  return { open, off, get S() { return S }, get gl() { return gl }, step };
})();
