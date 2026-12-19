// v6 «Kurumsal»: Tarihçemiz, Misyon & Vizyon, Hizmetlerimiz, Şikayet/Öneri, Haberler, Makaleler, Belgelerimiz.
// Veri: kurumsal.json (site-hazirlik/kurumsal/betik/kurumsal_veri_uret.py ile kaydedilmiş kaynak sayfalardan üretilir; elle düzenlenmez).
// Metinler kaynaktan birebir; gövde HTML'i üretimde izinli etiketlere süzülmüştür (p, strong, em, a, sup, br, h3/h4).
// Görseli konmayan (kişi yüzü / kişisel veri) öğelerde yalnız boş zemin çizilir. Sayfa ve sekme kalıbı: ../seyahat/.
import { ustAltKur, esc, $, $$, bildir } from '../js/ortak.js?v=20261219iy2';

ustAltKur();
// Ortak menüdeki ana sayfa bölüm bağlantıları (#hatlar vb.) bu sayfada ana sayfaya gitsin.
const ANA = new URL('../index.html', import.meta.url).href;
$$('header.ust a[href^="#"], #mobil-menu a[href^="#"], footer.alt a[href^="#"]').forEach((a) => { a.href = ANA + a.getAttribute('href'); });

const SEKME = ['tarihcemiz', 'misyon-vizyon', 'hizmetlerimiz', 'sikayet-oneri', 'haberler', 'makaleler', 'belgelerimiz'];
const AD = Object.fromEntries($$('[data-sekme]').map((a) => [a.dataset.sekme, a.textContent]));
const DIS = ' target="_blank" rel="noopener"';
const IKON_BELGE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>';
const IKON_DIS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';

const resim = (g, sinif = 'kr-resim') => (g
  ? `<span class="${sinif}"><img src="${esc(g.src)}" alt="" width="${g.en}" height="${g.boy}" loading="lazy" decoding="async"></span>`
  : `<span class="${sinif} kr-resim-bos" aria-hidden="true"></span>`);
// Yalnız <strong> taşıyan paragraf (kaynakta ara başlık) kart değil düz satır olarak çizilir; metin aynı kalır.
function govde(el, html) {
  el.innerHTML = html;
  $$('p', el).forEach((p) => { const k = [...p.childNodes].filter((n) => n.nodeType === 1 || n.textContent.trim()); if (k.length === 1 && k[0].nodeName === 'STRONG') p.classList.add('kr-ara'); });
}

// ---------- konum çubuğu ----------
function kirinti(yol) {
  const p = ['<a href="../index.html" data-ana>Ana sayfa</a>'];
  yol.forEach((y, i) => { p.push('<span aria-hidden="true">/</span>'); p.push(i === yol.length - 1 ? `<span aria-current="page">${esc(y.ad)}</span>` : `<a href="${y.href}">${esc(y.ad)}</a>`); });
  $('#kr-kirinti').innerHTML = p.join('');
}

