// Peta keahlian yang lentur: tiap simpul diikat pegas ke tempatnya dan ke simpul di atasnya.
import { $, $$, layarKecil, saatUkuranBerubah, still } from './dom';
import { bunyi } from './suara';

const wadah = $('#jaring'), svg = $<SVGElement>('#jaring > svg'), tuju = $<HTMLAnchorElement>('#kl');
const S = $$('.simpul', wadah).map((el, i) => ({ el, i, ax: 0, ay: 0, x: 0, y: 0, vx: 0, vy: 0, tahan: false }));
const G = S.filter((s) => s.el.dataset.induk).map((s) => {
  const garis = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  garis.setAttribute('class', 'garis');
  svg.append(garis);
  return { garis, a: S[+s.el.dataset.induk!], b: s };
});
const T = S.filter((s) => s.el.tagName === 'BUTTON');
// sebelum disentuh, pilihannya berpindah sendiri
let kini = T[0], tur = 0, dipakai = false;
let raf = 0, tampak = false, kx = -999, ky = -999;

const ukur = () => { S.forEach((s) => { s.ax = s.el.offsetLeft + s.el.offsetWidth / 2; s.ay = s.el.offsetTop + s.el.offsetHeight / 2; }); gambar(); };
const gambar = () => {
  S.forEach((s) => (s.el.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px)`));
  G.forEach(({ garis, a, b }) => {
    const [x1, y1, x2, y2] = [a.ax + a.x, a.ay + a.y, b.ax + b.x, b.ay + b.y].map((n) => +n.toFixed(1));
    // dari logo ke tiap bidang garisnya siku, ke bawahnya lurus
    garis.setAttribute('d', a.i ? `M${x1} ${y1}L${x2} ${y2}` : `M${x1} ${y1}V${(y1 + y2) / 2}H${x2}V${y2}`);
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
    s.vx = (s.vx + (Math.sin(t / 1100 + s.i * 1.7) * 3 - s.x) * .03 + (mx / d) * dorong) * .88;
    s.vy = (s.vy + (Math.cos(t / 1300 + s.i * 2.3) * 3 - s.y) * .03 + (my / d) * dorong) * .88;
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
  clearInterval(tur);
  if (jalan && !dipakai) tur = window.setInterval(() => pilih(T[(T.indexOf(kini) + 6) % T.length]), 2600);
};

const pilih = (s: (typeof S)[0]) => {
  kini = s;
  const { isi, href, label, tab } = s.el.dataset;
  T.forEach((o) => o.el.setAttribute('aria-pressed', String(o === s)));
  // nyalakan jalur dari logo sampai ke keahlian ini
  G.forEach(({ garis }) => garis.classList.remove('nyala'));
  for (let b = s; b !== S[0]; ) { const g = G.find((g) => g.b === b)!; g.garis.classList.add('nyala'); b = g.a; }
  $('#kt').textContent = s.el.textContent;
  $('#kd').textContent = isi!;
  tuju.href = href!; tuju.dataset.tab = tab ?? ''; tuju.textContent = label!;
  if (!still) $('#baca').animate([{ opacity: .2, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'cubic-bezier(.22,1,.36,1)' });
};

// pembaca layar hanya diberi tahu kalau pengunjung sendiri yang memilih
const pakai = () => { dipakai = true; clearInterval(tur); $('#baca').setAttribute('aria-live', 'polite'); };
$('#baca').addEventListener('pointerdown', pakai);
$('#baca').addEventListener('focusin', pakai);
wadah.addEventListener('focusin', pakai);

T.forEach((s) => {
  const { el } = s;
  let awal: null | [number, number, number, number] = null, geser = false;
  el.onclick = () => {
    if (geser) { geser = false; return; }
    pakai(); pilih(s); bunyi('pop');
  };
  el.onpointerdown = (e) => { pakai(); if (e.button || still) return; geser = false; awal = [e.clientX, e.clientY, s.x, s.y]; el.setPointerCapture(e.pointerId); };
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
pilih(kini);
