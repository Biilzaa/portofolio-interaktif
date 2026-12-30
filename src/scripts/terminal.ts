// Terminal di bagian cara kerja. Isi tiap langkah diambil dari <template> yang dibuat saat build.
import { $, $$, still } from './dom';
import { bunyi } from './suara';

const layar = $('#layar'), tombol = $$('#langkah button'), masuk = $<HTMLInputElement>('#perintah');
let antre: string[] = [], jeda = 0;

const cetak = (isi: (string | Node)[], cmd: string) => {
  const p = isi.map((x) => { if (typeof x !== 'string') return x as HTMLElement; const e = document.createElement('p'); e.textContent = x; return e; });
  const c = document.createElement('p');
  c.className = 'cmd'; c.textContent = `> ${cmd}`;
  [c, ...p].forEach((e, i) => { e.style.setProperty('--n', String(i)); layar.append(e); });
  while (layar.children.length > 40) layar.firstChild!.remove();
  layar.scrollTo({ top: c.offsetTop - layar.offsetTop - 12, behavior: still ? 'instant' : 'smooth' });
  bunyi('tick');
};
const jalankan = (teks: string) => {
  const cmd = teks.trim().toLowerCase(), i = tombol.findIndex((b) => b.dataset.perintah === cmd);
  if (!cmd) return;
  if (cmd === 'bersih') return layar.replaceChildren();
  if (cmd === 'bantuan') return cetak([`Langkah: ${tombol.map((b) => b.dataset.perintah).join(', ')}`, 'Lainnya: semua, bersih, bantuan'], cmd);
  if (cmd === 'semua') { antre = tombol.map((b) => b.dataset.perintah!); return lanjut(); }
  if (i < 0) return cetak(['Perintah itu tidak ada. Ketik bantuan untuk melihat daftarnya.'], teks.trim().slice(0, 60));
  tombol.forEach((b, n) => { b.setAttribute('aria-pressed', String(n === i)); b.classList.toggle('lewat', n < i); });
  cetak([...$<HTMLTemplateElement>(`template[data-langkah=${cmd}]`).content.cloneNode(true).childNodes].filter((n) => n.nodeType === 1), cmd);
};
const lanjut = () => {
  clearTimeout(jeda);
  const c = antre.shift();
  if (!c) return;
  jalankan(c);
  jeda = window.setTimeout(lanjut, 1900);
};
const berhenti = () => { antre = []; clearTimeout(jeda); };

tombol.forEach((b) => (b.onclick = () => { berhenti(); jalankan(b.dataset.perintah!); }));
$('#jalan').onclick = () => { berhenti(); jalankan('semua'); };
$<HTMLFormElement>('#ketik').onsubmit = (e) => { e.preventDefault(); berhenti(); jalankan(masuk.value); masuk.value = ''; };
// langkah pertama berjalan sendiri saat terminal terlihat
const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); if (!layar.children.length) jalankan(tombol[0].dataset.perintah!); } }, { threshold: .3 });
io.observe(layar);
