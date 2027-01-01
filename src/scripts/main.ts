import { EMAIL, GAME } from '../data/konten';
import { $, $$, still } from './dom';
import { lompat } from './gulir';
import { gantiSuara } from './suara';
import { pilihTab } from './tab';
import maskot from './maskot';
import './stiker';
import './kanban';
import './jaring';
import './gerak';
import './palet';

// navigasi
const nav = $('#nav'), menu = $('#menu');
const setMenu = (o: boolean) => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', String(o)); menu.setAttribute('aria-label', o ? 'Tutup menu' : 'Buka menu'); };
menu.onclick = () => setMenu(!nav.classList.contains('open'));
$('#tautan').onclick = (e) => { if ((e.target as Element).closest('a')) setMenu(false); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
addEventListener('pointerdown', (e) => { if (!nav.contains(e.target as Node)) setMenu(false); });
$('#bukapalet').addEventListener('click', () => setMenu(false));
$('#suara').onclick = gantiSuara;

if (!still) {
  if (matchMedia('(hover:hover)').matches) $$('.glass').forEach((g) => {
    let r = g.getBoundingClientRect();
    g.addEventListener('pointerenter', () => { r = g.getBoundingClientRect(); });
    g.addEventListener('pointermove', (e) => { g.style.setProperty('--gx', `${e.clientX - r.left}px`); g.style.setProperty('--gy', `${e.clientY - r.top}px`); }, { passive: true });
  });
}

// tautan ke kartu tumpuk atau tab tertentu butuh posisi yang dihitung sendiri
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a || e.defaultPrevented || !(a.dataset.tab || document.querySelector(a.hash)?.matches('.case'))) return;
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

// Di HP, mailto membuka aplikasi email. Di laptop sering tidak ada aplikasinya, jadi langsung ke halaman tulis Gmail.
if (matchMedia('(hover:hover)').matches) {
  const surel = $<HTMLAnchorElement>('#email');
  surel.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=Halo%20Diwan`; surel.target = '_blank';
}

// WebGL menunggu halaman selesai supaya tidak menghalangi muatan awal
const nanti = () => ('requestIdleCallback' in window ? requestIdleCallback(maskot, { timeout: 1500 }) : setTimeout(maskot, 200));
document.readyState === 'complete' ? nanti() : addEventListener('load', nanti);
