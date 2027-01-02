/* THE PRODUCTS OF THE STORE. Turns goods.bin into 3D things, with the same three.js as the rest of the site. Which products there are, and their names, is in church.js (goods).
   THINGS.load(f) gives a promise and tells f how far it is (0 to 1). THINGS.make('tee', 0) gives a group: its middle is at 0,0,0 and its longest side is 2 * size.
   A new product needs its shape in goods.bin and shapes.js, its artwork in prints and its still picture in pics. Phones keep those files: after a change there, raise the name STORE in sw.js. */
window.THINGS = window.THINGS || (() => {
  const T = window.THREE, lin = c => new T.Color(c).convertSRGBToLinear(), mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x) };
  const hash = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296 };
  const noise = (x, y, p, q) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = (i % p + p) % p, b = (a + 1) % p, c = (j % q + q) % q, d = (c + 1) % q; return mix(mix(hash(a, c), hash(b, c), u), mix(hash(a, d), hash(b, d), u), v) };
  const tex = (w, h, f, srgb) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h); for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4) { const v = f(x / w, y / h); if (v.length) d.data.set(v, k); else { d.data[k] = d.data[k + 1] = d.data[k + 2] = v * 255; d.data[k + 3] = 255 } } g.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.encoding = T.sRGBEncoding; t.userData_own = true; return t };
  let W = null;
  /* drawn surfaces: small pictures of height that repeat over the cloth */
  const weaves = () => W || (W = {
    knit: tex(128, 128, (u, v) => { const x = (u * 8) % 1 - .5, y = (v * 8 + (Math.abs(x) * .9)) % 1, r = Math.sqrt(Math.max(0, 1 - (Math.abs(Math.abs(x) - .25) * 4) ** 2)); return .25 + .6 * r * (.65 + .35 * Math.sin(y * 6.283)) + .15 * noise(u * 32, v * 32, 32, 32) }),
    fleece: tex(128, 128, (u, v) => .35 + .4 * noise(u * 40, v * 40, 40, 40) + .25 * noise(u * 14, v * 14, 14, 14)),
    rib: tex(64, 32, u => .15 + .8 * Math.pow(Math.abs(Math.sin(u * Math.PI * 4)), .7)),
    twill: tex(128, 128, (u, v) => { const a = ((u * 16 + v * 16) % 1), b = noise(u * 64, v * 64, 64, 64); return .3 + .5 * Math.sin(a * Math.PI) + .2 * b }),
    canvas: tex(128, 128, (u, v) => { const i = Math.floor(u * 16), j = Math.floor(v * 16), x = (u * 16) % 1, y = (v * 16) % 1, over = (i + j) % 2; return .2 + .6 * (over ? Math.sin(x * Math.PI) ** .6 : Math.sin(y * Math.PI) ** .6) * (.8 + .2 * hash(i, j)) + .15 * noise(u * 50, v * 50, 50, 50) }),
    yarn: tex(64, 64, (u, v) => { const x = (u * 2) % 1 - .5, y = (v * 4 + Math.abs(x) * 1.2) % 1; return .2 + .8 * Math.sqrt(Math.max(0, 1 - (Math.abs(Math.abs(x) - .25) * 3.6) ** 2)) * (.5 + .5 * Math.sin(y * Math.PI)) }),
    leather: tex(256, 256, (u, v) => { const n = 26, x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const ci = (i + p + n) % n, cj = (j + q + n) % n, dx = i + p + hash(ci, cj) - x, dy = j + q + hash(ci + 71, cj + 13) - y, d = dx * dx + dy * dy; if (d < a) { b = a; a = d } else if (d < b) b = d } return .35 + .55 * sm(0, .42, Math.sqrt(b) - Math.sqrt(a)) }),
    thread: tex(64, 64, (u, v) => .3 + .7 * Math.abs(Math.sin((u + v) * Math.PI * 8))),
    brim: tex(16, 256, (u, v) => [.16, .27, .38, .49, .60, .71, .82, .93].some(x => Math.abs(v - x) < .006) ? .1 : .75),
    stitch: tex(8, 32, (u, v) => { const c = v > .12 && v < .8 ? 255 : 120; return [c, c, c, 255] }, true)
  });
  const rep = (t, x, y = x) => { const q = t.clone(); q.needsUpdate = true; q.userData_own = q.userData_copy = true; q.repeat.set(x, y); return q };

  /* ---------- the room that metal and glaze reflect: a wide warm lamp above, a cool window at the left, a low glow in front ---------- */
  const room = gl => { const e = new T.Scene(), put = (w, h, d, x, y, z, c, k) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); e.add(m) }; put(20, 12, 20, 0, 0, 0, '#5E6F96', .30); put(8, .2, 6, 0, 5.4, 2.5, '#FFF0D6', 8.5); put(.2, 6, 4, -8, 1.5, 4, '#DCE8FF', 6); put(.2, 7, 1.6, 8, 1, 5, '#FFE2B4', 6); put(7, .5, .2, 0, -2.8, 9, '#FFD9A6', 2); put(1, 6, .2, -2.8, 1, 9.5, '#FFF6E4', 6); put(20, .2, 20, 0, -5.9, 0, '#8A7A60', .45); /* three.js keeps one box for all rooms, and with it every 3D page that ever drew it: let go of it */ const pm = new T.PMREMGenerator(gl), draw = gl.render; gl.render = (s, c) => { draw.call(gl, s, c); if (s.isMesh && s.geometry.type === 'BoxGeometry') { s.geometry.dispose(); s.material.dispose() } }; const t = pm.fromScene(e, .03).texture; gl.render = draw; pm.dispose(); return t };

  /* ---------- the files ---------- */
  /* a download can die without a word. When nothing new has come from any of them for 20 seconds, they count as failed, and the next opening asks again.
     Under another address (anew), or it would wait for the same dead download. sw.js doesn't look at that part. A phone that is locked doesn't count */
  const waits = new Set(); let quiet = 0, clock = 0, dead = 0; const news = () => { quiet = 0 }, tick = () => { if (!document.hidden && ++quiet >= 20) { quiet = 0; dead++; [...waits].forEach(stop => stop()) } }, anew = () => dead ? '?' + dead : '';
  const wait = stop => { news(); if (!waits.size) clock = setInterval(tick, 1000); waits.add(stop); return () => { if (waits.delete(stop)) news(); if (!waits.size) clearInterval(clock) } };
  const shapes = {}, pics = {}, art = n => pics[n] || (pics[n] = new Promise(ok => {
    let on = true; const end = t => { if (!on) return t && t.dispose(); on = false; over(); if (t) { t.encoding = T.sRGBEncoding; t.anisotropy = 8; pics[n].t = t } else pics[n] = null; ok(t) }, over = wait(() => { im.src = ''; end(null) });
    const im = new T.ImageLoader().load(`store/prints/${n}.webp${anew()}`, i => { const t = new T.Texture(i); t.needsUpdate = true; end(t) }, undefined, () => end(null))
  }));
  const unpack = (k, buf) => { const S = SHAPES[k]; return S.parts.map(p => { const n = p.n, b = S.at + p.o, P = new Int16Array(buf, b, n * 3), U = new Uint16Array(buf, b + n * 6, n * 2), N = new Int8Array(buf, b + n * 10, n * 3), A = new Uint8Array(buf, b + n * 13, n), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), [u0, v0, u1, v1] = p.uv;
    for (let i = 0; i < n * 3; i++) { pos[i] = P[i] / 32767; nor[i] = N[i] / 127 } for (let i = 0; i < n; i++) { uv[i * 2] = u0 + (u1 - u0) * U[i * 2] / 65535; uv[i * 2 + 1] = v0 + (v1 - v0) * U[i * 2 + 1] / 65535; const a = .1 + .9 * Math.pow(A[i] / 255, 1.25); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = a }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(buf, S.at + p.io, p.t).slice(), 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return { m: p.m, g } }) };
  /* the colors of each product: its name, the color of the cloth or the body, which artwork goes on it, and the color of its button where the lamp makes the product much lighter */
  const COLORS = {
    tee: [[['Hueso', 'Bone'], '#EFE6D3', 'tee-l'], [['Azul marino', 'Navy'], '#22366A', 'tee-d'], [['Verde salvia', 'Sage'], '#8D9B80', 'tee-l', '#BBBE9D']],
    crew: [[['Azul marino', 'Navy'], '#22366A', 'crew-d'], [['Hueso', 'Bone'], '#E9DFCA', 'crew-l'], [['Gris', 'Gray'], '#9A9DA3', 'crew-l', '#BFBAB3']],
    cap: [[['Arena', 'Sand'], '#CDB68E', 'crew-l'], [['Azul marino', 'Navy'], '#22366A', 'crew-d'], [['Negro', 'Black'], '#1B1B1E', 'crew-d']],
    beanie: [[['Mostaza', 'Mustard'], '#C58F2E', 'tag', '#E2B756'], [['Azul marino', 'Navy'], '#1E2F5A', 'tag'], [['Hueso', 'Bone'], '#E7DCC6', 'tag']],
    tumbler: [[['Azul marino', 'Navy'], '#182A57', 'logo-white'], [['Hueso', 'Bone'], '#EDE5D4', 'logo-l'], [['Dorado', 'Gold'], '#C4953A', 'logo-white']],
    mug: [[['Hueso', 'Bone'], '#F3ECDD', 'logo-l'], [['Azul marino', 'Navy'], '#182A57', 'logo-d']],
    coffee: [[['Azul marino', 'Navy'], '#15244A', 'label'], [['Papel kraft', 'Kraft paper'], '#B98D5B', 'label', '#D7B581']],
    tote: [[['Natural', 'Natural'], '#E8DDC4', 'tote'], [['Dorado', 'Gold'], '#D2A54A', 'tote']],
    journal: [[['Azul marino', 'Navy'], '#16264E', 'foil'], [['Café', 'Brown'], '#5A3620', 'foil'], [['Rojo oscuro', 'Dark red'], '#571B22', 'foil']],
    stickers: [], keychain: [],
    ornament: [[['Azul marino', 'Navy'], '#14285C', 'logo-d'], [['Rojo', 'Red'], '#8E1620', 'logo-d'], [['Perla', 'Pearl'], '#F0E8D8', 'logo-l']]
  };
  const GOODS = (CHURCH.goods || []).filter(g => COLORS[g.id] || console.warn('church.js, goods: there is no 3D product called', g.id)).map(g => ({ ...g, colors: COLORS[g.id] })), at = (id, n) => COLORS[id][n] || ['', '#14244A', 'coin'];
  /* a file of the wrong size that came without an error would stay in the offline copy for good */
  const wrong = async n => { try { for (const k of await caches.keys()) if (k.startsWith('store-')) await (await caches.open(k)).delete('store/goods.bin', { ignoreSearch: true }) } catch (e) {} throw Error('goods.bin has the wrong size: ' + n) };
  const fetched = async tell => { const c = new AbortController(), over = wait(() => c.abort()); try { const r = await fetch('store/goods.bin' + anew(), { signal: c.signal }); if (!r.ok) throw Error('goods.bin ' + r.status); if (!r.body || !r.body.getReader) { over(); return await r.arrayBuffer() } const rd = r.body.getReader(), all = new Uint8Array(SHAPES.size); let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; news(); if (n + value.length > SHAPES.size) await wrong(n + value.length); all.set(value, n); n += value.length; tell(n / SHAPES.size) } if (n !== SHAPES.size) await wrong(n); return all.buffer } finally { over() } };
  /* first what the first colors need. The other artwork follows when the stage stands */
  const first = () => [...new Set([...GOODS.map(g => at(g.id, 0)[2]), 's1', 's2', 's3', 's4'])]; let bring = null, hear = () => {}; const load = (tell = () => {}) => { hear = tell; return bring || (bring = (async () => {
    if (!T) throw Error('no three.js'); const [b] = await Promise.all([fetched(p => hear(p)), ...first().map(art)]); for (const g of GOODS) shapes[g.id] = unpack(g.id, b)
  })().catch(e => { bring = null; throw e })) };
  const rest = () => Promise.all([...first(), ...GOODS.flatMap(g => g.colors.map(c => c[2]))].map(art)), ready = (id, n) => art(at(id, n)[2]), here = (id, n) => !!(pics[at(id, n)[2]] || {}).t, files = () => ['store/goods.bin', ...Object.keys(pics).map(n => `store/prints/${n}.webp`)];
  /* hand the memory back to the phone. The shapes stay, so the next visit opens at once */
  const free = () => { Object.values(shapes).flat().forEach(p => p.g.dispose()); Object.values(pics).forEach(p => p && p.t && p.t.dispose()); Object.values(W || {}).forEach(t => t.dispose()) };

  /* ---------- what each part is made of ---------- */
  const M = (o, c) => new T.MeshStandardMaterial({ vertexColors: true, ...o, ...(c ? { color: lin(c) } : {}) });
  const darker = (c, k) => '#' + new T.Color(c).multiplyScalar(k).getHexString(), lum = c => { const q = new T.Color(c); return q.r * .3 + q.g * .6 + q.b * .1 };
  const stuff = (id, m, c) => { const w = weaves(), cloth = { side: T.DoubleSide, roughness: .94, metalness: 0, envMapIntensity: .62 };
    if (m === 'cloth') return M({ ...cloth, bumpMap: id === 'crew' ? rep(w.fleece, 15) : rep(w.knit, 26), bumpScale: id === 'crew' ? .0035 : .0016 }, c);
    if (m === 'rib') return M({ ...cloth, bumpMap: rep(w.rib, .5, 1), bumpScale: .012 }, c);
    if (m === 'stitch') return M({ map: id === 'tote' ? null : w.stitch, roughness: .8, polygonOffset: true, polygonOffsetFactor: -1, side: T.DoubleSide }, id === 'tote' ? '#F7F1E2' : lum(c) < .4 ? darker(c, 1.5) : darker(c, .8));
    if (m === 'canvas') return M({ ...cloth, bumpMap: rep(w.canvas, 22), bumpScale: .006 }, c);
    /* the opening at the back of the cap is cut out here, as a clean arch: in the shape itself its edge has steps */
    if (m === 'twill') { const q = M({ ...cloth, bumpMap: rep(w.twill, 5, 7), bumpScale: .0022 }, c); q.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vP;void main() { vP = position;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vP;void main() { if (vP.z < -.3 && vP.y > -.27 && length(vec2(vP.x / .31, (vP.y + .34) / .5)) < 1.) discard;') }; return q }
    if (m === 'brim') return M({ ...cloth, bumpMap: w.brim, bumpScale: .007 }, c);
    if (m === 'thread') return M({ roughness: .7 }, darker(c, lum(c) < .4 ? 1.3 : .8));
    if (m === 'knit') return M({ ...cloth, bumpMap: rep(w.yarn, 2, 26), bumpScale: .008 }, c);
    if (m === 'tag') return M({ roughness: .62, bumpMap: rep(w.leather, 1.5, .7), bumpScale: .003 }, '#C99A5E');
    if (m === 'coat') return M({ roughness: .46, metalness: .1, envMapIntensity: .9, bumpMap: rep(w.fleece, 9, 5), bumpScale: .0009 }, c);
    if (m === 'steel') return M({ roughness: .24, metalness: 1, envMapIntensity: 1.15 }, '#D5D8DD');
    if (m === 'gold') return M({ roughness: .24, metalness: 1, envMapIntensity: 1.2 }, '#E7B75A');
    if (m === 'lid') return M({ side: T.DoubleSide, roughness: .28, metalness: 0, envMapIntensity: .9 }, lum(c) < .4 ? '#10182C' : '#2A2D35');
    if (m === 'glaze') return M({ roughness: .16, metalness: 0, envMapIntensity: .85 }, c);
    if (m === 'lip') return M({ roughness: .22, envMapIntensity: .8 }, lum(c) < .4 ? '#C99A3F' : '#B98A38');
    if (m === 'inside') return M({ roughness: .2, envMapIntensity: .7 }, lum(c) < .4 ? '#EFE6D3' : '#1B2C58');
    if (m === 'coffee') return M({ roughness: .08, envMapIntensity: .9 }, '#2A1409');
    if (m === 'paper') return M({ roughness: lum(c) < .3 ? .5 : .85, envMapIntensity: .75, bumpMap: rep(w.fleece, 4, 6), bumpScale: .002 }, c);
    if (m === 'tie') return M({ roughness: .35, metalness: .9 }, '#D9B163');
    if (m === 'leather') return M({ roughness: .52, envMapIntensity: .8, bumpMap: rep(w.leather, 3, 4), bumpScale: .004 }, c);
    if (m === 'pages') return M({ roughness: .9 }, '#EFE4CB');
    if (m === 'elastic' || m === 'ribbon') return M({ roughness: .6, side: T.DoubleSide, envMapIntensity: .8 }, m === 'ribbon' ? '#D2A146' : '#D8AE55');
    if (m === 'glass') return M({ roughness: .09, metalness: .55, envMapIntensity: 1.35 }, c);
    return M({ roughness: .8 }, c) };
  /* the surface these six are printed on is not as wide as it is high, and the logo has to stay round: how wide it would come out without this */
  const FIT = { tee: .89, crew: .75, cap: .79, beanie: .59, tumbler: .83, mug: 1.26 }, fitted = (t, k) => { if (!t || !k) return t; const q = t.clone(); q.needsUpdate = true; q.userData_own = q.userData_copy = true; q.center.set(.5, .5); q.repeat.set(Math.max(1, k), Math.max(1, 1 / k)); return q };
  const ink = (id, m, name) => { const w = weaves(), t = fitted(pics[name] && pics[name].t, FIT[id]), o = { map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: T.FrontSide };
    if (id === 'tumbler') return new T.MeshStandardMaterial({ ...o, color: lin('#E9ECF0'), ...(name === 'logo-white' ? { metalness: .9, roughness: .3, envMapIntensity: 1.25 } : { metalness: .1, roughness: .45 }), vertexColors: false });
    if (id === 'journal') return new T.MeshStandardMaterial({ ...o, color: lin('#EDBE62'), metalness: 1, roughness: .28, envMapIntensity: 1.35 });
    if (id === 'ornament') return new T.MeshStandardMaterial({ ...o, metalness: .55, roughness: .25, envMapIntensity: 1.1, color: lin('#FFE9BF') });
    if (id === 'keychain') return new T.MeshStandardMaterial({ ...o, roughness: .14, envMapIntensity: .9 });
    if (id === 'mug') return new T.MeshStandardMaterial({ ...o, roughness: .18, envMapIntensity: .8 });
    if (id === 'crew' || id === 'cap') return new T.MeshStandardMaterial({ ...o, roughness: .55, bumpMap: rep(w.thread, 16), bumpScale: .0016, envMapIntensity: .9 });
    if (id === 'tee') return new T.MeshStandardMaterial({ ...o, roughness: .82, vertexColors: true, bumpMap: rep(w.knit, 7), bumpScale: .001, envMapIntensity: .6 });
    if (m[0] === 's') { const q = new T.MeshStandardMaterial({ ...o, roughness: .3, side: T.DoubleSide, depthWrite: true, alphaTest: .5, transparent: false }); /* a sticker has a white back */ q.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = vec3(.9);') }; return q }
    return new T.MeshStandardMaterial({ ...o, roughness: m === 'label' ? .6 : .85 }) };
  /* outside the picture there is nothing: without this its last row of dots is drawn on as a stripe */
  const print = (id, m, name) => { const q = ink(id, m, name); if (FIT[id]) q.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n#ifdef USE_MAP\nif (vUv.x < 0. || vUv.x > 1. || vUv.y < 0. || vUv.y > 1.) diffuseColor.a = 0.;\n#endif') }; return q };
  /* how big each one is drawn next to the others (not true to life: a keychain has to be seen too), how far it turns to look its best, and how it stands */
  const LOOKS = { tee: { size: 1.16, yaw: -.18, hang: 1 }, crew: { size: 1.24, yaw: .16, hang: 1 }, cap: { size: .86, yaw: -.68, tilt: .16 }, beanie: { size: .74, yaw: .3 }, tumbler: { size: .98, yaw: -.25 }, mug: { size: .74, yaw: -.42, tilt: .12 }, coffee: { size: .96, yaw: .35 }, tote: { size: 1.16, yaw: .25, hang: 1 }, journal: { size: .92, yaw: -.42, tilt: 0 }, stickers: { size: .92, yaw: .2 }, keychain: { size: .96, yaw: .3, hang: 1 }, ornament: { size: .98, yaw: -.2, hang: 1 } };
  function paint(o, n) { const u = o.userData, c = at(u.id, n); u.color = n; const was = new Set(); for (const x of u.inner.children) { if (x.material) was.add(x.material); const m = x.userData.m, pr = m === 'print' || m === 'label' || /^s\d$/.test(m), nm = m[0] === 's' && pr && /^s\d$/.test(m) ? m : c[2]; x.material = pr ? print(u.id, m, nm) : stuff(u.id, m, c[1]); x.renderOrder = pr ? 2 : 0; x.visible = !pr || !!x.material.map } was.forEach(m => { for (const t of [m.map, m.bumpMap]) if (t && t.userData_copy) t.dispose(); m.dispose() }); return o }
  function make(id, color = 0) { const S = SHAPES[id], L = LOOKS[id], o = new T.Group(), inner = new T.Group(), box = new T.Box3(); o.add(inner); for (const p of shapes[id]) { const x = new T.Mesh(p.g); x.userData.m = p.m; const pr = p.m === 'print' || p.m === 'label'; x.castShadow = !pr && p.m !== 'stitch'; x.receiveShadow = true; inner.add(x); box.union(p.g.boundingBox) } inner.scale.setScalar(L.size); box.min.multiplyScalar(L.size); box.max.multiplyScalar(L.size); const q = box.getSize(new T.Vector3()); o.userData = { id, inner, w: q.x, h: q.y, d: q.z, foot: box.min.y, top: box.max.y, yaw: L.yaw, tilt: L.tilt || 0, hang: !!L.hang }; return paint(o, color) }
  return { list: GOODS, load, rest, ready, here, files, free, make, paint, room, lin, mix, cl, sm, hash, tex };
})();
