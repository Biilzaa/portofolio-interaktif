// Maskot anak IT bergaya mainan 3D: kepalanya menoleh ke kursor atau jari, dan bisa ditarik.
import { $, clamp, layarKecil, saatUkuranBerubah, still } from './dom';
import { bunyi } from './suara';

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
// b: letak badan, h: arah kepala, l: arah mata, e: mata terbuka, j: gepeng saat ditekan, w: 1 saat senang, g: lambang di tutup laptop, m: miring, c: kepala miring ke bahu
// Gambarnya (public/images/maskot.webp) berisi dua lapis, kepala dan badan. Angka piksel di bawah memakai ukuran render asli 1024x1024.
const FRAG = `precision highp float;uniform vec2 r,b,h,l;uniform float t,z,e,j,w,g,m,c;uniform sampler2D x;
const vec3 MINT=vec3(.62,1.,.84);
mat2 pu(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
vec4 ambil(vec2 p,vec2 a,vec2 u,vec2 o){p-=a;if(p.x<0.||p.y<0.||p.x>u.x||p.y>u.y)return vec4(0.);return texture2D(x,(p+o)/vec2(824.,1024.));}
vec4 kepala(vec2 p){return ambil(p,vec2(236.,40.),vec2(424.,460.),vec2(4.));}
float sg(vec2 p,vec2 a,vec2 c){vec2 o=p-a,d=c-a;return length(o-d*clamp(dot(o,d)/dot(d,d),0.,1.));}
float lambang(vec2 p){if(g<.5)return min(sg(abs(p),vec2(.17,.12),vec2(.3,0.)),sg(p,vec2(-.06,-.15),vec2(.06,.15)));
  if(g<1.5)return min(sg(vec2(p.x,abs(p.y)),vec2(-.24,.13),vec2(-.1,0.)),sg(p,vec2(.02,-.13),vec2(.24,-.13))+step(.5,fract(t))*.5);
  return min(sg(p,vec2(-.2,.0),vec2(-.06,-.13)),sg(p,vec2(-.06,-.13),vec2(.22,.15)));}
// pupil digeser di dalam matanya, lalu kelopak memakai warna kulit di bawah mata
vec4 mata(vec4 c,vec2 q,vec2 a,vec2 u){vec2 v=(q-a)/u;float n=length(v);if(n>1.)return c;
  c=kepala(q-l*vec2(14.,-9.)*smoothstep(1.,.45,n));
  float y=mix(w>.5?.15-.5*(1.-v.x*v.x):.45-.3*v.x*v.x,-1.1,e),d=(v.y-y)*u.y;
  c=mix(c,kepala(vec2(q.x,a.y+u.y+5.)),max(smoothstep(1.,-1.,d)*(1.-step(.97,e)),smoothstep(.35,.1,e))*smoothstep(1.,.9,n));
  return mix(c,vec4(.08,.07,.09,1.),smoothstep(3.6,2.2,abs(d))*smoothstep(1.,.82,n)*smoothstep(.6,.2,e));}
void main(){vec2 p=((gl_FragCoord.xy*2.-r)/r.y*1.9-b)*vec2(390.,-390.)/z+vec2(512.,512.);gl_FragColor=vec4(0.);
  p=pu(m)*(p-vec2(512.,900.))+vec2(512.,900.);p=vec2((p.x-512.)/(1.+j*.5)+512.,(p.y-960.)/(1.-j)+960.);
  if(p.x<60.||p.x>960.||p.y<0.||p.y>990.)return;
  // badan bernapas dan jarinya mengetik; mejanya diam
  vec2 q=p;q.y+=sin(t*2.)*2.2*smoothstep(760.,520.,p.y);
  vec2 k=q-vec2(500.,806.);q.y+=sin(t*13.+step(0.,k.x)*2.)*3.*exp(-dot(k,k)/900.);
  vec4 d4=ambil(q,vec2(104.,420.),vec2(816.,556.),vec2(4.,466.));
  vec2 l=q-vec2(699.,760.);l=vec2(l.x+l.y*.24,-l.y-l.x*.08)/104.;
  if(abs(l.x)<1.&&abs(l.y)<.8){float d=lambang(l)-.026;d4.rgb+=(MINT*smoothstep(.012,-.012,d)*.9+MINT*.28*exp(-max(d,0.)*16.)*(.75+.25*sin(t*2.)))*d4.a*smoothstep(.8,.5,abs(l.y));}
  // kepala miring dan mengangguk bertumpu di leher, tidak digeser ke samping; bagian tengah wajah ikut menoleh tipis
  q=p-vec2(430.,480.);q=pu(c)*q+vec2(430.,480.);q-=vec2(0.,-h.y*12.+sin(t*2.-.4)*1.8-3.);
  vec2 v=(q-vec2(440.,280.))/vec2(225.,245.);float d=sqrt(max(0.,1.-dot(v,v)));
  v=q-vec2(498.,365.);q-=h*vec2(44.,-30.)*(d+.3*exp(-dot(v,v)/1600.));
  vec4 a=kepala(q);a=mata(a,q,vec2(420.,317.),vec2(39.,31.));a=mata(a,q,vec2(553.,318.),vec2(28.,30.));
  gl_FragColor=a+d4*(1.-a.a);}`;

