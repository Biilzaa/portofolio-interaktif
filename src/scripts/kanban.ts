import { KOLOM } from '../data/konten';
import { $, $$, clamp, still } from './dom';
import { bunyi } from './suara';
import { tekanSatu } from './tab';

const kols = $$('#kan .col'), tugas = $$('#kan .task'), kata = $('#kansay');
const kolomDari = (t: HTMLElement) => kols.indexOf(t.parentElement!);
const nama = (t: HTMLElement) => $('span', t).textContent;
const label = (t: HTMLElement) => {
  const c = kolomDari(t), b = $('button', t);
  b.textContent = c < 2 ? `Pindah ke ${KOLOM[c + 1].toLowerCase()}` : 'Kembalikan ke rencana';
  b.setAttribute('aria-label', `${b.textContent}: ${nama(t)}`);
};
const lonjak = (t: HTMLElement, delay = 0) => still || t.animate([{ transform: 'scale(.9) rotate(-3deg)' }, { transform: 'none' }], { duration: 320, delay, easing: 'cubic-bezier(.34,1.56,.64,1)' });
// mulai dari posisi lama, lalu meluncur ke posisi sekarang
const luncur = (t: HTMLElement, a: DOMRect) => {
  const b = t.getBoundingClientRect();
  if (!still) t.animate([{ transform: `translate(${a.x - b.x}px,${a.y - b.y}px)`, zIndex: 20 }, { transform: 'none', zIndex: 20 }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' });
};

const pindah = (t: HTMLElement, c: number) => {
  const a = t.getBoundingClientRect();
  t.style.transform = '';
  if (c < 0 || c > 2 || c === kolomDari(t)) return luncur(t, a);
  const fokus = t.contains(document.activeElement);
  kols[c].append(t);
  label(t);
  if (fokus) $('button', t).focus({ preventScroll: true });
  kols.forEach((k) => ($('.jml', k).textContent = String($$('.task', k).length)));
  if ($$('.task', kols[2]).length === tugas.length) {
    kata.textContent = `"${nama(t)}" sekarang di Selesai. Semua tugas selesai!`;
    tugas.forEach((x, i) => { lonjak(x, i * 70); bunyi('pop', i * .07, 1 + i * .18); });
  } else {
    kata.textContent = `"${nama(t)}" sekarang di ${KOLOM[c]}.`;
    luncur(t, a);
    bunyi('pop');
  }
};

tugas.forEach((t) => {
  label(t);
  $('button', t).onclick = () => pindah(t, (kolomDari(t) + 1) % 3);
  let s: null | [number, number, number] = null;
  const di = (e: PointerEvent) => kols.indexOf(document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('.col')!);
  t.onpointerdown = (e) => {
    if (e.button || (e.target as Element).closest('button')) return;
    s = [e.clientX, e.clientY, e.clientX];
    t.setPointerCapture(e.pointerId);
    t.classList.add('hold');
  };
  t.onpointermove = (e) => {
    if (!s) return;
    const sentuh = e.pointerType === 'touch', dx = e.clientX - s[0];
    // jari: hanya mendatar, supaya halaman tetap bisa digulir ke atas dan bawah
    t.style.transform = `translate(${dx}px,${sentuh ? 0 : e.clientY - s[1]}px) rotate(${clamp((e.clientX - s[2]) * .9, -12, 12)}deg)`;
    s[2] += (e.clientX - s[2]) * .3;
    const c = sentuh ? kolomDari(t) + (Math.abs(dx) > 56 ? Math.sign(dx) : 0) : di(e);
    kols.forEach((k, i) => k.classList.toggle('over', i === c));
  };
  t.onpointerup = t.onpointercancel = (e) => {
    if (!s) return;
    const dx = e.clientX - s[0], c = kolomDari(t);
    const tujuan = e.type !== 'pointerup' ? c : e.pointerType === 'touch' ? c + (Math.abs(dx) > 56 ? Math.sign(dx) : 0) : di(e);
    s = null;
    t.classList.remove('hold');
    kols.forEach((k) => k.classList.remove('over'));
    pindah(t, tujuan);
  };
});

const seg = $$('#seg button'), daftar = $$('.daftar');
seg.forEach((b, i) => (b.onclick = () => { tekanSatu(seg, b); daftar.forEach((d, j) => (d.hidden = i !== j)); }));
