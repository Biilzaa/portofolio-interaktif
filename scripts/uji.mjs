// Uji hasil build di Chrome: npm run build && npm test. Tangkapan layar masuk ke uji-hasil/.
import { AsyncLocalStorage } from 'node:async_hooks';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright-core';

const dist = new URL('../dist/', import.meta.url), hasil = new URL('../uji-hasil/', import.meta.url);
mkdirSync(hasil, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.pdf': 'application/pdf' };
const server = createServer((q, s) => {
  const f = new URL('.' + (q.url === '/' ? '/index.html' : q.url.split('?')[0]), dist);
  if (!existsSync(f)) return s.writeHead(404).end();
  const teks = /html|js|css/.test(extname(f.pathname)), isi = teks ? gzipSync(readFileSync(f)) : readFileSync(f);
  s.writeHead(200, { 'content-type': MIME[extname(f.pathname)] ?? '', 'content-length': isi.length, ...(teks && { 'content-encoding': 'gzip' }) }).end(q.method === 'HEAD' ? undefined : isi);
}).listen(0);
const url = `http://localhost:${server.address().port}/`;

let gagal = 0;
const ok = (n, v, info = '') => { if (!v) gagal++; console.log(v ? 'OK   ' : 'GAGAL', n, info); };
const b = await chromium.launch({ channel: 'chrome' });
const terbuka = new AsyncLocalStorage();
const buka = async (o = {}) => {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'], ...o });
  // clipboard dipakai bersama semua tab, jadi catat salinan per halaman
  await c.addInitScript(() => { const asli = navigator.clipboard.writeText.bind(navigator.clipboard); navigator.clipboard.writeText = (t) => { window.disalin = t; return asli(t); }; });
  terbuka.getStore().push(c);
  const p = await c.newPage();
  p.on('pageerror', (e) => ok('error halaman', false, e.message));
  p.muat = [];
  p.on('requestfinished', (r) => p.muat.push([r.url().replace(url, '/'), r.sizes().then((u) => u.responseBodySize)]));
  await p.goto(url, { waitUntil: 'networkidle' });
  return p;
};
const HP = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 };
const ke = async (p, s) => { await p.locator(s).evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(350); };
const sampai = (p, f, a) => p.waitForFunction(f, a, { timeout: 8000 }).then(() => true, () => false);
const teks = (p, s) => p.locator(s).innerText();

