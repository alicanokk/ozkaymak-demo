// 08 Yolculuk deneyimi: bilet akışına bağlantı (ortak.js adresi).
import { $, biletAdresi } from './ortak.js?v=20261202162035';
const a = $('#d08-bilet');
if (a) a.href = biletAdresi();

// 3D koltuk deneyimi: tıklayınca bilet akışının koltuk sayfası iframe'de açılır (ilk açılışı yavaşlatmaz)
import { koltukAdresi } from './ortak.js?v=20261202162035';
{
  const c = document.getElementById('d08-cerceve'), b = document.getElementById('d08-baslat'), t = document.getElementById('d08-tam');
  if (c && b) {
    // ?model=yeni: yerelde birleşik Tourismo'lu koltuk sayfası (site-premium/satis-yeni). Bayrak yoksa eski adres.
    const yeni = true; // v6-yeni: yeni modelli koltuk sayfası
    const adres = () => yeni ? new URL('../../premium/satis-yeni/koltuk.html?demo=1&model=yeni', import.meta.url).href : koltukAdresi();
    t.href = adres();
    b.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = adres(); f.title = '3D koltuk seçimi'; f.loading = 'lazy'; f.allow = 'fullscreen';
      c.classList.add('acik'); b.remove(); c.prepend(f);
    });
  }
}
