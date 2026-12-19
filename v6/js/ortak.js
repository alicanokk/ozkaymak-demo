// Özkaymak premium: tüm sayfalara ortak üst menü, alt bilgi, WhatsApp düğmesi, çerez bandı ve demo ibaresi.
//
// NASIL ÇAĞRILIR
//   Ek sayfa (kök klasörde):   <link rel="stylesheet" href="css/stil.css"><link rel="stylesheet" href="css/sayfalar.css">
//                              <body class="ek-sayfa" data-sayfa="yardim"> ... <script type="module">import { ustAltKur } from './js/ortak.js'; ustAltKur();</script>
//   Hat sayfası (hat/ içinde): aynı, yollar ../ ile: import { ustAltKur } from '../js/ortak.js'
//   Ana sayfa (index.html):    css/sayfalar.css eklenir, sayfa.js'in başında:
//                                import { ustAltKur } from './ortak.js';
//                                ustAltKur({ anaSayfa: true });   // sayfa.js'teki $('#ust') ve .bilet-baglanti çağrılarından ÖNCE
//                              Bu çağrı var olan <header class="ust"> ve <footer class="alt"> öğelerini ortaklarıyla değiştirir
//                              (id="ust" ve .bilet-baglanti sınıfı korunur; menüdeki Kabin/Hatlar/Filo/Kurumsal #bölüm bağlantısı olur).
//                              Ana sayfadaki .demo-ibare varsa ikinci kez eklenmez.
//
// Bütün bağlantılar bu dosyanın yerinden (import.meta.url) hesaplanır; sayfa hangi klasörde olursa olsun doğru çalışır.
// Bilet akışı: depoda kök/satis/seferler.html; bu site kök/premium/ altında yayınlanır.

export const KOK = new URL('../../premium/', import.meta.url); // ortak varlıklar (veri, logo)
export const adres = (yol) => new URL(yol, KOK).href;
// Bilet akışı (satis/) depoda kökte durur; yerel önizlemede (yalnız site-premium sunulur) canlı demoya gider.
const SATIS = new URL('../bilet/', import.meta.url).href; // v6 içindeki bilet akışı
const BILET = new URL('seferler.html', SATIS);
export const koltukAdresi = () => new URL('koltuk.html?demo=1', SATIS).href;

export const $ = (s, k = document) => k.querySelector(s);
export const $$ = (s, k = document) => [...k.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const sade = (x) => String(x || '').replace(/\s*\(.*\)\s*$/, '');

export function isoGun(d) { return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
export function yarin() { return isoGun(new Date(Date.now() + 864e5)); }

/** Bilet akışı adresi. Şehir adları parantezsiz gider («İstanbul (Esenler)» → «İstanbul»). Tarih verilmezse yarın. */
export function biletAdresi({ nereden, nereye, tarih } = {}) {
  const u = new URL(BILET);
  if (nereden) u.searchParams.set('nereden', sade(nereden));
  if (nereye) u.searchParams.set('nereye', sade(nereye));
  if (nereden || nereye) u.searchParams.set('tarih', tarih || yarin());
  return u.href;
}

/** data-nereden / data-nereye taşıyan bağlantıların adresini yarının tarihiyle günceller. */
export function biletBaglantilari(kok = document) {
  for (const a of $$('a[data-nereden]', kok)) a.href = biletAdresi({ nereden: a.dataset.nereden, nereye: a.dataset.nereye });
}

export const depo = {
  al(k, v = null) { try { const x = localStorage.getItem(k); return x === null ? v : JSON.parse(x); } catch { return v; } },
  yaz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  sil(k) { try { localStorage.removeItem(k); } catch { /* yok */ } },
};

export const ILETISIM = {
  cagri: '444 42 06', cagriTel: 'tel:4444206',
  wa1: '0549 620 06 42', wa1Bag: 'https://wa.me/905496200642',
  wa2: '0549 741 66 25', wa2Bag: 'https://wa.me/905497416625',
  eposta: 'seyahat@ozkaymak.com.tr',
  merkez: 'Konya Şehirlerarası Otobüs Terminali No: 23-24, Selçuklu / Konya',
  play: 'https://play.google.com/store/apps/details?id=com.ors.ozkaymak&gl=TR',
};

export const IKON = {
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.2A9.7 9.7 0 0 0 3.6 16.8L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.7 2.7 0 0 0-.9 2c0 1.2.9 2.4 1 2.5.1.2 1.7 2.7 4.2 3.7 1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.6-.3Z"/></svg>',
  uye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#7f9cff" d="M4 2.6v18.8c0 .5.5.8 1 .6l10.6-10-10.6-10c-.5-.2-1 .1-1 .6Z"/><path fill="#fff" d="m15.6 12 3.4 3.2 2.3-1.3c.9-.5.9-1.4 0-1.9L19 10.8 15.6 12Z"/><path fill="#d92226" d="M5 22 15.6 12l3.4 3.2L6.4 22.3c-.5.3-1 .2-1.4-.3Z"/><path fill="#c9d5ff" d="M5 2 15.6 12 19 10.8 6.4 1.7C6 1.4 5.4 1.5 5 2Z"/></svg>',
  otobus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="3"/><path d="M3 11h18M7 17v2M17 17v2M7.5 14h.01M16.5 14h.01M8 4v7"/></svg>',
  ara: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  tel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  konum: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  yol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 18-8-8 18-2-8-8-2Z"/></svg>',
};

// ---------- Tema (açık/koyu). Varsayılan koyu; tercih localStorage 'ozk-tema' ('acik'|'koyu'), düz metin (JSON değil: bilet sayfalarındaki betikle ortak). ----------
const TEMA_ANAHTAR = 'ozk-tema';
const IKON_GUNES = '<svg class="tema-gunes" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const IKON_AY = '<svg class="tema-ay" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
const temaOku = () => { try { return localStorage.getItem(TEMA_ANAHTAR); } catch { return null; } };
function temaUygula(t) {
  const acik = t === 'acik', r = document.documentElement;
  if (t === 'acik' || t === 'koyu') r.setAttribute('data-tema', t); else r.removeAttribute('data-tema');
  const m = $('meta[name="theme-color"]'); if (m) m.content = acik ? '#ffffff' : '#0b1430';
  $$('[data-tema-dugme]').forEach((b) => {
    const y = acik ? 'Koyu temaya geç' : 'Açık temaya geç';
    b.setAttribute('aria-label', y); b.title = y; b.setAttribute('aria-pressed', String(acik));
  });
}
function temaKur() {
  temaUygula(temaOku());
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-tema-dugme]')) return;
    const yeni = document.documentElement.getAttribute('data-tema') === 'acik' ? 'koyu' : 'acik';
    try { localStorage.setItem(TEMA_ANAHTAR, yeni); } catch {}
    const r = document.documentElement;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { r.classList.add('tema-geciyor'); setTimeout(() => r.classList.remove('tema-geciyor'), 400); }
    temaUygula(yeni);
  });
  addEventListener('storage', (e) => { if (e.key === TEMA_ANAHTAR) temaUygula(e.newValue); });   // başka sekme
  addEventListener('pageshow', (e) => { if (e.persisted) temaUygula(temaOku()); });              // geri tuşu (bfcache)
}

