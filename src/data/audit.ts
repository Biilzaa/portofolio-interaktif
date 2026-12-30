export const LEVEL = [
  ['Risiko rendah', 'Terima dan pantau secara berkala.'],
  ['Risiko sedang', 'Tetapkan penanggung jawab dan perkuat kontrol yang ada.'],
  ['Risiko tinggi', 'Susun rencana perlakuan dengan tenggat yang jelas.'],
  ['Risiko ekstrem', 'Tangani segera dan laporkan ke pimpinan.'],
] as const;

export const tingkat = (skor: number) => (skor >= 17 ? 3 : skor >= 10 ? 2 : skor >= 5 ? 1 : 0);

export const hasilRisiko = (kemungkinan: number, dampak: number) => {
  const skor = kemungkinan * dampak;
  const [nama, saran] = LEVEL[tingkat(skor)];
  return { judul: `${nama}, skor ${skor}`, saran };
};

export const COBIT = [
  ['EDM', 'Evaluate, Direct, Monitor', 'Tata kelola. Pimpinan menilai kebutuhan, memberi arah, dan memantau hasil.'],
  ['APO', 'Align, Plan, Organize', 'Menyelaraskan strategi TI dengan tujuan bisnis, termasuk risiko dan keamanan.'],
  ['BAI', 'Build, Acquire, Implement', 'Membangun atau membeli solusi, lalu menerapkannya dengan perubahan yang terkendali.'],
  ['DSS', 'Deliver, Service, Support', 'Menjalankan layanan harian, menangani insiden, dan menjaga keamanan operasional.'],
  ['MEA', 'Monitor, Evaluate, Assess', 'Mengukur kinerja, kontrol internal, dan kepatuhan terhadap aturan.'],
] as const;

export const hasilSla = (jam: number) => {
  const i = jam <= 6 ? 0 : jam <= 8 ? 1 : 2;
  return {
    warna: ['#8FF0C6', '#FFD978', '#FF7552'][i],
    judul: ['Memenuhi SLA', 'Memenuhi SLA, tetapi mepet', 'Melewati SLA'][i],
    saran: [
      'Catat sebagai praktik yang bisa dipertahankan.',
      'Telusuri tahap yang paling lama sebelum menjadi keluhan.',
      'Cari hambatan di alur eskalasi dan usulkan perbaikan.',
    ][i],
  };
};
