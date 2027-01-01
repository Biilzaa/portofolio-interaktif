// Maskot 3D anak IT di depan laptop: kepalanya melirik kursor atau jari, dan bisa ditarik.
import { $, clamp, layarKecil, saatUkuranBerubah, still } from './dom';
import { bunyi } from './suara';

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
// b: letak badan, h: arah kepala, e: mata terbuka, j: gepeng saat ditekan, w: 1 saat senang, g: lambang di tutup laptop
const FRAG = `precision highp float;uniform vec2 r,b,h;uniform float t,z,s,e,j,w,g;
const vec3 MINT=vec3(.62,1.,.84),TINTA=vec3(.07,.06,.17),KORAL=vec3(1.,.46,.32),AMBER=vec3(1.,.72,.24),KULIT=vec3(.96,.7,.52);
mat2 pu(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
vec3 lokal(vec3 q){vec3 p=(q-vec3(b,0.))/z;p.y=(p.y+1.2)/(1.-j)-1.2;p.xz/=1.+j*.5;p.xz=pu(h.x*.35-.22)*p.xz;return p;}
vec3 kepala(vec3 p){p.y-=.02+sin(t*2.6)*.018;p.y+=.35;p.xy=pu(sin(t*1.3)*.05)*p.xy;p.yz=pu(h.y)*p.yz;p.y-=.35;p.xz=pu(h.x*.75)*p.xz;return p-vec3(0.,.13,0.);}
vec3 tutup(vec3 p){p-=vec3(0.,-.8,.74);p.yz=pu(-.2)*p.yz;return p;}
float kap(vec3 p,vec3 a,vec3 c){vec3 o=p-a,d=c-a;return length(o-d*clamp(dot(o,d)/dot(d,d),0.,1.));}
float bok(vec3 p,vec3 s,float k){vec3 c=abs(p)-s;return length(max(c,0.))+min(max(c.x,max(c.y,c.z)),0.)-k;}
float lebur(float a,float c,float k){float x=max(k-abs(a-c),0.)/k;return min(a,c)-x*x*k*.25;}
vec2 dekat(vec2 a,vec2 c){return a.x<c.x?a:c;}
// badan dan kepala dilewati selama sinarnya masih jauh, supaya ringan di HP
vec2 f(vec3 q){vec3 p=lokal(q),m=vec3(abs(p.x),p.yz);vec2 o=vec2(bok(p-vec3(0.,-.87,.22),vec3(.86,.57,.74),0.)+.06,0.);if(o.x<.12){float k=sin(t*9.+step(0.,p.x)*3.1)*.018;
  float d=bok(p-vec3(0.,-.92,-.05),vec3(.3,.2,.08),.26);
  d=lebur(d,kap(m,vec3(.5,-.72,0.),vec3(.66,-1.02+k,.34))-.15,.16);
  d=lebur(d,length(vec2(length(p.xz-vec2(0.,-.06))-.3,p.y+.47))-.13,.1);
  o=vec2(d,0.);
  o=dekat(o,vec2(length(m-vec3(.6,-1.08+k,.52))-.12,5.));
  o=dekat(o,vec2(bok(tutup(p),vec3(.5,.3,.004),.05),4.));
  o=dekat(o,vec2(bok(p-vec3(0.,-1.17,.48),vec3(.52,.004,.24),.035),6.));}
  p=kepala(p);float y=bok(p,vec3(.86,.8,.6),0.)+.06;if(y>.12){o=dekat(o,vec2(y,0.));o.x*=z*(1.-j);return o;}
  m=vec3(abs(p.x),p.yz);
  o=dekat(o,vec2(bok(p,vec3(.14,.1,.08),.42),1.));
  float u=bok(p-vec3(0.,.09,-.05),vec3(.14,.1,.1),.455);
  u=max(u,-(p.y-.17-.1*sin(p.x*5.+.6)+max(-p.z-.02,0.)*3.));
  o=dekat(o,vec2(lebur(u,length(p-vec3(.16,.6,.1))-.12,.16),3.));
  o=dekat(o,vec2(kap(m,vec3(.57,-.03,0.),vec3(.66,-.03,0.))-.17,2.));
  o=dekat(o,vec2(max(length(vec2(length(p.xy*vec2(1.,.94)-vec2(0.,.0))-.7,p.z))-.05,-p.y),7.));
  vec3 a=m-vec3(.2,.0,.52);o=dekat(o,vec2(length(vec2(length(a.xy)-.155,a.z))-.024,3.));
  o.x*=z*(1.-j);return o;}
vec3 cahaya(vec3 n,vec3 a){float d=clamp(dot(n,normalize(vec3(-.45,.75,.6)))*.55+.45,0.,1.);
  vec3 c=a*mix(vec3(.3,.24,.6),vec3(1.06),d);c+=vec3(.33,.27,.94)*pow(1.-max(n.z,0.),3.)*.7;
  return c+pow(max(dot(n,normalize(vec3(-.3,.62,.72))),0.),42.)*.45;}
float tepi(float d){return smoothstep(.01,-.01,d);}
float sg(vec2 p,vec2 a,vec2 c){vec2 o=p-a,d=c-a;return length(o-d*clamp(dot(o,d)/dot(d,d),0.,1.));}
float lambang(vec2 p){if(g<.5)return min(sg(abs(p),vec2(.17,.12),vec2(.3,0.)),sg(p,vec2(-.06,-.15),vec2(.06,.15)));
  if(g<1.5)return min(sg(vec2(p.x,abs(p.y)),vec2(-.24,.13),vec2(-.1,0.)),sg(p,vec2(.02,-.13),vec2(.24,-.13))+step(.5,fract(t))*.5);
  return min(sg(p,vec2(-.2,.0),vec2(-.06,-.13)),sg(p,vec2(-.06,-.13),vec2(.22,.15)));}
vec3 warna(vec3 q,float id,vec3 n){
  if(id<.5)return cahaya(n,MINT);
  if(id<1.5){vec3 p=kepala(lokal(q)),c=KULIT;if(p.z<0.)return cahaya(n,c);
    vec2 v=p.xy-h*vec2(.05,-.05),m=vec2(abs(v.x)-.2,v.y);
    c=mix(c,KORAL,.45*smoothstep(.12,.0,length((p.xy-vec2(sign(p.x)*.33,-.19))*vec2(1.,1.4))));
    vec2 l=vec2(abs(p.x)-.2,p.y);c=mix(c,vec3(1.),.35*tepi(length(l)-.15));
    float d=w<.5?length(m*vec2(1.25,1./max(e,.1)))-.072:max(abs(length(m+vec2(0.,.04))-.07)-.022,-m.y-.03);
    c=mix(c,TINTA,tepi(d));c=mix(c,vec3(1.),tepi(length(m-vec2(-.02,.028))-.02)*step(w,.5)*e);
    vec2 k=p.xy+vec2(0.,.19);c=mix(c,w<.5?TINTA:vec3(.6,.13,.16),tepi(w<.5?max(abs(length(k-vec2(0.,.04))-.085)-.016,k.y+.01):max(length(k)-.1,k.y)));
    c=mix(c,TINTA,tepi(sg(vec2(abs(p.x),p.y),vec2(.13,.235),vec2(.27,.225))-.02));
    return cahaya(n,c)+MINT*.16*smoothstep(-.1,-.5,p.y);}
  if(id<2.5)return cahaya(n,KORAL);if(id<3.5)return cahaya(n,TINTA);
  if(id<4.5){vec3 p=tutup(lokal(q));vec3 c=cahaya(n,vec3(.17,.14,.36));if(p.z<0.)return c;float d=lambang(p.xy)-.028;return mix(c,MINT,tepi(d))+MINT*.35*exp(-max(d,0.)*14.)*(.75+.25*sin(t*2.));}
  if(id<5.5)return cahaya(n,KULIT);if(id<6.5)return cahaya(n,vec3(.8,.79,.95));return cahaya(n,AMBER);}
void main(){vec2 u=(gl_FragCoord.xy*2.-r)/r.y*1.9;float px=3.8/r.y;gl_FragColor=vec4(0.);
  if(length(u-b)>1.5*z)return;
  vec3 o=vec3(u,1.2*z);float l=0.,dm=9.,lm=0.;
  for(int i=0;i<56;i++){if(float(i)>=s)break;float d=f(o-vec3(0.,0.,l)).x;if(d<dm){dm=d;lm=l;}if(d<.003||l>2.2*z)break;l+=d*.95;}
  float a=clamp(1.-(dm-.003)/px,0.,1.);if(a<=0.)return;
  vec3 q=o-vec3(0.,0.,lm);vec2 k=vec2(.003,-.003);vec3 n=normalize(k.xyy*f(q+k.xyy).x+k.yyx*f(q+k.yyx).x+k.yxy*f(q+k.yxy).x+k.xxx*f(q+k.xxx).x);
  gl_FragColor=min(vec4(warna(q,f(q).y,n)*a,a),vec4(a));}`;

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
  const U = Object.fromEntries([...'rbhtzsejwg'].map((n) => [n, gl.getUniformLocation(p, n)]));

  let kecil = layarKecil.matches, langkah = kecil ? 32 : 52, q = Math.min(devicePixelRatio, kecil ? 1 : 1.25);
  let z = 1, home = [0, .2], b = [0, .2], mt = [0, .2], off = [0, 0], k = 0, kt = 0, hold = false;
  let gepeng = 0, vg = 0, mata = 1, h = [-.25, 0];
  const vel = [0, 0], kata = $('#kata'), UCAP = ['Halo, selamat datang!', 'Ini portofolio pribadi saya.', 'Ada game yang bisa dimainkan.', 'Sini, tarik saya!'];
  let giliran = 6, ke = 0, lambang = 0, ceria = 0;
  const bicara = (n = ++ke) => { kata.textContent = UCAP[n % UCAP.length]; kata.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' }); };
  let raf = 0, tampak = true, lambat = 0, last = 0, T = 2, kotak = cv.getBoundingClientRect(), atas = 0;

  const size = () => {
    if (kecil !== layarKecil.matches) { kecil = !kecil; langkah = kecil ? 32 : 52; q = Math.min(devicePixelRatio, kecil ? 1 : 1.25); }
    kotak = cv.getBoundingClientRect(); atas = kotak.top + scrollY;
    const W = cv.clientWidth, H = cv.clientHeight;
    cv.width = W * q; cv.height = H * q;
    gl.viewport(0, 0, cv.width, cv.height);
    z = kecil ? .6 : clamp((W / H) * .6, .5, .98);
    // di samping teks pada layar lebar, di atas teks pada HP
    const x = W * (kecil ? .57 : .78), y = H * (kecil ? .305 : .5);
    home = [((x * 2 - W) / H) * 1.9, (-(y * 2 - H) / H) * 1.9];
    cv.dataset.gpu = `${langkah} ${q.toFixed(2)}`;
  };
  const pt = (e: PointerEvent) => [(((e.clientX - kotak.left) * 2 - kotak.width) / kotak.height) * 1.9, (-((e.clientY + scrollY - atas) * 2 - kotak.height) / kotak.height) * 1.9];
  const draw = () => {
    gl.uniform2f(U.r, cv.width, cv.height); gl.uniform2f(U.b, b[0], b[1]);
    gl.uniform2f(U.h, h[0], h[1]); gl.uniform1f(U.e, mata); gl.uniform1f(U.j, gepeng); gl.uniform1f(U.w, hold || T < ceria ? 1 : 0); gl.uniform1f(U.g, lambang);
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
    // tanpa kursor ia menoleh pelan sendiri
    const dx = (mt[0] - b[0]) / z, dy = (mt[1] - b[1]) / z;
    const arah = [k * clamp(dx * .4, -.6, .6) + (1 - k) * Math.sin(T * .7) * .3 + clamp(vel[0] * 3, -.4, .4), k * clamp(-dy * .35, -.4, .4)];
    for (const i of [0, 1]) { h[i] += (arah[i] - h[i]) * .12; }
    if (T > giliran) { giliran = T + 5; bicara(); }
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

  const taruh = () => { b = [...home]; };
  size(); taruh();
  saatUkuranBerubah(() => { size(); if (still) { taruh(); draw(); } });
  document.fonts.ready.then(() => { size(); taruh(); if (still) draw(); });
  if (still) return draw();

  // seluruh layar pembuka, supaya maskot tetap melirik saat kursor di atas tombol
  const hero = cv.parentElement!;
  hero.onpointermove = (e) => { mt = pt(e); kt = 1; };
  hero.onpointerleave = () => { if (!hold) kt = 0; };
  cv.onpointerdown = (e) => {
    mt = pt(e);
    if (Math.hypot(mt[0] - b[0], mt[1] - b[1]) < 1.25 * z) { hold = true; off = [mt[0] - b[0], mt[1] - b[1]]; cv.setPointerCapture(e.pointerId); cv.classList.add('hold'); bunyi('pantul'); lambang = (lambang + 1) % 3; ceria = T + 1.6; }
  };
  cv.onpointerup = cv.onpointercancel = (e) => { hold = false; cv.classList.remove('hold'); if (e.pointerType !== 'mouse') kt = 0; };
  const io = new IntersectionObserver(([e]) => { tampak = e.isIntersecting; atur(); });
  io.observe(cv);
  document.addEventListener('visibilitychange', atur);
  cv.addEventListener('webglcontextlost', () => { io.disconnect(); document.removeEventListener('visibilitychange', atur); cancelAnimationFrame(raf); cv.remove(); });
};
