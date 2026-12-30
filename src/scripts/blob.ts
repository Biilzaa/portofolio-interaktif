// Krom cair: bola logam yang menyatu dan bisa ditarik.
import { $, clamp, layarKecil, saatUkuranBerubah, still } from './dom';

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FRAG = `precision highp float;uniform vec2 r,b,m,v;uniform float t,k,z,s;
float sm(float a,float c,float q){float h=max(q-abs(a-c),0.)/q;return min(a,c)-h*h*q*.25;}
float f(vec3 q){vec3 c=(q-vec3(b,0.))/z,o=c;o.xy-=v*dot(o.xy,v)*.35;
  float w=sin(o.x*2.6+t*.9)*sin(o.y*2.9-t*.7)*sin(o.z*2.3+t*.5)*.13;
  float d=length(o*vec3(.86,1.06,1.))-.74+w;
  d=sm(d,length(c-vec3(cos(t*.5)*1.12,sin(t*.62)*.58,sin(t*.5)*.4))-.3,.5);
  d=sm(d,length(c-vec3(cos(t*.41+2.4)*1.22,sin(t*.53+1.2)*.72,cos(t*.4)*.4))-.21,.45);
  d=sm(d,length(c-vec3(sin(t*.37+4.)*.9,cos(t*.47+3.)*.95,.25))-.16,.4);
  return sm(d,length(c-vec3((m-b)/z,.2))-.4*k+.12,.5)*z;}
vec3 env(vec3 d){float s=.18*sin(d.x*4.+d.z*2.);
  vec3 c=mix(vec3(.03,.025,.1),vec3(.62,.62,.78),smoothstep(-.35,.95,d.y));
  c+=vec3(1.05)*smoothstep(.13,.02,abs(d.y-.42+s));c+=vec3(.75,.72,1.)*smoothstep(.07,.0,abs(d.y+.12+s*1.6));
  c+=vec3(.35,1.,.72)*pow(max(dot(d,normalize(vec3(-.85,.1,.35))),0.),5.)*1.15;
  c+=vec3(1.,.36,.2)*pow(max(dot(d,normalize(vec3(.8,-.45,.3))),0.),5.)*1.25;
  c+=vec3(.33,.25,1.)*pow(max(dot(d,normalize(vec3(.1,-.95,.2))),0.),3.)*1.1;return c;}
void main(){vec2 u=(gl_FragCoord.xy*2.-r)/r.y*1.9;if(length(u-b)>2.3*z&&length(u-m)>1.1*z){gl_FragColor=vec4(0.);return;}
  vec3 o=vec3(u,1.3*z);float d=0.,l=0.;bool h=false;
  for(int i=0;i<44;i++){if(float(i)>=s)break;d=f(o-vec3(0.,0.,l));if(d<.004){h=true;break;}l+=d*.82;if(l>2.7*z)break;}
  if(!h){gl_FragColor=vec4(0.);return;}
  vec3 q=o-vec3(0.,0.,l);vec2 e=vec2(.006,0.);vec3 n=normalize(vec3(f(q+e.xyy)-f(q-e.xyy),f(q+e.yxy)-f(q-e.yxy),f(q+e.yyx)-f(q-e.yyx)));
  vec3 c=env(reflect(vec3(0.,0.,-1.),n));float y=pow(1.-max(n.z,0.),3.);c=mix(c,vec3(.85,.82,1.),y*.45);
  float a=smoothstep(0.,.16,n.z);c=c/(1.+c*.18);gl_FragColor=vec4(c*a,a);}`;

