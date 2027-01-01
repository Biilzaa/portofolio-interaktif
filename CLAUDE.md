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
- Tombol CV sengaja dihapus dulu. Kalau diminta lagi, CV ditaruh di `public/cv.pdf`.
- Gerak harus hidup juga di HP: pakai gulir dan jari (`src/scripts/gerak.ts`), jangan hanya hover.
