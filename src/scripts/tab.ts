import { $, $$ } from './dom';

export const pilihTab = (id: string, fokus = false) => {
  const t = $('#' + id);
  $$('[role=tab]', t.parentElement!).forEach((o) => {
    const ini = o === t;
    o.setAttribute('aria-selected', String(ini));
    o.tabIndex = ini ? 0 : -1;
    $('#' + o.getAttribute('aria-controls')).hidden = !ini;
  });
  if (fokus) t.focus();
  t.dispatchEvent(new CustomEvent('dipilih', { bubbles: true }));
};

$$('[role=tablist]').forEach((daftar) => {
  const tabs = $$('[role=tab]', daftar);
  tabs.forEach((t, i) => {
    t.onclick = () => pilihTab(t.id);
    t.onkeydown = (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); pilihTab(tabs[(i + d + tabs.length) % tabs.length].id, true); }
    };
  });
});

// kelompok tombol yang hanya boleh satu aktif
export const tekanSatu = (tombol: HTMLElement[], b: HTMLElement) => tombol.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
