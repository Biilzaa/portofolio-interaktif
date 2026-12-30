# Portofolio Diwan

Website portofolio Muhammad Diwan Alfarabi untuk perekrut kerja dan magang. Astro, Tailwind v4, TypeScript.

- Balas dalam bahasa Indonesia yang sederhana, tanpa istilah teknis berlebihan.
- `npm install`, lalu `npm run build`. Build juga merakit `Portofolio-Diwan.html`: satu file yang bisa dibuka langsung di laptop atau HP. Jangan edit file itu langsung, dan commit ulang setelah build.
- Setiap push ke `main` otomatis terbit di https://biilzaa.github.io/portofolio-interaktif/ lewat `.github/workflows/pages.yml`.
- `npm test` menguji `dist/` dan butuh Google Chrome.
- Sebagian besar data ada di `src/data/konten.ts`, teks lain di `src/components/`.
- Jangan menambah fakta yang tidak ada di CV atau GitHub pemilik. Jangan menampilkan nomor HP.
- Isi kanban, layar BookShare, dan avatar adalah ilustrasi. Tangkapan layar memakai data contoh.
- Selera pemilik: berwarna, taktil, tidak polos, gerak halus, tetapi tetap ringan dan mudah dibaca.
- CV ditaruh di `public/cv.pdf`.

## Permintaan yang belum dikerjakan

- Isi hanya yang penting. Tiga lembar kerja audit (tabel skor risiko, COBIT, SLA) tidak cocok, ganti dengan ringkasan proyek auditnya.
- Tulisan raksasa "Diwan" di awal dan akhir halaman dihapus dan diganti sesuatu yang lebih baik.
- Latar jangan polos, interaksi lebih halus.
