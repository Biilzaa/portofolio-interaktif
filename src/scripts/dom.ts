export const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
export const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const layarKecil = matchMedia('(max-width:767px)');

export const saatUkuranBerubah = (f: () => void) => {
  let t = 0;
  addEventListener('resize', () => { clearTimeout(t); t = window.setTimeout(f, 150); });
};
