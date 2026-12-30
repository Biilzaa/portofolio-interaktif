// Robot 3D berkepala layar: melirik kursor, dan lensanya memperlihatkan sirkuit di dalamnya.
import { $, clamp, layarKecil, saatUkuranBerubah, still } from './dom';
import { katakan, sedangCeria } from './bug';
import { bunyi } from './suara';

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
// b: letak badan, m: letak lensa, h: arah kepala, e: mata terbuka, j: gepeng saat ditekan, w: raut (0 biasa, 1 senang, 2 kaget)
const FRAG = `precision highp float;uniform vec2 r,b,m,h;uniform float t,z,s,e,j,w;bool X=false;
const vec3 MINT=vec3(.62,1.,.84),TINTA=vec3(.05,.043,.13),KORAL=vec3(1.,.46,.32),AMBER=vec3(1.,.72,.24);
mat2 pu(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
vec3 lokal(vec3 q){vec3 p=(q-vec3(b,0.))/z;p.y=(p.y+1.)/(1.-j)-1.;p.xz/=1.+j*.6;return p;}
vec3 kepala(vec3 p){p.xz=pu(h.x)*p.xz;p.yz=pu(h.y)*p.yz;return p;}
float kap(vec3 p,vec3 a,vec3 c){vec3 o=p-a,d=c-a;return length(o-d*clamp(dot(o,d)/dot(d,d),0.,1.));}
vec2 dekat(vec2 a,vec2 c){return a.x<c.x?a:c;}
vec2 f(vec3 q){vec3 p=lokal(q);
  vec2 o=vec2(kap(vec3(abs(p.x),p.yz),vec3(.32,-.84,0.),vec3(.34,-.84,.2))-.17,2.);
  o=dekat(o,vec2(length(p-vec3(-1.02,-.22+sin(t*2.)*.05,.2))-.17,0.));
  p=kepala(p);vec3 c=abs(p)-vec3(.48,.42,.12);
  o=dekat(o,vec2(length(max(c,0.))+min(max(c.x,max(c.y,c.z)),0.)-.34,1.));
  o=dekat(o,vec2(kap(vec3(abs(p.x),p.yz),vec3(.8,.02,0.),vec3(.9,.02,0.))-.17,2.));
  o=dekat(o,vec2(kap(p,vec3(0.,.7,0.),vec3(.05,1.02,0.))-.045,0.));
  o=dekat(o,vec2(length(p-vec3(.05,1.08,0.))-.13,3.));o.x*=z*(1.-j);return o;}
vec3 cahaya(vec3 n,vec3 a){float d=clamp(dot(n,normalize(vec3(-.45,.75,.6)))*.55+.45,0.,1.);
  vec3 c=a*mix(vec3(.24,.2,.62),vec3(1.06),d);c+=vec3(.33,.27,.94)*pow(1.-max(n.z,0.),3.)*.7;
  return c+pow(max(dot(n,normalize(vec3(-.3,.62,.72))),0.),42.)*.7;}
float kotak(vec2 p,vec2 s,float r){vec2 d=abs(p)-s;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float tepi(float d){return smoothstep(.01,-.01,d);}
float raut(vec2 p){vec2 l=h*vec2(.14,-.12);p-=l;vec2 g=vec2(abs(p.x)-.23,p.y-.1);float d;
  if(w<.5)d=kotak(g,vec2(.015,.07*e),.05);
  else if(w<1.5)d=max(abs(length(g+vec2(0.,.05))-.1)-.034,-g.y-.05);
  else d=max(abs(abs(g.y)-(g.x+.08)*.8)*.78-.03,abs(g.x)-.1);
  vec2 k=p+vec2(0.,.12);return min(d,w<1.5?max(abs(length(k)-.09)-.022,k.y):length(k+vec2(0.,.05))-.045);}
vec3 sirkuit(vec2 p){vec2 g=p*6.,i=floor(g),q=fract(g)-.5;float a=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5),k=a<.42?abs(q.y):a<.84?abs(q.x):min(abs(q.x),abs(q.y));
  float y=.35+.65*pow(.5+.5*sin(t*3.-(i.x-i.y)*1.1),3.);vec3 c=vec3(.015,.13,.15)+MINT*(1.-smoothstep(.05,.1,k))*y*.75;
  c=mix(c,AMBER,(1.-smoothstep(.15,.2,length(q)))*step(.72,fract(a*7.)));
  float s=kotak(p,vec2(.17),.04);c=mix(c,TINTA,tepi(s));return mix(c,KORAL*(.7+.3*sin(t*4.)),tepi(abs(s)-.018)+tepi(kotak(p,vec2(.05),.02)));}
vec3 warna(vec3 q,float id,vec3 n){if(id>2.5)return cahaya(n,KORAL*(X?1.4:1.));if(id>1.5)return cahaya(n,AMBER);
  if(id<.5)return cahaya(n,MINT);vec3 p=kepala(lokal(q));if(p.z<0.)return cahaya(n,MINT);
  if(X)return mix(cahaya(n,TINTA),sirkuit(p.xy),.9);
  float s=kotak(p.xy-vec2(0.,.01),vec2(.4,.27),.18),d=raut(p.xy);
  vec3 c=cahaya(n,mix(mix(MINT,TINTA,tepi(s-.03)*.5),TINTA,tepi(s)));
  return c+tepi(s)*(MINT*(tepi(d)+.3*exp(-max(d,0.)*16.))+vec3(.05,.07,.12)*(.5+.5*sin(p.y*110.-t*3.)));}
void lapis(inout vec4 c,vec3 w,float a){a=clamp(a,0.,1.);c=vec4(mix(c.rgb,w,a),c.a+(1.-c.a)*a);}
void main(){vec2 u=(gl_FragCoord.xy*2.-r)/r.y*1.9,w=(u-m)/z;float px=3.8/r.y,g=length(w);
  if(length(u-b)>1.6*z&&g>1.1){gl_FragColor=vec4(0.);return;}
  bool lensa=g<.36;X=lensa;vec2 v=lensa?m+(u-m)*.8:u;vec4 c=vec4(0.);
  vec3 o=vec3(v,1.2*z);float l=0.,dm=9.,lm=0.;
  if(length(v-b)<1.6*z){for(int i=0;i<44;i++){if(float(i)>=s)break;float d=f(o-vec3(0.,0.,l)).x;if(d<dm){dm=d;lm=l;}if(d<.003||l>2.4*z)break;l+=d*.95;}
    float a=clamp(1.-(dm-.003)/px,0.,1.);
    if(a>0.){vec3 q=o-vec3(0.,0.,lm);vec2 k=vec2(.004,0.);vec3 n=normalize(vec3(f(q+k.xyy).x-f(q-k.xyy).x,f(q+k.yxy).x-f(q-k.yxy).x,f(q+k.yyx).x-f(q-k.yyx).x));
      c=vec4(warna(q,f(q).y,n)*a,a);}}
  if(lensa){c=c*.88+vec4(.86,.9,1.,1.)*.12;c+=vec4(.3)*smoothstep(.05,.0,abs(w.x+w.y*.7+.14))*(1.-c.a*.4);}
  vec2 d=vec2(.35,-.937),y=w-d*clamp(dot(w,d),.4,.7);float x=length(y)/.06;
  lapis(c,cahaya(normalize(vec3(y/.06,sqrt(max(1.-x*x,.02)))),KORAL),(1.-x)*.06*z/px+.5);
  x=(g-.38)/.055;lapis(c,cahaya(normalize(vec3(w/max(g,.01)*x,sqrt(max(1.-x*x,.02)))),AMBER),(1.-abs(x))*.055*z/px+.5);
  y=(w-d*.74)/.16;x=length(y);lapis(c,cahaya(normalize(vec3(y,sqrt(max(1.-x*x,.02)))),MINT),(1.-x)*.16*z/px+.5);
  gl_FragColor=min(c,vec4(c.a));}`;

