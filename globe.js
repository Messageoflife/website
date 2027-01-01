/* The blue planet with the gold cross on the Home button. One small shader draws it live, so it stays sharp at every size.
   GLOBE.draw(canvas, turn) paints one picture: turn 0 = the Americas in front, 1 = once around. It answers false while it can't paint (still loading, or no 3D):
   the canvas then keeps the still picture that site.css puts behind it. The window hears 'globe' when that changes: the planet is ready, or the phone took the drawing away, or gave it back. */
const GLOBE = (() => {
  const FS = `precision highp float;
uniform vec2 R; uniform float a, spin; uniform sampler2D M;
#define PI 3.14159265
#define TILT .5
const vec3 SEA=vec3(.03446,.13810,.43194), LAND=vec3(.87605,.66237,.24730), COAST=vec3(.35624,.19045,.02073), CROSS=vec3(.95094,.89726,.76199), EDGE=vec3(.88134,.67706,.26591), AIR=vec3(.37685,.59506,1.);
mat2 rot(float t){ float c=cos(t), s=sin(t); return mat2(c,-s,s,c); }
/* a photo studio: a big soft lamp at the upper left, a strip on the right, a dark floor with a warm edge */
vec3 env(vec3 d, float r){
  vec3 c = mix(vec3(.16,.14,.15), vec3(.62,.62,.66), smoothstep(-.75-r,.95,d.y));
  c += vec3(.98,.95,.88)*smoothstep(.50-r*1.3,.98+r*.25,dot(d,normalize(vec3(-.52,.62,.58))));
  c += vec3(.34,.36,.42)*smoothstep(.72-r*.9,.97+r*.2,dot(d,normalize(vec3(.90,.22,.30))));
  c += vec3(.26,.21,.15)*smoothstep(.45-r*.6,1.,dot(d,normalize(vec3(.1,-.95,.35))));
  return c;
}
vec3 metal(vec3 col, vec3 n, float r){ vec3 q=reflect(vec3(0,0,-1),n); float f=pow(1.-max(n.z,0.),4.); return env(q,r)*mix(col,vec3(1.),f*.35)*1.18 + col*.10; }
vec3 enamel(vec3 col, vec3 n){ float k=max(dot(n,normalize(vec3(-.5,.62,.62))),0.); vec3 q=reflect(vec3(0,0,-1),n); float f=.04+.55*pow(1.-max(n.z,0.),3.); return col*(.22+.95*k) + env(q,.05)*f + vec3(1.)*.55*smoothstep(.955,.992,dot(q,normalize(vec3(-.50,.66,.56)))); }
/* the cross, standing on top of the world */
float box(vec3 p, vec3 b, float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float cross3(vec3 p){ p.y-=.98; p.xz*=rot(spin); return min(box(p-vec3(0,.38,0),vec3(.112,.40,.10),.035),box(p-vec3(0,.50,0),vec3(.315,.108,.10),.035)); }
vec3 nrm(vec3 p){ vec2 e=vec2(.004,0); return normalize(vec3(cross3(p+e.xyy)-cross3(p-e.xyy),cross3(p+e.yxy)-cross3(p-e.yxy),cross3(p+e.yyx)-cross3(p-e.yyx))); }
/* land-sdf.webp: how far each place on the map is from the coast */
float land(vec2 g){ return (texture2D(M,vec2(fract((g.x+a)/(2.*PI)+.5),.5-g.y/PI)).r-.5)*32.; }
vec3 tiltin(vec3 n){ float c=cos(TILT), s=sin(TILT); return vec3(n.x, n.y*c+n.z*s, n.z*c-n.y*s); }
vec3 tiltout(vec3 n){ float c=cos(TILT), s=sin(TILT); return vec3(n.x, n.y*c-n.z*s, n.z*c+n.y*s); }
vec3 ball(vec3 n, float px){
  vec3 m=tiltin(n); vec2 g=vec2(atan(m.x,m.z),asin(clamp(m.y,-1.,1.))); float cl=max(cos(g.y),.12), d=land(g), w=max(.55,163.*px)*.8/max(n.z,.25), L=smoothstep(-w,w,d);
  vec2 e=vec2(.0125,0); vec3 E=vec3(cos(g.x),0,-sin(g.x)), N=vec3(-sin(g.y)*sin(g.x),cos(g.y),-sin(g.y)*cos(g.x));
  float hx=smoothstep(-1.,4.,land(g+e.xy/cl))-smoothstep(-1.,4.,land(g-e.xy/cl)), hy=smoothstep(-1.,4.,land(g+e.yx))-smoothstep(-1.,4.,land(g-e.yx));
  vec3 b=normalize(n-tiltout(E*hx+N*hy)*.7*(.35+.65*n.z)); float sh=1.-.315*smoothstep(-5.,0.,land(g+vec2(-.035/cl,.035)))*(1.-L);
  vec3 O=enamel(SEA,b)*sh, C=metal(LAND,b,.24); C=mix(C*.82+COAST*.3,C,smoothstep(0.,2.2*w,d)); O=mix(O,C,L);
  return O+AIR*.7*pow(1.-n.z,2.6)*(.45+.55*smoothstep(-1.,1.,dot(n.xy,vec2(-.6,.75))));
}
void main(){
  float px=2.6/R.x; vec2 p=vec2((gl_FragCoord.x-R.x*.5)*px, gl_FragCoord.y*px-1.16); float r=length(p); vec4 o=vec4(0.);
  if(r<1.+px){ float q=min(r,.9995); vec3 n=vec3(r>.9995?p/r*q:p,0.); n.z=sqrt(max(1.-dot(n.xy,n.xy),0.)); o=vec4(ball(n,px),1.)*smoothstep(1.+px*.5,1.-px*.9,r); }
  if(p.y>.94){ float z=.62, m=9., hit=0.; vec3 h; for(int i=0;i<44;i++){ h=vec3(p,z); float d=cross3(h); m=min(m,d); if(d<.002){hit=1.;break;} z-=d*.95; if(z<-.62)break; }
    float cov=hit>.5?1.:smoothstep(px,0.,m); if(cov>0.){ if(hit<.5) h.z=clamp(h.z,-.1,.1); vec3 n=nrm(h); if(n.z<0.) n.z=-n.z*.2; n=normalize(n); float face=smoothstep(.90,.985,abs(dot(n,vec3(sin(spin),0,cos(spin)))));
      vec3 k=metal(mix(EDGE,CROSS,face),n,.22); k=mix(k,CROSS*(.80+.30*smoothstep(1.,1.9,h.y))*(.72+.28*abs(dot(n,normalize(vec3(-.4,.35,.85))))),face*.75); o=mix(o,vec4(k,1.),cov); } }
  vec3 x=max(o.rgb,0.), y=max(x-.66,0.); x=min(x,.66)+.34*(1.-exp(-y/.42)); gl_FragColor=vec4(pow(x,vec3(.94)),o.a);
}`;
  let gl, c, U, asked = false, ready = false;
  function start() {
    asked = true; c = document.createElement('canvas'); gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!gl) return;
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = false; dispatchEvent(new Event('globe')) }); c.addEventListener('webglcontextrestored', build); build();
  }
  function build() {
    const P = gl.createProgram(), add = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(P, s) };
    add(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'); add(gl.FRAGMENT_SHADER, FS); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return console.warn('The planet stays a still picture:', gl.getProgramInfoLog(P));
    gl.useProgram(P); U = k => gl.getUniformLocation(P, k); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0); U = { R: U('R'), a: U('a'), spin: U('spin') };
    const i = new Image(); i.onload = () => { if (gl.isContextLost()) return; gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, i); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); c.width = 1; ready = true; dispatchEvent(new Event('globe')) }; i.src = 'img/land-sdf.webp';
  }
  function draw(to, turn) {
    if (!asked) start(); if (!ready || gl.isContextLost()) return false;
    const W = to.width, H = to.height, t = turn % 1 * 6.28318, x = to.getContext('2d'); if (c.width !== W || c.height !== H) { c.width = W; c.height = H }
    gl.viewport(0, 0, W, H); gl.uniform2f(U.R, W, H); gl.uniform1f(U.a, -1.52 - t); gl.uniform1f(U.spin, t); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    x.clearRect(0, 0, W, H); x.drawImage(c, 0, 0); return true;
  }
  return { draw };
})();
