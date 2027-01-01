/* The stop with the verse of the day, between Tennessee and the headset: you fly into thick clouds, they part to all sides, and the verse stands in the light behind them.
   It is one layer over the 3D trip: a bright sky (one picture-wide square) and 18 clouds from img/puffs.webp, moved by the graphics chip.
   d: where you are. -1 is the stop before, 0 is the verse, 1 is the stop after it. */
function opening(w) {
  const K = (a, b, x) => soft(seg(x, a, b)), T0 = w.tex.puffs, u = { m: { value: T0 }, t: w.S.t, R: { value: new T.Vector2(1, 1) }, B: { value: new T.Vector4(0, 0, 1, 1) }, sz: { value: 1 }, o: { value: 0 }, g: { value: 0 }, a: { value: 0 }, l: { value: 0 }, q: { value: 0 }, d: { value: 0 }, n: { value: 0 } };
  const PX = 'uniform vec2 R;vec4 px(vec2 p){return vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);}';

  /* the light: dark at the top and the bottom like the night around it, bright in the middle, with slow rays. Going on, you fly through it: it opens from the middle (n). B is the opening: its middle and half its size, in pixels */
  const sky = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: NOISE + `varying vec2 v;uniform vec2 R;uniform vec4 B;uniform float l,q,t,d,n;vec3 h(float r,float g,float b){return vec3(r,g,b)/255.;}
    void main(){vec2 p=vec2(v.x,1.-v.y)*R,c=p-B.xy;float y=c.y<0.?-c.y/max(B.y,1.):c.y/max(R.y-B.y,1.);vec3 M=h(255.,246.,223.),o=c.y<0.?mix(mix(M,h(243.,230.,200.),min(y/.31,1.)),mix(h(143.,160.,196.),h(34.,55.,107.),clamp((y-.62)/.38,0.,1.)),smoothstep(.31,.62,y)):mix(mix(M,h(246.,228.,188.),min(y/.375,1.)),mix(h(140.,147.,180.),h(22.,38.,78.),clamp((y-.67)/.33,0.,1.)),smoothstep(.375,.67,y));
    float e=length(c/(B.zw*vec2(1.25,1.45)));o=mix(o,h(255.,249.,230.),smoothstep(1.15,.35,e));
    float a=degrees(atan(c.x,-c.y))+d*14.+t*.5,k=mod(a,22.5),r=length(c)/R.y;o=mix(o,h(255.,226.,160.),smoothstep(7.,11.,k)*smoothstep(15.,11.,k)*.5*.55*q*smoothstep(.10,.16,r)*smoothstep(.64,.14,r));
    o+=(h1(gl_FragCoord.xy)-.5)/170.;float z=length(c)/R.y+(n2(vec2(a*.06,2.))-.5)*.05,i=smoothstep(n-.30,n,z);o=mix(o,h(255.,214.,130.),n>0.?smoothstep(.85,.1,i)*.7:0.);gl_FragColor=vec4(o,l*i);}` }));
  sky.frustumCulled = false; sky.renderOrder = 150;

  /* x, y: where it rests, seen from the middle of the opening (1 is its edge), size, which of the four clouds, layer (0 is behind and bright, 2 is in front and dark), mirrored */
  const C = [[-.9, -1.1, 1.2, 0, 0, 0], [.95, -1.06, 1.25, 1, 0, 1], [-1, 1.12, 1.3, 2, 0, 1], [.9, 1.1, 1.3, 3, 0, 0], [0, 1.2, 1.3, 1, 0, 0], [0, -1.2, 1.2, 2, 0, 0],
    [-.75, -1.3, 1.35, 3, 1, 1], [.7, -1.32, 1.4, 2, 1, 0], [0, -1.42, 1.35, 1, 1, 0], [-.85, 1.34, 1.4, 1, 1, 0], [.85, 1.32, 1.45, 0, 1, 1], [0, 1.44, 1.4, 3, 1, 1],
    [-.8, -1.62, 1.6, 0, 2, 0], [.75, -1.66, 1.6, 1, 2, 1], [0, -1.74, 1.6, 3, 2, 0], [-.7, 1.64, 1.6, 2, 2, 1], [.75, 1.62, 1.6, 0, 2, 0], [0, 1.78, 1.7, 1, 2, 0]];
  const g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1), A = new Float32Array(C.length * 4), E = new Float32Array(C.length * 2); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv);
  C.forEach((c, i) => { A.set(c.slice(0, 4), i * 4); E.set([c[4], c[5] ? -1 : 1], i * 2) }); g.setAttribute('c', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('e', new T.InstancedBufferAttribute(E, 2)); g.instanceCount = C.length;
  /* o: how far they have parted (0 they cover everything, 1 the opening stands). g: how far they have flown past you */
  const puffs = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: PX + `attribute vec4 c;attribute vec2 e;uniform vec4 B;uniform float sz,o,g,t;varying vec2 v;varying float L;void main(){float f=1.+(e.x+1.)*.14*o,s=sz*c.z*(1.25+(1.-o)*.75)*(1.+g*(.9+e.x*.35)),k=.16+.84*o;
    vec2 m=vec2(c.x*B.z*(.45+.6*o)*f,sign(c.y)*(B.w+(abs(c.y)-1.)*R.y*.26+34.)*k)*(1.+g*(1.7+e.x*.5))+vec2(sin(t*.11+c.w*2.+e.x)*7.,cos(t*.09+c.w+c.x*3.)*4.);
    float x=mod(c.w,2.),y=floor(c.w*.5+.01);v=(uv*.985+.0075+vec2(x,1.-y))*.5;L=e.x;gl_Position=px(B.xy+m+vec2(position.x*e.y,-position.y-.06)*s);}`,
    fragmentShader: `uniform sampler2D m;uniform float a;varying vec2 v;varying float L;void main(){vec4 k=texture2D(m,v);float w=k.a*a;if(w<.004)discard;vec3 o=L<.5?vec3(178.,176.,186.)+vec3(52.,42.,20.)*k.r+vec3(40.,34.,12.)*k.g*k.g:L<1.5?vec3(74.,92.,138.)+vec3(66.,62.,58.)*k.r+vec3(170.,130.,60.)*k.g*k.g:vec3(22.,36.,74.)+vec3(44.,54.,76.)*k.r+vec3(190.,142.,62.)*k.g*k.g;gl_FragColor=vec4(min(o/255.,1.),w);}` }));
  puffs.frustumCulled = false; puffs.renderOrder = 151; [sky, puffs].forEach(m => { m.layers.enable(1); m.visible = false; w.scene.add(m) });

  /* box: the words, in pixels (top, bottom). The clouds leave exactly that much room */
  const me = { full: false, box(y0, y1) { u.R.value.set(w.W, w.H); const wide = w.W > w.H, size = wide ? Math.max(w.H * .8, Math.min(w.H * .93, w.W * .52)) : w.W; y0 -= Math.max(0, w.H < 500 ? size - 335 : wide ? 0 : (w.W - 430) * .2) /* on a phone held sideways and on a tablet the clouds are big for so few lines, so they move up */; const h = Math.max(60, (y1 - y0) / 2); u.B.value.set(w.W / 2, (y0 + y1) / 2, wide ? Math.min(w.W / 2, Math.max(w.W * .36, 300)) : w.W / 2, h); u.sz.value = size },
    move(d, alone) {
      const on = d > -.86 && d < .62; sky.visible = puffs.visible = on; me.full = false; if (!on) { w.cam.layers.mask = 3; return }
      const come = K(-.86, -.46, d), go = Math.pow(seg(d, .02, .60), 1.35); u.d.value = d; u.o.value = K(-.50, -.05, d); u.g.value = d < 0 ? 1 - Math.pow(come, .8) : go; u.a.value = d < 0 ? K(-.86, -.58, d) : 1 - K(.20, .60, d);
      u.l.value = d < 0 ? K(-.62, -.48, d) : 1 - K(.34, .50, d); u.n.value = d > .06 ? 1.15 * Math.pow(seg(d, .06, .46), 1.5) : 0; u.q.value = clamp(1 - Math.abs(d) * 1.25); sky.visible = u.l.value > .002; me.full = alone && u.l.value > .998 && !u.n.value; w.cam.layers.mask = me.full ? 2 : 3;      // behind a closed sky nothing else has to be drawn
    } };
  return me;
}
/* the stops of the page on the road of the trip: the clouds hang over the middle of the way from Tennessee (1) to the headset (2) */
const onRoad = (s, k) => k < 0 ? s : s <= k - 1 ? s : s < k + 1 ? k - 1 + (s - k + 1) / 2 : s - 1;
