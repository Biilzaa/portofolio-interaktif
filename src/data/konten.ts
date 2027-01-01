export const EMAIL = 'alfarabidn13@gmail.com';
export const GITHUB = 'https://github.com/Biilzaa';
export const LINKEDIN = 'https://www.linkedin.com/in/muhammad-diwan-alfarabi-919343319';
export const GAME = 'https://biilzaa.github.io/pos-batas-lintang/';

export const NAV = [
  ['proyek', 'Karya'],
  ['audit', 'Audit'],
  ['keahlian', 'Keahlian'],
  ['sertifikat', 'Sertifikat'],
  ['kontak', 'Kontak'],
];

export const PITA = ['COBIT 2019', 'ISO 27001', 'ITIL 4', 'TOGAF 10', 'React Native', 'Next.js', 'Flutter', 'AWS Cloud'];

// judul, bukti, warna, miring, tautan, tab yang dibuka di tujuan
export const STIKER: [string, string, string, number, string, string?][] = [
  ['Audit TI', 'Tiga proyek audit', 'bg-ink text-white', -2.5, '#audit'],
  ['Analisis sistem', 'Alur kerja dan SOP', 'bg-mint', 2, '#audit-tatakelola'],
  ['Manajemen proyek', 'Git tim di Sistem CPL', 'bg-coral', -2, '#cpl'],
  ['Web dan mobile', 'Apotek SuperApp', 'bg-amber', 2.5, '#apotek'],
  ['UI/UX', 'EduTask dan BookShare', 'bg-iris text-white', -2, '#purwarupa', 'p1'],
];

// berkas, nama tab, keterangan gambar
export const LAYAR_APOTEK = [
  ['kasir', 'Kasir', 'Meja kasir: obat kedaluwarsa diblokir dan obat keras wajib resep'],
  ['dashboard', 'Dashboard', 'Dashboard harian: omzet, laba kotor, peringatan stok, dan selisih kas'],
  ['stok', 'Stok', 'Stok dan kedaluwarsa per batch, lengkap dengan ringkasan persediaan'],
  ['obat', 'Katalog', 'Katalog sediaan: golongan obat, rak, dan harga per strip'],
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

// bidang, warna, lalu keahlian: nama, penjelasan, tautan bukti, label tautan, tab yang dibuka di tujuan
export const KEAHLIAN: [string, string, [string, string, string, string, string?][]][] = [
  ['Audit dan tata kelola', 'amber', [
    ['COBIT 2019', 'Mengevaluasi apakah layanan TI sejalan dengan tujuan bisnis.', '#audit-tatakelola', 'Lihat proyek tata kelola'],
    ['ISO 27001', 'Memeriksa kontrol keamanan informasi dan menyusun SOP untuk menutup celah.', '#audit-risiko', 'Lihat proyek risiko'],
    ['ISO 31000', 'Menilai kemungkinan dan dampak, lalu mengurutkan risiko yang harus ditangani.', '#audit-risiko', 'Lihat proyek risiko'],
    ['ITIL 4', 'Menganalisis alur layanan TI dan mengevaluasi SLA.', '#audit-layanan', 'Lihat proyek layanan'],
    ['TOGAF 10', 'Acuan saat menyelaraskan arsitektur teknologi dengan proses bisnis.', '#audit', 'Lihat proyek audit'],
  ]],
  ['Web dan mobile', 'mint', [
    ['Next.js', 'Antarmuka web, dari portal akademik sampai aplikasi CRUD.', '#cpl', 'Lihat Sistem CPL'],
    ['React Native', 'Membuat modul autentikasi untuk aplikasi mobile Sistem CPL.', '#cpl', 'Lihat Sistem CPL'],
    ['Flutter', 'Aplikasi apotek yang tetap berjalan tanpa internet.', '#apotek', 'Lihat Apotek SuperApp'],
    ['Node.js', 'API yang melayani data untuk web dan mobile.', '#cpl', 'Lihat Sistem CPL'],
    ['SQL', 'Skema relasional dan kueri untuk data akademik.', '#cpl', 'Lihat Sistem CPL'],
  ]],
  ['Desain dan alat kerja', 'coral', [
    ['Figma', 'Purwarupa interaktif sebelum kode ditulis.', '#purwarupa', 'Lihat BookShare', 'p1'],
    ['Kanban', 'Merumuskan alur kerja papan tugas untuk EduTask.', '#purwarupa', 'Coba papannya', 'p0'],
    ['Git tim', 'Mengelola Git tim saat membangun Sistem CPL.', '#cpl', 'Lihat Sistem CPL'],
    ['AWS', 'Lulus kelas dasar AWS Cloud dan Gen AI, 2026.', '#sertifikat', 'Lihat sertifikat'],
    ['Python', 'Menerapkan model machine learning menjadi aplikasi.', '#github', 'Lihat kodenya'],
  ]],
];

// berkas, judul, penerbit, tinggi gambar, kode verifikasi Dicoding
export const SERTIFIKAT: [string, string, string, number, string?][] = [
  ['aws', 'Dasar Cloud dan Gen AI di AWS', 'Lulus kelas Dicoding, Agustus 2026', 708, '1RXYWKW9MZVM'],
  ['kiro', 'Spec-Driven Development dengan Kiro', 'Lulus kelas Dicoding, Juni 2026', 708, 'QLZ995559Z5D'],
  ['siber', 'Mini Bootcamp Cyber Security', 'Peserta, Sistem Informasi UINSA, September 2024', 636],
  ['revou', 'Intro to Software Engineering', 'Peserta kursus satu minggu RevoU, Februari 2026', 709],
  ['dibimbing', 'Web Development Series 14.0', 'Peserta, dibimbing.id, Maret 2026', 714],
  ['python', 'Python Fundamental for Data Science', 'Selesai di DQLab, Januari 2025', 708],
];

export const REPO = [
  ['TugasCRUD-Nodejs', 'Aplikasi CRUD dengan backend Node.js dan antarmuka Next.js', 'JavaScript'],
  ['TugasPraktikumDeployAI', 'Menerapkan model machine learning menjadi aplikasi', 'Python'],
  ['unit-testing-project', 'Pengujian unit Java dengan laporan cakupan JaCoCo', 'Java'],
  ['BootcampFlutter', 'Latihan Dart, OOP, asinkron, dan antarmuka Flutter', 'Dart'],
];
