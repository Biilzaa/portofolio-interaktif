export const EMAIL = 'alfarabidn13@gmail.com';
export const GITHUB = 'https://github.com/Biilzaa';
export const LINKEDIN = 'https://www.linkedin.com/in/muhammad-diwan-alfarabi-919343319';
export const GAME = 'https://biilzaa.github.io/pos-batas-lintang/';

export const NAV = [
  ['proyek', 'Karya'],
  ['audit', 'Audit'],
  ['keahlian', 'Keahlian'],
  ['cara', 'Cara kerja'],
  ['kontak', 'Kontak'],
];

export const PITA = ['COBIT 2019', 'ISO 27001', 'ITIL 4', 'TOGAF 10', 'React Native', 'Next.js', 'Flutter', 'AWS Cloud'];

export const STIKER = [
  ['Audit TI dan GRC', 'COBIT 2019, ISO 27001, ITIL 4', 'bg-ink text-white', -5],
  ['Analisis sistem', 'Alur, kebutuhan, dan SOP', 'bg-mint', 4],
  ['Manajemen proyek', 'Kanban dan Git tim', 'bg-coral', -3],
  ['Web dan Mobile', 'Next.js, React Native, Flutter', 'bg-amber', 6],
  ['UI/UX', 'Purwarupa di Figma', 'bg-iris text-white', -6],
] as const;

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

type Pos = [number, number, number, number]; // x, y di laptop, lalu x, y di HP (persen)
// id, nama, penjelasan, tautan, label tautan, tab yang dibuka di tujuan, letak
export const SIMPUL: [string, string, string, string, string, string | undefined, Pos][] = [
  ['audit', 'Audit TI', 'Tiga proyek: manajemen risiko, tata kelola, dan kualitas layanan.', '#audit', 'Lihat proyek audit', undefined, [28, 30, 50, 17]],
  ['cpl', 'Sistem CPL', 'Portal capaian pembelajaran untuk web dan mobile, dikerjakan bersama tim.', '#cpl', 'Lihat Sistem CPL', undefined, [73, 28, 50, 53]],
  ['apotek', 'Apotek SuperApp', 'Aplikasi kasir dan stok apotek yang tetap jalan tanpa internet.', '#apotek', 'Lihat Apotek SuperApp', undefined, [50, 79, 70, 74]],
  ['bookshare', 'BookShare', 'Desain aplikasi tukar dan donasi buku.', '#purwarupa', 'Lihat BookShare', 'p1', [76, 72, 26, 80]],
  ['cara', 'Cara kerja', 'Urutan kerja saya, dari memeriksa sampai menguji.', '#cara', 'Lihat cara kerja', undefined, [22, 74, 20, 30]],
  ['sertifikat', 'Sertifikat', 'Kelas dan pelatihan yang sudah saya ikuti.', '#sertifikat', 'Lihat sertifikat', undefined, [92, 60, 76, 86]],
];
// nama, penjelasan, id proyek, warna, letak
export const KEAHLIAN: [string, string, string, string, Pos][] = [
  ['COBIT 2019', 'Mengevaluasi apakah layanan TI sejalan dengan tujuan bisnis.', 'audit', 'coral', [10, 13, 18, 5]],
  ['ISO 27001', 'Memeriksa kontrol keamanan informasi dan menyusun SOP untuk menutup celah.', 'audit', 'ink', [36, 8, 52, 5]],
  ['ISO 31000', 'Menilai kemungkinan dan dampak, lalu mengurutkan risiko yang harus ditangani.', 'audit', 'amber', [7, 34, 84, 9]],
  ['ITIL 4', 'Menganalisis alur layanan TI dan mengevaluasi SLA.', 'audit', 'chalk', [14, 53, 14, 17]],
  ['TOGAF 10', 'Acuan saat menyelaraskan arsitektur teknologi dengan proses bisnis.', 'cara', 'mint', [9, 92, 64, 29]],
  ['React Native', 'Membuat modul autentikasi untuk aplikasi mobile Sistem CPL.', 'cpl', 'chalk', [58, 9, 18, 46]],
  ['Next.js', 'Antarmuka web, dari portal akademik sampai aplikasi CRUD.', 'cpl', 'ink', [86, 9, 85, 43]],
  ['Node.js', 'API yang melayani data untuk web dan mobile.', 'cpl', 'coral', [93, 29, 16, 62]],
  ['SQL', 'Skema relasional dan kueri untuk data akademik.', 'cpl', 'amber', [80, 47, 84, 59]],
  ['Flutter', 'Aplikasi apotek yang tetap berjalan tanpa internet.', 'apotek', 'mint', [37, 95, 40, 65]],
  ['Figma', 'Purwarupa interaktif sebelum kode ditulis.', 'bookshare', 'chalk', [66, 93, 16, 92]],
  ['AWS', 'Bersertifikat dasar AWS Cloud dan Gen AI, 2026.', 'sertifikat', 'mint', [91, 86, 54, 95]],
];

// perintah, judul, baris keluaran, tautan bukti, label tautan
export const LANGKAH: [string, string, string[], string, string][] = [
  ['periksa', 'Periksa risikonya', ['Menilai risiko dan memeriksa dokumennya.', 'Acuan: ISO 27001, ISO 31000, ITIL 4.', 'Hasil: risiko yang diurutkan dari yang paling mendesak.'], '#audit-risiko', 'Buka proyek audit'],
  ['petakan', 'Petakan prosesnya', ['Mencocokkan TI dengan tujuan bisnis.', 'Acuan: COBIT 2019, TOGAF 10.', 'Hasil: proses yang lebih rapi dan SOP yang jelas.'], '#audit-tatakelola', 'Buka proyek tata kelola'],
  ['rancang', 'Rancang solusinya', ['Menyusun alur kerja dan purwarupa sebelum menulis kode.', 'Alat: Figma dan papan Kanban.', 'Hasil: EduTask dan BookShare.'], '#purwarupa', 'Coba purwarupanya'],
  ['bangun', 'Bangun aplikasinya', ['Menulis kode untuk web, mobile, dan game.', 'Alat: Next.js, React Native, Flutter, SQL.', 'Hasil: Sistem CPL, Apotek SuperApp, Pos Batas Lintang.'], '#proyek', 'Lihat aplikasinya'],
  ['uji', 'Uji sebelum dipakai', ['Memastikan aturan pentingnya tidak bisa dilanggar.', 'Contoh: obat kedaluwarsa diblokir di kasir.', 'Apotek SuperApp punya lebih dari 80 uji otomatis.'], '#apotek', 'Lihat Apotek SuperApp'],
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