// ---------- sekmeler: #tarihcemiz … #belgelerimiz; #haberler/<slug> ve #makaleler/<slug> ayrıntı; boş/bilinmeyen adres = genel görünüm ----------
let V = null;
function sekmeGoster(ilk) {
  const [h, alt] = decodeURIComponent(location.hash.slice(1)).split('/');
  const s = SEKME.includes(h) ? h : 'kurumsal';
  $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== s; });
  $$('[data-sekme]').forEach((a) => { if (a.dataset.sekme === s) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const ak = $('#kr-sekmeler [aria-current]');
  if (ak) { const n = ak.parentElement; n.scrollLeft = ak.offsetLeft - (n.clientWidth - ak.offsetWidth) / 2; }
  const yol = [{ ad: 'Kurumsal', href: '#' }];
  if (s !== 'kurumsal') yol.push({ ad: AD[s], href: '#' + s });
  if ((s === 'haberler' || s === 'makaleler') && V) {
    const d = detay(s, alt);
    if (d) yol.push({ ad: d.detay_baslik });
  }
  kirinti(yol);
  if (!ilk && (s === 'haberler' || s === 'makaleler') && alt) $('#p-' + s).scrollIntoView({ block: 'start' });
}
addEventListener('hashchange', () => sekmeGoster(false));
sekmeGoster(true);

// Ayrıntı: haberler (8) ve gövdesi demoda olan makaleler (Vikipedi kaynaklı 4); gövdesi olmayan makale adresi listeye düşer.
const KAP = { haberler: ['#kr-haberler', '#kr-haber-detay', '#kr-h-haber'], makaleler: ['#kr-makaleler', '#kr-makale-detay', '#kr-h-makale'] };
function detay(tur, slug) {
  const [l, dd, hh] = KAP[tur], L = $(l), D = $(dd);
  const d = slug && V[tur].liste.find((x) => x.slug === slug && x.html);
  L.hidden = !!d; D.hidden = !d; $(hh).hidden = !!d;
  if (!d) return null;
  D.innerHTML = `<a class="kr-geri" href="#${tur}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg><span>${esc(AD[tur])}</span></a>`
    + (d.gorsel ? resim(d.gorsel, 'kr-detay-resim') : '')
    + `<h2 class="sy-h2">${esc(d.detay_baslik)}</h2><div class="sy-metin kr-metin"></div>`;
  govde($('.kr-metin', D), d.html);
  return d;
}

// ---------- veri ----------
fetch(new URL('kurumsal.json?v=20261218kr2', import.meta.url)).then((r) => { if (!r.ok) throw new Error('kurumsal.json ' + r.status); return r.json(); }).then((K) => {
  V = K;
  // genel
  $('#kr-h-genel').textContent = K.kurumsal.baslik;
  $('#kr-kartlar').innerHTML = K.kurumsal.kartlar.map((c) => `<a class="kr-kart" href="#${c.id}">${resim(c.gorsel)}<span class="kr-kart-ic"><span class="kr-kart-bas">${esc(c.baslik)}</span><span class="kr-devam">${esc(c.devam)}</span></span></a>`).join('');

  // Tarihçemiz
  const T = K.tarihcemiz;
  $('#kr-h-tarihce').textContent = T.baslik;
  govde($('#kr-tarihce'), T.html);
  $('#kr-h-sirket').textContent = T.sirketler.baslik;
  $('#kr-sirketler').innerHTML = T.sirketler.liste.map((x) => `<li><a href="${esc(x.href)}"${DIS}><img src="${esc(x.gorsel.src)}" alt="${esc(x.alt)}" width="${x.gorsel.en}" height="${x.gorsel.boy}" loading="lazy" decoding="async"></a></li>`).join('');

  // Misyon & Vizyon
  $('#kr-h-misyon').textContent = K['misyon-vizyon'].baslik;
  govde($('#kr-misyon'), K['misyon-vizyon'].html);

  // Hizmetlerimiz
  $('#kr-hizmetler').innerHTML = K.hizmetlerimiz.maddeler.map((m) => `<article class="kr-hizmet">${resim(m.gorsel)}<div class="kr-hizmet-ic"><h2 class="kr-h3">${esc(m.baslik)}</h2><div class="kr-hizmet-metin"></div></div></article>`).join('');
  $$('.kr-hizmet-metin').forEach((el, i) => govde(el, K.hizmetlerimiz.maddeler[i].html));

  // Şikayet/Öneri (demo: form hiçbir yere gönderilmez)
  const S = K['sikayet-oneri'];
  $('#kr-h-form').textContent = S.form_baslik;
  const alan = (a) => `<label class="kr-alan"><span class="kr-etiket">${esc(a.etiket)}</span>${a.tip === 'textarea'
    ? `<textarea name="${esc(a.ad)}" rows="4" required></textarea>`
    : `<input type="${esc(a.tip)}" name="${esc(a.ad)}" required${a.tip === 'email' ? ' autocomplete="email"' : a.tip === 'tel' ? ' autocomplete="tel"' : a.ad === 'adsoyad' ? ' autocomplete="name"' : ''}>`}</label>`;
  $('#kr-alan-sol').innerHTML = S.alanlar.filter((a) => a.tip !== 'textarea').map(alan).join('');
  $('#kr-alan-sag').innerHTML = S.alanlar.filter((a) => a.tip === 'textarea').map(alan).join('');
  $('#kr-onay-metin').innerHTML = `<a href="${esc(S.onay.href)}"${DIS}>${esc(S.onay.bag)}</a>${esc(S.onay.ek)}`;
  $('#kr-zorunlu').textContent = S.zorunlu_not;
  $('#kr-dugme').textContent = S.dugme;
  $('#kr-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (!f.checkValidity()) { f.reportValidity(); return; }
    bildir('Tanıtım demosu: form gönderilmez.');
  });

  // Haberler
  $('#kr-h-haber').textContent = K.haberler.baslik;
  $('#kr-haberler').innerHTML = K.haberler.liste.map((x) => `<a class="kr-kart kr-kart-yazi" href="#haberler/${esc(x.slug)}">${resim(x.gorsel)}<span class="kr-kart-ic"><span class="kr-kart-bas">${esc(x.baslik)}</span><span class="kr-ozet">${esc(x.ozet)}</span><span class="kr-devam">${esc(x.devam)}</span></span></a>`).join('');

  // Makaleler: Vikipedi kaynaklı 4 makalenin gövdesi demoda (#makaleler/<slug>); öteki 4'ü üçüncü taraf telifli metin, DEVAMI kaynaktaki sayfaya gider.
  $('#kr-h-makale').textContent = K.makaleler.baslik;
  $('#kr-makaleler').innerHTML = K.makaleler.liste.map((x) => `<a class="kr-kart kr-kart-yazi" ${x.html ? `href="#makaleler/${esc(x.slug)}"` : `href="${esc(x.kaynak)}"${DIS}`}>${resim(x.gorsel)}<span class="kr-kart-ic"><span class="kr-kart-bas">${esc(x.baslik)}</span><span class="kr-ozet">${esc(x.ozet)}</span><span class="kr-devam">${esc(x.devam)}${x.html ? '' : IKON_DIS}</span></span></a>`).join('');

  // Belgelerimiz (dosyalar kaynaktaki adreste açılır; demoya kopyalanmadı)
  $('#kr-h-belge').textContent = K.belgelerimiz.baslik;
  $('#kr-belgeler').innerHTML = K.belgelerimiz.liste.map((b) => `<li><a class="kr-belge" href="${esc(b.href)}"${DIS}>${IKON_BELGE}<span class="kr-belge-ad">${esc(b.ad)}${b.boyut ? ` <small>${esc(b.boyut)}</small>` : ''}</span>${IKON_DIS}</a></li>`).join('');

  sekmeGoster(true);
}).catch((e) => console.warn('Kurumsal içerik yüklenemedi', e));
