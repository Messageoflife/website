/* The dove. Built like a bird: arm, hand, three rows of feathers, fanned tail. Flies toward -z, back up (+y), about 2 units across.
   Five solid parts (body, two inner wings, two hands). sample() gives points on its feathers, so it can also be made of dust, fire or stars. */
function makeDove() {
  const M = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: .85, metalness: 0, side: T.DoubleSide, envMapIntensity: .55, emissive: lin('#8FA4D6'), emissiveIntensity: .16 });
  const root = lin('#8FA6D6'), mid = lin('#DCE5F7'), tip = lin('#FFFFFF'), k = col(), v = V(0, 0, 0);
  const nu = 12, nv = 4, bucket = () => ({ P: [], N: [], C: [], I: [], E: [] }), body = bucket(), inner = bucket(), hand = bucket();
  const put = (b, g, m = new T.Matrix4()) => { const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, o = b.P.length / 3, nm = new T.Matrix3().getNormalMatrix(m); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); b.P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); b.N.push(v.x, v.y, v.z); b.C.push(c.getX(i), c.getY(i), c.getZ(i)) } for (const i of g.index.array) b.I.push(i + o); return o };
  /* one feather from the origin along +x; l long, b wide, bend = sweep toward the tail */
  const feather = (l, b, bend = .10, curl = .07) => {
    const P = [], C = [], I = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = 1 - Math.pow(1 - i / nu, 1.7), v = j / nv * 2 - 1, hw = b * .5 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (u - .60) / .40), 2.6))) * mix(.5, 1, soft(clamp(u / .4)));
      P.push(u * l, curl * l * u * u + .09 * b * (1 - v * v), v * hw + bend * l * u * u);
      const s = clamp(u * 1.25) * (1 - .55 * Math.pow(clamp((v + 1) / 2), 3)); s < .5 ? k.copy(root).lerp(mid, s * 2) : k.copy(mid).lerp(tip, s * 2 - 1); C.push(k.r, k.g, k.b);
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j; I.push(a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  };
  /* lay a feather down; big ones also leave their outline and shaft for sample() */
  const lay = (B, l, b, x, y, z, deg, bend, curl, line = 0) => { const o = put(B, feather(l, b, bend, curl), new T.Matrix4().makeTranslation(x, y, z).multiply(new T.Matrix4().makeRotationY(-deg * rad))); if (line) [0, nv, nv / 2].forEach((j, e) => { for (let i = 1; i < nu; i++) B.E.push([o + i * (nv + 1) + j, o + (i + 1) * (nv + 1) + j, e < 2 ? line : line * .5]) }) };
  const paint = (g, c) => { const n = g.attributes.position.count, C = new Float32Array(n * 3), P = g.attributes.position; for (let i = 0; i < n; i++) { if (c) k.copy(c); else k.copy(mid).lerp(tip, clamp(.55 + P.getY(i) * 3.5)); C.set([k.r, k.g, k.b], i * 3) } g.setAttribute('color', new T.BufferAttribute(C, 3)); return g };
  /* body, turned on a lathe, then shaped */
  const pr = [[0, -.452], [.026, -.446], [.050, -.428], [.066, -.400], [.071, -.368], [.066, -.334], [.060, -.302], [.064, -.268], [.084, -.225], [.106, -.165], [.118, -.095], [.117, -.02], [.104, .06], [.082, .135], [.056, .205], [.030, .27], [0, .33]].map(a => new T.Vector2(a[0], a[1]));
  const bg = new T.LatheGeometry(pr, 28); bg.rotateX(Math.PI / 2); { const P = bg.attributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i), h = soft(seg(-z, .20, .40)), br = Math.exp(-Math.pow((z + .10) / .13, 2)); P.setY(i, P.getY(i) * (1 + .10 * br * (P.getY(i) < 0 ? 1 : 0)) + .045 * h - .012 * br) } bg.computeVertexNormals() } put(body, paint(bg));
  const beak = new T.ConeGeometry(.017, .066, 10); put(body, paint(beak, lin('#E0A84A')), new T.Matrix4().makeTranslation(0, .038, -.478).multiply(new T.Matrix4().makeRotationX(-Math.PI / 2 - .12)));
  [-1, 1].forEach(s => put(body, paint(new T.SphereGeometry(.0105, 10, 8), col('#0b1226')), new T.Matrix4().makeTranslation(s * .060, .062, -.402)));
  for (let i = -5; i <= 5; i++) lay(body, .43 - Math.abs(i) * .013, .105, i * .006, -.004 - Math.abs(i) * .0035, .17, 90 - i * 7.6, 0, .03, 1);
  /* inner wing, then the hand that carries the long feathers */
  for (let i = 0; i < 9; i++) { const f = i / 8, x = f * .42, z = -f * .085; lay(inner, mix(.34, .43, f), .125, x, -.0016 * i, z, mix(98, 74, f), .03, .05, 1); for (const y of [.010, -.012]) { lay(inner, .235, .105, x, y - .0016 * i * Math.sign(y), z - .008, mix(96, 72, f), .03, .05 * Math.sign(y), y < 0 ? .5 : 0); lay(inner, .135, .085, x, y * 1.9, z - .012, mix(94, 70, f), 0, .05 * Math.sign(y)) } }
  for (let i = 0; i < 10; i++) { const f = i / 9, x = f * .17, z = .002 + f * .012; lay(hand, .44 + .20 * Math.sin(Math.min(1, f * 1.22) * 1.9), .108 - f * .012, x, -.016 - .0018 * i, z, mix(72, 10, Math.pow(f, .92)), .10, .09, 1) }
  for (let i = 0; i < 8; i++) { const f = i / 7, x = f * .15, z = -.002 + f * .008; for (const y of [.008, -.036]) { lay(hand, .25, .095, x, y, z, mix(70, 12, f), .05, .05, y < 0 ? .5 : 0); lay(hand, .145, .075, x, y > 0 ? y * 2 : y * 1.25, z - .004, mix(68, 12, f), 0, .05) } }
  put(inner, paint(new T.TubeGeometry(new T.CatmullRomCurve3([V(-.03, 0, .01), V(.12, .004, -.020), V(.28, .006, -.055), V(.42, .002, -.090)]), 14, .024, 8)), new T.Matrix4().makeScale(1, .8, 1));
  put(hand, paint(new T.TubeGeometry(new T.CatmullRomCurve3([V(0, 0, -.004), V(.09, -.004, .0), V(.20, -.010, .014)]), 10, .018, 8))); put(hand, paint(new T.SphereGeometry(.0245, 12, 10)));

  const geo = b => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(b.C, 3)); g.setIndex(b.I); return g }, gi = geo(inner), gh = geo(hand), B = new T.Group(), torso = new T.Mesh(geo(body), M); B.add(torso);
  const wing = s => { const side = new T.Group(), A = new T.Mesh(gi, M), O = new T.Mesh(gh, M); side.scale.x = s; B.add(side); side.add(A); A.position.set(.055, .035, -.085); O.position.set(.41, 0, -.085); A.add(O); return [A, O] };
  const R = wing(1), L = wing(-1); B.parts = [torso, R[0], R[1], L[0], L[1]]; B.parts.forEach(m => m.frustumCulled = false);
  /* lift: shoulder angle up; bend: the hand follows late; sweep: tips drawn back */
  B.pose = (lift, bend, sweep = 0) => { for (const [A, O] of [R, L]) { A.rotation.set(0, sweep * .5, lift); O.rotation.set(0, sweep, bend) } };
  /* n points on the feathers: [x, y, z, part, brightness] in the part's own space. Mostly along feather edges, so it still reads as feathers. */
  B.sample = (n, seed = 5) => {
    const R = seeded(seed), out = [], G = [body, inner, hand], a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0), at = (g, i, q) => q.set(g.P[i * 3], g.P[i * 3 + 1], g.P[i * 3 + 2]);
    G.forEach(g => { if (g.cl) return; let s = 0; g.ca = []; for (let i = 0; i < g.I.length; i += 3) { at(g, g.I[i], a); at(g, g.I[i + 1], b).sub(a); at(g, g.I[i + 2], c).sub(a); s += b.cross(c).length(); g.ca.push(s) } s = 0; g.cl = g.E.map(([i, j, w]) => s += at(g, i, a).distanceTo(at(g, j, b)) * w) });
    const pick = (A, x) => { let l = 0, h = A.length - 1; x *= A[h]; while (l < h) { const m = l + h >> 1; A[m] < x ? l = m + 1 : h = m } return l };
    [[0, .22], [1, .17], [2, .22], [3, .17], [4, .22]].forEach(([part, sh]) => { const g = G[part === 0 ? 0 : part % 2 ? 1 : 2], m = Math.round(n * sh); for (let i = 0; i < m; i++) {
      if (R() < (part ? .66 : .42)) { const [x, y, w] = g.E[pick(g.cl, R())], f = R(); at(g, x, a).lerp(at(g, y, b), f); out.push([a.x, a.y, a.z, part, w > .6 ? 1 : .72]) }
      else { const q = pick(g.ca, R()) * 3, i0 = g.I[q], i1 = g.I[q + 1], i2 = g.I[q + 2]; let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v } at(g, i0, a); at(g, i1, b); at(g, i2, c); const e = 1 - u - v, s = g.C[i0 * 3] * e + g.C[i1 * 3] * u + g.C[i2 * 3] * v; out.push([a.x * e + b.x * u + c.x * v, a.y * e + b.y * u + c.y * v, a.z * e + b.z * u + c.z * v, part, part ? .12 + .38 * s * s : .30 + .35 * s]) }
    } }); return out;
  };
  B.mat = M; B.pose(.15, .1); return B;
}