// ---------- Üst menü ----------
const BIL = (y) => new URL(y, SATIS).href;
const KURUMSAL = new URL('../kurumsal/', import.meta.url).href;
const ILETISIM_S = new URL('../iletisim/', import.meta.url).href;     // İletişim sayfası (gerçek sitedeki iletisim.php)
const BILGI = new URL('../bilgilendirme/', import.meta.url).href;     // Bilgilendirme: KVKK, Gizlilik ve Çerez, Ön Bilgilendirme, Mesafeli Satış, Kullanım Şartları
const UYELIK = new URL('../uyelik/', import.meta.url).href;           // Üyelik İşlemleri: yalnız görünüş (tanıtım demosu, veri gönderilmez/saklanmaz)
const MENU = [
  { ad: 'Kabin', ana: '#icerde' },
  { ad: 'Hatlar', ana: '#hatlar' },
  { ad: 'Filo', ana: '#filo' },
  // Kurumsal: öteki sayfalarda Kurumsal sayfası. Ana sayfada (geniş ekran ve telefon menüsü) önce eskisi gibi '#kurumsal' bölüm
  // bağlantısı (v6.js V6_BAG onu «Hizmetler» → '#07-hizmetler' yapar), hemen arkasından ayrı öğe olarak Kurumsal sayfası gelir.
  { ad: 'Kurumsal', ana: '#kurumsal', url: KURUMSAL, s: 'kurumsal' },
  null,
  { ad: 'Biletim', url: BIL('sorgula.html') },
  { ad: 'Otobüsüm nerede', url: BIL('takip.html') },
  { ad: 'Oteller', ana: '#s07-oteller' },
  // dar: masaüstü satırında yalnız kendi sayfasında görünür (ana sayfa bandındaki bayrak/menü yerleşimi değişmesin); her genişlikte mobil menüde ve alt bilgide var.
  { ad: 'Seyahat Bilgileri', url: new URL('../seyahat/', import.meta.url).href, s: 'seyahat', dar: true },
  { ad: 'İletişim', url: ILETISIM_S, s: 'iletisim' },
  // mobil: geniş ekran satırında yazı olarak yok (.uye-bag simgesi yalnız bayrağa dokunmadan sığdığında: uyeYerles); mobil menüde İletişim'in hemen arkasında (gerçek sitedeki sıra).
  { ad: 'Üyelik İşlemleri', url: UYELIK, s: 'uyelik', mobil: true },
];
const MOBIL_EK = [
  { ad: 'YHT aktarma', ana: '#04-yht' },
  { ad: 'Rakamlarla Özkaymak', ana: '#05-rakamlar' },
];

