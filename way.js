/* The way into the Bible from the icon in the bar: the icon becomes a real Bible, comes to you and opens, and the wall of books comes out of its light (shelf.js draws it, with its own clock).
   It takes two seconds and any tap skips it. Without 3D, or with reduced motion, the Bible simply opens. */
window.WAY = (() => {
  const T = 2.15, ROOM = 1.4, cl = x => Math.min(1, Math.max(0, x)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x) }, io = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2 };
  const full = MENU.full, body = document.body; let on = null;
  const go = (o, el, frames, ms, more) => o.anims.push(el.animate(frames, { duration: ms, easing: 'ease', fill: 'both', ...more }));
  const end = o => { if (on !== o) return; on = null; o.dusk.remove(); o.anims.forEach(a => a.cancel()); body.classList.remove('coming'); full.classList.remove('show'); full.style.removeProperty('--lit'); removeEventListener('click', o.tap, true); clearTimeout(o.late) };

  function play(el) {
    if (on) return; if (PAGE.calm || !SHELF.can()) return READER.open(el);
    const r = el.querySelector('svg').getBoundingClientRect(), X = r.left + r.width / 2, Y = r.top + r.height / 2, far = 6.4, dusk = document.createElement('div'); dusk.className = 'dusk';
    let h, glow, Q, E, kept, n = 0, over = false; const at = (s, x, y, d) => s.under({ getBoundingClientRect: () => ({ left: x, top: y, width: 0, height: 0 }) }, d).clone(), room = (s, yes) => kept.forEach(m => m.visible = yes);
    const o = on = { mid: 1, t: 0, anims: [], dusk,
      /* the room stays hidden until the light fills the screen */
      set(s) { if (over) return; const es = document.documentElement.lang === 'es', b = { n: 'B', i: -1, name: es ? 'Santa Biblia' : 'Holy Bible', kind: 2, w: .55, h: 2.04, color: s.lin('#5A1216') }; kept = s.scene.children.filter(m => (m.isMesh || m.isPoints || m.isSprite || m.isGroup) && !m.isInstancedMesh && m.visible); h = s.art.makeHero(b); if (b.tag) b.tag.visible = false; if (b.cov) b.cov.visible = false; b.n = 1; b.name = es ? 'Génesis' : 'Genesis'; s.print(h, 1, 1, 1); glow = s.glow('#FFE2A0', 1, 0, 0, 0, 0); glow.renderOrder = 9; Q = new s.T3.Quaternion(); E = new s.T3.Euler(); room(s, false) },
      run(dt, s) { o.t = o.skip ? Math.max(o.t, T) : o.t + (++n < 3 ? .016 : Math.min(dt, .12)); o.skip = false; if (o.t >= T && !over) { over = true; s.scene.remove(h.G, glow); room(s, true); end(o) } o.mid = 1 - sm(T - .1, T + .45, o.t); if (o.t > T + .5) { s.show = null; s.enter = .12 } },
      pose(s, b, P) { if (o.t < ROOM) P.hide = true },
      eye(s, cam) {
        const t = o.t; if (over) return; cam.position.z -= 9 * (1 - cl((t - 1.35) / .8)) ** 3; cam.updateMatrixWorld(); const light = sm(1.05, 1.38, t) * (1 - sm(1.46, 2.1, t)); full.style.setProperty('--lit', light.toFixed(3)); if (t >= ROOM) { h.G.visible = glow.visible = false; return room(s, true) }
        const e = io(t / .95), u = sm(.72, 1.4, t), G = h.G, W = innerWidth / 2, H = innerHeight * .47; G.position.lerpVectors(at(s, X, Y, 11), at(s, W, H, far), e); G.position.y += Math.sin(e * Math.PI) * 1.1; G.position.x += .33 * u; E.set(mix(.5, 0, e), -Math.PI / 2 - (1 - e) * 5.2 + .3 * (1 - u), mix(-.6, 0, e), 'YXZ'); G.quaternion.copy(cam.quaternion).multiply(Q.setFromEuler(E)); G.scale.setScalar(mix(.17, 1, e) * (1 + .5 * sm(1, 1.4, t))); h.turn(u * .92);
        glow.position.copy(at(s, W, H, far - 1.2)); glow.scale.setScalar(mix(1, 16, sm(.85, 1.38, t))); glow.material.opacity = sm(.8, 1.3, t) },
      tap(e) { e.stopPropagation(); e.preventDefault(); o.skip = true; o.anims.forEach(a => a.finish()) }, off() { end(o) } };
    body.classList.add('coming'); READER.open(el, null, o); full.prepend(dusk); go(o, dusk, [{ opacity: 0 }, { opacity: .9 }], 800, { delay: 100, easing: 'ease-in-out' }); go(o, el.querySelector('i'), [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'scale(1.35)', offset: .6 }, { opacity: 0, transform: 'scale(1.5)' }], 260);
    setTimeout(() => on === o && addEventListener('click', o.tap, true), 250); /* whatever happens, nobody is left half way */ o.late = setTimeout(() => { if (on === o) { o.skip = true; setTimeout(() => end(o), 1500) } }, T * 1000 + 6000);
  }
  return { play, off() { if (on) end(on) }, get on() { return on } };
})();
