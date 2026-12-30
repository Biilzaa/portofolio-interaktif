import { COBIT, hasilRisiko, hasilSla } from '../data/audit';
import { $, $$, salin } from './dom';
import { bunyi } from './suara';
import { tekanSatu } from './tab';

const tulis = (id: string, judul: string, isi: string) => { $(`${id} strong`).textContent = judul; $(`${id} p`).textContent = isi; };

const mx = $$('#mx button');
mx.forEach((b) => (b.onclick = () => {
  tekanSatu(mx, b);
  const h = hasilRisiko(+b.dataset.y!, +b.dataset.x!);
  tulis('#mxout', h.judul, h.saran);
  bunyi('tick');
}));

const dom = $$('#dom button');
dom.forEach((b, i) => (b.onclick = () => { tekanSatu(dom, b); tulis('#domout', COBIT[i][1], COBIT[i][2]); bunyi('tick'); }));

const jam = $<HTMLInputElement>('#jam');
jam.oninput = () => {
  const h = hasilSla(+jam.value), bar = $('#slabar');
  $('#jamtxt').textContent = `${jam.value} jam`;
  bar.style.transform = `scaleX(${+jam.value / 12})`;
  bar.style.background = h.warna;
  tulis('#slaout', h.judul, h.saran);
  bunyi('tick', 0, 1 + +jam.value / 24);
};

const dicoba = new Set(['t0']);
$('.cases').addEventListener('dipilih', (e) => {
  dicoba.add((e.target as HTMLElement).id);
  $('#maju').textContent = `${dicoba.size}/3 metode dicoba`;
  $('#majubar').style.transform = `scaleX(${dicoba.size / 3})`;
});

$('#salinsim').onclick = () => {
  const m = $('#mx [aria-pressed=true]').dataset, isi = (id: string) => `${$(`${id} strong`).textContent}. ${$(`${id} p`).textContent}`;
  salin([
    'Ringkasan simulasi audit (contoh metode, bukan temuan)',
    `Matriks risiko: kemungkinan ${m.y}, dampak ${m.x}. ${isi('#mxout')}`,
    `COBIT 2019: ${isi('#domout')}`,
    `SLA: tiket selesai dalam ${jam.value} jam, batas 8 jam. ${isi('#slaout')}`,
  ].join('\n'), 'Ringkasan simulasi tersalin');
};