// Türk bayrağı: 2893 sayılı Kanun ek cetveli oranları (G=200 birim: boy 300, ay 50/40 yarıçap, merkezler arası 12,5, yıldız dairesi 25 yarıçap). Dalgalanma CSS'te (temel.css).
const BAYRAK = '<span class="bayrak" role="img" aria-label="Türk bayrağı"><svg viewBox="12 6 890 388" aria-hidden="true" focusable="false"><defs><path id="bkm" d="M839.3,96.4 831.6,109 836.3,130 873.2,138.2 870.4,170.1 854.6,172.2 864.5,205.2 865.1,232.6 873,236.1 862,257.1 879.3,272.1 877.9,288.1 888.8,297.3 865.9,316 862.1,299.6 827.8,300.2 792.8,293.3 776,308.1 769.3,295.4 735.5,310.2 700,308.7 656.4,329.9 632.2,334.7 605.6,331.3 583.8,320.3 549.5,336.4 529.5,335.9 513.1,324.9 507.5,344.7 513.4,360.4 500,360.5 489.1,384.7 473,355 491.5,338.1 483.7,319 452.7,341.7 426,325.6 416.1,328.4 376,365.5 335.3,372.4 315.1,363.4 299.4,341.7 267.8,326 237.6,321.1 224.5,359.3 190.9,366.7 166.5,353.3 157,329.4 141.6,325.6 98.6,335 127.8,311.6 79.7,316.8 96,298.3 77.4,293.4 78.6,256 32.3,239 64.6,229.5 54.6,212.5 69.5,199.5 49.6,179.6 64.7,161.8 24.9,167.8 28.5,140 55.4,112.6 81.6,109.4 88.5,117.5 109.3,112.8 166.8,110.8 159.2,98.3 202.7,91.6 176.3,91.3 161.1,78.3 170.5,62.9 200.7,68.4 218.5,64.7 262.8,71.8 270.7,58.4 310.4,34.5 359.3,16.7 422.5,21.1 434.2,12 447,32 461.1,39.6 480.8,33.5 503.6,62.9 511.3,55 530.7,66.4 590.3,82.1 641,70.5 673.1,81.9 731.4,54.7 737.4,46.7 779.7,51.6 797.3,43.2 823.3,66.1ZM114.5,19.5 117.6,38.9 131.5,50.7 164.9,63.3 159,77.1 124.6,72.2 91.8,77.9 75.8,99 53,109.5 28.7,133.3 31.2,117.5 59.7,100.8 25,100.3 38,79.3 36.8,62.1 50.8,54.8 36.8,34.9 46.7,22.2 80.2,12.4 92.8,23.7Z"/><clipPath id="bkc"><use href="#bkm"/></clipPath><linearGradient id="bkd" gradientUnits="userSpaceOnUse" x2="600" spreadMethod="repeat"><stop offset="0" stop-color="rgb(128,128,128)"/><stop offset="0.0625" stop-color="rgb(128,176,128)"/><stop offset="0.125" stop-color="rgb(128,218,128)"/><stop offset="0.1875" stop-color="rgb(128,245,128)"/><stop offset="0.25" stop-color="rgb(128,255,128)"/><stop offset="0.3125" stop-color="rgb(128,245,128)"/><stop offset="0.375" stop-color="rgb(128,218,128)"/><stop offset="0.4375" stop-color="rgb(128,176,128)"/><stop offset="0.5" stop-color="rgb(128,128,128)"/><stop offset="0.5625" stop-color="rgb(128,79,128)"/><stop offset="0.625" stop-color="rgb(128,37,128)"/><stop offset="0.6875" stop-color="rgb(128,10,128)"/><stop offset="0.75" stop-color="rgb(128,0,128)"/><stop offset="0.8125" stop-color="rgb(128,10,128)"/><stop offset="0.875" stop-color="rgb(128,37,128)"/><stop offset="0.9375" stop-color="rgb(128,79,128)"/><stop offset="1" stop-color="rgb(128,127,128)"/></linearGradient><linearGradient id="bks" gradientUnits="userSpaceOnUse" x2="600" spreadMethod="repeat"><stop offset="0" stop-color="#000" stop-opacity="0.510"/><stop offset="0.0625" stop-color="#000" stop-opacity="0.471"/><stop offset="0.125" stop-color="#000" stop-opacity="0.360"/><stop offset="0.1875" stop-color="#000" stop-opacity="0.196"/><stop offset="0.25" stop-color="#000" stop-opacity="0.000"/><stop offset="0.3125" stop-color="#fff" stop-opacity="0.111"/><stop offset="0.375" stop-color="#fff" stop-opacity="0.204"/><stop offset="0.4375" stop-color="#fff" stop-opacity="0.267"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.289"/><stop offset="0.5625" stop-color="#fff" stop-opacity="0.267"/><stop offset="0.625" stop-color="#fff" stop-opacity="0.204"/><stop offset="0.6875" stop-color="#fff" stop-opacity="0.111"/><stop offset="0.75" stop-color="#fff" stop-opacity="0.000"/><stop offset="0.8125" stop-color="#000" stop-opacity="0.196"/><stop offset="0.875" stop-color="#000" stop-opacity="0.360"/><stop offset="0.9375" stop-color="#000" stop-opacity="0.471"/><stop offset="1" stop-color="#000" stop-opacity="0.510"/></linearGradient><linearGradient id="bkp"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><filter id="bkb" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="3"/></filter><g id="bkh"><g class="bk-k"><rect x="-600" y="-60" width="1800" height="530" fill="url(#bkd)"/></g></g><filter id="bkf" filterUnits="userSpaceOnUse" x="-20" y="-60" width="960" height="520" color-interpolation-filters="sRGB"><feImage href="#bkh" x="-20" y="-60" width="960" height="520" result="h"/><feDisplacementMap in="SourceGraphic" in2="h" scale="66" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g class="bk-g"><use href="#bkm" fill="#E30A17"/><g clip-path="url(#bkc)"><g class="bk-k bk-s"><rect x="-600" y="-60" width="1800" height="530" fill="url(#bks)"/></g><use href="#bkm" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="7" filter="url(#bkb)"/><g class="bk-p"><g transform="skewX(-22)"><rect x="-330" y="-10" width="170" height="420" fill="url(#bkp)"/></g></g></g><use href="#bkm" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.3" stroke-linejoin="round"/><path fill="#fff" d="M432.6,168.4 A62.5,62.5 0 1 0 432.6,235.3 A50.0,50.0 0 1 1 432.6,168.4Z"/><path fill="#fff" d="M428.8,201.9 450.4,194.9 450.4,172.1 463.7,190.5 485.3,183.5 472.0,201.9 485.3,220.2 463.7,213.2 450.4,231.6 450.4,208.9Z"/></g></svg></span>';

