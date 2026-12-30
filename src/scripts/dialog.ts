import { $, $$ } from './dom';
import { pasang } from './gaya';

export const buka = (d: HTMLDialogElement) => { if (!d.open) d.showModal(); };

export const perbesar = (judul: string, asal: HTMLImageElement) => {
  const g = new Image(asal.width, asal.height);
  g.src = asal.src; g.alt = asal.alt;
  $('#ztxt').textContent = judul;
  $('#zisi').replaceChildren(g);
  buka($('#zoom'));
};

export const bukaGaya = () => {
  buka($('#gaya'));
  pasang();
};

$$<HTMLDialogElement>('dialog').forEach((d) => {
  d.addEventListener('click', (e) => { if (e.target === d || (e.target as Element).closest('[data-tutup]')) d.close(); });
});
$$('[data-zoom]').forEach((b) => {
  b.setAttribute('aria-label', `Perbesar gambar: ${b.dataset.zoom}`);
  b.onclick = () => perbesar(b.dataset.zoom!, $<HTMLImageElement>('img', b));
});
$('#bukagaya').onclick = bukaGaya;
