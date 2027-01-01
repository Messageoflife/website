/* The stage for the scroll mockups. It starts on the last picture of intro 16 and turns scrolling into travel.
   s is the place in the page: 0 the name, 1 visit, 2 translation, 3 verse, 4 contact, 5 the end. Halves are the open road between two stops.
   A mockup is { name, tone: six letters, d for a dark scene (white words) or l for a light one (navy words), move: how the words travel, make(w) } and make returns play(s, t). */
const MOCKS = [];
const TN_PATH = 'M55.6 80.7L59.7 78.4L60.7 70.8L68.2 66.8L67.8 60.7L58.3 53.2L59.3 51.1L69.5 52.7L74.6 51.2L74.3 48.5L67.1 44.6L67.1 40.9L75.3 40.8L77 37L73.6 31.1L76 24.7L74 22.5L79.1 22.6L78.4 25.7L82.8 26.4L85.5 22.4L96.8 21.4L125.4 22L168.3 22L215 22.6L217 16.1L213.6 1.4L234.4 3.1L234 6.6L272.9 5.8L304.2 5.6L353.9 4.4L356.3 6.6L361.8 4.4L378.5 4.8L406.7 7L425.8 8L458.5 8.8L477.2 7.4L502.4 8.3L519.8 9.9L548.1 11L574 11.5L600.9 11.7L629.1 12.5L630.5 10.4L641.7 10.8L668.3 10.7L670 11.2L723.5 11.3L744.3 11L795.7 11.2L796.7 8.6L822.9 9.1L820.2 11.9L817.2 17.9L818.5 26L816.5 27.2L814.1 33.7L817.5 41.2L811.7 41.2L809 38.9L805.2 40.1L798.1 45.4L786.8 65.5L782.1 68.3L777 68.3L775.6 63.3L769.1 62.1L766.1 65.4L762 64.9L756.2 67L751.1 70.5L746 79.9L736.4 86.1L731.3 84.1L733 77L729.6 73L718.4 80.1L711.6 89.9L706.5 86.3L703.1 89.3L704.1 95.6L695.2 107.2L687 105.4L679.9 108.3L677.2 112.3L671.7 112.7L670.4 116.2L664.9 121.1L661.5 120.4L659.8 123L652.3 126.2L648.6 131.2L621.3 131.9L616.2 136.5L610.8 137.3L608 142.1L603.6 143.6L597.8 149.8L599.2 154.2L596.1 156.8L597.8 162.5L590.3 168.8L580.8 169.2L579.8 166.6L572.3 171.4L569.2 199.1L506.9 199.2L460.5 199.8L447.3 199.6L426.5 199.1L372.3 198.7L359.7 198.9L328 198.7L273.6 197.4L252.1 197.4L201 196.8L201 198.3L132.2 198.4L79.1 198.5L1.1 198.3L2.1 193.3L10.6 194.6L13.7 184.6L16.7 182L20.8 184.1L24.2 181.6L19.1 175.7L23.2 171.4L21.2 168.5L16.1 167.8L14.7 163.1L20.1 162.1L20.1 157.6L23.2 152.8L18.1 149.3L17.4 153.6L13.3 153L14.4 148.4L22.2 141.7L24.9 150.5L28.7 143L25.6 138.8L27.3 132.9L30.4 132L37.9 137.7L38.9 133.6L35.8 132.6L35.5 127.3L44.3 123.1L43.3 119.3L39.2 121.6L36.2 119.9L34.1 113L39.2 108.9L42.3 111L48.1 108.8L51.1 103.6L54.9 103.5L58.6 100.2L51.8 96.5L54.9 91.6L63.1 93.9L63.1 89.4L56.9 84.5L55.6 80.7Z', TN_TOWN = [372.9, 98.8], TN_CITIES = { murfreesboro: [372.9, 98.8], nashville: [335.8, 61.7], memphis: [25.7, 180.2], knoxville: [607.3, 85.3], chattanooga: [477.5, 192.8], clarksville: [281.4, 18.8], jackson: [142.5, 126.0] };
/* Tennessee, 2 units wide, town at the origin, north up */
const TN_K = 2 / 823, tnPts = TN_PATH.slice(1, -1).split('L').map(q => q.split(' ').map(Number)).map(([x, y]) => [(x - TN_TOWN[0]) * TN_K, -(y - TN_TOWN[1]) * TN_K]);
const tnShape = () => new T.Shape(tnPts.map(p => new T.Vector2(p[0], p[1])));
const tnCity = n => { const [x, y] = TN_CITIES[n]; return [(x - TN_TOWN[0]) * TN_K, -(y - TN_TOWN[1]) * TN_K] };
const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c } return c };
/* n random points inside Tennessee, [x, y] */
const tnInside = (n, R) => { const o = []; while (o.length < n) { const x = mix(-.91, 1.1, R()), y = mix(-.26, .25, R()); if (inPoly(x, y, tnPts)) o.push([x, y]) } return o };

