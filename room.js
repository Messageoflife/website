/* The room: the whole Bible on one wall, all 66 books on one big bookcase with a sign for each part. The faster you swipe, the further back you step. Stop, and you come close to your book. */
const ROOM3D = SHELF.look({
  view: { dist: 7.4, high: 3.12, wide: 3.3 }, light: 1.05, covers: 1.2,
  html: P => P.find + `<div class="stage">${P.b}<button type="button" class="far">${ICON.all}<span>${pair(['Ver todos', 'See all'])}</span></button></div>` + P.nums + P.open + `<div class="sheet2">${P.week}${P.note}</div>`,
  room(s) {
    const T3 = s.T3, F = s.F = 2.86, W = s.W0 = 11.6, w = s.woodMat('walnut'), d = s.woodMat('dark', { envMapIntensity: .25 }), rows = [[[0, 5, 'Ley', 'Law'], [5, 17, 'Historia', 'History'], [17, 22, 'Poesía', 'Poetry']], [[22, 39, 'Profetas', 'Prophets'], [39, 44, 'Evangelios, Hechos', 'Gospels, Acts']], [[44, 66, 'Cartas y Apocalipsis', 'Letters and Revelation']]];
    rows.forEach((gs, r) => { const y = (2 - r) * F, sum = gs.reduce((t, g) => t + s.books.slice(g[0], g[1]).reduce((q, b) => q + b.w + .012, 0), 0), gap = gs.length > 1 ? Math.min(.9, (W - .2 - sum) / (gs.length - 1)) : 0; let x = (W - sum - gap * (gs.length - 1)) / 2; if (gs.length === 1) x = (W - sum) / 2; for (const g of gs) { const x0 = x; for (const b of s.books.slice(g[0], g[1])) { b.px = x + b.w / 2; b.py = y; b.row = r; x += b.w + .012 } for (const q of [x0 - .045, x + .03]) { const e = new T3.Mesh(new T3.BoxGeometry(.05, .95, 1.1), s.solidGold); e.castShadow = true; s.add(e, q, y + .475, -.05) } const sg = s.sign(Math.min(x - x0, 4.4), .34, g[2], g[3], .78); s.add(sg, (x0 + x) / 2, y - .2, .862); x += gap } s.add(s.plank(W + .1, .4, 1.8, w), W / 2, y - .2, -.05); s.dark(W, 1.2, W / 2, y + F - 1, -.92, 0, 0, .85) });
    const H = 3 * F; s.add(s.plank(W + .1, H + .5, .08, d), W / 2, H / 2 - .2, -.98); for (const x of [-.13, W + .13]) s.add(s.plank(.34, H + .4, 1.9, w), x, H / 2 - .2, -.04); s.add(s.plank(W + .9, .26, 2.1, w), W / 2, H + .12, 0); s.add(s.plank(W + 1.3, .2, 2.3, w), W / 2, H + .34, .04); s.add(s.plank(W + .9, .5, 2.1, w), W / 2, -.62, 0);
    const cr = s.cross(1.5); s.add(cr, W / 2, H + 1.2, .1); const wall = s.mat('#223463', { roughness: .95 }); s.wall(70, 40, wall, W / 2, 12, -1.3); s.wall(70, 40, s.woodMat('cherry', { bumpMap: null }), W / 2, -.87, 12, -Math.PI / 2);
    for (let i = -3; i < 5; i++) { const q = new T3.Mesh(new T3.BoxGeometry(.06, 14, .08), wall); q.castShadow = q.receiveShadow = true; s.add(q, W / 2 + (i - .5) * 4.6 - (i < 1 ? 5 : -5), 6, -1.24) }
    s.fill('#9DB2E4', '#3A2412', .4); s.key = s.lamp('#FFDDA6', 2.1, 0, 5.4, 6.4, 0, .9, 0, 24); s.rim = new T3.PointLight(s.lin('#FFC878'), .9, 5, 2); s.scene.add(s.rim); s.dustm = s.dust(60, 5, 4, 2.4); s.z = 1; s.over = false;
    const b = s.box.querySelector('.far'); b.onclick = () => { s.over = true; s.wake(3000) };
  },
  tap(s, i) { if (!s.over) return false; s.over = false; if (i < 0 || i === Math.round(s.goal)) return true; return false },
  jump(s) { s.z = s.over ? 1 : 0 },
  pose(i, s, P, b) { const d = i - s.at, a = Math.abs(d), e = s.sm(1, 0, a), same = b.row === s.books[s.cl(Math.round(s.at), 0, 65)].row ? 1 : 0, push = same * Math.sign(d) * .28 * s.sm(0, 1, a) * s.sm(6, 1, a); P.x = b.px + push * (1 - s.z * .6) + e * .1; P.y = b.py + b.h / 2 + e * .03; P.z = -.06 + e * 1.15; P.ry = -38 * s.R * e; P.rz = s.cl(-s.vel * .008, -.12, .12) * s.sm(5, 0, a) * (1 - e) },
  eye(s, cam) {
    const i = Math.floor(s.cl(s.at, 0, 65)), f = s.at - i, a = s.books[i], b = s.books[Math.min(65, i + 1)], k = s.sm(0, 1, f), x = s.mix(a.px, b.px, a.row === b.row ? f : k), y = s.mix(a.py, b.py, k), hop = a.row === b.row ? 0 : Math.sin(Math.PI * f) * .75;
    const want = s.lift ? 0 : s.over || s.enter < .3 ? 1 : s.cl(Math.max(Math.abs(s.vel) / 26, hop)); if (s.calm) s.z = s.over ? 1 : 0; else s.z += (want - s.z) * (1 - Math.exp(-s.dt * (want > s.z ? 3.2 : 2.3))); if (Math.abs(want - s.z) > .004) s.wake(); s.box.classList.toggle('out', s.z > .5);
    const z = s.z * s.z * (3 - 2 * s.z), sway = Math.sin(s.t * .35) * .05, W = s.W0; cam.position.set(s.mix(x + .05 + sway, W / 2 + sway * 4, z), s.mix(y + 1.4, 4.6, z), s.mix(7.4, 30.5, z)); cam.lookAt(s.mix(x + .04, W / 2, z), s.mix(y + .82, 4.75, z), 0);
    s.key.position.set(s.mix(x - 1.9, W / 2 - 5, z), s.mix(y + 5.4, 14, z), s.mix(6.4, 17, z)); s.key.target.position.set(s.mix(x + .1, W / 2, z), s.mix(y + .9, 3.6, z), 0); s.key.angle = s.mix(24, 27, z) * s.R; s.key.intensity = s.mix(2.1, 2.5, z); s.rim.position.set(x - .9, y + 1.9, 1.9); s.dustm.position.set(x, y + 1.2, .9);
  }
});
