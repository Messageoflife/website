/* THE STORE: one product at a time on a round stage that turns, and a lamp that follows it. Swipe for the next one, tap to take it in your hand, drag to turn it.
   It lives in #full, like the Bible (menu.js opens and closes that). The products and their links are in church.js (goods, shop), their shapes and colors in things.js.
   Nothing is sold here: with a link a product's button leads to the online store, without one it writes an email to the church.
   Without 3D everything works from the list: a still picture, the words and the button. */
window.STORE = window.STORE || (() => {
  const BACK = window.BACK || { step() {}, done() {}, at() {} };      // back.js
  const T = window.THREE, { lin, mix, cl, sm } = THINGS, GOODS = THINGS.list, N = GOODS.length, LOOP = N > 6, SOON = !!CHURCH.shopSoon && !CHURCH.shop && !GOODS.some(g => g.link), calm = PAGE.calm, root = document.documentElement, full = MENU.full;
  const $ = s => full.querySelector(s), es = () => root.lang === 'es', say = (a, b) => es() ? a : b, P2 = (a, b) => pair([a, b]), name = g => say(g.title.es, g.title.en || g.title.es), out = x => 1 - (1 - cl(x)) ** 3, both = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2 }, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  /* S: the room with its stage (null = not built, or no 3D). held: the product in your hand. listed: the list is open. flat: no 3D, so the list is all there is */
  let S = null, gl = null, env = null, raf = 0, last = 0, idle = 0, slow = 0, ratio = 1, held = -1, color = 0, opened = 0, listed = false, flat = false, visit = 0, place = 0, lost = 0, used = false;
  const turned = () => { const d = performance.now() - heard; opened = d < 1500 ? tapped : tapped + d }, live = n => n === visit && full.classList.contains('store') && full.classList.contains('on'), wake = () => { idle = 0 };

  /* ---------- what is on the page ---------- */
  const ring = (k, icon, a, b, more = '') => `<button type="button" class="ring" data-st="${k}" aria-label="${say(a, b)}"${more}>${ICON[icon]}</button>`;
  const head = () => `<div class="bar0"><h2>${pair('shop')}</h2><button type="button" class="tl" data-st="lang"><span class="t" lang="es"><span lang="en">English</span></span><span class="t" lang="en"><span lang="es">Español</span></span></button><button type="button" class="ring" data-go="close">${ICON.close}<span class="sr">${pair('close')}</span></button></div>`;
  const view = () => `${head()}<div class="sub">${SOON ? `<span class="pro">${pair('comingsoon')}</span>` : ''}<button type="button" class="every" data-st="list"></button></div>
    <div class="stg"><canvas class="cv" aria-hidden="true"></canvas><div class="sha"></div><div class="wds"><div class="ro">${ring('prev', 'prev', 'Producto anterior', 'Previous product')}<button type="button" class="nmb" data-st="look"></button>${ring('next', 'next', 'Producto siguiente', 'Next product')}</div><p class="hint">${P2('Desliza para ver más. Toca para verlo de cerca.', 'Swipe to see more. Tap to look closer.')}</p><span class="sr" aria-live="polite"></span></div></div>
    <div class="lst" hidden><div class="sc"><p class="why" hidden></p><div class="gr">${GOODS.map((g, i) => `<button type="button" data-st="one" data-i="${i}"><img src="store/pics/${g.id}.webp" alt="" width="340" height="340"><b>${pair(g.title)}</b></button>`).join('')}</div></div></div>
    <p class="wt" role="status"><span>${P2('Abriendo la tienda…', 'Opening the store…')}</span><u><i></i></u></p><div class="dusk3" data-st="shut"></div><div class="sheet3" role="group" inert></div>`;

  function open(el) { clearTimeout(later); end(); visit++; flat = listed = used = false; held = -1; lost = 0; turned(); const w = navigator.serviceWorker; if (w && !w.controller) past = true; MENU.openFull('store', el, view(), say(...WORDS.shop)); $('.stg').addEventListener('wheel', WHEEL, { passive: false }); label(); raise(visit) }
  async function raise(n) {
    const bar = $('.wt i'), tell = p => { if (live(n) && bar) bar.style.transform = `scaleX(${p.toFixed(3)})` }; full.classList.add('opening'); $('.wds').inert = true;
    try { if (!T || PAGE.flat) throw Error('no 3D here'); await THINGS.load(tell).catch(e => { e.late = true; throw e }); if (!live(n)) return; if (!boot()) throw Error('no 3D here'); begin(place); full.classList.remove('opening'); if (held < 0) $('.wds').inert = false; keep(); THINGS.rest().then(() => { if (live(n) && S) { [...S.stages.map(s => s.o), S.hero].forEach(o => { if (o && o.userData.inner.children.some(x => !x.visible)) THINGS.paint(o, o.userData.color) }); wake() } }) }
    catch (e) { if (live(n) && !(gl && gl.getContext().isContextLost())) still(e.message, e.late) }      // a 3D that was just taken away comes back by itself, see taken
  }
  /* the very first visit to the site: the products were asked for before the offline copy was there to keep them (past), so they come once more through it */
  let past = false; const asked = new Set(), keep = () => { const w = navigator.serviceWorker; if (!past) return; const no3d = flat, again = () => (no3d ? [] : THINGS.files()).concat(GOODS.map(g => `store/pics/${g.id}.webp`)).filter(f => !asked.has(f) && asked.add(f)).forEach(f => fetch(f).catch(() => {})); w.controller ? again() : w.addEventListener('controllerchange', again, { once: true }) };
  /* no 3D: the list stays, with a product that is open from it, and it says why when there is a reason somebody can do something about */
  function still(why, late) {
    console.info('Store without 3D:', why); end(); flat = true; full.classList.remove('opening'); full.classList.add('no3d'); const p = $('.why'), off = navigator.onLine === false;
    if (off || late) { p.innerHTML = off && !late ? P2('Sin conexión. Las fotos que falten se ven cuando abras la tienda con señal.', 'You are offline. Any missing pictures will show when you open the store with signal.') : off ? P2('Sin conexión. Los productos en 3D se guardan en tu teléfono la primera vez que los abres con señal.', 'You are offline. The 3D products are saved on your phone the first time you open them with signal.') : P2('Los productos en 3D no llegaron. Revisa la conexión y abre la tienda otra vez.', 'The 3D products did not arrive. Check the connection and open the store again.'); p.hidden = false } list(true); if (!off) keep();
  }

  /* ---------- the 3D starts, and the memory goes back to the phone when the store closes ---------- */
  function boot() {
    const c = document.createElement('canvas'); c.className = 'cv'; c.setAttribute('aria-hidden', 'true'); $('.cv').replaceWith(c); const o = { antialias: true, alpha: false, powerPreference: 'high-performance' }, x = c.getContext('webgl2', o) || c.getContext('webgl', o); if (!x) return false;
    try { gl = new T.WebGLRenderer({ canvas: c, context: x, ...o }) } catch (e) { gl = null; return false }
    gl.outputEncoding = T.sRGBEncoding; gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = .98; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.autoClear = false; ratio = Math.min(2, devicePixelRatio || 1); slow = 0;
    /* the phone took the 3D away (it does that to apps in the background): start over when somebody is looking. If it happens again and again, the list takes over */
    c.addEventListener('webglcontextlost', taken); env = THINGS.room(gl); return true;
  }
  let gone = false, later = 0, took = -1e9; const taken = e => { e.preventDefault(); const n = visit, now = performance.now(); gone = true; if (now - took > 20000) lost = 0; took = now; cancelAnimationFrame(raf); const again = () => { if (!live(n)) return; if (document.hidden) return void setTimeout(again, 1000); place = at(); shut(true); end(); if (++lost > 3) still('the phone stopped the 3D'); else raise(n) }; setTimeout(again, 400) };
  function end() {
    cancelAnimationFrame(raf); raf = 0; if (S) { S.ro.disconnect(); [S.scene, S.hs, S.ss].forEach(s => s.traverse(o => { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach(scrap); if (o.shadow && o.shadow.map) o.shadow.map.dispose() })); S = null }
    if (!gl) return; const g = gl; gl = null; g.domElement.removeEventListener('webglcontextlost', taken); THINGS.free(); if (env) env.dispose(); env = null; try { g.dispose(); if (!gone) g.forceContextLoss() } catch (e) {} gone = false;
  }
  const scrap = m => { for (const k in m) if (m[k] && m[k].isTexture && m[k].userData_own) m[k].dispose(); m.dispose() };
  /* menu.js: the store was closed. The last picture stays until the page has faded out */
  const off = () => { if (!full.classList.contains('store')) return; BACK.done('store'); visit++; place = at(); cancelAnimationFrame(raf); clearTimeout(later); later = setTimeout(end, 360); held = -1; listed = flat = false };

  /* ---------- the room: a dark floor, the round stages in a ring, the lamp, its beam and the dust in it ---------- */
  function begin(i) {
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 200), glow = new T.SpriteMaterial({ map: THINGS.tex(128, 128, (u, v) => [255, 255, 255, 255 * Math.max(0, 1 - Math.hypot(u - .5, v - .5) * 2) ** 2.2]), color: lin('#5E88F0'), transparent: true, opacity: .42, depthWrite: false, blending: T.AdditiveBlending });
    S = { scene, cam, at: i, goal: i, vel: 0, t: 0, enter: calm ? 1 : 0, open: 0, hero: null, turn: { x: 0, y: 0, vx: 0 }, drag: null, stages: [], shown: -1, ro: new ResizeObserver(() => { if (!S || !full.clientWidth) return; fit(); wake(); if (!listed && !gone) step(0) }) };
    scene.environment = env; scene.background = lin('#14224C'); scene.fog = new T.Fog(lin('#14224C'), 9, 24); const put = (o, x, y, z) => { o.position.set(x, y, z); scene.add(o); return o };
    const floor = put(new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshStandardMaterial({ color: lin('#203468'), roughness: .42, metalness: .25, envMapIntensity: .35 })), 0, -1.62, 0); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    const foot = new T.LatheGeometry([[1.33, -.46], [1.33, -.40], [1.30, -.36], [1.235, -.34], [1.235, -.13], [1.262, -.125], [1.28, -.10], [1.28, -.045], [1.262, -.015], [1.22, 0], [0, 0]].map(p => new T.Vector2(...p)), 96), band = new T.TorusGeometry(1.274, .034, 14, 120), navy = new T.MeshStandardMaterial({ color: lin('#1E3266'), roughness: .38, metalness: .1, envMapIntensity: .8 }), gold = new T.MeshStandardMaterial({ color: lin('#E3B457'), roughness: .25, metalness: 1, envMapIntensity: 1.25 });
    GOODS.forEach((g, i) => { const q = new T.Group(), p = new T.Mesh(foot, navy), b = new T.Mesh(band, gold), o = THINGS.make(g.id, 0), u = o.userData; b.rotation.x = Math.PI / 2; b.position.y = -.07; p.receiveShadow = p.castShadow = b.receiveShadow = true; u.home = u.hang ? Math.max(1.16, -u.foot + .06) : -u.foot; o.rotation.order = 'YXZ'; o.rotation.x = u.tilt; q.add(p, b, o); scene.add(q); S.stages[i] = { q, o } });
    const light = (c, k, x, y, z, s = scene) => { const l = new T.DirectionalLight(0xffffff, k); l.color = lin(c); l.position.set(x, y, z); s.add(l, l.target); return l }, shadow = (l, w, map, o) => { l.castShadow = true; l.shadow.mapSize.set(map, map); Object.assign(l.shadow.camera, { left: -w, right: w, top: w, bottom: -w, near: .5, ...o }); l.shadow.radius = 4; return l };
    S.key = shadow(light('#FFE9C6', 2.1, -3.2, 6.5, 5.5), 3.4, 2048, { far: 40 }); S.key.shadow.bias = -.0004; S.key.shadow.normalBias = .02; light('#7FA4FF', 1.5, 5, 3, -6);
    S.beam = put(new T.Mesh(new T.PlaneGeometry(4.6, 6.6), new T.MeshBasicMaterial({ map: THINGS.tex(64, 256, (u, v) => [255, 238, 205, 255 * Math.max(0, 1 - Math.abs(u - .5) * 2) ** 1.5 * (1 - v) ** .7 * Math.min(1, (1 - v) * 1.4)]), transparent: true, opacity: .2, depthWrite: false, blending: T.AdditiveBlending, fog: false })), 0, 1.9, -1.3); S.beam.rotation.z = Math.PI; put(new T.Sprite(glow), 0, .2, -3.4).scale.setScalar(9.5);
    const p = new Float32Array(270); for (let k = 0; k < 90; k++) { p[k * 3] = (THINGS.hash(k, 1) - .5) * 4.4; p[k * 3 + 1] = THINGS.hash(k, 2) * 4.4 - 1.4; p[k * 3 + 2] = (THINGS.hash(k, 3) - .5) * 3 } const dust = new T.BufferGeometry(); dust.setAttribute('position', new T.BufferAttribute(p, 3)); S.dust = put(new T.Points(dust, new T.PointsMaterial({ color: lin('#FFE3A6'), size: .022, transparent: true, opacity: .7, depthWrite: false, blending: T.AdditiveBlending })), 0, 0, 0);
    /* the hand: a room of its own, in front of everything, with good light and a dark shade behind the product */
    S.hs = new T.Scene(); S.hs.environment = env; S.hk = shadow(light('#FFEFD6', 1.45, 0, 0, 0, S.hs), 1.6, 1024, { near: 1, far: 14 }); S.hk.shadow.bias = -.0006; S.hk.shadow.normalBias = .012; S.hb = light('#9DB8FF', .8, 0, 0, 0, S.hs); S.ss = new T.Scene();
    S.shade = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { a: { value: 0 }, m: { value: new T.Vector2(.5, .6) }, k: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;uniform float a,k;uniform vec2 m;void main(){vec2 d=(v-m)*vec2(k,1.);float g=exp(-dot(d,d)*9.);vec3 c=mix(vec3(.030,.052,.125),vec3(.27,.38,.66),g);gl_FragColor=vec4(c,a*.94);}' })); S.shade.frustumCulled = false; S.ss.add(S.shade);
    words(true); fit(); S.ro.observe(full); last = 0; wake(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }

  /* the same rule as in store.css: the words stand at the left */
  const WIDE = matchMedia('(min-width:860px),(max-height:480px) and (orientation:landscape)'), wide = () => WIDE.matches;
  /* the free part of the screen, between the words on top and the words below. The stage is drawn in its middle, as large as it fits */
  function fit() {
    const w = S.W = full.clientWidth, h = S.H = full.clientHeight; if (!w || !h) return; const o = full.getBoundingClientRect(), W = wide(), top = W ? 66 : $('.sub').getBoundingClientRect().bottom - o.top + 2, low = W ? h - 24 : $('.wds').getBoundingClientRect().top - o.top - 4, left = W ? w * .40 : 0, fh = Math.max(120, low - top);
    S.mid = { x: left + (w - left) / 2, y: top + fh / 2 }; gl.setPixelRatio(ratio); gl.setSize(w, h, false); S.cam.aspect = w / h; S.cam.setViewOffset(w, h, w / 2 - S.mid.x, h / 2 - S.mid.y, w, h); S.cam.updateProjectionMatrix();
    const k = Math.tan(S.cam.fov * Math.PI / 360) * 2; S.far = Math.max(3.0 / (k * fh / h), 2.75 / (k * (w - left) / h)); S.scene.fog.near = S.far + 1.2; S.scene.fog.far = S.far + 15;
  }

  /* ---------- every picture ---------- */
  function loop(now) {
    if (!S || gone) return; raf = requestAnimationFrame(loop); if (document.hidden || listed) { last = 0; return } const real = last ? now - last : 16;
    if (calm && idle > 700) { last = now; return } if (idle > 4000 && last && real < 30) return;       // nothing was touched for a while: half the pictures, and none when the phone asks for less motion
    last = now; idle += real; step(Math.min(.05, real / 1000));
    /* too slow for this phone: fewer pixels first, then no shadows. 30 pictures a second are fine, an iPhone that saves power never makes more */
    if (real > 42 && real < 250) slow++; else slow = Math.max(0, slow - .5); if (slow > 40) { slow = 0; if (ratio > 1) { ratio = Math.max(1, ratio - .5); fit(); step(0) } else if (gl.shadowMap.enabled) { gl.shadowMap.enabled = false; [S.scene, S.hs].forEach(s => s.traverse(o => [].concat(o.material || []).forEach(m => { m.needsUpdate = true }))) } }
  }
  function step(dt) {
    S.t += dt; S.enter = Math.min(1, S.enter + dt / 2.2);
    if (!S.drag || S.drag.axis !== 'x' || held >= 0) { if (calm) { S.at = S.goal; S.vel = 0 } else for (let i = 0; i < 4; i++) { const h = dt / 4; S.vel += ((S.goal - S.at) * 90 - S.vel * 19) * h; S.at += S.vel * h } }
    const t = S.t, e = out(S.enter), R = 4.464;
    S.stages.forEach(({ q, o }, i) => { const d = off1(i), a = d * .8116, k = Math.min(1, Math.abs(d)), u = o.userData; q.visible = Math.abs(d) < 3.2; q.position.set(Math.sin(a) * R, -1.16 - sm(0, 1, k) * .10, Math.cos(a) * R - R); o.rotation.y = u.yaw + (calm ? 0 : Math.sin(t * .5) * .42 * (1 - k)) + d * 1.5; o.position.y = u.home + (u.hang && !calm ? Math.sin(t * 1.1) * .025 * (1 - k) : 0) });
    S.cam.position.set(calm ? 0 : Math.sin(t * .22) * .22, .55 + (1 - e) * 1.2, S.far * mix(1.35, 1, e)); S.cam.lookAt(0, -.02, 0); S.cam.updateMatrixWorld(); S.key.intensity = 2.1 * sm(.1, .7, S.enter); S.beam.material.opacity = .22 * sm(.2, .9, S.enter) * (1 - Math.min(1, Math.abs(S.at - Math.round(S.at)) * 1.6)); if (!calm) { S.dust.rotation.y = t * .05; S.dust.position.y = Math.sin(t * .3) * .1 }
    hand(dt); words(); gl.clear(); gl.render(S.scene, S.cam); if (S.hero && S.open > 0) { gl.render(S.ss, S.cam); gl.clearDepth(); gl.render(S.hs, S.cam) }
  }
  /* how far product i is from the middle. The ring has no end, unless there are only a few products */
  const off1 = i => { let d = i - S.at; if (LOOP) { d = ((d % N) + N) % N; if (d > N / 2) d -= N } return d }, at = () => S ? LOOP ? ((Math.round(S.at) % N) + N) % N : cl(Math.round(S.at), 0, N - 1) : place;
  function go(n) { if (!S || held >= 0) return; S.goal = LOOP ? n : cl(n, 0, N - 1); use() }
  const use = () => { wake(); if (!used) { used = true; full.classList.add('used') } };

  /* ---------- the product in your hand: it leaves its stage and comes to you. Drag to turn it ---------- */
  function take(i, finger) {
    const back = () => { if (held === i) BACK.step('store', 'held', () => shut()) }; if (held >= 0 || !full.classList.contains('on')) return; /* the store is just closing */ held = i; finger ? setTimeout(back, 0) : back(); /* finger: it is just being lifted. Only a moment later Safari surely counts it as a tap, and a step needs one */ color = 0; turned(); if (S) { const q = S.at + off1(i); if (calm || Math.abs(q - S.at) > 1.5) { S.at = q; S.vel = 0 } S.goal = q; drop(); const o = S.stages[i].o; color = o.userData.color; S.hero = THINGS.make(GOODS[i].id, color); S.hs.add(S.hero); o.visible = false; S.turn = { x: 0, y: 0, vx: 0 }; S.hi = i; use() }
    sheet(); full.classList.add('held'); hush(true); setTimeout(() => { const h = $('.sheet3 h3'); if (h && held === i) { h.focus({ preventScroll: true }); full.scrollTop = 0 } /* iPhones before iOS 15 scroll to it all the same */ }, 60);
  }
  /* the copy in the hand goes, the one on the stage shows again */
  const drop = () => { if (!S || !S.hero) return; S.hs.remove(S.hero); S.hero.userData.inner.children.forEach(x => scrap(x.material)); S.hero = null; S.stages[S.hi].o.visible = true };
  function shut(now) { if (held < 0) return; const i = held; held = -1; BACK.done('store', 'held'); wake(); full.classList.remove('held'); hush(false); if (now && S) { S.open = 0; drop() } if (!now) { turned(); const b = $(listed ? `.gr [data-i="${i}"]` : '.nmb'); if (b) b.focus({ preventScroll: true }) } }
  /* while you hold something, the page behind it can't be reached */
  const hush = on => { ['.bar0', '.sub', '.wds', '.lst'].forEach(s => { $(s).inert = on }); $('.sheet3').inert = !on };
  const P0 = T && V(), P1 = T && V(), K0 = T && V(), K1 = T && V(1, 1, 1), Q0 = T && new T.Quaternion(), Q1 = T && new T.Quaternion(), E = T && new T.Euler();
  function hand(dt) {
    const on = held >= 0, h = S.hero; S.open = cl(S.open + (on ? 1 : -1) * dt / (calm ? .01 : on ? .75 : .5)); if (!h) return; if (!on && S.open === 0) return drop(); const e = on ? out(S.open) : both(S.open), o = S.stages[S.hi].o; o.updateWorldMatrix(true, false); o.matrixWorld.decompose(P0, Q0, K0);
    const s = $('.sheet3'), W = wide(), top = W ? 12 : 54, low = W ? S.H - 12 : Math.max(top + 150, S.H - s.offsetHeight - 6), w = W ? s.offsetLeft : S.W, cx = w / 2, cy = (top + low) / 2, k = Math.tan(S.cam.fov * Math.PI / 360) * 2, u = h.userData, D = Math.max(u.h * 1.08 / (k * (low - top) / S.H), Math.hypot(u.w, u.d * .6) * 1.02 / (k * w * .94 / S.H)) + (W ? u.d * .5 : 0);
    P1.set((cx - S.mid.x) / S.H * k * D, -(cy - S.mid.y) / S.H * k * D, -D).applyMatrix4(S.cam.matrixWorld); const q = S.turn; if (!q.on) { q.y += q.vx * dt; q.vx *= Math.exp(-dt * 2.2); q.x *= Math.exp(-dt * 3) } const sway = calm ? 0 : Math.sin(S.t * .7) * .16;
    /* beside the sheet it stands off to the left: turned as far as that, it still looks at you */ E.set(.10 + q.x, u.yaw * .7 - Math.atan((cx - S.mid.x) / S.H * k) + q.y + sway * (Math.abs(q.y) < .05 ? 1 : .35), 0, 'XYZ'); Q1.setFromEuler(E).premultiply(S.cam.quaternion); h.position.lerpVectors(P0, P1, e); h.quaternion.copy(Q0).slerp(Q1, e); h.scale.lerpVectors(K0, K1, e);
    const f = (x, y, z) => V(x, y, z).applyQuaternion(S.cam.quaternion).add(h.position), m = S.shade.material.uniforms; S.hk.position.copy(f(-3, 4.5, 5)); S.hk.target.position.copy(h.position); S.hb.position.copy(f(4, 2, -3)); S.hb.target.position.copy(h.position); m.a.value = sm(0, .8, e); m.m.value.set(cx / S.W, 1 - cy / S.H); m.k.value = S.W / S.H;
  }

  /* ---------- the finger ---------- */
  /* the second half of a double tap must not press what the first half has just brought: the store itself, a product, the page behind it, the list. So for half a second after such a change a tap does nothing.
     It counts from the tap, not from now: the phone can have been busy in between. And only with the taps' own clock: in Safari it can drift away from performance.now() (WebKit 217099),
     and then a second tap would get through, or no tap at all */
  let tapped = 0, heard = 0; ['click', 'pointerup'].forEach(k => addEventListener(k, e => { tapped = e.timeStamp; heard = performance.now() }, true)); const again = t => Math.abs(t - opened) < 500;
  ['click', 'mousedown'].forEach(k => full.addEventListener(k, e => { if (e.detail && full.classList.contains('store') && again(e.timeStamp)) { e.preventDefault(); e.stopPropagation() } }, true));      // mousedown would take the focus away
  const ray = T && new T.Raycaster(), box = T && new T.Box3(), pt = T && V(); let moved = -1e4;
  const hits = (x, y, o, more) => { const r = full.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((x - r.left) / S.W * 2 - 1, 1 - (y - r.top) / S.H * 2), S.cam); box.makeEmpty(); o.updateWorldMatrix(true, true); o.userData.inner.children.forEach(m => box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld))); return ray.ray.intersectBox(box.expandByScalar(more), pt) ? pt.distanceTo(ray.ray.origin) : 0 };
  const pick = (x, y) => { let best = -1, far = 1e9; S.stages.forEach(({ q, o }, i) => { const d = q.visible && o.visible && hits(x, y, o, .04); if (d && d < far) { far = d; best = i } }); return best };
  const DOWN = e => { const g = e.target.closest('.stg'); if (!S || !g || e.button > 0 || S.drag) return; wake(); S.drag = { g, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, at: S.at, t: performance.now(), t0: e.timeStamp, v: 0, held: held >= 0, on: e.target.closest('button') } };
  const MOVE = e => {
    const d = S && S.drag; if (!d || d.id !== e.pointerId) return; const dx = e.clientX - d.x, now = performance.now(), dt = Math.max(.004, (now - d.t) / 1000); wake();
    if (!d.axis) { const ax = Math.abs(e.clientX - d.x0), ay = Math.abs(e.clientY - d.y0); if (Math.max(ax, ay) < (d.on ? 15 : 8)) return; d.axis = d.held || ax >= ay ? 'x' : 'y'; d.g.setPointerCapture(e.pointerId); if (d.axis === 'x') use() }
    if (d.held) { const q = S.turn; q.on = true; q.y += dx * .011; q.x = cl(q.x + (e.clientY - d.y) * .006, -.9, .9); q.vx = mix(q.vx, dx * .011 / dt, .4) } else if (d.axis === 'x') { const px = Math.min(S.W, 620) * .62, n = S.at - dx / px; S.at = !LOOP && (n < 0 || n > N - 1) ? S.at - dx / px * .3 : n; d.v = mix(d.v, -dx / px / dt, .45) } d.x = e.clientX; d.y = e.clientY; d.t = now;
  };
  const UP = e => {
    const d = S && S.drag; if (!d || d.id !== e.pointerId) return; S.drag = null; wake(); const still = performance.now() - d.t > 90, tap = !d.axis && e.type === 'pointerup' && e.timeStamp - d.t0 < 800 && !again(d.t0); if (d.axis) moved = performance.now();
    if (d.held) { S.turn.on = false; if (still) S.turn.vx = 0; if (tap && S.hero && S.open > .9 && !hits(e.clientX, e.clientY, S.hero, .12)) shut(); return }      // a tap beside the product puts it back
    if (!d.axis) { if (!tap || d.on) return; const i = pick(e.clientX, e.clientY); if (i >= 0) take(i, true); return } if (d.axis === 'y') return;
    if (still) d.v = 0; S.vel = cl(d.v, -14, 14); let g = Math.round(S.at + S.vel * .16); const a = Math.round(d.at); if (g === a && Math.abs(e.clientX - d.x0) > 34) g = a + (e.clientX < d.x0 ? 1 : -1); S.goal = LOOP ? g : cl(g, 0, N - 1);
  };
  /* a trackpad goes on sending for a second after the swipe: once a swipe has moved a product, what comes right after it and isn't clearly stronger belongs to it */
  let roll = -1e9, wt = -1e9, wa = 0, did = false; const WHEEL = e => {
    if (!S || held >= 0 || e.ctrlKey) return; e.preventDefault(); const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 30 : 1), a = Math.abs(d), now = e.timeStamp; if (now - wt > 180) did = false; const tail = did && a < wa * 1.6 + 2; wt = now; wa = a;
    if (tail || a < 4 || now - roll < 320) return; roll = now; did = true; go(Math.round(S.goal) + Math.sign(d));
  };
  full.addEventListener('pointerdown', DOWN); full.addEventListener('pointermove', MOVE); full.addEventListener('pointerup', UP); full.addEventListener('pointercancel', UP);

  /* ---------- the words: the product in the middle, the list, and the sheet of the product in your hand ---------- */
  function words(force) { const i = at(); if (S.shown === i && !force) return; S.shown = i; const b = $('.nmb'); b.innerHTML = `<b>${pair(GOODS[i].title)}</b><small>${i + 1} / ${N}</small>`; $('.wds>.sr').textContent = name(GOODS[i]); if (!LOOP) { $('[data-st=prev]').disabled = !i; $('[data-st=next]').disabled = i === N - 1 } }
  const label = () => { const b = $('.every'); b.innerHTML = `${ICON[listed ? 'shop' : 'all']}<b>${listed ? P2('De uno en uno', 'One at a time') : P2('Ver todo', 'See all')}</b>`; b.hidden = flat };
  function list(on) { if (on !== listed) turned(); listed = on; if (on && !flat) BACK.step('store', 'list', tidy); else BACK.done('store', 'list'); $('.lst').hidden = !on; full.classList.toggle('listed', on); $('.stg').inert = on; label(); wake(); if (!on) last = 0 }
  const tidy = () => { list(false); $('.every').focus({ preventScroll: true }) };
  function sheet() {
    const i = held, g = GOODS[i], c = g.colors, link = g.link || CHURCH.shop, s = $('.sheet3');
    s.innerHTML = `${S ? '' : `<img src="store/pics/${g.id}.webp" alt="" width="340" height="340">`}<div class="hd"><div>${link ? '' : `<span class="pro">${pair('comingsoon')}</span>`}<h3 tabindex="-1">${pair(g.title)}</h3></div>${ring('shut', 'close', 'Cerrar', 'Close')}</div><p>${pair(g.about)}</p>${S && c.length > 1 ? `<div class="sw" role="group" aria-label="${say('Colores', 'Colors')}">${c.map((q, k) => `<button type="button" data-st="color" data-k="${k}" aria-pressed="${k === color}"><i style="background:${q[3] || q[1]}"></i><span class="sr">${pair(q[0])}</span></button>`).join('')}<b class="cn">${pair(c[color][0])}</b></div>` : ''}${link ? `<a class="gold" href="${link}" rel="noopener">${ICON.out}<b>${g.link ? P2('Comprar', 'Buy') : P2('Abrir la tienda', 'Open the store')}</b></a>` : `${CHURCH.info ? `<a class="gold" href="${mail(g)}">${ICON.contact}<b>${P2('Me gusta', 'I like this one')}</b></a>` : ''}<small>${P2(`Es un ejemplo: todavía no está a la venta y puede cambiar.${CHURCH.info ? ' El botón abre un correo para la iglesia.' : ''}`, `This is an example: it’s not for sale yet and may change.${CHURCH.info ? ' The button opens an email to the church.' : ''}`)}</small>`}`; s.setAttribute('aria-label', name(g));
  }
  const mail = g => { const q = S && g.colors.length > 1 ? ` (${say(...g.colors[color][0])})` : ''; return `mailto:${CHURCH.info}?subject=${encodeURIComponent(`${say(...WORDS.shop)}: ${name(g)}${q}`)}&body=${encodeURIComponent(`${say('Me gusta este producto', 'I like this one')}: ${name(g)}${q}.`)}` };
  const mark = k => { const g = GOODS[held], a = $('.sheet3 a[href^=mailto]'); color = k; full.querySelectorAll('.sw [data-k]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.k === k))); $('.cn').innerHTML = pair(g.colors[k][0]); if (a) a.href = mail(g) };
  /* the color comes at once. Its print can still be on its way, and if it doesn't arrive, the last color that was whole comes back */
  async function paint(k) {
    const i = held, n = visit, id = GOODS[i].id, wear = c => { if (held === i) mark(c); if (held === i && S.hero) THINGS.paint(S.hero, c); THINGS.paint(S.stages[i].o, c); wake() }; if (!S) return; wear(k); if (THINGS.here(id, k)) { S.stages[i].o.userData.whole = k; return }
    const ok = await THINGS.ready(id, k); if (n !== visit || !S) return; const u = S.stages[i].o.userData; if (u.color !== k) return; if (ok) u.whole = k; wear(ok ? k : u.whole || 0); if (!ok && held === i) MENU.toast('needsignal');
  }

  const DO = {
    prev: () => S && go(Math.round(S.goal) - 1), next: () => S && go(Math.round(S.goal) + 1), look: () => { if (S && performance.now() - moved > 120) take(at()) }, list: () => list(!listed), shut: () => shut(), color: b => paint(+b.dataset.k),
    one: b => { const i = +b.dataset.i; if (flat || !S) return take(i); list(false); S.at = S.goal = S.at + off1(i); S.vel = 0; take(i) },
    lang: () => { MENU.speak(es() ? 'en' : 'es'); const h = listed, sc = $('.lst .sc').scrollTop, n = held; full.setAttribute('aria-label', say(...WORDS.shop)); full.querySelectorAll('.wds .ring').forEach((b, i) => b.setAttribute('aria-label', i ? say('Producto siguiente', 'Next product') : say('Producto anterior', 'Previous product'))); if (n >= 0) sheet(); if (h) $('.lst .sc').scrollTop = sc; if (S) { words(true); fit(); wake() } }
  };
  full.addEventListener('click', e => { const b = e.target.closest('[data-st]'); if (b && full.classList.contains('store') && full.classList.contains('on')) DO[b.dataset.st](b) });
  /* a picture that can't come, because there is no signal, leaves its place to the name */
  full.addEventListener('error', e => { if (e.target.tagName === 'IMG' && full.classList.contains('store')) e.target.remove() }, true);
  /* Escape goes one step back, before menu.js hears it and closes the page */
  addEventListener('keydown', e => {
    if (!full.classList.contains('store') || !full.classList.contains('on')) return; wake(); const stop = () => { e.stopImmediatePropagation(); e.preventDefault() };
    if (e.key === 'Escape') { if (held >= 0) { stop(); shut() } else if (listed && !flat) { stop(); tidy() } } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !e.altKey && !e.ctrlKey && !e.metaKey && S && !listed) { const d = e.key === 'ArrowRight' ? 1 : -1; if (held >= 0) { S.turn.y += d * .5; stop() } else { stop(); go(Math.round(S.goal) + d) } }
  }, true);
  window.__store = { get S() { return S }, get held() { return held }, get flat() { return flat }, get listed() { return listed }, at, go, take, shut, step, get gl() { return gl } };      // for tests
  return { open, off };
})();
