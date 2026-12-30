export const EMAIL = 'alfarabidn13@gmail.com';
export const GITHUB = 'https://github.com/Biilzaa';
export const LINKEDIN = 'https://www.linkedin.com/in/muhammad-diwan-alfarabi-919343319';
export const GAME = 'https://biilzaa.github.io/pos-batas-lintang/';

export const NAV = [
  ['proyek', 'Karya'],
  ['audit', 'Audit'],
  ['keahlian', 'Keahlian'],
  ['latar', 'Perjalanan'],
  ['kontak', 'Kontak'],
];

export const PITA = ['COBIT 2019', 'ISO 27001', 'ITIL 4', 'TOGAF 10', 'React Native', 'Next.js', 'Flutter', 'AWS Cloud'];

export const STIKER = [
  ['IPK 3,66', 'UIN Sunan Ampel Surabaya', 'bg-ink text-white', -6],
  ['Audit TI dan GRC', 'COBIT 2019, ISO 27001, ITIL 4', 'bg-mint', 4],
  ['AWS Cloud dan Gen AI', 'Sertifikat dasar, 2026', 'bg-coral', -4],
  ['Web dan Mobile', 'Next.js, React Native, Flutter', 'bg-amber', 6],
] as const;

export const GAYA = [
  'Etalase Terakota', 'Apotek Pop', 'Gelap Zamrud', 'Lembut Keramik', 'Lajur Golongan',
  'Kartu Taktil', 'Tegas Kontras', 'Pastel Ramah', 'Kertas Resep', 'Aurora Kaca',
];

export const KOLOM = ['Rencana', 'Dikerjakan', 'Selesai'];
export const TUGAS = [
  ['Susun kebutuhan pengguna', 2, '#fff'],
  ['Gambar alur tugas', 1, 'var(--color-amber)'],
  ['Rancang papan Kanban', 1, 'var(--color-mint)'],
  ['Uji dengan mahasiswa', 0, 'var(--color-lilac)'],
  ['Tulis dokumentasi', 0, '#fff'],
] as const;

export const BUKU = [
  [['Laskar Pelangi', 'Ditukar dengan novel lain', '#2F6F62'], ['Bumi Manusia', 'Bertemu di kampus', '#8A4B32'], ['Filosofi Teras', 'Bisa dikirim', '#4A5C8C']],
  [['Kamus Bahasa Arab', 'Untuk perpustakaan asrama', '#7A5A1E'], ['Pengantar Basis Data', 'Untuk mahasiswa baru', '#35566B'], ['Cerita Rakyat Lombok', 'Untuk taman baca', '#76405F']],
];

// id, judul, isi, acuan, tahun
export const AUDIT = [
  ['audit-risiko', 'Manajemen risiko keamanan informasi', 'Menilai risiko keamanan informasi dan mengaudit dokumennya.', 'ISO/IEC 27001:2022 dan ISO 31000:2018', '2026'],
  ['audit-tatakelola', 'Tata kelola TI dan kepatuhan', 'Mengevaluasi apakah TI sejalan dengan tujuan bisnis, lalu menyusun SOP keamanan.', 'COBIT 2019 dan ISO 27001', ''],
  ['audit-layanan', 'Kualitas layanan TI', 'Menganalisis alur kerja layanan dan SLA, lalu memberi rekomendasi untuk kepuasan pengguna.', 'ITIL 4', '2026'],
];

const cpl = '#cpl';
// nama, penjelasan, tautan, label tautan, warna keycap, tab yang dibuka di tujuan
export const KEAHLIAN: [string, string, string, string, string, string?][] = [
  ['COBIT 2019', 'Mengevaluasi apakah layanan TI sejalan dengan tujuan bisnis.', '#audit-tatakelola', 'Audit tata kelola TI', 'coral'],
  ['ISO 27001', 'Memeriksa kontrol keamanan informasi dan menyusun SOP untuk menutup celah.', '#audit-tatakelola', 'Audit kepatuhan keamanan', 'ink'],
  ['ISO 31000', 'Menilai kemungkinan dan dampak, lalu mengurutkan risiko yang harus ditangani.', '#audit-risiko', 'Audit manajemen risiko', 'amber'],
  ['ITIL 4', 'Menganalisis alur layanan TI dan mengevaluasi SLA.', '#audit-layanan', 'Audit kualitas layanan', 'chalk'],
  ['TOGAF 10', 'Acuan saat menyelaraskan arsitektur teknologi dengan proses bisnis.', '#latar', 'Latar belakang', 'mint'],
  ['React Native', 'Membuat modul autentikasi untuk aplikasi mobile Sistem CPL.', cpl, 'Sistem CPL', 'chalk'],
  ['Next.js', 'Antarmuka web, dari portal akademik sampai aplikasi CRUD.', cpl, 'Sistem CPL', 'ink'],
  ['Node.js', 'API yang melayani data untuk web dan mobile.', cpl, 'Sistem CPL', 'coral'],
  ['SQL', 'Skema relasional dan kueri untuk data akademik.', cpl, 'Sistem CPL', 'ink'],
  ['Flutter', 'Aplikasi apotek yang tetap berjalan tanpa internet.', '#apotek', 'Apotek SuperApp', 'amber'],
  ['Figma', 'Purwarupa interaktif sebelum kode ditulis.', '#purwarupa', 'BookShare', 'chalk', 'p1'],
  ['AWS', 'Bersertifikat dasar AWS Cloud dan Gen AI, 2026.', '#latar', 'Sertifikat', 'mint'],
];
export const TUTS = [...'1234567890-='];

export const TONGGAK = [
  ['Agustus 2022 sampai Juli 2023', 'Organisasi Santri Darunnajah', 'Departemen Sosial. Menjalankan penyaluran donasi dan layanan sosial, serta mengoordinasi kegiatan harian asrama.'],
  ['IPK 3,66 dari 4,00', 'UIN Sunan Ampel Surabaya', 'S1 Sistem Informasi, dengan fokus tata kelola TI, analisis sistem, dan manajemen proyek.'],
  ['Sertifikat 2026', 'Intro to Software Engineering', 'Dasar SDLC untuk mengelola proyek teknis secara sistematis.'],
  ['Sertifikat 2026', 'AWS Cloud dan Gen AI Fundamentals', 'Dasar infrastruktur AWS dan AI generatif untuk perencanaan arsitektur cloud.'],
];

export const REPO = [
  ['TugasCRUD-Nodejs', 'Aplikasi CRUD dengan backend Node.js dan antarmuka Next.js', 'JavaScript'],
  ['TugasPraktikumDeployAI', 'Menerapkan model machine learning menjadi aplikasi', 'Python'],
  ['unit-testing-project', 'Pengujian unit Java dengan laporan cakupan JaCoCo', 'Java'],
  ['BootcampFlutter', 'Latihan Dart, OOP, asinkron, dan antarmuka Flutter', 'Dart'],
];
