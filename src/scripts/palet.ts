import { $, $$ } from './dom';
import { buka, bukaGaya } from './dialog';
import { lompat } from './gulir';
import { gantiSuara } from './suara';
import { pilihTab } from './tab';

const palet = $<HTMLDialogElement>('#palet'), cari = $<HTMLInputElement>('#pcari'), semua = $$('[role=option]', palet);
let hasil = semua, i = 0;

const tandai = (n: number) => {
  i = (n + hasil.length) % (hasil.length || 1);
  semua.forEach((o) => o.setAttribute('aria-selected', String(o === hasil[i])));
  cari.setAttribute('aria-activedescendant', hasil[i]?.id ?? '');
  hasil[i]?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
};
const saring = () => {
  const q = cari.value.trim().toLowerCase();
  hasil = semua.filter((o) => !(o.hidden = !o.textContent!.toLowerCase().includes(q)));
  $('#pkosong').hidden = hasil.length > 0;
  tandai(0);
};
const jalankan = (o?: HTMLElement) => {
  if (!o) return;
  const a = o.dataset.aksi!;
  palet.close();
  if (a[0] === '#') { if (o.dataset.tab) pilihTab(o.dataset.tab); lompat(a); }
  else if (a === 'main') { lompat('#game'); document.querySelector<HTMLElement>('#play')?.click(); }
  else if (a === 'gaya') bukaGaya();
  else if (a === 'suara') gantiSuara();
  else $(a === 'email' ? '#copy' : '#cv').click();
};
const bukaPalet = () => { cari.value = ''; saring(); buka(palet); cari.focus(); };

cari.oninput = saring;
cari.onkeydown = (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); tandai(i + (e.key === 'ArrowDown' ? 1 : -1)); }
  else if (e.key === 'Enter') { e.preventDefault(); jalankan(hasil[i]); }
};
semua.forEach((o) => { o.onclick = () => jalankan(o); o.onpointermove = () => { if (o !== hasil[i]) tandai(hasil.indexOf(o)); }; });
$('#bukapalet').onclick = bukaPalet;
addEventListener('keydown', (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'k') return;
  e.preventDefault();
  if (palet.open) palet.close();
  else if (!document.querySelector('dialog[open]')) bukaPalet();
});
