/* THE CANDLES of the small groups page: a circle of candles on dark water. One flame goes from wick to wick, and the last candle waits for whoever looks at it.
   groups.js opens the page, moves the camera and hears the fingers; this file only makes the place and what happens in it. Sizes are in metres, y is up.
   Every surface here brings its own light: eleven flames are too many for the lamps of three.js. That's why all of them know F (where each flame is and how bright it burns). */
window.CANDLES = window.CANDLES || (() => {
  const T = window.THREE, K = {}, mix = K.mix = (a, b, t) => a + (b - a) * t, cl = K.cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = K.sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x) };
  K.out = x => 1 - (1 - cl(x)) ** 3; K.both = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2 }; K.lin = c => new T.Color(c).convertSRGBToLinear();
  const hash = K.hash = (x, y = 0) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296 };
  /* soft noise that repeats after p and q steps */
  const noise = K.noise = (x, y, p = 256, q = 256) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = (i % p + p) % p, b = (a + 1) % p, c = (j % q + q) % q, d = (c + 1) % q; return mix(mix(hash(a, c), hash(b, c), u), mix(hash(a, d), hash(b, d), u), v) };
  K.fbm = (x, y, p = 256) => noise(x, y, p, p) * .5 + noise(x * 2, y * 2, p * 2, p * 2) * .3 + noise(x * 4, y * 4, p * 4, p * 4) * .2;
  K.NOISE = 'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}';
  /* a drawn picture: f(u, v) gives [r, g, b] or [r, g, b, a]. What takes time is made once and kept for the next visit */
  const tex = K.tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h); for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4) { const v = f(x / w, y / h); d.data[k] = v[0]; d.data[k + 1] = v[1]; d.data[k + 2] = v[2]; d.data[k + 3] = v.length > 3 ? v[3] : 255 } g.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t };
  const once = {}, keep = K.keep = (k, f) => once[k] || (once[k] = f());
  /* turned on a lathe: points [radius, height] from the outside bottom to the top */
  K.lathe = (pts, seg = 48) => new T.LatheGeometry(pts.map(p => new T.Vector2(Math.max(1e-5, p[0]), p[1])), seg);
  /* a round bar through points */
  K.bar = (pts, r, n, s) => { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))); return new T.TubeGeometry(c, n, r, s) };
  /* several shapes become one, which is much faster to draw. list: [shape, x, y, z] */
  K.merge = list => { const P = [], N = [], I = []; let base = 0; for (const [g, x, y, z] of list) { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); N.push(n.getX(i), n.getY(i), n.getZ(i)) } for (const i of g.index.array) I.push(i + base); base += p.count } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3)); g.setIndex(I); return g };
  /* a soft glow that always faces you */
  K.glow = (c, power) => new T.Sprite(new T.SpriteMaterial({ map: keep('dot', () => tex(128, 128, (u, v) => [255, 255, 255, 255 * Math.max(0, 1 - Math.hypot(u - .5, v - .5) * 2) ** 2.2])), color: K.lin(c), transparent: true, opacity: power, depthWrite: false, depthTest: false, blending: T.AdditiveBlending }));

  const YOU = 10;      // the candle that waits

  function build(S) {
    const { scene } = S, N = 11, h = hash, V4 = () => new T.Vector4();
    /* the candles: [angle, distance from the middle, height, thickness, wax]. 0 is the first one that burns, 10 is yours */
    const C = S.C = [[-.60, .440, .100, .043, 0], [-1.13, .450, .135, .035, 1], [-1.66, .430, .205, .040, 0], [-2.20, .455, .275, .035, 0], [-2.72, .420, .165, .046, 2], [3.13, .460, .330, .036, 0], [2.55, .430, .140, .050, 1], [1.98, .455, .255, .038, 0], [1.38, .435, .165, .036, 2], [.77, .440, .100, .046, 0], [.07, .500, .088, .050, 3]].map(([a, R, H, r, c], i) => ({ i, a, r, H, c, x: Math.sin(a) * R, z: Math.cos(a) * R, dip: i === YOU ? .0015 : .004 + .010 * h(i, 3), k: 0, v: 0, goal: 0, flare: 0, lx: 0, lz: 0, ax: 0, az: 0 }));
    for (const c of C) { c.pool = .005 + c.H - c.dip - .007; c.fh = .092 + .016 * h(c.i, 9) + c.r * .15 }
    /* what all surfaces know: where the flames are and how bright they burn. Every surface is drawn twice, the second time upside down for the mirror in the water */
    const U = S.U = { F: { value: C.map(V4) }, P: { value: C.map(c => new T.Vector4(c.x, c.pool, c.z, c.r)) }, B: { value: C.map(V4) }, E: { value: C.map(() => 0) }, eye: { value: new T.Vector3() }, t: { value: 0 }, sum: { value: 0 }, px: { value: 1 } };
    const HEAD = `#define N ${N}\nuniform vec4 F[N];uniform vec4 P[N];uniform vec4 B[N];uniform float E[N];uniform vec3 eye;uniform float t,sum,mir,px;
      const vec3 LC=vec3(1.,.50,.17);const vec3 MOON=vec3(.074,.078,.098);const vec3 MD=vec3(-.36,.62,.70);
      vec3 tone(vec3 c){return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}
      vec3 show(vec3 c){return pow(c,vec3(.4545));}
      vec4 put(vec3 p){return projectionMatrix*viewMatrix*vec4(p.x,p.y*mir,p.z,1.);}`, VH = HEAD, FH = HEAD.replace(/vec4 put[^}]*}/, '') + K.NOISE + 'float dith(){return(h(gl_FragCoord.xy)-.5)/255.;}';
    const mir = S.mir = new T.Scene(); mir.background = new T.Color(0); S.two = [];
    const both = (geo, vs, fs, o = {}, u = {}) => { const mk = s => { const { order = 0, ...m } = o, q = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: { ...U, ...u, mir: { value: s } }, vertexShader: VH + vs, fragmentShader: FH + fs, side: s > 0 ? T.FrontSide : T.BackSide, ...m })); q.frustumCulled = false; q.renderOrder = order; (s > 0 ? scene : mir).add(q); return q }; return [mk(1), mk(-1)] };

    /* ---- the wax: a grid bent around each candle, with a melted pool on top, drips that ran down and a small puddle at its foot ---- */
    const seg = 84, side = 27, set = (g, k, a, n) => g.setAttribute(k, new T.BufferAttribute(a instanceof Float32Array ? a : new Float32Array(a), n)), WAX = keep('wax', () => { const pos = [], nor = [], id = [], tint = [], ix = []; let base = 0; for (const c of C) {
      const s = c.i * 17 + 5, td = h(s, 1) * 6.28, drips = []; for (let j = 0, n = c.i === YOU ? 0 : 5 + Math.floor(h(s, 2) * 4); j < n; j++) drips.push({ a: j < 3 ? td + (h(s, 20 + j) - .5) * 1.3 : h(s, 20 + j) * 6.28, w: (.0038 + .0030 * h(s, 40 + j)) / c.r, l: c.H * (.18 + .74 * h(s, 60 + j) ** 1.4), b: .0026 + .0020 * h(s, 80 + j) });
      const top = a => .005 + c.H - c.dip * (.5 + .5 * Math.cos(a - td)) ** 2 - (c.i === YOU ? .0003 : .0008) * (Math.sin(a * 2 + s) + Math.sin(a * 3 + s * 2) + .6 * Math.sin(a * 5 + s * 3)), R = (a, y, H) => { let r = c.r * (1 + .007 * Math.sin(a * 2 + s + y * 9) + .005 * Math.sin(a * 3 - s - y * 14) + .003 * Math.sin(a * 5 + y * 30)) + .0065 * Math.exp(-(y - .005) / .0045) * (.35 + noise(a * 2.546, s, 16)); for (const d of drips) { const e = H - d.l, q = Math.atan2(Math.sin(a - d.a - .05 * Math.sin(y * 55 + d.a * 9)), Math.cos(a - d.a - .05 * Math.sin(y * 55 + d.a * 9))) / d.w; if (Math.abs(q) > 3) continue; const on = sm(e - .005, e + .003, y), bulb = Math.exp(-(((y - e - .005) / .0065) ** 2)); r += d.b * Math.exp(-q * q) * (on * .72 + bulb * .55) } return r };
      const at = (a, v, o) => { const H = top(a); let r, y; if (v <= side) { const q = v / side; y = .005 + (H - .005) * (1 - (1 - q) ** 1.35); r = R(a, y, H) } else { const e = v - side, rr = R(a, H, H), k = [0, .0012, .0036, .0062, .0095, .0125][Math.min(5, e)], d = [0, .0011, .0009, -.0015, -.0060, -.0080][Math.min(5, e)]; r = e < 6 ? rr - k : 0; y = e < 4 ? H + d : mix(H + d, c.pool, e === 4 ? .75 : 1); if (e > 5) y = c.pool } o[0] = Math.sin(a) * r; o[1] = y; o[2] = Math.cos(a) * r; return o };
      const rows = side + 7, A = [0, 0, 0], X = [0, 0, 0], Y = [0, 0, 0], Z = [0, 0, 0], W = [0, 0, 0];
      for (let v = 0; v < rows; v++) for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2; at(a, v, A); pos.push(c.x + A[0], A[1], c.z + A[2]); if (v >= side + 5) nor.push(0, 1, 0); else { at(a + .02, v, X); at(a - .02, v, Y); at(a, Math.min(rows - 1, v + 1), Z); at(a, Math.max(0, v - 1), W); const ux = X[0] - Y[0], uy = X[1] - Y[1], uz = X[2] - Y[2], wx = Z[0] - W[0], wy = Z[1] - W[1], wz = Z[2] - W[2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz) || 1; nor.push(nx / l, ny / l, nz / l) } id.push(c.i); tint.push(c.c) }
      for (let v = 0; v < rows - 1; v++) for (let j = 0; j < seg; j++) { const q = base + v * (seg + 1) + j, e = q + seg + 1; ix.push(q, q + 1, e, q + 1, e + 1, e) } base += rows * (seg + 1);
    } return [...[pos, nor, id, tint].map(a => new Float32Array(a)), ix] });
    const wax = new T.BufferGeometry(); set(wax, 'position', WAX[0], 3); set(wax, 'normal', WAX[1], 3); set(wax, 'id', WAX[2], 1); set(wax, 'tint', WAX[3], 1); wax.setIndex(WAX[4]);
    both(wax, `attribute float id,tint;varying vec3 w,m;varying vec4 q;varying float own,c;void main(){int i=int(id+.5);w=position;m=normal;q=P[i];own=E[i];c=tint;gl_Position=put(w);}`,
      `varying vec3 w,m;varying vec4 q;varying float own,c;void main(){
        vec3 V=normalize(eye-w),n3=w*vec3(150.,60.,150.);vec3 M=normalize(m+(vec3(n(n3.xy),n(n3.yz+7.),n(n3.zx+3.))-.5)*.16);float nv=max(0.,dot(M,V));
        vec3 wx=c<.5?vec3(.80,.70,.54):c<1.5?vec3(.74,.53,.27):c<2.5?vec3(.78,.64,.44):vec3(.84,.78,.66);wx*=1.-(c>2.5?.04:.10)*n(vec2(atan(w.x-q.x,w.z-q.z)*6.,w.y*50.));
        vec3 d=vec3(0.),s=vec3(0.);for(int i=0;i<N;i++){vec3 L=F[i].xyz-w;float r2=dot(L,L);L/=sqrt(r2);float e=F[i].w*.030/(r2+.006);float a=clamp((dot(M,L)+.42)/1.42,0.,1.);d+=vec3(1.,.61,.31)*e*a*a*mix(2.1,.52,clamp(own,0.,1.));vec3 H=normalize(L+V);s+=LC*e*pow(max(0.,dot(M,H)),46.)*.55;}
        float deep=max(0.,q.y-w.y),wall=smoothstep(-.001,.004,w.y-q.y);
        vec3 inner=own*(vec3(1.,.50,.15)*exp(-deep/.016)*1.6+vec3(1.,.30,.065)*exp(-deep/.050)*.85+vec3(1.,.20,.03)*exp(-deep/.12)*.10+vec3(1.,.55,.20)*wall*.5)*(.55+.45*nv);
        float foot=mix(.35,1.,smoothstep(.0,.035,w.y));
        vec3 col=wx*(d*foot+inner+(vec3(.008,.013,.034)*(.7+.5*M.y)+MOON*pow(clamp((dot(M,MD)+.35)/1.35,0.,1.),1.6))*foot+LC*sum*.010*(.6-.4*M.y)+vec3(1.,.66,.36)*sum*.011*(1.-min(1.,own))*foot)+(s+MOON*pow(max(0.,dot(M,normalize(MD+V))),40.)*.8)*foot+pow(1.-nv,3.)*vec3(.012,.022,.06)*foot;
        gl_FragColor=vec4(show(tone(col))+dith(),1.);}`);

    /* the wicks: black, with a glowing end */
    const list = C.map(c => { c.turn = h(c.i, 31) * 6.28; const u = Math.sin(c.turn) * .0035, v = Math.cos(c.turn) * .0035; return [K.bar([[0, -.003, 0], [u * .1, .007, v * .1], [u, .0145, v]], .0013, 6, 7), c.x, c.pool, c.z] }), wick = K.merge(list), per = wick.attributes.position.count / N; set(wick, 'id', Array.from({ length: per * N }, (_, i) => Math.floor(i / per)), 1);
    both(wick, `attribute float id;varying float y,k;void main(){int i=int(id+.5);y=(position.y-P[i].y)/.0145;k=B[i].w;gl_Position=put(position);}`, `varying float y,k;void main(){gl_FragColor=vec4(show(tone(vec3(.012,.009,.008)+vec3(1.,.16,.02)*k*smoothstep(.55,1.,y)*2.2)),1.);}`);

    /* thin gold dishes */
    const dish = K.merge(C.map(c => { const r = c.r * 1.25 + .024; return [K.lathe([[0, 0], [r * .55, 0], [r * .60, .0016], [r * .84, .0048], [r * .975, .0118], [r, .0135], [r * .992, .0148], [r * .972, .0140], [r * .84, .0074], [r * .55, .0050], [0, .0050]], 72), c.x, 0, c.z] }));
    both(dish, `varying vec3 w,m;void main(){w=position;m=normal;gl_Position=put(w);}`,
      `varying vec3 w,m;void main(){vec3 V=normalize(eye-w),M=normalize(m);if(dot(M,V)<0.)M=-M;vec3 R=reflect(-V,M);vec3 e=mix(vec3(.010,.012,.022),vec3(.035,.050,.11),smoothstep(-.3,.9,R.y));
        for(int i=0;i<N;i++){vec3 L=F[i].xyz-w;float r2=dot(L,L);L/=sqrt(r2);float q=max(0.,dot(R,L));e+=LC*F[i].w*.030/(r2+.006)*(pow(q,90.)*5.+pow(q,10.)*.42+max(0.,dot(M,L))*.07);}
        for(int i=0;i<N;i++){float a=dot(P[i].xz-w.xz,R.xz)/max(dot(R.xz,R.xz),1e-4),yy=w.y+R.y*a,hit=step(0.,a)*(1.-smoothstep(P[i].w*.6,P[i].w*1.08,distance(w.xz+R.xz*a,P[i].xz)))*(1.-smoothstep(-.004,.008,yy-P[i].y));e=mix(e,vec3(1.,.60,.27)*(E[i]*(exp(min(0.,yy-P[i].y)/.045)*1.1+.05)+sum*.016+.01),hit*.9);}   // the candles mirrored in the gold
        gl_FragColor=vec4(show(tone(e*vec3(1.,.74,.34)*1.5))+dith(),1.);}`);

    /* ---- the flames: cards that turn to you. lean: where the top of each one bends to ---- */
    const quad = (n, id) => { const g = new T.InstancedBufferGeometry(), p = new T.PlaneGeometry(2, 1, 1, n); g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('id', new T.InstancedBufferAttribute(new Float32Array(id), 1)); g.instanceCount = id.length; return g }, ids = C.map(c => c.i);
    U.size = { value: C.map(c => c.fh) }; U.tip = { value: C.map(c => new T.Vector2(c.x + Math.sin(c.turn) * .0035, c.z + Math.cos(c.turn) * .0035)) };
    const side3 = 'vec3 f=normalize(vec3(eye.x-o.x,0.,eye.z-o.z)),sd=vec3(f.z,0.,-f.x);';
    both(quad(10, ids), `attribute float id;uniform float size[N];uniform vec2 tip[N];varying vec2 v;varying float k,s;void main(){int i=int(id+.5);v=vec2(position.x,position.y+.5);k=B[i].z;s=id*7.31+1.;vec3 o=vec3(tip[i].x,P[i].y+.0105,tip[i].y);${side3}float H=size[i]*k,y=v.y-.05;vec3 p=o+sd*position.x*size[i]*.26*min(1.,.35+.65*k);p.y+=y*H;p.xz+=B[i].xy*H*y*abs(y);gl_Position=k<.03?vec4(0.,0.,2.,1.):put(p);}`,
      `varying vec2 v;varying float k,s;void main(){float y=v.y,x=v.x+(n(vec2(y*1.7-t*2.1,s))-.5)*.62*y*y+(n(vec2(y*4.-t*4.3,s+9.))-.5)*.16*y*y;float H=.90+.16*(n(vec2(t*2.3,s+5.))-.5),u=y/H;if(u<=0.||u>=1.)discard;
        float w=1.62*pow(u,.52)*pow(1.-u,1.02)*(.94+.12*n(vec2(t*1.7,s+2.)))*.92,d=abs(x)/w,f=min(.25,fwidth(d)*.9);float a=1.-smoothstep(.70-f,1.02+f,d);float in1=1.-smoothstep(.0,.92,d);
        vec3 c=mix(vec3(1.,.25,.02)*1.1,vec3(1.,.50,.09)*2.2,smoothstep(.0,.45,1.-d));c=mix(c,vec3(1.,.70,.26)*3.6,in1*smoothstep(.10,.40,u)*(1.-.45*smoothstep(.62,1.,u)));
        float du=(u-.13)/.10,dark=exp(-du*du)*(1.-smoothstep(.2,.9,d));c=mix(c,vec3(1.,.32,.055)*.60,dark*.85);a*=1.-.40*dark;float bl=1.-smoothstep(.02,.20,u);c=mix(c,vec3(.10,.24,1.)*.7,bl*.75);a*=mix(1.,.55,bl);
        a*=smoothstep(.03,.25,k);gl_FragColor=vec4(show(tone(c))*a,a);}`, { transparent: true, depthWrite: false, premultipliedAlpha: true, side: T.DoubleSide, order: 6 });
    /* the glow in the air around each flame */
    both(quad(1, ids), `attribute float id;uniform float size[N];varying vec2 v;varying float k;void main(){int i=int(id+.5);v=vec2(position.x,position.y*2.);k=F[i].w;vec3 o=F[i].xyz;${side3}vec4 p=viewMatrix*vec4(o.x,o.y*mir,o.z,1.);p.xy+=v*.24;gl_Position=projectionMatrix*p;}`,
      `varying vec2 v;varying float k;void main(){float r=length(v);float e=max(0.,1.-r);float g=exp(-r*r*70.)*.22+exp(-r*r*16.)*.13+e*e*.10;gl_FragColor=vec4(vec3(1.,.60,.27)*g*min(k,1.6)+dith(),0.);}`, { transparent: true, depthWrite: false, depthTest: false, premultipliedAlpha: true, side: T.DoubleSide, order: 8 });

    /* and one wide soft haze over the whole circle */
    const hz = K.glow('#FF9A45', 0); hz.scale.set(1.9, 1.15, 1); hz.position.set(0, .20, -.1); hz.renderOrder = 5; scene.add(hz); S.haze = hz;

    /* ---- which place on the floor sees which flame: real shadows of every candle from every flame, drawn once into three pictures ---- */
    const A = 3.2, maps = [0, 1, 2].map(n => { const rt = new T.WebGLRenderTarget(640, 640, { depthBuffer: false }), sc = new T.Scene(), m = new T.ShaderMaterial({ depthTest: false, uniforms: { Q: { value: C.map(c => new T.Vector4(c.x, c.z, .005 + c.H, c.r)) }, L: { value: [0, 1, 2, 3].map(j => { const c = C[n * 4 + j]; return c ? new T.Vector4(c.x, c.z, c.pool + .05, n * 4 + j) : new T.Vector4(0, 0, 0, -1) }) } }, vertexShader: 'varying vec2 p;void main(){p=position.xy*' + (A / 2).toFixed(3) + ';gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 p;uniform vec4 Q[${N}];uniform vec4 L[4];float see(vec4 l){float o=1.;if(l.w<0.){for(int k=0;k<${N};k++){float R=Q[k].w*1.25+.024;o*=1.-.88*(1.-smoothstep(R*.55,R+.022,distance(p,Q[k].xy)));}return o;}vec2 D=l.xy-p;float dd=max(dot(D,D),1e-5);for(int k=0;k<${N};k++){vec4 q=Q[k];bool me=abs(float(k)-l.w)<.5;float s=clamp(dot(q.xy-p,D)/dd,0.,1.);float e=distance(p+D*s,q.xy),b=.004+.018*s;if(me){float r=length(D);float s2=1.-q.w/max(r,q.w);o*=1.-.50*(1.-smoothstep(-.05,.025,s2*l.z-q.z+.03));}else{float a=1.-smoothstep(q.w-b,q.w+b,e);float hi=1.-smoothstep(-.03*s-.004,.03*s+.004,s*l.z-q.z);o*=1.-.94*a*hi;}}return o;}void main(){gl_FragColor=vec4(see(L[0]),see(L[1]),see(L[2]),see(L[3]));}` });
      sc.add(new T.Mesh(new T.PlaneGeometry(2, 2), m)); sc.children[0].frustumCulled = false; S.gl.setRenderTarget(rt); S.gl.render(sc, S.cam); S.gl.setRenderTarget(null); m.dispose(); return rt.texture });

    /* ---- the floor: dark stone under a thin film of still water ---- */
    const vein = (u, v) => { const q = K.fbm(u * 5, v * 5, 5), r = noise(u * 7 + q * 2.4, v * 7 + q * 2.4, 7, 7); return 1 - sm(0, .045, Math.abs(r - .5)) }, stone = keep('stone', () => tex(512, 512, (u, v) => { const a = K.fbm(u * 8, v * 8, 8), b = noise(u * 150, v * 150, 150, 150); return [255 * cl(a * .75 + b * .25), 255 * vein(u, v) * sm(.35, .7, K.fbm(u * 3 + 1, v * 3, 3)), 0] }));
    S.rt = new T.WebGLRenderTarget(64, 64, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); U.rings = { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, 99, 0)) }; U.res = { value: new T.Vector2(1, 1) };
    const SKY = 'vec3 sky(float y){return mix(vec3(.0085,.0165,.048),vec3(.0050,.0095,.029),smoothstep(0.,.5,y));}';
    const water = new T.Mesh(new T.CircleGeometry(40, 48), new T.ShaderMaterial({ uniforms: { ...U, mir: { value: 1 }, s0: { value: maps[0] }, s1: { value: maps[1] }, s2: { value: maps[2] }, stone: { value: stone }, M: { value: S.rt.texture } }, vertexShader: VH + 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=put(w);}',
      fragmentShader: FH + SKY + `uniform sampler2D s0,s1,s2,stone,M;uniform vec2 res;uniform vec4 rings[6];varying vec3 w;
        vec2 wave(vec2 p){vec2 g=vec2(0.);vec2 q=p*7.+vec2(t*.10,-t*.16),e=vec2(.05,0.);float a=n(q);g+=vec2(n(q+e)-a,n(q+e.yx)-a)/.05*.55;q=p*17.+vec2(-t*.3,t*.22);a=n(q);g+=vec2(n(q+e)-a,n(q+e.yx)-a)/.05*.30;
          for(int i=0;i<6;i++){vec2 d=p-rings[i].xy;float r=length(d),c=r-rings[i].z*.34;g+=d/max(r,.02)*cos(c*95.)*exp(-c*c*420.)*rings[i].w*9.;}return g;}
        vec3 mr(vec2 u,float b){vec3 c=texture2D(M,u,b).rgb;c=pow(c,vec3(2.2));float l=max(c.r,c.g),w=clamp((c.r-c.b)/max(l,.01)*1.4,0.,1.);return c*mix(vec3(1.),mix(vec3(1.05,.78,.55),vec3(1.,.90,.74),smoothstep(.1,.9,l)),w)*(1.+.9*l*l*l);}
        void main(){vec3 V=eye-w;float far=length(V);V/=far;vec2 p=w.xz,uv=p/${A.toFixed(1)};uv.y=-uv.y;float R=length(p);vec2 g=wave(p);
          float inb=step(max(abs(uv.x),abs(uv.y)),.499);vec2 su=vec2(uv.x,-uv.y)+.5+g*.0006;vec4 a=mix(vec4(1.),texture2D(s0,su),inb),b=mix(vec4(1.),texture2D(s1,su),inb),c=mix(vec4(1.),texture2D(s2,su),inb);
          float v[12];v[0]=a.x;v[1]=a.y;v[2]=a.z;v[3]=a.w;v[4]=b.x;v[5]=b.y;v[6]=b.z;v[7]=b.w;v[8]=c.x;v[9]=c.y;v[10]=c.z;v[11]=c.w;
          float e=0.,near=9.;for(int i=0;i<N;i++){vec3 L=F[i].xyz-w;float r2=dot(L,L);L/=sqrt(r2);float k=F[i].w*.030/(r2+.010)*v[i];e+=k*(k/(k+.55)+.9/(1.+sum*.5))*(L.y*.7+.3);near=min(near,distance(p,P[i].xz)-P[i].w*1.25-.024);}float away=.10+.90*smoothstep(0.,.20,near);
          vec3 st=texture2D(stone,p/1.7+g*.002).rgb;vec3 al=mix(vec3(.040,.038,.040),vec3(.072,.064,.058),st.r);
          float fade=exp(-max(0.,R-.5)*.55);vec3 col=al*(vec3(1.,.56,.20)*e*4.6+vec3(.030,.055,.140)*(.35+.65*fade)/(1.+e*6.))*v[11];
          vec2 u=gl_FragCoord.xy/res,k=g*vec2(.0075,.0230)*min(1.,4./far)*away;vec3 m=vec3(0.);float ws=0.;for(int i=-4;i<=4;i++){float q=float(i),x=exp(-q*q*.12);m+=mr(u+k+vec2(0.,q*.0028*away),.9)*x;ws+=x;}m=m/ws*.60+mr(u+k,0.)*.40;vec3 wide=vec3(0.);for(int i=0;i<5;i++)wide+=mr(u+k*1.6+vec2(0.,(float(i)-1.2)*.020),4.2);m+=wide*vec3(.15,.125,.10)*away;
          float fr=mix(.30,1.,pow(1.-max(0.,V.y),4.));vec3 o=tone(col)*(1.-fr*.35)+m*fr*mix(1.,.55,1.-v[11])+sky(V.y)*fr*.8*v[11];float mx=max(1.,max(o.r,o.g));o=o/mx+(1.-1./mx)*vec3(0.,.22,.30);o=mix(o,sky(0.),smoothstep(2.5,15.,far-4.));
          gl_FragColor=vec4(show(o)+dith(),1.);}` })); scene.add(water); water.rotation.x = -Math.PI / 2; water.renderOrder = 3;
    const dome = new T.Mesh(new T.SphereGeometry(60, 32, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { ...U, mir: { value: 1 } }, vertexShader: VH + 'varying vec3 w;void main(){w=position;gl_Position=put(position);}', fragmentShader: FH + SKY + 'varying vec3 w;void main(){gl_FragColor=vec4(show(sky(normalize(w).y))+dith(),1.);}' })); dome.frustumCulled = false; dome.renderOrder = -1; scene.add(dome);

    /* ---- far away on the water: other circles of light. They wake up when yours is complete ---- */
    const fp = [], fs = []; [[-.34, 2.35, 9], [.37, 2.70, 10], [.02, 3.70, 9], [-1.05, 2.3, 9], [1.12, 2.4, 10], [-1.75, 2.8, 9], [1.85, 2.6, 9]].forEach(([q, R, n], j) => { for (let i = 0; i < n; i++) { const a = (i + .22 * h(i, j)) / n * 6.283 + j, x = Math.sin(q) * R + Math.sin(a) * .21, z = -Math.cos(q) * R + Math.cos(a) * .21; fp.push(x, .035 + .05 * h(i, 40 + j), z); fs.push(h(i, 70 + j), j * .55 + i / n) } }); const fg = new T.BufferGeometry(); set(fg, 'position', fp, 3); set(fg, 's', fs, 2); U.wake = { value: 0 };
    for (const s of [1, -1]) { const q = new T.Points(fg, new T.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { ...U, mir: { value: s } }, vertexShader: VH + 'attribute vec2 s;uniform float wake;varying float k;void main(){gl_Position=put(position);k=clamp(wake*6.-s.y,0.,1.)*(.65+.5*s.x)*(.85+.15*sin(t*(1.+s.x)+s.x*40.))*3.6/gl_Position.w;gl_PointSize=px*(20.+9.*s.x)*5./gl_Position.w;}', fragmentShader: 'varying float k;void main(){float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*70.)*1.5,b=pow(max(0.,1.-r),2.6)*.42;gl_FragColor=vec4((vec3(1.,.88,.62)*a+vec3(1.,.62,.28)*b)*k,0.);}' })); q.frustumCulled = false; q.renderOrder = 4; (s > 0 ? scene : mir).add(q) }

    /* ---- the sparks that jump from one candle to the next, each with a short tail ---- */
    S.sparks = [0, 1, 2].map(() => ({ on: false })); S.tail = 30; const pg = new T.BufferGeometry(); S.sp = new T.BufferAttribute(new Float32Array(3 * S.tail * 4), 4); S.sp.setUsage(T.DynamicDrawUsage); pg.setAttribute('p', S.sp); pg.setAttribute('position', new T.BufferAttribute(new Float32Array(3 * S.tail * 3), 3));
    for (const s of [1, -1]) { const q = new T.Points(pg, new T.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { ...U, mir: { value: s } }, vertexShader: VH + 'attribute vec4 p;varying float k;void main(){k=p.w;gl_Position=k<.01?vec4(0.,0.,2.,1.):put(p.xyz);gl_PointSize=px*(4.+30.*k*k)*4./gl_Position.w;}', fragmentShader: 'varying float k;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-r),2.4)+(1.-smoothstep(.10,.26,r))*.9;gl_FragColor=vec4(vec3(1.,.72,.34)*a*k,0.);}' })); q.frustumCulled = false; q.renderOrder = 9; (s > 0 ? scene : mir).add(q) }

    /* ---- a thin thread of smoke over a candle that was blown out ---- */
    S.smoke = [0, 1, 2, 3].map(i => { const g = new T.PlaneGeometry(.16, .38); g.translate(0, .19, 0); const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, side: T.DoubleSide, uniforms: { ...U, mir: { value: 1 }, o: { value: new T.Vector3() }, a: { value: 9 }, s: { value: i * 3.7 } }, vertexShader: VH + `uniform vec3 o;varying vec2 v;void main(){v=uv;${side3}vec3 p=o+sd*position.x;p.y+=position.y;gl_Position=put(p);}`, fragmentShader: FH + 'uniform float a,s;varying vec2 v;void main(){float y=v.y,x=(v.x-.5)*.16;x+=(n(vec2(y*3.2-a*1.1,s))-.5)*.060*smoothstep(.05,.9,y)+(n(vec2(y*8.-a*2.,s+4.))-.5)*.016*y;float w=.0024+.011*y*y+.0016*a,x2=(abs(x)-w*1.5)/(w*.6);float l=exp(-x*x/(w*w))*.8+.45*exp(-x2*x2);float up=(1.-smoothstep(a*.66-.14,a*.66+.04,y))*smoothstep(a*.42-.75,a*.42-.30,y);float e=up*smoothstep(0.,.03,y)*(1.-smoothstep(.5,1.,y))*(1.-smoothstep(1.6,3.3,a));gl_FragColor=vec4(vec3(.66,.63,.66)*l*e*.62,l*e*.30);}' }); const q = new T.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 7; q.visible = false; scene.add(q); return q });

    /* wide, unseen pillars to touch, and the water itself */
    const see = new T.MeshBasicMaterial(); for (const c of C) { const H = c.H + .13, q = new T.Mesh(new T.CylinderGeometry(c.r + .028, c.r + .034, H, 10), see); q.position.set(c.x, H / 2, c.z); q.visible = false; scene.add(q); S.touch(q, c.i) } S.touch(water, 'water');

    /* the order of the arrival: when each candle catches fire */
    S.plan = []; let T0 = .75; for (let i = 1; i < 10; i++) { S.plan.push([T0, i - 1, i]); T0 += .50 - .012 * i * 1.2 }
    S.ring = (x, z, p) => { const r = U.rings.value, i = S.rn = ((S.rn || 0) + 1) % 6; r[i].set(x, z, 0, p); };
    S.fire = (i, flare = 1) => { const c = C[i]; c.goal = 1; c.flare = Math.max(c.flare, flare); S.ring(c.x, c.z, .5 * flare); if (i === YOU || C.every(q => q.goal)) S.full() };
    S.full = () => { if (S.whole || !C.every(q => q.goal)) return; S.whole = S.t };
    S.throw = (a, b, d) => { const s = S.sparks.find(q => !q.on); if (!s) return S.fire(b); Object.assign(s, { on: true, a: C[a], b: C[b], t: 0, d }); C[b].wait = true };
    if (S.calm) for (let i = 0; i < 10; i++) { C[i].goal = C[i].k = 1 } else C[0].goal = 1;
  }
  function size(S) { const b = S.gl.getDrawingBufferSize(new T.Vector2()), k = S.gl.getPixelRatio(); S.U.res.value.copy(b); S.U.px.value = b.y / 874; const f = k > 1 ? .6 : 1; S.rt.setSize(Math.round(b.x * f), Math.round(b.y * f)) }
  function tap(S, v, p) {
    if (v === null) return; if (v === 'water') { S.ring(p.x, p.z, 1); return } const c = S.C[v]; if (c.wait) return;
    if (c.goal) { c.goal = 0; c.out = S.t; S.whole = 0; const q = S.smoke[S.sn = ((S.sn || 0) + 1) % 4]; q.visible = !S.calm; q.material.uniforms.a.value = 0; q.material.uniforms.o.value.set(c.x, c.pool + .014, c.z); return }
    let best = null, d = 9; for (const q of S.C) if (q.goal && q !== c) { const e = Math.hypot(q.x - c.x, q.z - c.z); if (e < d) { d = e; best = q } } if (best && !S.calm) S.throw(best.i, v, .45 + d * .25); else S.fire(v, 1.2);
  }
  function frame(S, dt, t) {
    const { U, C } = S, n = noise, sec = S.enter * 5, go = 1 - K.both(S.enter * 1.15); S.cam.position.x -= .13 * go; S.cam.position.z += .10 * go; U.t.value = S.calm ? 3 : t; U.eye.value.copy(S.cam.position);
    while (!S.calm && S.plan.length && sec >= S.plan[0][0]) { const [, a, b] = S.plan.shift(); if (!C[b].goal && !C[b].wait) S.throw(a, b, .46) }
    /* now and then its two neighbours lean over to the candle that waits */
    if (!S.calm && !C[YOU].goal && !C[YOU].wait && S.enter >= 1) { const q = sm(.62, .74, t / 4.6 % 1) * (1 - sm(.86, .99, t / 4.6 % 1)) * .62; for (const c of [C[0], C[9]]) { const x = C[YOU].x - c.x, z = C[YOU].z - c.z, l = Math.hypot(x, z); c.ax = Math.max(Math.abs(c.ax), q * Math.abs(x / l)) * Math.sign(x); c.az = z / l * q } }
    /* the sparks fly in a small arc; the flame they come from bends after them */
    const A = S.sp.array; S.sparks.forEach((s, j) => {
      if (s.on) { s.t += dt / s.d; const dx = s.b.x - s.a.x, dz = s.b.z - s.a.z, l = Math.hypot(dx, dz), q = Math.sin(Math.min(1, s.t * 1.5) * Math.PI) * .75; s.a.ax = dx / l * q; s.a.az = dz / l * q; if (s.t >= 1 && !s.hit) { s.hit = true; s.b.wait = false; S.fire(s.b.i) } if (s.t > 1.5) { s.on = s.hit = false } }
      for (let i = 0; i < S.tail; i++) { const k = (j * S.tail + i) * 4, e = s.on ? s.t - i * .0125 : -1, f = cl(e), g = f * f * (3 - 2 * f); if (e <= 0 || e > 1) { A[k + 3] = 0; continue } const y0 = s.a.pool + .06, y1 = s.b.pool + .03; A[k] = mix(s.a.x, s.b.x, g); A[k + 1] = mix(y0, y1, g) + Math.sin(g * Math.PI) * (.05 + .25 * Math.abs(y1 - y0)); A[k + 2] = mix(s.a.z, s.b.z, g); A[k + 3] = (1 - i / S.tail) ** 1.7 * (1 - .4 * (i > 0)) }
    }); S.sp.needsUpdate = true;
    /* when the circle is complete, a wave of light goes around it once and the others far away wake up */
    if (S.whole) { const a = t - S.whole - .5; for (const c of C) { const q = a - c.i * .07; if (q > 0 && q < .1) c.flare = Math.max(c.flare, .8) } }
    const want = S.whole ? 1 : .34 * sm(.75, 1, S.enter); U.wake.value += (want - U.wake.value) * (S.calm ? 1 : 1 - Math.exp(-dt * .9));
    /* the flames: each one burns a little differently, and a slow draught goes over all of them */
    let sum = 0; for (const c of C) {
      const i = c.i, lit = c.goal; if (S.calm) { c.k = lit; c.flare = 0 } else if (lit) { c.v += ((1 - c.k) * 95 - c.v * 10) * dt; c.k += c.v * dt } else { c.k *= Math.exp(-dt * 16); c.v = 0 } c.flare *= Math.exp(-dt * 2.6);
      const a = S.calm ? 0 : n(t * 2.6, i * 9 + 1) - .5, b = S.calm ? 0 : n(t * 8, i * 9 + 4) - .5, w = S.calm ? 0 : (n(t * .45 - c.x * .8, 3) - .5) * .55, fl = 1 + .16 * a + .08 * b; c.ax *= Math.exp(-dt * 5); c.az *= Math.exp(-dt * 5);
      c.lx = c.ax + w + .10 * (n(t * 1.1, i * 5 + 2) - .5); c.lz = c.az + w * .4; const size = Math.max(0, c.k) * (1 + .10 * a + .42 * c.flare), p = Math.max(0, c.k) * fl * (1 + 1.1 * c.flare); U.F.value[i].set(c.x + c.lx * .02, c.pool + .014 + c.fh * .42 * Math.min(1.3, size), c.z + c.lz * .02, p); const e = lit ? 1 : c.out === undefined ? 0 : Math.exp(-(t - c.out) * 1.5); U.B.value[i].set(c.lx, c.lz, size, e); U.E.value[i] = p; sum += p;
    } U.sum.value = sum; S.haze.material.opacity = sum * .0135;
    for (const r of U.rings.value) { r.z += dt; r.w *= Math.exp(-dt * .9) } for (const q of S.smoke) if (q.visible) { const a = q.material.uniforms.a; a.value += dt; if (a.value > 3.4) q.visible = false }
    /* the mirror in the water */
    S.gl.setRenderTarget(S.rt); S.gl.render(S.mir, S.cam); S.gl.setRenderTarget(null);
  }
  return { K, YOU, build, size, tap, frame };
})();
