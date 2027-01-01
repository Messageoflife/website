/* World: what all ten intros share. The globe, the cross, the sky, the clouds, the camera.
   Shader colours are plain screen colours. The gold cross is the only physically lit metal. */
const T = THREE;
const V = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const soft = t => t * t * (3 - 2 * t);
const io = (t, k = 3) => t < .5 ? .5 * Math.pow(2 * t, k) : 1 - .5 * Math.pow(2 - 2 * t, k);
const out = (t, k = 3) => 1 - Math.pow(1 - t, k);
const rad = Math.PI / 180;
const col = h => new T.Color(h);
const mixc = (c, a, b, t) => c.copy(a).lerp(b, clamp(t));
const lin = h => col(h).convertSRGBToLinear();           // for three.js' own materials
const ramp = (c, t, L) => { t = clamp(t) * (L.length - 1); const i = Math.min(L.length - 2, Math.floor(t)); return c.copy(L[i]).lerp(L[i + 1], soft(t - i)) };
function seeded(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

/* Brand */
const NAVY = col('#13213F'), OCEAN = col('#22396B'), LAND = col('#F4F1EA'), GOLD = col('#A9822A'), GOLDLIT = col('#DDBB66'), WHITE = col('#ffffff');

/* Where things are. Murfreesboro is turned to the top, tipped a little toward the viewer, with Latin America running down the front. */
const ll = (lat, lng, r = 1) => { const a = (90 - lat) * rad, b = (lng + 180) * rad; return V(-r * Math.sin(a) * Math.cos(b), r * Math.cos(a), r * Math.sin(a) * Math.sin(b)) };
const HOME = ll(35.8456, -86.3903), TIP = 15 * rad, UP = V(0, Math.cos(TIP), Math.sin(TIP)), FWD = V(0, -Math.sin(TIP), Math.cos(TIP));
const TURN = (() => {
  const e = V(0, 1, 0).cross(HOME).normalize(), n = HOME.clone().cross(e), b = 152 * rad;
  const f = n.multiplyScalar(Math.cos(b)).add(e.multiplyScalar(Math.sin(b))).normalize();
  const basis = (u, w) => new T.Matrix4().makeBasis(u.clone().cross(w), u, w);
  return new T.Quaternion().setFromRotationMatrix(basis(UP, FWD).multiply(basis(HOME, f).invert()));
})();
const EL = 9 * rad;

const NOISE = `float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;

class World {
  constructor(canvas, tex) {
    this.tex = tex;
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    this.cam = new T.PerspectiveCamera(32, 1, .04, 300);
    this.env = this.makeEnv(); this.glowTex = this.makeGlow(); this.glintTex = this.makeGlint();
    for (const k in tex) this.adopt(k, tex[k]);
    this.landBits = this.readLand();
  }
  adopt(k, t) { this.tex[k] = t; t.anisotropy = Math.min(8, this.r.capabilities.getMaxAnisotropy()); t.needsUpdate = true; this.r.initTexture(t) }
  size(w, h, lay) { this.W = w; this.H = h; this.F = lay; this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.frame() }
  /* Final shot: the globe has radius R px with its top at y px, centred on cx px. */
  frame() { const f = (this.H / 2) / Math.tan(16 * rad), F = this.F; this.dF = Math.sqrt((f / F.R) ** 2 + 1); this.off = [F.cx - this.W / 2, F.top + F.R - this.H / 2] }
  begin() {
    if (this.scene) this.scene.traverse(o => { if (o.geometry && !o.geometry.keep) o.geometry.dispose(); const m = o.material; if (m && !m.keep) (Array.isArray(m) ? m : [m]).forEach(x => { if (x.map && x.map.own) x.map.dispose(); x.dispose() }) });
    this.scene = new T.Scene(); this.scene.environment = this.env; this.r.shadowMap.enabled = false;
    this.sky(); this.veil();
    this.key = new T.DirectionalLight(0xfff4dd, 1.1); this.key.position.set(-3, 4, 5); this.scene.add(this.key);
    this.fill = new T.AmbientLight(0xbfd0ff, .25); this.scene.add(this.fill);
  }
  /* Camera on a ball around the globe. k slides the picture from centred to its place in the finished page; the cross is never allowed out of the top. */
  look(d, el = EL, az = 0, fov = 32, k = 0, ty = 0) {
    const c = this.cam; c.position.set(d * Math.sin(az) * Math.cos(el), d * Math.sin(el), d * Math.cos(az) * Math.cos(el));
    c.up.set(0, 1, 0); c.lookAt(0, ty, 0); c.fov = fov;
    const f = (this.H / 2) / Math.tan(fov * rad / 2), R = f / Math.sqrt(d * d - 1), a = this.off[1] * k, b = Math.min(this.off[1], this.H * .05 + 1.3 * R - this.H / 2 - ty * f / d), oy = (a + b + Math.sqrt((a - b) * (a - b) + 900)) / 2;
    c.setViewOffset(this.W, this.H, -this.off[0] * k, -oy, this.W, this.H); c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
  zoom(e, d0) { return Math.exp(mix(Math.log(d0), Math.log(this.dF), e)) }

  /* ---------- sky ---------- */
  sky() {
    const u = this.S = { top: { value: NAVY.clone() }, bot: { value: NAVY.clone() }, glow: { value: GOLDLIT.clone() }, c: { value: new T.Vector2(.5, .5) }, gs: { value: .3 }, gi: { value: 0 }, ray: { value: 0 }, t: { value: 0 }, asp: { value: 1 }, k: { value: 0 } };
    const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
      uniforms: u, depthTest: false, depthWrite: false, toneMapped: false,
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
      fragmentShader: NOISE + `varying vec2 v;uniform vec3 top,bot,glow;uniform vec2 c;uniform float gs,gi,ray,t,asp,k;
      void main(){vec3 o=mix(bot,top,smoothstep(0.,1.,v.y));vec2 d=(v-c)*vec2(asp,1.);float r=length(d);vec2 q=d/max(r,1e-4);
      float g=exp(-r*r/(gs*gs));o=1.-(1.-o)*(1.-min(glow*g*gi,1.));
      if(ray>0.){float a=n2(q*3.1+t*.10)*.55+n2(q*7.3-t*.13+4.)*.45;a=smoothstep(.42,.86,a);o=1.-(1.-o)*(1.-min(glow*a*ray*exp(-r/(gs*2.6+.25))*smoothstep(0.,.05,r),1.));}
      o+=(h1(gl_FragCoord.xy+t)-.5)/170.;gl_FragColor=vec4(o,1.);}`
    })); m.frustumCulled = false; m.renderOrder = -100; this.scene.add(m);
  }
  veil() {
    this.Vl = { c: { value: WHITE.clone() }, a: { value: 0 } };
    const m = this.veilMesh = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: this.Vl, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform vec3 c;uniform float a;void main(){gl_FragColor=vec4(c,a);}' }));
    m.frustumCulled = false; m.renderOrder = 100; this.scene.add(m);
  }
  setSky(top, bot, o = {}) { const s = this.S; if (top) s.top.value.copy(top); if (bot) s.bot.value.copy(bot); for (const k in o) k === 'glow' ? s.glow.value.copy(o.glow) : k === 'c' ? s.c.value.set(o.c[0], o.c[1]) : s[k].value = o[k] }
  /* screen place (0..1) of a point in the world */
  at(v) { const p = v.clone().project(this.cam); return [p.x * .5 + .5, p.y * .5 + .5] }

  un(x, y, d) { return V(x, y, .5).unproject(this.cam).sub(this.cam.position).normalize().multiplyScalar(d).add(this.cam.position) }

  stars(n = 1500, r0 = 40, r1 = 90, seed = 7) {
    const R = seeded(seed), P = new Float32Array(n * 3), A = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const z = R() * 2 - 1, a = R() * 6.283, q = Math.sqrt(1 - z * z), r = mix(r0, r1, R()); P.set([q * Math.cos(a) * r, z * r, q * Math.sin(a) * r], i * 3); A.set([Math.pow(R(), 5) * 2.6 + .9, R() * 6.28, R()], i * 3) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('k', new T.BufferAttribute(A, 3));
    const u = { a: { value: 1 }, t: this.S.t, d: { value: this.r.getPixelRatio() } };
    const m = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, vertexShader: 'attribute vec3 k;uniform float t,d;varying float b;varying float w;void main(){b=.55+.45*sin(t*1.6+k.y);w=k.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=k.x*d*1.9;}', fragmentShader: 'uniform float a;varying float b,w;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(.75,.85,1.),vec3(1.,.9,.7),w),a*b*smoothstep(.5,.05,r));}' }));
    m.renderOrder = -90; this.scene.add(m); m.u = u; return m;
  }

  /* ---------- clouds: pictures of ray-marched cumulus, lit live ---------- */
  clouds(list, o = {}) {
    list.sort((a, b) => a.z - b.z); const n = list.length, g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv);
    const P = new Float32Array(n * 3), Q = new Float32Array(n * 4), R = new Float32Array(n * 2);
    list.forEach((c, i) => { P.set([c.x, c.y, c.z], i * 3); Q.set([c.s, c.k, c.f, c.a == null ? 1 : c.a], i * 4); R.set([c.r || 0, c.w || 0], i * 2) });
    g.setAttribute('o', new T.InstancedBufferAttribute(P, 3)); g.setAttribute('q', new T.InstancedBufferAttribute(Q, 4)); g.setAttribute('e', new T.InstancedBufferAttribute(R, 2)); g.instanceCount = n;
    const u = { m: { value: this.tex.puffs }, sun: { value: col(o.sun || '#FFF6E2') }, sh: { value: col(o.sh || '#8FA9DA') }, rim: { value: col(o.rim || '#5a3c10') }, a: { value: 1 }, n0: { value: o.n0 || .4 }, n1: { value: o.n1 || 3.4 }, t: this.S.t };
    const m = new T.Mesh(g, new T.ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false, toneMapped: false,
      vertexShader: `attribute vec3 o;attribute vec4 q;attribute vec2 e;uniform float n0,n1,t;varying vec2 v;varying float A;void main(){vec4 p=modelViewMatrix*vec4(o+vec3(sin(t*.12+e.y)*.06*q.x,0.,0.),1.);float c=cos(e.x),s=sin(e.x);p.xy+=mat2(c,s,-s,c)*(position.xy*vec2(q.z,1.)*q.x);
      float x=mod(q.y,2.),y=floor(q.y*.5+.01);v=(uv*.985+.0075+vec2(x,1.-y))*.5;A=q.w*smoothstep(n0,n1,-p.z);gl_Position=A<.004?vec4(2.,2.,2.,1.):projectionMatrix*p;}`,
      fragmentShader: 'uniform sampler2D m;uniform vec3 sun,sh,rim;uniform float a;varying vec2 v;varying float A;void main(){vec4 k=texture2D(m,v);float w=k.a*A*a;if(w<.004)discard;gl_FragColor=vec4(mix(sh,sun,k.r)+rim*k.g*(1.-k.a*.55),w);}'
    })); m.frustumCulled = false; m.renderOrder = o.order == null ? 20 : o.order; m.u = u; return m;
  }

  /* ---------- the church globe: navy, bone and gold, in relief. With wave: dark first, then lit outward from home ---------- */
  logoGlobe(o = {}) {
    const u = this.G = { m: { value: this.tex.land }, lt: { value: this.tex.night }, L: { value: V(-.5, .62, .6).normalize() }, oc: { value: col(o.ocean || '#2B4A8C') }, od: { value: col(o.deep || '#0F1B3A') }, la: { value: col(o.land || '#F6F2E8') }, ls: { value: col(o.shade || '#7D8CB4') }, go: { value: col(o.gold || '#D9A93F') }, rim: { value: col(o.rim || '#8DB2F5') }, ri: { value: o.ri == null ? .8 : o.ri }, li: { value: 1 }, wv: { value: -1 }, rg: { value: 1 }, up: { value: UP }, t: this.S.t };
    const m = new T.Mesh(new T.SphereGeometry(1, 128, 96), new T.ShaderMaterial({
      uniforms: u, toneMapped: false, extensions: { derivatives: true }, defines: o.wave ? { WAVE: 1 } : {},
      vertexShader: 'varying vec2 v;varying vec3 N,E,P;void main(){v=uv;N=normalize(mat3(modelMatrix)*normal);E=normalize(mat3(modelMatrix)*vec3(normal.z,0.,-normal.x));vec4 p=modelMatrix*vec4(position,1.);P=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `uniform sampler2D m,lt;uniform vec3 L,oc,od,la,ls,go,rim,up;uniform float ri,li,wv,rg,t;varying vec2 v;varying vec3 N,E,P;
      void main(){vec3 n=normalize(N),w=normalize(cameraPosition-P),e=normalize(E),b=cross(n,e);float cl=max(sin(v.y*3.14159),.15);
      float s=texture2D(m,v).r,f=max(fwidth(s),.003)*.7,A=smoothstep(.5-f,.5+f,s);vec2 h=vec2(1.4/2048.,1.4/1024.);
      float gx=texture2D(m,v+vec2(h.x,0.)).r-texture2D(m,v-vec2(h.x,0.)).r,gy=texture2D(m,v+vec2(0.,h.y)).r-texture2D(m,v-vec2(0.,h.y)).r;
      float bev=A*(1.-smoothstep(.5,.585,s));vec3 k=normalize(n-(e*gx/cl+b*gy)*8.*bev);
      vec3 q=L-n*dot(L,n);vec2 so=vec2(dot(q,e)/(6.2832*cl),dot(q,b)/3.14159)*.018;float sh=smoothstep(.44,.56,texture2D(m,v+so).r)*(1.-A);
      float d=dot(k,L),dn=dot(n,L),fr=1.-max(dot(n,w),0.);
      vec3 O=mix(od,oc,smoothstep(-.45,1.,dn));O*=1.-sh*.5;O+=vec3(.45,.6,.95)*pow(max(dot(reflect(-L,n),w),0.),16.)*.15*li;
      vec3 K=mix(ls,la,smoothstep(-.25,.66,d));
      float ln=smoothstep(.5-f*2.4-.014,.5-.003,s)*(1.-smoothstep(.5+.002,.5+f*1.3+.010,s))*smoothstep(.16,.05,f);
      vec3 o=mix(mix(O,K,A),go*(.58+.5*max(dn,0.)),ln);
      #ifdef WAVE
      float an=acos(clamp(dot(n,up),-1.,1.)),on=smoothstep(0.,.30,wv-an),fq=exp(-pow((wv-an-.02)/.055,2.))*step(0.,wv);
      float ct=texture2D(lt,v).r,ha=texture2D(lt,v,3.2).r,ed=exp(-abs(s-.5)*26.);
      o=mix(o*.62,o,on);o+=vec3(1.,.72,.30)*(ct*1.15+ha*.85)*on*(.9+.1*sin(t*3.+v.x*900.+v.y*700.));o+=vec3(1.,.70,.26)*ed*on*.42;o+=vec3(1.,.74,.36)*fq*(.16+.55*A)*rg;
      #endif
      o=mix(o*.10,o,li);o+=rim*pow(fr,3.2)*ri*smoothstep(-.9,.7,dn)*mix(1.,.28,A)*mix(.5,1.,li);gl_FragColor=vec4(o,1.);}`
    })); m.quaternion.copy(TURN); m.u = u; this.scene.add(m); return m;
  }

  /* ---------- the real Earth ---------- */
  realGlobe(o = {}) {
    const u = this.G = { day: { value: this.tex.day }, nig: { value: this.tex.night }, cl: { value: this.tex.clouds }, L: { value: V(-.5, .55, .67).normalize() }, ni: { value: o.night == null ? 1 : o.night }, sc: { value: col(o.sun || '#FFF8EA') }, at: { value: col('#6FA8FF') }, t: this.S.t, ca: { value: o.clouds == null ? .9 : o.clouds }, am: { value: o.am == null ? .05 : o.am } };
    const m = new T.Mesh(new T.SphereGeometry(1, 128, 96), new T.ShaderMaterial({
      uniforms: u, toneMapped: false,
      vertexShader: 'varying vec2 v;varying vec3 N,P;void main(){v=uv;N=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);P=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `uniform sampler2D day,nig,cl;uniform vec3 L,sc,at;uniform float ni,t,ca,am;varying vec2 v;varying vec3 N,P;
      void main(){vec3 n=normalize(N),w=normalize(cameraPosition-P);float d=dot(n,L),D=smoothstep(-.12,.28,d);vec3 g=pow(texture2D(day,v).rgb,vec3(.74))*1.18;
      float wa=smoothstep(.0,.10,g.b-max(g.r,g.g)*1.02);g=mix(g,g*vec3(.50,.80,1.16)+vec3(.0,.02,.05),wa);
      float c=smoothstep(.10,.95,texture2D(cl,v+vec2(t*.0005,0.)).r)*ca,cs=texture2D(cl,v+vec2(t*.0005+.0022,.0022)).r*ca;
      float li=pow(max(d,0.),.72);vec3 o=g*(am+1.16*li)*sc*(1.-.42*cs*D);o+=sc*wa*pow(max(dot(reflect(-L,n),w),0.),46.)*.30*D*(1.-c);
      o=mix(o,sc*(am+1.04*li),c*.93);float lx=texture2D(nig,v).r,lh=texture2D(nig,v,3.).r;o+=(vec3(1.,.74,.38)*lx*1.25+vec3(1.,.55,.20)*lh*.75)*ni*(1.-D)*(1.-c*.6);o+=vec3(.022,.038,.085)*(1.-D);
      float fr=1.-max(dot(n,w),0.);o+=vec3(1.,.50,.20)*pow(fr,1.4)*.22*smoothstep(-.16,.0,d)*(1.-smoothstep(.0,.22,d));o=mix(o,at*(.12+.95*D),pow(fr,3.4)*.62*(.14+.86*D));gl_FragColor=vec4(o,1.);}`
    })); m.quaternion.copy(TURN); m.u = u; this.scene.add(m); return m;
  }
  /* glow of air around the globe */
  air(o = {}) {
    const u = { c: { value: col(o.c || '#6FA2FF') }, L: { value: V(-.5, .6, .6).normalize() }, i: { value: o.i == null ? 1 : o.i }, b: { value: o.b || 0 }, pw: { value: o.pw || 3.2 } }, s = o.s || 1.14;
    const m = new T.Mesh(new T.SphereGeometry(s, 96, 64), new T.ShaderMaterial({
      uniforms: u, side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false,
      vertexShader: 'varying vec3 P;void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}',
      fragmentShader: `uniform vec3 c,L;uniform float i,b,pw;varying vec3 P;void main(){vec3 w=normalize(P-cameraPosition);float q=dot(-cameraPosition,w);vec3 h=cameraPosition+w*q;float r=length(h);
      float x=clamp(1.-(r-1.)/${(s - 1).toFixed(3)},0.,1.);float a=pow(x,pw);float d=dot(normalize(h),L);float k=mix(smoothstep(-.55,.55,d),1.,b);gl_FragColor=vec4(c*a*i*k,a*k);}`
    })); m.u = u; m.renderOrder = 2; this.scene.add(m); return m;
  }

  /* ---------- the cross, from the logo, in gold ---------- */
  crossShape(s = 1, cy = 0, n = 6) {
    const k = s / 1000, h = new T.Path(), q = (x, y, a, b) => h.quadraticCurveTo(x * k, (y - cy) * k, a * k, (b - cy) * k), l = (x, y) => h.lineTo(x * k, (y - cy) * k);
    h.moveTo(-29 * k, (0 - cy) * k); l(29, 0); l(29, 158); q(29, 164, 35, 164); l(125, 164); q(138, 164, 138, 177); l(138, 209); q(138, 222, 125, 222); l(35, 222); q(29, 222, 29, 228); l(29, 293); q(29, 306, 16, 306); l(-16, 306); q(-29, 306, -29, 293); l(-29, 228); q(-29, 222, -35, 222); l(-125, 222); q(-138, 222, -138, 209); l(-138, 177); q(-138, 164, -125, 164); l(-35, 164); q(-29, 164, -29, 158); l(-29, 0);
    return h.getPoints(n);
  }
  goldMat(o = {}) { return new T.MeshStandardMaterial(Object.assign({ color: lin('#E9BE5C'), metalness: 1, roughness: .30, envMapIntensity: 1.1 }, o)) }
  cross(o = {}) {
    const g = new T.ExtrudeGeometry(new T.Shape(this.crossShape()), { depth: .040, bevelEnabled: true, bevelThickness: .007, bevelSize: .005, bevelSegments: 4, curveSegments: 6 }); g.translate(0, -.012, -.020);
    { const N = g.attributes.normal, P = g.attributes.position, v = V(0, 0, 0); for (let i = 0; i < N.count; i++) if (Math.abs(N.getZ(i)) > .95) { v.set(P.getX(i) * 2.4, (P.getY(i) - .17) * 1.9, N.getZ(i)).normalize(); N.setXYZ(i, v.x, v.y, v.z) } }
    const m = new T.Mesh(g, this.goldMat(o.mat)), h = new T.Group(); h.add(m); h.mesh = m;
    h.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(1, 0, 0), V(0, Math.cos(.07), Math.sin(.07)), V(0, -Math.sin(.07), Math.cos(.07)))); h.position.copy(UP);
    const sh = new T.Mesh(new T.CircleGeometry(.085, 32), new T.MeshBasicMaterial({ map: this.glowTex, color: 0x010208, transparent: true, opacity: .7, depthWrite: false, toneMapped: false })); sh.position.copy(UP).multiplyScalar(1.0035); sh.lookAt(UP.clone().multiplyScalar(3)); sh.renderOrder = 1; h.shade = sh; this.scene.add(sh);
    this.scene.add(h);
    h.rise = e => { m.position.y = -.34 * (1 - e); sh.material.opacity = .7 * clamp(e * 3) };
    return h;
  }
  sprite(c = '#ffffff', s = 1, o = {}) {
    const m = new T.Sprite(new T.SpriteMaterial({ map: o.glint ? this.glintTex : this.glowTex, color: lin(c), transparent: true, opacity: o.a == null ? 1 : o.a, blending: T.AdditiveBlending, depthWrite: false, depthTest: o.depth !== false, toneMapped: false })); m.scale.setScalar(s); m.renderOrder = o.order || 30; this.scene.add(m); return m;
  }
  /* shaft of light standing on the top of the globe */
  beam(o = {}) {
    const u = { c: { value: col(o.c || '#FFE2A0') }, i: { value: 1 }, t: this.S.t }, h = o.h || 14, g = new T.CylinderGeometry(o.r1 || 1.1, o.r0 || .085, h, 64, 1, true); g.translate(0, h / 2, 0);
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, vertexShader: 'varying vec2 v;varying vec3 N,P;void main(){v=uv;N=normalize(mat3(modelMatrix)*normal);P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}', fragmentShader: NOISE + 'uniform vec3 c;uniform float i,t;varying vec2 v;varying vec3 N,P;void main(){float e=abs(dot(normalize(N),normalize(cameraPosition-P)));float s=n2(vec2(v.x*46.,v.y*2.2+t*.9))*.5+n2(vec2(v.x*17.,v.y*1.1+t*.5))*.5;float a=pow(e,1.6)*(.35+.85*s)*smoothstep(1.,.25,v.y);gl_FragColor=vec4(c*a*i,a*i);}' }));
    m.quaternion.setFromUnitVectors(V(0, 1, 0), V(0, 1, 0)); m.position.copy(UP).multiplyScalar(.995); m.u = u; m.renderOrder = 25; this.scene.add(m); return m;
  }
  /* even scatter over the globe, with land known */
  scatter(n) { this.sc = this.sc || {}; if (this.sc[n]) return this.sc[n]; const P = this.sc[n] = [], g = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = g * i, v = V(Math.cos(a) * r, y, Math.sin(a) * r); P.push({ v: v.clone().applyQuaternion(TURN), land: this.isLand(v) }) } return P }
  isLand(v) { const u = (Math.atan2(v.z, -v.x) / 6.28318 + 1) % 1, w = Math.acos(clamp(v.y, -1, 1)) / Math.PI, b = this.landBits; return b.d[(Math.min(b.h - 1, w * b.h | 0) * b.w + Math.min(b.w - 1, u * b.w | 0)) * 4] > 128 }
  readLand() { const c = document.createElement('canvas'), i = this.tex.land.image; c.width = 1024; c.height = 512; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, 1024, 512); return { w: 1024, h: 512, d: x.getImageData(0, 0, 1024, 512).data } }

  makeEnv() {
    const s = new T.Scene(), box = (c, i, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(i) })); m.position.set(x, y, z); s.add(m) };
    const g = new T.SphereGeometry(40, 32, 24), P = g.attributes.position, C = new Float32Array(P.count * 3), a = lin('#9AA6C4'), b = lin('#1A2340'), k = col(); for (let i = 0; i < P.count; i++) { k.copy(b).lerp(a, soft(P.getY(i) / 80 + .5)); C.set([k.r, k.g, k.b], i * 3) } g.setAttribute('color', new T.BufferAttribute(C, 3)); s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    box('#FFF4DC', 1.25, -4, 9, 24, 26, 9, 1); box('#FFEBC4', .80, 0, -1, 24, 34, 11, 1); box('#C9B48A', .35, 0, -11, 24, 34, 9, 1);     // in front: bright above, deeper below
    box('#FFFFFF', 7, -20, 8, 8, 1, 12, 9); box('#FFE0A0', 2.6, 20, 5, 9, 1, 12, 8); box('#FFF6E0', 5, 0, 20, 4, 18, 1, 14);              // side strips and top light
    const p = new T.PMREMGenerator(this.r), t = p.fromScene(s, .02).texture; p.dispose(); return t;
  }
  makeGlow() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); for (let i = 0; i <= 16; i++) { const r = i / 16; g.addColorStop(r, `rgba(255,255,255,${Math.pow(1 - r, 2.6).toFixed(4)})`) } x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new T.CanvasTexture(c) }
  makeGlint() {
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.globalCompositeOperation = 'lighter';
    for (const [a, L, w] of [[0, 250, 5], [Math.PI / 2, 250, 5], [Math.PI / 4, 110, 3], [-Math.PI / 4, 110, 3]]) { x.save(); x.translate(256, 256); x.rotate(a); const g = x.createLinearGradient(-L, 0, L, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(-L, 0); x.quadraticCurveTo(0, w * .5, 0, w); x.quadraticCurveTo(0, w * .5, L, 0); x.quadraticCurveTo(0, -w * .5, 0, -w); x.quadraticCurveTo(0, -w * .5, -L, 0); x.fill(); x.restore() }
    const g = x.createRadialGradient(256, 256, 0, 256, 256, 120); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.12, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); return new T.CanvasTexture(c);
  }
  draw() { this.S.asp.value = this.W / this.H; this.r.render(this.scene, this.cam) }
}
