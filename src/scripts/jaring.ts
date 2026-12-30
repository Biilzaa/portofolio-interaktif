// Peta keahlian yang lentur: tiap simpul diikat pegas ke tempat asalnya dan ke tetangganya.
import { $, $$, layarKecil, saatUkuranBerubah, still } from './dom';
import { bunyi } from './suara';

const wadah = $('#jaring'), svg = $<SVGElement>('#jaring > svg'), tuju = $<HTMLAnchorElement>('#kl');
const S = $$('.simpul', wadah).map((el, i) => ({ el, i, ax: 0, ay: 0, x: 0, y: 0, vx: 0, vy: 0, tahan: false }));
const G = S.filter((s) => s.el.dataset.induk).map((s) => {
  const garis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  svg.append(garis);
  return { garis, a: S.find((o) => o.el.dataset.id === s.el.dataset.induk)!, b: s };
});
let raf = 0, tampak = false, kx = -999, ky = -999;

const ukur = () => { S.forEach((s) => { s.ax = s.el.offsetLeft; s.ay = s.el.offsetTop; }); gambar(); };
const gambar = () => {
  S.forEach((s) => (s.el.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px)`));
  G.forEach(({ garis, a, b }) => {
    garis.setAttribute('x1', (a.ax + a.x).toFixed(1)); garis.setAttribute('y1', (a.ay + a.y).toFixed(1));
    garis.setAttribute('x2', (b.ax + b.x).toFixed(1)); garis.setAttribute('y2', (b.ay + b.y).toFixed(1));
  });
};
const loop = (t: number) => {
  G.forEach(({ a, b }) => {
    const dx = (a.x - b.x) * .035, dy = (a.y - b.y) * .035;
    a.vx -= dx; a.vy -= dy; b.vx += dx; b.vy += dy;
  });
  S.forEach((s) => {
    if (s.tahan) { s.vx = s.vy = 0; return; }
    // mengambang pelan, dan menyingkir sedikit dari kursor
    const mx = s.ax + s.x - kx, my = s.ay + s.y - ky, d = Math.hypot(mx, my) || 1, dorong = d < 150 ? (1 - d / 150) * .35 : 0;
    s.vx = (s.vx + (Math.sin(t / 1100 + s.i * 1.7) * 5 - s.x) * .03 + (mx / d) * dorong) * .88;
    s.vy = (s.vy + (Math.cos(t / 1300 + s.i * 2.3) * 5 - s.y) * .03 + (my / d) * dorong) * .88;
    s.x += s.vx; s.y += s.vy;
  });
  gambar();
  raf = requestAnimationFrame(loop);
};
const atur = () => {
  const jalan = tampak && !document.hidden && !still;
  if (jalan && !raf) raf = requestAnimationFrame(loop);
  else if (!jalan) { cancelAnimationFrame(raf); raf = 0; }
  wadah.dataset.jalan = String(jalan);
};

const pilih = (s: (typeof S)[0]) => {
  const { id, induk, isi, href, label, tab } = s.el.dataset;
  S.forEach((o) => { if (o.el.tagName === 'BUTTON') o.el.setAttribute('aria-pressed', String(o === s)); });
  G.forEach(({ garis, a, b }) => {
    const nyala = a === s || b === s;
    garis.classList.toggle('nyala', nyala);
    if (b !== s) b.el.classList.toggle('terkait', nyala || b.el.dataset.id === induk && !id);
    else b.el.classList.remove('terkait');
  });
  $('#kt').textContent = s.el.textContent;
  $('#kd').textContent = isi!;
  tuju.href = href!; tuju.dataset.tab = tab ?? ''; tuju.textContent = label!;
};

S.forEach((s) => {
  const { el } = s;
  if (el.tagName !== 'BUTTON') return;
  let awal: null | [number, number, number, number] = null, geser = false;
  el.onclick = () => {
    if (geser) { geser = false; return; }
    pilih(s); bunyi('pop');
    if (!still) $('.read').animate([{ opacity: .2, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'cubic-bezier(.22,1,.36,1)' });
  };
  el.onpointerdown = (e) => { if (e.button || still) return; geser = false; awal = [e.clientX, e.clientY, s.x, s.y]; el.setPointerCapture(e.pointerId); };
  el.onpointermove = (e) => {
    if (!awal) return;
    const dx = e.clientX - awal[0], dy = e.clientY - awal[1];
    if (!geser && Math.hypot(dx, dy) < 6) return;
    geser = s.tahan = true; el.classList.add('hold');
    s.x = awal[2] + dx; s.y = awal[3] + dy;
  };
  el.onpointerup = el.onpointercancel = (e) => {
    awal = null; s.tahan = false; el.classList.remove('hold');
    if (geser) bunyi('pantul');
    if (e.type === 'pointercancel') geser = false;
  };
});
if (matchMedia('(hover:hover)').matches) {
  let k = wadah.getBoundingClientRect();
  wadah.addEventListener('pointerenter', () => { k = wadah.getBoundingClientRect(); });
  wadah.addEventListener('pointermove', (e) => { kx = e.clientX - k.left; ky = e.clientY - k.top; }, { passive: true });
  wadah.addEventListener('pointerleave', () => { kx = ky = -999; });
}
new IntersectionObserver(([e]) => { tampak = e.isIntersecting; atur(); }).observe(wadah);
document.addEventListener('visibilitychange', atur);
new ResizeObserver(ukur).observe(wadah);
layarKecil.addEventListener('change', ukur);
saatUkuranBerubah(ukur);
ukur();
pilih(S.find((s) => s.el.getAttribute('aria-pressed') === 'true')!);
