// Bunyi sintetis, tanpa berkas audio. Mati sampai pengunjung menyalakannya.
import { $ } from './dom';

// frekuensi awal, frekuensi akhir, durasi, volume, bentuk gelombang
const BUNYI = {
  thock: [190, 65, .08, .5, 'triangle'],
  tick: [1700, 1100, .025, .07, 'square'],
  pop: [300, 720, .09, .3, 'sine'],
  pantul: [150, 75, .1, .3, 'sine'],
} as const;

let ctx: AudioContext | undefined, nyala = false, desis: AudioBuffer;

export const bunyi = (n: keyof typeof BUNYI, tunda = 0, tinggi = 1) => {
  if (!nyala || !ctx) return;
  const [a, b, lama, vol, bentuk] = BUNYI[n], t = ctx.currentTime + tunda;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = bentuk;
  o.frequency.setValueAtTime(a * tinggi, t);
  o.frequency.exponentialRampToValueAtTime(b * tinggi, t + lama);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(.001, t + lama);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + lama);
  if (n !== 'thock') return;
  const s = ctx.createBufferSource(), gs = ctx.createGain();
  s.buffer = desis;
  gs.gain.value = .16;
  s.connect(gs).connect(ctx.destination);
  s.start(t);
};

export const gantiSuara = () => {
  nyala = !nyala;
  if (!ctx) {
    ctx = new AudioContext();
    desis = ctx.createBuffer(1, ctx.sampleRate * .012, ctx.sampleRate);
    const d = desis.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  }
  nyala ? ctx.resume() : ctx.suspend();
  $('#suara').setAttribute('aria-pressed', String(nyala));
  $('#suara span').textContent = nyala ? 'Nyala' : 'Mati';
  $('[data-aksi="suara"] span').textContent = nyala ? 'Matikan suara' : 'Nyalakan suara';
  bunyi('pop');
};