export default () => {
  const cv = $<HTMLCanvasElement>('#maskot');
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return;
  const p = gl.createProgram();
  for (const [jenis, kode] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(jenis)!;
    gl.shaderSource(s, kode); gl.compileShader(s); gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries([...'rbmhtzsejw'].map((n) => [n, gl.getUniformLocation(p, n)]));

  let kecil = layarKecil.matches, langkah = kecil ? 24 : 44, q = Math.min(devicePixelRatio, kecil ? 1 : 1.25);
  let z = 1, home = [0, .2], b = [0, .2], m = [0, .2], mt = [0, .2], off = [0, 0], k = 0, kt = 0, hold = false;
  let gepeng = 0, vg = 0, mata = 1, h = [-.25, 0];
  const vel = [0, 0], UCAP = ['Hati-hati, isinya sirkuit!', 'Geser lensa ke badan saya.', 'Pemindaian selesai. Aman.', 'Tekan Ctrl+K untuk lompat cepat.'];
  let ke = 0;
  let raf = 0, tampak = true, lambat = 0, last = 0, T = 2, kotak = cv.getBoundingClientRect(), atas = 0;

  const size = () => {
    if (kecil !== layarKecil.matches) { kecil = !kecil; langkah = kecil ? 24 : 44; q = Math.min(devicePixelRatio, kecil ? 1 : 1.25); }
    kotak = cv.getBoundingClientRect(); atas = kotak.top + scrollY;
    const W = cv.clientWidth, H = cv.clientHeight;
    cv.width = W * q; cv.height = H * q;
    gl.viewport(0, 0, cv.width, cv.height);
    z = kecil ? .52 : clamp((W / H) * .54, .5, .86);
    // di samping teks pada layar lebar, di atas teks pada HP
    const x = W * (kecil ? .5 : .8), y = H * (kecil ? .29 : .46);
    home = [((x * 2 - W) / H) * 1.9, (-(y * 2 - H) / H) * 1.9];
    cv.dataset.gpu = `${langkah} ${q.toFixed(2)}`;
  };
  const pt = (e: PointerEvent) => [(((e.clientX - kotak.left) * 2 - kotak.width) / kotak.height) * 1.9, (-((e.clientY + scrollY - atas) * 2 - kotak.height) / kotak.height) * 1.9];
  const draw = () => {
    gl.uniform2f(U.r, cv.width, cv.height); gl.uniform2f(U.b, b[0], b[1]); gl.uniform2f(U.m, m[0], m[1]);
    gl.uniform2f(U.h, h[0], h[1]); gl.uniform1f(U.e, mata); gl.uniform1f(U.j, gepeng); gl.uniform1f(U.w, hold ? 2 : sedangCeria() ? 1 : 0);
    gl.uniform1f(U.t, T); gl.uniform1f(U.z, z); gl.uniform1f(U.s, langkah);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (n: number) => {
    const dt = Math.min(50, n - last || 16);
    last = n; T += dt / 1000;
    // laptop lemah: kurangi langkah dulu, baru resolusi
    if (dt > 26) { if (++lambat > 24) { lambat = 0; if (langkah > 28) langkah -= 8; else if (q > .55) q *= .8; size(); } }
    else lambat = Math.max(0, lambat - 1);
    const g = hold ? [mt[0] - off[0], mt[1] - off[1]] : home, s = hold ? .3 : .035, f = hold ? .5 : .9;
    for (const i of [0, 1]) { vel[i] = (vel[i] + (g[i] - b[i]) * s) * f; b[i] += vel[i]; }
    k += (kt - k) * .08;
    // tanpa kursor ia menoleh pelan sendiri; lensanya pulang ke samping badan
    const dx = (mt[0] - b[0]) / z, dy = (mt[1] - b[1]) / z, jauh = Math.min(1, 1.3 / (Math.hypot(dx, dy) || 1));
    const arah = [k * clamp(dx * .4, -.6, .6) + (1 - k) * Math.sin(T * .7) * .3 + clamp(vel[0] * 3, -.4, .4), k * clamp(-dy * .35, -.4, .4)];
    const lensa = [(k * dx * jauh + (1 - k) * (.52 + .46 * Math.cos(T * .5))) * z + b[0], (k * dy * jauh + (1 - k) * (Math.sin(T * 1.3) * .06 - .3)) * z + b[1]];
    for (const i of [0, 1]) { h[i] += (arah[i] - h[i]) * .12; m[i] += (lensa[i] - m[i]) * .2; }
    mata += ((T % 3.7 < .14 ? .08 : 1) - mata) * .45;
    vg = (vg + ((hold ? .16 : 0) - gepeng) * .14) * .84; gepeng += vg;
    draw();
    raf = requestAnimationFrame(loop);
  };
  const atur = () => {
    const jalan = tampak && !document.hidden;
    if (jalan && !raf) { last = 0; raf = requestAnimationFrame(loop); }
    else if (!jalan) { cancelAnimationFrame(raf); raf = 0; }
    cv.dataset.jalan = String(jalan);
  };

  const taruh = () => { b = [...home]; m = [b[0] + .85 * z, b[1] - .3 * z]; };
  size(); taruh();
  saatUkuranBerubah(() => { size(); if (still) { taruh(); draw(); } });
  document.fonts.ready.then(() => { size(); taruh(); if (still) draw(); });
  if (still) return draw();

  $('#hint').classList.remove('invisible');
  // seluruh layar pembuka, supaya robot tetap melirik saat kursor di atas tombol atau bug
  const hero = cv.parentElement!;
  hero.onpointermove = (e) => { mt = pt(e); kt = 1; };
  hero.onpointerleave = () => { if (!hold) kt = 0; };
  cv.onpointerdown = (e) => {
    mt = pt(e);
    if (Math.hypot(mt[0] - b[0], mt[1] - b[1]) < 1.25 * z) { hold = true; off = [mt[0] - b[0], mt[1] - b[1]]; cv.setPointerCapture(e.pointerId); cv.classList.add('hold'); bunyi('pantul'); katakan(UCAP[ke++ % UCAP.length]); }
  };
  cv.onpointerup = cv.onpointercancel = (e) => { hold = false; cv.classList.remove('hold'); if (e.pointerType !== 'mouse') kt = 0; };
  const io = new IntersectionObserver(([e]) => { tampak = e.isIntersecting; atur(); });
  io.observe(cv);
  document.addEventListener('visibilitychange', atur);
  cv.addEventListener('webglcontextlost', () => { io.disconnect(); document.removeEventListener('visibilitychange', atur); cancelAnimationFrame(raf); cv.remove(); });
};
