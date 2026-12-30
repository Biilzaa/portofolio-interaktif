import { $, $$, clamp, still, saatUkuranBerubah } from './dom';
import { bunyi } from './suara';

const area = $('.story'), wrap = $('.story .wrap');
const S = $$('.stk').map((el) => ({ el, r: +el.dataset.r!, x: 0, y: 0, vx: 0, vy: 0, w: 0, h: 0, ox: 0, oy: 0, pegang: null as null | [number, number] }));
let L = 0, R = 0, A = 0, B = 0, raf = 0, rapi = false, terakhir = 0, atas = 5;

const ukur = () => {
  const a = area.getBoundingClientRect(), w = wrap.getBoundingClientRect();
  L = a.left - w.left + 6; R = a.right - w.left - 6; A = a.top - w.top + 90; B = a.bottom - w.top - 6;
  S.forEach((s) => { s.w = s.el.offsetWidth; s.h = s.el.offsetHeight; s.ox = s.el.offsetLeft; s.oy = s.el.offsetTop; });
};
const pantul = (v: number) => { if (Math.abs(v) > 2 && performance.now() - terakhir > 70) { terakhir = performance.now(); bunyi('pantul'); } };

const dinding = (s: (typeof S)[0]) => {
  const x = clamp(s.x, L - s.ox, R - s.ox - s.w), y = clamp(s.y, A - s.oy, B - s.oy - s.h);
  if (x !== s.x) { pantul(s.vx); s.x = x; s.vx *= -.6; }
  if (y !== s.y) { pantul(s.vy); s.y = y; s.vy *= -.6; }
};
// tabrakan kotak: geser di sumbu yang paling sedikit bertumpuk, lalu tukar kecepatannya
const tabrak = (a: (typeof S)[0], b: (typeof S)[0]) => {
  const dx = b.ox + b.x + b.w / 2 - a.ox - a.x - a.w / 2, dy = b.oy + b.y + b.h / 2 - a.oy - a.y - a.h / 2;
  const tx = (a.w + b.w) / 2 - Math.abs(dx), ty = (a.h + b.h) / 2 - Math.abs(dy);
  if (tx <= 0 || ty <= 0) return;
  const [p, v, d] = tx < ty ? (['x', 'vx', tx * (Math.sign(dx) || 1)] as const) : (['y', 'vy', ty * (Math.sign(dy) || 1)] as const);
  const bagi = a.pegang ? 0 : b.pegang ? 1 : .5;
  a[p] -= d * bagi; b[p] += d * (1 - bagi);
  if ((b[v] - a[v]) * d < 0) { pantul(a[v] - b[v]); [a[v], b[v]] = [b[v] * .85, a[v] * .85]; }
};

const langkah = () => {
  if (rapi) return S.forEach((s) => { s.x *= .84; s.y *= .84; if (Math.hypot(s.x, s.y) < .4) s.x = s.y = 0; });
  S.forEach((s) => { if (!s.pegang) { s.x += s.vx; s.y += s.vy; s.vx *= .95; s.vy *= .95; } });
  S.forEach((a, i) => S.slice(i + 1).forEach((b) => tabrak(a, b)));
  S.forEach(dinding);
};
const gambar = () => S.forEach((s) => (s.el.style.transform = `translate(${s.x}px,${s.y}px) rotate(${s.pegang ? clamp(s.vx * 1.2, -14, 14) : s.r}deg) scale(${s.pegang ? 1.08 : 1})`));
const loop = () => {
  langkah(); gambar();
  const gerak = S.some((s) => (rapi ? s.x || s.y : s.pegang || Math.hypot(s.vx, s.vy) > .15));
  raf = gerak ? requestAnimationFrame(loop) : 0;
};
const mulai = () => {
  if (still) { for (let i = 0; i < 240; i++) langkah(); gambar(); }
  else if (!raf) raf = requestAnimationFrame(loop);
};

S.forEach((s) => {
  s.el.onpointerdown = (e) => {
    if (e.button) return;
    rapi = false; s.pegang = [e.clientX, e.clientY]; s.vx = s.vy = 0;
    s.el.setPointerCapture(e.pointerId); s.el.classList.add('hold'); s.el.style.zIndex = String(++atas);
    if (!still) mulai();
  };
  s.el.onpointermove = (e) => {
    if (!s.pegang) return;
    const dx = e.clientX - s.pegang[0], dy = e.clientY - s.pegang[1];
    s.x += dx; s.y += dy; s.vx = s.vx * .5 + dx * .5; s.vy = s.vy * .5 + dy * .5; s.pegang = [e.clientX, e.clientY];
    if (still) gambar();
  };
  s.el.onpointerup = s.el.onpointercancel = () => {
    if (!s.pegang) return;
    s.pegang = null; s.el.classList.remove('hold');
    if (still) s.vx = s.vy = 0;
    mulai();
  };
});
$('#acak').onclick = () => { rapi = false; S.forEach((s) => { s.vx = (Math.random() - .5) * 60; s.vy = (Math.random() - .5) * 44; }); mulai(); };
$('#rapikan').onclick = () => { rapi = true; S.forEach((s) => (s.vx = s.vy = 0)); mulai(); };

ukur();
document.fonts.ready.then(ukur);
saatUkuranBerubah(() => { ukur(); if (S.some((s) => s.x || s.y)) mulai(); });