// Bayrak, «Tanıtım demosu» rozetinin hemen sağına (16 px boşlukla) oturur; rozet ile sonraki öğe (menü ya da sağ grup) arasındaki boşluğa sığan en büyük boyda (en çok 230×99, en az 60×26).
// Sığmazsa bayrak GİZLENİR (yarım/küçük leke yok). 575 px ve altında bayrak gizli (CSS).
// Bant içi boydaysa (boy ≤ bant−8) her zaman bandın dikey ortasında durur; yalnız bant dışına sarkan büyük boyda üstten 4 px'e asılır.
// Dalga filtresi (feDisplacementMap + feImage öğe referansı) yalnız masaüstü Chromium'da açılır; öteki her yerde (Safari, iPhone'daki tüm tarayıcılar, Firefox, userAgentData olmayan) bayrak filtresiz, yalnız CSS ile hafifçe salınır ve ışık-gölge yürür.
function bayrakFiltre(bk) {
  const u = navigator.userAgentData;
  const krom = !!(u && u.mobile === false && Array.isArray(u.brands) && u.brands.some((b) => b.brand === 'Chromium'));
  const g = $('.bk-g', bk);
  if (g && krom) g.setAttribute('filter', 'url(#bkf)');
}
// Sekme gizliyken ya da bayrak görünür alanın dışındayken animasyon durur (CSS: .bk-dur).
function bayrakDurdur(bk) {
  let gorunur = true;
  const guncelle = () => bk.classList.toggle('bk-dur', document.hidden || !gorunur);
  if ('IntersectionObserver' in window) new IntersectionObserver((l) => { gorunur = l[l.length - 1].isIntersecting; guncelle(); }).observe(bk);
  document.addEventListener('visibilitychange', guncelle);
  guncelle();
}
function bayrakYerles(ust, rozet) {
  const bk = $('.bayrak', ust);
  if (!bk) return;
  bayrakFiltre(bk);
  bayrakDurdur(bk);
  const BOS = 16, EN = 230, MIN = 60, ORAN = 2.32;
  const yerles = () => {
    bk.classList.remove('bk-yan');
    ['left', 'right', 'width', 'height', 'marginTop', 'top', 'display'].forEach((k) => { bk.style[k] = ''; });
    if (matchMedia('(max-width: 575px)').matches) return;
    const r = rozet.getBoundingClientRect();
    const mn = $('.menu a', ust);
    const mr = mn && mn.getBoundingClientRect();
    const sag = $('.ust-sag', ust);
    const engel = mr && mr.width ? mr.left : (sag ? sag.getBoundingClientRect().left : 0);
    const w = Math.min(EN, Math.floor(engel - r.right - 2 * BOS));
    if (!(r.width && w >= MIN)) { bk.style.display = 'none'; return; }
    const bant = ust.getBoundingClientRect().height || 71;
    const op = bk.offsetParent || ust;
    const ust0 = ust.getBoundingClientRect().top - op.getBoundingClientRect().top;
    const hB = Math.min(Math.round(w / ORAN), 100);
    const hK = Math.min(hB, Math.max(26, Math.floor(bant - 8)));
    const kap = op.getBoundingClientRect().left;
    const sol = r.right + BOS - kap;
    bk.classList.add('bk-yan');
    const uygula = () => {
      const kucuk = scrollY > 40;
      const h = kucuk ? hK : hB;
      const ic = h <= bant - 8; // bant içi boy: dikey ortada, kaydırınca atlama yok
      Object.assign(bk.style, { left: sol + 'px', right: 'auto', width: Math.round(h * ORAN) + 'px', height: h + 'px', marginTop: '0', top: (ic || kucuk ? ust0 + Math.round((bant - h) / 2) : ust0 + 4) + 'px' });
    };
    bk._uygula = uygula;
    uygula();
  };
  yerles();
  addEventListener('resize', yerles);
  let bekle = 0;
  addEventListener('scroll', () => { if (bekle) return; bekle = requestAnimationFrame(() => { bekle = 0; if (bk._uygula) bk._uygula(); }); }, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(yerles);
  addEventListener('load', yerles);
}

// «Üyelik İşlemleri» simgesi: akışta YER KAPLAMAZ (mutlak konum), böylece menü, logo, rozet, sağ grup ve bayrak main'dekiyle aynı yerde ve
// boyda kalır. Simge, bayrağın (en büyük, kaydırılmamış boyunun) sağ kenarı ile menünün ilk bağlantısı arasında iki yanda 16 px boşlukla 40 px'e
// yer varsa menünün hemen soluna oturur; yoksa gizlenir. Bayrağın boyu bayrakYerles() ile aynı formülle hesaplanır (bayrak geçişte olduğu için
// ölçülmez). Bayrakla aynı resize/load sırasında, ondan SONRA çalışır. Gizliyken üyeliğe alt bilgiden ve mobil menüden ulaşılır.
// Öğe satır içi «display:none; position:absolute» ile gelir: önbellekte eski tema-acik.css kalsa bile (premium/css/sayfalar.css .uye-bag
// display:grid verir) akışa girmez, bayrağı küçültmez; yalnız yeni tema-acik.css .uye-sigdi kuralı (!important) onu görünür yapar.
function uyeYerles(ust, rozet) {
  const u = $('.uye-bag', ust);
  if (!u) return;
  const BOS = 16, EN = 230, MIN = 60, ORAN = 2.32, S = 40;
  const yerles = () => {
    u.classList.remove('uye-sigdi');
    ['left', 'top'].forEach((k) => { u.style[k] = ''; });
    const mn = $('.menu a', ust);
    if (!matchMedia('(min-width: 1181px)').matches || !mn) return;
    const mr = mn.getBoundingClientRect(), r = rozet.getBoundingClientRect();
    if (!mr.width || !r.width) return;
    const w = Math.min(EN, Math.floor(mr.left - r.right - 2 * BOS));
    const bayrakSag = w >= MIN && !matchMedia('(max-width: 575px)').matches ? r.right + BOS + Math.round(Math.min(Math.round(w / ORAN), 100) * ORAN) : r.right;
    if (mr.left - bayrakSag < BOS + S + BOS) return;
    u.classList.add('uye-sigdi');
    const op = (u.offsetParent || ust).getBoundingClientRect(), ub = ust.getBoundingClientRect();
    u.style.left = (mr.left - BOS - S - op.left) + 'px';
    u.style.top = (ub.top + (ub.height - S) / 2 - op.top) + 'px';
  };
  yerles();
  addEventListener('resize', yerles);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(yerles);
  addEventListener('load', yerles);
}

function ustHtml(anaSayfa, aktif) {
  const bag = (m) => (m.url || m.ana);
  const cur = (m) => (m.s && m.s === aktif ? ' aria-current="page"' : '');
  // ana sayfa: Hizmetler (bölüm) + Kurumsal (sayfa) ikilisi
  const ikile = (m) => (anaSayfa && m && m.ana && m.url ? [{ ad: m.ad, ana: m.ana }, { ad: m.ad, url: m.url }] : [m]);
  const menu = MENU.filter((m) => !(m && (m.mobil || (m.dar && m.s !== aktif)))).flatMap(ikile).map((m) => (m ? `<a href="${bag(m)}"${cur(m)}>${m.ad}</a>` : '<span class="ayrac" aria-hidden="true"></span>')).join('');
  // Ana sayfada öğe bir fazla (Hizmetler + Kurumsal). Geniş ekran menüsü 1181 px'ten başlar; bayrak menünün solundaki boşluğa göre
  // boylandığı için menü toplam genişliği main'dekinden büyük olmasın diye aralık 22 px'ten gerektiği kadar (en az 11,9 px) daralır;
  // bayrak en büyük boyunda (230 px) kalacak yer olduğunda (≈1518 px ve üstü) 22 px'e döner. Yazı boyu ve öğeler değişmez.
  const menuStil = anaSayfa ? ' style="gap: clamp(11.9px, calc((100vw - 1320px) / 9), 22px)"' : '';
  // ana sayfada Kurumsal öğesi bölüm bağlantısı olarak kalır; mobil menüye Kurumsal sayfası ayrıca eklenir.
  const mobil = [...MENU.filter(Boolean), ...MOBIL_EK].flatMap((m) => (anaSayfa && m.ana && m.url ? [m, { ad: m.ad, url: m.url }] : [m]))
    .map((m) => `<a href="${anaSayfa && m.ana ? m.ana : (m.url || m.ana)}"${cur(m)}>${m.ad}</a>`).join('');
  return `
  <a class="logo" href="${anaSayfa ? '#yolculuk' : '#02-acilis'}" aria-label="Özkaymak ana sayfa"><img src="${adres('img/ozkaymak_logo.png')}" alt="Özkaymak" width="135" height="27"></a>
  <nav class="menu" aria-label="Ana menü"${menuStil}>${menu}</nav>
  <div class="ust-sag">
    ${BAYRAK}
    <a class="uye-bag" style="display:none;position:absolute" href="${UYELIK}" aria-label="Üyelik İşlemleri" title="Üyelik İşlemleri"${aktif === 'uyelik' ? ' aria-current="page"' : ''}>${IKON.uye}</a>
    <button type="button" class="tema-dugme" data-tema-dugme aria-label="Açık temaya geç" aria-pressed="false" title="Açık temaya geç">${IKON_GUNES}${IKON_AY}</button>
    <a class="dugme dugme-kucuk bilet-baglanti" href="${anaSayfa ? '#bilet' : biletAdresi()}">Bilet al</a>
    <button type="button" class="menu-dugme" aria-label="Menüyü aç" aria-expanded="false" aria-controls="mobil-menu"><span></span></button>
  </div>
  <div class="mobil-menu" id="mobil-menu" aria-hidden="true">
    <nav aria-label="Mobil menü">${mobil}</nav>
    <div class="mm-alt">
      <a href="${ILETISIM.cagriTel}">Çağrı merkezi · <b>${ILETISIM.cagri}</b></a>
      <a href="${ILETISIM.wa1Bag}" target="_blank" rel="noopener">WhatsApp · ${ILETISIM.wa1}</a>
    </div>
  </div>`;
}

function altHtml(anaSayfa) {
  const a = (yol) => adres(yol);
  return `
  <div class="alt-cta">
    <h2>Yolculuğun burada<br><em>başlıyor.</em></h2>
    <div class="dugmeler">
      <a class="dugme bilet-baglanti" href="${anaSayfa ? '#bilet' : biletAdresi()}">Bilet al</a>
      <a class="dugme ikincil" href="${BIL('sorgula.html')}">Biletimi bul</a>
    </div>
  </div>
  <div class="alt-izgara">
    <div>
      <img src="${a('img/ozkaymak_logo.png')}" alt="Özkaymak" width="135" height="27" loading="lazy">
      <p>1960'tan beri Türkiye'nin dört bir yanına.</p>
      <a class="magaza" href="${ILETISIM.play}" target="_blank" rel="noopener" aria-label="Özkaymak uygulaması, Google Play">${IKON.play}<span><small>Uygulamayı indir</small>Google Play</span></a>
    </div>
    <div>
      <h4>Yolculuk</h4>
      <ul>
        <li><a href="#03-harita">Tüm hatlar</a></li>
        <li><a href="#04-yht">YHT aktarmalı yolculuk</a></li>
        <li><a href="#08-deneyim">Kabin ve koltuk</a></li>
        <li><a href="#s07-oteller">Oteller</a></li>
        <li><a href="${BIL('sorgula.html')}">Biletim</a></li>
        <li><a href="${UYELIK}">Üyelik İşlemleri</a></li>
        <li><a href="${new URL('../seyahat/', import.meta.url).href}">Seyahat Bilgileri</a></li>
      </ul>
    </div>
    <div>
      <h4>Özkaymak</h4>
      <ul>
        <li><a href="${KURUMSAL}">Kurumsal</a></li>
        <li><a href="#06-hikaye">Hikâye</a></li>
        <li><a href="#05-rakamlar">Rakamlarla Özkaymak</a></li>
        <li><a href="#07-hizmetler">Hizmetler</a></li>
        <li><a href="#09-alt">Uygulama ve iletişim</a></li>
      </ul>
    </div>
    <div>
      <h4>İletişim</h4>
      <ul>
        <li class="iletisim-satir"><b>Çağrı merkezi</b><a class="buyuk-tel" href="${ILETISIM.cagriTel}">${ILETISIM.cagri}</a></li>
        <li class="iletisim-satir"><b>WhatsApp</b><a href="${ILETISIM.wa1Bag}" target="_blank" rel="noopener">${ILETISIM.wa1}</a> · <a href="${ILETISIM.wa2Bag}" target="_blank" rel="noopener">${ILETISIM.wa2}</a></li>
        <li class="iletisim-satir"><b>E-posta</b><a href="mailto:${ILETISIM.eposta}">${ILETISIM.eposta}</a></li>
        <li class="iletisim-satir"><b>Merkez</b>${ILETISIM.merkez}</li>
      </ul>
    </div>
  </div>
  <div class="alt-taban">
    <span>Özkaymak · Tanıtım çalışması</span>
    <nav aria-label="Yasal">
      <a href="${BILGI}#kisisel-verilerin-korunmasi">Kişisel Verilerin Korunması</a>
      <a href="${BILGI}#gizlilik-ve-cerez-politikasi">Gizlilik ve Çerez Politikası</a>
      <a href="${BILGI}#on-bilgilendirme-formu">Ön Bilgilendirme Formu</a>
      <a href="${BILGI}#mesafeli-satis-sozlesmesi">Mesafeli Satış Sözleşmesi</a>
      <a href="${BILGI}#kullanim-sartlari">Kullanım Şartları</a>
      <button type="button" data-cerez-ac>Çerez tercihleri</button>
    </nav>
  </div>`;
}

// ---------- Çerez bandı ----------
const CEREZ_ANAHTAR = 'ozk-cerez';
function cerezKur() {
  const band = document.createElement('div');
  band.className = 'cerez-band';
  band.setAttribute('role', 'dialog');
  band.setAttribute('aria-label', 'Çerez tercihi');
  band.innerHTML = `
    <p><b>Çerez tercihin</b>Site, çalışması için zorunlu çerezleri kullanır.</p>
    <div class="dugmeler">
      <button type="button" class="dugme ikincil" data-c="zorunlu">Yalnız zorunlu</button>
      <button type="button" class="dugme" data-c="hepsi">Kabul et</button>
    </div>`;
  document.body.appendChild(band);
  const kapat = () => {
    band.classList.remove('gorunur');
    document.body.classList.remove('cerez-acik');
    setTimeout(() => { band.hidden = true; }, 600);
  };
  const ac = () => {
    band.hidden = false;
    requestAnimationFrame(() => {
      band.classList.add('gorunur');
      document.body.style.setProperty('--cerez-boy', band.offsetHeight + 46 + 'px');
      document.body.classList.add('cerez-acik');
    });
  };
  band.addEventListener('click', (e) => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    depo.yaz(CEREZ_ANAHTAR, { secim: b.dataset.c, tarih: new Date().toISOString() });
    kapat();
  });
  document.addEventListener('click', (e) => { if (e.target.closest('[data-cerez-ac]')) ac(); });
  band.hidden = true;
  if (!depo.al(CEREZ_ANAHTAR)) setTimeout(ac, 900);
}