export default async () => {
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
  const gambar = $<HTMLImageElement>('#lapis');
  await gambar.decode();
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, gambar);
  for (const [n, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, n, v);
  const a = gl.getAttribLocation(p, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries([...'rbhltzejwgmc'].map((n) => [n, gl.getUniformLocation(p, n)]));

  let kecil = layarKecil.matches, q = Math.min(devicePixelRatio, 3);
  let z = 1, home = [0, .2], b = [0, .2], mt = [0, .2], off = [0, 0], k = 0, kt = 0, hold = false;
  let gepeng = 0, vg = 0, mata = 1, h = [0, 0], lihat = [0, 0], l = [0, 0], diam = 0, pindah = 0, kedip = 3, condong = 0, miring = [0, 0];
  const vel = [0, 0], vh = [0, 0], kata = $('#kata'), UCAP = ['Halo, selamat datang!', 'Ini portofolio pribadi saya.', 'Ada game yang bisa dimainkan.', 'Sini, tarik saya!'];
  let giliran = 6, ke = 0, lambang = 0, ceria = 0;
  const bicara = (n = ++ke) => { kata.textContent = UCAP[n % UCAP.length]; kata.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' }); };
  let raf = 0, tampak = true, lambat = 0, last = 0, T = 2, kotak = cv.getBoundingClientRect(), atas = 0;

  const size = () => {
    kecil = layarKecil.matches;
    kotak = cv.getBoundingClientRect(); atas = kotak.top + scrollY;
    const W = cv.clientWidth, H = cv.clientHeight;
    cv.width = W * q; cv.height = H * q;
    gl.viewport(0, 0, cv.width, cv.height);
    z = kecil ? .58 : clamp((W / H) * .6, .5, .98);
    // di samping teks pada layar lebar, di atas teks pada HP
    const x = W * (kecil ? .59 : .78), y = H * (kecil ? .305 : .5);
    home = [((x * 2 - W) / H) * 1.9, (-(y * 2 - H) / H) * 1.9];
    cv.dataset.gpu = q.toFixed(2);
  };
  const pt = (e: PointerEvent) => [(((e.clientX - kotak.left) * 2 - kotak.width) / kotak.height) * 1.9, (-((e.clientY + scrollY - atas) * 2 - kotak.height) / kotak.height) * 1.9];
  const draw = () => {
    gl.uniform2f(U.r, cv.width, cv.height); gl.uniform2f(U.b, b[0], b[1]);
    gl.uniform2f(U.h, h[0], h[1]); gl.uniform2f(U.l, l[0], l[1]); gl.uniform1f(U.e, mata); gl.uniform1f(U.j, gepeng); gl.uniform1f(U.c, miring[0]); gl.uniform1f(U.w, hold || T < ceria ? 1 : 0); gl.uniform1f(U.g, lambang);
    gl.uniform1f(U.t, T); gl.uniform1f(U.z, z); gl.uniform1f(U.m, clamp(vel[0] * 2, -.25, .25));
    gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (n: number) => {
    const dt = Math.min(50, n - last || 16);
    last = n; T += dt / 1000;
    // perangkat lemah: turunkan resolusi, tetapi jangan sampai buram. 30 gambar per detik (mode hemat baterai) dibiarkan
    if (dt > 40) { if (++lambat > 24) { lambat = 0; q = Math.max(Math.min(devicePixelRatio, 2), q * .8); size(); } }
    else lambat = Math.max(0, lambat - 1);
    const g = hold ? [mt[0] - off[0], mt[1] - off[1]] : home, s = hold ? .3 : .035, f = hold ? .5 : .9;
    for (const i of [0, 1]) { vel[i] = (vel[i] + (g[i] - b[i]) * s) * f; b[i] += vel[i]; }
    k += (kt - k) * .08;
    // kursor yang lama diam tidak ditatap terus. Tanpa kursor ia bekerja menatap laptop, sesekali menengok pengunjung
    if (!hold && T > diam) kt = 0;
    if (T > pindah) {
      const kerja = lihat[1] >= 0;
      lihat = kerja ? [.35 + Math.random() * .15, -.5] : [0, .05];
      pindah = T + (kerja ? 3 + Math.random() * 3 : 1.8 + Math.random() * 1.6);
      condong = (Math.random() - .5) * .05;
      if (k < .5) kedip = T;
    }
    const dx = (mt[0] - b[0]) / z, dy = (mt[1] - b[1]) / z, s2 = dt / 1000;
    const arah = [k * Math.tanh(dx * .6) * .8 + (1 - k) * lihat[0], k * Math.tanh(dy * .6) * .7 + (1 - k) * lihat[1]];
    // matanya yang melirik; kepala hanya ikut sedikit, menyusul pelan, dan berhenti tanpa memantul
    const ikut = [arah[0] * .3, arah[1] * .6];
    for (const i of [0, 1]) {
      vh[i] += (25 * (ikut[i] - h[i]) - 10 * vh[i]) * s2; h[i] += vh[i] * s2;
      l[i] += (arah[i] - l[i]) * (1 - Math.exp(-s2 * 18));
    }
    miring[1] += (12 * (condong + h[0] * .1 + clamp(vel[0], -.08, .08) - miring[0]) - 7 * miring[1]) * s2; miring[0] += miring[1] * s2;
    if (T > kedip + .14) kedip = T + 2 + Math.random() * 3.5;
    if (T > giliran) { giliran = T + 5; bicara(); }
    mata += ((hold || T < ceria || T > kedip ? 0 : 1) - mata) * .45;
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
  hero.onpointermove = (e) => { mt = pt(e); kt = 1; diam = T + 4; };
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
