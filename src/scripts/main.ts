import { EMAIL, GAME } from '../data/konten';
import { $, $$, kabar, salin, still } from './dom';
import { lompat } from './gulir';
import { gantiSuara } from './suara';
import { pilihTab } from './tab';
import maskot from './maskot';
import './stiker';
import './kanban';
import './jaring';
import './terminal';
import './palet';

// navigasi dan maskot
const nav = $('#nav'), menu = $('#menu');
const setMenu = (o: boolean) => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', String(o)); menu.textContent = o ? 'Tutup' : 'Menu'; };
menu.onclick = () => setMenu(!nav.classList.contains('open'));
$('#tautan').onclick = (e) => { if ((e.target as Element).closest('a')) setMenu(false); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
$('#suara').onclick = gantiSuara;

const mata = $$<SVGElement>('.eye'), pupil = $$<SVGElement>('.pupil');
addEventListener('pointerdown', () => {
  mata.forEach((c) => c.setAttribute('r', '.6'));
  setTimeout(() => mata.forEach((c) => c.setAttribute('r', '3')), 140);
}, { passive: true });
if (!still) {
  addEventListener('pointermove', (e) => { const t = `translate(${(e.clientX / innerWidth - .5) * 4.6}px,${(e.clientY / innerHeight - .5) * 4.6}px)`; pupil.forEach((p) => (p.style.transform = t)); }, { passive: true });
  if (matchMedia('(hover:hover)').matches) $$('.glass').forEach((g) => {
    let r = g.getBoundingClientRect();
    g.addEventListener('pointerenter', () => { r = g.getBoundingClientRect(); });
    g.addEventListener('pointermove', (e) => { g.style.setProperty('--gx', `${e.clientX - r.left}px`); g.style.setProperty('--gy', `${e.clientY - r.top}px`); }, { passive: true });
  });
}

// kartu yang miring mengikuti kursor
if (!still && matchMedia('(hover:hover)').matches) $$('.miring').forEach((k) => {
  let r = k.getBoundingClientRect();
  k.addEventListener('pointerenter', () => { r = k.getBoundingClientRect(); });
  k.addEventListener('pointermove', (e) => { k.style.transform = `perspective(900px) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 14}deg) rotateY(${((e.clientX - r.left) / r.width - .5) * 14}deg)`; }, { passive: true });
  k.addEventListener('pointerleave', () => { k.style.transform = ''; });
});

// tautan ke kartu tumpuk atau tab tertentu butuh posisi yang dihitung sendiri
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a || !(a.dataset.tab || document.querySelector(a.hash)?.matches('.case'))) return;
  e.preventDefault();
  if (a.dataset.tab) pilihTab(a.dataset.tab);
  lompat(a.hash);
});

$('#play').onclick = () => {
  const f = document.createElement('iframe');
  f.src = GAME; f.title = 'Game Pos Batas Lintang'; f.allow = 'fullscreen';
  $('#stage').replaceChildren(f);
  f.focus();
};

$('#copy').onclick = () => salin(EMAIL, 'Alamat email tersalin');

// CV belum tentu sudah ditaruh di public/, jadi dicek dulu supaya pengunjung tidak mendarat di 404
const cv = $<HTMLAnchorElement>('#cv');
let siap = false;
cv.addEventListener('click', async (e) => {
  if (siap) { siap = false; return; }
  e.preventDefault();
  const ada = await fetch(cv.href, { method: 'HEAD' }).then((r) => r.ok && !!r.headers.get('content-type')?.includes('pdf'), () => false);
  if (ada) { siap = true; cv.click(); }
  else kabar('CV belum diunggah. Silakan minta lewat email.');
});

// WebGL menunggu halaman selesai supaya tidak menghalangi muatan awal
const nanti = () => ('requestIdleCallback' in window ? requestIdleCallback(maskot, { timeout: 1500 }) : setTimeout(maskot, 200));
document.readyState === 'complete' ? nanti() : addEventListener('load', nanti);
