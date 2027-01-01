/* The flight home. The picture you leave is kept as a flat image (a) and taken away by one shader, while the real 3D planet flies in under it: about a second and a half. */
function cover(w) {
  const u = { a: { value: null }, p: { value: 0 }, t: w.S.t, R: { value: new T.Vector2(1, 1) }, q: { value: new T.Vector2() }, r: { value: 30 }, o: { value: new T.Vector2() } };
  const HEAD = NOISE + `varying vec2 v;uniform sampler2D a;uniform float p,t,r;uniform vec2 R,q,o;const vec3 G=vec3(.93,.77,.42);
    float fb(vec2 x){return n2(x)*.5+n2(x*2.1+7.)*.27+n2(x*4.3+3.)*.15+n2(x*8.7+1.)*.08;}vec3 pic(vec2 x){return texture2D(a,clamp(x/R,0.,1.)).rgb;}float ss(float a,float b,float x){return smoothstep(a,b,x);}bool inn(vec2 x){return x.x>=0.&&x.y>=0.&&x.x<=R.x&&x.y<=R.y;}`;
  const FX = {
    /* 1 gold dust, for the quick jumps to a section */
    1: `float D=length(R),d=length(x-q)/D,n=fb(x/34.)*.72+n2(x/2.6)*.28,f=n*.34+d*.80,E=p*1.95-.10,e=f-E;vec3 C=pic(x+vec2(0.,-30.*ss(.20,0.,e)));C=mix(C,C+G*.55,ss(.16,0.,e));C=mix(C,vec3(1.,.90,.62),ss(.030,0.,e));float A=ss(-.006,.006,e);
     float g=0.;for(float i=0.;i<3.;i++){vec2 y=x-vec2(sin(x.y*.016+t*2.+i)*12.,p*(190.+i*120.));float l=E-(n2(y/34.)*.72+.14)*.34-d*.80;vec2 k=y/(2.6+i*1.9)+i*17.,c=floor(k);float h=h1(c);g=max(g,step(.72+l*.62,h)*ss(.5,.12,length(fract(k)-.5))*(.55+.45*sin(h*90.+t*14.))*step(0.,l)*ss(.46,.0,l));}
     if(A<.5){C=mix(G,vec3(1.,.95,.8),.45);A=max(g,A);}gl_FragColor=vec4(C,A*ss(1.,.86,p));`,
    /* 3 the planet on the button grows into the real one */
    3: `vec2 y=x-o-vec2(0.,r*.16);float d=length(y),e=ss(r*1.42,r*1.42+40.+r*.5,d),P=p*p;vec2 k=(x-o)*(1.-.30*P)+o;vec3 C=pic(k)*(1.-.55*ss(0.,.5,p));float rg=exp(-pow((d-r*1.5)/(7.+r*.06),2.));C=mix(C,G,rg*.55);gl_FragColor=vec4(C,max(e*ss(.66,.26,p),rg*.5*ss(.9,.5,p)*ss(0.,.1,p)));`,
    /* 4 a ring of light runs out from the button, and behind it you are home */
    4: `float L=length(max(q,R-q))*1.15,f=L*(1.-pow(1.-p,1.8)),W=20.+f*.045,d=length(x-q),k=(d-f)/W,g=exp(-k*k);vec2 n=(x-q)/max(d,1.);vec3 C=pic(x-n*(sin(k*2.4)*exp(-k*k*.35))*52.);float A=ss(-.3,.3,k),sp=.5+.5*sin(atan(n.y,n.x)*26.+d*.03);C=mix(C,vec3(1.,.93,.72),g*.92);C+=G*exp(-k*k*.12)*.30*sp;
     float b=0.;for(float i=1.;i<4.;i++){float h=(d-f*(1.-i*.17))/(W*.42);b=max(b,exp(-h*h)*(.62-.15*i));}gl_FragColor=vec4(mix(vec3(1.,.90,.66),C,A),max(A,max(g,b*(1.-p)*ss(0.,.15,p))));`,
    /* 11 both: the ring of light opens the sky, and the planet rises out of the button */
    11: `float L=length(max(q,R-q))*1.15,f=max(L*(1.-pow(1.-p,2.1)),r*1.7),W=20.+f*.045,d=length(x-q),k=(d-f)/W,g=exp(-k*k);vec2 n=(x-q)/max(d,1.);vec3 C=pic(x-n*(sin(k*2.4)*exp(-k*k*.35))*52.);float A=ss(-.3,.3,k),sp=.5+.5*sin(atan(n.y,n.x)*26.+d*.03);C=mix(C,vec3(1.,.93,.72),g*.92);C+=G*exp(-k*k*.12)*.30*sp;
     float b=0.;for(float i=1.;i<4.;i++){float h=(d-f*(1.-i*.17))/(W*.42);b=max(b,exp(-h*h)*(.62-.15*i));}vec2 y=x-o;float e=length(y),hl=exp(-max(e-r,0.)/(r*.30+8.))*ss(r*.93,r*1.02,e)*ss(1.,.55,p)*.62;float B=max(g,b*(1.-p)*ss(0.,.15,p));gl_FragColor=vec4(mix(vec3(1.,.90,.66),C,A),max(A,max(B,hl)));`
  };
  const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: HEAD + `void main(){vec2 x=v*R;${FX[1]}}` }));
  m.frustumCulled = false; m.renderOrder = 200; m.visible = false; m.u = u; w.scene.add(m); let now = 1, air = null; w.scene.traverse(q => { if (q.material && q.material.uniforms && q.material.uniforms.cp) air = q });
  m.use = n => { if (n === now) return; now = n; m.material.fragmentShader = HEAD + `void main(){vec2 x=v*R;${FX[n]}}`; m.material.needsUpdate = true };
  m.set = (j, w) => { m.use(j.fx); u.R.value.set(w.W, w.H); u.q.value.set(j.x, w.H - j.y) };
  /* how the camera comes home: D times as far away as it ends, az: turned round the planet, el: from above, ro: rolled */
  const Y = V(0, 1, 0), X1 = V(1, 0, 0), IN = { 1: p => ({ D: mix(.42, 1, out(p, 3)), az: mix(-1.5, 0, out(p, 3)) }), 4: p => ({ D: mix(1.5, 1, out(p, 3)), az: mix(4.4, 0, out(p, 3)) }) };
  m.move = (j, w, cv) => {
    const p = j.t, h = w.home, f = (w.H / 2) / Math.tan(16 * rad); u.p.value = p; let R1 = w.F.R, oo = h.o;
    if (j.b === 0) {
      let D = 1, az = 0, el = 0, ro = 0, o = h.o; if (j.fx === 3 || j.fx === 11) { const e = io(p, 2.3), R = Math.exp(mix(Math.log(Math.max(8, j.r)), Math.log(w.F.R), e)), a = Math.sin(e * Math.PI) * .07; D = Math.sqrt((f / R) ** 2 + 1) / w.dF; o = [mix(j.x - w.W / 2, h.o[0], e), mix(j.y - w.H / 2, h.o[1], e) - a * w.H]; az = -PI2 * (1 - e) * 1.0; R1 = R; oo = o } else ({ D = 1, az = 0, el = 0, ro = 0 } = IN[j.fx](p));
      const P = h.p.clone().multiplyScalar(D); if (el) P.applyAxisAngle(X1, -el); if (az) P.applyAxisAngle(Y, az); w.fly({ p: P, l: h.l, fov: h.fov, o, up: ro ? V(Math.sin(ro), Math.cos(ro), 0).applyAxisAngle(Y, az) : null }); if (air) air.material.uniforms.cp.value.copy(w.cam.position).sub(air.parent.position).divideScalar(air.parent.scale.x);
    } else { const c = w.cam, k = 1 - .22 * (1 - out(p, 3)); c.zoom = k; c.updateProjectionMatrix(); c.zoom = 1 }
    u.r.value = R1; u.o.value.set(w.W / 2 + oo[0], w.H / 2 - oo[1]);
  };
  return m;
}
