// v6 «Bilgilendirme»: gerçek sitenin alt bilgisindeki «Bilgilendirme» grubu (5 bağlantı).
//   #kisisel-verilerin-korunmasi        → KVKK merkezi, varsayılan belge (kaynakta parametresiz adresin açtığı belge)
//   #<kvkk-belge>                       → KVKK merkezindeki 10 belgeden biri (#gizlilik-ve-cerez-politikasi dahil; kaynakta da bu merkezde)
//   #on-bilgilendirme-formu | #mesafeli-satis-sozlesmesi | #kullanim-sartlari → tek metinli sayfalar
// Veri: bilgilendirme.json (site-hazirlik/iletisim-yasal/betik/veri_uret.py ile kaydedilmiş kaynak sayfalardan üretilir; elle düzenlenmez).
// Metinler kaynaktan birebir (yazım hataları ve {person} gibi yer tutucular dahil); HTML üretimde izinli etiketlere süzülmüştür.
import { ustAltKur, esc, $, $$ } from '../js/ortak.js?v=20261219iy3';

ustAltKur();
// Ortak menüdeki ana sayfa bölüm bağlantıları (#hatlar vb.) bu sayfada ana sayfaya gitsin.
const ANA = new URL('../index.html', import.meta.url).href;
$$('header.ust a[href^="#"], #mobil-menu a[href^="#"], footer.alt a[href^="#"]').forEach((a) => { a.href = ANA + a.getAttribute('href'); });

const KVKK = 'kisisel-verilerin-korunmasi', GIZ = 'gizlilik-ve-cerez-politikasi';
const AD = Object.fromEntries($$('[data-sekme]').map((a) => [a.dataset.sekme, a.textContent]));
const IKON_INDIR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>';

let V = null, son = null;
// geniş tablolar dar ekranda yatay kaysın (metin kısaltılmaz)
function tabloSar(kap) { $$('table', kap).forEach((t) => { const d = document.createElement('div'); d.className = 'by-tablo'; t.before(d); d.appendChild(t); }); }

function goster(ilk) {
  if (!V) return;
  const h = decodeURIComponent(location.hash.slice(1));
  let sekme, belge = null, sayfa = null;
  if (V.sayfalar[h]) { sekme = h; sayfa = h; }
  else if (V.belgeler[h]) { belge = h; sekme = h === GIZ ? GIZ : KVKK; }
  else { belge = V.kvkk.varsayilan; sekme = KVKK; }
  $('#p-kvkk').hidden = !belge; $('#p-sayfa').hidden = !sayfa;
  $$('[data-sekme]').forEach((a) => { if (a.dataset.sekme === sekme) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const ak = $('#by-sekmeler [aria-current]');
  if (ak) { const n = ak.parentElement; n.scrollLeft = ak.offsetLeft - (n.clientWidth - ak.offsetWidth) / 2; }
  $('#by-kirinti').innerHTML = `<a href="../index.html" data-ana>Ana sayfa</a><span aria-hidden="true">/</span><a href="#${KVKK}">${esc(V.grup_adi)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(AD[sekme])}</span>`;
  const anahtar = belge || sayfa;
  if (anahtar !== son) {
    if (belge) {
      const B = V.belgeler[belge];
      $$('#by-menu a').forEach((a) => { if (a.dataset.belge === belge) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      const el = $('#by-belge');
      el.innerHTML = (B.indir ? `<p class="by-indir"><a href="${esc(B.indir.href)}" target="_blank" rel="noopener">${IKON_INDIR}<span>${esc(B.indir.metin)}</span></a></p>` : '') + `<div class="by-metin">${B.html}</div>`;
      tabloSar(el);
    } else {
      const S = V.sayfalar[sayfa];
      $('#by-h-sayfa').textContent = S.baslik;
      const el = $('#by-sayfa');
      el.innerHTML = `<div class="by-metin">${S.html}</div>`;
      tabloSar(el);
    }
    son = anahtar;
    // belge menüsünden seçilince (panel üstü görünmüyorsa) belgenin başına dön
    const p = $(belge ? '#p-kvkk' : '#p-sayfa');
    if (!ilk && p.getBoundingClientRect().top < 0) p.scrollIntoView({ block: 'start' });
  }
}
addEventListener('hashchange', () => goster(false));

fetch(new URL('bilgilendirme.json?v=20261219iy', import.meta.url)).then((r) => { if (!r.ok) throw new Error('bilgilendirme.json ' + r.status); return r.json(); }).then((J) => {
  V = J;
  $('#by-h-kvkk').textContent = V.kvkk.baslik;
  $('#by-menu').innerHTML = V.kvkk.gruplar.map((g) => `<section class="by-grup" aria-labelledby="by-g-${esc(g.id)}"><h3 class="by-grup-bas" id="by-g-${esc(g.id)}">${esc(g.baslik)}</h3><ul>${g.belgeler.map((b) => `<li><a href="#${esc(b.slug)}" data-belge="${esc(b.slug)}">${esc(b.ad)}</a></li>`).join('')}</ul></section>`).join('');
  goster(true);
}).catch((e) => console.warn('Bilgilendirme içeriği yüklenemedi', e));