export default () => {
  const cv = $<HTMLCanvasElement>('#blob'), nama = $('.hero .name'), hurufI = $('.hero .name span:nth-child(2)');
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
  const U = Object.fromEntries([...'rbmvtkzs'].map((n) => [n, gl.getUniformLocation(p, n)]));

  let kecil = layarKecil.matches, langkah = kecil ? 24 : 44, q = Math.min(devicePixelRatio, kecil ? 1 : 1.25);
  let z = 1, home = [0, .2], b = [0, .2], m = [0, .2], mt = [0, .2], off = [0, 0], k = 0, kt = 0, hold = false;
  const vel = [0, 0];
  let raf = 0, tampak = true, lambat = 0, last = 0, T = 2, kotak = cv.getBoundingClientRect(), atas = 0;

  const size = () => {
    if (kecil !== layarKecil.matches) { kecil = !kecil; langkah = kecil ? 24 : 44; q = Math.min(devicePixelRatio, kecil ? 1 : 1.25); }
    kotak = cv.getBoundingClientRect(); atas = kotak.top + scrollY;
    const W = cv.clientWidth, H = cv.clientHeight, f = parseFloat(getComputedStyle(nama).fontSize);
    cv.width = W * q; cv.height = H * q;
    gl.viewport(0, 0, cv.width, cv.height);
    z = kecil ? .4 : clamp((W / H) * .5, .5, .78);
    const x = hurufI.offsetLeft + hurufI.offsetWidth / 2, y = nama.offsetTop - nama.offsetHeight * .58 + f * .1;
    home = [((x * 2 - W) / H) * 1.9, (-(y * 2 - H) / H) * 1.9 + z * (kecil ? .66 : .5)];
    cv.dataset.gpu = `${langkah} ${q.toFixed(2)}`;
  };
  const pt = (e: PointerEvent) => [(((e.clientX - kotak.left) * 2 - kotak.width) / kotak.height) * 1.9, (-((e.clientY + scrollY - atas) * 2 - kotak.height) / kotak.height) * 1.9];
  const draw = () => {
    gl.uniform2f(U.r, cv.width, cv.height); gl.uniform2f(U.b, b[0], b[1]); gl.uniform2f(U.m, m[0], m[1]);
    gl.uniform2f(U.v, clamp(vel[0] * 6, -1, 1), clamp(vel[1] * 6, -1, 1));
    gl.uniform1f(U.t, T); gl.uniform1f(U.k, k); gl.uniform1f(U.z, z); gl.uniform1f(U.s, langkah);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (n: number) => {
    const dt = Math.min(50, n - last || 16);
    last = n; T += dt / 1000;
    // laptop lemah: kurangi langkah dulu, baru resolusi
    if (dt > 26) { if (++lambat > 24) { lambat = 0; if (langkah > 28) langkah -= 8; else if (q > .55) q *= .8; size(); } }
    else lambat = Math.max(0, lambat - 1);
    const g = hold ? [mt[0] - off[0], mt[1] - off[1]] : home, s = hold ? .3 : .035, f = hold ? .5 : .9;
    for (const i of [0, 1]) { vel[i] = (vel[i] + (g[i] - b[i]) * s) * f; b[i] += vel[i]; m[i] += (mt[i] - m[i]) * .16; }
    k += (kt - k) * .08;
    draw();
    raf = requestAnimationFrame(loop);
  };
  const atur = () => {
    const jalan = tampak && !document.hidden;
    if (jalan && !raf) { last = 0; raf = requestAnimationFrame(loop); }
    else if (!jalan) { cancelAnimationFrame(raf); raf = 0; }
    cv.dataset.jalan = String(jalan);
  };

  size(); b = [...home];
  saatUkuranBerubah(() => { size(); if (still) { b = [...home]; draw(); } });
  document.fonts.ready.then(() => { size(); b = [...home]; if (still) draw(); });
  if (still) return draw();

  $('#hint').classList.remove('invisible');
  cv.onpointermove = (e) => { mt = pt(e); kt = 1; };
  cv.onpointerleave = () => { if (!hold) kt = 0; };
  cv.onpointerdown = (e) => {
    mt = pt(e);
    if (Math.hypot(mt[0] - b[0], mt[1] - b[1]) < 1.25 * z) { hold = true; off = [mt[0] - b[0], mt[1] - b[1]]; cv.setPointerCapture(e.pointerId); cv.classList.add('hold'); }
  };
  cv.onpointerup = cv.onpointercancel = (e) => { hold = false; cv.classList.remove('hold'); if (e.pointerType !== 'mouse') kt = 0; };
  const io = new IntersectionObserver(([e]) => { tampak = e.isIntersecting; atur(); });
  io.observe(cv);
  document.addEventListener('visibilitychange', atur);
  cv.addEventListener('webglcontextlost', () => { io.disconnect(); document.removeEventListener('visibilitychange', atur); cancelAnimationFrame(raf); cv.remove(); });
};