const UJI = {
  async muatan() {
    await Promise.all([['desktop', {}], ['hp', HP]].map(async ([n, o]) => {
      const p = await buka(o); await p.waitForSelector('#maskot[data-gpu]'); await p.waitForLoadState('networkidle');
      const muat = await Promise.all(p.muat.map(async ([u, s]) => [u, await s])), kb = (f) => muat.filter(([u]) => f(u)).reduce((a, [, s]) => a + s, 0) / 1024;
      // jarak muat gambar lazy ditentukan Chrome dan berubah-ubah, jadi tidak dihitung wajib
      const lazy = await p.evaluate(() => [...document.querySelectorAll('img[loading=lazy]')].map((i) => new URL(i.currentSrc || i.src).pathname)), wajib = kb((u) => !lazy.includes(u));
      ok(`muatan awal wajib ${n} < 150 KB`, wajib < 150 && kb((u) => /woff/.test(u)) > 60, `${wajib.toFixed(1)} KB, dengan gambar lazy ${kb(() => true).toFixed(1)} KB (HTML ${kb((u) => u === '/').toFixed(1)}, CSS ${kb((u) => /css/.test(u)).toFixed(1)}, JS ${kb((u) => /\.js/.test(u)).toFixed(1)}, font ${kb((u) => /woff/.test(u)).toFixed(1)}, gambar ${kb((u) => /webp/.test(u)).toFixed(1)}) ${p.muat.filter(([u]) => /webp/.test(u)).map(([u]) => u)}`);
      ok(`tanpa base64 gambar atau font ${n}`, !/data:(image\/webp|font)/.test(await p.content()));
    }));
  },
  async lebar() {
    await Promise.all([320, 390, 430, 768, 1024, 1440].map(async (w) => {
      const p = await buka(w < 768 ? { ...HP, viewport: { width: w, height: 844 } } : { viewport: { width: w, height: 900 } });
      const h = await p.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0, i = 0; y < h; y += 780, i++) { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(220); await p.screenshot({ path: new URL(`${w}-${String(i).padStart(2, '0')}.png`, hasil).pathname.slice(1).replaceAll('%20', ' ') }); }
      const r = await p.evaluate(() => ({ lebih: document.documentElement.scrollWidth - document.documentElement.clientWidth, inner: innerWidth, rusak: [...document.images].filter((i) => i.offsetParent && !(i.complete && i.naturalWidth)).map((i) => i.src), kecil: [...document.querySelectorAll('button,a.btn')].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 43).map((e) => e.outerHTML.slice(0, 60)), terpotong: [...document.querySelectorAll('h1,h2,h3')].filter((e) => { const g = document.createRange(); g.selectNodeContents(e); return e.offsetParent && [...g.getClientRects()].some((k) => k.right > document.documentElement.clientWidth); }).map((e) => e.innerText) }));
      ok(`judul utama 3 baris ${w}`, await p.locator('.hero h1').evaluate((e) => Math.round(e.offsetHeight / parseFloat(getComputedStyle(e).lineHeight))) === 3);
      ok(`lebar ${w}`, r.lebih <= 0 && r.inner === w && !r.rusak.length && !r.kecil.length && !r.terpotong.length, JSON.stringify(r));
    }));
  },
  async webgl() {
    const [d, m, r] = await Promise.all([buka({ deviceScaleFactor: 2 }), buka(HP), buka({ reducedMotion: 'reduce' })]);
    await Promise.all([d, m, r].map((p) => p.waitForSelector('#maskot[data-gpu]')));
    const g = (p, k) => p.locator('#maskot').getAttribute(k);
    ok('maskot HP 32 langkah, DPR maks 1', /^(32|24) (1|0)/.test(await g(m, 'data-gpu')), await g(m, 'data-gpu'));
    ok('maskot desktop DPR maks 1.25', +(await g(d, 'data-gpu')).split(' ')[1] <= 1.25, await g(d, 'data-gpu'));
    ok('maskot gerak dikurangi: tanpa loop', (await g(r, 'data-jalan')) === null);
    ok('gerak dikurangi: teks terbaca', await r.evaluate(() => [...document.querySelectorAll('#lit span')].every((s) => s.classList.contains('on'))));
    await d.evaluate(() => scrollTo({ top: 3000, behavior: 'instant' })); 
    ok('maskot berhenti di luar layar', await sampai(d, (v) => document.querySelector('#maskot').dataset.jalan === v, 'false'));
    await d.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); 
    ok('maskot jalan lagi', await sampai(d, (v) => document.querySelector('#maskot').dataset.jalan === v, 'true'));
    await d.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    ok('maskot berhenti saat tab tersembunyi', (await g(d, 'data-jalan')) === 'false');
  },
  async gulir() {
    const p = await buka();
    const n = await p.evaluate(async () => {
      let c = 0; const asli = Element.prototype.getBoundingClientRect;
      Element.prototype.getBoundingClientRect = function () { c++; return asli.call(this); };
      const t = []; let l = performance.now();
      for (let y = 0; y < 9000; y += 90) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(requestAnimationFrame); const k = performance.now(); t.push(k - l); l = k; }
      Element.prototype.getBoundingClientRect = asli;
      return { c, p95: +t.sort((a, b) => a - b)[95].toFixed(1) };
    });
    ok('getBoundingClientRect selama gulir', n.c < 40, JSON.stringify(n));
    for (const [s, t] of [['#proyek', 'Karya'], ['#audit', 'Audit'], ['#skill', 'Keahlian'], ['#sertifikat', 'Sertifikat'], ['#kontak', 'Kontak']]) {
      await p.locator(s).evaluate((e) => scrollTo({ top: e.getBoundingClientRect().top + scrollY - 100, behavior: 'instant' })); await sampai(p, (t) => document.querySelector('#tautan [aria-current]')?.innerText === t, t);
      const kini = await p.locator('#tautan [aria-current]').allInnerTexts();
      ok(`navigasi aktif ${t}`, kini.length === 1 && kini[0] === t, String(kini));
    }
  },
  async karya() {
    const p = await buka();
    await p.route('**/pos-batas-lintang/**', (r) => r.fulfill({ contentType: 'text/html', body: 'game' }));
    for (const k of ['dashboard', 'stok', 'obat', 'kasir']) { await p.click(`#l-${k}`); ok(`layar Apotek ${k}`, await sampai(p, (k) => { const g = document.querySelector(`#lp-${k} img`); return g.checkVisibility() && g.naturalWidth > 0; }, k)); }
    await p.locator('[data-zoom="Kasir di tablet"]').click({ position: { x: 60, y: 60 } }); ok('perbesar proyek', await sampai(p, () => document.querySelector('#zisi img')?.checkVisibility() && document.querySelector('#zisi img').naturalWidth > 0)); await p.click('#zoom [data-tutup]');
    await p.keyboard.press('Control+k'); await p.keyboard.type('mainkan'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    ok('palet menjalankan game', (await p.locator('#stage iframe').count()) === 1);
  },
  async palet() {
    const p = await buka();
    await p.keyboard.press('Control+k'); await p.waitForTimeout(400); await p.screenshot({ path: 'uji-hasil/palet.png' });
    await p.keyboard.press('ArrowDown'); ok('palet panah', (await p.locator('#plist [aria-selected=true] span').innerText()) === 'Apotek SuperApp');
    await p.keyboard.press('Enter');
    ok('lompat ke Apotek', await sampai(p, () => Math.abs(document.querySelector('#apotek').getBoundingClientRect().top - 104) < 8));
    await p.keyboard.press('Control+k'); await p.keyboard.type('zzz'); ok('palet kosong', await p.locator('#pkosong').isVisible()); await p.keyboard.press('Enter');
    await p.keyboard.press('Escape'); ok('Esc menutup palet', !(await p.locator('#palet').evaluate((d) => d.open)));
    await p.click('#bukapalet'); await p.keyboard.type('bookshare'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); ok('palet membuka BookShare', await p.locator('#pp1').isVisible());
    await p.locator('#seg button').nth(1).click(); ok('BookShare donasi', await p.getByText('Kamus Bahasa Arab').isVisible());
    for (const [n, o] of [['laptop', {}], ['HP', HP]]) {
      const q = await buka(o), h = await q.locator('#kontak a').evaluateAll((a) => a.map((e) => e.href));
      ok(`kontak ${n}: email, LinkedIn, GitHub saja`, h.length === 3 && (n === 'HP' ? /^mailto:.+@/ : /^https:\/\/mail\.google\.com\/.*to=.+@/).test(h[0]) && /linkedin\.com\/in\//.test(h[1]) && /github\.com\/Biilzaa/.test(h[2]), String(h.slice(1)));
    }
    ok('suara awalnya mati', /Mati/.test(await teks(p, '#suara'))); await p.click('#suara'); ok('suara nyala', /Nyala/.test(await teks(p, '#suara')) && (await p.locator('#suara').getAttribute('aria-pressed')) === 'true');
    await p.click('#suara'); ok('suara mati lagi', /Mati/.test(await teks(p, '#suara')));
  },
  async jaring() {
    const p = await buka(); await ke(p, '#jaring');
    ok('pilihan berpindah sendiri', await sampai(p, () => document.querySelector('#kt').textContent !== 'COBIT 2019'));
    for (const [n, id, jalur] of [['COBIT 2019', 'audit-tatakelola', 2], ['Flutter', 'apotek', 4], ['AWS', 'sertifikat', 5], ['Python', 'github', 6]]) {
      await ke(p, '#jaring'); await p.getByRole('button', { name: n, exact: true }).click({ force: true });
      ok(`${n} menyala dan terbaca`, (await teks(p, '#kt')) === n && (await p.locator('.nyala').count()) === jalur);
      await p.click('#kl'); ok(`${n} menuju ${id}`, await sampai(p, (id) => { const r = document.getElementById(id).getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .2; }, id));
    }
    await ke(p, '#jaring'); const pilihan = await teks(p, '#kt'), b = await p.getByRole('button', { name: 'ITIL 4' }).boundingBox();
    await p.mouse.move(b.x + 20, b.y + 20); await p.mouse.down(); await p.mouse.move(b.x + 160, b.y + 90, { steps: 10 });
    const c = await p.getByRole('button', { name: 'ITIL 4' }).boundingBox(); await p.mouse.up();
    ok('simpul bisa ditarik tanpa terpilih', Math.hypot(c.x - b.x, c.y - b.y) > 90 && (await teks(p, '#kt')) === pilihan);
    await p.waitForTimeout(3000); ok('berhenti berpindah setelah disentuh', (await teks(p, '#kt')) === pilihan);
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); ok('jaring berhenti di luar layar', await sampai(p, () => document.querySelector('#jaring').dataset.jalan === 'false'));
    for (const [n, o] of [['laptop', {}], ['tablet', { viewport: { width: 768, height: 900 } }], ['hp', HP], ['hp kecil', { ...HP, viewport: { width: 320, height: 700 } }]]) {
      const q = await buka({ ...o, reducedMotion: 'reduce' }), t = await q.evaluate(() => { const s = [...document.querySelectorAll('.simpul')].map((e) => [e.textContent, e.getBoundingClientRect(), e]), W = document.documentElement.clientWidth, x = []; s.forEach(([a, r, e], i) => { if (r.left < 0 || r.right > W || e.scrollWidth > e.clientWidth + 1) x.push(`${a} keluar`); s.slice(i + 1).forEach(([b, k]) => { if (r.left < k.right && k.left < r.right && r.top < k.bottom && k.top < r.bottom) x.push(`${a} x ${b}`); }); }); return x; });
      ok(`simpul tidak bertumpuk ${n}`, !t.length, t.join('; '));
    }
  },
  async gerakhp() {
    const p = await buka(HP), miring = (s) => p.locator(s).evaluate((e) => e.style.transform);
    const naik = (s, y) => p.locator(s).evaluate((e, y) => scrollTo({ top: e.getBoundingClientRect().top + scrollY - y, behavior: 'instant' }), y).then(() => p.waitForTimeout(500));
    for (const s of ['#stage', '#lp-kasir .tablet', '#cpl .s1', '#audit-risiko', '#sertifikat li button >> nth=0']) {
      await naik(s, 500); const a = await miring(s); await naik(s, 150); const c = await miring(s);
      ok(`HP: ${s} bergerak saat digulir`, /rotateX/.test(a) && /rotateX/.test(c) && a !== c);
    }
    await naik('#cpl .s1', 300); const a = await miring('#cpl .s1'), k = await p.locator('#cpl .s1').boundingBox(), cdp = await p.context().newCDPSession(p);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: k.x + k.width - 20, y: k.y + 30 }] }); await p.waitForTimeout(100);
    ok('HP: gambar mengikuti jari', (await miring('#cpl .s1')) !== a); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 90)); } }); ok('HP: tidak ada isi yang tertinggal tersembunyi', await sampai(p, () => !document.querySelector('.tunda')));
    const x = () => p.locator('#tape').evaluate((e) => e.getBoundingClientRect().x); await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(900); const x0 = await x(); await p.waitForTimeout(500); ok('HP: pita berjalan sendiri', (await x()) < x0 - 5);
    const d = await buka({ reducedMotion: 'reduce' }); ok('gerak dikurangi: semua isi langsung tampil', !(await d.locator('.tunda').count()));
  },
  async maskot() {
    const p = await buka(); await p.waitForSelector('#maskot[data-gpu]');
    const pegang = () => p.locator('#maskot').evaluate((e) => e.classList.contains('hold'));
    await p.mouse.move(1140, 410); await p.mouse.down(); ok('maskot bisa ditarik', await pegang());
    await p.mouse.up(); ok('maskot dilepas', !(await pegang()));
  },
  async sertifikat() {
    const p = await buka(); ok('IPK tidak ditampilkan', !/IPK/.test(await p.content()));
    for (const s of await p.locator('#sertifikat button').all()) {
      await s.click(); const g = p.locator('#zisi img');
      ok(await s.getAttribute('data-zoom'), await sampai(p, () => document.querySelector('#zoom').open && document.querySelector('#zisi img')?.naturalWidth > 0) && (await g.evaluate((e) => Math.abs(e.naturalWidth / e.naturalHeight - e.width / e.height) < .02)));
      await p.click('#zoom [data-tutup]'); await p.waitForTimeout(450);
    }
  },
  async stiker() {
    const p = await buka(); await ke(p, '#stk');
    const kotak = () => p.evaluate(() => [...document.querySelectorAll('.stk')].map((e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }));
    const awal = await kotak(), [a, c] = awal, gulir0 = await p.evaluate(() => scrollY);
    await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move(a[0] + (c[0] - a[0]) * .8, a[1], { steps: 25 }); await p.waitForTimeout(100);
    const seret = await kotak(); ok('stiker saling mendorong', Math.hypot(seret[1][0] - c[0], seret[1][1] - c[1]) > 20, String(seret[1])); await p.mouse.up();
    ok('stiker kembali sendiri', await sampai(p, () => [...document.querySelectorAll('.stk')].every((e) => !e.style.transform || e.style.transform.startsWith('translate(0px, 0px)'))));
    ok('menarik stiker tidak membuka tautan', !new URL(p.url()).hash);
    const akhir = await kotak(), geser = (await p.evaluate(() => scrollY)) - gulir0;
    ok('stiker tepat di tempat semula', akhir.every((k, i) => Math.hypot(k[0] - awal[i][0], k[1] + geser - awal[i][1]) < 2));
    await p.locator('.stk').nth(4).click({ force: true }); ok('stiker UI/UX membuka BookShare', await sampai(p, () => document.querySelector('#pp1').checkVisibility()));
  },
  async kanban() {
    const p = await buka(); await ke(p, '#kan');
    const jml = (q) => q.locator('.jml').allInnerTexts().then(String);
    const t = await p.locator('.col').nth(0).locator('.task').first().boundingBox(), k = await p.locator('.col').nth(2).boundingBox();
    await p.mouse.move(t.x + 40, t.y + 16); await p.mouse.down(); await p.mouse.move(k.x + 60, k.y + 200, { steps: 8 }); await p.mouse.up(); ok('seret mouse', (await jml(p)) === '1,2,2', await jml(p));
    for (const c of [0, 1, 1, 1]) await p.locator('.col').nth(c).locator('.task button').first().click();
    ok('semua selesai', (await jml(p)) === '0,0,5' && /Semua tugas selesai/.test(await teks(p, '#kansay')));
    const m = await buka(HP); await ke(m, '.col >> nth=0'); const cdp = await m.context().newCDPSession(m), s = await m.locator('.task').first().boundingBox();
    const sentuh = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    const geser = async (dx, dy) => { await sentuh('touchStart', s.x + 40, s.y + 14); for (let i = 1; i <= 8; i++) { await sentuh('touchMove', s.x + 40 + (dx * i) / 8, s.y + 14 + (dy * i) / 8); await m.waitForTimeout(16); } await sentuh('touchEnd'); await m.waitForTimeout(400); };
    await geser(120, 0); ok('geser jari di HP', (await jml(m)) === '1,3,1', await jml(m));
    const y0 = await m.evaluate(() => scrollY); await geser(0, -200); ok('gulir vertikal di atas kartu tetap jalan', (await m.evaluate(() => scrollY)) > y0 + 50 && (await jml(m)) === '1,3,1');
    await m.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await m.click('#menu'); ok('menu HP', await m.locator('#tautan').isVisible()); await m.screenshot({ path: 'uji-hasil/menu.png' }); await m.click('#tautan a >> nth=1'); ok('menu HP menutup', !(await m.locator('#tautan').isVisible()));
  },
};

const pilih = process.argv.slice(2);
// tiga jalur saja, supaya uji tidak saling berebut CPU
const antre = Object.entries(UJI).filter(([n]) => !pilih.length || pilih.includes(n));
const jalur = async () => { for (let u; (u = antre.shift()); ) {
  const halaman = [];
  await terbuka.run(halaman, u[1]).catch((e) => ok(u[0], false, e.message.slice(0, 400)));
  // halaman yang dibiarkan terbuka terus menggambar maskot dan memperlambat uji lain
  await Promise.all(halaman.map((c) => c.close()));
} };
await Promise.all([jalur(), jalur(), jalur()]);
await b.close();
server.close();
console.log(gagal ? `${gagal} gagal` : 'Semua lolos');
process.exit(gagal ? 1 : 0);