const near = (s, k, r = .5) => 1 - soft(clamp(Math.abs(s - k) / r));                                   // 1 at stop k, 0 from r away
const fade = (s, a, b) => soft(seg(s, a, b));

class Stage extends World {
  stars(n, r0, r1, seed) { const m = super.stars(seed == null ? 1300 : n, r0, r1, seed), h = this.home.p; if (this.trip) m.geometry.translate(-h.x, -h.y, -h.z); return m }      // the same sky as 16, made to be carried along with the camera
  /* a scene and all that belongs to it, so that two can be kept ready: the intro and the trip */
  stage(make, trip) { this.trip = trip; this.scene = null; this.G = null; this.begin(); const play = make(this), o = { play }; for (const k of ['scene', 'S', 'Vl', 'veilMesh', 'key', 'fill', 'G']) o[k] = this[k]; return o }
  use(o) { for (const k in o) if (k !== 'play') this[k] = o[k] }
  drop(o) { o.scene.traverse(q => { if (q.geometry && !q.geometry.keep) q.geometry.dispose(); const m = q.material; if (m && !m.keep) (Array.isArray(m) ? m : [m]).forEach(x => { if (x.map && x.map.own) x.map.dispose(); for (const k in x.uniforms || {}) { const v = x.uniforms[k].value; if (v && v.isTexture && v.own) v.dispose() } x.dispose() }) }) }
  /* R, cx, top: the resting globe of the first stop. bar: height of the number bar */
  place(W, H, lay, bar) { this.wide = W >= 860 || W > H * 1.25; this.bar = bar; this.size(W, H, lay); const h = H - bar; this.spot = this.wide ? [W * .72, h * .52] : [W / 2, h * .30]; this.room = this.wide ? Math.min(W * .23, h * .40) : Math.min(W * .42, h * .24) }   // spot: where the subject sits at a stop; room: its radius in px
  /* the camera of the last picture of 16 */
  get home() { const a = this.off[1], b = Math.min(a, this.H * .05 + 1.3 * this.F.R - this.H / 2); return { p: V(0, this.dF * Math.sin(EL), this.dF * Math.cos(EL)), l: V(0, 0, 0), fov: 32, o: [this.off[0], (a + b + Math.sqrt((a - b) * (a - b) + 900)) / 2] } }
  /* how far away something of radius r has to be to fill the free half of the screen at a stop */
  dist(r, fov = 40, k = 1) { return (this.H / 2) / Math.tan(fov * rad / 2) * r / (this.room * k) }
  /* camera at p, looking at l. o moves the picture: [0, 0] centred, w.aside() beside the words */
  fly({ p, l, fov = 40, o = [0, 0], up }) { const c = this.cam; if (this.breath) { const y = V(0, 1, 0); p = p.clone().applyAxisAngle(y, this.breath); l = l.clone().applyAxisAngle(y, this.breath) } c.up.copy(up || V(0, 1, 0)); c.position.copy(p); c.lookAt(l); c.fov = fov; c.setViewOffset(this.W, this.H, -o[0], -o[1], this.W, this.H); c.updateProjectionMatrix(); c.updateMatrixWorld() }
  aside(k = 1) { return [(this.spot[0] - this.W / 2) * k, (this.spot[1] - this.H / 2) * k] }
  /* camera road through keys [{ s, p:[x,y,z], l:[x,y,z], fov, o }]; the first key is always the last picture of 16. o: number = how far aside (1 at a stop, 0 on the road) */
  road(keys) {
    const h = this.home, K = [{ s: 0, v: [h.p.x, h.p.y, h.p.z, h.l.x, h.l.y, h.l.z, h.fov, h.o[0], h.o[1]] }, ...keys.map(k => { const near0 = Math.abs(k.s - Math.round(k.s)) < .01, o = Array.isArray(k.o) ? k.o : this.aside(k.o == null ? (near0 ? 1 : 0) : k.o); return { s: k.s, v: [...k.p, ...k.l, k.fov || 40, ...o] } })];
    const n = K.length, M = K.map((k, i) => k.v.map((x, j) => { if (!i || i === n - 1) return 0; const a = K[i - 1], b = K[i + 1], d0 = (x - a.v[j]) / (k.s - a.s), d1 = (b.v[j] - x) / (b.s - k.s); return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1) }));      // smooth, and never past a key
    return s => { let i = 0; while (i < n - 2 && s > K[i + 1].s) i++; const a = K[i], b = K[i + 1], d = b.s - a.s, x = clamp((s - a.s) / d), x2 = x * x, x3 = x2 * x, v = a.v.map((q, j) => (2 * x3 - 3 * x2 + 1) * q + (x3 - 2 * x2 + x) * d * M[i][j] + (3 * x2 - 2 * x3) * b.v[j] + (x3 - x2) * d * M[i + 1][j]); return { p: V(v[0], v[1], v[2]), l: V(v[3], v[4], v[5]), fov: v[6], o: [v[7], v[8]] } };
  }
  /* the world as 16 leaves it: dust globe, dark ball, blue air, stars, gold cross. show(1) all there, show(0) gone. group moves and turns them together */
  world16(o = {}) {
    const D = new Dust(60000); worldDust(this, D, () => ({}), { all: 1, sea: o.sea == null ? .36 : o.sea, cross: 0 });
    const P = D.mesh(this, 'p=position*(1.+u*(.1+k.z*.9));p+=wob(position*2.+k.z*9.,t*.6)*u*.35;a=.95*face(position)*mix(1.,tw(),.6)*(1.-u);'), cr = core(this), a = this.air({ i: .9, b: .5, c: '#5E8CF0' }), x = this.cross(), g = new T.Group();
    this.scene.add(g); [P, cr, a, x, x.shade].forEach(m => g.add(m));
    return { group: g, dust: P, core: cr, air: a, cross: x, show(k) { P.tick(); P.u.u.value = 1 - k; cr.show(k); a.u.i.value = .9 * k; a.visible = P.visible = k > .004; g.visible = k > .004; x.visible = x.shade.visible = k > .5 } };
  }
  /* the logo's gold cross as a mesh, h high, standing on y = 0, facing +z */
  bigCross(h = 1, mat = {}) { const k = h / .306, g = new T.ExtrudeGeometry(new T.Shape(this.crossShape()), { depth: .040, bevelEnabled: true, bevelThickness: .007, bevelSize: .005, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -.020); g.scale(k, k, k); const m = new T.Mesh(g, this.goldMat(Object.assign({ roughness: .26 }, mat))); this.scene.add(m); return m }
  /* a flat picture of some words, as a mesh 1 unit high per line. o: size of the texture, colour, font */
  words(text, o = {}) {
    const px = o.px || 96, f = `${o.weight || 800} ${px}px ${o.font || 'Alegreya'}`, c = document.createElement('canvas'), x = c.getContext('2d'); x.font = f; const w = Math.ceil(x.measureText(text).width) + px * .3; c.width = w; c.height = Math.ceil(px * 1.35); x.font = f; x.fillStyle = o.color || '#fff'; x.textBaseline = 'middle'; x.fillText(text, px * .15, c.height * .53);
    const t = new T.CanvasTexture(c); t.own = true; t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(c.width / c.height, 1), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, opacity: o.a == null ? 1 : o.a, blending: o.add ? T.AdditiveBlending : T.NormalBlending })); m.w = c.width / c.height; m.renderOrder = o.order || 40; this.scene.add(m); return m;
  }
}
