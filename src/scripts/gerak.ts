// Gerak kartu dan gambar. Di laptop ikut kursor; di HP ikut gulir dan jari.
import { $$, clamp, still } from './dom';

const miring = (k: HTMLElement, x: number, y: number) => {
  // game yang sedang dimainkan jangan ikut miring
  k.style.transform = k.querySelector('iframe') ? '' : `perspective(900px) rotateX(${y.toFixed(2)}deg) rotateY(${x.toFixed(2)}deg)`;
};

if (!still) {
  const K = $$('.miring'), adaKursor = matchMedia('(hover:hover)').matches;
  const tampak = new Map<HTMLElement, number>(), disentuh = new Set<HTMLElement>();
  const dariGulir = (k: HTMLElement) => {
    const t = clamp((tampak.get(k)! - scrollY) / innerHeight) - .5;
    miring(k, t * (K.indexOf(k) % 2 ? 18 : -18), t * -26);
  };

  K.forEach((k) => {
    let r = k.getBoundingClientRect();
    const ikut = (e: PointerEvent) => miring(k, ((e.clientX - r.left) / r.width - .5) * 18, (.5 - (e.clientY - r.top) / r.height) * 18);
    const lepas = () => { disentuh.delete(k); if (tampak.has(k)) dariGulir(k); else k.style.transform = ''; };
    k.addEventListener(adaKursor ? 'pointerenter' : 'pointerdown', (e) => { r = k.getBoundingClientRect(); disentuh.add(k); ikut(e); });
    k.addEventListener('pointermove', (e) => { if (disentuh.has(k)) ikut(e); }, { passive: true });
    for (const n of ['pointerleave', 'pointerup', 'pointercancel'] as const) if (!adaKursor || n === 'pointerleave') k.addEventListener(n, lepas);
  });

  if (!adaKursor) {
    let antre = false;
    const frame = () => { antre = false; tampak.forEach((_, k) => { if (!disentuh.has(k)) dariGulir(k); }); };
    const io = new IntersectionObserver((es) => es.forEach(({ target, isIntersecting }) => {
      const k = target as HTMLElement;
      if (!isIntersecting) return tampak.delete(k);
      const r = k.getBoundingClientRect();
      tampak.set(k, r.top + r.height / 2 + scrollY); dariGulir(k);
    }));
    K.forEach((k) => io.observe(k));
    addEventListener('scroll', () => { if (!antre) { antre = true; requestAnimationFrame(frame); } }, { passive: true });
  }

  // tiap bagian masuk dengan gerak sendiri, sekali saja
  const masuk = new IntersectionObserver((es) => es.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    target.classList.replace('tunda', 'muncul'); masuk.unobserve(target);
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.sec h2, .kepala, .board, .audit article, .sertif li, .repos a, .kartu').forEach((e, i) => {
    if (e.classList.contains('sr-only') || e.getBoundingClientRect().top < innerHeight) return;
    e.style.setProperty('--mx', `${i % 2 ? 46 : -46}px`);
    e.classList.add('tunda'); masuk.observe(e);
  });
}
