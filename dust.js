/* Dust: clouds of points that can be a spiral, a dove, a sea, a fire, a world and a cross.
   Every point carries: where it ends (position), where it starts (s), its place on the dove (q: x, y, z, part), colour (c),
   k = size, delay, chance, kind (0 land, 1 sea, 2 cross, 3 dove, 4 and up free), and b = where and when it was born. */
const KIND = { land: 0, sea: 1, cross: 2, dove: 3, free: 4 };
const DUSTV = `attribute vec3 s,c;attribute vec4 q,k,b;uniform float t,d,dp,g,h,u;uniform mat4 M[5];varying vec4 v;
float eio(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
vec3 bird(){int i=int(q.w+.5);mat4 m=i==0?M[0]:i==1?M[1]:i==2?M[2]:i==3?M[3]:M[4];return (m*vec4(q.xyz,1.)).xyz;}
vec2 ro(vec2 p,float a){float S=sin(a),C=cos(a);return vec2(p.x*C-p.y*S,p.x*S+p.y*C);}
vec3 wob(vec3 p,float t){return vec3(sin(p.y*1.9+t)+sin(p.z*2.7-t*1.3),sin(p.z*1.7+t*1.1)+sin(p.x*2.9-t*.9),sin(p.x*2.1-t)+sin(p.y*2.3+t*1.2))*.5;}
float face(vec3 p){return smoothstep(-.05,.30,dot(normalize(p),normalize(cameraPosition-p)));}
float tw(){return .74+.26*sin(t*(2.+k.z*3.)+k.z*60.);}
float hump(float x,float w){return exp(-x*x/(w*w));}
/*HEAD*/
void main(){vec3 p=position,C=c;float a=1.,z=k.x;
/*PATH*/
vec4 m=viewMatrix*vec4(p,1.);a*=smoothstep(.15,.9,-m.z);gl_Position=a<.004?vec4(2.,2.,2.,1.):projectionMatrix*m;gl_PointSize=clamp(d*.0078*z/-m.z,1.35*dp,34.*dp);v=vec4(C,a);}`;
const DUSTF = 'varying vec4 v;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(v.rgb,v.a*smoothstep(.5,.10,r));}';

