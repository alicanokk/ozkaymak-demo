// Yardım: soru arama + yan menüde etkin konu + adresle gelen konuyu açma.
import { ustAltKur, $, $$ } from './ortak.js';
ustAltKur();

const kucuk = (s) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
const konular = $$('.konu');
const sorular = $$('.akordeon details').map((d) => ({ d, m: kucuk(d.textContent), acik: d.open }));
const girdi = $('#y-ara');

girdi.addEventListener('input', () => {
  const q = kucuk(girdi.value.trim());
  for (const s of sorular) {
    const uy = !q || s.m.includes(q);
    s.d.hidden = !uy;
    s.d.open = q ? uy : s.acik;
  }
  let bos = true;
  for (const k of konular) {
    const sor = $$('.akordeon details', k);
    const ekstra = $$('.iptal-kutu, .rakam-izgara, .yardim-iletisim', k);
    const metin = kucuk(k.textContent);
    const var_ = !q || (sor.length ? sor.some((d) => !d.hidden) : metin.includes(q)) || (q && ekstra.length && metin.includes(q) && !sor.length);
    k.hidden = !var_;
    ekstra.forEach((x) => { x.hidden = !!q && !kucuk(x.textContent).includes(q); });
    if (var_) bos = false;
  }
  $('#y-bos').hidden = !bos;
});

// yan menü: görünen konuyu işaretle
const baglar = $$('#yan-menu a');
const gozcu = new IntersectionObserver((l) => {
  for (const g of l) if (g.isIntersecting) {
    baglar.forEach((a) => a.classList.toggle('aktif', a.getAttribute('href') === '#' + g.target.id));
    const a = baglar.find((x) => x.classList.contains('aktif'));
    if (a && innerWidth <= 900) a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }
}, { rootMargin: '-30% 0px -60% 0px' });
konular.forEach((k) => gozcu.observe(k));

// #bagaj gibi gelinirse o konunun ilk sorusunu aç
function hedefAc() {
  const k = location.hash && $(location.hash);
  if (k && k.classList.contains('konu')) { const d = $('.akordeon details', k); if (d) d.open = true; }
}
addEventListener('hashchange', hedefAc); hedefAc();
