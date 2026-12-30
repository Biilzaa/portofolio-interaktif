// Semua gerak yang terikat gulir. Posisi diukur sekali di ukur(), bukan di tiap frame.
import { $, $$, clamp, still, saatUkuranBerubah } from './dom';

const stack = $('#stack'), cases = $$('.case'), faces = $$('.face');
const pita = $('#tape'), lit = $('#lit'), kata = $$('span', lit), drips = $$<SVGElement>('.drip');
const road = $('#road'), isi = $('#isijalur'), isiSvg = $<SVGElement>('svg', isi), stops = $$('.stop');

let H = 0, lebar = false, tapeW = 1, litT = 0, litH = 0, caseT: number[] = [], dripT: number[] = [];
let roadT = 0, roadH = 0, ys: number[] = [];

const ukur = () => {
  const y = scrollY, top = (e: Element) => e.getBoundingClientRect().top + y;
  H = innerHeight; lebar = innerWidth > 1000;
  tapeW = pita.scrollWidth / 4;
  litT = top(lit); litH = lit.offsetHeight;
  // kartu bersifat sticky, jadi posisi aslinya dihitung dari tumpukannya
  let t = top(stack);
  caseT = cases.map((c) => { const a = t; t += c.offsetHeight + 36; return a; });
  dripT = drips.map((d) => top(d.parentElement!));
  roadT = top(road); roadH = road.offsetHeight;
  const p = stops.map((s) => [s.offsetLeft + 18, s.offsetTop + 17, s.offsetTop + s.offsetHeight]);
  ys = p.map((a) => a[1]);
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 1; i < p.length; i++) {
    const [a, , q] = p[i - 1], [c, e] = p[i];
    d += `L${a} ${q - 6}C${a} ${e + 6} ${c} ${q - 30} ${c} ${e}`;
  }
  $$('path', road).forEach((x) => x.setAttribute('d', d));
};

// y mengejar posisi gulir sedikit demi sedikit, supaya geraknya tidak patah-patah saat roda mouse diputar
let antre = false, y = scrollY;
const frame = () => {
  y += (scrollY - y) * .18;
  antre = Math.abs(scrollY - y) > .5;
  if (antre) requestAnimationFrame(frame); else y = scrollY;
  if (y < H * 2) pita.style.transform = `translateX(${-((y * .45) % tapeW)}px)`;
  const p = (y + H * .82 - litT) / (litH + H * .22);
  kata.forEach((w, i) => w.classList.toggle('on', i / kata.length < p));
  faces.forEach((f, i) => {
    if (i > 1) return;
    const t = lebar ? clamp(1 - (caseT[i + 1] - y - 120) / (H * .8)) : 0;
    f.style.transform = t ? `scale(${1 - t * .07}) rotate(${t * (i ? 1 : -1) * 1.2}deg)` : '';
  });
  drips.forEach((d, i) => {
    const t = dripT[i] - y;
    if (t < H && t > -300) d.style.transform = `scaleY(${.35 + .75 * clamp((H - t) / (H * .9))})`;
  });
  // jalur koral dibuka lewat dua geseran yang saling meniadakan, jadi garisnya sendiri diam
  const at = clamp(y + H * .66 - roadT, 0, roadH);
  isi.style.transform = `translateY(${at - roadH}px)`;
  isiSvg.style.transform = `translateY(${roadH - at}px)`;
  stops.forEach((s, i) => s.classList.toggle('on', at >= ys[i] - 4));
};
const minta = () => { if (!antre) { antre = true; requestAnimationFrame(frame); } };

const segarkan = () => { ukur(); if (!still) minta(); };
let tunggu = 0;
new ResizeObserver(() => { clearTimeout(tunggu); tunggu = window.setTimeout(segarkan, 100); }).observe(document.body);
saatUkuranBerubah(segarkan);
ukur();
if (still) { kata.forEach((w) => w.classList.add('on')); stops.forEach((s) => s.classList.add('on')); }
else { addEventListener('scroll', minta, { passive: true }); minta(); }

// penanda navigasi: bagian yang memotong garis 40% layar
const TANDA = { proyek: 'proyek', audit: 'audit', skill: 'keahlian', latar: 'latar', github: 'latar', kontak: 'kontak' };
const terlihat = new Set<string>();
const io = new IntersectionObserver((es) => {
  es.forEach((e) => (e.isIntersecting ? terlihat.add(e.target.id) : terlihat.delete(e.target.id)));
  const kini = Object.entries(TANDA).findLast(([id]) => terlihat.has(id))?.[1];
  $$<HTMLAnchorElement>('#tautan a').forEach((a) => (a.hash === '#' + kini ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  const a = document.querySelector<HTMLElement>('#tautan [aria-current]'), pil = $('#pil');
  pil.style.opacity = a ? '1' : '0';
  if (a) { pil.style.width = `${a.offsetWidth}px`; pil.style.transform = `translateX(${a.offsetLeft}px)`; }
}, { rootMargin: '-40% 0px -60% 0px' });
Object.keys(TANDA).forEach((id) => io.observe($('#' + id)));

export const lompat = (hash: string) => {
  const el = $(hash), i = cases.indexOf(el);
  if (i >= 0 && lebar) scrollTo({ top: caseT[i] - 88 - i * 16 });
  else el.scrollIntoView();
  history.replaceState(null, '', hash);
  if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
  el.style.outline = 'none';
  el.focus({ preventScroll: true });
};
