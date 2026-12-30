import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Rakit hasil build jadi satu HTML yang bisa dibuka dengan sekali klik, tanpa server.
const satuFile = {
  name: 'satu-file',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const baca = (p, enc) => readFileSync(new URL('.' + p, dir), enc);
      const MIME = { webp: 'image/webp', woff2: 'font/woff2', svg: 'image/svg+xml' };
      const html = baca('/index.html', 'utf8')
        .replace(/<link rel="preload"[^>]*>/g, '')
        .replace(/<link rel="stylesheet" href="([^"]+)"[^>]*>/g, (_, p) => `<style>${baca(p, 'utf8')}</style>`)
        .replace(/<script type="module" src="([^"]+)"><\/script>/g, (_, p) => `<script type="module">${baca(p, 'utf8').replaceAll('</script', '<\\/script')}</script>`)
        .replace(/\/(?:images|fonts)\/[\w-]+\.(webp|woff2|svg)/g, (p, ext) => `data:${MIME[ext]};base64,${baca(p, 'base64')}`);
      if (/_astro\//.test(html)) throw new Error('Masih ada berkas terpisah di satu file');
      writeFileSync(new URL('./Portofolio-Diwan.html', import.meta.url), html);

      // Alamat relatif, supaya dist/ jalan di subfolder GitHub Pages maupun di domain sendiri.
      writeFileSync(new URL('./index.html', dir), baca('/index.html', 'utf8').replace(/(href|src|srcset)="\/(?=\w)/g, '$1="'));
      for (const f of readdirSync(new URL('./_astro/', dir)).filter((f) => f.endsWith('.css')))
        writeFileSync(new URL('./_astro/' + f, dir), baca('/_astro/' + f, 'utf8').replace(/url\((["']?)\/(?=\w)/g, 'url($1../'));
    },
  },
};

export default defineConfig({ integrations: [satuFile], vite: { plugins: [tailwindcss()] } });
