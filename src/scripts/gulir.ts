// Semua gerak yang terikat gulir. Posisi diukur sekali di ukur(), bukan di tiap frame.
import { $, $$, clamp, still, saatUkuranBerubah } from './dom';

const stack = $('#stack'), cases = $$('.case'), faces = $$('.face');
const pita = $('#tape'), lit = $('#lit'), kata = $$('span', lit), drips = $$<SVGElement>('.drip');

const maju = $('#maju');
let panjang = 1, H = 0, lebar = false, tapeW = 1, litT = 0, litH = 0, caseT: number[] = [], dripT: number[] = [];

const ukur = () => {
  const y = scrollY, top = (e: Element) => e.getBoundingClientRect().top + y;
  H = innerHeight; lebar = innerWidth > 1000;
  panjang = document.documentElement.scrollHeight - H;
  tapeW = pita.scrollWidth / 4;
  litT = top(lit); litH = lit.offsetHeight;
  // kartu bersifat sticky, jadi posisi aslinya dihitung dari tumpukannya
  let t = top(stack);
  caseT = cases.map((c) => { const a = t; t += c.offsetHeight + 36; return a; });
  dripT = drips.map((d) => top(d.parentElement!));
};

// y mengejar posisi gulir sedikit demi sedikit, supaya geraknya tidak patah-patah saat roda mouse diputar
let antre = false, y = scrollY;
const frame = () => {
  y += (scrollY - y) * .18;
  antre = Math.abs(scrollY - y) > .5;
  if (antre) requestAnimationFrame(frame); else y = scrollY;
  if (y < H * 2) pita.style.transform = `translateX(${-((y * .45) % tapeW)}px)`;
  maju.style.transform = `scaleX(${clamp(y / panjang)})`;
  const p = (y + H * .82 - litT) / (litH + H * .22);
  kata.forEach((w, i) => w.classList.toggle('on', i / kata.length < p));
  faces.forEach((f, i) => {
    if (!lebar) {
      // di HP tiap kartu membesar dan menegak saat naik dari bawah layar
      const t = clamp(1 - (H - caseT[i] + y) / (H * .55));
      f.style.transform = t ? `translateY(${t * 50}px) scale(${1 - t * .1}) rotate(${t * (i % 2 ? 4 : -4)}deg)` : '';
      return;
    }
    if (i > 1) return;
    const t = clamp(1 - (caseT[i + 1] - y - 120) / (H * .8));
    f.style.transform = t ? `scale(${1 - t * .07}) rotate(${t * (i ? 1 : -1) * 1.2}deg)` : '';
  });
  drips.forEach((d, i) => {
    const t = dripT[i] - y;
    if (t < H && t > -300) d.style.transform = `scaleY(${.35 + .75 * clamp((H - t) / (H * .9))})`;
  });
};
const minta = () => { if (!antre) { antre = true; requestAnimationFrame(frame); } };

const segarkan = () => { ukur(); if (!still) minta(); };
let tunggu = 0;
new ResizeObserver(() => { clearTimeout(tunggu); tunggu = window.setTimeout(segarkan, 100); }).observe(document.body);
saatUkuranBerubah(segarkan);
ukur();
if (still) { kata.forEach((w) => w.classList.add('on')); }
else { addEventListener('scroll', minta, { passive: true }); minta(); }

// penanda navigasi: bagian yang memotong garis 40% layar
const TANDA = { proyek: 'proyek', audit: 'audit', skill: 'keahlian', sertifikat: 'sertifikat', kontak: 'kontak' };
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