// ---------- Görünme animasyonu ----------
export function gozle(kok = document) {
  const el = $$('.gorun:not(.acik)', kok);
  if (!('IntersectionObserver' in window)) { el.forEach((x) => x.classList.add('acik')); return; }
  const g = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('acik'); g.unobserve(x.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  el.forEach((x) => g.observe(x));
}

export function bildir(metin) {
  let b = $('.bildirim');
  if (!b) { b = document.createElement('div'); b.className = 'bildirim'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
  b.textContent = metin; b.classList.add('gorunur');
  clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('gorunur'), 2600);
}

/** Tek giriş noktası. anaSayfa: true ise menü bölüm bağlantıları (#icerde vb.) olur ve var olan üst/alt öğeler değiştirilir. */
export function ustAltKur({ anaSayfa = false } = {}) {
  const aktif = document.body.dataset.sayfa || '';
  // üst menü
  let ust = $('header.ust');
  if (!ust) { ust = document.createElement('header'); document.body.prepend(ust); }
  ust.className = 'ust ust-ek'; ust.id = 'ust';
  ust.innerHTML = ustHtml(anaSayfa, aktif);
  const mBtn = $('.menu-dugme', ust), mMenu = $('.mobil-menu', ust);
  // üst çubuktaki backdrop-filter sabit konumlu çocukları hapseder; menü gövdeye taşınır
  $('#mobil-menu:not(header #mobil-menu)')?.remove();
  document.body.appendChild(mMenu);
  const menuAc = (acik) => {
    document.documentElement.classList.toggle('menu-acik', acik);
    mBtn.setAttribute('aria-expanded', String(acik)); mBtn.setAttribute('aria-label', acik ? 'Menüyü kapat' : 'Menüyü aç');
    mMenu.setAttribute('aria-hidden', String(!acik));
  };
  mBtn.addEventListener('click', () => menuAc(!document.documentElement.classList.contains('menu-acik')));
  mMenu.addEventListener('click', (e) => { if (e.target.closest('a')) menuAc(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') menuAc(false); });
  if (!anaSayfa) {
    const dol = () => ust.classList.toggle('dolu', scrollY > 10);
    addEventListener('scroll', dol, { passive: true }); dol();
  }
  // alt bilgi
  let alt = $('footer.alt');
  if (!alt) { alt = document.createElement('footer'); document.body.appendChild(alt); }
  alt.className = 'alt alt-ek';
  alt.innerHTML = altHtml(anaSayfa);
  // WhatsApp
  if (!$('.wa-dugme')) {
    const wa = document.createElement('a');
    wa.className = 'wa-dugme'; wa.href = ILETISIM.wa1Bag; wa.target = '_blank'; wa.rel = 'noopener';
    wa.setAttribute('aria-label', "WhatsApp'tan yaz: " + ILETISIM.wa1);
    wa.innerHTML = `${IKON.wa}<span>WhatsApp'tan yaz</span>`;
    document.body.appendChild(wa);
  }
  // demo ibaresi
  $$('.demo-ibare').forEach((x) => x.remove());
  {
    const d = document.createElement('span');
    d.className = 'demo-ibare'; d.setAttribute('role', 'note');
    d.title = "Bu sayfa bir tanıtım demosudur; Özkaymak'ın resmi sitesi değildir.";
    d.setAttribute('aria-label', "Tanıtım demosu, resmi site değildir");
    d.textContent = "Tanıtım demosu";
    const logo = $('.logo', ust);
    if (logo) logo.after(d); else ust.prepend(d);
    bayrakYerles(ust, d);
    uyeYerles(ust, d);
  }
  temaKur();
  cerezKur();
  biletBaglantilari();
  gozle();
}

// ---------- Türkiye haritası (veri/harita.json ile aynı izdüşüm: _uretim/harita_uret.py) ----------
const LON0 = 25.6, LON1 = 44.9, LAT1 = 42.2, CS = Math.cos(39 * Math.PI / 180), OLC = 1000 / ((LON1 - LON0) * CS);
export function izdusum(lon, lat) { return { x: (lon - LON0) * CS * OLC, y: (LAT1 - lat) * OLC }; }
const NS = 'http://www.w3.org/2000/svg';
export function svgEl(ad, at = {}) { const e = document.createElementNS(NS, ad); for (const k in at) e.setAttribute(k, at[k]); return e; }
let haritaSoz = null;
export function haritaVerisi() { return (haritaSoz ||= fetch(adres('veri/harita.json')).then((r) => r.json())); }
export function turkiyeCiz(svg, H, { pay = 10 } = {}) {
  svg.setAttribute('viewBox', `${-pay} ${-pay} ${H.w + pay * 2} ${H.h + pay * 2}`);
  svg.classList.add('tr-harita');
  const g = svgEl('g', { class: 'ulke-katman' });
  for (const d of H.yol) g.appendChild(svgEl('path', { d, class: 'ulke' }));
  svg.appendChild(g);
  return g;
}
/** Noktalardan yumuşak eğri (Catmull-Rom → Bezier). */
export function egriYol(p) {
  if (p.length < 2) return '';
  if (p.length === 2) {
    const [a, b] = p, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, k = Math.min(50, L * 0.18);
    return `M${a.x},${a.y} Q${mx - dy / L * k},${my + dx / L * k} ${b.x},${b.y}`;
  }
  let d = `M${p[0].x},${p[0].y}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
    d += ` C${p1.x + (p2.x - p0.x) / 6},${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6},${p2.y - (p3.y - p1.y) / 6} ${p2.x},${p2.y}`;
  }
  return d;
}
/** Durak adını haritadaki şehir anahtarına eşler («İST(ESENLER)» → «İstanbul (Esenler)»). */
export function durakNorm(s) {
  return String(s).toLocaleUpperCase('tr').replace(/^İST\s*\(/, 'İSTANBUL(').replace(/^K\.\s*/, '').replace(/BOZHÜYÜK/, 'BOZÜYÜK').replace(/[^A-ZÇĞİÖŞÜ0-9]/g, '');
}
export function sehirBul(H, ad) {
  if (H.sehir[ad]) return { ad, ...H.sehir[ad] };
  const n = durakNorm(ad);
  for (const [k, v] of Object.entries(H.sehir)) if (durakNorm(k) === n) return { ad: k, ...v };
  return null;
}
