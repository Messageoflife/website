/* A tap on the church's address flies on from Tennessee, over the real streets of Murfreesboro, down to the church, and then Google Maps opens.
   The whole screen is the link to Google Maps on the way down, so a tap anywhere opens it right away. Without 3D, with reduced motion, without signal, or while
   map.json is still on its way, the address is a plain link and nothing here runs. Where the church stands is `spot` in church.js; empty, there is no flight.
   map.json: real streets and interstates (US Geological Survey, public domain). Lengths in it are km east and north of the middle of town. */
window.MAP = (() => {
  const BACK = window.BACK || { step() {}, done() {}, stay() {} };      // back.js
  const MS = 3000, HOLD = 350, RISE = 1150, EARTH = 6371, LAT0 = 35.8456, LNG0 = -86.3903, D2R = Math.PI / 180, $ = s => document.querySelector(s), root = document.documentElement, body = document.body, L = k => WORDS[k][root.lang === 'es' ? 0 : 1];
  const at0 = CHURCH.spot && CHURCH.spot.street === CHURCH.street && CHURCH.spot.at || [], spot = at0.length === 2 ? [(at0[1] - LNG0) * D2R * Math.cos(LAT0 * D2R) * EARTH, (at0[0] - LAT0) * D2R * EARTH] : null, STREET = (CHURCH.street || '').replace(/^\s*\d+\S*\s+/, '');
  /* An iPhone opens another app only within about half a second of a tap. Google Maps would come as a page in the browser after the flight; Apple Maps has an address of its own (maps:)
     that may also be opened later, without a tap. So the flight ends in Apple Maps on iPhone and iPad and in Google Maps everywhere else, and a link to Google Maps stays there */
  const APPLE = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, GOAL = APPLE ? LINKS.apple : LINKS.directions;
  let data = null, asked = false, none = !spot, scene = null, X = null, on = null, box = null;

  /* ---------- the lines of map.json: first point, then steps ---------- */
  const lines = (str, ux, uy) => str.split('|').map(l => { let x = 0, y = 0; return l.split(' ').map(q => { const [a, b] = q.split(',').map(Number); x += a; y += b; return [x * ux, y * uy] }) });
  function read(j) {
    const U = .005, cx = Math.cos(LAT0 * D2R) * EARTH * D2R, cy = EARTH * D2R;
    const wide = (s, k) => lines(s, k, k).map(l => l.map(([a, b]) => [(a - LNG0) * cx, (b - LAT0) * cy])); data = [[0, lines(j.road0, U, U)], [1, lines(j.road1, U, U)], [2, lines(j.road2, U, U)], [3, lines(j.river, U, U)], [4, wide(j.state, .01)], [5, wide(j.main, .01)]]; data.lights = wide(j.lights, .005)[0]; data.street = j.street;
  }

  /* ---------- what is drawn, built once and kept in the scene of the page ---------- */
  function build(w, P) {
    X = null; if (!data) return; scene = w.scene; AX = V(1, 0, 0); AY = V(0, 1, 0); Q = new T.Quaternion(); const R = seeded(5), seg4 = [], k4 = [], lamp = [], lk = [];
    /* the church's own street: the nearest line, drawn brighter */
    let own = null, best = .25; data.forEach(([c, ls]) => c && c < 3 && ls.forEach(l => { for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], dx = b[0] - a[0], dy = b[1] - a[1], f = clamp(((spot[0] - a[0]) * dx + (spot[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)), d = Math.hypot(a[0] + dx * f - spot[0], a[1] + dy * f - spot[1]) + (c === 2 ? .12 : 0); if (d < best) { best = d; own = { l, x: a[0] + dx * f, y: a[1] + dy * f, a: Math.atan2(dy, dx) } } } })); if (!own) return void (none = true);      // no street near the spot: a wrong place, no flight
    if (STREET.toLowerCase() !== (data.street || '').toLowerCase()) own = null;      // map.json knows the name of one street only
    data.forEach(([c, ls]) => ls.forEach(l => { let len = R() * 9; for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]]; seg4.push(a[0], a[1], b[0], b[1]); k4.push(c, len, own && l === own.l ? 1 : 0, R()); len += Math.hypot(b[0] - a[0], b[1] - a[1]) } if (c < 3) [l[0], l[l.length - 1]].forEach(p => { lamp.push(p[0], p[1], 0); lk.push(c === 2 ? .7 + R() : 1.1 + R(), R(), 0) }) })); data.lights.forEach(p => { lamp.push(p[0], p[1], 0); lk.push(.7 + R() * R() * 1.5, R(), 1) });

    /* G: the place under the middle of the picture (km). S: how many units a km is. O: where that place is in the scene. px: pixels for one km */
    const u = { G: { value: new T.Vector2() }, S: { value: 1 }, O: { value: P.town.clone() }, px: { value: 1 }, R: { value: w.r.getDrawingBufferSize(new T.Vector2()) }, dp: { value: 1 }, far: { value: 7 }, a: { value: 0 }, t: w.S.t, C: { value: new T.Vector2(...spot) }, near: { value: 0 }, M: { value: new T.Vector2() } }, MAX = w.r.capabilities.isWebGL2 || w.r.extensions.get('EXT_blend_minmax') ? { blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor } : { blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor };
    const AT = `uniform vec2 G;uniform float S,px,dp,far,a,t;uniform vec3 O;uniform vec2 R;vec3 at(vec2 k){vec2 d=k-G;return O+vec3(d.x,-dot(d,d)/12742.,-d.y)*S;}float fin(float x,float y,float v){return smoothstep(x,y,v);}`;
    /* the ground: night over fields and town, with a grain that stays the same size however close you are, so that you feel the speed */
    const ground = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: Object.assign({}, u, { a: { value: 0 } }), transparent: true, depthWrite: false, toneMapped: false, vertexShader: AT + 'varying vec2 k;varying vec3 W;void main(){vec3 p=O+vec3(position.x,0.,position.z)*90.-vec3(0.,.004,0.);W=p;k=G+vec2(p.x-O.x,O.z-p.z)/S;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader: NOISE + `varying vec2 k;varying vec3 W;uniform vec2 C;uniform vec3 O;uniform float a,px,near,S;
      float f2(vec2 p){return n2(p)*.6+n2(p*2.3+5.)*.4;}void main(){float l=log2(max(px/90.,1e-6)),f=fract(l),q=exp2(floor(l));float n=mix(f2(k*q+floor(l)*7.),f2(k*q*2.+floor(l)*7.+7.),f);
      vec3 o=mix(vec3(.030,.052,.120),vec3(.072,.112,.235),n);float d=length(k-C)*S,city=exp(-dot(k-vec2(-1.5,.4),k-vec2(-1.5,.4))/34.);o+=vec3(.34,.20,.06)*city*(1.-near*.72)*(.35+.65*n);o+=vec3(.50,.31,.10)*exp(-d*d/1.1)*near;
      float r=length(W.xz-O.xz);gl_FragColor=vec4(o*mix(1.,.55,smoothstep(1.5,7.,r)),a*smoothstep(44.,14.,r));}` })); ground.renderOrder = 6;
    /* roads and river. Each piece is a flat strip, as wide as it should look in pixels, with a soft edge of light */
    const g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('s', new T.InstancedBufferAttribute(new Float32Array(seg4), 4)); g.setAttribute('k', new T.InstancedBufferAttribute(new Float32Array(k4), 4)); g.instanceCount = k4.length / 4;
    const road = new T.Mesh(g, new T.ShaderMaterial(Object.assign({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, vertexShader: AT + `attribute vec4 s,k;varying vec2 e;varying vec4 c;varying vec3 h;
      void main(){vec4 A=viewMatrix*vec4(at(s.xy),1.),B=viewMatrix*vec4(at(s.zw),1.);float n=-.25,z=log2(px);h=vec3(0.);c=vec4(0.);e=vec2(0.);if(A.z>n&&B.z>n){gl_Position=vec4(2.,2.,2.,1.);return;}
      float len=length(s.zw-s.xy),la=0.,lb=len;if(A.z>n){float f=(n-A.z)/(B.z-A.z);A=mix(A,B,f);la=len*f;}else if(B.z>n){float f=(n-A.z)/(B.z-A.z);B=mix(A,B,f);lb=len*f;}
      float w,g;vec3 C;if(k.x<.5){w=mix(.9,3.1,fin(3.,8.,z));g=fin(-.2,1.6,z);C=vec3(1.,.88,.60);}else if(k.x<1.5){w=mix(.6,2.1,fin(4.,8.,z));g=fin(1.2,3.2,z)*.86;C=vec3(.98,.74,.36);}else if(k.x<2.5){w=mix(.42,1.15,fin(5.,8.,z));g=fin(3.2,5.4,z)*mix(.50,.70,fin(6.,8.,z));C=vec3(.86,.58,.24);}
      else if(k.x<3.5){w=mix(.8,5.,fin(3.,8.,z));g=fin(2.,4.,z)*.62;C=vec3(.20,.42,.92);}else if(k.x<4.5){w=.95;g=fin(-2.5,-1.,z)*(1.-fin(2.2,3.6,z))*.95;C=vec3(1.,.86,.56);}else{w=.6;g=fin(-1.9,-.3,z)*(1.-fin(2.,3.6,z))*.55;C=vec3(.95,.68,.30);}
      if(k.z>.5){w=max(w,mix(.6,3.6,fin(5.5,8.,z)));C=mix(C,vec3(1.,.93,.72),fin(5.,8.,z));g=max(g,fin(4.5,6.5,z));}
      vec4 p=projectionMatrix*A,q=projectionMatrix*B;vec2 P=p.xy/p.w*R*.5,Q=q.xy/q.w*R*.5,d=Q-P;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);float y=position.x+.5,dist=mix(-A.z,-B.z,y),per=clamp(far/dist,.45,2.2),H=(w*per+mix(1.5,7.,fin(4.,8.,z)))*dp;
      vec4 m=mix(p,q,y);m.xy+=(vec2(-d.y,d.x)*position.y*2.*H+d*(y*2.-1.)*w*.5*dp)/(R*.5)*m.w;gl_Position=m;e=vec2(position.y*2.*H/dp,w*per);c=vec4(C,g*a*smoothstep(.3,1.4,dist));h=vec3(k.y+mix(la,lb,y),k.x<1.5?fin(6.2,7.6,z):0.,k.x);}`,
      fragmentShader: `uniform float t;varying vec2 e;varying vec4 c;varying vec3 h;void main(){float d=abs(e.x),k=1.-smoothstep(e.y*.5-.5,e.y*.5+.6,d),g=exp(-d*d/(e.y*e.y*.9+5.))*.26,x=fract(h.x*1.7-t*.42),m=smoothstep(.90,.985,x)*smoothstep(1.,.992,x)*h.y;gl_FragColor=vec4((c.rgb*(k*.86+g)+vec3(1.,.97,.86)*m*(k+g))*c.a,0.);}` }, MAX))); road.frustumCulled = false; road.renderOrder = 7;
    /* lights of the town */
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(lamp, 3)); lg.setAttribute('k', new T.Float32BufferAttribute(lk, 3));
    const lamps = new T.Points(lg, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, vertexShader: AT + 'attribute vec3 k;varying float b;void main(){vec4 m=viewMatrix*vec4(at(position.xy),1.);float z=log2(px);b=(k.z>.5?fin(-2.2,-.6,z)*(1.-fin(2.6,4.4,z))*.9:fin(1.5,4.,z)*mix(.30,.85,fin(4.,7.,z)))*a*(.72+.28*sin(t*(1.+k.y*2.)+k.y*50.))*smoothstep(.4,1.6,-m.z);gl_Position=b<.004?vec4(2.,2.,2.,1.):projectionMatrix*m;gl_PointSize=min(k.x*(k.z>.5?mix(2.,3.4,fin(-1.,3.,z)):mix(1.5,5.2,fin(3.,8.,z)))*clamp(far/-m.z,.4,2.)*dp,26.*dp);}', fragmentShader: 'varying float b;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.78,.42)*b*(exp(-r*r*5.)*.55+smoothstep(.34,.10,r)),1.);}' })); lamps.frustumCulled = false; lamps.renderOrder = 8;
    /* rings of light run out from the church */
    const ring = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: Object.assign({ r: { value: 0 } }, u), transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float r,t;varying vec2 v;void main(){float d=length(v),o=0.;for(float i=0.;i<2.;i++){float x=fract(t*.38+i*.5),y=(d-x)/.022;o+=exp(-y*y)*(1.-x)*(1.-x)*smoothstep(.02,.16,x);}o+=exp(-pow((d-.10)/.012,2.))*.8;gl_FragColor=vec4(vec3(1.,.82,.45)*o*r,1.);}' })); ring.renderOrder = 9;
    /* the street's name, lying beside it */
    let name = null; if (STREET && own) { name = w.words(STREET, { font: root.lang === 'es' ? 'Alegreya' : 'Alegreya Sans', color: '#FFF3D2', order: 10, px: 72 }); const q = new T.Group(); w.scene.remove(name); name.rotation.x = -Math.PI / 2; q.add(name); let an = own.a; if (Math.cos(an) < 0) an += Math.PI; q.rotation.y = an; name.hold = q; name.road = own; w.scene.add(q) }
    X = { u, all: [ground, road, lamps, ring, ...(name ? [name.hold] : [])], ground, road, lamps, ring, name }; X.all.slice(0, 4).forEach(m => w.scene.add(m)); ground.frustumCulled = false; show(true); setTimeout(() => show(!!on), 0);
  }
  let AX, AY, Q; const show = k => X && X.all.forEach(m => m.visible = k);

  /* ---------- the way down ----------
     e: 0 the picture of the stop, 1 over the church. Every moment makes the land larger by the same share, so the speed feels even; it starts softly and lands softly */
  const A1 = .20, B1 = .46, AREA = A1 / 2 + (B1 - A1) + (1 - B1) / 3, ease = p => (p < A1 ? p * p / (2 * A1) : p < B1 ? A1 / 2 + p - A1 : A1 / 2 + B1 - A1 + (1 - B1) / 3 * (1 - ((1 - p) / (1 - B1)) ** 3)) / AREA;
  function frame(w, P, p) {
    if (scene !== w.scene || !X) return; show(true); const e = ease(p), K = (a, b) => soft(seg(e, a, b)), wide = w.wide, H = w.H, W = w.W, c = w.cam, UNIT = EARTH / P.KT, f = H / 2 / Math.tan(20 * rad), v = c.position.clone().sub(P.aim), dist = v.length();
    /* how many km the camera is from the place it looks at; the last one keeps about a kilometre of streets across a phone */
    const D0 = dist * UNIT, D1 = 1.5 * f / Math.min(W, 620), D = Math.exp(mix(Math.log(D0), Math.log(D1), e)), S = dist / D, G = new T.Vector2(mix(0, spot[0], K(.16, .74)), mix(0, spot[1], K(.16, .74))), C = new T.Vector2(mix(0, spot[0], K(.05, .30)), mix(0, spot[1], K(.05, .30))), O = P.town;
    const q0 = Math.atan2(v.y, Math.hypot(v.x, v.z)), y0 = Math.atan2(v.x, v.z), pitch = mix(mix(q0, 66 * rad, K(.04, .46)), 47 * rad, K(.60, 1)), yaw = y0 + mix(-26 * rad * K(0, .55), 20 * rad, K(.45, 1)), top = 96, foot = Math.min(250, H * .36), mid = wide && H < 560 ? [W * .22, 0] : [0, (top + H - foot) / 2 - H / 2 + 26], a0 = w.aside(1), k = K(0, .42);
    const aim = P.aim.clone().lerp(O.clone().add(V(0, .16, 0)), k), eye = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(dist).add(aim); w.fly({ p: eye, l: aim, fov: 40, o: [mix(a0[0], mid[0], k), mix(a0[1], mid[1], k)] });
    /* the planet grows around the place you look at */
    const kw = S * EARTH, pw = P.place(G.x / EARTH, G.y / EARTH).multiplyScalar(-kw).add(O), one = V(kw, kw, kw), px = S * f / dist, big = S * UNIT, u = P.u, w0 = P.world, far = 1 - soft(seg(Math.log2(big), 1.6, 4.2));
    u.E.value.compose(pw, new T.Quaternion(), one); w0.group.position.copy(pw); w0.group.scale.setScalar(kw); w0.air.u.cp.value.copy(c.position).sub(pw).divideScalar(kw); w0.air.u.i.value *= 1 - soft(seg(Math.log2(big), .1, 1.4)); w0.air.visible = w0.air.u.i.value > .003;
    u.gt.value *= mix(1, 1.9, seg(Math.log2(big), .3, 2.5)) * (1 - soft(seg(Math.log2(big), 2.6, 5.4))); P.mu.a.value *= far; P.mu.b.value *= far; P.map.visible = far > .003; u.dp.value = P.mu.dp.value; w0.core.visible = big < 24;
    /* the cross goes from the town to the church and stays as tall on the screen as it was, a little smaller at the end */
    const at = V((C.x - G.x) * S, 0, -(C.y - G.y) * S).add(O), sz = mix(1, .62, K(.35, 1)), x = w0.cross; x.visible = true; x.shade.visible = false; x.position.copy(at).sub(pw).divideScalar(kw); x.scale.setScalar(P.BIG * P.KT / kw * sz);
    /* and it keeps facing you, leaning back as you come over it */
    x.quaternion.premultiply(Q.setFromAxisAngle(AX, -(pitch - q0) * .62)).premultiply(Q.setFromAxisAngle(AY, yaw - y0)); P.glow.position.copy(at); P.glow.visible = true; P.glow.material.opacity = .30 + .10 * K(.8, 1); P.shaft.position.copy(at); P.shaft.visible = true; P.shaft.scale.set(sz, 1, sz); P.shaft.u.i.value = mix(P.shaft.u.i.value, .62, K(.6, 1));
    const m = X.u; m.G.value.copy(G); m.S.value = S; m.O.value.copy(O); m.px.value = px; m.dp.value = w.r.getPixelRatio(); m.R.value.set(W * m.dp.value, H * m.dp.value); m.far.value = dist; m.a.value = soft(seg(e, .02, .10)); m.near.value = K(.55, 1); X.ground.material.uniforms.a.value = soft(seg(Math.log2(big), 1.0, 3.2));
    X.ring.position.copy(at).y += .004; X.ring.scale.setScalar(2.3); X.ring.material.uniforms.r.value = K(.80, 1) * .9; X.ring.visible = e > .8;
    if (X.name) { const n = X.name, a = soft(seg(e, .86, 1)), h = .17; n.hold.visible = a > .01; n.material.opacity = a * .95; n.scale.set(h, h, h); const s = n.road, side = (spot[0] - s.x) * -Math.sin(s.a) + (spot[1] - s.y) * Math.cos(s.a) > 0 ? -1 : 1, off = .15 / S * side, E = (Math.cos(s.a) < 0 ? -1 : 1) * (.42 + n.w * h / 2) / S; n.hold.position.set((s.x - Math.sin(s.a) * off + Math.cos(s.a) * E - G.x) * S, .006, -(s.y + Math.cos(s.a) * off + Math.sin(s.a) * E - G.y) * S).add(O) }
    return D;
  }

  /* ---------- the words over it ---------- */
  function open() {
    box = document.createElement('div'); box.id = 'fly'; box.className = 'ui'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', L('directions'));
    const link = `href="${GOAL}" rel="noopener"`, one = CHURCH.street || CHURCH.city, two = CHURCH.street ? TOWN : '';
    box.innerHTML = `<a class="all" ${link} tabindex="-1" aria-hidden="true"></a><button type="button" class="shut">${ICON.close}<span class="sr">${pair('close')}</span></button><div class="low"><p class="names" aria-hidden="true"><b>Tennessee</b><b>${CHURCH.city}</b><b class="end">${one}<small>${two}</small></b></p><p class="sr">${one}, ${two}</p><a class="gold" ${link}><u></u>${ICON.visit}<b>${pair(APPLE ? 'openapple' : 'openmap')}</b></a><p class="say" role="status"><span>${pair('mapnow')}</span></p>${APPLE ? `<a class="or" href="${LINKS.directions}" rel="noopener">${pair('orgoogle')}</a>` : ''}</div>`;
    BACK.step('map', 'map', back); body.append(box); void box.offsetWidth; box.classList.add('on'); body.classList.add('fly-on'); $('#world').inert = true; box.querySelector('.gold').focus({ preventScroll: true });
    box.querySelector('.shut').onclick = e => { e.stopPropagation(); back() }; box.oncontextmenu = e => { if (e.target.closest('.all')) e.preventDefault() }; const t0 = performance.now(); let hand = -1e4; box.addEventListener('click', e => { const a = e.target.closest('a'), now = performance.now(); if (!a) return; if (now - t0 < 450 || e.isTrusted && now - hand < 800) return e.preventDefault(); if (e.isTrusted) hand = now; left(APPLE && !a.matches('.or')) });      // the second half of a double tap is not a wish to skip, and two quick taps open one map
  }
  const tell = k => { if (box) box.querySelector('.say').innerHTML = `<span>${pair(k)}</span>` };
  /* Google Maps has been asked for, by a tap or at the end of the flight. If this page is still here after a while, it says what to do.
     On a real iPhone the map came only after a tap on the button (in the private preview), so there it says so sooner; a page that loads gets its time */
  function left(app) { if (!on) return; on.sent = true; if (navigator.onLine === false) return tell('needsignal'); tell('mapgo'); clearTimeout(on.late); on.late = setTimeout(() => on && tell('mapnot'), app ? 1800 : 5000) }
  const clean = () => { if (!box) return; const q = box; box = null; BACK.done('map'); q.classList.remove('on'); q.inert = true; body.classList.remove('fly-on'); $('#world').inert = false; setTimeout(() => q.remove(), 320) };
  /* the end, back at the stop with the address */
  function done() { const o = on; if (!o) return; on = null; clearTimeout(o.late); clearTimeout(o.safe); clean(); show(false); PAGE.surface(); const a = $('[data-stop=visit] [data-f=address] a'); if (a) a.focus({ preventScroll: true }) }
  function back() { if (!on || on.dir < 0) return; on.dir = -1; clearTimeout(on.safe); clearTimeout(on.late); clean(); on.safe = setTimeout(done, RISE + 1500); if (on.sent && !APPLE) { window.stop(); BACK.stay() } }      // X also calls off a Google Maps that is still on its way
  function arrive() { const o = on; if (!o || o.sent || o.dir < 0) return; if (X) o.p = 1; box.classList.add('there'); const all = box.querySelector('.all'); if (all) all.remove(); box.querySelector('.gold').click() }

  const thin = () => !!(navigator.connection && navigator.connection.saveData), can = () => !!(!none && (X || !thin()) && PAGE.step && !PAGE.calm && !on && navigator.onLine !== false);
  function fly(a, o) {
    if (!can()) return false; const d = { p: 0, dir: 1, words: 1, wait: 0, n: 0, age: 0, sent: false,
      step(ms) { if (this.n++ < 2) ms = Math.min(ms, 17); this.age += ms; if (!X && this.dir > 0) { if (none || this.none || this.age > 2500) arrive() }      // the streets are still on their way: the words and the button are there already
        else if (this.dir < 0) { this.p -= ms / RISE; if (this.p <= 0) { this.p = 0; done() } } else if (this.p < 1) this.p = Math.min(1, this.p + ms / MS); else if (this.wait < HOLD && (this.wait += ms) >= HOLD) arrive(); this.words = 1 - Math.max(seg(this.p, 0, .07), this.dir > 0 ? seg(this.age, 0, 210) : 0); if (box) { const e = ease(this.p), k = e < .40 ? 0 : e < .76 ? 1 : 2; if (k !== this.k) { this.k = k; box.querySelectorAll('.names b').forEach((b, i) => b.classList.toggle('on', i === k)) } box.style.setProperty('--p', this.p.toFixed(4)) } },
      play(w, P) { frame(w, P, this.p) }, off() { const o = on; on = null; clearTimeout(o && o.safe); clearTimeout(o && o.late); clean() } };
    if (!PAGE.dive(d, o)) return false; on = d; open(); fetchIt();
    d.safe = setTimeout(() => { if (on === d && d.dir > 0 && !d.sent) arrive() }, MS + HOLD + 4000);      // whatever happens to the picture, the map opens
    return true;
  }

  /* ---------- who starts it: every link that shows the address. 'Directions' on a gold button and in the gold button's list opens Google Maps at once ---------- */
  const address = el => { const a = el && el.closest && el.closest('a[href]'); return a && a.href === new URL(LINKS.directions, location).href && !a.closest('#fly,.dial,.gold') ? a : null };
  function start(a) { if (!can()) return false; const o = window.MENU ? MENU.mid(a) : {}; if (window.MENU) MENU.shut(true); return fly(a, o) }
  /* a finger on a stop: an iPhone makes a click out of a touch only if it finds a link right there and nothing else changes in that moment. So the flight starts from the finger itself, when
     it leaves the address where it came down, and the whole row of the address counts, not only its letters. A swipe, a hold that selects the words, a finger that stops a gliding list and
     a key held down (a new tab) are not such a tap. Everything else, and the address inside a page that slides in, goes through the click: the guard against double taps in menu.js is there */
  const row = (el, x, y) => { const st = el && el.closest && el.closest('.stop.on'), q = st && st.querySelector('[data-f=address]'), r = q && q.parentElement.getBoundingClientRect(); return st && (address(el) || (r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom ? address(q.querySelector('a')) : null)) };
  let finger = null, rolled = -1e4; const at1 = e => e.changedTouches[0], glass = () => window.visualViewport ? visualViewport.scale : 1;
  addEventListener('scroll', e => { rolled = e.timeStamp; finger = null }, { capture: true, passive: true });
  addEventListener('touchstart', e => { const q = at1(e), a = !on && e.touches.length === 1 && e.timeStamp - rolled > 150 && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) && row(e.target, q.clientX, q.clientY); finger = a ? { a, x: q.clientX, y: q.clientY, t: e.timeStamp } : null }, { passive: true });
  const moved = e => { const q = at1(e); return Math.hypot(q.clientX - finger.x, q.clientY - finger.y) * glass() > 14 };
  addEventListener('touchmove', e => { if (finger && moved(e)) finger = null }, { passive: true }); addEventListener('touchcancel', () => { finger = null });
  addEventListener('touchend', e => { const f = finger, far = f && moved(e); finger = null; if (f && !far && e.timeStamp - f.t < 800 && getSelection().isCollapsed && start(f.a) && e.cancelable) e.preventDefault() }, { passive: false });
  /* a mouse, the keyboard, VoiceOver */
  document.addEventListener('click', e => {
    const a = address(e.target); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; if (on || start(a)) return e.preventDefault();
    if (window.MENU && navigator.onLine !== false) MENU.toast('mapgo');      // no flight: the link goes on by itself, and the page says so
  });
  addEventListener('keydown', e => { if (on && e.key === 'Escape') back(); else if (box && e.key === 'Tab') { const f = [...box.querySelectorAll('button,a.gold,a.or')], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus() } });
  /* gone to Google Maps: whoever comes back finds the page as it was */
  document.addEventListener('visibilitychange', () => { if (document.hidden && on && on.sent) done() }); addEventListener('pageshow', e => { if (e.persisted && on) done() });

  /* ---------- the streets are fetched after the page has come to rest, never before its words, and built while nothing moves ---------- */
  const make = () => { if (data && !X && !none && (on || PAGE.rest())) PAGE.extra(build) };
  const fetchIt = () => { if (asked || none || PAGE.calm || !PAGE.step) return; asked = true; fetch('map.json').then(r => { if (!r.ok) throw Error(r.status); return r.json() }).then(j => { read(j); on ? make() : setTimeout(make, 400) }).catch(e => { asked = false; if (on) on.none = true; console.info('The address stays a plain link:', e.message) }) };
  PAGE.on(e => { if (e === 'rest' && !X && !none && !thin()) setTimeout(data ? make : fetchIt, data ? 400 : 600) });
  return { fly, back, fetch: fetchIt, can, get ready() { return !!X }, get on() { return on }, at(p) { if (on) { on.p = p; on.step(0) } } };
})();
