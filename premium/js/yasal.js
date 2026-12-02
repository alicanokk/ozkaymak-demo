// KVKK, çerez ve kaynaklar sayfaları: ortak üst/alt + içindekiler listesinde okunan başlık.
import { ustAltKur, $$ } from './ortak.js';
ustAltKur();

const baglar = $$('.icindekiler a');
const hedefler = baglar.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean);
if (hedefler.length) {
  const g = new IntersectionObserver((l) => {
    for (const x of l) if (x.isIntersecting) baglar.forEach((a) => a.classList.toggle('aktif', a.hash === '#' + x.target.id));
  }, { rootMargin: '-20% 0px -70% 0px' });
  hedefler.forEach((h) => g.observe(h));
}
