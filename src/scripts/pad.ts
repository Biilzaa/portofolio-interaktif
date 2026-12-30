import { TUTS } from '../data/konten';
import { $, $$, still } from './dom';
import { bunyi } from './suara';
import { tekanSatu } from './tab';

const pad = $('#pad'), keys = $$('.key'), tuju = $<HTMLAnchorElement>('#kl');
const pilih = (b: HTMLElement) => {
  tekanSatu(keys, b);
  $('#kt').textContent = $('span', b).textContent;
  $('#kd').textContent = b.dataset.isi!;
  tuju.href = b.dataset.href!;
  tuju.dataset.tab = b.dataset.tab ?? '';
  tuju.textContent = `Lihat di: ${b.dataset.label}`;
  if (!still) $('.read').animate([{ opacity: .2, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'cubic-bezier(.22,1,.36,1)' });
  bunyi('thock');
};
keys.forEach((b) => (b.onclick = () => pilih(b)));

let tampak = false;
new IntersectionObserver(([e]) => (tampak = e.isIntersecting), { threshold: .4 }).observe(pad);
addEventListener('keydown', (e) => {
  const k = keys[TUTS.indexOf(e.key)];
  if (!k || !tampak || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || (e.target as Element).closest?.('input')) return;
  e.preventDefault();
  k.classList.add('down');
  pilih(k);
});
const lepas = () => keys.forEach((k) => k.classList.remove('down'));
addEventListener('keyup', lepas);
addEventListener('blur', lepas);

if (!still && matchMedia('(hover:hover) and (min-width:768px)').matches)
  $('#skill').addEventListener('pointermove', (e) => {
    pad.style.transform = `perspective(1300px) rotateX(${14 - (e.clientY / innerHeight - .5) * 16}deg) rotateY(${(e.clientX / innerWidth - .5) * 16}deg) rotateZ(-3deg)`;
  }, { passive: true });