class Dust {
  constructor(max) { this.n = 0; this.max = max; const F = k => new Float32Array(max * k); this.A = { position: F(3), s: F(3), q: F(4), c: F(3), k: F(4), b: F(4) } }
  add(e, c, k, s, q, b) { if (this.n >= this.max) return; const i = this.n++, A = this.A; A.position.set([e.x, e.y, e.z], i * 3); A.c.set(c, i * 3); A.k.set(k, i * 4); if (s) A.s.set(s, i * 3); if (q) A.q.set([q[0], q[1], q[2], q[3]], i * 4); if (b) A.b.set(b, i * 4) }
  mesh(w, path, head = '', more = {}) {
    const g = new T.BufferGeometry(), Z = { position: 3, s: 3, q: 4, c: 3, k: 4, b: 4 }; for (const n in Z) g.setAttribute(n, new T.BufferAttribute(this.A[n].subarray(0, this.n * Z[n]), Z[n]));
    const u = Object.assign({ t: w.S.t, d: { value: 1 }, dp: { value: 1 }, g: { value: 0 }, h: { value: 0 }, u: { value: 0 }, M: { value: [0, 1, 2, 3, 4].map(() => new T.Matrix4()) } }, more);
    const m = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, vertexShader: DUSTV.replace('/*HEAD*/', head).replace('/*PATH*/', path), fragmentShader: DUSTF })); m.frustumCulled = false; m.renderOrder = 5; m.u = u; w.scene.add(m);
    m.tick = dv => { u.dp.value = w.r.getPixelRatio(); u.d.value = u.dp.value * w.H / 2 / Math.tan(w.cam.fov * rad / 2); if (dv) { dv.updateMatrixWorld(true); dv.parts.forEach((q, i) => u.M.value[i].copy(q.matrixWorld)) } }; return m;
  }
}
const SEA3 = [.18, .36, .86];
const gold3 = r => r < .55 ? [1, .74, .32] : r < .88 ? [1, .87, .58] : [1, .98, .90];
/* points inside the cross, where it stands */
function crossPoints(w, n, seed = 3) {
  const R = seeded(seed), poly = w.crossShape().map(v => [v.x, v.y]), q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V(1, 0, 0), V(0, Math.cos(.07), Math.sin(.07)), V(0, -Math.sin(.07), Math.cos(.07)))), o = [];
  const inside = (x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [d, e] = poly[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c } return c };
  while (o.length < n) { const a = (R() - .5) * .28, b = R() * .306; if (inside(a, b)) o.push(V(a, b, (R() - .5) * .05).applyQuaternion(q).add(UP)) } return o;
}
/* the world and the cross as dust. fn(e, kind, R) says where each point comes from: { s, dl, q, b }, or null to leave it out */
function worldDust(w, D, fn, o = {}) {
  const R = seeded(12), sea = o.sea == null ? .24 : o.sea;
  w.scatter(84000).forEach(q => {
    if (!o.all && q.v.z < -.45) return;
    if (q.land) { const e = q.v.clone().multiplyScalar(w.trip ? 1 + R() * 0 : 1.004 + R() * .010), c = gold3(R()), z = .80 + Math.pow(R(), 2.2) * 1.30, f = fn(e, 0, R); if (f) D.add(e, c, [z, f.dl || 0, R(), 0], f.s, f.q, f.b) }
    else if (R() < sea) { const f = fn(q.v, 1, R); if (f) D.add(q.v, SEA3, [.6, f.dl || 0, R(), 1], f.s, f.q, f.b) }
  });
  if (o.cross !== 0) crossPoints(w, o.cross || 2800).forEach(e => { const f = fn(e, 2, R); if (f) D.add(e, [1, .76, .32], [1, f.dl || 0, R(), 2], f.s, f.q, f.b) });
}
/* the dark ball under the dust */
function core(w, lo = 'vec3(.035,.065,.15)', hi = 'vec3(.10,.19,.40)') {
  const m = new T.Mesh(new T.SphereGeometry(.985, 96, 64), new T.ShaderMaterial({ uniforms: { a: { value: 0 } }, transparent: true, toneMapped: false, vertexShader: 'varying vec3 N;void main(){N=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float a;varying vec3 N;void main(){float d=dot(normalize(N),normalize(vec3(-.5,.62,.6)));gl_FragColor=vec4(mix(${lo},${hi},smoothstep(-.4,1.,d)),a);}` }));
  m.renderOrder = 1; w.scene.add(m); m.show = a => { m.material.uniforms.a.value = a; m.visible = a > .01 }; return m;
}

/* ---- flying ---- */
const asp = w => clamp(w.W / w.H, .46, 1.9);
const span = w => Math.min(1, asp(w) * 1.55);                                                    // wings always fit the screen
const bird = w => { const d = makeDove(); d.rotation.order = 'YXZ'; d.parts.forEach(m => m.renderOrder = 30); w.scene.add(d); return d };
const flap = (dv, t, am = 1, rate = 5.4, lift = .20) => { const ph = t * rate, dn = Math.sin(ph); dv.pose(lift + dn * .46 * am, .10 + Math.sin(ph - 1) * .40 * am, .06 + Math.max(0, Math.cos(ph)) * .20 * am); return dn };
/* head first, along f, back toward up */
const steer = (dv, f, up) => { const z = f.clone().normalize().negate(), x = up.clone().cross(z).normalize(); dv.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, z.clone().cross(x), z)) };
/* between a place on the screen (q = 0) and the town (q = 1) */
const glide = (w, dv, end, q, nx, ny, dist, s0, s1 = .30) => {
  const n = end.clone().project(w.cam), C = w.cam.position, D = Math.exp(mix(Math.log(dist), Math.log(C.distanceTo(end)), q)), P = w.un(mix(nx, n.x, q), mix(ny, n.y, q), D), u = P.clone().sub(C).normalize(), b = C.dot(u), k = b * b - C.lengthSq() + 1.14 * 1.14;
  if (k > 0) { const hit = -b - Math.sqrt(k); if (hit < D) P.copy(C).addScaledVector(u, hit) }       // never through the world, always in front of it
  dv.position.copy(P); dv.scale.setScalar(mix(s0, s1, io(q, 1.3)));
};
/* the classic pose: head down, wings open, coming down */
const descend = (dv, t, p, q = 0, am = 1, rate = 5.4) => { const dn = flap(dv, t, am, rate); dv.rotation.set(-1.20 + dn * .05 * am, Math.sin(p * 9) * .20 * (1 - q), Math.sin(p * 11 + 1) * .08 * (1 - q)); dv.position.y += -dn * .035 * am * dv.scale.x; return dn };
/* the dove touches down and the cross stands in its place */
const landing = (w, o = {}) => {
  const x = w.cross(), end = UP.clone().multiplyScalar(1.17), fl = w.sprite(o.c || '#FFE6B0', 1, { a: 0, order: 63, depth: false }), gt = w.sprite('#FFFFFF', 1, { a: 0, glint: 1, order: 64, depth: false }); fl.position.copy(end); gt.position.copy(end);
  return { x, end, at(p, H, k = 1) { const on = p >= H, b = Math.pow(1 - seg(p, H, H + .17), 2); fl.material.opacity = (on ? b : Math.pow(seg(p, H - .07, H), 2)) * k; fl.scale.setScalar(mix(.7, 3.0, out(seg(p, H - .07, H + .1), 2)) * k); gt.material.opacity = on ? b * k : 0; gt.scale.setScalar(2.2 * k); x.visible = x.shade.visible = on; x.mesh.material.envMapIntensity = mix(4, 1.1, seg(p, H, Math.min(.97, H + .2))) } };
};
