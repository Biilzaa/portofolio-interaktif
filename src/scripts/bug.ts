// Bug yang berkeliaran di layar pembuka. Robot senang tiap satu tertangkap.
import { $, $$ } from './dom';
import { bunyi } from './suara';

const kata = $('#kata'), bug = $$('.bug');
export const katakan = (teks: string) => { kata.textContent = teks; };

let ceria = 0;
export const sedangCeria = () => performance.now() < ceria;

bug.forEach((b) => (b.onclick = () => {
  if (b.classList.contains('kena')) return;
  b.classList.add('kena'); b.tabIndex = -1;
  const sisa = bug.filter((x) => !x.classList.contains('kena')).length;
  ceria = performance.now() + (sisa ? 1400 : 4000);
  bunyi('pop', 0, 1 + (3 - sisa) * .2);
  katakan(sisa ? `Kena! Sisa ${sisa} lagi.` : 'Semua bug tertangkap. Siap rilis!');
  if (!sisa) setTimeout(() => { bug.forEach((x) => { x.classList.remove('kena'); x.tabIndex = 0; }); katakan('Aduh, ada bug baru.'); }, 9000);
}));
