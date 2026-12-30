// Karusel sepuluh gaya.
import { $, $$, clamp, still, saatUkuranBerubah } from './dom';
import { GAYA } from '../data/konten';
import { perbesar } from './dialog';

const car = $('#car'), figs = $$('figure', car), nama = $('#cn');
let pos = 1, goal = 1, v = 0, jalan = false, w = 0;
let tarik: null | { x: number; p: number; v: number; l: number; f: HTMLElement | null } = null;

const put = () => {
  figs.forEach((f, i) => {
    const d = i - pos, a = Math.abs(d);
    f.style.transform = `translateX(${d * w * .86}px) translateZ(${-a * 170}px) rotateY(${clamp(-d * 20, -46, 46)}deg) rotate(${d * 1.4}deg)`;
    f.style.zIndex = String(20 - Math.round(a));
    f.style.visibility = a > 3 ? 'hidden' : 'visible';
    f.setAttribute('aria-hidden', String(a > .5));
  });
  const n = GAYA[clamp(Math.round(pos), 0, 9)];
  if (nama.textContent !== n) nama.textContent = n;
};
const spin = () => {
  if (tarik) { jalan = false; return; }
  v = (v + (goal - pos) * .09) * .72; pos += v;
  if (still || (Math.abs(goal - pos) < .001 && Math.abs(v) < .001)) { pos = goal; v = 0; jalan = false; return put(); }
  put(); requestAnimationFrame(spin);
};
const ke = (i: number) => { goal = clamp(i, 0, 9); if (!jalan) { jalan = true; spin(); } };

car.onpointerdown = (e) => {
  if (e.button) return;
  tarik = { x: e.clientX, p: pos, v: 0, l: e.clientX, f: (e.target as Element).closest('figure') };
  car.setPointerCapture(e.pointerId); car.classList.add('hold');
};
car.onpointermove = (e) => {
  if (!tarik) return;
  pos = clamp(tarik.p - (e.clientX - tarik.x) / (w * .86), -.4, 9.4);
  tarik.v = tarik.v * .6 + ((tarik.l - e.clientX) / (w * .86)) * .4; tarik.l = e.clientX;
  put();
};
car.onpointerup = car.onpointercancel = (e) => {
  if (!tarik) return;
  const t = tarik;
  tarik = null; car.classList.remove('hold');
  if (Math.abs(e.clientX - t.x) < 6 && t.f && e.type === 'pointerup') {
    const i = figs.indexOf(t.f);
    if (i === Math.round(pos)) perbesar(GAYA[i], $<HTMLImageElement>('img', t.f)); else ke(i);
  } else { v = t.v; ke(Math.round(pos + t.v * 9)); }
};
car.onkeydown = (e) => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (d) { e.preventDefault(); ke(Math.round(goal) + d); }
  else if (e.key === 'Enter') perbesar(GAYA[goal], $<HTMLImageElement>('img', figs[goal]));
};
$('#cp').onclick = () => ke(goal - 1);
$('#cx').onclick = () => ke(goal + 1);

export const pasang = () => { w = figs[0].offsetWidth; if (w) put(); };
saatUkuranBerubah(pasang);
